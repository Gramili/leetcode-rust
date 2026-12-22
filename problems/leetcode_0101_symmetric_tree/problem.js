// Symmetric Tree: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(t)}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const pairsOf = (n) => `${n} ${plural(n, "par", "para", "parova")}`;
  const nodesOf = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const show = (n) => (n ? n.val : "prazno");

  // ---------- zajedničko crtanje ----------
  const MAX_LEVELS = 4, TOP = 62, DY = 52, HALF = 184, SIZE = 32;
  /** Mesto se zadaje putem od korena: "" je koren, "L" levo dete, "LR" desno od levog. Slika u ogledalu ima zamenjena slova. */
  const turned = (path) => [...path].map((c) => (c === "L" ? "R" : "L")).join("");
  const paths = (root) => { const out = new Map(); (function walk(n, path) { if (n) { out.set(path, n); walk(n.left, path + "L"); walk(n.right, path + "R"); } })(root, ""); return out; };
  /** Svako mesto ima svoj stalan položaj, kao u potpunom stablu, pa su parovi uvek jednako daleko od ose. */
  const spot = (path, top = TOP, dy = DY) => ({ x: [...path].reduce((at, c, i) => at + (c === "L" ? -1 : 1) * (HALF / 2 ** (i + 1)), W / 2), y: top + path.length * dy });
  /**
   * Stablo oko ose na sredini scene. `now` su putevi na redu, `bad` oni koji se ne poklapaju, `seen` završeni.
   * Prazno mesto se crta samo dok je na redu. `only` ograničava crtanje na čvorove koji već postoje (kopija).
   */
  function drawTree(root, { key = "", top, dy, now = [], bad = [], seen = [], found = false, only = null }) {
    const all = paths(root), edges = [], nodes = [];
    const join = (path, size, state) => {
      const a = spot(path.slice(0, -1), top, dy), b = spot(path, top, dy), t = Math.atan2(b.y - a.y, b.x - a.x), r = SIZE / 2 + 1, q = size / 2 + 1;
      edges.push(mark.link(`${key}e${path}`, a.x + r * Math.cos(t), a.y + r * Math.sin(t), b.x - q * Math.cos(t), b.y - q * Math.sin(t), { state }));
    };
    for (const [path, n] of all) {
      if (only && !only.includes(path)) continue;
      const at = spot(path, top, dy), state = found ? "found" : bad.includes(path) ? "compare" : now.includes(path) ? "active" : seen.includes(path) ? "seen" : "idle";
      if (path) join(path, SIZE);
      nodes.push(mark.cell(`${key}n${path}`, at.x - SIZE / 2, at.y - SIZE / 2, SIZE, SIZE, n.val, { round: true, size: String(n.val).length > 3 ? 11 : String(n.val).length > 2 ? 13 : 16, state }));
    }
    for (const path of now) {
      if (all.has(path) || (path && !all.has(path.slice(0, -1)))) continue;
      const at = spot(path, top, dy);
      if (path) join(path, 18, "ghost");
      nodes.push(mark.cell(`${key}v${path}`, at.x - 9, at.y - 9, 18, 18, "–", { size: 12, round: true, state: bad.includes(path) ? "compare" : "ghost" }));
    }
    return [...edges, ...nodes];
  }
  const axis = mark.link("axis", W / 2, TOP + SIZE / 2 + 6, W / 2, TOP + 4 * DY + 4, { state: "ghost" });
  const counter = (t) => mark.text("count", W / 2, 24, t, { anchor: "middle", cls: "label", size: 15 });
  const note = (key, y, t) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "label", size: 14 });
  const one = (f, root) => [axis, ...drawTree(root, { ...f, found: f.done && f.answer })];
  /** Mesto u stablu rečima. */
  const where = (path) => (path === "" ? "koren" : [...path].map((c) => (c === "L" ? "levo" : "desno")).join(", "));
  const differ = (a, b) => (a && b ? `${a.val} i ${b.val} nisu isti broj` : `čvor ${show(a || b)} postoji samo ${a ? "levo" : "desno"} od ose`);
  /** Prvi par koji se ne poklapa, redom kojim ga nalazi rekurzija; null ako ga nema. */
  function firstBad(root) {
    let bad = null;
    (function go(a, b, path) {
      if (bad || (!a && !b)) return;
      if (!a || !b || a.val !== b.val) { bad = { path, a, b }; return; }
      go(a.left, b.right, path + "L"); go(a.right, b.left, path + "R");
    })(root.left, root.right, "L");
    return bad;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 330,
    lead: "Dato je binarno stablo. Odgovori da li je simetrično: da li bi se kroz osu koja prolazi kroz koren videlo isto stablo.",
    frames({ root }) {
      const f = [], all = paths(root), bad = firstBad(root), done = [];
      f.push({ text: "", say: `Zamisli uspravno ogledalo kroz koren ${root.val}. Svaki čvor levo od njega mora da ima par desno, na istoj visini i jednako daleko od ose, i to sa istom vrednošću.` });
      for (const [path] of all) {
        if (path[0] !== "L" || path.length > 2 || (bad && bad.path.length <= path.length)) continue;
        done.push(path, turned(path));
      }
      if (done.length) f.push({ now: done, text: `${pairsOf(done.length / 2)} u redu`, say: `Blizu korena je sve u redu: ${done.filter((p) => p[0] === "L").map((p) => `${all.get(p).val} prema ${all.get(turned(p)).val}`).join(", ")}. Parovi se uzimaju ukršteno, najlevlji sa najdesnijim, pa unutrašnji sa unutrašnjim.` });
      const deep = Math.max(...[...all.keys()].map((p) => p.length)), rows = Array.from({ length: deep + 1 }, (_, d) => [...all].filter(([p]) => p.length === d).sort(([a], [b]) => spot(a).x - spot(b).x).map(([, n]) => n.val));
      if (bad && rows.every((r) => String(r) === String([...r].reverse()))) f.push({ now: [...all.keys()].filter((p) => p.length === bad.path.length), text: rows.at(bad.path.length).join(", "), say: `Pazi: ako se po redovima čitaju samo vrednosti, svaki red je isti u oba smera. Na primer ${code(rows.at(bad.path.length).join(", "))}. Iz toga se ne vidi <b>gde</b> ti čvorovi stoje, pa takva provera nije dovoljna.` });
      const at = bad ? { now: [bad.path, turned(bad.path)], bad: [bad.path, turned(bad.path)] } : {};
      if (bad) f.push({ ...at, text: differ(bad.a, bad.b), say: `Ovaj par se ne poklapa (${where(bad.path)}, prema ${where(turned(bad.path))}): ${differ(bad.a, bad.b)}.` });
      f.push({ ...at, done: true, answer: !bad, text: bad ? "false" : "true", say: bad ? `Dovoljan je jedan takav par. Odgovor je ${code("false")}.` : `${all.size === 1 ? "Stablo od jednog čvora je uvek simetrično." : "Svaki čvor ima svoj par."} Odgovor je ${code("true")}.` });
      return f;
    },
    draw: (f, { root }) => [counter("da li je simetrično?"), ...one(f, root), ...(f.text ? [mark.text("formula", W / 2, 312, f.text, { anchor: "middle", cls: "strong", size: 15 })] : [])],
    article: [
      ["Zadatak svojim rečima", `
        <p>Nacrtaj stablo na papiru i presavij papir uspravno kroz koren. Ako se svaki krug poklopi sa krugom u kom je isti broj, stablo je simetrično.</p>
        <p>Primeri sa LeetCode-a, u zapisu po nivoima:</p>
        <pre>[1, 2, 2, 3, 4, 4, 3]          ->  true
[1, 2, 2, null, 3, null, 3]    ->  false</pre>
        <p>U drugom primeru su obe trojke desna deca. Vrednosti se poklapaju, ali mesta ne. O samoj strukturi piše na stranici ${concept("binarno-stablo", "Binarno stablo")}.</p>`],
      ["Ogledalo menja strane", `
        <p>Ako je neko mesto od korena „levo, pa desno“, njegova slika je „desno, pa levo“. Svaki korak se okrene. Odatle sledi pravilo koje koriste sva brza rešenja:</p>
        <ul><li>levo dete sa leve strane ima par u <b>desnom</b> detetu sa desne strane; to je spoljašnji par;</li>
        <li>desno dete sa leve strane ima par u <b>levom</b> detetu sa desne; to je unutrašnji par.</li></ul>`],
      ["Veza sa zadatkom Same Tree", `
        <p>U zadatku <a href="../leetcode_0100_same_tree/index.html">Same Tree</a> se dva stabla porede mesto po mesto. Ovde su ta dva stabla leva i desna strana korena, a jedina razlika je što se strane dece ukrštaju. Ko tu jednu zamenu zaboravi, proverava da li su leva i desna strana <b>iste</b>, a to nije isto pitanje.</p>`],
      ["Zamke", `
        <ul><li><b>Red po red bez praznih mesta.</b> Početni primer ima redove 1, zatim 2 2, zatim 3 4 4 3, zatim 5 5. Svaki se čita isto u oba smera, a stablo nije simetrično.</li>
        <li><b>Obilazak kao palindrom.</b> Niz dobijen redosledom levo, čvor, desno je kod simetričnog stabla uvek isti u oba smera, ali obrnuto ne važi: ${code("[1, 2, 2, 2, null, 2]")} daje 2 2 1 2 2, a nije simetrično.</li>
        <li><b>Iste strane.</b> Stablo ${code("[1, 2, 2, 3, 4, 3, 4]")} ima dve jednake polovine, i baš zato nije simetrično.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Stablo ima od 1 do 1000 čvorova, dakle koren postoji.</li>
        <li>Vrednosti su od −100 do 100 i smeju da se ponavljaju.</li>
        <li>Oblik je proizvoljan. Simetrično stablo od 999 čvorova može da bude duboko 500: po jedan lanac sa svake strane.</li></ul>
        <p>Uz zadatak stoji i dodatno pitanje: može li i rekurzivno i petljom? Petlja je treće rešenje, a rekurzija četvrto.</p>`],
    ],
  };

  // ---------- 1. okrenuta kopija ----------
  // Kopija je ispod originala, pa se i na telefonu vide oba.
  const UPPER = { top: 58, dy: 45 }, LOWER = { top: 260, dy: 45 };
  const copy = {
    id: "kopija", tab: "1. Okrenuta kopija", name: "Okrenuta kopija", file: "flipped_copy", title: "Napravi ogledalo, pa uporedi", height: 450,
    time: "O(n)", space: "O(n)",
    lead: "Definicija kaže: stablo je simetrično ako je jednako svojoj slici u ogledalu. Ovde se ta slika zaista napravi, pa se dva stabla uporede.",
    pro: "Svaki korak je jasan sam za sebe, a poređenje je obično ==", con: "Pravi celo drugo stablo, čvor po čvor, samo da bi ga odmah bacilo",
    why: [["Prednost", "Okretanje je korisno i samo: to je poseban zadatak, Invert Binary Tree."], ["Mana", "Za svaki čvor se traži memorija, čak i kad je razlika odmah ispod korena."]],
    frames({ root }) {
      const f = [], made = [], all = paths(root);
      let first = true, second = true;
      (function go(n, path) {
        const to = turned(path);
        made.push(to);
        f.push({ phase: "copy", from: [path], to: [to], made: [...made], hl: ["let mut copy = TreeNode::new(node.val);", ...(n.left || n.right ? ["copy.left = flipped(&node.right);"] : [])], say: first ? `Gore je stablo iz zadatka, a ispod nastaje njegova slika. Koren ${n.val} se prepiše, i onda se za levu stranu kopije traži okrenuta <b>desna</b> strana originala.` : second ? `Čvor ${n.val} je u originalu ${where(path)}, a u kopiji ${where(to)}. Vrednost je ista, samo je mesto okrenuto.` : `Čvor ${n.val} ide na okrenuto mesto: ${where(to)}.` });
        if (!first) second = false;
        first = false;
        if (n.right) go(n.right, path + "R");
        if (n.left) go(n.left, path + "L");
      })(root, "");
      const image = new Map([...all].map(([p, n]) => [turned(p), n])), seen = [];
      let bad = null, start = true;
      (function go(path) {
        const a = image.get(path), b = all.get(path);
        if (bad || (!a && !b)) return;
        const ok = a && b && a.val === b.val;
        f.push({ phase: "compare", from: [path], to: [path], bad: ok ? [] : [path], seen: [...seen], made: [...made], hl: ["flipped(&root) == root"], say: ok ? `${start ? `Kopija je gotova, ${nodesOf(all.size)}. Sada se porede ista mesta, i to bez ukrštanja, jer je okretanje već obavljeno. Koren je isti u oba stabla.` : `${a.val} i ${b.val} (${where(path)}): isto.`}` : `Na ovom mestu (${where(path)}) ${a && b ? `je u originalu ${b.val}, a u slici ${a.val}` : `${b ? `original ima čvor ${b.val}, a slika nema ništa` : `slika ima čvor ${a.val}, a original nema ništa`}`}. Poređenje staje.` });
        start = false;
        if (!ok) { bad = path; return; }
        seen.push(path);
        go(path + "L"); go(path + "R");
      })("");
      f.push({ phase: "compare", from: bad != null ? [bad] : [], to: bad != null ? [bad] : [], bad: bad != null ? [bad] : [], seen: [...seen], made: [...made], done: true, answer: bad == null, hl: ["flipped(&root) == root"], say: bad == null ? `Sva mesta se poklapaju: stablo je jednako svojoj slici. Odgovor je ${code("true")}.` : `Original i slika nisu isti, pa je odgovor ${code("false")}. Cela kopija je napravljena pre nego što se to saznalo.` });
      return f;
    },
    draw(f, { root }) {
      const flip = (n) => n && { ...n, left: flip(n.right), right: flip(n.left) }, found = f.done && f.answer;
      return [counter(f.phase === "copy" ? `napravljeno čvorova: ${f.made.length}` : "poređenje istih mesta"), mark.text("a", W / 2 - HALF, UPPER.top + 5, "original", { cls: "label", size: 15 }), mark.text("b", W / 2 - HALF, LOWER.top + 5, "slika u ogledalu", { cls: "label", size: 15 }),
        ...drawTree(root, { key: "a", ...UPPER, now: f.from, bad: f.bad, seen: f.seen, found }), ...drawTree(flip(root), { key: "b", ...LOWER, now: f.to, bad: f.bad, seen: f.seen, found, only: f.made })];
    },
    article: [
      ["Ideja", `
        <p>Rečenica „stablo je jednako svojoj slici u ogledalu“ ima dva dela: napravi sliku, pa uporedi. Za oba već postoji jednostavan postupak, pa ovo rešenje samo spaja dva gotova dela.</p>
        <p>Slika nastaje ${concept("rekurzija", "rekurzivno")}: kopiraj čvor, pa mu kao levu stranu daj okrenutu desnu, i obrnuto.</p>`],
      ["Zašto nije dovoljno zameniti decu korena", `
        <p>Kad bi se zamenile samo dve strane korena, svaka bi unutra ostala ista kao pre. U ogledalu se okreće i ono što je unutra. Zato se zamena ponavlja u svakom čvoru, do listova.</p>
        <p>Posle toga je put „levo, desno“ u originalu postao „desno, levo“ u kopiji, dakle okrenut je svaki korak.</p>`],
      ["Zašto je tačno", `
        <p>Dokaz ide po veličini. Slika praznog stabla je prazna. Ako su okrenute strane manjih stabala ispravne, onda čvor sa zamenjenim i okrenutim stranama jeste cela slika. Poređenje zatim proverava i oblik i vrednosti, jer prazno mesto nije jednako čvoru.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor se jednom kopira i najviše jednom uporedi. Red je isti kao kod ostalih rešenja, ali je posao po čvoru mnogo veći: traženje memorije, upis i kasnije oslobađanje.</p>
        <p><b>Memorija, O(n).</b> Za 1000 čvorova nastaje još 1000. Ušteda bi bila da se okrene samo jedna strana i uporedi sa drugom, ali bi to i dalje bilo 500 čvorova viška.</p>`],
      ["Zamke", `
        <ul><li><b>Okretanje u mestu.</b> Lako je zameniti strane u samom stablu. Tada se ono poredi samo sa sobom, i odgovor je uvek ${code("true")}.</li>
        <li><b>Plitka kopija.</b> ${code("root.clone()")} pravi samo još jednu vezu ka istom korenu, a ne novo stablo. Izmena kroz jednu vezu se vidi i kroz drugu.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("tree.as_ref()?")} radi dve stvari: gleda u ${code("Option")} bez uzimanja vlasništva, i vraća ${code("None")} ako je prazno. Funkcija vraća baš ${code("Option")}, pa je to tačan odgovor za prazno mesto. Vidi ${concept("operator-upitnik", "operator ?")} i ${concept("as-mut-i-as-ref", "as_mut i as_ref")}.</li>
        <li>${code("==")} radi zato što LeetCode-ov ${code("TreeNode")} ima ${code("#[derive(PartialEq)]")}. Izvedeno poređenje ide kroz ${code("Rc")} i ${code("RefCell")} do samih vrednosti, i rekurzivno silazi u decu.</li>
        <li>Nov čvor se pakuje u ${code("Rc::new(RefCell::new(…))")}, isto kao u stablu koje se dobija. Vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</li></ul>`],
    ],
  };

  // ---------- 2. nivo po nivo ----------
  const strip = (cells, key, y) => {
    const step = Math.min(46, 356 / Math.max(1, cells.length)), left = (W - cells.length * step) / 2;
    return cells.map((c, i) => mark.cell(key + i, left + i * step + 1.5, y, step - 3, 32, c.t, { size: step < 30 ? 11 : String(c.t).length > 3 ? 12 : 16, state: c.state }));
  };
  const levels = {
    id: "nivoi", tab: "2. Nivo po nivo", name: "Nivo po nivo", file: "level_by_level", title: "Svaki red isti u oba smera", height: 360,
    time: "O(n)", space: "O(n)",
    lead: "Stablo se čita red po red, zajedno sa praznim mestima. Simetrično je ako se svaki red čita isto sleva nadesno i zdesna nalevo.",
    pro: "Razlika blizu korena se nađe pre silaska u dubinu", con: "Za svaki red pravi dva nova niza i menja brojače u čvorovima",
    why: [["Prednost", "Pravilo se lako proverava okom: svaki red je palindrom."], ["Mana", "Najširi red simetričnog stabla može da sadrži polovinu svih čvorova."]],
    frames({ root }) {
      const f = [], seen = [];
      let level = [[root, ""]], depth = 0;
      while (level.length) {
        const row = level.map(([n]) => n?.val ?? null), at = { depth, row, now: level.map(([, p]) => p), seen: [...seen] };
        const bad = row.flatMap((v, i) => (v !== row[row.length - 1 - i] ? [i] : []));
        const i = bad[0], blind = row.filter((v) => v != null), looks = bad.length && String(blind) === String([...blind].reverse());
        f.push({ ...at, badAt: bad, bad: bad.map((k) => level[k][1]), hl: ["if !values.iter().eq(values.iter().rev()) {"], say: bad.length ? `Red ${depth}: na ${i + 1}. mestu sleva je ${row[i] ?? "prazno"}, a na ${i + 1}. mestu zdesna ${row[row.length - 1 - i] ?? "prazno"}.${looks ? ` Bez praznih mesta bi red bio ${code(blind.join(", "))}, isti u oba smera, i greška se ne bi videla.` : ""}` : depth === 0 ? `Nulti red je samo koren, ${root.val}. Jedan član se čita isto iz oba smera.` : `Red ${depth} ima ${level.length} ${plural(level.length, "mesto", "mesta", "mesta")}, računajući i prazna. Čita se isto u oba smera.` });
        if (bad.length) { f.push({ ...at, badAt: bad, bad: bad.map((k) => level[k][1]), done: true, answer: false, hl: ["return false;"], say: `Jedan red nije isti u oba smera, pa stablo nije simetrično. Dublji redovi se ne gledaju. Odgovor je ${code("false")}.` }); return f; }
        seen.push(...at.now);
        level = level.flatMap(([n, p]) => (n ? [[n.left, p + "L"], [n.right, p + "R"]] : []));
        depth++;
        if (level.length) f.push({ depth, row: level.map(([n]) => n?.val ?? null), now: [], seen: [...seen], hl: ["level = level.iter().flatten().flat_map(children).collect();"], say: depth === 1 ? `Svaki čvor daje dva mesta u sledećem redu, levo pa desno. Ako deteta nema, u red ulazi prazno mesto, i ono se poredi kao i svaka vrednost.` : `Sledeći red. Prazna mesta iz prethodnog nemaju decu, pa ih ${code("flatten")} preskače. To ne kvari raspored: pošto je prethodni red bio simetričan, preskoče se uvek oba člana para.` });
      }
      f.push({ depth, row: [], now: [], seen: [...seen], done: true, answer: true, hl: ["while !level.is_empty() {"], say: `U poslednjem redu nije bilo nijednog čvora, pa novog reda nema. Svi su bili isti u oba smera, i odgovor je ${code("true")}.` });
      return f;
    },
    draw: (f, { root }) => [counter(f.done ? "gotovo" : `red ${f.depth}`), ...one(f, root), ...(f.row.length ? [note("lr", 305, "values, jedan red stabla")] : []),
      ...strip(f.row.map((v, i) => ({ t: v ?? "–", state: f.badAt?.includes(i) ? "compare" : f.now.length ? "active" : v == null ? "ghost" : "idle" })), "r", 316)],
    article: [
      ["Ideja", `
        <p>Osa simetrije prolazi kroz sredinu svakog reda. Član koji je i-ti sleva ima par koji je i-ti zdesna. Zato je red ispravan tačno onda kad je ${concept("palindrom", "palindrom")}, a stablo kad su takvi svi redovi.</p>
        <p>Redovi se dobijaju kroz ${concept("obilazak-po-nivoima", "obilazak po nivoima")}: od jednog reda se pravi sledeći, tako što svaki čvor da svoja dva mesta.</p>`],
      ["Zašto prazna mesta moraju u red", `
        <p>U početnom primeru su u poslednjem redu dve petice, i obe su levo dete svog roditelja. Bez praznih mesta taj red glasi ${code("5, 5")}. Sa njima glasi ${code("–, –, 5, –, 5, –, –, –")}, i odmah se vidi da petice nisu jednako daleko od sredine.</p>`],
      ["Zašto je tačno iako se deca praznih preskaču", `
        <p>Tvrdnja je: dok su svi redovi do sada bili ispravni, i-to mesto sleva i i-to mesto zdesna leže na putevima koji su jedan drugom slika. Za koren je to jasno. Ako je red ispravan, prazna mesta dolaze u parovima, pa njihovim preskakanjem ni levo ni desno ne ostane duže. Čvorovi iz jednog para daju po dva mesta, i ona opet dođu na iste udaljenosti od krajeva.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor i svako prazno mesto uđu u tačno jedan red. Stablo od 999 čvorova ima 1000 praznih mesta.</p>
        <p><b>Memorija, O(n).</b> Potpuno stablo od 511 čvorova ima 256 listova, a red praznih mesta ispod njih 512 članova. Kod dva lanca je u redu najviše četiri mesta, ali redova ima 500, i za svaki se prave dva nova niza.</p>`],
      ["Može i manje posla", `
        <p>Red je dovoljno proveriti do sredine, jer druga polovina ponavlja ista poređenja. ${code("eq")} ovde prođe ceo, pa radi dvostruko više poređenja nego što treba. Ta ušteda ipak ne bi uklonila nizove koji se prave za svaki red, ni izmene brojača vlasnika.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("values.iter().eq(values.iter().rev())")} poredi dva iteratora član po član, i ne pravi obrnuti niz. Vidi ${concept("rev", "rev")}.</li>
        <li>${code("Option<i32>")} se poredi sam od sebe: ${code("None")} je jednako samo ${code("None")}. Vrednost koja bi značila „prazno“, recimo −1000, nije potrebna.</li>
        <li>${code("flatten")} nad nizom ${code("Option")} vrednosti preskače ${code("None")}, a ${concept("flat-map", "flat_map")} od jednog čvora pravi dva mesta.</li>
        <li>${code("node.left.clone()")} pravi još jednu vezu ka istom čvoru, a sam čvor se ne kopira.</li></ul>`],
    ],
  };

  // ---------- 3. stek parova ----------
  const stack = {
    id: "stek", tab: "3. Stek parova", name: "Stek parova", file: "pair_stack", title: "Spisak parova koji čekaju", height: 360,
    time: "O(n)", space: "O(h)",
    lead: "Na steku su parovi mesta koja u ogledalu treba da se poklope. Skine se gornji par, uporedi se, i na stek odu dva nova para njegove dece, ukršteno.",
    pro: "Bez rekurzije, pa dubina stabla nije važna", con: "Za svaki čvor pravi novu vezu i kasnije je oslobađa",
    why: [["Prednost", "Jedan niz i jedna petlja, a staje se na prvom lošem paru."], ["Mana", "Upisuje u brojač vlasnika svakog čvora koji bi inače samo pročitao."]],
    frames({ root }) {
      const f = [], seen = [""];
      let pairs = [[root.left, root.right, "L"]], done = 0, firstPush = true, firstEmpty = true;
      const names = () => pairs.map(([a, b, path]) => ({ path, t: `${a?.val ?? "–"} ${b?.val ?? "–"}` }));
      f.push({ stack: names(), done, seen: [...seen], hl: ["let mut pairs = vec![(root.left.clone(), root.right.clone())];"], say: `Koren ${root.val} je na osi i sam je sebi par. Na stek ide prvi pravi par: njegovo levo i njegovo desno dete.` });
      while (pairs.length) {
        const [a, b, path] = pairs.pop(), both = [path, turned(path)];
        done++;
        const at = { now: both, seen: [...seen], done };
        if (!a && !b) { f.push({ ...at, stack: names(), hl: ["(None, None) => {}"], say: firstEmpty ? "Sa vrha se skida par praznih mesta. Ona se poklapaju, a ispod njih nema ničega, pa na stek ne ide ništa novo." : `Opet dva prazna mesta (${where(path)}, prema ${where(turned(path))}).` }); firstEmpty = false; continue; }
        if (!a || !b || a.val !== b.val) {
          const hl = [a && b ? "if a.val != b.val {" : "_ => return false,"];
          f.push({ ...at, bad: both, stack: names(), hl, say: `Par se ne poklapa: ${differ(a, b)}.` });
          f.push({ ...at, bad: both, stack: names(), end: true, answer: false, hl, say: `Vraća se ${code("false")}. ${pairs.length ? `Na steku ${pairs.length === 1 ? "još čeka jedan par" : `još čeka ${pairsOf(pairs.length)}`}, ali više nije važno kakav je.` : "Na steku više nije bilo ničega."}` });
          return f;
        }
        seen.push(...both);
        pairs.push([a.right, b.left, path + "R"], [a.left, b.right, path + "L"]);
        f.push({ ...at, stack: names(), hl: ["pairs.push((a.right.clone(), b.left.clone()));", "pairs.push((a.left.clone(), b.right.clone()));"], say: `${a.val} i ${b.val} su isti, pa na stek idu dva nova para.${firstPush ? ` Ukršteno: levo dete levog čvora se poredi sa desnim detetom desnog, jer su oba spolja. Preostala dva su unutrašnja.` : ""}` });
        firstPush = false;
      }
      f.push({ stack: [], done, seen, end: true, answer: true, hl: ["while let Some(pair) = pairs.pop() {"], say: `Stek je prazan. Upoređeno je ${pairsOf(done)}, i svaki se poklopio. Odgovor je ${code("true")}.` });
      return f;
    },
    draw(f, { root }) {
      const w = 64, left = W / 2 - 178;
      return [counter(`upoređeno parova: ${f.done}`), ...one({ ...f, done: f.end }, root), mark.text("lr", left, 305, "pairs, vrh je desno", { cls: "label", size: 14 }),
        ...f.stack.map(({ path, t }, i) => mark.cell("s" + path, left + i * (w + 4), 316, w, 32, t, { size: t.length > 7 ? 10 : 15, state: i === f.stack.length - 1 ? "active" : "seen" }))];
    },
    article: [
      ["Ideja", `
        <p>Posao je spisak pitanja oblika „da li se ova dva mesta poklapaju“. Odgovor „da, isti su brojevi“ donosi dva nova pitanja, za spoljašnju i za unutrašnju decu. ${concept("stek", "Stek")} čuva ona na koja još nije odgovoreno.</p>`],
      ["Zašto je tačno", `
        <p>U svakom trenutku važi: stablo je simetrično tačno onda kad su svi parovi na steku jedan drugom slika. Na početku je to sama definicija, jer su na steku dve strane korena. Par praznih mesta se skida bez posledica. Par jednakih čvorova se zamenjuje svojim parovima dece, a to je isti uslov raspisan za jedan nivo niže.</p>
        <p>Kad se stek isprazni, nema više nijednog uslova koji bi mogao da padne.</p>`],
      ["Stek ili red", `
        <p>Često se na istom mestu vidi red (${concept("vecdeque", "VecDeque")}). Odgovor je isti, jer svaki par mora da se poklopi, ma kojim redom išli. Razlika je u memoriji: stek ima najviše h + 1 par, a red drži ceo nivo. Za potpuno stablo od 511 čvorova je to desetak parova prema 256.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Simetrično stablo od 999 čvorova daje tačno 999 parova: 499 parova čvorova i 500 parova praznih mesta. Na prvom lošem paru se staje.</p>
        <p><b>Memorija, O(h).</b> Na svakom nivou čeka najviše jedan unutrašnji par. Za lance duboke 500 čekanja ima više, ali i tada je to nekoliko kilobajta.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Na steku stoje ${code("Option<Rc<…>>")}, a ne reference. Pogled koji da ${code("a.borrow()")} nestaje na kraju kruga, pa referenca na ${code("a.left")} ne bi smela da ostane na steku posle njega. Zato je potreban ${concept("clone", "clone")}.</li>
        <li>${code("let Some(root) = root else")} rešava prazno stablo na početku, i ostatak koda sme da računa na koren. Vidi ${concept("let-else", "let else")}.</li>
        <li>${code("match")} nad parom pokriva sva četiri slučaja: oba prazna, oba puna i dva u kojima je prazno samo jedno. Poslednja dva deli grana ${code("_")}.</li></ul>`],
    ],
  };

  // ---------- 4. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "4. Rekurzija", name: "Rekurzija", file: "recursive", best: true, technique: ["Depth-first search", "Recursion"], title: "Spolja sa spoljašnjim, unutra sa unutrašnjim", height: 330,
    time: "O(n)", space: "O(h)",
    lead: "Dva podstabla su jedno drugom slika ako su im koreni isti, ako se poklapa spoljašnji par dece i ako se poklapa unutrašnji. Za decu se postavlja isto pitanje.",
    pro: "Kod je prepisana definicija, a čvorovi se samo gledaju", con: "Otvara onoliko poziva koliko je stablo duboko",
    why: [["Prednost", "Ne zauzima memoriju i ne dira brojače vlasnika."], ["Zamka", "Levo se poredi sa desnim. Levo sa levim je drugi zadatak."]],
    frames({ root }) {
      const f = [], seen = [""];
      let calls = 0, first = true, firstEmpty = true, last = null;
      f.push({ open: 0, calls, now: [""], seen: [], hl: ["mirror(&root.left, &root.right)"], say: `Koren ${root.val} je na osi, pa nema sa čim da se poredi. Pitanje se postavlja za njegove dve strane: da li je desna slika leve?` });
      const go = (a, b, path) => {
        calls++;
        const both = [path, turned(path)], at = { open: path.length, calls, now: both, seen: [...seen] };
        last = both;
        if (!a && !b) { f.push({ ...at, hl: ["(None, None) => true,"], say: firstEmpty ? `Oba mesta su prazna (${where(path)}, i njegova slika). Poklapaju se, i ovde grana staje.` : `Oba su prazna (${where(path)}).` }); firstEmpty = false; return true; }
        if (!a || !b) { f.push({ ...at, bad: both, hl: ["_ => false,"], say: `Razlika u obliku: ${differ(a, b)}. Vrednosti ovde nisu ni pogledane, jer jedan od dva čvora ne postoji. Poziv vraća ${code("false")}.` }); return false; }
        if (a.val !== b.val) { f.push({ ...at, bad: both, hl: ["a.val == b.val"], say: `Razlika u vrednosti: ${differ(a, b)}. Deca se ne gledaju, jer ${code("&&")} staje na prvom ${code("false")}.` }); return false; }
        f.push({ ...at, hl: ["a.val == b.val", "&& mirror(&a.left, &b.right)"], say: first ? `Oba su ${a.val}. Sledi spoljašnji par: levo dete levog čvora i desno dete desnog. Unutrašnji čeka dok se ovaj ne reši.` : `Oba su ${a.val} (${where(path)}, i njegova slika). Opet prvo spoljašnji par njihove dece.` });
        first = false;
        seen.push(...both);
        return go(a.left, b.right, path + "L") && go(a.right, b.left, path + "R");
      };
      const ok = go(root.left, root.right, "L");
      f.push({ open: 0, calls, seen, now: ok ? [] : last, bad: ok ? [] : last, done: true, answer: ok, hl: ["mirror(&root.left, &root.right)"], say: ok ? `Svi pozivi su vratili ${code("true")}, pa je stablo simetrično. ${calls === 1 ? "Poziv je bio samo jedan." : `Poziva je bilo ${calls}, isto koliko i čvorova: svaki poziv potroši ili par čvorova ili par praznih mesta.`}` : `${code("false")} prolazi kroz sve pozive koji su čekali, i nijedan ne pokreće novi. Odgovor je ${code("false")}, posle ${calls} ${plural(calls, "poziva", "poziva", "poziva")}.` });
      return f;
    },
    draw: (f, { root }) => [counter(f.done ? `gotovo, ukupno poziva: ${f.calls}` : `poziv broj ${f.calls}, otvorenih: ${f.open}`), ...one(f, root), ...(f.done ? [mark.text("formula", W / 2, 312, String(f.answer), { anchor: "middle", cls: "strong", size: 15 })] : [])],
    article: [
      ["Ideja", `
        <p>${concept("rekurzija", "Rekurzija")} se ovde ne pita o jednom stablu, nego o <b>dva</b>: da li je b slika stabla a? Pitanje „da li je ovo stablo simetrično“ ne može da se podeli, jer polovine simetričnog stabla same ne moraju da budu simetrične. Pitanje o paru može:</p>
        <pre>slika(prazno, prazno)  =  da
slika(čvor, prazno)    =  ne
slika(a, b)            =  iste vrednosti
                          i slika(a.levo, b.desno)
                          i slika(a.desno, b.levo)</pre>`],
      ["Zašto je pomoćna funkcija neophodna", `
        <p>U stablu ${code("[1, 2, 2, 3, 4, 4, 3]")} leva strana je 2 sa decom 3 i 4. Ona sama nije simetrična, a celo stablo jeste. Ko pozove ${code("is_symmetric")} za levu i za desnu stranu, dobije pogrešan odgovor. Ovo je opšta pouka: kad se zadatak ne deli na manje iste, treba naći šire pitanje koje se deli.</p>`],
      ["Zašto je tačno", `
        <p>Dokaz ide po veličini. Za prazna mesta je odgovor očigledan. Ogledalo menja strane u svakom čvoru, pa je slika leve strane od a ono što stoji desno u b. Deca su manja stabla i za njih funkcija po pretpostavci radi, a uslov za ceo par je baš izraz sa dva ${code("&&")}.</p>`],
      ["Može li mirror(&root, &root)", `
        <p>Može, i odgovor je isti: stablo je simetrično ako je samo sebi slika. Tada se svaki par poredi dvaput, jednom kao (a, b) i jednom kao (b, a). Za simetrično stablo od 999 čvorova je to 1999 poziva umesto 999. Polazak od dece korena preskače tu drugu polovinu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Za simetrično stablo je poziva tačno koliko i čvorova. Kad simetrije nema, staje se na prvom lošem paru, najranije posle jednog poziva.</p>
        <p><b>Memorija, O(h).</b> Otvoreni su pozivi od dece korena do tekućeg para. Potpuno stablo od 511 čvorova traži devet, a dva lanca od po 499 čvorova 500. To je daleko od granice steka.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Pomoćna funkcija dobija reference, pa nigde nema ${code("clone")}. Kad bi primala ${code("Option<Rc<…>>")} po vrednosti, svaki poziv bi menjao dva brojača.</li>
        <li>${code("let root = root.borrow();")} mora da stoji u svom redu. Pogled tako živi do kraja funkcije, dovoljno dugo za reference ${code("&root.left")} i ${code("&root.right")}. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li>
        <li>${code("match (a, b)")} nad parom referenci u granama daje reference na ${code("Rc")}, bez posebnog ${code("as_ref")}. Vidi ${concept("match", "match")}.</li>
        <li>${code("type Tree = …")} unutar funkcije je samo kraće ime za dugačak tip, i ne pravi novi.</li></ul>`],
    ],
  };

  LC.start({
    number: 101, title: "Symmetric Tree", difficulty: "Lako", url: "https://leetcode.com/problems/symmetric-tree/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: da li je stablo samo sebi ogledalo ne pita se u stvarnim programima; poređenje dva stabla pokriva zadatak 100",
      summary: "Proveri da li je binarno stablo simetrično oko svog korena.",
      topics: ["Binary tree", "Recursion"],
      techniques: ["Level-order traversal", "Depth-first search", "Breadth-first search", "Recursion"],
      structures: ["Binary tree", "Stack", "Vec"],
      rust: ["as_mut and as_ref", "borrow and borrow_mut", "clone", "flat_map", "let else", "match", "? operator", "push and pop", "Rc and RefCell", "rev", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 42 }],
      presets: [
        { label: "Redovi izgledaju dobro", values: { t: "1, 2, 2, 3, 4, 4, 3, null, null, 5, null, 5" } },
        { label: "LeetCode 1", values: { t: "1, 2, 2, 3, 4, 4, 3" } },
        { label: "LeetCode 2", values: { t: "1, 2, 2, null, 3, null, 3" } },
        { label: "Simetrično, četiri nivoa", values: { t: "1, 2, 2, 3, 4, 4, 3, null, null, 5, null, null, 5" } },
        { label: "Iste strane, nisu okrenute", values: { t: "1, 2, 2, 3, 4, 3, 4" } },
        { label: "Dva lanca", values: { t: "0, 1, 1, null, 2, 2, null, 3, null, null, 3" } },
        { label: "Sve jednako", values: { t: "7, 7, 7, 7, 7, 7, 7" } },
        { label: "Jedan čvor", values: { t: "1" } },
      ],
      parse(q) {
        let root;
        try { root = LC.tree.parse(q.t); } catch (e) { throw new Error(`stablo: ${e.message}.`); }
        if (!root) throw new Error("stablo: treba bar jedan čvor.");
        const all = paths(root);
        if ([...all.keys()].some((p) => p.length >= MAX_LEVELS)) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if ([...all.values()].some((n) => Math.abs(n.val) > 100)) throw new Error("stablo: vrednosti su od −100 do 100.");
        return { root };
      },
      random(rnd) {
        const grow = (depth) => (!depth || rnd() < 0.3 ? null : { val: rnd() < 0.05 ? -100 : Math.floor(rnd() * 3), left: grow(depth - 1), right: grow(depth - 1) });
        const flip = (n) => n && { ...n, left: flip(n.right), right: flip(n.left) };
        const side = grow(3), root = { val: 1, left: side, right: rnd() < 0.25 ? grow(3) : flip(side) };
        if (rnd() < 0.4 && root.right) {
          // Jedna izmena sa desne strane: druga vrednost, ili zamenjene strane.
          const all = [...paths(root.right).values()], n = all[Math.floor(rnd() * all.length)];
          if (rnd() < 0.5) n.val++; else [n.left, n.right] = [n.right, n.left];
        }
        return { root: LC.tree.parse(LC.tree.format(root)) };
      },
      /** Nezavisno od scena: skup puteva sa vrednostima mora da ostane isti kad se u svakom putu zamene L i R. */
      valid({ root }, ans) {
        const all = paths(root);
        return ans === [...all].every(([p, n]) => all.get(turned(p))?.val === n.val);
      },
    },
    scenes: [task, copy, levels, stack, recursive],
    compare: {
      nLabel: "broj čvorova", race: [3, 11, 31, 101, 301, 999, 9999],
      layouts: [["symmetric", "simetrično, nasumičan oblik"], ["differ", "jedna različita vrednost"], ["chain", "dva lanca"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, i svaki poziv dobija drugo stablo. Stabla žive i posle poziva, pa se njihovo oslobađanje ne meri, a kopija koju pravi prvo rešenje se meri cela. Zadatak dozvoljava najviše 1000 čvorova; 9999 pokazuje kako vreme raste.",
      verdictTitle: "Izabrano: rekurzija",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); }, t = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const s = at("symmetric", 999), small = at("symmetric", 31), d = at("differ", 999), names = { symmetric: "simetrično", differ: "jedna razlika", chain: "dva lanca" };
        const loses = Object.keys(names).flatMap((l) => bench[l].filter((r) => r.pair_stack < r.recursive * 0.97).map((r) => ({ n: r.n, t: `${names[l]}, n = ${num(r.n)} (${t(r.pair_stack)} prema ${t(r.recursive)})` })));
        const allowed = loses.filter((o) => o.n <= 1000), beyond = loses.filter((o) => o.n > 1000);
        return `<p>Sva četiri rešenja su linearna po vremenu, pa odlučuju memorija i posao po čvoru. Rekurzija samo čita čvorove i ne traži memoriju. Simetrično stablo od 999 čvorova proveri za ${t(s.recursive)}.</p>
        <ul><li><b>Zašto ne stek parova:</b> isti parovi, istim redom, ali uz niz koji mora da se zauzme i brojače koji se menjaju. Za 31 čvor je odnos ${x(small.pair_stack, small.recursive)}, a za 999 čvorova ${x(s.pair_stack, s.recursive)}.</li>
        <li><b>Zašto ne nivo po nivo:</b> za svaki red pravi dva niza, i svako poređenje uradi dvaput. Za 999 čvorova je odnos ${x(s.level_by_level, s.recursive)}.</li>
        <li><b>Zašto ne okrenuta kopija:</b> svaki čvor traži novo mesto u memoriji, pa je za 999 čvorova odnos ${x(s.flipped_copy, s.recursive)}. Kad razlika postoji, odnos je ${x(d.flipped_copy, d.recursive)}, jer se kopija pravi cela pre prvog poređenja.</li>
        <li><b>Gde izabrano gubi:</b> ${allowed.length ? `stek parova je u granicama zadatka brži za više od 3 % ovde: ${allowed.map((o) => o.t).join("; ")}.` : "do 1000 čvorova nijedno nije brže za više od 3 %."}${beyond.length ? ` Iznad granice zadatka: ${beyond.map((o) => o.t).join("; ")}.` : ""}</li></ul>`;
      },
      article: [
        ["Dva načina da se pita isto", `
          <p>Prvo rešenje pravi ogledalo kao podatak, pa poredi ista mesta. Ostala tri ogledalo ne prave, nego ga uračunaju u poređenje: umesto da se čvor premesti, promeni se mesto na koje se gleda.</p>
          <table><thead><tr><th>rešenje</th><th>gde je ogledalo</th><th>šta se pamti</th><th>kad staje</th></tr></thead><tbody>
          <tr><td>okrenuta kopija</td><td>novo stablo</td><td>svi čvorovi</td><td>tek pri poređenju</td></tr>
          <tr><td>nivo po nivo</td><td>čitanje reda unazad</td><td>ceo red</td><td>na kraju reda</td></tr>
          <tr><td>stek parova</td><td>ukrštanje dece</td><td>parovi koji čekaju</td><td>odmah</td></tr>
          <tr><td>rekurzija</td><td>ukrštanje dece</td><td>otvoreni pozivi</td><td>odmah</td></tr></tbody></table>
          <p>Ista zamena se sreće i drugde: umesto da se niz okrene, čita se od kraja.</p>`],
        ["Zašto je ista složenost ovde toliko različita", `
          <p>Sva četiri su O(n), a ipak se razlikuju i po nekoliko puta. Svaki čvor se u svakom rešenju poseti jednom ili dvaput, i to nije razlika. Razlika je u tome šta se uz posetu radi: rekurzija pročita vrednost, stek još upiše u brojač vlasnika i u niz, a kopija zatraži memoriju i kasnije je vrati.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Stablo razumne dubine:</b> rekurzija.</li>
          <li><b>Stablo može da bude duboko stotine hiljada nivoa:</b> stek parova. Tada i oslobađanje stabla mora posebno da se reši, jer je i ono rekurzivno.</li>
          <li><b>Slika u ogledalu je potrebna i posle:</b> kopija, jer je posao ionako neophodan.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Red umesto steka.</b> Česta verzija sa ${code("VecDeque")}. Isto rešenje sa drugim redosledom i sa više memorije.</li>
          <li><b>Dva zapisa u tekst.</b> Jedan obilazak ide čvor, levo, desno, a drugi čvor, desno, levo, oba sa oznakom za prazno mesto. Stablo je simetrično ako su zapisi isti. Tačno je, ali to je prvo rešenje u drugom ruhu, uz skupo pretvaranje brojeva u tekst.</li>
          <li><b>Obilazak levo, čvor, desno kao palindrom.</b> Nije tačan, vidi „Zamke“ u opisu zadatka.</li>
          <li><b>Morisov obilazak sa obe strane odjednom.</b> Radio bi bez dodatne memorije, ali menja stablo dok radi, i mora da ga popravi i kad se prekine na pola. Za 1000 čvorova nema šta da uštedi.</li></ul>`],
      ],
    },
  });
})();
