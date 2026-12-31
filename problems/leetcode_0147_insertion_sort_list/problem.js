// Insertion Sort List: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CW = 48, CH = 42, STEP = 72, X0 = 96;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const steps = (n) => `${n} ${plural(n, "korak", "koraka", "koraka")}`;
  const arrows = (d) => (d.length ? code(d.join(" → ")) : "prazna lista");
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  /** Redni brojevi čvorova u uređenom redosledu; jednaki zadržavaju polazni red. */
  const order = (v) => range(0, v.length).sort((a, b) => v[a] - v[b] || a - b);

  // ---------- zajedničko crtanje ----------
  const X = (i) => X0 + i * STEP, mid = (i) => X(i) + CW / 2;
  const Y_TOP = 74, Y_HAND = 150, Y_REST = 226;
  const counter = (t) => mark.text("count", 14, 26, t, { cls: "label", size: 15 });
  const corner = (t) => mark.text("corner", 14, 142, t, { cls: "strong", size: 15 });
  const label = (key, y, t) => mark.text("l" + key, 14, y + CH / 2 + 5, t, { cls: "label", size: 14 });
  const node = (v, id, x, y, state, o = {}) => mark.cell("a" + id, x, y, CW, CH, v[id], { size: String(v[id]).length > 3 ? 14 : 18, state, ...o });
  const pointer = (key, i, t) => mark.pointer(key, mid(i), Y_TOP - 3, t, { down: true });
  /** Povezani čvorovi od mesta `at`; svaki crta vezu ka sledećem, a poslednji ka None ako je `none`. */
  function chain(v, ids, at, y, state = () => "idle", { none = false, key = "" } = {}) {
    const m = [];
    ids.forEach((id, i) => {
      m.push(node(v, id, X(at + i), y, state(id, i)));
      if (i + 1 < ids.length || none) m.push(mark.link("al" + id, X(at + i) + CW + 4, y + CH / 2, X(at + i + 1) - 5, y + CH / 2, { arrow: true }));
    });
    if (none) m.push(mark.cell("none" + key, X(at + ids.length), y + 6, CW, CH - 12, "None", { size: 13, state: "ghost" }));
    return m;
  }
  /** Ostatak ulaza ostaje u svojim kolonama, da se vidi koliko je čvorova već uzeto. */
  const restRow = (v, f) => [label("r", Y_REST, "rest"), ...chain(v, f.rest, v.length - f.rest.length, Y_REST, () => "idle", { none: true, key: "r" })];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 230, fromLeft: true,
    lead: "Data je povezana lista brojeva. Uredi je rastuće, i to <b>sortiranjem umetanjem</b>: čvorovi se uzimaju jedan po jedan i svaki se umeće na pravo mesto u već uređen deo.",
    frames({ v }) {
      const o = order(v), out = o.map((i) => v[i]);
      return [
        { ids: range(0, v.length), say: `Lista je ${arrows(v)}. Čita se samo od početka ka kraju, i do čvora se stiže samo preko onih ispred njega.` },
        { ids: range(0, v.length), first: true, say: `Sortiranje umetanjem počinje od uređenog dela sa jednim čvorom, ${v[0]}. Svaki sledeći se umetne na svoje mesto u njemu, pa uređeni deo raste za jedan, dok ne obuhvati sve.` },
        { ids: o, answer: out, say: `Rezultat je ${arrows(out)}. Čvorovi su isti, samo su im veze drugačije.` },
      ];
    },
    draw(f, { v }) {
      return [counter(f.answer ? "uređeno" : "ulaz"), ...chain(v, f.ids, 0, 100, (id) => (f.answer ? "found" : f.first && id === 0 ? "active" : "idle"), { none: true })];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Karte iz špila se podižu jedna po jedna. Svaka se u ruci umetne tamo gde joj je mesto, pa su karte u ruci uvek uređene. Kad se špil isprazni, uređena je cela ruka. Ovde je špil povezana lista, a ruka je nova, uređena lista od istih čvorova.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>4 → 2 → 1 → 3        ->  1 → 2 → 3 → 4
-1 → 5 → 3 → 4 → 0   ->  -1 → 0 → 3 → 4 → 5</pre>`],
      ["Šta je teško kod liste", `
        <p>U nizu se mesto za novi element traži unazad, od kraja uređenog dela, a elementi se usput pomeraju za jedno polje. Lista nema ni put unazad ni polja: do mesta se ide od početka, a umetanje je promena dve veze. Zato se kod liste mesto traži <b>unapred</b>, i to je glavna razlika od uobičajenog opisa algoritma.</p>
        <p>Umetanje samo je jeftino: kad je mesto nađeno, ništa se ne pomera. Skupo je traženje mesta.</p>`],
      ["Zamke", `
        <ul><li><b>Mesto ispred prvog.</b> Novi čvor može da bude manji od svih, pa se menja sam početak uređene liste. Ko pamti „čvor ispred mesta“, za taj slučaj nema čvora.</li>
        <li><b>Veza ka ostatku.</b> Pre nego što se čvor umetne, ostatak ulaza mora da bude sačuvan, jer se polje ${code("next")} prepisuje.</li>
        <li><b>Jednake vrednosti.</b> Rezultat je isti bez obzira gde jednaki stanu, ali od toga zavisi da li je sortiranje stabilno.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 1 do 5.000.</li>
        <li>Vrednosti su od −5.000 do 5.000.</li>
        <li>Traži se baš sortiranje umetanjem. Sudija to ne može da proveri, jer vidi samo rezultat, ali poređenje rešenja ovde to uzima ozbiljno.</li></ul>`],
    ],
  };

  // ---------- 1. vrednosti u niz ----------
  const values = {
    id: "vrednosti", tab: "1. Vrednosti u niz", name: "Vrednosti u niz", file: "values_sort", title: "Prepiši, sortiraj, upiši nazad", height: 250, fromLeft: true,
    time: "O(n log n)", space: "O(n)",
    lead: "Vrednosti se prepišu u niz, niz se sortira gotovom funkcijom, i brojevi se upišu nazad u iste čvorove, redom. Veze se ne diraju. Ovo nije sortiranje umetanjem, ali pokazuje koliko je brzo ono što se u praksi zaista koristi.",
    pro: "Najbrže na svim merenim ulazima", con: "Nije ono što zadatak traži, i menja podatke umesto veza",
    why: [["Prednost", "Sortiranje radi biblioteka, nad nizom, gde se do svakog elementa stiže odmah."], ["Mana", "Zadatak traži sortiranje umetanjem. I memorija je O(n)."]],
    frames({ v }) {
      const n = v.length, f = [], now = [...v], read = [];
      f.push({ now: [...now], read: [], hl: ["let mut values = Vec::new();"], say: `Niz ${code("values")} je prazan. U prvom prolazu lista se samo čita.` });
      for (let i = 0; i < n; i++) { read.push(v[i]); f.push({ now: [...now], read: [...read], at: i, hl: ["values.push(current.val);"], say: i === 0 ? `Vrednost ${v[0]} se kopira u niz. Čvor ostaje gde je.` : `I ${v[i]}.${i === n - 1 ? " Sve vrednosti su u nizu." : ""}` }); }
      const sorted = [...v].sort((a, b) => a - b);
      f.push({ now: [...now], read: [...sorted], sorted: true, hl: ["values.sort_unstable();"], say: `Niz se sortira. U nizu je svaki element na poznatoj adresi, pa biblioteka može da radi brzo, bez hodanja po vezama.` });
      for (let i = 0; i < n; i++) { now[i] = sorted[i]; f.push({ now: [...now], read: [...sorted], sorted: true, at: i, wrote: i, hl: ["current.val = value;"], say: i === 0 ? `Drugi prolaz piše: u prvi čvor ide najmanja vrednost, ${sorted[0]}. Strelice su iste kao na početku.` : `U čvor broj ${i + 1} ide ${sorted[i]}.` }); }
      f.push({ now: [...now], read: [...sorted], sorted: true, done: true, answer: [...now], hl: ["for value in values {"], say: `Lista je ${arrows(now)}. Isti čvorovi, iste veze, drugi brojevi.` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, m = [counter(f.done ? "gotovo" : f.sorted ? "2. upiši nazad" : "1. prepiši u niz"), label("h", 70, "head"), label("v", 170, "values")];
      range(0, n).forEach((i) => {
        m.push(mark.cell("a" + i, X(i), 70, CW, CH, f.now[i], { size: String(f.now[i]).length > 3 ? 14 : 18, state: f.done || (f.wrote != null && i <= f.wrote) ? "found" : i === f.at ? "active" : "idle" }));
        m.push(mark.link("al" + i, X(i) + CW + 4, 70 + CH / 2, X(i + 1) - 5, 70 + CH / 2, { arrow: true }));
      });
      m.push(mark.cell("none", X(n), 76, CW, CH - 12, "None", { size: 13, state: "ghost" }));
      f.read.forEach((x, j) => m.push(mark.cell("w" + j, X(j), 170, CW, CH, x, { size: String(x).length > 3 ? 14 : 18, state: f.sorted ? (j === f.wrote ? "found" : "seen") : j === f.at ? "active" : "seen" })));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Rezultat se proverava samo po vrednostima, redom. Ako se brojevi izvade, srede u nizu i vrate, lista je uređena, iako se nijedan čvor nije pomerio. Niz se sortira ${code("sort_unstable")}, gotovom funkcijom koja radi u O(n log n). Vidi ${concept("sortiranje", "Sortiranje")}.</p>`],
      ["Zašto ovo nije ono što se traži", `
        <p>Zadatak izričito kaže: sortiranjem umetanjem. Ovo je drugi algoritam, i uz to ne premešta čvorove. Zato ne može da bude izabrano, ma koliko bilo brzo. Ovde je kao merilo: koliko košta to što se lista uređuje kao lista, i to korak po korak.</p>`],
      ["Zašto je tačno", `
        <p>Prvi prolaz pročita svih n vrednosti, a drugi upiše n vrednosti u n čvorova, istim redom kojim se ide kroz listu. U i-ti čvor dođe i-ta najmanja vrednost, a to je upravo uređena lista.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n).</b> Za 5.000 čvorova to je oko 60.000 poređenja, prema oko šest miliona koraka koliko u proseku treba umetanju u listu.</p>
        <p><b>Memorija, O(n).</b> Četiri bajta po vrednosti, 20 KB za najveći ulaz.</p>`],
      ["Kada ne važi", `
        <p>Kad čvor nosi veliki zapis, ili kad neko drugi pamti adresu čvora, menjanje vrednosti nije isto što i premeštanje čvorova. Test ${code("who_moves_nodes")} u fajlu ${code("lib.rs")} to proverava: samo ovde čvorovi ostaju istim redom.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("as_deref")} pretvori ${code("&amp;Option&lt;Box&lt;ListNode&gt;&gt;")} u ${code("Option&lt;&amp;ListNode&gt;")}, pa se kroz listu ide bez ${code("unwrap")}. Za pisanje isto radi ${code("as_deref_mut")}.</li>
        <li>${code("node.unwrap()")} u drugom prolazu ne može da padne: vrednosti ima tačno koliko i čvorova.</li></ul>`],
    ],
  };

  // ---------- 2. binarno umetanje u niz ----------
  const binary = {
    id: "binarno", tab: "2. Umetanje u niz", name: "Umetanje u niz", file: "binary_insertion", title: "Mesto binarnom pretragom, pomeranje jednim kopiranjem", height: 290, fromLeft: true,
    time: "O(n²)", space: "O(n)",
    lead: "Čvorovi se umeću u niz, a ne u listu. U nizu se mesto nalazi binarnom pretragom, a za umetanje se svi desno od mesta pomere za jedno polje. Veze se prave tek na kraju.",
    pro: "Malo poređenja, a pomeranje je jedno brzo kopiranje memorije", con: "Treba niz za sve čvorove, a pomeranje je i dalje O(n²)",
    why: [["Prednost", "Na 5.000 nasumičnih čvorova je višestruko brže od umetanja u listu."], ["Mana", "O(n) dodatne memorije, i lista se uređuje tek preko niza."]],
    frames({ v }) {
      const n = v.length, f = [], nodes = [], rest = range(0, n);
      let cmp = 0, moved = 0;
      const snap = (o) => f.push({ nodes: [...nodes], rest: [...rest], cmp, moved, ...o });
      for (const id of range(0, n)) {
        rest.shift();
        snap({ hand: id, at: 0, hl: ["rest = node.next.take();"], say: id === 0 ? `Prvi čvor, ${v[0]}, otkači se od ostatka. Niz je prazan, pa mu je mesto 0 bez ijednog poređenja.` : `Sledeći je ${v[id]}. U nizu ${nodes.length === 1 ? "je" : "su"} ${nodes.length} ${plural(nodes.length, "uređen čvor", "uređena čvora", "uređenih čvorova")}, i do svakog se stiže odmah.` });
        let lo = 0, hi = nodes.length;
        while (lo < hi) {
          const m = (lo + hi) >> 1, left = v[nodes[m]] <= v[id];
          cmp++;
          snap({ hand: id, at: m, probe: m, lo, hi, hl: ["let at = nodes.partition_point(|placed| placed.val <= node.val);"], say: `Između mesta ${lo} i ${hi} gleda se sredina, mesto ${m}: ${v[nodes[m]]} ${left ? "≤" : ">"} ${v[id]}. ${left ? `Mesto je desno od njega, pa se leva polovina odbacuje.` : `Mesto je na njemu ili levo, pa se desna polovina odbacuje.`}` });
          if (left) lo = m + 1; else hi = m;
        }
        const shift = nodes.length - lo;
        nodes.splice(lo, 0, id);
        moved += shift;
        snap({ placed: id, hl: ["nodes.insert(at, node);"], say: `Mesto je ${lo}. ${shift ? `${shift} ${plural(shift, "adresa", "adrese", "adresa")} desno od njega se pomeri za jedno polje, jednim kopiranjem memorije, i ${v[id]} stane u rupu.` : "Desno od njega nema nikoga, pa se ništa ne pomera."}` });
      }
      const out = nodes.map((i) => v[i]);
      snap({ linked: true, done: true, answer: out, hl: ["while let Some(mut node) = nodes.pop() {", "node.next = sorted;", "sorted = Some(node);"], say: `Ulaz je prazan. Čvorovi se skidaju sa kraja niza i svaki dobija za nastavak ono što je već povezano. Rezultat je ${arrows(out)}.` });
      return f;
    },
    draw(f, { v }) {
      const m = [counter(f.done ? "gotovo" : `poređenja: ${f.cmp}, pomerenih adresa: ${f.moved}`), label("s", Y_TOP, f.linked ? "sorted" : "nodes")];
      if (f.linked) return [...m, ...chain(v, f.nodes, 0, Y_TOP, () => "found", { none: true, key: "s" })];
      f.nodes.forEach((id, i) => m.push(node(v, id, X(i), Y_TOP, id === f.placed ? "found" : i === f.probe ? "compare" : f.probe != null && (i < f.lo || i >= f.hi) ? "dim" : "seen", { sub: i })));
      if (f.probe != null) m.push(pointer("mid", f.probe, "sredina"));
      if (f.hand != null) m.push(label("n", Y_HAND, "node"), node(v, f.hand, X(f.at), Y_HAND + 10, "active"));
      return [...m, ...restRow(v, f)];
    },
    article: [
      ["Ideja", `
        <p>Sortiranje umetanjem ima dva dela posla: naći mesto i napraviti mu prostor. Lista je jeftina za drugo, a skupa za prvo. Niz je obrnuto: mesto se nalazi ${concept("binarna-pretraga", "binarnom pretragom")} u log n koraka, ali za umetanje se pomeraju svi elementi desno od mesta.</p>
        <p>Ovo rešenje drži uređeni deo u nizu adresa čvorova. Pretragu radi ${concept("partition-point", "partition_point")}, a pomeranje ${concept("vec-insert", "Vec::insert")}.</p>`],
      ["Zašto je brže iako je i dalje O(n²)", `
        <p>Pomeranja ima isto koliko i koraka kod umetanja u listu: u proseku pola uređenog dela. Ali to nije n²/4 zasebnih koraka koji čekaju jedan na drugi. To je jedno kopiranje susednih adresa, koje procesor radi po 16 ili 32 bajta odjednom. Hod kroz listu mora da pročita jedan čvor da bi saznao gde je sledeći, pa se ništa ne može raditi unapred.</p>`],
      ["Zašto je tačno", `
        <p>Niz je posle svakog umetanja uređen: ${code("partition_point")} vrati prvo mesto na kom predikat „manji ili jednak novom“ više ne važi, a pošto je niz uređen, svi levo od tog mesta su manji ili jednaki, a svi desno veći. Novi staje tačno između. Jednaki ostaju redom kojim su došli.</p>
        <p>Na kraju se veze prave otpozadi: poslednji čvor dobija ${code("None")}, a svaki pre njega ono što je već povezano. Zato nijedna veza ne mora da se ispravlja.</p>`],
      ["Je li ovo sortiranje umetanjem", `
        <p>Jeste, to je <i>binarno sortiranje umetanjem</i>: isti postupak, samo se mesto traži pretragom. Razlika od onoga što zadatak verovatno misli je u tome što se umeće u niz, a ne u listu. Za odluku je važnije nešto drugo: rešenje zauzima memoriju srazmernu dužini liste.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Poređenja je O(n log n), za 5.000 čvorova oko 60.000. Pomerenih adresa je u proseku n²/4, oko šest miliona, ali u kopiranju memorije.</p>
        <p><b>Memorija, O(n).</b> Osam bajtova po čvoru, 40 KB za najveći ulaz.</p>`],
      ["Detalji u Rustu", `
        <ul><li>U nizu su ${code("Box&lt;ListNode&gt;")}, dakle adrese. Čvorovi se ne kopiraju, i niz je mali.</li>
        <li>${code("partition_point")} traži predikat koji je tačan za sve na početku niza i netačan za sve posle. Uslov ${code("placed.val &lt;= node.val")} je baš takav, jer je niz uređen.</li>
        <li>${code("pop")} skida sa kraja, pa se lista gradi od poslednjeg čvora ka prvom, bez okretanja. Vidi ${concept("push-i-pop", "push i pop")}.</li></ul>`],
    ],
  };

  // ---------- 3. od početka ----------
  /** Umetanje sa potragom od početka ili od poslednjeg mesta; `remember` bira rešenje. */
  function insertionFrames(v, remember) {
    const n = v.length, f = [], sorted = [], rest = range(0, n);
    let walked = 0, slot = 0, last = null;
    const snap = (o) => f.push({ sorted: [...sorted], rest: [...rest], walked, slot, last, ...o });
    snap(remember
      ? { hl: ["let mut slot = &mut sorted;", "let mut last = i32::MIN;"], say: `Uređena lista je prazna. ${code("slot")} je <b>mesto</b> iza prethodno umetnutog čvora, a ${code("last")} njegova vrednost. Na početku je to sam početak liste, a ${code("last")} je najmanji mogući broj, pa se prvi čvor ne vraća nikud.` }
      : { hl: ["let mut sorted: Option<Box<ListNode>> = None;"], say: `Uređena lista ${code("sorted")} je prazna. Čvorovi iz ulaza će prelaziti u nju jedan po jedan.` });
    for (const id of range(0, n)) {
      rest.shift();
      let back = false;
      if (remember) { back = last !== null && v[id] < last; if (back) slot = 0; } else slot = 0;
      snap({ hand: id, back, hl: remember ? ["rest = node.next.take();", "if node.val < last {"] : ["rest = node.next.take();", "let mut slot = &mut sorted;"],
        say: id === 0 ? `Prvi čvor, ${v[0]}, otkači se od ostatka. Ostatak je već sačuvan u ${code("rest")}, pa sme da se prepiše ${code("next")}.`
          : remember ? (back ? `${v[id]} je manji od poslednjeg umetnutog, ${last}. Mesto mu je negde ispred, a unazad se ne može, pa ${code("slot")} skače na početak.` : `${v[id]} nije manji od poslednjeg umetnutog, ${last}. Sve ispred ${code("slot")} je manje ili jednako ${last}, pa potraga nastavlja odatle.`)
          : `Sledeći je ${v[id]}. Potraga uvek kreće od početka uređene liste.` });
      while (slot < sorted.length && v[sorted[slot]] <= v[id]) {
        snap({ hand: id, cmp: slot, hl: ["while slot.as_ref().is_some_and(|next| next.val <= node.val) {", "slot = &mut slot.as_mut().unwrap().next;"], say: `${v[sorted[slot]]} ≤ ${v[id]}, pa novi ide iza njega. ${code("slot")} prelazi u njegovo polje ${code("next")}.` });
        slot++; walked++;
      }
      const stop = slot < sorted.length;
      if (stop) snap({ hand: id, cmp: slot, stop: true, hl: ["while slot.as_ref().is_some_and(|next| next.val <= node.val) {"], say: `${v[sorted[slot]]} > ${v[id]}: mesto je ovde, ispred njega.` });
      sorted.splice(slot, 0, id);
      const at = slot;
      if (remember) { last = v[id]; slot = at + 1; }
      snap({ placed: id, slot: remember ? at + 1 : at, hl: remember ? ["last = node.val;", "node.next = slot.take();", "slot = &mut slot.insert(node).next;"] : ["node.next = slot.take();", "*slot = Some(node);"],
        say: `${v[id]} preuzme sve od mesta nadalje i stane na njega${at === 0 ? ", na sam početak" : stop ? "" : ", na kraj"}.${id === 0 ? " Uređena lista ima jedan čvor." : ""}${remember ? ` ${code("slot")} je sada polje iza njega, a ${code("last")} = ${v[id]}.` : ""}` });
    }
    const out = sorted.map((i) => v[i]);
    snap({ done: true, answer: out, hl: ["while let Some(mut node) = rest {"], say: `Ulaz je prazan, i petlja staje. Rezultat je ${arrows(out)}, posle ukupno ${steps(walked)} kroz uređenu listu.` });
    return f;
  }
  function insertionDraw(f, v, remember) {
    const m = [counter(f.done ? `gotovo, koraka kroz listu: ${f.walked}` : `koraka kroz listu: ${f.walked}`), label("s", Y_TOP, "sorted")];
    if (remember) m.push(corner(`last = ${f.last === null ? "i32::MIN" : f.last}`));
    m.push(...chain(v, f.sorted, 0, Y_TOP, (id, i) => (f.done || id === f.placed ? "found" : i === f.cmp ? "compare" : "idle"), { none: true, key: "s" }));
    if (!f.done) m.push(pointer("slot", f.slot, "slot"));
    if (f.hand != null) m.push(label("n", Y_HAND, "node"), node(v, f.hand, X(f.cmp ?? f.slot), Y_HAND, "active"));
    return [...m, ...restRow(v, f)];
  }

  const fromStart = {
    id: "od_pocetka", tab: "3. Od početka", name: "Od početka", file: "from_start", title: "Svaki čvor traži mesto od prvog", height: 290, fromLeft: true,
    time: "O(n²)", space: "O(1)",
    lead: "Uređena lista je nova lista. Svaki čvor iz ulaza se otkači i ide kroz nju od početka, dok ne naiđe na veći. Tu se umetne.",
    pro: "Najkraće i bez posebnih slučajeva", con: "Na uređenom ulazu svaki čvor prolazi celu uređenu listu",
    why: [["Prednost", "Najbrže kad je ulaz opadajući: svaki novi staje na početak."], ["Mana", "Kad ulaz raste, a to je baš slučaj gde bi umetanje trebalo da sija, radi n²/2 koraka."]],
    frames: ({ v }) => insertionFrames(v, false),
    draw: (f, { v }) => insertionDraw(f, v, false),
    article: [
      ["Ideja", `
        <p>Ovo je ${concept("sortiranje-umetanjem", "sortiranje umetanjem")} prevedeno na listu najdirektnije. Ulaz se troši sa početka, a uređena lista ${code("sorted")} raste. Za svaki čvor se od početka uređene liste traži prvi veći, i čvor staje ispred njega.</p>`],
      ["Mesto umesto prethodnika", `
        <p>Da bi se čvor umetnuo ispred nekog drugog, menja se veza koja na taj drugi pokazuje. Zato se ne pamti čvor, nego <b>mesto</b>: ${code("slot")} je polje u kom stoji sledeći čvor, i na početku je to sam ${code("sorted")}. Umetanje na početak je onda isti kod kao umetanje u sredinu ili na kraj, i čuvar ispred liste nije potreban. Vidi ${concept("mut-option", "&amp;mut Option")}.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog kruga važi: ${code("sorted")} je uređena i sadrži tačno čvorove koji su uzeti iz ulaza. Novi čvor staje iza svih manjih ili jednakih i ispred prvog većeg, pa uređenost ostaje. Kad se ulaz isprazni, u ${code("sorted")} su svi čvorovi.</p>
        <p>Pošto se staje tek ispred <b>većeg</b>, jednaki ostaju redom kojim su došli: sortiranje je stabilno.</p>`],
      ["Kada je brzo, a kada sporo", `
        <ul><li><b>Opadajući ulaz:</b> svaki novi je manji od svih, pa je prvo poređenje ujedno i poslednje. Ukupno O(n).</li>
        <li><b>Rastući ulaz:</b> svaki novi je veći od svih, pa ide do kraja. Za 5.000 čvorova to je oko 12,5 miliona koraka.</li>
        <li><b>Nasumičan ulaz:</b> u proseku do polovine, oko 6,25 miliona koraka.</li></ul>
        <p>Obrnuto od niza: tamo se traži od kraja, pa je rastući ulaz najbolji slučaj. Ovde je najgori.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Svaki korak je čitanje jednog čvora čija adresa tek treba da se sazna, pa se koraci ne mogu preklapati.</p>
        <p><b>Memorija, O(1).</b> Nekoliko adresa. Čvorovi se samo prevezuju.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("is_some_and")} spoji dva pitanja, „ima li čvora“ i „je li manji ili jednak“, u jedan uslov petlje. Vidi ${concept("is-some-and-i-is-none-or", "is_some_and i is_none_or")}.</li>
        <li>${code("slot = &amp;mut slot.as_mut().unwrap().next")} je uobičajen način da se promenljiva referenca pomeri niz listu. ${code("unwrap")} ne može da padne, jer je uslov petlje upravo proverio da čvor postoji.</li>
        <li>${code("slot.take()")} preuzme sve od mesta nadalje i ostavi ${code("None")}, a ${code("*slot = Some(node)")} upiše čvor u tu rupu. Vidi ${concept("take", "take")}.</li></ul>`],
    ],
  };

  // ---------- 4. od poslednjeg mesta ----------
  const fromLast = {
    id: "od_poslednjeg", tab: "4. Od poslednjeg mesta", name: "Od poslednjeg mesta", file: "remember_last", best: true, technique: ["Insertion sort"], title: "Potraga kreće odakle je stala", height: 290, fromLeft: true,
    time: "O(n²)", space: "O(1)",
    lead: "Isto umetanje u listu, ali se pamti mesto iza poslednjeg umetnutog čvora. Ako novi nije manji od njega, potraga kreće odatle, a ne od početka. Uređen i obrnut ulaz se tako sortiraju u jednom prolazu.",
    pro: "Rastući delovi ulaza ne vraćaju potragu na početak", con: "Na nasumičnom ulazu dobitak je mali, i dalje je O(n²)",
    why: [["Prednost", "Uređen i opadajući ulaz su O(n), a skoro uređen višestruko brži nego od početka."], ["Mana", "Lista nema put unazad: čim je novi manji, potraga ide od samog početka."]],
    frames: ({ v }) => insertionFrames(v, true),
    draw: (f, { v }) => insertionDraw(f, v, true),
    article: [
      ["Ideja", `
        <p>Uzastopni čvorovi u stvarnim podacima često rastu: vremena, redni brojevi, delimično uređeni spiskovi. Kad je novi čvor veći ili jednak prethodnom, njegovo mesto je sigurno <b>iza</b> prethodnog. Sve ispred je manje ili jednako prethodnom, pa i novom. Taj deo potraga može da preskoči.</p>
        <p>Pamte se dve stvari: ${code("slot")}, polje odmah iza poslednjeg umetnutog čvora, i ${code("last")}, njegova vrednost. Samo kad je novi manji od ${code("last")}, potraga se vraća na početak.</p>`],
      ["Zašto je tačno", `
        <p>U svakom trenutku je sve ispred ${code("slot")} manje ili jednako ${code("last")}. Posle umetanja to važi, jer ispred novog stoje samo manji ili jednaki njemu. Ako je novi ≥ ${code("last")}, sve ispred ${code("slot")} je ≤ novog, pa mu mesto nije tamo, i potraga odatle daje isto mesto kao od početka. Ako je manji, kreće se od početka, kao u prethodnom rešenju.</p>`],
      ["Uređen i obrnut ulaz", `
        <ul><li><b>Rastući:</b> novi nikad nije manji od ${code("last")}, a ${code("slot")} je na kraju liste. Mesto je nađeno odmah, ukupno O(n). Prethodno rešenje tu radi n²/2 koraka.</li>
        <li><b>Opadajući:</b> novi je uvek manji, pa se vraća na početak, gde odmah staje. I to je O(n).</li>
        <li><b>Skoro uređen:</b> kad je novi malo manji od prethodnog, potraga ipak ide od početka. Zato i ovde ostaje O(n²), samo sa manjim brojem koraka.</li></ul>`],
      ["Zašto ne može bolje u listi", `
        <p>Kad je novi samo malo manji od prethodnog, mesto mu je par čvorova unazad. U nizu bi se do njega stiglo za par koraka. Jednostruko povezana lista nema vezu unazad, pa ostaje samo početak. Dvostruko povezana bi rešila to, ali zadatak daje jednostruku.</p>
        <p>Probana je i verzija sa čuvarom ispred liste i referencom na sam poslednji čvor. Bila je sporija na kratkim listama, jer čuvar mora da se zauzme na heap-u, pa je zadržano pamćenje mesta.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b> u najgorem slučaju, na primer kad se smenjuju veliki i mali brojevi. Za uređen i opadajući ulaz O(n).</p>
        <p><b>Memorija, O(1).</b> Mesto i jedan broj.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("slot")} je promenljiva referenca u listu ${code("sorted")}, i živi preko granice kruga petlje. To sme, jer se kroz ${code("sorted")} u međuvremenu ništa drugo ne radi. Kad treba krenuti od početka, ${code("slot = &amp;mut sorted")} samo zameni staru pozajmicu novom.</li>
        <li>${code("slot.insert(node)")} upiše čvor i vrati referencu na njega, pa je ${code(".next")} odmah novo mesto. Vidi ${concept("option-insert", "Option::insert")}.</li>
        <li>${code("last")} počinje od ${code("i32::MIN")}, pa prvi čvor nikad nije manji, i nema posebnog slučaja za praznu listu.</li></ul>`],
    ],
  };

  LC.start({
    number: 147, title: "Insertion Sort List", difficulty: "Srednje", url: "https://leetcode.com/problems/insertion-sort-list/",
    meta: {
      date: "2026-12-17",
      card: "samo vežba: u programu se sortira niz bibliotekom (sort je već prilagodljiv na skoro uređen ulaz); umetanje u povezanu listu se ne sreće",
      summary: "Uredi povezanu listu rastuće, sortiranjem umetanjem.",
      topics: ["Linked list", "Sorting"],
      techniques: ["Binary search", "Sorting", "Insertion sort"],
      structures: ["Linked list", "Vec"],
      rust: ["&mut Option", "as_mut and as_ref", "is_some_and and is_none_or", "Option::insert", "partition_point", "push and pop", "take", "Vec::insert", "while let"],
    },
    input: {
      fields: [{ id: "v", label: "lista", size: 22 }],
      presets: [
        { label: "Rastući delovi", values: { v: "4, 6, 9, 2, 7, 7, 3" } },
        { label: "LeetCode 1", values: { v: "4, 2, 1, 3" } },
        { label: "LeetCode 2", values: { v: "-1, 5, 3, 4, 0" } },
        { label: "Već uređeno", values: { v: "1, 2, 3, 4, 5, 6, 7" } },
        { label: "Opadajuće", values: { v: "7, 6, 5, 4, 3, 2, 1" } },
        { label: "Jedan čvor", values: { v: "5" } },
        { label: "Krajnje vrednosti", values: { v: "5000, -5000, 0, 5000, -5000" } },
      ],
      parse(q) {
        const v = q.v.split(/[\s,;[\]>→]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t) || Math.abs(+t) > 5000) throw new Error(`lista: „${LC.esc(t)}“ nije broj od −5000 do 5000.`); return +t; });
        if (!v.length) throw new Error("lista: treba bar jedan čvor.");
        if (v.length > 7) throw new Error("lista: za prikaz treba najviše 7 čvorova.");
        return { v };
      },
      random: (rnd) => ({ v: Array.from({ length: 1 + Math.floor(rnd() * 7) }, () => (rnd() < 0.1 ? (rnd() < 0.5 ? -5000 : 5000) : Math.floor(rnd() * 21) - 10)) }),
      /** Nezavisno od scena: isti brojevi, rastućim redom. */
      valid: ({ v }, ans) => ans.length === v.length && [...v].sort((a, b) => a - b).every((x, i) => x === ans[i]),
    },
    scenes: [task, values, binary, fromStart, fromLast],
    compare: {
      nLabel: "dužina liste", race: [10, 30, 100, 300, 1000, 5000],
      layouts: [["random", "nasumično"], ["nearly", "skoro uređeno"], ["reversed", "opadajuće"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, da raspored čvorova u memoriji ne zavisi od prethodnog merenja, i svaki poziv dobija drugačiju listu. „Skoro uređeno“ je rastući niz u kom je svaka vrednost najviše nekoliko mesta daleko od svog. Pravljenje ulaza i oslobađanje rezultata se ne mere. Zadatak dozvoljava najviše 5.000 čvorova.",
      verdictTitle: "Izabrano: od poslednjeg mesta",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), ms = (v) => num(Math.round(v / 1e4) / 100), us = (v) => num(Math.round(v / 100) / 10);
        const names = { random: "nasumično", nearly: "skoro uređeno", reversed: "opadajuće" };
        const r = at("random", 5000), s = at("nearly", 5000), d = at("reversed", 5000);
        const loses = Object.keys(names).flatMap((l) => bench[l].filter((row) => row.from_start < row.remember_last * 0.97).map((row) => `${names[l]}, n = ${row.n} (${Math.round((1 - row.from_start / row.remember_last) * 100)} %)`));
        return `<p>Od rešenja koja zaista uređuju listu umetanjem, bez dodatne memorije, ovo je najbrže na nasumičnom i skoro uređenom ulazu. Za 5.000 nasumičnih čvorova traje ${ms(r.remember_last)} ms, a za 5.000 skoro uređenih ${ms(s.remember_last)} ms.</p>
        <ul><li><b>Zašto ne od početka:</b> skoro uređen ulaz od 5.000 čvorova sortira ${x(s.from_start, s.remember_last)} puta sporije, a nasumičan ${x(r.from_start, r.remember_last)} puta. Od početka je brže samo na opadajućem ulazu: ${loses.length ? loses.join("; ") : "nigde za više od 3 %"}. Tamo oba traju mikrosekunde (${us(d.from_start)} prema ${us(d.remember_last)} µs za 5.000), jer svaki čvor staje na početak.</li>
        <li><b>Zašto ne umetanje u niz:</b> ono je na 5.000 nasumičnih čvorova ${x(r.remember_last, r.binary_insertion)} puta brže (${ms(r.binary_insertion)} ms), jer mesto nalazi binarnom pretragom, a pomera kopiranjem memorije. Ali zauzima niz za sve čvorove, O(n), a izabrano O(1). Na opadajućem ulazu je najsporije: ${ms(d.binary_insertion)} ms, jer svaki novi ide na početak niza i pomera sve ostale. <b>Ako je dodatna memorija dozvoljena, ono je bolji izbor za nasumične podatke.</b></li>
        <li><b>Zašto ne vrednosti u niz:</b> najbrže je svuda, ${x(r.remember_last, r.values_sort)} puta brže od izabranog na 5.000 nasumičnih, ali nije sortiranje umetanjem, koje zadatak traži, i menja brojeve umesto veza.</li></ul>`;
      },
      article: [
        ["Dva dela posla", `
          <p>Svako sortiranje umetanjem traži mesto i pravi mu prostor. Rešenja se razlikuju po tome šta je skupo:</p>
          <table><thead><tr><th>rešenje</th><th>traženje mesta</th><th>pravljenje prostora</th><th>memorija</th></tr></thead><tbody>
          <tr><td>od početka</td><td>hod od početka liste</td><td>dve veze</td><td>O(1)</td></tr>
          <tr><td>od poslednjeg mesta</td><td>hod od poslednjeg mesta, ili od početka</td><td>dve veze</td><td>O(1)</td></tr>
          <tr><td>umetanje u niz</td><td>binarna pretraga, log n</td><td>pomeranje dela niza</td><td>O(n)</td></tr>
          <tr><td>vrednosti u niz</td><td colspan="2">nije umetanje: sortiranje iz biblioteke</td><td>O(n)</td></tr></tbody></table>`],
        ["Zašto je hod kroz listu tako skup", `
          <p>Umetanje u niz pomera otprilike isto toliko adresa koliko umetanje u listu pređe čvorova. Ipak je višestruko brže. Razlog je zavisnost: da bi se pročitao sledeći čvor, mora se prvo pročitati ${code("next")} ovog. Procesor ne može da krene unapred, pa svaki korak čeka memoriju. Kopiranje dela niza zna sve adrese odmah i radi ih po više odjednom.</p>`],
        ["Kada je umetanje dobar izbor", `
          <p>Sortiranje umetanjem je brzo kad je ulaz skoro uređen, ili kad je mali. Zato biblioteke za kratke delove niza koriste baš njega, a ${code("sort")} u Rustu prepoznaje već uređene delove ulaza. U programu se podaci uređuju u nizu, pozivom ${code("sort")} ili ${code("sort_unstable")}. Vidi ${concept("sortiranje", "Sortiranje")}.</p>
          <p>Lista mora da se sortira brže od O(n²)? To je sledeći zadatak, <a href="../leetcode_0148_sort_list/index.html">Sort List</a>, sa sortiranjem spajanjem.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Uređeni deo u istoj listi.</b> Uobičajeno rešenje u drugim jezicima drži uređeni deo na početku iste liste i pamti njegov poslednji čvor. To je isto što i pamćenje poslednjeg mesta, a u Rustu traži dve promenljive reference u istu listu.</li>
          <li><b>Čuvar ispred liste.</b> Probano je, uz pamćenje poslednjeg umetnutog čvora umesto mesta. Kod je isti po broju koraka, a zauzimanje čuvara je usporilo kratke liste.</li>
          <li><b>Uređena lista naopako.</b> Kad se gradi opadajuća lista, pa se na kraju obrne, rastući ulaz je brz, ali opadajući postaje najgori slučaj. Pamćenje poslednjeg mesta pokriva oba.</li>
          <li><b>Rekurzija.</b> Umetanje u ostatak rekurzijom ne menja broj koraka, a za 5.000 čvorova drži 5.000 otvorenih poziva.</li>
          <li><b>Umetanje u nizu</b> umesto u listi, i zašto ga biblioteke koriste za kratke delove: <a href="../../algorithms/insertion_sort/index.html">Insertion sort</a>.</li></ul>`],
      ],
    },
  });
})();
