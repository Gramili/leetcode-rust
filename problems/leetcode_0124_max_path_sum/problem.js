// Binary Tree Maximum Path Sum: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  /** Prvi put vraća true, kasnije false; za objašnjenja koja se ne ponavljaju. */
  const tick = () => { const seen = new Set(); return (k) => !seen.has(k) && !!seen.add(k); };

  // ---------- zajedničko crtanje ----------
  const MAX_NODES = 11, MAX_LEVELS = 5, SIZE = 36, PLACE = { y: 62, dy: 54, dx: 48 };
  const index = (root) => { const by = {}, up = {}; (function walk(n, p) { if (n) { by[n.id] = n; up[n.id] = p; walk(n.left, n); walk(n.right, n); } })(root, null); return { by, up }; };
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const preorder = (n) => (n ? [n, ...preorder(n.left), ...preorder(n.right)] : []);
  const num = (v) => (v < 0 ? `(${v})` : String(v));
  /** Najbolji put naniže iz čvora: [zbir, čvorovi]. Prazno mesto je [0, []]. */
  const downPath = (n) => { if (!n) return [0, []]; const [a, pa] = downPath(n.left), [b, pb] = downPath(n.right), [g, p] = Math.max(a, b) > 0 ? (a >= b ? [a, pa] : [b, pb]) : [0, []]; return [n.val + g, [n, ...p]]; };
  /** Najbolji put sa vrhom u čvoru: [zbir, čvorovi]. */
  const through = (n) => { const [a, pa] = downPath(n.left), [b, pb] = downPath(n.right); return [n.val + Math.max(a, 0) + Math.max(b, 0), [...(a > 0 ? [...pa].reverse() : []), n, ...(b > 0 ? pb : [])]]; };
  const bestOf = (root) => preorder(root).map(through).reduce((x, y) => (y[0] > x[0] ? y : x));
  const ids = (path) => path.map((n) => n.id);
  const counter = (t) => mark.text("count", W / 2, 24, t, { anchor: "middle", cls: "label", size: 15 });
  const note = (key, y, t) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "label", size: 14 });
  const formula = (y, t) => (t ? [mark.text("formula", W / 2, y, t, { anchor: "middle", cls: "strong", size: 16 })] : []);
  const sumText = (path) => `${path.map((n, i) => (i ? num(n.val) : n.val)).join(" + ")} = ${path.reduce((s, n) => s + n.val, 0)}`;
  /** Stablo, i uz čvor po potrebi broj iz `tags`. Broj stoji sa strane na koju ne ide veza ka roditelju. */
  function drawTree(root, f) {
    const spots = tree.place(root, PLACE), { up } = index(root), tags = [];
    for (const [id, t] of Object.entries(f.tags ?? {})) {
      const s = spots.get(+id), left = up[id]?.left?.id === +id;
      tags.push(mark.text(`h${id}`, s.x + (left ? -1 : 1) * (SIZE / 2 + 3), s.y - 9, String(t), { anchor: left ? "end" : "start", cls: "strong", size: String(t).length > 3 ? 12 : 15 }));
    }
    const state = (id) => (f.hit?.includes(id) ? "found" : f.at === id ? "active" : f.wait?.includes(id) ? "compare" : f.dim?.includes(id) ? "dim" : f.seen?.includes(id) ? "seen" : "idle");
    return [...tree.marks(root, { ...PLACE, size: SIZE, look: (n) => ({ state: state(n.id) }) }), ...tags];
  }
  /** Red polja, uvek oko sredine scene. */
  function strip(key, y, label, items, look = () => "idle") {
    const step = 50, left = (W - Math.max(1, items.length) * step + 4) / 2;
    return [note("l" + key, y - 10, label), ...items.map(({ id, t, sub }, i) => mark.cell(key + id, left + i * step, y, 46, 34, t, { size: String(t).length > 4 ? 12 : 15, sub: sub ?? "", state: look(i) }))];
  }
  const verdict = (v) => `Odgovor je ${code(v)}.`;

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najveći zbir na nekom putu", height: 345,
    lead: "Put ide od čvora do čvora po vezama, ne prolazi dvaput kroz isti čvor i ne mora da sadrži koren. Treba naći najveći zbir vrednosti na nekom nepraznom putu.",
    frames({ root }) {
      const f = [], all = preorder(root), [best, path] = bestOf(root), first = tick();
      f.push({ say: `Stablo ima ${all.length} ${plural(all.length, "čvor", "čvora", "čvorova")}. Put sme da krene bilo gde i završi se bilo gde, ali svaki čvor na njemu se javlja najviše jednom. Zato put ima najviši čvor, i od njega ide naniže na najviše dve strane.` });
      const [, rp] = through(root);
      if (rp.length > 1) f.push({ wait: ids(rp), text: sumText(rp), say: `Najbolji put koji prolazi kroz koren ${root.val} ima zbir ${through(root)[0]}.${through(root)[0] < best ? " To nije odgovor: koren ne mora da bude na putu." : ""}` });
      const neg = all.find((n) => n.val < 0 && n !== root && !path.includes(n));
      if (neg) f.push({ wait: [neg.id], say: `Čvor ${neg.val} ne ulazi u najbolji put. Grana koja ukupno daje manje od nule se odseca${first("neg") ? ", jer je bolje stati pre nje" : ""}.` });
      const inside = path.find((n) => n.val < 0);
      if (inside) f.push({ wait: ids(path), at: inside.id, say: `Ali negativan čvor ponekad mora da ostane: ${inside.val} je na najboljem putu, jer spaja dva dela koji zajedno vrede više.` });
      if (best < 0) f.push({ wait: ids(path), say: "Sve vrednosti su negativne. Prazan put sa zbirom 0 nije dozvoljen, pa je odgovor najveća pojedinačna vrednost." });
      f.push({ done: true, answer: best, hit: ids(path), text: sumText(path), say: `Najbolji put ima ${path.length} ${plural(path.length, "čvor", "čvora", "čvorova")}, i najviši među njima je ${path.reduce((a, n) => (all.indexOf(n) < all.indexOf(a) ? n : a)).val}. ${verdict(best)}` });
      return f;
    },
    draw: (f, { root }) => [counter("put sme da se savije, ali ne i da se račva"), ...drawTree(root, f), ...formula(330, f.text)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Stablo se ovde gleda kao mreža: od čvora se sme ići ka roditelju ili ka detetu. Put je niz čvorova u kom su susedi povezani i nijedan se ne ponavlja. Traži se put sa najvećim zbirom vrednosti, a vraća se samo taj zbir.</p>
        <pre>[1, 2, 3]                        ->  6    (2 → 1 → 3)
[-10, 9, 20, null, null, 15, 7]  ->  42   (15 → 20 → 7)</pre>`],
      ["Oblik svakog puta", `
        <p>Na svakom putu postoji jedan najviši čvor, najbliži korenu. Od njega put ide samo naniže: jednim krakom levo, drugim desno, ili samo jednim. Gore ne sme, jer bi tada neki drugi čvor bio najviši.</p>
        <p>Zato je ceo zadatak: za svaki čvor, koliko najviše može da se sabere naniže levo, i koliko desno. Na tome počivaju sva rešenja. Ovo je jedan od zadataka gde se vidi zašto je smer ${concept("od-dece-ka-roditelju", "od dece ka roditelju")} prirodan.</p>`],
      ["Zamke", `
        <ul><li><b>Sve vrednosti negativne.</b> Put mora da ima bar jedan čvor, pa odgovor nije 0, nego najveća vrednost u stablu.</li>
        <li><b>Račvanje.</b> Roditelju se sme ponuditi samo jedan krak. Kad bi čvor naviše prijavio levi + sebe + desni, put bi kroz njega imao tri kraja.</li>
        <li><b>Koren nije obavezan.</b> Najbolji put često ne prolazi kroz koren, kao u drugom primeru.</li>
        <li><b>Negativan čvor na putu.</b> Sme da bude, ako spaja dva dela koji zajedno vrede više od njega.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Stablo ima od 1 do 30.000 čvorova, pa nikad nije prazno.</li>
        <li>Vrednosti su od −1000 do 1000. Zbir puta je po veličini najviše 30 miliona, pa je ${code("i32")} dovoljan.</li>
        <li>Visina nije ograničena: lanac od 30.000 čvorova je dozvoljen.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "svaki_vrh", tab: "1. Svaki čvor kao vrh", name: "Svaki čvor kao vrh", file: "every_top", title: "Probaj svaki čvor kao najviši", height: 345,
    time: "O(n · h)", space: "O(h)",
    lead: "Za svaki čvor se izračuna najbolji put naniže levo i desno, svaki put iznova. Najveći od tih zbirova je odgovor.",
    pro: "Direktno prati opis zadatka: svaki put ima vrh, pa se probaju svi vrhovi", con: "Isto podstablo se prolazi jednom za svakog pretka",
    why: [["Prednost", "Lako je uveriti se da je tačno."], ["Mana", "Za lanac od 30.000 čvorova to je oko 450 miliona posećenih čvorova."]],
    frames({ root }) {
      const f = [], all = preorder(root), first = tick();
      let visits = 0, best = -Infinity, bestPath = [];
      const count = (n) => (n ? 1 + count(n.left) + count(n.right) : 0);
      const snap = (o) => f.push({ visits, best, hit: [], ...o });
      snap({ hl: ["every(&root, &mut best);"], say: `${code("every")} obilazi stablo i svaki čvor proba kao vrh puta. Za svakog poziva ${code("down")} levo i desno, a ${code("down")} svaki put silazi do dna.` });
      for (const n of all) {
        const [l] = downPath(n.left), [r] = downPath(n.right), [t, p] = through(n), cost = count(n.left) + count(n.right);
        visits += cost;
        const better = t > best;
        if (better) { best = t; bestPath = p; }
        const below = [...preorder(n.left), ...preorder(n.right)];
        snap({ at: n.id, wait: below.map((x) => x.id), tags: { [n.id]: t }, path: ids(p), hl: ["let left = down(&node.left).max(0);", "let right = down(&node.right).max(0);", "*best = (*best).max(node.val + left + right);"], say: `Vrh ${n.val}: ${n.left ? `naniže levo najviše ${l}${l < 0 ? ", što se odbacuje" : ""}` : "levo nema ništa"}, ${n.right ? `desno ${r}${r < 0 ? ", što se odbacuje" : ""}` : "desno nema ništa"}. Put kroz ${n.val}: ${code(sumText(p))}.${cost ? ` ${code("down")} je za to posetio ${cost} ${plural(cost, "čvor", "čvora", "čvorova")}${first("again") && n !== root ? ", koje je već video dok je računao za pretke" : ""}.` : ""} ${better ? `Novi najbolji: ${t}.` : `Najbolji ostaje ${best}.`}` });
      }
      snap({ done: true, answer: best, hit: ids(bestPath), text: sumText(bestPath), hl: ["every(&root, &mut best);"], say: `Svi čvorovi su probani. ${code("down")} je ukupno posetio ${visits} ${plural(visits, "čvor", "čvora", "čvorova")}, za stablo od ${all.length}. ${verdict(best)}` });
      return f;
    },
    draw: (f, { root }) => [counter(f.done ? `posete u down: ${f.visits}` : `posete u down: ${f.visits}, najbolji: ${f.best === -Infinity ? "još nema" : f.best}`), ...drawTree(root, { ...f, wait: f.done ? [] : f.wait }), ...formula(330, f.text)],
    article: [
      ["Ideja", `
        <p>Svaki put ima tačno jedan vrh. Ako se za svaki čvor zna najbolji put kome je on vrh, odgovor je najveći od njih. Za to su potrebna dva broja: najbolji zbir naniže kroz levo dete i kroz desno.</p>
        <pre>down(prazno)  = 0
down(čvor)    = vrednost + max(0, down(levo), down(desno))
kroz(čvor)    = vrednost + max(0, down(levo)) + max(0, down(desno))</pre>`],
      ["Zašto je tačno", `
        <p>${code("down")} je tačan po indukciji: najbolji put naniže iz čvora ili stane u njemu, ili nastavi u jedno dete, i tamo je opet najbolji put naniže. Krakovi sa negativnim zbirom se odbacuju, jer stati je tada bolje. Svaki put ima vrh, a ${code("every")} proba svaki čvor, pa nijedan put nije preskočen.</p>`],
      ["Gde se troši višak", `
        <p>${code("down")} ne pamti ništa. Kad se računa za koren, prođe celo stablo. Kad se onda računa za levo dete, opet prođe celo levo podstablo. Svaki čvor se tako poseti jednom za svakog svog pretka, pa je ukupan rad zbir dubina svih čvorova.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · h).</b> Za uravnoteženo stablo od 30.000 čvorova h je oko 15, i to je oko 450.000 poseta. Za lanac od 30.000 čvorova je zbir dubina oko 450 miliona, što traje sekundama.</p>
        <p><b>Memorija, O(h).</b> Samo otvoreni pozivi. Za lanac to je 30.000 poziva, pa je i ovde potreban dovoljno veliki stek.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let Some(node) = spot else { return 0 };")} je ${concept("let-else", "let else")}: prazno mesto odmah izlazi, a ostatak funkcije radi sa čvorom.</li>
        <li>${code("best")} se prosleđuje kao ${code("&mut i32")}, jer ga menjaju svi pozivi. Početna vrednost je ${concept("min-max", "i32::MIN")}, manja od svakog mogućeg zbira.</li>
        <li>Pomoćne funkcije su unutar glavne, da bi kod mogao da se kopira na LeetCode u celini.</li></ul>`],
    ],
  };

  // ---------- 2. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "2. Rekurzija", name: "Rekurzija od dece ka roditelju", file: "recursive", best: true, technique: ["Bottom-up tree recursion"], title: "Dete javlja jedan krak, roditelj proverava oba", height: 345,
    time: "O(n)", space: "O(h)",
    lead: "Jedan obilazak, deca pre roditelja. Svaki čvor od dece dobije najbolje krakove naniže, proveri put koji se savija u njemu, i roditelju vrati samo bolji krak.",
    pro: "Svaki čvor se poseti tačno jednom, a kod je kratak", con: "Za lanac od 30.000 čvorova otvara 30.000 poziva",
    why: [["Prednost", "Jedan prolaz daje i krak za roditelja i najbolji put u čvoru."], ["Zamka", "Naviše ide samo jedan krak, a u best ulaze oba."]],
    frames({ root }) {
      const f = [], tags = {}, seen = [], open = [], first = tick();
      let best = -Infinity, bestPath = [], calls = 0;
      const snap = (o) => f.push({ best, calls, tags: { ...tags }, seen: [...seen], wait: [...open], ...o });
      snap({ at: root.id, hl: ["gain(&root, &mut best);"], say: `Poziv za koren ${root.val}. Svaki čvor će prvo pitati decu, pa tek onda računati. Broj uz obrađen čvor je krak koji on nudi roditelju.` });
      const go = (n) => {
        calls++; open.push(n.id);
        const raw = [n.left ? go(n.left) : 0, n.right ? go(n.right) : 0], [l, r] = raw.map((g) => Math.max(g, 0));
        open.pop();
        const t = n.val + l + r, g = n.val + Math.max(l, r), [, p] = through(n), better = t > best;
        if (better) { best = t; bestPath = p; }
        tags[n.id] = g; seen.push(n.id);
        const dropped = [[n.left, raw[0]], [n.right, raw[1]]].filter(([k, v]) => k && v < 0).map(([k, v]) => `${k.val} daje ${v}`);
        snap({ at: n.id, path: ids(p), hl: ["*best = (*best).max(node.val + left + right);", "node.val + left.max(right)"], say: !n.left && !n.right ? `${n.val} je list: ${first("leaf") ? "prazna mesta daju nulu, pa " : ""}put u njemu je samo on, ${t}. ${better ? `Najbolji do sada.` : `Najbolji ostaje ${best}.`} Naviše nudi ${g}.` : `${n.val}: ${dropped.length ? `${dropped.join(", ")}, i to se odbacuje kao ${code(".max(0)")}. ` : ""}Krakovi su ${l} i ${r}, pa put koji se savija ovde ima ${code(`${n.val} + ${l} + ${r} = ${t}`)}. ${better ? "Novi najbolji." : `Najbolji ostaje ${best}.`} Roditelju ${n === root ? "bi ponudio" : "nudi"} samo bolji krak: ${code(`${n.val} + ${Math.max(l, r)} = ${g}`)}.${first("one") && n !== root ? " Oba kraka ne smeju naviše, jer bi se put račvao." : ""}` });
        return g;
      };
      go(root);
      snap({ done: true, answer: best, hit: ids(bestPath), text: sumText(bestPath), hl: ["gain(&root, &mut best);"], say: `Poziv za koren je završen; ono što vraća nikome ne treba. Odgovor je u ${code("best")}. Bilo je ${calls} ${plural(calls, "poziv", "poziva", "poziva")}, tačno po jedan za svaki čvor. ${verdict(best)}` });
      return f;
    },
    draw: (f, { root }) => [counter(f.done ? `pozivi: ${f.calls}` : `best = ${f.best === -Infinity ? "i32::MIN" : f.best}`), ...drawTree(root, { ...f, wait: f.done ? [] : [...f.wait, ...(f.path ?? []).filter((id) => id !== f.at)] }), ...formula(330, f.text)],
    article: [
      ["Ideja", `
        <p>Gruba sila računa ${code("down")} za isti čvor mnogo puta. Ali kad se obilazi ${concept("od-dece-ka-roditelju", "od dece ka roditelju")}, ${code("down")} deteta je poznat baš u trenutku kad ga roditelj traži. Jedna funkcija zato radi oba posla: vraća krak naniže, i usput proveri put koji se savija u čvoru.</p>
        <pre>left, right = max(0, gain(levo)), max(0, gain(desno))
best        = max(best, vrednost + left + right)
vrati         vrednost + max(left, right)</pre>`],
      ["Dva različita broja", `
        <p>Ono što se upisuje u ${code("best")} i ono što se vraća nisu isto. U ${code("best")} ide put kome je čvor vrh, sa oba kraka. Naviše ide put koji tek treba da se nastavi kroz roditelja, i zato sme da ima samo jedan krak. Mešanje ova dva broja je najčešća greška u ovom zadatku.</p>`],
      ["Zašto je tačno", `
        <p>${code("gain")} vraća najveći zbir puta koji počinje u čvoru i ide naniže: ili samo čvor, ili čvor i najbolji krak deteta. Kad se pozove za čvor, pozivi za njegovu decu su već upisali u ${code("best")} sve puteve sa vrhom u podstablu. Posle poziva za koren, svaki čvor je bio proveren kao vrh, a svaki put ima vrh.</p>`],
      ["Odsecanje negativnog kraka", `
        <p>${code(".max(0)")} kaže: ako je najbolji krak deteta negativan, ne silazi. Tada je put u čvoru kraći, ali veći. Sam čvor se ne odseca nikad, pa ni u stablu sa svim negativnim vrednostima put nije prazan, i ${code("best")} dobije najveću od njih.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedan poziv po čvoru, i u njemu stalan posao. Za 30.000 čvorova to je 30.000 poziva, prema stotinama miliona poseta grube sile na lancu.</p>
        <p><b>Memorija, O(h).</b> Za uravnoteženo stablo 15 poziva, za lanac 30.000. Testovi proveravaju i lanac, u niti sa većim stekom. Na LeetCode-u glavna nit ima dovoljno.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("best: &mut i32")} je jedan broj koji dele svi pozivi; ${code("*best = (*best).max(…)")} ga menja na mestu.</li>
        <li>Pomoćna funkcija prima ${code("&Option<Rc<…>>")}, pa nema nijednog ${code("clone")}, i nijedan čvor ne menja broj vlasnika. Vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</li>
        <li>${code("let Some(node) = spot else { return 0 };")} daje nulu za prazno mesto, što je baš krak „ne silazi“.</li></ul>`],
    ],
  };

  // ---------- 3. po nivoima, pa otpozadi ----------
  const levels = {
    id: "nivoi", tab: "3. Nivoi, pa otpozadi", name: "Po nivoima, pa otpozadi", file: "levels_backward", title: "Poređaj čvorove, pa ih obradi od poslednjeg", height: 425,
    time: "O(n)", space: "O(n)",
    lead: "Prvo se čvorovi poređaju po nivoima u niz, uz mesta njihove dece. Onda se niz obradi otpozadi: svako dete je u nizu posle roditelja, pa je gotovo pre njega.",
    pro: "Nema rekurzije, pa ni lanac od 30.000 čvorova ne preti steku", con: "Dva prolaza i dva niza veličine n",
    why: [["Prednost", "Dubina stabla nije važna."], ["Mana", "Svaki čvor se kopira u red i dobije novog vlasnika."]],
    frames({ root }) {
      const f = [], order = [root], kids = [], first = tick();
      for (let i = 0; i < order.length; i++) { const n = order[i], k = [n.left, n.right].map((c) => (c ? (order.push(c), order.length - 1) : 0)); kids.push(k); }
      const at = new Map(order.map((n, i) => [n.id, i])), gains = order.map(() => 0);
      let best = -Infinity, bestPath = [], done = 0;
      const snap = (o) => f.push({ built: done, gains: [...gains], best, ...o });
      for (let i = 0; i < order.length; i++) {
        done = i + 1;
        const n = order[i], [l, r] = kids[i];
        snap({ at: n.id, i, phase: "build", hl: ["nodes.push((node.val, left, right));"], say: i === 0 ? `Koren dobija mesto 0. ${first("zero") ? "Pošto koren nije ničije dete, 0 u polju za dete može da znači „nema deteta“. " : ""}${l || r ? `Njegova deca idu na kraj reda: ${[l && `${order[l].val} na mesto ${l}`, r && `${order[r].val} na mesto ${r}`].filter(Boolean).join(", ")}.` : ""}` : `Mesto ${i}: ${n.val}. ${l || r ? `Deca: ${[l && `${order[l].val} → ${l}`, r && `${order[r].val} → ${r}`].filter(Boolean).join(", ")}.` : "Nema dece, pa su oba polja 0."}` });
      }
      snap({ phase: "drop", hl: ["drop(queue);"], say: `Niz ${code("nodes")} je gotov, i u njemu su samo brojevi. Veze na čvorove više nisu potrebne. Sada se ide otpozadi, od mesta ${order.length - 1} ka 0.` });
      for (let i = order.length - 1; i >= 0; i--) {
        const n = order[i], [lk, rk] = kids[i], l = Math.max(lk ? gains[lk] : 0, 0), r = Math.max(rk ? gains[rk] : 0, 0), t = n.val + l + r, better = t > best;
        if (better) { best = t; bestPath = through(n)[1]; }
        gains[i] = n.val + Math.max(l, r);
        snap({ at: n.id, i, phase: "back", hl: ["best = best.max(val + l + r);", "gains[i] = val + l.max(r);"], say: `Mesto ${i}, čvor ${n.val}. ${lk || rk ? `Deca su na mestima ${[lk, rk].filter(Boolean).join(" i ")}, većim od ${i}, pa su već obrađena. ` : first("leafarr") ? "Nema dece; oba polja pokazuju na mesto 0, gde je za sada nula. " : ""}Put u njemu: ${code(`${n.val} + ${l} + ${r} = ${t}`)}${better ? ", novi najbolji" : ""}. Krak: ${gains[i]}.` });
      }
      snap({ phase: "back", done: true, answer: best, hit: ids(bestPath), text: sumText(bestPath), hl: ["for (i, &(val, left, right)) in nodes.iter().enumerate().rev() {"], say: `Mesto 0 je obrađeno poslednje. Nijedan poziv nije otvoren, a zauzeta su dva niza od po ${order.length} mesta. ${verdict(best)}` });
      f.forEach((x) => (x.order = order.map((n) => n.id)));
      return f;
    },
    draw(f, { root }) {
      const { by } = index(root), order = f.order, items = order.slice(0, f.built).map((id, i) => ({ id: i, t: f.phase === "build" ? by[id].val : f.gains[i], sub: i }));
      const look = (i) => (i === f.i && !f.done ? "active" : f.phase === "back" && f.i != null && i > f.i ? "seen" : f.phase === "back" && !f.done ? "idle" : f.done ? "seen" : "idle");
      const seen = f.phase === "back" ? order.filter((_, i) => f.i != null && i > f.i) : order.slice(0, f.built);
      return [counter(f.phase === "build" ? "prvi prolaz: redosled po nivoima" : `drugi prolaz otpozadi, best = ${f.best === -Infinity ? "i32::MIN" : f.best}`), ...drawTree(root, { ...f, seen }), ...strip("a", 330, f.phase === "build" ? "nodes: vrednosti po mestima" : "gains: krak naniže po mestima", items, look), ...formula(410, f.done ? f.text : "")];
    },
    article: [
      ["Ideja", `
        <p>Rekurzija od dece ka roditelju traži samo jedno: dete mora da bude gotovo pre roditelja. To može da se obezbedi i bez rekurzije. Kad se čvorovi poređaju ${concept("obilazak-po-nivoima", "po nivoima")}, svako dete je u nizu iza svog roditelja. Obrada niza otpozadi zato uvek zatekne decu već obrađenu.</p>`],
      ["Kako izgleda niz", `
        <p>Za svaki čvor se pamte tri broja: vrednost i mesta dva deteta u istom nizu. Mesto 0 je koren, a koren nije ničije dete, pa 0 u polju za dete može da znači „nema ga“. U nizu ${code("gains")} je na mestu 0 nula sve dok se koren ne obradi, a on se obrađuje poslednji. Zato se za prazno dete pročita baš nula.</p>`],
      ["Zašto je tačno", `
        <p>Drugi prolaz računa isto što i rekurzija, istim formulama, i za svaki čvor tek kad su oba deteta gotova. Redosled je drugačiji, ali svaki čvor dobije iste brojeve, pa je i ${code("best")} isti.</p>`],
      ["Kada je ovo pravo rešenje", `
        <p>Kad dubina dolazi spolja i nije ograničena, a program ne sme da padne zbog prepunjenog stack-a. U stvarnim programima stablo često i jeste zapisano ovako, kao redovi sa roditeljem, pa je prvi prolaz već urađen. Vidi karticu ${code("stablo")}: ${code("arrange")} pa ${code("sum_up")} rade isto.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Dva prolaza, svaki po jednom kroz sve čvorove.</p>
        <p><b>Memorija, O(n).</b> Red sa vezama, niz od tri broja po čvoru i niz krakova. Za 30.000 čvorova to je oko 1 MB, nezavisno od oblika.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Vec")} služi kao red: ništa se ne skida sa početka, nego se samo pomera indeks ${code("next")}. Tako nije potreban ${code("VecDeque")}.</li>
        <li>${code("enumerate().rev()")} daje mesta od poslednjeg ka prvom. Vidi ${concept("rev", "rev")}.</li>
        <li>${code("drop(queue)")} oslobađa red pre drugog prolaza; veze se vraćaju i brojač vlasnika se smanji na 1.</li></ul>`],
    ],
  };

  LC.start({
    number: 124, title: "Binary Tree Maximum Path Sum", difficulty: "Teško", url: "https://leetcode.com/problems/binary-tree-maximum-path-sum/",
    meta: {
      date: "2026-12-17",
      card: "stablo",
      summary: "Nađi najveći zbir vrednosti na nekom putu u binarnom stablu; put ne mora da prolazi kroz koren.",
      topics: ["Binary tree", "Recursion"],
      techniques: ["Brute force", "Level-order traversal", "Bottom-up tree recursion", "Depth-first search", "Recursion"],
      structures: ["Binary tree", "Vec"],
      rust: ["&mut Option", "borrow and borrow_mut", "enumerate", "i32::MIN and i32::MAX", "let else", "Rc and RefCell", "rev"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 38 }],
      presets: [
        { label: "Koren nije na putu", values: { t: "-30, 9, 20, -5, 6, 15, -7, 3" } },
        { label: "LeetCode 1", values: { t: "1, 2, 3" } },
        { label: "LeetCode 2", values: { t: "-10, 9, 20, null, null, 15, 7" } },
        { label: "Negativan čvor u sredini", values: { t: "1, -2, 3, 4, 5, -6, 2" } },
        { label: "Sve negativno", values: { t: "-3, -1, -4, -6, -2" } },
        { label: "Lanac", values: { t: "2, -1, null, 5, null, -9, null, 8" } },
        { label: "Jedan čvor", values: { t: "-7" } },
      ],
      parse(q) {
        let root;
        try { root = tree.parse(q.t); } catch (e) { throw new Error(`stablo: ${e.message}.`); }
        if (!root) throw new Error("stablo: zadatak traži bar jedan čvor.");
        const all = tree.inorder(root);
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((n) => Math.abs(n.val) > 99)) throw new Error("stablo: za prikaz vrednosti treba da budu od −99 do 99.");
        return { root };
      },
      random(rnd) {
        let room = 1 + Math.floor(rnd() * MAX_NODES);
        const size = 1 + Math.floor(rnd() * 20), grow = (depth, top) => { if (!depth || !room || (!top && depth < MAX_LEVELS && rnd() < 0.3)) return null; room--; const n = { val: Math.floor(rnd() * (2 * size + 1)) - size }; n.left = grow(depth - 1); n.right = grow(depth - 1); return n; };
        return { root: tree.parse(tree.format(grow(MAX_LEVELS, true))) };
      },
      /** Nezavisno od scena: stablo kao mreža, i iz svakog čvora svi putevi. */
      valid({ root }, ans) {
        const { by, up } = index(root), next = (n) => [n.left, n.right, up[n.id]].filter(Boolean);
        const walk = (n, from, sum) => next(n).filter((m) => m !== from).reduce((b, m) => Math.max(b, walk(m, n, sum + m.val)), sum);
        return ans === Math.max(...Object.values(by).map((n) => walk(n, null, n.val)));
      },
    },
    scenes: [task, brute, recursive, levels],
    compare: {
      nLabel: "broj čvorova", race: [10, 100, 1000, 30000],
      layouts: [["random", "nasumičan oblik"], ["full", "potpuno stablo"], ["deep", "dugo stablo"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, i svaki poziv dobija drugo stablo. Pravljenje i oslobađanje stabla se ne mere. Vrednosti su nasumične, od −1000 do 1000. Dugo stablo je lanac od polovine čvorova, a pod njim druga polovina nasumičnog oblika; tu se gruba sila za 30.000 čvorova ne meri, jer bi trajala sekundama. Zadatak dozvoljava do 30.000 čvorova.",
      verdictTitle: "Izabrano: rekurzija od dece ka roditelju",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); }, t = (v) => (v < 10000 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const a = at("random", 30000), b = at("full", 30000), d = at("deep", 30000), d1 = at("deep", 1000), names = { every_top: "svaki čvor kao vrh", levels_backward: "nivoi, pa otpozadi" }, kinds = { random: "nasumičan oblik", full: "potpuno stablo", deep: "dugo stablo" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((s) => r[s] != null && r[s] < r.recursive * 0.97).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[s])} prema ${t(r.recursive)}`)));
        return `<p>Rekurzija obradi 30.000 čvorova nasumičnog oblika za ${t(a.recursive)}, a dugo stablo iste veličine za ${t(d.recursive)}. Jedini je O(n) bez dodatnog niza.</p>
        <ul><li><b>Zašto ne nivoi, pa otpozadi:</b> ista složenost, ali dva prolaza, red sa vezama i dva niza. Za 30.000 čvorova odnos je ${x(a.levels_backward, a.recursive)} za nasumičan oblik, ${x(b.levels_backward, b.recursive)} za potpuno stablo i ${x(d.levels_backward, d.recursive)} za dugo. Vredi samo kad dubina može da prepuni stack.</li>
        <li><b>Zašto ne svaki čvor kao vrh:</b> O(n · h). Za nasumičan oblik od 30.000 čvorova odnos je ${x(a.every_top, a.recursive)}, a za dugo stablo od samo 1000 čvorova već ${x(d1.every_top, d1.recursive)}: ${t(d1.every_top)} prema ${t(d1.recursive)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `ovde: ${loses.join("; ")}.` : "nigde; na svakoj merenoj veličini i obliku je najbrže."}</li></ul>`;
      },
      article: [
        ["Isti brojevi, različit redosled", `
          <table><thead><tr><th>rešenje</th><th>koliko puta se čvor poseti</th><th>dodatna memorija</th><th>dubina steka</th></tr></thead><tbody>
          <tr><td>svaki čvor kao vrh</td><td>1 + broj predaka</td><td>nema</td><td>h</td></tr>
          <tr><td>rekurzija</td><td>1</td><td>nema</td><td>h</td></tr>
          <tr><td>nivoi, pa otpozadi</td><td>2</td><td>dva niza od n</td><td>1</td></tr></tbody></table>
          <p>Sva tri računaju isti krak naniže za svaki čvor. Gruba sila ga računa iznova za svakog pretka, a druga dva po jednom, jer obrađuju decu pre roditelja.</p>`],
        ["Isto pitanje kao kod visine", `
          <p>Ovaj zadatak je zadatak ${"<a href=\"../leetcode_0104_max_depth/index.html\">Maximum Depth</a>"} sa težinama. Tamo je krak naniže brojao čvorove, ovde sabira vrednosti, i sme da stane ranije. I u zadatku ${"<a href=\"../leetcode_0110_balanced_tree/index.html#od_dece\">Balanced Binary Tree</a>"} je isti obrazac: vrati roditelju jedan broj, a usput proveri nešto što zavisi od oba deteta.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Obično stablo, razumna dubina:</b> rekurzija.</li>
          <li><b>Dubina nije ograničena, ili su podaci već redovi sa roditeljem:</b> niz pa otpozadi.</li>
          <li><b>Kao provera u testovima:</b> gruba sila, ili čak svi putevi iz svakog čvora, jer ne dele kod sa brzim rešenjem.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Stek koji oponaša rekurziju.</b> Obilazak deca-pre-roditelja sa sopstvenim stekom i oznakom „deca su obrađena“. Memorija O(h) umesto O(n), ali kod je duži od oba prikazana, a ideja ista kao kod rekurzije.</li>
          <li><b>Morisov obilazak.</b> Redosled deca pre roditelja Morisom zahteva obrtanje desnih nizova pri povratku, a krak deteta mora negde da se čuva. Bez slobodnog polja u čvoru to nije O(1).</li>
          <li><b>Svi putevi iz svakog čvora.</b> Stablo kao mreža, pa pretraga iz svakog čvora: O(n²). Koristi se samo kao nezavisna provera, i na ovoj stranici i u testovima.</li></ul>`],
      ],
    },
  });
})();
