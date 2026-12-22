// Linked List Cycle II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CW = 50, CH = 44, STEP = 84, ROW = 100, SET = 232;
  const MOST = 8;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const steps = (n) => `${n} ${plural(n, "korak", "koraka", "koraka")}`;
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  /** Redni broj čvora iza čvora i, ili null na kraju liste. */
  const after = (i, { v, pos }) => (i == null ? null : i + 1 < v.length ? i + 1 : pos >= 0 ? pos : null);
  const name = (i, { v }) => (i == null ? code("None") : `${v[i]} (#${i})`);
  /** Koliko koraka treba brzom da stigne sporog, kad su oba u krugu. */
  const gap = (s, f, { v, pos }) => { const len = v.length - pos; return (((s - f) % len) + len) % len; };

  // ---------- zajedničko crtanje ----------
  // Mesta ima jedno više od čvorova: iza poslednjeg može da stoji None.
  const X = (i, n) => (W - (n * STEP + CW)) / 2 + i * STEP;
  const mid = (i, n) => X(i, n) + CW / 2;
  const counter = (t) => mark.text("count", W / 2, 26, t, { anchor: "middle", cls: "label", size: 15 });
  const label = (key, y, t) => mark.text("l" + key, 14, y, t, { cls: "label", size: 14 });
  const size = (x) => (String(x).length > 5 ? 12 : String(x).length > 3 ? 14 : String(x).length > 2 ? 16 : 19);
  /**
   * Lista sa krugom. Veza iz poslednjeg čvora nazad ide lukom ispod liste. `ptrs` su pokazivači iznad
   * čvorova: { key, at, text }; at = null je None. Više pokazivača na istom mestu dele jedan natpis.
   */
  function board({ v, pos }, look = () => "idle", { ptrs = [], index = false } = {}) {
    const n = v.length, m = [];
    if (!n) return [mark.cell("none", X(0, 0), ROW + 6, CW, CH - 12, "None", { size: 13, state: "ghost" }), mark.text("empty", X(0, 0) + CW / 2, ROW - 16, "head", { anchor: "middle", cls: "label", size: 14 })];
    v.forEach((x, i) => m.push(mark.cell("a" + i, X(i, n), ROW, CW, CH, x, { size: size(x), state: look(i) })));
    range(0, n - 1).forEach((i) => m.push(mark.link("n" + i, X(i, n) + CW + 4, ROW + CH / 2, X(i + 1, n) - 5, ROW + CH / 2, { arrow: true })));
    if (pos < 0) {
      m.push(mark.link("n" + (n - 1), X(n - 1, n) + CW + 4, ROW + CH / 2, X(n, n) - 5, ROW + CH / 2, { arrow: true }));
      m.push(mark.cell("none", X(n, n), ROW + 6, CW, CH - 12, "None", { size: 13, state: "ghost" }));
    } else {
      const self = pos === n - 1, x1 = self ? mid(n - 1, n) + 14 : mid(n - 1, n) - 6, x2 = self ? mid(pos, n) - 8 : mid(pos, n) + 6;
      m.push(mark.arc("back", x1, x2, ROW + CH + 2, { lift: self ? -30 : -44, state: look("back") }));
      m.push(mark.pointer("tip", x2, ROW + CH + 2, "", { state: look("back") }));
    }
    if (index) v.forEach((_, i) => m.push(mark.text("i" + i, mid(i, n), ROW - 5, `#${i}`, { anchor: "middle", cls: "label", size: 13 })));
    const spots = new Map();
    for (const p of ptrs) spots.set(p.at, [...(spots.get(p.at) || []), p]);
    for (const [at, group] of spots) group.forEach((p, k) => m.push(mark.pointer(p.key, mid(at ?? n, n), index ? ROW - 17 : ROW - 4, k ? "" : group.map((g) => g.text).join(" i "), { down: true, state: p.state || "active" })));
    return m;
  }
  /** Čvorovi kruga dobijaju stanje found na kraju. */
  const inCycle = (i, { v, pos }) => i === "back" ? pos >= 0 : pos >= 0 && i >= pos && i < v.length;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 220, fromLeft: true,
    lead: "Data je glava povezane liste. Ako lista ima krug, vrati čvor u kom krug počinje: prvi čvor do kog se stiže dvaput. Ako kruga nema, vrati <code>None</code>.",
    frames(p) {
      const { v, pos } = p, n = v.length, f = [];
      f.push({ say: n ? `Lista ima ${nodes(n)}: ${v.join(", ")}. ${pos < 0 ? `Poslednji čvor pokazuje na ${code("None")}.` : `Poslednji čvor pokazuje nazad na čvor #${pos}.`}` : "Lista je prazna: glava je odmah None." });
      f.push({ on: true, say: `Kao i u prethodnom zadatku, ${code("pos")} postoji samo u zapisu primera, a funkcija ga ne dobija. ${pos >= 0 ? `Deo pre kruga, <b>rep</b>, ima ${nodes(pos)}, a krug ${nodes(n - pos)}.` : ""} Traži se sam čvor, a ne njegova vrednost ili redni broj.` });
      f.push({ on: true, answer: pos, say: pos >= 0 ? `Početak kruga je čvor #${pos}, vrednost ${v[pos]}: u njega ulaze dve veze, iz repa${pos === 0 ? " (ovde je to sama glava)" : ""} i iz poslednjeg čvora. ${v.indexOf(v[pos]) !== pos || v.lastIndexOf(v[pos]) !== pos ? `Vrednost ${v[pos]} se javlja i drugde, pa samo adresa kaže koji je to čvor.` : ""}` : `Kruga nema. Odgovor je ${code("None")}.` });
      return f;
    },
    draw(f, p) {
      return [counter(p.pos >= 0 ? `pos = ${p.pos}` : "pos = −1, bez kruga"), ...board(p, (i) => (f.answer != null && i === p.pos ? "found" : f.on && inCycle(i, p) ? "seen" : "idle"), { index: true })];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Prethodni zadatak, <a href="../leetcode_0141_linked_list_cycle/index.html">Linked List Cycle</a>, pita samo da li krug postoji. Ovaj traži i <b>gde</b> počinje: čvor u koji se ulazi iz repa, i u koji se vraća posle svakog obilaska.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>3 → 2 → 0 → -4, pos = 1    ->  čvor sa vrednošću 2 (#1)
1 → 2, pos = 0             ->  čvor 1 (#0)
1, pos = -1                ->  None</pre>`],
      ["Šta je teško", `
        <p>Spori i brzi pokazivač iz prethodnog zadatka se sretnu negde u krugu, ali ne na početku kruga. Mesto susreta zavisi od dužine repa i kruga. Treba još jedan korak, i on je ono što ovaj zadatak čini srednje teškim: od mesta susreta do početka kruga ima tačno onoliko koraka koliko od glave.</p>
        <p>Uz zadatak stoji dodatno pitanje: može li sa O(1) memorije i bez menjanja liste?</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 10.000.</li>
        <li>Vrednosti su od −100.000 do 100.000 i smeju da se ponavljaju.</li>
        <li>Lista ne sme da se menja.</li></ul>`],
      ["Rust na LeetCode-u", `
        <p>LeetCode ni ovaj zadatak nema u Rustu: sa ${code("Option&lt;Box&lt;ListNode&gt;&gt;")} čvor ima jednog vlasnika, a početak kruga bi imao dva. Ovde je lista ${code("CycleList = Option&lt;Rc&lt;RefCell&lt;CycleNode&gt;&gt;&gt;")}, a potpis ${code("fn detect_cycle(head: CycleList) -> CycleList")}. Vraćeni ${code("Rc")} je još jedan vlasnik istog čvora, ne kopija.</p>
        <p>Testovi proveravaju da je vraćen baš čvor iz liste (${code("cycle_index")} poredi adrese), pa zatim raskidaju krug (${code("cycle_free")}), jer ga jake veze inače drže zauvek.</p>`],
    ],
  };

  // ---------- 1. provera unazad ----------
  const rescan = {
    id: "unazad", tab: "1. Provera unazad", name: "Provera unazad", file: "rescan", title: "Da li veza vodi nazad?", height: 220, fromLeft: true,
    time: "O(n²)", space: "O(1)",
    lead: "Za svaki čvor se pita: vodi li njegov next na neki čvor koji je već pređen? Pretraga ide od glave do njega samog. Prvi koji pokazuje unazad je poslednji čvor liste, a čvor na koji pokazuje je početak kruga.",
    pro: "Bez memorije i bez ijednog trika; tačnost se vidi odmah", con: "Kvadratno: za 10.000 čvorova oko 50 miliona poređenja",
    why: [["Prednost", "Ništa ne pamti i ništa ne menja."], ["Mana", "Svaki čvor ponovo pretražuje sve pre sebe."]],
    frames(p) {
      const { v } = p, f = [];
      let total = 0;
      if (!v.length) { f.push({ total, done: true, answer: -1, hl: ["    None"], say: `Glava je ${code("None")}, petlja se ne pokreće. Odgovor je ${code("None")}.` }); return f; }
      for (let i = 0; ; i++) {
        const t = after(i, p);
        if (t == null) { f.push({ cur: i, total, done: true, answer: -1, hl: ["let target = next.as_ref()?;"], say: `Iza ${name(i, p)} je ${code("None")}: lista ima kraj. Operator ${code("?")} odmah vraća ${code("None")}.` }); return f; }
        const hit = t <= i;
        total += hit ? t + 1 : i + 1;
        if (hit) { f.push({ cur: i, t, upTo: t, total, done: true, answer: t, hl: ["if Rc::ptr_eq(&earlier, target) {"], say: `${name(i, p)} pokazuje na ${name(t, p)}, a taj je među već pređenima: posle ${t + 1} ${plural(t + 1, "poređenja", "poređenja", "poređenja")} adrese se poklope. To je veza unazad, pa je #${t} početak kruga. Ukupno ${total} poređenja.` }); return f; }
        f.push({ cur: i, t, upTo: i, total, hl: ["for _ in 0..=before {", "probe = earlier.borrow().next.clone();"], say: i === 0 ? `Čvor #0 pokazuje na #1. Da li je #1 među čvorovima od glave do #0? Proverava se po adresi, ${code("Rc::ptr_eq")}. Nije, pa veza vodi napred.` : `${name(i, p)} pokazuje na #${t}. Poređenje sa svih ${i + 1} čvorova od glave do njega: nijedan nije #${t}.` });
      }
    },
    draw(f, p) {
      const look = (i) => (i === "back" ? (f.done && f.answer >= 0 ? "found" : "idle") : f.done && i === f.answer ? "found" : i === f.cur ? "active" : f.upTo != null && i <= f.upTo ? "compare" : "idle");
      return [counter(f.done ? `gotovo, poređenja: ${f.total}` : `poređenja: ${f.total}`), ...board(p, look, { index: true, ptrs: f.cur == null ? [] : [{ key: "node", at: f.cur, text: "node" }, ...(f.t != null ? [{ key: "tgt", at: f.t, text: "target", state: f.done ? "found" : "compare" }] : [])] })];
    },
    article: [
      ["Ideja", `
        <p>U listi bez kruga svaka veza vodi <b>napred</b>: sa čvora #i na #i+1. Krug nastaje samo zato što poslednji čvor pokazuje <b>unazad</b>, na neki raniji. Taj raniji je baš početak kruga. Dovoljno je dakle naći prvu vezu koja vodi na već pređen čvor.</p>`],
      ["Zašto je tačno", `
        <p>Do poslednjeg čvora, #n−1, put ide redom #0, #1, … i svaki čvor se vidi prvi put. Za čvor #i, cilj #i+1 nije među #0…#i, pa pretraga ne nađe ništa. Za #n−1 cilj je #pos, koji jeste među pređenima. Pretraga ide od glave, pa ga nađe posle pos + 1 poređenja.</p>`],
      ["Kako se zna dokle", `
        <p>„Pređeni čvorovi“ nisu nigde zapisani. Ali pređeni su tačno prvih ${code("before + 1")} čvorova od glave, jer do sada nije bilo veze unazad. Zato pretraga ponovo kreće od glave i pravi tačno toliko koraka. Brojač zamenjuje skup.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Čvor #i pravi i + 1 poređenja, ukupno oko n²/2. Za 10.000 čvorova to je 50 miliona koraka kroz listu, oko četvrt sekunde. Za ostala rešenja to je desetine mikrosekundi.</p>
        <p><b>Memorija, O(1).</b> Dva pokazivača i brojač.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let target = next.as_ref()?;")}: kad iza čvora nema ništa, ${code("?")} vraća ${code("None")} iz cele funkcije, a to je baš odgovor za listu bez kruga. Vidi ${concept("operator-upitnik", "Operator ?")}.</li>
        <li>${code("target")} je pozajmica iz ${code("next")}, a ${code("return next")} premešta ${code("next")}. Kompajler to dozvoljava jer se pozajmica posle poređenja više ne koristi.</li>
        <li>${code("let Some(earlier) = probe else { break };")} nikad ne prekida pretragu u ispravnoj listi, ali čuva od ${code("unwrap")}. Vidi ${concept("let-else", "let else")}.</li></ul>`],
    ],
  };

  // ---------- 2. skup adresa ----------
  const hash = {
    id: "skup", tab: "2. Skup adresa", name: "Skup adresa", file: "hash_set", title: "Prvi čvor viđen dvaput", height: 280, fromLeft: true,
    time: "O(n)", space: "O(n)",
    lead: "Svaka adresa ide u skup. Prvi čvor čija je adresa već u skupu je početak kruga: u njega se stiže prvo iz repa, a drugi put iz kruga.",
    pro: "Jedan prolaz, a odgovor je baš prvi ponovljen čvor", con: "Skup raste sa listom, a heširanje je skupo",
    why: [["Prednost", "Najkraći put od pitanja do odgovora."], ["Mana", "Zadatak pita za O(1) memorije, a ovo je O(n)."]],
    frames(p) {
      const { v } = p, f = [], seen = [];
      if (!v.length) { f.push({ seen: [], done: true, answer: -1, hl: ["    None"], say: `Prazna lista: odgovor je ${code("None")}.` }); return f; }
      f.push({ seen: [], at: 0, hl: ["let mut seen = HashSet::new();"], say: `Skup ${code("seen")} pamti adrese. Vrednosti se ponavljaju, pa bi skup vrednosti dao pogrešan čvor.` });
      for (let at = 0, k = 0; ; k++) {
        if (at == null) { f.push({ seen: [...seen], done: true, answer: -1, hl: ["    None"], say: `Stiglo se do ${code("None")}: kruga nema.` }); return f; }
        if (seen.includes(at)) { f.push({ seen: [...seen], at, hit: true, done: true, answer: at, hl: ["return Some(node);"], say: `Adresa čvora #${at} je već u skupu. Prvi put se ovde stiglo ${at === 0 ? "kao u glavu" : `iz čvora #${at - 1}`}, a sada iz #${v.length - 1}, obilaskom kruga. Nijedan raniji čvor nije viđen dvaput, pa je #${at} početak kruga.` }); return f; }
        seen.push(at);
        const dup = v.indexOf(v[at]) !== at;
        f.push({ seen: [...seen], at, hl: ["if !seen.insert(Rc::as_ptr(&node)) {", "at = node.borrow().next.clone();"], say: k === 0 ? `#${at} je nov, upisuje se. Dalje na ${name(after(at, p), p)}.` : dup ? `Vrednost ${v[at]} je već viđena, ali ovo je drugi čvor. Skup vrednosti bi ovde pogrešno stao.` : `#${at} je nov. U skupu ${seen.length}.` });
        at = after(at, p);
      }
    },
    draw(f, p) {
      const n = p.v.length;
      const m = [counter(f.done ? "gotovo" : `u skupu: ${f.seen.length}`), ...board(p, (i) => (i === "back" ? "idle" : i === f.at ? (f.hit ? "found" : "active") : f.seen.includes(i) ? "seen" : "idle"), { index: true })];
      if (n) m.push(label("s", SET - 10, "seen"));
      f.seen.forEach((i) => m.push(mark.cell("s" + i, X(i, n) + 6, SET, CW - 12, 30, `#${i}`, { size: 13, state: f.hit && i === f.at ? "found" : "seen" })));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Isto kao u prethodnom zadatku: put od glave se zapisuje u ${concept("hashset", "HashSet")}, adresu po adresu. Razlika je samo u tome šta se vraća: ne ${code("true")}, nego sam čvor.</p>`],
      ["Zašto je prvi ponovljeni baš početak kruga", `
        <p>Čvorovi repa se vide jednom: iz njih se ide samo napred, i nijedan čvor kruga ne pokazuje na njih. Put zatim uđe u krug na čvoru #pos i obiđe ga. Prvi čvor koji se vidi drugi put je onaj kojim se obilazak završava, a to je mesto gde je počeo: #pos.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor jednom u skup, pa još jedno traženje. Za 10.000 čvorova 10.001 heširanje, oko 0,6 ms u merenju.</p>
        <p><b>Memorija, O(n).</b> Za 10.000 čvorova oko 160 KB.</p>`],
      ["Zamke", `
        <ul><li><b>Skup vrednosti.</b> U listi 5 → 5 → 5 → 5 sa krugom na #2, skup vrednosti bi „našao“ krug već na #1.</li>
        <li><b>Vratiti prethodnika.</b> Ko pamti „poslednji upisani“, vratiće #n−1, čvor koji pokazuje unazad, a ne onaj na koji pokazuje.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Rc::as_ptr")} daje adresu bez dizanja brojača vlasnika; skup ne drži čvorove u životu.</li>
        <li>${code("return Some(node)")} vraća ${code("Rc")} koji je petlja već držala, bez dodatnog kloniranja. Vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</li></ul>`],
    ],
  };

  // ---------- 3. Flojd ----------
  const floyd = {
    id: "flojd", tab: "3. Spori i brzi", name: "Spori i brzi pokazivač", file: "floyd", best: true, technique: ["Slow and fast pointers"], title: "Susret u krugu, pa isti broj koraka do početka", height: 220, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Prvo se spori i brzi sretnu u krugu. Zatim jedan pokazivač krene iz glave, a drugi sa mesta susreta, oba po jedan korak. Sretnu se tačno na početku kruga.",
    pro: "Bez memorije, bez menjanja liste, i najbrže na najgorem ulazu", con: "Druga faza ne izgleda očigledno; tačnost traži mali račun",
    why: [["Prednost", "Odgovara na dodatno pitanje: O(1) memorije, lista netaknuta."], ["Mana", "Do tri čitanja po koraku u prvoj fazi."]],
    frames(p) {
      const { v, pos } = p, n = v.length, f = [];
      let s = 0, q = 0;
      f.push({ s: n ? 0 : null, q: n ? 0 : null, hl: ["let (mut slow, mut fast) = (head.clone(), head.clone());"], say: `Prva faza, ista kao u zadatku 141: oba kreću od glave, brzi pravi dva koraka, spori jedan.${n ? "" : " Lista je prazna."}` });
      for (let k = 1; ; k++) {
        q = after(after(q, p), p);
        s = after(s, p);
        if (q == null) { f.push({ s, q, done: true, answer: -1, hl: ["fast.as_ref()?;"], say: `Brzi je izašao iz liste, pa kruga nema. ${code("fast.as_ref()?")} vraća ${code("None")} iz funkcije.` }); return f; }
        if (s === q) { f.push({ s, q, meet: s, hl: ["if same(&slow, &fast) {"], say: `Susret na #${s}. ${s === pos ? "Ovde je to slučajno baš početak kruga, ali to se ne zna dok se ne proveri." : `To <b>nije</b> početak kruga, #${pos}: susret je ${s - pos} ${plural(s - pos, "korak", "koraka", "koraka")} dublje u krugu.`} Spori je napravio ${steps(k)}.` }); break; }
        f.push({ s, q, hl: ["fast = step(&step(&fast));", "slow = step(&slow);"], say: k === 1 ? `Brzi ${name(q, p)}, spori ${name(s, p)}.` : `Brzi ${name(q, p)}, spori ${name(s, p)}.${s >= pos ? ` Razmak u krugu: ${gap(s, q, p)}.` : ""}` });
      }
      const meet = s, a = pos, c = n - pos, b = meet - pos;
      let h = 0, m = meet;
      f.push({ h, m, meet, two: true, hl: ["let (mut from_head, mut from_meet) = (head, slow);"], say: `Druga faza. Rep ima a = ${a}, krug c = ${c}, a susret je b = ${b} koraka iza početka kruga. Spori je prešao a + b = ${a + b}, brzi dvostruko, a razlika ${a + b} je ceo broj krugova. Zato a koraka od susreta vodi na početak kruga, isto kao a koraka od glave.` });
      while (h !== m) {
        h = after(h, p); m = after(m, p);
        f.push({ h, m, meet, two: true, hl: ["from_head = step(&from_head);", "from_meet = step(&from_meet);"], say: `Oba po korak: od glave na ${name(h, p)}, od susreta na ${name(m, p)}.` });
      }
      f.push({ h, m, meet, two: true, done: true, answer: h, hl: ["while !same(&from_head, &from_meet) {"], say: `Sreli su se na #${h}${a === 0 ? ", bez ijednog koraka, jer repa nema" : `, posle a = ${a} ${plural(a, "korak", "koraka", "koraka")}`}. To je početak kruga, i to se vraća.` });
      return f;
    },
    draw(f, p) {
      const ptrs = f.two ? [{ key: "head2", at: f.h, text: "od glave", state: f.done ? "found" : "active" }, { key: "meet2", at: f.m, text: "od susreta", state: f.done ? "found" : "compare" }] : f.s === undefined ? [] : [{ key: "slow", at: f.s, text: "spori" }, { key: "fast", at: f.q, text: "brzi", state: "compare" }];
      const look = (i) => (i === "back" ? "idle" : f.done && i === f.answer ? "found" : i === f.meet ? "seen" : "idle");
      return [counter(f.done ? "gotovo" : f.two ? "2. oba po jedan korak" : "1. brzi dva koraka, spori jedan"), ...board(p, look, { index: true, ptrs: ptrs.filter((x) => x.at !== undefined) })];
    },
    article: [
      ["Ideja", `
        <p>Prva faza je ${concept("spori-i-brzi-pokazivac", "spori i brzi pokazivač")} iz zadatka 141: susret znači da krug postoji. Druga faza od mesta susreta nalazi početak kruga, bez ikakvog pamćenja. To je Flojdov postupak u celini.</p>`],
      ["Zašto se sretnu na početku", `
        <p>Neka rep ima a čvorova, krug c, i neka je susret b koraka iza početka kruga. Do susreta spori je prešao a + b koraka, a brzi 2(a + b). Brzi je prešao isti put plus nekoliko celih krugova, pa je a + b = k·c za neko k ≥ 1.</p>
        <p>Ko stoji na susretu i napravi a koraka, stoji b + a koraka iza početka kruga, a to je k·c: tačno na početku. Ko krene iz glave i napravi a koraka, isto stoji na početku. Dakle, dva pokazivača po jedan korak se prvi put sretnu baš tamo.</p>`],
      ["Zašto ne ranije", `
        <p>Pokazivač iz glave je u repu dok ne napravi a koraka, a drugi je sve vreme u krugu. Dok je jedan u repu a drugi u krugu, ne mogu da stoje na istom čvoru. Zato je prvi susret upravo početak kruga.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Prva faza najviše n koraka sporog i 2n brzog, druga a koraka za oba. Za 10.000 čvorova najviše oko 50.000 čitanja.</p>
        <p><b>Memorija, O(1).</b> Četiri ${code("Rc")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("fast.as_ref()?;")} je ceo izlaz za listu bez kruga: ${code("?")} nad ${code("Option&lt;&amp;Rc&gt;")} vrati ${code("None")} iz funkcije. Vidi ${concept("operator-upitnik", "Operator ?")}.</li>
        <li>${code("same")} je mala funkcija sa ${code("matches!")} i uslovom: dva prazna ${code("Option")} nisu susret. Vidi ${concept("matches", "matches!")}.</li>
        <li>${code("(head, slow)")} premešta oba ${code("Rc")} u nove promenljive, bez kloniranja. Odgovor ${code("from_meet")} je jedan od njih.</li></ul>`],
    ],
  };

  // ---------- 4. Brent ----------
  const brent = {
    id: "brent", tab: "4. Brent", name: "Brentov postupak", file: "brent", title: "Prvo dužina kruga, pa razmak te dužine", height: 220, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Brentov postupak nađe krug i usput izmeri njegovu dužinu λ. Zatim jedan pokazivač krene λ koraka ispred drugog, oba iz glave. Kad zadnji uđe u krug, prednji je tačno jedan krug ispred: na istom čvoru.",
    pro: "Kad kruga nema, najbrže; dužina kruga se dobija usput", con: "Kad je cela lista krug, zec pravi nepotrebne korake do sledećeg stepena dvojke",
    why: [["Prednost", "Prva faza čita svaki čvor jednom po koraku."], ["Mana", "Druga faza ponovo kreće od glave, i prednji prvo mora da odmakne λ koraka."]],
    frames(p) {
      const { v } = p, f = [];
      if (!v.length) { f.push({ done: true, answer: -1, hl: ["let first = head.as_ref()?;"], say: `Prazna lista: ${code("?")} odmah vraća ${code("None")}.` }); return f; }
      let t = 0, h = after(0, p), win = 1, walked = 1;
      f.push({ t, h, win, walked, hl: ["let mut tortoise = Rc::clone(first);", "let mut hare = first.borrow().next.clone();"], say: `Prva faza, kao u zadatku 141: kornjača čeka na glavi, zec je korak ispred. Posle 1, 2, 4… koraka kornjača skoči do zeca.` });
      for (;;) {
        if (h == null) { f.push({ t, h, win, walked, done: true, answer: -1, hl: ["let node = hare?;"], say: `Zec je stigao do ${code("None")}: kruga nema.` }); return f; }
        if (h === t) { f.push({ t, h, win, walked, hl: ["if Rc::ptr_eq(&node, &tortoise) {"], say: `Zec je našao kornjaču na #${t}. Od njenog poslednjeg skoka prošlo je ${steps(walked)}, a za to vreme je zec obišao krug tačno jednom: λ = ${walked}.` }); break; }
        if (walked === win) { t = h; win *= 2; walked = 0; f.push({ t, h, win, walked, hl: ["tortoise = Rc::clone(&node);", "window *= 2;"], say: `Prozor istrošen: kornjača skače na ${name(t, p)}, prozor je sada ${win}.` }); }
        h = after(h, p); walked++;
        f.push({ t, h, win, walked, hl: ["hare = node.borrow().next.clone();"], say: `Zec: ${name(h, p)}.` });
      }
      const lam = walked;
      let a = 0;
      for (let k = 1; k <= lam; k++) { a = after(a, p); f.push({ ahead: a, lam, hl: ['ahead = next.expect("u krugu nema kraja");'], say: k === 1 ? `Druga faza. Prednji pokazivač ${code("ahead")} kreće iz glave i odmakne λ = ${lam} ${plural(lam, "korak", "koraka", "koraka")}.` : `Korak ${k} od ${lam}: ${code("ahead")} je na ${name(a, p)}.` }); }
      let b = 0;
      f.push({ ahead: a, behind: b, lam, hl: ["let mut behind = Rc::clone(first);"], say: `${code("behind")} kreće iz glave. Razmak je ${lam}, tačno dužina kruga, i od sada se ne menja.` });
      while (b !== a) { b = after(b, p); a = after(a, p); f.push({ ahead: a, behind: b, lam, hl: ["behind = next_behind.expect(", "ahead = next_ahead.expect("], say: `Oba po korak: ${code("behind")} ${name(b, p)}, ${code("ahead")} ${name(a, p)}.` }); }
      f.push({ ahead: a, behind: b, lam, done: true, answer: b, hl: ["while !Rc::ptr_eq(&behind, &ahead) {"], say: `Isti čvor, #${b}. Čim je ${code("behind")} ušao u krug, ${code("ahead")} je bio ceo krug ispred, dakle na istom mestu. To je početak kruga.` });
      return f;
    },
    draw(f, p) {
      const ptrs = f.lam != null ? [...(f.behind != null ? [{ key: "behind", at: f.behind, text: "behind", state: f.done ? "found" : "active" }] : []), { key: "ahead", at: f.ahead, text: "ahead", state: f.done ? "found" : "compare" }] : f.t == null ? [] : [{ key: "tort", at: f.t, text: "kornjača", state: "seen" }, { key: "hare", at: f.h, text: "zec", state: "active" }];
      return [counter(f.done ? "gotovo" : f.lam != null ? `2. razmak λ = ${f.lam}` : `1. prozor ${f.win}, iskorišćeno ${f.walked}`), ...board(p, (i) => (i === "back" ? "idle" : f.done && i === f.answer ? "found" : "idle"), { index: true, ptrs })];
    },
    article: [
      ["Ideja", `
        <p>Brentov postupak iz zadatka 141 daje uz odgovor i dužinu kruga λ: to je broj koraka od poslednjeg skoka kornjače do susreta. Sa poznatom dužinom početak kruga se nalazi kao kod ${concept("spori-i-brzi-pokazivac", "n-tog od kraja")}: dva pokazivača sa stalnim razmakom λ.</p>`],
      ["Zašto je tačno", `
        <p>Neka rep ima a čvorova. Posle a koraka zadnji pokazivač stoji na početku kruga. Prednji je napravio a + λ koraka, dakle stoji λ koraka iza početka kruga, što je ceo jedan krug: opet na početku. Pre toga zadnji je u repu, a prednji je u krugu ili ispred zadnjeg, pa se ranije ne sretnu.</p>`],
      ["Koliko koraka", `
        <p>Prva faza najviše oko 3n koraka zeca, druga λ + a koraka prednjeg i a zadnjeg. Kad je cela lista krug, λ = n, pa druga faza sama ima n koraka prednjeg pokazivača. Flojdova druga faza u istom slučaju nema nijedan korak.</p>`],
      ["Šta pokazuje merenje", `
        <p>Bez kruga je Brent brži od Flojda, za 10.000 čvorova za oko petinu. Kad krug postoji, sporiji je; kad je cela lista krug, za 10.000 čvorova oko 1,5 puta. Tačne brojke su u poređenju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Najviše oko 5n koraka ukupno.</p>
        <p><b>Memorija, O(1).</b> Nekoliko ${code("Rc")} i brojača.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let first = head.as_ref()?;")} i ${code("let node = hare?;")}: oba izlaza za listu bez kruga su po jedan znak pitanja.</li>
        <li>U drugoj fazi ${code("expect")} nikad ne pada: lista sa krugom nema kraj. Poruka kaže zašto. Vidi ${concept("operator-upitnik", "Operator ?")} za razliku.</li>
        <li>Sledeći čvor se prvo izvadi u promenljivu, pa tek onda dodeli: ${code("ahead = ahead.borrow().next.clone()...")} u jednom redu bi držao pozajmicu dok se ${code("ahead")} menja.</li></ul>`],
    ],
  };

  LC.start({
    number: 142, title: "Linked List Cycle II", difficulty: "Srednje", url: "https://leetcode.com/problems/linked-list-cycle-ii/",
    meta: {
      date: "2026-12-17",
      card: "krug-u-lancu",
      summary: "Nađi čvor u kom počinje krug povezane liste, bez dodatne memorije.",
      topics: ["Linked list"],
      techniques: ["Brute force", "Slow and fast pointers"],
      structures: ["HashSet", "Linked list"],
      rust: ["borrow and borrow_mut", "clone", "let else", "matches!", "? operator", "Rc and RefCell", "while let"],
    },
    input: {
      fields: [{ id: "v", label: "lista", size: 18 }, { id: "pos", label: "pos", size: 3 }],
      presets: [
        { label: "Rep i krug", values: { v: "3, 2, 0, -4, 2, 7", pos: "1" } },
        { label: "LeetCode 1", values: { v: "3, 2, 0, -4", pos: "1" } },
        { label: "LeetCode 2", values: { v: "1, 2", pos: "0" } },
        { label: "LeetCode 3", values: { v: "1", pos: "-1" } },
        { label: "Iste vrednosti", values: { v: "5, 5, 5, 5", pos: "2" } },
        { label: "Dug rep, kratak krug", values: { v: "1, 2, 3, 4, 5, 6, 7, 8", pos: "6" } },
        { label: "Cela lista je krug", values: { v: "1, 2, 3, 4, 5, 6, 7", pos: "0" } },
      ],
      parse(q) {
        const v = q.v.split(/[\s,;[\]>→]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t) || Math.abs(+t) > 100000) throw new Error(`lista: „${LC.esc(t)}“ nije broj od −100.000 do 100.000.`); return +t; });
        if (v.length > MOST) throw new Error(`lista: za prikaz treba najviše ${MOST} čvorova.`);
        const pos = /^\s*-?\d+\s*$/.test(q.pos) ? +q.pos : NaN;
        if (!(pos === -1 || (pos >= 0 && pos < v.length))) throw new Error(v.length ? `pos mora da bude −1 ili od 0 do ${v.length - 1}.` : "Prazna lista: pos mora da bude −1.");
        return { v, pos };
      },
      random: (rnd) => {
        const n = Math.floor(rnd() * (MOST + 1)), v = Array.from({ length: n }, () => Math.floor(rnd() * 9) - 4);
        return { v, pos: n && rnd() < 0.7 ? Math.floor(rnd() * n) : -1 };
      },
      /** Odgovor je redni broj vraćenog čvora, ili −1 za None. */
      valid: ({ pos }, ans) => ans === pos,
    },
    scenes: [task, rescan, hash, floyd, brent],
    compare: {
      nLabel: "broj čvorova", race: [3, 10, 30, 100, 300, 1000, 3000, 10000],
      layouts: [["none", "bez kruga"], ["whole", "cela lista je krug"], ["random", "krug na slučajnom mestu"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, da raspored čvorova u memoriji ne zavisi od prethodnog merenja. Pravljenje liste i raskidanje kruga posle poziva se ne mere.",
      verdictTitle: "Izabrano: spori i brzi pokazivač",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), us = (v) => num(Math.round(v / 10) / 100);
        const pct = (a, b) => Math.round((a / b - 1) * 100);
        const w = at("whole", 10000), r = at("random", 10000), z = at("none", 10000);
        return `<p>Jedino rešenje sa O(n) vremena i O(1) memorije koje je brže i od Brentovog kad krug postoji. Za 10.000 čvorova, kad je cela lista krug, traje ${us(w.floyd)} µs, a sa krugom na slučajnom mestu ${us(r.floyd)} µs.</p>
        <ul><li><b>Zašto ne provera unazad:</b> kvadratna je. Za 10.000 čvorova traje ${num(Math.round(w.rescan / 1e5) / 10)} ms, ${num(Math.round(w.rescan / w.floyd))} puta duže.</li>
        <li><b>Zašto ne skup adresa:</b> O(n) memorije, i heširanje je skupo: ${x(r.hash_set, r.floyd)} puta sporije za 10.000 čvorova sa krugom na slučajnom mestu.</li>
        <li><b>Zašto ne Brent:</b> kad krug postoji, druga faza mu ponovo kreće od glave i plaća λ koraka razmaka. Za 10.000 čvorova u krugu ${us(w.brent)} µs, ${x(w.brent, w.floyd)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> kad kruga nema, Brent je brži: za 10.000 čvorova ${us(z.brent)} prema ${us(z.floyd)} µs (${pct(z.floyd, z.brent)} %). Kad krug postoji a lista je vrlo kratka (tri čvora), provera unazad je jednako brza ili brža.</li></ul>`;
      },
      article: [
        ["Kako svako zna gde je početak", `
          <table><thead><tr><th>rešenje</th><th>početak kruga je</th><th>memorija</th></tr></thead><tbody>
          <tr><td>provera unazad</td><td>cilj prve veze unazad</td><td>O(1)</td></tr>
          <tr><td>skup adresa</td><td>prvi čvor viđen dvaput</td><td>O(n)</td></tr>
          <tr><td>spori i brzi</td><td>gde se sretnu pokazivač iz glave i pokazivač iz susreta</td><td>O(1)</td></tr>
          <tr><td>Brent</td><td>gde se sretnu dva pokazivača na razmaku λ</td><td>O(1)</td></tr></tbody></table>`],
        ["Zašto se u 141 i 142 bira isto, iz drugog razloga", `
          <p>U zadatku 141 Flojd i Brent su skoro izjednačeni. Ovde Brent gubi više kad krug postoji: njegova druga faza mora da odmakne λ koraka, a kad je cela lista krug, to je n koraka pre nego što zadnji pokazivač i krene. Flojdova druga faza tada ne pravi nijedan korak, jer je a = 0.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Niz prelaza u pravom programu</b> (lanac preusmeravanja, roditelj u tabeli): skup, jer uz početak kruga odmah daje i ceo put do njega, za poruku korisniku.</li>
          <li><b>Kad memorija mora biti O(1), ili je „sledeći“ funkcija nad brojevima</b> (period generatora, Polardov ro postupak za rastavljanje broja): Flojd ili Brent.</li>
          <li><b>Kad se traži i dužina kruga:</b> Brent je daje usput; Flojdu treba još jedan obilazak od mesta susreta.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Označavanje ili preusmeravanje čvorova.</b> Zadatak zabranjuje menjanje liste.</li>
          <li><b>Skup sa redosledom</b> (${code("Vec")} adresa i pretraga po njemu). Isto što i provera unazad, samo sa O(n) memorije.</li>
          <li><b>Merenje dužine kruga Flojdom, pa razmak λ.</b> To je Brentova druga faza nalepljena na Flojdovu prvu; sporije od obe.</li></ul>`],
      ],
    },
  });
})();
