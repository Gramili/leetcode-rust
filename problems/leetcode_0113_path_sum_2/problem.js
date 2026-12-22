// Path Sum II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodesOf = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const pathsN = (n) => `${n} ${plural(n, "put", "puta", "puteva")}`;
  const numbersN = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  /** Prvi put vraća true, kasnije false; za objašnjenja koja se ne ponavljaju. */
  const tick = () => { const seen = new Set(); return (k) => !seen.has(k) && !!seen.add(k); };

  // ---------- zajedničko crtanje ----------
  const MAX_NODES = 11, MAX_LEVELS = 5, SIZE = 36, PLACE = { y: 62, dy: 54, dx: 48 };
  const index = (root) => { const by = {}, up = {}; (function walk(n, p) { if (n) { by[n.id] = n; up[n.id] = p; walk(n.left, n); walk(n.right, n); } })(root, null); return { by, up }; };
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const isLeaf = (n) => !n.left && !n.right;
  const kidsOf = (n) => [n.left, n.right].filter(Boolean);
  const pathTo = (up, n) => (n ? [...pathTo(up, up[n.id]), n] : []);
  const total = (path) => path.reduce((s, n) => s + n.val, 0);
  const list = (p) => `[${p.map((n) => n.val ?? n).join(", ")}]`;
  const ids = (path) => path.map((n) => n.id);
  const sumText = (path) => path.map((n, i) => (i && n.val < 0 ? `(${n.val})` : n.val)).join(" + ");
  const minus = (a, b) => `${a} − ${b < 0 ? `(${b})` : b} = ${a - b}`;
  const counter = (t) => mark.text("count", W / 2, 24, t, { anchor: "middle", cls: "label", size: 15 });
  const note = (key, y, t) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "label", size: 14 });
  const formula = (y, t) => (t ? [mark.text("formula", W / 2, y, t, { anchor: "middle", cls: "strong", size: 16 })] : []);
  /** Stablo, i uz čvor po potrebi broj iz `tags`. Broj stoji sa strane na koju ne ide veza ka roditelju. */
  function drawTree(root, f) {
    const spots = tree.place(root, PLACE), { up } = index(root), tags = [];
    for (const [id, t] of Object.entries(f.tags ?? {})) {
      const s = spots.get(+id), left = up[id]?.left?.id === +id;
      tags.push(mark.text(`h${id}`, s.x + (left ? -1 : 1) * (SIZE / 2 + 3), s.y - 9, String(t), { anchor: left ? "end" : "start", cls: "strong", size: String(t).length > 3 ? 12 : 15 }));
    }
    const state = (id) => (f.hit?.includes(id) ? "found" : f.at === id ? "active" : f.wait?.includes(id) ? "compare" : f.seen?.includes(id) ? "seen" : "idle");
    return [...tree.marks(root, { ...PLACE, size: SIZE, look: (n) => ({ state: state(n.id) }) }), ...tags, ...(root ? [] : [note("none", 130, "prazno stablo")])];
  }
  /** Red polja, uvek oko sredine scene. */
  function strip(key, y, label, items, look = () => "idle", step = 50) {
    const left = (W - Math.max(1, items.length) * step + 4) / 2;
    return [note("l" + key, y - 9, label), ...items.map(({ id, t }, i) => mark.cell(key + id, left + i * step, y, step - 4, 32, t, { size: String(t).length > 7 ? 10 : String(t).length > 5 ? 11 : String(t).length > 3 ? 13 : 16, state: look(i) }))];
  }
  /** Nađeni putevi, po tri u redu. */
  function results(y, found, fresh = -1) {
    const out = [note("lf", y - 9, found.length ? `found: ${pathsN(found.length)}` : "found: još ništa")];
    found.forEach((p, i) => { const row = Math.floor(i / 3), inRow = Math.min(3, found.length - row * 3), t = list(p); out.push(mark.cell("f" + i, (W - inRow * 152 + 6) / 2 + (i % 3) * 152, y + row * 37, 146, 32, t, { size: t.length > 22 ? 10 : t.length > 18 ? 12 : t.length > 14 ? 13 : 15, state: i === fresh ? "found" : "seen" })); });
    return out;
  }
  const pathCells = (p) => p.map((n, i) => ({ id: i, t: n.val }));
  const verdict = (found) => (found.length ? `Odgovor: ${code(`[${found.map(list).join(", ")}]`)}.` : `Odgovor je prazan spisak, ${code("[]")}.`);
  const answerOf = (found) => found.map((p) => p.map((n) => n.val));

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svi putevi sa traženim zbirom", height: 440,
    lead: "Dato je binarno stablo i broj <code>target</code>. Vrati <b>sve</b> puteve od korena do lista na kojima je zbir vrednosti tačno taj broj. Svaki put je spisak vrednosti, od korena naniže.",
    frames({ root, target }) {
      const f = [], found = [], { up } = index(root);
      if (!root) { f.push({ found: [], say: `Stablo bez ijednog čvora je dozvoljeno. Traži se zbir ${target}.` }, { found: [], done: true, answer: [], say: `Nema nijednog lista, pa nema ni puteva. ${verdict([])}` }); return f; }
      f.push({ at: root.id, found: [], say: `Traži se zbir ${target}. Za svaki list postoji tačno jedan put od korena ${root.val}, pa treba proveriti svaki list.` });
      for (const n of tree.inorder(root).filter(isLeaf)) {
        const p = pathTo(up, n), s = total(p), ok = s === target, over = ok && p.some((_, k) => total(p.slice(0, k + 1)) > target);
        if (ok) found.push(p);
        f.push({ at: n.id, wait: ids(p), hit: ok ? ids(p) : [], found: [...found], fresh: ok ? found.length - 1 : -1, text: `${sumText(p)} = ${s}`, say: `Do lista ${n.val}: zbir je ${s}${ok ? `, pa put ${code(list(p))} ulazi u odgovor.${over ? " Usput je zbir bio i veći od traženog, i negativan broj ga je vratio." : ""}${found.length === 1 ? " Za razliku od zadatka Path Sum, ovde se ne staje, jer se traže svi." : ""}` : `, a traži se ${target}. Ovaj put ne ulazi.`}` });
      }
      f.push({ done: true, found: [...found], answer: answerOf(found), hit: [...new Set(found.flatMap(ids))], say: `Svi listovi su pogledani. ${verdict(found)}` });
      return f;
    },
    draw: (f, { root, target }) => [counter(`traži se zbir ${target}`), ...drawTree(root, f), ...formula(325, f.text), ...results(364, f.found, f.fresh)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Obiđi sve puteve od korena do lista i zapiši one čije vrednosti zajedno daju traženi zbir.</p>
        <pre>[5, 4, 8, 11, null, 13, 4, 7, 2, null, null, 5, 1],  22
    ->  [[5, 4, 11, 2], [5, 8, 4, 5]]
[1, 2, 3],  5     ->  []
[1, 2],  0        ->  []</pre>`],
      ["Šta je novo u odnosu na Path Sum", `
        <p>U zadatku <a href="../leetcode_0112_path_sum/index.html">Path Sum</a> se pita samo da li takav put postoji. Ovde treba i sam put, i to svaki. Menjaju se dve stvari:</p>
        <ul><li><b>Nema ranog kraja.</b> I kad je jedan put nađen, mora da se pogleda svaki list.</li>
        <li><b>Naniže mora da putuje ceo put, a ne jedan broj.</b> Broj se kopira besplatno, a niz ne. Na tome se rešenja razlikuju.</li></ul>`],
      ["Izlaz ume da bude veći od ulaza", `
        <p>Isti čvor je na putu do svakog lista ispod sebe, pa se njegova vrednost u rezultatu ponavlja. Neka je stablo lanac od 2500 čvorova, a pod njim još 2500 podeljenih popola, i neka su sve vrednosti nula. Listova je tada 1250, a svaki put ima preko 2500 brojeva. Ulaz je 5000 brojeva, a izlaz preko tri miliona.</p>
        <p>Toliko mora da se upiše, ma kako se radilo. Zato složenost ovde ne može da se izrazi samo brojem čvorova. Sa K je označen broj puteva u rezultatu, a sa h visina stabla, pa je veličina izlaza najviše h · K.</p>`],
      ["Zamke", `
        <ul><li><b>Put koji stane pre lista.</b> Za ${code("[1, 2]")} i zbir 1 je odgovor prazan. Vidi ${concept("put-od-korena-do-lista", "Put od korena do lista")}.</li>
        <li><b>Negativne vrednosti.</b> Prevelik zbir može niže da se vrati, pa grana ne sme da se napusti ranije. U početnom primeru je takav treći put.</li>
        <li><b>Isti brojevi na dva puta.</b> Za ${code("[1, 2, 2]")} i zbir 3 odgovor ima dva jednaka spiska, jer su to dva različita lista.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Stablo ima od 0 do 5000 čvorova.</li>
        <li>Vrednosti i traženi zbir su od −1000 do 1000.</li></ul>
        <p>Redosled puteva u odgovoru nije naglašen. Sva rešenja ovde ih daju sleva nadesno, kako stoje i u primerima.</p>`],
    ],
  };

  // ---------- 1. kopija puta ----------
  const copies = {
    id: "kopije", tab: "1. Kopija puta", name: "Kopija puta", file: "path_copies", title: "Svaki poziv ima svoj niz", height: 490,
    time: "O(n · h)", space: "O(h²)",
    lead: "Svaki čvor napravi nov niz: sve iz roditeljevog, i još sebe. Niko nikome ne menja podatke, pa pri povratku nema šta da se popravlja.",
    pro: "Nema nijednog zajedničkog podatka, pa ni greške pri vraćanju", con: "Put se prepisuje na svakom čvoru, i kad nijedan put nije traženi",
    why: [["Prednost", "Isti način kao kod broja u zadatku Path Sum, samo sa nizom."], ["Mana", "Posao zavisi od dubine, a ne od toga koliko je puteva nađeno."]],
    frames({ root, target }) {
      const f = [], found = [], open = [], tags = {}, seen = [], first = tick();
      let copied = 0;
      const snap = (o) => f.push({ copied, found: [...found], wait: [...open], tags: { ...tags }, seen: [...seen], ...o });
      const start = "visit(root, &[], target_sum, &mut found);";
      snap({ path: [], hl: root ? [start] : ["if let Some(root) = &root {"], say: root ? `Koren ${root.val} dobija prazan put i ceo zbir, ${target}. Uz svaki čvor će pisati koliko još nedostaje posle njega.` : "Koren je prazan, pa se funkcija i ne poziva." });
      const go = (n, above, before) => {
        const rest = before - n.val, path = [...above, n], ok = isLeaf(n) && rest === 0;
        copied += path.length;
        open.push(n.id);
        tags[n.id] = rest;
        if (ok) found.push(path);
        snap({ at: n.id, path, hit: ok ? ids(path) : [], fresh: ok ? found.length - 1 : -1, hl: ["let path = [above, &[node.val]].concat();", ...(ok ? ["found.push(path);"] : isLeaf(n) ? ["return;"] : [])], say: `Čvor ${n.val}: ${above.length ? `prepiše ${numbersN(above.length)} od roditelja i doda sebe` : "niz ima samo njega"}, ${code(list(path))}. ${code(minus(before, n.val))}. ${isLeaf(n) ? (ok ? `List, i ništa ne nedostaje. Ovaj niz ide pravo u rezultat${first("hit") ? ", bez nove kopije, jer ga niko drugi ne koristi" : ""}.` : `List, ali ostatak nije nula${first("miss") ? ", pa se niz baca. Prepisan je uzalud" : ". I ovaj niz se baca"}.`) : rest === 0 && first("zero") ? "Ostatak je nula, ali ovo nije list." : rest < 0 && first("neg") ? "Zbir je prešao traženi, ali ispod može da bude negativan broj." : first("down") ? "Svako dete će dobiti ovaj niz samo na čitanje, i napraviti svoj." : ""}` });
        for (const k of kidsOf(n)) go(k, path, rest);
        open.pop(); seen.push(n.id);
      };
      if (root) go(root, [], target);
      snap({ path: [], done: true, answer: answerOf(found), hit: [...new Set(found.flatMap(ids))], hl: root ? [start] : ["if let Some(root) = &root {"], say: `${root ? `Za ${nodesOf(seen.length)} je upisano ${numbersN(copied)}, a u rezultatu ih je ${found.reduce((s, p) => s + p.length, 0)}. ` : ""}${verdict(found)}` });
      return f;
    },
    draw: (f, { root }) => [counter(`upisano brojeva: ${f.copied}`), ...drawTree(root, f), ...strip("p", 333, f.path.length ? `path, niz samo ovog poziva` : "path", pathCells(f.path), () => "active"), ...results(400, f.found, f.fresh)],
    article: [
      ["Ideja", `
        <p>Kad naniže putuje broj, svako dete dobije svoju kopiju i sve je jednostavno. Isto može i sa nizom. Svaki poziv od roditeljevog puta napravi svoj, duži za jedan, i radi sa njim šta hoće.</p>`],
      ["Zašto je tačno", `
        <p>Na ulasku je ${code("above")} tačan put do roditelja. To važi za koren, gde je prazan, a svako dete dobija put svog roditelja sa dodatim roditeljem. Pošto se gotov niz više ne menja, nijedna grana ne može drugoj da pokvari podatke.</p>`],
      ["Koliko se prepisuje", `
        <p>Čvor na dubini d napravi niz od d brojeva. Za nisko stablo to nije mnogo: kod 5000 čvorova podeljenih popola put nema više od 13 brojeva. Lanac od 5000 čvorova traži 1 + 2 + … + 5000, dakle oko 12,5 miliona upisa, za najviše jedan put u rezultatu.</p>`],
      ["Koliko memorije", `
        <p>Roditeljev niz mora da postoji dok god neko dete nije gotovo. Na dnu lanca zato istovremeno postoje nizovi svih predaka, pa je to opet oko 12,5 miliona brojeva, ili 50 MB, za stablo koje samo zauzima deo jednog megabajta. Zbog toga je memorija O(h²).</p>
        <p>Moglo bi i bolje za lanac: poslednjem detetu roditelj može da preda svoj niz umesto da ga pozajmi. Kod stabla koje se grana to ne menja složenost.</p>`],
      ["Kada je dovoljno dobro", `
        <p>Za plitka stabla, i kad grane treba obraditi nezavisno, na primer u više niti. Tada je to što ništa nije zajedničko prednost, a ne mana.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("[above, &[node.val]].concat()")} spaja dva isečka u nov niz odjednom tačne veličine. Vidi ${concept("join-i-concat", "join i concat")}.</li>
        <li>${code("found.push(path)")} predaje niz rezultatu bez prepisivanja. Posle toga ${code("path")} više ne postoji, pa iza stoji ${code("return")}.</li>
        <li>Deca dobijaju ${code("&path")}, ${concept("isecak", "isečak")} koji samo gleda u roditeljev niz.</li></ul>`],
    ],
  };

  // ---------- 2. veze ka roditelju ----------
  const links = {
    id: "veze", tab: "2. Veze ka roditelju", name: "Veze ka roditelju", file: "parent_links", title: "Put se sastavi tek na kraju", height: 490,
    time: "O(n + h · K)", space: "O(n)",
    lead: "Put se usput ne pamti. Svaki posećen čvor se upiše u niz, zajedno sa mestom svog roditelja. Kad se nađe dobar list, od njega se penje do korena.",
    pro: "Radi uz svaki redosled obilaska, a put koji nije traženi se ni ne sastavlja", con: "Pamti sve posećene čvorove, a ne samo one na putu",
    why: [["Prednost", "Dva broja po čvoru su dovoljna za bilo koji put."], ["Mana", "Put ispadne naopako, pa mora da se obrne."]],
    frames({ root, target }) {
      const f = [], found = [], tags = {}, visited = [], stack = root ? [[root, null, target]] : [], first = tick();
      const snap = (o) => f.push({ found: [...found], visited: visited.map(([n, p]) => ({ id: n.id, t: `${n.val} ↑${p ?? "–"}` })), wait: stack.map(([n]) => n.id), tags: { ...tags }, seen: visited.map(([n]) => n.id), ...o });
      snap({ hl: ["stack.extend(root.map(|root| (root, usize::MAX, target_sum)));"], say: root ? `Na stek ide koren ${root.val}. Roditelja nema, pa uz njega stoji broj mesta koje ne postoji. Na slici je to crtica.` : "Koren je prazan, pa na stek ne ide ništa." });
      while (stack.length) {
        const [n, parent, before] = stack.pop(), rest = before - n.val, here = visited.length, kids = kidsOf(n);
        visited.push([n, parent]);
        tags[n.id] = rest;
        for (const k of [n.right, n.left]) if (k) stack.push([k, here, rest]);
        const ok = !kids.length && rest === 0;
        snap({ at: n.id, cur: [here], hl: ["visited.push((node.val, parent));", ...(kids.length ? ["stack.push((child.clone(), here, rest));"] : [])], say: `Čvor ${n.val} se upisuje na mesto ${here}${parent == null ? "" : `, a uz njega mesto roditelja, ${parent}`}. ${code(minus(before, n.val))}. ${kids.length ? `${kids.map((k) => k.val).join(" i ")} ${kids.length === 1 ? "ide" : "idu"} na stek, i ${kids.length === 1 ? "pamti" : "pamte"} da je roditelj na mestu ${here}.` : ok ? "List, i ništa ne nedostaje." : `List, ali zbir nije dobar.${first("miss") ? " Put se zato ni ne sastavlja, i ništa nije potrošeno uzalud." : ""}`}` });
        if (ok) {
          const climb = [];
          for (let at = here; at != null; at = visited[at][1]) climb.push(at);
          const up = climb.map((i) => visited[i][0]), path = [...up].reverse();
          snap({ at: n.id, cur: climb, hl: ["while let Some(&(val, parent)) = visited.get(at) {", "at = parent;"], say: `Penje se po zapisanim mestima: ${climb.join(" → ")}. Usput se skuplja ${code(list(up))}${first("climb") ? ", dakle od lista ka korenu" : ""}.` });
          found.push(path);
          snap({ at: n.id, cur: climb, hit: ids(path), fresh: found.length - 1, hl: ["path.reverse();", "found.push(path);"], say: `Niz se obrne i upiše: ${code(list(path))}.` });
        }
      }
      snap({ done: true, answer: answerOf(found), hit: [...new Set(found.flatMap(ids))], hl: ["while let Some((node, parent, rest)) = stack.pop() {"], say: `${root ? `Stek je prazan. Put je sastavljen ${found.length ? `samo za ${found.length === 1 ? "jedan list" : `${found.length} ${plural(found.length, "list", "lista", "listova")}`} od ${tree.inorder(root).filter(isLeaf).length}` : "nijednom"}. ` : "Stek je odmah prazan. "}${verdict(found)}` });
      return f;
    },
    draw: (f, { root }) => [counter("visited: vrednost i ↑ mesto roditelja"), ...drawTree(root, f), ...strip("v", 333, f.visited.length ? `visited, mesta od 0 do ${f.visited.length - 1}` : "visited", f.visited, (i) => (f.cur?.includes(i) ? "active" : "seen"), 54), ...results(400, f.found, f.fresh)],
    article: [
      ["Ideja", `
        <p>Većina puteva obično nije tražena, pa je šteta praviti ih. Dovoljno je zapamtiti toliko da put može da se <b>rekonstruiše</b>. Čvor ima samo jednog roditelja, pa je jedan broj po čvoru dovoljan.</p>
        <p>Isti postupak koristi svaka pretraga najkraćeg puta: prvo se traži cilj, a put se sastavi na kraju, unazad.</p>`],
      ["Zašto čvorovi ne mogu sami", `
        <p>${code("TreeNode")} zna svoju decu, ali ne i roditelja. Zato se uz svaki čvor na steku nosi mesto na kom je roditelj upisan u ${code("visited")}. To je običan indeks, a ne veza ka čvoru, pa nema ni brojača vlasnika ni kruga u memoriji.</p>`],
      ["Zašto je tačno", `
        <p>Roditelj se upisuje pre nego što deca stignu na stek, pa je njegovo mesto već poznato i više se ne menja. Penjanje prelazi sa čvora na roditelja dok ne dođe do korena, a to je baš traženi put, unazad.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + h · K).</b> Svaki čvor se poseti jednom, a za svaki od K nađenih puteva se popne najviše h koraka. To je najviše onoliko koliko i sam izlaz ima brojeva, pa bolje od ovoga ne može.</p>
        <p><b>Memorija, O(n).</b> U ${code("visited")} na kraju stoje svi čvorovi, po 16 bajtova.</p>`],
      ["Kada je ovo pravi izbor", `
        <ul><li>Kad se stablo obilazi po nivoima. Tada nema „trenutnog puta“ koji bi mogao da se menja dodavanjem i skidanjem.</li>
        <li>Kad podaci već imaju kolonu sa roditeljem, kao redovi u bazi. Tada je ${code("visited")} već gotov.</li>
        <li>Kad put treba samo za jedan ili dva čvora od mnogo njih.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("usize::MAX")} je mesto koje u nizu ne može da postoji. ${code("visited.get(at)")} za njega vrati ${code("None")}, i petlja se prekine. Posebna provera za koren nije potrebna. Vidi ${concept("get", "get")}.</li>
        <li>${code("while let Some(&(val, parent))")} odmah raspakuje par u dva broja. Ime ${code("parent")} unutar petlje zaklanja ono spoljašnje, ali samo do njenog kraja.</li>
        <li>${code("path.reverse()")} obrće niz na mestu. Vidi ${concept("swap-i-reverse", "swap i reverse")}.</li></ul>`],
    ],
  };

  // ---------- 3. stek sa dubinom ----------
  const truncated = {
    id: "dubina", tab: "3. Stek sa dubinom", name: "Stek sa dubinom", file: "depth_stack", title: "Skrati put na ono što je zajedničko", height: 555,
    time: "O(n + h · K)", space: "O(h)",
    lead: "Postoji samo jedan put. Uz svaki čvor na steku stoji koliko predaka ima, pa se pre njegovog upisa put skrati tačno na toliko.",
    pro: "Jedan niz za sve puteve, bez rekurzije, i isti kod radi nad svakim spiskom sa dubinama", con: "Svaki čvor prođe kroz stek i dobije novog vlasnika",
    why: [["Prednost", "Jedno skraćivanje zamenjuje i nekoliko povrataka."], ["Zamka", "Ispravno je samo ako se svako podstablo obiđe u jednom komadu."]],
    frames({ root, target }) {
      const f = [], found = [], tags = {}, seen = [], stack = root ? [[root, 0, target]] : [], first = tick();
      let path = [];
      const snap = (o) => f.push({ found: [...found], path: [...path], stack: stack.map(([n, d]) => ({ id: n.id, t: `${n.val}: ${d}` })), wait: stack.map(([n]) => n.id), tags: { ...tags }, seen: [...seen], ...o });
      snap({ hl: ["stack.extend(root.map(|root| (root, 0, target_sum)));"], say: root ? `Na stek ide koren ${root.val}. Iza dvotačke je broj predaka, a za koren je to nula.` : "Koren je prazan, pa na stek ne ide ništa." });
      while (stack.length) {
        const [n, depth, before] = stack.pop(), rest = before - n.val, kids = kidsOf(n), gone = path.slice(depth);
        if (gone.length) snap({ at: n.id, gone: depth, hl: ["path.truncate(depth);"], say: `Na redu je ${n.val}, koji ima ${depth} ${plural(depth, "pretka", "pretka", "predaka")}. U nizu ih je ${path.length}, pa se ${gone.length === 1 ? `skida poslednji, ${gone[0].val}` : `odjednom skidaju poslednja ${gone.length}: ${gone.map((x) => x.val).join(" i ")}`}. ${first("cut") ? "Ostaje zajednički početak oba puta." : ""}` });
        path = [...path.slice(0, depth), n];
        tags[n.id] = rest;
        seen.push(n.id);
        for (const k of [n.right, n.left]) if (k) stack.push([k, depth + 1, rest]);
        const ok = !kids.length && rest === 0;
        if (ok) found.push([...path]);
        snap({ at: n.id, hit: ok ? ids(path) : [], fresh: ok ? found.length - 1 : -1, hl: ["path.push(node.val);", ...(ok ? ["found.push(path.clone());"] : kids.length ? ["stack.push((child.clone(), depth + 1, rest));"] : [])], say: `Dodaje se ${n.val}: ${code(list(path))}. ${code(minus(before, n.val))}. ${ok ? "List, i ništa ne nedostaje, pa kopija ide u rezultat." : kids.length ? `${kids.map((k) => k.val).join(" i ")} ${kids.length === 1 ? "čeka" : "čekaju"} na steku, ${kids.length === 1 ? "sa" : "svako sa"} ${depth + 1} ${plural(depth + 1, "pretkom", "pretka", "predaka")}.` : "List, ali zbir nije dobar. Niz se ne popravlja sada, nego kad dođe sledeći čvor."}` });
      }
      snap({ done: true, answer: answerOf(found), hit: [...new Set(found.flatMap(ids))], hl: ["while let Some((node, depth, rest)) = stack.pop() {"], say: `${root ? "Stek je prazan, i svi listovi su pogledani." : "Stek je odmah prazan."} ${verdict(found)}` });
      return f;
    },
    draw: (f, { root }) => [counter(f.gone != null ? `path se skraćuje na ${f.gone}` : "broj uz čvor je ostatak posle njega"), ...drawTree(root, f), ...strip("s", 333, "stack, vrh je desno; iza dvotačke je broj predaka", f.stack, (i) => (i === f.stack.length - 1 ? "active" : "compare")),
      ...strip("p", 399, "path, jedan za celo stablo", pathCells(f.path), (i) => (f.gone != null && i >= f.gone ? "dim" : "active")), ...results(465, f.found, f.fresh)],
    article: [
      ["Ideja", `
        <p>Dva uzastopna čvora u obilasku skoro uvek imaju zajedničke pretke. Umesto da se put za svaki pravi iznova, zadrži se zajednički početak, a zameni samo kraj.</p>
        <p>Koliko je zajedničko vidi se iz jednog broja. Ako čvor ima d predaka, prvih d brojeva u nizu su baš oni.</p>`],
      ["Zašto su prvih d baš pravi preci", `
        <p>Sa steka se uvek skida čvor čiji je roditelj poslednji posećen na svojoj dubini. Kad se roditelj poseti, upiše se na mesto d − 1. Posle njega se, sve do ovog deteta, obilazi samo ono što je ispod tog roditelja, dakle samo dublja mesta. Zato su mesto d − 1 i sva pre njega ostala nepromenjena.</p>
        <p>To važi za obilazak u dubinu. Kod obilaska po nivoima bi između roditelja i deteta bili čvorovi iz drugih grana, i niz bi bio pogrešan. Tada se koriste veze ka roditelju.</p>`],
      ["Zašto ne pop umesto truncate", `
        <p>Petlja ne zna kada se neka grana završila. Ako sledeći čvor na steku visi tri nivoa više, treba skinuti tri broja, a ne jedan. ${code("truncate(depth)")} to rešava bez brojanja, i ne radi ništa kad nema šta da se skine.</p>`],
      ["Gde se ovaj oblik sreće", `
        <p>Ulaz ne mora da bude stablo u memoriji. Dovoljan je spisak redova sa dubinom, gde je roditelj pre dece: uvučen tekst, sadržaj knjige, ispis foldera. Pun put svakog reda se dobija sa ista dva koraka, skrati i dodaj. Primer je na stranici ${concept("put-od-korena-do-lista", "Put od korena do lista")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + h · K).</b> Svaki broj se jednom doda i najviše jednom skine, a kopira se samo za K nađenih puteva.</p>
        <p><b>Memorija, O(h)</b> bez rezultata. Niz ima najviše h brojeva, a na steku je najviše po jedan čvor koji čeka na svakom nivou.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("path.truncate(depth)")} samo smanji dužinu. Memorija niza ostaje, pa sledeći ${code("push")} obično ne traži novu.</li>
        <li>${code("found.push(path.clone())")}: u rezultat mora kopija, jer se ${code("path")} dalje menja. Nova kopija zauzme tačno onoliko mesta koliko ima brojeva. Vidi ${concept("clone", "clone")}.</li>
        <li>Na steku su tri podatka po čvoru. ${code("while let Some((node, depth, rest))")} ih odmah raspakuje.</li></ul>`],
    ],
  };

  // ---------- 4. vraćanje unazad ----------
  const back = {
    id: "vracanje", tab: "4. Vraćanje unazad", name: "Vraćanje unazad", file: "backtracking", best: true, technique: ["Root-to-leaf path", "Backtracking"], title: "Dodaj, siđi, skini", height: 490,
    time: "O(n + h · K)", space: "O(h)",
    lead: "Svi pozivi dele jedan niz. Čvor se na ulasku doda, a na izlasku skine, pa je niz u svakom trenutku baš put do tekućeg čvora. Kopira se samo put koji ulazi u rezultat.",
    pro: "Prepisuje se samo ono što ulazi u odgovor, a nijedan čvor ne dobija novog vlasnika", con: "Otvara onoliko poziva koliko je stablo duboko",
    why: [["Prednost", "Pamti samo jedan put, ma koliko puteva bilo u stablu."], ["Zamka", "Skidanje mora da se izvrši uvek, i za list čiji je zbir dobar."]],
    frames({ root, target }) {
      const f = [], found = [], path = [], tags = {}, seen = [], first = tick(), start = "visit(root, target_sum, &mut Vec::new(), &mut found);";
      const snap = (o) => f.push({ found: [...found], path: [...path], wait: ids(path), tags: { ...tags }, seen: [...seen], ...o });
      snap({ hl: root ? [start] : ["if let Some(root) = &root {"], say: root ? `Postoji jedan prazan niz za put i jedan za rezultat. Koren ${root.val} dobija ceo traženi zbir, ${target}.` : "Koren je prazan, pa se funkcija i ne poziva." });
      const go = (n, before) => {
        const rest = before - n.val, ok = isLeaf(n) && rest === 0, kids = kidsOf(n);
        path.push(n);
        tags[n.id] = rest;
        if (ok) found.push([...path]);
        snap({ at: n.id, hit: ok ? ids(path) : [], fresh: ok ? found.length - 1 : -1, hl: ["path.push(node.val);", ...(ok ? ["found.push(path.clone());"] : kids.length ? ["visit(child, rest, path, found);"] : [])], say: `Ulazak u ${n.val}: ${code(list(path))}. ${code(minus(before, n.val))}. ${ok ? `List, i ništa ne nedostaje. ${first("hit") ? "U rezultat ide <b>kopija</b>, jer će se ovaj niz odmah dalje menjati." : "I ovaj put se kopira u rezultat."}` : kids.length ? (rest === 0 && first("zero") ? "Ostatak je nula, ali ovo nije list, pa se ništa ne upisuje." : rest < 0 && first("neg") ? "Zbir je prešao traženi. Ipak se silazi dalje, jer niže može da bude negativan broj." : `Dalje ${kids.length === 1 ? "je" : "je prvo"} ${kids[0].val}, sa ostatkom ${rest}.`) : "List, ali zbir nije dobar, pa se ništa ne kopira."}` });
        for (const k of kids) go(k, rest);
        path.pop(); seen.push(n.id);
        snap({ at: n.id, left: true, hl: ["path.pop();"], say: `${n.val} je gotov i skida se sa puta. ${path.length ? `Ostaje ${code(list(path))}${first("pop") ? ", tačno ono što je bilo pre ulaska. Na tome počiva cela tehnika: sledeće dete zatiče čist put do svog roditelja" : ""}.` : "Niz je opet prazan, kao na početku."}` });
      };
      if (root) go(root, target);
      const size = tree.inorder(root).length;
      snap({ done: true, answer: answerOf(found), hit: [...new Set(found.flatMap(ids))], hl: root ? [start] : ["if let Some(root) = &root {"], say: `${root ? `Svaki od ${nodesOf(size)} je jednom dodat i jednom skinut. ${found.length ? `Kopirani su samo putevi koji ulaze u odgovor, ${found.length} od ${tree.inorder(root).filter(isLeaf).length}.` : "Nijedan put nije kopiran."} ` : ""}${verdict(found)}` });
      return f;
    },
    draw: (f, { root }) => [counter(f.done ? "gotovo" : "broj uz čvor je ostatak posle njega"), ...drawTree(root, f), ...strip("p", 333, "path, jedan za sve pozive", pathCells(f.path), () => "active"), ...results(400, f.found, f.fresh)],
    article: [
      ["Ideja", `
        <p>Pozivi se otvaraju i zatvaraju tačno onim redom kojim čvorovi ulaze na put i silaze sa njega. Zato je dovoljan jedan niz: na početku poziva se doda vrednost, a na kraju skine. To je ${concept("vracanje-unazad", "vraćanje unazad")}, gde su izbori deca čvora.</p>
        <p>Isti kostur je u zadatku <a href="../leetcode_0090_subsets_2/index.html#vracanje">Subsets II</a>. Tamo je stablo zamišljeno, i svaki čvor je jedan podskup. Ovde stablo zaista postoji, a u rezultat idu samo listovi.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: kad se poziv završi, ${code("path")} je isti kao kad je počeo. Za list je to očigledno, jer se jedan broj doda i jedan skine. Za unutrašnji čvor svako dete ostavi niz kakav je zateklo, pa poslednji ${code("pop")} skine baš vrednost tog čvora.</p>
        <p>Odatle sledi da je posle ${code("push")} u nizu uvek tačno put od korena do tekućeg čvora, i na listu se upisuje ono što treba.</p>`],
      ["Niz se skida, a ostatak ne", `
        <p>${code("rest")} je broj i prosleđuje se po vrednosti, pa svaki poziv ima svoj. Niz je zajednički i prosleđuje se kao ${code("&mut")}, pa mora da se vrati na staro. Isti poziv tako nosi podatke na oba načina, svaki onako kako je za njega jeftinije.</p>`],
      ["Gde se najčešće pogreši", `
        <p>Deluje prirodno da se posle upisa lista odmah izađe sa ${code("return")}, jer ispod nema ničega. Tada se preskoči ${code("pop")}, i vrednost lista ostane u nizu. Sledeći put bi je imao u sredini. Ovde izlaska nema: petlja nad decom lista se prosto ne izvrši nijednom, i ${code("pop")} uvek dođe na red.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + h · K).</b> Obilazak je O(n), a kopiranje zajedno košta onoliko koliko izlaz ima brojeva. Izlaz ume da bude i preko tri miliona brojeva za 5000 čvorova, i tada skoro sve vreme ode na njegov upis.</p>
        <p><b>Memorija, O(h)</b> bez rezultata: niz i otvoreni pozivi. Na ovom računaru je u optimizovanom prevodu jedan poziv zauzeo 160 bajtova steka, pa lanac od 5000 čvorova traži oko 0,8 MB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("path: &mut Vec<i32>")} se deci prosleđuje bez pisanja ${code("&mut")}, jer već jeste takva referenca. Pozajmica se vrati kad se poziv završi. Vidi ${concept("push-i-pop", "push i pop")}.</li>
        <li>Bez ${code("clone")} se program ne bi preveo: iz pozajmljenog niza vrednost ne može da se odnese. U nekim drugim jezicima to prođe, a u rezultatu na kraju stoje isti, prazni nizovi.</li>
        <li>${code("[&node.left, &node.right].into_iter().flatten()")} preskače prazna mesta, pa funkcija uvek dobije pravi čvor.</li></ul>`],
    ],
  };

  LC.start({
    number: 113, title: "Path Sum II", difficulty: "Srednje", url: "https://leetcode.com/problems/path-sum-ii/",
    meta: {
      date: "2026-12-13",
      card: "stablo",
      summary: "Vrati sve puteve od korena do lista na kojima je zbir vrednosti tačno traženi broj.",
      topics: ["Binary tree", "Recursion"],
      techniques: ["Depth-first search", "Root-to-leaf path", "Recursion", "Backtracking"],
      structures: ["Binary tree", "Stack", "Vec"],
      rust: ["borrow and borrow_mut", "clone", "extend", "get", "if let", "Slice", "join and concat", "push and pop", "Rc and RefCell", "swap and reverse", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 38 }, { id: "target", label: "target", size: 5 }],
      presets: [
        { label: "Tri puta, jedan sa minusom", values: { t: "5, 4, 8, 11, null, 9, 13, 7, 2, null, null, -4", target: "22" } },
        { label: "LeetCode 1", values: { t: "5, 4, 8, 11, null, 13, 4, 7, 2, null, null, 5, 1", target: "22" } },
        { label: "LeetCode 2", values: { t: "1, 2, 3", target: "5" } },
        { label: "Dobar zbir, ali nije list", values: { t: "1, 2", target: "1" } },
        { label: "Isti brojevi, dva puta", values: { t: "1, 2, 2", target: "3" } },
        { label: "Sve nule", values: { t: "0, 0, 0, 0, 0, 0, 0", target: "0" } },
        { label: "Dug povratak", values: { t: "1, 2, 7, 3, null, null, null, 4", target: "8" } },
        { label: "Prazno stablo", values: { t: "", target: "0" } },
      ],
      parse(q) {
        let root;
        try { root = tree.parse(q.t); } catch (e) { throw new Error(`stablo: ${e.message}.`); }
        const all = tree.inorder(root);
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((n) => Math.abs(n.val) > 99)) throw new Error("stablo: za prikaz vrednosti treba da budu od −99 do 99.");
        if (!/^\s*-?\d+\s*$/.test(q.target) || Math.abs(+q.target) > 1000) throw new Error("target: potreban je ceo broj od −1000 do 1000.");
        return { root, target: Number(q.target) };
      },
      random(rnd) {
        let room = Math.floor(rnd() * (MAX_NODES + 1));
        const size = Math.floor(rnd() * 5), grow = (depth) => { if (!depth || !room || (depth < MAX_LEVELS && rnd() < 0.3)) return null; room--; const n = { val: Math.floor(rnd() * (2 * size + 1)) - size }; n.left = grow(depth - 1); n.right = grow(depth - 1); return n; };
        const root = tree.parse(tree.format(grow(MAX_LEVELS))), { up } = index(root), all = tree.inorder(root);
        // Cilj je najčešće zbir do nekog čvora, a taj čvor ne mora da bude list.
        const target = all.length && rnd() < 0.8 ? total(pathTo(up, all[Math.floor(rnd() * all.length)])) : Math.floor(rnd() * 11) - 5;
        return { root, target };
      },
      /** Nezavisno od scena: od svakog čvora bez dece se ide ka korenu; redosled puteva nije bitan. */
      valid({ root, target }, ans) {
        const { by, up } = index(root), want = [];
        for (const n of Object.values(by)) if (!n.left && !n.right) { const p = []; for (let x = n; x; x = up[x.id]) p.unshift(x.val); if (p.reduce((a, b) => a + b, 0) === target) want.push(p.join()); }
        return want.sort().join(";") === ans.map((p) => p.join()).sort().join(";") && want.length === ans.length;
      },
    },
    scenes: [task, copies, links, truncated, back],
    compare: {
      nLabel: "broj čvorova", race: [10, 100, 1000, 5000],
      layouts: [["none", "nema nijednog puta"], ["all", "svaki list daje put"], ["deep", "dugi putevi"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, i svaki poziv dobija drugo stablo. Pravljenje rezultata se meri, a njegovo oslobađanje i pravljenje stabla ne. Prvi raspored je nasumičnog oblika. U drugom su čvorovi podeljeni popola, a u trećem je polovina čvorova u lancu, pa su putevi dugi. U oba su sve vrednosti nule. Zadatak dozvoljava do 5000 čvorova.",
      verdictTitle: "Izabrano: vraćanje unazad",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); }, t = (v) => (v < 10000 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const a = at("none", 5000), b = at("all", 5000), d = at("deep", 5000), names = { path_copies: "kopija puta", parent_links: "veze ka roditelju", depth_stack: "stek sa dubinom" }, kinds = { none: "nema puta", all: "svaki list", deep: "dugi putevi" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((s) => r[s] < r.backtracking * 0.97).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[s])} prema ${t(r.backtracking)} (${Math.round((1 - r[s] / r.backtracking) * 100)} %)`)));
        return `<p>Ima najbolju složenost i po vremenu i po memoriji: prepisuje samo ono što ulazi u odgovor. Za 5000 čvorova bez ijednog traženog puta mu treba ${t(a.backtracking)}, a kad svaki list daje put ${t(b.backtracking)}.</p>
        <ul><li><b>Zašto ne kopija puta:</b> pravi nov niz za svaki čvor. Kad puta nema, odnos je ${x(a.path_copies, a.backtracking)}, a kad svaki list daje put ${x(b.path_copies, b.backtracking)}.</li>
        <li><b>Zašto ne veze ka roditelju:</b> složenost po vremenu je ista, ali pamti sve čvorove. Odnosi su ${x(a.parent_links, a.backtracking)} bez ijednog puta, ${x(b.parent_links, b.backtracking)} kad ih ima mnogo i ${x(d.parent_links, d.backtracking)} za duge puteve, gde se svaki put skuplja broj po broj umesto da se prepiše odjednom.</li>
        <li><b>Zašto ne stek sa dubinom:</b> ista ideja i ista složenost, a razlikuje se u ceni jednog čvora. Odnosi su ${x(a.depth_stack, a.backtracking)}, ${x(b.depth_stack, b.backtracking)} i ${x(d.depth_stack, d.backtracking)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 3 % ovde: ${loses.join("; ")}.` : "ni na jednoj merenoj veličini i obliku nije sporije od drugih za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Kada se put pravi", `
          <p>Obilazak i računanje ostatka su isti u sva četiri rešenja. Razlikuje se samo kada i koliko puta se put zapiše.</p>
          <table><thead><tr><th>rešenje</th><th>put postoji</th><th>pri povratku</th><th>prepisuje se</th></tr></thead><tbody>
          <tr><td>kopija puta</td><td>za svaki čvor poseban</td><td>ništa</td><td>na svakom čvoru</td></tr>
          <tr><td>veze ka roditelju</td><td>ne postoji, samo može da se sastavi</td><td>ništa</td><td>na dobrom listu, broj po broj</td></tr>
          <tr><td>stek sa dubinom</td><td>jedan</td><td>skrati se pre sledećeg čvora</td><td>na dobrom listu, odjednom</td></tr>
          <tr><td>vraćanje unazad</td><td>jedan</td><td>skine se poslednji</td><td>na dobrom listu, odjednom</td></tr></tbody></table>`],
        ["Zašto složenost ima dva sabirka", `
          <p>Posao se sastoji od dva dela koji ne zavise jedan od drugog. Obilazak uvek košta n, i kad je odgovor prazan. Upis rezultata košta onoliko koliko u njemu ima brojeva, najviše h · K, i može da bude i nula i milioni.</p>
          <p>Kopija puta nema taj drugi sabirak, jer sve prepisuje unapred, pa plaća n · h i kad je rezultat prazan. Na rasporedu sa dugim putevima za 5000 čvorova upiše oko 9,4 miliona brojeva, a u odgovoru ih je oko 3,1 milion. Razlika je tada samo trostruka, jer i ostali moraju da upišu ceo izlaz. Kad je odgovor prazan, ostali ne prepisuju ništa.</p>`],
        ["Path Sum i Path Sum II", `
          <p>U zadatku <a href="../leetcode_0112_path_sum/index.html#poredjenje">Path Sum</a> je naniže putovao samo broj, i tamo nije bilo šta da se skida. Pravilo koje pokriva oba: <b>mali podatak kopiraj, a veliki deli i vraćaj na staro</b>.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Stablo u memoriji, razumne dubine:</b> vraćanje unazad.</li>
          <li><b>Dubina nije ograničena, ili je ulaz spisak redova sa dubinom:</b> stek sa dubinom, odnosno samo njegov korak skrati i dodaj.</li>
          <li><b>Redovi imaju kolonu sa roditeljem, ili se ide po nivoima:</b> veze ka roditelju.</li>
          <li><b>Svaka grana se obrađuje nezavisno:</b> kopija puta.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Deca vraćaju spiskove puteva.</b> Svaki čvor se doda na početak svakog puta ispod sebe. To je isti loš smer kao <a href="../leetcode_0112_path_sum/index.html#zbirovi">zbirovi od listova</a>, samo sa celim nizovima umesto brojeva.</li>
          <li><b>Red umesto steka.</b> Uz veze ka roditelju radi bez izmena, ali putevi izlaze poređani po dužini, a u redu stoji ceo nivo.</li>
          <li><b>Morisov obilazak.</b> Može i ovde: pri povratku kroz nit se put skrati za onoliko čvorova koliko je preskočeno. Sam put ipak traži O(h) memorije, pa glavna prednost tog postupka otpada.</li>
          <li><b>Odsecanje po zbiru.</b> Ne sme se, zbog negativnih vrednosti. Vidi ${concept("odsecanje", "Odsecanje")}.</li></ul>`],
      ],
    },
  });
})();
