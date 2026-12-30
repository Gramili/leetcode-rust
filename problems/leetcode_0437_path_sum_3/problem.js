// Path Sum III: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const paths = (n) => `${n} ${plural(n, "put", "puta", "puteva")}`;

  // ---------- račun ----------
  const MAX_NODES = 10, MAX_LEVELS = 5, MAX_VAL = 99;
  const kids = (n) => [n.left, n.right].filter(Boolean);
  const preorder = (n) => (n ? [n, ...kids(n).flatMap(preorder)] : []);
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const parents = (root) => { const up = {}; for (const n of preorder(root)) for (const c of kids(n)) up[c.id] = n; return up; };
  const pathTo = (up, n) => (n ? [...pathTo(up, up[n.id]), n] : []);
  const total = (path) => path.reduce((s, n) => s + n.val, 0);
  const signed = (v) => (v < 0 ? `(${v})` : String(v));
  const sumText = (path) => path.map((n, i) => (i ? signed(n.val) : n.val)).join(" + ");
  const ids = (l) => l.map((n) => n.id);
  /** Svi dobri putevi, redom po poslednjem čvoru. */
  const goodPaths = (root, target) => { const up = parents(root); return preorder(root).flatMap((n) => { const p = pathTo(up, n); return p.map((_, i) => p.slice(i)).filter((q) => total(q) === target); }); };

  // ---------- crtanje ----------
  const SIZE = 36, PLACE = { x: 262, y: 62, width: 400, dx: 50, dy: 62 }, H = 440;
  /** Stablo: `at` je tekući čvor, `path` put, `hit` pronađen put, `seen` završeni, `sums` zbirovi uz čvorove. */
  function drawTree(root, f) {
    if (!root) return [mark.text("none", 250, 90, "prazno stablo: None", { anchor: "middle", size: 15 })];
    const spots = tree.place(root, PLACE), up = parents(root), has = (l, id) => l?.includes(id);
    const state = (id) => (has(f.hit, id) ? "found" : f.at === id ? "active" : has(f.path, id) ? "compare" : has(f.seen, id) ? "seen" : "idle");
    const lit = (l, id) => has(l, id) && has(l, up[id]?.id);
    const out = tree.marks(root, { ...PLACE, size: SIZE, look: (n) => ({ state: state(n.id), edge: lit(f.hit, n.id) ? "found" : lit(f.path, n.id) ? "active" : "idle" }) });
    for (const [id, sum] of Object.entries(f.sums ?? {})) {
      const s = spots.get(+id), left = up[id]?.left?.id === +id;
      out.push(mark.text(`p${id}`, s.x + (left ? -1 : 1) * (SIZE / 2 + 4), s.y - 10, String(sum), { anchor: left ? "end" : "start", cls: "strong", size: 13 }));
    }
    return out;
  }
  const head = (f, target) => [mark.text("goal", 250, 20, `target = ${target}`, { anchor: "middle", cls: "strong", size: 16 }), mark.text("count", 750, 20, `nađeno: ${f.count}`, { anchor: "end", cls: "strong", size: 16 })];
  const formula = (y, t) => (t ? [mark.text("formula", 250, y, t, { anchor: "middle", cls: "strong", size: 15 })] : []);
  /** Pronađeni putevi, jedan ispod drugog, desno od stabla. */
  const foundList = (f) => { const skip = Math.max(0, f.found.length - 16); return [mark.text("fl", 520, 52, skip ? "pronađeni putevi, poslednjih 16" : f.found.length ? "pronađeni putevi" : "još nijedan put", { cls: "label", size: 14 }), ...f.found.slice(skip).map((t, i) => mark.text(`f${skip + i}`, 520, 78 + i * 21, t, { cls: "strong", size: 13 }))]; };
  const answer = (n) => `Odgovor je ${code(n)}.`;
  const nobody = (target) => `Stablo je prazno, pa nema nijednog čvora ni puta${target === 0 ? ". Ni prazan put sa zbirom 0 se ne broji" : ""}.`;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Put počinje i završava se bilo gde", height: H,
    lead: "Dato je binarno stablo i broj <code>target</code>. Koliko ima puteva naniže čiji je zbir tačno taj broj? Put ne mora da krene od korena, ni da stigne do lista.",
    frames({ root, target }) {
      const f = [], found = [], all = goodPaths(root, target), nodes = preorder(root), up = parents(root);
      const snap = (o) => f.push({ count: found.length, found: [...found], ...o });
      snap({ say: root ? `Traži se zbir ${target}. Put je jedan čvor ili više njih, i svaki sledeći je <b>dete</b> prethodnog. Sme da počne u bilo kom čvoru.` : `Stablo bez ijednog čvora je dozvoljeno. Traži se zbir ${target}.` });
      const turn = nodes.find((n) => n.left && n.right && n.left.val + n.val + n.right.val === target);
      if (turn) snap({ path: ids([turn.left, turn, turn.right]), text: `${turn.left.val} + ${signed(turn.val)} + ${signed(turn.right.val)} = ${target}`, say: `Ova tri čvora imaju zbir ${target}, ali to <b>nije put</b> iz zadatka: išao bi naviše, pa naniže. Ne broji se.` });
      const longest = nodes.map((n) => pathTo(up, n)).filter((p) => p.length > 1 && total(p) !== target).sort((a, b) => b.length - a.length)[0];
      if (longest) snap({ path: ids(longest), text: `${sumText(longest)} = ${total(longest)}`, say: `Ovaj put ima zbir ${total(longest)}, a ne ${target}. Ali svaki njegov neprekidan deo je takođe put, pa u istoj grani treba proveriti i njih.` });
      let told = 0;
      all.forEach((p, i) => {
        const before = all.slice(0, i).find((q) => q.at(-1).id === p.at(-1).id), longer = all.slice(0, i).find((q) => q.length < p.length && q.every((n, k) => n.id === p[k].id));
        found.push(sumText(p));
        const why = before && !(told & 1) ? ((told |= 1), " Isti poslednji čvor već završava jedan dobar put, a ovaj počinje niže. Zato uz čvor ne ide „da ili ne“, nego broj.") : longer && !(told & 2) ? ((told |= 2), " Kraći put sa istim početkom je već bio dobar. Kad se nađe traženi zbir, mora da se ide i dalje.") : p[0] !== root && !(told & 4) ? ((told |= 4), " Počinje ispod korena.") : "";
        snap({ hit: ids(p), text: `${sumText(p)} = ${target}`, say: `${p.length === 1 ? `Čvor ${p[0].val} je sam dobar put.` : `Dobar put: ${sumText(p)} = ${target}.`}${why}` });
      });
      snap({ seen: ids(nodes), answer: all.length, text: `ukupno: ${all.length}`, say: `${!root ? nobody(target) : all.length ? "To su svi." : `Nijedan put nema zbir ${target}.`} ${answer(all.length)}` });
      return f;
    },
    draw: (f, { root, target }) => [...head(f, target), ...drawTree(root, f), ...foundList(f), ...formula(400, f.text)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Prebroj neprekidne nizove čvorova koji idu samo naniže, od roditelja ka detetu, a zbir im je tačno ${code("target")}. Dva puta su različita kad se razlikuju bar u jednom čvoru, pa se isti brojevi na dva mesta u stablu broje dvaput.</p>
        <pre>[10, 5, -3, 3, 2, null, 11, 3, -2, null, 1],  8              ->  3
[5, 4, 8, 11, null, 13, 4, 7, 2, null, null, 5, 1],  22      ->  3
[],  0                                                       ->  0</pre>
        <p>U zadacima ${problem("0112", "path_sum", "", "Path Sum")} i ${problem("0113", "path_sum_2", "", "Path Sum II")} put uvek ide od korena do lista, pa ih ima koliko i listova. Ovde i početak i kraj mogu da budu bilo gde, i puteva je mnogo više: po jedan za svakog pretka svakog čvora.</p>`],
      ["Koliko puteva uopšte ima", `
        <p>Put je određen svojim najnižim čvorom i svojim početkom, a početak je taj čvor ili neki njegov predak. Zato puteva ima koliko iznosi zbir dubina svih čvorova. Za savršeno uravnoteženo stablo od 1000 čvorova to je oko 9 hiljada, a za lanac 1000 · 1001 / 2 = 500.500.</p>
        <p>Toliki je i najveći mogući odgovor: lanac od hiljadu nula, a traži se nula.</p>`],
      ["Zašto se ne može stati ranije", `
        <p>Vrednosti mogu da budu negativne i nula. Zbir koji je prešao traženi broj može da se vrati na njega, a put koji je već dobar ostaje dobar kad se produži nulom, ili delom čiji je zbir nula. Zato se ispod pogotka nastavlja.</p>`],
      ["Zamke", `
        <ul><li><b>Prazan put.</b> Za ${code("target = 0")} se ne broji put bez ijednog čvora.</li>
        <li><b>Put koji skreće.</b> Dete, roditelj, pa drugo dete nije put iz ovog zadatka. Takvi su dozvoljeni u zadatku ${problem("0124", "max_path_sum", "", "Binary Tree Maximum Path Sum")}.</li>
        <li><b>Prelivanje.</b> Vrednosti su do 10<sup>9</sup>, a na putu ih može biti hiljadu. Zbir ide do 10<sup>12</sup>, a u ${code("i32")} staje oko 2 · 10<sup>9</sup>. Lanac 10<sup>9</sup>, 10<sup>9</sup>, 294967296, 10<sup>9</sup>, 10<sup>9</sup> ima zbir tačno 2<sup>32</sup>, a to u ${code("i32")} izgleda kao nula.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 1000.</li>
        <li>Vrednosti su od −10<sup>9</sup> do 10<sup>9</sup>.</li>
        <li>Traženi zbir je od −1000 do 1000.</li></ul>`],
    ],
  };

  // ---------- 1. iz svakog čvora ----------
  const every = {
    id: "svaki-pocetak", tab: "1. Iz svakog čvora", name: "Pretraga iz svakog čvora", file: "every_start", title: "Svaki čvor je redom početak", height: H, technique: ["Brute force", "Depth-first search"],
    time: "O(n · h)", space: "O(h)",
    lead: "Izaberi početak, pa obiđi sve ispod njega i usput oduzimaj vrednosti od traženog broja. Kad ostatak postane nula, nađen je jedan put. Zatim isto to za sledeći početak.",
    pro: "Neposredan prevod zadatka, bez ijedne pomoćne strukture", con: "Isti čvor se obilazi ponovo za svakog svog pretka",
    why: [["Prednost", "Kratko i lako za proveru; dobro kao merilo za ostala rešenja."], ["Mana", "Kod dugačkog stabla je broj koraka kvadratan."]],
    frames({ root, target }) {
      const f = [], seen = [], found = [], up = parents(root);
      let looks = 0, told = 0;
      const snap = (o) => f.push({ count: found.length, looks, seen: [...seen], found: [...found], ...o });
      snap({ hl: ["root.map_or(0, |root| starts(&root, i64::from(target_sum)))"], say: root ? `Dve funkcije: ${code("starts")} bira početak, a ${code("down")} od njega silazi i prati koliko još nedostaje do ${target}.` : nobody(target) });
      for (const s of preorder(root)) {
        const from = pathTo(up, s).length - 1;
        for (const n of preorder(s)) {
          const p = pathTo(up, n).slice(from), rest = target - total(p), hit = rest === 0;
          looks++;
          if (hit) found.push(sumText(p));
          const begin = n === s;
          snap({ at: n.id, path: ids(p), hit: hit ? ids(p) : [], text: `${target} − ${p.length > 1 ? `(${sumText(p)})` : signed(total(p))} = ${rest}`,
            hl: begin ? [s === root ? "let mut count = down(node, target);" : "count += starts(child, target);"] : hit ? ["let mut count = i32::from(rest == 0);"] : ["count += down(child, rest);"],
            say: `${begin ? `Početak je ${s.val}.` : `Silazi se na ${n.val}.`} ${hit ? `Ostatak je 0: put je nađen.${kids(n).length && !(told & 1) ? ((told |= 1), " Ipak se silazi i dalje, jer niže ostatak može ponovo da bude nula.") : ""}` : `Ostaje ${rest}.`}${begin && s !== root && !(told & 2) ? ((told |= 2), " Kreće se od celog traženog broja, a ne od ostatka koji je imao roditelj. Čvor je već jednom posećen, ali samo kao deo puteva od korena.") : ""}` });
        }
        seen.push(s.id);
      }
      snap({ answer: found.length, text: root ? `poseta: ${looks}` : "ukupno: 0", done: true, hl: ["root.map_or(0, |root| starts(&root, i64::from(target_sum)))"], say: `${root ? `Svaki čvor je bio početak. Za ${preorder(root).length} ${plural(preorder(root).length, "čvor", "čvora", "čvorova")} ${looks % 10 === 1 && looks % 100 !== 11 ? "bila je" : looks % 10 >= 2 && looks % 10 <= 4 && (looks % 100 < 12 || looks % 100 > 14) ? "bile su" : "bilo je"} ${looks} ${plural(looks, "poseta", "posete", "poseta")}, tačno koliko ima i puteva.` : "Bez korena nema ni početka."} ${answer(found.length)}` });
      return f;
    },
    draw: (f, { root, target }) => [...head(f, target), ...drawTree(root, f), ...foundList(f), ...formula(400, f.text), mark.text("looks", 250, 428, `poseta do sada: ${f.looks}`, { anchor: "middle", cls: "label", size: 14 })],
    article: [
      ["Ideja", `
        <p>Kad bi put morao da počne u korenu, bio bi dovoljan jedan obilazak u kom se od traženog broja oduzima svaka vrednost na koju se naiđe. To je rešenje zadatka ${problem("0112", "path_sum", "rekurzija", "112")}. Ovde početak može da bude svaki čvor, pa se isti obilazak pusti iz svakog.</p>`],
      ["Zašto je tačno", `
        <p>Svaki put ima tačno jedan početak i tačno jedan kraj. ${code("starts")} svaki čvor uzme za početak jednom, a ${code("down")} iz njega stigne do svakog kraja jednom. Zato se svaki put proveri tačno jednom, i nijedan se ne broji dvaput.</p>`],
      ["Dve funkcije, a ne jedna", `
        <p>Česta greška je da se oba posla spoje u jednu rekurziju, pa iz svakog čvora krenu i „nastavi put“ i „počni nov put“, a obe grane to opet rade za svoju decu. Tada do istog početka vodi mnogo poziva, i isti put se izbroji više puta. ${code("starts")} sme da pozove ${code("down")}, a obrnuto ne sme.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · h).</b> Čvor na dubini d se poseti d puta, po jednom za sebe i za svakog pretka. Uravnoteženo stablo od 1000 čvorova ima oko 9 hiljada poseta, a lanac 500.500.</p>
        <p><b>Memorija, O(h).</b> Otvoreni su samo pozivi sa trenutnog puta: do h za izbor početka, i do h za silazak.</p>`],
      ["Zamke", `
        <ul><li><b>Prekid posle pogotka.</b> ${code("return 1")} čim je ostatak nula gubi puteve koji se nastavljaju nulom ili delom čiji je zbir nula.</li>
        <li><b>Ostatak umesto celog zbira.</b> Nov početak mora da dobije ${code("target")}. Ako dobije ${code("rest")}, traži pogrešan broj.</li>
        <li><b>Ostatak u i32.</b> I on ide do 10<sup>12</sup>, samo sa druge strane nule.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("[&node.left, &node.right].into_iter().flatten()")} prolazi samo kroz decu koja postoje, jer se ${code("Option")} ponaša kao niz od nijednog ili jednog člana.</li>
        <li>${code("i32::from(rest == 0)")} pretvara ${code("bool")} u 0 ili 1, pa nema grananja.</li>
        <li>Obe funkcije stoje unutar ${code("path_sum")}, i u ${code("starts")} se ${code("down")} zove pre nego što se čvor pozajmi. I da nije tako, dva čitanja istog ${concept("rc-i-refcell", "RefCell-a")} se ne smetaju.</li></ul>`],
    ],
  };

  // ---------- zajedničko za rešenja sa zbirovima ----------
  /** Obilazak u kom se vidi i povratak. Zove enter(n, sum, path) i leave([čvorovi], sledeći). */
  function walk(root, enter, leave) {
    const order = preorder(root), up = parents(root);
    order.forEach((n, i) => {
      const p = pathTo(up, n);
      enter(n, total(p), p);
      const next = order[i + 1], stay = next ? pathTo(up, next).slice(0, -1) : [], gone = p.filter((x) => !stay.includes(x)).reverse();
      if (gone.length) leave(gone, next, stay);
    });
  }
  const prefixes = (path) => path.map((_, i) => total(path.slice(0, i + 1)));
  const sumsOf = (path) => Object.fromEntries(path.map((n, i) => [n.id, total(path.slice(0, i + 1))]));
  /** Putevi koji se završavaju u poslednjem čvoru i imaju traženi zbir. */
  const ending = (path, target) => path.map((_, i) => path.slice(i)).filter((q) => total(q) === target);
  const minus = (a, b) => `${a} − ${signed(b)} = ${a - b}`;

  // ---------- 2. niz zbirova ----------
  const array = {
    id: "niz-zbirova", tab: "2. Zbirovi na putu", name: "Niz zbirova na putu", file: "path_prefixes", title: "Jedan obilazak, a zbirovi predaka u nizu", height: H, technique: ["Prefix sums", "Backtracking"],
    time: "O(n · h)", space: "O(h)",
    lead: "U niz ide zbir od korena do svakog čvora na trenutnom putu. Zbir bilo kog puta naniže je razlika dva takva broja, pa u svakom čvoru treba samo prebrojati koliko je ranijih zbirova jednako <code>zbir − target</code>.",
    pro: "Kroz stablo se prolazi jednom, a niz je kratak i ceo na jednom mestu u memoriji", con: "U svakom čvoru se pregleda ceo niz, pa je kod dugačkog stabla i dalje kvadratno",
    why: [["Prednost", "Na plitkim stablima je pregled kratkog niza brži od heširanja."], ["Mana", "Kod lanca posao raste sa kvadratom broja čvorova."]],
    frames({ root, target }) {
      const f = [], seen = [], found = [];
      let told = 0, above = [0], checks = 0;
      const snap = (o) => f.push({ count: found.length, seen: [...seen], row: [...above], ...o });
      snap({ hl: ["root.map_or(0, |root| visit(&root, i64::from(target_sum), &mut vec![0]))"], say: root ? "U nizu je na početku samo nula: zbir pre korena. Bez nje se ne bi našao nijedan put koji počinje u samom korenu." : nobody(target) });
      walk(root, (n, sum, p) => {
        const wanted = sum - target, hits = ending(p, target);
        found.push(...hits.map(sumText)); checks += above.length;
        snap({ at: n.id, path: ids(p), hit: hits.length ? ids(hits[0]) : [], sums: sumsOf(p), wanted, match: above.map((s) => s === wanted), text: `traži se raniji zbir ${minus(sum, target)}`,
          hl: ["let wanted = sum - target;", "let mut count = above.iter().map(|&s| i32::from(s == wanted)).sum();"],
          say: `Zbir od korena do čvora ${n.val} je ${sum}. ${hits.length ? `Raniji zbir ${wanted} ${hits.length === 1 ? "postoji jednom" : `postoji ${hits.length} puta`}: ${hits.map((q) => code(sumText(q))).join(hits.length > 1 ? " i " : "")}.` : `Raniji zbir ${wanted} ne postoji, pa se ovde ne završava nijedan dobar put.`}${!(told & 1) ? ((told |= 1), ` Zbir puta je razlika: zbir do kraja, manje zbir do mesta <b>pre</b> početka.`) : hits.length > 1 && !(told & 2) ? ((told |= 2), " Svako pojavljivanje je drugi početak, pa se broje sva.") : ""}` });
        above = [0, ...prefixes(p)];
        const more = kids(n).length;
        if (more && !(told & 4)) { told |= 4; snap({ at: n.id, path: ids(p), sums: sumsOf(p), fresh: true, hl: ["above.push(sum);"], say: `Tek sada se ${sum} upisuje, i važi za sve ispod ovog čvora. Kad bi se upisao pre pitanja, za ${code("target = 0")} bi čvor našao sam sebe, a to je prazan put.` }); }
      }, (gone, next, stay) => {
        const out = above.slice(-gone.length);
        above = above.slice(0, above.length - gone.length); seen.push(...ids(gone));
        snap({ path: ids(stay), sums: sumsOf(stay), hl: ["above.pop();"], say: `Povratak iz ${gone.length === 1 ? `čvora ${gone[0].val}` : `čvorova ${gone.map((x) => x.val).join(", ")}`}: sa kraja niza ${out.length === 1 ? "se skida" : "se skidaju"} ${[...out].reverse().join(", ")}. ${next ? `U nizu ostaju nula i zbirovi predaka čvora ${next.val}.` : "Ostala je samo početna nula."}` });
      });
      snap({ answer: found.length, done: true, text: root ? `poređenja: ${checks}` : "ukupno: 0", hl: ["root.map_or(0, |root| visit(&root, i64::from(target_sum), &mut vec![0]))"], say: `${root ? `Svaki čvor je posećen jednom, a poređenja je bilo ${checks}: isti broj kao poseta u prvom rešenju. Razlika je što se ovde poredi po kratkom nizu, a ne skače po stablu.` : "Bez korena nema šta da se obiđe."} ${answer(found.length)}` });
      return f;
    },
    draw(f, { root, target }) {
      const step = 62;
      return [...head(f, target), ...drawTree(root, f), ...formula(346, f.text), mark.text("rl", 24, 378, "above: zbirovi do predaka, sa nulom na početku", { cls: "label", size: 14 }),
        ...f.row.map((s, i) => mark.cell(`a${i}`, 24 + i * step, 388, step - 4, 36, s, { size: 16, state: f.match?.[i] ? "found" : f.fresh && i === f.row.length - 1 ? "active" : f.wanted != null ? "compare" : "idle" }))];
    },
    article: [
      ["Ideja", `
        <p>Uz svaki čvor zamisli zbir svih vrednosti od korena do njega. To su ${concept("prefiksni-zbirovi", "prefiksni zbirovi")}, samo ne nad nizom, nego nad putem od korena. Zbir puta koji počinje ispod pretka A, a završava se u čvoru B, je tada razlika: zbir do B, manje zbir do A.</p>
        <p>Pitanje „koliko puteva se završava u B i ima zbir target“ postaje „koliko predaka ima zbir baš ${code("zbir(B) − target")}“.</p>`],
      ["Zašto je tačno", `
        <p>Svaki put naniže ima tačno jedan kraj B i tačno jedno mesto pre početka: roditelja prvog čvora, ili mesto pre korena, čiji je zbir nula. Obrnuto, svaki član niza određuje tačno jedan put do B. Pošto su u nizu svi preci i niko drugi, prebrojavanje jednakih daje tačan broj.</p>`],
      ["Zašto se pri povratku skida", `
        <p>Niz mora da opisuje samo trenutni put. Kad se leva grana završi, njeni zbirovi nisu iznad čvorova desne grane, i razlika sa njima ne bi bila zbir nijednog puta. ${code("push")} pre dece i ${code("pop")} posle njih je ${concept("vracanje-unazad", "vraćanje unazad")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · h).</b> U čvoru na dubini d se porede d brojeva, pa je poređenja koliko u prvom rešenju poseta. Ali poređenje osam bajtova u nizu košta mnogo manje od odlaska u čvor, jer procesor niz čita unapred.</p>
        <p><b>Memorija, O(h)</b>, za niz i za otvorene pozive.</p>`],
      ["Zamke", `
        <ul><li><b>Početna nula.</b> Bez nje nedostaju svi putevi od korena.</li>
        <li><b>Upis pre pitanja.</b> Za ${code("target = 0")} bi svaki čvor našao svoj zbir i prebrojao prazan put.</li>
        <li><b>Prvi pogodak nije dovoljan.</b> Zbog nula i negativnih brojeva isti zbir može na putu da se pojavi više puta. ${code("contains")} bi vratio samo da li postoji.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("above.iter().map(...).sum()")} nema grananja, pa prevodilac sme da poredi po više brojeva odjednom.</li>
        <li>Zbir do roditelja se ne prenosi kao parametar: on je uvek poslednji u nizu.</li>
        <li>${code("&mut Vec<i64>")} se predaje deci, i posle njihovog poziva opet pripada ovom. Vidi ${concept("push-i-pop", "push i pop")}.</li></ul>`],
    ],
  };

  // ---------- 3. heš tabela ----------
  const hash = {
    id: "tabela-zbirova", tab: "3. Tabela zbirova", name: "Heš tabela zbirova", file: "prefix_map", best: true, title: "Koliko predaka ima baš taj zbir", height: H, technique: ["Prefix sums", "Hash table", "Backtracking"],
    time: "O(n)", space: "O(n)",
    lead: "Isto pitanje kao malopre, ali se niz ne pregleda. Tabela za svaki zbir pamti koliko predaka ga ima, pa je odgovor jedno traženje. Pri povratku iz čvora njegov zbir se oduzme iz tabele.",
    pro: "Broj koraka u svakom čvoru ne zavisi od dubine", con: "Jedno traženje u tabeli košta više od pregleda kratkog niza",
    why: [["Zašto ovo", "Jedino ostaje linearno i kad je stablo dugačko."], ["Kada ne", "Kad je stablo sigurno plitko, niz zbirova je brži."]],
    frames({ root, target }) {
      const f = [], seen = [], found = [], table = new Map([[0, 1]]), ever = new Map([[0, 1]]);
      let told = 0, extra = 0;
      const snap = (o) => f.push({ count: found.length, seen: [...seen], table: [...table], ...o });
      snap({ row: 0, hl: ["above.insert(0, 1);"], say: root ? "U tabeli je na početku nula, jednom: to je zbir pre korena. Zato se nalaze i putevi koji počinju u samom korenu." : nobody(target) });
      walk(root, (n, sum, p) => {
        const wanted = sum - target, hits = ending(p, target), here = table.get(wanted) ?? 0, stale = (ever.get(wanted) ?? 0) - here;
        for (const q of hits) found.push(sumText(q));
        extra += stale;
        snap({ at: n.id, path: ids(p), hit: hits.length ? ids(hits[0]) : [], sums: sumsOf(p), row: wanted, text: `traži se raniji zbir ${minus(sum, target)}`,
          hl: ["let mut count = above.get(&(sum - target)).copied().unwrap_or(0);"],
          say: `Zbir do čvora ${n.val} je ${sum}, pa se traži ${wanted}. ${here ? `Uz njega piše ${here}: ${hits.map((q) => code(sumText(q))).join(here > 1 ? " i " : "")}.` : table.has(wanted) ? "Uz njega piše 0: bio je, ali u grani koja je završena." : "U tabeli ga nema."}${stale && !(told & 1) ? ((told |= 1), ` <b>Da se pri povratku ništa nije skidalo</b>, ovde bi pisalo ${here + stale}, i brojali bi se putevi koji prelaze iz jedne grane u drugu.`) : hits.length > 1 && !(told & 2) ? ((told |= 2), " Zato tabela pamti broj, a ne samo da li zbir postoji.") : ""}` });
        table.set(sum, (table.get(sum) ?? 0) + 1); ever.set(sum, (ever.get(sum) ?? 0) + 1);
        snap({ at: n.id, path: ids(p), sums: sumsOf(p), row: sum, wrote: true, hl: ["*above.entry(sum).or_insert(0) += 1;"], say: `Zbir ${sum} se upisuje${table.get(sum) > 1 ? `, i sada ga ${table.get(sum) < 5 ? "imaju" : "ima"} ${table.get(sum)} mesta na ovom putu` : ""}.${!(told & 4) ? ((told |= 4), ` Prvo pitanje, pa upis: obrnuto bi za ${code("target = 0")} čvor našao sam sebe.`) : ""}` });
      }, (gone, next, stay) => {
        for (const x of gone) { const s = f.at(-1).sums[x.id]; table.set(s, table.get(s) - 1); }
        const out = gone.map((x) => f.at(-1).sums[x.id]);
        seen.push(...ids(gone));
        snap({ path: ids(stay), sums: sumsOf(stay), undone: out, hl: ['*above.get_mut(&sum).expect("upisan je gore") -= 1;'], say: `Povratak iz ${gone.length === 1 ? `čvora ${gone[0].val}` : `čvorova ${gone.map((x) => x.val).join(", ")}`}: za ${out.length === 1 ? `zbir ${out[0]} broj se smanjuje` : `zbirove ${out.join(", ")} broj se smanjuje`} za jedan.${!(told & 8) ? ((told |= 8), next ? ` Čvor ${next.val} nije ispod ${gone.length === 1 ? "njega, pa taj zbir" : "njih, pa te zbirove"} ne sme da vidi.` : " Tabela je opet kao na početku.") : next ? "" : " Tabela je opet kao na početku: samo je uz nulu jedinica."}` });
      });
      snap({ answer: found.length, done: true, text: extra ? `bez skidanja bi izašlo ${found.length + extra}` : root ? "ovaj primer ne otkriva zaboravljeno skidanje" : "ukupno: 0", hl: ["root.map_or(0, |root| visit(&root, 0, i64::from(target_sum), &mut above))"],
        say: `${!root ? "Bez korena nema šta da se obiđe." : `Svaki čvor: jedno traženje, jedan upis i jedno skidanje. ${extra ? `Kad se skidanje zaboravi, ovde izađe ${found.length + extra} umesto ${found.length}.` : "Na ovom stablu bi i kod bez skidanja dao isti broj, pa ovakav test tu grešku ne otkriva."}`} ${answer(found.length)}` });
      return f;
    },
    draw(f, { root, target }) {
      const X = 560, out = [...head(f, target), ...drawTree(root, f), ...formula(400, f.text), mark.text("th1", X + 35, 56, "zbir", { anchor: "middle", cls: "label", size: 14 }), mark.text("th2", X + 107, 56, "predaka", { anchor: "middle", cls: "label", size: 14 })];
      f.table.forEach(([s, c], i) => {
        const on = f.row === s, state = f.undone?.includes(s) ? "active" : on ? (f.wrote ? "active" : c ? "found" : "compare") : c ? "idle" : "dim";
        out.push(mark.cell(`k${s}`, X, 66 + i * 31, 70, 28, s, { size: 15, state }), mark.cell(`v${s}`, X + 74, 66 + i * 31, 66, 28, c, { size: 15, state }));
      });
      return out;
    },
    article: [
      ["Ideja", `
        <p>U prethodnom rešenju se iz niza zbirova koristi samo jedan podatak: koliko puta se u njemu nalazi traženi broj. ${concept("hes-tabela", "Heš tabela")} baš to daje odmah. To je ${concept("trazenje-dopune", "traženje dopune")}, isto kao u zadatku ${problem("0001", "two_sum", "", "Two Sum")}, samo što su „raniji brojevi“ zbirovi predaka.</p>
        <p>Za običan niz je to poznat način da se prebroje uzastopni delovi sa zadatim zbirom. Stablo dodaje jednu novu stvar: posle leve grane treba se vratiti, i tabela mora da se vrati zajedno sa nama.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: kad počne ${code("visit")} za neki čvor, u tabeli su tačno zbirovi njegovih predaka, i nula pre korena, svaki onoliko puta koliko se pojavljuje. Za koren važi. Pre silaska u dete dodaje se zbir ovog čvora, dakle važi i za dete. Poziv za dete na kraju skine sve što je dodao, pa važi i za drugo dete.</p>
        <p>Iz toga sledi da je pročitani broj baš broj dobrih puteva koji se završavaju u ovom čvoru.</p>`],
      ["Šta biva kad se skidanje zaboravi", `
        <p>Zbirovi leve grane ostanu u tabeli, pa se u desnoj nađu „putevi“ koji počinju u jednoj, a završavaju se u drugoj grani. U početnom primeru takav kod vrati 10 umesto 7.</p>
        <p>Greška je podmukla: na prvom primeru sa LeetCode-a isti pogrešan kod vrati tačna 3. Zato za probu treba stablo u kom se traženi zbir pojavi baš u susednoj grani.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> u proseku, jer svaki čvor ima stalan broj operacija nad tabelom. Kao i kod svake heš tabele, garancija je za prosek: ko bi znao heš funkciju mogao bi da sastavi ulaz u kom svi zbirovi padaju na isto mesto.</p>
        <p><b>Memorija, O(n).</b> Kad broj padne na nulu, zbir ostaje u tabeli kao prazan red. Ako se tada i ukloni, tabela drži najviše h + 1 zbirova. Ovde to nije urađeno, jer je čvorova najviše 1000, a uklanjanje je još jedna operacija.</p>`],
      ["Zamke", `
        <ul><li><b>Početna nula.</b> Bez nje nedostaju putevi od korena.</li>
        <li><b>Skidanje samo ispred jednog izlaza.</b> Ako funkcija ima ${code("return")} pre kraja, i on mora da skine zbir.</li>
        <li><b>Skup umesto brojača.</b> Zbog nula isti zbir imaju i dva pretka. Skup bi izbrojao jedan put umesto dva, a skidanje bi obrisalo i onog drugog.</li>
        <li><b>i32 za ključ.</b> Zbir ide do 10<sup>12</sup>. Broj puteva staje u ${code("i32")}, jer ih je najviše 500.500.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("entry(sum).or_insert(0)")} traži mesto jednom, i za nov i za postojeći ključ. Vidi ${concept("entry", "entry")}.</li>
        <li>${code("get_mut(&sum).expect(...)")}: zbir je sigurno tu, jer ga je upisao isti poziv.</li>
        <li>${code("HashMap")} podrazumevano koristi SipHash, koji štiti od namerno lošeg ulaza, ali je za jedan broj spor. Ovde je zamenjen jednim množenjem, kao u zadatku ${problem("0217", "contains_duplicate", "mnozenje", "217")}. Vidi ${concept("hasher-i-buildhasherdefault", "Hasher i BuildHasherDefault")}.</li>
        <li>${code("with_capacity_and_hasher(50, ...)")} odmah uzima mesto, pa kod malih stabala tabela nijednom ne raste.</li></ul>`],
    ],
  };

  LC.start({
    number: 437, title: "Path Sum III", difficulty: "Srednje", url: "https://leetcode.com/problems/path-sum-iii/", strict: true,
    meta: {
      date: "2026-12-30",
      card: "zbir-dela-niza",
      summary: "Prebroj puteve naniže, od bilo kog do bilo kog čvora, čiji je zbir tačno traženi broj.",
      topics: ["Binary tree", "Depth-first search", "Hash table"],
      techniques: ["Backtracking", "Brute force", "Complement lookup", "Depth-first search", "Hash table", "Prefix sums", "Recursion"],
      structures: ["Binary tree", "HashMap", "Vec"],
      rust: ["borrow and borrow_mut", "entry", "Hasher and BuildHasherDefault", "i64::from", "impl and methods", "push and pop", "Rc and RefCell", "sum and product", "with_capacity"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 40 }, { id: "target", label: "target", size: 5 }],
      presets: [
        { label: "Nule, negativni i zamka", values: { t: "1, 2, 5, 0, 3, -2, -3, 3", target: "3" } },
        { label: "LeetCode 1", values: { t: "10, 5, -3, 3, 2, null, 11, 3, -2, null, 1", target: "8" } },
        { label: "LeetCode 2", values: { t: "5, 4, 8, 11, null, 13, 4, 7, 2, null, null, 5, 1", target: "22" } },
        { label: "Same nule, zbir 0", values: { t: "0, 0, 0, 0", target: "0" } },
        { label: "Put koji skreće", values: { t: "2, 1, 3, null, 4", target: "6" } },
        { label: "Lanac", values: { t: "1, -1, null, 1, null, null, -1, 1", target: "0" } },
        { label: "Nema takvog puta", values: { t: "4, 2, 6, 1, 3", target: "50" } },
        { label: "Prazno stablo, zbir 0", values: { t: "", target: "0" } },
      ],
      parse(v) {
        let root;
        try { root = tree.parse(v.t); } catch (e) { throw new Error(`stablo: ${LC.esc(e.message)}.`); }
        const all = preorder(root);
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((n) => Math.abs(n.val) > MAX_VAL)) throw new Error(`stablo: za prikaz vrednosti treba da budu od −${MAX_VAL} do ${MAX_VAL}.`);
        if (!/^\s*-?\d+\s*$/.test(v.target) || Math.abs(+v.target) > 1000) throw new Error("target: potreban je ceo broj od −1000 do 1000.");
        for (const n of all) n.val = n.val || 0; // -0 iz unosa je obična nula
        return { root, target: Number(v.target) || 0 };
      },
      random(rnd) {
        let room = Math.floor(rnd() * (MAX_NODES + 1));
        const size = Math.floor(rnd() * 8), grow = (depth) => { if (!depth || !room || (depth < MAX_LEVELS && rnd() < 0.3)) return null; room--; const n = { val: Math.floor(rnd() * (2 * size + 1)) - size }; n.left = grow(depth - 1); n.right = grow(depth - 1); return n; };
        return { root: tree.parse(tree.format(grow(MAX_LEVELS))), target: rnd() < 0.3 ? 0 : Math.floor(rnd() * 13) - 6 };
      },
      /** Nezavisno od scena: od svakog čvora se ide ka korenu i sabira. */
      valid({ root, target }, a) {
        const up = {}, all = [];
        (function walk(n, p) { if (n) { up[n.id] = p; all.push(n); walk(n.left, n); walk(n.right, n); } })(root, null);
        let count = 0;
        for (const n of all) for (let x = n, s = 0; x; x = up[x.id]) if ((s += x.val) === target) count++;
        return a === count;
      },
    },
    scenes: [task, every, array, hash],
    compare: {
      nLabel: "broj čvorova", race: [10, 30, 100, 1000],
      layouts: [["random", "nasumičan oblik"], ["balanced", "uravnoteženo"], ["chain", "lanac"], ["zeros", "lanac nula"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, i svaki poziv dobija drugo stablo. Pravljenje i oslobađanje stabla se ne mere. Vrednosti su od −10 do 10, a traženi zbir od −20 do 20, osim u poslednjem obliku, gde je sve nula i svaki put je dobar. Zadatak dozvoljava do 1000 čvorova.",
      verdictTitle: "Izabrano: heš tabela zbirova",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e4) / 100)} ms`);
        const names = { every_start: "iz svakog čvora", path_prefixes: "niz zbirova" }, kinds = { random: "nasumičan oblik", balanced: "uravnoteženo", chain: "lanac", zeros: "lanac nula" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((s) => r[s] < r.prefix_map * 0.97).map((s) => `${kinds[l]}, n = ${num(r.n)}, ${names[s]}: ${t(r[s])} prema ${t(r.prefix_map)}`)));
        const c = at("chain", 1000), r = at("random", 1000), b = at("balanced", 1000);
        return `<p>Jedino ima (prosečno) linearno vreme i kod dugačkog stabla, i to odlučuje. Za lanac od 1000 čvorova traje ${t(c.prefix_map)}, prema ${t(c.path_prefixes)} za niz zbirova i ${t(c.every_start)} za pretragu iz svakog čvora.</p>
        <ul><li><b>Prema nizu zbirova:</b> na lancu od 1000 čvorova niz traje ${x(c.path_prefixes, c.prefix_map)} puta koliko tabela. Na plitkim stablima dubina je mala, pa je odnos ${x(r.path_prefixes, r.prefix_map)} za nasumičan oblik i ${x(b.path_prefixes, b.prefix_map)} za uravnotežen, takođe za 1000 čvorova.</li>
        <li><b>Prema pretrazi iz svakog čvora:</b> odnos je ${x(c.every_start, c.prefix_map)} na lancu, a ${x(b.every_start, b.prefix_map)} na uravnoteženom stablu od 1000 čvorova.</li>
        <li><b>Koliko donosi heš funkcija:</b> ista tabela sa podrazumevanim SipHash-om za 1000 čvorova nasumičnog oblika traje ${x(r.std_hasher, r.prefix_map)} puta koliko izabrano, a na lancu ${x(c.std_hasher, c.prefix_map)} puta.</li>
        <li><b>Gde izabrano gubi, razlike preko 3 %:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom obliku i veličini"}.</li></ul>`;
      },
      article: [
        ["Tri rešenja, isto pitanje", `
          <table><thead><tr><th>rešenje</th><th>poseta čvorova</th><th>šta se radi u čvoru</th><th>pri povratku</th></tr></thead><tbody>
          <tr><td>iz svakog čvora</td><td>zbir dubina</td><td>jedno oduzimanje</td><td>ništa</td></tr>
          <tr><td>niz zbirova</td><td>n</td><td>poređenje sa svim precima</td><td>skida se poslednji</td></tr>
          <tr><td>heš tabela</td><td>n</td><td>jedno traženje i jedan upis</td><td>smanjuje se broj</td></tr></tbody></table>
          <p>Prvo ne pamti ništa, pa isti čvor obilazi iznova. Druga dva zapamte zbirove predaka, i razlikuju se samo po tome kako u njima traže.</p>`],
        ["Zašto rešenje sa gorom složenošću ume da bude brže", `
          <p>O(n · h) ne znači isto za svako stablo. Uravnoteženo stablo od 1000 čvorova ima 10 nivoa, pa se u nizu poredi najviše deset brojeva, jedan do drugog u memoriji. Heširanje, traženje, upis i skidanje su tada skuplji. Kako stablo postaje dublje, niz raste, a cena tabele ostaje ista.</p>
          <p>Mogu i da se spoje: niz dok je put kratak, a tabela od neke dubine. U probi je to pomoglo plitkim stablima, a odmoglo dugačkim, i kod je bio dvostruko duži.</p>`],
        ["Skidanje kao opšte pravilo", `
          <p>Sve što se tokom obilaska upisuje u <b>zajedničku</b> strukturu mora pri povratku da se vrati. Zbir koji se predaje kao parametar ne mora, jer svaki poziv ima svoj. Zato prvo rešenje nema šta da skida, a zadatak ${problem("0113", "path_sum_2", "vracanje", "113")} ima: tamo je zajednički sam put.</p>`],
        ["Kada koje", `
          <ul><li><b>Oblik stabla nije poznat:</b> heš tabela.</li>
          <li><b>Stablo je sigurno plitko:</b> niz zbirova, kraći i bez heširanja.</li>
          <li><b>Potrebni su i sami putevi, a ne broj:</b> niz zbirova odmah kaže na kojoj dubini put počinje. U tabeli bi uz svaki zbir morao da stoji spisak dubina.</li>
          <li><b>Traži se zbir u opsegu, a ne tačan:</b> heš tabela ne pomaže. Na nizu to rešava ${problem("0327", "count_of_range_sum", "", "327")}, a u stablu ostaje pregled niza, ili uređena struktura iz koje se takođe skida.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Podrazumevani SipHash.</b> Isti kod sa ${code("HashMap::new()")}. Izmeren je radi poređenja, ali je to samo druga heš funkcija.</li>
          <li><b>Zbirovi odozdo.</b> Svaki čvor vrati spisak zbirova svih puteva koji iz njega idu naniže. Radi, ali se spisak na svakom nivou prepravlja, pa je i vreme O(n · h) i memorija veća, kao u prvom rešenju zadatka ${problem("0112", "path_sum", "zbirovi", "112")}.</li>
          <li><b>Sopstveni stek umesto rekurzije.</b> Uz čvor mora da stoji i oznaka „vraćam se“, jer se tada skida zbir. Dubina je ovde najviše 1000, pa rekurzija nije opasna.</li>
          <li><b>Uklanjanje zbira kad broj padne na nulu.</b> Tabela je tada manja, a u probi na lancu je bilo nešto sporije.</li></ul>`],
      ],
    },
  });
})();
