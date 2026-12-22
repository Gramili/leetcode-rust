// Populating Next Right Pointers in Each Node II: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodesOf = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;

  // ---------- zajedničko crtanje ----------
  const MAX_NODES = 11, MAX_LEVELS = 5, LIMIT = 100, LIMIT_TEXT = "100", CELL = 40, STEP = 44;
  const layout = () => ({ size: 36, y: 30, dy: 54, dx: 48 });
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const kidsOf = (n) => [n.left, n.right].filter(Boolean);
  /** Čvorovi po rednom broju iz zapisa, i nivoi kao spiskovi tih brojeva, sleva nadesno. */
  function index(root) {
    const by = {}, val = {}, levels = [], depth = {};
    for (let level = root ? [root] : []; level.length; level = level.flatMap(kidsOf)) { for (const n of level) { by[n.id] = n; val[n.id] = n.val; depth[n.id] = levels.length; } levels.push(level.map((n) => n.id)); }
    return { by, val, depth, levels, count: Object.keys(val).length, wide: Math.max(1, ...levels.map((l) => l.length)) };
  }
  const textSize = (t, size = 40) => (String(t).length > 4 ? (size < 32 ? 9 : 11) : String(t).length > 2 ? (size < 32 ? 11 : 13) : size < 32 ? 14 : 16);
  /** Stablo i veze `next`. `f.links` je { čvor: sused }, `f.fresh` su čvorovi čija je veza upravo upisana, a `f.road` one kojima se ide. */
  function board(root, f) {
    if (!root) return [mark.text("none", W / 2, 110, "prazno stablo", { anchor: "middle", cls: "label", size: 18 })];
    const { size, ...where } = layout(root), at = tree.place(root, where), r = size / 2 + 2;
    return [...tree.marks(root, { ...where, size, look: (n) => ({ state: f.look(n.id), size: textSize(n.val, size) }) }),
      ...Object.keys(f.links).map((id) => { const a = at.get(+id), b = at.get(f.links[id]); return mark.link(`x${id}`, a.x + r, a.y, b.x - r, b.y, { arrow: true, state: f.fresh?.includes(+id) ? "active" : f.road?.includes(+id) ? "compare" : f.done ? "found" : "seen" }); })];
  }
  /** Red polja na stalnom mestu. Ključ polja je čvor, pa se isto polje pomera kad mu se promeni mesto. */
  function strip(key, y, label, items, slots, left = (W - slots * STEP + STEP - CELL) / 2) {
    return [mark.text("l" + key, left + (slots * STEP - STEP + CELL) / 2, y - 10, label, { anchor: "middle", cls: "label", size: 14 }),
      ...items.map((o) => mark.cell(key + o.id, left + o.i * STEP, y, CELL, 34, o.t, { size: textSize(o.t), state: o.state, sub: o.sub }))];
  }
  /** Nivoi pročitani samo preko veza, od prvog čvora svakog nivoa; to je odgovor scene. */
  function read(root, links) {
    const { by, val } = index(root), out = [];
    for (let first = root?.id; first != null;) {
      const row = []; let start;
      for (let id = first; id != null; id = links[id]) { row.push(val[id]); start ??= kidsOf(by[id])[0]?.id; }
      out.push(row); first = start;
    }
    return out;
  }
  const show = (rows) => code(rows.map((r) => r.join(" → ")).join(" | "));
  function parseTree(text) {
    let root;
    try { root = tree.parse(text); } catch (e) { throw new Error(`stablo: ${e.message}.`); }
    const all = tree.inorder(root);
    if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
    if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
    if (all.some((n) => n.val < -LIMIT || n.val > LIMIT)) throw new Error(`stablo: vrednosti su od −${LIMIT_TEXT} do ${LIMIT_TEXT}.`);
    return root;
  }
  /** Nivoi za proveru, nezavisno od scena: mesta sa crteža, uređena po visini pa sleva nadesno. */
  function levelsByPlace(root) {
    const out = [];
    for (const s of [...tree.place(root).values()].sort((a, b) => a.depth - b.depth || a.x - b.x)) (out[s.depth] ??= []).push(s.node.val);
    return out;
  }
  /** Nasumičan oblik koji staje na scenu. */
  function grow(values, rnd, room = MAX_LEVELS) {
    const half = 2 ** (room - 1) - 1, n = values.length;
    if (!n) return null;
    const from = Math.max(0, n - 1 - half), to = Math.min(n - 1, half), at = from + Math.floor(rnd() * (to - from + 1));
    return { val: values[at], left: grow(values.slice(0, at), rnd, room - 1), right: grow(values.slice(at + 1), rnd, room - 1) };
  }
  const parentOf = (by, id) => Object.values(by).find((n) => kidsOf(n).some((k) => k.id === id));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Sused preko rupe", height: 285,
    lead: "Isto pitanje kao u zadatku 116, ali za stablo bilo kog oblika: svaki čvor treba da u polju <code>next</code> dobije prvi čvor desno na svom nivou. Deca sada smeju da nedostaju, pa sused može da bude i nekoliko roditelja dalje.",
    frames({ root }) {
      const { by, val, levels } = index(root), f = [], links = {};
      f.push({ links: {}, look: () => "idle", hl: [], say: root ? "Stablo sme da bude bilo kog oblika: čvor može da ima oba deteta, samo jedno ili nijedno. Sva polja <code>next</code> su na početku prazna." : "Stablo bez ijednog čvora je dozvoljeno. Nema šta da se povezuje." });
      let far = false;
      levels.forEach((ids, d) => {
        ids.slice(0, -1).forEach((id, i) => { links[id] = ids[i + 1]; });
        // Par suseda između čijih roditelja stoji bar jedan čvor bez dece.
        const up = (id) => levels[d - 1].indexOf(parentOf(by, id).id);
        const gap = d ? ids.slice(0, -1).find((id) => up(links[id]) - up(id) > 1) : null;
        let more = "";
        if (gap != null && !far) { far = true; const skipped = levels[d - 1].slice(up(gap) + 1, up(links[gap])); more = ` Između roditelja čvorova ${val[gap]} i ${val[links[gap]]} stoji ${skipped.map((k) => val[k]).join(", ")}, bez ijednog deteta. Sused se zato ne nalazi kod prvog sledećeg roditelja, i u tome je razlika od zadatka 116.`; }
        f.push({ links: { ...links }, fresh: ids.slice(0, -1), look: (k) => (ids.includes(k) ? "active" : "idle"), hl: [], say: `Nivo ${d}: ${ids.map((k) => val[k]).join(" → ")}.${d === 0 ? " Koren nikad nema suseda." : ids.length === 1 ? " Čvor je sam na nivou, pa suseda nema." : ""}${more}` });
      });
      const m = Object.keys(links).length;
      f.push({ links: { ...links }, look: () => "found", done: true, answer: read(root, links), hl: [], say: root ? `Rezultat: ${show(read(root, links))}. ${m ? `Dodato je ${m} ${plural(m, "veza", "veze", "veza")}, a oblik stabla je ostao isti.` : "Na svakom nivou je samo jedan čvor, pa nijedna veza nije dodata."}` : "Rezultat je i dalje prazno stablo." });
      return f;
    },
    draw: (f, { root }) => board(root, f),
    article: [
      ["Šta se traži", `
        <p>Funkcija popuni ${code("next")} u svakom čvoru i vrati isti koren. Poslednji čvor nivoa ostaje bez suseda. Šta je ovakva veza i čemu služi piše na stranici ${concept("veza-ka-susedu", "Veza ka susedu na nivou")}.</p>`],
      ["Šta se promenilo u odnosu na 116", `
        <p>U <a href="../leetcode_0116_next_right_pointers/index.html">116</a> je stablo savršeno, pa je sused desnog deteta uvek levo dete sledećeg roditelja, i upisuje se u jednom koraku. Ovde ta rečenica ima tri rupe:</p>
        <ul><li>sledeći roditelj možda nema <b>levo</b> dete, nego samo desno;</li>
        <li>možda nema <b>nijedno</b>, pa treba gledati dalje, do trećeg ili desetog;</li>
        <li>poslednje dete roditelja ne mora da bude desno: ako desnog nema, suseda preko granice traži levo.</li></ul>
        <p>Isto važi i za početak nivoa. On ne mora da bude levo dete prvog čvora, niti dete prvog čvora uopšte.</p>`],
      ["Rust na LeetCode-u", `
        <p>Koliko se sećamo, LeetCode za ovaj zadatak <b>nema šablon za Rust</b>, kao ni za 116. Tip ${code("Node")}, sa poljima ${code("val")}, ${code("left")}, ${code("right")} i ${code("next")}, i potpis ${code("connect")} su zato napravljeni ovde, po uzoru na druge zadatke sa stablom. Rešenja su proverena samo našim testovima.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 6.000.</li><li>Vrednosti su od −100 do 100 i smeju da se ponavljaju.</li><li>O obliku se ne kaže ništa, pa je dozvoljen i lanac od 6.000 nivoa.</li></ul>
        <p>Dodatno pitanje je stalna dodatna memorija. Stack rekurzije se po tekstu zadatka ne računa, ali kod lanca od 6.000 nivoa on nije zanemarljiv.</p>
        <p class="note">Tekst i ograničenja su napisani po sećanju.</p>`],
      ["Kako proveriti rezultat", `
        <p>Pogrešan sused se lako previdi, jer stablo i dalje izgleda isto. Testovi zato nivoe prvo skupe bez ${code("next")}, pa za svaki čvor provere da njegova veza vodi baš u sledeći čvor sa spiska. Porede se čvorovi, a ne vrednosti, jer vrednosti smeju da se ponavljaju.</p>`],
    ],
  };

  // ---------- 1. dva niza ----------
  const levelsScene = {
    id: "dva-niza", tab: "1. Dva niza", name: "Nivoi u nizovima", file: "two_levels", title: "Niz ne zna za rupe", height: 360,
    time: "O(n)", space: "O(n)",
    lead: "Ceo nivo se skupi u niz. U njega ulaze samo čvorovi koji postoje, pa je sused uvek prosto sledeći u nizu, ma koliko roditelja bilo između.",
    pro: "Rupe nestaju same, bez ijednog posebnog slučaja", con: "Dva susedna nivoa stoje u memoriji pored samog stabla",
    why: [["Prednost", "Isti kod radi za svako stablo, i ništa se ne traži."], ["Mana", "Memorija zavisi od najšireg nivoa, pa dodatno pitanje ostaje bez odgovora."]],
    frames({ root }) {
      const { by, val, wide, levels } = index(root), f = [], links = {}, seen = [];
      const snap = (o) => { const s = [...seen]; f.push({ links: { ...links }, wide, below: [], ...o, look: (k) => (o.done ? "found" : o.hot?.includes(k) ? "active" : o.level?.includes(k) || o.below?.includes(k) ? "compare" : s.includes(k) ? "seen" : "idle") }); };
      snap({ level: root ? [root.id] : [], hl: ["root.iter().cloned().collect();"], say: root ? "Prvi nivo je samo koren." : "Koren ne postoji, pa je nivo prazan i petlja ne počinje." });
      levels.forEach((ids, d) => {
        ids.slice(0, -1).forEach((id, i) => { links[id] = ids[i + 1]; });
        if (ids.length > 1) snap({ level: ids, hot: ids, fresh: ids.slice(0, -1), hl: ["pair[0].borrow_mut().next = Some(pair[1].clone());"], say: `Nivo ${d} je ceo u nizu. ${ids.length === 2 ? "Jedan par suseda u nizu daje jednu vezu" : `Od ${ids.length - 1} ${plural(ids.length - 1, "para", "para", "parova")} suseda u nizu nastane isto toliko veza`}: ${ids.map((k) => val[k]).join(" → ")}. ${d === 1 ? "Ko je čije dete se ne gleda." : ""}` });
        const below = levels[d + 1] ?? [], none = ids.filter((id) => !kidsOf(by[id]).length);
        seen.push(...ids);
        snap({ level: ids, below, hl: ["below.extend(node.left.clone());", "below.extend(node.right.clone());"], say: below.length ? `Skupljaju se deca nivoa ${d}: ${below.map((k) => val[k]).join(", ")}.${none.length ? ` ${none.length > 1 ? "Čvorovi" : "Čvor"} ${none.map((k) => val[k]).join(", ")} ${none.length > 1 ? "ne dodaju" : "ne dodaje"} ništa, i u nizu od toga ne ostaje nikakav trag.` : ""}` : `Na nivou ${d} niko nema decu, pa je sledeći niz prazan.` });
      });
      snap({ level: [], done: true, answer: read(root, links), hl: ["while !level.is_empty() {"], say: root ? `Nema više nivoa. Rezultat: ${show(read(root, links))}.` : "Vraća se isti prazan koren." });
      return f;
    },
    draw(f, { root }) {
      if (!root) return board(root, f);
      const { val } = index(root), w = f.wide, block = w * STEP - STEP + CELL, gap = Math.max(34, 130 - block), left = (W - 2 * block - gap) / 2;
      const items = (ids, state) => ids.map((id, i) => ({ id, i, t: val[id], state }));
      return [...board(root, f), ...strip("w", 312, "level", items(f.level, f.hot ? "active" : "compare"), w, left).map((m, i) => (i ? { ...m, key: `a${m.key}` } : { ...m, key: "la" })), ...strip("w", 312, "below", items(f.below, "compare"), w, left + block + gap).map((m, i) => (i ? { ...m, key: `b${m.key}` } : { ...m, key: "lb" }))];
    },
    article: [
      ["Ideja", `
        <p>${concept("obilazak-po-nivoima", "Obilazak po nivoima")} sa dva niza već daje svaki nivo sleva nadesno. Kad nivo stoji u nizu, „desni sused“ i „sledeći u nizu“ znače isto. Ostaje da se to prepiše u čvorove.</p>`],
      ["Gde su nestale rupe", `
        <p>Prazna deca se u niz ne upisuju, pa se posle više ne vidi ni da su postojala. Traženje suseda preko čvorova bez dece, koje je cela teškoća ovog zadatka, ovde se obavi samo od sebe, pri skupljanju. To je cena plaćena memorijom.</p>`],
      ["Zašto je tačno", `
        <p>Na početku kruga ${code("level")} sadrži tačno čvorove jednog nivoa, sleva nadesno. Njihova deca se dodaju istim redom, levo pa desno, pa i ${code("below")} na kraju sadrži tačno sledeći nivo, sleva nadesno. Svaki čvor osim poslednjeg je prvi u tačno jednom paru, i tada dobije svoju vezu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Kroz svaki nivo se prolazi dvaput, jednom po parovima i jednom da se skupe deca.</p>
        <p><b>Memorija, O(n)</b> u najgorem slučaju. Za potpuno stablo od 6.000 čvorova dva poslednja nivoa zajedno imaju nekoliko hiljada veza, od po 8 bajtova. Kod lanca je dovoljno mesto za dva čvora.</p>`],
      ["Zamke", `
        <ul><li><b>Trik iz zadatka 116.</b> Tamo se kraj nivoa prepoznaje po tome što je redni broj za jedan manji od stepena dvojke. Ovde nivoi nemaju poznatu širinu, pa to ne važi.</li>
        <li><b>Prazna mesta u nizu.</b> Ako se u niz upišu i ona, sused bi mogao da bude ${code("None")} iako iza njega ima čvorova.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("level.windows(2)")} daje sve parove suseda, a za nivo od jednog čvora nijedan. Vidi ${concept("windows", "windows")}.</li>
        <li>${code("level.drain(..)")} iznosi čvorove i ostavlja zauzetu memoriju, a ${concept("mem-swap", "mem::swap")} zameni uloge nizova. Zato se ne zauzima nov niz za svaki nivo. Vidi ${concept("drain", "Vec::drain")}.</li>
        <li>Prvi čvor para se otvara za izmenu, a drugom se samo poveća brojač vlasnika, pa dva suseda nikad nisu otvorena istovremeno.</li></ul>`],
    ],
  };

  // ---------- 2. poslednji po dubini ----------
  const depthScene = {
    id: "poslednji", tab: "2. Poslednji po dubini", name: "Poslednji na svakoj dubini", file: "last_at_depth", title: "Ko je ovde bio pre mene", height: 368,
    time: "O(n)", space: "O(h)",
    lead: "Obilazak ide u dubinu, a uz to postoji spisak sa po jednim mestom za svaku dubinu. U njemu stoji poslednji čvor viđen na toj dubini, a to je baš levi sused onoga ko sada stiže.",
    pro: "Rupe ne smetaju, i ne koristi veze koje pravi", con: "Pamti i put od korena i po jedan čvor za svaki nivo",
    why: [["Prednost", "Sused se nikad ne traži, jer se sam javi kad dođe na red."], ["Mana", "Kod lanca od 6.000 čvorova je otvoreno 6.000 poziva."]],
    frames({ root }) {
      const { by, val, depth, levels } = index(root), f = [], links = {}, last = [], open = [], seen = [];
      const snap = (o) => { const s = [...seen], p = [...open]; f.push({ links: { ...links }, last: [...last], look: (k) => (o.done ? "found" : k === o.at ? "active" : k === o.before ? "compare" : p.includes(k) ? "compare" : s.includes(k) ? "seen" : "idle"), ...o }); };
      snap({ hl: ["visit(node, 0, &mut Vec::new());"], say: root ? `Spisak ${code("last")} je prazan: ni na jednoj dubini još nije viđen niko.` : "Koren ne postoji, pa se ne poziva ništa." });
      let first = 0, met = 0, jump = false;
      (function visit(n) {
        if (!n) return;
        open.push(n.id);
        const d = depth[n.id], before = last[d];
        last[d] = n.id;
        if (before == null) snap({ at: n.id, depth: d, hl: ["None => last.push(node.clone()),"], say: first++ === 0 ? `Koren ${n.val} je prvi na dubini 0. Levo od njega nema nikoga, pa se samo upisuje u spisak.` : `${n.val} je prvi na dubini ${d}, i upisuje se na novo mesto u spisku.` });
        else {
          links[before] = n.id;
          const a = parentOf(by, before).id, b = parentOf(by, n.id).id, row = levels[d - 1], gap = row.indexOf(b) - row.indexOf(a) - 1, far = gap > 0 && !jump;
          if (far) jump = true;
          snap({ at: n.id, before, depth: d, fresh: [before], hl: ["let before = mem::replace(spot, node.clone());", "before.borrow_mut().next = Some(node.clone());"], say: `${n.val} je na dubini ${d}. Tamo je poslednji viđen bio ${val[before]}, pa je ${val[before]} → ${n.val}${met++ === 0 ? `. U spisku sada stoji ${n.val}, i čeka sledećeg` : ""}.${far ? ` Između njihovih roditelja ima čvorova bez dece, ali to se ovde i ne primeti.` : ""}` });
        }
        visit(n.left); visit(n.right);
        open.pop(); seen.push(n.id);
      })(root);
      snap({ done: true, answer: read(root, links), hl: ["fn visit(node: &Link, depth: usize, last: &mut Vec<Link>) {"], say: root ? `Obilazak je gotov. U spisku su ostali poslednji čvorovi svakog nivoa: ${last.map((k) => val[k]).join(", ")}. Baš oni nemaju suseda. Rezultat: ${show(read(root, links))}.` : "Vraća se isti prazan koren." });
      return f;
    },
    draw: (f, { root }) => [...board(root, f), ...(root ? strip("p", 306, "last: poslednji viđen, a ispod njega dubina", f.last.map((id, i) => ({ id: i, i, t: index(root).val[id], sub: i, state: f.done ? "found" : i === f.depth ? "active" : "idle" })), index(root).levels.length) : [])],
    article: [
      ["Ideja", `
        <p>Umesto da čvor traži svog desnog suseda, desni sused pronađe njega. Kad obilazak ide levo pa desno, čvorovi svake dubine stižu sleva nadesno. Izmešani su sa čvorovima drugih dubina, ali ako se za svaku dubinu pamti poslednji, par se uvek sretne.</p>
        <p>Ista zamisao, red po dubini umesto jednog reda, postoji i u zadatku <a href="../leetcode_0102_level_order/index.html#rekurzija">102</a>. Tamo se pamti ceo nivo, a ovde samo njegov kraj.</p>`],
      ["Zašto je tačno", `
        <p>Za dva suseda na nivou posmatra se njihov najbliži zajednički predak. Levi je u njegovom levom podstablu, koje se celo obiđe pre desnog. Između njihovih poseta se na toj dubini ne pojavi niko, jer bi taj stajao između njih. Zato kad desni stigne, u spisku stoji baš levi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Po jedan poziv za svaki čvor i stalan posao u njemu.</p>
        <p><b>Memorija, O(h):</b> spisak ima onoliko mesta koliko i nivoa, i rekurzija je isto toliko duboka. Za uravnoteženo stablo od 6.000 čvorova to je 13, a za lanac 6.000.</p>`],
      ["Koliko steka traži lanac", `
        <p>U probi sa lancem od 6.000 čvorova ovom rešenju je bilo dovoljno 384 KB steka kad je program preveden sa ${code("--release")}. U probnoj verziji, bez ubrzanja, trebalo je više od 1,5 MB. Nit programa u Rustu podrazumevano dobija 2 MB, pa to više nije daleko od granice.</p>`],
      ["Zamke", `
        <ul><li><b>Desno pre levog.</b> Tada na svaku dubinu prvo stiže najdesniji, pa bi veze vodile ulevo. Može i tako, ali onda čvor koji stiže treba da pokaže na zapamćenog, a ne obrnuto.</li>
        <li><b>Spisak u svakom pozivu.</b> Mora da bude jedan zajednički, prosleđen kao ${code("&mut")}. Kopija po pozivu bi zaboravila šta je viđeno u drugom podstablu.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("last.get_mut(depth)")} daje mesto ako postoji, a inače ${code("None")}. Do dubine d se stiže samo preko dubine d − 1, pa uvek nedostaje najviše jedno mesto i ${code("push")} ga tačno popuni.</li>
        <li>${concept("mem-replace", "mem::replace")} upiše novog i vrati starog. Bez njega bi stari morao prvo da se kopira.</li>
        <li>Upis suseda otvara čvor koji je obiđen ranije, u drugom delu stabla. Tekući i njegovi preci su tada otvoreni samo za čitanje, a on nije među njima, pa se ${code("borrow_mut")} ne sudara.</li></ul>`],
    ],
  };

  // ---------- 3. desno prvo ----------
  const rightScene = {
    id: "desno-prvo", tab: "3. Desno prvo", name: "Rekurzija sa traženjem", file: "right_first", title: "Roditelj traži suseda za svoje dete", height: 285,
    time: "O(n)", space: "O(h)",
    lead: "Kao u zadatku 116, roditelj povezuje svoju decu. Samo sada za poslednje dete mora da potraži suseda: ide udesno po svom nivou dok ne naiđe na nekoga ko ima dete.",
    pro: "Nema pomoćnog niza, samo rekurzija", con: "Radi samo ako se prvo silazi desno, a to je lako prevideti",
    why: [["Prednost", "Ista ideja kao u 116, proširena jednom malom petljom."], ["Zamka", "Sa uobičajenim redosledom, levo pa desno, neke veze ostanu prazne."]],
    frames({ root }) {
      const { by, val } = index(root), f = [], links = {}, seen = [];
      const snap = (o) => { const s = [...seen]; f.push({ links: { ...links }, look: (k) => (o.done ? "found" : k === o.at ? "active" : o.pair?.includes(k) ? "compare" : s.includes(k) ? "seen" : "idle"), ...o }); };
      snap({ hl: ["if let Some(node) = &root {"], say: root ? "Kad se uđe u čvor, njegova veza je već upisana, a isto tako i cela lista desno od njega. Da bi to važilo, desno podstablo se uvek obrađuje pre levog." : "Koren ne postoji, pa nema ni poziva." });
      let brothers = 0, searches = 0, leaves = 0, skips = 0, turned = false;
      (function visit(n, fromRight) {
        if (!n) return;
        seen.push(n.id);
        const kids = kidsOf(n);
        if (!kids.length) { if (!leaves++) snap({ at: n.id, hl: ["if let Some(outer) = node.right.as_ref().or(node.left.as_ref()) {"], say: `Čvor ${n.val} nema decu, pa nema koga da poveže.` }); return; }
        const outer = kids.at(-1), turn = fromRight === false && !turned;
        if (turn) turned = true;
        if (kids.length === 2) { links[n.left.id] = n.right.id; snap({ at: n.id, pair: [n.left.id, n.right.id], fresh: [n.left.id], hl: ["left.borrow_mut().next = Some(right.clone());"], say: `${turn ? "Desno je završeno, pa na red dolazi levo. " : ""}Čvor ${n.val} ima oba deteta${brothers++ ? "" : ", i njih poveže odmah"}: ${n.left.val} → ${n.right.val}.` }); }
        let p = links[n.id], skipped = [];
        while (p != null && !kidsOf(by[p]).length) { skipped.push(p); p = links[p]; }
        const found = p == null ? null : kidsOf(by[p])[0], road = []; for (let k = n.id; k !== p && links[k] != null; k = links[k]) road.push(k);
        if (found) links[outer.id] = found.id;
        snap({ at: n.id, pair: [outer.id, ...(found ? [found.id] : []), ...skipped, ...(p == null ? [] : [p])], fresh: found ? [outer.id] : [], road, hl: ["outer.borrow_mut().next = first_child(node.next.clone());", ...(skipped.length ? ["parent = node.next.clone();"] : found ? ["return child.cloned();"] : [])],
          say: `${kids.length === 1 ? `${turn ? "Desno je završeno, pa na red dolazi levo. " : ""}Čvor ${n.val} ima samo jedno dete, ${outer.val}. ` : ""}${links[n.id] == null ? `Desno od ${n.val} nema nikoga, pa je ${outer.val} ${searches++ ? "" : "poslednji na svom nivou i "}bez suseda.` : `${searches++ ? "Sused za" : "Traži se sused za poslednje dete,"} ${outer.val}: ${skipped.map((k) => `${val[k]} nema decu, ${skips++ ? "dalje" : "pa se ide dalje"}; `).join("")}${found ? `${val[p]} ima ${found.val}, pa je ${outer.val} → ${found.val}.` : "nivo se završio, pa suseda nema."}${skipped.length && found && skips === skipped.length ? ` Put preko čvora ${val[skipped[0]]} postoji samo zato što je desna strana već obrađena.` : ""}`}` });
        visit(n.right, true); visit(n.left, n.right ? false : fromRight);
      })(root, null);
      snap({ done: true, answer: read(root, links), hl: ["visit(node);"], say: root ? `Svi pozivi su završeni. Rezultat: ${show(read(root, links))}.` : "Vraća se isti prazan koren." });
      return f;
    },
    draw: (f, { root }) => board(root, f),
    article: [
      ["Ideja", `
        <p>Braću i dalje povezuje roditelj. Preko granice roditelja gleda samo njegovo <b>poslednje</b> dete: desno ako postoji, a inače levo. Njegov sused je prvo dete prvog čvora desno od roditelja koji uopšte ima dece. Do njega se dolazi vezama ${code("next")} gornjeg nivoa.</p>`],
      ["Zašto desno mora prvo", `
        <p>Traženje ide po gornjem nivou udesno, i sme da pređe više čvorova. Neki od njih su u desnom podstablu nekog zajedničkog pretka. Ako to podstablo još nije obrađeno, njihove veze su prazne i traženje stane prerano.</p>
        <p>Na stablu ${code("1, 2, 3, 4, null, 5, 6, 7, null, null, null, null, 8")} se to vidi. Kad bi se prvo išlo levo, čvor 4 bi za dete 7 tražio suseda preko čvora 5. Čvor 5 nema dece, a njegovu vezu ka 6 upisuje tek čvor 3, koji je na redu kasnije. Veza 7 → 8 bi ostala prazna.</p>
        <p>Primer iz teksta zadatka ovu grešku ne otkriva, pa ona lako prođe nezapaženo.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: kad se uđe u čvor, sve veze na njegovom nivou, od njega udesno, već su upisane. Za koren je to tačno. Dalje, svi čvorovi desno od tekućeg na istom nivou su deca čvorova desno od njegovog roditelja, ili drugo dete istog roditelja. Pošto se desna strana svuda obrađuje pre leve, svi ti roditelji su već bili na redu.</p>`],
      ["Zašto je i dalje O(n)", `
        <p>Traženje je petlja u rekurziji, pa liči na O(n²). Međutim, svaki čvor bez dece se preskoči najviše jednom: preskače ga samo prvi roditelj <b>sa</b> decom levo od njega, i to samo za svoje poslednje dete. Svih preskakanja zajedno je zato manje od n.</p>
        <p><b>Memorija, O(h).</b> Najviše 13 otvorenih poziva za uravnoteženo stablo od 6.000 čvorova, a 6.000 za lanac. U probi sa takvim lancem je verziji prevedenoj sa ${code("--release")} bilo dovoljno 512 KB steka, a bez ubrzanja je trebalo više od 2 MB, koliko nit programa podrazumevano dobija.</p>`],
      ["Zamke", `
        <ul><li><b>Samo desno dete.</b> Ako ga nema, suseda preko granice treba levom. To se lako zaboravi kad se kreće od rešenja za 116.</li>
        <li><b>Provera samo prvog sledećeg roditelja.</b> Uslov ${code("if")} umesto petlje radi dok rupa nije šira od jednog čvora.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("node.right.as_ref().or(node.left.as_ref())")} daje referencu na desno dete, a ako ga nema, na levo. ${code("or")} bira prvo koje postoji. Vidi ${concept("as-mut-i-as-ref", "as_mut i as_ref")}.</li>
        <li>${code("first_child")} uzima vezu u vlasništvo i pomera je udesno. Svaki korak poveća jedan brojač i smanji drugi.</li>
        <li>${code("child.cloned()")} od ${code("Option<&Rc<...>>")} pravi ${code("Option<Rc<...>>")}. Tek tada rezultat sme da nadživi pozajmicu čvora iz kog je uzet. Vidi ${concept("clone", "clone")}.</li></ul>`],
    ],
  };

  // ---------- 4. lista dece ----------
  const listScene = {
    id: "lista-dece", tab: "4. Lista dece", name: "Lista dece koja raste", file: "growing_list", title: "Ništa se ne traži, samo se dodaje na kraj", height: 360, best: true, technique: ["Next pointers on a level", "Appending to a list tail"],
    time: "O(n)", space: "O(1)",
    lead: "Gornji nivo se pređe preko <code>next</code>, a deca svakog čvora se zakače na kraj nove liste. Ko mu je roditelj i koliko je čvorova pre njega bilo bez dece više nije važno.",
    pro: "Stalna memorija za svaki oblik, i nijedan sused se ne traži", con: "Velik nivo se prođe dvaput, jednom dok nastaje i jednom dok se čita",
    why: [["Prednost", "Radi i za lanac od 6.000 nivoa, jer nema ni rekurzije ni reda."], ["Zamka", "Početak sledećeg nivoa je prvo dete na koje se naiđe, a ne levo dete prvog čvora."]],
    frames({ root }) {
      const { by, val, levels } = index(root), f = [], links = {}, seen = [];
      let first = null, last = null;
      const snap = (o) => { const s = [...seen]; f.push({ links: { ...links }, first, last, look: (k) => (o.done ? "found" : k === o.at ? "active" : o.pair?.includes(k) ? "compare" : s.includes(k) ? "seen" : "idle"), ...o }); };
      snap({ hl: ["let mut current = root.clone();"], say: root ? "Nivo 0 je samo koren, pa je već ispravna lista od jednog člana. Za nivo ispod se pravi nova, i pamte se samo njen prvi i poslednji čvor." : "Koren ne postoji, pa petlja ni ne počinje." });
      let begins = 0, joins = 0, skips = 0, pieces = 0, far = false;
      levels.forEach((ids, d) => {
        first = last = null;
        const road = ids.slice(0, -1); let pending = [];
        for (const id of ids) {
          const n = by[id], kids = kidsOf(n);
          if (!kids.length) {
            pending.push(id);
            snap({ at: id, road, hl: ["current = node.next.clone();"], say: `${val[id]} nema decu${links[id] == null ? ", a desno od njega nema nikoga. Nivo je pročitan." : skips++ ? `, pa se ide na ${val[links[id]]}.` : `. Lista ispod ostaje kakva jeste, i prelazi se na ${val[links[id]]}.`}` });
          } else {
            const head = kids[0], tail = kids.at(-1), end = last, two = kids.length === 2;
            if (two) { links[head.id] = tail.id; snap({ at: id, pair: [head.id, tail.id], fresh: [head.id], road, hl: ["left.borrow_mut().next = Some(right.clone());"], say: `${id === ids[0] && d ? `Sada se prolazi nivo ${d}. ` : ""}Čvor ${n.val} ima oba deteta${pieces++ ? "" : ", i njih prvo poveže među sobom"}: ${head.val} → ${tail.val}.${pieces === 1 ? " To je komad liste od dva člana, koji tek treba zakačiti." : ""}` }); }
            last = tail.id;
            const whose = two ? "" : `${id === ids[0] && d ? `Sada se prolazi nivo ${d}. ` : ""}Čvor ${n.val} ima jedno dete, ${head.val}. `;
            if (end == null) { first = head.id; snap({ at: id, pair: kids.map((k) => k.id), road, hl: ["None => first = head,"], say: `${whose}${begins++ ? `Lista je prazna, pa ${two ? "ovaj komad" : "ono"} postaje njen početak.` : `Lista ispod je bila prazna. Zato je ${head.val} njen početak, ${code("first")}, a ${tail.val} njen kraj, ${code("last")}. Od početka će krenuti sledeći krug.`}${pending.length ? ` Početak nivoa se našao tek kod čvora ${n.val}.` : ""}` }); }
            else {
              links[end] = head.id;
              const jumped = pending.length > 0 && !far;
              if (jumped) far = true;
              snap({ at: id, pair: [end, ...kids.map((k) => k.id)], fresh: [end], road, hl: ["Some(end) => end.borrow_mut().next = head,"], say: `${whose}${two ? "Komad ide" : "Ide"} iza dotadašnjeg kraja: ${val[end]} → ${head.val}.${joins++ ? "" : ` Novi kraj je ${tail.val}.`}${jumped ? ` Između njihovih roditelja ${pending.length > 1 ? "stoje" : "stoji"} ${pending.map((p) => val[p]).join(", ")}, a to se u listi ne vidi. Suseda nije trebalo tražiti.` : ""}` });
            }
            pending = [];
          }
          seen.push(id);
        }
      });
      first = last = null;
      snap({ done: true, answer: read(root, links), hl: ["current = first;"], say: root ? `Na poslednjem nivou niko nije imao decu, pa je ${code("first")} ostao prazan i petlja staje. Rezultat: ${show(read(root, links))}.` : "Vraća se isti prazan koren." });
      return f;
    },
    draw(f, { root }) {
      if (!root) return board(root, f);
      const { val } = index(root);
      return [...board(root, f), ...[["first", f.first], ["last", f.last]].flatMap(([t, id], i) => { const x = W / 2 + (i ? 70 : -70); return [mark.text(`t${t}`, x, 302, t, { anchor: "middle", cls: "label", size: 14 }), mark.cell(`t${t}`, x - 50, 312, 100, 34, id == null ? "None" : val[id], { size: 15, state: id == null ? "dim" : "compare" })]; })];
    },
    article: [
      ["Ideja", `
        <p>Pitanje „ko je sused ovog deteta“ ima mnogo slučajeva: levo ili desno, kod prvog ili petog sledećeg roditelja. Ako se okrene, slučajeva nema: „naišlo je dete, ko je bio <b>poslednji pre njega</b>“? To je uvek kraj liste koja se upravo pravi.</p>
        <p>Deca jednog čvora se dodaju kao jedan komad: od levog do desnog, ili samo jedno dete koje je i početak i kraj komada. Čvor bez dece nema šta da doda.</p>
        <p>Gornji nivo je već povezan, pa se kroz njega ide preko ${code("next")}. Nivo ispod nastaje kao obična ${concept("povezana-lista", "povezana lista")} kojoj se ${concept("dodavanje-na-kraj-liste", "dodaje na kraj")}.</p>`],
      ["Zašto je tačno", `
        <p>Krug počinje od prvog čvora povezanog nivoa, i obiđe ceo nivo. Sva deca tog nivoa se zakače redom kojim stoje: roditelji sleva nadesno, i kod svakog levo pre desnog. To je tačno ceo sledeći nivo, sleva nadesno, i posle kruga je povezan. ${code("first")} je njegov početak, pa važi isto i za sledeći krug.</p>
        <p>Ako nijedan čvor nema decu, ${code("first")} ostaje prazan i stablo je gotovo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor se jednom zakači na listu i jednom pročita kad se prolazi njegov nivo.</p>
        <p><b>Memorija, O(1).</b> Tri veze: tekući čvor, početak i kraj nove liste. Važi i za lanac i za najšire stablo, bez izuzetka za stack rekurzije.</p>`],
      ["Razlika od zadatka 116", `
        <p>U <a href="../leetcode_0116_next_right_pointers/index.html#gornji-nivo">116</a> se suseda ne traži jer se unapred zna gde je, a početak sledećeg nivoa je levo dete prvog čvora. Ovde nijedno od toga ne važi, pa dva zapamćena čvora, početak i kraj, zamenjuju znanje o obliku. Ovo rešenje zato radi i za 116, a obrnuto ne.</p>
        <p>Postoji i druga cena: poslednji nivo se ovde mora pročitati ceo, jer se tek na kraju zna da niko nema decu.</p>`],
      ["Zamke", `
        <ul><li><b>Početak nivoa.</b> ${code("first = start.left")} iz prethodnog zadatka ovde nije dovoljno: prvi čvor možda nema dece, ili ima samo desno.</li>
        <li><b>Zaostao kraj.</b> ${code("first")} i ${code("last")} moraju da se isprazne za svaki nivo. Inače bi poslednji čvor jednog nivoa pokazao na prvi čvor sledećeg.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("match")} nad parom ${code("(&node.left, &node.right)")} pokriva sva četiri slučaja, i prevodilac proverava da nijedan nije zaboravljen. Uzorak ${code("(Some(only), None) | (None, Some(only))")} spaja dva u jedan. Vidi ${concept("match", "match")}.</li>
        <li>Komad je par referenci na decu. Vlasnici se prave tek kad zatrebaju, jedan za vezu i jedan za ${code("last")}.</li>
        <li>${code("last.replace(tail.clone())")} upiše novi kraj i vrati stari, pa se prvi komad lako razlikuje od ostalih. Vidi ${concept("option-replace", "Option::replace")}.</li>
        <li>Posebna grana za prvi komad može da se izbegne ${concept("cuvar-na-pocetku-liste", "čuvarom")}: izmišljenim čvorom od koga lista počinje. Za to bi trebalo napraviti jedan čvor viška, a ovde su dve grane dovoljno kratke.</li>
        <li>Dok je ${code("node")} otvoren za čitanje, otvara se ${code("end")} za izmenu. On je nivo niže, pa to nikad nije isti čvor.</li></ul>`],
    ],
  };

  LC.start({
    number: 117, title: "Populating Next Right Pointers in Each Node II", difficulty: "Srednje", url: "https://leetcode.com/problems/populating-next-right-pointers-in-each-node-ii/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: program koji čita nivoe uzima ih kao nizove (kartica stablo, levels), a stalna veza ka susedu treba tek pri pisanju sopstvene baze",
      summary: "U binarnom stablu bilo kog oblika upiši svakom čvoru vezu ka prvom čvoru desno na istom nivou.",
      topics: ["Binary tree", "Linked list", "Recursion"],
      techniques: ["Appending to a list tail", "In-place modification", "Level-order traversal", "Depth-first search", "Breadth-first search", "Recursion", "Next pointers on a level"],
      structures: ["Binary tree", "Linked list", "Vec"],
      rust: ["as_mut and as_ref", "borrow and borrow_mut", "clone", "extend", "match", "mem::replace", "mem::swap", "Option::replace", "Rc and RefCell", "Vec::drain", "while let", "windows"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 38 }],
      presets: [
        { label: "Sused posle rupe", values: { t: "1, 2, 3, 4, null, 5, 6, 7, null, null, null, null, 8" } },
        { label: "LeetCode 1", values: { t: "1, 2, 3, 4, 5, null, 7" } },
        { label: "LeetCode 2, prazno", values: { t: "" } },
        { label: "Široka rupa", values: { t: "1, 2, 3, 4, 5, 6, 7, 8, null, null, null, null, null, null, 9" } },
        { label: "Nivo počinje kasno", values: { t: "1, 2, 3, null, null, 4, 5, null, 6, 7" } },
        { label: "Lanac", values: { t: "1, 2, null, null, 3, 4, null, null, 5" } },
        { label: "Sve jednako", values: { t: "7, 7, 7, null, 7, 7" } },
      ],
      parse: (q) => ({ root: parseTree(q.t) }),
      random: (rnd) => ({ root: tree.parse(tree.format(grow(Array.from({ length: Math.floor(rnd() * (MAX_NODES + 1)) }, () => Math.floor(rnd() * 201) - 100), rnd))) }),
      valid: ({ root }, ans) => JSON.stringify(ans) === JSON.stringify(levelsByPlace(root)),
    },
    scenes: [task, levelsScene, depthScene, rightScene, listScene],
    compare: {
      nLabel: "broj čvorova", race: [3, 10, 100, 1000, 6000],
      layouts: [["random", "nasumičan oblik"], ["full", "uravnoteženo, po granama"], ["by_level", "uravnoteženo, po nivoima"], ["chain", "lanac"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu i svaki poziv dobija novo, drugačije stablo. Pravljenje i oslobađanje stabla se ne mere, a pomoćna memorija rešenja se meri. Uravnoteženo stablo se meri dvaput, sa istim oblikom: jednom čvorovi u memoriji stoje podstablo po podstablo, a drugi put nivo po nivo, kao kad se stablo pravi iz LeetCode zapisa. Zadatak dozvoljava do 6.000 čvorova.",
      verdictTitle: "Izabrano: lista dece koja raste",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); }, us = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const big = Object.fromEntries(Object.keys(bench).map((l) => [l, at(l, 6000)])), worst = (s) => Math.max(...Object.values(big).map((r) => r[s]));
        const names = { two_levels: "dva niza", last_at_depth: "poslednji po dubini", right_first: "desno prvo" }, kinds = { random: "nasumičan oblik", full: "uravnoteženo po granama", by_level: "uravnoteženo po nivoima", chain: "lanac" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => { const s = Object.keys(names).sort((p, q) => b[p] - b[q])[0]; return b[s] < b.growing_list * 0.9 ? [`${kinds[l]}, n = ${num(b.n)}: ${names[s]}, ${num(Math.round(b[s]))} prema ${num(Math.round(b.growing_list))} ns`] : []; }));
        const row = (l) => `${kinds[l]} ${us(big[l].growing_list)} prema ${us(big[l].last_at_depth)}`;
        return `<p>Sva četiri rešenja su linearna, a ovo je jedino sa <b>stalnom memorijom</b>. Najsporiji od četiri merena ulaza sa 6.000 čvorova završi za ${us(worst("growing_list"))}, a drugima taj najgori slučaj traje: dva niza ${us(worst("two_levels"))}, poslednji po dubini ${us(worst("last_at_depth"))}, desno prvo ${us(worst("right_first"))}.</p>
        <ul><li><b>Zašto ne poslednji po dubini:</b> najbliži takmac, a ishod zavisi od oblika i od rasporeda u memoriji. Za 6.000 čvorova, izabrano prema njemu: ${["random", "full", "by_level", "chain"].map(row).join("; ")}. Uz to mu treba spisak i stek dubok koliko i stablo.</li>
        <li><b>Zašto ne desno prvo:</b> za nasumičan oblik traje ${us(big.random.right_first)}, i troši stack. Za uravnoteženo stablo složeno po granama je, doduše, brže od izabranog: ${us(big.full.right_first)} prema ${us(big.full.growing_list)}. Redosled poziva je, osim toga, greška koja se lako napravi, a teško primeti.</li>
        <li><b>Zašto ne dva niza:</b> isti redosled obrade kao kod izabranog, ali čvorovi prolaze i kroz nizove. Za nasumičan oblik traje ${us(big.random.two_levels)}.</li>
        <li><b>Gde izabrano gubi za više od 10 %:</b> ${loses.length ? loses.join("; ") : "ni na jednoj merenoj veličini"}.</li></ul>`;
      },
      article: [
        ["Ko savladava rupu", `
          <p>Sused može da bude nekoliko roditelja dalje. Svako rešenje to rešava drugačije.</p>
          <table><thead><tr><th>rešenje</th><th>kako se prelazi preko čvorova bez dece</th><th>dodatna memorija</th></tr></thead><tbody>
          <tr><td>dva niza</td><td>ne dodaju ništa u niz dece</td><td>dva nivoa</td></tr>
          <tr><td>poslednji po dubini</td><td>na toj dubini se niko ne javi, pa se ne menja ništa</td><td>put i po čvor za nivo</td></tr>
          <tr><td>desno prvo</td><td>preskaču se jedan po jedan, petljom</td><td>put od korena</td></tr>
          <tr><td>lista dece</td><td>kraj liste ostaje isti dok neko ne doda dete</td><td>tri veze</td></tr></tbody></table>
          <p>Samo treće rešenje suseda zaista <b>traži</b>. Ostala okreću pitanje, pa čekaju da se sused sam pojavi.</p>`],
        ["Zašto raspored u memoriji menja ishod", `
          <p>Uravnoteženo stablo od 6.000 čvorova je u merenju isto i kad je složeno po granama i kad je složeno po nivoima. Razlikuje se samo mesto čvorova u memoriji. Obilazak u dubinu posećuje roditelja i dete jedno za drugim, pa mu odgovara raspored po granama. Lista dece ide udesno kroz nivo, i tada u rasporedu po granama sledeći čvor može da bude daleko. Na malim stablima sve staje u brzu memoriju procesora, i to se ne vidi.</p>`],
        ["Šta znači da se stek ne računa", `
          <p>Zadatak dozvoljava rekurziju i uz uslov stalne memorije. U <a href="../leetcode_0116_next_right_pointers/index.html">116</a> je to bezazleno, jer savršeno stablo ima najviše 12 nivoa. Ovde lanac ima 6.000. To još staje, ali test za najdublji lanac je u probnoj verziji morao da dobije nit sa većim stekom, jer podrazumevanih 2 MB nije bilo dovoljno svim rešenjima.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Oblik i dubina nisu poznati:</b> lista dece.</li>
          <li><b>Stablo je plitko, veliko i napravljeno rekurzijom:</b> poslednji po dubini.</li>
          <li><b>Nivo je potreban i za nešto drugo</b>, na primer za ispis: dva niza.</li>
          <li><b>Stablo je sigurno savršeno:</b> rešenje iz 116, koje preskače listove.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Red sa brojanjem.</b> Isto što i dva niza, samo su nivoi u jednoj strukturi. Vidi zadatak <a href="../leetcode_0102_level_order/index.html#red">102</a>.</li>
          <li><b>Lista sa čuvarom na početku.</b> Izmišljen čvor ispred prvog uklanja jednu granu iz izabranog rešenja. Postupak je isti, pa nije posebna scena.</li>
          <li><b>Levo pa desno, sa popravkom.</b> Posle rekurzije bi se prošlo još jednom i dopunilo ono što nedostaje. To je više posla nego da se odmah krene zdesna.</li></ul>`],
      ],
    },
  });
})();
