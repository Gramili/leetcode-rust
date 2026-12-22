// Maximum Depth of Binary Tree: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(t)}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodesOf = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const levelsOf = (n) => `${n} ${plural(n, "nivo", "nivoa", "nivoa")}`;

  // ---------- zajedničko crtanje ----------
  const MAX_NODES = 11, MAX_LEVELS = 5, SIZE = 36, PLACE = { y: 62, dy: 54, dx: 48 };
  const index = (root) => { const by = {}, up = {}; (function walk(n, p) { if (n) { by[n.id] = n; up[n.id] = p; walk(n.left, n); walk(n.right, n); } })(root, null); return { by, up }; };
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const longest = (n) => (n ? [n.id, ...(height(n.left) >= height(n.right) ? longest(n.left) : longest(n.right))] : []);
  const counter = (t) => mark.text("count", W / 2, 24, t, { anchor: "middle", cls: "label", size: 15 });
  const note = (key, y, t) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "label", size: 14 });
  /** Stablo, i uz čvor po potrebi broj iz `tags`. Broj stoji sa strane na koju ne ide veza ka roditelju. */
  function drawTree(root, f) {
    const spots = tree.place(root, PLACE), { up } = index(root), tags = [];
    for (const [id, t] of Object.entries(f.tags ?? {})) {
      const s = spots.get(+id), left = up[id]?.left?.id === +id;
      tags.push(mark.text(`h${id}`, s.x + (left ? -1 : 1) * (SIZE / 2 + 3), s.y - 9, String(t), { anchor: left ? "end" : "start", cls: "strong", size: 15 }));
    }
    const state = (id) => (f.done && f.path?.includes(id) ? "found" : f.at === id ? "active" : f.wait?.includes(id) ? "compare" : f.seen?.includes(id) ? "seen" : "idle");
    return [...tree.marks(root, { ...PLACE, size: SIZE, look: (n) => ({ state: state(n.id) }) }), ...tags, ...(root ? [] : [note("none", 130, "prazno stablo")])];
  }
  /** Red polja, uvek oko sredine scene. */
  function strip(key, y, label, items, slots, look = () => "idle") {
    const step = 50, left = (W - slots * step + 4) / 2;
    return [note("l" + key, y - 10, label), ...items.map(({ id, t }, i) => mark.cell(key + id, left + i * step, y, 46, 34, t, { size: String(t).length > 5 ? 11 : String(t).length > 3 ? 13 : 16, state: look(i) }))];
  }
  const verdict = (n) => `Odgovor je ${code(String(n))}.`;

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najduži put od korena do lista", height: 340,
    lead: "Dato je binarno stablo. Koliko čvorova ima najduži put koji kreće od korena i ide samo naniže, do lista?",
    frames({ root }) {
      const f = [], { by } = index(root), h = height(root);
      if (!root) { f.push({ say: "Stablo bez ijednog čvora je dozvoljeno." }, { done: true, answer: 0, text: "0", say: `Nema nijednog čvora, pa nema ni nivoa. ${verdict(0)}` }); return f; }
      f.push({ at: root.id, tags: { [root.id]: 1 }, say: `Koren ${root.val} je na prvom nivou. Broje se <b>čvorovi</b> na putu, a ne veze između njih.` });
      const leaves = [];
      (function go(n, path) { if (!n) return; const p = [...path, n.id]; if (!n.left && !n.right) leaves.push(p); go(n.left, p); go(n.right, p); })(root, []);
      const tagsOf = (p) => Object.fromEntries(p.map((id, i) => [id, i + 1])), show = leaves.length > 5 ? [...leaves.slice(0, 4), leaves.find((p) => p.length === h)] : leaves;
      show.forEach((p, i) => f.push({ at: p.at(-1), wait: p, tags: tagsOf(p), say: `${i === 0 ? "Svaki list završava jedan put. " : ""}Put do lista ${by[p.at(-1)].val}: ${code(p.map((id) => by[id].val).join(" → "))}, dakle ${nodesOf(p.length)}.` }));
      const best = longest(root);
      f.push({ done: true, path: best, tags: tagsOf(best), text: String(h), answer: h, say: `${leaves.length === 1 ? "To je jedini put." : `Najduži put ima ${nodesOf(h)}.`} ${verdict(h)}` });
      return f;
    },
    draw: (f, { root }) => [counter("koliko nivoa ima stablo?"), ...drawTree(root, f), ...(f.text ? [mark.text("formula", W / 2, 325, f.text, { anchor: "middle", cls: "strong", size: 16 })] : [])],
    article: [
      ["Zadatak svojim rečima", `
        <p>Traži se broj nivoa u stablu. To se zove i <b>visina</b> ili dubina. Ovde su ta dva pojma isto: dubina se broji od korena naniže, visina od listova naviše, a za celo stablo se oba puta dobija dužina najdužeg puta.</p>
        <pre>[3, 9, 20, null, null, 15, 7]   ->  3
[1, null, 2]                    ->  2
[]                              ->  0</pre>
        <p>O samoj strukturi piše na stranici ${concept("binarno-stablo", "Binarno stablo")}.</p>`],
      ["Zašto mora da se pogleda svaki čvor", `
        <p>Iz korena se ne vidi koja strana je dublja. Čvor koji još nije pogledan može da ima dug lanac ispod sebe. Zato nijedno rešenje ne može da preskoči deo stabla, i vreme O(n) je najbolje moguće. Razlikuje se samo to koliko se usput pamti i koliko košta jedan korak.</p>`],
      ["Broj nivoa i broj čvorova", `
        <p>Za isti broj čvorova nivoa može da bude vrlo malo ili vrlo mnogo:</p>
        <table><thead><tr><th>oblik</th><th>nivoa za 10.000 čvorova</th></tr></thead><tbody>
        <tr><td>potpuno popunjeno stablo</td><td>14</td></tr>
        <tr><td>lanac, svako ima jedno dete</td><td>10.000</td></tr></tbody></table>
        <p>Oba su dozvoljena, i zato se ovde isplati razmisliti o dubini rekurzije.</p>`],
      ["Zamke", `
        <ul><li><b>Prazno stablo.</b> Dubina je nula, a ne greška.</li>
        <li><b>Broj veza umesto broja čvorova.</b> U nekim knjigama stablo od jednog čvora ima visinu nula. Ovde ima jedan.</li>
        <li><b>Prvi ili poslednji list.</b> Najdublji ne mora da bude ni na jednom kraju. U početnom primeru je u sredini.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Stablo ima od 0 do 10.000 čvorova.</li>
        <li>Vrednosti su od −100 do 100, ali za odgovor uopšte nisu važne. Bitan je samo oblik.</li></ul>`],
    ],
  };

  // ---------- 1. nivo po nivo ----------
  const levels = {
    id: "nivoi", tab: "1. Nivo po nivo", name: "Nivo po nivo", file: "level_by_level", title: "Prebroj redove", height: 400,
    time: "O(n)", space: "O(n)",
    lead: "U redu čekaju svi čvorovi jednog nivoa. Kad se svi obrade, u redu su njihova deca, dakle sledeći nivo. Broj krugova je odgovor.",
    pro: "Dubina se ne računa, nego se prosto broje krugovi", con: "U memoriji je ceo nivo, a najširi može da bude pola stabla",
    why: [["Prednost", "Bez rekurzije, pa ni najduži lanac nije opasan."], ["Mana", "Svaki čvor prođe kroz red i menja brojač vlasnika."]],
    frames({ root }) {
      const f = [], queue = root ? [root] : [], seen = [], tags = {};
      let depth = 0;
      const snap = (o) => f.push({ depth, queue: queue.map((n) => ({ id: n.id, t: n.val })), seen: [...seen], tags: { ...tags }, ...o });
      snap({ next: queue.length, hl: ["let mut queue: VecDeque<Rc<RefCell<TreeNode>>> = root.into_iter().collect();"], say: root ? `U red ulazi samo koren, ${root.val}. Brojač nivoa je nula, jer nijedan nivo još nije obrađen.` : "Koren je prazan, pa je i red prazan." });
      while (queue.length) {
        depth++;
        const count = queue.length;
        snap({ next: count, wait: queue.map((n) => n.id), hl: ["depth += 1;", "for _ in 0..queue.len() {"], say: `${depth === 1 ? "Red nije prazan, dakle postoji bar jedan nivo." : `Red opet nije prazan, pa postoji i ${depth}. nivo.`} U njemu ${count === 1 ? "je jedan čvor" : `${plural(count, "je", "su", "je")} ${nodesOf(count)}`}${depth === 1 ? ". Taj broj se zapamti pre petlje, jer se u njoj red već puni sledećim nivoom" : ""}.` });
        for (let i = 0; i < count; i++) {
          const n = queue.shift(), kids = [n.left, n.right].filter(Boolean);
          queue.push(...kids);
          seen.push(n.id);
          tags[n.id] = depth;
          snap({ at: n.id, next: count - 1 - i, wait: queue.slice(0, count - 1 - i).map((x) => x.id), hl: ["queue.extend(node.left.clone());", "queue.extend(node.right.clone());"], say: `Čvor ${n.val} izlazi iz reda. ${kids.length ? `Na kraj ${kids.length === 1 ? "ulazi" : "ulaze"} ${kids.map((x) => x.val).join(" i ")}, za sledeći krug.` : "Dece nema, pa ne dodaje ništa."}` });
        }
      }
      const path = longest(root);
      snap({ next: 0, done: true, path, answer: depth, hl: ["while !queue.is_empty() {"], say: root ? `Red je prazan, pa sledećeg nivoa nema. Krugova je bilo ${depth}. ${verdict(depth)}` : `Nijedan krug nije ni počeo. ${verdict(0)}` });
      return f;
    },
    draw: (f, { root }) => [counter(`depth = ${f.depth}`), ...drawTree(root, f), ...strip("q", 345, "queue, sleva se izlazi", f.queue, Math.max(1, f.queue.length), (i) => (i < f.next ? "compare" : "idle"))],
    article: [
      ["Ideja", `
        <p>Broj nivoa može i doslovno da se prebroji. ${concept("obilazak-po-nivoima", "Obilazak po nivoima")} ide red po red, pa je dovoljno izbrojati krugove. Ovo je ${concept("pretraga-u-sirinu", "pretraga u širinu")} od korena: posle k krugova su obrađeni svi čvorovi do dubine k, i nijedan dublji.</p>`],
      ["Kako se zna gde nivo prestaje", `
        <p>U redu se u toku kruga nalaze i ostatak tekućeg i početak sledećeg nivoa. Granica između njih se nigde ne vidi, pa se pre kruga zapamti koliko je čvorova u redu. Tačno toliko se skine, a sve što je usput dodato ostaje za sledeći krug.</p>
        <p>Na slici su narandžasti oni koji još pripadaju tekućem nivou.</p>`],
      ["Zašto je tačno", `
        <p>Na početku kruga broj d + 1 u redu su tačno čvorovi sa dubine d + 1. Za prvi krug je to koren. Deca svih čvorova jednog nivoa su tačno svi čvorovi sledećeg, jer svaki ima jednog roditelja. Red je prazan tek kad sledećeg nivoa nema, i tada je broj krugova jednak broju nivoa.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor jednom uđe u red i jednom izađe.</p>
        <p><b>Memorija, O(n).</b> Potpuno stablo od 8191 čvora ima 4096 listova, i svi su u redu istovremeno. Kod lanca je u redu uvek samo jedan čvor, pa je tamo memorija stalna. To je obrnuto nego kod rekurzije, kojoj je lanac najgori.</p>`],
      ["Kada je ovo pravi izbor", `
        <p>Kad se traži <b>najmanja</b> dubina, dakle najbliži list. Tada ovaj postupak sme da stane na prvom listu na koji naiđe, a rekurzija mora da pogleda sve. Za najveću dubinu ranog kraja nema.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("root.into_iter().collect()")} pretvara ${code("Option")} u red sa jednim članom ili bez njega, pa prazno stablo nije poseban slučaj.</li>
        <li>${code("queue.extend(node.left.clone())")} radi iz istog razloga: ${code("Option")} je kao spisak sa najviše jednim članom. Vidi ${concept("extend", "extend")}.</li>
        <li>Granice u ${code("0..queue.len()")} se izračunaju jednom, pre prvog kruga. Zato dodavanje u red u toku petlje ne menja broj ponavljanja.</li>
        <li>${concept("vecdeque", "VecDeque")} skida sa početka u stalnom vremenu. Kod ${code("Vec")} bi se pri tom svi ostali pomerali za jedno mesto.</li></ul>`],
    ],
  };

  // ---------- 2. stek sa dubinama ----------
  const stacked = {
    id: "stek", tab: "2. Stek sa dubinama", name: "Stek sa dubinama", file: "depth_stack", title: "Svaki čvor nosi svoju dubinu", height: 400,
    time: "O(n)", space: "O(h)",
    lead: "Dubina čvora je za jedan veća od dubine roditelja. Zato se na stek, uz svaki čvor, stavlja i broj. Odgovor je najveći broj koji se pojavio.",
    pro: "Bez rekurzije, i dovoljno mu je malo memorije i za lanac", con: "Svaki čvor dobija novog vlasnika i prolazi kroz niz",
    why: [["Prednost", "Ne zavisi od veličine stack-a programa."], ["Mana", "Kad stablo nije lanac, dodaje posao koji rekurziji nije potreban."]],
    frames({ root }) {
      const f = [], stack = root ? [[root, 1]] : [], seen = [], tags = {};
      let deepest = 0, firstPush = true, firstLeaf = true;
      const snap = (o) => f.push({ deepest, stack: stack.map(([n, d]) => ({ id: n.id, t: `${n.val}: ${d}` })), wait: stack.map(([n]) => n.id), seen: [...seen], tags: { ...tags }, ...o });
      snap({ hl: ["stack.extend(root.map(|root| (root, 1)));"], say: root ? `Na stek ide koren ${root.val} sa dubinom 1. Na slici je iza dvotačke dubina.` : "Koren je prazan, pa na stek ne ide ništa." });
      while (stack.length) {
        const [n, d] = stack.pop(), kids = [n.right, n.left].filter(Boolean), better = d > deepest;
        deepest = Math.max(deepest, d);
        seen.push(n.id);
        tags[n.id] = d;
        stack.push(...kids.map((k) => [k, d + 1]));
        snap({ at: n.id, hl: ["deepest = deepest.max(depth);", ...(kids.length ? ["stack.push((child.clone(), depth + 1));"] : [])], say: `Sa vrha se skida ${n.val}, dubina ${d}. ${better ? `To je najdublje do sada.` : `Najdublje do sada ostaje ${deepest}.`} ${kids.length ? `${[n.left, n.right].filter(Boolean).map((k) => k.val).join(" i ")} ${kids.length === 1 ? "ide" : "idu"} na stek sa dubinom ${d + 1}.${firstPush && kids.length === 2 ? " Levo dete ide poslednje, da bi bilo na vrhu." : ""}` : firstLeaf ? "Ovo je list, ali to se nigde posebno ne proverava: nema šta da se stavi na stek, i to je sve." : "Dece nema."}` });
        if (kids.length === 2) firstPush = false;
        if (!kids.length) firstLeaf = false;
      }
      snap({ done: true, path: longest(root), answer: deepest, hl: ["while let Some((node, depth)) = stack.pop() {"], say: `${root ? `Stek je prazan, dakle svaki čvor je pogledan. Najveća dubina je ${deepest}.` : "Stek je odmah prazan."} ${verdict(deepest)}` });
      return f;
    },
    draw: (f, { root }) => [counter(`deepest = ${f.deepest}`), ...drawTree(root, f), ...strip("s", 345, "stack, vrh je desno", f.stack, Math.max(1, f.stack.length), (i) => (i === f.stack.length - 1 ? "active" : "compare"))],
    article: [
      ["Ideja", `
        <p>Dubina čvora zavisi samo od onoga što je <b>iznad</b> njega: za jedan je veća od dubine roditelja. Zato može da putuje naniže, zajedno sa čvorom. Kad se čvor skine sa steka, sve što je o njemu potrebno već piše pored njega.</p>
        <p>To je suprotan smer od izabranog rešenja, gde podatak putuje naviše. Poređenje ta dva smera je na stranici ${concept("od-dece-ka-roditelju", "Od dece ka roditelju")}.</p>`],
      ["Zašto je tačno", `
        <p>Koren ide na stek sa dubinom 1, što je tačno. Svako dete dobija broj svog roditelja uvećan za jedan, pa su tačni i svi ostali brojevi. Svaki čvor se jednom skine, pa se u ${code("deepest")} uračuna svaka dubina, i ostaje najveća.</p>`],
      ["Listovi se ne traže posebno", `
        <p>Najduži put se uvek završava listom, pa deluje da treba proveravati samo listove. Nije potrebno. Dubina čvora koji ima dete je manja od dubine tog deteta, pa nikad ne može da bude krajnji odgovor. Uslov koji bi je preskočio samo bi dodao jedno poređenje.</p>`],
      ["Koliko čvorova čeka", `
        <p>Uvek se skida najdublji, a njegov brat ostaje. Zato na svakom nivou čeka najviše jedan čvor, uz onaj koji je na redu. Za potpuno stablo od 8191 čvora na steku ih nikad nema više od 13, a u redu iz prethodnog rešenja ih je do 4096.</p>
        <p>Kod lanca braće nema, pa je na steku najviše jedan. Rekurzija bi za isti lanac otvorila 10.000 poziva.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor jednom uđe na stek i jednom izađe.</p>
        <p><b>Memorija, O(h).</b> Jedan član zauzima 16 bajtova: vezu i broj.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("[&node.right, &node.left].into_iter().flatten()")} prolazi kroz oba mesta i preskače prazna. Vrednosti su reference na ${code("Rc")}, pa je za stek potreban ${concept("clone", "clone")}, koji samo poveća brojač vlasnika.</li>
        <li>Par ${code("(node, depth)")} se raspakuje već u ${code("while let")}. Vidi ${concept("while-let", "while let")}.</li>
        <li>${code("stack.extend(root.map(…))")} stavlja koren na stek ako postoji, a ako ne postoji, ne radi ništa.</li></ul>`],
    ],
  };

  // ---------- 3. Moris ----------
  function thread(root, from, to, state) {
    const at = tree.place(root, PLACE), a = at.get(from), b = at.get(to), t = Math.atan2(b.y - a.y, b.x - a.x), r = SIZE / 2 + 2, s = 0.5;
    return mark.link(`t${from}`, a.x + r * Math.cos(t + s), a.y + r * Math.sin(t + s), b.x - r * Math.cos(t - s), b.y - r * Math.sin(t - s), { arrow: true, state });
  }
  const morris = {
    id: "moris", tab: "3. Moris", name: "Morisov obilazak", file: "morris", title: "Broji dubinu bez ikakvog spiska", height: 345,
    time: "O(n)", space: "O(1)",
    lead: "Put nazad se privremeno upiše u prazne desne veze. Usput se broji dubina, a kad se kroz takvu vezu skoči naviše, broj se ispravi za tačno onoliko nivoa koliko je preskočeno.",
    pro: "Ne troši dodatnu memoriju ni za najduži lanac", con: "Stablo se menja dok traje, a svaki čvor sa levim detetom se poseti dvaput",
    why: [["Prednost", "Jedino rešenje kom ni oblik ni veličina ne menjaju memoriju."], ["Zamka", "Posle skoka naviše brojač je pogrešan dok se ne ispravi."]],
    frames({ root }) {
      const { by } = index(root), f = [], threads = {}, seen = [], tags = {};
      let depth = 1, deepest = 0, cur = root?.id, made = 0, cut = 0, plain = 0, wrong = false;
      const snap = (o) => f.push({ depth, deepest, wrong, threads: { ...threads }, seen: [...seen], tags: { ...tags }, ...o });
      snap({ hl: ["let mut current = root;", "let (mut depth, mut deepest) = (1, 0);"], say: root ? `Kreće se od korena ${root.val}, na dubini 1. Nema ni steka ni poziva, samo tekući čvor i dva broja.` : "Koren je prazan, pa se petlja neće ni izvršiti." });
      while (cur != null) {
        const n = by[cur];
        if (!n.left) {
          const nit = threads[cur] != null, to = threads[cur] ?? n.right?.id ?? null, better = depth > deepest;
          deepest = Math.max(deepest, depth);
          tags[cur] = depth;
          seen.push(cur);
          snap({ at: cur, use: nit ? cur : null, hl: ["deepest = deepest.max(depth);"], say: `Levo od čvora ${n.val} nema nikoga. Dubina je ${depth}${better ? ", najveća do sada" : `, a najveća ostaje ${deepest}`}. ${nit ? `Desna veza je nit, i vodi naviše u ${by[to].val}. ${plain++ ? "Brojač opet postaje za jedan veći, iako se ide naviše." : "To se ovde ne vidi, pa brojač postaje za jedan veći, kao da se silazi. Greška se ispravlja na drugom kraju."}` : to != null ? `Dalje desno, u ${by[to].val}, jedan nivo dublje.` : "Desno nema nikoga, pa je obilazak gotov."}` });
          depth++;
          wrong = nit;
          cur = to;
          continue;
        }
        const walk = [n.left.id];
        while (by[walk.at(-1)].right) walk.push(by[walk.at(-1)].right.id);
        const last = walk.at(-1), below = walk.length;
        if (threads[last] == null) {
          tags[cur] = depth;
          threads[last] = cur;
          snap({ at: cur, wait: walk, use: last, hl: ["last.borrow_mut().right = Some(node.clone());", "current = Some(left);"], say: `${made++ ? `Čvor ${n.val}, dubina ${depth}: najdesniji u levom podstablu je ${by[last].val}, i on dobija nit ka ${n.val}.` : `Čvor ${n.val} ima levo podstablo. Najdesniji u njemu je ${by[last].val}, a desna veza mu je prazna. U nju se upiše nit ka ${n.val}, da bi kasnije bilo povratka.`} Silazi se levo, u ${n.left.val}.` });
          depth++;
          cur = n.left.id;
        } else {
          delete threads[last];
          seen.push(cur);
          const was = depth;
          depth -= below + 1;
          wrong = false;
          snap({ at: cur, wait: walk, hl: ["last.borrow_mut().right = None;", "depth -= below + 1;"], say: `${cut++ ? `Povratak u ${n.val}.` : `Povratak u ${n.val} kroz nit. To se prepoznaje tek sada: desna veza čvora ${by[last].val} vodi baš ovamo.`} Čvor ${by[last].val} je ${levelsOf(below)} niže, a skok je dodao još jedan. Zato od ${was} treba oduzeti ${below} + 1, i dubina je opet ${depth}. Nit se briše${n.right ? `, i ide se desno, u ${n.right.val}` : threads[cur] != null ? `, i kroz drugu nit se ide u ${by[threads[cur]].val}` : ". Desno nema nikoga"}.` });
          const nit = threads[cur] != null;
          const to = threads[cur] ?? n.right?.id ?? null;
          depth++;
          wrong = nit;
          cur = to;
        }
      }
      wrong = false;
      snap({ over: true, done: true, path: longest(root), answer: deepest, hl: ["while let Some(node) = current {"], say: `${root ? "Nema više kuda. Sve niti su obrisane, i stablo je isto kao na početku." : "Petlja se nije izvršila nijednom."} ${verdict(deepest)}` });
      return f;
    },
    draw(f, { root }) {
      const { by } = index(root), keys = Object.keys(f.threads);
      return [counter(`${f.over ? "" : `depth = ${f.depth}${f.wrong ? " (još neispravljeno)" : ""}, `}deepest = ${f.deepest}`), ...drawTree(root, f), ...keys.map((k) => thread(root, +k, f.threads[k], +k === f.use ? "active" : "compare")),
        note("threads", 332, keys.length ? `niti: ${keys.map((k) => `${by[k].val} → ${by[f.threads[k]].val}`).join(", ")}` : "u stablu nema nijedne niti")];
    },
    article: [
      ["Ideja", `
        <p>${concept("morisov-obilazak", "Morisov obilazak")} prolazi kroz celo stablo bez steka. Pre silaska levo, najdesniji čvor levog podstabla dobije privremenu vezu ka tekućem, i kroz nju se kasnije vraća. Osnovni postupak je korak po korak prikazan u zadatku <a href="../leetcode_0094_inorder_traversal/index.html#moris">Binary Tree Inorder Traversal</a>.</p>
        <p>Ovde se uz njega broji dubina. To je teže nego što izgleda: pri skoku kroz nit se ne zna za koliko nivoa se popelo.</p>`],
      ["Kako se ispravlja dubina", `
        <p>Kad se iz čvora ${code("node")} traži najdesniji u levom podstablu, usput se broji koliko je koraka do njega. To je ${code("below")}. Kad se kroz nit stigne nazad u ${code("node")}, brojač pokazuje dubinu tog donjeg čvora uvećanu za jedan, jer je skok uračunat kao običan korak desno:</p>
        <pre>brojač posle skoka  =  dubina(node) + below + 1</pre>
        <p>Traženje prethodnika se pri povratku ionako ponavlja, da bi se nit obrisala. Tako se ${code("below")} dobija još jednom, i ne mora nigde da se pamti.</p>`],
      ["Zašto se najveća dubina gleda samo na jednom mestu", `
        <p>Najdublji čvor je list, dakle nema levo dete. Zato je dovoljno da se ${code("deepest")} menja u grani za čvorove bez levog deteta. U tu granu se nikad ne stiže sa pogrešnim brojem: nit uvek vodi u čvor koji levo dete ima, pa se broj ispravi pre nego što iko od njega zavisi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Kroz svaku desnu vezu se pri traženju prethodnika prođe najviše dvaput. Ukupno je to nekoliko koraka po čvoru, ali svaki od njih menja brojače vlasnika.</p>
        <p><b>Memorija, O(1).</b> Četiri promenljive, i za 10 i za 10.000 čvorova.</p>`],
      ["Zamke", `
        <ul><li><b>Zaboravljeno + 1.</b> Sa ${code("depth -= below")} je odgovor tačan za stabla u kojima nema ničega desno od čvora sa levim detetom, pa greška lako promakne.</li>
        <li><b>Prekid na pola.</b> Niti moraju da se obrišu. Ako se petlja napusti ranije, u stablu ostaje krug.</li>
        <li><b>Deljeno stablo.</b> Dok ovo radi, niko drugi ne sme da čita isto stablo.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Nit je još jedan vlasnik istog čvora, što ${concept("rc-i-refcell", "Rc")} dozvoljava. Izmena ide kroz ${code("borrow_mut")}.</li>
        <li>${code("let next = last.borrow().right.clone();")} je u posebnom redu, da bi se pozajmica završila pre ${code("borrow_mut")}. U suprotnom bi se program prekinuo. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li>
        <li>${code("Rc::ptr_eq")} pita da li je to isti čvor. Poređenje po vrednosti bi grešilo, jer se vrednosti ponavljaju. Vidi ${concept("match-sa-uslovom", "match sa uslovom")}.</li></ul>`],
    ],
  };

  // ---------- 4. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "4. Rekurzija", name: "Rekurzija", file: "recursive", best: true, technique: ["Depth-first search", "Recursion"], title: "Veće od dva, plus jedan", height: 345,
    time: "O(n)", space: "O(h)",
    lead: "Svako dete kaže koliko je visoko njegovo podstablo. Roditelj uzme veći od ta dva broja i doda sebe.",
    pro: "Dva poziva i jedno poređenje po čvoru, a stablo se samo gleda", con: "Za lanac od 10.000 čvorova otvori 10.000 poziva",
    why: [["Prednost", "Nema nijednog traženja memorije ni upisa u spisak."], ["Mana", "Dubinu ograničava stack programa, a ne slobodna memorija."]],
    frames({ root }) {
      const f = [], open = [], tags = {}, seen = [];
      let first = true, firstBack = true;
      const snap = (o) => f.push({ wait: [...open], open: open.length, tags: { ...tags }, seen: [...seen], ...o });
      if (!root) { snap({ hl: ["root.as_ref().map_or(0, height)"], say: `Koren je ${code("None")}, pa se funkcija i ne poziva, nego se odmah uzima nula.` }); snap({ done: true, answer: 0, path: [], hl: ["root.as_ref().map_or(0, height)"], say: verdict(0) }); return f; }
      const go = (n) => {
        open.push(n.id);
        if (n.left || n.right) snap({ at: n.id, hl: [n.left ? "let left = node.left.as_ref().map_or(0, height);" : "let right = node.right.as_ref().map_or(0, height);"], say: first ? `Koren ${n.val} ne zna koliko je visok dok ne čuje decu. Prvo pita ${n.left ? "levo" : "desno, jer levo nema nikoga"}, i za to vreme čeka.` : `Ni ${n.val} ne zna svoju visinu. ${n.left ? `Prvo pita levo dete, ${n.left.val}.` : `Levo je prazno, dakle 0. Pita desno dete, ${n.right.val}.`}` });
        first = false;
        const a = n.left ? go(n.left) : 0;
        if (n.left && n.right) snap({ at: n.id, hl: ["let right = node.right.as_ref().map_or(0, height);"], say: `Levo podstablo čvora ${n.val} je visoko ${a}. Sada isto pitanje za desno dete, ${n.right.val}.` });
        const b = n.right ? go(n.right) : 0, h = 1 + Math.max(a, b);
        tags[n.id] = h;
        snap({ at: n.id, hl: ["1 + left.max(right)"], say: !n.left && !n.right ? `${n.val} je list: obe strane su prazne, pa je visina 1 + 0 = 1.${firstBack ? " Ovo je prvi broj koji se vraća naviše." : ""}` : `Čvor ${n.val} ima oba odgovora, ${a} i ${b}. Veći je ${Math.max(a, b)}, pa vraća ${h}.${a !== b ? "" : " Strane su iste visine, pa je svejedno koja se uzme."}` });
        firstBack = false;
        seen.push(n.id);
        open.pop();
        return h;
      };
      const h = go(root);
      snap({ done: true, path: longest(root), answer: h, hl: ["root.as_ref().map_or(0, height)"], say: `Koren je vratio ${h}. Svaki čvor je odgovorio jednom, i nijedan nije pitan ponovo. ${verdict(h)}` });
      return f;
    },
    draw: (f, { root }) => [counter(f.done ? `gotovo, visina ${f.answer}` : `otvorenih poziva: ${f.open}`), ...drawTree(root, f), note("leg", 332, "broj uz čvor je visina njegovog podstabla")],
    article: [
      ["Ideja", `
        <p>Najduži put iz čvora ide ili levo ili desno, a dalje je to najduži put iz deteta. Zato visina zavisi samo od dve manje visine:</p>
        <pre>visina(prazno)  =  0
visina(čvor)    =  1 + veća od (visina levo, visina desno)</pre>
        <p>Podatak putuje ${concept("od-dece-ka-roditelju", "od dece ka roditelju")}. Ovo je najjednostavniji primer te tehnike, a zadatak <a href="../leetcode_0110_balanced_tree/index.html">Balanced Binary Tree</a> pokazuje šta se dobija kad se uz visinu prosledi još nešto.</p>`],
      ["Zašto je tačno", `
        <p>Dokaz ide po veličini stabla. Prazno ima nula nivoa. Ako su visine levog i desnog podstabla tačne, najduži put kroz čvor ima njega i duži od dva puta ispod, pa je tačan i zbir. Put ne može da ide i levo i desno, jer se kreće samo naniže.</p>`],
      ["Zašto se prazno mesto rešava pre poziva", `
        <p>Uobičajeno je da funkcija primi mesto koje sme da bude prazno, pa da na početku vrati nulu. Stablo od n čvorova ima n + 1 praznih mesta, pa je tada više od polovine svih poziva potrošeno na njih. Ovde ${code("map_or(0, height)")} za prazno mesto odmah da nulu i funkciju ne poziva. Poziva je n umesto 2n + 1, a kod nije duži.</p>
        <p>Verzija koja prima prazno mesto je merena u toku rada na ovom zadatku. Za nasumičan oblik i za nisko stablo je bila sporija, a za najduži lanac podjednaka, pa je zadržana ova.</p>`],
      ["Koliko duboko sme da ide", `
        <p>Najgori dozvoljen slučaj je lanac od 10.000 čvorova, sa 10.000 otvorenih poziva. Svaki zauzima nekoliko desetina bajtova, pa je ukupno reč o nekoliko stotina kilobajta, a stek glavne niti je obično 8 MB. Testovi proveravaju i takav lanac.</p>
        <p>Za milion čvorova u lancu bi trebalo drugo rešenje. Pazi, tada i samo oslobađanje stabla prepuni stack, jer čvor oslobađa dete, ono svoje dete, i tako redom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Po jedan poziv za svaki čvor.</p>
        <p><b>Memorija, O(h).</b> Za uravnoteženo stablo od 10.000 čvorova je to 14 otvorenih poziva, a za lanac 10.000.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("node.left.as_ref()")} od ${code("Option<Rc<…>>")} pravi ${code("Option<&Rc<…>>")}, dakle gleda bez uzimanja vlasništva. Bez toga bi ${code("map_or")} pokušao da izvadi čvor iz stabla, a kompajler to ne dozvoljava. Vidi ${concept("as-mut-i-as-ref", "as_mut i as_ref")}.</li>
        <li>${code("map_or(0, height)")} prima samu funkciju, bez pisanja ${code("|node| height(node)")}.</li>
        <li>Pomoćna funkcija prima ${code("&Rc<…>")}, pa nema nijednog ${code("clone")}, i brojači vlasnika ostaju netaknuti. Pogled iz ${code("borrow")} ipak nešto upisuje: ${code("RefCell")} broji koliko je pogleda otvoreno. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li></ul>`],
    ],
  };

  LC.start({
    number: 104, title: "Maximum Depth of Binary Tree", difficulty: "Lako", url: "https://leetcode.com/problems/maximum-depth-of-binary-tree/",
    meta: {
      date: "2026-12-13",
      card: "stablo",
      summary: "Nađi broj čvorova na najdužem putu od korena do lista binarnog stabla.",
      topics: ["Binary tree", "Recursion"],
      techniques: ["Morris traversal", "Level-order traversal", "Bottom-up tree recursion", "Depth-first search", "Breadth-first search", "Recursion"],
      structures: ["Binary tree", "Stack", "VecDeque"],
      rust: ["as_mut and as_ref", "borrow and borrow_mut", "clone", "extend", "let else", "match guards", "push and pop", "Rc and RefCell", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 42 }],
      presets: [
        { label: "Najdublji je u sredini", values: { t: "3, 9, 20, null, 8, 15, 7, null, null, null, 4" } },
        { label: "LeetCode 1", values: { t: "3, 9, 20, null, null, 15, 7" } },
        { label: "LeetCode 2", values: { t: "1, null, 2" } },
        { label: "Dug povratak", values: { t: "1, 2, 3, null, 4, null, null, null, 5" } },
        { label: "Lanac ulevo", values: { t: "5, 4, null, 3, null, 2, null, 1" } },
        { label: "Potpuno popunjeno", values: { t: "4, 2, 6, 1, 3, 5, 7" } },
        { label: "Jedan čvor", values: { t: "0" } },
        { label: "Prazno stablo", values: { t: "" } },
      ],
      parse(q) {
        let root;
        try { root = tree.parse(q.t); } catch (e) { throw new Error(`stablo: ${e.message}.`); }
        const all = tree.inorder(root);
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((n) => Math.abs(n.val) > 100)) throw new Error("stablo: vrednosti su od −100 do 100.");
        return { root };
      },
      random(rnd) {
        let room = Math.floor(rnd() * (MAX_NODES + 1));
        const grow = (depth) => { if (!depth || !room || (depth < MAX_LEVELS && rnd() < 0.3)) return null; room--; const n = { val: Math.floor(rnd() * 201) - 100 }; n.left = grow(depth - 1); n.right = grow(depth - 1); return n; };
        return { root: tree.parse(tree.format(grow(MAX_LEVELS))) };
      },
      /** Nezavisno od scena: od svakog čvora se ide ka korenu i broji, pa se uzme najveći broj. */
      valid({ root }, ans) {
        const { by, up } = index(root);
        let want = 0;
        for (const n of Object.values(by)) { let k = 0; for (let x = n; x; x = up[x.id]) k++; want = Math.max(want, k); }
        return ans === want;
      },
    },
    scenes: [task, levels, stacked, morris, recursive],
    compare: {
      nLabel: "broj čvorova",
      layouts: [["random", "nasumičan oblik"], ["even", "najniže moguće"], ["chain", "lanac"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, i svaki poziv dobija drugo stablo. Pravljenje i oslobađanje stabla se ne mere. Zadatak dozvoljava do 10.000 čvorova.",
      verdictTitle: "Izabrano: rekurzija",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); }, t = (v) => (v < 10000 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const r = at("random", 1000), e = at("even", 1000), c = at("chain", 10000), names = { level_by_level: "nivo po nivo", depth_stack: "stek sa dubinama", morris: "Moris" }, kinds = { random: "nasumičan oblik", even: "najniže stablo", chain: "lanac" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((s) => b[s] < b.recursive * 0.97).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(b.n)}: ${t(b[s])} prema ${t(b.recursive)} (${Math.round((1 - b[s] / b.recursive) * 100)} %)`)));
        return `<p>Sva četiri rešenja su linearna. Rekurzija radi najmanje po čvoru: dva pogleda, jedno poređenje, i ništa se ne upisuje u niz. Stablo nasumičnog oblika sa 1.000 čvorova obradi za ${t(r.recursive)}, a najniže moguće za ${t(e.recursive)}.</p>
        <ul><li><b>Zašto ne stek sa dubinama:</b> najbliži je. Za 1.000 čvorova nasumičnog oblika je odnos ${x(r.depth_stack, r.recursive)}, a za najniže stablo ${x(e.depth_stack, e.recursive)}. Za lanac od 10.000 čvorova je odnos ${x(c.depth_stack, c.recursive)}: njemu je tada na steku samo jedan čvor, a rekurzija otvori 10.000 poziva.</li>
        <li><b>Zašto ne nivo po nivo:</b> svaki čvor prođe kroz red. Za 1.000 čvorova je odnos ${x(r.level_by_level, r.recursive)}.</li>
        <li><b>Zašto ne Moris:</b> jedini troši stalnu memoriju, ali kroz čvorove prolazi više puta i piše po stablu, pa je odnos ${x(r.morris, r.recursive)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 3 % ovde: ${loses.join("; ")}. Za stabla koja nisu lanac dobitak je na strani rekurzije, a kod je kraći, pa ona ostaje izabrana.` : "ni na jednoj merenoj veličini nije sporije od drugih za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Naviše ili naniže", `
          <p>Rešenja se najviše razlikuju po tome kojim putem ide podatak.</p>
          <table><thead><tr><th>rešenje</th><th>šta se računa</th><th>smer</th><th>šta se pamti</th></tr></thead><tbody>
          <tr><td>nivo po nivo</td><td>broj krugova</td><td>naniže, svi zajedno</td><td>jedan nivo</td></tr>
          <tr><td>stek sa dubinama</td><td>dubina čvora</td><td>naniže, uz svaki čvor</td><td>braća na putu</td></tr>
          <tr><td>Moris</td><td>dubina čvora</td><td>naniže, uz ispravku</td><td>ništa, piše po stablu</td></tr>
          <tr><td>rekurzija</td><td>visina podstabla</td><td>naviše</td><td>otvoreni pozivi</td></tr></tbody></table>
          <p>Za celo stablo se oba smera završe istim brojem. Čim se traži nešto o <b>svakom</b> čvoru, izbor postaje važan: visinu zna samo ono što je ispod, a dubinu samo ono što je iznad.</p>`],
        ["Ko troši memoriju na kom obliku", `
          <p>Lanac i puno stablo su dve krajnosti, i opterećuju suprotna rešenja. Za 10.000 čvorova:</p>
          <table><thead><tr><th>rešenje</th><th>lanac</th><th>puno stablo</th></tr></thead><tbody>
          <tr><td>nivo po nivo</td><td>1 čvor u redu</td><td>hiljade čvorova u redu</td></tr>
          <tr><td>stek sa dubinama</td><td>1 par</td><td>najviše 14 parova</td></tr>
          <tr><td>Moris</td><td>ništa</td><td>ništa</td></tr>
          <tr><td>rekurzija</td><td>10.000 poziva</td><td>14 poziva</td></tr></tbody></table>`],
        ["Kada koje rešenje", `
          <ul><li><b>Stablo razumne dubine:</b> rekurzija, u tri reda.</li>
          <li><b>Dubina dolazi spolja i nije ograničena</b>, na primer ugnežđeni podaci koje šalje neko drugi: stek sa dubinama. On usput sme i da stane čim dubina pređe dozvoljenu.</li>
          <li><b>Traži se najbliži list, ili nešto o celom nivou:</b> nivo po nivo.</li>
          <li><b>Memorije zaista nema, a stablo je samo naše:</b> Moris.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija sa dubinom kao parametrom.</b> Čvor prima svoju dubinu i poredi je sa najvećom. Isto je što i stek sa dubinama, samo što spisak drži jezik umesto nas.</li>
          <li><b>Nivo po nivo sa dva niza.</b> Umesto jednog reda, tekući i sledeći nivo su u posebnim nizovima. Razlika je samo u zapisu.</li>
          <li><b>Sopstveni stek koji računa visine.</b> Može i naviše bez rekurzije, ali svaki čvor mora da se poseti dvaput, pre i posle dece. Za samu dubinu je to dodatni posao bez koristi.</li>
          <li><b>Više niti.</b> Leva i desna strana su nezavisne, ali ${code("Rc")} ne sme da se deli između niti, a za ovako kratak posao bi pokretanje niti odnelo veliki deo dobitka.</li></ul>`],
      ],
    },
  });
})();
