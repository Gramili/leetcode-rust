// Binary Tree Longest Consecutive Sequence: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const show = (v) => String(v).replace("-", "−");
  const chain = (xs) => xs.map((x) => show(x.val)).join(" → ");

  // ---------- stablo i račun ----------
  const MAX_NODES = 11, MAX_LEVELS = 5, SIZE = 38, PLACE = { x: 380, y: 34, dx: 62, dy: 52 }, ROW = 300, H = 400;
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const preorder = (n) => (n ? [n, ...preorder(n.left), ...preorder(n.right)] : []);
  const postorder = (n) => (n ? [...postorder(n.left), ...postorder(n.right), n] : []);
  const children = (n) => [n.left, n.right].filter(Boolean);
  const parents = (root) => { const up = {}; for (const n of preorder(root)) for (const c of children(n)) up[c.id] = n; return up; };
  /** Najduži niz koji počinje u čvoru, kao spisak čvorova; kad su strane jednake, leva. */
  const longestFrom = (n) => { const next = children(n).filter((c) => c.val === n.val + 1).map(longestFrom); return [n, ...(next.sort((a, b) => b.length - a.length)[0] ?? [])]; };
  const longest = (root) => preorder(root).map(longestFrom).reduce((a, b) => (b.length > a.length ? b : a));
  const paint = (list, state, base = {}) => { const out = { ...base }; for (const n of list) out[n.id] = state; return out; };

  // ---------- crtanje ----------
  /**
   * Stablo, a ispod svakog čvora polje sa njegovim brojem. f.look i f.edge su boje čvora i grane ka roditelju,
   * f.num brojevi u redu, f.cell boje polja, f.note natpis na dnu.
   */
  function draw(f, { root }) {
    const at = tree.place(root, PLACE), all = tree.inorder(root);
    return [
      ...tree.marks(root, { ...PLACE, size: SIZE, look: (n) => ({ state: f.look?.[n.id] ?? "idle", edge: f.edge?.[n.id] ?? "idle" }) }),
      mark.text("row", 380, ROW - 10, f.row ?? "dužina niza, ispod svakog čvora", { anchor: "middle", cls: "label", size: 14 }),
      ...all.map((n) => mark.cell(`v${n.id}`, at.get(n.id).x - 24, ROW, 48, 32, f.num?.[n.id] ?? "", { size: 16, state: f.num?.[n.id] == null ? "ghost" : f.cell?.[n.id] ?? "seen" })),
      mark.text("note", 380, 364, f.note ?? "", { anchor: "middle", cls: "strong", size: 15 }),
      mark.text("best", 380, 388, f.best ? `najduži do sada: ${f.best}` : "", { anchor: "middle", size: 14 }),
    ];
  }
  const last = (root, num, more) => { const win = longest(root); return { answer: win.length, num, look: paint(win, "found", paint(preorder(root), "dim")), edge: paint(win.slice(1), "found", paint(preorder(root), "dim")), note: `odgovor: ${win.length}`, ...more }; };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Niz ide samo naniže, i raste tačno za jedan", height: H,
    lead: "Dato je binarno stablo. Treba naći najduži put od roditelja ka detetu na kome je svaka sledeća vrednost <b>tačno za jedan veća</b>, i vratiti koliko čvorova ima. Put sme da počne i da se završi bilo gde.",
    frames({ root }) {
      const f = [], all = preorder(root), up = parents(root), n = all.length, win = longest(root);
      const good = all.filter((x) => up[x.id]?.val + 1 === x.val), bad = all.filter((x) => up[x.id] && up[x.id].val + 1 !== x.val);
      f.push({ note: nodes(n), say: `Stablo ima ${nodes(n)}. ${n === 1 ? "Jedan čvor je već niz, dužine 1." : "Vrednosti nisu ni po kakvom pravilu: ovo nije stablo pretrage, i iste smeju da se jave više puta."}` });
      if (n > 1) f.push({ edge: paint(good, "active", paint(bad, "dim")), note: `grane koje rastu za 1: ${good.length} od ${n - 1}`, say: good.length ? `Pogledaj svaku granu posebno. Dobra je samo ako je dete tačno za jedan veće od roditelja. Takvih je ${good.length}, a ostale prekidaju svaki niz koji bi preko njih prešao.` : "Nijedno dete nije tačno za jedan veće od svog roditelja. Svaka grana prekida niz." });
      if (n > 1) f.push({ edge: paint(good, "active", paint(bad, "dim")), look: paint(all.filter((x) => !up[x.id] || bad.includes(x)), "compare"), note: "ovde niz može da počne", say: `Ako nastavlja roditelja, čvor nije početak najdužeg niza, jer bi se niz mogao produžiti naviše. Počeci su zato samo koren i deca ispod prekinute grane: ${nodes(all.filter((x) => !up[x.id] || bad.includes(x)).length)}.` });
      const fork = all.find((x) => children(x).length === 2 && children(x).every((c) => good.includes(c)));
      if (fork) f.push({ edge: paint(children(fork), "active", paint(all, "dim")), look: paint([fork, ...children(fork)], "active", paint(all, "dim")), note: "dva kraka se ne sabiraju", say: `Zamka je račvanje. Od ${show(fork.val)} se može i levo i desno, ali put ide samo naniže. ${show(fork.left.val)} → ${show(fork.val)} → ${show(fork.right.val)} bi se prvo peo, pa silazio. Bira se jedna strana, bolja.` });
      f.push(last(root, {}, { say: `Najduži je ${win.length === 1 ? `bilo koji čvor sam za sebe` : chain(win)}, pa je odgovor <b>${win.length}</b>. ${win.length > 1 && win[0] !== root ? "Koren u njemu ne učestvuje." : ""}` }));
      return f;
    },
    draw,
    article: [
      ["Šta se traži", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>[1, null, 3, 2, 4, null, null, null, 5]  ->  3   (3, 4, 5)
[2, null, 3, 2, null, 1]                 ->  2   (2, 3)</pre>
        <p>U drugom primeru postoji i 3, 2, 1, ali taj niz opada, pa se ne računa. Dužina se meri u čvorovima, a ne u granama.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 1 do 3 · 10<sup>4</sup>, dakle stablo nije prazno i odgovor je bar 1.</li>
        <li>Vrednosti su od −3 · 10<sup>4</sup> do 3 · 10<sup>4</sup>, i smeju da se ponavljaju.</li>
        <li>Oblik je bilo kakav, pa i lanac dubine 30.000.</li></ul>`],
      ["Ključno zapažanje", `
        <p>Da li se niz nastavlja zavisi samo od <b>jedne grane</b>: od roditelja i deteta. Ko zna dužinu niza koji se završava u roditelju, odmah zna i dužinu za dete: za jedan veća, ili ponovo 1. Isto važi i obrnuto, od deteta ka roditelju. Zato je dovoljan jedan ${concept("obilazak-stabla", "obilazak")}.</p>`],
      ["Zamke", `
        <ul><li><b>Zbir dva kraka.</b> To bi bio put koji se penje pa silazi. Takav je zadatak 549, a ovde nije dozvoljen.</li>
        <li><b>„Uzastopno“ je tačno za jedan.</b> Ni jednaka vrednost ni skok za dva ne nastavljaju niz.</li>
        <li><b>Prekid ne znači kraj traženja.</b> Ispod prekinute grane može da bude još duži niz.</li>
        <li><b>Odgovor nije onaj iz korena.</b> Najduži niz može da počne bilo gde.</li></ul>`],
      ["Srodni zadaci", `
        <p>Isto pitanje nad nizom, gde redosled nije bitan, je ${problem("0128", "longest_consecutive", "", "Longest Consecutive Sequence")}. Put kroz stablo koji sme i da se penje je ${problem("0124", "max_path_sum", "", "Binary Tree Maximum Path Sum")}.</p>`],
    ],
  };

  // ---------- 1. od svakog čvora ----------
  const every = {
    id: "od_svakog", tab: "1. Od svakog čvora", name: "Od svakog čvora iznova", file: "from_every_node", title: "Kreni iz svakog čvora i silazi dok raste", height: H, technique: ["Brute force"],
    time: "O(n · h)", space: "O(h)",
    lead: "Definicija prevedena u kod: za svaki čvor izmeri najduži niz koji počinje baš u njemu, i uzmi najveći broj.",
    pro: "Funkcija <code>run</code> je tačno ono što piše u zadatku, pa se lako proveri", con: "Isti deo niza se meri iznova za svaki njegov početak",
    why: [["Prednost", "Kad su nizovi kratki, merenje staje odmah i razlika je mala."], ["Mana", "Na lancu u kome sve raste, posao je pola n²."]],
    frames({ root }) {
      const f = [], all = preorder(root), num = {};
      let best = 0, visits = 0, told = false;
      const seen = {};
      f.push({ row: "dužina niza koji počinje u čvoru", note: "kreće se od korena", look: { [root.id]: "active" }, hl: ["best(&root)"], say: "Funkcija <code>best</code> obilazi sve čvorove redom čvor, levo, desno, i za svaki pita funkciju <code>run</code> koliko dugačak niz tu počinje." });
      for (const x of all) {
        const inside = [], stopped = [];
        const run = (n, wanted) => { if (!n) return 0; visits++; if (n.val !== wanted) { stopped.push(n); return 0; } inside.push(n); seen[n.id] = (seen[n.id] ?? 0) + 1; return 1 + Math.max(run(n.left, wanted + 1), run(n.right, wanted + 1)); };
        const got = run(x, x.val), again = inside.length > 1 && inside.slice(1), repeated = seen[x.id] > 1;
        num[x.id] = got; best = Math.max(best, got);
        f.push({ row: "dužina niza koji počinje u čvoru", num: { ...num }, cell: { [x.id]: "active" }, look: paint(inside, "active", paint(stopped, "compare")), edge: paint(again || [], "active"), best, note: `od ${show(x.val)}: ${got}`, hl: ["run(spot, node.val)", ...(got > 1 ? ["1 + run(&node.left, wanted + 1).max(run(&node.right, wanted + 1))"] : [])],
          say: `Od ${show(x.val)} ${got === 1 ? (stopped.length ? `niz ne ide dalje: ${stopped.map((s) => show(s.val)).join(" i ")} nije ${show(x.val + 1)}.` : "nema kuda, jer je to list.") : `se stiže do dužine ${got}: ${chain(longestFrom(x))}.${stopped.length ? ` ${stopped.length === 1 ? "Provereno je i dete koje ne nastavlja" : "Proverena su i deca koja ne nastavljaju"}.` : ""}`}${repeated && !told ? ` Ovaj čvor je već pregledan, kao deo niza svog roditelja, i sada se sve ispod njega meri <b>ponovo</b>.` : ""}` });
        if (repeated) told = true;
      }
      f.push(last(root, num, { row: "dužina niza koji počinje u čvoru", hl: ["best(&root)"], say: `Najveći broj je <b>${best}</b>. Funkcija ${code("run")} je čvorove pogledala ${visits} ${plural(visits, "put", "puta", "puta")}, a ima ih ${all.length}.` }));
      return f;
    },
    draw,
    article: [
      ["Ideja", `<p>Najduži niz negde počinje. Ako se proba svaki početak, najbolji sigurno neće promaći. To je ${concept("gruba-sila", "gruba sila")}: tačnost je očigledna, a cena se plaća ponavljanjem.</p>`],
      ["Kako radi", `<p>Dve ${concept("rekurzija", "rekurzije")} su jedna u drugoj. ${code("best")} poseti svaki čvor kao početak. ${code("run")} od tog početka silazi dok god vrednost odgovara traženoj, i od dve strane uzima dužu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · h)</b>: čvor može da bude pregledan po jednom za svakog pretka od kog do njega vodi neprekinut niz, i još jednom za sebe. Na lancu 1, 2, 3, ..., n to je n + (n − 1) + ... + 1, dakle oko 450 miliona pregleda za 30.000 čvorova.</p>
        <p><b>Memorija, O(h)</b> za otvorene pozive.</p>`],
      ["Kada je ipak u redu", `<p>Kad su vrednosti nasumične, skoro svaki ${code("run")} stane posle dece. Ukupan broj pregleda je tada najviše oko dva po čvoru, pa je vreme u praksi linearno. Najgori slučaj time ne nestaje, samo se ne vidi u testu sa nasumičnim brojevima.</p>`],
      ["Kako da ne ponavlja", `<p>Dovoljno je preskočiti početke koji nastavljaju svog roditelja, jer od njih ne može da krene najduži niz. Svaki čvor bi tada pripadao samo jednom merenju. To je već rešenje „od roditelja ka deci“, samo zapisano u dve funkcije umesto u jednoj.</p>`],
      ["Detalji u Rustu", `<p>${code(".max(...)")} se nadovezuje na poziv i vraća veći od dva broja. Obe strane se uvek izračunaju, a to je ovde i potrebno. Vidi ${concept("min-max", "min i max")}.</p>`],
    ],
  };

  // ---------- 2. od dece ka roditelju ----------
  const bottomUp = {
    id: "od_dece", tab: "2. Od dece ka roditelju", name: "Od dece ka roditelju", file: "bottom_up", title: "Dete javlja koliko njegov niz vredi roditelju", height: H, technique: ["Bottom-up tree recursion"],
    time: "O(n)", space: "O(h)",
    lead: "Svaki čvor prvo sačeka oba deteta. Dete vrati dužinu svog niza ako može da nastavi roditelja, a inače nulu. Čvor uzme bolju stranu i doda sebe.",
    pro: "Svaki čvor se pregleda jednom, i broj uz njega ima isto značenje kao u prvom rešenju", con: "Rekurzija do pune dubine, sa više podataka po pozivu nego u obrnutom smeru",
    why: [["Prednost", "Isti oblik rešava i teže varijante, gde put sme da skrene u čvoru."], ["Mana", "Od tri linearna rešenja ovde je u merenju najsporije."]],
    frames({ root }) {
      const f = [], num = {}, up = parents(root), doneList = [];
      let best = 0, toldCut = false;
      const useful = (c, x) => (c && c.val === x.val + 1 ? num[c.id] : 0);
      f.push({ row: "dužina niza koji počinje u čvoru", note: "prvo se silazi do listova", look: { [postorder(root)[0].id]: "active" }, hl: ["useful(&root, 0, &mut best);"], say: `Ništa se ne računa pri silasku. Prvi gotov čvor je ${show(postorder(root)[0].val)}, jer ispod njega nema nikoga na koga bi čekao.` });
      for (const x of postorder(root)) {
        const l = useful(x.left, x), r = useful(x.right, x), here = 1 + Math.max(l, r), dad = up[x.id], goes = dad && x.val === dad.val + 1;
        num[x.id] = here; best = Math.max(best, here);
        const used = Math.max(l, r) ? (l >= r ? x.left : x.right) : null;
        f.push({ row: "dužina niza koji počinje u čvoru", num: { ...num }, cell: { [x.id]: "active", ...(used ? { [used.id]: "compare" } : {}) }, look: { ...paint(doneList, "seen"), [x.id]: "active", ...paint(children(x), "compare") }, edge: used ? { [used.id]: "active" } : {}, best, note: `1 + max(${l}, ${r}) = ${here}`,
          hl: ["let here = 1 + left.max(right);", "if node.val == parent + 1 { here } else { 0 }"],
          say: `${children(x).length === 0 ? `${show(x.val)} je list, pa je njegov niz dužine 1.` : `${show(x.val)} je od dece dobio ${l} i ${r}.${l && r ? " Oba nastavljaju, ali se uzima samo veći, jer put ne može na dve strane." : ""} Njegov niz ima dužinu ${here}.`} ${!dad ? "Roditelja nema, pa se ovim završava." : goes ? `Roditelj je ${show(dad.val)}, tačno za jedan manji, pa mu se javlja ${here}.` : `Roditelj je ${show(dad.val)}, i niz se tu prekida: javlja se 0.${toldCut || here < 2 ? "" : ` Dužina ${here} time nije izgubljena, jer je već upisana u ${code("best")}.`}`}` });
        if (dad && !goes && here > 1) toldCut = true;
        doneList.push(x);
      }
      f.push(last(root, num, { row: "dužina niza koji počinje u čvoru", hl: ["*best = here.max(*best);"], say: `Najveća upisana dužina je <b>${best}</b>. Brojevi u redu su isti kao u prvom rešenju, ali je svaki izračunat jednom, od gotovih brojeva dece.` }));
      return f;
    },
    draw,
    article: [
      ["Ideja", `<p>Prvo rešenje za svaki čvor iznova silazi, iako je dete taj posao već uradilo za sebe. Ako se deca obrade <b>pre</b> roditelja, njihov rezultat može da se iskoristi. To je ${concept("od-dece-ka-roditelju", "rekurzija od dece ka roditelju")}.</p>`],
      ["Dva različita broja", `
        <p>Čvor ima dva rezultata i ne smeju da se pomešaju. Dužina ${code("here")} je najduži niz koji <b>počinje</b> u njemu, i ona ide u ${code("best")}. Povratna vrednost je ono što od toga <b>vredi roditelju</b>: ili cela dužina, ili nula.</p>
        <p>Isti raspored ima i ${problem("0124", "max_path_sum", "", "124")}, gde se roditelju javlja najbolji krak, a u rezultat ulazi put kroz čvor.</p>`],
      ["Zašto je tačno", `<p>Za list je dužina 1. Za ostale, niz koji počinje u čvoru je sam čvor, ili čvor i najduži niz koji počinje u detetu većem za jedan. Oba broja dece su do tada tačna, pa je tačan i veći od njih plus jedan. Svaki čvor je negde početak, pa je najveći upisan broj odgovor.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, svaki čvor jednom. <b>Memorija, O(h)</b>. Na lancu od 30.000 čvorova je u izmerenom prevodu sa ${code("--release")} trebalo oko 1,4 MB stack-a, a bez optimizacija oko 6 MB, više nego što nova nit u Rustu dobija.</p>`],
      ["Zamke", `
        <ul><li><b>Upis samo kad se niz nastavlja.</b> Ako se ${code("best")} menja tek kod roditelja, izgubi se niz iznad kog je prekid.</li>
        <li><b>left + right.</b> To broji put koji se penje i silazi.</li></ul>`],
      ["Detalji u Rustu", `<p>${code("best")} je ${code("&mut i32")} koji svi pozivi dopunjuju, svaki u svom trenutku. Vrednost roditelja se predaje kao broj, jer dete svog roditelja ne može da pogleda: veze vode samo naniže. Vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</p>`],
    ],
  };

  // ---------- zajedničko za dva rešenja od roditelja ka deci ----------
  /** Dužina niza koji se u čvoru završava. */
  const ending = (x, up, num) => (up[x.id] && up[x.id].val + 1 === x.val ? num[up[x.id].id] + 1 : 1);

  // ---------- 3. od roditelja ka deci ----------
  const topDown = {
    id: "od_roditelja", tab: "3. Od roditelja ka deci", name: "Od roditelja ka deci", file: "top_down", title: "Dužina se nosi naniže", height: H, technique: ["Depth-first search"],
    time: "O(n)", space: "O(h)",
    lead: "Čvor od roditelja dobije njegovu vrednost i dužinu niza koji se u njemu završava. Ako je tačno za jedan veći, dodaje jedan. Ako nije, počinje od 1.",
    pro: "Najkraći kod sa vremenom O(n); ništa ne čeka na povratku", con: "Rekurzija do pune dubine stabla",
    why: [["Prednost", "Odluka se donosi odmah pri ulasku u čvor. Za plitko stablo ovo je razuman izbor."], ["Mana", "Na lancu otvara 30.000 poziva, i u merenju je tu primetno sporije od petlje."]],
    frames({ root }) {
      const f = [], num = {}, up = parents(root), past = [];
      let best = 0, told = false;
      f.push({ row: "dužina niza koji se završava u čvoru", note: "od „roditelja“ stiže dužina 0", look: { [root.id]: "active" }, hl: ["walk(&root, 0, 0, &mut best);"], say: "Koren nema roditelja, pa mu se predaje dužina 0. Šta god da u njemu piše, njegov niz će imati dužinu 1." });
      for (const x of preorder(root)) {
        const dad = up[x.id], got = ending(x, up, num), was = best;
        num[x.id] = got; best = Math.max(best, got);
        f.push({ row: "dužina niza koji se završava u čvoru", num: { ...num }, cell: { [x.id]: "active", ...(dad ? { [dad.id]: "compare" } : {}) }, look: { ...paint(past, "seen"), [x.id]: "active", ...(dad ? { [dad.id]: "compare" } : {}) }, edge: dad ? { [x.id]: got > 1 ? "active" : "compare" } : {}, best, note: dad ? `${show(dad.val)} → ${show(x.val)}: dužina ${got}` : `koren ${show(x.val)}: dužina ${got}`,
          hl: ["if node.val == parent + 1 {", "*best = length.max(*best);"],
          say: !dad ? `Koren ${show(x.val)} počinje prvi niz, dužine 1.` : got > 1 ? `${show(x.val)} je za jedan veći od ${show(dad.val)}, pa je ${num[dad.id]} + 1 = ${got}.${got > was ? " To je novi najduži." : ""}` : `${show(x.val)} ne nastavlja ${show(dad.val)}, jer bi moralo da piše ${show(dad.val + 1)}. Niz počinje ispočetka, od 1.${told ? "" : " Ono što je bilo iznad ostaje sačuvano u <code>best</code>."}` });
        if (dad && got === 1) told = true;
        past.push(x);
      }
      f.push(last(root, num, { row: "dužina niza koji se završava u čvoru", hl: ["*best = length.max(*best);"], say: `Odgovor je <b>${best}</b>, najveći broj u redu. Brojevi su drugačiji nego u prva dva rešenja: ovde kažu gde se niz <b>završava</b>, a ne gde počinje. Najveći je isti.` }));
      return f;
    },
    draw,
    article: [
      ["Ideja", `<p>Niz se čita naniže, pa je prirodno i dužinu nositi naniže. Pri ulasku u čvor sve što treba je već poznato: vrednost roditelja i dužina do njega. Obilazak je ${concept("pretraga-u-dubinu", "pretraga u dubinu")}, sa dva broja uz svaki poziv.</p>`],
      ["Zašto je tačno", `<p>Do svakog čvora vodi samo jedan put odozgo. Zato je i niz koji se u njemu završava jedinstven: roditeljev niz produžen za jedan, ili samo on. Najduži niz u stablu se u nekom čvoru završava, i tada je upisan u ${code("best")}.</p>`],
      ["Razlika u odnosu na prethodno rešenje", `
        <table><thead><tr><th></th><th>od dece</th><th>od roditelja</th></tr></thead><tbody>
        <tr><td>broj uz čvor</td><td>niz koji tu počinje</td><td>niz koji se tu završava</td></tr>
        <tr><td>kada se zna</td><td>pri povratku</td><td>pri ulasku</td></tr>
        <tr><td>bira li između strana</td><td>da, veću</td><td>ne, svaka dobija istu dužinu</td></tr></tbody></table>
        <p>Pošto se račvanje ovde i ne pojavljuje u računu, ne može se ni pogrešiti sabiranjem dva kraka.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>. <b>Memorija, O(h)</b>: na lancu od 30.000 čvorova je u izmerenom prevodu sa ${code("--release")} trebalo oko 0,9 MB stack-a, a bez optimizacija oko 5 MB.</p>`],
      ["Zamke", `
        <ul><li><b>Početna vrednost za koren.</b> Sa dužinom 1 umesto 0, koren jednak 1 bi dobio dužinu 2, jer se 0 predaje kao vrednost roditelja. Sa dužinom 0 oba ishoda daju 1.</li>
        <li><b>Zajednička promenljiva za dužinu.</b> Dužina mora da se predaje, a ne da se čuva na jednom mestu. Inače bi desna strana nastavila broj iz leve.</li></ul>`],
      ["Detalji u Rustu", `<p>Red ${code("let length = if ...")} pravi novu promenljivu istog imena. Stara, roditeljeva dužina od tog reda više nije dostupna, pa ne može ni greškom da se upotrebi.</p>`],
    ],
  };

  // ---------- 4. sopstveni stek ----------
  const ownStack = {
    id: "petlja", tab: "4. Petlja i stek", name: "Petlja i stek", file: "own_stack", best: true, title: "Silazi u petlji, a na stek samo desno dete", height: H, technique: ["Depth-first search", "Tree traversal"],
    time: "O(n)", space: "O(h)",
    lead: "Isto računanje kao od roditelja ka deci, ali bez poziva. Petlja silazi stalno dalje, a na stek ide desno dete, i to samo kad postoji i levo.",
    pro: "Dubina nije opasnost, a na lancu stek ostaje prazan", con: "Za vrlo mala stabla je prvo zauzimanje steka vidljiv deo posla",
    why: [["Zašto ovo", "Isto O(n) kao rekurzija, u merenju brže od nje čim stablo nije sićušno, i radi za svaku dubinu."], ["Kada ne", "Kad su stabla mala i plitka: tada je rekurzija kraća, a nekad i brža."]],
    frames({ root }) {
      const f = [], num = {}, up = parents(root), past = [], stack = [], n = preorder(root).length;
      let best = 0, x = root, most = 0, pushes = 0, told = false;
      const onStack = () => (stack.length ? `na steku: ${stack.map((s) => show(s.val)).join(", ")}` : "stek je prazan");
      f.push({ row: "dužina niza koji se završava u čvoru", note: onStack(), look: { [root.id]: "active" }, hl: ["let mut spot = root.map(|node| (node, 0, 0));"], say: "Promenljiva <code>spot</code> je sledeći čvor, uz vrednost kojom bi nastavio niz i dosadašnju dužinu. Kreće se od korena, sa dužinom 0." });
      while (x) {
        const dad = up[x.id], got = ending(x, up, num);
        num[x.id] = got; best = Math.max(best, got);
        let next, hl, tail;
        if (x.left && x.right) {
          stack.push(x.right); pushes++; next = x.left; hl = "stack.push((right.clone(), next, length));";
          tail = `Ima oba deteta: desno, ${show(x.right.val)}, čeka na steku, a silazi se levo.${pushes === 1 ? " Uz njega na steku stoje i dva broja, jer se do ovog čvora više ne vraća." : ""}`;
        } else if (x.left || x.right) { next = x.left ?? x.right; hl = "Some((only, next, length))"; tail = `Ima samo ${x.left ? "levo" : "desno"} dete, pa se nastavlja pravo na njega${told ? "" : ", bez steka"}.`; told = true; }
        else { next = stack.pop(); hl = "(None, None) => stack.pop(),"; tail = next ? `List, pa se sa steka skida ${show(next.val)}. Njegov roditelj je ${show(up[next.id].val)}, sa dužinom ${num[up[next.id].id]}.` : "List, a stek je prazan: nema više čvorova."; }
        most = Math.max(most, stack.length);
        f.push({ row: "dužina niza koji se završava u čvoru", num: { ...num }, cell: { [x.id]: "active" }, look: { ...paint(past, "seen"), ...paint(stack, "compare"), [x.id]: "active" }, edge: dad ? { [x.id]: got > 1 ? "active" : "compare" } : {}, best, note: onStack(), hl: ["if node.val == wanted {", hl],
          say: `${!dad ? `${show(x.val)} je koren, dužina 1.` : got > 1 ? `${show(x.val)} je baš ono što se tražilo, pa je dužina ${got}.` : `Tražilo se ${show(dad.val + 1)}, a piše ${show(x.val)}: ponovo od 1.`} ${tail}` });
        past.push(x); x = next;
      }
      f.push(last(root, num, { row: "dužina niza koji se završava u čvoru", hl: ["best = best.max(length);"], say: `Odgovor je <b>${best}</b>. Od ${nodes(n)} je na stek ${plural(pushes, "stavljen", "stavljena", "stavljeno")} ${pushes}, a istovremeno ih je čekalo najviše ${most}.` }));
      return f;
    },
    draw,
    article: [
      ["Ideja", `<p>Rekurzija od roditelja ka deci na povratku ne radi ništa. Zato ne mora ni da pamti put nazad: dovoljno je zapamtiti šta još nije obiđeno. To su desna deca čvorova u kojima se skrenulo levo, i samo ona idu na ${concept("stek", "stek")}.</p>`],
      ["Zašto je tačno", `<p>Svaki čvor se dodeli promenljivoj ${code("spot")} tačno jednom: odmah posle roditelja, ili kasnije, sa steka. U oba slučaja uz njega stižu vrednost koja bi nastavila niz i dužina kod roditelja, dakle isto što bi dobio kao argumente poziva. Zato su i brojevi isti.</p>`],
      ["Zašto je brže", `
        <p>Običan sopstveni stek bi stavio i skinuo svaki čvor. Ovde na njega idu samo desna deca koja imaju levog suseda, a to je manje od polovine čvorova. U lancu nema nijednog, pa je ceo posao jedna petlja.</p>
        <p>Rekurzija za svaki čvor, pa i za svako prazno mesto, otvori poziv i zatvori ga. Zato je razlika najveća baš na lancu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>. <b>Memorija, O(h)</b>, i to na heap-u: na steku čeka najviše jedan čvor po nivou. Zato lanac od 30.000 čvorova prolazi i u niti čiji je stack samo 64 KB, i to je u testu.</p>
        <p>Dubina ostaje problem negde drugde: kad se stablo oslobađa, čvorovi se u Rustu brišu rekurzivno. Vidi ${concept("drop", "Drop")}.</p>`],
      ["Zamke", `
        <ul><li><b>Samo čvor na steku.</b> Kad se skine, roditelj više nije pri ruci. Zato uz njega moraju da stoje i vrednost i dužina.</li>
        <li><b>Dužina kao zajednička promenljiva.</b> Posle skidanja sa steka važi dužina iz trenutka stavljanja, a ne ona sa kraja leve grane.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("(Some(only), None) | (None, Some(only))")}: dva oblika dele jednu granu ako u oba nastaje ista promenljiva istog tipa. Vidi ${concept("match", "match")}.</li>
        <li>${code("clone()")} pravi još jednog vlasnika čvora, a ne kopiju. Potreban je jer pogled u roditelja prestaje na kraju kruga, a dete mora da ga nadživi.</li>
        <li>${code("while let Some((node, wanted, length)) = spot")} u istom redu proveri da li ima sledećeg i raspakuje sva tri podatka. Vidi ${concept("while-let", "while let")}.</li></ul>`],
    ],
  };

  LC.start({
    number: 298, title: "Binary Tree Longest Consecutive Sequence", difficulty: "Srednje", url: "https://leetcode.com/problems/binary-tree-longest-consecutive-sequence/", strict: true,
    meta: {
      date: "2026-12-25",
      card: "stablo",
      summary: "Najduži put od roditelja ka detetu na kome je svaka sledeća vrednost tačno za jedan veća.",
      topics: ["Binary tree", "Depth-first search", "Recursion"],
      techniques: ["Bottom-up tree recursion", "Brute force", "Depth-first search", "Recursion", "Tree traversal"],
      structures: ["Binary tree", "Stack"],
      rust: ["borrow and borrow_mut", "clone", "let else", "match", "push and pop", "Rc and RefCell", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 50 }],
      presets: [
        { label: "Najduži niz nije iz korena", values: { t: "3, 4, 1, 5, 5, 2, 0, null, null, null, null, 3, null, null, null, null, 4" } },
        { label: "LeetCode 1", values: { t: "1, null, 3, 2, 4, null, null, null, 5" } },
        { label: "LeetCode 2: opadanje se ne računa", values: { t: "2, null, 3, 2, null, 1" } },
        { label: "Sve raste", values: { t: "1, 2, 2, 3, 3, 3, 3" } },
        { label: "Preko nule", values: { t: "-2, -1, null, null, 0, 1, 5" } },
        { label: "Sve isto", values: { t: "7, 7, 7, 7" } },
        { label: "Jedan čvor", values: { t: "1" } },
      ],
      parse(v) {
        let root;
        try { root = tree.parse(v.t); } catch (e) { throw new Error(`stablo: ${LC.esc(e.message)}.`); }
        const all = preorder(root);
        if (!all.length) throw new Error("stablo: treba bar jedan čvor.");
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((x) => x.val < -999 || x.val > 9999)) throw new Error("stablo: za prikaz su vrednosti od −999 do 9999.");
        for (const x of all) x.val = x.val || 0;
        return { root };
      },
      random(rnd) {
        const grow = (n, room, from) => {
          if (!n) return null;
          const half = 2 ** (room - 1) - 1, lo = Math.max(0, n - 1 - half), hi = Math.min(n - 1, half), left = lo + Math.floor(rnd() * (hi - lo + 1));
          const val = rnd() < 0.65 ? from + 1 : Math.floor(rnd() * 9) - 3;
          return { val, left: grow(left, room - 1, val), right: grow(n - 1 - left, room - 1, val) };
        };
        return { root: tree.parse(tree.format(grow(1 + Math.floor(rnd() * MAX_NODES), MAX_LEVELS, 0))) };
      },
      /** Nezavisno od scena: svi putevi od korena, i najduži rep svakog koji raste za jedan. */
      valid({ root }, a) {
        let best = 0;
        const go = (n, path) => { if (!n) return; const p = [...path, n.val]; let k = 1; while (k < p.length && p[p.length - k] - p[p.length - k - 1] === 1) k++; best = Math.max(best, k); go(n.left, p); go(n.right, p); };
        go(root, []);
        return a === best;
      },
    },
    scenes: [task, every, bottomUp, topDown, ownStack],
    compare: {
      nLabel: "broj čvorova",
      layouts: [["random", "nasumične vrednosti"], ["runs", "dugi nizovi"], ["rising", "lanac, sve raste"], ["chain", "lanac, nasumične"]],
      race: [10, 100, 1000],
      benchNote: "Vreme je za jedan poziv. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, i svaki poziv dobija drugo stablo. Pravljenje i oslobađanje stabla se ne mere. „Dugi nizovi“ znači da dete u devet od deset slučajeva nastavlja roditelja. Prvo rešenje nije mereno na rastućem lancu od 10.000 i 30.000 čvorova, jer je tamo kvadratno.",
      verdictTitle: "Izabrano: petlja i stek",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { from_every_node: "od svakog čvora", bottom_up: "od dece", top_down: "od roditelja" }, kinds = { random: "nasumične vrednosti", runs: "dugi nizovi", rising: "lanac, sve raste", chain: "lanac, nasumične" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((o) => Object.keys(names).filter((k) => o[k] != null && o[k] < o.own_stack * 0.97).map((k) => `${kinds[l]}, n = ${num(o.n)}, ${names[k]}: ${t(o[k])} prema ${t(o.own_stack)}`)));
        const N = 30000, r = at("random", N), c = at("rising", N), q = at("rising", 1000);
        return `<p>Tri rešenja imaju vreme O(n) i memoriju O(h), pa odlučuje merenje. Za ${num(N)} čvorova nasumičnog oblika petlji treba ${t(r.own_stack)}, rekurziji od roditelja ${t(r.top_down)}, a rekurziji od dece ${t(r.bottom_up)}.</p>
        <ul><li><b>Lanac:</b> tu je razlika najveća, ${t(c.own_stack)} prema ${t(c.top_down)}, odnosno ${x(c.top_down, c.own_stack)} puta. Stek ostaje prazan, a rekurzija otvara poziv po čvoru.</li>
        <li><b>Zašto ne od svakog čvora:</b> na rastućem lancu od 1.000 čvorova treba mu ${t(q.from_every_node)}, prema ${t(q.own_stack)}. To je ${x(q.from_every_node, q.own_stack)} puta više, i odnos raste sa n.</li>
        <li><b>Dubina:</b> petlja ne zavisi od veličine stack-a niti.</li>
        <li><b>Gde izabrano gubi za više od 3 %:</b> ${loses.length ? `${loses.join("; ")}.${loses.every((s) => s.includes("n = 10,")) ? " Kod tako malog stabla je zauzimanje memorije za stek vidljiv deo celog posla." : ""}` : "ni na jednom merenom rasporedu i veličini."}</li></ul>`;
      },
      article: [
        ["Ko šta računa", `
          <table><thead><tr><th>rešenje</th><th>broj uz čvor</th><th>koliko puta se čvor gleda</th><th>gde stoji put</th></tr></thead><tbody>
          <tr><td>od svakog čvora</td><td>niz koji tu počinje</td><td>po jednom za svaki početak iznad</td><td>stack programa</td></tr>
          <tr><td>od dece</td><td>niz koji tu počinje</td><td>jednom</td><td>stack programa</td></tr>
          <tr><td>od roditelja</td><td>niz koji se tu završava</td><td>jednom</td><td>stack programa</td></tr>
          <tr><td>petlja i stek</td><td>niz koji se tu završava</td><td>jednom</td><td>${code("Vec")}, samo skretanja</td></tr></tbody></table>`],
        ["Kada koji smer", `
          <p>Pitanje je odakle dolazi podatak koji čvoru treba. Ako ga zna roditelj (dužina dosadašnjeg niza, dubina, granice), nosi se naniže i lako se pretvara u petlju. Ako ga znaju deca (visina, zbir, najbolji krak), mora da se čeka povratak.</p>
          <p>Ovaj zadatak može oba, jer niz ima dva kraja. Zato je dobar za poređenje, a zato i smer koji ne čeka povratak prolazi bolje.</p>`],
        ["U stvarnom programu", `
          <p>Isti oblik ima svako pitanje o najdužem neprekinutom lancu u hijerarhiji: koliko nivoa zaredom ima isto pravo pristupa, koliko je najduži niz uzastopnih verzija u stablu izmena. Menja se samo uslov između roditelja i deteta.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Obilazak po nivoima.</b> Red umesto steka, sa istim podacima uz čvor. Svaki čvor prolazi kroz red, i u njemu stoji ceo nivo, pa memorija više nije O(h).</li>
          <li><b>Samo od početaka nizova.</b> Prvo rešenje bez ponavljanja. Svodi se na treće.</li>
          <li><b>${concept("morisov-obilazak", "Morisov obilazak")}.</b> Bez steka, ali stablo privremeno menja, a dužinu niza pri povratku kroz nit nema odakle da uzme.</li></ul>`],
      ],
    },
  });
})();
