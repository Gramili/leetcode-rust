// Largest BST Subtree: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const nodesOf = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const readsOf = (n) => `${n} ${plural(n, "čitanje", "čitanja", "čitanja")}`;
  const show = (v) => String(v).replace("-", "−");
  const verdict = (k) => `Odgovor je <b>${k}</b>.`;

  // ---------- račun ----------
  const MAX_NODES = 12, MAX_LEVELS = 5, SIZE = 36, PLACE = { y: 60, dy: 54, dx: 48 };
  const kids = (n) => [n.left, n.right].filter(Boolean);
  const listOf = (n) => (n ? [n, ...listOf(n.left), ...listOf(n.right)] : []);
  const ids = (list) => list.map((n) => n.id);
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  /** Prvi čvor koji je na pogrešnoj strani nekog svog pretka u podstablu n: { top, bad, side }, ili null. */
  function clash(n) {
    for (const top of listOf(n)) for (const side of ["left", "right"]) {
      const bad = listOf(top[side]).find((x) => (side === "left" ? x.val >= top.val : x.val <= top.val));
      if (bad) return { top, bad, side };
    }
    return null;
  }
  const isBst = (n) => !clash(n);
  /** Prvo po redu obilaska čvor, levo, desno, među najvećima. */
  const winner = (root) => listOf(root).filter(isBst).reduce((a, b) => (a && listOf(a).length >= listOf(b).length ? a : b), null);

  // ---------- crtanje ----------
  const head = (t) => mark.text("head", W / 2, 20, t, { anchor: "middle", cls: "label", size: 15 });
  const line = (key, y, t, strong) => (t ? [mark.text(key, W / 2, y, t, { anchor: "middle", cls: strong ? "strong" : "label", size: 15 })] : []);
  /** Stablo; `tags` su natpisi uz čvor, sa strane na kojoj nema veze ka roditelju. */
  function drawTree(root, f) {
    const spots = tree.place(root, PLACE), tags = [];
    for (const [id, t] of Object.entries(f.tags ?? {})) {
      const s = spots.get(+id), left = spots.get(s.parent)?.node.left?.id === +id;
      tags.push(mark.text(`h${id}`, s.x + (left ? -1 : 1) * (SIZE / 2 + 3), s.y - 9, String(t), { anchor: left ? "end" : "start", cls: "strong", size: 13 }));
    }
    const state = (id) => (f.at === id ? "active" : f.bad?.includes(id) ? "compare" : f.good?.includes(id) ? "found" : f.seen?.includes(id) ? "seen" : f.dim?.includes(id) ? "dim" : "idle");
    return [...tree.marks(root, { ...PLACE, size: SIZE, look: (n) => ({ text: show(n.val), size: show(n.val).length > 3 ? 12 : 16, state: state(n.id) }) }), ...tags, ...(root ? [] : [mark.text("none", W / 2, 130, "prazno stablo", { anchor: "middle", cls: "label", size: 15 })])];
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najveća grana koja je stablo pretrage", height: 345,
    lead: "Podstablo čine čvor i <b>svi</b> njegovi potomci. Među podstablima koja su stabla pretrage nađi ono sa najviše čvorova, i vrati koliko ih ima.",
    frames({ root }) {
      const f = [], all = listOf(root), best = winner(root);
      if (!root) { f.push({ head: "nijedan čvor", say: "Stablo sme da bude i prazno." }, { head: "0", done: true, answer: 0, say: `Nema čvorova, pa nema ni podstabala. ${verdict(0)}` }); return f; }
      f.push({ head: `${nodesOf(all.length)}, i isto toliko podstabala`, say: `Svaki čvor je vrh tačno jednog podstabla. Stablo pretrage je ono u kom za <b>svaki</b> čvor važi: sve levo je manje od njega, a sve desno veće.` });
      const leaves = all.filter((n) => !kids(n).length);
      f.push({ head: `listova: ${leaves.length}`, good: ids(leaves), line: "list je uvek stablo pretrage", say: `List nema decu, pa nema šta da prekrši. Zato je za stablo koje nije prazno odgovor bar 1.` });
      const c = clash(root), sly = all.find((n) => !isBst(n) && kids(n).every(isBst) && !(n.left && n.left.val >= n.val) && !(n.right && n.right.val <= n.val)), broken = sly ?? all.find((n) => !isBst(n) && kids(n).every(isBst));
      if (broken) {
        const k = clash(broken), direct = kids(broken).includes(k.bad);
        f.push({ head: `podstablo čvora ${show(broken.val)}`, at: broken.id, bad: [k.bad.id], seen: ids(listOf(broken)), line: `${show(k.bad.val)} je ${k.side === "left" ? "levo" : "desno"} od ${show(broken.val)}, a ${k.bad.val === broken.val ? "jednako mu je" : k.side === "left" ? "veće je" : "manje je"}`,
          say: direct ? `Podstablo čvora ${show(broken.val)} nije stablo pretrage: ${k.side === "left" ? "levo" : "desno"} dete ${show(k.bad.val)} je na pogrešnoj strani.${k.bad.val === broken.val ? " Jednake vrednosti nisu dozvoljene ni na jednoj strani." : ""} Ono ispod njega može i dalje da bude u redu.` : `Zamka: ${kids(broken).length > 1 ? "oba deteta čvora" : "dete čvora"} ${show(broken.val)} ${kids(broken).length > 1 ? "su" : "je"} na pravoj strani, i ${kids(broken).length > 1 ? "oba podstabla su" : "podstablo ispod je"} za sebe u redu. Ipak celo nije, zbog ${show(k.bad.val)} koje stoji dublje. Nije dovoljno porediti čvor sa decom.` });
      }
      const tops = all.filter(isBst);
      if (c) f.push({ head: `u redu: ${tops.length} od ${all.length}`, good: ids(tops), tags: Object.fromEntries(tops.map((n) => [n.id, listOf(n).length])), line: "broj uz čvor je veličina njegovog podstabla", say: `Obojeni su vrhovi podstabala koja ispunjavaju pravilo, i uz svaki piše koliko čvorova ima. Traži se najveći od tih brojeva.` });
      f.push({ head: String(listOf(best).length), done: true, good: ids(listOf(best)), dim: ids(all), answer: listOf(best).length, line: c ? `najveće ima vrh ${show(best.val)}` : "celo stablo je u redu", say: `${c ? `Najveće podstablo koje ispunjava pravilo ima vrh ${show(best.val)}.` : "Pravilo važi za svaki čvor, pa je najveće podstablo celo stablo."} ${verdict(listOf(best).length)}` });
      return f;
    },
    draw: (f, { root }) => [head(f.head), ...drawTree(root, f), ...line("line", 330, f.line)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Stablo kao celina ne mora da bude ${concept("binarno-stablo-pretrage", "stablo pretrage")}, ali neka njegova podstabla jesu, bar listovi. Traži se broj čvorova najvećeg takvog.</p>
        <pre>[10, 5, 15, 1, 8, null, 7]   ->  3
[4, 2, 7, 2, 3, 5, null, 2, null, null, null, null, null, 1]   ->  2</pre>
        <p>U prvom primeru je to čvor 5 sa decom 1 i 8. Koren ne može, jer desno od 15 stoji 7.</p>`],
      ["Šta je podstablo", `
        <p>Čvor sa <b>svim</b> potomcima, do dna. Ne može da se uzme gornji deo, a pokvaren donji da se izostavi. Zato svakom čvoru pripada tačno jedno podstablo, i kandidata je n, a ne mnogo više.</p>`],
      ["Tri zamke", `
        <ul><li><b>Poređenje samo sa decom.</b> Vrednost dublje u stablu mora da se slaže sa svakim svojim pretkom, a ne samo sa roditeljem. O tome je ceo zadatak <a href="../leetcode_0098_validate_bst/index.html#zadatak">98</a>.</li>
        <li><b>Jednake vrednosti.</b> Smeju da se pojave u ulazu, ali stablo pretrage ih ne sme imati: poređenja su stroga.</li>
        <li><b>Rani izlaz.</b> Kad levo nije u redu, zna se da ni čvor nije. Desna strana se ipak mora pregledati, jer najveće može da bude baš tamo.</li></ul>`],
      ["Kad jedno nije u redu, nisu ni ona iznad", `
        <p>Par vrednosti koje su na pogrešnim stranama ostaje pogrešan i u svakom većem podstablu koje ga sadrži. Zato je dovoljno da loša vest ide naviše. Obrnuto, sve unutar ispravnog podstabla je takođe ispravno, ali manje, pa ga ne treba tražiti.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 10.000, dakle stablo sme da bude prazno.</li>
        <li>Vrednosti su od −10.000 do 10.000.</li>
        <li>Oblik je bilo kakav, pa i lanac dubok 10.000.</li>
        <li>Dodatno pitanje traži vreme O(n).</li></ul>`],
    ],
  };

  // ---------- 1. od vrha ----------
  const topDown = {
    id: "od_vrha", tab: "1. Od vrha", name: "Provera od vrha", file: "top_down", technique: ["Brute force"], title: "Pitaj za celo, pa za sve manje", height: 345,
    time: "O(n · h)", space: "O(h)",
    lead: "Za čvor se proveri celo podstablo, sa granicama kao u zadatku 98. Ako je u redu, to je najveće na toj grani. Ako nije, isto pitanje ide deci. Broj uz čvor kaže koliko je puta pročitan.",
    pro: "Ako je celo stablo ispravno, gotovo je posle jedne provere", con: "Greška duboko u stablu se otkriva iznova za svakog pretka",
    why: [["Prednost", "Provera je ista kao u zadatku 98, i ništa novo ne treba smisliti."], ["Mana", "Lanac sa jednim pogrešnim listom na dnu se čita kvadratno mnogo puta."]],
    frames({ root }) {
      const f = [], times = {}, good = [];
      let reads = 0, told = false;
      const snap = (o) => f.push({ head: `čitanja u proverama: ${reads}`, good: [...good], tags: Object.fromEntries(Object.entries(times).map(([id, n]) => [id, `${n}×`])), ...o });
      snap({ hl: ["largest(&root)"], say: root ? "Kreće se od korena, jer je njegovo podstablo najveće moguće. Ako ono prođe, ništa drugo ne treba ni gledati." : "Koren je prazan, pa je odgovor odmah poznat." });
      const largest = (n) => {
        if (!n) return 0;
        const read = [];
        let why = "";
        const size = (x, low, high) => {
          if (!x) return 0;
          read.push(x);
          if (x.val <= low || x.val >= high) { why = x.val <= low ? `mora da bude veće od ${show(low)}` : `mora da bude manje od ${show(high)}`; return null; }
          const l = size(x.left, low, x.val); if (l == null) return null;
          const r = size(x.right, x.val, high); return r == null ? null : l + r + 1;
        };
        const got = size(n, -Infinity, Infinity), again = read.some((x) => times[x.id]), odd = got == null ? read.at(-1) : null;
        for (const x of read) { times[x.id] = (times[x.id] ?? 0) + 1; reads++; }
        if (got != null) good.push(...ids(listOf(n)));
        snap({ at: n.id, bad: odd ? [odd.id] : [], seen: ids(read), line: got == null ? `${show(odd.val)} ${why}` : `u redu, čvorova: ${got}`, hl: [got == null ? "largest(&node.left).max(largest(&node.right))" : "return size;"],
          say: `${kids(n).length ? `Podstablo čvora ${show(n.val)}` : `List ${show(n.val)}`}: ${got == null ? `posle ${read.length === 1 ? "jednog čitanja" : `${read.length} čitanja`} se stiglo do ${show(odd.val)}, a ono ${why}. Provera staje, i isto pitanje ide deci.` : `${readsOf(read.length)}, i sve je u granicama. Ovde ima ${nodesOf(got)}${kids(n).length ? ", a ono ispod je sigurno manje i ne gleda se" : ""}.`}${again && !told ? " Neki od ovih čvorova su već čitani u prethodnoj proveri, ali se od nje ništa nije sačuvalo." : ""}` });
        if (again) told = true;
        return got ?? Math.max(largest(n.left), largest(n.right));
      };
      const answer = largest(root), best = winner(root);
      snap({ done: true, answer, good: best ? ids(listOf(best)) : [], dim: ids(listOf(root)), line: String(answer), hl: ["fn largest(spot: &Tree) -> i32 {"], say: `${root ? `Za ${nodesOf(listOf(root).length)} ${plural(reads, "je bilo potrebno", "su bila potrebna", "je bilo potrebno")} ${readsOf(reads)}. ` : ""}${verdict(answer)}` });
      return f;
    },
    draw: (f, { root }) => [head(f.head), ...drawTree(root, f), ...line("line", 330, f.line, f.done)],
    article: [
      ["Ideja", `
        <p>Dve funkcije. ${code("size_within")} proverava jedno podstablo i broji mu čvorove. ${code("largest")} bira šta se proverava: prvo celo, a ako ne prođe, levo i desno posebno.</p>
        <p>Provera nosi granice naniže, kao ${`<a href="../leetcode_0098_validate_bst/index.html#granice">izabrano rešenje zadatka 98</a>`}: levo od čvora je njegova vrednost gornja granica, a desno donja.</p>`],
      ["Zašto se sme stati na prvom ispravnom", `
        <p>Sve ispod čvora je deo njegovog podstabla, dakle ima manje čvorova. Ako je celo u redu, ništa na toj grani ne može da bude veće.</p>`],
      ["Gde se posao ponavlja", `
        <p>Provera za čvor pročita i njegovu decu, i njihovu decu. Kad padne, deca kreću ispočetka. Čvor na dubini d može da bude pročitan d + 1 put.</p>
        <p>Koliko se zaista ponavlja zavisi od toga gde je greška. Kad je blizu vrha, provere padaju brzo. Kad je na dnu, svaka stigne do kraja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · h)</b>, gde je h visina. Najgori je lanac u kom je pogrešan samo najdublji čvor: 10.000 + 9.999 + … + 1, oko 50 miliona čitanja. Najbolji je kad je celo stablo ispravno: svaki čvor jednom.</p>
        <p><b>Memorija, O(h)</b> za otvorene pozive.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Option<i32>")} spaja dva odgovora, „nije u redu“ i „u redu je, i ima toliko čvorova“. ${concept("operator-upitnik", "Upitnik")} prosledi ${code("None")} do vrha, i usput preskoči ostatak provere.</li>
        <li>Preskakanje je ovde ispravno, jer ${code("size_within")} samo odgovara na pitanje. Najbolji se ne traži u njoj, nego u ${code("largest")}, a ona obilazi obe strane.</li>
        <li>${concept("min-max", "i32::MIN i i32::MAX")} znače „bez granice“. To sme, jer su vrednosti najviše 10.000. U zadatku 98 ne bi smelo.</li></ul>`],
    ],
  };

  // ---------- 2. od dece ----------
  const range = (r) => (r === null ? "nije u redu" : r.size ? `od ${show(r.min)} do ${show(r.max)}, ${nodesOf(r.size)}` : "prazno");
  const bottomUp = {
    id: "od_dece", tab: "2. Od dece ka roditelju", name: "Od dece ka roditelju", file: "bottom_up", technique: ["Bottom-up tree recursion"], title: "Najmanja, najveća i broj čvorova", height: 372,
    time: "O(n)", space: "O(h)",
    lead: "Svako podstablo javi roditelju tri broja: najmanju vrednost, najveću vrednost i koliko čvorova ima. Ili javi da nije stablo pretrage. Uz čvor na slici stoji broj čvorova, ili „ne“.",
    pro: "Svaki čvor se čita jednom, a isti oblik radi za mnoga pitanja o podstablima", con: "Tri broja idu naviše kroz svaki poziv",
    why: [["Prednost", "Dva poređenja po čvoru zamenjuju pregled celog podstabla."], ["Mana", "Prazno mesto traži posebne vrednosti, a upitnik na pogrešnom mestu preskoči desnu stranu."]],
    frames({ root }) {
      const f = [], tags = {}, good = [], bad = [], open = [], all = listOf(root);
      let best = 0, told = { both: false, range: false };
      const snap = (o) => f.push({ head: `best = ${best}`, tags: { ...tags }, good: [...good], bad: [...bad], seen: [...open], ...o });
      snap({ hl: ["check(&root, &mut best);"], say: root ? "Kreće se od korena, ali on prvo pita levo, pa ono svoje levo, i tako do dna. Prvi odgovor zato daje čvor na kraju tog puta." : `Koren je prazan. Prazno javi da ima nula čvorova, i ${code("best")} ostaje nula.` });
      const go = (n) => {
        if (!n) return { min: Infinity, max: -Infinity, size: 0 };
        open.push(n.id);
        const left = go(n.left);
        if (left === null && n.right) { snap({ at: n.id, line: "levo: nije u redu", hl: ["let right = check(&node.right, best);"], say: `Levo od ${show(n.val)} nije u redu, pa ni ${show(n.val)} neće biti. ${told.both ? "Desno se ipak pita." : "<b>Desno se ipak pita</b>, jer najveće može da bude tamo."}` }); told.both = true; }
        const right = go(n.right);
        open.pop();
        const row = `levo: ${range(left)}   |   desno: ${range(right)}`, leaf = !kids(n).length;
        let out = null, say, hl;
        if (left === null || right === null) { say = `Čvor ${show(n.val)}: ${left === null && right === null ? "nijedna strana nije" : `${left === null ? "leva" : "desna"} strana nije`} stablo pretrage, pa nije ni celo.`; hl = left === null ? "let (left_min, left_max, left_size) = left?;" : "let (right_min, right_max, right_size) = right?;"; }
        else if (left.max >= n.val || right.min <= n.val) { const l = left.max >= n.val; say = `Čvor ${show(n.val)}: ${l ? `najveće levo je ${show(left.max)}, a mora da bude manje` : `najmanje desno je ${show(right.min)}, a mora da bude veće`} od ${show(n.val)}. Nije u redu${kids(n).length > 1 ? ", iako su obe strane za sebe ispravne" : ""}.`; hl = "if left_max >= node.val || right_min <= node.val {"; }
        else {
          out = { min: Math.min(left.min, n.val), max: Math.max(right.max, n.val), size: left.size + right.size + 1 };
          const grew = out.size > best; best = Math.max(best, out.size);
          say = leaf ? `List ${show(n.val)}: obe strane su prazne, pa nema šta da smeta. ${told.range ? `Javlja 1 čvor.` : `Javlja da je i najmanja i najveća vrednost ${show(n.val)}, i da ima 1 čvor.`}` : `Čvor ${show(n.val)}: ${[n.left && `najveće levo, ${show(left.max)}, je manje`, n.right && `najmanje desno, ${show(right.min)}, je veće`].filter(Boolean).join(", a ")}. ${told.wide ? "" : "Time je provereno i sve ostalo ispod. "}Javlja ${range(out)}${grew ? ", i to je najviše do sada" : ""}.`;
          if (leaf) told.range = true; else told.wide = true;
          hl = "*best = size.max(*best);";
        }
        (out ? good : bad).push(n.id);
        tags[n.id] = out ? out.size : "ne";
        snap({ at: n.id, line: row, hl: [hl], say });
        return out;
      };
      go(root);
      const top = winner(root);
      snap({ done: true, answer: best, good: top ? ids(listOf(top)) : [], bad: [], dim: ids(all), line: String(best), hl: ["pub fn largest_bst_subtree"], say: `${root ? `Svaki od ${all.length} ${plural(all.length, "čvora", "čvora", "čvorova")} je pročitan jednom. ` : ""}${verdict(best)}` });
      return f;
    },
    draw: (f, { root }) => [head(f.head), ...drawTree(root, f), ...line("line", 345, f.line, f.done)],
    article: [
      ["Ideja", `
        <p>Čvor treba da zna da li je <b>sve</b> levo manje od njega. Za to ne mora da vidi sve levo, dovoljna mu je najveća vrednost odatle. Isto tako mu je od desnog dovoljna najmanja. To su podaci koje deca mogu da pripreme, pa se koristi tehnika ${concept("od-dece-ka-roditelju", "od dece ka roditelju")}.</p>`],
      ["Šta dete vraća", `
        <table><thead><tr><th>podatak</th><th>kome treba</th></tr></thead><tbody>
        <tr><td>najveća vrednost</td><td>roditelju, ako je ovo njegovo levo dete</td></tr>
        <tr><td>najmanja vrednost</td><td>roditelju, ako je ovo njegovo desno dete</td></tr>
        <tr><td>broj čvorova</td><td>za veličinu roditelja</td></tr>
        <tr><td>da li je u redu</td><td>ako nije, ostalo nikome ne treba: zato ${code("None")}</td></tr></tbody></table>
        <p>Dete ne zna sa koje strane visi, pa vraća i najmanju i najveću.</p>`],
      ["Zašto je tačno", `
        <p>Neka su oba podstabla stabla pretrage. Ako je najveća leva manja od čvora, manje su i sve ostale leve. Isto važi desno. To je cela definicija za ovaj čvor, a za ostale su je proverila deca.</p>`],
      ["Prazno mesto", `
        <p>U praznom podstablu nema ni najmanje ni najveće vrednosti. Zato vraća obrnute krajeve: najmanja je ${code("i32::MAX")}, a najveća ${code("i32::MIN")}. Poređenja tada uvek prođu, a ${code("min")} i ${code("max")} uzmu vrednost samog čvora. Poseban slučaj za list nije potreban.</p>
        <p>Nula umesto toga bi radila dok su vrednosti pozitivne, a pogrešila čim se pojavi negativna.</p>`],
      ["Zamka: upitnik odmah iza poziva", `
        <p>Primamljivo je napisati ${code("let (…) = check(&node.left, best)?;")}. Kad levo nije u redu, upitnik izađe iz funkcije pre nego što se desno uopšte pozove, i sve ispravno na toj strani ostane neprebrojano. Program se prevodi, i na LeetCode primerima radi tačno.</p>
        <p>Zato su oba poziva u svojim redovima, a upitnik tek posle njih. Ista zamka, sa ${code("&&")}, opisana je u zadatku <a href="../leetcode_0250_count_univalue_subtrees/index.html#od_dece">250</a>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: jedan poziv po čvoru, sa dva poređenja. <b>Memorija, O(h)</b> za otvorene pozive.</p>`],
    ],
  };

  // ---------- 3. rastući deo ----------
  const run = {
    id: "rastuci_deo", tab: "3. Rastući deo", name: "Rastući deo obilaska", file: "rising_run", best: true, technique: ["Tree traversal"], title: "Podstablo je uzastopan deo niza", height: 412,
    time: "O(n)", space: "O(h)",
    lead: "Redom levo, čvor, desno, svako podstablo zauzme uzastopan deo niza vrednosti. Ono je stablo pretrage tačno onda kad taj deo <b>raste od početka do kraja</b>. Niz na slici se u kodu ne čuva.",
    pro: "Ništa se ne vraća roditelju, i prazno mesto nema svoje vrednosti; po čvoru je dovoljno jedno poređenje sa prethodnom vrednošću", con: "Oslanja se na redosled obilaska, pa se ne prenosi na pitanja koja nisu o uređenosti",
    why: [["Zašto je izabrano", "Najbolja složenost, a roditelju se ništa ne vraća, pa je po čvoru manje posla nego kad se tri broja nose naviše."], ["Ključ", "Kad se podstablo završi, poslednja pročitana vrednost je i poslednja u njegovom delu niza."]],
    frames({ root }) {
      const f = [], order = tree.inorder(root), good = [], bad = [], tags = {};
      let count = 0, last = -Infinity, start = 0, best = 0, told = {};
      const snap = (o) => f.push({ head: `pročitano: ${count}   |   best = ${best}`, count, start, good: [...good], bad: [...bad], tags: { ...tags }, ...o });
      snap({ hl: root ? ["visit(root, &mut walk);"] : ["if let Some(root) = &root {"], say: root ? `Obilazak ide redom levo, čvor, desno. Ispod stabla su mesta za ${order.length} ${plural(order.length, "vrednost", "vrednosti", "vrednosti")}, onim redom kojim će biti pročitane.` : "Stablo je prazno, i nema šta da se pročita." });
      const visit = (n) => {
        if (!n) return;
        const first = count;
        visit(n.left);
        const at = count, grows = n.val > last, before = last;
        if (!grows) start = count;
        last = n.val; count++;
        const readSay = at === 0 ? `Prva pročitana vrednost je ${show(n.val)}, na mestu 0. Tu počinje i prvi rastući deo.` : grows ? `Pročitano je ${show(n.val)}, veće od ${show(before)}. Rast od mesta ${start} se nastavlja.` : `Pročitano je ${show(n.val)}, a pre njega ${show(before)}. <b>Rast je prekinut</b>, i nov deo počinje na mestu ${at}.`;
        const leaf = !n.right && first === at;
        const line2 = () => `rast traje od mesta ${start}`;
        if (!leaf) { snap({ at: n.id, cur: at, line: line2(), hl: [grows ? "walk.count += 1;" : "walk.run_start = walk.count;"], say: readSay }); visit(n.right); }
        const ok = start <= first, size = count - first;
        const grew = ok && size > best;
        if (ok) best = Math.max(best, size);
        (ok ? good : bad).push(n.id); tags[n.id] = ok ? size : "ne";
        snap({ at: n.id, cur: leaf ? at : undefined, part: [first, count - 1], ok, line: `rast traje od mesta ${start}, a podstablo počinje na mestu ${first}`, hl: ok ? ["walk.best = walk.best.max(walk.count - first);"] : ["if walk.run_start <= first {"],
          say: leaf ? `${readSay} To je list, jedno polje, a ono uvek raste.` : `Podstablo čvora ${show(n.val)} je gotovo, i zauzima mesta od ${first} do ${count - 1}. ${ok ? `Rast traje još od mesta ${start}, dakle kroz ceo taj deo. ${told.ok ? "Ima" : "Zato je to stablo pretrage, i ima"} ${nodesOf(size)}${grew ? ", najviše do sada" : ""}.` : `Rast je počeo tek na mestu ${start}, pa ${told.no ? "ni ovaj deo ne raste ceo" : "ovaj deo ima bar jedan pad i nije stablo pretrage"}.`}` });
        if (!leaf) told[ok ? "ok" : "no"] = true;
      };
      visit(root);
      const top = winner(root);
      let part;
      if (top) { const own = listOf(top), at = order.map((n, i) => (own.includes(n) ? i : -1)).filter((i) => i >= 0); part = [at[0], at.at(-1)]; }
      snap({ done: true, answer: best, good: top ? ids(listOf(top)) : [], bad: [], dim: ids(listOf(root)), part, ok: true, line: String(best), hl: ["pub fn largest_bst_subtree"], say: `${root ? "Svaka vrednost je pročitana jednom, i poređena samo sa prethodnom. " : ""}${verdict(best)}` });
      return f;
    },
    draw(f, { root }) {
      const order = tree.inorder(root), n = order.length, X = (i) => (W - n * 52 + 4) / 2 + i * 52, inPart = (i) => f.part && i >= f.part[0] && i <= f.part[1];
      return [head(f.head), ...drawTree(root, f),
        ...order.map((x, i) => mark.cell("v" + i, X(i), 322, 48, 34, i < f.count ? show(x.val) : "", { size: show(x.val).length > 3 ? 13 : 16, sub: String(i), state: i >= f.count ? "ghost" : i === f.cur ? "active" : inPart(i) ? (f.ok ? "found" : "compare") : i >= f.start && !f.done ? "seen" : "dim" })),
        ...line("line", 400, f.line, f.done)];
    },
    article: [
      ["Ideja", `
        <p>${concept("obilazak-stabla", "Obilazak")} levo, čvor, desno prođe celo jedno podstablo pre nego što izađe iz njega. Zato su vrednosti svakog podstabla jedna do druge u nizu, bez tuđih između.</p>
        <p>Za ceo niz se zna: stablo je stablo pretrage tačno onda kad niz strogo raste. Isto važi za svako podstablo i njegov deo. Pitanje „koje je najveće podstablo pretrage“ postaje „koji deo koji pripada nekom čvoru raste ceo“.</p>`],
      ["Zašto je dovoljan jedan broj", `
        <p>Da li deo od mesta a do mesta b raste? Dovoljno je znati gde je poslednji pad pre b. Ako je pre početka ili baš na početku dela, unutra ga nema.</p>
        <p>U trenutku kad se podstablo završi, poslednja pročitana vrednost je baš poslednja u njegovom delu. Zato je ${code("run_start")}, koji se stalno održava, tačno ono što treba. Niz ne mora da se čuva, jer se unazad nikad ne gleda.</p>`],
      ["Zašto je tačno", `
        <p>Ako je ${code("run_start <= first")}, od mesta ${code("first")} do tekućeg svaka vrednost je veća od prethodne, dakle deo raste, i podstablo je stablo pretrage. Ako nije, na mestu ${code("run_start")} je vrednost koja nije veća od one ispred, a obe su u ovom podstablu, jer je ${code("run_start > first")}. Dakle nije.</p>
        <p>Pad na samom početku dela ne smeta: vrednost ispred njega pripada nekom drugom podstablu.</p>`],
      ["Zamke", `
        <ul><li><b>Najduži rastući deo nije odgovor.</b> On može da počne usred jednog podstabla i završi se usred drugog. Zato se proverava samo na izlasku iz čvora, i samo za njegov deo.</li>
        <li><b>Jednake vrednosti prekidaju rast.</b> Poređenje je ${code("<=")}, jer dva ista broja ne smeju da budu u stablu pretrage.</li>
        <li><b>Gde se pamti početak.</b> ${code("first")} mora da se uzme <b>pre</b> obilaska leve strane. Posle njega bi to bilo mesto samog čvora.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svaki čvor jednom, i jedno poređenje sa prethodnom vrednošću. <b>Memorija, O(h)</b> za otvorene pozive; svaki pamti samo gde njegov deo počinje.</p>
        <p>Lanac od 10.000 čvorova otvori 10.000 poziva. Testovi to puštaju na niti sa 32 MB, jer su bez optimizacija okviri poziva veliki.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("visit")} dobija čvor, a ne ${code("Option")}. Praznih mesta ima za jedno više nego čvorova, pa bi poziv i za njih više nego udvostručio broj poziva. Isto rešenje sa pozivom i za prazno je u merenju bilo sporije, i na stablu koje je celo u redu je gubilo od provere od vrha.</li>
        <li>Četiri broja koja traju kroz ceo obilazak su u strukturi ${code("Walk")}, pa se prosleđuje jedna pozajmica umesto četiri.</li>
        <li>Pre prve vrednosti je ${code("last")} jednako ${code("i32::MIN")}. Vrednosti su od −10.000, pa je prva uvek veća. Kad bi i ${code("i32::MIN")} bio dozvoljen, trebalo bi ${code("Option<i32>")}. Ovde bi i tada greška bila bezopasna: pad na mestu 0 daje isti ${code("run_start")}, nulu.</li>
        <li>Čvorovi se samo čitaju, pa nema nijednog ${code("clone")}. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 333, title: "Largest BST Subtree", difficulty: "Srednje", url: "https://leetcode.com/problems/largest-bst-subtree/",
    meta: {
      date: "2026-12-25",
      card: "samo vežba: u programima se ne traži najveće podstablo pretrage; ono što se iz njega prenosi, da dete roditelju vrati kratak sažetak umesto da se grana pregleda iznova, već je na kartici stablo",
      summary: "Koliko čvorova ima najveće podstablo binarnog stabla koje je stablo pretrage?",
      topics: ["Binary search tree", "Binary tree", "Recursion"],
      techniques: ["Bottom-up tree recursion", "Brute force", "Depth-first search", "Tree traversal"],
      structures: ["Binary search tree", "Binary tree"],
      rust: ["? operator", "borrow and borrow_mut", "i32::MIN and i32::MAX", "if let", "let else", "Rc and RefCell"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 46 }],
      presets: [
        { label: "Deca na pravoj strani, unuk nije", values: { t: "10, 5, 15, 1, 8, 7, 20, null, null, 6" } },
        { label: "LeetCode 1", values: { t: "10, 5, 15, 1, 8, null, 7" } },
        { label: "LeetCode 2", values: { t: "4, 2, 7, 2, 3, 5, null, 2, null, null, null, null, null, 1" } },
        { label: "Levo ne, najveće je desno", values: { t: "9, 4, 20, 6, null, 15, 30" } },
        { label: "Celo stablo je u redu", values: { t: "8, 4, 12, 2, 6, 10, 14" } },
        { label: "Lanac, pogrešan samo list", values: { t: "1, null, 2, null, 3, null, 4, null, 0" } },
        { label: "Jednake vrednosti", values: { t: "3, 3, 3" } },
        { label: "Prazno stablo", values: { t: "" } },
      ],
      parse(q) {
        let root;
        try { root = tree.parse(q.t.replace(/−/g, "-")); } catch (e) { throw new Error(`stablo: ${LC.esc(e.message)}.`); }
        const all = listOf(root);
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((n) => Math.abs(n.val) > 999)) throw new Error("stablo: za prikaz su vrednosti od −999 do 999.");
        for (const n of all) n.val = n.val || 0;
        return { root };
      },
      /** Oblik je nasumičan, vrednosti kreću od stabla pretrage, pa se neke pokvare. */
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n), spoil = [0, 0.15, 0.4, 1][r(4)], step = [1, 3, 40][r(3)], skip = rnd() * 0.4;
        let room = r(MAX_NODES + 1);
        const root = room ? { depth: 1 } : null, waiting = root ? [root] : [];
        room--;
        for (const n of waiting) for (const side of ["left", "right"]) if (room > 0 && n.depth < MAX_LEVELS && rnd() >= skip) { room--; waiting.push(n[side] = { depth: n.depth + 1 }); }
        tree.inorder(root).forEach((n, i) => { n.val = (rnd() < spoil ? r(12) : i) * step - 2 * step; });
        return { root: tree.parse(tree.format(root)) };
      },
      /** Nezavisno od scena: za svako podstablo spisak vrednosti po redu, pa da li se uređivanjem i izbacivanjem duplikata menja. */
      valid({ root }, answer) {
        let most = 0;
        const values = (n) => { if (!n) return []; const v = [...values(n.left), n.val, ...values(n.right)]; if (String([...new Set(v)].sort((a, b) => a - b)) === String(v)) most = Math.max(most, v.length); return v; };
        values(root);
        return answer === most;
      },
    },
    scenes: [task, topDown, bottomUp, run],
    compare: {
      nLabel: "broj čvorova", race: [10, 100, 1000, 10000],
      layouts: [["random", "nasumične vrednosti"], ["spoiled", "pretrage, 1 % pokvareno"], ["whole", "celo je u redu"], ["chain", "lanac, pogrešan list"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, a svaki poziv dobija drugo stablo. Pravljenje i oslobađanje stabla se ne mere. Oblik je nasumičan, osim kod lanca. „Pokvareno“ znači da je bar jedan čvor, a najviše svaki stoti, dobio nasumičnu vrednost.",
      verdictTitle: "Izabrano: rastući deo obilaska",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 100) / 100 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { top_down: "od vrha", bottom_up: "od dece" }, kinds = { random: "nasumične", spoiled: "1 % pokvareno", whole: "celo u redu", chain: "lanac" };
        const N = 10000, r = at("random", N), s = at("spoiled", N), w = at("whole", N), c = at("chain", N);
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((o) => Object.keys(names).filter((k) => o[k] < o.rising_run * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(o.n)}: ${t(o[k])} prema ${t(o.rising_run)}`)));
        return `<p>Dva rešenja imaju vreme O(n) i memoriju O(h), pa odlučuje merenje. Stablo od ${num(N)} čvorova sa nasumičnim vrednostima traži ${t(r.rising_run)}, a od dece ka roditelju ${t(r.bottom_up)}.</p>
        <ul><li><b>Zašto ne od dece ka roditelju:</b> ista složenost, a njegovo vreme podeljeno izabranim je ${x(r.bottom_up, r.rising_run)} na nasumičnim vrednostima, ${x(s.bottom_up, s.rising_run)} kad je pokvaren svaki stoti čvor, ${x(w.bottom_up, w.rising_run)} kad je sve u redu i ${x(c.bottom_up, c.rising_run)} na lancu. Izabrano ne otvara poziv za prazno mesto; kad se isto uradi i ovde, na lancu se dobije ${t(c.bottom_up_skip)} umesto ${t(c.bottom_up)}, a kad je sve u redu ${t(w.bottom_up_skip)} umesto ${t(w.bottom_up)}.</li>
        <li><b>Zašto ne od vrha:</b> na lancu sa pogrešnim listom traje ${t(c.top_down)} prema ${t(c.rising_run)}, dakle ${x(c.top_down, c.rising_run)} puta duže. Na nasumičnom obliku je odnos samo ${x(s.top_down, s.rising_run)}, jer je takvo stablo plitko.</li>
        <li><b>Kad je celo stablo u redu</b>, provera od vrha je jedan prolaz i ${t(w.top_down)}, prema ${t(w.rising_run)} za izabrano.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}` : "ni na jednoj merenoj veličini nije više od 3 % sporije od drugih"}.</li></ul>`;
      },
      article: [
        ["Kako svako odgovara za jedan čvor", `
          <table><thead><tr><th>rešenje</th><th>šta gleda</th><th>čitanja čvora</th><th>dete vraća</th></tr></thead><tbody>
          <tr><td>od vrha</td><td>celo podstablo, sa granicama</td><td>do jednog po pretku, i jedno za sebe</td><td>broj čvorova ili ${code("None")}</td></tr>
          <tr><td>od dece</td><td>najveću levo i najmanju desno</td><td>jedno</td><td>tri broja ili ${code("None")}</td></tr>
          <tr><td>rastući deo</td><td>gde je poslednji pad</td><td>jedno</td><td>ništa</td></tr></tbody></table>`],
        ["Dva pogleda na isto pravilo", `
          <p>„Najveće levo je manje od čvora, a najmanje desno veće“ i „niz raste“ kažu isto. Najveća vrednost ispravnog levog podstabla je baš ona koja se u obilasku pročita neposredno pre čvora, a najmanja iz desnog odmah posle njega. Rešenje od dece ka roditelju te dve vrednosti nosi naviše kroz povratne vrednosti, a rastući deo ih zatekne jednu do druge.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Pitanje je o redosledu vrednosti:</b> rastući deo, jer obilazak sam poređa šta sa čim treba uporediti.</li>
          <li><b>Pitanje je neko drugo</b>, na primer najveći zbir podstabla ili najveće uravnoteženo: od dece ka roditelju. Tamo se samo zameni šta dete vraća.</li>
          <li><b>Stablo je skoro sigurno ispravno</b>, a proverava se zbog retke greške: od vrha, uz oprez zbog kvadratnog slučaja.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Spisak po nivoima, unazad.</b> Rešenje od dece ka roditelju bez rekurzije: isti tri broja, u nizu umesto u povratnim vrednostima. Vredi kad dubina nije ograničena, a ovde je najviše 10.000. Uzor je u zadatku <a href="../leetcode_0250_count_univalue_subtrees/index.html#unazad">250</a>.</li>
          <li><b>Ceo niz vrednosti, pa provera delova.</b> Treće rešenje sa sačuvanim nizom. Troši O(n) memorije, a niz se posle ne koristi.</li>
          <li><b>Morisov obilazak.</b> Vrednosti bi čitao bez steka, ali izlazak iz podstabla u njemu nije poseban trenutak, pa bi granice delova morale da se računaju drugačije.</li></ul>`],
      ],
    },
  });
})();
