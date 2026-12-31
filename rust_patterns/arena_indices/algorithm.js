// Arena indices instead of Rc<RefCell>: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const concept = (slug, t) => `<a href="../../concepts/${slug}.html">${t}</a>`;
  const problem = (folder, hash, t) => `<a href="../../problems/leetcode_${folder}/index.html#${hash}">${t}</a>`;

  // ---------- stablo iz unosa ----------
  const kids = (items, i) => items.flatMap((it, k) => (it.parent === i ? [k] : []));
  const levelOf = (items, i) => (items[i].parent == null ? 0 : 1 + levelOf(items, items[i].parent));
  const chainUp = (items, i) => (items[i].parent == null ? [i] : [i, ...chainUp(items, items[i].parent)]);
  const preorder = (items, i = 0) => [i, ...kids(items, i).flatMap((k) => preorder(items, k))];
  const pathOf = ({ items, pick }) => chainUp(items, pick).reverse().map((i) => items[i].name).join("/");
  const sumOf = ({ items }) => items.reduce((s, it) => s + it.size, 0);
  const result = (input, left) => `${pathOf(input)}, zbir ${sumOf(input)}, ostaje ${left}`;
  /** Krug postoji čim ima bar jedne grane; tada iz Rc u oba smera ne nestane ništa. */
  const leaked = ({ items }) => (items.length > 1 ? items.length : 0);

  // ---------- crtež: levo stablo, desno tabela ----------
  const H = 372, BW = 76, BH = 42, TX = 392, rowY = (i) => 58 + i * 38;
  const spots = (items) => {
    const at = []; let leaf = 0;
    const put = (i) => {
      const below = kids(items, i).map(put);
      const x = below.length ? (below[0] + below.at(-1)) / 2 : 14 + 90 * leaf++;
      at[i] = { x, y: 44 + levelOf(items, i) * 78, w: BW, h: BH };
      return x;
    };
    put(0);
    return at;
  };
  /** `node(i)` daje { line, state } ili null; `down(i)` i `up(i)` daju stanje strelice između i i roditelja, ili null. */
  const treeMarks = (items, { node, down, up }) => {
    const at = spots(items), m = [];
    items.forEach((it, i) => {
      const look = node(i);
      if (!look) return;
      m.push(...box(`t${i}`, at[i], it.name, { lines: [look.line], state: look.state ?? "idle" }));
      if (it.parent == null) return;
      const p = at[it.parent], c = at[i], px = p.x + BW / 2, cx = c.x + BW / 2, d = down(i), u = up(i);
      if (d) m.push(mark.link(`d${i}`, px - 7, p.y + BH + 2, cx - 7, c.y - 3, { arrow: true, state: d }));
      if (u) m.push(mark.link(`u${i}`, cx + 7, c.y - 2, px + 7, p.y + BH + 3, { arrow: true, state: u }));
    });
    return m;
  };
  const footer = (t, strong = true) => mark.text("foot", 14, 360, t, { size: 14, cls: strong ? "strong" : "" });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Folderi koji znaju i decu i roditelja", height: H,
    lead: "Folder ima podfoldere, a treba i da zna u kom je folderu. Čim veze idu u oba smera, na isti folder pokazuje više njih, pa se postavlja pitanje koje u Rustu mora da ima odgovor: čiji je on?",
    article: [
      ["Šta se tačno traži", `
        <p>Ulaz je spisak foldera: ime, veličina i roditelj. Prvi je koren i nema roditelja. Program treba da odgovori na dva pitanja, i da na kraju za sobom ne ostavi ništa:</p>
        <ul><li><b>koliko ukupno zauzima koren</b>, sa svim što je ispod. To se čita nadole, od roditelja ka deci;</li>
        <li><b>koja je puna putanja izabranog foldera</b>. To se čita nagore, od deteta ka roditelju;</li>
        <li><b>koliko foldera ostaje u memoriji</b> kad program završi sa stablom. Tačan odgovor je nula.</li></ul>`],
      ["Zašto veza nagore", `
        <p>Bez nje se putanja traži od korena, obilaskom, dok se folder ne nađe. U najgorem slučaju se pregleda celo stablo. Sa vezom ka roditelju broj koraka je dubina foldera, koliko god stablo bilo široko.</p>
        <p>Isti oblik imaju element stranice i njegov okvir, zaposleni i šef, komentar i odgovor, ili čvor grafa i njegovi susedi.</p>`],
      ["Zašto je to u Rustu pitanje, a drugde nije", `
        <p>U jeziku sa sakupljačem smeća niko ne pita čiji je objekat: kad do njega više ne vodi nijedan put, sakupljač ga ukloni, i kad su u njemu krugovi. U Rustu svaka vrednost ima vlasnika, i nestaje kad nestane on. Dve strelice ka istom folderu su zato dva kandidata za vlasnika.</p>
        <p>Obična referenca ${code("&")} nagore ne pomaže. Ona obećava da se roditelj neće menjati dok je dete drži, a dodavanje deteta je baš izmena roditelja. Greška na slici je dobijena prevođenjem, i potvrđena je testom ${code("compile_fail,E0502")}.</p>`],
    ],
    frames(input) {
      const { items, pick } = input, f = [], name = items[pick].name, seen = preorder(items).indexOf(pick) + 1, steps = levelOf(items, pick);
      f.push({ step: 0, say: `Foldera je ${code(items.length)}. Strelica vodi od foldera ka podfolderu, a broj je veličina onoga što stoji baš u njemu.` });
      f.push({ step: 1, say: `Prvo pitanje ide niz strelice: svaki folder sabere sebe i decu. Za ${code(items[0].name)} to je ${code(sumOf(input))}. Veze nadole su dovoljne.` });
      f.push({ step: 2, say: `Drugo pitanje je gde se nalazi ${code(name)}. Iz njega ne vodi nijedna strelica ka gore, pa se traži od korena. Pregledanih foldera: ${code(seen)}.` });
      f.push({ step: 3, say: steps ? `Ako dete zna svog roditelja, dovoljno je penjati se. Broj koraka je dubina foldera, ovde ${code(steps)}, i ne zavisi od toga koliko foldera ima sa strane.` : `${code(name)} je koren, pa iznad njega nema ničega. Za sve ostale bi veza nagore uštedela pretragu.` });
      f.push({ step: 4, say: items.length > 1 ? `Cena: svaka grana sada ima dve veze. Broj u folderu kaže koliko njih pokazuje na njega. ${code(items[0].name)} drže deca, a decu drži on. <b>Ko je čiji vlasnik?</b>` : `Sa jednim folderom veza još nema. Već sa dva, svaki bi pokazivao na onog drugog.` });
      f.push({ step: 5, say: `Najprostiji pokušaj je obična referenca nagore. Kompajler odbija: dok ${code("app")} gleda u ${code("disk")}, u ${code("disk")} ne sme ništa da se doda, pa ni sam ${code("app")}.` });
      f.push({ step: 6, answer: result(input, 0), say: `Treba oblik u kome veze idu u oba smera, stablo sme da raste, i posle kog u memoriji ostaje <b>${code(0)}</b> foldera.` });
      return f;
    },
    draw(f, input) {
      const { items, pick } = input, up = chainUp(items, pick), seen = preorder(items).slice(0, preorder(items).indexOf(pick) + 1);
      const m = [label("a", 14, 28, "folderi"), ...treeMarks(items, {
        node: (i) => ({
          line: f.step >= 4 ? `veza: ${(i ? 1 : 0) + kids(items, i).length}` : `${items[i].size}`,
          state: f.step === 1 ? "active" : f.step === 2 ? (i === pick ? "active" : seen.includes(i) ? "compare" : "idle") : f.step === 3 ? (up.includes(i) ? "active" : "idle") : f.step === 4 ? "compare" : "idle",
        }),
        down: () => (f.step === 1 ? "active" : "idle"),
        up: (i) => (f.step < 3 ? null : f.step === 3 && up.includes(i) ? "active" : "idle"),
      })];
      if (f.step >= 1) m.push(...box("q1", { x: TX, y: 44, w: 354, h: 52 }, `koliko zauzima ${items[0].name}?`, { lines: [`${items.map((it) => it.size).join("+")} = ${sumOf(input)}`], state: f.step === 1 ? "active" : "seen" }));
      if (f.step >= 2) m.push(...box("q2", { x: TX, y: 108, w: 354, h: 52 }, `gde je ${items[pick].name}?`, { lines: [f.step === 2 ? `od korena, pregledano: ${seen.length}` : `${pathOf(input)}, koraka: ${up.length - 1}`], state: f.step === 2 ? "compare" : f.step === 3 ? "active" : "seen" }));
      if (f.step >= 5) m.push(label("cl", TX, 190, "pokušaj sa običnom referencom"),
        mark.text("c1", TX, 214, "let app = Folder { parent: Some(&disk), … };", { size: 12 }), mark.text("c2", TX, 234, "disk.children.push(app);", { size: 12 }),
        mark.cell("err", TX, 250, 354, 72, "", { state: "compare" }),
        ...["error[E0502]: cannot borrow `disk.children`", "as mutable because it is also borrowed", "as immutable"].map((t, i) => mark.text(`e${i}`, TX + 12, 271 + i * 18, t, { size: 12 })));
      if (f.step >= 6) m.push(footer("na kraju u memoriji mora da ostane foldera: 0"));
      return m;
    },
  };

  // ---------- zajedničko za oba oblika sa Rc ----------
  /** Ko drži folder i: spisak `all`, roditelj (polje children) i, kad je veza nagore jaka, deca (polje parent). */
  const holders = (items, i, f, weak) => {
    const alive = (k) => k < f.made && !f.freed?.includes(k);
    return [...(f.handles.includes(i) ? ["all"] : []),
      ...(i && alive(items[i].parent) ? [items[items[i].parent].name] : []),
      ...(weak ? [] : kids(items, i).filter((k) => alive(k) && !(f.half && k === f.made - 1)).map((k) => items[k].name))];
  };
  const rcDraw = (weak) => (f, { items }) => {
    const gone = (i) => f.freed?.includes(i), on = f.on ?? [], hold = (i) => holders(items, i, f, weak), cx = weak ? 560 : 508;
    const m = [label("a", 14, 28, weak ? "puna strelica drži, isprekidana samo pokazuje" : "folderi: obe strelice drže"),
      label("h0", TX, 44, "folder"), label("h1", 446, 44, "strong"), ...(weak ? [label("h3", 504, 44, "weak")] : []), label("h2", cx, 44, "drže ga"),
      ...treeMarks(items, {
        node: (i) => (i >= f.made ? null : { line: gone(i) ? "nestao" : `strong ${hold(i).length}`, state: gone(i) ? "ghost" : f.lost ? "compare" : on.includes(i) ? f.look ?? "active" : "idle" }),
        down: (i) => (gone(items[i].parent) ? null : f.lost || (f.ring === i) ? "compare" : f.links === "down" || (f.links === "new" && i === f.made - 1) ? "active" : "idle"),
        up: (i) => (f.half && i === f.made - 1 ? null : gone(i) || gone(items[i].parent) ? null : f.links === "up" && on.includes(i) ? "active" : f.links === "new" && i === f.made - 1 && !weak ? "active" : weak ? "ghost" : f.lost || f.ring === i ? "compare" : "idle"),
      })];
    items.slice(0, f.made).forEach((it, i) => {
      const who = hold(i), y = rowY(i), back = kids(items, i).filter((k) => k < f.made && !gone(k) && !(f.half && k === f.made - 1)).length;
      m.push(mark.text(`n${i}`, TX, y + 21, it.name, { size: 14 }),
        mark.cell(`s${i}`, 450, y, 34, 30, who.length, { size: 15, state: gone(i) ? "ghost" : f.lost ? "compare" : on.includes(i) ? f.look ?? "active" : "idle" }),
        mark.text(`w${i}`, cx, y + 20, gone(i) ? "niko" : who.join(", ") || "niko", { size: 12 }));
      if (weak) m.push(mark.cell(`k${i}`, 508, y, 34, 30, back, { size: 15, state: gone(i) ? "ghost" : "idle" }));
    });
    m.push(footer(f.foot ?? `foldera u memoriji: ${f.made - (f.freed?.length ?? 0)}`));
    return m;
  };
  const range = (n) => Array.from({ length: n }, (_, i) => i);

  // ---------- 1. Rc u oba smera ----------
  const cycle = {
    id: "krug", tab: "1. Rc u oba smera", name: "Rc<RefCell> u oba smera", file: "rc_cycle", title: "Deca drže roditelja, a roditelj decu", height: H,
    time: "O(n)", space: "O(n)",
    lead: "Kad jedan vlasnik nije dovoljan, prvo pada na pamet <code>Rc</code>, koji ih dozvoljava više, i <code>RefCell</code>, da bi folder mogao da se menja. Sve radi i odgovori su tačni. Samo što nijedan folder nikad ne nestane.",
    pro: "Svaka veza je prava ručka: folder postoji dok ga iko drži", con: "Krug vlasništva: memorija se ne vraća bez ručnog prekidanja; greške pozajmljivanja se vide tek u radu",
    article: [
      ["Zašto se ovako počinje", `
        <p>Kompajler je odbio drugu referencu, a ${concept("rc-i-refcell", "<code>Rc</code> i <code>RefCell</code>")} su uklonili svaku zamerku. U drugim jezicima je „čvor koji zna roditelja i decu“ upravo ovo: dve obične reference. Zato prevod deluje verno.</p>`],
      ["Zašto brojač ne stigne do nule", `
        <p>${code("Rc")} oslobodi vrednost kad nestane njen <b>poslednji</b> vlasnik. Posle puštanja svih ručki koren i dalje ima vlasnika: svako dete ga drži kroz ${code("parent")}. Dete ima vlasnika: koren ga drži kroz ${code("children")}. Da bi nestao jedan, morao bi prvo da nestane drugi, i obrnuto.</p>
        <p>To važi za svaku granu posebno. Zato curi celo stablo, a ne samo jedan par: dovoljna su dva foldera. Jedino stablo od jednog foldera se oslobodi.</p>`],
      ["Zašto se ne primeti", `
        <p>Nema greške ni upozorenja. Curenje memorije se u Rustu ne smatra povredom bezbednosti, pa ga kompajler i ne traži. Program koji stablo napravi jednom i radi do kraja neće osetiti ništa. Program koji ga pravi za svaki zahtev raste dok ga sistem ne ugasi.</p>
        <p>Test ${code("cycle_leaks")} to hvata preko ${concept("weak", "<code>Weak</code>")}: slaba veza ne drži folder, a ume da kaže koliko ih ga drži. Posle ${code("drop(all)")} na početnom primeru brojači su 1, 3, 2, 1, 1, i nijedan folder nije nestao.</p>`],
      ["Ručni lek", `
        <p>${code("dismantle")} obiđe stablo i obriše sve veze nagore. Posle toga je vlasništvo samo nadole i sve se uredno oslobodi; i to je potvrđeno testom. Ali neko mora da je pozove, na svakom izlazu, i kad se iz funkcije izađe zbog greške. To je posao koji u Rustu inače radi ${concept("drop", "<code>Drop</code>")}.</p>`],
      ["Druga zamka: RefCell", `
        <p>${code("RefCell")} pravilo „jedan menja ili više čita“ proverava dok program radi. Ako se kroz decu prolazi dok je folder pozajmljen, a u petlji se isti folder menja, program stane sa porukom ${code("RefCell already borrowed")}. Više o tome je na stranici ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}, a razlika prema areni je nacrtana u tabu „Dublje“.</p>`],
    ],
    frames(input) {
      const { items, pick } = input, n = items.length, f = [], all = range(n), name = (i) => code(items[i].name);
      f.push({ made: 1, handles: [0], on: [0], hl: ["let node = folder(name, size);"], say: `${name(0)} je napravljen. Drži ga samo program, kroz ${code("node")}, koji odmah zatim ide u spisak ${code("all")}. Brojač ${code("strong")} je 1.` });
      for (let i = 1; i < n; i++) {
        const p = items[i].parent, base = { made: i + 1, handles: range(i + 1), on: [i, p], links: "new" };
        if (i === 1) {
          f.push({ ...base, half: true, hl: ["parent.borrow_mut().children.push(Rc::clone(child));"], say: `${name(i)} ulazi u ${code("children")} svog roditelja. ${code("Rc::clone")} ne kopira folder, nego mu upisuje još jednog vlasnika: brojač je 2.` });
          f.push({ ...base, hl: ["child.borrow_mut().parent = Some(Rc::clone(parent));"], say: `Sada i dete pamti roditelja, istim pozivom. Time je ${name(i)} postao <b>vlasnik</b> foldera ${name(p)}. Krug je zatvoren.` });
        } else f.push({ ...base, hl: ["attach(&all[above], &node);"], say: `${name(i)} ide pod ${name(p)}: i jednom i drugom brojač poraste za 1.` });
      }
      f.push({ made: n, handles: all, on: chainUp(items, pick), links: "up", foot: `putanja: ${pathOf(input)}`, hl: ["above = folder.borrow().parent.clone();"], say: `Putanja se čita uz strelice: ${code(pathOf(input))}. Odgovor je tačan.` });
      f.push({ made: n, handles: all, on: all, look: "seen", links: "down", foot: `zbir: ${sumOf(input)}`, hl: ["folder.size + folder.children.iter().map(total).sum::<u64>()"], say: `I zbir je tačan: ${code(sumOf(input))}. Po odgovorima se ne vidi da nešto nije u redu.` });
      if (n === 1) {
        f.push({ made: 1, handles: [], freed: [0], on: [], hl: ["drop(all);"], say: `Program pušta jedinu ručku i brojač pada na 0. Jedan folder nema sa kim da napravi krug, pa je nestao.` });
        f.push({ made: 1, handles: [], freed: [0], foot: "ostaje u memoriji: 0", answer: result(input, 0), hl: ["pub fn run(list: &[Item], pick: usize) -> (String, u64) {"], say: `Test sa jednim folderom bi prošao. Već sa dva foldera ne nestaje nijedan.` });
        return f;
      }
      const c = kids(items, 0), strong = c.length;
      f.push({ made: n, handles: [], on: all, hl: ["drop(all);"], say: `Program pušta sve ručke. Svaki brojač pada za tačno 1, ali <b>nijedan ne stiže do 0</b>.` });
      f.push({ made: n, handles: [], on: [0, c[0]], look: "compare", ring: c[0], hl: ["children: Vec<Link>,"], say: `${name(0)} stoji na ${code(strong)}: ${strong === 1 ? "drži ga dete" : "drže ga deca"} kroz ${code("parent")}. A ${name(c[0])} drži baš ${name(0)}, kroz ${code("children")}. Svako čeka da onaj drugi nestane prvi.` });
      f.push({ made: n, handles: [], on: all, lost: true, foot: `ostaje u memoriji: ${n}, a do njih ne vodi nijedna promenljiva`, answer: result(input, n), hl: ["parent: Option<Link>,"], say: `Isto važi za svaku granu, pa u memoriji ostaje ${code(n)} od ${code(n)}. Program do njih više ne može da dođe, ni da ih pročita, ni da ih oslobodi.` });
      return f;
    },
    draw: rcDraw(false),
  };

  // ---------- 2. arena ----------
  const COL = { i: TX, name: 430, parent: 500, kids: 580 };
  const arena = {
    id: "arena", tab: "2. Arena", name: "Arena, veze su brojevi", file: "arena", title: "Svi folderi u jednom nizu, a veza je redni broj", height: H,
    time: "O(n)", space: "O(n)", best: true,
    lead: "Svi folderi stoje u jednom <code>Vec</code>, i on je jedini vlasnik. Veza više nije ručka, nego broj mesta u nizu. Broj sme da se prepisuje koliko hoćeš, u oba smera i u krug, jer nikoga ne drži.",
    pro: "Jedan vlasnik, bez brojača i bez RefCell; krugovi su bezopasni, a kad niz nestane, nestaje sve", con: "Kompajler ne zna da li broj još važi; brisanje pojedinačnog čvora traži dodatni posao",
    article: [
      ["Ideja", `
        <p>Pitanje „čiji je folder“ je bilo teško jer su veze ujedno bile i vlasništvo. Ovde su razdvojene. Vlasnik je ${code("Tree")}, uvek i za sve. A veze su podatak: ${code("NodeId(2)")} znači „onaj na mestu 2“, i ništa više.</p>
        <p>Slika levo i tabela desno su isto stablo. Strelica ka ${code("src")} i broj 2 u koloni govore isto, samo što se broj lakše prepiše, uporedi i sačuva.</p>`],
      ["Zašto kompajler nema zamerki", `
        <ul><li><b>Vlasništvo je jednosmerno.</b> ${code("Tree")} drži ${code("Vec")}, a ${code("Vec")} drži foldere. Krug među brojevima nije krug među vlasnicima.</li>
        <li><b>Broj ništa ne pozajmljuje.</b> ${code("NodeId")} je ${code("Copy")} i nema životni vek. Zato sme da se čuva u samom folderu, iako se niz posle toga menja.</li>
        <li><b>Izmena traži <code>&amp;mut Tree</code>.</b> Jedna provera pri prevođenju važi za celo stablo, pa ${code("RefCell")} više ne treba.</li></ul>`],
      ["Zašto se sve oslobodi odjednom", `
        <p>Kad ${code("tree")} nestane, nestaje i niz. Njegovi elementi se puštaju redom, običnom petljom: svaki folder vrati svoje ime i svoj spisak brojeva, a niz se vrati kao jedan komad. Nema pitanja da li još neko drži folder, i nema silaska iz foldera u folder.</p>
        <p>Zato ni lanac od milion foldera nije opasan: test ${code("deep_chain")} ga oslobodi na stack-u od 2 MB.</p>`],
      ["Šta je tačno izgubljeno", `
        <p>Provera nije nestala, nego se preselila. Kompajler je kod ${code("Rc")} garantovao da ručka uvek vodi do žive vrednosti. Broj to ne obećava:</p>
        <ul><li><b>Zastareo broj.</b> Ako se mesto oslobodi i ponovo upotrebi, stari broj pokazuje na tuđ folder, bez ikakve greške. Slika i lek, generacija, su u tabu „Dublje“.</li>
        <li><b>Broj iz drugog stabla.</b> ${code("NodeId")} ne pamti iz kog je ${code("Tree")}. Test ${code("foreign_index_is_accepted")} uzme broj foldera ${code("docs")} iz jednog stabla, i u drugom uredno dobije ${code("tmp")}.</li>
        <li><b>Broj van niza.</b> Jedini slučaj koji se vidi: ${code("self.nodes[…]")} obori program.</li></ul>`],
      ["Detalji u Rustu", `
        <p><b>Poseban tip za broj.</b> Sa golim ${code("usize")} bi veličina foldera mogla da se prosledi kao folder. ${code("struct NodeId(u32)")} to sprečava, i ne zauzima ništa više od ${code("u32")}; o tome je <a href="../newtype/index.html">Newtype instead of primitive</a>.</p>
        <p><b>Zašto <code>u32</code>.</b> Četiri bajta umesto osam po vezi, a granica je preko četiri milijarde foldera. ${code("Option<NodeId>")} ipak zauzima osam, jer svaka vrednost ${code("u32")} već nešto znači. Sa ${code("NonZeroU32")} bi stao u četiri. Sve tri veličine proverava test ${code("link_sizes")}.</p>
        <p><b>Jedna vrata.</b> Niz se čita samo u ${code("at")}. Kad zatreba provera generacije, dodaje se na jednom mestu.</p>`],
    ],
    frames(input) {
      const { items, pick } = input, n = items.length, f = [], name = (i) => code(items[i].name), up = chainUp(items, pick);
      f.push({ made: 1, on: [0], cell: "name", hl: ["self.nodes.push(Folder {"], say: `${name(0)} ide na kraj niza, na mesto 0. To mesto je od sada njegov broj. Vlasnik je niz, i nijedan brojač nije potreban.` });
      for (let i = 1; i < n; i++) {
        const p = items[i].parent;
        if (i === 1) {
          f.push({ made: 2, half: true, on: [i], cell: "parent", hl: ["self.nodes.push(Folder {"], say: `${name(i)} dobija mesto ${code(i)}, a u polje ${code("parent")} upisuje broj roditelja, ${code(p)}. To je veza nagore: običan broj.` });
          f.push({ made: 2, on: [p], cell: "kids", hl: ["self.nodes[above.0 as usize].children.push(id);"], say: `Roditelj u ${code("children")} upisuje broj deteta, ${code(i)}. Brojevi sada pokazuju jedan na drugi, a vlasnika je i dalje samo jedan.` });
        } else f.push({ made: i + 1, on: [i, p], fresh: i, hl: ["self.nodes.push(Folder {", "self.nodes[above.0 as usize].children.push(id);"], say: `${name(i)} na mesto ${code(i)}: piše ${code(`parent ${p}`)}, a ${name(p)} dopisuje ${code(i)} u svoju decu.` });
      }
      f.push({ made: n, on: range(n), cell: "kids", sum: true, hl: ["let below = folder.children.iter().map(|&child| self.total(child));"], say: `Zbir prati kolonu ${code("children")} od mesta 0: ${code(sumOf(input))}. Svaki broj se u ${code("at")} pretvori u folder.` });
      up.forEach((i, k) => f.push({ made: n, on: [i], cell: k === up.length - 1 ? "end" : "parent", trail: up.slice(0, k + 1), hl: [k ? "names.push(self.at(id).name.as_str());" : "let mut names = vec![self.at(id).name.as_str()];"], say: `${k ? `Mesto ${code(i)} je ${name(i)}.` : `Putanja polazi od mesta ${code(i)}, a to je ${name(i)}.`} ${items[i].parent == null ? `Roditelja nema, pa je ovo koren. Putanja je ${code(pathOf(input))}.` : `U koloni ${code("parent")} piše ${code(items[i].parent)}, i tamo se ide dalje.`}` }));
      f.push({ made: n, on: [], gone: true, hl: ["drop(tree);"], say: `${code("tree")} nestaje, a sa njim niz i svi folderi u njemu. Brojevi koji su pokazivali u krug nestaju kao i svaki drugi podatak.` });
      f.push({ made: n, on: [], gone: true, done: true, answer: result(input, 0), hl: ["pub fn run(list: &[Item], pick: usize) -> (String, u64) {"], say: `Isti odgovori, a ostaje ${code(0)} foldera${leaked(input) ? ` umesto ${code(leaked(input))}` : ""}. Veze idu u oba smera, kao i pre; samo više nisu vlasništvo.` });
      return f;
    },
    draw(f, { items }) {
      const at = (i, c) => (f.gone ? "ghost" : f.on.includes(i) && (f.cell === c || (f.fresh != null && (i === f.fresh ? c !== "kids" : c === "kids"))) ? "active" : "idle");
      const below = (i) => kids(items, i).filter((k) => k < f.made && !(f.half && k === f.made - 1));
      const m = [label("a", 14, 28, "šta brojevi znače"), label("own", TX, 22, f.gone ? "nodes je nestao" : "nodes: Vec<Folder>, vlasnik je tree"),
        label("h0", TX, 48, "br."), label("h1", COL.name, 48, "name"), label("h2", COL.parent, 48, "parent"), label("h3", COL.kids, 48, "children"),
        ...treeMarks(items, {
          node: (i) => (i >= f.made ? null : { line: f.gone ? "nestao" : `nodes[${i}]`, state: f.gone ? "ghost" : f.on.includes(i) ? "active" : f.trail?.includes(i) ? "seen" : "idle" }),
          down: (i) => (f.gone || (f.half && i === f.made - 1) ? null : f.sum || (f.cell === "kids" && i === f.made - 1) || f.fresh === i ? "active" : "idle"),
          up: (i) => (f.gone ? null : (f.cell === "parent" && f.on.includes(i)) || f.fresh === i ? "active" : "idle"),
        })];
      items.slice(0, f.made).forEach((it, i) => {
        const y = rowY(i), g = f.gone ? "ghost" : undefined;
        m.push(mark.text(`i${i}`, COL.i + 6, y + 21, i, { size: 14, cls: "strong" }),
          mark.cell(`n${i}`, COL.name, y, 62, 30, it.name, { size: 14, state: g ?? (f.trail?.includes(i) && !f.on.includes(i) ? "seen" : f.trail && f.on.includes(i) ? "active" : at(i, "name")) }),
          mark.cell(`p${i}`, COL.parent, y, 62, 30, it.parent ?? "–", { size: 14, state: at(i, "parent") }),
          mark.cell(`k${i}`, COL.kids, y, 160, 30, below(i).join(", ") || "–", { size: 14, state: at(i, "kids") }));
      });
      m.push(footer(f.done ? "ostaje u memoriji: 0" : f.trail ? `pročitano: ${f.trail.map((i) => items[i].name).join(", ")}` : `foldera u memoriji: ${f.gone ? 0 : f.made}`));
      return m;
    },
  };

  // ---------- 3. Rc nadole, Weak nagore ----------
  const weak = {
    id: "weak", tab: "3. Rc i Weak", name: "Rc nadole, Weak nagore", file: "rc_weak", title: "Roditelj drži decu, a deca samo znaju gde je roditelj", height: H,
    time: "O(n)", space: "O(n)",
    lead: "Krug se prekida na pravom mestu: veza nagore postaje <code>Weak</code>, koja ne čini vlasnika. Ovo je ispravno, ne curi, i standardna biblioteka ga navodi baš za stabla.",
    pro: "Ne curi; podstablo se odvoji i oslobodi samo; ručka na folder je uvek ispravna", con: "Svaki folder je posebno zauzet, RefCell ostaje, a duboko stablo se oslobađa rekurzivno",
    article: [
      ["Ideja", `
        <p>Vlasništvo ide u jednom smeru, od korena nadole. Svaki folder ima tačno jednog trajnog vlasnika, roditelja. ${concept("weak", "<code>Weak</code>")} nagore je samo adresa, koja pre upotrebe mora da se proveri: ${code("upgrade()")} vraća ${code("Some")} dok roditelj postoji, inače ${code("None")}.</p>`],
      ["Zašto sada nestane sve", `
        <p>Kad program pusti ručke, koren više nema vlasnika, jer se slabe veze dece ne računaju. On nestaje, i za sobom pušta svoju decu. Ona su tada bez vlasnika, i tako do listova. Dokaz je isti kao za stablo od ${code("Box")}: graf <i>vlasništva</i> nema krug.</p>
        <p>Na slici se vidi i redosled: ${code("all")} pušta ručke od prve, a folderima iznad tada već nema ni traga.</p>`],
      ["Zamka: ko drži koren", `
        <p>Roditelj drži decu, ali dete ne drži roditelja. Ako program sačuva samo ručku na ${code("main")}, a koren pusti, sve iznad nestaje. ${code("path")} tada ne javlja grešku, nego vrati samo ${code("main")}. Test ${code("weak_parent_can_vanish")} to pokazuje.</p>
        <p>U areni to ne može da se desi, jer ${code("path")} traži ${code("&Tree")}: dok ga imaš, imaš i celo stablo.</p>`],
      ["Duboko stablo", `
        <p>Koren pušta dete, ono svoje dete, i svaki nivo je jedan nedovršen poziv. Dovoljno dugačak lanac prepuni stack, i program se prekine bez mogućnosti oporavka. Izmerena dubina je u poređenju. Lek je sopstveni ${code("Drop")} sa petljom, opisan na stranici ${concept("drop", "Drop")}; isto upozorenje stoji i uz zadatak ${problem("0104_max_depth", "rekurzija", "104")}.</p>`],
      ["Detalji u Rustu", `
        <p>${code("Weak::new()")} je slaba veza ni ka čemu, pa koren ne traži ${code("Option")}. Putanja se zato završava istim putem i kod korena i kod roditelja kog više nema, što je kratko, ali ta dva slučaja pomeša.</p>
        <p>Vrednost nestaje kad ${code("strong")} padne na 0, a blok memorije u kome je stajala, zajedno sa brojačima, tek kad nestane i poslednja slaba veza.</p>`],
    ],
    frames(input) {
      const { items, pick } = input, n = items.length, f = [], all = range(n), name = (i) => code(items[i].name);
      f.push({ made: 1, handles: [0], on: [0], hl: ["let node = folder(name, size);"], say: `${name(0)} je napravljen, i drži ga samo program. Uz ${code("strong")} postoji i drugi brojač, ${code("weak")}, za veze koje ne drže.` });
      for (let i = 1; i < n; i++) {
        const p = items[i].parent, base = { made: i + 1, handles: range(i + 1), on: [i], links: "new" };
        if (i === 1) {
          f.push({ ...base, half: true, hl: ["parent.borrow_mut().children.push(Rc::clone(child));"], say: `Nadole je sve isto kao ranije: roditelj postaje vlasnik deteta, pa ${name(i)} ima ${code("strong")} 2.` });
          f.push({ ...base, on: [i, p], hl: ["child.borrow_mut().parent = Rc::downgrade(parent);"], say: `Nagore ide ${code("Rc::downgrade")}. Folderu ${name(p)} raste samo ${code("weak")}. ${code("strong")} ostaje 1: dete ga <b>ne drži</b>.` });
        } else f.push({ ...base, hl: ["attach(&all[above], &node);"], say: `${name(i)} ide pod ${name(p)}: jedan nov vlasnik nadole, jedna slaba veza nagore.` });
      }
      f.push({ made: n, handles: all, on: chainUp(items, pick), links: "up", foot: `putanja: ${pathOf(input)}`, hl: ["above = folder.borrow().parent.upgrade();"], say: `Za putanju svaki korak prvo pita da li roditelj još postoji. Ovde postoje svi, pa je putanja ${code(pathOf(input))}.` });
      f.push({ made: n, handles: all, on: all, look: "seen", links: "down", foot: `zbir: ${sumOf(input)}`, hl: ["folder.size + folder.children.iter().map(total).sum::<u64>()"], say: `Zbir ide samo nadole, i isti je: ${code(sumOf(input))}.` });
      all.forEach((i) => f.push({ made: n, handles: all.slice(i + 1), freed: all.slice(0, i + 1), on: kids(items, i), hl: ["drop(all);"], say: i
        ? `Nestaje i ručka na ${name(i)}. Roditelja više nema, pa ni drugog vlasnika: ${code("strong")} je 0 i folder nestaje.`
        : `Program pušta ručke redom, od korena. ${name(0)} nema drugog vlasnika, pa nestaje prvi.${n > 1 ? ` Sa njim nestaju i njegova polja, pa deca gube jednog vlasnika.` : ""}` }));
      f.push({ made: n, handles: [], freed: all, foot: "ostaje u memoriji: 0", answer: result(input, 0), hl: ["parent: Weak<RefCell<Folder>>,"], say: `Ostaje ${code(0)}. Prema prvom rešenju promenjeni su tip jednog polja i četiri reda koja ga koriste. Taj tip sada kaže ko <b>nije</b> vlasnik.` });
      return f;
    },
    draw: rcDraw(true),
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows?.find((r) => r.n === n) ?? {};
  const compare = {
    nLabel: "broj foldera", layouts: [["obilazak_uredno", "obilazak, uredno"], ["obilazak_mesano", "obilazak, mešano"], ["pravljenje_uredno", "pravljenje, uredno"], ["pravljenje_mesano", "pravljenje, mešano"]],
    benchNote: "Vreme za jedno stablo od n foldera, <code>cargo run --release</code>, medijana 15 krugova (7 za milion), svako merenje u svom procesu. „Uredno“ znači da su folderi pravljeni redom kojim ih obilazak čita, a „mešano“ nasumičnim redom. Imena su prazna, da se ne bi merilo pravljenje teksta. Manja stabla se prave u grupi od ukupno 20.000 foldera.",
    verdictTitle: "Izabrano: arena",
    verdict(bench, num) {
      const r = (a, b) => num(Math.round((a / b) * 10) / 10), ms = (x) => num(Math.round(x / 1e5) / 10), free = bench.oslobadjanje_mesano, M = 1000000;
      const b = at(bench.pravljenje_uredno, 10000), w1 = at(bench.obilazak_mesano, 1000), w5 = at(bench.obilazak_mesano, 100000), w6 = at(bench.obilazak_mesano, M), mem = at(bench.memorija, M), deep = bench.dubina?.[0] ?? {};
      return `<p>Rc u oba smera otpada, jer se memorija ne vraća. Ostala dva su ispravna. Arena je izabrana jer pravi stablo brže, oslobađa ga brže i bez rekurzije, i troši manje memorije. Uz to, krug među vezama u njoj nije opasan, ma kakav graf bio.</p>
        <ul><li><b>Pravljenje</b> stabla od 10.000 foldera: ${ms(b.arena)} ms prema ${ms(b.rc_weak)} ms za Rc i Weak, ${r(b.rc_weak, b.arena)} puta brže. Sam folder u areni ne traži poseban komad memorije, samo njegov spisak dece.</li>
        <li><b>Obilazak</b> zavisi od veličine i rasporeda. Kod mešanih 1.000 foldera je arena brža ${r(w1.rc_weak, w1.arena)} puta, kod 100.000 ${r(w5.rc_weak, w5.arena)}, a kod milion ${r(w6.rc_weak, w6.arena)}.</li>
        <li><b>Oslobađanje</b>, mešano (arena, pa Rc i Weak): ${[10000, 100000, M].map((n) => { const x = at(free, n); return `za ${num(n)} foldera ${ms(x.arena)} i ${ms(x.rc_weak)} ms`; }).join("; ")}. Rc u oba smera ovde nema šta da izmeri.</li>
        <li><b>Memorija</b>, izmerena na milion foldera, u bajtovima po folderu: ${num(Math.round(mem.arena))} prema ${num(Math.round(mem.rc_weak))}.</li>
        <li><b>Dubina:</b> na stack-u od 2 MB lanac Rc i Weak obori program pri oslobađanju već posle oko ${num(Math.round(deep.rc_weak / 1000) * 1000)} foldera. Arena je prošla i najduži probani, ${num(deep.arena)}.</li>
        <li><b>Gde izabrano gubi:</b> ne u brzini, nego u brisanju i proverama. Ako se folderi stalno pojedinačno brišu, ili ručku na folder čuva neko ko ne vidi stablo, Rc i Weak rade tačno ono što treba, a arena traži slobodna mesta i generaciju. Za malo stablo koje samo raste pa nestane, razlika je u mikrosekundama, pa se bira po jasnoći.</li></ul>`;
    },
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>Rc u oba smera</th><th>arena</th><th>Rc i Weak</th></tr></thead><tbody>
        <tr><td>obriši folder i sve ispod</td><td>izbaci ga iz roditelja, i pozovi <code>dismantle</code></td><td>obiđi podstablo, oslobodi mesta, uvedi generaciju</td><td>izbaci ga iz roditelja, ostalo nestaje samo</td></tr>
        <tr><td>prečica: folder u dva roditelja</td><td>radi, i dalje curi</td><td>još jedan broj u <code>children</code>, a <code>parent</code> postaje spisak</td><td>drugi vlasnik, a <code>parent</code> postaje spisak slabih veza</td></tr>
        <tr><td>opšti graf, bez korena</td><td>curi svaki krug</td><td>ništa</td><td>nema prirodnog vlasnika; mora da se izmisli</td></tr>
        <tr><td>deo stabla treba da nadživi ostatak</td><td>radi</td><td>ne može; prepisuje se u novo stablo</td><td>sačuvaj ručku na taj folder</td></tr>
        <tr><td>rad u više niti</td><td><code>Rc</code> ne sme u drugu nit</td><td>celo stablo se preda, ili se deli kao <code>&amp;Tree</code></td><td><code>Arc</code>, i <code>Mutex</code> u svakom folderu</td></tr>
        <tr><td>snimi u fajl i učitaj</td><td>prvo smisli brojeve</td><td>brojevi su već tu</td><td>prvo smisli brojeve</td></tr></tbody></table>`],
      ["Kako čitati merenje", `
        <p>Sva tri oblika imaju isti spisak dece po folderu, isti obilazak i ista prazna imena, pa je razlika samo u vezama i u tome gde folderi stoje. Arena ih drži jedan do drugog. ${code("Rc")} svaki zauzima posebno, uz dva brojača i oznaku ${code("RefCell")}-a: sam folder je 64 bajta, a sa njima 88.</p>
        <p>U mešanom rasporedu i arena skače po memoriji, jer brojevi vode svuda po nizu. Arena, dakle, ne čini obilazak brzim sama po sebi. Verovatno pomaže to što je manja, pa veći deo stabla stane u keš; to nije posebno mereno.</p>`],
      ["Ko ovo koristi", `
        <p>U ovoj zbirci: ${problem("0208_implement_trie", "niz_cvorova", "trie u jednom nizu")}, gde je veza takođe redni broj, i ${problem("0146_lru_cache", "lista", "LRU keš")}, čija je dvostruko povezana lista baš krug koji bi sa ${code("Rc")} curio. U oba je izmereno i poređeno sa drugim oblicima.</p>
        <p>Paket <code>petgraph</code> čvorove i ivice grafa čuva u dva niza i vraća ih kao ${code("NodeIndex")} i ${code("EdgeIndex")}. Nije meren ovde.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Arena sa generacijom.</b> Dopuna izabranog, a ne drugo rešenje. Slika i kod su u tabu „Dublje“, cela struktura sa merenjem je <a href="../../data_structures/slab_generations/index.html">Slab with generations</a>, a gotovi paketi su <code>slotmap</code> i <code>generational-arena</code> (nije mereno ovde).</li>
        <li><b>Prvo dete i sledeći brat umesto spiska dece.</b> Dva broja po folderu i nijedan dodatni ${code("Vec")}. Štedi zauzimanja, ali je dodavanje na kraj i čitanje dece manje pregledno. Nije mereno.</li>
        <li><b><code>Box</code> nadole, bez veze nagore.</b> Najprostije stablo. Ako ti putanja ne treba, ili je pamtiš dok silaziš, uzmi njega.</li>
        <li><b>Arena koja deli reference</b>, paketi <code>bumpalo</code> i <code>typed-arena</code>. Veze su ${code("&'a Node")}, pa nema zastarelih brojeva, ali pojedinačnog brisanja nema uopšte. Nije mereno.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const S = { prog: { x: 20, y: 30, w: 170, h: 56 }, tree: { x: 290, y: 30, w: 190, h: 56 }, id: { x: 20, y: 164, w: 170, h: 72 }, node: { x: 290, y: 164, w: 190, h: 72 } };
  const structure = {
    label: "Uloge u areni i veze među njima", height: 262,
    frames: () => [
      { on: ["prog", "tree"], w: "a", say: "Program drži <b>arenu</b>, <code>Tree</code>. To je jedina vrednost o čijem životnom veku treba da brine." },
      { on: ["tree", "node"], w: "b", say: "Arena je vlasnik svih <b>čvorova</b>. Tip <code>Folder</code> je privatan: spolja se čvor ne može ni napraviti ni zadržati." },
      { on: ["prog", "id"], w: "c", say: "Program umesto čvora dobija <b>ručku</b>, <code>NodeId</code>. Ona je broj, prepisuje se slobodno i ništa ne drži." },
      { on: ["id", "node"], w: "d", say: "I čvorovi jedan drugog znaju samo po ručkama. Zato među njima sme da bude krug." },
      { on: ["prog", "tree", "id"], w: "e", say: "Ručka sama ne vredi ništa. Za svako čitanje potrebna je i arena: <code>tree.path(id)</code>. Time kompajler i dalje čuva ono najvažnije, da stablo tada postoji." },
    ],
    draw(f) {
      const st = (k) => (f.on.includes(k) ? "active" : "idle"), wi = (k) => (f.w === k ? "active" : "idle");
      return [
        ...box("prog", S.prog, "program", { state: st("prog") }), ...box("tree", S.tree, "Tree", { lines: ["nodes: Vec<Folder>"], state: st("tree") }),
        ...box("id", S.id, "NodeId(u32)", { lines: ["Copy, 4 bajta", "nikoga ne drži"], state: st("id") }), ...box("node", S.node, "Folder", { lines: ["parent: NodeId", "children: brojevi"], state: st("node") }),
        ...wire("a", S.prog, S.tree, { label: "drži", state: wi("a") }), ...wire("b", S.tree, S.node, { state: wi("b") }), mark.text("bn", 398, 130, "drži", { size: 12 }),
        ...wire("c", S.prog, S.id, { state: wi("c") }), mark.text("cn", 118, 130, "pamti", { size: 12 }),
        ...wire("d", S.node, S.id, { label: "pamti", state: wi("d") }),
        mark.text("e", 510, 63, f.w === "e" ? "tree.path(id)" : "", { size: 14, cls: "strong" }),
      ];
    },
  };

  const slotX = (i) => 20 + i * 112;
  const stale = {
    label: "Zastareo broj, bez generacije i sa njom", height: 300,
    frames: () => [
      { names: ["app", "docs", "src"], gen: [0, 0, 0], say: "Tri foldera u dve iste arene. Program je sa strane zapamtio ručku na <code>docs</code>: gore samo broj mesta, a dole i <b>generaciju</b>, koliko puta je to mesto oslobođeno." },
      { names: ["app", "", "src"], gen: [0, 1, 0], on: 1, say: "<code>docs</code> je obrisan. Ostali se ne pomeraju, jer bi im se promenili brojevi, pa u nizu ostaje rupa. Dole se mestu poveća generacija." },
      { names: ["app", "tmp", "src"], gen: [0, 1, 0], on: 1, say: "Nov folder <code>tmp</code> dobija slobodno mesto, da niz ne bi rastao u nedogled. Zapamćena ručka se za to vreme nije promenila." },
      { names: ["app", "tmp", "src"], gen: [0, 1, 0], read: 1, say: "Program gore čita po staroj ručki i dobija <b>tuđ folder</b>. Broj je u granicama niza, pa nema ni greške ni pada: samo pogrešan odgovor." },
      { names: ["app", "tmp", "src"], gen: [0, 1, 0], read: 2, say: "Dole se prvo porede generacije. Ručka kaže 0, a mesto je na 1, pa se vraća <code>None</code>. Zastarela ručka je otkrivena." },
    ],
    draw(f) {
      const m = [];
      [["a", 52, "ručka je samo broj", false], ["b", 182, "ručka je broj i generacija", true]].forEach(([k, y, title, gen]) => {
        m.push(label(`${k}t`, 20, y - 14, title));
        f.names.forEach((n, i) => m.push(...box(`${k}${i}`, { x: slotX(i), y, w: 104, h: 56 }, n || "prazno", { lines: [gen ? `mesto ${i}, gen ${f.gen[i]}` : `mesto ${i}`], size: 14, small: 11, state: i === f.on ? (n ? "found" : "ghost") : f.read && i === 1 && (gen ? f.read === 2 : true) ? "compare" : n ? "idle" : "ghost" })));
        const read = gen ? f.read === 2 : f.read >= 1;
        m.push(...box(`${k}h`, { x: 440, y, w: 130, h: 56 }, "docs", { lines: [gen ? "mesto 1, gen 0" : "mesto 1"], state: read ? "active" : "idle" }));
        if (read) m.push(...box(`${k}r`, { x: 620, y, w: 120, h: 56 }, gen ? "None" : "tmp", { lines: [gen ? "0 nije 1" : "a treba docs"], state: gen ? "found" : "compare" }), ...wire(`${k}w`, { x: 440, y, w: 130, h: 56 }, { x: 620, y, w: 120, h: 56 }, { state: "active" }));
      });
      m.push(label("hl", 440, 22, "zapamćena ručka"), mark.text("ft", 20, 278, f.read === 2 ? "generacija je otkrila zastarelu ručku" : f.read ? "gore: pogrešan folder, bez greške" : f.on == null ? "obe ručke su ispravne" : f.names[1] ? "mesto 1 je ponovo zauzeto" : "mesto 1 je slobodno", { size: 14, cls: "strong" }));
      return m;
    },
  };

  const borrow = {
    label: "Izmena usred čitanja: RefCell i arena", height: 250,
    frames: () => [
      { s: 0, say: "Isti pogrešan posao u oba oblika: petlja prolazi kroz niz, i u njoj se u taj niz dodaje." },
      { s: 1, say: "Levo ga <code>RefCell</code> čuva brojačem pozajmica. <code>borrow()</code> za petlju upiše jedno čitanje koje traje dok traje petlja." },
      { s: 2, say: "U petlji <code>borrow_mut()</code> traži izmenu, a čitanje još traje. Program se <b>preveo</b>, pa greška stiže u radu: prekine se sa ovom porukom." },
      { s: 3, say: "Desno je niz običan, kao <code>nodes</code> u areni. Istu grešku nalazi kompajler, pre prvog pokretanja." },
    ],
    draw(f) {
      const L = { x: 20, w: 345 }, R = { x: 395, w: 345 };
      const m = [label("l", L.x, 26, "Rc<RefCell<Vec>>"), label("r", R.x, 26, "Vec u areni"),
        ...box("l1", { ...L, y: 38, h: 38 }, "for x in node.borrow().iter()", { state: f.s === 1 ? "active" : f.s === 2 ? "seen" : "idle" }),
        ...box("l2", { ...L, y: 84, h: 38 }, "node.borrow_mut().push(*x)", { state: f.s >= 2 ? "compare" : "idle" }),
        ...box("r1", { ...R, y: 38, h: 38 }, "for node in &nodes", { state: f.s === 3 ? "active" : "idle" }),
        ...box("r2", { ...R, y: 84, h: 38 }, "nodes.push(*node)", { state: f.s === 3 ? "compare" : "idle" })];
      if (f.s >= 1) m.push(mark.text("flag", L.x, 148, `aktivnih čitanja: 1`, { size: 13 }));
      if (f.s >= 2) m.push(...box("le", { ...L, y: 164, h: 60 }, "pad u radu", { lines: ["RefCell already borrowed"], state: "compare" }));
      if (f.s >= 3) m.push(...box("re", { ...R, y: 164, h: 60 }, "ne prevodi se", { lines: ["E0502: cannot borrow `nodes` as mutable"], state: "found" }));
      return m;
    },
  };

  LC.start({
    title: "Arena indices instead of Rc<RefCell>", group: "Ownership and borrowing", home: "rust_patterns/index.html", strict: true,
    summary: "Čvorovi sa vezama u oba smera stoje u jednom nizu, a veza je redni broj, pa krug ne zadržava memoriju.",
    input: {
      fields: [{ id: "items", label: "folderi (ime veličina roditelj)", size: 52 }, { id: "pick", label: "putanja do", size: 5 }],
      presets: [
        { label: "Pet foldera", values: { items: "disk 5, app 10 disk, src 20 app, docs 15 app, main 40 src", pick: "main" } },
        { label: "Dva foldera", values: { items: "disk 5, app 10 disk", pick: "app" } },
        { label: "Širok koren", values: { items: "disk 5, app 10 disk, docs 15 disk, tmp 1 disk, src 20 app", pick: "src" } },
        { label: "Sedam foldera", values: { items: "disk 5, app 10 disk, home 8 disk, src 20 app, docs 15 app, pic 30 home, main 40 src", pick: "pic" } },
        { label: "Jedan folder", values: { items: "disk 5", pick: "disk" } },
      ],
      parse({ items, pick }) {
        const list = [];
        for (const part of items.split(",").map((s) => s.trim()).filter(Boolean)) {
          const [name, size, above, ...rest] = part.split(/\s+/);
          if (!/^[a-z]{1,4}$/.test(name)) throw new Error(`„${name}“: ime ima od 1 do 4 mala slova engleske abecede.`);
          if (!/^\d{1,2}$/.test(size ?? "") || rest.length) throw new Error(`„${part}“: treba ime, veličina od 0 do 99 i roditelj.`);
          if (list.some((it) => it.name === name)) throw new Error(`Folder „${name}“ je naveden dva puta.`);
          const parent = above == null ? null : list.findIndex((it) => it.name === above);
          if (list.length && parent == null) throw new Error(`„${name}“ nema roditelja, a koren je već „${list[0].name}“.`);
          if (parent === -1) throw new Error(`Roditelj „${above}“ mora da bude naveden pre foldera „${name}“.`);
          list.push({ name, size: Number(size), parent });
        }
        if (!list.length || list.length > 7) throw new Error("Za prikaz treba od 1 do 7 foldera.");
        if (list.some((_, i) => levelOf(list, i) > 3)) throw new Error("Za prikaz najviše četiri nivoa.");
        if (list.filter((_, i) => !kids(list, i).length).length > 4) throw new Error("Za prikaz najviše četiri foldera bez dece.");
        const at = list.findIndex((it) => it.name === pick.trim());
        if (at < 0) throw new Error(`Folder „${pick}“ nije na spisku.`);
        return { items: list, pick: at };
      },
      random(rnd) {
        const names = ["disk", "app", "src", "docs", "main", "tmp", "pic"], below = (n) => Math.floor(rnd() * n);
        for (;;) {
          const items = Array.from({ length: 1 + below(7) }, (_, i) => ({ name: names[i], size: below(100), parent: i ? below(i) : null }));
          if (items.every((_, i) => levelOf(items, i) < 4) && items.filter((_, i) => !kids(items, i).length).length <= 4) return { items, pick: below(items.length) };
        }
      },
      // Krug namerno ne oslobađa ništa čim ima bar jedne grane, pa se proverava po tom pravilu.
      valid({ items, pick }, answer, scene) {
        const names = [];
        for (let i = pick; i != null; i = items[i].parent) names.unshift(items[i].name);
        let sum = 0;
        for (const it of items) sum += it.size;
        return answer === `${names.join("/")}, zbir ${sum}, ostaje ${scene.id === "krug" && items.length > 1 ? items.length : 0}`;
      },
    },
    scenes: [task, cycle, arena, weak],
    compare,
    deep: {
      title: "Arena indices, dublje",
      figures: { "Problem": borrow, "Rešenje": stale, "Struktura": structure },
      article: [
        ["Problem", `
          <p>Neke strukture nemaju prirodan smer vlasništva: dete i roditelj, dva suseda u grafu, prethodni i sledeći u listi. ${code("Rc")} dozvoli više vlasnika, i time dozvoli krug. ${code("RefCell")} dozvoli izmenu, i time proveru pozajmljivanja odloži do rada programa.</p>
          <p>Krug se vidi u prvoj sceni. Odložena provera je ovde: isti pogrešan posao, jednom sa ${code("RefCell")}, a jednom nad običnim nizom.</p>`],
        ["Rešenje", `
          <p>Jedan niz je vlasnik svega, a veze su brojevi mesta. Cena je da broj može da zastari. Dok se foldere samo dodaje, to je nemoguće: mesto jednom dodeljeno ostaje isto do kraja. Čim postoji brisanje, uz broj ide i <b>generacija</b>:</p>
          <pre><code>struct NodeId { index: u32, generation: u32 }

fn get(&amp;self, id: NodeId) -&gt; Option&lt;&amp;str&gt; {
    let slot = self.slots.get(id.index as usize)?;
    if slot.generation != id.generation {
        return None; // mesto je u međuvremenu promenilo stanara
    }
    slot.name.as_deref()
}</code></pre>
          <p>Ceo oblik, sa spiskom slobodnih mesta, je u testu ${code("stale_index")} u <code>src/lib.rs</code>. Gotovi su paketi <code>slotmap</code> i <code>generational-arena</code> (nije mereno ovde).</p>`],
        ["Analogija", `
          <p>Garderoba u pozorištu. Kaput ne nosi podatak čiji je, niti ga gost drži za rukav: gost ima broj. Brojeva može da se prepiše koliko hoćeš, a kaputi su svi na jednom mestu. Kad se garderoba isprazni, gotovo je. Ako se broj 14 izda drugom gostu, stari listić sa brojem 14 vodi do tuđeg kaputa; zato listići imaju i datum.</p>`],
        ["Struktura", `
          <ul><li><b>Arena</b>: ${code("Tree")}, jedini vlasnik. Nudi ${code("add")}, ${code("path")} i ${code("total")}.</li>
          <li><b>Čvor</b>: ${code("Folder")}, privatan. Veze u njemu su ručke.</li>
          <li><b>Ručka</b>: ${code("NodeId")}, mali ${code("Copy")} tip čije je polje privatno, pa ga izvan modula niko ne može izmisliti.</li>
          <li><b>Vrata</b>: ${code("at")}, jedino mesto gde broj postaje folder.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Veze idu u oba smera ili u krug: graf, stablo sa roditeljem, dvostruko povezana lista.</li>
          <li>Čvorovi nastaju postepeno, a nestaju svi zajedno: stablo jednog dokumenta, graf jednog proračuna.</li>
          <li>Strukturu treba snimiti, uporediti ili predati drugoj niti.</li></ul>
          <p>Ne primenjuje se kad je obično stablo dovoljno (${code("Box")} nadole), kad se čvorovi stalno brišu pojedinačno a ne želiš generacije, niti kad čvor treba da živi duže od strukture iz koje je.</p>`],
        ["Kako se implementira", `
          <ol><li>Napravi ${code("struct NodeId(u32)")} sa privatnim poljem. Ne koristi goli ${code("usize")}.</li>
          <li>Čvorovima zameni svaku vezu ručkom, pa skloni ${code("Rc")}, ${code("Weak")} i ${code("RefCell")}.</li>
          <li>Funkcije nad čvorom postaju metode arene: ${code("path(&node)")} postaje ${code("tree.path(id)")}.</li>
          <li>Kad metoda menja dva čvora, menjaj ih jedan po jedan, kao ${code("add")}. Dve izmenljive reference u isti niz odjednom traže ${concept("split-at-mut", "split_at_mut")}.</li>
          <li>Ako uvodiš brisanje, odmah uvedi i generaciju. ${code("Vec::remove")} ne dolazi u obzir: pomerio bi sve iza, i time promenio značenje svih većih brojeva.</li>
          <li>Ako ima više arena, daj svakoj svoj tip ručke, da ih kompajler razlikuje.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> vlasništvo je očigledno, i nijedan krug među vezama ne može da zadrži memoriju.</li>
          <li><b>Za:</b> nema provera pozajmljivanja u radu, pa nema ni pada zbog njih.</li>
          <li><b>Za:</b> ručka je mala i može da se snimi, uporedi ili pošalje.</li>
          <li><b>Protiv:</b> ispravnost ručke više nije posao kompajlera.</li>
          <li><b>Protiv:</b> sve živi koliko i arena. Obrisan folder bez ponovne upotrebe mesta i dalje zauzima prostor.</li>
          <li><b>Protiv:</b> arena mora da se prosleđuje svakoj funkciji koja čita čvor.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../newtype/index.html"><b>Newtype instead of primitive</b></a>: ${code("NodeId")} je baš to, broj sa svojim značenjem.</li>
          <li><a href="../borrow_not_clone/index.html"><b>Borrow instead of clone</b></a>: i tamo se „borba sa kompajlerom“ rešava pitanjem ko je vlasnik, a ne dodavanjem kopija.</li>
          <li><a href="../../patterns/composite/index.html"><b>Composite</b></a>: stablo gde veza nagore nije potrebna, pa je ${code("Box")} dovoljan.</li>
          <li>Zadaci ${problem("0208_implement_trie", "niz_cvorova", "208")} i ${problem("0146_lru_cache", "lista", "146")}: isti obrazac na delu, sa merenjem. U ${problem("0133_clone_graph", "zadatak", "133")} je graf sa ${code("Rc")}, pa njegovi testovi krugove raskidaju ručno.</li>
          <li>Pojmovi: ${concept("rc-i-refcell", "Rc i RefCell")}, ${concept("weak", "Weak")}, ${concept("drop", "Drop")}, ${concept("graf", "Graf")}.</li><li><a href="../retain_drain/index.html"><b>Retain and drain instead of removing in a loop</b></a>: izbacivanje pomera ostale, pa sačuvani indeksi prestanu da važe.</li><li><a href="../../memory/bump_allocation/index.html"><b>Bump allocation</b></a>: šta se u memoriji dešava kad se delovi izdaju redom iz jednog bloka.</li><li><a href="../../memory/binary_heap_layout/index.html"><b>BinaryHeap in memory</b></a>: indeksi koji se ni ne čuvaju, nego računaju.</li><li><a href="../owned_struct/index.html"><b>Owned struct instead of a lifetime parameter</b></a>: druga vrsta pogleda u polju: ne na suseda, nego na tekst iz kog je struktura nastala.</li><li><a href="../../memory/index_links/index.html"><b>Indices instead of pointers</b></a>: ista mesta u nizu zbog veličine čvora, sa merenjem.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/rc/index.html" target="_blank" rel="noopener">std::rc</a> opisuje krug i stablo sa slabom vezom ka roditelju, a <a href="https://doc.rust-lang.org/book/ch15-06-reference-cycles.html" target="_blank" rel="noopener">Reference Cycles Can Leak Memory</a> isti primer korak po korak.</p>`],
      ],
    },
  });
})();
