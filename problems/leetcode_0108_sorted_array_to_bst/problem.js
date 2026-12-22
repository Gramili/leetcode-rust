// Convert Sorted Array to BST: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, tree, W } = LC;
  const code = (t) => `<code>${LC.esc(t)}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const elements = (n) => `${n} ${plural(n, "element", "elementa", "elemenata")}`;
  const levelsOf = (n) => `${n} ${plural(n, "nivo", "nivoa", "nivoa")}`;
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const numbers = (v, a, b) => code(v.slice(a, b).join(", "));

  // ---------- stabla ----------
  // Čvor je { id, left, right }, gde je id mesto u nizu. Zato svaki čvor stoji tačno ispod svog broja.
  const MAX = 11;
  const node = (id, left = null, right = null) => ({ id, left, right });
  const halves = (a, b, pick = (n) => Math.floor(n / 2)) => { if (a >= b) return null; const m = a + pick(b - a); return node(m, halves(a, m, pick), halves(m + 1, b, pick)); };
  const height = (t) => (t ? 1 + Math.max(height(t.left), height(t.right)) : 0);
  const copy = (t) => t && node(t.id, copy(t.left), copy(t.right));
  const withValues = (t, v) => t && { val: v[t.id], left: withValues(t.left, v), right: withValues(t.right, v) };
  const written = (t, v) => tree.format(withValues(t, v));
  const tilted = (t) => (t ? [...(Math.abs(height(t.left) - height(t.right)) > 1 ? [t.id] : []), ...tilted(t.left), ...tilted(t.right)] : []);

  // ---------- zajedničko crtanje ----------
  const SIZE = 36, TOP = 138;
  const X = (i, n) => W / 2 + (i - (n - 1) / 2) * Math.min(66, (W - 60) / n);
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const row = (v, look = () => "idle") => [label("nums", W / 2, 24, "nums", { anchor: "middle" }), ...v.map((x, i) => mark.cell("a" + i, X(i, v.length) - 25, 36, 50, 34, x, { size: String(x).length > 4 ? 12 : 16, state: look(i) }))];
  /** Stablo ispod niza. `look(id)` vraća stanje čvora, a `ghost(id)` čvor kom se još ne zna vrednost. */
  function under(root, v, look = () => "idle", { dy = 56, ghost = () => false, side = null } = {}) {
    const n = v.length, r = SIZE / 2 + 1, edges = [], nodes = [];
    const walk = (t, depth, up) => {
      if (!t) return;
      const x = X(t.id, n), y = TOP + depth * dy;
      if (up) { const a = Math.atan2(y - up.y, x - up.x); edges.push(mark.link("e" + t.id, up.x + r * Math.cos(a), up.y + r * Math.sin(a), x - r * Math.cos(a), y - r * Math.sin(a), {})); }
      nodes.push(mark.cell("n" + t.id, x - SIZE / 2, y - SIZE / 2, SIZE, SIZE, ghost(t.id) ? "" : v[t.id], { round: true, size: String(v[t.id]).length > 4 ? 10 : String(v[t.id]).length > 3 ? 12 : 16, state: ghost(t.id) || look(t.id) }));
      if (side) nodes.push(mark.text("s" + t.id, x, y - SIZE / 2 - 5, side(t.id), { anchor: "middle", cls: "label", size: 12 }));
      walk(t.left, depth + 1, { x, y }); walk(t.right, depth + 1, { x, y });
    };
    walk(root, 0, null);
    return [...edges, ...nodes];
  }
  /** Red polja na dnu; mesta se ne pomeraju kad red raste. */
  function strip(y, title, items, slots, look) {
    const w = Math.min(112, (W - 40) / Math.max(1, slots)), left = (W - slots * w) / 2;
    return [label("strip", W / 2, y - 12, title, { anchor: "middle" }), ...items.map(({ key, t, sub }, i) => mark.cell("q" + key, left + i * w + 3, y, w - 6, 32, t, { size: String(t).length * 8 > w - 10 ? 11 : 14, sub, state: look(i) }))];
  }
  const part = (a, b) => `[${a}..${b}]`;
  const inside = (a, b) => (i) => i >= a && i < b;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 440,
    lead: "Dat je strogo rastući niz. Od njegovih brojeva napravi stablo pretrage koje je <b>uravnoteženo</b>: ni kod jednog čvora se visine levog i desnog podstabla ne razlikuju za više od jedan.",
    frames({ v }) {
      const n = v.length, f = [], best = halves(0, n), other = halves(0, n, (k) => Math.floor((k - 1) / 2));
      f.push({ say: `Niz ima ${elements(n)} i već je uređen. U stablu pretrage je levo od čvora sve manje, a desno sve veće, pa će svaki broj na slici ostati tačno ispod svog mesta u nizu. Bira se samo <b>na kojoj će visini</b> biti koji.` });
      if (n >= 3) {
        const chain = range(0, n).reduceRight((right, id) => node(id, null, right), null);
        f.push({ root: chain, bad: tilted(chain), say: `Ako se brojevi redom ubacuju u obično stablo, svaki je veći od svih pre njega i staje desno od poslednjeg. Nastaje lanac visine ${n}. Jeste stablo pretrage, ali nije uravnoteženo: istaknutim čvorovima je desna strana viša za više od jedan.` });
      }
      f.push({ root: best, say: `Ovo je ispravan odgovor, visine ${height(best)}. U korenu je srednji element, ${v[best.id]}, pa je sa obe strane približno isti broj čvorova, a tako je i u svakom podstablu.` });
      if (written(best, v) !== written(other, v)) f.push({ root: other, say: `I ovo je ispravan odgovor. Kad deo ima paran broj elemenata, srednja su dva, i sme da se izabere bilo koji. Ovde je svuda uzet levi, a na prethodnoj slici desni. LeetCode prihvata <b>svako</b> uravnoteženo stablo.` });
      f.push({ root: best, done: true, answer: written(best, v), say: `Na ovoj stranici rešenja daju i različita stabla, i sva su ispravna. Zapis ovog po nivoima je ${code(`[${written(best, v)}]`)}.` });
      return f;
    },
    draw: (f, { v }) => [...row(v), ...under(f.root, v, (i) => (f.done ? "found" : f.bad?.includes(i) ? "compare" : "idle"), { dy: Math.min(56, 270 / Math.max(1, height(f.root) - 1)) })],
    article: [
      ["Zadatak svojim rečima", `
        <p>Brojevi su dati, i njihov redosled je dat. U ${concept("binarno-stablo-pretrage", "stablu pretrage")} obilazak levo, čvor, desno mora da ih da baš tim redom. To važi za mnogo oblika, od lanca do najnižeg mogućeg stabla, a traži se jedan koji je ${concept("uravnotezeno-stablo", "uravnotežen")}.</p>
        <p>Primeri sa LeetCode-a, u zapisu po nivoima:</p>
        <pre>[-10, -3, 0, 5, 9]  ->  [0, -3, 9, -10, null, 5]
[1, 3]              ->  [3, 1]</pre>`],
      ["Ispravnih odgovora ima više", `
        <p>Uz prvi primer na LeetCode-u piše da se prihvata i ${code("[0, -10, 5, null, -3, null, 9]")}, a uz drugi da su ispravni i ${code("[1, null, 3]")} i ${code("[3, 1]")}. Zato provera ne poredi stablo sa jednim očekivanim, nego gleda tri osobine:</p>
        <ol><li>obilazak levo, čvor, desno daje ceo polazni niz;</li>
        <li>kod svakog čvora se visine podstabala razlikuju najviše za jedan;</li>
        <li>svaki broj se javlja tačno jednom.</li></ol>
        <p>Isto rade i testovi u ${code("lib.rs")}, i provera ove stranice.</p>`],
      ["Šta tačno znači uravnoteženo", `
        <p>Uslov važi za <b>svaki</b> čvor, a ne samo za koren. Stablo može da ima jednako visoke strane korena, a da je jedna od njih i sama nagnuta.</p>
        <p>Uslov ne traži ni najmanju moguću visinu. Stablo sa 12 čvorova staje u 4 nivoa, a po ovoj definiciji sme da ih ima i 5. Koliko najviše može da odstupi, izračunato je na stranici ${concept("uravnotezeno-stablo", "Uravnoteženo stablo")}.</p>`],
      ["Zamke", `
        <ul><li><b>Ubacivanje redom.</b> Uređen ulaz je za obično stablo pretrage najgori mogući: daje lanac. Za 10.000 elemenata bi imao 10.000 nivoa umesto 14.</li>
        <li><b>Granice delova.</b> Srednji element ne sme da ostane ni u levom ni u desnom delu. Ako ostane, javiće se dvaput, ili rekurzija nikad neće stati.</li>
        <li><b>Deo od dva elementa.</b> Jedna strana ostaje prazna, i to je u redu: visine su 1 i 0.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Elemenata je od 1 do 10.000.</li><li>Vrednosti su od −10.000 do 10.000.</li><li>Niz je <b>strogo</b> rastući, pa jednakih nema.</li></ul>
        <p>Srodan zadatak, <a href="../leetcode_0109_sorted_list_to_bst/index.html">Convert Sorted List to Binary Search Tree</a>, traži isto, ali od povezane liste. Tamo do sredine ne može da se skoči, i to menja ceo račun.</p>`],
    ],
  };

  // ---------- 1. dodavanje i rotacije ----------
  const edgeScene = {
    id: "rotacije", tab: "1. Dodavanje i rotacije", name: "Dodavanje i rotacije", file: "right_edge", title: "Dodaj na kraj, pa ispravi ako se nagnulo", height: 460,
    time: "O(n)", space: "O(log n)",
    lead: "Brojevi se dodaju jedan po jedan. Svaki je najveći do sada, pa staje na kraj desne ivice. Kad neki čvor postane previše nagnut, jedna rotacija ga ispravi.",
    pro: "Ne mora da zna koliko brojeva još dolazi; stablo je ispravno posle svakog", con: "Najviše koda, i stalno prepravlja veze koje je već napravilo",
    why: [["Prednost", "Radi i kad brojevi stižu jedan po jedan, na primer iz datoteke."], ["Mana", "Niz se zna ceo unapred, pa ta prednost ovde ne vredi ništa."]],
    frames({ v }) {
      const n = v.length, f = [], edge = [], by = range(0, n).map((i) => node(i));
      let root = null, turns = 0, first = true;
      const snap = (o) => f.push({ root: copy(root), edge: edge.map((s) => ({ ...s })), ...o });
      snap({ next: 0, hl: ["let mut edge: Vec<Spot> = Vec::new();"], say: `U nizu ${code("edge")} će biti desna ivica: koren, njegovo desno dete, desno dete tog deteta, i tako do kraja. Uz svaki čvor se pamte dve visine, jer ih ${code("TreeNode")} nema.` });
      for (let i = 0; i < n; i++) {
        if (edge.length) by[edge.at(-1).id].right = by[i]; else root = by[i];
        edge.push({ id: i, left: 0, height: 1 });
        let at = edge.length - 1, bad = null, grew = 0;
        for (; at >= 1; at--) {
          if (edge[at].height <= edge[at - 1].left + 1) { edge[at - 1].height = edge[at].height + 1; grew++; continue; }
          bad = at; break;
        }
        const where = i === 0 ? `${v[0]} je prvi, pa je koren.` : `${v[i]} je veći od svih do sada, pa staje desno od ${v[i - 1]}.`;
        if (bad == null) {
          snap({ now: i, next: i + 1, hl: i ? ["last.node.borrow_mut().right = Some(node.clone());", "edge[at - 1].height = height + 1;"] : ["edge.push(Spot {"], say: i === 0 ? `${where} Levo nema ničega, a visina je 1.` : `${where} Idući naviše, ${grew === 1 ? "jednom čvoru se visina povećala" : `povećala se visina za ${grew} ${plural(grew, "čvor", "čvora", "čvorova")}`}, ali se nijedan nije previše nagnuo.` });
          continue;
        }
        const low = edge[bad - 1], high = edge[bad];
        snap({ now: i, next: i + 1, bad: low.id, up: high.id, hl: ["if height <= left + 1 {"], say: `${where} Sada se čvor ${v[low.id]} previše nagnuo: levo mu je visina ${low.left}, a desno ${high.height}.${turns ? "" : " Razlika sme da bude najviše jedan."}` });
        const moved = by[high.id].left;
        by[low.id].right = moved; by[high.id].left = by[low.id];
        if (bad >= 2) by[edge[bad - 2].id].right = by[high.id]; else root = by[high.id];
        edge.splice(bad - 1, 1);
        edge[bad - 1].left = low.left + 1;
        snap({ now: high.id, next: i + 1, hl: ["let low = edge.remove(at - 1).node;", "high.node.borrow_mut().left = Some(low);"], say: `Rotacija: ${v[high.id]} ide gore, a ${v[low.id]} postaje njegovo levo dete. ${moved ? `Podstablo sa korenom ${v[moved.id]}, koje je bilo levo od ${v[high.id]}, prelazi desno od ${v[low.id]}. Redosled sleva nadesno je ostao isti.` : `Redosled sleva nadesno je ostao isti, a čvor ${v[low.id]} više nije na ivici.`}${first ? " Visina ovog dela je opet kao pre dodavanja, pa iznad nema šta da se popravlja." : ""}` });
        turns++; first = false;
      }
      snap({ done: true, answer: written(root, v), hl: ["edge.into_iter().next().map(|top| top.node)"], say: `Svi su dodati, a rotacija je bilo ${turns}. Prvi čvor na ivici je koren, ${v[root.id]}. Visina je ${height(root)}.${n === 10 ? " Oblik je drugačiji nego kad se niz deli na pola, ali je uslov ispunjen kod svakog čvora." : ""}` });
      return f;
    },
    draw(f, { v }) {
      const on = f.edge.map((s) => s.id);
      return [...row(v, (i) => (f.done ? "idle" : i === f.next ? "active" : i < f.next ? "dim" : "idle")),
        ...under(f.root, v, (i) => (f.done ? "found" : i === f.bad ? "compare" : i === f.now || i === f.up ? "active" : on.includes(i) ? "seen" : "idle"), { dy: 52 }),
        ...strip(396, "edge; ispod: visina levo / celo", f.edge.map((s) => ({ key: s.id, t: v[s.id], sub: `${s.left} / ${s.height}` })), 5, (i) => (f.edge[i].id === f.bad ? "compare" : f.edge[i].id === f.now || f.edge[i].id === f.up ? "active" : "seen"))];
    },
    article: [
      ["Ideja", `
        <p>Obično ubacivanje uređenih brojeva daje lanac. Samouravnotežujuće stablo to ne dozvoljava: posle svakog ubacivanja proveri visine, i čim se neki čvor previše nagne, okrene jednu vezu. Ta operacija je ${concept("rotacija-stabla", "rotacija")}, a stablo koje se drži baš uslova iz ovog zadatka zove se AVL, po autorima Adeljson-Veljskom i Landisu (1962).</p>
        <p>Kad brojevi dolaze rastućim redom, posao je mnogo lakši nego u opštem slučaju. Nov čvor uvek staje skroz desno, pa se menja samo desna ivica, i uvek je potrebna ista, leva rotacija.</p>`],
      ["Zašto je tačno", `
        <p>Pre dodavanja je stablo uravnoteženo. Novi list može da poveća visinu samo čvorovima na desnoj ivici, pa se samo oni i proveravaju, odozdo naviše.</p>
        <p>Neka je prvi nagnuti čvor ${code("low")}, sa levom visinom h. Njegovo desno dete ${code("high")} ima visinu h + 2, a levo podstablo mu je visoko h, jer je rast došao zdesna. Posle rotacije ${code("low")} ima sa obe strane visinu h, a ${code("high")} sa obe strane h + 1. Oba su savršeno u ravnoteži, a visina celog dela je h + 2, isto kao pre dodavanja. Zato iznad ne može više ništa da se pokvari.</p>`],
      ["Zašto redosled ostaje isti", `
        <p>Pre rotacije obilazak daje: levo od ${code("low")}, ${code("low")}, levo od ${code("high")}, ${code("high")}, desno od ${code("high")}. Posle nje daje potpuno isto. Na sceni se to vidi po tome što se čvorovi pomeraju samo gore i dole, a nikad levo i desno.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Ivica je duga O(log n), pa bi gruba procena bila O(n log n). Ali penjanje staje na prvoj rotaciji. Svaki čvor kroz koji se prođe time postane nagnut za jedan, pa se sledeći put baš na njemu rotira i staje. Novih čvorova bez nagiba nastane najviše dva po dodavanju: novi list i vrh rotacije. Zato koraka naviše ukupno ima najviše 2n, iako ih pojedino dodavanje može imati više.</p>
        <p><b>Memorija, O(log n)</b> za ivicu. Za 10.000 elemenata je na njoj najviše petnaestak čvorova.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled prevezivanja.</b> Levo dete čvora ${code("high")} prvo mora da se skloni, pa tek onda ${code("low")} staje na njegovo mesto. U suprotnom se celo podstablo izgubi.</li>
        <li><b>Veza odozgo.</b> Čvor iznad i dalje pokazuje na ${code("low")}. Ako se zaboravi poslednji korak, novi vrh ostane odsečen od stabla.</li>
        <li><b>Visina nije najmanja.</b> AVL uslov dozvoljava i stablo koje je nešto više od najnižeg. Za zadatak je to dovoljno.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Čvor sa ivice ima dva vlasnika: roditelja u stablu i red u nizu ${code("edge")}. Baš zato je ovde ${concept("rc-i-refcell", "Rc i RefCell")} koristan. Sa ${code("Box")} ivica ne bi mogla da se pamti tako lako.</li>
        <li>${code("left.take()")} skida podstablo i ostavlja ${code("None")}, bez novog vlasnika. Vidi ${concept("take", "take")}.</li>
        <li>${code("low")} i ${code("high")} su dva različita čvora, pa dva ${concept("borrow-i-borrow-mut", "borrow_mut")} u istom redu ne smetaju jedan drugom.</li>
        <li>${code("edge.remove(at - 1)")} pomeri sve iza sebe, ali iza su samo čvorovi kroz koje se upravo prošlo, dakle malo njih. Vidi ${concept("vec-remove", "Vec::remove")}.</li></ul>`],
    ],
  };

  // ---------- 2. red isečaka ----------
  const queue = {
    id: "red", tab: "2. Red isečaka", name: "Red isečaka", file: "range_queue", title: "Nivo po nivo, bez rekurzije", height: 440,
    time: "O(n)", space: "O(n)",
    lead: "U redu čekaju čvorovi koji postoje, ali još nemaju decu. Uz svaki ide isečak niza od kog treba da nastane njegovo podstablo.",
    pro: "Nema rekurzije, i gornji nivoi su gotovi pre donjih", con: "Red drži ceo nivo, a svaki čvor usput dobija još jednog vlasnika",
    why: [["Prednost", "Može da se prekine posle nekoliko nivoa, i već je napravljen vrh stabla."], ["Mana", "Dubina je ovde najviše 14, pa rekurzija nije ni bila opasna."]],
    frames({ v }) {
      const n = v.length, f = [], by = range(0, n).map((i) => node(i)), mid = (a, b) => a + Math.floor((b - a) / 2);
      const root = by[mid(0, n)], waiting = [{ id: root.id, a: 0, b: n }], done = [];
      let leaves = 0, inner = 0;
      const snap = (o) => f.push({ root: copy(root), waiting: waiting.map((w) => ({ ...w })), done: [...done], ...o });
      snap({ a: 0, b: n, now: root.id, hl: ["let root = middle_node(&nums)?;", "let mut waiting = VecDeque::from([(root.clone(), &nums[..])]);"], say: `Srednji element celog niza, ${v[root.id]}, postaje koren. On čeka u redu zajedno sa celim nizom, jer mu deca još nisu određena.` });
      while (waiting.length) {
        const { id, a, b } = waiting.shift(), kids = [];
        if (id > a) { const c = mid(a, id); by[id].left = by[c]; waiting.push({ id: c, a, b: id }); kids.push(`levo ${v[c]}`); }
        if (b > id + 1) { const c = mid(id + 1, b); by[id].right = by[c]; waiting.push({ id: c, a: id + 1, b }); kids.push(`desno ${v[c]}`); }
        done.push(id);
        snap({ a, b, now: id, kids: [by[id].left?.id, by[id].right?.id], hl: ["while let Some((parent, values)) = waiting.pop_front() {", ...(kids.length ? ["parent.left = middle_node(left);", "parent.right = middle_node(right);"] : [])],
          say: kids.length ? `Na redu je ${v[id]}, sa isečkom ${numbers(v, a, b)}. ${inner++ ? `Deca su mu: ${kids.join(", ")}.` : `Levo od njega ostaje ${elements(id - a)}, desno ${b - id - 1}. Sredina svakog dela postaje dete: ${kids.join(", ")}. Deca idu na kraj reda, sa svojim delom niza.`}${kids.length === 1 ? ` ${by[id].left ? "Desni" : "Levi"} deo je prazan, pa tu deteta nema.` : ""}` : leaves++ ? `${v[id]} je sam u svom isečku, pa je list.` : `${v[id]} je sam u svom isečku. Oba dela su prazna, ${code("middle_node")} dvaput vraća ${code("None")}, i čvor ostaje list.` });
      }
      snap({ over: true, answer: written(root, v), hl: ["Some(root)"], say: `Red je prazan, pa svaki čvor ima svoju decu. Stablo je isto kao kod rekurzije, jer se isečci dele na istom mestu. Samo je redosled pravljenja drugačiji.` });
      return f;
    },
    draw(f, { v }) {
      const waits = f.waiting.map((w) => w.id), slots = Math.max(4, Math.ceil((v.length + 1) / 2));
      return [...row(v, (i) => (f.over ? "idle" : i === f.now ? "active" : inside(f.a, f.b)(i) ? "compare" : "idle")),
        ...under(f.root, v, (i) => (f.over ? "found" : i === f.now ? "active" : waits.includes(i) ? "compare" : "seen")),
        ...strip(380, f.waiting.length ? "waiting, sa mestima u nizu" : "waiting je prazan", f.waiting.map((w) => ({ key: w.id, t: v[w.id], sub: part(w.a, w.b) })), slots, (i) => (i ? "compare" : "active"))];
    },
    article: [
      ["Ideja", `
        <p>Srednji element je koren, a levi i desni deo niza su zadaci iste vrste. Umesto da ih reši odmah, ovo rešenje ih zapiše u red i uzima jedan po jedan. Pošto prvi u redu uvek čeka najduže, stablo raste nivo po nivo, kao kod ${concept("pretraga-u-sirinu", "pretrage u širinu")}.</p>`],
      ["Zašto je tačno", `
        <p>U svakom trenutku važi: za svaki čvor u redu zna se tačno koji deo niza treba da stane u njegovo podstablo, i taj čvor je sredina tog dela. Kad čvor dobije decu, levo dete preuzima sve manje, a desno sve veće, i tvrdnja važi i za njih.</p>
        <p>Delovi oko sredine se po dužini razlikuju najviše za jedan. Deo od k elemenata daje podstablo visine ⌊log₂ k⌋ + 1, a kad se dve dužine razlikuju za jedan, i visine se razlikuju najviše za jedan.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor jednom uđe u red i jednom izađe.</p>
        <p><b>Memorija, O(n).</b> Najduži je kad čeka ceo najširi nivo. Za 10.000 elemenata je to 4.096 čvorova na trinaestom nivou, a svaki član reda zauzima 24 bajta: vezu ka čvoru i isečak.</p>`],
      ["Red ili stek", `
        <p>Redosled ne utiče na ishod, pa bi i ${concept("stek", "stek")} dao isto stablo, sa mnogo manje memorije: na njemu čeka najviše po jedan desni deo za svaki nivo. Red ima smisla ako vrh stabla treba da bude gotov pre dna.</p>`],
      ["Zamke", `
        <ul><li><b>Prazan deo.</b> Za njega se ne pravi čvor i ništa ne ide u red. Tu odluku donosi ${code("middle_node")}, na jednom mestu.</li>
        <li><b>Srednji element.</b> Levi deo se završava pre njega, a desni počinje iza, ${code("middle + 1")}.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("values.get(...)?")} rešava prazan isečak: ${concept("get", "get")} vraća ${code("None")}, a ${concept("operator-upitnik", "operator ?")} ga odmah prosledi.</li>
        <li>U redu je par: čvor i ${concept("isecak", "isečak")}. Isečak je samo adresa i dužina, pa se brojevi ne kopiraju.</li>
        <li>${code("waiting.extend(...)")} prima ${code("Option")} kao niz od nula ili jednog člana. Prazno dete se tako preskoči bez posebnog uslova. Vidi ${concept("extend", "extend")}.</li>
        <li>${code("parent.left.clone()")} daje novog vlasnika istog čvora, a ne nov čvor. Vidi ${concept("clone", "clone")}. Taj dodatni vlasnik nestane kad čvor izađe iz reda.</li></ul>`],
    ],
  };

  // ---------- 3. oblik gomile ----------
  const heap = {
    id: "gomila", tab: "3. Oblik gomile", name: "Oblik gomile", file: "heap_shape", title: "Prvo oblik, pa onda brojevi", height: 400,
    time: "O(n)", space: "O(log n)",
    lead: "Mesta u stablu se numerišu po nivoima, kao kod gomile. Oblik je time poznat pre nego što se pogleda ijedan broj, a brojevi se upišu redom, sleva nadesno.",
    pro: "Niz se čita samo unapred, pa je dovoljan i iterator", con: "Mora da se zna ukupan broj elemenata, i manje je očigledno zašto radi",
    why: [["Prednost", "Svi nivoi su puni, osim možda poslednjeg, koji se puni sleva."], ["Mana", "Veza između mesta u nizu i mesta u stablu se ne vidi u kodu."]],
    frames({ v }) {
      const n = v.length, f = [], spot = {};
      let next = 0;
      const shape = (at) => { if (at >= n) return null; const left = shape(2 * at + 1), t = node(next++, left); spot[t.id] = at; t.right = shape(2 * at + 2); return t; };
      const root = shape(0), full = [];
      let down = 0, leaf = 0, half = 0;
      const snap = (o) => f.push({ root, spot, full: [...full], ...o });
      snap({ hl: ["build(0, nums.len(), &mut nums.into_iter())"], say: `Za ${elements(n)} postoje mesta od 0 do ${n - 1}. Mesto 0 je koren, a deca mesta i su 2i + 1 i 2i + 2. Brojevi iznad krugova su ti redni brojevi, a vrednosti još nema nijedna.` });
      const walk = (t, at, path) => {
        const here = [...path, t.id];
        if (t.left && down++ < 1 && n > 1) {
          let low = t, i = at; const all = []; while (low) { all.push(i); low = low.left; i = 2 * i + 1; }
          snap({ path: range(0, n).filter((id) => all.includes(spot[id])), hl: ["let left = build(2 * at + 1, count, values);"], say: `Poziv za koren prvo traži levo podstablo, a ono opet svoje levo: mesta ${all.join(", ")}. Vrednost se ne uzima dok levo nije gotovo.` });
        }
        if (t.left) walk(t.left, 2 * at + 1, here);
        full.push(t.id);
        const none = !t.left && !t.right;
        snap({ now: t.id, path, hl: ["let val = values.next()?;", ...(none ? ["if at >= count {"] : [])], say: `${none ? `Mesto ${at} nema dece${leaf++ ? "" : `, jer bi ona bila na mestima ${2 * at + 1} i ${2 * at + 2}, a poslednje je ${n - 1}`}.` : `Levo od mesta ${at} je sve popunjeno.`} Uzima se sledeći broj iz niza: ${v[t.id]}.${!none && half++ === 0 ? " Pošto su svi manji već potrošeni, tačno on tu i pripada." : ""}` });
        if (t.right) walk(t.right, 2 * at + 2, here);
      };
      if (root) walk(root, 0, []);
      snap({ done: true, answer: written(root, v), hl: ["Some(Rc::new(RefCell::new(TreeNode { val, left, right })))"], say: `Sva mesta su popunjena, i nivoi su puni${n + 1 === 2 ** height(root) ? "" : ", osim poslednjeg, koji je popunjen sleva"}. Zapis po nivoima zato nema nijedno ${code("null")}: ${code(`[${written(root, v)}]`)}.` });
      return f;
    },
    draw: (f, { v }) => [...row(v, (i) => (f.done ? "idle" : i === f.now ? "active" : f.full.includes(i) ? "dim" : "idle")), ...under(f.root, v, (i) => (f.done ? "found" : i === f.now ? "active" : "seen"), { dy: 64, ghost: (i) => !f.full.includes(i) && (f.path?.includes(i) ? "compare" : "ghost"), side: (i) => f.spot[i] })],
    article: [
      ["Ideja", `
        <p>Ostala rešenja biraju koji <b>broj</b> ide u koren, i iz toga nastaje oblik. Ovo radi obrnuto: oblik se izabere unapred, a brojevi ga samo popune.</p>
        <p>Izabran je oblik ${concept("binaryheap", "gomile")}: nivoi se pune redom, a u poslednjem sleva nadesno. Za n čvorova takav oblik je samo jedan, i lako se zapisuje pomoću rednih brojeva.</p>`],
      ["Zašto je stablo uravnoteženo", `
        <p>Svi nivoi osim poslednjeg su puni. Svako podstablo zato seže ili do poslednjeg nivoa ili do pretposlednjeg, pa se visine dva podstabla istog čvora razlikuju najviše za jedan.</p>`],
      ["Zašto brojevi stanu na prava mesta", `
        <p>Obilazak levo, čvor, desno posećuje mesta stabla pretrage od najmanjeg ka najvećem. Niz je uređen baš tako. Ako se pri tom obilasku svakom mestu da sledeći broj iz niza, svaki broj stigne tamo gde treba, i to važi za <b>bilo koji</b> oblik.</p>
        <p>Ista ideja u zadatku <a href="../leetcode_0109_sorted_list_to_bst/index.html#redom">109</a> omogućava da se stablo napravi od liste, u kojoj do sredine ne može da se skoči.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Poziva je 2n + 1: po jedan za svaki čvor i za svako prazno mesto.</p>
        <p><b>Memorija, O(log n)</b> za otvorene pozive. Za 10.000 elemenata je to 15.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled.</b> Vrednost mora da se uzme <b>posle</b> levog poziva, a pre desnog. Ako se uzme pre oba, dobije se ispravan oblik sa pogrešnim brojevima.</li>
        <li><b>Zapis sa praznim mestima.</b> Formula 2i + 1 važi samo zato što rupa nema. Za LeetCode zapis opšteg stabla ne važi.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("&mut impl Iterator")} znači da funkcija prima bilo koji iterator, i da ga svi pozivi dele. Svaki ${code("next()")} pomeri isti iterator za sve njih.</li>
        <li>${code("nums.len()")} se izračuna pre ${code("nums.into_iter()")}, jer se parametri računaju sleva nadesno. Obrnutim redom se ne bi prevelo: niz bi već bio potrošen.</li>
        <li>${code("values.next()?")} nikad ne dobije ${code("None")}, jer mesta ima tačno koliko i brojeva, ali je kraći od ${code("unwrap")}. Vidi ${concept("operator-upitnik", "Operator ?")}.</li></ul>`],
    ],
  };

  // ---------- 4. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "4. Rekurzija", name: "Rekurzija", file: "recursive", best: true, technique: ["Divide and conquer", "Recursion"], title: "Srednji je koren, ostalo su dva manja niza", height: 440,
    time: "O(n)", space: "O(log n)",
    lead: "Srednji element postaje koren. Levo od njega je kraći uređen niz, desno takođe, i za njih važi isti zadatak.",
    pro: "Nekoliko redova, i vidi se zašto je tačno", con: "Mora da može da skoči na sredinu, pa radi samo nad nizom",
    why: [["Prednost", "Dubina je najviše 15 poziva i za najveći dozvoljeni ulaz, pa stek nije u opasnosti."], ["Zamka", "Srednji element ne sme da ostane ni u jednoj polovini."]],
    frames({ v }) {
      const n = v.length, f = [], by = range(0, n).map((i) => node(i)), open = [], done = [];
      let root = null, leaves = 0, two = 0, back = 0, calls = 0;
      const snap = (o) => f.push({ root: copy(root), open: open.map((x) => ({ ...x })), finished: [...done], ...o });
      snap({ a: 0, b: n, hl: ["build(&nums)"], say: `Prvi poziv dobija ceo niz. Pošto je uređen, dovoljno je izabrati koren: sve levo od njega u nizu mora da ide levo i u stablu, a sve desno desno.` });
      const build = (a, b, up) => {
        if (a >= b) return;
        calls++;
        const len = b - a, m = a + Math.floor(len / 2);
        if (up) up.to[up.side] = by[m]; else root = by[m];
        open.push({ a, b, m });
        const at = { a, b, now: m };
        if (len === 1) { done.push(m); snap({ ...at, hl: ["let (&val, right) = rest.split_first()?;"], say: leaves++ ? `${v[m]} je sam, pa je list.` : `U delu je samo ${v[m]}. Levo i desno od njega ostaju prazni isečci. Pozivi za njih ne nađu prvi element i odmah vrate ${code("None")}, pa je ${v[m]} list.` }); open.pop(); return; }
        snap({ ...at, hl: ["let (left, rest) = values.split_at(values.len() / 2);", "let (&val, right) = rest.split_first()?;"], say: `${up ? `${up.side === "left" ? "Levi" : "Desni"} deo čvora ${v[up.to.id]}: ${numbers(v, a, b)}.` : `U nizu je ${elements(len)}.`} ${len % 2 ? `Srednji je ${v[m]}` : two++ ? `Od dva srednja se uzima desni, ${v[m]}` : `Broj je paran, pa su srednja dva, ${v[m - 1]} i ${v[m]}. Polovina dužine je ${len / 2}, a na tom mestu je desni od njih, ${v[m]}`}. Levo ostaje ${m - a}, desno ${b - m - 1}.` });
        build(a, m, { to: by[m], side: "left" }); build(m + 1, b, { to: by[m], side: "right" });
        done.push(m);
        if (up) snap({ ...at, whole: true, hl: ["Some(Rc::new(RefCell::new(TreeNode {"], say: back++ ? `I podstablo čvora ${v[m]} je gotovo.` : `Oba poziva za ${v[m]} su se vratila. Tek sada čvor stvarno nastaje, sa već gotovom decom, i vraća se onome ko ga je tražio.` });
        open.pop();
      };
      build(0, n, null);
      snap({ done: true, answer: written(root, v), hl: ["build(&nums)"], say: `Koren je ${v[root.id]}, a stablo ima ${levelsOf(height(root))}, najmanje koliko ${elements(n)} može da ima. Zapis po nivoima: ${code(`[${written(root, v)}]`)}.` });
      return f;
    },
    draw(f, { v }) {
      const waits = f.open.map((x) => x.m);
      return [...row(v, (i) => (f.done ? "idle" : i === f.now ? "active" : inside(f.a, f.b)(i) ? "compare" : "dim")),
        ...under(f.root, v, (i) => (f.done ? "found" : i === f.now ? "active" : f.finished.includes(i) ? "seen" : waits.includes(i) ? "compare" : "idle")),
        ...strip(380, f.done ? "nijedan poziv više ne čeka" : "otvoreni pozivi", f.open.map((x) => ({ key: x.m, t: v[x.m], sub: part(x.a, x.b) })), 4, (i) => (i === f.open.length - 1 ? "active" : "compare"))];
    },
    article: [
      ["Ideja", `
        <p>Koji broj da bude koren? Onaj koji ostale deli na dva približno jednaka dela, a u uređenom nizu je to srednji. Posle toga su levi i desni deo opet uređeni nizovi, samo kraći, pa se na njih primeni ista funkcija. To je ${concept("podeli-pa-vladaj", "podeli pa vladaj")}.</p>
        <p>Poredi sa ${concept("binarna-pretraga", "binarnom pretragom")}: i ona gleda srednji element, pa bira jednu polovinu. Stablo koje ovde nastaje je spisak svih izbora koje bi binarna pretraga mogla da napravi. Traženje broja u njemu ide istim putem kao traženje u nizu.</p>`],
      ["Zašto je stablo pretrage", `
        <p>Sve levo od srednjeg u nizu je manje od njega, a sve desno veće. Levi deo ide u levo podstablo, desni u desno, i to važi na svakom nivou.</p>`],
      ["Zašto je uravnoteženo", `
        <p>Neka je T(k) visina stabla od k elemenata. Deo od k elemenata ostavlja levo ⌊k / 2⌋, a desno ostatak, dakle isto toliko ili jedan manje. Indukcijom sledi T(k) = ⌊log₂ k⌋ + 1: veći deo ima ⌊k / 2⌋ elemenata i visinu tačno za jedan manju.</p>
        <p>Dužine dva dela se razlikuju najviše za jedan, a T poraste najviše za jedan kad k poraste za jedan. Zato se i visine razlikuju najviše za jedan, što se i traži. Uz to je visina i najmanja moguća.</p>`],
      ["Koji od dva srednja", `
        <p>Za paran broj elemenata ${code("len / 2")} daje desni od dva srednja. Levi bi se dobio sa ${code("(len - 1) / 2")}. Oba su ispravna, a drugi put se dobije drugo stablo. Za primer ${code("[-10, -3, 0, 5, 9]")} desni izbor daje baš ono stablo koje je na LeetCode-u prikazano prvo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki element jednom postane koren nekog dela. Poziva je 2n + 1, a u svakom je posao stalan: isečak se deli bez kopiranja.</p>
        <p><b>Memorija, O(log n).</b> Za 10.000 elemenata je otvoreno najviše 15 poziva. Samo stablo se ne računa, jer je ono rezultat.</p>`],
      ["Zamke", `
        <ul><li><b>Kopiranje delova.</b> Sa ${code("nums[..middle].to_vec()")} se na svakom nivou prepiše ceo niz, pa vreme postaje O(n log n), a svaki poziv zauzima memoriju.</li>
        <li><b>Zbir granica.</b> U rešenjima sa indeksima se sredina računa kao ${code("(low + high) / 2")}. Za veoma velike nizove taj zbir može da pređe opseg tipa. Sa isečkom se to ne događa, jer se polovi samo dužina.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("split-at", "split_at")} deli ${concept("isecak", "isečak")} na dva, a ${concept("split-first", "split_first")} odvaja prvi element od ostatka. Zajedno daju tri dela, levi, srednji i desni, bez ijednog računa sa indeksima.</li>
        <li>${code("split_first")} za prazan isečak vraća ${code("None")}, pa ${concept("operator-upitnik", "operator ?")} ujedno služi i kao kraj rekurzije. Posebna provera na početku nije potrebna.</li>
        <li>${code("(&val, right)")} je šablon: iz reference na broj odmah uzima sam broj.</li>
        <li>Čvor se pravi sa sva tri polja odjednom, umesto da se prvo napravi prazan pa menja kroz ${code("borrow_mut")}. Deca se prave pre roditelja, jer se polja izračunaju pre nego što struktura nastane.</li></ul>`],
    ],
  };

  LC.start({
    number: 108, title: "Convert Sorted Array to Binary Search Tree", difficulty: "Lako", url: "https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: u uređenom nizu se traži binarnom pretragom, a za podatke koji se menjaju postoji BTreeMap",
      summary: "Od uređenog niza napravi uravnoteženo stablo pretrage.",
      topics: ["Binary tree", "Binary search tree", "Array", "Recursion"],
      techniques: ["Tree traversal", "Divide and conquer", "Breadth-first search", "Recursion", "Tree rotation"],
      structures: ["Binary tree", "Array", "Balanced tree", "Vec", "VecDeque"],
      rust: ["borrow and borrow_mut", "clone", "extend", "get", "Slice", "? operator", "Rc and RefCell", "split_at", "split_first and split_last", "take", "Vec::remove", "while let"],
    },
    input: {
      fields: [{ id: "v", label: "nums", size: 34 }],
      presets: [
        { label: "Deset brojeva", values: { v: "-7, -3, 0, 2, 5, 9, 12, 14, 20, 31" } },
        { label: "LeetCode 1", values: { v: "-10, -3, 0, 5, 9" } },
        { label: "LeetCode 2", values: { v: "1, 3" } },
        { label: "Sedam: puni nivoi", values: { v: "1, 2, 3, 4, 5, 6, 7" } },
        { label: "Osam: jedan viška", values: { v: "1, 2, 3, 4, 5, 6, 7, 8" } },
        { label: "Krajnje vrednosti", values: { v: "-10000, -1, 10000" } },
        { label: "Jedan broj", values: { v: "4" } },
      ],
      parse(q) {
        const v = q.v.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t) || Math.abs(+t) > 10000) throw new Error(`nums: „${t}“ nije broj od −10.000 do 10.000.`); return +t; });
        if (!v.length) throw new Error("nums: treba bar jedan broj.");
        if (v.length > MAX) throw new Error(`nums: za prikaz treba najviše ${MAX} brojeva.`);
        if (v.some((x, i) => i && x <= v[i - 1])) throw new Error("nums: brojevi moraju da rastu, bez jednakih.");
        return { v };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX), v = [Math.floor(rnd() * 60) - 80];
        while (v.length < n) v.push(v.at(-1) + 1 + Math.floor(rnd() * 12));
        return { v };
      },
      /** Nezavisno od scena: stabala ima više, pa se proveravaju redosled i visine. */
      valid({ v }, ans) {
        const root = tree.parse(ans), tall = (t) => { if (!t) return 0; const a = tall(t.left), b = tall(t.right); return a < 0 || b < 0 || Math.abs(a - b) > 1 ? -1 : 1 + Math.max(a, b); };
        return tall(root) > 0 && tree.inorder(root).map((t) => t.val).join() === v.join();
      },
    },
    scenes: [task, edgeScene, queue, heap, recursive],
    compare: {
      nLabel: "dužina niza", race: [10, 100, 1000, 10000],
      layouts: [["any", "jedini raspored: bitna je samo dužina"]],
      benchNote: "Medijana 21 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, jer zauzima memoriju čvor po čvor. Od 10 elemenata naviše se dužine u jednom krugu razlikuju do 10 %, da procesor ne bi naučio gde se rekurzija završava. Oslobađanje stabla se ne meri. Zadatak dozvoljava do 10.000 elemenata, a 100.000 pokazuje nastavak.",
      verdictTitle: "Izabrano: rekurzija",
      verdict(bench, num) {
        const at = (n) => bench.any.find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 100) / 100), t = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e4) / 100)} ms`);
        const ten = at(10), k = at(1000), big = at(10000), names = { right_edge: "dodavanje i rotacije", range_queue: "red isečaka", heap_shape: "oblik gomile" };
        const apart = Math.max(...bench.any.filter((r) => r.n <= 10000).map((r) => Math.abs(r.heap_shape / r.recursive - 1))) * 100;
        const loses = bench.any.filter((r) => r.n <= 10000).flatMap((r) => Object.keys(names).filter((s) => r[s] < r.recursive * 0.97).map((s) => `${names[s]}, n = ${num(r.n)} (${Math.round((1 - r[s] / r.recursive) * 100)} %)`));
        return `<p>Sva četiri rešenja su linearna. Rekurzija je pri samom vrhu merenja, ne zauzima ništa osim rezultata, i ima najmanje koda. Za najveći dozvoljeni niz, 10.000 elemenata, traje ${t(big.recursive)}.</p>
        <ul><li><b>Zašto ne oblik gomile:</b> ova dva su u merenju skoro jednaka. Na dozvoljenim veličinama se razlikuju najviše ${num(Math.round(apart * 10) / 10)} %, i gomila je češće ta koja je malo ispred, jer mesto dece samo izračuna. To je premalo da odluči. Odlučuje jednostavnost: kod rekurzije se iz koda vidi zašto je stablo ispravno, a ovde treba dokaz.</li>
        <li><b>Zašto ne red isečaka:</b> za 1.000 elemenata traje ${x(k.range_queue, k.recursive)} puta duže, a za 10 elemenata ${x(ten.range_queue, ten.recursive)} puta. Svaki čvor ulazi u red i izlazi iz njega, i pri tom mu se menja brojač vlasnika.</li>
        <li><b>Zašto ne dodavanje i rotacije:</b> za 10.000 elemenata traje ${x(big.right_edge, big.recursive)} puta duže, jer veze pravi pa prepravlja. Njegova prednost, da ne zna koliko brojeva dolazi, ovde ne treba.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `drugo rešenje je brže za više od 3 % ovde: ${loses.join("; ")}.` : "ni na jednoj dozvoljenoj veličini nije sporije od drugih za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Ko bira oblik", `
          <p>Redosled brojeva je zadat, pa se rešenja razlikuju samo po tome kako biraju oblik stabla i kojim redom prave čvorove:</p>
          <table><thead><tr><th>rešenje</th><th>oblik određuje</th><th>čvorovi nastaju</th></tr></thead><tbody>
          <tr><td>dodavanje i rotacije</td><td>popravka posle svakog dodavanja</td><td>od najmanjeg</td></tr>
          <tr><td>red isečaka</td><td>sredina isečka</td><td>nivo po nivo, odozgo</td></tr>
          <tr><td>oblik gomile</td><td>redni broj mesta</td><td>deca pre roditelja</td></tr>
          <tr><td>rekurzija</td><td>sredina isečka</td><td>deca pre roditelja</td></tr></tbody></table>`],
        ["Na šta odlazi vreme", `
          <p>Svako rešenje napravi tačno n čvorova, i svaki je posebno zauzimanje memorije. Taj deo je zajednički i ne može da se izbegne, pa razlika ostaje samo u tome šta se radi oko njega. Rekurzija i oblik gomile svaki čvor upišu jednom, već sa decom. Druga dva ga prvo naprave praznog, pa mu kasnije kroz ${concept("borrow-i-borrow-mut", "borrow_mut")} dopisuju veze, i usput mu menjaju brojač vlasnika.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Ceo niz je u memoriji:</b> rekurzija.</li>
          <li><b>Brojevi stižu redom, a zna se koliko ih ima:</b> oblik gomile. Dovoljan mu je iterator.</li>
          <li><b>Brojevi stižu redom, i ne zna se koliko ih ima:</b> dodavanje i rotacije.</li>
          <li><b>Treba samo vrh stabla:</b> red isečaka, prekinut posle željenog nivoa.</li></ul>`],
        ["A u pravom programu", `
          <p>Ako se podaci ne menjaju, stablo ne treba ni praviti: uređen niz i ${concept("binary-search", "binary_search")} nalaze isto, sa isto toliko poređenja, a brojevi stoje jedan do drugog u memoriji. Ako se menjaju, u Rustu postoji gotov ${code("BTreeMap")}, koji se i sam brine o ravnoteži. Ručno pravljenje stabla je zato pre svega vežba.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija sa dva indeksa.</b> Umesto isečka se prosleđuju ${code("low")} i ${code("high")}. Ista ideja, uz više mesta za grešku u granicama.</li>
          <li><b>Levi srednji element.</b> Daje drugo, isto tako ispravno stablo. Vidi se na sceni „Zadatak“.</li>
          <li><b>Stek umesto reda.</b> Isti kod kao drugo rešenje, sa manje memorije i drugim redosledom.</li>
          <li><b>Ubacivanje od korena, sa rotacijama.</b> Opšti AVL postupak: za svaki broj se silazi od korena, pa je vreme O(n log n). Pošto brojevi rastu, silazak nije potreban, i to koristi prvo rešenje.</li>
          <li><b>Lanac koji se naknadno skrati rotacijama.</b> Radi i ovde, ali ima više smisla kad je ulaz lista, pa je prikazan u zadatku <a href="../leetcode_0109_sorted_list_to_bst/index.html#rotacije">109</a>.</li></ul>`],
      ],
    },
  });
})();
