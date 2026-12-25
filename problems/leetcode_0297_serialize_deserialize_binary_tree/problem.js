// Serialize and Deserialize Binary Tree: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const parts = (n) => `${n} ${plural(n, "deo", "dela", "delova")}`;

  // ---------- račun ----------
  const MAX_NODES = 8, MAX_LEVELS = 5, SHIFT = 1000, EMPTY = "#";
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const preorder = (n) => (n ? [n, ...preorder(n.left), ...preorder(n.right)] : []);
  const show = (root) => `[${tree.format(root)}]`;
  const fresh = (t) => ({ val: Number(t), left: null, right: null });
  /** Poruke: `t` je ono što zaista piše, a ostalo služi samo crtežu i objašnjenju. */
  const preTokens = (spot, up = null, side = "") => (spot ? [{ t: String(spot.val), node: spot }, ...preTokens(spot.left, spot, "left"), ...preTokens(spot.right, spot, "right")] : [{ t: EMPTY, up, side }]);
  const flags = (n) => (n.left ? 2 : 0) + (n.right ? 1 : 0);
  const kids = (n) => ["nema dece", "ima samo desno dete", "ima samo levo dete", "ima oba deteta"][flags(n)];
  const packTokens = (root) => preorder(root).map((n) => ({ t: String((n.val + SHIFT) * 4 + flags(n)), node: n, sub: `${n.val}${["", ": D", ": L", ": L D"][flags(n)]}` }));
  const sideName = (s) => (s === "left" ? "levo" : "desno");

  // ---------- crtanje ----------
  const SIZE = 38, H = 440, SPOT = { y: 54, width: 330, dx: 46, dy: 48 };
  const paint = (ids, state, base = {}) => { const out = { ...base }; for (const i of ids) out[i] = state; return out; };
  /** Red polja sleva. Mesta zavise samo od `slots`, pa se polja ne pomeraju dok red raste. */
  function strip(key, y, label, items, slots, none, max = 46) {
    const step = Math.min(max, 712 / Math.max(1, slots));
    return [mark.text(key + "_", 24, y - 10, label, { cls: "label", size: 14 }),
      ...items.map((o, i) => mark.cell(key + i, 24 + i * step, y, step - 3, 34, o.t, { size: o.t.length > 3 ? 12 : 16, state: o.state ?? "idle", sub: o.sub })),
      ...(items.length ? [] : [mark.text(key + "e", 24, y + 23, none, { cls: "label", size: 14 })])];
  }
  /**
   * Kadar: L boje levog stabla; R { root, made, linked, look } desno stablo koje nastaje (ili drugo celo stablo);
   * msg delovi poruke, slots koliko ih ukupno ima; wait šta kod trenutno pamti.
   */
  function draw(f) {
    const out = [mark.text("tl", 190, 18, f.left ?? "root: ulaz za serialize", { anchor: "middle", cls: "label", size: 14 })];
    if (f.root) out.push(...tree.marks(f.root, { ...SPOT, x: 190, size: SIZE, look: (n) => ({ state: f.L?.[n.id] ?? "idle" }) }));
    else out.push(mark.text("l0", 190, 60, "prazno stablo: None", { anchor: "middle", size: 15 }));
    if (f.title) out.push(mark.text("tr", 570, 18, f.title, { anchor: "middle", cls: "label", size: 14 }));
    if (f.R?.root) {
      const { root, made, linked, look } = f.R;
      const keep = (m) => { const id = Number(m.key.slice(2)); return m.type === "link" ? !linked || linked.includes(id) : !made || made.includes(id); };
      out.push(...tree.marks(root, { ...SPOT, x: 570, size: SIZE, key: "r", look: (n) => ({ state: look?.[n.id] ?? "idle" }) }).filter(keep));
    } else if (f.R) out.push(mark.text("r0", 570, 60, f.R.text ?? "prazno stablo: None", { anchor: "middle", size: 15 }));
    out.push(...strip("m", 306, f.label ?? "poruka: jedan String", f.msg, f.slots, f.none ?? "još ništa", f.wide ?? 46));
    if (f.wait) out.push(...strip("w", 392, f.waitLabel, f.wait, 9, "prazno"));
    return out;
  }
  /** Poruka u kojoj je napisano prvih k delova, odnosno pročitano prvih `read`. */
  const written = (all, k) => all.slice(0, k).map((x, i) => ({ t: x.t, sub: x.sub, state: i === k - 1 ? "active" : "seen" }));
  const reading = (all, now, done) => all.map((x, i) => ({ t: x.t, sub: x.sub, state: now.includes(i) ? "active" : done(i) ? "seen" : "idle" }));
  const finish = (root, back, all, o) => ({ root, title: "stablo koje vraća deserialize", R: { root }, msg: all.map((x) => ({ t: x.t, sub: x.sub, state: "seen" })), slots: all.length, L: paint(preorder(root).map((n) => n.id), "seen"), answer: show(back), ...o, R: { root, look: paint(preorder(root).map((n) => n.id), "found") } });

  // ---------- 0. zadatak ----------
  /** Drugo stablo sa istim preorderom: dete jedinac pređe na drugu stranu, ili desno podstablo siđe ispod levog. */
  function lookalike(root) {
    const other = tree.parse(tree.format(root)), all = preorder(other);
    const single = all.find((n) => !n.left !== !n.right);
    if (single) { [single.left, single.right] = [single.right, single.left]; return other; }
    const pair = all.findLast((n) => n.left && n.right);
    if (!pair) return null;
    preorder(pair.left).at(-1).left = pair.right; pair.right = null;
    return other;
  }
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Vrednosti nisu dovoljne: treba sačuvati i oblik", height: H,
    lead: "Treba napisati par funkcija: <code>serialize</code> od binarnog stabla pravi jedan tekst, a <code>deserialize</code> iz tog teksta vraća isto stablo. Kako tekst izgleda, zadatak ne propisuje.",
    frames({ root }) {
      const f = [], all = preorder(root), n = all.length, pre = preTokens(root), other = root && lookalike(root), values = all.map((x) => ({ t: String(x.val) }));
      const back = readPre(pre).root, slots = pre.length;
      f.push({ root, msg: [], slots, none: "?", say: root ? `Stablo od ${nodes(n)} živi u memoriji, kao čvorovi povezani adresama. U fajl ili preko mreže adrese ne mogu, jer na drugom računaru ne znače ništa. Treba ga prepisati u tekst iz kog se vraća <b>isto</b> stablo: iste vrednosti, na istim mestima.` : `Stablo sme da bude i prazno. I to mora da se zapiše, a posle vrati kao ${code("None")}, a ne kao čvor.` });
      if (root) f.push({ root, msg: values.map((x) => ({ ...x, state: "active" })), slots, label: "prvi pokušaj: samo vrednosti, čvor pa levo pa desno", L: paint(all.map((x) => x.id), "active"), say: `Prvi pokušaj: ispiši vrednosti nekim dogovorenim redom, ovde čvor, pa sve levo, pa sve desno. Zapisano je ${plural(n, "sve što u čvoru piše", "sve što u čvorovima piše", "sve što u čvorovima piše")}, ali o vezama nema ni reči.` });
      if (other) f.push({ root, title: "drugo stablo, isti zapis", R: { root: other, look: paint(preorder(other).map((x) => x.id), "compare") }, msg: values.map((x) => ({ ...x, state: "compare" })), slots, label: "isti tekst za oba stabla", say: `Stablo desno ima drugačiji oblik, a daje <b>isti</b> tekst. Ko dobije samo ovaj niz, ne može da zna koje je od dva bilo upisano. Problem je u pisanju: različita stabla moraju da daju različite poruke.` });
      f.push({ root, msg: pre.map((x) => ({ t: x.t, state: x.t === EMPTY ? "compare" : "idle" })), slots, label: "prazna mesta su označena tarabom", L: paint(all.map((x) => x.id), "seen"), say: root ? `Rešenje je da se zapiše i ono čega <b>nema</b>. Svako mesto bez deteta dobija tarabu. Sada iza svake vrednosti sigurno slede dva podstabla, pa makar i prazna, i nema više šta da se pogađa. Praznih mesta je ${n + 1}, uvek za jedno više nego čvorova.` : "Jedna taraba kaže: ovde nema ničega. Pošto je na mestu korena, celo stablo je prazno." });
      f.push(finish(root, back, pre, { say: root ? `Iz takve poruke se dobija tačno početno stablo, ${code(show(root))}. Čvorovi su novi, sa novim adresama. Tri rešenja se razlikuju po tome kojim redom pišu mesta i kako beleže oblik.` : `Vraćeno je prazno stablo, ${code("[]")}.` }));
      return f;
    },
    draw,
    article: [
      ["Zadatak svojim rečima", `
        <p>Napiši strukturu ${code("Codec")} sa dve funkcije. ${code("serialize(root)")} vraća ${code("String")}, a ${code("deserialize(data)")} od njega ponovo pravi stablo. Primer: za ${code("[1, 2, 3, null, null, 4, 5]")} posle oba koraka mora da se dobije isto to stablo.</p>
        <p>Proverava se samo rezultat oba koraka. Poruka ne mora da liči na zapis sa LeetCode-a. Obe funkcije su kao na dva računara: druga zna samo ono što piše u tekstu, pa ništa ne sme da se sačuva u strukturi.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 10<sup>4</sup>, dakle stablo sme da bude prazno.</li>
        <li>Vrednosti su od −1000 do 1000. Smeju da se ponavljaju, i smeju da budu negativne.</li>
        <li>Oblik je bilo kakav, pa i lanac dubine 10.000.</li></ul>`],
      ["Ključno zapažanje", `
        <p>${concept("serijalizacija", "Serijalizacija")} je ispravna tačno onda kad različita stabla daju različite poruke. Same vrednosti to ne ispunjavaju, ma kojim redom bile ispisane. Dve su mogućnosti da se oblik doda:</p>
        <ul><li><b>zapiši prazna mesta</b>, pa svaki čvor ima tačno dva nastavka;</li>
        <li><b>uz svaki čvor zapiši koju decu ima</b>, pa prazna mesta nisu ni potrebna.</li></ul>`],
      ["Zašto ne dva obilaska", `
        <p>Zadatak ${problem("0105", "tree_from_preorder_inorder", "", "105")} vraća stablo iz dva obilaska, preorder i inorder, pa zvuči kao gotovo rešenje. Tamo su sve vrednosti različite. Ovde nisu: u početnom primeru se trojka javlja dvaput, pa se u inorderu ne vidi koja je koja. Uz to bi svaka vrednost bila zapisana dva puta.</p>`],
      ["Zamke", `
        <ul><li><b>Prazno stablo.</b> Poruka za njega mora da se razlikuje od svake druge i da se pročita bez greške.</li>
        <li><b>Granica između brojeva.</b> Bez zareza bi ${code("1, 2")} i ${code("12")} bili isti tekst.</li>
        <li><b>Minus.</b> Ko čita cifru po cifru, lako ga preskoči.</li>
        <li><b>Dubina.</b> Rekurzija na lancu od 10.000 čvorova troši vidljiv deo stack-a.</li></ul>`],
    ],
  };

  // ---------- 1. preorder ----------
  /** Zaista čita poruku, kao rekurzija u Rustu. `see` dobija svaki korak. */
  function readPre(tokens, see) {
    let at = 0;
    const open = [], linked = [];
    const read = (up, side) => {
      const i = at++, token = tokens[i];
      if (token.t === EMPTY) { see?.({ i, up, side, open: [...open], linked: [...linked] }); return null; }
      const node = { ...fresh(token.t), id: token.node.id };
      open.push(node.id);
      see?.({ i, node, up, side, open: [...open], linked: [...linked] });
      node.left = read(node, "left"); node.right = read(node, "right");
      open.pop(); linked.push(node.id);
      return node;
    };
    return { root: read(null, "") };
  }
  const recursion = {
    id: "preorder", tab: "1. Čvor, levo, desno", name: "Čvor, levo, desno", file: "preorder", title: "Rekurzija piše, i ista takva čita", height: H, technique: ["Recursion", "Tree traversal"],
    time: "O(n)", space: "O(h)",
    lead: "Napiši vrednost čvora, pa celo levo podstablo, pa celo desno. Na praznom mestu napiši tarabu. Čitanje ide istim redom: uzmi jedan deo, i ako nije taraba, pročitaj levo pa desno.",
    pro: "Najkraći kod; čitanje je pisanje sa zamenjenim redovima, i poruka je čitljiva", con: "Dubina poziva prati dubinu stabla, a prazna mesta produže poruku",
    why: [["Prednost", "Dve funkcije iste strukture, lako se proveri da se slažu."], ["Mana", "Lanac od 10.000 čvorova otvori 10.000 poziva, a tarabe zauzimaju trećinu poruke."]],
    frames({ root }) {
      const f = [], all = preTokens(root), by = Object.fromEntries(preorder(root).map((n) => [n.id, n])), slots = all.length;
      const calls = (ids, now) => ids.map((i) => ({ t: String(by[i].val), state: i === now ? "active" : "compare" }));
      f.push({ root, msg: [], slots, wait: [], waitLabel: "otvoreni pozivi", hl: ["put(&root, &mut out);"], say: "Prvo pisanje. Tekst je prazan, a svi pozivi će dopisivati u isti." });
      const open = [];
      let empties = 0;
      all.forEach((x, k) => {
        if (x.node) { while (open.length && !(by[open.at(-1)].left === x.node || by[open.at(-1)].right === x.node)) open.pop(); open.push(x.node.id); } else if (x.up) while (open.at(-1) !== x.up.id) open.pop();
        const at = x.node ?? x.up;
        f.push({ root, L: at ? paint([at.id], "active", paint(open, "compare", paint(all.slice(0, k).filter((y) => y.node).map((y) => y.node.id), "seen"))) : {}, msg: written(all, k + 1), slots, wait: calls(open, at?.id), waitLabel: "otvoreni pozivi",
          hl: [x.node ? 'write!(out, "{},", node.val).unwrap();' : 'out.push_str("#,");'],
          say: x.node ? (k === 0 ? `Prvo se piše sam koren, ${x.t}. Njegovo levo i desno podstablo tek dolaze.` : all.slice(1, k).some((y) => y.node) ? `Sledeći je ${x.t}, ${by[open.at(-2)].left === x.node ? "levo" : "desno"} dete od ${by[open.at(-2)].val}.` : `${x.t} se piše čim se u njega uđe, pre svega što je ispod.`)
            : !x.up ? "Koren ne postoji, pa cela poruka ima jedan deo: tarabu."
              : empties++ ? `${x.side === "left" ? "Levo" : "Desno"} od ${x.up.val} nema ničega: taraba.${x.side === "right" && k < all.length - 1 ? ` Čvor ${x.up.val} je time ceo zapisan, i vraća se naviše.` : ""}`
                : `${x.side === "left" ? "Levo" : "Desno"} od ${x.up.val} nema čvora, i to se <b>zapisuje</b>. Bez ove tarabe bi čitač sledeću vrednost stavio na pogrešno mesto.` });
      });
      f.push({ root, title: "stablo koje pravi deserialize", R: { text: "još ništa" }, msg: reading(all, [], () => false), slots, wait: [], waitLabel: "otvoreni pozivi", L: paint(Object.keys(by), "dim"), hl: ["read(&mut data.split(','))"], say: `Poruka je gotova: ${parts(slots)}. Čitanje od nje vidi samo tekst. ${code("split")} ga seče na zarezima, a svi pozivi uzimaju delove iz istog iteratora, redom.` });
      let told = 0;
      const made = [];
      const { root: back } = readPre(all, (s) => {
        const x = all[s.i], me = s.node ?? s.up;
        if (s.node) made.push(s.node.id);
        // Posle desne tarabe se zatvara čvor, a sa njim i svi kojima je bio desno dete.
        const closed = [];
        if (!s.node && s.side === "right") { closed.push(s.up.id); for (let i = s.open.length - 1; i > 0 && by[s.open[i - 1]].right?.id === s.open[i]; i--) closed.push(s.open[i - 1]); }
        const still = s.open.filter((i) => !closed.includes(i)), linked = [...s.linked, ...closed];
        f.push({ root, title: "stablo koje pravi deserialize", R: { root: made.length ? root : null, text: "prazno mesto: None", made: [...made], linked, look: paint(linked, "seen", paint(still, "compare", me && !closed.includes(me.id) ? { [me.id]: "active" } : {})) }, msg: reading(all, [s.i], (i) => i < s.i), slots, wait: calls(still, me?.id), waitLabel: "otvoreni pozivi", L: paint(Object.keys(by), "dim"),
          hl: s.node ? ["let val = parts.next()?.parse().ok()?;", ...(s.up ? [s.side === "left" ? "node.left = read(parts);" : "node.right = read(parts);"] : [])] : [s.side === "right" ? "node.right = read(parts);" : s.side === "left" ? "node.left = read(parts);" : "let val = parts.next()?.parse().ok()?;"],
          say: s.node ? (!s.up ? `Prvi deo je ${x.t}, i to je koren. Pre nego što se vrati, mora da pročita svoje levo, pa svoje desno.` : `${x.t} je broj, dakle čvor: ${sideName(s.side)} dete od ${s.up.val}. Veza se upisuje tek kad on bude ceo, pa zasad stoji sam.`)
            : !s.up ? `Taraba nije broj, pa ${code("parse")} ne uspe i upitnik odmah vrati ${code("None")}.`
              : !closed.length ? `Taraba: levo od ${s.up.val} je prazno. Sledeći deo zato pripada njegovoj desnoj strani.`
                : `Taraba: desno od ${s.up.val} je prazno. ${told++ ? "" : "Oba nastavka su pročitana, pa je čvor gotov i vraća se roditelju. "}${closed.length === 1 ? `${by[closed[0]].id === root.id ? "Koren je gotov." : `${by[closed[0]].val} je povezan sa svojim roditeljem.`}` : `Redom se zatvaraju: ${closed.map((i) => by[i].val).join(", ")}, jer je svaki bio desno dete sledećeg.`}` });
      });
      f.push(finish(root, back, all, { wait: [], waitLabel: "otvoreni pozivi", hl: ["Some(Rc::new(RefCell::new(node)))"], say: root ? `Poruka je potrošena tačno do kraja, i vraćeno je ${code(show(back))}. Nigde nije pisalo koliko koje podstablo ima delova: čita se dok se ne popune sva obećana mesta.` : `Vraćeno je ${code("None")}, prazno stablo.` }));
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>${concept("obilazak-stabla", "Obilazak")} „čvor, levo, desno“ zove se preorder. Kad se u njega upišu i prazna mesta, zapis podstabla ima jednostavno pravilo: to je <b>ili taraba, ili broj iza kog slede dva takva zapisa</b>. Pravilo koje pominje samo sebe odmah daje ${concept("rekurzija", "rekurzivnu")} funkciju, i za pisanje i za čitanje.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: ${code("read")} pozvan na početku zapisa nekog podstabla potroši tačno taj zapis i vrati to podstablo. Za tarabu je očigledno: potroši jedan deo i vrati ${code("None")}. Za broj: po istoj tvrdnji, primenjenoj na manja podstabla, prvi poziv potroši tačno zapis levog, pa drugi počinje baš na zapisu desnog.</p>
        <p>Zato nigde ne mora da piše gde levo podstablo prestaje. Granica se nađe sama, kad se popuni poslednje obećano mesto.</p>`],
      ["Koliko je poruka duga", `
        <p>Stablo sa n čvorova ima 2n mesta za decu, a na n − 1 od njih je neki čvor. Ostaje n + 1 prazno mesto. Poruka zato ima 2n + 1 deo, bez obzira na oblik. Za 10.000 čvorova sa vrednostima ravnomerno od −1000 do 1000 to je oko 64.000 bajtova, a od toga tarabe sa zarezima zauzimaju oko 20.000.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> za obe funkcije: svaki deo se napiše i pročita jednom. <b>Memorija, O(h)</b> za otvorene pozive, uz samu poruku i samo stablo.</p>
        <p>Na lancu od 10.000 čvorova, najdubljem koji zadatak dozvoljava, čitanje je u izmerenom prevodu sa ${code("--release")} tražilo oko 1,6 MB stack-a, a pisanje oko 1,1 MB. To staje u 2 MB, koliko Rust daje novoj niti. Bez optimizacija čitanje traži oko 2,4 MB i tamo ne prolazi.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled čitanja.</b> Ako se prvo pročita desno, dobije se drugo stablo, i to bez ikakve greške.</li>
        <li><b>Svaki poziv svoj iterator.</b> Kad bi se delovi kopirali umesto da se dele, desno podstablo bi počelo od istog mesta kao levo.</li>
        <li><b>Zarez na kraju.</b> Posle poslednjeg zareza ${code("split")} daje još jedan, prazan deo. Ovde ne smeta, jer ga niko ne zatraži.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("parts.next()?.parse().ok()?")} spaja tri slučaja: nema više delova, deo je taraba, deo je broj. Prva dva daju ${code("None")}. Vidi ${concept("operator-upitnik", "operator ?")} i ${concept("parse", "parse")}.</li>
        <li>${code("&mut impl Iterator")} znači da pozivi pozajmljuju isti iterator, pa svaki nastavlja tamo gde je prethodni stao.</li>
        <li>${code("write!")} dopisuje broj pravo u postojeći ${code("String")}. Radi tek kad je uvezen ${code("std::fmt::Write")}; vidi ${concept("format", "format!")}.</li></ul>`],
    ],
  };

  // ---------- 2. nivo po nivo ----------
  /** Delovi po nivoima; `up` i `side` kažu čije je mesto. */
  function levelTokens(root) {
    const out = [], queue = [{ node: root, up: null, side: "" }];
    for (const x of queue) { out.push(x.node ? { ...x, t: String(x.node.val) } : { ...x, t: EMPTY }); if (x.node) queue.push({ node: x.node.left, up: x.node, side: "left" }, { node: x.node.right, up: x.node, side: "right" }); }
    return out;
  }
  const byLevel = {
    id: "nivoi", tab: "2. Nivo po nivo", name: "Nivo po nivo", file: "levels", title: "Red pamti ko još čeka svoju decu", height: H, technique: ["Level-order traversal"],
    time: "O(n)", space: "O(n)",
    lead: "Isti delovi, ali poređani po nivoima. Red čuva mesta koja tek treba zapisati, a pri čitanju čvorove koji još nisu dobili decu. Rekurzije nema.",
    pro: "Dubina nije opasnost, a poruka liči na zapis koji koristi sam LeetCode", con: "U redu stoji ceo nivo, a pri pisanju i sva prazna mesta; u merenju najsporije",
    why: [["Prednost", "Dubina ne troši stack, a nivoi se u poruci vide redom."], ["Mana", "Svaka veza prolazi kroz red, pa je sporije od rekurzije sa istom porukom."]],
    frames({ root }) {
      const f = [], all = levelTokens(root), ids = preorder(root).map((n) => n.id), slots = all.length;
      const spot = (x) => (x.node ? String(x.node.val) : EMPTY), queue = [all[0]];
      const line = (o) => ({ waitLabel: "red: mesta koja čekaju, prvo je levo", ...o });
      f.push(line({ root, msg: [], slots, wait: [{ t: spot(all[0]) }], hl: ["let mut waiting = VecDeque::from([root]);"], say: `U redu je na početku samo koren${root ? "" : ", a on je prazno mesto"}. Red čuva <b>mesta</b>, a ne čvorove, pa u njega ulaze i prazna.` }));
      let empties = 0;
      const seen = [];
      all.forEach((x, k) => {
        queue.shift();
        if (x.node) queue.push(...all.filter((y) => y.up === x.node));
        f.push(line({ root, L: x.node ? paint([x.node.id], "active", paint(queue.filter((y) => y.node).map((y) => y.node.id), "compare", paint(seen, "seen"))) : paint(queue.filter((y) => y.node).map((y) => y.node.id), "compare", paint(seen, "seen")), msg: written(all, k + 1), slots, wait: queue.map((y) => ({ t: spot(y), state: x.node && y.up === x.node ? "active" : "compare" })),
          hl: x.node ? ["waiting.push_back(node.left.clone());", "waiting.push_back(node.right.clone());"] : ['out.push_str("#,");'],
          say: x.node ? (k === 0 ? `Iz reda izlazi koren i piše se ${x.t}. Na kraj reda staju oba njegova mesta za decu, i ona prazna.` : `Izlazi ${x.t}. Njegova dva mesta idu na kraj reda, iza svih sa ovog nivoa.`)
            : !x.up ? "Izlazi prazno mesto: taraba, i red je prazan." : empties++ ? `Prazno mesto, ${sideName(x.side)} od ${x.up.val}: taraba.` : `Izlazi prazno mesto, ${sideName(x.side)} od ${x.up.val}. Piše se taraba, a u red ne ulazi ništa.` }));
        if (x.node) seen.push(x.node.id);
      });
      const dim = paint(ids, "dim"), rline = (o) => ({ root, L: dim, title: "stablo koje pravi deserialize", slots, waitLabel: "red: čvorovi koji čekaju svoju decu", ...o });
      // Čitanje: pravi čvorove iz teksta poruke, a id služi samo crtežu.
      let at = 0;
      const made = [], linked = [], parents = [];
      const read = () => { const x = all[at++]; if (x.t === EMPTY) return null; const n = { ...fresh(x.t), id: x.node.id }; made.push(n.id); parents.push(n); return n; };
      const back = read();
      const wait = () => parents.map((n) => ({ t: String(n.val), state: "compare" }));
      f.push(rline({ R: { root: back && root, made: [...made], linked: [], look: back ? { [back.id]: "active" } : {} }, msg: reading(all, [0], () => false), wait: wait(), hl: ["let root = node(parts.next()?)?;"], say: back ? `Sada čitanje. Prvi deo je koren, ${back.val}. On čeka svoju decu, pa ide u red.` : `Prvi deo je taraba, pa ${code("node")} vrati ${code("None")}, a upitnik završi celu funkciju.` }));
      let told = 0;
      while (parents.length) {
        const up = parents.shift(), i = at;
        up.left = read(); up.right = read();
        const got = [up.left, up.right].filter(Boolean);
        linked.push(...got.map((n) => n.id));
        f.push(rline({ R: { root, made: [...made], linked: [...linked], look: paint(got.map((n) => n.id), "active", paint(parents.map((n) => n.id), "compare", { ...paint(made, "seen"), [up.id]: "found" })) }, msg: reading(all, [i, i + 1], (j) => j < i), wait: wait(), hl: ["let left = node(parts.next()?);", "let right = node(parts.next()?);"],
          say: `${told++ ? "" : "Čitanje ide istim redom kao pisanje, pa su sledeća dva dela uvek deca prvog iz reda. "}Čvor ${up.val} uzima ${code(all[i].t)} i ${code(all[i + 1].t)}: ${got.length === 2 ? "ima oba deteta" : up.left ? `levo dete je ${up.left.val}, a desno nema` : up.right ? `levo nema, a desno dete je ${up.right.val}` : "nema dece"}.${got.length ? ` ${got.length === 2 ? "Oni idu" : "Ono ide"} na kraj reda.` : ""}` }));
      }
      f.push(finish(root, back, all, { wait: [], waitLabel: "red: čvorovi koji čekaju svoju decu", hl: root ? ["Some(root)"] : ["let root = node(parts.next()?)?;"], say: root ? `Red je prazan i sve je pročitano: ${code(show(back))}. Poruka ima iste delove kao kod rekurzije, samo drugačije poređane, pa je i jednako duga.` : `Vraćeno je ${code("None")}, prazno stablo.` }));
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>${concept("obilazak-po-nivoima", "Obilazak po nivoima")} koristi ${concept("vecdeque", "red")}: ono što je prvo ušlo, prvo izlazi. Pisanje iz reda uzima jedno mesto, a na kraj stavlja dva nova. Čitanje iz reda uzima roditelja, a iz poruke sledeća dva dela.</p>`],
      ["Zašto je tačno", `
        <p>Pri pisanju se mesta za decu stavljaju u red onim redom kojim njihovi roditelji izlaze. Zato u poruci deca prvog roditelja dolaze pre dece drugog, uvek po dva dela. Čitač drži roditelje u istom takvom redu, pa se dva dela i roditelj uvek poklope.</p>
        <p>Prazno mesto u red čitača ne ulazi, jer ono nema decu. Ni pisac za njega ne piše dva nova dela. Bitno je da se obojica drže istog dogovora.</p>`],
      ["Veza sa zapisom na LeetCode-u", `
        <p>Primeri u zadacima, kao ${code("[1, 2, 3, null, null, 4, 5]")}, su baš ovakav zapis. Razlika je što su tamo prazna mesta na samom kraju izostavljena. To se može uraditi i ovde: čitač bi deo koji nedostaje shvatio kao tarabu. Poruka bi bila kraća, ali bi čitanje imalo jedan slučaj više.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> <b>Memorija, O(n)</b>: u redu istovremeno stoji ceo jedan nivo, a poslednji nivo punog stabla je polovina svih čvorova. Pri pisanju u njemu stoje i sva njihova prazna mesta. Za lanac je red najviše par mesta dug.</p>`],
      ["Zamke", `
        <ul><li><b>Deca praznog mesta.</b> Kad bi se i za njih pisale tarabe, kao u nizu za ${concept("binaryheap", "hip")}, lanac od 10.000 čvorova bi tražio 2<sup>10.000</sup> mesta.</li>
        <li><b>Stek umesto reda.</b> Poslednje ubačeno bi izašlo prvo, i redosled poruke više ne bi odgovarao roditeljima.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("waiting.extend(left.clone())")}: ${code("Option")} se ponaša kao spisak od nula ili jednog elementa, pa se prazno mesto samo ne ubaci. Vidi ${concept("extend", "extend")}.</li>
        <li>${code("clone()")} ovde kopira vezu, a ne podstablo. Ista dva ${concept("rc-i-refcell", "Rc-a")} stoje u roditelju i u redu.</li>
        <li>${code("borrow_mut")} se uzima tek pošto su oba dela pročitana, i traje do kraja kruga.</li></ul>`],
    ],
  };

  // ---------- 3. jedan znak ----------
  const oneChar = {
    id: "jedan_znak", tab: "3. Jedan znak po čvoru", name: "Jedan znak po čvoru", file: "one_char", best: true, technique: ["Serialization", "Bit packing"], title: "Uz vrednost piše koju decu čvor ima", height: H,
    time: "O(n)", space: "O(h)",
    lead: "Prazna mesta se ne pišu. Umesto toga svaki čvor nosi dva bita: ima li levo i ima li desno dete. Sa vrednošću do 1000 sve staje u jedan znak. Čita se od kraja, pa su deca gotova pre roditelja.",
    pro: "Najkraća poruka i najbrže u merenju; ni pisanje ni čitanje nisu rekurzivni", con: "Oslanja se na to da su vrednosti od −1000 do 1000, a poruka nije čitljiva",
    why: [["Zašto ovo", "n znakova umesto 2n + 1 delova, bez pretvaranja brojeva u cifre i nazad."], ["Kada ne", "Kad vrednosti nemaju granicu, ili poruku treba da čita čovek: tada prvo rešenje."]],
    frames({ root }) {
      const f = [], all = packTokens(root), n = all.length, by = Object.fromEntries(preorder(root).map((x) => [x.id, x])), ids = Object.keys(by), wide = 80;
      const base = { root, slots: n, wide, label: "poruka: broj svakog znaka; ispod je šta znači" };
      const stack = root ? [root] : [], wline = "stek: čvorovi koji čekaju, vrh je desno", seen = [];
      const line = (list) => list.map((x, i) => ({ t: String(x.val), state: i === list.length - 1 ? "active" : "compare" }));
      f.push({ ...base, msg: [], wait: line(stack), waitLabel: wline, hl: ["let mut stack = Vec::from_iter(root);"], say: root ? "Na steku je na početku samo koren. Prazna mesta na njega nikad neće ni stići." : "Stablo je prazno, pa je prazan i stek. Petlja se neće izvršiti nijednom." });
      all.forEach((x, k) => {
        const node = stack.pop();
        if (node.right) stack.push(node.right);
        if (node.left) stack.push(node.left);
        f.push({ ...base, L: paint([node.id], "active", paint(stack.map((y) => y.id), "compare", paint(seen, "seen"))), msg: written(all, k + 1), wait: line(stack), waitLabel: wline,
          hl: k ? ["out.push(char::from_u32(code)", ...(flags(node) ? ["stack.extend(node.left.clone());"] : [])] : ["let code = val * 4 + has_left * 2 + has_right;"],
          say: k === 0 ? `Koren je ${node.val} i ${kids(node)}. Vrednost se pomeri za 1000 da ne bude negativna, pomnoži sa 4, i na to se dodaju 2 za levo i 1 za desno dete: (${node.val} + 1000) · 4 + ${flags(node)} = <b>${x.t}</b>. U tekst ide znak sa tim brojem.`
            : `${node.val} ${kids(node)}, pa je broj znaka (${node.val} + 1000) · 4 + ${flags(node)} = ${x.t}.${flags(node) === 3 ? " Na stek ide prvo desno pa levo, da bi levo izašlo prvo." : flags(node) === 0 && stack.length ? ` Sa steka je sledeći ${stack.at(-1).val}.` : ""}` });
        seen.push(node.id);
      });
      const done = [], made = [], linked = [], rl = "gotova podstabla bez roditelja, vrh je desno", dim = paint(ids, "dim");
      const right = { ...base, L: dim, title: "stablo koje pravi deserialize", waitLabel: rl };
      f.push({ ...right, R: { text: "još ništa" }, msg: reading(all, [], () => false), wait: [], none: "prazan tekst", hl: ["for c in data.chars().rev() {"], say: root ? `Poruka ima ${n} ${plural(n, "znak", "znaka", "znakova")}, tačno koliko i čvorova. Čita se <b>od kraja</b>. U poruci je roditelj uvek ispred svojih potomaka, pa otpozadi svaki čvor dolazi tek kad su mu oba podstabla već sastavljena.` : "Poruka je prazan tekst, i to je jedini slučaj kad je takva. Nema šta da se čita." });
      let told = 0;
      for (let i = n - 1; i >= 0; i--) {
        // Vrednost i oznake se računaju nazad iz broja, kao u Rustu.
        const c = Number(all[i].t), node = { ...fresh(Math.floor(c / 4) - SHIFT), id: all[i].node.id };
        if (c & 2) node.left = done.pop();
        if (c & 1) node.right = done.pop();
        const got = [node.left, node.right].filter(Boolean);
        done.push(node); made.push(node.id); linked.push(...got.map((x) => x.id));
        const waiting = done.map((x) => x.id);
        f.push({ ...right, R: { root, made: [...made], linked: [...linked], look: { ...paint(waiting, "compare", paint(made, "seen")), [node.id]: "active" } }, msg: reading(all, [i], (j) => j > i), wait: line(done),
          hl: got.length === 0 ? ["let mut node = TreeNode::new((code / 4) as i32 - SHIFT);"] : [...(c & 2 ? ["node.left = done.pop();"] : []), ...(c & 1 ? ["node.right = done.pop();"] : [])],
          say: `${c} : 4 = ${Math.floor(c / 4)} i ostatak ${c % 4}. Vrednost je ${node.val}, a ostatak kaže: ${kids(node)}. ${got.length === 2 ? `Sa vrha se skida prvo levo, ${node.left.val}, pa desno, ${node.right.val}.${told++ ? "" : " Desno je u poruci iza levog, pa je otpozadi pročitano ranije i leži dublje."}` : got.length ? `Sa vrha se skida ${got[0].val}, i postaje ${node.left ? "levo" : "desno"} dete.` : i === n - 1 && n > 1 ? "Gotov je odmah, i čeka svog roditelja." : "Ni njemu ništa ne treba, pa čeka."}` });
      }
      f.push({ ...finish(root, done.pop() ?? null, all, { ...base, none: "prazan tekst", wait: [], waitLabel: rl, hl: ["for c in data.chars().rev() {"] }), say: root ? `Ostalo je jedno podstablo, a to je celo stablo: ${code(show(root))}. Nijedna veza nije tražena naknadno, jer je svaki čvor svoju decu uzeo pre nego što je i sam odložen.` : `${code("done.pop()")} na praznom spisku daje ${code("None")}, a to je baš prazno stablo.` });
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Tarabe kažu gde podstabla <b>nema</b>, i ima ih više nego čvorova. Kraće je da svaki čvor kaže šta <b>ima</b>. Za to su dovoljna dva bita. Vrednost od −1000 do 1000 ima 2.001 mogućnost, sa dva bita to je najviše 8.004 različita broja, a ${code("char")} u Rustu ih prima preko milion. Zato je ceo čvor jedan znak, i nikakav razdvajač nije potreban.</p>
        <p>Ovo je ${concept("pakovanje-u-bite", "pakovanje u bite")}. Množenje sa 4 pravi mesta za dva bita, a deljenje sa 4 ih skida.</p>`],
      ["Zašto se čita od kraja", `
        <p>U poruci je redosled: čvor, celo levo, celo desno. Pročitano otpozadi: celo desno, celo levo, čvor. Dakle kad se stigne do čvora, oba njegova podstabla su već sastavljena i čekaju na steku, levo na vrhu. Čvor skine onoliko koliko mu bitovi kažu, i sam postane gotovo podstablo.</p>
        <p>To je isti trik kao u ${concept("obrnuta-poljska-notacija", "obrnutoj poljskoj notaciji")}, gde operator skida svoje gotove operande. Vidi i ${concept("od-dece-ka-roditelju", "od dece ka roditelju")}.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog znaka na steku stoje tačno ona podstabla koja su cela pročitana, a roditelj im još nije. Skinuti levi i desni su baš deca tekućeg čvora, jer se između čvora i njegove dece u poruci nalaze samo delovi tih istih podstabala, a oni su do tada spojeni. Na kraju ostaje jedno podstablo bez roditelja, a to je koren.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> <b>Memorija, O(h)</b> za stek: na njemu ne čeka više od jednog podstabla po nivou, plus tekući čvor.</p>
        <p>Poruka za 10.000 čvorova sa vrednostima ravnomerno od −1000 do 1000 ima 10.000 znakova i oko 27.000 bajtova, prema oko 64.000 u prva dva rešenja. Znak sa brojem od 2.048 naviše u UTF-8 zauzima tri bajta, a manji jedan ili dva.</p>`],
      ["Zamke", `
        <ul><li><b>Granica vrednosti.</b> Ovo važi samo zato što zadatak garantuje do 1000. Za ceo ${code("i32")} vrednost i oznake ne staju u jedan znak. Tada ostaje ista ideja, ali se uz oznake piše broj promenljive dužine.</li>
        <li><b>Zabranjeni brojevi.</b> Između 55.296 i 57.343 nema znakova. Najveći ovde je 8.003, pa se do njih ne stiže.</li>
        <li><b>Poruka koja ide kroz tuđ program.</b> Među znakovima su i nula, novi red i drugi nevidljivi. Ako ih nešto usput izmeni, stablo se ne može vratiti.</li>
        <li><b>Neispravna poruka.</b> Kod je pravi sam za sebe i ne proverava ulaz. Pogrešni bitovi bi tiho dali drugo stablo.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("char::from_u32")} vraća ${code("Option")}, jer nije svaki broj znak. Vidi ${concept("char-from", "char::from")}. ${code("expect")} ovde kaže koje pravilo mora da bude prekršeno da bi program stao.</li>
        <li>${code("data.chars().rev()")} čita znakove od kraja bez pravljenja niza, jer se u UTF-8 početak znaka prepoznaje i otpozadi. Vidi ${concept("rev", "rev")}.</li>
        <li>Čvor je pri čitanju obična vrednost dok mu se ne upišu deca. Tek onda ide u ${code("Rc<RefCell>")}, pa nema nijednog ${code("borrow_mut")}.</li>
        <li>${code("Vec::from_iter(root)")}: od ${code("Option")}-a nastaje niz sa nula ili jednim elementom.</li></ul>`],
    ],
  };

  LC.start({
    number: 297, title: "Serialize and Deserialize Binary Tree", difficulty: "Teško", url: "https://leetcode.com/problems/serialize-and-deserialize-binary-tree/", strict: true,
    meta: {
      date: "2026-12-25",
      card: "stablo",
      summary: "Binarno stablo pretvori u tekst, i iz tog teksta vrati isto stablo.",
      topics: ["Binary tree", "Recursion", "Strings"],
      techniques: ["Bit packing", "Level-order traversal", "Recursion", "Serialization", "Tree traversal"],
      structures: ["Binary tree", "Stack", "String", "VecDeque"],
      rust: ["? operator", "borrow and borrow_mut", "char::from", "clone", "extend", "format!", "impl and methods", "impl Iterator", "let else", "parse", "push and pop", "Rc and RefCell", "rev", "split", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 46 }],
      presets: [
        { label: "Ista vrednost dvaput", values: { t: "5, 3, -2, null, 3, 7" } },
        { label: "LeetCode 1", values: { t: "1, 2, 3, null, null, 4, 5" } },
        { label: "LeetCode 2: prazno stablo", values: { t: "" } },
        { label: "Jedan čvor", values: { t: "0" } },
        { label: "Lanac ulevo", values: { t: "1, 2, null, 3, null, 4, null, 5" } },
        { label: "Cik-cak", values: { t: "1, null, 1, 1, null, null, 1" } },
        { label: "Najveće vrednosti", values: { t: "1000, -1000, 1000, -1000, null, null, 0" } },
      ],
      parse(v) {
        let root;
        try { root = tree.parse(v.t); } catch (e) { throw new Error(`stablo: ${LC.esc(e.message)}.`); }
        const all = preorder(root);
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((x) => x.val < -1000 || x.val > 1000)) throw new Error("stablo: vrednosti su od −1000 do 1000.");
        // -0 iz unosa je obična nula.
        for (const x of all) x.val = x.val || 0;
        return { root };
      },
      random(rnd) {
        const wide = [1, 9, 1000][Math.floor(rnd() * 3)];
        const grow = (n, room) => {
          if (!n) return null;
          const half = 2 ** (room - 1) - 1, lo = Math.max(0, n - 1 - half), hi = Math.min(n - 1, half), left = lo + Math.floor(rnd() * (hi - lo + 1));
          return { val: Math.round((rnd() * 2 - 1) * wide) || 0, left: grow(left, room - 1), right: grow(n - 1 - left, room - 1) };
        };
        return { root: tree.parse(tree.format(grow(Math.floor(rnd() * (MAX_NODES + 1)), MAX_LEVELS))) };
      },
      /** Nezavisno od scena: odgovor se pročita kao stablo i uporedi mesto po mesto. */
      valid({ root }, a) {
        const back = tree.parse(a), same = (x, y) => (!x || !y ? x === y : x.val === y.val && same(x.left, y.left) && same(x.right, y.right));
        return same(root, back);
      },
    },
    scenes: [task, recursion, byLevel, oneChar],
    compare: {
      nLabel: "broj čvorova",
      layouts: [["both", "oba koraka"], ["write", "samo serialize"], ["read", "samo deserialize"], ["chain", "lanac, oba koraka"]],
      race: [10, 100, 1000, 10000],
      benchNote: "Vreme je za jedno stablo. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, a svaki poziv dobija drugo stablo, nasumičnog oblika i sa vrednostima od −1000 do 1000. Pravljenje ulaza i oslobađanje oba stabla se ne mere.",
      verdictTitle: "Izabrano: jedan znak po čvoru",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { preorder: "čvor, levo, desno", levels: "nivo po nivo" }, kinds = { both: "oba koraka", write: "pisanje", read: "čitanje", chain: "lanac" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((o) => Object.keys(names).filter((k) => o[k] < o.one_char * 0.97).map((k) => `${kinds[l]}, n = ${num(o.n)}, ${names[k]}: ${t(o[k])} prema ${t(o.one_char)}`)));
        const b = at("both", 10000), w = at("write", 10000), r = at("read", 10000), c = at("chain", 10000);
        return `<p>Sva tri rešenja su O(n), pa odlučuje merenje. Za 10.000 čvorova oba koraka zajedno traju ${t(b.one_char)}, prema ${t(b.preorder)} za rekurziju i ${t(b.levels)} za nivoe.</p>
        <ul><li><b>Pisanje</b> je ${x(w.preorder, w.one_char)} puta brže od rekurzije: broj se ne pretvara u cifre, a prazna mesta se ne pišu.</li>
        <li><b>Čitanje</b> je ${x(r.preorder, r.one_char)} puta brže. Tu je razlika manja, jer sva tri moraju da zauzmu memoriju za isti broj čvorova.</li>
        <li><b>Lanac:</b> odnos prema rekurziji je ${x(c.preorder, c.one_char)}, a važnije je da ovde nema otvorenih poziva, pa dubina nije opasnost.</li>
        <li><b>Gde izabrano gubi u brzini:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom rasporedu i veličini"}.</li>
        <li><b>Gde gubi inače:</b> poruka se ne može čitati okom, i važi samo za vrednosti od −1000 do 1000. Bez te granice bi od ova tri izbor bio prvo rešenje.</li></ul>`;
      },
      article: [
        ["Kako svako beleži oblik", `
          <table><thead><tr><th>rešenje</th><th>oblik</th><th>delova poruke</th><th>pri čitanju pamti</th></tr></thead><tbody>
          <tr><td>čvor, levo, desno</td><td>taraba na praznom mestu</td><td>2n + 1</td><td>otvorene pozive</td></tr>
          <tr><td>nivo po nivo</td><td>taraba na praznom mestu</td><td>2n + 1</td><td>red čvorova bez dece</td></tr>
          <tr><td>jedan znak po čvoru</td><td>dva bita uz vrednost</td><td>n</td><td>stek gotovih podstabala</td></tr></tbody></table>`],
        ["Odakle razlika u brzini", `
          <p>Prva dva rešenja prave tekst koji čovek može da pročita. To se plaća dvaput: pri pisanju se broj deli na cifre, a pri čitanju se prvo traži zarez, pa se cifre sabiraju nazad. Treće rešenje broj samo pomnoži i podeli sa 4.</p>
          <p>Drugi deo razlike je količina: tarabe udvostruče broj delova koje treba obići. Nivoi su pri tome sporiji od rekurzije iako pišu iste delove, jer svaka veza još mora da uđe u red i iz njega izađe.</p>`],
        ["U stvarnom programu", `
          <p>Stablo se obično čuva kroz gotovu biblioteku, na primer kao JSON, gde ugnježdene zagrade nose oblik. To je prvo rešenje u drugom ruhu, sa istom slabom tačkom: čitanje je rekurzivno, pa biblioteke ograničavaju dubinu. Kad je stablo duboko ili poruka mora da bude mala, uzima se zapis kao u trećem: niz čvorova, svaki sa podatkom koliko dece ima.</p>
          <p>U oba slučaja na početak poruke vredi staviti broj verzije. Čitač koji zna samo stari oblik tada može da odbije novi, umesto da vrati pogrešno stablo.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Zagrade, ${code("1(2)(3(4)(5))")}.</b> Isti preorder, samo oblik beleže zagrade umesto taraba. Za dete koje postoji samo desno i dalje treba prazan par.</li>
          <li><b>Preorder sa sopstvenim stekom.</b> Prvo rešenje bez rekurzije. Poruka ostaje ista, pa ostaju i cifre i tarabe.</li>
          <li><b>Dva obilaska.</b> Ne radi, jer se vrednosti ponavljaju. Mogli bi se zapisati redni brojevi umesto vrednosti, ali je to duže od svega ovde.</li>
          <li><b>Mesto čvora u punom stablu,</b> parovi (mesto, vrednost). Broj mesta se na svakom nivou udvostruči, pa na lancu od 10.000 čvorova ne staje ni u jedan celobrojni tip.</li></ul>`],
      ],
    },
  });
})();
