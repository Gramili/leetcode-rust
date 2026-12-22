// Path Sum: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodesOf = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  /** Prvi put vraća true, kasnije false; za objašnjenja koja se ne ponavljaju. */
  const tick = () => { const seen = new Set(); return (k) => !seen.has(k) && !!seen.add(k); };

  // ---------- zajedničko crtanje ----------
  const MAX_NODES = 11, MAX_LEVELS = 5, SIZE = 36, PLACE = { y: 62, dy: 54, dx: 48 };
  const index = (root) => { const by = {}, up = {}; (function walk(n, p) { if (n) { by[n.id] = n; up[n.id] = p; walk(n.left, n); walk(n.right, n); } })(root, null); return { by, up }; };
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const isLeaf = (n) => !n.left && !n.right;
  const pathTo = (up, n) => (n ? [...pathTo(up, up[n.id]), n] : []);
  const total = (path) => path.reduce((s, n) => s + n.val, 0);
  const sumText = (path) => path.map((n, i) => (i && n.val < 0 ? `(${n.val})` : n.val)).join(" + ");
  /** Listovi sleva nadesno, svaki kao put od korena. */
  const pathsOf = (root) => { const { up } = index(root); return tree.inorder(root).filter(isLeaf).map((n) => pathTo(up, n)); };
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
  function strip(key, y, label, items, look = () => "idle") {
    const step = 62, left = (W - Math.max(1, items.length) * step + 4) / 2;
    return [note("l" + key, y - 10, label), ...items.map(({ id, t }, i) => mark.cell(key + id, left + i * step, y, 58, 34, t, { size: String(t).length > 7 ? 12 : 15, state: look(i) }))];
  }
  const verdict = (ok) => `Odgovor je ${code(ok)}.`;
  const list = (l) => `[${l.join(", ")}]`;
  const ids = (path) => path.map((n) => n.id);

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Postoji li put sa traženim zbirom", height: 345,
    lead: "Dato je binarno stablo i broj <code>target</code>. Postoji li put od korena do <b>lista</b> na kom je zbir svih vrednosti tačno taj broj?",
    frames({ root, target }) {
      const f = [], all = pathsOf(root), { up } = index(root);
      if (!root) { f.push({ say: `Stablo bez ijednog čvora je dozvoljeno. Traži se zbir ${target}.` }, { done: true, answer: false, text: "false", say: `Nema lista, pa nema ni puta. Zato je odgovor isti za svaki traženi zbir, i za nulu. ${verdict(false)}` }); return f; }
      f.push({ at: root.id, say: `Traži se zbir ${target}. Svaki put kreće od korena ${root.val}, silazi dete po dete i završava se na čvoru koji nema decu.` });
      const trap = tree.inorder(root).find((n) => !isLeaf(n) && total(pathTo(up, n)) === target);
      if (trap) { const p = pathTo(up, trap); f.push({ at: trap.id, wait: ids(p), text: `${sumText(p)} = ${target}`, say: `Do čvora ${trap.val} je zbir već ${target}, ali to <b>nije odgovor</b>. Ispod njega ima još čvorova, pa se put tu ne završava.` }); }
      const good = all.findIndex((p) => total(p) === target), shown = good < 0 ? all.slice(0, 5) : all.slice(0, good + 1).slice(-5);
      shown.forEach((p, i) => {
        const s = total(p), over = p.slice(0, -1).some((_, k) => total(p.slice(0, k + 1)) > target) && s === target;
        f.push({ at: p.at(-1).id, wait: ids(p), hit: s === target ? ids(p) : [], text: `${sumText(p)} = ${s}`, say: `Put do lista ${p.at(-1).val} ima zbir ${s}${s === target ? ", a to je traženi broj." : `, a traži se ${target}.`}${over ? " Usput je zbir bio i veći, pa ga je negativan broj vratio. Zato se ne sme odustati čim se traženi broj pređe." : ""}${i === 0 && !over && s !== target ? " Za svaki list postoji tačno jedan put, jer svaki čvor ima samo jednog roditelja." : ""}` });
      });
      const ok = good >= 0;
      f.push({ done: true, answer: ok, hit: ok ? ids(all[good]) : [], text: String(ok), say: `${ok ? "Dovoljan je jedan takav put." : `Nijedan od ${all.length === 1 ? "jednog puta" : `${all.length} ${plural(all.length, "puta", "puta", "puteva")}`} nema zbir ${target}.`} ${verdict(ok)}` });
      return f;
    },
    draw: (f, { root, target }) => [counter(`traži se zbir ${target}`), ...drawTree(root, f), ...formula(330, f.text)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Kreni od korena, siđi do nekog lista i saberi sve vrednosti na koje se naiđe. Ako bar jedan takav silazak daje traženi zbir, odgovor je ${code("true")}. Ne traži se koji je to put, ni koliko ih ima. Za to postoji zadatak <a href="../leetcode_0113_path_sum_2/index.html">Path Sum II</a>.</p>
        <pre>[5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1],  22   ->  true
[1, 2, 3],  5                                                ->  false
[],  0                                                       ->  false</pre>`],
      ["Zašto mora do lista", `
        <p>${concept("put-od-korena-do-lista", "Put od korena do lista")} se završava na čvoru bez dece. Put koji stane ranije se ne računa, ma koliko zbir bio dobar. U početnom primeru je zbir 9 dostignut već kod čvora 4, ali ispod njega ima još dva nivoa.</p>
        <p>Čvor sa samo jednim detetom nije list. Prazno mesto pored tog deteta nije put, nego ničega nema.</p>`],
      ["Zašto se ne sme stati ranije", `
        <p>Vrednosti mogu da budu negativne. Zbir na putu zato ne raste stalno: može da pređe traženi broj, pa da se na sledećem čvoru vrati. Tvrdnja „već je previše, dalje nema smisla“ važi samo kad su svi brojevi iznad nule, a to zadatak ne obećava.</p>
        <p>Iz istog razloga ne pomaže ni kad je ostatak nula pre lista. Niže mogu da dođu 3 i −3, pa da i na listu opet bude nula, ali to se zna tek kad se tamo stigne.</p>`],
      ["Zamke", `
        <ul><li><b>Prazno stablo i zbir nula.</b> Deluje da prazan put ima zbir 0. Ovde se to ne priznaje: bez lista nema puta, pa je odgovor ${code("false")}.</li>
        <li><b>Provera na praznom mestu.</b> Kod koji kaže „stigao sam do ${code("None")}, ostatak je nula, dakle našao sam“ greši čim neki čvor ima jedno dete.</li>
        <li><b>Koren je list.</b> Stablo od jednog čvora ima jedan put, i on ima zbir jednak toj vrednosti.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Stablo ima od 0 do 5000 čvorova.</li>
        <li>Vrednosti i traženi zbir su od −1000 do 1000.</li></ul>
        <p>Zbir na putu zato po veličini ne prelazi pet miliona, pa je ${code("i32")} dovoljan.</p>`],
    ],
  };

  // ---------- 1. zbirovi od listova ----------
  const upward = {
    id: "zbirovi", tab: "1. Zbirovi od listova", name: "Zbirovi od listova", file: "sums_from_leaves", title: "Svako dete vrati sve svoje zbirove", height: 400,
    time: "O(n · h)", space: "O(n)",
    lead: "Čvor od dece dobije zbirove svih puteva ispod sebe, svakom doda svoju vrednost i pošalje spisak naviše. Koren na kraju ima zbir svakog puta.",
    pro: "Jednim obilaskom se dobiju zbirovi svih puteva, pa može da odgovori i na mnogo traženih brojeva", con: "Isti zbir se menja na svakom nivou, a ranog kraja nema",
    why: [["Prednost", "Spisak u korenu ne zavisi od traženog broja."], ["Mana", "Naviše putuje po jedan broj za svaki list, a naniže bi bio dovoljan jedan jedini."]],
    frames({ root, target }) {
      const f = [], seen = [], ready = {}, first = tick();
      let changes = 0;
      const snap = (o) => f.push({ changes, seen: [...seen], lists: Object.entries(ready).map(([id, l]) => [+id, [...l]]), ...o });
      if (!root) { snap({ list: [], hl: ["root.is_some_and(|root| sums(&root).contains(&target_sum))"], say: "Koren je prazan, pa se spisak zbirova i ne pravi." }); snap({ list: [], done: true, answer: false, hl: ["root.is_some_and(|root| sums(&root).contains(&target_sum))"], say: `Bez korena nema nijednog puta. ${verdict(false)}` }); return f; }
      snap({ list: [], hl: ["root.is_some_and(|root| sums(&root).contains(&target_sum))"], say: `Koren ${root.val} traži od dece sve zbirove, pa ona traže od svoje dece, i tako do listova. Računanje zato počinje odozdo. Traženi broj, ${target}, do samog kraja nikome nije potreban.` });
      const sums = (n) => {
        const a = n.left ? sums(n.left) : [], b = n.right ? sums(n.right) : [];
        if (n.left && n.right) snap({ at: n.id, wait: [n.left.id, n.right.id], list: [...a, ...b], hl: ["all.extend(node.right.iter().flat_map(sums));"], say: `Čvor ${n.val} na spisak levog deteta dodaje spisak desnog. ${first("join") ? "Sada ima po jedan zbir za svaki list ispod sebe, ali bez svoje vrednosti." : `To je ${a.length + b.length} ${plural(a.length + b.length, "zbir", "zbira", "zbirova")}.`}` });
        const all = a.length + b.length ? [...a, ...b] : [0], leaf = isLeaf(n);
        const out = all.map((s) => s + n.val);
        changes += all.length;
        delete ready[n.left?.id]; delete ready[n.right?.id];
        ready[n.id] = out;
        snap({ at: n.id, list: out, hl: leaf ? ["all.push(0);", "*sum += node.val;"] : ["*sum += node.val;"], say: leaf ? `${n.val} je list. ${first("leaf") ? "Ispod njega nema ničega, pa kreće od nule i dodaje sebe:" : "Vraća"} ${code(list(out))}.` : `${n.val} dodaje svoju vrednost ${all.length === 1 ? "jedinom zbiru" : `svakom od ${all.length} zbira`.replace(/(\d+) zbira/, (_, k) => `${k} ${plural(+k, "zbira", "zbira", "zbirova")}`)}: ${code(list(all))} postaje ${code(list(out))}.` });
        seen.push(n.id);
        return out;
      };
      const out = sums(root), at = out.indexOf(target), ok = at >= 0;
      for (const k of Object.keys(ready)) delete ready[k];
      snap({ done: true, list: out, pick: at, answer: ok, hit: ok ? ids(pathsOf(root)[at]) : [], hl: ["root.is_some_and(|root| sums(&root).contains(&target_sum))"], say: `Tek sada se gleda traženi broj. ${ok ? `${target} je na spisku, na mestu koje pripada listu ${pathsOf(root)[at].at(-1).val}.` : `${target} nije na spisku.`} Za ${nodesOf(tree.inorder(root).length)} je bilo ${changes} ${plural(changes, "sabiranje", "sabiranja", "sabiranja")}. ${verdict(ok)}` });
      return f;
    },
    draw(f, { root, target }) {
      const { by } = index(root), rest = f.lists.filter(([id]) => id !== f.at && !f.wait?.includes(id));
      return [counter(f.done ? `traži se ${target}` : `sabiranja: ${f.changes}`), ...drawTree(root, f), ...strip("s", 330, f.done ? "spisak u korenu" : f.at == null ? "spisak tekućeg čvora" : `spisak u čvoru ${by[f.at].val}`, f.list.map((t, i) => ({ id: i, t })), (i) => (f.done ? (i === f.pick ? "found" : "seen") : "active")),
        note("rest", 388, rest.length ? `čeka: ${rest.map(([id, l]) => `${by[id].val} → [${l.join(", ")}]`).join("; ")}` : "")];
    },
    article: [
      ["Ideja", `
        <p>Ovo je ${concept("od-dece-ka-roditelju", "od dece ka roditelju")}, isti smer koji je u zadacima <a href="../leetcode_0104_max_depth/index.html#rekurzija">Maximum Depth</a> i <a href="../leetcode_0110_balanced_tree/index.html#od_dece">Balanced Binary Tree</a> bio najbolji. Ako dete zna zbirove svojih puteva, roditelj samo doda sebe.</p>`],
      ["Zašto je ovaj put to loš smer", `
        <p>Kod visine je od dva broja nastajao jedan: veći od njih. Manji više nikome nije trebao, i sme da se zaboravi. Ovde ne sme ništa da se zaboravi. Dok se ne stigne do korena, ne zna se koji će zbir biti onaj pravi, pa naviše moraju da putuju svi.</p>
        <p>Naniže je drugačije. Svaki čvor ima samo jednog roditelja, pa mu je o svemu iznad dovoljan jedan broj. Na tome počivaju ostala tri rešenja.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja je: ${code("sums(node)")} vraća po jedan zbir za svaki list ispod čvora, računajući put od njega do tog lista. Za list je to samo njegova vrednost. Za unutrašnji čvor svaki put ide kroz levo ili kroz desno dete, pa su to dva spiska jedan za drugim, uz dodatu vrednost čvora.</p>
        <p>Prazan spisak nastaje samo kad nema nijednog deteta, pa je to ujedno i provera da li je čvor list.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · h).</b> Zbir jednog lista se menja po jednom za svakog njegovog pretka. Lanac od 2500 čvorova, pa pod njim 2500 podeljenih popola, ima 1250 listova. Svaki od njih ima preko 2500 predaka, i to je preko tri miliona sabiranja za 5000 čvorova.</p>
        <p><b>Memorija, O(n).</b> Spiskovi koji istovremeno postoje imaju zajedno najviše po jedan broj za svaki list.</p>`],
      ["Kada ipak ima smisla", `
        <p>Kad se za isto stablo pita za mnogo različitih brojeva. Spisak se napravi jednom, stavi u ${concept("hashset", "HashSet")}, i svako sledeće pitanje je jedno traženje. Ni tada naviše nije neophodno: iste zbirove skuplja i obilazak naniže, ako se na svakom listu upiše zbir do njega.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("node.left.as_ref().map_or(Vec::new(), sums)")} uzima spisak levog deteta u celini, pa se on ne prepisuje. Prepisuje se samo desni.</li>
        <li>${code("node.right.iter().flat_map(sums)")}: ${code("Option")} može da se prođe kao spisak sa najviše jednim članom, a ${concept("flat-map", "flat_map")} od njega pravi niz zbirova. Za prazno mesto ne doda ništa.</li>
        <li>${code("for sum in &mut all")} menja brojeve na mestu, bez novog niza.</li></ul>`],
    ],
  };

  // ---------- 2. stek sa ostatkom ----------
  const stacked = {
    id: "stek", tab: "2. Stek sa ostatkom", name: "Stek sa ostatkom", file: "rest_stack", title: "Uz čvor stoji koliko još treba", height: 400,
    time: "O(n)", space: "O(h)",
    lead: "Na stek se, uz svaki čvor, stavlja i broj: koliko treba da se sabere od njega do lista. Dete dobija roditeljev ostatak, umanjen za roditeljevu vrednost.",
    pro: "Ne zavisi od veličine stack-a programa, a za lanac drži samo jedan član", con: "Svaki čvor prođe kroz niz i dobije novog vlasnika",
    why: [["Prednost", "Kad je put nađen, samo se izađe iz petlje. Nema poziva koji čekaju."], ["Zamka", "Ostatak nula na čvoru koji ima decu ne znači ništa."]],
    frames({ root, target }) {
      const f = [], stack = root ? [[root, target]] : [], seen = [], tags = {}, first = tick(), { up } = index(root);
      const snap = (o) => f.push({ stack: stack.map(([n, r]) => ({ id: n.id, t: `${n.val}: ${r}` })), wait: stack.map(([n]) => n.id), seen: [...seen], tags: { ...tags }, ...o });
      snap({ hl: ["stack.extend(root.map(|root| (root, target_sum)));"], say: root ? `Na stek ide koren ${root.val}, i uz njega ceo traženi zbir, ${target}. Iza dvotačke je koliko treba sabrati od tog čvora pa do lista.` : "Koren je prazan, pa na stek ne ide ništa." });
      let ok = false;
      while (stack.length) {
        const [n, before] = stack.pop(), rest = before - n.val, kids = [n.left, n.right].filter(Boolean);
        seen.push(n.id);
        tags[n.id] = rest;
        const sub = `${before} − ${n.val < 0 ? `(${n.val})` : n.val} = ${rest}`;
        if (rest === 0 && !kids.length) { ok = true; snap({ at: n.id, text: sub, hl: ["if rest == 0 && node.left.is_none() && node.right.is_none() {"], say: `Skida se ${n.val}: ${code(sub)}. Ostatak je nula, i čvor nema decu. Ispunjena su oba uslova, pa je put nađen.` });
          snap({ at: n.id, text: sub, done: true, answer: true, hit: ids(pathTo(up, n)), hl: ["return true;"], say: `${stack.length ? `Na steku ${stack.length === 1 ? "ostaje još jedan čvor, i on se ni ne gleda." : `${plural(stack.length, "ostaje", "ostaju", "ostaje")} još ${nodesOf(stack.length)}, i ne gledaju se.`}` : "Stek je prazan, ali više nije ni potreban."} ${verdict(true)}` }); break; }
        for (const k of [n.right, n.left]) if (k) stack.push([k, rest]);
        snap({ at: n.id, text: sub, hl: kids.length ? ["let rest = rest - node.val;", "stack.push((child.clone(), rest));"] : ["if rest == 0 && node.left.is_none() && node.right.is_none() {"], say: `Skida se ${n.val}: ${code(sub)}. ${kids.length ? `${rest === 0 && first("zero") ? "Ostatak je nula, ali čvor ima decu, pa put nije gotov. " : rest < 0 && target > 0 && first("neg") ? "Ostatak je ispod nule. To nije razlog za odustajanje, jer dole može da stoji negativan broj. " : ""}${kids.map((k) => k.val).join(" i ")} ${kids.length === 1 ? "ide" : "idu"} na stek sa ostatkom ${rest}.${kids.length === 2 && first("order") ? " Levo dete ide poslednje, da bi bilo na vrhu." : ""}` : `To je list, a ostatak nije nula, pa ovaj put ne valja.${first("next") ? " Sledeći sa steka već ima svoj ostatak, i ništa ne mora da se vraća." : ""}`}` });
      }
      if (!ok) snap({ done: true, answer: false, hl: ["while let Some((node, rest)) = stack.pop() {"], say: `${root ? "Stek je prazan, i nijedan list nije imao ostatak nula." : "Stek je odmah prazan."} ${verdict(false)}` });
      return f;
    },
    draw: (f, { root }) => [counter(f.text ? `ostatak: ${f.text}` : "broj uz čvor je ostatak posle njega"), ...drawTree(root, f), ...strip("s", 345, "stack, vrh je desno", f.stack, (i) => (i === f.stack.length - 1 && !f.done ? "active" : "compare"))],
    article: [
      ["Ideja", `
        <p>Umesto da se zbir skuplja i na kraju poredi sa traženim, kreće se od traženog i oduzima. Na listu tada ostaje prosto pitanje: da li je ostatak nula? Prednost je što u petlji postoji samo jedan broj po čvoru, a traženi zbir više nije potreban.</p>
        <p>Ovo je isti kostur kao <a href="../leetcode_0104_max_depth/index.html#stek">stek sa dubinama</a>, samo što umesto dubine naniže putuje ostatak.</p>`],
      ["Zašto ništa ne mora da se poništi", `
        <p>Kad se sa steka skine čvor iz sasvim druge grane, deluje da bi ostatak trebalo prvo popraviti. Ne treba, jer svaki član na steku nosi <b>svoju</b> kopiju, izračunatu od njegovog roditelja. Broj je mali, pa je kopiranje jeftinije od bilo kakvog vraćanja.</p>
        <p>Kad bi umesto broja putovao ceo niz vrednosti, to više ne bi važilo. Tada nastaje zadatak <a href="../leetcode_0113_path_sum_2/index.html">Path Sum II</a>.</p>`],
      ["Zašto je tačno", `
        <p>Uz svaki čvor na steku stoji traženi zbir umanjen za sve njegove pretke. Za koren je to tačno, jer predaka nema. Svako dete dobije ostatak svog roditelja posle oduzimanja, pa važi i za njega. Na listu je ostatak nula tačno onda kad je zbir celog puta jednak traženom.</p>`],
      ["Koliko čvorova čeka", `
        <p>Skida se uvek najdublji, a na svakom nivou iznad njega čeka najviše jedan brat. Na steku je zato najviše h + 1 član. Za lanac je to samo jedan, jer braće nema.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor najviše jednom uđe na stek. Kad put postoji, staje se na prvom, i ostatak stabla se ne gleda.</p>
        <p><b>Memorija, O(h).</b> Jedan član su veza i broj, zajedno 16 bajtova.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let rest = rest - node.val;")} uvodi novu promenljivu istog imena. Stari ostatak, pre ovog čvora, dalje nije dostupan, pa ne može greškom da se prosledi deci.</li>
        <li>Uslov je u jednom redu, i prvo stoji ${code("rest == 0")}. Za većinu čvorova on nije tačan, pa se deca zbog provere i ne gledaju.</li>
        <li>${code("[&node.right, &node.left].into_iter().flatten()")} preskače prazna mesta. Vidi ${concept("while-let", "while let")} za spoljnu petlju i ${concept("rc-i-refcell", "Rc i RefCell")} za ${code("clone")}.</li></ul>`],
    ],
  };

  // ---------- 3. Moris ----------
  function thread(root, from, to, state) {
    const at = tree.place(root, PLACE), a = at.get(from), b = at.get(to), t = Math.atan2(b.y - a.y, b.x - a.x), r = SIZE / 2 + 2, s = 0.5;
    return mark.link(`t${from}`, a.x + r * Math.cos(t + s), a.y + r * Math.sin(t + s), b.x - r * Math.cos(t - s), b.y - r * Math.sin(t - s), { arrow: true, state });
  }
  const morris = {
    id: "moris", tab: "3. Moris", name: "Morisov obilazak", file: "morris", title: "Jedan zbir za celo stablo", height: 345,
    time: "O(n)", space: "O(1)",
    lead: "Put nazad se privremeno upiše u prazne desne veze. Postoji samo jedan zbir, i kad se kroz takvu vezu popne, od njega se oduzme sve što je ostalo ispod.",
    pro: "Memorija je ista za svaki oblik stabla", con: "Ne sme da stane na nađenom putu, a stablo se menja dok traje",
    why: [["Prednost", "Nema ni poziva ni steka, pa dubina nije važna."], ["Zamka", "List se ne vidi dok kroz njega prolazi nit, jer tada nema praznu desnu vezu."]],
    frames({ root, target }) {
      const { by, up } = index(root), f = [], threads = {}, seen = [], first = tick();
      let cur = root?.id, sum = 0, found = false, hit = [];
      const snap = (o) => f.push({ sum, found, threads: { ...threads }, seen: [...seen], hit: [...hit], ...o });
      const step = (a, b) => `${a} + ${b < 0 ? `(${b})` : b} = ${a + b}`;
      snap({ hl: ["let mut current = root;"], say: root ? `Kreće se od korena ${root.val}, sa zbirom nula. Traži se ${target}.` : "Koren je prazan, pa se petlja neće ni izvršiti." });
      while (cur != null) {
        const n = by[cur];
        if (!n.left) {
          const nit = threads[cur] != null, to = threads[cur] ?? n.right?.id ?? null, was = sum;
          sum += n.val;
          const last = to == null, ok = last && sum === target;
          if (ok) { found = true; hit = ids(pathTo(up, n)); }
          seen.push(cur);
          snap({ at: cur, use: nit ? cur : null, hl: last ? ["found |= right.is_none() && sum == target_sum;"] : ["let Some(left) = left else {"], say: `Levo od čvora ${n.val} nema nikoga. ${code(step(was, n.val))}. ${nit ? `Desna veza je nit ka ${by[to].val}${first("leafnit") ? ", pa se ovde ne vidi da li je ovo list. To će se proveriti na drugom kraju" : ""}.` : last ? `Nema ni desne veze, pa je ovo list, i to poslednji čvor celog obilaska. ${ok ? `Zbir je tačno ${target}.` : `Zbir nije ${target}.`}` : `Desno je dete ${by[to].val}, i ide se u njega.`}` });
          cur = to;
          continue;
        }
        const walk = [n.left.id];
        while (by[walk.at(-1)].right) walk.push(by[walk.at(-1)].right.id);
        const last = by[walk.at(-1)], below = walk.reduce((s, id) => s + by[id].val, 0);
        if (threads[last.id] == null) {
          const was = sum;
          threads[last.id] = cur;
          sum += n.val;
          snap({ at: cur, wait: walk, use: last.id, hl: ["last.borrow_mut().right = Some(node.clone());"], say: `Čvor ${n.val} ima levo podstablo. ${first("thread") ? `Najdesniji u njemu je ${last.val}, i u njegovu praznu desnu vezu se upiše nit ka ${n.val}, da bi kasnije bilo povratka.` : `Nit ide iz ${last.val} ka ${n.val}.`} ${code(step(was, n.val))}, i silazi se levo, u ${n.left.val}.` });
          cur = n.left.id;
        } else {
          const ok = !last.left && sum === target, was = sum;
          if (ok && !found) { found = true; hit = ids(pathTo(up, last)); }
          delete threads[last.id];
          seen.push(cur);
          sum -= below;
          const nit = threads[cur] != null, to = threads[cur] ?? n.right?.id ?? null;
          snap({ at: cur, wait: walk, hl: ["found |= last.borrow().left.is_none() && sum == target_sum;", "sum -= below;"], say: `Povratak u ${n.val} kroz nit. ${last.left ? `Čvor ${last.val} ima levo dete, pa nije list.` : `Čvor ${last.val} je list, i zbir do njega je ${was}${ok ? `, a baš to se traži.${first("goon") ? " Ipak se ide dalje, jer u stablu ima još niti koje moraju da se obrišu." : ""}` : `, a traži se ${target}.`}`} Zbir desnog puta ispod čvora ${n.val} je ${below}. Kad se oduzme, ostaje ${sum}${to == null ? ". Desno nema nikoga" : nit ? `. Desna veza je opet nit, ka ${by[to].val}` : `, i ide se desno, u ${by[to].val}`}.` });
          cur = to;
        }
      }
      snap({ over: true, done: true, answer: found, hl: ["while let Some(node) = current {"], say: `${root ? "Nema više kuda. Sve niti su obrisane, i stablo je isto kao na početku." : "Petlja se nije izvršila nijednom."} ${verdict(found)}` });
      return f;
    },
    draw(f, { root, target }) {
      const { by } = index(root), keys = Object.keys(f.threads);
      return [counter(`${f.over ? "" : `sum = ${f.sum}, traži se ${target}, `}found = ${f.found}`), ...drawTree(root, f), ...keys.map((k) => thread(root, +k, f.threads[k], +k === f.use ? "active" : "compare")),
        note("threads", 332, keys.length ? `niti: ${keys.map((k) => `${by[k].val} → ${by[f.threads[k]].val}`).join(", ")}` : "u stablu nema nijedne niti")];
    },
    article: [
      ["Ideja", `
        <p>${concept("morisov-obilazak", "Morisov obilazak")} prolazi kroz stablo bez steka i bez poziva. Pre silaska levo, najdesniji čvor levog podstabla dobije privremenu vezu ka tekućem, i kroz nju se kasnije vraća. Osnovni postupak je korak po korak u zadatku <a href="../leetcode_0094_inorder_traversal/index.html#moris">Binary Tree Inorder Traversal</a>.</p>
        <p>Ostala rešenja uz svaki čvor čuvaju poseban ostatak. Ovde nema gde da se čuva, pa postoji jedan zbir, i on mora sam da se popravi posle svakog penjanja.</p>`],
      ["Kako se zbir popravlja", `
        <p>Kroz nit se iz čvora ${code("last")} skoči pravo u njegovog pretka ${code("node")}. U zbiru je tada ceo put do ${code("last")}. Između njih su samo levo dete čvora ${code("node")} i niz desnih veza od njega. Kroz taj niz se pri povratku ionako ponovo prolazi, da bi se nit našla i obrisala, pa se usput saberu i vrednosti:</p>
        <pre>zbir posle skoka  =  zbir do node  +  below</pre>
        <p>U zadatku Maximum Depth je na istom mestu brojano koliko ima koraka. Ovde se sabiraju vrednosti, a ostalo je isto.</p>`],
      ["Gde se proverava list", `
        <p>Običan uslov „oba deteta su prazna“ ovde ne radi. Dok se čvor obrađuje, u desnoj vezi mu je možda nit, pa izgleda kao da ima dete. Zato se proverava na dva mesta:</p>
        <ul><li>pri povratku kroz nit: tada je sigurno da je desna veza bila prazna, pa treba pogledati samo levu;</li>
        <li>kod poslednjeg čvora obilaska, jedinog bez desne veze kome nit nije ni upisana.</li></ul>
        <p>Svaki drugi čvor bez desnog deteta je najdesniji u levom podstablu nekog pretka, pa nit dobije.</p>`],
      ["Zašto ne sme da stane", `
        <p>Kad se put nađe, u stablu su još niti svih predaka iz kojih se sišlo levo. Ako se funkcija tada napusti, stablo ostaje sa krugovima. Zato se samo zapamti ${code("found = true")} i obilazak se završi do kraja. Ostala rešenja u istom trenutku vrate odgovor.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaka desna veza se pri traženju prolazi najviše dvaput.</p>
        <p><b>Memorija, O(1).</b> Nekoliko promenljivih, bez obzira na broj čvorova i oblik.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("found |= uslov")} postavlja ${code("true")} ako je uslov ispunjen, a inače ostavlja ono što je bilo. Jednom nađen put se tako ne zaboravi.</li>
        <li>${code("Rc::ptr_eq")} pita da li je to isti čvor, a ne da li ima istu vrednost. Vidi ${concept("match-sa-uslovom", "match sa uslovom")}.</li>
        <li>Sve tri stvari iz čvora se pročitaju pre petlje, pa u njoj nijedna pozajmica ne smeta upisu preko ${code("borrow_mut")}. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li></ul>`],
    ],
  };

  // ---------- 4. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "4. Rekurzija", name: "Rekurzija naniže", file: "recursive", best: true, technique: ["Root-to-leaf path", "Recursion"], title: "Koliko još nedostaje?", height: 345,
    time: "O(n)", space: "O(h)",
    lead: "Svaki čvor dobije koliko još treba sabrati, oduzme sebe i isto pitanje prosledi deci. Odgovara samo list.",
    pro: "Ništa se ne upisuje i nijedan čvor ne dobija novog vlasnika, a staje na prvom nađenom putu", con: "Otvara onoliko poziva koliko je stablo duboko",
    why: [["Prednost", "Ostatak je parametar, pa svaki poziv ima svoj i pri povratku nema šta da se popravlja."], ["Zamka", "Pitanje „da li je ostatak nula“ ima smisla samo na listu."]],
    frames({ root, target }) {
      const f = [], open = [], tags = {}, seen = [], first = tick(), { up } = index(root);
      let calls = 0;
      const snap = (o) => f.push({ calls, wait: [...open], tags: { ...tags }, seen: [...seen], ...o });
      const start = "root.as_ref().is_some_and(|root| reaches(root, target_sum))", leftLine = "node.left.as_ref().is_some_and(|next| reaches(next, rest))", rightLine = "|| node.right.as_ref().is_some_and(|next| reaches(next, rest))";
      if (!root) { snap({ hl: [start], say: `Koren je ${code("None")}, pa ${code("is_some_and")} odmah daje ${code("false")}. Funkcija se i ne poziva.` }); snap({ done: true, answer: false, hl: [start], say: `Put bez lista ne postoji, pa ni onaj sa zbirom ${target}. ${verdict(false)}` }); return f; }
      snap({ at: root.id, hl: [start], say: `Pitanje za koren: može li se od ${root.val} do nekog lista sabrati tačno ${target}? Uz svaki čvor će pisati koliko nedostaje <b>posle</b> njega.` });
      let end = null;
      const go = (n, before) => {
        calls++;
        const rest = before - n.val, sub = `${before} − ${n.val < 0 ? `(${n.val})` : n.val} = ${rest}`;
        open.push(n.id);
        tags[n.id] = rest;
        if (isLeaf(n)) {
          const ok = rest === 0;
          if (ok) end = n;
          snap({ at: n.id, text: sub, hl: ["return rest == 0;"], say: `${n.val} je list: ${code(sub)}. ${ok ? `Ništa više ne nedostaje, pa vraća ${code("true")}.` : `${first("miss") ? "Put se ovde završava, a zbir nije pogođen, pa vraća" : "Vraća"} ${code("false")}.`}` });
          open.pop(); seen.push(n.id);
          return ok;
        }
        const note = rest === 0 && first("zero") ? " Ostatak je nula, ali ovo <b>nije list</b>, pa se ne zaključuje ništa." : rest < 0 && target > 0 && first("neg") ? " Zbir je prešao traženi, ali se ne odustaje: niže može da stoji negativan broj." : "";
        snap({ at: n.id, text: sub, hl: ["let rest = rest - node.val;", n.left ? leftLine : rightLine], say: `Čvor ${n.val}: ${code(sub)}.${note} ${n.left ? `Isto pitanje, sa ostatkom ${rest}, ide levom detetu, ${n.left.val}.` : `Levo je prazno, što odmah daje ${code("false")}. Pita se desno dete, ${n.right.val}.`}` });
        let ok = n.left ? go(n.left, rest) : false;
        if (!ok && n.right) {
          if (n.left) snap({ at: n.id, text: `ostatak ${rest}`, hl: [rightLine], say: `Levo od čvora ${n.val} nema takvog puta. ${first("back") ? `Njegov ostatak je i dalje ${rest}, jer su pozivi ispod menjali samo svoje kopije. Sa njim` : "Sa istim ostatkom"} se pita desno dete, ${n.right.val}.` });
          ok = go(n.right, rest);
        } else if (ok && n.right) snap({ at: n.id, hl: [leftLine], say: `Čvor ${n.val} dobija ${code("true")} sleva. ${code("||")} zato ne računa desnu stranu, i dete ${n.right.val} se ne gleda.` });
        open.pop(); seen.push(n.id);
        return ok;
      };
      const ok = go(root, target), size = tree.inorder(root).length;
      snap({ done: true, answer: ok, hit: ok ? ids(pathTo(up, end)) : [], text: ok ? `${sumText(pathTo(up, end))} = ${target}` : "", hl: [start], say: `${ok ? `Odgovor ${code("true")} je prošao kroz sve pozive do vrha.` : "Svaki list je odgovorio sa <code>false</code>."} Pregledano je ${calls} od ${nodesOf(size)}. ${verdict(ok)}` });
      return f;
    },
    draw: (f, { root }) => [counter(f.done ? "gotovo" : `otvorenih poziva: ${f.wait.length}`), ...drawTree(root, f), ...formula(330, f.text)],
    article: [
      ["Ideja", `
        <p>Pitanje za celo stablo se svodi na isto pitanje za manje stablo, sa manjim brojem. Ako od korena 5 treba sabrati 9, od njegovog deteta treba sabrati 4. Tako se silazi do lista, gde je pitanje toliko malo da se odgovor vidi odmah.</p>
        <pre>može(list, r)   =  r je jednako vrednosti lista
može(čvor, r)   =  može(levo, r − vrednost)  ili  može(desno, r − vrednost)</pre>
        <p>Podatak putuje naniže, od pretka ka potomku. Kada taj smer ima prednost, piše na stranici ${concept("put-od-korena-do-lista", "Put od korena do lista")}.</p>`],
      ["Zašto je tačno", `
        <p>Put od čvora do lista ide kroz levo ili kroz desno dete, i oba nastavka imaju isti cilj. Zato je odgovor „ili“ od dva manja odgovora. Prazno mesto ne nudi nijedan nastavak, pa je za njega ${code("false")}, bez obzira na ostatak. To je ono što štiti od zamke sa jednim detetom.</p>`],
      ["Zašto se ostatak ne vraća na staro", `
        <p>Kad desno dete dođe na red, levo podstablo je već obiđeno, i u njemu je ostatak promenjen mnogo puta. Ipak se ništa ne popravlja. Broj je prosleđen po vrednosti, pa je svaki poziv menjao samo svoju kopiju. To je razlika prema zajedničkom nizu, gde posle svakog dodavanja mora da ide i skidanje.</p>`],
      ["Kad staje", `
        <p>${code("||")} računa desnu stranu samo ako je leva ${code("false")}. Čim neki list vrati ${code("true")}, svi otvoreni pozivi ga samo proslede naviše. Pregleda se zato samo ono što je levo od nađenog puta, i sam put. Ako puta nema, pregleda se sve.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Najviše jedan poziv po čvoru. Prazna mesta ne dobijaju poziv, a ima ih n + 1, dakle više nego čvorova.</p>
        <p><b>Memorija, O(h).</b> Najgori dozvoljen slučaj je lanac od 5000 čvorova, i testovi proveravaju i njega. Uravnoteženo stablo iste veličine ima 13 nivoa.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("spot.as_ref().is_some_and(|next| …)")} spaja dva pitanja: postoji li dete, i da li je odgovor za njega potvrdan. Vidi ${concept("is-some-and-i-is-none-or", "is_some_and")}.</li>
        <li>${code("as_ref()")} je potreban jer bi ${code("is_some_and")} inače pokušao da izvadi čvor iz stabla. Vidi ${concept("as-mut-i-as-ref", "as_mut i as_ref")}.</li>
        <li>Pomoćna funkcija prima ${code("&Rc<…>")}, pa nema nijednog ${code("clone")}.</li>
        <li>Koren prolazi kroz isti ${code("is_some_and")}, pa prazno stablo daje ${code("false")} bez posebnog uslova.</li></ul>`],
    ],
  };

  LC.start({
    number: 112, title: "Path Sum", difficulty: "Lako", url: "https://leetcode.com/problems/path-sum/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: podatak koji se uz čvor nosi naniže je na kartici stablo već pokriven zadatkom 98, a pitanje o tačnom zbiru do lista se retko sreće",
      summary: "Proveri da li neki put od korena do lista ima tačno traženi zbir vrednosti.",
      topics: ["Binary tree", "Recursion"],
      techniques: ["Morris traversal", "Bottom-up tree recursion", "Depth-first search", "Root-to-leaf path", "Recursion"],
      structures: ["Binary tree", "Stack", "Vec"],
      rust: ["as_mut and as_ref", "borrow and borrow_mut", "clone", "extend", "flat_map", "is_some_and and is_none_or", "let else", "match guards", "push and pop", "Rc and RefCell", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 38 }, { id: "target", label: "target", size: 5 }],
      presets: [
        { label: "Zbir se pređe, pa vrati", values: { t: "5, 4, 8, 11, null, -4, 6, 7, 2", target: "9" } },
        { label: "LeetCode 1", values: { t: "5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1", target: "22" } },
        { label: "LeetCode 2", values: { t: "1, 2, 3", target: "5" } },
        { label: "Dobar zbir, ali nije list", values: { t: "1, 2", target: "1" } },
        { label: "Nula na sredini puta", values: { t: "3, -3, 5, 2, 4, null, null, -2", target: "0" } },
        { label: "Nema takvog puta", values: { t: "4, 2, 6, 1, 3, 5, 7", target: "11" } },
        { label: "Lanac", values: { t: "1, 2, null, null, 3, 4", target: "10" } },
        { label: "Prazno stablo, zbir 0", values: { t: "", target: "0" } },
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
        const size = 1 + Math.floor(rnd() * 12), grow = (depth) => { if (!depth || !room || (depth < MAX_LEVELS && rnd() < 0.3)) return null; room--; const n = { val: Math.floor(rnd() * (2 * size + 1)) - size }; n.left = grow(depth - 1); n.right = grow(depth - 1); return n; };
        const root = tree.parse(tree.format(grow(MAX_LEVELS))), { up } = index(root), all = tree.inorder(root);
        // Cilj je najčešće zbir do nekog čvora, a taj čvor ne mora da bude list.
        const target = all.length && rnd() < 0.8 ? total(pathTo(up, all[Math.floor(rnd() * all.length)])) : Math.floor(rnd() * 31) - 15;
        return { root, target };
      },
      /** Nezavisno od scena: od svakog čvora bez dece se ide ka korenu i sabira. */
      valid({ root, target }, ans) {
        const { by, up } = index(root);
        return ans === Object.values(by).filter((n) => !n.left && !n.right).some((n) => { let s = 0; for (let x = n; x; x = up[x.id]) s += x.val; return s === target; });
      },
    },
    scenes: [task, upward, stacked, morris, recursive],
    compare: {
      nLabel: "broj čvorova", race: [10, 100, 1000, 5000],
      layouts: [["none", "nema takvog puta"], ["found", "put postoji"], ["deep", "dugo stablo, mnogo listova"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, i svaki poziv dobija drugo stablo. Pravljenje i oslobađanje stabla se ne mere. Prva dva rasporeda su nasumičnog oblika, i u drugom se traži zbir do nasumičnog lista. Treći je lanac od polovine čvorova, pa pod njim druga polovina podeljena popola. Zadatak dozvoljava do 5000 čvorova.",
      verdictTitle: "Izabrano: rekurzija naniže",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); }, t = (v) => (v < 10000 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const a = at("none", 5000), b = at("found", 5000), d = at("deep", 5000), names = { sums_from_leaves: "zbirovi od listova", rest_stack: "stek sa ostatkom", morris: "Moris" }, kinds = { none: "nema puta", found: "put postoji", deep: "dugo stablo" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((s) => r[s] < r.recursive * 0.97).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[s])} prema ${t(r.recursive)} (${Math.round((1 - r[s] / r.recursive) * 100)} %)`)));
        return `<p>Kad puta nema, mora da se pogleda svaki čvor. Rekurzija to za 5000 čvorova nasumičnog oblika uradi za ${t(a.recursive)}. Kad put postoji, staje na njemu, i u proseku traje ${t(b.recursive)}.</p>
        <ul><li><b>Zašto ne stek sa ostatkom:</b> ista složenost i isti redosled, ali svaki čvor prođe kroz niz i promeni brojač vlasnika. Za 5000 čvorova je odnos ${x(a.rest_stack, a.recursive)} kad puta nema, a ${x(d.rest_stack, d.recursive)} za dugo stablo. Na malim stablima je razlika veća: za 10 čvorova bez puta odnos je ${x(at("none", 10).rest_stack, at("none", 10).recursive)}.</li>
        <li><b>Zašto ne Moris:</b> jedini ima stalnu memoriju, ali kroz čvorove prolazi više puta i piše po stablu: odnos je ${x(a.morris, a.recursive)}. Kad put postoji, ne sme da stane, pa je odnos ${x(b.morris, b.recursive)}.</li>
        <li><b>Zašto ne zbirovi od listova:</b> jedino nema linearno vreme. Za dugo stablo od 5000 čvorova je odnos ${x(d.sums_from_leaves, d.recursive)}: ${t(d.sums_from_leaves)} prema ${t(d.recursive)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 3 % ovde: ${loses.join("; ")}.` : "ni na jednoj merenoj veličini i obliku nije sporije od drugih za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Ko nosi podatak, i koliko ga je", `
          <p>Sva četiri rešenja obiđu iste listove. Razlikuju se po tome gde stoji zbir.</p>
          <table><thead><tr><th>rešenje</th><th>smer</th><th>koliko zbirova postoji</th><th>pri povratku</th><th>kad staje</th></tr></thead><tbody>
          <tr><td>zbirovi od listova</td><td>naviše</td><td>po jedan za svaki list</td><td>spaja spiskove</td><td>na kraju</td></tr>
          <tr><td>stek sa ostatkom</td><td>naniže</td><td>po jedan za čvor koji čeka</td><td>ništa</td><td>na prvom putu</td></tr>
          <tr><td>Moris</td><td>naniže</td><td>jedan</td><td>oduzima preskočeno</td><td>na kraju</td></tr>
          <tr><td>rekurzija</td><td>naniže</td><td>po jedan za otvoren poziv</td><td>ništa</td><td>na prvom putu</td></tr></tbody></table>`],
        ["Isto stablo, drugi pobednik nego kod visine", `
          <p>U zadatku <a href="../leetcode_0104_max_depth/index.html#poredjenje">Maximum Depth</a> je izabrana rekurzija kojoj podatak ide naviše, a ovde ona kojoj ide naniže. Razlog nije brzina jednog koraka, nego količina podataka. Dve visine se spajaju u jednu, pa naviše putuje jedan broj. Zbirovi se ne spajaju, pa bi ih putovalo onoliko koliko ima listova.</p>
          <p>Korisno pitanje pre pisanja koda: <i>može li roditelj da zaboravi deo onoga što je čuo od dece?</i> Ako ne može, probaj suprotan smer.</p>`],
        ["Može li nešto da se preskoči", `
          <p>Sa negativnim vrednostima nijedan čvor ne može da se odbaci unapred samo po tome koliki je ostatak. Kad bi se za svako podstablo znao najmanji i najveći zbir do lista, grana bi mogla da se preskoči ako je ostatak van tog raspona. Ali da bi se raspon izračunao, treba proći kroz celo stablo, a to je već ceo posao. Isplati se tek kad se za isto stablo pita mnogo puta.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Jedno pitanje, razumna dubina:</b> rekurzija.</li>
          <li><b>Dubina dolazi spolja i nije ograničena:</b> stek sa ostatkom.</li>
          <li><b>Mnogo pitanja o istom stablu:</b> zbirovi svih puteva, jednom izračunati i spremljeni u skup.</li>
          <li><b>Memorije nema, a stablo je samo naše:</b> Moris.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Red umesto steka.</b> Obilazak po nivoima sa ostatkom uz čvor je isti kod, samo sa drugim redosledom. U redu je ceo nivo, pa troši više memorije, a najbliži list ovde nema nikakvu prednost. Važan je u zadatku <a href="../leetcode_0111_min_depth/index.html">Minimum Depth</a>.</li>
          <li><b>Upisivanje zbira u čvorove.</b> Svako dete dobije zbir umesto svoje vrednosti, pa na listu samo treba pogledati. Memorija je mala, ali se ulaz uništi, i Morisu je to jedina prednost: on stablo vrati kako je bilo.</li>
          <li><b>Sabiranje umesto oduzimanja.</b> Poziv nosi zbir do sada i traženi broj. Isti posao sa jednim parametrom više.</li>
          <li><b>Provera celog puta na svakom listu.</b> Put se skupi u niz, pa se na listu sabere. To je posao zadatka <a href="../leetcode_0113_path_sum_2/index.html">Path Sum II</a>, a ovde sam put nikome ne treba.</li></ul>`],
      ],
    },
  });
})();
