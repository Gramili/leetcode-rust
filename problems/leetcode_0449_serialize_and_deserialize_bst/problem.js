// Serialize and Deserialize BST: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const bytes = (n) => `${n} ${plural(n, "bajt", "bajta", "bajtova")}`;
  const list = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);

  // ---------- račun ----------
  const MAX_NODES = 8, MAX_LEVELS = 5, MAX_VAL = 10000, EMPTY = "#";
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const preorder = (n) => (n ? [n, ...preorder(n.left), ...preorder(n.right)] : []);
  const show = (root) => `[${tree.format(root)}]`;
  const fresh = (val, id) => ({ id, val, left: null, right: null });
  /** Delovi prve poruke; prazno mesto zna samo čije je, zbog crteža i objašnjenja. */
  const markTokens = (spot, up = null, side = "") => (spot ? [{ t: String(spot.val), node: spot }, ...markTokens(spot.left, spot, "left"), ...markTokens(spot.right, spot, "right")] : [{ t: EMPTY, up, side }]);
  const plain = (root) => preorder(root).map((n) => ({ t: String(n.val), node: n }));
  const pairs = (root) => preorder(root).map((n) => ({ t: `${Math.floor(n.val / 128)} ${n.val % 128}`, node: n, sub: String(n.val) }));
  const textSize = (tokens) => tokens.reduce((sum, x) => sum + x.t.length + 1, 0);
  const sideName = (s) => (s === "left" ? "levo" : "desno");
  /** Čije je dete čvor, npr. „levo dete od 120“. */
  const sideOf = (root, n) => { const up = preorder(root).find((p) => p.left === n || p.right === n); return `${up.left === n ? "levo" : "desno"} dete od ${up.val}`; };
  const limit = (u) => (u === Infinity ? "bez granice" : `manje od ${u}`);

  // ---------- crtanje ----------
  const SIZE = 38, H = 452, SPOT = { y: 54, width: 330, dx: 46, dy: 48 };
  const paint = (ids, state, base = {}) => { const out = { ...base }; for (const i of ids) out[i] = state; return out; };
  /** Red polja sleva. Mesta zavise samo od `slots`, pa se polja ne pomeraju dok red raste. */
  function strip(key, y, label, items, slots, none, max) {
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
    const out = [mark.text("tl", 190, 18, "root: ulaz za serialize", { anchor: "middle", cls: "label", size: 14 })];
    if (f.root) out.push(...tree.marks(f.root, { ...SPOT, x: 190, size: SIZE, look: (n) => ({ state: f.L?.[n.id] ?? "idle" }) }));
    else out.push(mark.text("l0", 190, 60, "prazno stablo: None", { anchor: "middle", size: 15 }));
    if (f.title) out.push(mark.text("tr", 570, 18, f.title, { anchor: "middle", cls: "label", size: 14 }));
    if (f.R?.root) {
      const { root, made, linked, look } = f.R;
      const keep = (m) => { const id = Number(m.key.slice(2)); return m.type === "link" ? !linked || linked.includes(id) : !made || made.includes(id); };
      out.push(...tree.marks(root, { ...SPOT, x: 570, size: SIZE, key: "r", look: (n) => ({ state: look?.[n.id] ?? "idle" }) }).filter(keep));
    } else if (f.R) out.push(mark.text("r0", 570, 60, f.R.text ?? "prazno stablo: None", { anchor: "middle", size: 15 }));
    out.push(...strip("m", 306, f.label ?? "poruka: jedan String", f.msg, f.slots, f.none ?? "još ništa", f.wide ?? 48));
    if (f.wait) out.push(...strip("w", 392, f.waitLabel, f.wait, 9, "prazno", 78));
    return out;
  }
  const written = (all, k) => all.slice(0, k).map((x, i) => ({ t: x.t, sub: x.sub, state: i === k - 1 ? "active" : "seen" }));
  const reading = (all, now, done) => all.map((x, i) => ({ t: x.t, sub: x.sub, state: now === i ? "active" : i < done ? "seen" : "idle" }));
  const RIGHT = "stablo koje pravi deserialize";
  const finish = (root, back, all, o) => ({ root, title: "stablo koje vraća deserialize", msg: all.map((x) => ({ t: x.t, sub: x.sub, state: "seen" })), slots: all.length, L: paint(preorder(root).map((n) => n.id), "seen"), answer: show(back), ...o, R: { root, look: paint(preorder(root).map((n) => n.id), "found") } });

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
  /** Par u obilasku levo, čvor, desno na kom vrednosti opadnu. */
  function broken(root) { const all = tree.inorder(root), i = all.findIndex((n, k) => k && all[k - 1].val > n.val); return [all[i - 1], all[i]]; }
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Kod stabla pretrage vrednosti same otkriju oblik", height: H,
    lead: "Stablo pretrage treba pretvoriti u tekst, i iz tog teksta ga ponovo napraviti. Oblik teksta je slobodan, ali treba da bude što kraći. Poredak vrednosti tu štedi mesto.",
    frames({ root }) {
      const f = [], all = preorder(root), n = all.length, msg = plain(root), slots = 2 * n + 1, other = root && lookalike(root);
      const same = (state) => msg.map((x) => ({ t: x.t, state }));
      f.push({ root, msg: [], slots, none: "?", say: root ? `Stablo ima ${nodes(n)}, povezanih adresama. Adrese van ovog programa ne znače ništa, pa od stabla treba napraviti tekst, i to <b>što kraći</b>. Iz njega se mora vratiti isto stablo, sa istim oblikom.` : `Stablo sme da bude prazno. I iz takve poruke mora da se vrati ${code("None")}.` });
      const full = markTokens(root).map((x) => ({ t: x.t, state: x.t === EMPTY ? "compare" : "idle" }));
      f.push({ root, msg: full, slots, label: "kao za bilo koje binarno stablo: i prazna mesta", L: paint(all.map((x) => x.id), "active"), say: root ? `Kod običnog stabla se uz vrednosti pišu i prazna mesta, ovde kao tarabe. Od ${slots} delova poruke je ${n + 1} ${plural(n + 1, "taraba", "tarabe", "taraba")}. Pitanje je da li stablu pretrage uopšte trebaju.` : "Obično binarno stablo bi se zapisalo jednom tarabom. Ovde ni ona nije potrebna: prazan tekst je dovoljan." });
      if (root) f.push({ root, msg: same("active"), slots, label: "samo vrednosti, redom čvor, levo, desno", L: paint(all.map((x) => x.id), "seen"), say: `Pokušaj bez njih: samo vrednosti, redom čvor, pa sve levo, pa sve desno. Taj redosled se zove preorder. Za obično stablo to nije dovoljno.` });
      if (other) {
        const [a, b] = broken(other);
        f.push({ root, title: "isti preorder, drugi oblik", R: { root: other, look: { [a.id]: "compare", [b.id]: "compare" } }, msg: same("idle"), slots, label: "isti tekst za oba oblika", L: paint(all.map((x) => x.id), "seen"),
          say: `Stablo desno ima drugi oblik, a isti preorder. Ali ono <b>nije stablo pretrage</b>: ${a.val} je levo od ${b.val}, iako je veće. Kad je poznato da je stablo uređeno, ovaj oblik ne dolazi u obzir.` });
      }
      if (n > 1) {
        const small = all.filter((x) => x.val < root.val), big = all.filter((x) => x.val > root.val), look = { ...paint(small.map((x) => x.id), "compare"), ...paint(big.map((x) => x.id), "seen"), [root.id]: "active" };
        f.push({ root, L: look, msg: msg.map((x) => ({ t: x.t, state: look[x.node.id] })), slots, label: "prvi je koren, pa svi manji, pa svi veći",
          say: `Zašto postoji samo jedan ispravan oblik: prvi broj je koren, ${root.val}. ${small.length && big.length ? `Iza njega stoje svi manji (${small.map((x) => x.val).join(", ")}), pa svi veći (${big.map((x) => x.val).join(", ")}).` : small.length ? "Svi ostali su manji, pa je desno prazno." : "Svi ostali su veći, pa je levo prazno."} Manji mogu da budu samo levo, veći samo desno, a isto pravilo zatim deli svaku od te dve grupe.` });
      }
      const [m, p] = [textSize(markTokens(root)), textSize(msg)];
      f.push(finish(root, readBounds(msg).root, msg, { slots, say: root ? `Vraćeno je ${code(show(root))}. Za ovo stablo poruka sa tarabama ima ${bytes(m)}, samo vrednosti sa zarezima ${bytes(p)}, a po dva bajta za svaku vrednost ${bytes(2 * n)}.` : `Od praznog teksta nastaje prazno stablo, ${code("[]")}.` }));
      return f;
    },
    draw,
    article: [
      ["Zadatak svojim rečima", `
        <p>Napiši strukturu ${code("Codec")} sa dve funkcije: ${code("serialize")} od ${concept("binarno-stablo-pretrage", "stabla pretrage")} pravi ${code("String")}, a ${code("deserialize")} od tog teksta pravi novo, jednako stablo. Primer: od ${code("[2, 1, 3]")} posle oba koraka ponovo nastaje ${code("[2, 1, 3]")}.</p>
        <p>Isto se traži u zadatku ${problem("0297", "serialize_deserialize_binary_tree", "", "297")}, za bilo koje binarno stablo. Ovde postoje dve razlike: stablo je uređeno, i traži se što kraća poruka.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 10<sup>4</sup>.</li>
        <li>Vrednosti su od 0 do 10<sup>4</sup>, i ulaz je sigurno stablo pretrage, pa su sve različite.</li>
        <li>Oblik nije ograničen: sme da bude i lanac od 10.000 čvorova.</li></ul>`],
      ["Dokaz da je preorder dovoljan", `
        <p>Tvrdnja: za dati niz postoji <b>najviše jedno</b> stablo pretrage čiji je to preorder. Dokaz ide po dužini niza.</p>
        <ul><li>Prazan niz ima samo prazno stablo.</li>
        <li>Prvi broj neprazan niza je koren, jer preorder čvor piše pre svega ispod njega.</li>
        <li>Svaki broj manji od korena mora da bude u levom podstablu, a svaki veći u desnom. Tu nema izbora. Zato je poznato koji brojevi čine preorder levog, a koji desnog podstabla.</li>
        <li>Oba dela su kraća od celog niza, pa za svaki postoji najviše jedno stablo. Dakle i celo stablo je jedno.</li></ul>
        <p>Pošto je niz nastao od stvarnog stabla, bar jedno postoji, i to je baš ono.</p>`],
      ["Zašto to ne važi za obično stablo", `
        <p>Treći korak dokaza koristi poredak. Bez njega za broj iza korena ne piše da li je levo ili desno. Najmanji primer su dva čvora: 1 sa levim detetom 2 i 1 sa desnim detetom 2 imaju isti preorder, ${code("1, 2")}. Od ta dva samo je drugo stablo pretrage.</p>
        <p>Ni drugi redosled ne pomaže uvek: levo, čvor, desno kod stabla pretrage daje samo uređen niz, isti za svaki oblik. O tome koji su obilasci dovoljni govori ${concept("stablo-iz-obilazaka", "Tree from traversals")}.</p>`],
      ["Zamke", `
        <ul><li><b>Uređen niz nije dovoljan.</b> Iz njega se dobija neko stablo pretrage, ali ne obavezno početno.</li>
        <li><b>Prazno stablo.</b> Poruka je tada prazan tekst, a ${code('"".split(",")')} ipak daje jedan deo, i to prazan.</li>
        <li><b>Nula je vrednost.</b> Ne može da služi kao oznaka za prazno mesto.</li>
        <li><b>Dubina.</b> Lanac od 10.000 čvorova je dozvoljen, pa rekurzija ide isto toliko duboko.</li></ul>`],
    ],
  };

  // ---------- 1. sa oznakama ----------
  const marks = {
    id: "oznake", tab: "1. Oznake za prazno", name: "Oznake za prazno", file: "empty_marks", title: "Piši i prazna mesta, kao da poretka nema", height: H, technique: ["Serialization", "Recursion"],
    time: "O(n)", space: "O(h)",
    lead: "Postupak iz zadatka 297: čvor, levo, desno, a za prazno mesto taraba. Radi za svako binarno stablo, i baš zato ne koristi ono što se ovde zna. Služi kao merilo.",
    pro: "Radi i kad stablo nije uređeno, i kad se vrednosti ponavljaju", con: "Preko polovine delova poruke su tarabe; najduža poruka od tri",
    why: [["Prednost", "Ista poruka i isti kod za svako binarno stablo."], ["Mana", "Piše n + 1 tarabu koju čitač može i sam da izračuna."]],
    frames({ root }) {
      const f = [], all = markTokens(root), slots = all.length, ids = preorder(root).map((n) => n.id), by = Object.fromEntries(preorder(root).map((n) => [n.id, n])), open = [];
      const calls = (now) => open.map((i) => ({ t: String(by[i].val), state: i === now ? "active" : "compare" })), W = "otvoreni pozivi";
      f.push({ root, msg: [], slots, wait: [], waitLabel: W, hl: ["put(&root, &mut out);"], say: "Pisanje počinje od korena. Tekst je prazan." });
      // Uzastopne tarabe idu u isti kadar: za čitaoca su jedan korak.
      const steps = [];
      all.forEach((x, k) => { if (x.node || !steps.length || all[steps.at(-1).at(-1)].node) steps.push([k]); else steps.at(-1).push(k); });
      const seen = [];
      let told = 0;
      for (const step of steps) {
        const x = all[step[0]], last = step.at(-1), at = x.node ?? all[last].up;
        if (x.node) { while (open.length && by[open.at(-1)].left !== x.node && by[open.at(-1)].right !== x.node) open.pop(); open.push(x.node.id); } else if (at) while (open.at(-1) !== at.id) open.pop();
        f.push({ root, L: at ? { ...paint(seen, "seen"), ...paint(open, "compare"), [at.id]: "active" } : {}, msg: all.slice(0, last + 1).map((y, i) => ({ t: y.t, state: i >= step[0] ? "active" : "seen" })), slots, wait: calls(at?.id), waitLabel: W,
          hl: [x.node ? 'write!(out, "{},", node.val).unwrap();' : 'out.push_str("#,");'],
          say: x.node ? `Piše se ${x.t}${seen.length ? `, ${by[open.at(-2)].left === x.node ? "levo" : "desno"} dete od ${by[open.at(-2)].val}` : ", koren"}.` : !x.up ? "Koren ne postoji: jedna taraba je cela poruka."
            : `${step.length === 1 ? "Taraba" : `${step.length} tarabe`.replace(/^([5-9]) tarabe/, "$1 taraba")}: ${list(step.map((i) => `${sideName(all[i].side)} od ${all[i].up.val}`))} nema ničega.${told++ ? "" : " Da se ovo ne zapiše, kod običnog stabla se ne bi znalo gde ide sledeća vrednost."}` });
        if (x.node) seen.push(x.node.id);
      }
      const dim = paint(ids, "dim"), made = [], linked = [];
      open.length = 0;
      f.push({ root, title: RIGHT, R: { text: "još ništa" }, L: dim, msg: reading(all, -1, 0), slots, wait: [], waitLabel: W, hl: ["read(&mut data.split(','))"], say: "Sada čitanje. Vidi se samo tekst, isečen na zarezima. Vrednosti se neće porediti ni u jednom koraku." });
      let at = 0;
      const read = (up, side) => {
        const x = all[at++];
        if (x.t === EMPTY) return null;
        const node = fresh(Number(x.t), x.node.id), k = at - 1;
        open.push(node.id); made.push(node.id);
        const from = steps.find((s) => s.at(-1) === k - 1 && !all[s[0]].node);
        f.push({ root, title: RIGHT, L: dim, R: { root, made: [...made], linked: [...linked], look: { ...paint(linked, "seen"), ...paint(open, "compare"), [node.id]: "active" } }, msg: reading(all, k, k), slots, wait: calls(node.id), waitLabel: W, hl: ["let val = parts.next()?.parse().ok()?;"],
          say: !up ? `Prvi deo je ${x.t}: koren. Sledi njegovo levo podstablo, pa desno.` : `${from ? `${from.length === 1 ? "Taraba je popunila mesto" : "Tarabe su popunile mesta"} ${list(from.map((i) => `${sideName(all[i].side)} od ${all[i].up.val}`))}. ` : ""}${x.t} zato ide <b>${sideName(side)} od ${up.val}</b>.` });
        node.left = read(node, "left"); node.right = read(node, "right");
        open.pop(); linked.push(node.id);
        return node;
      };
      const back = read(null, "");
      const size = textSize(all);
      f.push(finish(root, back, all, { wait: [], waitLabel: W, hl: ["Some(Rc::new(RefCell::new(node)))"], say: root ? `Vraćeno je ${code(show(back))}. Poruka ima ${slots} delova, ukupno ${bytes(size)}. Od toga tarabe sa zarezima zauzimaju ${2 * (ids.length + 1)}.` : `Taraba nije broj, pa je vraćeno ${code("None")}.` }));
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Zapis podstabla je ili taraba, ili vrednost iza koje slede dva takva zapisa. Zato se pri čitanju uvek zna gde se podstablo završava, i bez ijednog poređenja vrednosti. Postupak je korak po korak objašnjen u zadatku ${problem("0297", "serialize_deserialize_binary_tree", "preorder", "297")}.</p>`],
      ["Zašto je tačno", `
        <p>${code("read")} pozvan na početku zapisa nekog podstabla potroši tačno taj zapis. Za tarabu je to jedan deo. Za vrednost prvi poziv po istoj tvrdnji potroši levi zapis, pa drugi počinje baš na desnom.</p>`],
      ["Koliko je poruka duga", `
        <p>Stablo sa n čvorova ima n + 1 prazno mesto, bez obzira na oblik. Svako zauzima dva bajta, tarabu i zarez, ukupno 2n + 2. Za 10.000 čvorova sa vrednostima od 1 do 10.000 poruka ima 68.896 bajtova, a samo tarabe 20.002. To je više nego <b>cela</b> poruka trećeg rešenja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> <b>Memorija, O(h)</b> za otvorene pozive, uz poruku i stablo. Za lanac od 10.000 čvorova čitanje je u prevodu sa ${code("--release")} tražilo oko 1,6 MB stack-a, a pisanje oko 1 MB. Bez optimizacija oba traže oko 2,4 MB, više od 2 MB koliko Rust daje novoj niti.</p>`],
      ["Kada ovo ipak uzeti", `
        <p>Kad stablo nije uređeno, ili kad su dozvoljene jednake vrednosti a nije dogovoreno na kojoj su strani. Tada poredak ne kaže dovoljno, i oblik mora da piše u poruci.</p>`],
    ],
  };

  // ---------- 2. granice ----------
  /** Zaista čita vrednosti kao rekurzija u Rustu. `see` dobija uzimanje (`take`) i odbijanje (`skip`). */
  function readBounds(tokens, see) {
    let at = 0;
    const open = [], linked = [];
    const read = (up, side, upper) => {
      const val = at < tokens.length ? Number(tokens[at].t) : null;
      if (val === null || val >= upper) { see?.({ skip: true, up, side, upper, val }); return null; }
      const node = fresh(val, tokens[at].node.id);
      open.push({ node, upper });
      see?.({ take: true, i: at++, node, up, side, upper, open: [...open], linked: [...linked] });
      if (!see) at++;
      node.left = read(node, "left", val); node.right = read(node, "right", upper);
      open.pop(); linked.push(node.id);
      return node;
    };
    return { root: read(null, "", Infinity) };
  }
  const bounds = {
    id: "granice", tab: "2. Granice", name: "Granice", file: "bounds", title: "Vrednost koja ne sme ovde ostaje za nekog višeg", height: H, technique: ["Serialization", "Tree from traversals"],
    time: "O(n)", space: "O(h)",
    lead: "Tarabe se izostave. Pri čitanju svako prazno mesto ima gornju granicu: levo od čvora sve mora da bude manje od njega. Ako je sledeća vrednost prevelika, mesto ostaje prazno.",
    pro: "Kratko, a poruka je i dalje čitljiv spisak brojeva", con: "Dubina poziva prati dubinu stabla; brojevi se pretvaraju u cifre i nazad",
    why: [["Prednost", "Jedna provera zamenjuje sve tarabe."], ["Mana", "Lanac od 10.000 čvorova otvori 10.000 poziva, a svaka vrednost je i dalje do pet cifara i zarez."]],
    frames({ root }) {
      const f = [], all = plain(root), slots = all.length, ids = all.map((x) => x.node.id), W = "otvoreni pozivi; ispod je granica upper";
      f.push({ root, msg: [], slots, hl: ["put(&root, &mut out);"], say: "Pisanje je isto kao pre, samo se na praznom mestu ne upiše ništa." });
      all.forEach((x, k) => f.push({ root, L: { ...paint(ids.slice(0, k), "seen"), [x.node.id]: "active" }, msg: written(all, k + 1), slots, hl: ['write!(out, "{},", node.val).unwrap();'], say: k === 0 ? `Koren, ${x.t}.` : k === all.length - 1 ? `Na kraju ${x.t}. Poruka je gotova: ${slots} umesto ${2 * slots + 1} delova.` : `Zatim ${x.t}, ${sideOf(root, x.node)}.${k === 1 ? " Prazna mesta se preskaču bez traga." : ""}` }));
      const calls = (open) => open.map((o, i) => ({ t: String(o.node.val), sub: o.upper === Infinity ? "sve" : `<${o.upper}`, state: i === open.length - 1 ? "active" : "compare" })), dim = paint(ids, "dim");
      f.push({ root, title: RIGHT, R: { text: "još ništa" }, L: dim, msg: reading(all, -1, 0), slots, none: "prazan tekst", wait: [], waitLabel: W, hl: ["read(&mut vals.peekable(), i32::MAX)"], say: root ? "Čitanje. Za koren nema granice, jer sme da bude bilo šta. Svaki naredni poziv dobija granicu, i uzima samo ono što je manje od nje." : "Poruka je prazan tekst. Prvi deo nije broj, pa je spisak vrednosti prazan." });
      const made = [];
      let skips = [], told = 0, first = 0;
      const { root: back } = readBounds(all, (s) => {
        if (s.skip) { skips.push(s); return; }
        const v = s.node.val, refused = skips; skips = [];
        made.push(s.node.id);
        f.push({ root, title: RIGHT, L: dim, R: { root, made: [...made], linked: s.linked, look: { ...paint(s.linked, "seen"), ...paint(s.open.map((o) => o.node.id), "compare"), [s.node.id]: "active" } }, msg: reading(all, s.i, s.i), slots, wait: calls(s.open), waitLabel: W,
          hl: s.up ? [s.side === "left" ? "node.left = read(vals, val);" : "node.right = read(vals, upper);"] : ["let val = vals.next_if(|&next| next < upper)?;"],
          say: !s.up ? `${v} je koren.` : refused.length
            ? `${told++ ? "Sledeća je" : `Sledeća vrednost je ${v}, i prvo je <b>odbije</b> svako mesto na koje ne sme:`} ${told > 1 ? `${v}. Ne sme ` : ""}${list(refused.map((r) => `${sideName(r.side)} od ${r.up.val} (${limit(r.upper)})`))}. ${refused.length === 1 ? "To mesto ostaje prazno" : "Ta mesta ostaju prazna"}, a prima je mesto <b>desno od ${s.up.val}</b>, gde je dozvoljeno ${s.upper === Infinity ? "sve veće od njega" : limit(s.upper)}.`
            : `${v} je manje od ${s.up.val}, pa ide levo od njega.${first++ ? "" : ` Sve ispod ${v} sa leve strane sada mora da bude manje od ${v}.`}` });
      });
      f.push(finish(root, back, all, { wait: [], waitLabel: W, none: "prazan tekst", hl: root ? ["Some(Rc::new(RefCell::new(node)))"] : ["let val = vals.next_if(|&next| next < upper)?;"], say: root ? `Vrednosti više nema, pa su sva preostala mesta prazna. Vraćeno je ${code(show(back))}, iz poruke od ${bytes(textSize(all))}. Sa tarabama ih je bilo ${textSize(markTokens(root))}.` : `Nema prve vrednosti, pa upitnik vraća ${code("None")}.` }));
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Taraba kaže: „sledeća vrednost ne pripada ovde“. Kod stabla pretrage to može da se pročita iz same vrednosti. Mesto levo od 120 prima samo ono što je manje od 120. Ako je sledeća vrednost 200, mesto je prazno, a 200 ostaje u poruci i čeka nekog višeg.</p>`],
      ["Zašto je dovoljna gornja granica", `
        <p>Mesto desno od 120, a levo od 300, prima vrednosti između 120 i 300. Ipak se proverava samo da su manje od 300. Da je sledeća vrednost manja od 120, nju bi već uzelo levo podstablo od 120, jer se ono čita prvo. Kad na red dođe desno, takvih više nema.</p>
        <p>To važi za poruku koja je stvarno nastala od stabla pretrage. Za poruku iz tuđih ruku važi drugačije: ${code("5, 8, 3")} nije preorder nijednog stabla pretrage. Ovde bi se trojka tiho našla desno od petice, levo od osmice. Ko to mora da otkrije, proverava i donju granicu, kao zadatak ${problem("0255", "verify_preorder_sequence_in_binary_search_tree", "stek", "255")}.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: ${code("read(upper)")} uzme tačno vrednosti jednog podstabla. Prva vrednost, ako je manja od granice, je njegov koren. Levi poziv uzima dok ima manjih od korena, a one u preorderu stoje odmah iza njega. Desni zatim uzima do stare granice. Prva vrednost koja je nije ispod pripada nekom pretku, i ostaje netaknuta.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki poziv jednom pogleda sledeću vrednost, a poziva ima 2n + 1: po jedan za svaki čvor i svako prazno mesto. <b>Memorija, O(h)</b> za otvorene pozive. Za lanac od 10.000 čvorova čitanje je tražilo oko 1,3 MB stack-a, a bez optimizacija oko 2 MB, tik uz granicu nove niti.</p>
        <p>Poruka za 10.000 čvorova sa vrednostima od 1 do 10.000 ima 48.894 bajta umesto 68.896.</p>`],
      ["Zamke", `
        <ul><li><b>Uzeti pa vratiti.</b> Vrednost ne sme da se potroši pre provere, inače je izgubljena za onog kome pripada.</li>
        <li><b>Granica desnog deteta.</b> To je granica samog čvora, a ne njegova vrednost i ne „bez granice“.</li>
        <li><b>Jednake vrednosti.</b> Kad bi bile dozvoljene, moralo bi da se zna na kojoj su strani, i da poređenje bude u skladu s tim.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("next_if")} uzme sledeći element samo ako ispunjava uslov, a inače ga ostavi. Zato je iterator ${concept("peekable", "Peekable")}.</li>
        <li>${code("map_while")} staje na prvom delu koji nije broj. To je prazan deo iza poslednjeg zareza, a kod praznog stabla jedini deo.</li>
        <li>${code("i32::MAX")} ovde sme da znači „bez granice“, jer su vrednosti do 10.000.</li></ul>`],
    ],
  };

  // ---------- 3. dva bajta i stek ----------
  const twoBytes = {
    id: "dva_bajta", tab: "3. Dva bajta i stek", name: "Dva bajta i stek", file: "two_bytes", best: true, technique: ["Serialization", "Monotonic stack", "Bit packing"], title: "Stalna širina, bez zareza i bez rekurzije", height: H,
    time: "O(n)", space: "O(h)",
    lead: "Isti redosled vrednosti, ali svaka zauzima tačno dva bajta, pa zarezi ne trebaju. Oblik se vraća stekom čvorova koji još čekaju desno dete.",
    pro: "Najkraća poruka za velike vrednosti, najbrže na svim merenim stablima, i dubina stabla nije opasnost", con: "Važi samo za vrednosti do 16.383, a poruka nije čitljiva",
    why: [["Zašto ovo", "20.000 bajtova za 10.000 čvorova, bez cifara, zareza i otvorenih poziva."], ["Kada ne", "Kad vrednosti nemaju poznatu granicu, ili poruku čita čovek: tada granice."]],
    frames({ root }) {
      const f = [], all = pairs(root), n = all.length, ids = all.map((x) => x.node.id), wide = 80;
      const base = { root, slots: n, wide, label: "poruka: po dva bajta; ispod je vrednost", none: "prazan tekst" }, wline = "stek: čvorovi koji čekaju, vrh je desno";
      const line = (xs) => xs.map((x, i) => ({ t: String(x.val), state: i === xs.length - 1 ? "active" : "compare" })), stack = root ? [root] : [];
      f.push({ ...base, msg: [], wait: line(stack), waitLabel: wline, hl: ["let mut stack = Vec::from_iter(root);"], say: root ? "Pisanje bez rekurzije: na steku je na početku koren." : "Stablo je prazno, pa je i stek prazan. Neće se napisati ništa." });
      all.forEach((x, k) => {
        const node = stack.pop(), [a, b] = x.t.split(" ");
        if (node.right) stack.push(node.right);
        if (node.left) stack.push(node.left);
        f.push({ ...base, L: { ...paint(ids.slice(0, k), "seen"), ...paint(stack.map((y) => y.id), "compare"), [node.id]: "active" }, msg: written(all, k + 1), wait: line(stack), waitLabel: wline,
          hl: ["out.push(char::from((node.val / 128) as u8));", "out.push(char::from((node.val % 128) as u8));"],
          say: k === 0 ? `${node.val} se deli sa 128: količnik je ${a}, ostatak ${b}. To su dva bajta, i oba su manja od 128. Čitač će izračunati ${a} · 128 + ${b} = ${node.val}.` : `${node.val} = ${a} · 128 + ${b}.${node.left && node.right ? " Na stek ide prvo desno, pa levo, da bi levo izašlo prvo." : ""}` });
      });
      const open = [], made = [], linked = [], dim = paint(ids, "dim"), rl = "stek: mogu još da dobiju desno dete, vrh je desno";
      const right = { ...base, L: dim, title: RIGHT, waitLabel: rl };
      f.push({ ...right, R: { text: "još ništa" }, msg: reading(all, -1, 0), wait: [], hl: ["let pairs = data.as_bytes().chunks_exact(2);"], say: root ? `Poruka ima ${bytes(2 * n)}. Seče se na parove, i svaki je jedna vrednost. Za svaku treba odgovoriti samo na jedno: kome je dete, i sa koje strane.` : "Nema nijednog para bajtova." });
      let back = null, told = 0, kept = 0;
      all.forEach((x, k) => {
        const [a, b] = x.t.split(" ").map(Number), node = fresh(a * 128 + b, x.node.id), off = [];
        while (open.length && open.at(-1).val < node.val) off.push(open.pop());
        const parent = off.at(-1) ?? open.at(-1), side = off.length ? "right" : "left";
        if (parent) { parent[side] = node; linked.push(node.id); } else back = node;
        made.push(node.id); open.push(node);
        f.push({ ...right, R: { root, made: [...made], linked: [...linked], look: { ...paint(made, "seen"), ...paint(open.map((y) => y.id), "compare"), ...(parent ? { [parent.id]: "found" } : {}), [node.id]: "active" } }, msg: reading(all, k, k), wait: line(open),
          hl: !parent ? ["let mut open = vec![(first, Rc::clone(&root))];"] : off.length ? ["smaller = open.pop();", "parent.borrow_mut().right = Some(Rc::clone(&node));"] : ["parent.borrow_mut().left = Some(Rc::clone(&node));"],
          say: !parent ? `${a} · 128 + ${b} = ${node.val}. Prva vrednost je koren. Ide i na stek, jer još može da dobije desno dete.`
            : !off.length ? `${node.val} je manje od vrha, ${parent.val}. To je prethodna vrednost, pa je nova njeno levo dete.${kept++ ? "" : " Sa steka se ne skida niko."}`
              : `${node.val} je veće od ${list(off.map((y) => y.val))}, pa se ${off.length === 1 ? "taj čvor skida" : "ti čvorovi skidaju"} sa steka. Nova je desno dete <b>poslednjeg skinutog</b>, ${parent.val}.${told++ ? "" : ` ${off.length === 1 ? "On više ne može" : "Skinuti više ne mogu"} da ${off.length === 1 ? "dobije" : "dobiju"} nikoga: sve što dolazi je ili ispod nove vrednosti, ili desno od nekog višeg.`}${open.length > 1 ? ` Veće je na steku ${open.at(-2).val}, i ono ostaje.` : ""}` });
      });
      f.push(finish(root, back, all, { ...base, wait: [], waitLabel: rl, hl: root ? ["Some(root)"] : ["let first = vals.next()?;"], say: root ? `Vraćeno je ${code(show(back))}. Svaka veza je upisana čim je čvor stigao, pa na kraju nema šta da se zatvara. Poruka ima ${bytes(2 * n)}, prema ${textSize(plain(root))} sa zarezima i ${textSize(markTokens(root))} sa tarabama.` : `Upitnik na prvoj vrednosti vraća ${code("None")}.` }));
      return f;
    },
    draw,
    article: [
      ["Ideja: stalna širina", `
        <p>Zarez služi samo da se vidi gde jedan broj prestaje. Kad svaka vrednost zauzima isto mesta, granica se zna unapred. Vrednost je najviše 10.000, a dva broja manja od 128 daju 128 · 128 = 16.384 mogućnosti, pa su dva bajta dovoljna.</p>
        <p>Zašto 128, a ne 256: ${code("String")} u Rustu mora da bude ispravan ${concept("utf-8", "UTF-8")}, a u njemu je bajt manji od 128 uvek ceo znak. Koristi se dakle sedam bita svakog bajta. Vidi ${concept("pakovanje-u-bite", "pakovanje u bite")}.</p>`],
      ["Ideja: stek", `
        <p>Rekurzija iz prethodnog rešenja pamti sve pozive. Dovoljno je pamtiti čvorove koji još mogu da dobiju <b>desno</b> dete. Levo dete stiže odmah iza svog roditelja, ili ne stiže nikad.</p>
        <p>Od dna ka vrhu steka vrednosti opadaju, pa je to ${concept("monotoni-stek", "monotoni stek")}. Nova vrednost skine sve manje od sebe. Ako nije skinula nikoga, levo je dete vrha. Ako jeste, desno je dete poslednjeg skinutog.</p>`],
      ["Zašto je tačno", `
        <p>Nova vrednost v mora da bude desno od svakog manjeg čvora na putu, a levo od svakog većeg. Poslednji skinuti, p, je najviši čvor na steku manji od v. Svi ispod p koji su bili na steku su manji od p, dakle u njegovom levom podstablu, a tu v ne sme. Prvi preostali na steku je veći od v, i p je u njegovom levom podstablu. Jedino slobodno mesto između njih je desno od p.</p>
        <p>Skinuti čvorovi više nisu potrebni. Sledeće vrednosti su ili ispod v, dakle veće od p, ili dolaze posle celog podstabla od p, a to su samo još veće.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedna vrednost može da skine mnogo čvorova, ali se svaki skine najviše jednom, pa je skidanja ukupno manje od n. <b>Memorija, O(h)</b> za oba steka, uz poruku i stablo. Za lanac udesno čitanje na steku drži samo jedan čvor, a za lanac ulevo svih n.</p>
        <p>Poruka ima tačno 2n bajtova, za svaki oblik i svaku vrednost.</p>`],
      ["Gde poruka nije kraća", `
        <p>Vrednost od jedne cifre sa zarezom takođe zauzima dva bajta. Zato je za vrednosti od 0 do 9 poruka jednako duga kao u prethodnom rešenju. Prednost počinje od dve cifre, a za četiri je 2 prema 5.</p>`],
      ["Zamke", `
        <ul><li><b>Granica 16.383.</b> Za veću vrednost bi ${code("as u8")} tiho odsekao deo ili dao bajt od 128 naviše, koji u ${code("String")} zauzima dva bajta. Ovde zadatak garantuje da takvih nema.</li>
        <li><b>Prvi umesto poslednjeg skinutog.</b> Kad je skinuto više čvorova, desno dete dobija najviši od njih. Prvi skinuti je preduboko.</li>
        <li><b>Nevidljivi znakovi.</b> U poruci su i nula, i novi red. Ako prolazi kroz program koji ih menja, ne valja.</li>
        <li><b>Neispravna poruka.</b> Kod ne proverava ulaz. Višak od jednog bajta bi ${code("chunks_exact")} samo preskočio.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("chunks-exact", "chunks_exact")} daje isečke dužine tačno dva, i ne pravi nov niz.</li>
        <li>Uz čvor na steku stoji i njegova vrednost. Tako poređenje ne traži ${code("borrow()")} svakog čvora.</li>
        <li>${code("borrow_mut()")} traje samo jednu naredbu. Nijedan drugi čvor tada nije pozajmljen, pa do sudara ne može da dođe. Vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</li>
        <li>${code("Rc::clone")} pravi drugu vezu ka istom čvoru: jednu drži roditelj, a drugu stek. Kad funkcija završi, stek nestane i ostaje jedan vlasnik.</li></ul>`],
    ],
  };

  LC.start({
    number: 449, title: "Serialize and Deserialize BST", difficulty: "Srednje", url: "https://leetcode.com/problems/serialize-and-deserialize-bst/", strict: true,
    meta: {
      date: "2026-12-30",
      card: "stablo",
      summary: "Stablo pretrage pretvori u što kraći tekst, i iz njega vrati isto stablo.",
      topics: ["Binary search tree", "Strings"],
      techniques: ["Bit packing", "Monotonic stack", "Recursion", "Serialization", "Tree from traversals", "Tree traversal"],
      structures: ["Binary search tree", "Stack", "String"],
      rust: ["? operator", "as_bytes", "borrow and borrow_mut", "char::from", "chunks_exact", "clone", "extend", "format!", "impl and methods", "impl Iterator", "is_some_and and is_none_or", "let else", "parse", "peekable", "push and pop", "Rc and RefCell", "split", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "stablo pretrage, po nivoima", size: 46 }],
      presets: [
        { label: "Dva skinuta odjednom", values: { t: "300, 120, 400, 50, 200, null, null, null, 90" } },
        { label: "LeetCode 1", values: { t: "2, 1, 3" } },
        { label: "LeetCode 2: prazno stablo", values: { t: "" } },
        { label: "Jedan čvor", values: { t: "0" } },
        { label: "Lanac ulevo", values: { t: "5, 4, null, 3, null, 2, null, 1" } },
        { label: "Lanac udesno", values: { t: "1, null, 2, null, 3, null, 4, null, 5" } },
        { label: "Cik-cak", values: { t: "10, null, 90, 20, null, null, 80, 30" } },
        { label: "Krajnje vrednosti", values: { t: "128, 0, 10000, null, 127, 9999" } },
      ],
      parse(v) {
        let root;
        try { root = tree.parse(v.t); } catch (e) { throw new Error(`stablo: ${LC.esc(e.message)}.`); }
        const all = tree.inorder(root);
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((x) => x.val < 0 || x.val > MAX_VAL)) throw new Error("stablo: vrednosti su od 0 do 10000.");
        const bad = all.findIndex((x, i) => i && all[i - 1].val >= x.val);
        if (bad > 0) throw new Error(`stablo: nije stablo pretrage, jer je ${all[bad - 1].val} levo od ${all[bad].val}.`);
        for (const x of all) x.val = x.val || 0; // -0 iz unosa je obična nula
        return { root };
      },
      random(rnd) {
        const n = Math.floor(rnd() * (MAX_NODES + 1)), wide = [n + 2, 200, MAX_VAL + 1][Math.floor(rnd() * 3)], set = new Set();
        while (set.size < n) set.add(Math.floor(rnd() * wide));
        const v = [...set].sort((a, b) => a - b);
        const grow = (from, m, room) => {
          if (!m) return null;
          const half = 2 ** (room - 1) - 1, lo = Math.max(0, m - 1 - half), hi = Math.min(m - 1, half), at = lo + Math.floor(rnd() * (hi - lo + 1));
          return { val: v[from + at], left: grow(from, at, room - 1), right: grow(from + at + 1, m - 1 - at, room - 1) };
        };
        return { root: tree.parse(tree.format(grow(0, n, MAX_LEVELS))) };
      },
      /** Nezavisno od scena: odgovor se pročita kao stablo i uporedi mesto po mesto. */
      valid({ root }, a) {
        const back = tree.parse(a), same = (x, y) => (!x || !y ? x === y : x.val === y.val && same(x.left, y.left) && same(x.right, y.right));
        return same(root, back);
      },
    },
    scenes: [task, marks, bounds, twoBytes],
    compare: {
      nLabel: "broj čvorova",
      layouts: [["both", "oba koraka"], ["write", "samo serialize"], ["read", "samo deserialize"], ["left", "lanac ulevo, oba koraka"], ["right", "lanac udesno, oba koraka"]],
      race: [10, 100, 1000, 10000],
      benchNote: "Vreme je za jedno stablo. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, a svaki poziv dobija drugo stablo, nasumičnog oblika osim kod lanaca, sa različitim vrednostima od 0 do 10.000. Pravljenje ulaza i oslobađanje oba stabla se ne mere.",
      verdictTitle: "Izabrano: dva bajta i stek",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { empty_marks: "oznake za prazno", bounds: "granice" }, kinds = { both: "oba koraka", write: "pisanje", read: "čitanje", left: "lanac ulevo", right: "lanac udesno" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((o) => Object.keys(names).filter((k) => o[k] < o.two_bytes).map((k) => `${kinds[l]}, n = ${num(o.n)}, ${names[k]}: ${t(o[k])} prema ${t(o.two_bytes)}`)));
        const b = at("both", 10000), w = at("write", 10000), r = at("read", 10000), c = at("left", 10000);
        return `<p>Sva tri rešenja su O(n) po vremenu i O(h) po dodatnoj memoriji, pa odlučuju merenje i dužina poruke. Za 10.000 čvorova oba koraka traju ${t(b.two_bytes)}, prema ${t(b.bounds)} za granice i ${t(b.empty_marks)} za oznake.</p>
        <ul><li><b>Pisanje</b> 10.000 čvorova: granicama treba ${x(w.bounds, w.two_bytes)} puta više vremena. Deljenje sa 128 zamenjuje pretvaranje u cifre.</li>
        <li><b>Čitanje</b> 10.000 čvorova: granicama treba ${x(r.bounds, r.two_bytes)} puta više. Sva tri rešenja moraju da zauzmu memoriju za isti broj čvorova, i taj deo se ne može uštedeti.</li>
        <li><b>Lanac ulevo</b> od 10.000 čvorova: ${t(c.two_bytes)} prema ${t(c.bounds)}. Važnije od brzine je da ovde nema otvorenih poziva.</li>
        <li><b>Dužina</b> za 10.000 čvorova, vrednosti od 1 do 10.000: 20.000 bajtova, prema 48.894 i 68.896.</li>
        <li><b>Gde izabrano gubi u brzini:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom rasporedu i veličini"}.</li>
        <li><b>Gde gubi inače:</b> poruka se ne može čitati okom, i važi samo za vrednosti do 16.383.</li></ul>`;
      },
      article: [
        ["Dužina poruke", `
          <table><thead><tr><th>rešenje</th><th>delova</th><th>10 čvorova, vrednosti 0–9</th><th>10.000 čvorova, vrednosti 1–10.000</th></tr></thead><tbody>
          <tr><td>oznake za prazno</td><td>2n + 1</td><td>42 bajta</td><td>68.896 bajtova</td></tr>
          <tr><td>granice</td><td>n</td><td>20 bajtova</td><td>48.894 bajta</td></tr>
          <tr><td>dva bajta i stek</td><td>n</td><td>20 bajtova</td><td>20.000 bajtova</td></tr></tbody></table>
          <p>Prva ušteda dolazi iz <b>poretka</b>: oblik ne mora da se piše. Druga dolazi iz <b>granice vrednosti</b>: broj ne mora da se piše ciframa. Oblik stabla na dužinu ne utiče ni u jednom rešenju.</p>`],
        ["Zapis i čitanje su dve odluke", `
          <p>Stek može da čita i brojeve sa zarezima, a granice mogu da čitaju parove bajtova. Ovde su spojeni onako kako se najčešće sreću, pa merenje poredi cela rešenja, a ne zasebno stek i rekurziju. Razlika kod pisanja je sigurno zapis, i to što nema rekurzije.</p>`],
        ["U stvarnom programu", `
          <p>Uređen skup se retko čuva kao stablo. ${concept("btreemap", "BTreeMap")} se zapiše kao uređen spisak parova, a pri čitanju se od njega napravi novo stablo. Oblik se pri tom ne čuva, i to nikome ne smeta, jer su sadržaj i redosled isti. Preorder vredi tek kad je i sam oblik podatak.</p>
          <p>Uređen spisak ima još jednu prednost: susedne razlike su mali brojevi, pa se zapisuju kratko. Tako indeksi za pretragu čuvaju spiskove rednih brojeva.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Jedan znak po vrednosti.</b> ${code("char::from_u32(val)")} zauzima jedan do tri bajta. Kraće je za vrednosti ispod 128, a duže od 2.048 naviše. U zadatku ${problem("0297", "serialize_deserialize_binary_tree", "jedan_znak", "297")} je izabrano, jer tamo uz vrednost mora i oblik.</li>
          <li><b>Još kraće.</b> Oblik staje u 2n bita (za svaki čvor: ima li levo, ima li desno), a vrednosti se pišu uređeno, kao razlike. Za gusto popunjen opseg to je kraće od dva bajta po čvoru, ali su pisanje i čitanje osetno složeniji.</li>
          <li><b>Umetanje jedne po jedne.</b> Ako se vrednosti iz preordera redom dodaju u prazno stablo pretrage, nastane isto stablo. Svako dodavanje silazi od korena, pa je to O(n · h), a za lanac O(n²).</li>
          <li><b>Preorder i uređen niz.</b> Uređivanjem poruke dobija se drugi obilazak, pa se zadatak svede na ${problem("0105", "tree_from_preorder_inorder", "", "105")}. To je O(n log n) bez ikakve koristi.</li>
          <li><b>Postorder.</b> Levo, desno, čvor. Čita se od kraja, a sve ostalo je isto kao ovde u ogledalu.</li></ul>`],
      ],
    },
  });
})();
