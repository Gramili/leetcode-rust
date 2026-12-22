// Balanced Binary Tree: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(t)}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodesOf = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const readsOf = (n) => `${n} ${plural(n, "čitanje", "čitanja", "čitanja")}`;

  // ---------- zajedničko crtanje ----------
  const MAX_NODES = 12, MAX_LEVELS = 5, SIZE = 36, PLACE = { y: 62, dy: 54, dx: 48 };
  const index = (root) => { const by = {}, up = {}; (function walk(n, p) { if (n) { by[n.id] = n; up[n.id] = p; walk(n.left, n); walk(n.right, n); } })(root, null); return { by, up }; };
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const idsOf = (n) => (n ? [n.id, ...idsOf(n.left), ...idsOf(n.right)] : []);
  const counter = (t) => mark.text("count", W / 2, 24, t, { anchor: "middle", cls: "label", size: 15 });
  const note = (key, y, t) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "label", size: 14 });
  const formula = (y, t) => (t ? [mark.text("formula", W / 2, y, t, { anchor: "middle", cls: "strong", size: 16 })] : []);
  /** Stablo, i uz čvor po potrebi natpis iz `tags`. Natpis stoji sa strane na koju ne ide veza ka roditelju. */
  function drawTree(root, f) {
    const spots = tree.place(root, PLACE), { up } = index(root), tags = [];
    for (const [id, t] of Object.entries(f.tags ?? {})) {
      const s = spots.get(+id), left = up[id]?.left?.id === +id;
      tags.push(mark.text(`h${id}`, s.x + (left ? -1 : 1) * (SIZE / 2 + 3), s.y - 9, String(t), { anchor: left ? "end" : "start", cls: "strong", size: String(t).length > 2 ? 12 : 15 }));
    }
    const state = (id) => (f.done && f.answer ? "found" : f.bad === id ? "compare" : f.at === id ? "active" : f.touch?.includes(id) ? "compare" : f.wait?.includes(id) ? "compare" : f.seen?.includes(id) ? "seen" : "idle");
    return [...tree.marks(root, { ...PLACE, size: SIZE, look: (n) => ({ state: state(n.id) }) }), ...tags, ...(root ? [] : [note("none", 130, "prazno stablo")])];
  }
  /** Red polja, uvek oko sredine scene. */
  function strip(key, y, label, items, slots, look = () => "idle") {
    const step = 50, left = (W - slots * step + 4) / 2;
    return [note("l" + key, y - 9, label), ...items.map(({ id, t }, i) => mark.cell(key + id, left + i * step, y, 46, 32, t, { size: String(t).length > 5 ? 11 : String(t).length > 3 ? 13 : 16, state: look(i) }))];
  }
  const verdict = (ok) => `Odgovor je ${code(String(ok))}.`;
  const gapText = (a, b) => `visine ${a} i ${b}, razlika ${Math.abs(a - b)}`;

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta znači uravnoteženo", height: 345,
    lead: "Stablo je uravnoteženo ako se kod <b>svakog</b> čvora visine levog i desnog podstabla razlikuju najviše za jedan. Odgovori da li dato stablo to ispunjava.",
    frames({ root }) {
      const f = [], { by } = index(root), all = Object.values(by), tags = Object.fromEntries(all.map((n) => [n.id, height(n)]));
      if (!root) { f.push({ say: "Stablo bez ijednog čvora je dozvoljeno." }, { done: true, answer: true, text: "true", say: `Nema čvora koji bi mogao da naruši pravilo, pa je prazno stablo uravnoteženo. ${verdict(true)}` }); return f; }
      f.push({ tags, say: `Uz svaki čvor je visina njegovog podstabla, dakle broj nivoa računajući i njega. Prazno mesto ima visinu 0.` });
      const a = height(root.left), b = height(root.right), bad = all.filter((n) => Math.abs(height(n.left) - height(n.right)) > 1);
      f.push({ at: root.id, tags, text: gapText(a, b), bad: bad.includes(root) ? root.id : null, say: `Kod korena ${root.val} su visine levo i desno ${a} i ${b}. ${bad.includes(root) ? "Razlika je veća od jedan, pa je odgovor poznat već ovde." : `Koren je u redu, ali to <b>nije dovoljno</b>: pravilo mora da važi kod svakog čvora.`}` });
      const low = bad.find((n) => n !== root);
      if (!bad.includes(root) && low) f.push({ at: low.id, bad: low.id, tags, text: gapText(height(low.left), height(low.right)), say: `Čvor ${low.val} nije u redu: ispod njega su visine ${height(low.left)} i ${height(low.right)}. Iz korena se to ne vidi, jer celo to podstablo ima visinu koja se uklapa.` });
      f.push({ done: true, tags, bad: (low ?? bad[0])?.id, answer: !bad.length, text: String(!bad.length), say: bad.length ? `Dovoljan je jedan takav čvor. ${verdict(false)}` : `Nijedan čvor nema razliku veću od jedan. ${verdict(true)}` });
      return f;
    },
    draw: (f, { root }) => [counter("da li je uravnoteženo?"), ...drawTree(root, f), ...formula(330, f.text)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Za svaki čvor izmeri koliko je visoka leva, a koliko desna strana. Ako su te dve visine svuda iste ili se razlikuju za jedan, odgovor je ${code("true")}.</p>
        <pre>[3, 9, 20, null, null, 15, 7]          ->  true
[1, 2, 2, 3, 3, null, null, 4, 4]      ->  false
[]                                     ->  true</pre>`],
      ["Zašto je to važno", `
        <p>${concept("uravnotezeno-stablo", "Uravnoteženo stablo")} je nisko: za n čvorova ima najviše oko 1,44 · log₂ n nivoa. Pretraga od korena do lista tada traje kratko, bez obzira na to kako su podaci dolazili. Kad ravnoteže nema, stablo može da se izduži u lanac, i pretraga kroz njega je ista kao kroz ${concept("povezana-lista", "povezanu listu")}.</p>
        <p>Ovo pravilo, razlika visina najviše jedan kod svakog čvora, koriste AVL stabla. Druge vrste imaju blaža pravila.</p>`],
      ["Zamke", `
        <ul><li><b>Samo koren.</b> U početnom primeru su kod korena visine 3 i 3, a čvor 3 ima levo 0, a desno 2.</li>
        <li><b>Najdublji i najplići list.</b> Pravilo nije „svi listovi su na susednim nivoima“. Uravnoteženo stablo sme da ima list na trećem i list na petom nivou, i takav slučaj je među testovima.</li>
        <li><b>Broj čvorova.</b> Porede se visine, a ne koliko čvorova ima sa koje strane.</li>
        <li><b>Prazno stablo</b> je uravnoteženo.</li></ul>`],
      ["U čemu je teškoća", `
        <p>Provera u jednom čvoru je laka kad se znaju dve visine. Pitanje je samo kako doći do njih, a da se isti deo stabla ne meri iznova. Tri rešenja se razlikuju baš po tome.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Stablo ima od 0 do 5000 čvorova.</li>
        <li>Vrednosti su od −10.000 do 10.000, i nisu bitne za odgovor.</li></ul>`],
    ],
  };

  // ---------- 1. od vrha naniže ----------
  const topDown = {
    id: "od_vrha", tab: "1. Od vrha naniže", name: "Od vrha naniže", file: "top_down", title: "Definicija prepisana doslovno", height: 345,
    time: "O(n√n)", space: "O(h)",
    lead: "U svakom čvoru se izmere obe visine, uporede, i pređe se na decu. Deca zatim mere ispočetka ono što je već izmereno.",
    pro: "Čita se isto kao definicija iz zadatka", con: "Isti čvor se meri po jednom za svakog svog pretka",
    why: [["Prednost", "Dve male funkcije, i svaka je jasna sama za sebe."], ["Mana", "Kad je stablo uravnoteženo, pregleda se sve i ponavlja se na svakom nivou."]],
    frames({ root }) {
      const f = [], count = {}, seen = [];
      let reads = 0, first = true, again = true;
      const tags = () => Object.fromEntries(Object.entries(count).map(([id, n]) => [id, `${n}×`]));
      const snap = (o) => f.push({ reads, seen: [...seen], tags: tags(), ...o });
      snap({ hl: ["balanced(&root)"], say: root ? `Kreće se od korena. Uz svaki čvor će pisati koliko je puta pročitan.` : "Koren je prazan, a prazno podstablo je uravnoteženo." });
      const go = (n) => {
        if (!n) return true;
        const a = height(n.left), b = height(n.right), below = [...idsOf(n.left), ...idsOf(n.right)], before = below.some((id) => count[id]);
        for (const id of [n.id, ...below]) { count[id] = (count[id] ?? 0) + 1; reads++; }
        if (below.length) snap({ at: n.id, touch: below, text: gapText(a, b), hl: ["height(&node.left).abs_diff(height(&node.right)) <= 1"], say: first ? `Da bi se znale dve visine kod korena, funkcija ${code("height")} prođe kroz sve što je ispod, ${nodesOf(below.length)}. Dobija se ${a} i ${b}.` : `Čvor ${n.val}: opet se meri ispod njega, ${nodesOf(below.length)}. Visine su ${a} i ${b}.${before && again ? " Ti čvorovi su već mereni kad je na redu bio roditelj, ali rezultat niko nije zapamtio." : ""}` });
        if (!first && before) again = false;
        first = false;
        if (Math.abs(a - b) > 1) { snap({ at: n.id, bad: n.id, text: gapText(a, b), hl: ["height(&node.left).abs_diff(height(&node.right)) <= 1"], say: `Razlika je ${Math.abs(a - b)}, dakle veća od jedan. ${code("&&")} staje, i ovaj poziv vraća ${code("false")}.` }); f.badId = n.id; return false; }
        seen.push(n.id);
        if (!below.length) { snap({ at: n.id, text: gapText(0, 0), hl: ["height(&node.left).abs_diff(height(&node.right)) <= 1"], say: `List ${n.val}: obe strane su prazne, visine 0 i 0. U redu je.` }); return true; }
        snap({ at: n.id, hl: [n.left ? "&& balanced(&node.left)" : "&& balanced(&node.right)"], say: `Čvor ${n.val} je u redu. Sada isto pitanje za ${n.left ? "levo" : "desno"} dete, ${(n.left ?? n.right).val}.` });
        return go(n.left) && go(n.right);
      };
      const ok = go(root), total = Object.keys(count).length, bad = f.badId;
      delete f.badId;
      snap({ done: true, answer: ok, bad, text: String(ok), hl: ["balanced(&root)"], say: `${ok ? (root ? "Svaki čvor je prošao proveru." : "Provera nije ni potrebna.") : "Jedan čvor nije u redu, pa nije ni celo stablo."} ${root ? `Za ${nodesOf(total)} je bilo potrebno ${readsOf(reads)}.` : ""} ${verdict(ok)}` });
      return f;
    },
    draw: (f, { root }) => [counter(`čitanja čvorova: ${f.reads}`), ...drawTree(root, f), ...formula(330, f.text)],
    article: [
      ["Ideja", `
        <p>Definicija ima dva dela, pa i kod: jedna funkcija meri visinu, a druga proverava čvor i prelazi na decu. Visina se računa isto kao u zadatku <a href="../leetcode_0104_max_depth/index.html">Maximum Depth</a>.</p>`],
      ["Gde se posao ponavlja", `
        <p>Kad se meri kod korena, prođe se kroz celo stablo. Kad se pređe na levo dete, meri se celo levo podstablo, a ono je već izmereno. List na dubini d se tako čita d puta. Brojevi uz čvorove na slici pokazuju baš to: što je čvor niže, broj je veći.</p>
        <p>Dobijene visine se bace odmah posle poređenja, a deci bi bile potrebne odmah zatim.</p>`],
      ["Zašto nije O(n²)", `
        <p>Za ovaj postupak se obično navodi O(n²), uz lanac kao primer. Ovde to nije tačno, jer se prvo proverava čvor, pa tek onda deca. Kod lanca koren ima visine 0 i n − 1, i sve staje posle jednog merenja.</p>
        <p>Da bi se sišlo na dubinu d, svaki čvor na putu mora da bude u redu. Dakle, i sa druge strane tog puta stalno mora da postoji nešto skoro iste visine: d − 1, pa d − 2, i tako dalje. To je zajedno oko d² / 2 čvorova. Zato dubina do koje se stigne nije veća od oko √(2n). Svaki nivo košta najviše n čitanja, pa je ukupno najviše oko n√(2n), a to je O(n√n).</p>
        <p>Takvo stablo postoji: stablo visine 100 sa 4950 čvorova i greškom na samom dnu traži 166.649 čitanja. U merenju je to raspored „greška na dnu“.</p>`],
      ["Kad je stablo uravnoteženo", `
        <p>Tada se ne staje nigde, ali je stablo nisko. Svaki čvor se čita po jednom za sebe i za svakog pretka, a predaka ima oko log₂ n. Ukupno je O(n log n): za 5000 čvorova desetak puta više čitanja nego što je potrebno.</p>`],
      ["Redosled provere je važan", `
        <p>Da prvo idu pozivi za decu, pa tek onda poređenje visina, lanac bi se obilazio do dna i merio na svakom nivou. Tada bi zaista bilo O(n²). Sa 5000 čvorova to je oko 12,5 miliona čitanja umesto 5000.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("a.abs_diff(b)")} daje razliku bez znaka, pa nije važno koja je strana viša. Vidi ${concept("abs-diff", "abs_diff")}.</li>
        <li>${code("&&")} računa desnu stranu samo ako je leva tačna. Tri uslova u nizu su zato i tri koraka sa ranim prekidom.</li>
        <li>${code("type Tree = …")} unutar funkcije je samo kraće ime za dugačak tip.</li></ul>`],
    ],
  };

  // ---------- 2. spisak unazad ----------
  const reverse = {
    id: "unazad", tab: "2. Spisak unazad", name: "Spisak po nivoima, unazad", file: "reverse_levels", title: "Bez rekurzije: deca su iza roditelja", height: 430,
    time: "O(n)", space: "O(n)",
    lead: "Svi čvorovi se zapišu po nivoima. Ako se taj spisak pročita od kraja, deca uvek dođu na red pre roditelja, pa su obe visine spremne kad zatrebaju.",
    pro: "Dve obične petlje, i dubina stabla nije važna", con: "Pamti sve čvorove, roditelje i visine, i uvek prođe kroz celo stablo bar jednom",
    why: [["Prednost", "Isti postupak radi i za tabelu u kojoj svaki red zna svog roditelja."], ["Mana", "Tri pomoćna niza, dužine kao i stablo."]],
    frames({ root }) {
      const f = [], order = root ? [root] : [], parents = [[0, 0]], tags = {}, seen = [];
      let at = 0, first = true;
      const cells = () => order.map((n) => ({ id: n.id, t: n.val }));
      f.push({ phase: 1, order: cells(), cur: -1, hl: ["let mut order: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();"], say: root ? `Na spisku je na početku samo koren, ${root.val}. Spisak će rasti dok se čita.` : "Koren je prazan, pa je i spisak prazan." });
      while (at < order.length) {
        const n = order[at], kids = [];
        [n.left, n.right].forEach((c, side) => { if (c) { order.push(c); parents.push([at, side]); kids.push(c); } });
        f.push({ phase: 1, order: cells(), cur: at, at: n.id, fresh: kids.map((k) => k.id), wait: kids.map((k) => k.id), hl: kids.length ? ["order.push(child.clone());", "parents.push((at, side));"] : ["while at < order.len() {"], say: `${kids.length ? `Čvor ${n.val} na kraj spiska dodaje ${kids.map((k) => k.val).join(" i ")}.${first ? " Uz svako dete se zapiše i gde je roditelj na spisku, i sa koje strane dete visi." : ""}` : `Čvor ${n.val} nema dece.`}` });
        if (kids.length) first = false;
        at++;
      }
      const heights = order.map(() => [0, 0]), rows = () => heights.map(([a, b], i) => ({ id: order[i].id, t: `${a} ${b}` }));
      if (root) f.push({ phase: 2, order: cells(), cur: -1, rows: rows(), hl: ["let mut heights = vec![[0_i32, 0]; order.len()];"], say: `Spisak je gotov, ${nodesOf(order.length)}. Ispod svakog su dva mesta, za visinu levo i desno. Na početku su nule, što je tačno za prazna mesta.` });
      let firstBack = true;
      for (let i = order.length - 1; i >= 0; i--) {
        const n = order[i], [a, b] = heights[i];
        if (Math.abs(a - b) > 1) {
          f.push({ phase: 2, order: cells(), cur: i, rows: rows(), at: n.id, bad: n.id, tags: { ...tags }, seen: [...seen], hl: ["if left.abs_diff(right) > 1 {"], say: `Na redu je ${n.val}, a ispod njega su već upisane visine ${a} i ${b}. Razlika je ${Math.abs(a - b)}, više od dozvoljenog.` });
          f.push({ phase: 2, order: cells(), cur: i, rows: rows(), bad: n.id, tags: { ...tags }, seen: [...seen], done: true, answer: false, hl: ["return false;"], say: `Jedan čvor nije u redu, i to je dovoljno. ${verdict(false)}` });
          return f;
        }
        const h = 1 + Math.max(a, b), [p, side] = parents[i];
        tags[n.id] = h;
        if (i) heights[p][side] = h;
        f.push({ phase: 2, order: cells(), cur: i, up: i ? p : null, rows: rows(), at: n.id, wait: i ? [order[p].id] : [], tags: { ...tags }, seen: [...seen], hl: ["heights[parent][side] = 1 + left.max(right);"], say: `${firstBack ? "Sada se spisak čita od kraja. " : ""}Čvor ${n.val}: visine ${a} i ${b}, ${a === b ? "iste" : "razlika 1"}, pa je on visok ${h}. ${i ? `Taj broj se upisuje kod roditelja, ${order[p].val}, na ${side ? "desno" : "levo"} mesto.` : "To je koren, iznad njega nema nikoga."}` });
        firstBack = false;
        seen.push(n.id);
      }
      f.push({ phase: 2, order: cells(), cur: -1, rows: root ? rows() : [], tags: { ...tags }, seen, done: true, answer: true, hl: ["for at in (0..order.len()).rev() {"], say: `${root ? "Ceo spisak je pročitan unazad, i svaki čvor je bio u redu." : "Nema nijednog čvora, pa nijedan ne može da naruši pravilo."} ${verdict(true)}` });
      return f;
    },
    draw(f, { root }) {
      const slots = Math.max(1, f.order.length), state = (i) => (i === f.cur ? (f.bad != null ? "compare" : "active") : f.fresh?.includes(f.order[i].id) || i === f.up ? "compare" : "idle");
      return [counter(f.done ? "gotovo" : f.phase === 1 ? "pravi se spisak po nivoima" : "spisak se čita od kraja"), ...drawTree(root, f), ...strip("o", 332, "order", f.order, slots, state), ...(f.rows ? strip("r", 391, "heights: levo i desno", f.rows, slots, state) : [])];
    },
    article: [
      ["Ideja", `
        <p>Rekurzija je ovde potrebna samo zbog redosleda: deca pre roditelja. Isti redosled može da se dobije i bez nje. ${concept("obilazak-po-nivoima", "Obilazak po nivoima")} uvek zapiše roditelja pre dece, pa taj isti spisak, pročitan unazad, ima decu pre roditelja.</p>
        <p>To je tehnika ${concept("od-dece-ka-roditelju", "Od dece ka roditelju")} u obliku petlje.</p>`],
      ["Kako dete nađe roditelja", `
        <p>Čvor iz zadatka zna svoju decu, ali ne i roditelja. Zato se pri dodavanju deteta zapiše par: mesto roditelja na spisku i strana, 0 za levo i 1 za desno. Kad se visina deteta izračuna, upiše se pravo na to mesto u ${code("heights")}.</p>
        <p>Koren nema roditelja i piše sam sebi. To ne smeta, jer je on poslednji koji se obrađuje, i njegove visine su pre toga već pročitane.</p>`],
      ["Zašto je tačno", `
        <p>Dete se na spisak dodaje dok se čita roditelj, dakle uvek iza njega. U čitanju od kraja je zato svako dete obrađeno pre svog roditelja, i obe visine su upisane. Gde deteta nema, ostaje nula, a to je baš visina praznog podstabla.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor se jednom upiše i jednom pročita.</p>
        <p><b>Memorija, O(n).</b> Za 5000 čvorova: spisak veza, spisak roditelja i dve visine po čvoru, zajedno oko 160 KB. Nizovi usput rastu, pa se deo sadržaja više puta i prepiše.</p>`],
      ["Gde se ovaj oblik sreće", `
        <p>Podaci u bazi često nemaju stablo, nego samo kolonu sa brojem roditelja. Ako su poređani tako da je roditelj uvek ranije, dovoljna je druga petlja, bez ikakvih čvorova: veličine foldera, zbirovi po kategorijama i slično.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let node = order[at].clone();")} pravi još jednu vezu ka čvoru. Bez toga bi pogled u čvor držao i ceo spisak, pa u njega ne bi smelo da se dodaje.</li>
        <li>${code("enumerate()")} nad nizom od dva mesta daje i stranu, 0 ili 1, koja je odmah i indeks u ${code("heights")}. Vidi ${concept("enumerate", "enumerate")}.</li>
        <li>${code("(0..order.len()).rev()")} je brojanje unazad koje ne može da ode ispod nule. Vidi ${concept("rev", "rev")}.</li>
        <li>${code("0_i32")} zadaje tip broja. Bez toga kompajler ne zna čiji ${code("abs_diff")} da uzme.</li></ul>`],
    ],
  };

  // ---------- 3. od dece ka roditelju ----------
  const bottomUp = {
    id: "od_dece", tab: "3. Od dece ka roditelju", name: "Od dece ka roditelju", file: "bottom_up", best: true, technique: ["Bottom-up tree recursion"], title: "Visina i loša vest u jednom odgovoru", height: 345,
    time: "O(n)", space: "O(h)",
    lead: "Svako podstablo vrati svoju visinu, ili <code>None</code> ako negde u njemu ravnoteže nema. Roditelj poredi dva gotova broja i nikad ne meri ponovo.",
    pro: "Svaki čvor se čita najviše jednom, i staje se na prvoj grešci", con: "Otvara onoliko poziva koliko je stablo duboko",
    why: [["Prednost", "Jedna funkcija istovremeno meri i proverava."], ["Zamka", "Visina se vraća i kad se traži samo da ili ne."]],
    frames({ root }) {
      const f = [], open = [], tags = {}, seen = [];
      let reads = 0, first = true, firstBack = true, firstNone = true, bad = null;
      const snap = (o) => f.push({ reads, wait: [...open], tags: { ...tags }, seen: [...seen], bad, ...o });
      if (!root) snap({ hl: ["return Some(0);"], say: `Koren je ${code("None")}, pa se odmah vraća ${code("Some(0)")}: prazno podstablo je u redu, i visina mu je nula.` });
      const go = (n) => {
        if (!n) return 0;
        reads++;
        open.push(n.id);
        if (n.left || n.right) snap({ at: n.id, hl: [n.left ? "let left = height(&node.left)?;" : "let right = height(&node.right)?;"], say: first ? `Koren ${n.val} čeka da čuje decu. Prvo se ide ${n.left ? `levo, u ${n.left.val}` : `desno, u ${n.right.val}, jer levo nema nikoga`}. Uz čvor će se pojaviti visina kad je vrati.` : `Čvor ${n.val} prvo pita ${n.left ? `levo dete, ${n.left.val}` : `desno dete, ${n.right.val}, jer levo prazno mesto odmah daje 0`}.` });
        first = false;
        const pass = (child) => { tags[n.id] = "None"; snap({ at: n.id, hl: [child === n.left ? "let left = height(&node.left)?;" : "let right = height(&node.right)?;"], say: `${n.val} dobija ${code("None")} od deteta ${child.val}. ${firstNone ? "Upitnik ga prosleđuje dalje, bez ikakvog računanja." : "I on ga samo prosleđuje."}${child === n.left && n.right ? ` Desno dete, ${n.right.val}, se ni ne gleda.` : ""}` }); firstNone = false; open.pop(); return null; };
        const a = go(n.left);
        if (a === null) return pass(n.left);
        if (n.left && n.right) snap({ at: n.id, hl: ["let right = height(&node.right)?;"], say: `Levo od čvora ${n.val} je visina ${a}. Taj broj se zapamti, i pita se desno dete, ${n.right.val}.` });
        const b = go(n.right);
        if (b === null) return pass(n.right);
        if (Math.abs(a - b) > 1) { bad = n.id; tags[n.id] = "None"; snap({ at: n.id, text: gapText(a, b), hl: ["if left.abs_diff(right) > 1 {", "return None;"], say: `Čvor ${n.val} ima visine ${a} i ${b}. Razlika je ${Math.abs(a - b)}, pa umesto visine vraća ${code("None")}. Sama visina sada više nikome ne treba.` }); open.pop(); return null; }
        const h = 1 + Math.max(a, b);
        tags[n.id] = h;
        snap({ at: n.id, text: n.left || n.right ? gapText(a, b) : "", hl: ["Some(1 + left.max(right))"], say: !n.left && !n.right ? `${n.val} je list: visine su 0 i 0, pa vraća ${code("Some(1)")}.${firstBack ? " Ovo je prvi odgovor koji ide naviše." : ""}` : `Čvor ${n.val}: visine ${a} i ${b}, u redu je. Vraća ${code(`Some(${h})`)}, i niko više neće silaziti ispod njega.` });
        firstBack = false;
        seen.push(n.id);
        open.pop();
        return h;
      };
      const h = go(root), ok = h !== null, total = idsOf(root).length;
      snap({ done: true, answer: ok, wait: [], text: String(ok), hl: ["height(&root).is_some()"], say: `${ok ? `Koren je vratio visinu ${h}, dakle nigde nije bilo greške.` : "Do vrha je stiglo <code>None</code>."} ${root ? `Pročitano je ${nodesOf(reads)} od ${total}, svaki jednom.` : ""} ${verdict(ok)}` });
      return f;
    },
    draw: (f, { root }) => [counter(`čitanja čvorova: ${f.reads}`), ...drawTree(root, f), ...formula(330, f.text)],
    article: [
      ["Ideja", `
        <p>Da bi čvor bio proveren, potrebne su dve visine. Da bi njegov roditelj bio proveren, potrebna je visina samog čvora. Obe stvari dolaze iz istih brojeva, pa nema razloga da se računaju odvojeno. Dovoljno je krenuti ${concept("od-dece-ka-roditelju", "od dece ka roditelju")}.</p>`],
      ["Zašto dete ne vraća samo da ili ne", `
        <p>Iz dva odgovora „u redu je“ roditelj ne može da zaključi ništa o sebi: dva uravnotežena podstabla mogu da budu visoka 1 i 5. Zato dete mora da pošalje i visinu. Kad nije u redu, visina više nije potrebna, pa oba odgovora staju u ${code("Option<i32>")}: ${code("Some(visina)")} ili ${code("None")}.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja je: funkcija vraća ${code("Some(visina)")} tačno onda kad je celo podstablo uravnoteženo. Za prazno važi. Ako važi za oba deteta, onda ${code("None")} od bilo kog znači grešku ispod, i prosleđuje se. Ako su oba u redu, ostaje da se proveri samo ovaj čvor, a za to su obe visine pri ruci.</p>`],
      ["Kad staje", `
        <p>Upitnik prekida funkciju čim stigne ${code("None")}. Ako je greška u levom podstablu, desno se i ne otvara, i tako na svakom nivou do korena. Zato je ovo rešenje brzo i kad je odgovor ${code("false")}: pročita samo ono što je levo od prve greške, ispod nje i na putu do nje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor se pročita najviše jednom. Za 5000 čvorova je to najviše 5000 čitanja, a prvo rešenje ih u najgorem slučaju ima preko 160.000.</p>
        <p><b>Memorija, O(h).</b> Najgori je lanac, sa 5000 otvorenih poziva, i testovi proveravaju i njega. Uravnoteženo stablo od 5000 čvorova traži najviše 17.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("height(&node.left)?")} izvadi broj iz ${code("Some")}, a za ${code("None")} odmah napušta funkciju. Vidi ${concept("operator-upitnik", "operator ?")}.</li>
        <li>U drugim jezicima se na istom mestu vraća −1. Ovde ne može da se desi da se oznaka za grešku greškom sabere sa visinom, jer kompajler ne dozvoljava računanje sa ${code("Option")}.</li>
        <li>${code("is_some()")} od odgovora sa visinom pravi ${code("true")} ili ${code("false")}.</li>
        <li>Funkcija prima referencu na mesto, pa nema nijednog ${code("clone")}. Vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</li></ul>`],
    ],
  };

  LC.start({
    number: 110, title: "Balanced Binary Tree", difficulty: "Lako", url: "https://leetcode.com/problems/balanced-binary-tree/",
    meta: {
      date: "2026-12-13",
      card: "stablo",
      summary: "Proveri da li se kod svakog čvora visine levog i desnog podstabla razlikuju najviše za jedan.",
      topics: ["Binary tree", "Recursion", "Balanced tree"],
      techniques: ["Level-order traversal", "Bottom-up tree recursion", "Depth-first search", "Recursion"],
      structures: ["Binary tree", "Vec"],
      rust: ["abs_diff", "borrow and borrow_mut", "clone", "enumerate", "if let", "let else", "? operator", "push and pop", "Rc and RefCell", "rev"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 42 }],
      presets: [
        { label: "Koren je u redu", values: { t: "1, 2, 3, 4, 5, null, 7, 8, null, null, null, 9" } },
        { label: "LeetCode 1", values: { t: "3, 9, 20, null, null, 15, 7" } },
        { label: "LeetCode 2", values: { t: "1, 2, 2, 3, 3, null, null, 4, 4" } },
        { label: "Greška sa obe strane", values: { t: "1, 2, 2, 3, null, null, 3, 4, null, null, 4" } },
        { label: "Uravnoteženo, a listovi daleko", values: { t: "1, 2, 3, 4, 5, 6, 7, 8, 9, 10, null, 11, null, null, null, 12" } },
        { label: "Greška na dnu", values: { t: "1, 2, 3, 4, 5, 6, null, 7, null, 8, null, 9, null, 10" } },
        { label: "Lanac", values: { t: "1, 2, null, 3, null, 4" } },
        { label: "Prazno stablo", values: { t: "" } },
      ],
      parse(q) {
        let root;
        try { root = tree.parse(q.t); } catch (e) { throw new Error(`stablo: ${e.message}.`); }
        const all = tree.inorder(root);
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((n) => Math.abs(n.val) > 10000)) throw new Error("stablo: vrednosti su od −10.000 do 10.000.");
        return { root };
      },
      random(rnd) {
        let room = Math.floor(rnd() * (MAX_NODES + 1));
        const skip = rnd() * 0.35;
        // Po nivoima, da bi uravnotežena stabla bila česta.
        const root = room ? { val: Math.floor(rnd() * 20001) - 10000, depth: 1 } : null, waiting = root ? [root] : [];
        room--;
        for (const n of waiting) for (const side of ["left", "right"]) if (room > 0 && n.depth < MAX_LEVELS && rnd() >= skip) { room--; waiting.push(n[side] = { val: Math.floor(rnd() * 20001) - 10000, depth: n.depth + 1 }); }
        return { root: tree.parse(tree.format(root)) };
      },
      /** Nezavisno od scena: visina svake strane je najduži put od korena koji kroz nju prolazi. */
      valid({ root }, ans) {
        const paths = [];
        (function walk(n, p) { if (n) { paths.push(p); walk(n.left, p + "L"); walk(n.right, p + "R"); } })(root, "");
        const side = (p) => Math.max(0, ...paths.filter((x) => x.startsWith(p)).map((x) => x.length + 1 - p.length));
        return ans === paths.every((p) => Math.abs(side(p + "L") - side(p + "R")) <= 1);
      },
    },
    scenes: [task, topDown, reverse, bottomUp],
    compare: {
      nLabel: "broj čvorova", race: [10, 100, 1000, 5000],
      layouts: [["balanced", "uravnoteženo"], ["late", "greška na dnu"], ["random", "nasumičan oblik"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, i svaki poziv dobija drugo stablo. Pravljenje i oslobađanje stabla se ne mere. „Greška na dnu“ je najgori slučaj za prvo rešenje: levi put je ceo u redu do poslednja tri čvora. Zadatak dozvoljava do 5000 čvorova.",
      verdictTitle: "Izabrano: od dece ka roditelju",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); }, t = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const b = at("balanced", 5000), small = at("balanced", 10), l = at("late", 5000), r = at("random", 5000), kinds = { balanced: "uravnoteženo", late: "greška na dnu", random: "nasumičan oblik" };
        const loses = Object.keys(kinds).flatMap((k) => bench[k].filter((o) => Math.min(o.top_down, o.reverse_levels) < o.bottom_up * 0.97).map((o) => `${kinds[k]}, n = ${num(o.n)}`));
        return `<p>Jedino ima i vreme O(n) i memoriju O(h). Uravnoteženo stablo, gde mora da se pogleda sve, od 5000 čvorova proveri za ${t(b.bottom_up)}.</p>
        <ul><li><b>Zašto ne od vrha naniže:</b> isti čvorovi se mere iznova. Za uravnoteženo stablo od 5000 čvorova je odnos ${x(b.top_down, b.bottom_up)}, a već za 10 čvorova ${x(small.top_down, small.bottom_up)}. Kad je greška na dnu, odnos je ${x(l.top_down, l.bottom_up)}: ${t(l.top_down)} prema ${t(l.bottom_up)}.</li>
        <li><b>Zašto ne spisak unazad:</b> složenost po vremenu je ista, ali puni tri niza. Za uravnoteženo stablo od 5000 čvorova je odnos ${x(b.reverse_levels, b.bottom_up)}. Uz to, spisak mora da se napravi ceo pre prve provere, pa kod nasumičnog oblika, gde se greška nađe rano, gubi ${x(r.reverse_levels, r.bottom_up)} puta.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 3 % ovde: ${loses.join("; ")}.` : "ni na jednoj merenoj veličini i obliku nije sporije od drugih."}</li></ul>`;
      },
      article: [
        ["Isti podatak, tri načina", `
          <p>Svako rešenje u svakom čvoru poredi dve visine. Razlikuju se po tome odakle ih uzima.</p>
          <table><thead><tr><th>rešenje</th><th>odakle visine</th><th>čitanja čvora</th><th>kad staje</th></tr></thead><tbody>
          <tr><td>od vrha naniže</td><td>meri iz početka</td><td>po jedno za svakog pretka</td><td>na prvoj grešci od vrha</td></tr>
          <tr><td>spisak unazad</td><td>upisala su ih deca</td><td>jedno, i još jedno u nizu</td><td>posle celog spiska</td></tr>
          <tr><td>od dece ka roditelju</td><td>vratila su ih deca</td><td>najviše jedno</td><td>na prvoj grešci od dna</td></tr></tbody></table>`],
        ["Može li prvo rešenje da bude bolje", `
          <p>Ima jedan oblik koji mu odgovara: greška je u korenu ili blizu njega, a levo podstablo je veliko i ispravno. Ono tada stane posle jednog merenja celog stabla. Ni tada nema prednost u broju čitanja: i to jedno merenje je prolaz kroz sve čvorove, a izabrano rešenje nikad ne uradi više od jednog prolaza.</p>`],
        ["Pouka za druge zadatke", `
          <p>Kad funkcija za svaki čvor poziva drugu funkciju koja i sama obilazi podstablo, to je znak da se posao ponavlja. Skoro uvek mogu da se spoje u jednu, koja vraća malo više podataka. Isti problem se sreće i van stabala: izveštaj koji za svaku kategoriju iznova sabira sve što je ispod nje.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Stablo u memoriji, razumne dubine:</b> od dece ka roditelju.</li>
          <li><b>Vrlo duboko stablo, ili tabela sa brojem roditelja:</b> spisak unazad.</li>
          <li><b>Od vrha naniže</b> nema slučaj u kom je bolji izbor. Ovde je zato što se prvo tako napiše.</li></ul>
          <p>Stablo koje treba stalno da bude uravnoteženo se ne proverava celo posle svake izmene. Takvo stablo uz svaki čvor čuva visinu, i popravlja se samo put do izmenjenog čvora. U Rustu se za to uzima gotov ${code("BTreeMap")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pamćenje visina u mapi.</b> Prvo rešenje uz ${concept("memoizacija", "memoizaciju")}: visina svakog čvora se zapiše pod njegovom adresom. Postaje O(n), ali traži heš tabelu za nešto što redosled obilaska daje besplatno.</li>
          <li><b>Par (visina, u redu).</b> Isto kao izabrano, samo bez ranog prekida ako se drugo polje ne proveri odmah.</li>
          <li><b>Sopstveni stek, deca pre roditelja.</b> Izabrano rešenje bez rekurzije. Čvor mora da se poseti dvaput i da se negde čuva levi odgovor, pa je kod znatno duži. Drugo rešenje pokriva isti slučaj jednostavnije.</li>
          <li><b>Najdublji i najplići list.</b> Razlika između njih ne odgovara na ovo pitanje, vidi „Zamke“ u opisu zadatka.</li></ul>`],
      ],
    },
  });
})();
