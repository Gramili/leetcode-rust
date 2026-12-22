// Construct Binary Tree from Preorder and Inorder Traversal: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const C = W / 2, MAX_NODES = 11, MAX_LEVELS = 5, STEP = 56, CELL = 48;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;

  // ---------- stablo iz dva zapisa ----------
  const walk = (n, pre = [], ino = []) => { if (n) { pre.push(n.val); walk(n.left, pre, ino); ino.push(n.val); walk(n.right, pre, ino); } return { pre, ino }; };
  const levels = (n) => (n ? 1 + Math.max(levels(n.left), levels(n.right)) : 0);
  /** Samo za proveru ulaza; null znači da ovakva dva zapisa ne pripadaju istom stablu. */
  function join(pre, ino) {
    if (!pre.length) return ino.length ? null : undefined;
    const k = ino.indexOf(pre[0]);
    if (k < 0) return null;
    const left = join(pre.slice(1, k + 1), ino.slice(0, k)), right = join(pre.slice(k + 1), ino.slice(k + 1));
    return left === null || right === null ? null : { val: pre[0], left, right };
  }

  // ---------- zajedničko crtanje ----------
  // Inorder stoji tačno ispod stabla: svaki čvor je iznad svog polja, jer je inorder redosled kolona.
  const TREE = { y: 32, dy: 46, dx: STEP }, SIZE = 34, ROW = { ino: 274, pre: 342, third: 410 };
  const label = (key, y, t) => mark.text("l" + key, C, y, t, { anchor: "middle", cls: "label", size: 14 });
  /** `f.tree` je stanje svakog prikazanog čvora po vrednosti; kog nema, još ne postoji. */
  function drawTree(f, { root }) {
    const all = tree.place(root, TREE), val = new Map([...all.values()].map(({ node }) => [node.id, node.val])), shown = (id) => f.tree[val.get(id)] !== undefined;
    return tree.marks(root, { ...TREE, size: SIZE, look: (n) => ({ state: f.tree[n.val] }) }).filter((m) => { const id = +m.key.slice(1); return shown(id) && (m.key[0] === "n" || shown(all.get(id).parent)); });
  }
  function row(key, y, title, items, look = () => "idle", o = {}) {
    const left = C - (items.length * STEP) / 2 + (STEP - CELL) / 2;
    return [label(key, y - 9, title), ...items.map((v, i) => mark.cell(key + i, left + i * STEP, y, CELL, 32, v, { size: String(v).length > 4 ? 12 : 16, state: look(i), sub: o.sub?.(i) }))];
  }
  /** Treći red: promenljiv broj polja od leve ivice, da se postojeća ne pomeraju. */
  const strip = (title, items, slots) => { const left = C - (slots * STEP) / 2 + (STEP - CELL) / 2; return [label("s", ROW.third - 9, title), ...items.map((v, i) => mark.cell("s" + i, left + i * STEP, ROW.third, CELL, 32, v, { size: String(v).length > 4 ? 12 : 15, state: i === items.length - 1 ? "active" : "compare" }))]; };
  const all = (vals, state) => Object.fromEntries(vals.map((v) => [v, state]));
  const finish = ({ root, pre }) => ({ done: true, tree: all(pre, "found"), answer: tree.format(root) });
  const within = (i, [a, b]) => i >= a && i < b;

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dva zapisa, jedno stablo", height: 400,
    lead: "Data su dva zapisa istog binarnog stabla. <b>Preorder</b> ide redom čvor, levo, desno, a <b>inorder</b> levo, čvor, desno. Sve vrednosti su različite. Napravi stablo od kog su nastali.",
    frames({ pre, ino, root }) {
      const n = pre.length, k = ino.indexOf(pre[0]), f = [], at = { tree: { [pre[0]]: "active" } };
      f.push({ tree: {}, say: `Oba zapisa imaju istih ${n} ${plural(n, "broj", "broja", "brojeva")}, samo u drugom redosledu. Stablo se još ne vidi.` });
      f.push({ ...at, root: true, say: `U preorderu čvor dolazi pre svojih podstabala, pa je prvi broj, ${pre[0]}, <b>koren</b>. Dokle ide levo podstablo, a odakle počinje desno, iz preordera se ne vidi.` });
      f.push({ ...at, root: true, cut: true, say: `To kaže inorder: levo od ${pre[0]} je ${k ? `celo levo podstablo, ${nodes(k)}` : "prazno, pa levog podstabla nema"}, a desno ${n - k - 1 ? `celo desno, ${nodes(n - k - 1)}` : "nema ničega"}.${k && n - k - 1 ? ` Zato u preorderu odmah iza korena prvo ${plural(k, "ide", "idu", "ide")} ${k} ${plural(k, "broj", "broja", "brojeva")} za levo, pa ostatak za desno.` : ""}` });
      if (n > 1) f.push({ ...at, root: true, cut: true, next: true, tree: { ...at.tree, ...(root.left && { [root.left.val]: "compare" }), ...(root.right && { [root.right.val]: "seen" }) }, say: "Svaki deo je opet par zapisa, samo kraćih. Prvi broj svakog dela u preorderu je koren tog podstabla. Isto pitanje se ponavlja dok ima brojeva." });
      f.push({ ...finish({ root, pre }), say: `Stablo je potpuno određeno. Svaki čvor na slici stoji tačno iznad svog broja u inorderu. LeetCode rezultat ispisuje po nivoima: ${code(`[${tree.format(root)}]`)}.` });
      return f;
    },
    draw(f, input) {
      const { pre, ino } = input, k = ino.indexOf(pre[0]);
      const side = (i, left, right) => (f.done ? "found" : !f.cut ? "idle" : within(i, left) ? "compare" : within(i, right) ? "seen" : "idle");
      return [...drawTree(f, input), ...row("i", ROW.ino, "inorder: levo, čvor, desno", ino, (i) => (f.root && i === k && (f.cut || f.done) ? "active" : side(i, [0, k], [k + 1, ino.length]))),
        ...row("p", ROW.pre, "preorder: čvor, levo, desno", pre, (i) => (f.root && i === 0 ? "active" : side(i, [1, k + 1], [k + 1, pre.length])))];
    },
    article: [
      ["Šta se traži", `
        <p>${concept("obilazak-stabla", "Obilazak")} od stabla napravi niz. Ovde treba ići u suprotnom smeru: od dva niza nazad do stabla. Vraća se koren, a LeetCode proverava oblik i vrednosti.</p>
        <p>Prvi primer sa LeetCode-a:</p>
        <pre>preorder = [3, 9, 20, 15, 7]
inorder  = [9, 3, 15, 20, 7]
stablo   = [3, 9, 20, null, null, 15, 7]</pre>`],
      ["Zašto jedan zapis nije dovoljan", `
        <p>Preorder ${code("1, 2")} daju dva različita stabla: ono u kom je 2 levo dete i ono u kom je desno. Prvo ima inorder ${code("2, 1")}, a drugo ${code("1, 2")}. Tek oba zajedno određuju oblik.</p>
        <p>Podela posla je uvek ista: <b>preorder kaže ko je koren, a inorder šta je levo, a šta desno od njega</b>. Opšta pravila, i koji parovi zapisa nisu dovoljni, su na stranici ${concept("stablo-iz-obilazaka", "Stablo iz obilazaka")}.</p>`],
      ["Zašto vrednosti moraju da budu različite", `
        <p>Kad bi se koren pojavio dvaput u inorderu, ne bi se znalo na kom mestu da se seče. Za preorder ${code("1, 1")} i inorder ${code("1, 1")} postoje dva stabla, i oba su ispravna. Zato zadatak garantuje da se nijedna vrednost ne ponavlja.</p>`],
      ["Ključno zapažanje", `
        <p>U preorderu su brojevi poređani baš onim redom kojim se stablo gradi odozgo: koren, pa celo levo, pa celo desno. Ko gradi tim redom, preorder samo <b>čita od početka do kraja</b> i nikad se ne vraća. Jedino što treba saznati jeste <b>kada je podstablo gotovo</b>. Četiri rešenja na to odgovaraju na četiri načina.</p>`],
      ["Zamke", `
        <ul><li><b>Dužina levog dela.</b> Računa se od početka isečka, a ne od početka celog niza.</li>
        <li><b>Prazno podstablo.</b> Ko to ne proveri pre čitanja preordera, uzme koren koji pripada nekom drugom.</li>
        <li><b>Lanac.</b> Stablo može da bude duboko koliko ima čvorova. Tada jednostavno traženje korena postaje skupo, a rekurzija ide 3000 nivoa.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Nizovi su iste dužine, od 1 do 3000.</li>
        <li>Vrednosti su od −3000 do 3000 i sve su različite.</li>
        <li>Nizovi su zaista zapisi istog stabla, pa se neispravan ulaz ne proverava. Ova stranica ga proverava, da bi sopstveni primer imao smisla.</li></ul>
        <p>Isti zadatak, sa postorderom umesto preordera, je <a href="../leetcode_0106_tree_from_inorder_postorder/index.html">106</a>. Tamo koren stoji na kraju, pa se menja smer čitanja.</p>`],
    ],
  };

  // ---------- 1. sečenje ----------
  const split = {
    id: "secenje", tab: "1. Sečenje", name: "Sečenje nizova", file: "split_slices", title: "Nađi koren, preseci oba niza", height: 400,
    time: "O(n²)", space: "O(h)",
    lead: "Prvi u preorderu je koren. Njegovo mesto u inorderu se traži redom, od početka isečka. Na tom mestu se seku oba niza, i za svaku polovinu se postupak ponovi.",
    pro: "Najlakše se izvede iz same definicije zapisa, i ne traži dodatnu memoriju", con: "Za lanac ulevo pregleda ceo ostatak inordera za svaki čvor",
    why: [["Prednost", "Svaki poziv vidi samo svoj deo podataka, pa je teško pogrešiti granice."], ["Mana", "Koliko traje, zavisi od oblika stabla, a najgori slučaj je kvadratni."]],
    frames({ pre, ino, root }) {
      const f = [], made = {};
      let steps = 0, first = true, far = true;
      f.push({ p: [0, pre.length], i: [0, ino.length], tree: {}, steps, hl: ["build(&preorder, &inorder)"], say: "Prvi poziv dobija oba niza cela. Svaki sledeći dobija po jedan isečak iz oba, a ta dva isečka uvek opisuju isto podstablo." });
      const go = (p, i) => {
        if (p[0] >= p[1]) return;
        const val = pre[p[0]], k = ino.indexOf(val), left = k - i[0], right = i[1] - k - 1;
        steps += left + 1;
        made[val] = "active";
        f.push({ p, i, k, at: p[0], tree: { ...made }, steps, hl: [...(first || left > 2 ? ["let left_len = inorder.iter().position(|&x| x == val)?;"] : []), ...(left || right ? ["let (left_pre, right_pre) = rest.split_at(left_len);"] : ["let (&val, rest) = preorder.split_first()?;"])],
          say: first ? `Koren je ${val}. Traži se redom kroz inorder i nalazi posle ${steps} ${plural(steps, "poređenja", "poređenja", "poređenja")}. Ispred njega ${plural(left, "je", "su", "je")} ${left} ${plural(left, "broj", "broja", "brojeva")}, pa toliko čvorova ima levo podstablo. Na istoj dužini se seče i preorder.`
            : !left && !right ? `Isečak ima samo jedan broj, ${val}. To je list: obe strane su prazne, pa se oba poziva odmah vrate sa ${code("None")}.`
              : `Koren ovog isečka je ${val}. Levo ${left ? `${plural(left, "ide", "idu", "ide")} ${left}` : "nema ničega"}, desno ${right ? right : "nema ničega"}.${left > 2 && far ? ` Traženje je opet krenulo od početka isečka: ${left + 1} poređenja za samo jedan čvor.` : ""}` });
        if (left > 2 && !first) far = false;
        first = false;
        made[val] = "seen";
        go([p[0] + 1, p[0] + 1 + left], [i[0], k]);
        go([p[0] + 1 + left, p[1]], [k + 1, i[1]]);
      };
      go([0, pre.length], [0, ino.length]);
      f.push({ ...finish({ root, pre }), steps, hl: ["Some(Rc::new(RefCell::new(node)))"], say: `Stablo je gotovo posle ukupno ${steps} ${plural(steps, "poređenja", "poređenja", "poređenja")}.${pre.length > 2 ? ` Koliko ih ima zavisi od oblika: za lanac udesno od ${pre.length} bi ih bilo ${pre.length}, a za lanac ulevo ${(pre.length * (pre.length + 1)) / 2}.` : ""}` });
      return f;
    },
    draw(f, input) {
      const look = (range, at, cut) => (i) => (f.done ? "found" : !within(i, range) ? "dim" : at == null ? "idle" : i === at ? "active" : within(i, cut) ? "compare" : "seen"), left = f.k == null ? 0 : f.k - f.i[0];
      return [...drawTree(f, input), ...row("i", ROW.ino, `inorder; poređenja do sada: ${f.steps}`, input.ino, look(f.i, f.k, f.i && [f.i[0], f.k])),
        ...row("p", ROW.pre, "preorder: koren, pa levi deo, pa desni", input.pre, look(f.p, f.at, f.p && [f.at + 1, f.at + 1 + left]))];
    },
    article: [
      ["Ideja", `
        <p>Pravilo iz zadatka se doslovno prepiše: prvi u preorderu je koren, a njegovo mesto u inorderu razdvaja levo od desnog. Pošto se dobiju dva manja para nizova, isti posao radi ${concept("rekurzija", "rekurzija")}. Deljenje na nezavisne delove je ${concept("podeli-pa-vladaj", "podeli pa vladaj")}.</p>`],
      ["Gde se seče", `
        <p>Neka je koren u inorderu na mestu ${code("left_len")}, računato od početka isečka. Tada levo podstablo ima tačno toliko čvorova. Preorder bez prvog broja se zato seče na istoj dužini:</p>
        <pre>preorder = [koren][ levo: left_len ][ desno ]
inorder  = [ levo: left_len ][koren][ desno ]</pre>
        <p>Isti broj određuje oba reza, i zato je dovoljno jedno traženje po čvoru.</p>`],
      ["Zašto je tačno", `
        <p>Dokaz ide po broju čvorova. Za prazan isečak rezultat je prazno stablo. Za veći: koren je tačan jer preorder počinje njime, a levo od njega u inorderu je baš levo podstablo. Dva dobijena para su zapisi levog i desnog podstabla, oba su kraća, i za njih postupak radi.</p>
        <p>Usput se vidi i da je stablo <b>jedino</b>: ni na jednom mestu nije bilo izbora.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²) u najgorem slučaju.</b> Najgori je lanac ulevo: koren je uvek poslednji u isečku, pa se pregleda ceo. Za n = 3000 je to 3000 + 2999 + … + 1 = 4.501.500 poređenja. Za lanac udesno je koren uvek prvi, i poređenja je samo 3000. Kad je stablo uravnoteženo, na svakom nivou se pregleda oko polovine niza, ukupno O(n log n).</p>
        <p><b>Memorija, O(h)</b>, gde je h visina. Isečci se ne kopiraju, nego samo pokazuju u početne nizove.</p>`],
      ["Zamke", `
        <ul><li><b>Kopiranje isečaka.</b> Sa ${code("to_vec()")} umesto isečka bi svaki poziv prepisao svoj deo. Složenost bi ostala O(n²), ali bi i lanac udesno postao skup.</li>
        <li><b>Koren u inorderu.</b> Ne pripada nijednoj strani. Desni isečak počinje od ${code("left_len + 1")}. Bez tog + 1 bi koren ostao u desnom delu, a njegov preorder bi bio za jedan kraći.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("split_first()?")} odjednom daje prvi broj i ostatak, a za prazan isečak završi funkciju sa ${code("None")}. Provera praznog podstabla zato nema svoj red. Vidi ${concept("split-first", "split_first")} i ${concept("operator-upitnik", "operator ?")}.</li>
        <li>${code("position")} vraća mesto prvog pogotka; vidi ${concept("position", "position")}. I tu ${code("?")} služi za slučaj koji po uslovima zadatka ne može da nastupi.</li>
        <li>${code("split_at")} daje dva ${concept("isecak", "isečka")} istog niza bez ijednog prepisivanja; vidi ${concept("split-at", "split_at")}.</li></ul>`],
    ],
  };

  // ---------- 2. tabela mesta ----------
  const table = {
    id: "tabela", tab: "2. Tabela mesta", name: "Tabela mesta", file: "position_table", title: "Mesto svakog broja upisano unapred", height: 420,
    time: "O(n)", space: "O(n)",
    lead: "Jednim prolazom kroz inorder se za svaku vrednost upiše gde stoji. Posle toga se koren nalazi jednim čitanjem tabele, ma koliko isečak bio dugačak.",
    pro: "Linearno vreme za svaki oblik stabla", con: "Tabela mora da se napravi, i svaki broj se bar dvaput hešira",
    why: [["Prednost", "Isti postupak kao sečenje, bez skupog traženja."], ["Mana", "Heširanje na ovim veličinama košta otprilike koliko i sav ostali posao."]],
    frames({ pre, ino, root }) {
      const f = [], made = {};
      let read = 0, first = true, empty = false;
      f.push({ range: [0, ino.length], read, tree: {}, places: true, hl: ["places.insert(val, place);"], say: "Prvo se napravi tabela: vrednost, pa njeno mesto u inorderu. Na slici je mesto ispod svakog polja. Inorder posle ovoga više nije potreban." });
      const go = (a, b) => {
        const val = pre[read++], k = ino.indexOf(val), left = k - a, right = b - k - 1;
        made[val] = "active";
        const none = !left && !right ? "Opseg ima samo taj jedan broj, pa je čvor list." : `Levo ${left ? `${plural(left, "ostaje mesto", "ostaju mesta", "ostaju mesta")} ${left > 1 ? `${a}–${k - 1}` : a}` : "je prazan opseg"}, desno ${right ? `${right > 1 ? `${k + 1}–${b - 1}` : k + 1}` : "je prazan opseg"}.`;
        f.push({ range: [a, b], k, read, tree: { ...made }, places: true, hl: ["let val = roots.next()?;", "let middle = places[&val];"], say: `${first ? `Prvi broj preordera je ${val}, a tabela kaže da je njegovo mesto ${k}.` : `Sledeći u preorderu je ${val}, sa mestom ${k}.`} ${none}${first && left ? " Prvo se gradi levo, jer su u preorderu prvi na redu baš njegovi brojevi." : ""}` });
        first = false;
        made[val] = "seen";
        for (const [x, y, side] of [[a, k, "levo"], [k + 1, b, "desno"]]) {
          if (x < y) { go(x, y); continue; }
          if (!empty && (left || right)) { empty = true; f.push({ range: [a, b], none: true, read, tree: { ...made }, places: true, hl: ["if range.is_empty() {"], say: `Za ${side} od ${val} opseg je prazan, pa poziv vraća ${code("None")} i <b>ne čita preorder</b>. Da nema ove provere, uzeo bi ${pre[read] ?? "broj koga nema"}, a to je koren nekog drugog podstabla.` }); }
        }
      };
      go(0, ino.length);
      f.push({ ...finish({ root, pre }), read, places: true, hl: ["build(&mut preorder.into_iter(), &places, 0..inorder.len())"], say: `Preorder je pročitan jednom, od početka do kraja, a tabela ${pre.length} ${plural(pre.length, "put", "puta", "puta")}.` });
      return f;
    },
    draw(f, input) {
      return [...drawTree(f, input), ...row("i", ROW.ino, "inorder, i ispod svakog polja njegovo mesto iz tabele", input.ino, (i) => (f.done ? "found" : !within(i, f.range) ? "dim" : i === f.k ? "active" : f.k != null && i < f.k ? "compare" : f.k != null ? "seen" : "idle"), { sub: (i) => i }),
        ...row("p", 368, "preorder se samo čita redom", input.pre, (i) => (f.done ? "found" : i === f.read - 1 && !f.none ? "active" : i < f.read ? "seen" : "idle"))];
    },
    article: [
      ["Ideja", `
        <p>Sečenje gubi vreme na jednom mestu: koren se traži redom. Pošto se inorder nikad ne menja, mesto svake vrednosti može da se zapamti unapred, u ${concept("hes-tabela", "heš tabeli")}.</p>
        <p>Druga izmena je manja, ali lepa. Preorder se više ne seče. Pošto se stablo gradi redom koren, levo, desno, sledeći nepročitan broj je <b>uvek</b> koren podstabla koje je upravo na redu.</p>`],
      ["Šta pamti poziv", `
        <p>Samo opseg mesta u inorderu koja pripadaju njegovom podstablu, ${code("range")}. Koren na mestu ${code("middle")} ga deli na ${code("start..middle")} i ${code("middle + 1..end")}. Sam inorder posle pravljenja tabele nije ni potreban.</p>`],
      ["Zašto je tačno", `
        <p>Važi pravilo: kad počne poziv za neki neprazan opseg, prvi nepročitan broj preordera je koren tog podstabla, a kad se poziv završi, pročitani su tačno njegovi brojevi. Za prazan opseg se ne čita ništa. Za neprazan se pročita koren, pa levi poziv pročita tačno levo podstablo, i time ostavi koren desnog na početku.</p>
        <p>Odatle se vidi i zašto levi poziv mora da ide prvi. Sa zamenjenim redom bi desno podstablo dobilo brojeve levog.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> u proseku, kao i svaki račun sa heš tabelom: n upisa, n čitanja i 2n + 1 poziva. Za 3000 čvorova je to 6000 operacija nad tabelom, prema 4.501.500 poređenja koliko sečenje ima u najgorem slučaju.</p>
        <p><b>Memorija, O(n)</b> za tabelu. Za 3000 brojeva je to oko 70 KB, znatno više od samih ulaznih nizova, koji zajedno imaju 24 KB.</p>`],
      ["Zamke", `
        <ul><li><b>Provera pre čitanja.</b> Prvo se pita da li je opseg prazan, a tek onda se uzima broj. Obrnut redosled potroši tuđ koren, i sve posle njega je pomereno.</li>
        <li><b>Ponovljene vrednosti.</b> Tabela bi zapamtila samo poslednje mesto. Ovde ih nema, jer zadatak to garantuje.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("&mut impl Iterator")} je mesto do kog se stiglo u preorderu. Svi pozivi dele isti iterator, pa ne treba ni brojač ni globalna promenljiva.</li>
        <li>${code("Range<usize>")} u sebi ima početak i kraj, i ume da kaže da li je prazan, preko ${code("is_empty()")}.</li>
        <li>${code("places[&val]")} prekida program ako vrednosti nema. To je ovde u redu, jer oba niza imaju iste brojeve.</li>
        <li>${concept("with-capacity", "<code>with_capacity</code>")} odmah zauzme dovoljno mesta, pa tabela ne mora da raste i prepisuje se. Vidi i ${concept("hashmap", "HashMap")}.</li></ul>`],
    ],
  };

  // ---------- 3. sopstveni stek ----------
  const stacked = {
    id: "stek", tab: "3. Stek", name: "Sopstveni stek", file: "explicit_stack", title: "Ko još čeka desno dete", height: 455,
    time: "O(n)", space: "O(h)",
    lead: "Svaki nov broj iz preordera je dete nekog čvora koji već postoji. Na steku su kandidati, a inorder kaže kojima je levo podstablo završeno.",
    pro: "Bez rekurzije i bez tabele, pa dubina stabla nije opasna", con: "Veze se menjaju naknadno, a svaki čvor usput ima dva vlasnika",
    why: [["Prednost", "Na dugim lancima je najbrže u merenju, jer nema dubokih poziva."], ["Mana", "Najteže se objašnjava: iz koda se ne vidi odmah šta znači skidanje sa steka."]],
    frames({ pre, ino, root }) {
      const f = [], made = { [pre[0]]: "active" }, stack = [pre[0]];
      let o = 0, read = 1, lefts = 0, rights = 0;
      const snap = (x) => f.push({ read, order: o, stack: [...stack], tree: { ...made }, ...x });
      snap({ hl: ["let mut stack = vec![root.clone()];"], say: `Prvi broj, ${pre[0]}, je koren. Na steku su čvorovi kojima desna strana još nije poznata. U inorderu se gleda samo jedan broj, onaj koji je na redu: ${ino[0]}.` });
      made[pre[0]] = "seen";
      for (; read < pre.length;) {
        const val = pre[read++], popped = [];
        while (stack.length && stack.at(-1) === ino[o]) { popped.push(stack.pop()); o++; }
        if (popped.length) {
          const up = popped.at(-1);
          for (const v of popped) made[v] = "compare";
          snap({ now: val, hl: ["parent = stack.pop();", "order.next();"], say: `${rights ? `Na redu je ${val}.` : `Sada je na vrhu steka isti broj kao u inorderu, ${popped[0]}. To znači da je njegovo levo podstablo gotovo, pa ${val} ne može da bude tamo.`} ${popped.length === 1 ? `Skida se ${popped[0]}.` : `Skidaju se redom ${popped.join(", ")}, jer se svaki od njih poklopi sa inorderom.`} ${o < ino.length ? `U inorderu je sada na redu ${ino[o]}${stack.length ? `, a na vrhu je ${stack.at(-1)}, pa se staje` : ", a stek je prazan"}.` : ""}` });
          for (const v of popped) made[v] = "seen";
          made[val] = "active"; made[up] = "compare"; stack.push(val);
          snap({ hl: ["parent.borrow_mut().right = Some(child.clone());"], say: rights++ ? `${val} je desno dete poslednjeg skinutog, čvora ${up}.` : `${val} ide <b>desno od poslednjeg skinutog</b>, čvora ${up}. On je najviši među završenima: ${popped.length > 1 ? `${popped[0]} je takođe završen, ali kad bi ${val} bio ispod njega, u inorderu bi došao pre ${up}`  : stack.length > 1 ? `čvor ispod njega na steku, ${stack.at(-2)}, još čeka svoje levo, pa je ${val} između njih` : "na steku ispod njega nema više nikoga"}.` });
          made[up] = "seen";
        } else {
          const up = stack.at(-1);
          made[val] = "active"; made[up] = "compare"; stack.push(val);
          snap({ hl: ["top.borrow_mut().left = Some(child.clone());"], say: lefts++ ? `Vrh ${up} nije ${ino[o]}, pa još čeka svoje levo: ${val} postaje njegovo levo dete.` : `Na vrhu je ${up}, a u inorderu je na redu ${ino[o]}. Nisu isti, dakle pre čvora ${up} u inorderu ima još nekoga, i levo podstablo mu nije gotovo. Zato je ${val} njegovo levo dete.` });
          made[up] = "seen";
        }
        made[val] = "seen";
      }
      snap({ ...finish({ root, pre }), hl: ["Some(root)"], say: `Preorder je pročitan. Na steku ${stack.length === 1 ? "je ostao čvor kome" : "su ostali čvorovi kojima"} ništa više ne treba dodati, pa se vraća koren.` });
      return f;
    },
    draw(f, input) {
      return [...drawTree(f, input), ...row("i", ROW.ino, "inorder: istaknut je onaj koji je na redu", input.ino, (i) => (f.done ? "found" : i === f.order ? "active" : i < f.order ? "seen" : "idle")),
        ...row("p", ROW.pre, "preorder: istaknut je nov čvor", input.pre, (i) => (f.done ? "found" : i === f.read - 1 ? "active" : i < f.read ? "seen" : "idle")),
        ...strip("stek, vrh je desno", f.stack, Math.max(levels(input.root), 3))];
    },
    article: [
      ["Ideja", `
        <p>Rešenja sa rekurzijom pitaju „šta je ispod ovog čvora“. Ovde je pitanje obrnuto: stigao je nov broj, <b>ispod koga ide</b>? U preorderu je svaki broj posle prvog ili levo dete prethodnog, ili desno dete nekog ranijeg.</p>
        <p>Ti raniji su na ${concept("stek", "steku")}. Kad ih inorder jedan po jedan potvrdi kao završene, skidaju se.</p>`],
      ["Šta znači poklapanje", `
        <p>Inorder zapiše čvor tek kad je celo njegovo levo podstablo zapisano. Ako je na vrhu steka baš broj koji je u inorderu na redu, njemu levo više ništa ne nedostaje.</p>
        <p>Nov broj tada mora negde desno. Skidaju se svi koji se poklapaju, i nov čvor ide desno od <b>poslednjeg</b> skinutog. Prethodno skinuti nemaju desno dete: da ga imaju, ono bi u inorderu stajalo odmah iza njih, i poklapanje bi se prekinulo.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog koraka važi: na steku su, od dna ka vrhu, baš oni čvorovi od kojih još niko nije zapisan u inorderu, a svaki je potomak onog ispod sebe. Broj na vrhu je poslednji dodat. Ako se ne poklapa sa inorderom, levo mu je nezavršeno, i nov broj je prvi iz tog podstabla, dakle njegov koren. Ako se poklapa, razlog iz prethodnog odeljka daje jedino moguće mesto.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Petlja je u petlji, ali svaki čvor jednom uđe na stek i najviše jednom izađe. Za 3000 čvorova je to najviše 6000 operacija.</p>
        <p><b>Memorija, O(h).</b> Najduži stek ima lanac ulevo, svih 3000 čvorova. Kod lanca udesno se svaki čvor odmah skine, pa je na steku stalno samo jedan.</p>`],
      ["Zamke", `
        <ul><li><b>Skinuti samo jednog.</b> Ako se umesto petlje napiše običan uslov, nov čvor završi previsoko ili prenisko čim se dva završe odjednom. U početnom primeru se to vidi kod drugog skidanja.</li>
        <li><b>Porediti vrednosti sme samo zato što su različite.</b> Sa ponovljenim brojevima poklapanje ne bi ništa dokazivalo.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Roditelj već postoji i usput se menja, a istovremeno ga drže i njegov roditelj i stek. Baš za to služi ${concept("rc-i-refcell", "<code>Rc&lt;RefCell&gt;</code>")}: ${code("child.clone()")} dodaje vlasnika, a ${concept("borrow-i-borrow-mut", "<code>borrow_mut()</code>")} dozvoljava upis.</li>
        <li>${code("order.peek()")} pogleda sledeći broj a da ga ne potroši. Vidi ${concept("peekable", "peekable")}.</li>
        <li>${code("if let Some(parent) = parent")} pita da li je iko skinut. Petlja zato ne mora da vodi posebnu oznaku.</li>
        <li>Na kraju stek nestane, a sa njim i dodatni vlasnici. Testovi proveravaju da koren ima tačno jednog.</li></ul>`],
    ],
  };

  // ---------- 4. granica ----------
  const stop = {
    id: "granica", tab: "4. Granica", name: "Granica podstabla", file: "stop_value", title: "Gradi dok se ne pojavi predak", height: 455, best: true, technique: ["Tree from traversals", "Recursion"],
    time: "O(n)", space: "O(h)",
    lead: "Ne traži se gde je koren, nego se pita <b>da li je podstablo gotovo</b>. Gotovo je kad je u inorderu na redu broj koji stoji odmah iza njega, a taj broj je poznat unapred.",
    pro: "Oba niza se čitaju jednom, bez tabele i bez naknadnog povezivanja", con: "Rekurzija ide duboko koliko i stablo, pa je na dugim lancima stek brži",
    why: [["Zašto je izabrano", "Linearno je za svaki oblik, ne troši ništa osim poziva, i na običnim stablima je među najbržima."], ["Na šta paziti", "Granica nije roditelj, nego prvi predak od kog se otišlo levo."]],
    frames({ pre, ino, root }) {
      const f = [], made = {}, stops = [];
      let read = 0, o = 0, sawEmpty = false, opened = 0, created = 0, sawRight = false, sawFar = false;
      const name = (s) => (s == null ? "kraj" : s);
      const snap = (x) => f.push({ read, order: o, stops: stops.map(name), tree: { ...made }, ...x });
      const at = () => (o < ino.length ? ino[o] : null), same = (s) => at() === s;
      stops.push(null);
      snap({ hl: ["let val = roots.next()?;"], first: true, say: `Koreni se čitaju iz preordera, redom. Za celo stablo granica je kraj inordera, jer iza njega nema ničega. Prvi koren je ${pre[0]}.` });
      const go = (n, stop, parent) => {
        const val = pre[read++];
        made[val] = "active";
        stops.push(val);
        snap({ hl: ["let left = build(roots, order, Some(val));"], say: `${opened++ ? `Koren sledećeg podstabla je ${val}.` : `Levo podstablo čvora ${val} je u inorderu sve što stoji <b>pre broja ${val}</b>. Zato je ${val} granica za levi poziv.`} ${n.left ? `U inorderu je na redu ${at()}, a nije ${val}, dakle levo ima nekoga.` : sawEmpty ? `U inorderu je na redu baš ${val}, pa je levo prazno.` : `Prvo se gradi levo, sa granicom ${val}.`}` });
        if (!n.left && !sawEmpty) { sawEmpty = true; snap({ hl: ["if order.peek().copied() == stop {"], say: `U inorderu je na redu ${at()}, a to je baš granica. Levi poziv se odmah vraća sa ${code("None")}, i nije pročitao nijedan koren. Tako se prazno podstablo prepozna bez ijednog traženja.` }); }
        made[val] = "compare";
        if (n.left) go(n.left, val, val);
        stops.pop();
        o++;
        made[val] = "active";
        if (n.right) {
          snap({ hl: ["order.next();", "let right = build(roots, order, stop);"], say: `Levo od ${val} je gotovo, pa se ${val} u inorderu preskače. ${sawRight ? `Desno ima istu granicu kao i celo podstablo: ${name(stop)}.` : `Desno podstablo se završava tamo gde i celo podstablo čvora ${val}, pa dobija <b>istu</b> granicu: ${name(stop)}.`} Na redu je ${at()}, što nije granica.` });
          sawRight = true;
          made[val] = "compare";
          stops.push(stop);
          go(n.right, stop, val);
          stops.pop();
          made[val] = "active";
          snap({ hl: ["Some(Rc::new(RefCell::new(TreeNode { val, left, right })))"], say: `Vratila su se oba poziva, pa nastaje čvor ${val}, odmah povezan sa ${n.left ? "oba deteta" : `desnim detetom, ${n.right.val}`}.${created++ ? "" : " Čvorovi nastaju odozdo, iako se koreni čitaju odozgo."}` });
        } else {
          const far = !sawFar && stop != null && stop !== parent;
          if (far) sawFar = true;
          snap({ hl: ["order.next();", "Some(Rc::new(RefCell::new(TreeNode { val, left, right })))"], say: `${val} se u inorderu preskače. Sledeći je ${same(null) ? "kraj niza" : at()}, a to je granica, pa desnog nema. Nastaje čvor ${val}${n.left ? "" : ", list"}.${created++ || stop == null || stop !== parent ? "" : ` Granica ${stop} je ovde roditelj, ali ne mora uvek da bude.`}${far ? ` Ovde granica ${stop} nije roditelj (to je ${parent}), nego predak od kog se otišlo levo.` : ""}` });
        }
        made[val] = "seen";
      };
      go(root, null, null);
      f.push({ ...finish({ root, pre }), read, order: o, stops: [], hl: ["&mut preorder.into_iter(),", "&mut inorder.into_iter().peekable(),"], say: `Oba niza su pročitana do kraja, svaki tačno jednom. Nijedan broj nije tražen, a stablo je gotovo.` });
      return f;
    },
    draw(f, input) {
      return [...drawTree(f, input), ...row("i", ROW.ino, "inorder: istaknut je onaj koji je na redu", input.ino, (i) => (f.done ? "found" : i === f.order ? "active" : i < f.order ? "seen" : input.ino[i] === f.stops.at(-1) ? "compare" : "idle")),
        ...row("p", ROW.pre, "preorder: koreni, redom", input.pre, (i) => (f.done ? "found" : i === f.read - (f.first ? 0 : 1) ? "active" : i < f.read ? "seen" : "idle")),
        ...strip("granice otvorenih poziva; poslednja važi sada", f.stops, levels(input.root) + 1)];
    },
    article: [
      ["Ideja", `
        <p>Tabela mesta služi samo da bi se znalo koliko brojeva pripada levom podstablu. Ali taj broj nije potreban. Dovoljno je znati <b>kada stati</b>.</p>
        <p>Inorder zapiše celo levo podstablo, pa odmah zatim koren. Dakle, levo podstablo je gotovo tačno onda kad je u inorderu na redu koren. Njegova vrednost je već poznata, jer je upravo pročitana iz preordera.</p>`],
      ["Koja je granica", `
        <table><thead><tr><th>poziv</th><th>granica</th><th>zašto</th></tr></thead><tbody>
        <tr><td>celo stablo</td><td>kraj niza</td><td>iza njega nema ničega</td></tr>
        <tr><td>levo od čvora x</td><td>x</td><td>u inorderu x stoji odmah iza svog levog podstabla</td></tr>
        <tr><td>desno od čvora x</td><td>ista kao za x</td><td>desno podstablo se završava zajedno sa celim podstablom čvora x</td></tr></tbody></table>
        <p>Granica je zato uvek najbliži predak od kog se otišlo <b>levo</b>. Posle više koraka udesno može da bude daleko iznad roditelja.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja za svaki poziv: ako je na početku preorder kod korena podstabla, a inorder kod njegovog prvog broja, na kraju su oba pomerena tačno iza tog podstabla, i vraćeno je ispravno stablo.</p>
        <p>Za prazno podstablo je prvi broj u inorderu odmah granica, i ništa se ne pomera. Za neprazno se pročita koren, levi poziv stane pred njim, koren se preskoči, a desni poziv stane pred granicom celog podstabla. Nijedan broj unutar podstabla ne može da se pomeša sa granicom, jer su sve vrednosti različite.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, i to bez heširanja. Poziva ima 2n + 1, po jedan za svaki čvor i za svako prazno mesto, a u svakom je samo jedno poređenje. Za 3000 čvorova je to 6001 poređenje.</p>
        <p><b>Memorija, O(h).</b> Pamte se samo otvoreni pozivi. U najgorem slučaju, kod lanca, ima ih 3001 odjednom. Testovi to pokrivaju, a i oslobađanje takvog stabla ide jednako duboko. Za lanac od stotina hiljada čvorova bi trebalo rešenje sa stekom.</p>`],
      ["Zamke", `
        <ul><li><b>Pogrešna granica za desno.</b> Lako se napiše ${code("Some(val)")} i za desni poziv. Ali ${code("val")} je tada već preskočen i više se ne pojavljuje, pa bi desno podstablo progutalo sve do kraja.</li>
        <li><b>Zaboravljeno preskakanje.</b> Bez ${code("order.next()")} bi posle levog poziva na redu ostao sam koren, i desni poziv bi ga video kao prvi broj svog podstabla.</li>
        <li><b>Posebna vrednost umesto None.</b> Za kraj se ponekad uzme neki broj van opsega. ${code("None")} je sigurnije, jer ne može da se poklopi ni sa jednom vrednošću.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("peek().copied()")} daje ${code("Option<i32>")}: sledeći broj, ili ${code("None")} na kraju. Granica je istog tipa, pa jedno ${code("==")} pokriva i običnu granicu i kraj niza. Vidi ${concept("peekable", "peekable")}.</li>
        <li>Oba iteratora su ${code("&mut")}, pa ih svi pozivi pomeraju zajedno. Zato dva poziva jedan za drugim znače „nastavi odakle je prethodni stao“.</li>
        <li>Čvor nastaje tek kad su gotova oba deteta, u jednom izrazu. Nigde nema ni ${code("borrow_mut")} ni ${code("clone")}, i nijedan brojač vlasnika se ne menja.</li>
        <li>Redosled izračunavanja je ovde deo algoritma: ${code("left")} mora da se izračuna pre ${code("right")}. Zato su to dva odvojena reda, a ne izrazi unutar ${code("TreeNode { … }")}.</li></ul>`],
    ],
  };

  const numbers = (text, name) => text.replace(/[[\]\s]/g, "").split(",").filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t)) throw new Error(`${name}: „${t}“ nije ceo broj.`); return Number(t); });

  LC.start({
    number: 105, title: "Construct Binary Tree from Preorder and Inorder Traversal", difficulty: "Srednje", url: "https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: stablo se u programima čuva sa vezama ili oznakama praznih mesta, a ne kao dva obilaska",
      summary: "Napravi binarno stablo od njegovog preorder i inorder zapisa.",
      topics: ["Binary tree", "Recursion"],
      techniques: ["Tree traversal", "Divide and conquer", "Recursion", "Tree from traversals"],
      structures: ["Binary tree", "HashMap", "Stack", "Vec"],
      rust: ["borrow and borrow_mut", "clone", "Slice", "? operator", "peekable", "position", "push and pop", "Rc and RefCell", "split_at", "split_first and split_last", "while let", "with_capacity"],
    },
    input: {
      fields: [{ id: "p", label: "preorder", size: 24 }, { id: "i", label: "inorder", size: 24 }],
      presets: [
        { label: "Granica nije roditelj", values: { p: "4, 7, 1, 6, 2, 8, 5, 3", i: "7, 6, 1, 4, 8, 5, 2, 3" } },
        { label: "LeetCode 1", values: { p: "3, 9, 20, 15, 7", i: "9, 3, 15, 20, 7" } },
        { label: "LeetCode 2", values: { p: "-1", i: "-1" } },
        { label: "Lanac ulevo", values: { p: "5, 4, 3, 2, 1", i: "1, 2, 3, 4, 5" } },
        { label: "Lanac udesno", values: { p: "1, 2, 3, 4, 5", i: "1, 2, 3, 4, 5" } },
        { label: "Cik-cak", values: { p: "1, 2, 3, 4, 5", i: "2, 4, 5, 3, 1" } },
        { label: "Puno stablo", values: { p: "1, 2, 4, 5, 3, 6, 7", i: "4, 2, 5, 1, 6, 3, 7" } },
      ],
      parse(q) {
        const pre = numbers(q.p, "preorder"), ino = numbers(q.i, "inorder");
        if (!pre.length) throw new Error("preorder: treba bar jedan broj.");
        if (pre.length !== ino.length) throw new Error("Nizovi moraju da budu iste dužine.");
        if (pre.length > MAX_NODES) throw new Error(`Za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (pre.some((v) => Math.abs(v) > 3000)) throw new Error("Vrednosti su od −3000 do 3000.");
        if (new Set(pre).size < pre.length) throw new Error("preorder: vrednosti moraju da budu različite.");
        if (ino.some((v) => !pre.includes(v)) || new Set(ino).size < ino.length) throw new Error("Nizovi moraju da imaju iste brojeve.");
        const plain = join(pre, ino);
        if (!plain) throw new Error("Ne postoji stablo koje ima oba ova zapisa.");
        const root = tree.parse(tree.format(plain));
        if (levels(root) > MAX_LEVELS) throw new Error(`Za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        return { pre, ino, root };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_NODES), used = new Set();
        while (used.size < n) used.add(rnd() < 0.1 ? (rnd() < 0.5 ? -3000 : 3000) : Math.floor(rnd() * 199) - 99);
        const grow = (vals, room) => {
          if (!vals.length) return null;
          const half = 2 ** (room - 1) - 1, from = Math.max(0, vals.length - 1 - half), to = Math.min(vals.length - 1, half), k = from + Math.floor(rnd() * (to - from + 1));
          return { val: vals[k], left: grow(vals.slice(0, k), room - 1), right: grow(vals.slice(k + 1), room - 1) };
        };
        const root = tree.parse(tree.format(grow([...used], MAX_LEVELS)));
        return { ...walk(root), root };
      },
      /** Nezavisno od scena: dobijeno stablo mora da ima baš ova dva zapisa, a takvo je samo jedno. */
      valid({ pre, ino }, ans) { const got = walk(tree.parse(ans)); return String(got.pre) === String(pre) && String(got.ino) === String(ino); },
    },
    scenes: [task, split, table, stacked, stop],
    compare: {
      nLabel: "broj čvorova", race: [10, 100, 1000, 3000],
      layouts: [["random", "nasumičan oblik"], ["balanced", "uravnoteženo"], ["left", "lanac ulevo"], ["right", "lanac udesno"]],
      benchNote: "Najmanja od pet medijana, <code>cargo run --release</code>, Intel i7-3930K. Svako merenje ide u novom procesu i svaki poziv dobija drugačije stablo. Oslobađanje rezultata se ne meri, a oslobađanje ulaznih nizova se meri kod svih. Zadatak dozvoljava najviše 3000 čvorova.",
      verdictTitle: "Izabrano: granica podstabla",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); }, us = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : `${num(v < 1e4 ? Math.round(v / 100) / 10 : Math.round(v / 1000))} µs`);
        const kinds = { random: "nasumičan oblik", balanced: "uravnoteženo", left: "lanac ulevo", right: "lanac udesno" }, names = { split_slices: "sečenje", position_table: "tabela", explicit_stack: "stek" };
        const big = at("random", 3000), bad = at("left", 3000);
        const loses = Object.keys(names).map((s) => [names[s], Object.keys(kinds).flatMap((l) => { const on = bench[l].filter((r) => r[s] < r.stop_value * 0.9); return on.length ? [`${kinds[l]} (${on.map((r) => `n = ${num(r.n)}: ${Math.round((1 - r[s] / r.stop_value) * 100)} %`).join(", ")})`] : []; })]).filter(([, l]) => l.length);
        return `<p>Linearno je za svaki oblik stabla i ne pravi nikakvu dodatnu strukturu. Nasumično stablo od 3000 čvorova napravi za ${us(big.stop_value)}, a lanac iste veličine za ${us(bad.stop_value)}.</p>
        <ul><li><b>Zašto ne sečenje:</b> najgori slučaj je kvadratni. Za lanac ulevo od 3000 čvorova mu treba ${us(bad.split_slices)}, ${x(bad.split_slices, bad.stop_value)} puta više nego izabranom. Na drugim oblicima se razlika skoro ne vidi: za nasumično stablo je odnos ${x(big.split_slices, big.stop_value)}.</li>
        <li><b>Zašto ne tabela mesta:</b> složenost po vremenu je ista, ali heširanje košta. Nasumično stablo od 3000 čvorova traje ${x(big.position_table, big.stop_value)} puta koliko kod izabranog, a uz to tabela zauzima memoriju O(n).</li>
        <li><b>Zašto ne sopstveni stek:</b> ista složenost i po vremenu i po memoriji. Za nasumičan oblik i 3000 čvorova je odnos ${x(big.explicit_stack, big.stop_value)}, a za uravnotežen ${x(at("balanced", 3000).explicit_stack, at("balanced", 3000).stop_value)}. Veze pravi naknadno i teže se proverava, pa vredi tek kad je stablo lanac ili predubok za rekurziju.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 10 % je brže ovo: ${loses.map(([s, l]) => `<b>${s}</b>, ${l.join("; ")}`).join(". ")}.` : "ni na jednoj merenoj veličini nije sporije za više od 10 %."}</li></ul>`;
      },
      article: [
        ["Četiri odgovora na isto pitanje", `
          <p>Sva rešenja korene uzimaju iz preordera. Razlikuju se po tome kako saznaju gde se podstablo završava.</p>
          <table><thead><tr><th>rešenje</th><th>kako zna da je podstablo gotovo</th><th>cena po čvoru</th></tr></thead><tbody>
          <tr><td>sečenje</td><td>prebroji koliko je levo od korena</td><td>do n poređenja</td></tr>
          <tr><td>tabela mesta</td><td>pročita mesto korena</td><td>jedan upis i jedno čitanje tabele</td></tr>
          <tr><td>sopstveni stek</td><td>vrh steka se poklopi sa inorderom</td><td>ulazak na stek i izlazak</td></tr>
          <tr><td>granica</td><td>na red dođe unapred poznat broj</td><td>dva poređenja</td></tr></tbody></table>`],
        ["Zašto kvadratno rešenje ovde izgleda dobro", `
          <p>Sečenje ima najgoru složenost, a na većini merenja je uz samo izabrano. Razlog je što najgori slučaj traži lanac ulevo. Kod nasumičnih stabala isečci brzo postanu kratki, a poređenje brojeva koji u memoriji stoje jedan do drugog je vrlo jeftino.</p>
          <p>To je dobar primer kako merenje samo na jednoj vrsti ulaza vara. Ko bi isprobao samo uravnotežena stabla, zaključio bi da je svejedno.</p>`],
        ["Rekurzija i duboki lanci", `
          <p>Kod dugih lanaca je stek brži od rekurzije. Svaki otvoren poziv zauzima više mesta na stack-u programa nego jedan član sopstvenog steka, a i povratak iz hiljada poziva zaredom ima svoju cenu. Kod stabala čija je visina mala u odnosu na broj čvorova ta razlika nestaje, a preteže to što izabrano rešenje ne menja postojeće čvorove.</p>
          <p>Za 3000 nivoa rekurzija staje u uobičajen stack programa. Za stotine hiljada ne bi, ali tada ni oslobađanje gotovog stabla ne bi prošlo bez posebnog koda, jer i ono ide rekurzivno.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Opšti slučaj:</b> granica.</li>
          <li><b>Stablo može da bude vrlo duboko:</b> sopstveni stek.</li>
          <li><b>Za isti inorder treba više upita o mestima:</b> tabela, jer se napravi jednom.</li>
          <li><b>Stablo treba samo sačuvati i vratiti:</b> nijedno od ovih. Zapis sa oznakama za prazna mesta, kao u <a href="../leetcode_0100_same_tree/index.html#zapis">zadatku 100</a>, traži samo jedan niz i dozvoljava ponovljene vrednosti.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Niz umesto heš tabele.</b> Vrednosti su od −3000 do 3000, pa mesto može da se čuva u nizu od 6001 polja (${concept("direktno-adresiranje", "direktno adresiranje")}). To je isto rešenje, verovatno sa bržom tabelom, ali i za stablo od tri čvora traži ceo niz, i zavisi od opsega vrednosti.</li>
          <li><b>Ubacivanje kao u stablo pretrage.</b> Ako se umesto vrednosti porede mesta u inorderu, stablo postaje ${concept("binarno-stablo-pretrage", "stablo pretrage")}, a preorder redosled ubacivanja. Za lanac je to O(n²), a tabela opet mora da postoji.</li>
          <li><b>Put nazad u praznim vezama.</b> Stek može da se izbegne tako što se predak privremeno upiše u praznu desnu vezu, kao u ${concept("morisov-obilazak", "Morisovom obilasku")}. Memorija bi bila O(1), ali svaki čvor sa levim detetom traži dodatni upis i brisanje.</li></ul>`],
      ],
    },
  });
})();
