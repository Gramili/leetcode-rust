// 132 Pattern: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const show = (v) => String(v).replace("-", "−");
  const MAX_N = 9;

  // ---------- račun ----------
  const YES = "true: obrazac postoji", NO = "false: obrasca nema";
  const all = (xs, state) => Object.fromEntries(xs.map((i) => [i, state]));
  const vals = (a, ix) => ix.map((i) => show(a[i])).join(", ");
  /** Kadrovi izabranog postupka kao podaci: za svako mesto zdesna ko je skinut, stek posle i „dva“ posle. */
  function stackRun(a) {
    const steps = []; let stack = [], two = null, three = null;
    for (let i = a.length - 1; i >= 0; i--) {
      if (two != null && a[i] < a[two]) { steps.push({ i, hit: [i, three, two], stack, two }); break; }
      const popped = []; stack = [...stack];
      while (stack.length && a[stack.at(-1)] < a[i]) popped.push(stack.pop());
      const was = two; if (popped.length) { two = popped.at(-1); three = i; }
      stack.push(i); steps.push({ i, popped, stack, two, was });
    }
    return steps;
  }
  const pattern = (a) => stackRun(a).at(-1).hit ?? null;

  // ---------- crtanje ----------
  const CW = 66, ROW = 31, TOP = 24;
  const levels = (a) => [...new Set(a)].sort((p, q) => q - p);
  const X = (i, n) => W / 2 + 40 + (i - n / 2) * CW;
  const floor = (a) => TOP + levels(a).length * ROW;
  const HEIGHT = TOP + MAX_N * ROW + 70;
  const size = (v) => (String(v).length > 3 ? 13 : 16);
  /** Brojevi kao tačke: levo-desno je mesto u nizu, a visina je veličina broja. */
  function chart(a, st = {}, rest = "idle") {
    const lv = levels(a), n = a.length;
    return a.flatMap((v, i) => [mark.cell("a" + i, X(i, n), TOP + lv.indexOf(v) * ROW, 50, 26, show(v), { size: size(v), state: st[i] ?? rest }),
      mark.text("ix" + i, X(i, n) + 25, floor(a) + 16, i, { anchor: "middle", cls: "label", size: 12 })]);
  }
  /** Strelice od polja do polja; crtaju se samo kad ne prelaze preko drugog broja. */
  function path(a, ix, state = "found") {
    const lv = levels(a), n = a.length, y = (i) => TOP + lv.indexOf(a[i]) * ROW + 13;
    const ends = ix.slice(1).map((b, k) => [X(ix[k], n) + 53, y(ix[k]), X(b, n) - 3, y(b), ix[k], b]);
    const clear = ([x1, y1, x2, y2, p, b]) => range(p + 1, b).every((i) => range(0, 41).every((s) => { const x = x1 + ((x2 - x1) * s) / 40, z = y1 + ((y2 - y1) * s) / 40; return x < X(i, n) - 3 || x > X(i, n) + 53 || Math.abs(z - y(i)) > 17; }));
    return ends.every(clear) ? ends.map(([x1, y1, x2, y2], k) => mark.link("j" + k, x1, y1, x2, y2, { arrow: true, state })) : [];
  }
  const note = (a, t) => mark.text("note", W / 2, floor(a) + 50, t, { anchor: "middle", cls: "strong", size: 17 });
  const name = (key, y, t) => mark.text(key, 14, y + 18, t, { cls: "label", size: 13 });
  const triple = (a, t) => `${show(a[t[0]])}, ${show(a[t[1]])}, ${show(a[t[2]])}`;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Mali, pa veliki, pa srednji", height: HEIGHT,
    lead: "Postoje li tri mesta i < j < k na kojima brojevi stoje kao 1, 3, 2: prvi najmanji, drugi najveći, a treći strogo između njih? Odgovor je samo da ili ne.",
    frames({ a }) {
      const f = [], n = a.length, t = pattern(a);
      f.push({ note: `${n} ${plural(n, "broj", "broja", "brojeva")}`, say: `Svaki broj stoji u svojoj koloni, a visina mu je veličina. Obrazac je put od tri polja: <b>gore, pa dole, ali ne do početne visine</b>. Brojevi između se preskaču.` });
      const same = range(0, n).flatMap((i) => range(i + 1, n).filter((j) => a[j] > a[i]).flatMap((j) => range(j + 1, n).filter((k) => a[k] === a[i] || a[k] === a[j]).map((k) => [i, j, k])))[0];
      if (same) f.push({ st: all(same, "compare"), path: same, note: `${triple(a, same)}: nije obrazac`, say: `Zamka: ${triple(a, same)}. ${a[same[2]] === a[same[0]] ? "Treći je jednak prvom" : "Treći je jednak drugom"}, a mora da bude <b>strogo</b> između njih.` });
      if (t) {
        const pairs = range(t[0] + 1, n).flatMap((j) => range(j + 1, n).filter((k) => a[k] < a[j]).map((k) => [j, k])), low = pairs.reduce((p, q) => (a[q[1]] < a[p[1]] ? q : p)), high = [t[1], t[2]];
        f.push({ st: { ...all(high, "compare") }, path: high, note: `par ${vals(a, high)} čeka broj manji od ${show(a[t[2]])}`, say: `Pođi od kraja: prvo nađi „tri“ i „dva“, na primer ${vals(a, high)}. Kad takav par postoji, levo od njega treba samo <b>neki broj manji od ${show(a[t[2]])}</b>. Koliko je „tri“ veliko više nije važno.` });
        if (a[low[1]] < a[high[1]]) f.push({ st: { ...all(high, "found"), ...all(low.filter((x) => !high.includes(x)), "compare") }, note: `veće „dva“ je bolje: ${show(a[high[1]])}, a ne ${show(a[low[1]])}`, say: `Postoji i par ${vals(a, low)}, ali on čeka broj manji od ${show(a[low[1]])}. Ko prođe kod njega, proći će i kod ${show(a[high[1]])}, a obrnuto ne važi. Zato je od svih parova dovoljno pamtiti <b>najveće „dva“</b>.` });
        f.push({ st: all(t, "found"), path: t, answer: true, note: `${YES}, ${triple(a, t)}`, say: `Broj ${show(a[t[0]])} stoji levo od para i manji je od ${show(a[t[2]])}. Mesta ${t.join(", ")}: ${triple(a, t)}. Odgovor je ${code("true")}.` });
      } else {
        const p = range(0, n).flatMap((j) => range(j + 1, n).filter((k) => a[k] < a[j]).map((k) => [j, k])), top = p.length ? p.reduce((x, y) => (a[y[1]] > a[x[1]] ? y : x)) : null;
        if (top) f.push({ st: { ...all(range(0, top[0]), "active"), ...all(top, "compare") }, path: top, note: `levo od para nema manjeg od ${show(a[top[1]])}`, say: `Par ${vals(a, top)} čeka broj manji od ${show(a[top[1]])}, a levo od njega ${top[0] ? `${plural(top[0], "stoji", "stoje", "stoji")} samo ${vals(a, range(0, top[0]))}` : "nema ničega"}. Isto se desi i sa svakim drugim parom.` });
        f.push({ st: all(range(0, n), "seen"), answer: false, note: NO, say: `${n < 3 ? "Brojeva je manje od tri" : top ? "Nijedan par nema levo dovoljno mali broj" : "Niz nigde ne opada, pa nema ni para „tri“ i „dva“"}. Odgovor je ${code("false")}.` });
      }
      return f;
    },
    draw: (f, { a }) => [...chart(a, f.st), ...(f.path ? path(a, f.path, f.answer ? "found" : "compare") : []), note(a, f.note)],
    article: [
      ["Šta se traži", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>[1, 2, 3, 4]   -> false   samo raste
[3, 1, 4, 2]   -> true    1, 4, 2
[-1, 3, 2, 0]  -> true    na primer -1, 3, 2</pre>
        <p>Traži se ${concept("podniz", "podniz")}: brojevi ne moraju da budu susedni, ali redosled mora da ostane. Ime zadatka je raspored veličina, najmanji, najveći, srednji. Same vrednosti 1, 3 i 2 nisu važne.</p>`],
      ["Zašto je teže od tri rastuća", `
        <p>U zadatku ${problem("0334", "increasing_triplet_subsequence", "", "Increasing Triplet Subsequence")} svaki sledeći broj mora samo da bude veći od prethodnog, pa sleva nadesno važi jedna granica. Ovde treći broj ima <b>dve</b> granice, i to od dva različita mesta: iznad prvog, ispod drugog. Sleva bi trebalo pamtiti više takvih razmaka odjednom.</p>`],
      ["Zašto se ide zdesna", `
        <p>Zdesna se prvo sretnu „dva“ i „tri“. Čim je poznato da negde levo od nekog broja „dva“ stoji veći, uslov za „jedan“ je jedno poređenje: manji od „dva“. Gornja granica je već ispunjena i zaboravlja se.</p>
        <p>Od svih takvih „dva“ dovoljno je najveće. Ako je x manji od nekog manjeg, manji je i od najvećeg. Sve što propušta slabiji kandidat propušta i najbolji.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Brojeva je od 1 do 200.000, dakle može da ih bude i manje od tri.</li>
        <li>Vrednosti su od −1.000.000.000 do 1.000.000.000, i smeju da se ponavljaju.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Jednaki brojevi.</b> ${code("[1, 3, 1]")} i ${code("[1, 3, 3]")} nisu obrazac.</li>
        <li><b>Najmanji broj celog niza</b> ne mora da bude „jedan“: može da stoji na kraju, kad je kasno.</li>
        <li><b>Najveći broj</b> ne mora da bude „tri“: levo od njega ne mora da bude ničega.</li></ul>`],
    ],
  };

  // ---------- 1. sve trojke ----------
  const triples = {
    id: "sve_trojke", tab: "1. Sve trojke", name: "Sve trojke", file: "all_triples", technique: ["Brute force"], title: "Tri petlje, tačno kako piše u zadatku", height: HEIGHT,
    time: "O(n³)", space: "O(1)",
    lead: "Za svaki par „jedan“ i „tri“ traži se „dva“ desno od njih. Par u kom drugi nije veći od prvog se preskače.",
    pro: "Prepisan uslov, pa služi kao uzor za proveru", con: "Kad obrasca nema, broj provera raste sa trećim stepenom",
    why: [["Prednost", "Nema nijednog zaključka koji bi mogao da bude pogrešan."], ["Mana", "Već za hiljadu rastućih brojeva preko sto miliona provera."]],
    frames({ a }) {
      const f = [], n = a.length; let reads = 0;
      f.push({ note: "provera: 0", hl: ["for i in 0..nums.len() {"], say: `Prva petlja bira „jedan“, druga „tri“, treća „dva“. Broje se provere trećeg broja.` });
      for (let i = 0; i < n; i++) {
        const js = range(i + 1, n).filter((j) => a[j] > a[i]);
        if (!js.length) { f.push({ st: { [i]: "active", ...all(range(i + 1, n), "dim") }, note: `provera: ${reads}`, hl: ["if nums[j] <= nums[i] {", "continue;"], say: `„Jedan“ je ${show(a[i])}, mesto ${i}: ${i === n - 1 ? "desno nema ničega" : "desno nema većeg broja, pa nema ni „tri“"}.` }); continue; }
        for (const j of js) {
          const k = range(j + 1, n).find((q) => a[i] < a[q] && a[q] < a[j]);
          reads += k == null ? n - j - 1 : k - j;
          if (k != null) { f.push({ st: all([i, j, k], "found"), path: [i, j, k], answer: true, note: `${YES}, ${triple(a, [i, j, k])}`, hl: ["if nums[i] < nums[k] && nums[k] < nums[j] {", "return true;"], say: `Za ${show(a[i])} i ${show(a[j])} desno postoji ${show(a[k])}, strogo između njih. Odgovor je ${code("true")}, posle ${reads} ${plural(reads, "provere", "provere", "provera")}.` }); return f; }
          f.push({ st: { [i]: "active", [j]: "active", ...all(range(j + 1, n), "compare") }, note: `provera: ${reads}`, hl: ["for k in j + 1..nums.len() {"], say: `„Jedan“ ${show(a[i])}, „tri“ ${show(a[j])}: ${j === n - 1 ? "desno nema ničega" : `desno ${plural(n - j - 1, "stoji", "stoje", "stoji")} ${vals(a, range(j + 1, n))}, i ništa nije strogo između`}.` });
        }
      }
      f.push({ st: all(range(0, n), "seen"), answer: false, note: NO, hl: ["pub fn find132pattern(nums: Vec<i32>) -> bool {"], say: `Sve trojke su isprobane, uz ${reads} ${plural(reads, "proveru", "provere", "provera")}. Odgovor je ${code("false")}.` });
      return f;
    },
    draw: (f, { a }) => [...chart(a, f.st), ...(f.path ? path(a, f.path) : []), note(a, f.note)],
    article: [
      ["Ideja", `<p>Uslov iz zadatka se napiše kao tri petlje, i stane se čim je ispunjen. To je ${concept("gruba-sila", "gruba sila")}.</p>`],
      ["Mala ušteda", `<p>Ako „tri“ nije veće od „jedan“, između njih nema nijednog broja, pa se treća petlja preskače. Na opadajućem nizu se tako treća petlja nikad ne pokrene, i ostaje O(n²). Na rastućem ne pomaže ništa.</p>`],
      ["Složenost", `<p><b>Vreme, O(n³)</b>: trojki mesta ima n(n − 1)(n − 2)/6. Za 1.000 brojeva je to oko 166 miliona, a za 200.000 preko hiljadu biliona. <b>Dodatna memorija, O(1).</b></p>`],
      ["Šta se radi uzalud", `<p>Za isto „tri“ se probaju svi brojevi levo kao „jedan“. Ako „dva“ stoji između nekog levog i „tri“, stoji i između <b>najmanjeg</b> levog i „tri“, jer je taj razmak najširi. Prva petlja je zato suvišna.</p>`],
      ["Kad je ipak dovoljno", `<p>U slučajnom nizu obrasci su svuda, pa se prvi nađe posle nekoliko provera. Tako kod koji na probnim podacima izgleda brz stane tek kad stigne niz bez obrasca.</p>`],
    ],
  };

  // ---------- 2. najmanji levo ----------
  const lowest = {
    id: "najmanji_levo", tab: "2. Najmanji levo", name: "Najmanji levo", file: "lowest_left", technique: ["Brute force"], title: "Za svako „tri“ je najbolje „jedan“ već poznato", height: HEIGHT + 44,
    time: "O(n²)", space: "O(1)",
    lead: "Prolazi se kroz sva moguća „tri“. Najbolje „jedan“ je najmanji broj levo, i održava se usput. Ostaje da se desno nađe broj između njih.",
    pro: "Jedna petlja manje bez ijedne strukture, i staje čim obrazac nađe", con: "Desna strana se za svako „tri“ čita ispočetka",
    why: [["Prednost", "Na nizu u kom obrasca ima na početku pročita samo nekoliko brojeva."], ["Mana", "Rastući niz od 200.000 brojeva traži dvadeset milijardi poređenja."]],
    frames({ a }) {
      const f = [], n = a.length; let low = null;
      f.push({ low, note: "najmanji levo: još ništa", hl: ["let mut lowest = i32::MAX;"], say: `Levo od prvog broja nema ničega. U kodu je to najveća vrednost tipa: od nje ništa nije veće, pa prvi broj ne može da bude „tri“.` });
      for (let j = 0; j < n; j++) {
        const was = low, ok = was != null && a[was] < a[j], next = was == null || a[j] < a[was] ? j : was;
        if (!ok) { f.push({ low: next, j, st: { [j]: "active", ...(was != null ? { [was]: "compare" } : {}) }, note: `najmanji levo: ${was == null ? "još ništa" : show(a[was])}`, hl: ["lowest = lowest.min(high);"], say: `„Tri“ na mestu ${j}, broj ${show(a[j])}: ${was == null ? "levo nema ničega" : `ni najmanji levo, ${show(a[was])}, nije manji`}. Desna strana se ne gleda.${next === j ? ` ${show(a[j])} postaje najmanji.` : ""}` }); low = next; continue; }
        const k = range(j + 1, n).find((q) => a[was] < a[q] && a[q] < a[j]);
        if (k != null) { f.push({ low: was, j, st: all([was, j, k], "found"), path: [was, j, k], answer: true, note: `${YES}, ${triple(a, [was, j, k])}`, hl: ["if nums[j + 1..].iter().any(between) {", "return true;"], say: `„Tri“ je ${show(a[j])}, najmanji levo ${show(a[was])}. Desno je ${show(a[k])}, strogo između. Odgovor je ${code("true")}.` }); return f; }
        f.push({ low: was, j, st: { [was]: "compare", [j]: "active", ...all(range(j + 1, n), "compare") }, note: `traži se između ${show(a[was])} i ${show(a[j])}`, hl: ["let between = |&x: &i32| lowest < x && x < high;", "if nums[j + 1..].iter().any(between) {"], say: `„Tri“ je ${show(a[j])}, najmanji levo ${show(a[was])}. ${j === n - 1 ? "Desno nema ničega." : `Desno ${plural(n - j - 1, "je", "su", "je")} ${vals(a, range(j + 1, n))}: ništa nije strogo između ta dva.`}` });
      }
      f.push({ low, st: all(range(0, n), "seen"), answer: false, note: NO, hl: ["pub fn find132pattern(nums: Vec<i32>) -> bool {"], say: `Nijedan broj nije mogao da bude „tri“. Odgovor je ${code("false")}.` });
      return f;
    },
    draw(f, { a }) {
      const y = floor(a) + 74;
      return [...chart(a, f.st), ...(f.path ? path(a, f.path) : []), note(a, f.note), name("ln", y, "lowest"), mark.cell("low", 110, y, 60, 28, f.low == null ? "–" : show(a[f.low]), { size: f.low == null ? 16 : size(a[f.low]), state: f.low == null ? "ghost" : "compare" }), mark.text("lt", 184, y + 18, "posle ovog koraka", { cls: "label", size: 13 })];
    },
    article: [
      ["Ideja", `<p>Kad je „tri“ izabrano, za „jedan“ je najbolji najmanji broj levo od njega. Razmak između ta dva je tada najširi, pa sadrži svako „dva“ koje bi ijedan drugi levi broj propustio.</p>`],
      ["Zašto je tačno", `<p>Ako obrazac sa tim „tri“ postoji, neko „dva“ je veće od svog „jedan“, a ono nije manje od najmanjeg levo. Zato je „dva“ veće i od najmanjeg, i pretraga ga nalazi. Obrnuto, sve što pretraga nađe jeste obrazac, jer najmanji stoji levo.</p>`],
      ["Redosled u petlji", `<p>Prvo provera, pa tek onda ${code("lowest")} dobija novi broj. Obrnutim redom bi broj mogao da bude „jedan“ samom sebi; ovde to ne bi dalo pogrešan odgovor, ali bi promenljiva prestala da znači ono što joj piše u imenu.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b> u najgorem slučaju: na rastućem nizu se za svako „tri“ pročita sve desno. Na opadajućem je uslov ${code("lowest < high")} uvek netačan, pa je dovoljan jedan prolaz. <b>Dodatna memorija, O(1).</b></p>`],
      ["Šta se radi uzalud", `<p>Desna strana se za svako „tri“ čita ponovo, a od prethodnog koraka se razlikuje za jedan broj. Sledeća dva rešenja je zato čuvaju spremnu, i idu zdesna nalevo.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("between")} je zatvaranje: ${code("lowest")} i ${code("high")} vidi iz okoline, pa uslov dobija ime.</li>
        <li>${concept("any-i-all", "any")} staje na prvom pogotku.</li>
        <li>${concept("min-max", "i32::MAX")} kao početna vrednost ne smeta ni kad bi se pojavio u nizu: ništa nije strogo veće od njega.</li></ul>`],
    ],
  };

  // ---------- 3. uređen skup ----------
  const mins = (a) => a.map((_, i) => Math.min(...a.slice(0, i + 1)));
  const ordered = {
    id: "uredjen_skup", tab: "3. Uređen skup desno", name: "Najmanji levo i uređen skup desno", file: "ordered_right", technique: ["Forward and backward passes", "Prefix maxima"], title: "Ima li desno nešto između ta dva?", height: HEIGHT + 100,
    time: "O(n log n)", space: "O(n)",
    lead: "Najmanji broj do svakog mesta izračuna se unapred. Zatim se ide zdesna, a svi brojevi desno stoje u uređenom skupu, pa je pitanje „ima li nešto između“ jedan upit.",
    pro: "Pitanje iz prethodnog rešenja ostaje isto, a odgovor stiže u O(log n)", con: "Čuva sve brojeve desno, a dovoljan je jedan",
    why: [["Prednost", "Isti oblik radi i kad se traži najmanje takvo „dva“, ili sam obrazac."], ["Mana", "Upis u uređen skup je skuplji od stavljanja na stek."]],
    frames({ a }) {
      const f = [], n = a.length, L = mins(a); let right = [];
      f.push({ from: n, right, note: "najmanji do svakog mesta", hl: ["lowest[j] = lowest[j].min(lowest[j - 1]);"], say: `Red ${code("lowest")} kaže koliko je najmanji broj od početka do tog mesta, uključujući i njega. Skup desnih brojeva je prazan.` });
      for (let j = n - 1; j >= 0; j--) {
        const k = L[j] < a[j] ? range(j + 1, n).filter((q) => L[j] < a[q] && a[q] < a[j]).sort((p, q) => a[p] - a[q])[0] : null;
        if (k != null) { const i = a.indexOf(L[j]); f.push({ from: j, right, now: j, got: a[k], st: all([i, j, k], "found"), path: [i, j, k], answer: true, note: `${YES}, ${triple(a, [i, j, k])}`, hl: ["if low < high && right.range(low + 1..high).next().is_some() {", "return true;"], say: `„Tri“ je ${show(a[j])}, najmanji levo ${show(L[j])}. U skupu između njih postoji ${show(a[k])}. Odgovor je ${code("true")}.` }); return f; }
        const before = right; right = [...new Set([...right, a[j]])].sort((p, q) => p - q);
        f.push({ from: j, right, now: j, st: { [j]: "active", ...all(range(j + 1, n), "seen") }, note: L[j] < a[j] ? `između ${show(L[j])} i ${show(a[j])}: ništa` : `${show(a[j])} nema manjeg levo`, hl: ["right.insert(high);"], say: `${L[j] < a[j] ? `„Tri“ je ${show(a[j])}, najmanji levo ${show(L[j])}. ${before.length ? "U skupu između njih nema ničega." : "Skup je još prazan."}` : `${show(a[j])} je i sam najmanji do svog mesta, pa ne može da bude „tri“. Upit se preskače.`} ${before.includes(a[j]) ? `${show(a[j])} je već u skupu, pa se on ne menja.` : `${show(a[j])} ulazi u skup.`}` });
      }
      f.push({ from: 0, right, st: all(range(0, n), "seen"), answer: false, note: NO, hl: ["pub fn find132pattern(nums: Vec<i32>) -> bool {"], say: `Svi brojevi su bili na redu kao „tri“. Odgovor je ${code("false")}.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, y = floor(a) + 74, L = mins(a);
      return [...chart(a, f.st), ...(f.path ? path(a, f.path) : []), note(a, f.note), name("ln", y, "lowest"), ...L.map((v, i) => mark.cell("l" + i, X(i, n), y, 50, 26, show(v), { size: size(v), state: i === f.now ? "active" : i > f.from ? "ghost" : "seen" })),
        name("rn", y + 46, "right"), ...(f.right.length ? f.right.map((v, i) => mark.cell("r" + v, 110 + i * 58, y + 46, 50, 26, show(v), { size: size(v), state: v === f.got ? "found" : f.now != null && f.got == null && v === a[f.now] ? "active" : "idle" })) : [mark.text("re", 110, y + 64, "prazan", { cls: "label", size: 13 })])];
    },
    article: [
      ["Ideja", `<p>Prethodno rešenje za svako „tri“ pita: ima li desno broja strogo između ${code("low")} i ${code("high")}? U nizu bez reda to traži prolaz. U ${concept("btreeset", "uređenom skupu")} je to upit po opsegu.</p>`],
      ["Zašto zdesna", `<p>Kad se ide zdesna nalevo, brojevi desno se samo dodaju. Sleva bi se morali uklanjati, a kod jednakih brojeva bi trebalo pamtiti i koliko ih je ostalo. Zauzvrat najmanji levo više ne može da se računa usput, pa se pripremi unapred. To su ${concept("dva-prolaza-u-suprotnim-smerovima", "dva prolaza u suprotnim smerovima")}, a niz ${code("lowest")} su ${concept("prefiksni-maksimumi", "prefiksni maksimumi")}, samo sa najmanjim.</p>`],
      ["Zašto je tačno", `<p>U trenutku kad je broj na mestu j na redu, u skupu su tačno brojevi desno od njega. Upit odgovara na isto pitanje kao petlja, i jednaki brojevi ne prolaze ni sa jedne strane: opseg kreće od ${code("low + 1")}, a ${code("high")} ne uključuje.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b>: za svaki broj najviše jedan upit i jedan upis. <b>Memorija, O(n)</b>: niz najmanjih i skup.</p>`],
      ["Šta je suvišno", `<p>Skup ume da odgovori i na mnogo teža pitanja. Ovde treba samo jedno: ima li među brojevima desno koji imaju većeg levo od sebe nekog većeg od „jedan“. Za to je dovoljan najveći takav broj, a njega daje stek iz sledećeg rešenja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("range(a..b)")} kod ${code("BTreeSet")} prekine program ako je a veće od b. Zato ${code("low < high")} mora da se proveri <b>pre</b> upita. Kad su ${code("low + 1")} i ${code("high")} jednaki, opseg je prazan i to je u redu.</li>
        <li>${code("nums.iter().zip(&lowest).rev()")}: ${concept("zip", "zip")} ume da ide i unazad kad obe strane znaju svoju dužinu.</li>
        <li>${code("low + 1")} ne prekoračuje, jer je ${code("low")} manji od nekog drugog ${code("i32")}.</li></ul>`],
    ],
  };

  // ---------- 4. monotoni stek ----------
  const stack = {
    id: "stek", tab: "4. Monotoni stek", name: "Monotoni stek zdesna", file: "monotonic_stack", best: true, technique: ["In-place modification", "Monotonic stack"], title: "Najveći skinuti broj je najbolje „dva“", height: HEIGHT + 100,
    time: "O(n)", space: "O(1)",
    lead: "Ide se zdesna. Na steku čekaju brojevi koji još nemaju većeg levo od sebe. Kad veći stigne, on je njihovo „tri“, a poslednji skinuti postaje „dva“. Prvi broj manji od „dva“ završava obrazac.",
    pro: "Svaki broj se jednom stavi i najviše jednom skine, a odluka je jedno poređenje", con: "Čita zdesna, pa mora da ima ceo niz; stek usput prepiše ulaz",
    why: [["Zašto je izabrano", "Jedino koje je linearno i kad obrasca nema, i to bez dodatnog niza."], ["Ključ", "Od svih mogućih „dva“ dovoljno je najveće, a stek ga daje samim redosledom skidanja."]],
    frames({ a }) {
      const f = [], n = a.length; let told = false, first = true;
      f.push({ i: n, stack: [], two: null, note: "zdesna nalevo", hl: ["let mut top = nums.len();", "let mut two: Option<i32> = None;"], say: `Stek je prazan. Rašće od desnog kraja niza ulevo, preko brojeva koji su već pročitani, pa mu ne treba poseban prostor. „Dva“ još ne postoji: nijedan broj još nema većeg levo od sebe.` });
      for (const s of stackRun(a)) {
        const { i, two } = s, x = show(a[i]);
        if (s.hit) { f.push({ i, stack: s.stack, two, st: all(s.hit, "found"), path: s.hit, answer: true, note: `${YES}, ${triple(a, s.hit)}`, hl: ["if Some(x) < two {", "return true;"], say: `${x} je manji od „dva“ = ${show(a[two])}. Kad je ${show(a[two])} skinut, skinuo ga je veći broj, ${show(a[s.hit[1]])}, koji stoji između njih. Obrazac je ${triple(a, s.hit)}, i odgovor je ${code("true")}.${i ? " Ostatak niza se ne čita." : ""}` }); return f; }
        const check = s.was == null ? (first ? "" : `Na redu je ${x}. `) : `${x} nije manji od „dva“ = ${show(a[s.was])}. `;
        if (s.popped.length) {
          f.push({ i, stack: s.stack, two, st: { ...all(s.popped, "compare"), [two]: "found", [i]: "active" }, note: `dva = ${show(a[two])}`, hl: ["two = Some(nums[top]);", "nums[top] = x;"], say: `${check}Veći je od ${vals(a, s.popped)} sa vrha, pa je njihovo „tri“. ${s.popped.length > 1 ? "Skidaju se od najmanjeg, pa poslednji skinut" : "Skinut je jedan, i on"} postaje „dva“: <b>${show(a[two])}</b>.${told ? "" : ` Od sada se levo čeka broj manji od ${show(a[two])}.`} ${x} ide na stek.` }); told = true;
        } else f.push({ i, stack: s.stack, two, st: { [i]: "active", ...(two != null ? { [two]: "found" } : {}) }, note: two == null ? "dva još ne postoji" : `dva = ${show(a[two])}`, hl: ["top -= 1;", "nums[top] = x;"], say: `${check}${first ? `${x} je prvi, i ide na stek.` : `Na vrhu je ${show(a[s.stack.at(-2)])}, ${a[s.stack.at(-2)] === a[i] ? "jednak njemu, a „tri“ mora da bude strogo veće" : "veći od njega"}, pa se ništa ne skida. ${x} staje na vrh i čeka većeg.`}` });
        first = false;
      }
      const end = f.at(-1);
      f.push({ i: -1, stack: end.stack, two: end.two, st: all(range(0, n), "seen"), answer: false, note: NO, hl: ["pub fn find132pattern(mut nums: Vec<i32>) -> bool {"], say: `Niz je pročitan. ${end.two == null ? "Nijedan broj nije skinut sa steka, dakle niz nigde ne opada" : `Levo od svog „tri“ nijedno „dva“ nije dočekalo manji broj`}. Odgovor je ${code("false")}.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, y = floor(a) + 74, rest = (i) => (i > f.i ? "seen" : "idle");
      return [...chart(a, Object.fromEntries(a.map((_, i) => [i, f.st?.[i] ?? rest(i)]))), ...(f.path ? path(a, f.path) : []), note(a, f.note),
        name("sn", y, "stek, vrh levo"), ...(f.stack.length ? f.stack.map((i, d) => mark.cell("k" + i, X(n - 1 - d, n), y, 50, 26, show(a[i]), { size: size(a[i]), state: i === f.i ? "active" : "idle" })) : [mark.text("se", 134, y + 18, "prazan", { cls: "label", size: 13 })]),
        name("tn", y + 46, "dva"), mark.cell("two", 134, y + 46, 50, 26, f.two == null ? "–" : show(a[f.two]), { size: f.two == null ? 16 : size(a[f.two]), state: f.two == null ? "ghost" : "found" })];
    },
    article: [
      ["Ideja", `<p>Broj sme da bude „dva“ tek kad se zna da levo od njega stoji veći. Zdesna gledano, to je pitanje „kad stiže prvi veći“, a na njega odgovara ${concept("monotoni-stek", "monotoni stek")}. Ko je skinut, dobio je svoje „tri“. Od svih takvih pamti se samo najveći.</p>`],
      ["Zašto je najveće „dva“ dovoljno", `<p>Broj x je „jedan“ ako je manji od nekog „dva“ desno od sebe, uz „tri“ između. Ako je manji od bilo kog kandidata, manji je i od najvećeg. Mesta ne smetaju: svaki kandidat i njegovo „tri“ su već pročitani, dakle oba stoje desno od x.</p>`],
      ["Zašto je poslednji skinut uvek najveći", `
        <p>Tvrdnja: <b>nijedan broj na steku nije manji od „dva“</b>. Na početku važi, jer „dva“ nema. Zatim, u svakom koraku:</p>
        <ul><li>novi broj x prođe proveru, dakle nije manji od „dva“;</li>
        <li>skidaju se brojevi od najmanjeg ka većem, pa ono što ostane nije manje od poslednjeg skinutog;</li>
        <li>x je veći od svih skinutih, pa sme na stek.</li></ul>
        <p>Pošto skinuti dolazi sa steka, nije manji od dotadašnjeg „dva“. Zato je dovoljno prepisati vrednost, i ${code("max")} ne treba.</p>`],
      ["Zašto se obrazac ne može promašiti", `<p>Neka obrazac postoji na mestima i, j, k. Kad stigne „tri“ sa mesta j, broj sa mesta k je ili već skinut, ili je još na steku i manji je, pa se skida sada. U oba slučaja „dva“ od tada nije manje od njega. Kad stigne broj sa mesta i, manji je od „dva“, ako odgovor nije nađen i pre toga.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: svaki broj se jednom stavi i najviše jednom skine. <b>Dodatna memorija, O(1)</b>: stek stoji u samom ulazu.</p>`],
      ["Zašto stek sme u ulaz", `<p>Kad je na redu mesto i, pročitano je n − 1 − i brojeva, i na steku ih nema više od toga. Vrh je zato desno od mesta i. Novi broj ide najviše na samo mesto i, koje je upravo pročitano, pa se nijedan nepročitan broj ne gubi. U rastućem nizu se ništa ne skida, i tada svaki broj ostane tačno na svom mestu.</p>
        <p>Isti postupak koristi i ${problem("0255", "verify_preorder_sequence_in_binary_search_tree", "u_nizu", "zadatak 255")}. Cena je što se ulaz menja; ovde je funkcija njegov vlasnik, pa to nikome ne smeta.</p>`],
      ["Srodni stekovi", `<p>Isti stek, sa drugim pitanjem u trenutku skidanja, rešava i ${problem("0084", "largest_rectangle", "stek", "Largest Rectangle in Histogram")}. U zadatku ${problem("0239", "sliding_window_maximum", "monotoni", "Sliding Window Maximum")} se brojevi skidaju i sa druge strane, jer prozor zastareva; ovde ništa ne zastareva.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("two")} je ${code("Option<i32>")}. ${code("None")} je manje od svakog ${code("Some")}, pa ${code("Some(x) < two")} bez „dva“ nikad nije tačno. Zato poseban uslov ne treba.</li>
        <li>${code("let x = nums[i]")} kopira broj pre nego što stek možda piše baš na to mesto.</li>
        <li>${code("top < nums.len()")} stoji pre čitanja vrha: ${code("&&")} drugi deo ne računa kad je stek prazan.</li>
        <li>Jednak broj ostaje na steku, jer „tri“ mora da bude strogo veće.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 456, title: "132 Pattern", difficulty: "Srednje", url: "https://leetcode.com/problems/132-pattern/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: pitanje da li negde postoji raspored mali, veliki, srednji se u programima skoro ne sreće; najveći rast ili pad kroz vreme je na kartici najveci-rast",
      summary: "Postoje li u nizu tri broja redom kao 1, 3, 2: najmanji, najveći, pa strogo srednji.",
      topics: ["Array", "Stack", "Subsequence and subarray"],
      techniques: ["Brute force", "Forward and backward passes", "In-place modification", "Monotonic stack", "Prefix maxima"],
      structures: ["BTreeSet", "Stack", "Vec"],
      rust: ["any and all", "i32::MIN and i32::MAX", "rev", "zip"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 40 }],
      presets: [
        { label: "Prvi parovi ne uspevaju", values: { a: "7, 8, 2, 3, 9, 4, 1, 7" } },
        { label: "LeetCode 1: samo raste", values: { a: "1, 2, 3, 4" } },
        { label: "LeetCode 2", values: { a: "3, 1, 4, 2" } },
        { label: "LeetCode 3", values: { a: "-1, 3, 2, 0" } },
        { label: "Jednaki nisu obrazac", values: { a: "1, 3, 3, 1, 3" } },
        { label: "Parova ima, obrasca nema", values: { a: "7, 8, 9, 4, 6, 1, 2" } },
      ],
      parse(q) {
        const items = q.a.replace(/−/g, "-").replace(/[[\]]/g, "").split(/[\s,]+/).filter(Boolean);
        if (!items.length || items.length > MAX_N) throw new Error(`niz: za prikaz treba od 1 do ${MAX_N} brojeva.`);
        if (items.some((s) => !/^-?\d+$/.test(s) || Math.abs(+s) > 999)) throw new Error("niz: za prikaz su celi brojevi od −999 do 999.");
        return { a: items.map((s) => Number(s) || 0) };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), top = 1 + Math.floor(rnd() * 12), slope = Math.floor(rnd() * 5) - 2;
        return { a: Array.from({ length: n }, (_, i) => Math.floor(rnd() * 2 * top) - top + i * slope || 0) };
      },
      /** Nezavisno od scena: sve trojke mesta. */
      valid: ({ a }, ans) => ans === a.some((x, i) => a.some((y, j) => j > i && y > x && a.some((z, k) => k > j && z > x && z < y))),
    },
    scenes: [task, triples, lowest, ordered, stack],
    compare: {
      nLabel: "dužina niza",
      layouts: [["rising", "samo raste"], ["without", "izmešano, bez obrasca"], ["random", "slučajni brojevi"]],
      race: [10, 100, 1000],
      benchNote: "Medijana 11 merenja (najduži pozivi tri), <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz. U prva dva rasporeda obrasca nema, pa se čita sve; u slučajnom je skoro uvek odmah tu. Sve trojke preko 1.000 i najmanji levo preko 10.000 brojeva nisu mereni kad obrasca nema. U vreme ulazi i oslobađanje ulaza.",
      verdictTitle: "Izabrano: monotoni stek zdesna",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 200000, up = at("rising", N), w = at("without", N), k = at("rising", 1000), m = at("rising", 10000), r = at("random", N);
        const names = { all_triples: "sve trojke", lowest_left: "najmanji levo", ordered_right: "uređen skup" }, kinds = { rising: "samo raste", without: "izmešano bez obrasca", random: "slučajni" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).map((c) => [l, c, bench[l].filter((b) => b[c] != null && b[c] < b.monotonic_stack * 0.9)])).filter(([, , rs]) => rs.length)
          .map(([l, c, rs]) => { const x = rs.reduce((p, q) => (q[c] / q.monotonic_stack < p[c] / p.monotonic_stack ? q : p)); return `${names[c]}, ${kinds[l]}, za n = ${rs.map((b) => num(b.n)).join(", ")}${rs.length > 1 ? `, a najviše za ${num(x.n)}` : ""}: ${t(x[c])} prema ${t(x.monotonic_stack)}`; });
        return `<p>Jedino linearno rešenje, i bez dodatnog niza. Najduži dozvoljen niz, ${num(N)} brojeva, bez obrasca pročita za ${t(up.monotonic_stack)} kad samo raste, a za ${t(w.monotonic_stack)} kad je izmešan.</p>
        <ul><li><b>Zašto ne uređen skup:</b> na istom rastućem nizu ${t(up.ordered_right)}, a na izmešanom ${t(w.ordered_right)}. Čuva sve brojeve desno, a treba samo najbolje „dva“.</li>
        <li><b>Zašto ne najmanji levo:</b> na rastućem nizu od ${num(10000)} brojeva ${t(m.lowest_left)} prema ${t(m.monotonic_stack)}, a zadatak dozvoljava dvadeset puta više.</li>
        <li><b>Zašto ne sve trojke:</b> već za ${num(1000)} rastućih brojeva ${t(k.all_triples)} prema ${t(k.monotonic_stack)}.</li>
        <li><b>Slučajni brojevi</b> ne razdvajaju rešenja po složenosti, jer je obrazac skoro odmah tu. Za ${num(N)} je najmanji levo ${t(r.lowest_left)}, a stek ${t(r.monotonic_stack)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 10 %: ${loses.join("; ")}.` : "ni na jednom merenom ulazu za više od 10 %."}</li></ul>`;
      },
      article: [
        ["Od čega svako rešenje polazi", `
          <table><thead><tr><th>rešenje</th><th>bira se</th><th>traži se</th><th>šta pamti</th></tr></thead><tbody>
          <tr><td>sve trojke</td><td>„jedan“ i „tri“</td><td>„dva“ desno</td><td>ništa</td></tr>
          <tr><td>najmanji levo</td><td>„tri“</td><td>„dva“ desno, prolazom</td><td>jedan broj</td></tr>
          <tr><td>uređen skup</td><td>„tri“</td><td>„dva“ desno, upitom</td><td>najmanje levo i sve desno</td></tr>
          <tr><td>monotoni stek</td><td>„jedan“</td><td>ništa, „dva“ je spremno</td><td>stek u ulazu i jedan broj</td></tr></tbody></table>`],
        ["Kad treba i sam obrazac", `<p>Stek vraća samo da ili ne. Za mesta je dovoljno da se uz „dva“ zapamti i ko ga je skinuo: to je „tri“. Animacija baš tako crta put.</p>`],
        ["Kad brojevi stižu uživo", `<p>Stek čita zdesna, pa mu treba ceo niz. Sleva može da se drži stek razmaka: uz svaki mogući „tri“ stoji najmanji broj pre njega, a novi broj pita da li pada u neki od tih razmaka. I to je linearno, ali treba paziti kad se razmaci zaklanjaju.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Stek razmaka sleva.</b> Ista struktura i ista složenost, uz dva broja po zapisu i duži dokaz.</li>
          <li><b>Stek u posebnom nizu.</b> Isti postupak, ulaz ostaje čitav, ali za 200.000 rastućih brojeva traži još bar 800 KB. Kad ulaz posle još treba, to je pravi oblik.</li>
          <li><b>Najmanji levo unapred, uz stek zdesna.</b> Čest oblik u objašnjenjima. Radi, ali pravi niz koji ovde ne treba.</li></ul>`],
      ],
    },
  });
})();
