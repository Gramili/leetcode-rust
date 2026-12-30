// Maximum XOR of Two Numbers in an Array: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t, scene) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? `#${scene}` : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 7, MAX_V = 63;

  // ---------- račun ----------
  const length = (x) => (x ? 32 - Math.clz32(x) : 0);
  /** Broj kolona na slici; pravi kod uvek računa sa 31 mestom. */
  const width = (a) => Math.max(3, length(Math.max(...a)));
  const digits = (x, w) => range(w).map((i) => (x >> (w - 1 - i)) & 1);
  const text = (x, w) => (w ? digits(x, w).join("") : "");
  /** Najbolji par mesta, po definiciji: [prvo, drugo, XOR]. Za jedan broj je to on sam sa sobom. */
  const BEST = (a) => {
    let best = [0, 0, 0];
    a.forEach((x, i) => a.forEach((y, j) => { if (i < j && (x ^ y) > best[2]) best = [i, j, x ^ y]; }));
    return best;
  };
  const differ = (a) => a.reduce((all, x) => all | (x ^ a[0]), 0);

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const note = (y, t) => mark.text("note", W / 2, y, t, { anchor: "middle", cls: "strong", size: 16 });
  const CW = 36, RH = 38, X0 = 96, Y0 = 62;
  /** Red bitova od mesta x. `look(i)` daje stanje i-tog polja sleva; null u `list` je prazno mesto. */
  const bitRow = (key, x, y, list, look = () => "idle") => list.map((b, i) => mark.cell(key + i, x + i * CW, y, CW - 4, 30, b == null ? "" : b, { size: 16, state: b == null ? "ghost" : look(i) }));
  /** Svi brojevi jedan ispod drugog. `order` su mesta u nizu redom kojim se crtaju, a `look(i)` stanje reda. */
  function table(a, look, bitLook = () => null, order = range(a.length)) {
    const w = width(a), m = range(w).map((i) => label("wt" + i, X0 + i * CW + 16, Y0 - 12, 1 << (w - 1 - i), { anchor: "middle", size: 12 }));
    order.forEach((i, r) => {
      const y = Y0 + r * RH, state = look(i);
      m.push(mark.cell("v" + i, 24, y, 54, 30, a[i], { size: 17, state }), ...bitRow(`b${i}_`, X0, y, digits(a[i], w), (c) => bitLook(i, c) ?? state));
    });
    return m;
  }
  const RX = 392;
  /** Dva broja i njihov XOR, desno od tabele. */
  function duel(a, i, j, state) {
    const w = width(a), x = RX + 64, same = i === j, m = [];
    [[a[i], "a"], [a[j], "b"], [a[i] ^ a[j], "xor"]].forEach(([v, name], r) => {
      const y = 92 + r * 46, res = name === "xor";
      m.push(mark.cell("d" + name, RX, y, 54, 30, v, { size: 17, state: res ? state : same || r === 0 ? "active" : "compare" }), ...bitRow(`d${name}_`, x, y, digits(v, w), (c) => (res ? (digits(v, w)[c] ? state : "seen") : digits(a[i] ^ a[j], w)[c] ? (r ? "compare" : "active") : "seen")));
    });
    m.push(label("dl", RX, 78, same ? "broj sa samim sobom" : "dva broja, pa njihov XOR"));
    return m;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Par koji se najviše razlikuje u bitovima", height: 350,
    lead: "Dat je niz nenegativnih brojeva. Vrati najveći <b>XOR</b> koji daju neka dva od njih. Dodatno pitanje traži vreme bolje od kvadratnog.",
    frames({ a }) {
      const w = width(a), [i, j, best] = BEST(a), f = [], order = range(a.length).sort((p, q) => a[q] - a[p]);
      f.push({ note: "kolone su težine bitova", say: `Brojevi su zapisani u ${concept("binarni-zapis", "binarnom zapisu")}, jedan ispod drugog. XOR upoređuje dva broja mesto po mesto: gde se razlikuju, rezultat ima 1, a gde su isti, 0.` });
      if (a.length > 1) f.push({ pair: [order[0], order[1]], note: "dva najveća broja", say: `Prva ideja je uzeti dva najveća: ${a[order[0]]} i ${a[order[1]]}. XOR je ${a[order[0]] ^ a[order[1]]}. ${(a[order[0]] ^ a[order[1]]) < best ? "To nije najbolje. Veliki brojevi obično <b>isto počinju</b>, a ono što im je zajedničko XOR poništi." : "Ovde je to slučajno i najbolje, ali veličina brojeva o tome ne odlučuje."}` });
      else f.push({ pair: [0, 0], note: "jedan broj", say: `Broj je samo jedan. Zadatak dozvoljava da se uzme par od istog mesta, a broj sa samim sobom se ni u čemu ne razlikuje.` });
      f.push({ rule: true, note: `${1 << (w - 1)} je više od ${(1 << (w - 1)) - 1}`, say: `Zašto se odlučuje od najvišeg bita: jedinica na mestu težine ${1 << (w - 1)} vredi više nego <b>jedinice na svim nižim mestima zajedno</b>, a to je ${(1 << (w - 1)) - 1}. Ako neki par može da dobije jedinicu na višem mestu, nijedan par bez nje ga ne stiže, ma kakvi bili ostali bitovi.` });
      const d = length(differ(a));
      if (d) f.push({ group: d - 1, note: `podela na mestu težine ${1 << (d - 1)}`, say: `Prva odluka na ovom nizu: na mestu težine ${1 << (d - 1)} neki brojevi imaju 1, a neki 0${d < w ? ". Iznad njega su svi isti" : ""}. Najbolji par zato ima <b>po jedan broj iz svake grupe</b>. Ista odluka se zatim ponavlja za sledeće mesto, ali samo među parovima koji su preostali.` });
      f.push({ pair: [i, j], win: true, note: `najveći XOR je ${best}`, answer: [best], say: best ? `Najbolji par je ${a[i]} i ${a[j]}: XOR je <b>${best}</b>.${Math.max(a[i], a[j]) < Math.max(...a) ? ` Najveći broj u nizu, ${Math.max(...a)}, nije u njemu.` : ""}` : `Nikoja dva broja se ne razlikuju, pa je najveći XOR <b>0</b>.` });
      return f;
    },
    draw(f, { a }) {
      const w = width(a), m = table(a, (i) => (f.group != null ? ((a[i] >> f.group) & 1 ? "active" : "compare") : !f.pair ? "idle" : !f.pair.includes(i) ? "dim" : f.win ? "found" : i === f.pair[0] ? "active" : "compare"), (i, c) => (f.group != null && c !== w - 1 - f.group ? "seen" : null));
      if (f.pair) m.push(...duel(a, ...f.pair, f.win ? "found" : "active"));
      if (f.rule) m.push(label("r1", RX, 82, "samo najviši bit"), ...bitRow("ra", RX, 92, digits(1 << (w - 1), w), (c) => (c ? "seen" : "found")), mark.text("rs", RX + w * CW + 12, 113, `= ${1 << (w - 1)}`, { size: 17, cls: "strong" }), label("r2", RX, 162, "svi niži bitovi"), ...bitRow("rb", RX, 172, digits((1 << (w - 1)) - 1, w), (c) => (c ? "compare" : "seen")), mark.text("rt", RX + w * CW + 12, 193, `= ${(1 << (w - 1)) - 1}`, { size: 17, cls: "strong" }));
      return [...m, note(340, f.note)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za niz ${code("[3, 10, 5, 25, 2, 8]")} odgovor je 28: to je ${code("5 ^ 25")}, jer je ${code("00101 ^ 11001 = 11100")}. Traži se samo vrednost, a ne i koji je to par. ${concept("xor", "XOR")} dva broja je mera toga koliko se razlikuju, i to tako da razlika na višem mestu vredi više.</p>`],
      ["Zašto sme pohlepno, od najvišeg bita", `
        <p>Neka je b mesto o kom se odlučuje, a viši bitovi odgovora su već poznati. Jedinica na mestu b vredi 2<sup>b</sup>. Sva niža mesta zajedno vrede najviše 2<sup>b−1</sup> + … + 2 + 1 = 2<sup>b</sup> − 1. Zato svaki par sa jedinicom na mestu b daje više od svakog para sa istim višim bitovima i nulom na tom mestu.</p>
        <p>Dakle: ako <b>bar jedan</b> preostali par može da dobije jedinicu, odgovor je sigurno ima, i svi ostali parovi otpadaju. Ako ne može nijedan, u odgovoru je tu nula i niko ne otpada. Odluka se nikad ne poništava, i to je ceo ${concept("pohlepni-izbor", "pohlepni izbor")}. Sva tri brža rešenja rade baš ovo, a razlikuju se samo u tome kako saznaju da li takav par postoji.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Niz ima od 1 do 200.000 brojeva.</li><li>Brojevi su od 0 do 2<sup>31</sup> − 1. Najviši bit tipa <code>i32</code>, onaj za znak, je zato uvek nula, i računa se sa mestima od 30 do 0.</li></ul>
        <p>Tekst i ograničenja su napisani po sećanju. Starija verzija zadatka je dozvoljavala do 20.000 brojeva.</p>`],
      ["Zamke", `
        <ul><li><b>Jedan broj</b>, ili svi jednaki: odgovor je 0.</li>
        <li><b>Brojevi koji počinju nulama.</b> Broj 5 i broj 25 moraju da se poravnaju po težini: 00101 i 11001. Stablo napravljeno od zapisa bez vodećih nula bi uporedilo pogrešna mesta.</li>
        <li><b>Najveći broj ne mora da bude u najboljem paru.</b> Za ${code("[12, 8, 7]")} je najbolje ${code("8 ^ 7 = 15")}.</li></ul>`],
      ["Četiri rešenja", `
        <ol><li>Svi parovi.</li><li>Stablo bitova: za svaki broj se silazi tamo gde je suprotan bit.</li><li>Skup početaka: odgovor se gradi bit po bit.</li><li>Uređen niz: isto stablo, ali bez ijednog čvora.</li></ol>`],
    ],
  };

  // ---------- 1. svi parovi ----------
  const brute = {
    id: "svi_parovi", tab: "1. Svi parovi", name: "Svi parovi", file: "brute_force", technique: ["Brute force"], title: "Svaki sa svakim, jedna naredba po paru", height: 350,
    time: "O(n²)", space: "O(1)",
    lead: "Dve petlje prođu kroz sve parove, a pamti se samo najveći XOR do sada.",
    pro: "Ne zauzima memoriju, i do stotinak brojeva je najbrže od svih", con: "Za 200.000 brojeva je to dvadeset milijardi parova",
    why: [["Prednost", "Procesor u jednom potezu obradi više parova, pa je za kratke nizove teško brže."], ["Mana", "O paru se ne zna ništa dok se ne izračuna, pa se nijedan ne preskače."]],
    frames({ a }) {
      const n = a.length, f = [];
      let best = 0, count = 0, told = false;
      f.push({ best, count, hl: ["let mut best = 0;"], say: `Najveći XOR kreće od 0. ${n === 1 ? "Broj je jedan, pa unutrašnja petlja nema šta da uradi." : "To je i odgovor kad se nikoja dva broja ne razlikuju."}` });
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const x = a[i] ^ a[j], better = x > best;
        count++;
        if (better) best = x;
        const first = count === 1 ? ` Par se gleda samo jednom, jer je ${code("a ^ b")} isto što i ${code("b ^ a")}.` : j === i + 1 && !told ? (told = true, ` Broj ${a[0]} je upoređen sa svima, pa dalje kreće od sledećeg.`) : "";
        f.push({ best, count, pair: [i, j], better, hl: ["best = best.max(a ^ b);"], say: `${a[i]} i ${a[j]} daju ${x}${better ? ", najviše do sada" : x === best ? ", koliko i najbolji do sada" : `, manje od ${best}`}.${first}` });
      }
      const [i, j] = BEST(a);
      f.push({ best, count, pair: [i, j], win: true, answer: [best], hl: ["pub fn find_maximum_xor"], say: `Odgovor je <b>${best}</b>, posle ${count} ${plural(count, "para", "para", "parova")}. Za dvostruko više brojeva parova bi bilo oko četiri puta više.` });
      return f;
    },
    draw(f, { a }) {
      return [...table(a, (i) => (!f.pair ? "idle" : !f.pair.includes(i) ? (f.win ? "dim" : "idle") : f.win ? "found" : i === f.pair[0] ? "active" : "compare")),
        ...(f.pair ? duel(a, ...f.pair, f.win || f.better ? "found" : "active") : []), note(340, `parova: ${f.count}, najveći XOR: ${f.best}`)];
    },
    article: [
      ["Ideja", `<p>Najbolji par je jedan od n · (n − 1) / 2 parova. Kad se probaju svi, ne može da se propusti. Vidi ${concept("gruba-sila", "Gruba sila")}.</p>`],
      ["Zašto početna nula ne kvari odgovor", `<p>Nula je XOR broja sa samim sobom, a zadatak takav par dozvoljava. Zato je ona uvek stvarno postignuta vrednost, i za jedan broj je baš ona odgovor.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b>: za 1.000 brojeva pola miliona parova, za 200.000 dvadeset milijardi. <b>Memorija, O(1)</b>.</p>`],
      ["Zašto je za kratke nizove najbrže", `<p>Unutrašnja petlja nema grananja koje zavisi od podataka: XOR, pa veći od dva broja. Prevodilac od toga napravi naredbe koje obrađuju po četiri broja odjednom. Ostala rešenja za svaki broj rade tridesetak koraka i zauzimaju memoriju, i to se isplati tek kad je brojeva više.</p>`],
      ["Detalji u Rustu", `<ul><li><code>&amp;nums[i + 1..]</code> je ${concept("isecak", "isečak")} iza tekućeg broja. Za poslednji broj je prazan, i to je dozvoljeno.</li><li><code>max</code> umesto <code>if</code> ostavlja prevodiocu slobodu da ne pravi skok.</li></ul>`],
    ],
  };

  // ---------- 2. stablo bitova ----------
  /** Celo stablo za niz; čvor je početak zapisa, pa mu je id sam taj početak. Mesta se računaju jednom, za gotovo stablo. */
  function grow(a) {
    const w = width(a), root = { id: "r", val: "", children: [] }, all = new Map([["r", root]]);
    for (const x of [...a].sort((p, q) => p - q)) {
      let at = root;
      for (const b of digits(x, w)) {
        const id = at.id + b;
        if (!all.has(id)) { const n = { id, val: b, children: [] }; all.set(id, n); at.children.push(n); }
        at = all.get(id);
      }
    }
    return { w, root, all };
  }
  const path = (x, w) => ["r", ...range(w).map((i) => "r" + text(x, w).slice(0, i + 1))];
  const trie = {
    id: "stablo", tab: "2. Stablo bitova", name: "Stablo bitova", file: "bit_trie", technique: ["Trie", "Greedy"], title: "Siđi tamo gde je suprotan bit", height: 400,
    time: "O(n · w)", space: "O(n · w)",
    lead: "Svaki broj je put od korena do dna, bit po bit od najvišeg. Zatim se za svaki broj traži najbolji par: na svakom nivou se ide u granu <b>suprotnog</b> bita kad god ona postoji.",
    pro: "Za svaki broj daje i njegov najbolji par, i radi kad brojevi stižu jedan po jedan", con: "Milioni čvorova razbacanih po memoriji; na dugačkom slučajnom nizu najsporije od tri brža",
    why: [["Prednost", "Jedno pitanje košta 31 korak, ma koliko brojeva bilo u stablu, a nov broj sme da se doda između dva pitanja."], ["Mana", "Za 200.000 slučajnih brojeva stablo ima oko tri miliona čvorova, a svaki korak naniže je čitanje sa drugog mesta u memoriji."]],
    frames({ a }) {
      const { w } = grow(a), f = [], made = new Set(["r"]);
      let best = 0, told = false;
      f.push({ shown: 0, best, title: "prazno stablo", hl: ["let mut nodes = vec![[0_u32; 2]];"], say: `Na početku postoji samo koren. Kod za svaki broj prolazi svih 31 mesta. Ovde su svi brojevi manji od ${1 << w}, pa bi prvih ${31 - w} nivoa bio <b>jedan lanac nula</b>, isti za sve. Na slici je izostavljen.` });
      a.forEach((x, i) => {
        const ids = path(x, w), fresh = ids.filter((id) => !made.has(id));
        fresh.forEach((id) => made.add(id));
        const old = w - fresh.length;
        f.push({ shown: i + 1, best, title: `upis ${i + 1}. broja: ${x}`, bits: digits(x, w).map((b) => b), look: Object.fromEntries(ids.map((id) => [id, fresh.includes(id) ? "active" : "seen"])), hl: fresh.length ? ["nodes.push([0; 2]);"] : ["if nodes[at][side] == 0"], say: !fresh.length ? `${x} je već u stablu. Ceo put postoji, pa ne nastaje nijedan čvor.` : i === 0 ? `${x} je ${code(text(x, w))}. Od korena se ide bit po bit, i za svaki nastaje čvor. Vodeće nule se <b>ne izostavljaju</b>: isti nivo mora da znači istu težinu za sve brojeve.` : `${x} je ${code(text(x, w))}. ${old ? `Početak ${code(text(x, w).slice(0, old))} već postoji, pa ${plural(fresh.length, "nastaje", "nastaju", "nastaje")} ${fresh.length} ${plural(fresh.length, "čvor", "čvora", "čvorova")}.` : "Već prvi bit je drugačiji, pa ceo put nastaje iznova."}` });
      });
      a.forEach((x, i) => {
        let at = "r", value = 0;
        const own = digits(x, w), look = { r: "seen" }, got = [], forced = [];
        own.forEach((b, d) => {
          const weight = 1 << (w - 1 - d), want = at + (1 - b), ok = made.has(want);
          at = ok ? want : at + b;
          got.push(ok ? 1 : 0);
          if (ok) value |= weight; else forced.push(weight);
          look[at] = ok ? "found" : "compare";
          if (i === 0) f.push({ shown: a.length, best, title: `par za ${i + 1}. broj: ${x}`, bits: own, xor: [...got], look: { ...look }, hl: ok ? ["value |= 1 << bit;"] : ["let opposite = nodes[at][1 - side];"], say: ok ? `Na mestu težine ${weight} broj ${x} ima ${b}, pa se traži grana ${1 - b}. ${d === 0 ? "Postoji: <b>neki</b> broj se tu razlikuje, i XOR dobija 1. Brojevi sa istim bitom su time ispali iz igre za ovaj broj." : `Postoji, i XOR dobija još ${weight}.`}` : `Na mestu težine ${weight} treba grana ${1 - b}, a nje ovde nema. Mora se u granu ${b}, i XOR na tom mestu ima 0.${told ? "" : (told = true, " Ta grana sigurno postoji, jer svaki čvor iznad dna vodi do bar jednog broja.")}` });
        });
        const better = value > best;
        best = Math.max(best, value);
        const mate = parseInt(at.slice(1), 2), last = { shown: a.length, best, title: `par za ${i + 1}. broj: ${x}`, bits: own, xor: got, look, end: at, hl: ["best = best.max(value);"] };
        f.push({ ...last, say: `${i === 0 ? `Dno je broj ${mate}, i to je <b>najbolji mogući par za ${x}</b>: XOR je ${value}.` : `Za ${x} se silazi do ${mate}, i XOR je ${value}.${forced.length && i < 3 ? ` Suprotne grane nije bilo na ${plural(forced.length, "mestu", "mestima", "mestima")} težine ${forced.join(", ")}.` : ""}`}${better ? (i ? " Najviše do sada." : "") : i ? ` Najveći ostaje ${best}.` : ""}` });
      });
      const [i, j, x] = BEST(a);
      f.push({ shown: a.length, best, title: "odgovor", win: true, look: Object.fromEntries([...path(a[i], w), ...path(a[j], w)].map((id) => [id, "found"])), xor: digits(x, w), answer: [best], hl: ["pub fn find_maximum_xor"], say: `Odgovor je <b>${best}</b>. ${best ? `Do njega se došlo dvaput, jednom od ${a[i]} i jednom od ${a[j]}.` : "Nijedan broj nije našao granu suprotnog bita."} Stablo ima ${made.size} ${plural(made.size, "čvor", "čvora", "čvorova")}, a svako traženje je prešlo ${w} ${plural(w, "nivo", "nivoa", "nivoa")}.` });
      return f;
    },
    draw(f, { a }) {
      const { w, root } = grow(a), on = new Set(["r"]);
      a.slice(0, f.shown).forEach((x) => path(x, w).forEach((id) => on.add(id)));
      const spots = LC.nary.place(root, { x: 500, y: 34, width: 400, dx: 64, dy: 50 }), m = [], S = 28, nodes = [];
      for (const { node, x, y, parent } of spots.values()) {
        if (!on.has(node.id)) continue;
        const p = spots.get(parent), state = f.look?.[node.id] ?? "idle";
        if (p) { const t = Math.atan2(y - p.y, x - p.x), r = S / 2 + 1; m.push(mark.link("e" + node.id, p.x + r * Math.cos(t), p.y + r * Math.sin(t), x - r * Math.cos(t), y - r * Math.sin(t), { state: state === "idle" ? "idle" : state })); }
        nodes.push(mark.cell("n" + node.id, x - S / 2, y - S / 2, S, S, node.val, { round: true, size: 14, state, ...(node.id.length === w + 1 ? { sub: parseInt(node.id.slice(1), 2) } : {}) }));
      }
      const L = 20;
      m.push(...nodes, mark.text("ti", L, 40, f.title, { cls: "strong", size: 18 }));
      if (f.bits) m.push(label("bl", L, 76, "bitovi broja"), ...bitRow("q", L, 84, f.bits, (c) => (f.xor && c === f.xor.length - 1 && !f.end ? "active" : "seen")));
      if (f.xor) m.push(label("xl", L, 146, "XOR do sada"), ...bitRow("x", L, 154, range(w).map((i) => f.xor[i] ?? null), (c) => (f.xor[c] ? "found" : "compare")));
      m.push(label("be", L, 222, "najveći XOR"), mark.cell("best", L, 230, 72, 34, f.best, { size: 18, state: f.win ? "found" : "idle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>${concept("trie", "Trie")} je stablo u kom reči sa istim početkom dele put. Ovde su „reči“ brojevi, a „slova“ bitovi, od najvišeg ka najnižem. Svaki čvor zato ima najviše dvoje dece, a svi putevi su iste dužine. Isto stablo za slova je u zadatku ${problem("0208", "implement_trie", "208", "niz_cvorova")}.</p>
        <p>Za jedan broj x najbolji par se nađe jednim silaskom: na svakom nivou se traži bit suprotan bitu broja x.</p>`],
      ["Zašto je tačno", `
        <p>Čvor do kog se stiglo predstavlja sve brojeve sa tim početkom, dakle sve koji sa x daju iste, najbolje moguće više bitove. Ako ima dete sa suprotnim bitom, jedinica se može dobiti, i po pravilu sa prve scene se <b>mora</b> uzeti. Ako nema, svi preostali brojevi na tom mestu imaju isti bit kao x, i tu je nula ma koga izabrali.</p>
        <p>Silazak ne može da zapne. Čvor nastaje samo dok se upisuje ceo broj, pa od svakog čvora iznad dna put vodi dalje.</p>`],
      ["Čvorovi u jednom nizu", `
        <p>Čvor je par rednih brojeva, ${code("[u32; 2]")}, dakle 8 bajtova. Svi su u jednom ${concept("vec", "Vec")}, pa nema posebnog zahteva za memoriju za svaki čvor. Sa ${code("Option<Box<…>>")} bi čvor bio dvostruko veći, i svaki bi se posebno zauzimao i oslobađao.</p>
        <p>Oznaka kraja reči, bez koje stablo slova ne radi, ovde nije potrebna: svi brojevi imaju 31 bit, pa se nijedan ne završava usred puta drugog.</p>`],
      ["Brojevi koji počinju nulama", `
        <p>Vodeće nule se upisuju kao i svi ostali bitovi. Tako je svaki nivo ista težina. Cena je vidljiva kad su svi brojevi mali: za brojeve do 1023 je prvih 21 nivoa jedan lanac, i svaki upis i svako traženje ga prelaze celog.</p>`],
      ["Složenost", `
        <p>w je broj bitova, ovde 31. <b>Vreme, O(n · w)</b>: dva prolaza, po 31 korak za svaki broj. <b>Memorija, O(n · w)</b> u najgorem slučaju. Vrh stabla je zajednički, pa slučajnih 200.000 brojeva ima oko 3 miliona čvorova umesto 6, a to je 24 MB. Toliko ne staje u brzu memoriju procesora, i zato vreme po broju raste sa dužinom niza.</p>`],
      ["Kada ipak uzeti baš ovo", `
        <ul><li>Brojevi <b>stižu jedan po jedan</b>, a pitanje se postavlja usput.</li><li>Treba najbolji par <b>za svaki broj</b>, a ne samo jedan najveći XOR.</li><li>Brojevi se i brišu: u čvoru se tada vodi koliko brojeva kroz njega prolazi.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>x &gt;&gt; bit &amp; 1</code>: pomeranje ima prednost nad <code>&amp;</code>, pa zagrade nisu potrebne. Vidi ${concept("pomeranje-bitova", "pomeranje bitova")}.</li><li>Dužina niza se pročita pre <code>push</code>, jer je to redni broj čvora koji tek nastaje.</li></ul>`],
    ],
  };

  // ---------- 3. skup početaka ----------
  const known = (answer, bit, w) => range(w).map((i) => (w - 1 - i >= bit ? (answer >> (w - 1 - i - bit)) & 1 : null));
  const prefixes = {
    id: "skup_pocetaka", tab: "3. Skup početaka", name: "Skup početaka", file: "prefix_set", technique: ["Greedy", "Complement lookup", "Hash table"], title: "Probaj jedinicu, pa traži par koji je daje", height: 370,
    time: "O(n · w)", space: "O(n)",
    lead: "Odgovor se gradi od najvišeg bita. Za svako mesto se pretpostavi jedinica, a zatim se u skupu početaka traže dva čiji je XOR baš to.",
    pro: "Čim nađe par prelazi na sledeći bit, pa je na nekim ulazima daleko najbrže", con: "Svaka nula u odgovoru košta prolaz kroz ceo niz, sa dve heš operacije po broju",
    why: [["Prednost", "Kad skoro svaki bit odgovora može da bude 1, po bitu se pročita samo mali deo niza."], ["Mana", "Vreme zavisi od odgovora: kad je u njemu svaki drugi bit nula, u merenju je sporije i od stabla."]],
    frames({ a }) {
      const w = width(a), top = length(differ(a)), f = [];
      let answer = 0, toldYes = false, toldNo = false;
      f.push({ bit: top, answer, start: true, hl: ["let differ = nums.iter().fold(0, |all, x| all | (x ^ nums[0]));"], say: top ? `Prvo se nađe najviše mesto na kom se neki broj razlikuje od prvog. To je mesto težine ${1 << (top - 1)}. ${top < w ? "Iznad njega svi brojevi imaju isti bit, pa je u odgovoru tu 0." : "Iznad njega svi brojevi imaju nule."} Ta mesta ne moraju ni da se probaju.` : "Nijedan broj se ne razlikuje od prvog. Nema mesta koje bi moglo da bude 1, pa se petlja ne izvrši nijednom." });
      for (let bit = top - 1; bit >= 0; bit--) {
        const wanted = (answer << 1) | 1, seen = [], weight = 1 << bit;
        let hit = null;
        for (let i = 0; i < a.length && !hit; i++) {
          const s = a[i] >> bit;
          if (!seen.includes(s)) seen.push(s);
          if (seen.includes(s ^ wanted)) hit = [a.findIndex((x) => x >> bit === (s ^ wanted)), i];
        }
        const L = top - bit, cut = (x) => text(x, w - bit);
        f.push({ bit, answer, wanted, seen: [], hl: ["let wanted = answer << 1 | 1;"], say: L === 1 ? `Mesto težine ${weight}: proba se jedinica. Od svakog broja ostaje samo početak do tog mesta, a niži bitovi se ne gledaju.` : L === 2 ? `Mesto težine ${weight}. Viši bitovi odgovora su sigurni, i proba je isti taj početak sa <b>jedinicom</b> na kraju. Počeci brojeva su sada za jedan bit duži.` : `Mesto težine ${weight}: proba je ${code(text(wanted, L))}, a skup se prazni i puni dužim počecima.` });
        const all = hit ? hit[1] + 1 : a.length;
        f.push({ bit, answer: hit ? wanted : answer << 1, wanted, seen, hit, read: all, settled: true, hl: [hit ? "seen.contains(&(start ^ wanted))" : "answer = answer << 1 | i32::from(possible);"], say: hit ? `Kod broja ${a[hit[1]]} početak je ${code(cut(a[hit[1]] >> bit))}. Da bi XOR bio ${code(cut(wanted))}, drugi mora da bude ${code(cut((a[hit[1]] >> bit) ^ wanted))}, a on je već u skupu, od broja ${a[hit[0]]}. <b>Bit je 1</b>.${toldYes ? "" : (toldYes = true, all < a.length ? " Ostatak niza se i ne čita: dovoljno je da takav par postoji." : " Koji je to par, ne pamti se: na nižim bitovima može da bude i drugi.")}` : `Pročitan je ceo niz, i nijedan početak u skupu nema svoj par. <b>Bit je 0</b>.${toldNo ? "" : (toldNo = true, " Ovo je skup slučaj: da para nema, zna se tek na kraju niza.")}` });
        answer = hit ? wanted : answer << 1;
      }
      const [i, j, best] = BEST(a);
      f.push({ bit: 0, answer, win: [i, j], done: true, answerShown: true, hl: ["pub fn find_maximum_xor"], say: `Odgovor je <b>${best}</b>. ${best ? `Daju ga ${a[i]} i ${a[j]}, ali kod to ne zna: on zna samo da takav par postoji.` : "Svi brojevi su isti."}` });
      f.at(-1).answer = [answer]; f.at(-1).value = answer;
      return f;
    },
    draw(f, { a }) {
      const w = width(a), value = f.done ? f.value : f.answer, m = table(a, (i) => (f.done ? (f.win.includes(i) ? "found" : "dim") : f.hit?.includes(i) ? "found" : f.settled && i >= f.read ? "dim" : "idle"), (i, c) => (f.done ? null : f.start ? (c < w - f.bit ? "seen" : null) : c > w - 1 - f.bit ? "ghost" : f.settled ? null : "active"));
      m.push(label("al", RX, 50, f.start ? "odgovor, sa sigurnim nulama" : "odgovor do sada"), ...bitRow("an", RX, 62, f.start ? known(0, f.bit, w) : f.settled || f.done ? known(value, f.bit, w) : known(f.answer, f.bit + 1, w), (c) => (f.done ? "found" : f.settled && c === w - 1 - f.bit ? (f.hit ? "found" : "compare") : "seen")));
      if (f.wanted != null) {
        m.push(label("wl", RX, 124, "proba: jedinica na ovom mestu"), ...bitRow("wa", RX, 136, known(f.wanted, f.bit, w), (c) => (c === w - 1 - f.bit ? "active" : "seen")));
        m.push(label("sl", RX, 200, f.settled ? "skup početaka, dokle je pročitano" : "skup početaka je prazan"));
        const cw = (w - f.bit) * 9 + 18, per = Math.floor(340 / (cw + 6)), pair = f.hit?.map((i) => a[i] >> f.bit) ?? [];
        f.seen.forEach((s, i) => m.push(mark.cell("s" + s, RX + (i % per) * (cw + 6), 212 + Math.floor(i / per) * 34, cw, 28, text(s, w - f.bit), { size: 14, state: pair.includes(s) ? "found" : "seen" })));
      }
      const t = f.done ? `odgovor: ${f.value}` : f.start ? (f.bit ? `probaju se mesta od ${1 << (f.bit - 1)} naniže` : "nema šta da se proba") : f.settled ? `mesto težine ${1 << f.bit}: ${f.hit ? 1 : 0}, pročitano brojeva: ${f.read}` : `mesto težine ${1 << f.bit}: može li 1?`;
      return [...m, note(358, t)];
    },
    article: [
      ["Ideja", `
        <p>Umesto da se za svaki broj traži najbolji par, pita se odmah za odgovor: može li na ovom mestu da stoji jedinica? Viši bitovi su već utvrđeni, pa je proba jedan određen broj, ${code("wanted")}. Treba saznati da li postoje dva početka čiji je XOR baš on.</p>`],
      ["Zašto je dovoljno jedno pitanje skupu", `
        <p>XOR se sam poništava: iz ${code("p ^ q = wanted")} sledi ${code("q = p ^ wanted")}. Za svaki početak p se zato tačno zna koji mu q treba. To je ${concept("trazenje-dopune", "traženje dopune")}, isto kao u zadatku ${problem("0001", "two_sum", "1")}, samo je tamo dopuna razlika, a ovde XOR. Istu osobinu koristi i zadatak ${problem("0136", "single_number", "136", "xor")}.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog koraka je ${code("answer")} najveći XOR koji mogu da daju počeci do prethodnog mesta. Ako postoji par za ${code("wanted")}, on je najveći i sa jednim bitom više, jer su viši bitovi isti, a poslednji je 1. Ako ne postoji, par koji daje ${code("answer")} na novom mestu ima nulu. Na poslednjem mestu su počeci celi brojevi.</p>
        <p>Par koji je dao jedinicu na višem mestu <b>ne mora</b> da bude onaj koji će je dati na nižem. Zato se ne pamti.</p>`],
      ["Kada je brzo, a kada ne", `
        <p>Čim se par nađe, ${code("any")} staje. Kod mnogo slučajnih brojeva se par za više bitove nađe posle malog dela niza. Ako uz svaki broj postoji i njegov dopunski, tako je do poslednjeg bita, i ovo rešenje je tada daleko ispred svih.</p>
        <p>Nula u odgovoru znači da para nema, a to se sazna tek kad se pročita sve. Kad brojevi, na primer, imaju nulu na svakom drugom mestu, i odgovor je ima, pa se ceo niz prolazi petnaestak puta.</p>`],
      ["Brojevi koji počinju nulama", `
        <p>Bez prvog reda bi i svako vodeće mesto bilo takva nula: za brojeve do 1023 to su 21 uzaludan prolaz. Pošto se zna najviše mesto na kom se išta razlikuje, kreće se od njega. Isto pomaže i kad svi brojevi dele neki drugi dugačak početak.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · w)</b> u proseku za ${concept("hes-tabela", "heš tabelu")}: najviše 31 prolaz. <b>Memorija, O(n)</b>: jedan skup, koji se prazni i koristi ponovo.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("fold", "fold")} sakupi sve razlike jednim prolazom, a ${concept("leading-zeros-i-ilog2", "leading_zeros")} kaže gde je najviša. Za nulu vraća 32, pa je opseg prazan i ne treba poseban slučaj.</li>
        <li><code>seen.clear()</code> zadržava zauzetu memoriju, pa se tabela ne pravi za svaki bit.</li>
        <li>${concept("any-i-all", "any")} ovde ima i sporedan posao: usput puni skup. To je dozvoljeno, jer redosled i mesto prekida nisu slučajni.</li></ul>`],
    ],
  };

  // ---------- 4. uređen niz ----------
  const sorted = {
    id: "uredjen_niz", tab: "4. Uređen niz", name: "Uređen niz", file: "sorted_halves", best: true, technique: ["Sorting", "Greedy", "Binary search"], title: "Stablo bez čvorova: grana je isečak niza", height: 370,
    time: "O(n log n + n · w)", space: "O(n)",
    lead: "U uređenom nizu brojevi sa istim početkom stoje jedan do drugog, i to prvo oni kojima sledi 0, pa oni kojima sledi 1. Zato grana stabla ne mora da se pravi: ona je isečak, a granicu u njemu nalazi binarna pretraga.",
    pro: "Na dugačkom nizu najlakši najgori slučaj, malo memorije, i nema heš funkcije", con: "Sortiranje se plati uvek, i kad bi se odgovor video iz početka niza",
    why: [["Zašto je izabrano", "Za 200.000 brojeva mu najteži izmeren raspored traje nekoliko puta kraće nego stablu i skupu njihov najteži."], ["Ključ", "Čim jedan par isečaka da jedinicu, svi parovi koji je ne daju otpadaju zajedno."]],
    frames({ a }) {
      const w = width(a), n = a.length, order = range(n).sort((p, q) => a[p] - a[q] || p - q), v = order.map((i) => a[i]), f = [];
      f.push({ order: range(n), hl: ["nums.sort_unstable();"], mode: "raw", say: "Niz stiže bez reda. Prvo se sortira. Time brojevi sa istim početkom zapisa dođu jedan do drugog." });
      const d = v[0] ^ v[n - 1];
      f.push({ order, mode: "sorted", hl: ["let differ = nums[0] ^ nums[nums.len() - 1];"], say: `Dovoljno je uporediti najmanji i najveći, ${v[0]} i ${v[n - 1]}. ${d ? `Prvo mesto na kom se razlikuju, težine ${1 << (length(d) - 1)}, je prvo na kom se razlikuju <b>ikoja dva</b>: svi između njih imaju isti početak kao i oni.` : "Isti su, pa su isti i svi između."}` });
      if (!d) {
        f.push({ order, mode: "done", win: [0, 0], value: 0, answer: [0], hl: ["return 0;"], say: "Odgovor je <b>0</b>. Ovaj slučaj mora da se odvoji, jer najviši bit nule ne postoji." });
        return f;
      }
      const top = length(d) - 1, halves = ([lo, hi], bit) => { let m = lo; while (m < hi && !((v[m] >> bit) & 1)) m++; return [[lo, m], [m, hi]]; }, some = ([lo, hi]) => hi > lo, nums = ([lo, hi]) => v.slice(lo, hi).join(", ");
      let answer = 1 << top, pairs = [halves([0, n], top)], toldDrop = false, toldZero = false;
      f.push({ order, mode: "split", bit: top, pairs, value: answer, hl: ["let mut pairs = vec![halves(&nums, top)];"], say: `Granica između nula i jedinica na tom mestu deli niz na dva isečka: ${nums(pairs[0][0])} i ${nums(pairs[0][1])}. Svaki broj iz prvog sa svakim iz drugog daje ${1 << top} ili više, a dva iz istog isečka manje od toga. Dakle najbolji par ima <b>po jedan broj iz svakog</b>.` });
      for (let bit = top - 1; bit >= 0; bit--) {
        const better = [];
        for (const [p, q] of pairs) { const [p0, p1] = halves(p, bit), [q0, q1] = halves(q, bit); if (some(p0) && some(q1)) better.push([p0, q1]); if (some(p1) && some(q0)) better.push([p1, q0]); }
        const dead = pairs.filter(([p, q]) => !better.some(([x, y]) => x[0] >= p[0] && x[1] <= p[1] && y[0] >= q[0] && y[1] <= q[1]));
        const show = ([p, q]) => `${nums(p)} sa ${nums(q)}`, weight = 1 << bit, was = pairs.length;
        if (better.length) { answer |= weight; pairs = better; }
        f.push({ order, mode: "split", bit, pairs, value: answer, one: better.length > 0, hl: better.length ? ["answer |= 1 << bit;"] : ["if !better.is_empty()"], say: better.length ? `Mesto težine ${weight}: svaki isečak se podeli na nule i jedinice, i spajaju se <b>suprotne</b> polovine. ${better.length === 1 ? "Ostaje" : "Ostaju"} ${better.map(show).join(", i ")}. Bit je 1.${dead.length ? ` Par ${dead.map(show).join(", i ")} je ne daje, pa ${toldDrop ? "otpada" : (toldDrop = true, "<b>otpada zauvek</b>: šta god dobio na nižim mestima, ne može da stigne")}.` : ""}` : `Mesto težine ${weight}: ${was === 1 ? "u paru su oba isečka" : "u svakom paru su oba isečka"} cela na istoj strani, pa jedinicu ne daje niko. Bit je 0, a ${was === 1 ? "par ostaje" : "parovi ostaju"} isti.${toldZero ? "" : (toldZero = true, " Ništa se ne vraća i ništa ne čita ponovo.")}` });
      }
      const [p, q] = pairs[0];
      f.push({ order, mode: "done", win: [order[p[0]], order[q[0]]], value: answer, answer: [answer], hl: ["pub fn find_maximum_xor"], say: `Odgovor je <b>${answer}</b>. U preostalom paru isečaka su ${v[p[0]]} i ${v[q[0]]}, pa se ovde, za razliku od skupa početaka, zna i koji su to brojevi.` });
      return f;
    },
    draw(f, { a }) {
      const w = width(a), v = f.order.map((i) => a[i]), at = new Map(f.order.map((i, r) => [i, r])), inside = (r, [lo, hi]) => r >= lo && r < hi;
      const side = (i) => { for (const [p, q] of f.pairs) { if (inside(at.get(i), p)) return "active"; if (inside(at.get(i), q)) return "compare"; } return "dim"; };
      const look = (i) => (f.mode === "raw" ? "idle" : f.mode === "sorted" ? (at.get(i) === 0 || at.get(i) === a.length - 1 ? "active" : "seen") : f.mode === "done" ? (f.win.includes(i) ? "found" : "dim") : side(i));
      const m = table(a, look, (i, c) => (f.mode === "split" && look(i) !== "dim" && c > w - 1 - f.bit ? "ghost" : null), f.order);
      if (f.value != null) m.push(label("al", RX, 50, "odgovor do sada"), ...bitRow("an", RX, 62, f.mode === "done" ? digits(f.value, w) : known(f.value >> f.bit, f.bit, w), (c) => (f.mode === "done" ? "found" : c === w - 1 - f.bit ? (digits(f.value, w)[c] ? "found" : "compare") : "seen")));
      if (f.pairs) {
        m.push(label("pl", RX, 126, f.pairs.length === 1 ? "preostali par isečaka" : "preostali parovi isečaka"));
        f.pairs.forEach(([p, q], i) => m.push(mark.cell("p" + p[0], RX, 138 + i * 44, 164, 34, v.slice(...p).join(", "), { size: 12, state: "active" }), mark.text("t" + i, RX + 173, 160 + i * 44, "^", { anchor: "middle", size: 16 }), mark.cell("p" + q[0], RX + 182, 138 + i * 44, 164, 34, v.slice(...q).join(", "), { size: 12, state: "compare" })));
      }
      return [...m, note(358, f.mode === "raw" ? "ulaz, bez reda" : f.mode === "sorted" ? "uređeno: isti početak stoji zajedno" : f.mode === "done" ? `odgovor: ${f.value}` : `mesto težine ${1 << f.bit}: ${digits(f.value, w)[w - 1 - f.bit]}`)];
    },
    article: [
      ["Ideja", `
        <p>Sortiran niz je isto što i ${concept("trie", "stablo bitova")} pročitano sleva nadesno. Svi brojevi ispod jednog čvora stoje zajedno, a njegovo levo dete su oni sa nulom na sledećem mestu. Zato čvor može da se predstavi sa dva broja, početkom i krajem isečka. Granicu između dece nalazi ${concept("binarna-pretraga", "binarna pretraga")}.</p>
        <p>Umesto da silazi broj po broj, ovde silaze <b>parovi grana</b>, svi zajedno, nivo po nivo.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog mesta važi: parovi isečaka sadrže tačno one parove brojeva koji daju najbolji mogući početak odgovora. Na prvom mestu to važi jer jedinicu daju samo brojevi iz različitih polovina.</p>
        <p>Neka važi za više bitove. Unutar para (A, B) jedinicu na sledećem mestu daju samo nule iz A sa jedinicama iz B, i obrnuto. Ako bar jedan takav par nije prazan, odgovor tu ima jedinicu, a ostaju baš ti. Ako nijedan nije, onda su A i B celi na istoj strani, svi parovi daju nulu, i svi ostaju.</p>`],
      ["Zašto parova ne može da bude previše", `
        <p>Posle prve podele svaki broj je u najviše jednom paru isečaka. Deljenjem se par (A, B) razdvoji na (A₀, B₁) i (A₁, B₀), a to su odvojeni delovi. Zato parova nikad nema više od n/2, a deljenje svih zajedno je po nivou najviše O(n).</p>
        <p>Obično ih je mnogo manje. Kod slučajnih brojeva na nižim mestima nekim parovima jedinica nedostaje, i oni otpadaju. Najgore je kad uz svaki broj postoji i njegov dopunski: tada svako ima savršen par, i niko ne otpada do kraja.</p>`],
      ["Brojevi koji počinju nulama, i svi jednaki", `
        <p>Zajednički početak se preskače jednim XOR-om najmanjeg i najvećeg. Između njih u uređenom nizu ne može da stoji broj sa drugačijim početkom. Kad je taj XOR nula, svi su jednaki. Jedan broj je isti slučaj: prvi i poslednji su tada isto mesto.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n + n · w)</b>: sortiranje, pa najviše 30 nivoa. Za 32-bitne brojeve log n ne prelazi 18, pa je to isti red veličine kao O(n · w) kod stabla. <b>Memorija, O(n)</b>: samo spisak parova isečaka, a brojevi se sortiraju u mestu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("partition-point", "partition_point")} vraća koliko elemenata sa početka ispunjava uslov, a ${concept("split-at", "split_at")} na tom mestu daje dva isečka. Nijedan broj se ne kopira.</li>
        <li><code>ilog2</code> daje mesto najviše jedinice, a za nulu prekida program. Zato je povratak za jednake brojeve ispred njega. Vidi ${concept("leading-zeros-i-ilog2", "leading_zeros i ilog2")}.</li>
        <li>${concept("mem-swap", "mem::swap")} zameni stari i novi spisak, pa se ista memorija koristi na svim nivoima.</li>
        <li>Parovi čuvaju pozajmljene isečke iz <code>nums</code>, i zato se niz posle sortiranja više ne sme menjati. Prevodilac to proverava.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 421, title: "Maximum XOR of Two Numbers in an Array", difficulty: "Srednje", url: "https://leetcode.com/problems/maximum-xor-of-two-numbers-in-an-array/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: par brojeva sa najvećim XOR-om se u stvarnim programima ne traži; uređen niz umesto stabla za pitanja o početku je već na kartici pretraga-po-prefiksu",
      summary: "Najveći XOR koji daju neka dva broja iz niza, brže od provere svih parova.",
      topics: ["Array", "Binary representation", "Bit manipulation", "Trie"],
      techniques: ["Binary search", "Brute force", "Complement lookup", "Greedy", "Hash table", "Sorting", "Trie"],
      structures: ["HashSet", "Trie", "Vec"],
      rust: ["any and all", "Bit shifts", "fold", "leading_zeros and ilog2", "mem::swap", "partition_point", "Slice", "split_at"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 34 }],
      presets: [
        { label: "Najveći nije u paru", values: { a: "26, 8, 21, 6, 18, 19" } },
        { label: "LeetCode 1", values: { a: "3, 10, 5, 25, 2, 8" } },
        { label: "Zajednički početak", values: { a: "40, 43, 41, 46" } },
        { label: "Mali brojevi i nula", values: { a: "0, 1, 2, 4" } },
        { label: "Svaki ima dopunski", values: { a: "5, 26, 12, 19, 0, 31" } },
        { label: "Svi jednaki", values: { a: "9, 9, 9" } },
        { label: "Jedan broj", values: { a: "7" } },
      ],
      parse(q) {
        const items = q.a.split(",").map((s) => s.trim()).filter(Boolean);
        if (!items.length || items.length > MAX_N) throw new Error(`niz: za prikaz treba od 1 do ${MAX_N} brojeva, razdvojenih zarezom.`);
        if (items.some((s) => !/^\d+$/.test(s) || +s > MAX_V)) throw new Error(`niz: za prikaz su brojevi celi, od 0 do ${MAX_V}.`);
        return { a: items.map(Number) };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), top = 1 << Math.floor(rnd() * 7), base = rnd() < 0.3 ? 32 : 0;
        return { a: Array.from({ length: n }, () => (base | Math.floor(rnd() * top)) & MAX_V) };
      },
      /** Nezavisno od scena: neki par daje odgovor, i nijedan ne daje više. */
      valid: ({ a }, [ans]) => a.some((x) => a.some((y) => (x ^ y) === ans)) && a.every((x) => a.every((y) => (x ^ y) <= ans)),
    },
    scenes: [task, brute, trie, prefixes, sorted],
    compare: {
      nLabel: "dužina niza",
      layouts: [["random", "slučajni"], ["complement", "svaki ima dopunski"], ["small", "od 0 do 1023"], ["sparse", "svaki drugi bit nula"]],
      benchNote: "Medijana 9 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz. „Svaki ima dopunski“: uz broj x je i onaj sa svim obrnutim bitovima, pa je odgovor 2<sup>31</sup> − 1. „Svaki drugi bit nula“: tada je ista ta nula i u odgovoru. Svi parovi za više od 10.000 brojeva nisu mereni.",
      verdictTitle: "Izabrano: uređen niz",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 200000, kinds = { random: "slučajni", complement: "svaki ima dopunski", small: "od 0 do 1023", sparse: "svaki drugi bit nula" };
        const names = { brute_force: "svi parovi", bit_trie: "stablo", prefix_set: "skup početaka" }, worst = (k) => Math.max(...Object.keys(kinds).map((l) => at(l, N)[k]));
        const r = at("random", N), s = at("sparse", N), c = at("complement", N), m = at("small", N);
        const loses = Object.keys(names).map((k) => [k, Object.keys(kinds).flatMap((l) => { const ns = bench[l].filter((o) => o[k] != null && o[k] < o.sorted_halves * 0.97).map((o) => num(o.n)); return ns.length ? [`${kinds[l]} (n = ${ns.join("; ")})`] : []; })]).filter(([, w]) => w.length);
        return `<p>Od četiri rasporeda, za ${num(N)} brojeva mu je najteži traje ${t(worst("sorted_halves"))}. Skupu početaka njegov najteži traje ${t(worst("prefix_set"))}, a stablu ${t(worst("bit_trie"))}. Izabrano je zbog toga, a ne zato što je svuda najbrže.</p>
        <ul><li><b>Zašto ne stablo bitova:</b> ista pravila, a za ${num(N)} slučajnih brojeva ${x(r.bit_trie, r.sorted_halves)} puta sporije. Ostaje pravi izbor kad brojevi stižu usput ili kad par treba za svaki broj.</li>
        <li><b>Zašto ne skup početaka:</b> kad je u odgovoru svaki drugi bit nula, za ${num(N)} brojeva je ${x(s.prefix_set, s.sorted_halves)} puta sporiji. Sa bržom heš funkcijom, od jednog množenja, na istom ulazu je ${x(s.fast_hash, s.sorted_halves)} puta sporiji.</li>
        <li><b>Zašto ne svi parovi:</b> O(n²). Za 10.000 slučajnih brojeva ${x(at("random", 10000).brute_force, at("random", 10000).sorted_halves)} puta sporije.</li>
        <li><b>Gde izabrano mnogo gubi:</b> od skupa početaka kad se par za svaki bit nađe odmah. Kad svaki broj ima dopunski, za ${num(N)} brojeva je to ${t(c.prefix_set)} prema ${t(c.sorted_halves)}, a za brojeve do 1023 ${t(m.prefix_set)} prema ${t(m.sorted_halves)}. To ne može da se nadoknadi doterivanjem podele: samo sortiranje ${num(N)} slučajnih brojeva traje ${t(r.sort_only)}.</li>
        <li><b>Svi rasporedi i veličine na kojima gubi:</b> ${loses.map(([k, w]) => `${names[k]}: ${w.join(", ")}`).join("; ")}.</li></ul>`;
      },
      article: [
        ["Isto pravilo, tri zapisa", `
          <table><thead><tr><th>rešenje</th><th>grana stabla je</th><th>ko silazi</th><th>staje ranije</th></tr></thead><tbody>
          <tr><td>stablo bitova</td><td>čvor u nizu</td><td>svaki broj posebno</td><td>ne</td></tr>
          <tr><td>skup početaka</td><td>početak u heš tabeli</td><td>ceo niz, nivo po nivo</td><td>da, čim se par nađe</td></tr>
          <tr><td>uređen niz</td><td>isečak</td><td>parovi grana, nivo po nivo</td><td>ne, ali parovi otpadaju</td></tr></tbody></table>`],
        ["Kako izabrati", `
          <ul><li><b>Do stotinak brojeva:</b> svi parovi. Najkraće je za pisanje, a u merenju i najbrže.</li>
          <li><b>Ne zna se kakvi su podaci:</b> uređen niz, jer mu je najgori izmeren slučaj najmanji.</li>
          <li><b>Mnogo brojeva iz malog opsega, ili se zna da je odgovor pun jedinica:</b> skup početaka.</li>
          <li><b>Niz se menja, ili se pita za pojedinačne brojeve:</b> stablo bitova.</li></ul>`],
        ["Gde se ovo stvarno sreće", `
          <p>Najveći XOR para se u običnim programima ne traži. Ideja ispod njega je korisnija: uređen niz zamenjuje stablo kad god se pita za brojeve ili reči sa istim početkom. Isti zaključak je dalo i merenje kod pretrage po početku teksta. Sa najmanjim XOR-om je još lakše: u uređenom nizu ga uvek daju dva susedna broja.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Skup početaka sa bržom heš funkcijom.</b> Ista ideja sa manjom cenom po broju. Meren je uz ostala rešenja, a brojka je gore. I dalje čita ceo niz za svaku nulu u odgovoru.</li>
          <li><b>Stablo sa čvorovima na heap-u</b>, ${code("Option<Box<Node>>")}. Isti silazak, a više memorije i poseban zahtev za svaki čvor. Razlika je merena u zadatku ${problem("0208", "implement_trie", "208")}.</li>
          <li><b>Silazak u dubinu kroz uređen niz</b>, par po par, umesto nivo po nivo. Isti isečci, ali se tada ne zna da neki drugi par na istom mestu ima jedinicu, pa se obilaze i grane koje ne mogu da pobede.</li>
          <li><b>Radiks sortiranje</b> umesto ugrađenog. Ubrzalo bi samo prvi korak; nije mereno ovde.</li></ul>`],
      ],
    },
  });
})();
