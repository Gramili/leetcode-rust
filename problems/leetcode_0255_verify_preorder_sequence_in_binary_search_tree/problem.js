// Verify Preorder Sequence in Binary Search Tree: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbersN = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const listed = (a) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} i ${a.at(-1)}` : String(a[0]));
  const MAX_N = 10;

  // ---------- račun ----------
  /**
   * Stablo ispravnog početka niza i koraci steka. id čvora je mesto u nizu; `fail` je mesto prvog broja
   * koji ne može nigde, ili -1. Korak: skinuti čvorovi, `low` posle njih i stek posle upisa (mesta u nizu).
   */
  function model(a) {
    const nodes = [], steps = [];
    let stack = [], low = null, fail = -1;
    for (let i = 0; i < a.length; i++) {
      if (low != null && a[i] < a[low]) { fail = i; break; }
      const node = { id: i, val: a[i], left: null, right: null }, popped = [], over = stack.at(-1), lowBefore = low;
      while (stack.length && a[stack.at(-1)] < a[i]) popped.push(low = stack.pop());
      if (popped.length) nodes[low].right = node; else if (over != null) nodes[over].left = node;
      nodes.push(node);
      const kept = [...stack];
      stack = [...stack, i];
      steps.push({ popped, kept, low, lowBefore, stack, over });
    }
    return { nodes, root: nodes[0], steps, fail, low, ok: fail < 0 };
  }
  const levels = (n) => (n ? 1 + Math.max(levels(n.left), levels(n.right)) : 0);
  const answerText = (ok) => (ok ? "Odgovor je <b>true</b>." : "Odgovor je <b>false</b>.");

  // ---------- crtanje ----------
  const CW = 58, X = (i, n) => (W - n * CW) / 2 + i * CW;
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 16, ...o });
  const note = (key, y, t) => center(key, y, t, { cls: "label", size: 14 });
  /** Red polja oko sredine scene, sa natpisom iznad i rednim brojevima ispod. */
  const row = (key, y, name, values, look = () => "idle", numbered = false) => [note(key + "_", y - 10, name), ...values.flatMap((v, i) => [mark.cell(key + i, X(i, values.length), y, CW - 4, 36, v, { size: 16, state: look(i) }), ...(numbered ? [mark.text(key + "i" + i, X(i, values.length) + CW / 2 - 2, y + 50, i, { anchor: "middle", cls: "label", size: 11 })] : [])])];
  /** Stablo ispravnog početka niza; crtaju se samo čvorovi za koje `seen(id)` važi, ali na konačnim mestima. */
  function drawTree(m, seen, look) {
    const dy = Math.min(48, 205 / Math.max(1, levels(m.root) - 1));
    return tree.marks(m.root, { y: 128, dy, dx: 52, size: 32, look: (n) => ({ size: n.val > 9999 ? 9 : n.val > 999 ? 12 : 16, state: look(n.id) }) }).filter((x) => seen(Number(x.key.slice(1))));
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Da li postoji stablo sa ovim obilaskom", height: 390,
    lead: "Dat je niz različitih brojeva. Da li je to <b>preorder</b> nekog stabla pretrage, dakle redosled čvor, pa celo levo podstablo, pa celo desno?",
    frames({ a }) {
      const m = model(a), f = [], right = m.steps.findIndex((s) => s.popped.length), end = m.nodes.length;
      f.push({ shown: 0, text: "stablo nije dato, samo niz", say: `Niz ima ${numbersN(a.length)}. Stablo se ne dobija, nego se pita da li ono uopšte postoji.` });
      f.push({ shown: 1, at: 0, text: `koren: ${a[0]}`, say: `U preorderu je čvor uvek ispred svega što je ispod njega, pa prvi broj mora da bude koren: ${a[0]}.` });
      const falling = right < 0 ? end : right;
      if (falling > 1) f.push({ shown: falling, at: falling - 1, text: `${a.slice(0, falling).join(" > ")}`, say: `Dok brojevi opadaju, svaki je levo dete prethodnog. Drugog mesta nema: sve što je manje od čvora stoji levo od njega.` });
      if (right >= 0) {
        const s = m.steps[right], low = a[s.low], done = a.slice(0, right).filter((v) => v < low);
        f.push({ shown: right + 1, at: right, low: s.low, text: `posle ovoga ništa manje od ${low}`, say: `${a[right]} je veće od ${low}, pa ide desno od njega. <b>Desna strana dolazi tek kad je leva gotova.</b> Zato posle ovog trenutka više ne sme da stigne nijedan broj manji od ${low}.${done.length ? ` Deo stabla sa ${done.length > 1 ? "brojevima" : "brojem"} ${listed(done)} je zatvoren.` : ""}` });
        if (end > right + 1) f.push({ shown: end, at: end - 1, low: m.low, text: `posle ovoga ništa manje od ${a[m.low]}`, say: `Dalje isto. Svaki odlazak udesno podiže donju granicu, i ona nikad ne pada. Posle broja ${a[end - 1]} granica je ${a[m.low]}.` });
      }
      if (!m.ok) {
        const x = a[m.fail], before = a[m.fail - 1];
        f.push({ shown: end, bad: m.fail, low: m.low, text: `${x} < ${a[m.low]}`, say: `Stiže ${x}. ${x < before ? `Kad bi se gledao samo prethodni broj, sve bi izgledalo u redu: ${x} je manje od ${before}, pa bi moglo da bude njegovo levo dete.` : `Veće je od prethodnog broja, ${before}, pa samo po tome ne bi izgledalo sumnjivo.`} Ali sve što sada stiže je desno od ${a[m.low]}, a ${x} je manje. <b>Mesta za njega nema.</b>` });
      }
      f.push({ shown: end, bad: m.ok ? null : m.fail, done: true, answer: m.ok, text: m.ok ? "true" : "false", say: `${m.ok ? "Svaki broj je našao mesto, pa stablo postoji, i samo je jedno takvo." : `Nijedno stablo pretrage nema ovakav preorder.${m.fail < a.length - 1 ? " Ostatak niza to više ne može da popravi." : ""}`} ${answerText(m.ok)}` });
      return f;
    },
    draw(f, { a }) {
      const m = model(a);
      return [...row("a", 36, "preorder", a, (i) => (i === f.bad ? "compare" : i === f.at ? "active" : i < f.shown ? (f.done && m.ok ? "found" : "seen") : "idle")),
        ...drawTree(m, (id) => id < f.shown, (id) => (f.done && m.ok ? "found" : id === f.at ? "active" : id === f.low ? "compare" : "seen")), center("t", 376, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Neko je obišao stablo pretrage i zapisao vrednosti: prvo čvor, pa sve levo, pa sve desno. Proveri da li je dati niz mogao tako da nastane.</p>
        <pre>[5, 2, 1, 3, 6]  ->  true
[5, 2, 6, 1, 3]  ->  false</pre>
        <p>U drugom primeru se broj 6 nalazi desno od 5. Posle njega stiže 1, a sve manje od 5 je moralo da dođe ranije.</p>`],
      ["Zašto je dovoljan jedan niz", `
        <p>Kod običnog binarnog stabla jedan obilazak ne određuje oblik. Kod ${concept("binarno-stablo-pretrage", "stabla pretrage")} vrednost sama kaže na koju stranu ide, pa za ispravan niz postoji tačno jedno stablo. Vidi ${concept("stablo-iz-obilazaka", "Stablo iz obilazaka")}.</p>`],
      ["Zabranjen oblik", `
        <p>Niz je neispravan tačno onda kad u njemu postoje tri broja, ne obavezno susedna, u redosledu <b>srednji, najveći, najmanji</b>, na primer 2, 3, 1.</p>
        <p>Srednji je čvor, najveći je desno od njega, a najmanji bi morao levo. Pošto se levo obilazi pre desnog, najmanji je zakasnio. Obrnuto, ako takve trojke nema, sečenje na manje i veće uspeva u svakom koraku, pa se stablo može sklopiti.</p>`],
      ["Zamka: poređenje sa susedom", `
        <p>U početnom primeru poslednji broj, 9, stiže odmah posle 14. Samo prema njemu bi mogao da bude levo dete. Veći je i od korena 8. Smeta tek 10, od kog se otišlo desno. Granicu nije postavio sused, nego pretci od kojih se otišlo desno, i ti pretci mogu da budu daleko na početku niza.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Niz ima od 1 do 10.000 brojeva.</li>
        <li>Svaki je od 1 do 10.000, i svi su <b>različiti</b>.</li>
        <li>Dodatno pitanje: može li sa O(1) dodatne memorije? Četvrto rešenje odgovara na njega.</li></ul>`],
    ],
  };

  // ---------- 1. podela ----------
  const split = {
    id: "podela", tab: "1. Podela po korenu", name: "Podela po korenu", file: "split_parts", technique: ["Divide and conquer"], title: "Manji levo, veći desno, pa isto za oba dela", height: 390,
    time: "O(n²)", space: "O(h)",
    lead: "Prvi broj je koren. Iza njega prvo stoje svi manji, pa svi veći. Ako se posle većeg pojavi manji, niz nije ispravan. Isto pitanje se zatim postavi za oba dela.",
    pro: "Prati definiciju preordera; grešku kod korena nađe već u prvom prolazu", con: "Kod lanca se skoro ceo ostatak čita iznova za svaki čvor",
    why: [["Prednost", "Isto sečenje kasnije može i da sklopi stablo, a ne samo da odgovori da ili ne."], ["Mana", "Za 10.000 opadajućih brojeva je to oko 50 miliona poređenja."]],
    frames({ a }) {
      const f = [], roots = [];
      let reads = 0, first = true, bad = null;
      const LEAF = "let Some((&root, below)) = part.split_first() else {", CUT = "let bigger = below.iter().position(|&x| x > root);", ALL = "right.iter().all(|&x| x > root) && valid(left) && valid(right)";
      f.push({ reads, roots: [], part: [0, a.length], hl: ["valid(&preorder)"], text: "ceo niz", say: `Kreće se od celog niza. Dok se ne dokaže suprotno, to je jedno stablo.` });
      const go = (lo, hi) => {
        if (lo >= hi) return true;
        const root = a[lo];
        roots.push(lo);
        if (hi - lo === 1) { f.push({ reads, roots: [...roots], part: [lo, hi], at: lo, hl: [LEAF], text: `${root}: nema ostatka`, say: `Deo sa jednim brojem, ${root}, je list. Nema šta da se podeli.` }); return true; }
        let mid = lo + 1;
        while (mid < hi) { reads++; if (a[mid] > root) break; mid++; }
        const left = a.slice(lo + 1, mid), right = a.slice(mid, hi);
        f.push({ reads, roots: [...roots], part: [lo, hi], at: lo, mid, hl: [CUT], text: `levo: ${left.join(", ") || "ništa"}   |   desno: ${right.join(", ") || "ništa"}`, say: `Koren ovog dela je ${root}. ${right.length ? `Prvi veći od njega je ${a[mid]}, i tu se seče.` : "Većeg od njega nema, pa je desna strana prazna."}${first && right.length ? " Sve pre reza je manje od korena, jer bi inače rez bio ranije. Za ono posle reza još treba proveriti da li je sve veće." : ""}` });
        if (right.length) first = false;
        const wrong = right.findIndex((x) => x < root);
        reads += wrong < 0 ? right.length : wrong + 1;
        if (wrong >= 0) {
          bad = mid + wrong;
          f.push({ reads, roots: [...roots], part: [lo, hi], at: lo, mid, bad, hl: [ALL], text: `${a[bad]} < ${root}, a stoji desno`, say: `U desnom delu stoji ${a[bad]}, a manje je od ${root}. To pripada levoj strani, koja je već završena. Delovi se dalje i ne gledaju, jer ${code("&&")} staje na prvom „ne“.` });
          return false;
        }
        if (right.length) f.push({ reads, roots: [...roots], part: [lo, hi], at: lo, mid, checked: true, hl: [ALL], text: `desno je sve veće od ${root}`, say: `Desni deo je ceo veći od ${root}. ${left.length ? `Sada levi deo, pa onda desni.` : "Levi je prazan, pa ostaje samo desni."}` });
        return go(lo + 1, mid) && go(mid, hi);
      };
      const ok = go(0, a.length);
      f.push({ reads, roots: [...roots], bad, done: true, answer: ok, hl: ["pub fn verify_preorder"], text: String(ok), say: `${ok ? `Svaki deo je ispravno podeljen. Za ${numbersN(a.length)} ${plural(reads, "je bilo potrebno", "su bila potrebna", "je bilo potrebno")} ${reads} ${plural(reads, "poređenje", "poređenja", "poređenja")}.` : `Greška je nađena posle ${reads} ${plural(reads, "poređenja", "poređenja", "poređenja")}.`} ${answerText(ok)}` });
      return f;
    },
    draw(f, { a }) {
      const m = model(a), inside = (i) => f.part && i >= f.part[0] && i < f.part[1];
      const look = (i) => (f.done ? (i === f.bad ? "compare" : f.answer ? "found" : "seen") : !inside(i) ? "dim" : i === f.at ? "active" : i === f.bad ? "compare" : f.mid != null && i >= f.mid ? (f.checked ? "found" : "idle") : f.mid != null ? "seen" : "idle");
      return [...row("a", 36, `poređenja do sada: ${f.reads}`, a, look), ...drawTree(m, (id) => f.roots.includes(id), (id) => (f.done && f.answer ? "found" : id === f.at ? "active" : "seen")), center("t", 376, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Preorder stabla ima uvek isti sastav: koren, pa preorder levog podstabla, pa preorder desnog. Granica između ta dva dela se vidi po vrednostima, jer je levo sve manje, a desno sve veće. Ostanu dva manja ista pitanja, a to je ${concept("podeli-pa-vladaj", "podeli pa vladaj")}.</p>`],
      ["Zašto je tačno", `
        <p>Ako provera uspe na svakom delu, stablo može da se sklopi: koren, levo ono što je dala leva polovina, desno ono što je dala desna. Ako u desnom delu postoji manji od korena, imamo zabranjenu trojku: koren, prvi veći, i taj manji.</p>`],
      ["Zašto se levi deo ne proverava", `
        <p>${code("position")} staje na prvom većem. Sve pre njega nije veće, a pošto su brojevi različiti, manje je od korena. Desni deo počinje većim brojem, ali o ostalima iza njega se ne zna ništa, pa se oni proveravaju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b> u najgorem slučaju. Za svaki koren se ceo njegov deo pročita jednom. Kad se stablo deli otprilike popola, to je n na svakom od log n nivoa. Kod lanca je deo svaki put kraći samo za jedan: 10.000 brojeva traži oko 50 miliona poređenja.</p>
        <p><b>Memorija, O(h)</b>: delovi su isečci istog niza i ništa se ne kopira, ali rekurzija ide u dubinu koliko i stablo.</p>`],
      ["Kada je ovo ipak najbrže", `
        <p>Ako je manji broj zalutao na desnu stranu samog korena, nađe se u prvom prolazu, a on je običan niz poređenja sa istim brojem. Ostala rešenja do te greške moraju da obrade sve brojeve pre nje. Brojke su u poređenju.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("split-first", "split_first")} odjednom da koren i ostatak, a za prazan deo ${code("None")}.</li>
        <li>${concept("position", "position")} vraća mesto prvog većeg, ili ${code("None")} ako ga nema. ${code("unwrap_or(below.len())")} tada seče na kraju, pa je desni deo prazan.</li>
        <li>${concept("any-i-all", "all")} nad praznim delom vraća ${code("true")}, pa čvor bez desnog deteta nije poseban slučaj.</li></ul>`],
    ],
  };

  // ---------- 2. granice ----------
  const edge = (v) => (v == null ? "bez granice" : v);
  const between = (low, high) => (low == null && high == null ? "dozvoljen je bilo koji broj" : low == null ? `dozvoljeno: manje od ${high}` : high == null ? `dozvoljeno: veće od ${low}` : `dozvoljeno: od ${low} do ${high}, bez krajeva`);
  const bounds = {
    id: "granice", tab: "2. Granice", name: "Granice za svako mesto", file: "value_bounds", technique: ["Recursion", "Tree from traversals"], title: "Broj ulazi samo tamo gde sme da stoji", height: 390,
    time: "O(n)", space: "O(h)",
    lead: "Stablo se sklapa u mislima. Svako slobodno mesto ima donju i gornju granicu. Ako sledeći broj staje između njih, zauzima mesto. Ako ne staje, mesto ostaje prazno i pita se sledeće.",
    pro: "Svaki broj se uzme tačno jednom; isti oblik vraća i samo stablo", con: "Dva poziva po broju, a dubina poziva prati dubinu stabla",
    why: [["Prednost", "Od njega do funkcije koja pravi stablo iz preordera je samo jedan korak."], ["Mana", "Lanac od 10.000 brojeva otvara 10.000 poziva jedan u drugom."]],
    frames({ a }) {
      const f = [];
      let pos = 0, told = false, skipped = false, over = false;
      const snap = (o) => f.push({ pos, shown: pos, ...o });
      const TEST = "if root <= low || root >= high {", TAKE = "*rest = after;", L = "take_tree(rest, low, root);", R = "take_tree(rest, root, high);";
      snap({ low: null, high: null, hl: ["take_tree(&mut rest, i32::MIN, i32::MAX);"], text: between(null, null), say: "Prvo slobodno mesto je koren. Za njega nema nikakvog ograničenja, pa su granice najmanji i najveći broj tipa." });
      const go = (low, high, whose, side) => {
        const LO = low == null ? null : a[low], HI = high == null ? null : a[high], where = whose == null ? "koren" : `${side} od ${a[whose]}`;
        if (pos === a.length) {
          if (!over) snap({ at: pos - 1, text: "svi brojevi su raspoređeni", hl: ["let Some((&root, after)) = rest.split_first() else {"], say: "Brojeva više nema. Sva preostala mesta su prazna, i pozivi se redom završavaju." });
          over = true;
          return;
        }
        const x = a[pos], fits = (LO == null || x > LO) && (HI == null || x < HI);
        if (!fits) {
          snap({ next: pos, whose, hl: [TEST], text: `${where}: ${between(LO, HI)}`, say: `Mesto ${where} traži ${LO == null ? `manje od ${HI}` : HI == null ? `veće od ${LO}` : `broj između ${LO} i ${HI}`}, a na redu je ${x}. Ne staje, pa mesto ostaje prazno.${skipped ? "" : " <b>To još nije greška</b>: možda broj pripada nekom pretku."}` });
          skipped = true;
          return;
        }
        const i = pos++;
        snap({ at: i, whose, hl: whose == null ? [TAKE] : [TAKE, side === "levo" ? L : R], text: `${where}: ${between(LO, HI)}`, say: `${x} ${whose == null ? "postaje koren" : `staje na mesto ${where}`}.${told ? "" : ` Ispod njega nastaju dva nova mesta: levo sa gornjom granicom ${x}, i desno sa donjom granicom ${x}. Druga granica se nasleđuje.`}` });
        told = true;
        go(low, i, i, "levo");
        go(i, high, i, "desno");
      };
      go(null, null, null, "");
      const ok = pos === a.length;
      snap({ done: true, bad: ok ? null : pos, answer: ok, hl: ["rest.is_empty()"], text: String(ok), say: `${ok ? "Niz je prazan, dakle svaki broj je našao svoje mesto." : `Sva mesta su ponuđena, a ${a.length - pos === 1 ? `broj ${a[pos]} je ostao` : `${numbersN(a.length - pos)}, počev od ${a[pos]}, ${plural(a.length - pos, "je ostao", "su ostala", "je ostalo")}`} bez svog.`} ${answerText(ok)}` });
      return f;
    },
    draw(f, { a }) {
      const m = model(a);
      return [...row("a", 36, `raspoređeno: ${f.pos} od ${a.length}`, a, (i) => (f.done ? (f.answer ? "found" : i === f.bad ? "compare" : i < f.pos ? "seen" : "idle") : i === f.at ? "active" : i === f.next ? "compare" : i < f.pos ? "seen" : "idle")),
        ...drawTree(m, (id) => id < f.shown, (id) => (f.done && f.answer ? "found" : id === f.at ? "active" : id === f.whose ? "compare" : "seen")), center("t", 376, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Umesto da se niz seče, on se čita redom, a za svako mesto u stablu se zna šta tamo sme da stoji. Granice su iste kao u zadatku <a href="../leetcode_0098_validate_bst/index.html#granice">Validate Binary Search Tree</a>. Tamo je stablo dato, a ovde nastaje usput.</p>`],
      ["Zašto broj koji ne staje nije greška", `
        <p>Posle lista 1 u nizu ${code("[5, 2, 1, 3, 6]")} stiže 3. Ne staje ni levo ni desno od 1, ali staje desno od 2. Funkcija zato samo ostavi mesto prazno i vrati se, a isti broj ponudi pretku. Greška je tek ako se vrati iz korena, a niz nije potrošen.</p>`],
      ["Zašto su potrebne obe granice", `
        <p>Primamljivo je pamtiti samo gornju. Za ispravan niz to je dovoljno, i zato se često viđa u funkcijama koje od preordera prave stablo. Ali za ${code("[5, 6, 1]")} bi broj 1 prošao kao levo dete od 6. Donja granica 5, nasleđena od korena, to sprečava.</p>`],
      ["Zašto je tačno", `
        <p>Mesta se nude istim redom kojim ih obilazi preorder. Broj koji ne staje na neko mesto ne staje ni bilo gde ispod njega, jer su tamo granice samo uže. Zato svaki broj dobije prvo mesto na kom sme da bude, a pošto su intervali slobodnih mesta razdvojeni, ono je i jedino.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: koren, i po dva poziva za svaki broj, dakle najviše 2n + 1. <b>Memorija, O(h)</b> za otvorene pozive. Najgori je lanac, sa 10.000 poziva jedan u drugom, a stack je ograničen.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("rest: &mut &[i32]")} je promenljiva veza ka ${concept("isecak", "isečku")}. ${code("*rest = after")} pomeri početak isečka za sve pozive odjednom; sami brojevi se ne diraju.</li>
        <li>Granice su ${concept("min-max", "i32::MIN i i32::MAX")}. To je bezbedno jer su vrednosti od 1 do 10.000. Kad bi smele da budu bilo koji ${code("i32")}, trebalo bi ${code("i64")} ili ${code("Option")}.</li></ul>`],
    ],
  };

  // ---------- 3. stek predaka ----------
  const stackScene = {
    id: "stek", tab: "3. Stek predaka", name: "Stek predaka", file: "ancestor_stack", technique: ["Monotonic stack"], title: "Ko još čeka svoju desnu stranu", height: 460,
    time: "O(n)", space: "O(h)",
    lead: "Na steku su čvorovi čija desna strana još nije počela. Kad stigne broj veći od vrha, vrh se skida, i postaje nova donja granica. Broj manji od granice je greška.",
    pro: "Jedan prolaz, bez rekurzije; radi i kad brojevi stižu jedan po jedan", con: "Za opadajući niz stek naraste do svih n brojeva",
    why: [["Prednost", "Ne treba mu ceo niz unapred, pa ume da prati i tok podataka."], ["Mana", "Stek je drugi niz pored ulaza, a mesta za njega već ima u samom ulazu."]],
    frames({ a }) {
      const m = model(a), f = [], POP = ["low = top;", "stack.pop();"], PUSH = "stack.push(x);", TEST = "if x < low {";
      let saidPop = false, saidMany = false;
      f.push({ shown: 0, stack: [], low: null, hl: ["let mut low = i32::MIN;"], say: "Stek je prazan, a donje granice još nema, jer se nigde nije otišlo desno." });
      m.steps.forEach((s, i) => {
        const x = a[i];
        if (s.popped.length) {
          const gone = s.popped.map((k) => a[k]);
          f.push({ shown: i, next: i, stack: s.kept, gone: s.popped, low: s.low, hl: POP, say: `Stiže ${x}. ${gone.length > 1 ? `Sa vrha se skidaju ${listed(gone)}, jer su svi manji od ${x}.` : `Veće je od vrha, ${gone[0]}, pa se on skida.`} ${saidPop ? "" : gone.length > 1 ? "Leva strana svakog skinutog je gotova, a desno dete dobija samo poslednji. " : "Skinuti čvor je dobio desno dete, dakle njegova leva strana je gotova. "}Nova granica je ${gone.length > 1 ? `poslednji skinut, ${a[s.low]}` : a[s.low]}.${gone.length > 1 && !saidMany ? " On je najveći od skinutih, jer vrednosti na steku od vrha ka dnu rastu." : ""}` });
          saidPop = true;
          if (gone.length > 1) saidMany = true;
        }
        f.push({ shown: i + 1, at: i, stack: s.stack, low: s.low, hl: s.popped.length || !i ? [PUSH] : [TEST, PUSH], say: `${!i ? `Prvi broj, ${x}, je koren. Ide na stek, jer njegova desna strana tek treba da dođe.` : s.popped.length ? `${x} je desno dete čvora ${a[s.low]}, i ide na stek.` : `${x} je manje od vrha, ${a[s.over]}${s.low != null ? `, a veće od granice ${a[s.low]}` : ""}. To je njegovo levo dete, i ide na stek.`}` });
      });
      const s = m.steps.at(-1);
      if (!m.ok) f.push({ shown: m.fail, bad: m.fail, stack: s.stack, low: m.low, hl: [TEST, "return false;"], say: `Stiže ${a[m.fail]}, a granica je ${a[m.low]}. Od čvora ${a[m.low]} se već otišlo desno, pa manje od njega više ne može da stigne. Stek se i ne gleda.` });
      const most = Math.max(...m.steps.map((q) => q.stack.length));
      f.push({ shown: m.nodes.length, bad: m.ok ? null : m.fail, stack: s.stack, low: m.low, done: true, answer: m.ok, hl: ["pub fn verify_preorder"], say: `${m.ok ? `Niz je pročitan do kraja, i nijedan broj nije bio ispod granice. Na steku ${plural(most, "je bio", "su bila", "je bilo")} najviše ${numbersN(most)}.` : "Dovoljan je jedan broj ispod granice."} ${answerText(m.ok)}` });
      return f;
    },
    draw(f, { a }) {
      const m = model(a), cells = f.stack.map((k) => a[k]);
      return [...row("a", 36, "preorder", a, (i) => (f.done && f.answer ? "found" : i === f.at ? "active" : i === f.next || i === f.bad ? "compare" : i < f.shown ? "seen" : "idle")),
        ...drawTree(m, (id) => id < f.shown, (id) => (f.done && f.answer ? "found" : id === f.at ? "active" : f.stack.includes(id) ? "idle" : id === f.low ? "compare" : f.gone?.includes(id) ? "ghost" : "seen")),
        note("s_", 378, f.stack.length ? "stack, vrh je desno" : "stack je prazan"), ...f.stack.map((k, i) => mark.cell("s" + k, X(i, cells.length), 388, CW - 4, 32, a[k], { size: 16, state: k === f.at ? "active" : "idle" })),
        center("t", 446, f.done ? String(f.answer) : f.bad != null ? `${a[f.bad]} < low = ${a[f.low]}` : f.low == null ? "low: još nema granice" : `low = ${a[f.low]}`)];
    },
    article: [
      ["Ideja", `
        <p>Sve što treba znati o dosadašnjem delu niza su dve stvari: ko još može da dobije desno dete, i koliko najmanje sme da bude sledeći broj. Prvo je stek predaka, a drugo jedan broj, ${code("low")}.</p>
        <p>Vrednosti na steku od dna ka vrhu opadaju, pa je to ${concept("monotoni-stek", "monotoni stek")}. Pitanje „od kog čvora se odlazi desno“ je isto što i „koji je najveći predak manji od novog broja“, a njega daje poslednji skinut.</p>`],
      ["Zašto je granica poslednji skinut", `
        <p>Kad stigne x, svi na steku manji od njega se skidaju. Od njih je najveći onaj najbliži dnu, jer vrednosti ka dnu rastu. x je u njegovoj desnoj strani, pa sve što sledi mora da bude veće od njega, dok se ne ode još više desno.</p>`],
      ["Zašto granica nikad ne pada", `
        <p>Svi na steku su veći od ${code("low")}: ili su bili tu kad je granica postavljena, pa ih novi broj nije nadmašio, ili su stigli kasnije i prošli proveru. Zato je svaki sledeći skinut veći od prethodne granice, i ${code("low")} sme samo da se zameni, bez traženja većeg od dva.</p>`],
      ["Zašto je tačno", `
        <p>Kad je broj ispod granice, postoji trojka: skinuti čvor, broj koji ga je skinuo i ovaj manji. Takav niz nema stablo. Kad nijedan nije ispod granice, svaki broj ima svoje mesto: levo od vrha, ili desno od poslednjeg skinutog.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svaki broj se jednom stavi i najviše jednom skine, i kad u jednom koraku ode njih mnogo. <b>Memorija, O(h)</b>: na steku su samo preci. Za opadajući niz su to svi brojevi.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("while let Some(&top) = stack.last()")} gleda vrh bez skidanja. Vidi ${concept("while-let", "while let")}. Od Rusta 1.86 isto radi i ${code("pop_if")}, ali se ne zna koju verziju ima sajt.</li>
        <li>${code("for x in preorder")} troši niz. To je u redu, jer ga je funkcija dobila u vlasništvo.</li></ul>`],
    ],
  };

  // ---------- 4. stek u nizu ----------
  const inPlace = {
    id: "u_nizu", tab: "4. Stek u nizu", name: "Stek u samom nizu", file: "in_place_stack", best: true, technique: ["Monotonic stack", "In-place modification"], title: "Pročitani deo niza je slobodan prostor", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Isti postupak, ali bez posebnog steka. Brojevi koji su pročitani više ne trebaju na svom mestu, pa početak niza služi kao stek, a <code>size</code> pamti dokle on ide.",
    pro: "Dva broja dodatne memorije, i nijedno zauzimanje", con: "Uništi ulazni niz, pa pozivalac mora da ga preda ili kopira",
    why: [["Zašto je izabrano", "Isto O(n) kao stek predaka, bez dodatne memorije, i osetno brže na kratkim nizovima."], ["Ključ", "Na steku nikad nema više brojeva nego što je pročitano, pa se upisom ne gubi ništa nepročitano."]],
    frames({ a }) {
      const m = model(a), f = [], now = [...a], WRITE = "preorder[size] = x;", SHRINK = ["size -= 1;", "low = preorder[size];"], TEST = "if x < low {";
      let size = 0, saidPop = false, saidOver = false, saidSame = false;
      const snap = (o) => f.push({ now: [...now], size, ...o });
      snap({ low: null, read: 0, hl: ["let mut size = 0;"], say: "Stek je početak samog niza, i za sada je dug nula. Ništa se ne zauzima." });
      m.steps.forEach((s, i) => {
        const x = a[i];
        if (s.popped.length) {
          size = s.kept.length;
          const gone = s.popped.map((k) => a[k]);
          snap({ read: i, next: i, low: s.low, hl: SHRINK, say: `Stiže ${x}. ${gone.length > 1 ? `Sa vrha odlaze ${listed(gone)}` : `Vrh ${gone[0]} je manji, pa odlazi`}, a granica je sada ${a[s.low]}.${saidPop ? "" : ` <b>Skidanje ništa ne briše</b>: samo ${code("size")} postane ${size}, i ta mesta se više ne računaju u stek.`}` });
          saidPop = true;
        }
        const old = now[size], same = size === i;
        now[size] = x;
        size++;
        snap({ read: i + 1, at: size - 1, low: s.low, hl: s.popped.length || !i ? [WRITE] : [TEST, WRITE], say: same ? `${i ? `${x} je manje od vrha${s.low != null ? ` i veće od granice ${a[s.low]}` : ""}, pa ide na stek.` : `${x} je koren i ide na stek.`}${saidSame ? "" : " Njegovo mesto na steku je baš ono na kom već stoji, pa se niz ne menja."}` : `${s.popped.length ? "" : `${x} je manje od vrha i veće od granice ${a[s.low]}. `}Broj ${x} se upisuje na mesto ${size - 1}, preko ${old}.${saidOver ? "" : ` Taj stari broj više nikome ne treba: mesto je pročitano, i nije deo steka.`}` });
        if (same) saidSame = true; else saidOver = true;
      });
      if (!m.ok) snap({ read: m.fail, bad: m.fail, low: m.low, hl: [TEST, "return false;"], say: `Broj ${a[m.fail]} sa mesta ${m.fail} je manji od granice ${a[m.low]}. Stigao je prekasno. Do njega je došao nepromenjen, jer se piše samo po mestima koja su već pročitana.` });
      snap({ read: m.ok ? a.length : m.fail, bad: m.ok ? null : m.fail, low: m.low, done: true, answer: m.ok, hl: ["pub fn verify_preorder"], say: `${m.ok ? "Svi brojevi su prošli. Od ulaznog niza je ostao stek na početku, i ostaci iza njega." : "Provera staje na prvom takvom broju."} Dodatna memorija su samo ${code("size")} i ${code("low")}. ${answerText(m.ok)}` });
      return f;
    },
    draw(f, { a }) {
      const look = (i) => (i === f.bad || i === f.next ? "compare" : i === f.at ? "active" : i < f.size ? "found" : i < f.read ? "ghost" : "idle");
      const out = [...row("a", 36, "kako je niz stigao", a, (i) => (i === f.bad || i === f.next || (f.at != null && i === f.read - 1) ? "compare" : i < f.read ? "seen" : "idle")), ...row("p", 128, "isti taj niz u memoriji, sada", f.now, look, true)];
      out.push(note("k", 212, f.size ? `stek su mesta ${f.size > 1 ? `od 0 do ${f.size - 1}` : "0"}; isprekidano je pročitano i slobodno` : "stek je prazan"));
      out.push(mark.cell("size", 200, 244, 160, 40, `size = ${f.size}`, { size: 17 }), mark.cell("low", 400, 244, 160, 40, f.low == null ? "low: nema" : `low = ${a[f.low]}`, { size: 17, state: f.bad != null ? "compare" : "idle" }));
      out.push(center("t", 316, f.done ? String(f.answer) : f.bad != null ? `${a[f.bad]} < ${a[f.low]}` : f.next != null ? `na redu je ${a[f.next]}` : f.at != null ? `upisano na mesto ${f.at}` : "ništa još nije pročitano"));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Stek predaka raste za najviše jedan po pročitanom broju. Posle i pročitanih brojeva zauzima najviše i mesta, a baš toliko ih je na početku niza već iskorišćeno. Zato može da stane tamo. Tehnika je ${concept("izmena-u-mestu", "izmena u mestu")}: piše se uvek iza mesta do kog se stiglo sa čitanjem.</p>`],
      ["Zašto se ništa ne izgubi", `
        <p>Pre obrade mesta i važi ${code("size <= i")}. Na početku je 0 ≤ 0. Skidanje samo smanjuje ${code("size")}, a upis ga poveća za jedan, baš kad i i poraste za jedan. Upis ide na mesto ${code("size")}, koje je najviše i, a broj sa mesta i je već u promenljivoj x.</p>`],
      ["Zašto je tačno", `
        <p>Prvih ${code("size")} mesta u svakom trenutku sadrži isto što i stek iz prethodnog rešenja, istim redom. Poređenja su ista, pa je i odgovor isti.</p>`],
      ["Kome to smeta", `
        <p>Funkcija dobija ${code("Vec<i32>")} u vlasništvo, pa ga pozivalac posle poziva ionako nema. Da je parametar ${code("&[i32]")}, izmena ne bi mogla ni da se prevede, a kopija bi poništila uštedu. Ako niz treba i posle, bolji izbor je stek predaka.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: najviše n upisa i n skidanja. <b>Memorija, O(1)</b>: dva broja, i za niz od 10.000. Stek predaka bi za opadajući niz te dužine zauzeo još bar 40 KB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("mut preorder: Vec<i32>")} dozvoljava izmenu sopstvenog niza. Pozivalac to ne vidi i ne mora ništa da menja.</li>
        <li>Petlja ide po mestima, ${code("for i in 0..preorder.len()")}. Kroz ${code("for x in &preorder")} ne bi moglo: dok traje pozajmica za čitanje, u niz ne sme da se piše.</li>
        <li>${code("size > 0 &&")} mora da stoji prvo. Zahvaljujući tome se ${code("size - 1")} ne računa kad je stek prazan, a kod ${code("usize")} bi to bilo ispod nule.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 255, title: "Verify Preorder Sequence in Binary Search Tree", difficulty: "Srednje", url: "https://leetcode.com/problems/verify-preorder-sequence-in-binary-search-tree/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: zapis stabla u programima uz vrednost nosi i roditelja ili dubinu, pa se oblik ne pogađa iz samih brojeva; stek predaka je na stranici Monotoni stek",
      summary: "Da li je niz različitih brojeva preorder nekog stabla pretrage, uz O(1) dodatne memorije.",
      topics: ["Array", "Binary search tree", "Recursion", "Stack"],
      techniques: ["Divide and conquer", "In-place modification", "Monotonic stack", "Recursion", "Tree from traversals"],
      structures: ["Binary search tree", "Stack", "Vec"],
      rust: ["any and all", "i32::MIN and i32::MAX", "let else", "position", "push and pop", "Slice", "split_at", "split_first and split_last", "while let"],
    },
    input: {
      fields: [{ id: "a", label: "preorder", size: 38 }],
      presets: [
        { label: "Kasni broj na kraju", values: { a: "8, 3, 1, 6, 4, 10, 14, 9" } },
        { label: "LeetCode 1", values: { a: "5, 2, 1, 3, 6" } },
        { label: "LeetCode 2", values: { a: "5, 2, 6, 1, 3" } },
        { label: "Isti primer, ispravan", values: { a: "8, 3, 1, 6, 4, 10, 14, 12" } },
        { label: "Opadajući: lanac levo", values: { a: "7, 6, 5, 4, 3, 2, 1" } },
        { label: "Rastući: lanac desno", values: { a: "1, 2, 3, 4, 5, 6, 7" } },
        { label: "Najmanji neispravan", values: { a: "2, 3, 1" } },
        { label: "Jedan broj", values: { a: "4" } },
      ],
      parse(q) {
        const items = q.a.split(",").map((s) => s.trim()).filter(Boolean);
        if (!items.length || items.length > MAX_N) throw new Error(`preorder: za prikaz treba od 1 do ${MAX_N} brojeva, razdvojenih zarezom.`);
        if (items.some((s) => !/^\d+$/.test(s) || +s < 1 || +s > 10000)) throw new Error("preorder: brojevi su celi, od 1 do 10.000.");
        const a = items.map(Number);
        if (new Set(a).size < a.length) throw new Error("preorder: svi brojevi moraju da budu različiti.");
        return { a };
      },
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n), n = 1 + r(MAX_N), top = rnd() < 0.2 ? 10000 : 30, set = new Set();
        while (set.size < n) set.add(1 + r(top));
        const sorted = [...set].sort((x, y) => x - y), walk = (part) => { if (!part.length) return []; const k = r(part.length); return [part[k], ...walk(part.slice(0, k)), ...walk(part.slice(k + 1))]; };
        const a = walk(sorted);
        if (rnd() < 0.5) { const i = r(n), j = r(n); [a[i], a[j]] = [a[j], a[i]]; }
        return { a };
      },
      /** Nezavisno od scena: neispravan je tačno kad postoji trojka srednji, najveći, najmanji. */
      valid: ({ a }, ans) => ans === !a.some((x, i) => a.some((y, j) => j > i && y > x && a.some((z, k) => k > j && z < x))),
    },
    scenes: [task, split, bounds, stackScene, inPlace],
    compare: {
      nLabel: "dužina niza",
      layouts: [["random", "nasumično stablo"], ["falling", "opadajući"], ["rising", "rastući"], ["late", "greška na kraju"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Kod nasumičnog oblika svaki poziv dobija drugačiji niz. „Greška na kraju“ je nasumično stablo kome je najmanji broj premešten na poslednje mesto. U vreme ulazi i oslobađanje ulaznog niza, jednako za sva rešenja.",
      verdictTitle: "Izabrano: stek u samom nizu",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 10000, r = at("random", N), s = at("random", 10), f = at("falling", N), fs = at("falling", 10), l = at("late", N);
        const names = { value_bounds: "granice", ancestor_stack: "stek predaka" }, kinds = { random: "nasumično", falling: "opadajući", rising: "rastući", late: "greška na kraju" };
        const loses = Object.keys(kinds).flatMap((k) => bench[k].flatMap((o) => Object.keys(names).filter((q) => o[q] < o.in_place_stack * 0.97).map((q) => `${names[q]}, ${kinds[k]}, n = ${num(o.n)}: ${t(o[q])} prema ${t(o.in_place_stack)}`)));
        return `<p>O(n) vremena i O(1) dodatne memorije. Za ${num(N)} brojeva nasumičnog stabla treba mu ${t(r.in_place_stack)}.</p>
        <ul><li><b>Zašto ne podela po korenu:</b> kod lanca je kvadratna. Za ${num(N)} opadajućih brojeva traje ${t(f.split_parts)}, a izabrano ${t(f.in_place_stack)}. Na nasumičnom stablu je odnos ${x(r.split_parts, r.in_place_stack)}.</li>
        <li><b>Zašto ne granice:</b> isti red veličine, ali uz dva poziva po broju. Za ${num(N)} brojeva je odnos ${x(r.value_bounds, r.in_place_stack)} na nasumičnom stablu i ${x(f.value_bounds, f.in_place_stack)} na opadajućem nizu, gde su pozivi najdublji.</li>
        <li><b>Zašto ne stek predaka:</b> radi ista poređenja, ali mora da zauzme niz i da ga povećava. Za 10 brojeva je odnos ${x(s.ancestor_stack, s.in_place_stack)} na nasumičnom stablu i ${x(fs.ancestor_stack, fs.in_place_stack)} na opadajućem nizu. Za ${num(N)} je ${x(r.ancestor_stack, r.in_place_stack)} i ${x(f.ancestor_stack, f.in_place_stack)}: zauzimanja su tada mali deo posla, pa ostaje samo ušteda memorije.</li>
        <li><b>Gde izabrano gubi:</b> od podele po korenu, kad je greška desno od samog korena, a daleko od početka. Podela je nađe u prvom prolazu: ${t(l.split_parts)} prema ${t(l.in_place_stack)} za ${num(N)} brojeva, dakle ${x(l.in_place_stack, l.split_parts)} puta brže. Unapred se ne zna da će greška biti baš tu, a cena za lanac je mnogo veća od te uštede.${loses.length ? ` Od ostalih je sporije za više od 3 % ovde: ${loses.join("; ")}.` : ""}</li></ul>`;
      },
      article: [
        ["Isto pitanje, četiri puta", `
          <p>Sva rešenja traže broj koji je zakasnio, a razlikuju se po tome šta o ranijim brojevima pamte.</p>
          <table><thead><tr><th>rešenje</th><th>šta se pamti</th><th>kad javlja grešku</th></tr></thead><tbody>
          <tr><td>podela po korenu</td><td>početak i kraj dela</td><td>manji od korena u desnom delu</td></tr>
          <tr><td>granice</td><td>interval svakog otvorenog mesta</td><td>na kraju, ako je nešto ostalo</td></tr>
          <tr><td>stek predaka</td><td>preci bez desnog deteta, i jedna granica</td><td>odmah, na tom broju</td></tr>
          <tr><td>stek u nizu</td><td>isto, u pročitanom delu ulaza</td><td>odmah, na tom broju</td></tr></tbody></table>`],
        ["Zašto dugačak nasumičan niz ne teče brže", `
          <p>Rešenja sa stekom za svaki broj odlučuju koliko da skinu. Kod opadajućeg i rastućeg niza je odluka uvek ista, i procesor je pogađa unapred. Kod nasumičnog stabla nije, pa za isti broj koraka treba više vremena. To važi za oba, i zato se njihove brojke za veliko n skoro poklapaju.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Niz posle provere više ne treba:</b> stek u samom nizu.</li>
          <li><b>Niz mora da ostane, ili brojevi stižu jedan po jedan:</b> stek predaka.</li>
          <li><b>Treba i samo stablo:</b> granice, uz pravljenje čvora umesto pukog pomeranja početka.</li>
          <li><b>Kratki nizovi i što manje razmišljanja:</b> podela po korenu.</li></ul>`],
        ["Postorder", `
          <p>Za postorder (levo, desno, čvor) važi isto u ogledalu. Pročitan otpozadi, on daje čvor, pa desno, pa levo. Dovoljno je ići od kraja i okrenuti sva poređenja: na steku vrednosti rastu, a granica je gornja.</p>
          <p>Za inorder nema šta da se radi sa stekom: niz mora samo da raste.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dodavanje u stablo pretrage.</b> Ubaci brojeve redom, obiđi dobijeno stablo i uporedi. Tačno je, i testovi ga koriste kao uzor, ali za lanac je O(n²) i pravi celo stablo zbog odgovora da ili ne.</li>
          <li><b>Traženje trojke srednji, najveći, najmanji</b> sa tri petlje. Direktno po dokazu, ali O(n³). Animacija tako proverava svoje odgovore.</li>
          <li><b>Sortiran niz kao inorder</b>, pa sklapanje stabla iz dva obilaska. Radi, uz O(n log n) za sortiranje. Inorder je ovde suvišan, jer se strana vidi iz same vrednosti.</li></ul>`],
      ],
    },
  });
})();
