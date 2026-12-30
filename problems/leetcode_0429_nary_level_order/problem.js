// N-ary Tree Level Order Traversal: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, W, nary } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodesOf = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const vals = (ns) => ns.map((n) => n.val);
  const list = (v) => `[${v.join(", ")}]`;
  const lists = (rows) => code(`[${rows.map((r) => list(vals(r))).join(", ")}]`);
  const words = (v) => (v.length < 2 ? v.join("") : `${v.slice(0, -1).join(", ")} i ${v.at(-1)}`);

  // ---------- crtanje ----------
  const MAX_NODES = 10, MAX_LEVELS = 5, MAX_VAL = 10000, SIZE = 36, CELL = 40, STEP = 44, GAP = 14;
  const all = (n) => (n ? [n, ...n.children.flatMap(all)] : []);
  const textSize = (t) => (String(t).length > 4 ? 11 : String(t).length > 3 ? 13 : 16);
  /** Plitko stablo dobija više mesta u visinu, da veze ka krajnjoj deci ne pređu preko braće. */
  const place = (root) => ({ y: 36, width: 540, dx: 50, dy: [0, 110, 110, 108, 74, 57][nary.levels(root).length] });
  /** Stablo, sa rednim brojem nivoa levo od njega. `look(id)` vraća stanje čvora. */
  function drawTree(root, look) {
    if (!root) return [mark.text("none", W / 2, 120, "prazno stablo", { anchor: "middle", cls: "label", size: 18 })];
    const spot = place(root), left = Math.min(...[...nary.place(root, spot).values()].map((s) => s.x)) - SIZE / 2 - 10;
    return [...nary.marks(root, { ...spot, size: SIZE, look: (n) => ({ state: look(n.id) }) }),
      ...nary.levels(root).map((_, d) => mark.text(`d${d}`, left, spot.y + d * spot.dy + 4, `nivo ${d}`, { anchor: "end", cls: "label", size: 12 }))];
  }
  /** Red polja na stalnom mestu. `key` polja je čvor, pa se isto polje pomera kad mu se promeni mesto. */
  function strip(key, y, label, items, slots) {
    const left = (W - slots * STEP + STEP - CELL) / 2;
    return [mark.text("l" + key, left + (slots * STEP - STEP + CELL) / 2, y - 10, label, { anchor: "middle", cls: "label", size: 14 }),
      ...items.map((o, i) => mark.cell(key + o.id, left + i * STEP, y, CELL, 34, o.t, { size: textSize(o.t), state: o.state, sub: o.sub }))];
  }
  /** Dva niza: širi nivo ne staje pored drugog, pa stoje jedan ispod drugog. */
  const pair = (y, a, b, wide) => { const left = (W - wide * STEP + STEP - CELL) / 2 + 40; return [["current", a, y], ["next", b, y + 44]].flatMap(([name, items, at]) => [mark.text("l" + name, left - 14, at + 22, name, { anchor: "end", cls: "label", size: 14 }), ...items.map((o, i) => mark.cell("w" + o.id, left + i * STEP, at, CELL, 34, o.t, { size: textSize(o.t), state: o.state }))]); };
  /** Rezultat: grupe polja, po jedna za nivo. Grupa odmah dobija širinu celog nivoa, da se susedne ne bi pomerale. */
  function result(y, root, rows, look, done) {
    const levels = nary.levels(root), total = Math.max(CELL, all(root).length * STEP + (levels.length - 1) * GAP - 4);
    const m = [mark.text("lo", W / 2, y - 10, "rezultat", { anchor: "middle", cls: "label", size: 14 })];
    if (!root && done) m.push(mark.text("lz", W / 2, y + 22, "[ ] nijedan nivo", { anchor: "middle", size: 15 }));
    let x = (W - total) / 2;
    rows.forEach((row, d) => {
      const width = levels[d].length * STEP - STEP + CELL;
      m.push(mark.text(`g${d}`, x + width / 2, y + 50, `nivo ${d}`, { anchor: "middle", cls: "label", size: 12 }));
      row.forEach((n, i) => m.push(mark.cell(`o${n.id}`, x + i * STEP, y, CELL, 34, n.val, { size: textSize(n.val), state: look(n.id, d) })));
      x += width + GAP + 4;
    });
    return m;
  }
  const copy = (rows) => rows.map((r) => [...r]);
  const has = (rows, id) => rows.some((r) => r.some((n) => n.id === id));
  const cells = (ns, state) => ns.map((n, i) => ({ id: n.id, t: n.val, state: typeof state === "function" ? state(n, i) : state }));
  const answerOf = (rows) => rows.map(vals);
  const wide = (root) => Math.max(1, ...nary.levels(root).map((l) => l.length));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Nivoi stabla u kom čvor ima koliko god dece", height: 440,
    lead: "Dato je stablo u kom svaki čvor ima spisak dece, dug koliko god. Treba vratiti vrednosti nivo po nivo: koren, pa sva njegova deca, pa sva njihova deca. Svaki nivo je poseban spisak, sleva nadesno.",
    frames({ root }) {
      const levels = nary.levels(root), f = [], up = {};
      for (const n of all(root)) for (const c of n.children) up[c.id] = n;
      f.push({ rows: [], now: [], say: root ? "Nivo je broj koraka od korena. Koren je na nivou 0, njegova deca na nivou 1, i tako dalje. Koliko dece neki čvor ima, na nivo ne utiče." : "Stablo bez ijednog čvora je dozvoljeno. Nema nijednog nivoa, pa je rezultat prazan spisak." });
      levels.forEach((row, d) => {
        const i = row.findIndex((n, k) => k && up[n.id] !== up[row[k - 1].id]), a = row[i - 1], b = row[i];
        const between = i > 0 ? levels[d - 1].slice(levels[d - 1].indexOf(up[a.id]) + 1, levels[d - 1].indexOf(up[b.id])) : [];
        f.push({ rows: levels.slice(0, d + 1), now: row.map((n) => n.id), say: `Nivo ${d}: ${code(list(vals(row)))}.${i > 0 ? ` Čvorovi ${a.val} i ${b.val} su u rezultatu susedi, a nemaju istog roditelja${between.length ? `; između njihovih roditelja ${between.length === 1 ? "je i" : "su i"} ${words(vals(between))}, bez dece` : ""}. U stablu ih ništa ne povezuje.` : d === 0 ? " Koren je uvek sam." : ""}` });
      });
      f.push({ rows: levels, now: [], done: true, answer: answerOf(levels), say: `Rezultat je ${lists(levels)}${root ? `: ${levels.length} ${plural(levels.length, "nivo", "nivoa", "nivoa")}, svaki kao poseban spisak` : ""}.` });
      return f;
    },
    draw: (f, { root }) => { const look = (id) => (f.done ? "found" : f.now.includes(id) ? "active" : has(f.rows, id) ? "seen" : "idle"); return [...drawTree(root, look), ...result(360, root, f.rows, look, f.done)]; },
    article: [
      ["Šta se traži", `
        <p>Rezultat je niz nizova, po jedan za svaki nivo. Primer: koren 1 ima decu 3, 2 i 4, a trojka decu 5 i 6. Rezultat je ${code("[[1], [3, 2, 4], [5, 6]]")}. Ovaj redosled se zove ${concept("obilazak-po-nivoima", "obilazak po nivoima")}.</p>
        <p>Isto pitanje za binarno stablo postavlja zadatak ${problem("0102", "level_order", "", "102")}. Razlika je u čvoru: umesto levog i desnog mesta ima jedan spisak dece. Šta to menja, piše na stranici ${concept("stablo-sa-vise-dece", "N-ary tree")}.</p>`],
      ["Kako se stablo zadaje", `
        <p>U zapisu ${code("1, null, 3, 2, 4, null, 5, 6")} prvo stoji koren, a onda grupe dece redom po nivoima, odvojene sa ${code("null")}. Prazna grupa su dva ${code("null")} zaredom. Ovde ${code("null")} nije prazno mesto u stablu, kao kod binarnog, nego kraj grupe.</p>`],
      ["U čemu je teškoća", `
        <p>Čvor zna samo za svoju decu. Sused na istom nivou može da bude dete sasvim drugog čvora. Nivo zato mora ili da se unapred skupi, ili da svaki čvor zna u koji spisak treba da se upiše. Tri rešenja su tri načina za to: jedan red i brojanje, rekurzija koja nosi dubinu, i dva odvojena niza.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 10<sup>4</sup>.</li><li>Visina je najviše 1.000.</li><li>Broj dece nije ograničen: koren sme da ima i svih 9.999 ostalih.</li></ul>
        <p>Visina odlučuje o rekurziji, a širina o rešenjima koja drže ceo nivo.</p>`],
      ["U Rustu", `
        <p>LeetCode ovaj zadatak nema u Rustu. Čvor je ovde prevod njegovog: ${code("NaryNode { val, children: Vec<Rc<RefCell<NaryNode>>> }")}, a potpis je ${code("fn level_order(root: Option<Rc<RefCell<NaryNode>>>) -> Vec<Vec<i32>>")}. Dugme „Kopiraj za LeetCode“ zato daje kod koji se tamo ne može predati.</p>`],
      ["Zamke", `
        <ul><li><b>Prazno stablo.</b> Rezultat je ${code("[]")}, a ne ${code("[[]]")}.</li>
        <li><b>Čvor bez dece usred nivoa.</b> U rezultatu ne ostavlja ni rupu ni prazan spisak.</li>
        <li><b>Granica nivoa.</b> Broj čvorova na sledećem nivou se ne može izračunati iz tekućeg. Nema pravila „najviše duplo“, kao kod binarnog.</li></ul>`],
    ],
  };

  // ---------- 1. red ----------
  const queue = {
    id: "red", tab: "1. Red", name: "Red sa brojanjem", file: "queue", title: "Zapamti koliko ih je, pa skini baš toliko", height: 480, technique: ["Breadth-first search", "Level-order traversal"],
    time: "O(n)", space: "O(n)",
    lead: "Čvorovi čekaju u redu. Kad neko izađe, sva njegova deca staju na kraj. Pre svakog nivoa se prebroji koliko ih u redu ima, i tačno toliko se skine.",
    pro: "Opšti postupak, isti kao za najkraći put kroz mrežu", con: "Dva nivoa su pomešana u istom redu, pa granicu čuva samo jedan broj",
    why: [["Prednost", "Radi i za mreže u kojima se slojevi ne mogu unapred razdvojiti."], ["Zamka", "Dužina reda se čita pre petlje. U petlji se već menja."]],
    frames({ root }) {
      const f = [], rows = [];
      let q = root ? [root] : [], left = 0, told = 0;
      const snap = (o) => f.push({ rows: copy(rows), q: [...q], left, ...o });
      snap({ hl: ["root.into_iter().collect();"], say: root ? `U redu čeka samo koren, ${root.val}.` : "Koren ne postoji, pa je red prazan od početka." });
      while (q.length) {
        const d = rows.length;
        left = q.length; rows.push([]);
        snap({ hl: ["let count = queue.len();"], say: d === 0 ? "Pre svakog nivoa se zapamti koliko je čvorova u redu. Sada je to 1. Toliko će ih biti skinuto, ma ko u međuvremenu ušao." : `U redu ${left === 1 ? "je jedan čvor" : `${plural(left, "je", "su", "je")} ${nodesOf(left)}`}, i to je tačno ceo nivo ${d}: svi roditelji su izašli, a sva njihova deca su ušla.` });
        while (left) {
          const n = q.shift(), kids = n.children;
          left--; rows[d].push(n); q.push(...kids);
          snap({ at: n.id, hl: ["level.push(node.val);", ...(kids.length ? ["queue.extend(node.children.iter().cloned());"] : [])], say: `Izlazi ${n.val} i ide u nivo ${d}. ${kids.length ? `Na kraj ${kids.length > 1 ? "staju njegova deca" : "staje njegovo dete"}, ${words(vals(kids))}${left ? `${told++ ? "" : ", iza onih koji još čekaju sa ovog nivoa"}` : ""}.` : "Dece nema, pa niko ne ulazi."}${left ? "" : " Skinuto je koliko je i zapamćeno, pa je nivo gotov."}` });
        }
      }
      snap({ done: true, answer: answerOf(rows), hl: ["while !queue.is_empty() {"], say: root ? `Red je prazan, pa dubljih nivoa nema. Rezultat je ${lists(rows)}.` : "Petlja se ne izvrši nijednom, i rezultat je prazan spisak." });
      return f;
    },
    draw(f, { root }) {
      return [...drawTree(root, (id) => (f.done ? "found" : f.at === id ? "active" : f.q.some((n) => n.id === id) ? "compare" : has(f.rows, id) ? "seen" : "idle")),
        ...strip("q", 308, f.left ? `red, izlazi se levo; još ${f.left} sa ovog nivoa` : "red, izlazi se levo", cells(f.q, (_, i) => (i < f.left ? "compare" : "idle")), Math.min(12, wide(root) + 2)), ...result(398, root, f.rows, (id) => (f.done ? "found" : f.at === id ? "active" : "seen"), f.done)];
    },
    article: [
      ["Ideja", `
        <p>${concept("pretraga-u-sirinu", "Pretraga u širinu")} prvo obilazi ono što je blizu, pa ono što je dalje. Deca staju na kraj reda, pa dolaze na red tek posle svih koji su čekali pre njih. Tako čvorovi izlaze tačno po nivoima.</p>
        <p>Pošto stablo nema krugova, nije potrebno pamtiti ko je već viđen.</p>`],
      ["Zašto je granica tačna", `
        <p>Tvrdnja: na početku svakog kruga su u redu tačno svi čvorovi nivoa d, sleva nadesno. Za d = 0 je to koren. Krug skine baš te čvorove, a svaki od njih na kraj doda svu svoju decu. Kad prođu svi, u redu je tačno nivo d + 1, i to u istom redosledu.</p>
        <p>Dok krug traje, u redu su pomešana dva nivoa. Zato se broj pamti <b>pre</b> petlje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor jednom uđe i jednom izađe. Broj dece jednog čvora nije ograničen, ali je zbir po svim čvorovima n − 1, jer je svako dete nečije tačno jednom.</p>
        <p><b>Memorija, O(n)</b> za najširi nivo. Kad je sve pod korenom, u redu je 9.999 veza, oko 80 KB. Kod lanca je u njemu po jedan čvor.</p>`],
      ["Zamke", `
        <ul><li><b>${code("while i < queue.len()")}</b> umesto zapamćenog broja: dužina raste dok se skida, pa se nivoi spoje.</li>
        <li><b>Uklanjanje sa početka običnog niza.</b> ${code("Vec::remove(0)")} pomera sve ostale, pa je za širok nivo ukupno kvadratno.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("queue.extend(node.children.iter().cloned())")} dodaje celu grupu. ${code("cloned")} pravi nove veze ka istoj deci, a ne nove čvorove. Vidi ${concept("extend", "extend")}.</li>
        <li>${concept("vecdeque", "VecDeque")} je kružni niz: i dodavanje na kraj i skidanje sa početka su O(1).</li>
        <li>${code("Vec::with_capacity(count)")}: širina nivoa je poznata, pa se njegov spisak zauzme jednom.</li></ul>`],
    ],
  };

  // ---------- 2. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "2. Rekurzija", name: "Rekurzija sa dubinom", file: "recursive", title: "Svako u spisak svog nivoa", height: 490, technique: ["Depth-first search", "Recursion"],
    time: "O(n)", space: "O(h)",
    lead: "Obilazak ide u dubinu, dakle ne po nivoima. To ne smeta: svaki poziv zna svoju dubinu, pa vrednost upisuje pravo u spisak tog nivoa.",
    pro: "Najkraći kod, i ne pravi nijednu novu vezu ka čvorovima", con: "Dubina poziva je visina stabla, a spiskovi nivoa rastu pomalo",
    why: [["Prednost", "Kad je stablo plitko i široko, na stek ne ide ceo nivo, nego samo put."], ["Mana", "Bez granice na visinu lanac može da prepuni stack."]],
    frames({ root }) {
      const f = [], rows = [], open = [];
      const snap = (o) => f.push({ rows: copy(rows), open: [...open], ...o });
      snap({ hl: ["let mut out = Vec::new();"], say: root ? "Spiskovi nivoa još ne postoje. Svaki nastaje kad prvi čvor stigne na njegovu dubinu." : "Spiskovi nivoa još ne postoje, a kod praznog stabla neće ni nastati." });
      let late = false;
      (function go(n, d) {
        if (!n) return;
        open.push(n);
        const fresh = d === rows.length;
        if (fresh) rows.push([]);
        rows[d].push(n);
        const back = !fresh && !late && d + 1 < rows.length;
        if (back) late = true;
        snap({ at: n.id, hl: [...(fresh ? ["out.push(Vec::new());"] : []), "out[depth].push(node.val);"], say: `${d === 0 ? `Koren ${n.val} je na dubini 0, a spiskova ima 0. Zato se prvo otvara nov, pa se vrednost upisuje u njega.` : fresh ? `${n.val} je prvi čvor na dubini ${d}, pa se za nivo ${d} otvara nov spisak.` : `${n.val} je na dubini ${d}, i dopisuje se na kraj spiska za nivo ${d}.`}${back ? ` Nivo ${rows.length - 1} je već započet, iako nivo ${d} još nije ceo. Nivoi se pune naizmenično, a svaki čvor ipak stigne gde treba.` : ""}` });
        for (const c of n.children) go(c, d + 1);
        open.pop();
      })(root, 0);
      snap({ done: true, answer: answerOf(rows), hl: root ? ["visit(&root.borrow(), 0, &mut out);"] : ["if let Some(root) = root {"], say: root ? `Svi pozivi su završeni. Rezultat je ${lists(rows)}, iako nijedan nivo nije obiđen odjednom.` : "Korena nema, pa se obilazak ne pokreće. Rezultat je prazan spisak." });
      return f;
    },
    draw(f, { root }) {
      return [...drawTree(root, (id) => (f.done ? "found" : f.at === id ? "active" : f.open.some((n) => n.id === id) ? "compare" : has(f.rows, id) ? "seen" : "idle")),
        ...strip("s", 308, "otvoreni pozivi, od korena; ispod je dubina", cells(f.open, (n) => (n.id === f.at ? "active" : "compare")).map((o, i) => ({ ...o, sub: String(i) })), Math.max(1, nary.levels(root).length)), ...result(408, root, f.rows, (id) => (f.done ? "found" : f.at === id ? "active" : "seen"), f.done)];
    },
    article: [
      ["Ideja", `
        <p>Nivoi ne moraju da se <b>obilaze</b> redom da bi se redom <b>zapisali</b>. Koren dobija dubinu 0, a svako dete za jedan veću od roditelja. Ostalo je obična ${concept("pretraga-u-dubinu", "pretraga u dubinu")}, sa petljom kroz decu umesto dva poziva.</p>`],
      ["Zašto je tačno", `
        <p>Svaki čvor se poseti jednom i upiše u spisak sa rednim brojem svoje dubine. Za redosled unutar spiska uzmi dva čvora istog nivoa i njihovog najbližeg zajedničkog pretka. Oni su ispod dva različita deteta tog pretka, a petlja levlje dete obiđe celo pre desnijeg. Zato je levlji čvor upisan ranije.</p>
        <p>Uslov ${code("depth == out.len()")} je dovoljan: roditelj je na dubini za jedan manjoj, i njegov spisak već postoji. Nedostaje najviše jedan.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, po jedan poziv za svaki čvor. Kod binarnog stabla se funkcija poziva i za prazna mesta, a ovde praznih mesta nema.</p>
        <p><b>Memorija, O(h)</b> za otvorene pozive. Kad je sve pod korenom, otvorena su najviše dva, dok red i dva niza tada drže 9.999 veza.</p>`],
      ["Koliko sme u dubinu", `
        <p>Zadatak dozvoljava 1.000 nivoa, i to nije opasno. Izmereno na lancu, u niti sa 2 MB stack-a, koliko Rust daje novoj niti: sa ${code("--release")} prolazi nešto preko 32.000 nivoa, a bez optimizacija skoro 12.000. Dublje od toga program padne, i ta greška se ne može uhvatiti.</p>`],
      ["Zamke", `
        <ul><li><b>Dubina kao zajednički brojač.</b> Ko ga poveća pri ulasku, mora i da ga smanji pri povratku. Parametar to radi sam.</li>
        <li><b>Prerano stajanje.</b> Kad se traži samo prvi nivo sa nekom osobinom, ovaj obilazak ne može da stane dok ne prođe sve. Druga dva mogu.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Pomoćna funkcija prima ${code("&NaryNode")}, a ne ${code("Option")}: u spisku dece praznih mesta nema, pa samo koren može da nedostaje. Njega rešava jedan ${concept("if-let", "if let")}.</li>
        <li>${code("child.borrow()")} važi dok traje poziv za to dete. Otvorenih pozajmljivanja je zato koliko i poziva, sva samo za čitanje. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li>
        <li>Nigde nema ${concept("clone", "clone")}, pa se nijedan brojač vlasnika ne menja.</li></ul>`],
    ],
  };

  // ---------- 3. dva niza ----------
  const two = {
    id: "dva-niza", tab: "3. Dva niza", name: "Tekući i sledeći nivo", file: "current_and_next", best: true, title: "Jedan nivo se čita, drugi se skuplja", height: 520, technique: ["Level-order traversal"],
    time: "O(n)", space: "O(n)",
    lead: "Svaki nivo ima svoj niz. Iz jednog se čita, a u drugi se dodaju cele grupe dece. Na kraju nivoa nizovi zamene uloge, pa se ista memorija koristi iznova.",
    pro: "Granica nivoa se vidi sama od sebe, i grupa dece se doda jednim potezom", con: "Drži do dva cela nivoa odjednom",
    why: [["Zašto ovo", "Ne zavisi od dubine, a nivo se čita pravo kroz niz."], ["Kada ne", "Kad je stablo sigurno plitko, a vrlo široko: rekurzija tada pamti samo put."]],
    frames({ root }) {
      const f = [], rows = [];
      let cur = root ? [root] : [], next = [], told = 0;
      const snap = (o) => f.push({ rows: copy(rows), cur: [...cur], next: [...next], ...o });
      snap({ hl: ["root.into_iter().collect();"], say: root ? `U nizu ${code("current")} je nivo 0, dakle samo koren ${root.val}. Niz ${code("next")} je prazan.` : `Koren ne postoji, pa je ${code("current")} prazan od početka.` });
      while (cur.length) {
        const d = rows.length;
        rows.push([]);
        while (cur.length) {
          const n = cur.shift(), kids = n.children;
          rows[d].push(n); next.push(...kids);
          snap({ at: n.id, hl: ["level.push(node.val);", ...(kids.length ? ["next.extend_from_slice(&node.children);"] : [])], say: `${n.val} ide u nivo ${d}. ${kids.length ? `${kids.length > 1 ? "Cela grupa njegove dece" : "Njegovo jedino dete"}, ${words(vals(kids))}, ide na kraj niza ${code("next")}${told++ ? "" : ", pa se dva nivoa nikad ne pomešaju"}.` : `Dece nema, pa se ${code("next")} ne menja.`}` });
        }
        [cur, next] = [next, cur];
        if (cur.length) snap({ swap: true, hl: ["mem::swap(&mut current, &mut next);"], say: d === 0 ? `Nivo 0 je pročitan. Nizovi zamene uloge: ono što je skupljeno postaje tekući nivo, a ispražnjeni niz čeka sledeći. Ništa se ne prepisuje.` : `Nivo ${d} je pročitan, i nizovi opet zamene uloge. Na redu je nivo ${d + 1}, sa ${cur.length === 1 ? "jednim čvorom" : `${cur.length} ${plural(cur.length, "čvorom", "čvora", "čvorova")}`}.` });
      }
      snap({ done: true, answer: answerOf(rows), hl: ["while !current.is_empty() {"], say: root ? `Poslednji nivo nije imao dece, pa je posle zamene ${code("current")} prazan i petlja staje. Rezultat je ${lists(rows)}.` : "Petlja se ne izvrši nijednom, i rezultat je prazan spisak." });
      return f;
    },
    draw(f, { root }) {
      return [...drawTree(root, (id) => (f.done ? "found" : f.at === id ? "active" : f.cur.some((n) => n.id === id) ? "compare" : has(f.rows, id) ? "seen" : "idle")),
        ...pair(292, cells(f.cur, f.swap ? "active" : "compare"), cells(f.next, "idle"), wide(root)), ...result(438, root, f.rows, (id) => (f.done ? "found" : f.at === id ? "active" : "seen"), f.done)];
    },
    article: [
      ["Ideja", `
        <p>U redu iz prvog rešenja su dva susedna nivoa jedan iza drugog, pa broj kaže gde je granica. Kad svaki nivo ima svoj niz, granica je kraj niza, i broj više nije potreban.</p>`],
      ["Zašto je tačno", `
        <p>Na početku svakog kruga ${code("current")} sadrži tačno sve čvorove nivoa d, sleva nadesno, a ${code("next")} je prazan. Krug za svaki čvor redom doda njegovu decu, pa je na kraju u ${code("next")} ceo nivo d + 1, istim redosledom. Zamena vraća isto stanje za d + 1. Prazan nivo znači da nijedan čvor iznad nema dece, i tada dublje nema ničega.</p>`],
      ["Šta je drugačije nego kod binarnog stabla", `
        <p>U zadatku ${problem("0102", "level_order", "dva-niza", "102")} se u drugi niz dodaju levo i desno dete, svako posebno, uz proveru da li postoji. Ovde deca već stoje jedno do drugog u ${code("Vec")}-u, pa se dodaju kao jedan ${concept("isecak", "isečak")}. Mesto za celu grupu se obezbedi jednom, a ne za svako dete.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Zamena na kraju nivoa je O(1), jer se menjaju samo dva mala zapisa, a ne sadržaj.</p>
        <p><b>Memorija, O(n)</b>: najviše dva susedna nivoa. Kad je sve pod korenom, to je 9.999 veza, oko 80 KB, a niz pri rastu može da zauzme i nešto više. Kod lanca je u svakom nizu najviše jedan čvor.</p>`],
      ["Zamke", `
        <ul><li><b>Samo jedan niz.</b> Dodavanje dece u niz kroz koji petlja upravo prolazi Rust ne dozvoljava, jer je niz već pozajmljen.</li>
        <li><b>Nov niz u svakom krugu.</b> Tačno je, ali na dubokom stablu zauzima i oslobađa memoriju za svaki od 1.000 nivoa.</li>
        <li><b>Obrnut ispis.</b> Zadatak ${problem("0107", "level_order_bottom", "obrtanje", "107")} traži nivoe odozdo naviše. Obilazak ostaje isti, i samo se na kraju obrne spisak nivoa.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("next.extend_from_slice(&node.children)")} kopira sve veze iz jednog niza u drugi i svakom čvoru poveća brojač vlasnika.</li>
        <li>${code("current.drain(..)")} iznosi čvorove i prazni niz, a zauzeto mesto ostaje za sledeći nivo. Vidi ${concept("drain", "Vec::drain")}.</li>
        <li>${concept("mem-swap", "mem::swap")} zameni dva niza bez kopiranja elemenata.</li></ul>`],
    ],
  };

  LC.start({
    number: 429, title: "N-ary Tree Level Order Traversal", difficulty: "Srednje", url: "https://leetcode.com/problems/n-ary-tree-level-order-traversal/", strict: true,
    meta: {
      date: "2026-12-30",
      card: "stablo",
      summary: "Vrati vrednosti stabla sa proizvoljnim brojem dece po nivoima, svaki nivo kao poseban spisak.",
      topics: ["N-ary tree"],
      techniques: ["Breadth-first search", "Depth-first search", "Level-order traversal", "Recursion", "Tree traversal"],
      structures: ["N-ary tree", "Vec", "VecDeque"],
      rust: ["borrow and borrow_mut", "clone", "extend", "if let", "let else", "mem::swap", "Rc and RefCell", "Slice", "Vec::drain", "with_capacity"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 46 }],
      presets: [
        { label: "Susedi bez istog roditelja", values: { t: "5, null, 3, 8, 4, null, 1, null, null, 6, 9, 7, null, 2" } },
        { label: "LeetCode 1", values: { t: "1, null, 3, 2, 4, null, 5, 6" } },
        { label: "Prazno stablo", values: { t: "" } },
        { label: "Jedan čvor", values: { t: "7" } },
        { label: "Lanac", values: { t: "1, null, 2, null, 3, null, 4, null, 5" } },
        { label: "Sve pod korenom", values: { t: "9, null, 1, 2, 3, 4, 5, 6, 7, 8" } },
        { label: "Sve jednako", values: { t: "7, null, 7, 7, null, 7, null, 7, 7, 7" } },
      ],
      parse(v) {
        let root;
        try { root = nary.parse(v.t); } catch (e) { throw new Error(`stablo: ${LC.esc(e.message)}.`); }
        const nodes = all(root);
        if (nodes.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (nary.levels(root).length > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (nodes.some((x) => x.val < 0 || x.val > MAX_VAL)) throw new Error("stablo: vrednosti su od 0 do 10.000.");
        for (const x of nodes) x.val = x.val || 0; // -0 iz unosa je obična nula
        return { root };
      },
      random(rnd) {
        const n = Math.floor(rnd() * (MAX_NODES + 1)), span = [3, 10, MAX_VAL + 1][Math.floor(rnd() * 3)], nodes = [];
        for (let i = 0; i < n; i++) {
          const node = { val: Math.floor(rnd() * span), children: [], depth: 1 };
          if (i) { const free = nodes.filter((x) => x.depth < MAX_LEVELS), up = free[Math.floor(rnd() * free.length)]; node.depth = up.depth + 1; up.children.push(node); }
          nodes.push(node);
        }
        return { root: nary.parse(nary.format(nodes[0])) };
      },
      /** Nezavisno od scena: mesta sa crteža, uređena po visini pa sleva nadesno. */
      valid({ root }, ans) {
        const out = [];
        for (const s of [...nary.place(root).values()].sort((a, b) => a.depth - b.depth || a.x - b.x)) (out[s.depth] ??= []).push(s.node.val);
        return JSON.stringify(ans) === JSON.stringify(out);
      },
    },
    scenes: [task, queue, recursive, two],
    compare: {
      nLabel: "broj čvorova", race: [10, 100, 1000, 10000],
      layouts: [["random", "nasumičan oblik"], ["deep", "duboke grane"], ["wide", "sve pod korenom"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu i svaki poziv dobija drugačije stablo. Kod nasumičnog oblika je roditelj svakog čvora nasumičan raniji čvor, a duboke grane imaju po 999 čvorova ispod korena. Pravljenje i oslobađanje stabla se ne mere, a pomoćna memorija rešenja se meri.",
      verdictTitle: "Izabrano: tekući i sledeći nivo",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 100) / 100);
        const t = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e4) / 100)} ms`);
        const names = { queue: "red", recursive: "rekurzija" }, kinds = { random: "nasumičan oblik", deep: "duboke grane", wide: "sve pod korenom" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((k) => b[k] < b.current_and_next * 0.97).map((k) => `${kinds[l]}, n = ${num(b.n)}, ${names[k]}: ${t(b[k])} prema ${t(b.current_and_next)}`)));
        const r = at("random", 10000), d = at("deep", 10000), w = at("wide", 10000);
        return `<p>Sva tri rešenja su O(n), pa odlučuje merenje na najvećim dozvoljenim stablima. Za 10.000 čvorova nasumičnog oblika dva niza završe za ${t(r.current_and_next)}, rekurzija za ${t(r.recursive)}, a red za ${t(r.queue)}.</p>
        <ul><li><b>Prema redu:</b> isti obilazak, ali grupa dece ide pravo u običan niz, a ne u kružni. Za 10.000 čvorova red traje ${x(r.queue, r.current_and_next)} puta koliko dva niza kod nasumičnog oblika, ${x(d.queue, d.current_and_next)} kod dubokih grana i ${x(w.queue, w.current_and_next)} kad je sve pod korenom.</li>
        <li><b>Prema rekurziji:</b> isti odnosi su ${x(r.recursive, r.current_and_next)}, ${x(d.recursive, d.current_and_next)} i ${x(w.recursive, w.current_and_next)}. Rekurzija ne dira brojače vlasnika, ali joj spiskovi nivoa rastu pomalo, i po čvorovima ide drugim redom.</li>
        <li><b>Gde izabrano gubi, razlike preko 3 %:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom obliku i veličini"}.</li></ul>`;
      },
      article: [
        ["Gde je zapisan nivo", `
          <table><thead><tr><th>rešenje</th><th>nivo se vidi iz</th><th>redosled obilaska</th><th>pamti</th></tr></thead><tbody>
          <tr><td>red</td><td>broja zapamćenog pre petlje</td><td>po nivoima</td><td>delove dva nivoa</td></tr>
          <tr><td>rekurzija</td><td>parametra poziva</td><td>u dubinu</td><td>put od korena</td></tr>
          <tr><td>dva niza</td><td>niza u kom čvor stoji</td><td>po nivoima</td><td>najviše dva nivoa</td></tr></tbody></table>`],
        ["Dubina protiv širine", `
          <p>Kod binarnog stabla nivo može najviše da se udvostruči. Ovde sme odmah posle korena da ima 9.999 čvorova. Tada red i dva niza drže skoro celo stablo, a rekurzija samo dva poziva. Lanac je obrnut slučaj: rekurzija drži 1.000 poziva, a druga dva po jedan čvor.</p>
          <p>Važna je i razlika <b>gde</b> je ta memorija. Nizovi su na heap-u i smeju da rastu, a pozivi su na stack-u, koji je mali. U testu su red i dva niza prošli lanac od 200.000 čvorova, a rekurzija se na njega ne pušta.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Nepoznata dubina, ili treba stati na nekom nivou:</b> dva niza.</li>
          <li><b>Visina je sigurno mala, a stablo vrlo široko:</b> rekurzija, jer ne drži ceo nivo.</li>
          <li><b>Mreža umesto stabla, najkraći put:</b> red, uz spisak već viđenih mesta.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Od korena za svaki nivo ispočetka.</b> Tačno, ali je za duboka stabla kvadratno; prikazano je u zadatku ${problem("0102", "level_order", "od-korena", "102")}.</li>
          <li><b>Dubina uz vrednost, pa sortiranje.</b> Isti zadatak, ${problem("0102", "level_order", "sortiranje", "druga scena")}. Ovde ne donosi ništa novo.</li>
          <li><b>Obilazak u dubinu sa sopstvenim stekom.</b> Rekurzija bez opasnosti od dubine: na steku stoje čvor i njegova dubina. Ideja je ista, a u stek ulaze i sva braća.</li>
          <li><b>Pretvaranje u binarno stablo</b> sa vezama ka detetu i bratu. Nivo se tada čita niz veze ka bratu, ali samo unutar jedne porodice, pa granice nivoa i dalje traže jedno od ova tri rešenja.</li></ul>`],
      ],
    },
  });
})();
