// Construct Binary Tree from Inorder and Postorder Traversal: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const C = W / 2, MAX_NODES = 11, MAX_LEVELS = 5, STEP = 56, CELL = 48;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;

  // ---------- stablo iz dva zapisa ----------
  const walk = (n, ino = [], post = []) => { if (n) { walk(n.left, ino, post); ino.push(n.val); walk(n.right, ino, post); post.push(n.val); } return { ino, post }; };
  const levels = (n) => (n ? 1 + Math.max(levels(n.left), levels(n.right)) : 0);
  /** Samo za proveru ulaza; null znači da ovakva dva zapisa ne pripadaju istom stablu. */
  function join(ino, post) {
    if (!post.length) return ino.length ? null : undefined;
    const val = post.at(-1), k = ino.indexOf(val);
    if (k < 0) return null;
    const left = join(ino.slice(0, k), post.slice(0, k)), right = join(ino.slice(k + 1), post.slice(k, -1));
    return left === null || right === null ? null : { val, left, right };
  }

  // ---------- zajedničko crtanje ----------
  // Inorder stoji tačno ispod stabla: svaki čvor je iznad svog polja, jer je inorder redosled kolona.
  const TREE = { y: 32, dy: 46, dx: STEP }, SIZE = 34, ROW = { ino: 274, post: 342, third: 410 };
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
  const strip = (title, items, slots, { y = ROW.third, sub } = {}) => { const left = C - (slots * STEP) / 2 + (STEP - CELL) / 2; return [label("s", y - 9, title), ...items.map((v, i) => mark.cell("s" + i, left + i * STEP, y, CELL, 32, v, { size: String(v).length > 4 ? 12 : 15, state: i === items.length - 1 ? "active" : "compare", sub: sub?.[i] }))]; };
  const all = (vals, state) => Object.fromEntries(vals.map((v) => [v, state]));
  const finish = ({ root, post }) => ({ done: true, tree: all(post, "found"), answer: tree.format(root) });
  const within = (i, [a, b]) => i >= a && i < b;
  /** Stanje polja u nizu koji se čita otpozadi; `read` je koliko ih je pročitano. */
  const backward = (f, n, read) => (i) => (f.done ? "found" : i === n - read ? "active" : i > n - read ? "seen" : "idle");

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koren je na kraju", height: 400,
    lead: "Data su dva zapisa istog binarnog stabla. <b>Inorder</b> ide redom levo, čvor, desno, a <b>postorder</b> levo, desno, čvor. Sve vrednosti su različite. Napravi stablo od kog su nastali.",
    frames({ ino, post, root }) {
      const n = post.length, val = post[n - 1], f = [], right = [], at = { tree: { [val]: "active" } };
      f.push({ tree: {}, read: 0, say: `Postorder zapisuje čvor tek kad su mu oba podstabla zapisana. Na početku niza je zato neki čvor iz dubine, ${post[0]}, i o njemu se još ništa ne zna.` });
      f.push({ ...at, read: 1, say: `Čvor koji je zapisan poslednji nema koga da čeka iznad sebe: ${val} je <b>koren</b>. Zato postorder vredi čitati <b>otpozadi</b>.` });
      for (let x = root.right; x && right.length < 2; x = x.right) right.push(x.val);
      if (right.length) {
        f.push({ read: 2, tree: { ...at.tree, ...all(right.slice(0, 1), "compare") }, say: `Odmah ispred korena stoji ${right[0]}. To <b>nije levo</b>, nego desno dete: desno podstablo je zapisano posle levog, pa je bliže kraju. Otpozadi je redosled čvor, desno, levo.` });
      } else if (root.left) f.push({ read: 2, tree: { ...at.tree, [root.left.val]: "compare" }, say: `Ispred korena stoji ${root.left.val}. Ovde je to levo dete, i to samo zato što desnog nema: u inorderu iza ${val} nema nijednog broja. Da desno postoji, ono bi bilo bliže kraju.` });
      f.push({ ...finish({ root, post }), read: n, say: `Kad se postorder pročita do početka, postavljeni su svi čvorovi. Strana svakog sledi iz inordera: šta je levo od roditelja, a šta desno. LeetCode rezultat ispisuje po nivoima: ${code(`[${tree.format(root)}]`)}.` });
      return f;
    },
    draw(f, input) {
      const { ino, post } = input, n = post.length, k = ino.indexOf(post[n - 1]);
      return [...drawTree(f, input), ...row("i", ROW.ino, "inorder: levo, čvor, desno", ino, (i) => (f.done ? "found" : f.read && i === k ? "active" : f.read > 1 && i > k ? "compare" : "idle")),
        ...row("p", ROW.post, "postorder: levo, desno, čvor", post, backward(f, n, f.read))];
    },
    article: [
      ["Šta se traži", `
        <p>Od dva niza treba sastaviti stablo i vratiti koren. Prvi primer sa LeetCode-a:</p>
        <pre>inorder   = [9, 3, 15, 20, 7]
postorder = [9, 15, 7, 20, 3]
stablo    = [3, 9, 20, null, null, 15, 7]</pre>
        <p>Zadatak je par zadatku <a href="../leetcode_0105_tree_from_preorder_inorder/index.html">105</a>, gde je umesto postordera dat preorder. Ko je njega rešio, ima skoro sve. Razlika je u jednoj stvari, i baš na njoj se najčešće greši.</p>`],
      ["Gde su koreni", `
        <p>Za bilo koje podstablo postorder izgleda ovako:</p>
        <pre>[ levo podstablo ][ desno podstablo ][ koren ]</pre>
        <p>Koren je na kraju, a neposredno ispred njega je <b>koren desnog</b> podstabla. Do korena levog se stiže tek kad se preskoči celo desno. Zato se, čitajući otpozadi, prvo gradi desna strana.</p>`],
      ["Ogledalo", `
        <p>Postorder otpozadi je čvor, desno, levo. To je preorder stabla u kom su levo i desno zamenili mesta. I inorder otpozadi je inorder tog istog stabla u ogledalu.</p>
        <p>Dakle, svako rešenje zadatka 105 može da se prevede ovamo: oba niza se čitaju od kraja, a svako „levo“ postaje „desno“. Opštu sliku daje stranica ${concept("stablo-iz-obilazaka", "Stablo iz obilazaka")}.</p>`],
      ["Može li i od početka", `
        <p>Može, ali to je drugačiji postupak. Od početka postorder daje prvo decu, pa roditelja. Stablo tada ne može da raste od korena, nego se sastavlja odozdo, od gotovih delova. To radi treće rešenje, i kod preordera nema svog para: tamo roditelj uvek stigne pre dece.</p>`],
      ["Zamke", `
        <ul><li><b>Prvo levo, iz navike.</b> Ako se otpozadi prvo gradi levo, ono uzme koren desnog podstabla, i sve dalje je pogrešno.</li>
        <li><b>Redosled parametara.</b> Ovde je inorder prvi, a u zadatku 105 drugi. Oba su ${code("Vec<i32>")}, pa kompajler zamenu ne može da primeti.</li>
        <li><b>Jedno dete.</b> Broj ispred korena je levo dete kad desnog nema. O tome odlučuje inorder, a ne postorder.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Nizovi su iste dužine, od 1 do 3000.</li>
        <li>Vrednosti su od −3000 do 3000 i sve su različite.</li>
        <li>Nizovi pripadaju istom stablu, pa se to u rešenjima ne proverava.</li></ul>`],
    ],
  };

  // ---------- 1. sečenje ----------
  const split = {
    id: "secenje", tab: "1. Sečenje", name: "Sečenje nizova", file: "split_slices", title: "Skini koren sa kraja, preseci ostatak", height: 400,
    time: "O(n²)", space: "O(h)",
    lead: "Poslednji u postorderu je koren. Koliko je brojeva ispred njega u inorderu, toliko ih na početku postordera pripada levom podstablu. Oba niza se seku i postupak se ponavlja.",
    pro: "Svaki poziv ima svoje isečke, pa je svejedno da li se prvo gradi levo ili desno", con: "Koren se traži redom, a za lanac ulevo je uvek na samom kraju",
    why: [["Prednost", "Jedino rešenje gde redosled poziva ne može da se pogreši."], ["Mana", "Vreme zavisi od oblika stabla i u najgorem slučaju je kvadratno."]],
    frames({ ino, post, root }) {
      const f = [], made = {};
      let steps = 0, first = true, showRight = true;
      f.push({ i: [0, ino.length], p: [0, post.length], tree: {}, steps, hl: ["build(&inorder, &postorder)"], say: "Na početku su oba isečka celi nizovi. Koren će svaki put biti na <b>kraju</b> postordera, a rez na istom mestu u oba niza, brojano od početka." });
      const go = (i, p) => {
        if (p[0] >= p[1]) return;
        const at = p[1] - 1, val = post[at], k = ino.indexOf(val), left = k - i[0], right = i[1] - k - 1;
        steps += left + 1;
        made[val] = "active";
        f.push({ i, p, k, at, tree: { ...made }, steps, hl: left || right ? ["let left_len = inorder.iter().position(|&x| x == val)?;", "let (left_post, right_post) = rest.split_at(left_len);"] : ["let (&val, rest) = postorder.split_last()?;"],
          say: first ? `Sa kraja se skida ${val}. U inorderu je na ${left + 1}. mestu, ${left ? `pa je ispred njega ${left}. Prvih ${left} u postorderu je dakle levo podstablo, a sve između njih i korena je desno${right ? `, njih ${right}` : ", a ovde tu nema ničega"}` : right ? `pa ispred njega nema nikoga. Levo je prazno, i ceo ostatak postordera, njih ${right}, pripada desnom` : "i to je jedini čvor"}.`
            : !left && !right ? `Ostao je samo ${val}, pa je to list.`
              : `Koren isečka je poslednji, ${val}. ${left ? `Levo: ${nodes(left)}` : "Levo: ništa"}; desno: ${right ? nodes(right) : "ništa"}.${!left && right && showRight ? ` Kad je levo prazno, rez je na samom početku, i ceo ostatak pripada desnom.` : ""}` });
        if (!left && right && !first) showRight = false;
        first = false;
        made[val] = "seen";
        go([i[0], k], [p[0], p[0] + left]);
        go([k + 1, i[1]], [p[0] + left, at]);
      };
      go([0, ino.length], [0, post.length]);
      f.push({ ...finish({ root, post }), steps, hl: ["Some(Rc::new(RefCell::new(node)))"], say: `Sastavljeno je svih ${nodes(post.length)}, uz ${steps} ${plural(steps, "poređenje", "poređenja", "poređenja")} pri traženju korena.` });
      return f;
    },
    draw(f, input) {
      const look = (range, at, cut) => (i) => (f.done ? "found" : !within(i, range) ? "dim" : at == null ? "idle" : i === at ? "active" : within(i, cut) ? "compare" : "seen"), left = f.k == null ? 0 : f.k - f.i[0];
      return [...drawTree(f, input), ...row("i", ROW.ino, `inorder; poređenja do sada: ${f.steps}`, input.ino, look(f.i, f.k, f.i && [f.i[0], f.k])),
        ...row("p", ROW.post, "postorder: levi deo, pa desni, pa koren", input.post, look(f.p, f.at, f.p && [f.p[0], f.p[0] + left]))];
    },
    article: [
      ["Ideja", `
        <p>Ovo je najkraći put od definicije do koda. Koren je na kraju postordera. Kad se skine, ostaju dva podstabla jedno za drugim, i treba znati samo gde je granica između njih. Nju daje inorder: ispred korena je tačno levo podstablo.</p>`],
      ["Zašto se oba niza seku isto", `
        <p>I u inorderu i u postorderu je levo podstablo na samom početku. Zato obe leve polovine imaju istu dužinu i počinju na istom mestu:</p>
        <pre>inorder   = [ levo: left_len ][koren][ desno ]
postorder = [ levo: left_len ][ desno ][koren]</pre>
        <p>To je malo lakše nego kod preordera, gde je koren ispred levog dela, pa su rezovi pomereni za jedan.</p>`],
      ["Zašto ovde redosled nije važan", `
        <p>Svaki poziv dobija svoje isečke i ništa ne deli sa drugima. Da li se prvo gradi levo ili desno, rezultat je isti. Rešenja koja slede koriste jedno zajedničko mesto čitanja, i kod njih pogrešan redosled znači pogrešno stablo.</p>`],
      ["Zašto je tačno", `
        <p>Oba isečka uvek opisuju isto podstablo. To važi na početku, a rez to čuva: leve polovine su zapisi levog podstabla, a desne, bez korena, zapisi desnog. Svaki sledeći isečak je kraći, pa se postupak sigurno završava.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²) u najgorem slučaju.</b> Kad svaki čvor ima samo levo dete, koren je i u inorderu poslednji. Za 3000 čvorova to je 4.501.500 poređenja. Za lanac udesno je koren u inorderu prvi i nađe se odmah, pa je poređenja 3000.</p>
        <p>Traženje od kraja, sa ${concept("rposition", "<code>rposition</code>")}, samo zameni ta dva slučaja: tada je skup lanac udesno.</p>
        <p><b>Memorija, O(h).</b> Isečci su samo pogledi u ulazne nizove.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("split_last()?")} vraća <b>prvo poslednji</b> element, pa ostatak, što je obrnuto od redosleda u nizu. Vidi ${concept("split-first", "split_first i split_last")}.</li>
        <li>Prazan isečak nema poslednji, pa ${code("?")} odmah završi poziv sa ${code("None")}. To je ujedno i kraj rekurzije.</li>
        <li>${code("split_at(left_len)")} ne može da prekine program: ${code("left_len")} je najviše dužina ostatka, jer je koren već skinut.</li></ul>`],
    ],
  };

  // ---------- 2. tabela mesta ----------
  const table = {
    id: "tabela", tab: "2. Tabela mesta", name: "Tabela mesta", file: "position_table", title: "Koreni se skidaju sa kraja, prvo desno", height: 420,
    time: "O(n)", space: "O(n)",
    lead: "Mesto svake vrednosti u inorderu se upiše u tabelu. Postorder se ne seče, nego se koreni <b>skidaju sa kraja</b>, a pošto je tamo desno podstablo, ono se gradi prvo.",
    pro: "Linearno za svaki oblik, a od sečenja se razlikuje u svega nekoliko redova", con: "Heš tabela košta otprilike koliko i ceo ostatak posla",
    why: [["Prednost", "Najpoznatije linearno rešenje, lako za objašnjavanje."], ["Zamka", "Sa zamenjenim redom dva poziva se i dalje prevodi, ali ne radi."]],
    frames({ ino, post, root }) {
      const f = [], made = {}, n = post.length;
      let read = 0, first = true, empty = false;
      f.push({ range: [0, n], read, tree: {}, hl: ["places.insert(val, place);"], say: "Jedan prolaz kroz inorder upisuje u tabelu gde je koja vrednost. Mesto je ispisano ispod svakog polja." });
      const go = (a, b, side, up) => {
        const val = post[n - 1 - read++], k = ino.indexOf(val), left = k - a, right = b - k - 1;
        made[val] = "active";
        f.push({ range: [a, b], k, read, tree: { ...made }, hl: ["let val = roots.pop()?;", "let middle = places[&val];"], say: first ? `Sa kraja postordera se skida ${val}. Tabela kaže mesto ${k}, pa levo ostaju mesta pre ${k}, a desno posle njega. ${right ? `Na kraju niza je sada ${post[n - 1 - read]}, koren <b>desnog</b> podstabla.` : "Desno je prazno."}`
          : `Sa kraja se skida ${val}, ${side} dete čvora ${up}. Mesto mu je ${k}. ${!left && !right ? "Opseg ima samo njega, pa je list." : `Desno ${right ? `${plural(right, "ostaje", "ostaju", "ostaje")} ${nodes(right)}` : "nema nikoga"}, levo ${left ? `${plural(left, "ostaje", "ostaju", "ostaje")} ${nodes(left)}` : "nema nikoga"}.`}` });
        if (first && right && left) f.push({ range: [k + 1, b], k: null, ahead: true, read, tree: { ...made }, hl: ["node.right = build(roots, places, middle + 1..range.end);"], say: `Zato prvo ide desni poziv, sa mestima ${right > 1 ? `${k + 1}–${b - 1}` : k + 1}. Da je prvi bio levi, skinuo bi ${post[n - 1 - read]} i stavio ga levo od ${val}, iako u inorderu stoji desno.` });
        first = false;
        made[val] = "seen";
        for (const [x, y, name] of [[k + 1, b, "desno"], [a, k, "levo"]]) {
          if (x < y) { go(x, y, name, val); continue; }
          if (!empty && (left || right)) { empty = true; f.push({ range: [a, b], read, tree: { ...made }, hl: ["if range.is_empty() {"], say: `${name[0].toUpperCase() + name.slice(1)} od ${val} je opseg prazan. Poziv se vraća pre nego što išta skine, pa ${post[n - 1 - read] ?? "ostatak"} čeka onoga kome pripada.` }); }
        }
      };
      go(0, n);
      f.push({ ...finish({ root, post }), read, hl: ["build(&mut postorder, &places, 0..inorder.len())"], say: `Postorder je ispražnjen od kraja do početka, a svako mesto je pročitano iz tabele jednom.` });
      return f;
    },
    draw(f, input) {
      const n = input.post.length;
      return [...drawTree(f, input), ...row("i", ROW.ino, "inorder, i ispod svakog polja njegovo mesto iz tabele", input.ino, (i) => (f.done ? "found" : !within(i, f.range) ? "dim" : i === f.k ? "active" : f.ahead ? "seen" : f.k != null ? (i < f.k ? "compare" : "seen") : "idle"), { sub: (i) => i }),
        ...row("p", 368, "postorder: koreni se skidaju sa kraja", input.post, backward(f, n, f.read))];
    },
    article: [
      ["Ideja", `
        <p>Sečenje pri svakom korenu ponovo prelazi inorder. ${concept("hes-tabela", "Heš tabela")} to zameni jednim čitanjem: ključ je vrednost, a podatak njeno mesto.</p>
        <p>Pošto se mesta znaju, dovoljno je da poziv pamti opseg u inorderu. Isečak postordera mu ne treba, jer je koren podstabla koje je na redu uvek na kraju niza.</p>`],
      ["Zašto prvo desno", `
        <p>Posle skidanja korena na kraju niza je koren desnog podstabla, a iza cele desne strane, dublje u nizu, levo. Ako desni poziv skine tačno svoje brojeve, na kraju ostane baš koren levog.</p>
        <p>Obrnut redosled bi levom podstablu dodelio brojeve desnog. Za ${code("inorder = [2, 1, 3]")} i ${code("postorder = [2, 3, 1]")} bi levi poziv skinuo 3, čije je mesto 2, izvan opsega koji mu pripada. Program bi nastavio sa besmislenim opsezima.</p>`],
      ["Zašto je tačno", `
        <p>Svaki poziv skine tačno onoliko brojeva koliko mesta ima u njegovom opsegu, i to baš svoje. Za prazan opseg ne skine nijedan. Za neprazan skine koren, pa desni poziv skine svoje, pa levi svoje. To je redosled kojim ti brojevi stoje u postorderu, gledano od kraja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> u proseku: za 3000 čvorova je to 3000 upisa u tabelu, 3000 čitanja i 6001 poziv. <b>Memorija, O(n)</b>, zbog tabele. Postorder se troši u mestu, pa za njega ništa dodatno ne treba.</p>`],
      ["Zamke", `
        <ul><li><b>Zajedničko mesto čitanja.</b> Svi pozivi skidaju iz istog niza. Zato nijedan ne sme da skine broj pre nego što proveri da mu opseg nije prazan.</li>
        <li><b>Granice opsega.</b> Desni počinje od ${code("middle + 1")}, levi se završava ispred ${code("middle")}. Koren ne pripada nijednom.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Parametar je ${code("mut postorder")}: funkcija je vlasnik niza, pa sme da ga troši. ${code("pop()")} je ovde prirodna radnja, jer ${code("Vec")} najjeftinije skida baš sa kraja. Vidi ${concept("push-i-pop", "push i pop")}.</li>
        <li>${code("roots.pop()?")} vraća ${code("None")} kad je niz prazan. Uz proveru opsega se to ne dešava, ali ${code("?")} je kraće od ${code("unwrap")} i ne može da prekine program.</li>
        <li>Tabela se posle pravljenja samo čita, pa je pozivi dobijaju kao ${code("&HashMap")}. Niz se menja, pa ide kao ${code("&mut Vec")}. Vidi ${concept("hashmap", "HashMap")}.</li></ul>`],
    ],
  };

  // ---------- 3. gotova podstabla ----------
  const ready = {
    id: "gotova", tab: "3. Gotova podstabla", name: "Gotova podstabla", file: "ready_subtrees", title: "Roditelj stiže posle dece i skuplja ih", height: 495,
    time: "O(n)", space: "O(n)",
    lead: "Jedino koje postorder čita <b>od početka</b>. Kad čvor stigne, njegova deca su već gotova i čekaju na steku. Prepoznaje ih po tome što se u inorderu naslanjaju na njega.",
    pro: "Bez rekurzije, a svaki čvor nastaje jednom, sa već poznatom decom", con: "I dalje mu je potrebna tabela mesta",
    why: [["Prednost", "Brojevi mogu da stižu jedan po jedan, i u svakom trenutku postoje samo gotova podstabla."], ["Mana", "Heširanje ga čini sporijim od rešenja bez tabele."]],
    frames({ ino, post, root }) {
      const f = [], made = {}, stack = [];
      let read = 0, leaf = 0, right = 0, left = 0;
      const snap = (x) => f.push({ read, stack: stack.map((s) => ({ ...s })), tree: { ...made }, ...x });
      snap({ hl: ["places.insert(val, place);"], say: "I ovde prvo ide tabela mesta, ispisana ispod inordera. Posle nje se postorder čita običnim redom, sleva nadesno." });
      for (const val of post) {
        read++;
        const k = ino.indexOf(val), taken = [];
        let a = k, b = k + 1;
        const r = stack.at(-1)?.a === k + 1 ? stack.pop() : null;
        if (r) { b = r.b; taken.push(`${r.val} desno`); }
        const l = stack.at(-1)?.b === k ? stack.pop() : null;
        if (l) { a = l.a; taken.push(`${l.val} levo`); }
        for (const s of [r, l]) if (s) made[s.val] = "compare";
        made[val] = "active";
        const next = stack.at(-1);
        stack.push({ val, a, b });
        const hl = [...(r ? ["node.right = Some(right.node);"] : []), ...(l ? ["node.left = Some(left.node);"] : []), "stack.push(Ready { start, end, node });"];
        snap({ now: k, span: [a, b], hl, say: !r && !l
          ? `${leaf++ ? `Stiže ${val}, mesto ${k}.` : `Stiže ${val}, na mestu ${k}.`} ${next ? `Na vrhu je ${next.val}, ${next.a === next.b - 1 ? `sa mestom ${next.a}` : `sa mestima ${next.a}–${next.b - 1}`}, a ni sa jedne strane se ne dodiruje sa ${k}. Dakle ${val} nema dece, i samo čeka.` : `Stek je prazan, pa dece nema. Ovo je list, i čeka roditelja.`}`
          : `Stiže ${val}, mesto ${k}. ${r ? `Na vrhu je ${r.val}, a ono u inorderu počinje na mestu ${k + 1}, odmah iza: to je <b>desno</b> dete.${right++ ? "" : " Desno se proverava prvo, jer je završeno poslednje."} ` : ""}${l ? `${r ? "Ispod njega je" : "Na vrhu je"} ${l.val}, koje se završava na mestu ${k - 1}, tik ispred: to je <b>levo</b> dete.${left++ ? "" : " Čvor i deca su sada jedno podstablo."} ` : ""}Zajedno zauzimaju ${a === b - 1 ? `mesto ${a}` : `mesta ${a}–${b - 1}`}.` });
        for (const s of [r, l]) if (s) made[s.val] = "seen";
        made[val] = "seen";
      }
      snap({ ...finish({ root, post }), hl: ["stack.pop().map(|ready| ready.node)"], say: `Postorder je pročitan, a na steku je samo jedno podstablo, sa svim mestima. Njegov vrh, ${root.val}, je koren.` });
      return f;
    },
    draw(f, input) {
      const { ino, post, root } = input;
      return [...drawTree(f, input), ...row("i", ROW.ino, "inorder, i ispod svakog polja njegovo mesto iz tabele", ino, (i) => (f.done ? "found" : i === f.now ? "active" : f.span && within(i, f.span) ? "compare" : f.stack.some((s) => within(i, [s.a, s.b])) ? "seen" : "idle"), { sub: (i) => i }),
        ...row("p", 364, "postorder, od početka", post, (i) => (f.done ? "found" : i === f.read - 1 ? "active" : i < f.read ? "seen" : "idle")),
        ...strip("gotova podstabla bez roditelja, sa mestima koja zauzimaju", f.stack.map((s) => s.val), Math.max(levels(root), 3), { y: 432, sub: f.stack.map((s) => (s.a === s.b - 1 ? s.a : `${s.a}–${s.b - 1}`)) })];
    },
    article: [
      ["Ideja", `
        <p>Ostala rešenja postorder čitaju otpozadi, jer im treba prvo koren. Ovo ga čita onako kako je napisan i gradi stablo <b>odozdo</b>. Postorder garantuje da se roditelj pojavi tek pošto su oba njegova podstabla potpuno zapisana.</p>
        <p>Na ${concept("stek", "steku")} su gotova podstabla koja još nemaju roditelja. Uz svako se pamti koji deo inordera zauzima.</p>`],
      ["Kako se prepoznaju deca", `
        <p>Svako podstablo u inorderu zauzima neprekidan niz mesta. Levo podstablo se završava tačno ispred čvora, a desno počinje tačno iza njega. Dakle, za čvor na mestu ${code("place")}:</p>
        <ul><li>desno dete je podstablo sa ${code("start == place + 1")};</li>
        <li>levo dete je podstablo sa ${code("end == place")}.</li></ul>
        <p>Dovoljno je pogledati vrh. Desno podstablo je zapisano poslednje, pa je iznad levog.</p>`],
      ["Zašto susedno podstablo mora da bude dete", `
        <p>Može li se neko podstablo T nasloniti na čvor x, a da mu nije dete? Pošto je T već gotovo, a x tek stiže, T nije iznad x. Ako nije ni ispod, onda su razdvojeni na nekom zajedničkom pretku: T je u njegovom levom delu, a x u desnom. U inorderu je taj predak između njih, pa se ne dodiruju. Znači, ko se dodiruje, taj je ispod x, i to neposredno, jer bi njegov roditelj inače bio gotov i pokupio ga.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor jednom uđe na stek i najviše jednom izađe, a za svaki se jednom čita tabela. <b>Memorija, O(n)</b>, zbog tabele.</p>
        <p>Stek je kraći nego što bi se očekivalo. Lanac ga drži na jednom članu, jer svaki sledeći čvor odmah pokupi prethodni. Duži je kad mnogo levih podstabala čeka svoje roditelje, i tada ih ima najviše koliko je stablo visoko.</p>`],
      ["Zamke", `
        <ul><li><b>Prvo levo.</b> Ako čvor ima oba deteta, levo nije na vrhu. Provera bi ga promašila, i ostalo bi na steku zauvek.</li>
        <li><b>Proširivanje opsega.</b> Novo podstablo zauzima mesta čvora i oba deteta. Ko upiše samo mesto čvora, roditelj iznad ga kasnije ne prepozna.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Čvor se popuni dok je još obična promenljiva ${code("node")}, pa se tek na kraju stavi u ${code("Rc<RefCell>")}. Zato nema nijednog ${code("borrow_mut")}.</li>
        <li>${code("stack.last().is_some_and(...)")} je pitanje „postoji li vrh i važi li za njega“. Vidi ${concept("is-some-and-i-is-none-or", "is_some_and")}.</li>
        <li>${code("Ready")} je struktura definisana unutar funkcije. Vidi se samo u njoj, i kod može ceo da se nalepi na LeetCode.</li>
        <li>Skidanjem sa steka podstablo prelazi u vlasništvo roditelja. Ništa se ne kopira, i brojači u ${concept("rc-i-refcell", "Rc")} ostaju na jedan.</li></ul>`],
    ],
  };

  // ---------- 4. sopstveni stek ----------
  const stacked = {
    id: "stek", tab: "4. Stek otpozadi", name: "Stek otpozadi", file: "explicit_stack", title: "Ko još čeka levo dete", height: 455,
    time: "O(n)", space: "O(h)",
    lead: "Oba niza se čitaju od kraja. Svaki nov broj je desno dete vrha steka, osim ako inorder kaže da je desna strana vrha završena. Tada ide levo od poslednjeg završenog.",
    pro: "Bez rekurzije i bez tabele, a na dugim lancima najbrže u merenju", con: "Nijedan red koda ne pokazuje jasno zašto je tačan",
    why: [["Prednost", "Dubina stabla je ograničena samo memorijom, a ne stack-om programa."], ["Mana", "Veza ka detetu se upisuje naknadno, kroz <code>borrow_mut</code>."]],
    frames({ ino, post, root }) {
      const n = post.length, vals = [...post].reverse(), order = [...ino].reverse();
      const f = [], made = { [vals[0]]: "active" }, stack = [vals[0]];
      let o = 0, read = 1, lefts = 0, rights = 0;
      const snap = (x) => f.push({ read, order: o, stack: [...stack], tree: { ...made }, ...x });
      snap({ hl: ["let mut stack = vec![root.clone()];"], say: `Poslednji u postorderu, ${vals[0]}, je koren. I inorder se gleda od kraja: prvi na redu je ${order[0]}, najdesniji čvor celog stabla.` });
      made[vals[0]] = "seen";
      while (read < n) {
        const val = vals[read++], popped = [];
        while (stack.length && stack.at(-1) === order[o]) { popped.push(stack.pop()); o++; }
        if (popped.length) {
          const up = popped.at(-1);
          for (const v of popped) made[v] = "compare";
          snap({ hl: ["parent = stack.pop();", "order.next();"], say: `${lefts ? `Stiže ${val}.` : `Stiže ${val}, a vrh steka je baš broj koji je u inorderu na redu, ${popped[0]}. Desno od njega više nema nikoga, pa ${val} ne može tamo.`} ${popped.length === 1 ? `Skida se ${popped[0]}` : `Skidaju se ${popped.join(", ")}: kod svakog je desna strana završena`}. ${stack.length ? `Novi vrh je ${stack.at(-1)}, a na redu je ${order[o]}, pa se staje.` : `Stek je prazan, a na redu je ${order[o]}.`}` });
          for (const v of popped) made[v] = "seen";
          made[val] = "active"; made[up] = "compare"; stack.push(val);
          snap({ hl: ["parent.borrow_mut().left = Some(child.clone());"], say: lefts++ ? `${val} je levo dete poslednjeg skinutog, ${up}.` : `${val} ide <b>levo od poslednjeg skinutog</b>, čvora ${up}.${popped.length > 1 ? ` Kod ostalih skinutih je levo prazno: da nije, inorder bi posle njih dao nekog drugog.` : ""}` });
          made[up] = "seen";
        } else {
          const up = stack.at(-1);
          made[val] = "active"; made[up] = "compare"; stack.push(val);
          snap({ hl: ["top.borrow_mut().right = Some(child.clone());"], say: rights++ ? `Na redu u inorderu je ${order[o]}, a ne ${up}. Zato je ${val} desno dete čvora ${up}.` : `Vrh je ${up}, a inorder od kraja kaže ${order[o]}. Dakle desno od ${up} ima još nekoga. Prvi iz tog podstabla je upravo stigao: ${val} je desno dete čvora ${up}.` });
          made[up] = "seen";
        }
        made[val] = "seen";
      }
      snap({ ...finish({ root, post }), hl: ["Some(root)"], say: "Postorder je pročitan do početka. Sve veze su upisane usput, pa ostaje samo da se vrati koren." });
      return f;
    },
    draw(f, input) {
      const n = input.post.length;
      return [...drawTree(f, input), ...row("i", ROW.ino, "inorder, otpozadi: istaknut je onaj koji je na redu", input.ino, backward(f, n, f.order + 1)),
        ...row("p", ROW.post, "postorder, otpozadi: istaknut je nov čvor", input.post, backward(f, n, f.read)), ...strip("stek, vrh je desno", f.stack, Math.max(levels(input.root), 3))];
    },
    article: [
      ["Ideja", `
        <p>Otpozadi postorder daje čvor, pa desno, pa levo. Posle svakog čvora sledi ili njegovo desno dete ili levo dete nekog čvora koji je ostao nedovršen. Na ${concept("stek", "steku")} su baš ti nedovršeni: čvorovi od kojih se otišlo desno, ili koji su upravo stigli.</p>
        <p>U poređenju sa istim postupkom u <a href="../leetcode_0105_tree_from_preorder_inorder/index.html#stek">zadatku 105</a>, zamenjeni su smer čitanja i strane. Uslov za skidanje je ostao isti.</p>`],
      ["Šta kaže inorder", `
        <p>Inorder otpozadi zapisuje desno, čvor, levo. Kad je na redu baš čvor sa vrha, sve desno od njega je već prošlo. Sledeći iz postordera zato mora da bude levo od nekog završenog. Skidaju se svi završeni zaredom, a nov čvor ide levo od poslednjeg.</p>`],
      ["Primer sa tri skidanja", `
        <p>U početnom primeru, kad stigne 3, na steku su 6, 9 i 7. Inorder od kraja je 2, 7, 9, 6, 1…, a dvojka je već potrošena. Vrhovi 7, 9 i 6 se poklope jedan za drugim i svi se skinu. Trojka je zato levo dete čvora 6, korena, iako je pre nje pročitan list duboko u desnom delu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Najviše n ulazaka na stek i n izlazaka, dakle najviše 6000 operacija za najveći ulaz.</p>
        <p><b>Memorija, O(h).</b> Ovde je najgori lanac <b>udesno</b>, jer niko ne može da se skine dok se ne stigne do dna. Kod lanca ulevo je na steku uvek samo jedan čvor.</p>`],
      ["Zamke", `
        <ul><li><b>Obrnut samo jedan niz.</b> Postorder i inorder moraju da se čitaju u istom smeru. Ako se inorder čita od početka, poklapanja znače nešto sasvim drugo.</li>
        <li><b>Provera jednom umesto u petlji.</b> Više čvorova može da se završi odjednom, kao u primeru iznad.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("into_iter().rev()")} čita niz od kraja bez ikakvog premeštanja. Vidi ${concept("rev", "rev")}. ${code("peekable()")} iza toga radi kao i obično; vidi ${concept("peekable", "peekable")}.</li>
        <li>${code("top.borrow().val")} u uslovu traje samo koliko i poređenje. Zato red niže sme da menja stek, i kasnije čvor kroz ${concept("borrow-i-borrow-mut", "<code>borrow_mut</code>")}.</li>
        <li>${code("child.clone()")} pravi drugog vlasnika, za roditelja, a prvi ostaje na steku.</li></ul>`],
    ],
  };

  // ---------- 5. granica ----------
  const stop = {
    id: "granica", tab: "5. Granica", name: "Granica podstabla", file: "stop_value", title: "Desno do korena, levo do tuđe granice", height: 455, best: true, technique: ["Tree from traversals", "Recursion"],
    time: "O(n)", space: "O(h)",
    lead: "Oba niza se čitaju od kraja. Desno podstablo traje dok u inorderu ne dođe na red njegov koren, a levo dok ne dođe granica celog podstabla. Mesta se nigde ne računaju.",
    pro: "Jedno poređenje po pozivu, bez tabele i bez naknadnih veza", con: "Na dugim lancima je sporije od steka, jer otvara poziv za svaki nivo",
    why: [["Zašto je izabrano", "Linearno je za svaki oblik, ne zauzima ništa osim poziva, a na razgranatim stablima je u vrhu merenja."], ["Na šta paziti", "Desni poziv mora da bude prvi. To je cela razlika u odnosu na preorder."]],
    frames({ ino, post, root }) {
      const n = post.length, vals = [...post].reverse(), order = [...ino].reverse(), f = [], made = {}, stops = [null];
      let read = 0, o = 0, opened = 0, created = 0, sawEmpty = false, sawLeft = false, sawFar = false;
      const name = (s) => (s == null ? "kraj" : s), at = () => (o < n ? order[o] : null);
      const snap = (x) => f.push({ read, order: o, stops: stops.map(name), tree: { ...made }, ...x });
      snap({ first: true, hl: ["&mut postorder.into_iter().rev(),", "&mut inorder.into_iter().rev().peekable(),"], say: `Oba niza su okrenuta. Prvi koren je ${vals[0]}, a prvi u inorderu ${order[0]}. Granica celog stabla je „kraj“: ispred prvog člana inordera nema ničega.` });
      const go = (node, stop, parent) => {
        const val = vals[read++];
        made[val] = "active"; stops.push(val);
        snap({ hl: ["let right = build(roots, order, Some(val));"], say: `${opened++ ? `Koren je ${val}.` : `Koren je ${val}. Otpozadi inorder prvo daje sve desno od ${val}, pa sam ${val}. Zato se prvo gradi desno, sa granicom ${val}.`} ${node.right ? `Na redu je ${at()}, dakle desno nije prazno.` : sawEmpty ? `Na redu je baš ${val}, pa desno nema nikoga.` : `Desni poziv dobija granicu ${val}.`}` });
        if (!node.right && !sawEmpty) { sawEmpty = true; snap({ hl: ["if order.peek().copied() == stop {"], say: `Na redu u inorderu je ${at()}, ista vrednost kao granica. Između njih nema nikoga, pa poziv vraća ${code("None")}. Postorder pri tom nije ni pipnut.` }); }
        made[val] = "compare";
        if (node.right) go(node.right, val, val);
        stops.pop(); o++;
        made[val] = "active";
        if (node.left) {
          snap({ hl: ["order.next();", "let left = build(roots, order, stop);"], say: `Desno od ${val} je gotovo i ${val} se preskače. ${sawLeft ? `Levo, sa granicom ${name(stop)}: na redu je ${at()}, dakle ima nekoga.` : `Levo podstablo je u inorderu poslednji deo celog podstabla, pa se završava na istoj granici: ${name(stop)}. Na redu je ${at()}, dakle ima nekoga.`}` });
          sawLeft = true; made[val] = "compare";
          stops.push(stop); go(node.left, stop, val); stops.pop();
          made[val] = "active";
          snap({ hl: ["Some(Rc::new(RefCell::new(TreeNode { val, left, right })))"], say: `Vratila su se oba poziva, pa nastaje čvor ${val} sa svojom decom.` });
        } else {
          const far = !sawFar && stop != null && stop !== parent;
          if (far) sawFar = true;
          snap({ hl: ["order.next();", "Some(Rc::new(RefCell::new(TreeNode { val, left, right })))"], say: `${val} se preskače, a na redu je ${at() == null ? "kraj niza" : at()}, što je granica. Levo je zato prazno, i nastaje ${node.right ? `čvor ${val}` : `list ${val}`}.${created++ ? "" : " Listovi nastaju prvi, a koren poslednji."}${far ? ` Ovde granica ${stop} nije roditelj (to je ${parent}), nego predak od kog se otišlo desno.` : ""}` });
        }
        made[val] = "seen";
      };
      go(root, null, null);
      f.push({ ...finish({ root, post }), read, order: o, stops: [], hl: ["&mut postorder.into_iter().rev(),", "&mut inorder.into_iter().rev().peekable(),"], say: `Oba niza su potrošena, svaki u jednom prolazu od kraja ka početku. Stablo je gotovo.` });
      return f;
    },
    draw(f, input) {
      const n = input.post.length;
      return [...drawTree(f, input), ...row("i", ROW.ino, "inorder, otpozadi: istaknut je onaj koji je na redu", input.ino, (i) => { const s = backward(f, n, f.order + 1)(i); return s === "idle" && input.ino[i] === f.stops.at(-1) ? "compare" : s; }),
        ...row("p", ROW.post, "postorder, otpozadi: koreni", input.post, backward(f, n, f.first ? 1 : f.read)), ...strip("granice otvorenih poziva; poslednja važi sada", f.stops, levels(input.root) + 1)];
    },
    article: [
      ["Ideja", `
        <p>Podstablo u inorderu zauzima neprekidan deo. Kad se ide otpozadi, jedino što treba znati jeste koja vrednost stoji <b>tik ispred</b> tog dela. Čim ona dođe na red, podstablo je gotovo.</p>
        <p>Za desno podstablo čvora x ta vrednost je x. Za levo je ona ista koja važi za celo podstablo čvora x, jer je levo na samom njegovom početku.</p>`],
      ["Šta se promenilo u odnosu na preorder", `
        <table><thead><tr><th></th><th><a href="../leetcode_0105_tree_from_preorder_inorder/index.html#granica">105, preorder</a></th><th>106, postorder</th></tr></thead><tbody>
        <tr><td>smer čitanja</td><td>od početka</td><td>od kraja</td></tr>
        <tr><td>prvi poziv</td><td>levo, do korena</td><td>desno, do korena</td></tr>
        <tr><td>drugi poziv</td><td>desno, do stare granice</td><td>levo, do stare granice</td></tr>
        <tr><td>granica je predak od kog se otišlo</td><td>levo</td><td>desno</td></tr></tbody></table>
        <p>Sve četiri promene su jedna te ista: ogledalo. Nijedna ne sme da se izostavi. Okrenuti nizovi sa starim redosledom poziva daju stablo u kom su zamenjene sve strane.</p>`],
      ["Zašto je tačno", `
        <p>Posmatraj jedan poziv. Pre njega su oba niza potrošena tačno do kraja njegovog podstabla. Ako je na redu granica, podstablo je prazno. Ako nije, sledeći iz postordera je koren, jer je on u svom podstablu poslednji zapisan.</p>
        <p>Desni poziv potroši desno podstablo i stane na korenu. Koren se preskoči. Levi poziv potroši ostatak i stane na granici. Posle toga su oba niza potrošena tačno do početka podstabla, i pozivalac može da nastavi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Za 3000 čvorova ima 6001 poziv, i svaki jednom uporedi broj na redu sa granicom. Ni oblik stabla ni vrednosti na to ne utiču.</p>
        <p><b>Memorija, O(h)</b> za otvorene pozive. Za uravnoteženo stablo od 3000 čvorova ih je 13, a za lanac 3001. Testovi prave i lanac najveće dozvoljene dužine, na obe strane.</p>`],
      ["Zamke", `
        <ul><li><b>Levo pre desnog.</b> Najčešća greška. Kod se prevodi i ništa ne prekida, a rezultat je stablo u ogledalu. Test sa samo jednim čvorom to ne otkriva.</li>
        <li><b>Redosled polja nije redosled poziva.</b> U ${code("TreeNode { val, left, right }")} levo piše prvo, ali su obe vrednosti već izračunate, desna pre leve.</li>
        <li><b>Okrenut samo postorder.</b> Granica se traži u inorderu, pa i on mora da ide od kraja.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("into_iter().rev()")} troši niz sa zadnje strane. ${code("Vec")} se ne okreće i ništa se ne prepisuje. Vidi ${concept("rev", "rev")}.</li>
        <li>Funkcija prima ${code("impl Iterator")}, pa joj je svejedno da li je iterator okrenut. Ista funkcija bi radila i za zadatak 105, samo sa zamenjenim stranama.</li>
        <li>Poređenje ${code("order.peek().copied() == stop")} je nad dva ${code("Option<i32>")}. Kraj niza i granica celog stabla su oba ${code("None")}, pa za kraj nije potreban poseban uslov.</li>
        <li>Čvor se pravi tek kad su oba deteta poznata, pa ${concept("rc-i-refcell", "<code>RefCell</code>")} niko usput ne otvara.</li></ul>`],
    ],
  };

  const numbers = (text, name) => text.replace(/[[\]\s]/g, "").split(",").filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t)) throw new Error(`${name}: „${t}“ nije ceo broj.`); return Number(t); });

  LC.start({
    number: 106, title: "Construct Binary Tree from Inorder and Postorder Traversal", difficulty: "Srednje", url: "https://leetcode.com/problems/construct-binary-tree-from-inorder-and-postorder-traversal/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: stablo se u programima čuva sa vezama ili oznakama praznih mesta, a ne kao dva obilaska",
      summary: "Napravi binarno stablo od njegovog inorder i postorder zapisa.",
      topics: ["Binary tree", "Recursion"],
      techniques: ["Tree traversal", "Divide and conquer", "Recursion", "Symmetry", "Tree from traversals"],
      structures: ["Binary tree", "HashMap", "Stack", "Vec"],
      rust: ["borrow and borrow_mut", "clone", "is_some_and and is_none_or", "Slice", "? operator", "peekable", "position", "push and pop", "Rc and RefCell", "rev", "split_at", "split_first and split_last", "while let", "with_capacity"],
    },
    input: {
      fields: [{ id: "i", label: "inorder", size: 24 }, { id: "p", label: "postorder", size: 24 }],
      presets: [
        { label: "Tri čvora gotova odjednom", values: { i: "8, 3, 5, 1, 6, 9, 7, 2", p: "8, 5, 1, 3, 7, 2, 9, 6" } },
        { label: "LeetCode 1", values: { i: "9, 3, 15, 20, 7", p: "9, 15, 7, 20, 3" } },
        { label: "LeetCode 2", values: { i: "-1", p: "-1" } },
        { label: "Lanac ulevo", values: { i: "1, 2, 3, 4, 5", p: "1, 2, 3, 4, 5" } },
        { label: "Lanac udesno", values: { i: "1, 2, 3, 4, 5", p: "5, 4, 3, 2, 1" } },
        { label: "Samo levo dete", values: { i: "2, 1", p: "2, 1" } },
        { label: "Puno stablo", values: { i: "4, 2, 5, 1, 6, 3, 7", p: "4, 5, 2, 6, 7, 3, 1" } },
      ],
      parse(q) {
        const ino = numbers(q.i, "inorder"), post = numbers(q.p, "postorder");
        if (!ino.length) throw new Error("inorder: treba bar jedan broj.");
        if (post.length !== ino.length) throw new Error("Nizovi moraju da budu iste dužine.");
        if (ino.length > MAX_NODES) throw new Error(`Za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (ino.some((v) => Math.abs(v) > 3000)) throw new Error("Vrednosti su od −3000 do 3000.");
        if (new Set(ino).size < ino.length) throw new Error("inorder: vrednosti moraju da budu različite.");
        if (post.some((v) => !ino.includes(v)) || new Set(post).size < post.length) throw new Error("Nizovi moraju da imaju iste brojeve.");
        const plain = join(ino, post);
        if (!plain) throw new Error("Ne postoji stablo koje ima oba ova zapisa.");
        const root = tree.parse(tree.format(plain));
        if (levels(root) > MAX_LEVELS) throw new Error(`Za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        return { ino, post, root };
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
      valid({ ino, post }, ans) { const got = walk(tree.parse(ans)); return String(got.ino) === String(ino) && String(got.post) === String(post); },
    },
    scenes: [task, split, table, ready, stacked, stop],
    compare: {
      nLabel: "broj čvorova", race: [10, 100, 1000, 3000],
      layouts: [["random", "nasumičan oblik"], ["balanced", "uravnoteženo"], ["left", "lanac ulevo"], ["right", "lanac udesno"]],
      benchNote: "Najmanja od pet medijana, <code>cargo run --release</code>, Intel i7-3930K. Svako merenje ide u novom procesu i svaki poziv dobija drugačije stablo. Oslobađanje rezultata se ne meri, a oslobađanje ulaznih nizova se meri kod svih. Zadatak dozvoljava najviše 3000 čvorova.",
      verdictTitle: "Izabrano: granica podstabla, otpozadi",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); }, us = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : `${num(v < 1e4 ? Math.round(v / 100) / 10 : Math.round(v / 1000))} µs`);
        const kinds = { random: "nasumičan oblik", balanced: "uravnoteženo", left: "lanac ulevo", right: "lanac udesno" }, names = { split_slices: "sečenje", position_table: "tabela", ready_subtrees: "gotova podstabla", explicit_stack: "stek" };
        const big = at("random", 3000), even = at("balanced", 3000), bad = at("left", 3000);
        const loses = Object.keys(names).map((s) => [names[s], Object.keys(kinds).flatMap((l) => { const on = bench[l].filter((r) => r[s] < r.stop_value * 0.9); return on.length ? [`${kinds[l]} (${on.map((r) => `n = ${num(r.n)}: ${Math.round((1 - r[s] / r.stop_value) * 100)} %`).join(", ")})`] : []; })]).filter(([, l]) => l.length);
        return `<p>Ima najbolju složenost i po vremenu i po memoriji, a po čvoru radi najmanje: dva poređenja i jedno zauzimanje. Nasumično stablo od 3000 čvorova napravi za ${us(big.stop_value)}, a uravnoteženo za ${us(even.stop_value)}.</p>
        <ul><li><b>Zašto ne sečenje:</b> zavisi od oblika. Lanac ulevo od 3000 čvorova mu uzima ${us(bad.split_slices)}, prema ${us(bad.stop_value)} kod izabranog, dakle ${x(bad.split_slices, bad.stop_value)} puta više.</li>
        <li><b>Zašto ne tabela mesta:</b> za nasumično stablo iste veličine traje ${x(big.position_table, big.stop_value)} puta koliko izabrano. Razlika je cena heširanja.</li>
        <li><b>Zašto ne gotova podstabla:</b> nema rekurzije i svaki čvor nastaje odjednom, ali i ono počiva na tabeli, pa je odnos ${x(big.ready_subtrees, big.stop_value)}. Vredi kad brojevi postordera stižu jedan po jedan.</li>
        <li><b>Zašto ne stek otpozadi:</b> iste je složenosti. Za nasumičan oblik i 3000 čvorova je odnos ${x(big.explicit_stack, big.stop_value)}, za uravnotežen ${x(even.explicit_stack, even.stop_value)}, a za lanac udesno ${x(at("right", 3000).explicit_stack, at("right", 3000).stop_value)}. Razumljivost je presudila za rekurziju, a stek ostaje izbor za vrlo duboka stabla.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 10 % je brže ovo: ${loses.map(([s, l]) => `<b>${s}</b>, ${l.join("; ")}`).join(". ")}.` : "ni na jednoj merenoj veličini nije sporije za više od 10 %."}</li></ul>`;
      },
      article: [
        ["Tri načina da se pročita postorder", `
          <p>Pošto je koren na kraju, svako rešenje mora da izabere smer. Od toga zavisi i kako stablo raste.</p>
          <table><thead><tr><th>rešenje</th><th>kako čita postorder</th><th>kako stablo raste</th></tr></thead><tbody>
          <tr><td>sečenje</td><td>uzima kraj svakog isečka</td><td>odozgo, redosled strana nije važan</td></tr>
          <tr><td>tabela mesta</td><td>od kraja</td><td>odozgo, prvo desno</td></tr>
          <tr><td>gotova podstabla</td><td><b>od početka</b></td><td>odozdo, deca pre roditelja</td></tr>
          <tr><td>stek otpozadi</td><td>od kraja</td><td>odozgo, prvo desno</td></tr>
          <tr><td>granica</td><td>od kraja</td><td>koreni se čitaju odozgo, a čvorovi nastaju odozdo</td></tr></tbody></table>`],
        ["Da li je ovo samo zadatak 105", `
          <p>Jeste, ako se oba niza okrenu i na kraju u celom stablu zamene strane. Takvo rešenje je tačno, ali stablo prelazi još jednom i krije suštinu. Jednostavnije je da se odmah čita od kraja i da prvi poziv bude desni.</p>
          <p>Ono što u zadatku 105 nema para jeste treće rešenje. Preorder od početka daje roditelja pre dece, pa tamo gotova podstabla ne mogu da čekaju roditelja. Mogla bi samo kad bi se preorder čitao otpozadi. ${concept("simetrija", "Simetrija")} između dva zadatka je, dakle, potpuna, samo što je u svakom drugi smer prirodan.</p>`],
        ["Šta košta u merenju", `
          <p>Svako rešenje mora da zauzme n čvorova, i to je zajednički deo koji se ne može izbeći. Razliku pravi ostatak: dva rešenja sa heš tabelom plaćaju upis i čitanje za svaki broj, a granica i stek samo porede susedne brojeve.</p>
          <p>Sečenje je posebna priča. Na većini oblika je blizu najbržih, jer je pregled kratkog niza vrlo jeftin. Na lancu ulevo je daleko najsporije, i to je razlog što nije izabrano: zadatak takvo stablo dozvoljava.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Opšti slučaj:</b> granica.</li>
          <li><b>Stablo od stotina hiljada nivoa:</b> stek otpozadi, uz oslobađanje koje nije rekurzivno.</li>
          <li><b>Postorder stiže kao tok podataka:</b> gotova podstabla, jer ne moraju da čekaju kraj. Inorder mora da bude poznat unapred.</li>
          <li><b>Treba brzo napisati nešto tačno za mala stabla:</b> sečenje.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Prevod na zadatak 105.</b> Okretanje nizova, gotovo rešenje i zamena strana. Isti posao uz dodatni prolaz.</li>
          <li><b>Sečenje sa tabelom mesta.</b> Između prva dva rešenja: isečci ostaju, a koren se nalazi preko tabele. Složenost je kao kod tabele, a prenosi se više podataka po pozivu.</li>
          <li><b>Niz od 6001 polja umesto heš tabele.</b> Moguć je jer su vrednosti od −3000 do 3000. Verovatno bi ubrzao rešenja sa tabelom, ali ih ne bi oslobodio nje. Vidi ${concept("direktno-adresiranje", "direktno adresiranje")}.</li></ul>`],
      ],
    },
  });
})();
