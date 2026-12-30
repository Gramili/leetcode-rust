// Find Leaves of Binary Tree: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(t)}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const nodesOf = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const show = (v) => String(v).replace("-", "−");
  const names = (list) => list.map((n) => show(n.val)).join(", ");

  // ---------- račun ----------
  const MAX_NODES = 12, MAX_LEVELS = 5;
  const all = (n) => (n ? [n, ...all(n.left), ...all(n.right)] : []);
  const kids = (n) => [n.left, n.right].filter(Boolean);
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  /** Čvorovi po visini, a unutar kruga redom kojim ih obilazak napušta. */
  const post = (n) => (n ? [...post(n.left), ...post(n.right), n] : []);
  const roundsOf = (root) => Array.from({ length: height(root) }, (_, k) => post(root).filter((n) => height(n) === k + 1));
  const byLevels = (root) => { const out = [root]; for (const n of out) out.push(...kids(n)); return out; };
  const values = (rounds) => rounds.map((r) => r.map((n) => n.val));
  const text = (rounds) => `[${rounds.map((r) => `[${names(r)}]`).join(", ")}]`;
  const result = (rounds) => `Rezultat je ${code(text(rounds))}.`;

  // ---------- crtanje ----------
  const SIZE = 36, PLACE = { y: 62, dy: 54, dx: 52 }, H = 400, STRIP = 334;
  /** Stablo, natpis uz čvor sa strane na koju ne ide veza ka roditelju, i ispod toga krugovi rezultata. */
  function draw(f, { root }) {
    const spots = tree.place(root, PLACE), gone = new Set(f.gone ?? []), out = [mark.text("head", W / 2, 22, f.head, { anchor: "middle", cls: "label", size: 15 })];
    const state = (id) => (f.done ? "found" : gone.has(id) ? "ghost" : f.at === id ? "active" : f.on?.includes(id) ? "active" : f.wait?.includes(id) ? "compare" : f.seen?.includes(id) ? "seen" : "idle");
    out.push(...tree.marks(root, { ...PLACE, size: SIZE, look: (n) => ({ state: state(n.id), edge: gone.has(n.id) && !f.done ? "ghost" : undefined }) }));
    for (const [id, t] of Object.entries(f.tags ?? {})) {
      const s = spots.get(+id), left = s.parent != null && spots.get(s.parent).x > s.x;
      out.push(mark.text(`h${id}`, s.x + (left ? -1 : 1) * (SIZE / 2 + 3), s.y - 9, String(t), { anchor: left ? "end" : "start", cls: "strong", size: 15 }));
    }
    const step = 42, gap = 22, count = all(root).length;
    let x = (W - count * step - (height(root) - 1) * gap) / 2;
    out.push(mark.text("lr", W / 2, STRIP - 10, "rounds", { anchor: "middle", cls: "label", size: 14 }));
    roundsOf(root).forEach((full, k) => {
      const here = f.rounds[k] ?? [];
      if (f.rounds[k]) out.push(mark.text("k" + k, x + (full.length * step - 4) / 2, STRIP + 52, String(k), { anchor: "middle", cls: "label", size: 14 }));
      here.forEach((n, i) => out.push(mark.cell("r" + n.id, x + i * step, STRIP, step - 4, 32, show(n.val), { size: String(n.val).length > 3 ? 13 : 16, state: f.done ? "found" : f.fresh?.includes(n.id) ? "active" : "seen" })));
      x += full.length * step + gap;
    });
    return out;
  }
  const copy = (rounds) => rounds.map((r) => [...r]);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Stablo koje nestaje od listova", height: H,
    lead: "Skini sve listove stabla, pa sve listove onoga što ostane, i tako dok stabla ima. Vrati vrednosti po krugovima.",
    frames({ root }) {
      const f = [], rounds = [], full = roundsOf(root), gone = [], one = full.length === 1;
      f.push({ head: "List je čvor bez dece", rounds: [], say: one ? "Stablo ima samo jedan čvor. On nema dece, pa je i koren i list." : "List je čvor bez ijednog deteta. Listovi ne moraju da budu na istoj dubini." });
      full.forEach((r, k) => {
        const shallow = k === 0 && new Set(r.map((n) => byDepth(root, n))).size > 1;
        rounds.push(r);
        f.push({ head: `krug ${k}`, on: r.map((n) => n.id), gone: [...gone], rounds: copy(rounds), fresh: r.map((n) => n.id), say: k === 0 ? `Krug 0: ${plural(r.length, "list je", "listovi su", "listovi su")} ${names(r)}.${shallow ? " Nisu na istoj dubini, a otpadaju zajedno." : ""} Svi se skidaju <b>istovremeno</b>.` : `Krug ${k}: posle prethodnog ${plural(r.length, "je bez dece ostao", "su bez dece ostali", "su bez dece ostali")} ${names(r)}.${k === full.length - 1 ? " To je koren, i on uvek otpada poslednji, sam." : ""}` });
        gone.push(...r.map((n) => n.id));
      });
      f.push({ head: "stabla više nema", done: true, rounds: copy(full), answer: values(full), say: `${plural(full.length, "Bio je potreban", "Bila su potrebna", "Bilo je potrebno")} ${full.length} ${plural(full.length, "krug", "kruga", "krugova")}, koliko stablo ima nivoa. ${result(full)}` });
      return f;
    },
    draw,
    article: [
      ["Zadatak svojim rečima", `
        <p>Dato je binarno stablo. U svakom krugu se skinu svi čvorovi koji u tom trenutku nemaju dece, i zapišu se njihove vrednosti. Vrati spisak krugova.</p>
        <pre>[1, 2, 3, 4, 5]   ->  [[4, 5, 3], [2], [1]]
[1]               ->  [[1]]</pre>
        <p>Redosled unutar jednog kruga nije bitan, pa je i ${code("[[3, 4, 5], [2], [1]]")} tačan odgovor.</p>`],
      ["Krug nije isto što i nivo", `
        <p>Nivo se broji od korena, a krug od dna. U početnom primeru su 4 i 5 na istom nivou, ali 5 otpada odmah, a 4 tek pošto odu 7 i 8. U istom krugu sa njim je 3, koji je na drugom nivou. Zato običan ${concept("obilazak-po-nivoima", "obilazak po nivoima")}, pa čitanje od poslednjeg nivoa ka prvom, ne daje tačan odgovor.</p>`],
      ["Zamke", `
        <ul><li><b>Skidanje u istom krugu.</b> Kad čvor 4 ostane bez oba deteta, on postaje list, ali tek za sledeći krug. Ko ga skine odmah, strpa celu granu u jedan krug.</li>
        <li><b>Čvor sa jednim detetom</b> nije list, iako mu je druga strana prazna.</li>
        <li><b>Koren.</b> I on se na kraju skida, i njegov krug ne sme da nedostaje.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Stablo ima od 1 do 100 čvorova.</li>
        <li>Vrednosti su od −100 do 100, i smeju da se ponavljaju.</li></ul>`],
    ],
  };
  const byDepth = (root, n) => { for (let level = [root], d = 0; level.length; level = level.flatMap(kids), d++) if (level.includes(n)) return d; };

  // ---------- 1. skidanje ----------
  const peel = {
    id: "skidanje", tab: "1. Skidanje listova", name: "Skidanje krug po krug", file: "peel", technique: ["Leaf peeling", "Simulation"], title: "Zadatak odrađen doslovno", height: H,
    time: "O(n · h)", space: "O(h)",
    lead: "U svakom krugu se prođe kroz ono što je ostalo, i svaki list se stvarno obriše iz stabla. Kad ni korena više nema, gotovo je.",
    pro: "Radi tačno ono što piše u zadatku", con: "Svaki krug kreće od korena, a stablo je na kraju uništeno",
    why: [["Prednost", "Tačnost se vidi odmah: krug u kodu je krug u zadatku."], ["Mana", "Visoki čvorovi se obilaze u svakom krugu, a u lancu se tako dobije kvadratno vreme."]],
    frames({ root }) {
      const f = [], rounds = [], gone = [];
      let reads = 0, told = false;
      const left = () => all(root).filter((n) => !gone.includes(n.id));
      const snap = (o) => f.push({ head: `pročitano čvorova: ${reads}`, gone: [...gone], rounds: copy(rounds), ...o });
      snap({ hl: ["while root.is_some() {"], say: "Koren postoji, pa počinje prvi krug. U svakom se broji koliko je čvorova pročitano." });
      while (left().length) {
        const stay = left(), now = post(root).filter((n) => stay.includes(n) && kids(n).every((c) => gone.includes(c.id)));
        const k = rounds.length;
        reads += stay.length; rounds.push([]);
        snap({ wait: stay.map((n) => n.id), hl: ["strip(&mut root, &mut leaves);"], say: k === 0 ? `Krug 0 prolazi kroz celo stablo, ${nodesOf(stay.length)}, i traži one bez dece.` : `Krug ${k} opet kreće od korena, kroz ${stay.length === 1 ? "jedini preostali čvor" : `preostalih ${stay.length}`}. Ukupno pročitano: ${reads}.` });
        for (const n of now) {
          rounds[k].push(n); gone.push(n.id);
          const parent = all(root).find((p) => kids(p).includes(n)), bare = parent && kids(parent).every((c) => gone.includes(c.id));
          snap({ wait: left().map((x) => x.id), fresh: [n.id], hl: ["leaves.push(node.val);", "*spot = None;"], say: `${show(n.val)} nema dece: vrednost se upiše, a na njegovo mesto dođe ${code("None")}.${bare && !told ? ` ${show(parent.val)} je sada bez dece, ali je u ovom krugu već prošao proveru, pa ostaje za sledeći.` : ""}` });
          if (bare) told = true;
        }
      }
      snap({ done: true, answer: values(rounds), hl: ["rounds.push(leaves);"], say: `Korena više nema. Za ${nodesOf(all(root).length)} ${plural(reads, "je bilo potrebno", "su bila potrebna", "je bilo potrebno")} ${reads} ${plural(reads, "čitanje", "čitanja", "čitanja")}. ${result(rounds)}` });
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Ovo je ${concept("simulacija", "simulacija")}: spoljna petlja je krug iz zadatka, a ${code("strip")} obiđe stablo i obriše sve što je u tom trenutku list. Isti postupak na neusmerenom grafu je ${concept("skidanje-listova", "skidanje listova")}.</p>`],
      ["Zašto se ne skine previše", `
        <p>Čvor se proverava <b>pre</b> silaska u decu. Ako ima dete, prešao je proveru, i ne gleda se ponovo kad se iz dece vrati, makar ona u međuvremenu nestala. Da je provera iza silaska, 4 bi postao list čim odu 7 i 8, pa bi i on otišao u isti krug, i tako sve do korena.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · h)</b>, gde je h broj nivoa. Krugova ima h, a u svakom se prolazi kroz sve što je ostalo. Najgori je lanac: 100 + 99 + … + 1 = 5.050 čitanja za 100 čvorova.</p>
        <p>Kad je stablo potpuno, svaki krug skine oko polovinu onoga što je ostalo, pa je ukupno oko 2n čitanja. Tada je ovo O(n).</p>
        <p><b>Memorija, O(h)</b>: otvoreni pozivi. Rezultat se ne računa.</p>`],
      ["Stablo posle poziva", `
        <p>Čvorovi se stvarno brišu. Ko sa strane drži još jednu vezu ka korenu, ostao mu je koren bez dece; to proverava test ${code("who_changes_the_tree")}. LeetCode to ne gleda, a u programu to ume da bude neprijatno iznenađenje. Druga dva rešenja stablo samo čitaju.</p>`],
      ["Duboko stablo", `
        <p>${code("strip")} je rekurzivan i dubok koliko i stablo. Zanimljivo je da oslobađanje ovde nije: svaki čvor se briše kad više nema dece, pa brisanje nikad ne povlači celu granu za sobom.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Funkcija prima ${code("&mut Option<…>")}, dakle <b>mesto</b> u roditelju, a ne čvor. Samo tako može da upiše ${code("None")}. Vidi ${concept("mut-option", "&mut Option")}.</li>
        <li>${code("drop(node)")} je neophodan. ${code("node")} je otvorena pozajmica iz ${code("RefCell")}, vezana za ${code("spot")}, i dok traje kompajler ne da da se ${code("spot")} promeni.</li>
        <li>${code("borrow_mut")} bi prekinuo program kad bi isti čvor već bio pozajmljen. Ovde se to ne dešava, jer se svaki čvor u stablu sreće samo na jednom mestu. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li></ul>`],
    ],
  };

  // ---------- 2. brojači ----------
  const counts = {
    id: "brojaci", tab: "2. Brojači dece", name: "Brojači dece", file: "child_counts", technique: ["Leaf peeling", "Kahn's algorithm", "Level-order traversal"], title: "Krug pamti ko će biti sledeći", height: H,
    time: "O(n)", space: "O(n)",
    lead: "Uz svaki čvor stoji koliko dece još ima. Kad list otpadne, roditelju se broj smanji. Ko padne na nulu, ulazi u sledeći krug, pa se stablo nikad ne pretražuje iznova.",
    pro: "Bez rekurzije, i stablo ostaje celo", con: "Četiri pomoćna niza, dužine kao i stablo",
    why: [["Prednost", "Dubina nije važna, i radi i kad čvor ima više roditelja."], ["Mana", "Najviše memorije i najviše pripreme pre prvog kruga."]],
    frames({ root }) {
      const f = [], rounds = [], gone = [], order = byLevels(root), count = {}, seen = [];
      const parentOf = (n) => order.find((p) => kids(p).includes(n));
      const snap = (o) => f.push({ gone: [...gone], rounds: copy(rounds), tags: { ...count }, seen: [...seen], ...o });
      snap({ head: "priprema: broje se deca", hl: ["let mut order: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();"], say: "Prvo se svi čvorovi stave na jedan spisak, po nivoima. Na početku je na njemu samo koren." });
      order.forEach((n, i) => {
        count[n.id] = kids(n).length;
        snap({ head: "priprema: broje se deca", at: n.id, wait: kids(n).map((c) => c.id), hl: kids(n).length ? ["parents.push(at);", "children.push(count);"] : ["children.push(count);"], say: `${show(n.val)} ima ${count[n.id] ? `${count[n.id]} ${plural(count[n.id], "dete", "deteta", "dece")}: ${names(kids(n))}` : "nula dece"}.${i === 0 && kids(n).length ? " Deca idu na kraj spiska, a uz svako se pamti gde mu je roditelj." : ""}` });
        seen.push(n.id);
      });
      let round = order.filter((n) => !kids(n).length), first = true;
      while (round.length) {
        const k = rounds.length, next = [];
        rounds.push(round);
        snap({ head: `krug ${k}`, on: round.map((n) => n.id), fresh: round.map((n) => n.id), hl: ["rounds.push(round.iter().map(|&i| order[i].borrow().val).collect());"], say: k === 0 ? `Listovi su svi sa nulom: ${names(round)}. Ovo je jedini put da se traže kroz ceo spisak.` : `Krug ${k} je već poznat: ${names(round)}. Skupljen je dok se obrađivao prethodni.` });
        for (const n of round) {
          gone.push(n.id); delete count[n.id];
          const p = parentOf(n);
          if (!p) continue;
          count[p.id]--;
          if (!count[p.id]) next.push(p);
          snap({ head: `krug ${k}`, at: p.id, wait: next.filter((x) => x !== p).map((x) => x.id), hl: count[p.id] ? ["children[parent] -= 1;"] : ["children[parent] -= 1;", "next.push(parent);"], say: `${show(n.val)} otpada, pa ${show(p.val)} ima jedno dete manje: ${count[p.id]}.${count[p.id] ? (first ? " Još nije list." : "") : " Ostao je bez dece i ide u sledeći krug."}` });
          first = false;
        }
        round = next;
      }
      f.push({ head: "sledeći krug je prazan", done: true, rounds: copy(rounds), answer: values(rounds), hl: ["while !round.is_empty() {"], say: `Koren nema kome da javi, i niko novi nije ostao bez dece. Svaki čvor je bio u tačno jednom krugu. ${result(rounds)}` });
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Doslovno skidanje u svakom krugu traži listove od početka. A novi list može da postane samo roditelj nekoga ko je upravo otpao. Ako se to zapamti, sledeći krug je gotov čim se završi tekući.</p>
        <p>To je ${concept("kanov-algoritam", "Kanov algoritam")}, samo što se umesto strelica koje ulaze broje deca. Isto je rešen zadatak <a href="../leetcode_0310_minimum_height_trees/index.html">310</a>, gde se listovi skidaju sa neusmerenog stabla.</p>`],
      ["Zašto je tačno", `
        <p>Broj uz čvor je uvek broj dece koja još nisu otpala. Čvor uđe u sledeći krug u trenutku kad otpadne poslednje od njih, a to je baš krug posle najsporijeg deteta. Pre toga nije list, a posle toga jeste.</p>`],
      ["Razlika od neusmerenog stabla", `
        <p>U zadatku 310 je list čvor sa jednom vezom, pa bi i koren sa jednim detetom bio list. Ovde se zna ko je kome roditelj, i broje se samo deca. Koren lanca zato čeka do poslednjeg kruga, a u zadatku 310 bi se lanac skidao sa oba kraja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svaki čvor se jednom upiše na spisak, jednom otpadne, i najviše jednom javi roditelju. <b>Memorija, O(n)</b>: spisak veza, spisak roditelja, brojači i tekući krug.</p>`],
      ["Kada je ovo pravi izbor", `
        <p>Kad je stablo toliko duboko da rekurzija nije bezbedna: test ga pušta na lancu od 100.000 čvorova. I kad podaci nisu stablo: ako čvor može da ima više roditelja, brojači rade bez izmene, samo se pri otpadanju javlja svima.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("order[at].clone()")} pravi još jednu vezu ka čvoru, a ne kopiju čvora. Bez toga bi pogled u njega držao ceo spisak, pa u spisak ne bi smelo da se dodaje.</li>
        <li>${code("[&node.left, &node.right].into_iter().flatten()")} preskoči prazna mesta: ${code("Option")} se ponaša kao spisak od nula ili jednog elementa.</li>
        <li>Pomoćni nizovi čuvaju redne brojeve, pa posle pripreme više nema pozajmljivanja čvorova, osim za čitanje vrednosti.</li>
        <li>Ovde je i oslobađanje bez dubine: spisak drži vezu ka svakom čvoru, i briše ih od korena, jednog po jednog. Dete u tom trenutku još ima vlasnika na spisku, pa brisanje roditelja ne silazi dalje.</li></ul>`],
    ],
  };

  // ---------- 3. visina ----------
  const heights = {
    id: "visina", tab: "3. Visina od dna", name: "Visina čvora od dna", file: "heights", best: true, technique: ["Bottom-up tree recursion", "Depth-first search", "Recursion"], title: "Redni broj kruga se izračuna", height: H,
    time: "O(n)", space: "O(h)",
    lead: "Ništa se ne skida. Čvor otpada tek posle višeg od svoja dva podstabla, pa je broj njegovog kruga baš visina tog podstabla. Jedan obilazak od dece ka roditelju nađe sve krugove.",
    pro: "Svaki čvor se čita jednom, a stablo ostaje celo", con: "Otvara onoliko poziva koliko je stablo duboko",
    why: [["Zašto je izabrano", "O(n) za svaki oblik stabla, a od pomoćne memorije samo otvoreni pozivi."], ["Zamka", "Krugovi se ne popunjavaju redom, nego naizmenično."]],
    frames({ root }) {
      const f = [], rounds = [], open = [], tags = {}, seen = [];
      let told = {};
      const snap = (o) => f.push({ head: `otvorenih poziva: ${open.length}`, wait: [...open], tags: { ...tags }, seen: [...seen], rounds: copy(rounds), ...o });
      snap({ hl: ["height(&root, &mut rounds);"], say: `Uz čvor će se pojaviti njegova visina kad je poziv vrati. Prazno mesto ima visinu 0. ${code("rounds")} je na početku prazan.` });
      const go = (n) => {
        if (!n) return 0;
        open.push(n.id);
        if (kids(n).length) snap({ at: n.id, hl: ["let left = height(&node.left, rounds);"], say: open.length === 1 ? `Koren ${show(n.val)} ne zna svoj krug dok ne čuje decu. Prvo se pita levo${n.left ? `, ${show(n.left.val)}` : ", gde nema nikoga"}.` : `${show(n.val)} čeka svoju decu: ${names(kids(n))}.` });
        const a = go(n.left);
        if (n.left && n.right) snap({ at: n.id, tags: { ...tags }, on: [n.right.id], hl: ["let right = height(&node.right, rounds);"], say: `Levo od ${show(n.val)} je visina ${a}. Na redu je desno dete, ${show(n.right.val)}.` });
        const b = go(n.right), k = Math.max(a, b), fresh = !rounds[k];
        (rounds[k] ??= []).push(n);
        tags[n.id] = k + 1;
        snap({ at: n.id, fresh: [n.id], hl: fresh ? ["let round = left.max(right);", "rounds.push(Vec::new());", "rounds[round].push(node.val);"] : ["let round = left.max(right);", "rounds[round].push(node.val);"], say: `${kids(n).length ? `Ispod ${show(n.val)} su visine ${a} i ${b}, pa otpada u krugu ${k}${a !== b && !told.max && kids(n).length === 2 ? ": mora da sačeka i višu stranu" : ""}.` : `${show(n.val)} je list: visine ispod su 0 i 0, pa ide u krug 0.`}${fresh ? (told.open ? " Taj krug se sada otvara." : " Krug još ne postoji, pa se prvo otvori.") : ""} Roditelju vraća ${k + 1}.` });
        if (a !== b) told.max = true;
        told.open = true;
        open.pop(); seen.push(n.id);
        return k + 1;
      };
      go(root);
      f.push({ head: "svaki čvor je pročitan jednom", done: true, tags, rounds: copy(rounds), answer: values(rounds), hl: ["pub fn find_leaves"], say: `Krugova ima ${rounds.length}, koliko je visok koren. ${result(rounds)}` });
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Umesto da se pita „ko otpada u ovom krugu“, za svaki čvor se pita „u kom krugu otpada“. List otpada u krugu 0. Bilo koji drugi čvor otpada prvi krug posle poslednjeg od svoje dece. To je ista računica kao za visinu iz zadatka <a href="../leetcode_0104_max_depth/index.html">Maximum Depth</a>, ${concept("od-dece-ka-roditelju", "od dece ka roditelju")}.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: čvor čije podstablo ima visinu v otpada u krugu v − 1. Za list je v = 1, krug 0. Neka tvrdnja važi za oba deteta. Više ima visinu v − 1, pa otpada u krugu v − 2, a drugo tada ili ranije. Čvor je list tek posle toga, dakle u krugu v − 1.</p>
        <p>Prazno mesto vraća 0, pa čvor sa jednim detetom ne traži poseban slučaj.</p>`],
      ["Zašto je dovoljno jedno push", `
        <p>${code("rounds")} dobija nov krug samo kad je ${code("rounds.len() == round")}. Da li može da nedostaje više od jednog? Ne može: čvor u krugu ${code("round")} ima dete u krugu ${code("round - 1")}, a ono je već upisano. Dakle svi krugovi do njega postoje.</p>`],
      ["Šta je u rezultatu", `
        <p>Krugovi se popunjavaju naizmenično, a unutar svakog su čvorovi sleva nadesno, redom kojim ih obilazak napušta. Doslovno skidanje daje potpuno isti spisak, a rešenje sa brojačima drugačiji redosled unutar kruga. Zadatak dozvoljava bilo koji.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svaki čvor se čita jednom, bez obzira na oblik. <b>Memorija, O(h)</b>: po jedan otvoren poziv za svaki nivo; za lanac od 100 čvorova 100 poziva. Rezultat se ne računa.</p>`],
      ["Duboko stablo", `
        <p>Za 100 čvorova iz zadatka rekurzija je bezbedna. Za stablo bez granice nije, a u Rustu tada nije bezbedno ni obično oslobađanje, jer čvor briše decu rekurzivno. Tada dolazi rešenje sa brojačima.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Funkcija prima referencu na mesto, pa nema nijednog ${code("clone")}. ${code("link.borrow()")} otvara čvor samo za čitanje, i ostaje otvoren dok se obilaze deca. To ne smeta, jer sme da postoji više čitalaca. Vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</li>
        <li>${code("let Some(link) = spot else { return 0 };")} rešava prazno mesto u jednom redu. Vidi ${concept("let-else", "let else")}.</li>
        <li>Visina je ${code("usize")}, jer je ujedno i indeks u ${code("rounds")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 366, title: "Find Leaves of Binary Tree", difficulty: "Srednje", url: "https://leetcode.com/problems/find-leaves-of-binary-tree/",
    meta: {
      date: "2026-12-29",
      card: "stablo",
      summary: "Skidaj listove binarnog stabla krug po krug i vrati vrednosti po krugovima.",
      topics: ["Binary tree", "Depth-first search", "Recursion"],
      techniques: ["Bottom-up tree recursion", "Depth-first search", "Kahn's algorithm", "Leaf peeling", "Level-order traversal", "Recursion", "Simulation"],
      structures: ["Binary tree", "Vec"],
      rust: ["&mut Option", "borrow and borrow_mut", "clone", "let else", "push and pop", "Rc and RefCell"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 42 }],
      presets: [
        { label: "Listovi na raznim dubinama", values: { t: "1, 2, 3, 4, 5, null, 6, 7, 8" } },
        { label: "LeetCode 1", values: { t: "1, 2, 3, 4, 5" } },
        { label: "LeetCode 2: jedan čvor", values: { t: "1" } },
        { label: "Lanac", values: { t: "1, 2, null, 3, null, null, 4, 5" } },
        { label: "Potpuno stablo", values: { t: "1, 2, 3, 4, 5, 6, 7" } },
        { label: "Jedna duga strana", values: { t: "1, 2, 3, 4, null, null, null, 5, 6" } },
        { label: "Iste vrednosti", values: { t: "7, 7, 7, null, -100, 7" } },
      ],
      parse(q) {
        let root;
        try { root = tree.parse(q.t); } catch (e) { throw new Error(`stablo: ${e.message}.`); }
        if (!root) throw new Error("stablo: treba bar jedan čvor.");
        if (all(root).length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all(root).some((n) => Math.abs(n.val) > 100)) throw new Error("stablo: vrednosti su od −100 do 100.");
        return { root };
      },
      random(rnd) {
        const val = () => Math.floor(rnd() * 201) - 100, root = { val: val(), depth: 1 }, waiting = [root], skip = rnd() * 0.6;
        let room = Math.floor(rnd() * MAX_NODES);
        for (const n of waiting) for (const side of ["left", "right"]) if (room > 0 && n.depth < MAX_LEVELS && rnd() >= skip) { room--; waiting.push(n[side] = { val: val(), depth: n.depth + 1 }); }
        return { root: tree.parse(tree.format(root)) };
      },
      /** Nezavisno od scena: krug čvora je dužina najdužeg puta naniže, izmerena nad putevima od korena. */
      valid({ root }, answer) {
        const paths = [], want = [];
        (function walk(n, p) { if (n) { paths.push([p, n.val]); walk(n.left, p + "L"); walk(n.right, p + "R"); } })(root, "");
        for (const [p, v] of paths) (want[Math.max(...paths.filter(([q]) => q.startsWith(p)).map(([q]) => q.length - p.length))] ??= []).push(v);
        const sorted = (rounds) => JSON.stringify(rounds.map((r) => [...r].sort((a, b) => a - b)));
        return sorted(want) === sorted(answer);
      },
    },
    scenes: [task, peel, counts, heights],
    compare: {
      nLabel: "broj čvorova", race: [10, 30, 100, 1000],
      layouts: [["random", "nasumičan oblik"], ["balanced", "uravnoteženo"], ["chain", "lanac"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, a svaki poziv dobija drugačije stablo. Skidanje listova stablo usput i oslobodi, pa je i kod druga dva oslobađanje deo vremena. Zadatak dozvoljava do 100 čvorova; 1.000 je tu da se vidi kuda raste.",
      verdictTitle: "Izabrano: visina čvora od dna",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 100) / 100 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const other = { peel: "skidanje", child_counts: "brojači" }, kinds = { random: "nasumično", balanced: "uravnoteženo", chain: "lanac" };
        const r = at("random", 100), b = at("balanced", 100), c = at("chain", 100), far = at("chain", 1000);
        const loses = Object.keys(kinds).flatMap((k) => bench[k].flatMap((o) => Object.keys(other).filter((s) => o[s] < o.heights * 0.97).map((s) => `${other[s]}, ${kinds[k]}, n = ${num(o.n)}: ${t(o[s])} prema ${t(o.heights)}`)));
        return `<p>Jedan obilazak, O(n) za svaki oblik stabla, i samo O(h) dodatne memorije. Za 100 čvorova nasumičnog oblika traje ${t(r.heights)}, od čega je samo oslobađanje stabla oko ${t(r.release)}.</p>
        <ul><li><b>Zašto ne skidanje krug po krug:</b> vreme zavisi od oblika. Za 100 čvorova je odnos ${x(b.peel, b.heights)} na uravnoteženom stablu, ${x(r.peel, r.heights)} na nasumičnom i ${x(c.peel, c.heights)} na lancu. Na lancu od 1.000 čvorova je ${x(far.peel, far.heights)}, i dalje raste. Uz to uništi stablo.</li>
        <li><b>Zašto ne brojači dece:</b> ista složenost, ali četiri pomoćna niza i još jedna veza ka svakom čvoru. Odnosi za 100 čvorova su ${x(b.child_counts, b.heights)}, ${x(r.child_counts, r.heights)} i ${x(c.child_counts, c.heights)}. Uzimaju se kad je stablo preduboko za rekurziju.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? loses.join("; ") : "ni na jednoj merenoj veličini nije više od 3 % sporije od drugih"}.</li></ul>`;
      },
      article: [
        ["Dva pitanja za isti odgovor", `
          <table><thead><tr><th>rešenje</th><th>pita se</th><th>čvor se čita</th><th>stablo posle</th></tr></thead><tbody>
          <tr><td>skidanje krug po krug</td><td>ko je sada list?</td><td>u svakom krugu dok ne otpadne</td><td>uništeno</td></tr>
          <tr><td>brojači dece</td><td>ko je upravo ostao bez dece?</td><td>jednom, a posle samo broj uz njega</td><td>isto</td></tr>
          <tr><td>visina od dna</td><td>u kom krugu ovaj čvor otpada?</td><td>jednom</td><td>isto</td></tr></tbody></table>`],
        ["Kad je doslovno skidanje sasvim dobro", `
          <p>Na potpuno popunjenom stablu svaki krug skine oko polovinu preostalih, pa se ukupno pročita oko 2n čvorova. Uz to se čvor oslobađa odmah čim je pročitan, dok je još u brzoj memoriji. Zato je tu izjednačeno sa izabranim, a ponegde i malo brže. Izabrano je bolje zato što mu vreme ne zavisi od oblika.</p>`],
        ["Gde se krugovi koriste", `
          <p>Krug je skup poslova koji mogu da rade istovremeno: sve u krugu 0 ne čeka nikoga, a krug 1 čeka samo krug 0. Tako se pravi raspored za paralelno prevođenje programa, ili za brisanje foldera u kom prvo mora da nestane sadržaj. Broj krugova je najmanji mogući broj koraka, koliko god radnika bilo.</p>
          <p>Kad posao može da ima više nadređenih, to više nije stablo, i tada ostaju brojači, dakle ${concept("kanov-algoritam", "Kanov algoritam")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Visine, pa sortiranje.</b> Zapišu se parovi (visina, vrednost) i urede po visini. Isti obilazak, uz O(n log n) koje nije potrebno, jer su visine mali brojevi i odmah mogu da budu indeks.</li>
          <li><b>Spisak po nivoima, čitan unazad.</b> Visine se računaju bez rekurzije, od kraja spiska. Ista memorija kao kod brojača; prikazano je u <a href="../leetcode_0110_balanced_tree/index.html#unazad">zadatku 110</a>.</li>
          <li><b>Visina uz rastavljanje stabla.</b> Isti obilazak kao izabrani, ali uzima decu iz čvora pomoću ${code("take")}, pa se čvor oslobodi čim se obradi. U probnom merenju je bio nešto brži od izabranog, ali uništi stablo kao i skidanje.</li></ul>`],
      ],
    },
  });
})();
