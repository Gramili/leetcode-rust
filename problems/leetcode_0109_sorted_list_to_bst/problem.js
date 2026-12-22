// Convert Sorted List to BST: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, tree, W } = LC;
  const code = (t) => `<code>${LC.esc(t)}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const nodesOf = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const steps = (n) => `${n} ${plural(n, "korak", "koraka", "koraka")}`;
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);

  // ---------- stabla ----------
  // Čvor je { id, left, right }, gde je id mesto u listi. Zato svaki čvor stoji tačno ispod svog broja.
  const MAX = 10;
  const node = (id, left = null, right = null) => ({ id, left, right });
  const halves = (a, b) => { if (a >= b) return null; const m = a + Math.floor((b - a) / 2); return node(m, halves(a, m), halves(m + 1, b)); };
  const height = (t) => (t ? 1 + Math.max(height(t.left), height(t.right)) : 0);
  const copy = (t) => t && node(t.id, copy(t.left), copy(t.right));
  const withValues = (t, v) => t && { val: v[t.id], left: withValues(t.left, v), right: withValues(t.right, v) };
  const written = (t, v) => tree.format(withValues(t, v));

  // ---------- zajedničko crtanje ----------
  const SIZE = 36, CELL = 46;
  const X = (i, n) => W / 2 + (i - (n - 1) / 2) * Math.min(70, (W - 60) / n);
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const font = (x) => (String(x).length > 5 ? 10 : String(x).length > 4 ? 12 : 16);
  /** Lista: polja sa strelicama. Potrošen čvor je samo obris. */
  function chain(v, look = () => "idle") {
    const n = v.length, at = (i) => X(i, n);
    if (!n) return [label("list", W / 2, 24, "lista", { anchor: "middle" }), label("none", W / 2, 60, "prazna lista", { anchor: "middle", size: 18 })];
    return [label("list", W / 2, 24, "lista", { anchor: "middle" }),
      ...range(0, n - 1).map((i) => mark.link("l" + i, at(i) + CELL / 2 + 3, 53, at(i + 1) - CELL / 2 - 4, 53, { arrow: true, state: look(i) === "ghost" ? "ghost" : "idle" })),
      ...v.map((x, i) => mark.cell("a" + i, at(i) - CELL / 2, 36, CELL, 34, x, { size: font(x), state: look(i) }))];
  }
  /** Stablo ispod liste. `look(id)` vraća stanje čvora, a `hidden(id)` čvor kom se još ne zna vrednost. */
  function under(root, v, look = () => "idle", { top = 138, dy = 56, hidden = () => false } = {}) {
    const n = v.length, r = SIZE / 2 + 1, edges = [], nodes = [];
    const walk = (t, depth, up) => {
      if (!t) return;
      const x = X(t.id, n), y = top + depth * dy;
      if (up) { const a = Math.atan2(y - up.y, x - up.x); edges.push(mark.link("e" + t.id, up.x + r * Math.cos(a), up.y + r * Math.sin(a), x - r * Math.cos(a), y - r * Math.sin(a), {})); }
      nodes.push(mark.cell("n" + t.id, x - SIZE / 2, y - SIZE / 2, SIZE, SIZE, hidden(t.id) ? "?" : v[t.id], { round: true, size: String(v[t.id]).length > 4 ? 10 : String(v[t.id]).length > 3 ? 12 : 16, state: look(t.id) }));
      walk(t.left, depth + 1, { x, y }); walk(t.right, depth + 1, { x, y });
    };
    walk(root, 0, null);
    return [...edges, ...nodes];
  }
  const inside = (a, b) => (i) => i >= a && i < b;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 350,
    lead: "Data je uređena povezana lista. Od njenih brojeva napravi stablo pretrage koje je <b>uravnoteženo</b>: ni kod jednog čvora se visine levog i desnog podstabla ne razlikuju za više od jedan.",
    frames({ v }) {
      const n = v.length, f = [], best = halves(0, n);
      if (!n) return [{ say: "Lista sme da bude i prazna." }, { done: true, answer: "", say: `Od prazne liste nastaje prazno stablo, ${code("None")}.` }];
      f.push({ say: `Lista ima ${nodesOf(n)}. U koren bi trebalo da dođe srednji, da bi sa obe strane ostalo približno isto. Kod niza bi se on uzeo odmah, po indeksu.` });
      if (n > 1) f.push({ hop: best.id, say: `Lista nema indekse. Do srednjeg čvora, ${v[best.id]}, stiže se samo hodanjem od početka, i to je ${steps(best.id)}. Nema ni puta unazad. A srednji treba naći ponovo u svakom delu.` });
      f.push({ root: best, say: `Jedan ispravan odgovor: u korenu je ${v[best.id]}, a visina je ${height(best)}. Ispravnih ima više${n > 1 ? ", jer su kod parnog broja čvorova srednja dva" : ""}. LeetCode prihvata svako uravnoteženo stablo.` });
      f.push({ root: best, done: true, answer: written(best, v), say: `Njegov zapis po nivoima je ${code(`[${written(best, v)}]`)}. Pitanje ovog zadatka je kako do njega doći, a da se lista ne prelazi iznova i iznova.` });
      return f;
    },
    draw: (f, { v }) => [...chain(v, (i) => (f.hop == null ? "idle" : i === f.hop ? "active" : i < f.hop ? "compare" : "idle")), ...under(f.root, v, () => (f.done ? "found" : "idle"))],
    article: [
      ["Zadatak svojim rečima", `
        <p>Traži se isto što i u zadatku <a href="../leetcode_0108_sorted_array_to_bst/index.html">Convert Sorted Array to Binary Search Tree</a>: ${concept("uravnotezeno-stablo", "uravnoteženo")} ${concept("binarno-stablo-pretrage", "stablo pretrage")} od uređenih brojeva. Razlika je samo u ulazu, a zbog nje se ceo posao menja.</p>
        <p>Primeri sa LeetCode-a, u zapisu po nivoima:</p>
        <pre>-10 → -3 → 0 → 5 → 9   ->  [0, -3, 9, -10, null, 5]
(prazna lista)         ->  []</pre>`],
      ["U čemu je teškoća", `
        <p>U nizu se do elementa na mestu i stiže u jednom koraku. U ${concept("povezana-lista", "povezanoj listi")} se stiže u i koraka. Rešenje za niz u svakom pozivu uzima srednji element, pa bi doslovan prepis svaki put hodao do njega.</p>
        <p>Četiri rešenja se razlikuju po tome kako izlaze na kraj sa tim:</p>
        <ul><li>prepiši listu u niz, pa problema više nema;</li>
        <li>ipak hodaj do sredine, ali bez posebnog brojanja čvorova;</li>
        <li>napravi bilo kakvo stablo, pa ga kasnije ispravi;</li>
        <li>pravi stablo redom kojim lista i daje brojeve, pa sredina ne mora da se traži.</li></ul>`],
      ["Ispravnih odgovora ima više", `
        <p>Uz primer na LeetCode-u piše da je prikazano stablo <b>jedan</b> od mogućih odgovora. Kad deo ima paran broj čvorova, srednja su dva, i sme da se uzme bilo koji. Treće rešenje na ovoj stranici daje čak i sasvim drugačiji oblik.</p>
        <p>Zato se odgovor ne poredi sa jednim stablom, nego se proveravaju osobine: redosled pri obilasku, visine kod svakog čvora, i da li su tu svi brojevi.</p>`],
      ["Zamke", `
        <ul><li><b>Prazna lista.</b> Dozvoljena je, i odgovor je prazno stablo. Kod niza u zadatku 108 tog slučaja nema.</li>
        <li><b>Srednji čvor.</b> Ne sme da ostane ni u levom delu. Kod liste se levi deo obično odseca, ili se pamti gde se završava.</li>
        <li><b>Jednaki brojevi.</b> Tekst kaže „uređena“, a ne „strogo rastuća“. Zato se čvorovi ne prepoznaju po vrednosti. Sva četiri rešenja čuvaju redosled i kad se brojevi ponavljaju.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 20.000.</li><li>Vrednosti su od −100.000 do 100.000.</li><li>Lista je uređena rastuće.</li></ul>`],
    ],
  };

  // ---------- 1. prepis u niz ----------
  const array = {
    id: "niz", tab: "1. Prepis u niz", name: "Prepis u niz", file: "as_array", best: true, technique: ["Divide and conquer", "Recursion"], title: "Prvo u niz, pa je ostalo poznato", height: 400,
    time: "O(n)", space: "O(n)",
    lead: "Lista se jednom pročita i brojevi se prepišu u niz. U nizu se do sredine stiže odmah, pa se stablo napravi deljenjem na pola.",
    pro: "Najkraće, i u merenju najbrže na dugim listama", con: "Traži dodatni niz, po četiri bajta za svaki broj, uz rezervu dok raste",
    why: [["Prednost", "Lista se pređe samo jednom, a rekurzija posle toga čita brojeve koji stoje jedan do drugog."], ["Mana", "Kad dodatna memorija nije dozvoljena, treba četvrto rešenje."]],
    frames({ v }) {
      const n = v.length, f = [], by = range(0, n).map((i) => node(i)), READ = "values.push(current.val);", MID = "let (left, rest) = values.split_at(values.len() / 2);", FIRST = "let (&val, right) = rest.split_first()?;";
      let root = null, leaves = 0, inner = 0;
      const used = [];
      f.push({ read: 0, hl: ["let mut values = Vec::with_capacity(64);"], say: n ? `Niz ${code("values")} je prazan. Lista ne zna svoju dužinu, pa se zauzme mesto za 64 broja, a ako ih bude više, niz će sam da poraste.` : "Lista je prazna, pa će i niz ostati prazan." });
      for (let i = 1; i <= n; i++) f.push({ read: i, hl: [READ, "node = current.next;"], say: i === 1 ? `Prvi broj, ${v[0]}, prelazi u niz. Njegov čvor liste više nikom ne treba, pa se odmah oslobađa.` : i === n ? `I poslednji, ${v[i - 1]}. Lista je potrošena, a svaki broj sada ima svoj indeks.` : `${v[i - 1]} ide na mesto ${i - 1}.` });
      const build = (a, b, up) => {
        if (a >= b) return;
        const m = a + Math.floor((b - a) / 2);
        if (up) up.to[up.side] = by[m]; else root = by[m];
        used.push(m);
        f.push({ read: n, a, b, now: m, used: [...used], root: copy(root), hl: [MID, FIRST], say: b - a === 1 ? (leaves++ ? `${v[m]} je sam, pa je list.` : `U delu je samo ${v[m]}, pa je on list. Za prazne delove levo i desno ${code("split_first")} nema šta da vrati.`) : inner++ ? `${up.side === "left" ? "Levo" : "Desno"} od ${v[up.to.id]}: mesta od ${a} do ${b - 1}. Srednje je ${m}, dakle ${v[m]}.` : `U nizu je srednje mesto poznato bez hodanja: ${n} / 2 = ${m}. Tu je ${v[m]}, i on postaje koren. Levi i desni deo su isečci istog niza.` });
        build(a, m, { to: by[m], side: "left" }); build(m + 1, b, { to: by[m], side: "right" });
      };
      build(0, n, null);
      f.push({ read: n, done: true, used, root, answer: written(root, v), hl: ["build(&values)"], say: n ? `Stablo je gotovo, visine ${height(root)}. Zapis: ${code(`[${written(root, v)}]`)}. Svaki čvor liste je pročitan tačno jednom.` : `Za prazan niz ${code("build")} odmah vraća ${code("None")}.` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, m = [...chain(v, (i) => (i < f.read ? "ghost" : i === f.read ? "active" : "idle"))];
      if (n) m.push(label("values", W / 2, 100, "values", { anchor: "middle" }));
      v.slice(0, f.read).forEach((x, i) => m.push(mark.cell("v" + i, X(i, n) - Math.min(70, (W - 60) / n) / 2 + 1, 110, Math.min(70, (W - 60) / n) - 2, 34, x, { size: font(x), state: f.done ? "idle" : f.a != null ? (i === f.now ? "active" : inside(f.a, f.b)(i) ? "compare" : "dim") : i === f.read - 1 ? "active" : "seen" })));
      return [...m, ...under(f.root, v, (i) => (f.done ? "found" : i === f.now ? "active" : "seen"), { top: 196, dy: 54 })];
    },
    article: [
      ["Ideja", `
        <p>Teškoća ovog zadatka je samo to što lista nema indekse. Najkraći put je da ih dobije: prepis u niz traje koliko i jedan prolaz, a onda važi sve iz <a href="../leetcode_0108_sorted_array_to_bst/index.html#rekurzija">zadatka 108</a>. Srednji element je koren, a levi i desni deo se reše na isti način. To je ${concept("podeli-pa-vladaj", "podeli pa vladaj")}.</p>`],
      ["Zašto je tačno", `
        <p>Niz ima iste brojeve istim redom, pa je stablo od niza ujedno i stablo od liste. Sve levo od srednjeg je manje ili jednako, a sve desno veće ili jednako. Dužine dva dela se razlikuju najviše za jedan, pa se i visine razlikuju najviše za jedan.</p>`],
      ["Koliko zaista košta niz", `
        <p>Zapis O(n) zvuči kao velika cena, pa vredi izračunati. Za 20.000 brojeva niz ima 80 kB, a dok raste udvostručavanjem, kapacitet mu dođe do 32.768 mesta, dakle 131 kB. Samo stablo, koje u svakom slučaju mora da se napravi, po čvoru zauzima 48 bajtova, i još zaglavlje koje dodaje alokator: ukupno preko milion bajtova.</p>
        <p>Dodatni niz je dakle mali deo onoga što rezultat ionako traži. Zauzvrat se po listi, gde svaki korak može da bude čekanje na memoriju, ide samo jednom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Za 20.000 čvorova: 20.000 čitanja liste i 40.001 poziv funkcije ${code("build")}.</p>
        <p><b>Memorija, O(n)</b> za niz, i O(log n) za najviše 16 otvorenih poziva.</p>`],
      ["Zamke", `
        <ul><li><b>Niz referenci na čvorove.</b> Može i tako, ali onda se pri svakom čitanju vrednosti ponovo skače po memoriji. Prepisuju se sami brojevi.</li>
        <li><b>Kopiranje delova.</b> Rekurzija dobija isečke, a ne nove nizove. Sa kopiranjem bi vreme postalo O(n log n).</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("while let Some(current) = node")} uzima čvor iz promenljive zajedno sa vlasništvom. Kad krug završi, čvor se oslobodi, a ostatak liste je već u ${code("node")}. Vidi ${concept("while-let", "while let")} i ${concept("option-box", "Option&lt;Box&lt;T&gt;&gt;")}.</li>
        <li>${concept("with-capacity", "with_capacity")} zauzme mesto unapred. Bez toga bi niz za deset brojeva rastao tri puta, na 4, 8 i 16 mesta, a kod kratkih lista je to vidljiv deo vremena.</li>
        <li>Čvorovi se troše jedan po jedan, i to ima dobru sporednu posledicu: lista se oslobađa čvor po čvor. Kad se cela lista pusti odjednom, oslobađanje je rekurzivno, i za milion čvorova bi potrošilo stack.</li>
        <li>${concept("split-at", "split_at")} i ${concept("split-first", "split_first")} zajedno dele ${concept("isecak", "isečak")} na levi deo, srednji broj i desni deo, bez indeksa.</li></ul>`],
    ],
  };

  // ---------- 2. spori i brzi ----------
  const twoSpeeds = {
    id: "spori_i_brzi", tab: "2. Spori i brzi", name: "Spori i brzi pokazivač", file: "slow_fast", title: "Sredina se nađe hodanjem", height: 360,
    time: "O(n log n)", space: "O(log n)",
    lead: "Dva pokazivača krenu zajedno, a brzi pravi dva koraka dok spori pravi jedan. Kad brzi stigne do kraja dela, spori je na sredini.",
    pro: "Ne traži dodatni niz i ne menja listu", con: "Istu listu prelazi iznova na svakom nivou stabla",
    why: [["Prednost", "Dužina liste se nigde ne računa."], ["Mana", "Za 20.000 čvorova pokazivači naprave oko 395.000 koraka."]],
    frames({ v }) {
      const n = v.length, f = [], by = range(0, n).map((i) => node(i)), used = [];
      let root = null, count = 0, rounds = 0, leaves = 0, picks = 0;
      const snap = (o) => f.push({ root: copy(root), used: [...used], count, ...o });
      snap({ a: 0, b: n, hl: ["build(head.as_deref(), None)"], say: n ? `Deo liste se zadaje sa dva mesta: početak, i prvi čvor koji više ne pripada delu. Za celu listu je kraj ${code("None")}.` : `Početak i kraj su isti, oba ${code("None")}. Deo je prazan.` });
      const build = (a, b, up) => {
        if (a >= b) return;
        let slow = a, fast = a;
        const end = b < n ? `čvora ${v[b]}` : "kraja liste", who = up ? `${up.side === "left" ? "Levi" : "Desni"} deo od ${v[up.to.id]}` : "Ceo deo";
        if (b - a > 1) snap({ a, b, slow, fast, hl: ["let (mut slow, mut fast) = (start?, start);"], say: up ? `${who}: od ${v[a]} do ${v[b - 1]}. Oba pokazivača opet kreću od početka dela, a traži se nova sredina.` : `Oba pokazivača kreću od prvog čvora, ${v[0]}.` });
        while (fast !== b) {
          fast++; count++;
          if (fast === b) { if (b - a > 1) snap({ a, b, slow, fast, hl: ["if same(fast, end) {"], say: `Brzi je posle jednog koraka stigao do ${end}, pa spori više ne mrda.` }); break; }
          fast++; slow++; count += 2; rounds++;
          snap({ a, b, slow, fast, hl: ["slow = slow.next.as_deref()?;"], say: `${rounds === 1 ? "Brzi napravi dva koraka, spori jedan. Zato je spori uvek na polovini puta brzog." : `Spori je na ${v[slow]}.`} Brzi je ${fast === b ? `stigao do ${end}${rounds === 1 ? "" : ", pa je spori na sredini"}` : `na ${v[fast]}`}.` });
        }
        if (up) up.to[up.side] = by[slow]; else root = by[slow];
        used.push(slow);
        snap({ a, b, now: slow, hl: b - a > 1 ? ["val: slow.val,", "left: build(start, Some(slow)),", "right: build(slow.next.as_deref(), end),"] : ["val: slow.val,"], say: b - a === 1 ? (leaves++ ? `${v[slow]} je sam u svom delu, pa je list.` : `Deo ima samo ${v[slow]}, pa je sredina odmah na početku. To je list.`) : picks++ ? `${v[slow]} je koren ovog dela.` : `${v[slow]} je koren. Levi deo je od početka do njega, a desni od sledećeg čvora do kraja. Ništa se ne seče, samo se pamte granice.` });
        build(a, slow, { to: by[slow], side: "left" }); build(slow + 1, b, { to: by[slow], side: "right" });
      };
      build(0, n, null);
      snap({ done: true, answer: written(root, v), hl: ["build(head.as_deref(), None)"], say: n ? `Stablo je gotovo: ${code(`[${written(root, v)}]`)}. Pokazivači su ukupno napravili ${steps(count)} po listi od ${nodesOf(n)}. Na svakom novom nivou se skoro cela lista pređe ponovo.` : `Rezultat je ${code("None")}.` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, m = [...chain(v, (i) => (f.done ? "idle" : i === f.now || i === f.slow ? "active" : inside(f.a, f.b)(i) ? "compare" : "dim"))];
      const at = (i) => (i < n ? X(i, n) : X(n - 1, n) + 34);
      if (f.slow != null) m.push(...(f.slow === f.fast ? [mark.pointer("slow", at(f.slow), 76, "oba", { state: "active" })] : [mark.pointer("slow", at(f.slow), 76, "spori", { state: "active" }), mark.pointer("fast", at(f.fast), 76, "brzi", { state: "compare" })]));
      return [...m, label("count", W / 2, 350, `koraka po listi: ${f.count}`, { anchor: "middle", size: 15 }), ...under(f.root, v, (i) => (f.done ? "found" : i === f.now ? "active" : "seen"), { top: 146 })];
    },
    article: [
      ["Ideja", `
        <p>Da bi se našla sredina, ne mora da se zna dužina. Ako jedan pokazivač ide dvaput brže, kad on stigne do kraja, drugi je prešao tačno pola. To je ${concept("spori-i-brzi-pokazivac", "spori i brzi pokazivač")}, poznat i kao kornjača i zec.</p>
        <p>Posle toga je sve isto kao kod niza: srednji je koren, a za levi i desni deo se postupak ponovi.</p>`],
      ["Kako se zadaje deo liste", `
        <p>U mnogim rešenjima se lista preseče ispred srednjeg čvora, pa se levi deo završava sa ${code("None")}. Ovde se ništa ne seče. Deo je određen početkom i krajem, gde je kraj prvi čvor koji više ne pripada delu. Levi deo se završava baš kod srednjeg, a desni počinje iza njega.</p>
        <p>Kraj se prepoznaje po <b>adresi</b> čvora, jer vrednosti mogu da se ponavljaju.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog kruga petlje je brzi na dvaput većem rastojanju od početka nego spori. U delu od k čvorova petlja pomeri sporog ⌊k / 2⌋ puta, pa on stane na mesto ⌊k / 2⌋. To je isto mesto koje bi uzelo rešenje sa nizom, pa je i stablo isto, do poslednjeg čvora. Test ${code("random_values")} to i proverava.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n).</b> Za deo od k čvorova se napravi 1,5 · k koraka: k brzi i pola toliko spori. Delovi na istom nivou zajedno čine skoro celu listu, a nivoa je oko log₂ n. Za 20.000 čvorova je to oko 395.000 koraka, skoro 20 po čvoru. Rešenje koje listu pređe jednom ih ima 20.000.</p>
        <p><b>Memorija, O(log n)</b> za otvorene pozive.</p>`],
      ["Zamke", `
        <ul><li><b>Brzi pravi dva koraka odjednom.</b> Posle prvog može već da bude na kraju. Ako se to ne proveri, preskočiće granicu dela i otići u tuđe čvorove.</li>
        <li><b>Srednji u levom delu.</b> Kad bi kraj levog dela bio iza srednjeg, deo od jednog čvora bi se stalno vraćao na sebe, i rekurzija nikad ne bi stala.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Link<'a>")} je kraće ime za ${code("Option<&'a ListNode>")}. Takva vrednost se slobodno kopira, pa dva pokazivača mogu da stoje na istom čvoru. Vidi ${concept("zivotni-vek", "Životni vek")}.</li>
        <li>Lista se samo čita, i zato je ovo moguće bez borbe sa kompajlerom. Presecanje bi tražilo ${code("&mut")} na mesto ispred srednjeg, dok brzi još pokazuje u istu listu, a to nije dozvoljeno.</li>
        <li>${code("as *const ListNode")} pretvara referencu u adresu. Poređenje dve reference sa ${code("==")} bi poredilo sadržaj, i to ceo ostatak liste.</li>
        <li>${concept("as-mut-i-as-ref", "as_deref")} od ${code("Option<Box<ListNode>>")} pravi ${code("Option<&ListNode>")}, bez uzimanja vlasništva.</li></ul>`],
    ],
  };

  // ---------- 3. rotacije ----------
  const turning = {
    id: "rotacije", tab: "3. Lanac pa rotacije", name: "Lanac pa rotacije", file: "rotations", title: "Prvo nagnuto stablo, pa ga ispravi", height: 440,
    time: "O(n)", space: "O(1)",
    lead: "Uređena lista je već stablo pretrage, samo veoma nagnuto: lanac udesno. Svaki krug rotacija diže svaki drugi čvor sa desne ivice, i tako je upola skraćuje.",
    pro: "Jedino ne traži nikakvu dodatnu memoriju, ni za rekurziju", con: "Veze prvo pravi, pa ih prevezuje, i teže je videti zašto radi",
    why: [["Prednost", "Lista se pročita jednom, od početka do kraja, i dužina se sazna usput."], ["Mana", "Dok ne prođu svi krugovi, stablo nije uravnoteženo."]],
    frames({ v }) {
      const n = v.length, f = [], by = range(0, n).map((i) => node(i));
      let root = null, turns = 0;
      const spine = () => { const out = []; for (let t = root; t; t = t.right) out.push(t.id); return out; };
      const snap = (o) => f.push({ root: copy(root), spine: spine(), turns, ...o });
      const TURN = ["low.borrow_mut().right = high.borrow_mut().left.take();", "high.borrow_mut().left = Some(low);", "above.borrow_mut().right = Some(high.clone());"];
      snap({ read: 0, note: "lanac", hl: ["let top = Rc::new(RefCell::new(TreeNode::new(0)));"], say: n ? "Iznad korena se stavlja pomoćni čvor, koji nije nacrtan. Zahvaljujući njemu je i koren nečije desno dete, pa ne mora posebno da se obrađuje." : "Postoji samo pomoćni čvor, a lista je prazna." });
      for (let i = 0; i < n; i++) {
        if (i) by[i - 1].right = by[i]; else root = by[0];
        if (i < 2 || i === n - 1) snap({ read: i + 1, now: i, note: "lanac", hl: ["last.borrow_mut().right = Some(next.clone());"], say: i === 0 && n > 1 ? `Od prvog čvora liste nastaje prvi čvor stabla, ${v[0]}.` : i === n - 1 ? `${n > 3 ? "I tako do kraja. " : ""}${n > 1 ? `Lanac ima ${nodesOf(n)}. Jeste stablo pretrage, jer je desno od svakog sve što je iza njega u listi, ali mu je visina ${n}.` : `Čvor ${v[0]} je jedini.`}` : `${v[i]} nije manji od ${v[i - 1]}, pa staje desno od njega.` });
      }
      let full = 2 ** Math.floor(Math.log2(n + 1)) - 1;
      const shorten = (count, why, round) => {
        if (!count) return;
        snap({ read: n, round, hl: [round ? "shorten(&top, full);" : "shorten(&top, count - full);"], say: why });
        let above = null;
        for (let k = 0; k < count; k++) {
          const low = above ? above.right : root, high = low.right, moved = high.left;
          low.right = moved; high.left = low;
          if (above) above.right = high; else root = high;
          above = high; turns++;
          snap({ read: n, round, now: high.id, low: low.id, hl: TURN, say: turns === 1 ? `Rotacija: ${v[high.id]} ide gore, a ${v[low.id]} postaje njegovo levo dete. Promenjene su samo veze, a redosled sleva nadesno je isti. Desna ivica je kraća za jedan.` : `${v[high.id]} ide gore, ${v[low.id]} je sada levo od njega${moved ? `. Ono što je ${v[high.id]} imao levo, podstablo sa korenom ${v[moved.id]}, prelazi desno od ${v[low.id]}` : ""}.` });
        }
      };
      if (n) {
        if (n === full) snap({ read: n, round: 0, hl: ["let mut full = (1 << (count + 1).ilog2()) - 1;"], say: `${nodesOf(n)} tačno ${plural(n, "popunjava", "popunjavaju", "popunjava")} pune nivoe, jer je ${n} + 1 stepen dvojke. Viška nema, pa prvi krug nema šta da radi.` });
        shorten(n - full, `Puni nivoi imaju 1, 3, 7, 15... čvorova. Od ${n} u njih staje ${full}, a višak je ${n - full}. Prvi krug zato radi samo ${n - full} ${plural(n - full, "rotaciju", "rotacije", "rotacija")}, i ti čvorovi će činiti poslednji nivo.`, 0);
        let round = 1;
        while (full > 1) { full = Math.floor(full / 2); shorten(full, round === 1 ? `Na desnoj ivici je sada ${2 * full + 1} ${plural(2 * full + 1, "čvor", "čvora", "čvorova")}. Diže se svaki drugi, njih ${full}, a poslednji ostaje na kraju ivice kao list.` : `Sledeći krug gleda samo ${2 * full + 1} ${plural(2 * full + 1, "čvor koji je upravo dignut", "čvora koja su upravo dignuta", "čvorova koji su upravo dignuti")}. Od njih se opet diže svaki drugi, dakle ${full}.`, round); round++; }
      }
      snap({ read: n, done: true, answer: written(root, v), hl: ["let root = top.borrow_mut().right.take()?;"], say: n ? `Posle ${turns} ${plural(turns, "rotacije", "rotacije", "rotacija")} je visina ${height(root)}, najmanje koliko može. Zapis: ${code(`[${written(root, v)}]`)}.${n === MAX ? " Oblik nije isti kao kod deljenja na pola, ali je uslov ispunjen." : ""}` : `Ispod pomoćnog čvora nema nikoga, pa je rezultat ${code("None")}.` });
      return f;
    },
    draw(f, { v }) {
      const dy = Math.min(60, 280 / Math.max(1, height(f.root) - 1));
      return [...chain(v, (i) => (i < f.read ? "ghost" : "idle")), ...(v.length ? [label("turns", W / 2, 98, `rotacija: ${f.turns}, ivica: ${f.spine.length}`, { anchor: "middle" })] : []),
        ...under(f.root, v, (i) => (f.done ? "found" : i === f.now ? "active" : i === f.low ? "compare" : f.spine.includes(i) ? "seen" : "idle"), { top: 130, dy })];
    },
    article: [
      ["Ideja", `
        <p>Da li je stablo pretrage i da li je uravnoteženo su dva odvojena uslova. Prvi je lako ispuniti: svaki čvor liste postane desno dete prethodnog, i nastane lanac. Drugi se onda postiže ${concept("rotacija-stabla", "rotacijama")}, koje menjaju visine a ne diraju redosled.</p>
        <p>Postupak su 1986. objavili Kventin Staut i Beti Voren, kao poboljšanje ranijeg Dejovog, pa se zove Dej-Staut-Voren (engleski: <i>Day–Stout–Warren</i>). Njegova prva polovina, koja bilo koje stablo pretvara u lanac, ovde ne treba, jer je lista već lanac.</p>`],
      ["Šta radi jedan krug", `
        <p>Krug ide niz desnu ivicu i rotira prvi i drugi čvor, pa treći i četvrti, i tako dalje. U svakom paru donji dođe gore, a gornji mu postane levo dete i napusti ivicu. Poslednji čvor nema para i ostaje na dnu.</p>
        <p>Od 7 čvorova se tako dignu 3, a ispod njih ostane jedan. Sledeći krug radi samo sa ta 3: digne 1, a jedan opet ostane ispod. Na kraju je na vrhu jedan čvor, koren, a na ivici po jedan za svaki nivo. Za 7 čvorova su to 3 nivoa.</p>`],
      ["Zašto prvi krug radi samo višak", `
        <p>Prepolovljavanje uspeva bez ostatka samo ako je dužina oblika 2ᵏ − 1: 1, 3, 7, 15. Kad nije, prvi krug skloni višak sa ivice. Za 10 čvorova je to 10 − 7 = 3 rotacije. Tri sklonjena čvora na kraju završe na poslednjem nivou, i taj nivo je jedini nepotpun.</p>`],
      ["Zašto je na kraju uravnoteženo", `
        <p>Posle prvog kruga je na ivici 2ᵏ − 1 čvorova, a levo od nekih visi po jedan sklonjen. Svaki sledeći krug slaže dva podjednaka dela ispod zajedničkog korena, pa sva podstabla, ne računajući sklonjene čvorove, ostaju puna. Na kraju su svi nivoi puni osim poslednjeg. Svako podstablo zato seže do poslednjeg ili do pretposlednjeg nivoa, i visine se razlikuju najviše za jedan.</p>
        <p>Pošto prvi krug skida višak sa početka ivice, poslednji nivo se puni sleva. Dobije se isto stablo koje u zadatku 108 daje <a href="../leetcode_0108_sorted_array_to_bst/index.html#gomila">oblik gomile</a>, samo sasvim drugim putem.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Krugova ima oko log₂ n, ali je svaki upola kraći od prethodnog: 8.191 + 4.095 + … + 1. Za 20.000 čvorova je sa prvim krugom ukupno 19.986 rotacija, manje od jedne po čvoru.</p>
        <p><b>Memorija, O(1).</b> Nekoliko pokazivača. Nema ni rekurzije, pa je ovo jedino rešenje koje ne koristi ni stack programa.</p>`],
      ["Zamke", `
        <ul><li><b>Računanje punih nivoa.</b> Ako se uzme premalo, ostane nepotreban nivo, a ako se uzme previše, krug nema šta da rotira. Zato su testirane sve dužine do 1.000.</li>
        <li><b>Posle rotacije se ide dalje od ${code("high")}</b>, a ne od ${code("low")}. Inače bi se isti čvor rotirao dvaput u jednom krugu.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Pokazivač ${code("above")} i roditelj istovremeno drže isti čvor. To dozvoljava ${concept("rc-i-refcell", "Rc i RefCell")}, pa se stablo menja dok se kroz njega hoda.</li>
        <li>${concept("leading-zeros-i-ilog2", "ilog2")} daje ceo deo logaritma, pa je ${code("1 << ilog2")} najveći stepen dvojke koji nije veći od broja.</li>
        <li>${code("shorten")} vraća ${code("Option<()>")} samo da bi unutra mogao da se koristi ${concept("operator-upitnik", "operator ?")}. Brojevi rotacija su izračunati tako da čvorova uvek ima, pa se ${code("None")} nikad ne dogodi.</li>
        <li>Poslednja dva reda ne mogu da se spoje u jedan izraz. U starijim izdanjima Rusta bi pozajmica čvora ${code("top")} tada trajala duže od njega samog.</li></ul>`],
    ],
  };

  // ---------- 4. redom kroz listu ----------
  const ordered = {
    id: "redom", tab: "4. Redom kroz listu", name: "Redom kroz listu", file: "in_order", title: "Čvorovi nastaju redom kojim ih lista daje", height: 440,
    time: "O(n)", space: "O(log n)",
    lead: "Sredina se uopšte ne traži. Prvo se napravi levo podstablo, i ono potroši tačno onoliko čvorova liste koliko treba. Prvi sledeći je tada baš srednji.",
    pro: "Linearno, a pamti samo otvorene pozive", con: "Lista se prelazi dvaput, jer prvo mora da se prebroji",
    why: [["Prednost", "Na razgovoru za posao je ovo obično traženi odgovor: linearno, bez pomoćnog niza."], ["Mana", "Kod dugih lista ga prepis u niz prestiže, jer se po listi hoda samo jednom."]],
    frames({ v }) {
      const n = v.length, f = [], by = range(0, n).map((i) => node(i)), open = [], taken = [];
      let root = null, asked = 0, takes = 0, leaves = 0;
      const snap = (o) => f.push({ root: copy(root), open: open.map((x) => ({ ...x })), taken: [...taken], ...o });
      snap({ counting: true, hl: ["count += 1;"], say: n ? `Prvi prolaz samo broji: ${nodesOf(n)}. Iz tog broja sledi oblik celog stabla, a da se nijedna vrednost još ne koristi.` : "Prebrojano je nula čvorova." });
      const build = (a, count, up) => {
        if (!count) return;
        const half = Math.floor(count / 2), m = a + half;
        if (up) up.to[up.side] = by[m]; else root = by[m];
        open.push({ id: m, count, sub: "pravi levo" });
        if (half) snap({ now: m, hl: ["let left = build(count / 2, rest);"], say: up ? `Treba podstablo od ${nodesOf(count)}. Opet prvo levi deo, njih ${half}.` : `Treba stablo od ${nodesOf(count)}. Levo će ih biti ${count} / 2 = ${half}. Mesto korena postoji, ali se vrednost još ne zna: poziv čeka dok levi deo ne uzme svoje.` });
        asked++;
        build(a, half, { to: by[m], side: "left" });
        open.at(-1).sub = "uzima";
        taken.push(m);
        snap({ now: m, hl: ["let node = rest.take()?;", "*rest = node.next;"], say: `${half ? (takes++ ? `Levi deo je gotov.` : `Levi deo je potrošio tačno ${nodesOf(half)}.`) : leaves++ ? "Levo nema ničega." : `Došlo se do podstabla sa samo jednim čvorom: levo nema ničega.`} Prvi u ostatku liste je ${v[m]}, i on staje ovde.${takes === 1 && half ? " Niko ga nije tražio: sam je stigao na red." : ""}` });
        open.at(-1).sub = "pravi desno";
        build(m + 1, count - half - 1, { to: by[m], side: "right" });
        open.pop();
      };
      build(0, n, null);
      snap({ done: true, answer: written(root, v), hl: ["build(count, &mut rest)"], say: n ? `Lista je potrošena tačno kad je stablo završeno. Zapis: ${code(`[${written(root, v)}]`)}. Stablo je isto kao kod prepisa u niz, a niza nije bilo.` : `Za nula čvorova ${code("build")} odmah vraća ${code("None")}.` });
      return f;
    },
    draw(f, { v }) {
      const waits = f.open.map((x) => x.id), next = f.taken.length, left = (W - 4 * 112) / 2;
      const m = [...chain(v, (i) => (f.counting ? "compare" : f.done ? "ghost" : i === f.now && f.taken.includes(i) ? "active" : i < next ? "ghost" : "idle")),
        ...under(f.root, v, (i) => (f.done ? "found" : i === f.now ? "active" : f.taken.includes(i) ? "seen" : "compare"), { hidden: (i) => !f.taken.includes(i) })];
      if (v.length) m.push(label("strip", W / 2, 372, waits.length ? "otvoreni pozivi" : f.done ? "nijedan poziv više ne čeka" : `count = ${v.length}`, { anchor: "middle" }));
      return [...m, ...f.open.map((x, i) => mark.cell("q" + x.id, left + i * 112 + 3, 384, 106, 32, `build(${x.count})`, { size: 14, sub: x.sub, state: i === f.open.length - 1 ? "active" : "compare" }))];
    },
    article: [
      ["Ideja", `
        <p>Lista daje brojeve od najmanjeg ka najvećem. Obilazak stabla pretrage redom levo, čvor, desno posećuje ih baš tako. Ako se stablo i <b>pravi</b> tim redom, svaki sledeći broj iz liste je upravo onaj koji treba, i hodanja do sredine nema. To je ${concept("obilazak-stabla", "obilazak stabla")} koje još ne postoji.</p>
        <p>Jedino što se mora znati unapred je koliko čvorova ide levo. Za to je dovoljna dužina liste.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: ${code("build(count)")} skine sa liste tačno prvih ${code("count")} čvorova i od njih napravi uravnoteženo stablo pretrage. Za nula je očigledno. Za veće: levi poziv skine prvih ⌊count / 2⌋, pa je na početku liste sledeći po redu, a on je veći ili jednak svima levo. Desni poziv skine preostale, a svi su veći ili jednaki od njega. Ukupno je skinuto ${code("count")} čvorova.</p>
        <p>Brojevi čvorova levo i desno se razlikuju najviše za jedan, pa se i visine razlikuju najviše za jedan.</p>`],
      ["Zašto svi pozivi dele istu listu", `
        <p>Promenljiva ${code("rest")} je jedna za sve pozive. Kad levi poziv skine tri čvora, desni i roditelj vide listu bez njih. Da svaki poziv ima svoju kopiju mesta, desni bi krenuo od istog čvora kao levi, i brojevi bi se ponavljali.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor liste se poseti dvaput: pri brojanju i pri skidanju. Poziva je 2n + 1.</p>
        <p><b>Memorija, O(log n).</b> Za 20.000 čvorova je otvoreno najviše 16 poziva. Pomoćnog niza nema.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled tri koraka.</b> Levo, pa skidanje čvora, pa desno. Svaka druga kombinacija daje isti oblik sa pogrešnim brojevima.</li>
        <li><b>Broj za desnu stranu.</b> To je ${code("count - count / 2 - 1")}. Bez onog minus jedan bi desni poziv tražio čvor više nego što ga ima.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("rest.take()?")} preuzme prvi čvor i na njegovom mestu ostavi ${code("None")}, a sledeći red vrati ostatak liste. Vidi ${concept("take", "take")} i ${concept("mut-option", "&mut Option")}.</li>
        <li>Čvor se oslobodi čim poziv pročita vrednost, pa lista nestaje usput. Verzija koja listu samo čita, kroz ${code("&mut Option<&ListNode>")}, probana je i bila je nešto sporija: na kraju mora da prođe kroz listu još jednom, da bi je oslobodila.</li>
        <li>Vrednosti ${code("left")}, ${code("val")} i ${code("right")} se izračunaju u posebnim redovima, jer im je redosled važan. U samom zapisu strukture bi to moglo da promakne pri čitanju.</li></ul>`],
      ["Srodna ideja", `
        <p>U zadatku 108 rešenje <a href="../leetcode_0108_sorted_array_to_bst/index.html#gomila">Oblik gomile</a> takođe upisuje brojeve redom, samo drugačije bira oblik. Zajedničko im je da se broj ne traži, nego čeka.</p>`],
    ],
  };

  LC.start({
    number: 109, title: "Convert Sorted List to Binary Search Tree", difficulty: "Srednje", url: "https://leetcode.com/problems/convert-sorted-list-to-binary-search-tree/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: povezane liste su retke, a za uređene podatke koji se menjaju postoji BTreeMap",
      summary: "Od uređene povezane liste napravi uravnoteženo stablo pretrage.",
      topics: ["Binary tree", "Binary search tree", "Linked list", "Recursion"],
      techniques: ["Tree traversal", "Divide and conquer", "Recursion", "Tree rotation", "Slow and fast pointers"],
      structures: ["Binary tree", "Linked list", "Balanced tree", "Vec"],
      rust: ["&mut Option", "as_mut and as_ref", "borrow and borrow_mut", "clone", "Slice", "leading_zeros and ilog2", "? operator", "Option<Box<T>>", "Rc and RefCell", "split_at", "split_first and split_last", "take", "while let", "with_capacity", "Lifetimes"],
    },
    input: {
      fields: [{ id: "v", label: "lista", size: 34 }],
      presets: [
        { label: "Deset čvorova", values: { v: "-7, -3, 0, 2, 5, 9, 12, 14, 20, 31" } },
        { label: "LeetCode 1", values: { v: "-10, -3, 0, 5, 9" } },
        { label: "LeetCode 2: prazna lista", values: { v: "" } },
        { label: "Sedam: puni nivoi", values: { v: "1, 2, 3, 4, 5, 6, 7" } },
        { label: "Osam: jedan viška", values: { v: "1, 2, 3, 4, 5, 6, 7, 8" } },
        { label: "Jednaki brojevi", values: { v: "1, 2, 2, 2, 3, 3" } },
        { label: "Dva čvora", values: { v: "1, 3" } },
        { label: "Jedan čvor", values: { v: "-100000" } },
      ],
      parse(q) {
        const v = q.v.split(/[\s,;[\]>→]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t) || Math.abs(+t) > 100000) throw new Error(`lista: „${t}“ nije broj od −100.000 do 100.000.`); return +t; });
        if (v.length > MAX) throw new Error(`lista: za prikaz treba najviše ${MAX} čvorova.`);
        if (v.some((x, i) => i && x < v[i - 1])) throw new Error("lista: brojevi moraju da budu uređeni rastuće.");
        return { v };
      },
      random(rnd) {
        const n = Math.floor(rnd() * (MAX + 1)), v = [];
        while (v.length < n) v.push((v.at(-1) ?? -50) + Math.floor(rnd() * 9));
        return { v };
      },
      /** Nezavisno od scena: stabala ima više, pa se proveravaju redosled i visine. */
      valid({ v }, ans) {
        const root = tree.parse(ans), tall = (t) => { if (!t) return 0; const a = tall(t.left), b = tall(t.right); return a < 0 || b < 0 || Math.abs(a - b) > 1 ? -1 : 1 + Math.max(a, b); };
        return tall(root) >= 0 && tree.inorder(root).map((t) => t.val).join() === v.join();
      },
    },
    scenes: [task, array, twoSpeeds, turning, ordered],
    compare: {
      nLabel: "dužina liste", race: [10, 100, 1000, 10000, 20000],
      layouts: [["packed", "čvorovi složeni redom"], ["scattered", "čvorovi razbacani po memoriji"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, jer zauzima memoriju čvor po čvor. Od 10 čvorova naviše se dužine u jednom krugu razlikuju do 10 %. Rešenje dobija listu u vlasništvo, pa se i njeno oslobađanje meri, a oslobađanje stabla ne. Zadatak dozvoljava do 20.000 čvorova.",
      verdictTitle: "Izabrano: prepis u niz",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 100) / 100), t = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e4) / 100)} ms`);
        const p = at("packed", 20000), s = at("scattered", 20000), names = { slow_fast: "spori i brzi", rotations: "rotacije", in_order: "redom kroz listu" }, kinds = { packed: "složeni", scattered: "razbacani" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => { const best = Object.keys(names).sort((a, b) => r[a] - r[b])[0]; return r[best] < r.as_array * 0.97 ? [`${kinds[l]}, n = ${num(r.n)}: ${names[best]} ${t(r[best])} prema ${t(r.as_array)}`] : []; }));
        return `<p>Vreme je linearno, kao i kod još dva rešenja, a za najdužu dozvoljenu listu je izmereno ${t(p.as_array)} kad su čvorovi složeni redom i ${t(s.as_array)} kad su razbacani. Kod je uz to najkraći. Cena je pomoćni niz, ali je on mali prema stablu koje se ionako pravi.</p>
        <ul><li><b>Zašto ne redom kroz listu:</b> elegantnije je i ne traži niz, ali listu prelazi dvaput. Za 20.000 čvorova je odnos ${x(p.in_order, p.as_array)}, a kad su razbacani ${x(s.in_order, s.as_array)}. Ako pomoćni niz nije dozvoljen, ovo je pravi izbor.</li>
        <li><b>Zašto ne lanac pa rotacije:</b> jedino radi sa O(1) memorije, ali veze pravi pa menja. Odnos za 20.000 čvorova je ${x(p.rotations, p.as_array)}, odnosno ${x(s.rotations, s.as_array)}.</li>
        <li><b>Zašto ne spori i brzi:</b> jedino ima lošiju složenost, O(n log n), i to se vidi: ${x(p.slow_fast, p.as_array)} puta duže za složene čvorove, a ${x(s.slow_fast, s.as_array)} puta za razbacane.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `na ovim ulazima je drugo rešenje brže za više od 3 %: ${loses.join("; ")}. Za najkraće liste samo zauzimanje niza košta više od drugog prolaza.` : "ni na jednoj merenoj veličini nije sporije od drugih za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Četiri odgovora na isto pitanje", `
          <p>Pitanje je kako do sredine kad nema indeksa. Svako rešenje ga skida sa dnevnog reda na svoj način:</p>
          <table><thead><tr><th>rešenje</th><th>šta radi sa sredinom</th><th>prolaza kroz listu</th><th>dodatna memorija</th></tr></thead><tbody>
          <tr><td>prepis u niz</td><td>dobije je po indeksu</td><td>1</td><td>O(n)</td></tr>
          <tr><td>spori i brzi</td><td>hoda do nje, za svaki deo</td><td>1,5 za svaki nivo</td><td>O(log n)</td></tr>
          <tr><td>lanac pa rotacije</td><td>ne treba mu, oblik popravlja kasnije</td><td>1</td><td>O(1)</td></tr>
          <tr><td>redom kroz listu</td><td>sačeka da sama dođe na red</td><td>2</td><td>O(log n)</td></tr></tbody></table>`],
        ["Da li je dodatni niz varanje", `
          <p>Često se čuje da je prepis u niz „početničko“ rešenje, jer troši O(n) memorije. Vredi pogledati brojeve. Jedan čvor stabla sa dva brojača, zastavicom, vrednošću i dve veze ima 48 bajtova, i još zaglavlje alokatora. Broj u nizu ima 4. I kad je niz zbog rasta duplo veći nego što treba, to je oko desetine onoga što rezultat ionako zauzima.</p>
          <p>Zato je razlika u memoriji između O(n) i O(log n) ovde stvarna, ali mala. Bila bi važna kad bi se od liste pravilo nešto mnogo manje od nje same.</p>`],
        ["Zašto raspored u memoriji menja odnose", `
          <p>Korak po listi znači: pročitaj adresu sledećeg čvora, pa idi tamo. Dok adresa ne stigne, procesor ne zna šta je sledeće. Kad su čvorovi složeni jedan iza drugog, sledeći je obično već u keš memoriji. Kad su razbacani, na njega se čeka. Zato rešenje koje po listi hoda najviše, spori i brzi pokazivač, najviše i gubi kad se čvorovi razbacaju.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Običan slučaj:</b> prepis u niz.</li>
          <li><b>Pomoćni niz nije dozvoljen:</b> redom kroz listu.</li>
          <li><b>Nema ni steka za rekurziju, ili stablo već postoji ali je nagnuto:</b> lanac pa rotacije. To je i jedini postupak odavde koji popravlja gotovo stablo.</li>
          <li><b>Lista sme samo da se čita, i duga je nekoliko desetina čvorova:</b> spori i brzi pokazivač je sasvim dobar.</li></ul>`],
        ["Razlika prema zadatku 108", `
          <p>Tamo je ulaz niz, pa je <a href="../leetcode_0108_sorted_array_to_bst/index.html#rekurzija">deljenje na pola</a> odmah i najbrže i bez dodatne memorije, i poređenje se svodi na ostale troškove. Ovde isti postupak ima cenu, prepis. Zbog toga je ovaj zadatak označen kao srednji, iako je rezultat isti.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Presecanje liste na sredini.</b> Isto što i drugo rešenje, samo što se levi deo odseče umesto da se pamti gde se završava. Broj koraka je isti, a u Rustu traži i promenljiv pristup listi.</li>
          <li><b>Dužina, pa hodanje do sredine.</b> Jedan pokazivač umesto dva, dakle manje koraka po nivou, ali je složenost i dalje O(n log n).</li>
          <li><b>Dodavanje jednog po jednog uz rotacije.</b> Prikazano kao <a href="../leetcode_0108_sorted_array_to_bst/index.html#rotacije">prvo rešenje zadatka 108</a>. Radi i nad listom, u jednom prolazu i bez dužine, ali za svaki čvor pazi na visine.</li>
          <li><b>Obično ubacivanje u stablo pretrage.</b> Uređen ulaz daje lanac, pa nije ispravno rešenje.</li></ul>`],
      ],
    },
  });
})();
