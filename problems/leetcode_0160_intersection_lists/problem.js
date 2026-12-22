// Intersection of Two Linked Lists: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CW = 46, CH = 40, STEP = 80, TOP = 60, MID = 170, BOT = 280, LOOP = 374;
  const MOST = 8;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const steps = (n) => `${n} ${plural(n, "korak", "koraka", "koraka")}`;

  // ---------- model ----------
  // Čvorovi su "a<i>" (samo u A), "b<j>" (samo u B) i "t<k>" (zajednički rep). null je None.
  function lay(p) {
    const { a, b, sa, sb, meet } = p, T = meet ? a.length - sa : 0, C = Math.max(sa, sb), cols = C + T + 1;
    const X = (i) => (W - (cols * STEP - (STEP - CW))) / 2 + i * STEP;
    const pos = {}, val = {};
    for (let i = 0; i < sa; i++) { pos["a" + i] = { x: X(C - sa + i), y: TOP }; val["a" + i] = a[i]; }
    for (let j = 0; j < sb; j++) { pos["b" + j] = { x: X(C - sb + j), y: BOT }; val["b" + j] = b[j]; }
    for (let k = 0; k < T; k++) { pos["t" + k] = { x: X(C + k), y: MID }; val["t" + k] = a[sa + k]; }
    const firstA = sa ? "a0" : T ? "t0" : null, firstB = sb ? "b0" : T ? "t0" : null;
    const next = (id) => {
      if (id == null) return null;
      const k = +id.slice(1), kind = id[0];
      if (kind === "a") return k + 1 < sa ? "a" + (k + 1) : T ? "t0" : null;
      if (kind === "b") return k + 1 < sb ? "b" + (k + 1) : T ? "t0" : null;
      return k + 1 < T ? "t" + (k + 1) : null;
    };
    const walk = (from) => { const out = []; for (let n = from; n != null; n = next(n)) out.push(n); return out; };
    const listA = walk(firstA), listB = walk(firstB);
    // Mesto za None: posle repa kad se seku, a inače posle svake liste posebno.
    const none = meet ? { a: { x: X(C + T), y: MID }, b: { x: X(C + T), y: MID } } : { a: { x: X(C), y: TOP }, b: { x: X(C), y: BOT } };
    const index = (id) => (id == null ? -1 : id[0] === "a" ? +id.slice(1) : id[0] === "t" ? sa + +id.slice(1) : NaN);
    const name = (id) => (id == null ? code("None") : `${val[id]} (${id[0] === "b" ? `B#${id.slice(1)}` : `A#${index(id)}`})`);
    return { T, C, X, pos, val, next, firstA, firstB, listA, listB, none, index, name, lastA: listA.at(-1), all: [...listA, ...listB.filter((id) => id[0] === "b")] };
  }
  const answerOf = (p) => (p.meet ? p.sa : -1);

  // ---------- crtanje ----------
  const counter = (t) => mark.text("count", W / 2, 22, t, { anchor: "middle", cls: "label", size: 15 });
  const size = (x) => (String(x).length > 4 ? 12 : String(x).length > 3 ? 14 : String(x).length > 2 ? 16 : 18);
  /**
   * f.look(id): stanje čvora; f.ptrs: [{ key, at, text, below, list }], gde je at null za None, a list kaže na čijem je
   * None ("a" ili "b"); f.linked: privremena veza iz repa A na početak B.
   */
  function board(p, f) {
    const L = lay(p), m = [], look = f.look || (() => "idle");
    const arrow = (key, from, to, state) => {
      const p1 = L.pos[from], p2 = to == null ? null : L.pos[to];
      if (!p2) return;
      const same = p1.y === p2.y, x1 = p1.x + CW + 3, y1 = p1.y + CH / 2, x2 = p2.x - 4, y2 = p2.y + CH / 2;
      m.push(mark.link(key, x1, y1, same ? x2 : x2, same ? y2 : y2 + (p2.y > p1.y ? -8 : 8), { arrow: true, state }));
    };
    for (const id of L.all) {
      m.push(mark.cell(id, L.pos[id].x, L.pos[id].y, CW, CH, L.val[id], { size: size(L.val[id]), state: look(id) }));
      if (L.next(id) != null) arrow("n" + id, id, L.next(id));
    }
    // None posle poslednjeg čvora, osim kad je privremena veza na tom mestu.
    const ends = p.meet ? [["none", L.none.a, L.lastA]] : [["noneA", L.none.a, L.lastA], ["noneB", L.none.b, L.listB.at(-1)]];
    for (const [key, at, last] of ends) {
      if (f.linked && last === L.lastA) continue;
      m.push(mark.cell(key, at.x, at.y + 6, CW, CH - 12, "None", { size: 12, state: "ghost" }));
      const lp = L.pos[last];
      m.push(mark.link("l" + key, lp.x + CW + 3, lp.y + CH / 2, at.x - 4, at.y + CH / 2, { arrow: true }));
    }
    if (f.linked) {
      const lp = L.pos[L.lastA], ex = L.none.a.x + CW / 2, fb = L.pos[L.firstB], bx = fb.x + CW / 2;
      m.push(mark.link("tmp1", lp.x + CW + 3, lp.y + CH / 2, ex, lp.y + CH / 2, { state: "compare" }));
      m.push(mark.link("tmp2", ex, lp.y + CH / 2, ex, LOOP, { state: "compare" }));
      m.push(mark.arc("tmp3", ex, bx, LOOP, { lift: -10, state: "compare" }));
      m.push(mark.link("tmp4", bx, LOOP, bx, fb.y + CH + 4, { arrow: true, state: "compare" }));
    }
    // Natpis liste stoji tik uz njenu glavu, da se na uskom ekranu ne odseče.
    const heads = L.firstA === L.firstB ? [["lA", L.firstA, "A, B"]] : [["lA", L.firstA, "A"], ["lB", L.firstB, "B"]];
    for (const [key, id, t] of heads) m.push(mark.text(key, L.pos[id].x - 8, L.pos[id].y + CH / 2 + 5, t, { anchor: "end", cls: "label", size: 16 }));
    // Pokazivač „gore“ stoji iznad čvora, „dole“ ispod; više njih na istom mestu dele natpis.
    const spots = new Map();
    for (const q of f.ptrs || []) {
      const at = q.at == null ? L.none[q.list || "a"] : L.pos[q.at], k = `${at.x},${at.y},${q.below ? 1 : 0}`;
      spots.set(k, [...(spots.get(k) || []), { ...q, x: at.x + CW / 2, y: q.below ? at.y + CH + 2 : at.y - 2 }]);
    }
    for (const group of spots.values()) group.forEach((q, i) => m.push(mark.pointer(q.key, q.x, q.y, i ? "" : group.map((g) => g.text).join(" i "), { down: !q.below, state: q.state || "active" })));
    return m;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Gde se dve liste spajaju", height: 395, fromLeft: true,
    lead: "Date su glave dve jednostruko povezane liste. Ako od nekog čvora dalje dele isti rep, vrati taj prvi zajednički čvor. Ako ne dele ništa, vrati None.",
    frames(p) {
      const L = lay(p), f = [];
      f.push({ look: (id) => (id[0] === "b" ? "idle" : "compare"), say: `Lista A ima ${nodes(L.listA.length)}: ${L.listA.map((id) => L.val[id]).join(" → ")}. ${p.meet ? `Njeni čvorovi od A#${p.sa} dalje pripadaju i listi B.` : "Nijedan njen čvor nije u listi B."}` });
      f.push({ look: (id) => (id[0] === "a" ? "idle" : "compare"), say: `Lista B ima ${nodes(L.listB.length)}: ${L.listB.map((id) => L.val[id]).join(" → ")}. ${p.meet ? "Zajednički rep je nacrtan jednom, u srednjem redu: to su isti čvorovi, ne kopije sa istim vrednostima." : ""}` });
      const dupe = p.meet && L.all.some((id) => id[0] !== "t" && L.val[id] === L.val["t0"]);
      f.push({ look: (id) => (p.meet && id === "t0" ? "found" : id[0] === "t" ? "seen" : "idle"), answer: answerOf(p), say: p.meet ? `Presek je čvor ${L.name("t0")}, prvi u koji vode obe liste.${dupe ? ` Vrednost ${L.val.t0} postoji i pre preseka, pa se presek ne može naći poređenjem vrednosti, nego samo adresa.` : ""}` : `Liste se ne seku. Odgovor je ${code("None")}.` });
      return f;
    },
    draw: (f, p) => [counter(p.meet ? `skipA = ${p.sa}, skipB = ${p.sb}` : "bez preseka"), ...board(p, f)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Dve liste počinju svaka za sebe, a od nekog čvora mogu da nastave <b>istim čvorovima</b>. Pošto svaki čvor ima samo jedan ${code("next")}, posle spajanja se više ne razdvajaju: zajednički deo traje do kraja. Liste zato izgledaju kao slovo Y. Traži se čvor u kom se kraci spajaju.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>A = 4, 1, 8, 4, 5   B = 5, 6, 1, 8, 4, 5   skipA = 2, skipB = 3   ->  čvor 8
A = 1, 9, 1, 2, 4   B = 3, 2, 4            skipA = 3, skipB = 1   ->  čvor 2
A = 2, 6, 4         B = 1, 5               bez preseka            ->  None</pre>
        <p>U prvom primeru i lista B ima čvor sa vrednošću 1 pre preseka, ali to nije isti čvor kao 1 u A. Zato je odgovor 8, a ne 1.</p>`],
      ["Šta je ulaz, a šta funkcija dobija", `
        <p>${code("skipA")}, ${code("skipB")} i ${code("intersectVal")} služe samo da se od dva niza napravi par lista sa zajedničkim repom. Funkcija ih ne dobija: ona ima samo dve glave. Ovde se presek zadaje sa ${code("skipA")} i ${code("skipB")}, a kad su jednaki dužinama lista, preseka nema.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Liste imaju od 1 do 30.000 čvorova.</li><li>Vrednosti su od 1 do 100.000 i smeju da se ponavljaju.</li><li>Liste nemaju krug, i posle poziva moraju da ostanu iste.</li></ul>
        <p>Dodatno pitanje: može li za O(m + n) vremena i sa O(1) memorije?</p>
        <p class="note">Tekst i ograničenja su napisani po sećanju, a rešenja nisu slata na LeetCode.</p>`],
      ["Rust na LeetCode-u", `
        <p>LeetCode ovaj zadatak <b>nema u Rustu</b>. Sa ${code("Option<Box<ListNode>>")} svaki čvor ima tačno jednog vlasnika, a čvor preseka bi imao dva: poslednji čvor svake liste pre njega. Ovde su liste ${code("CycleList = Option<Rc<RefCell<CycleNode>>>")}, isti tip kao u zadacima 141 i 142, samo bez kruga. Potpis je ${code("fn get_intersection_node(head_a: CycleList, head_b: CycleList) -> CycleList")}.</p>
        <p>Pomoćna ${code("two_lists")} u ${code("lib.rs")} od LeetCode ulaza pravi dve liste koje dele rep. Testovi proveravaju da je vraćen baš čvor iz liste A (po adresi), i da su obe liste posle poziva iste dužine. Duga lista se oslobađa rekurzivno, pa je testovi i merenje raskidaju sa ${code("cycle_free")}.</p>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba-sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Svaki čvor A protiv cele liste B", height: 395, fromLeft: true,
    time: "O(m · n)", space: "O(1)",
    lead: "Za svaki čvor liste A prođe se cela lista B i traži isti čvor. Prvi čvor A koji se nađe u B je presek, jer se A čita od početka.",
    pro: "Bez memorije i bez računa; najbrže za liste od nekoliko čvorova", con: "Kvadratno: za dve liste od 30.000 čvorova oko 900 miliona poređenja",
    why: [["Prednost", "Odmah se vidi da je tačno."], ["Mana", "Lista B se čita iznova za svaki čvor A."]],
    frames(p) {
      const L = lay(p), f = [];
      let total = 0;
      for (const [i, a] of L.listA.entries()) {
        const scanned = [];
        for (const b of L.listB) { scanned.push(b); total++; if (b === a) break; }
        const hit = scanned.at(-1) === a;
        f.push({ total, look: (id) => (hit && id === a ? "found" : id === a ? "active" : scanned.includes(id) ? "compare" : L.listA.indexOf(id) >= 0 && L.listA.indexOf(id) < i ? "seen" : "idle"), ptrs: [{ key: "pa", at: a, text: "a" }, { key: "pb", at: hit ? a : null, list: "b", text: "b", below: true, state: hit ? "found" : "compare" }],
          hl: hit ? ["if Rc::ptr_eq(&a, &b) {", "return Some(a);"] : ["let mut at_b = head_b.clone();", "at_b = b.borrow().next.clone();"],
          done: hit, answer: hit ? L.index(a) : undefined,
          say: hit ? `${L.name(a)} je i u listi B, posle ${scanned.length} ${plural(scanned.length, "poređenja", "poređenja", "poređenja")}. Svi raniji čvorovi A nisu, pa je ovo presek. Ukupno ${total} poređenja.` : i === 0 ? `Čvor ${L.name(a)}: prolazi se cela lista B, ${nodes(L.listB.length)}, i poredi se ${code("Rc::ptr_eq")}, dakle adresa. Nijedan nije isti.${L.listB.some((b) => L.val[b] === L.val[a]) ? ` U B postoji i vrednost ${L.val[a]}, ali to je drugi čvor.` : ""}` : `${L.name(a)}: opet cela lista B, bez pogotka. Poređenja do sada: ${total}.` });
        if (hit) return f;
      }
      f.push({ total, done: true, answer: -1, look: () => "seen", ptrs: [{ key: "pa", at: null, text: "a" }], hl: ["    None"], say: `Lista A je potrošena, a nijedan njen čvor nije u B. Odgovor je ${code("None")}, posle ${total} poređenja: to je najgori slučaj, m · n.` });
      return f;
    },
    draw: (f, p) => [counter(f.done ? `gotovo, poređenja: ${f.total}` : `poređenja: ${f.total}`), ...board(p, f)],
    article: [
      ["Ideja", `
        <p>${concept("gruba-sila", "Gruba sila")}: za svaki čvor prve liste pitaj da li je u drugoj. Druga lista nema indeks, pa se to pitanje plaća celim prolazom.</p>`],
      ["Zašto je tačno", `
        <p>A se čita od glave. Čvorovi A pre preseka nisu u B, pa se za njih ništa ne nađe. Presek jeste u B, i on je prvi takav. Poređenje je po adresi, pa iste vrednosti ne smetaju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Kad preseka nema, svaki od m čvorova A se poredi sa svih n čvorova B. Za dve liste od 30.000 čvorova to je 900 miliona poređenja, a za svako se čita i ${code("next")} iz ${code("RefCell")}. U merenju za 3.000 čvorova traje oko 20 ms, a linearna rešenja oko 0,03 ms.</p>
        <p><b>Memorija, O(1).</b> Dva pokazivača.</p>`],
      ["Kada je ipak dobro", `
        <p>Za liste od tri čvora gruba sila je u merenju brza kao najbolja rešenja, jer nema pripreme. Već za deset čvorova je dvostruko sporija od izabranog.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("head_b.clone()")} za svaki čvor A pravi još jednog vlasnika glave B: povećanje brojača, ne kopija liste. Vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</li>
        <li>${code("while let Some(b) = at_b")} premešta vezu u ${code("b")}, a sledeći red upisuje novu u ${code("at_b")}. Vidi ${concept("while-let", "while let")}.</li></ul>`],
    ],
  };

  // ---------- 2. skup adresa ----------
  const hash = {
    id: "skup", tab: "2. Skup adresa", name: "Skup adresa", file: "hash_set", title: "Zapamti A, pa traži u B", height: 395, fromLeft: true,
    time: "O(m + n)", space: "O(m)",
    lead: "Adrese svih čvorova A idu u skup. Zatim se B čita od glave, i prvi čvor čija je adresa u skupu je presek.",
    pro: "Jedan prolaz po listi, a ideja je ista kao kod grube sile", con: "Skup raste sa listom A, a heširanje je skupo",
    why: [["Prednost", "Svako pitanje „da li je u A“ košta jedno traženje u skupu umesto celog prolaza."], ["Mana", "Zadatak pita za O(1) memorije, a ovo je O(m)."]],
    frames(p) {
      const L = lay(p), f = [], seen = [];
      for (const [i, a] of L.listA.entries()) {
        seen.push(a);
        const s = [...seen];
        f.push({ size: s.length, look: (id) => (id === a ? "active" : s.includes(id) ? "seen" : "idle"), ptrs: [{ key: "pa", at: a, text: "at" }], hl: ["seen.insert(Rc::as_ptr(&node));"], say: i === 0 ? `Prvi prolaz: svaka adresa iz A ide u ${code("seen")}. Adresa, a ne vrednost, jer vrednosti se ponavljaju i u A i u B.` : `${L.name(a)} u skup. U skupu ${s.length}.` });
      }
      const s = [...seen];
      for (const [j, b] of L.listB.entries()) {
        const hit = s.includes(b);
        f.push({ size: s.length, look: (id) => (hit && id === b ? "found" : id === b ? "compare" : L.listB.indexOf(id) >= 0 && L.listB.indexOf(id) < j ? "dim" : s.includes(id) ? "seen" : "idle"), ptrs: [{ key: "pb", at: b, text: "at", below: true, state: hit ? "found" : "compare" }],
          hl: hit ? ["if seen.contains(&Rc::as_ptr(&node)) {", "return Some(node);"] : j === 0 ? ["let mut at = head_b;"] : ["if seen.contains(&Rc::as_ptr(&node)) {"], done: hit, answer: hit ? L.index(b) : undefined,
          say: hit ? `Adresa ${L.name(b)} je u skupu: to je prvi čvor B koji pripada i listi A. Svi iza njega su takođe zajednički, ali traži se prvi.` : j === 0 ? `Drugi prolaz, kroz B. ${L.name(b)} nije u skupu${s.some((id) => L.val[id] === L.val[b]) ? `, iako je vrednost ${L.val[b]} u A: skup vrednosti bi ovde pogrešno stao` : ""}.` : `${L.name(b)} nije u skupu.` });
        if (hit) return f;
      }
      f.push({ size: s.length, done: true, answer: -1, look: (id) => (s.includes(id) ? "seen" : "dim"), ptrs: [{ key: "pb", at: null, list: "b", text: "at", below: true }], hl: ["    None"], say: `Lista B je potrošena, a nijedan njen čvor nije u skupu. Odgovor je ${code("None")}.` });
      return f;
    },
    draw: (f, p) => [counter(f.done ? "gotovo" : `u skupu: ${f.size}`), ...board(p, f)],
    article: [
      ["Ideja", `
        <p>Gruba sila za svaki čvor pita da li je u drugoj listi, i plaća to prolazom. ${concept("hashset", "HashSet")} adresa odgovara na isto pitanje za O(1) u proseku. Jedna lista se zapiše, druga se čita.</p>`],
      ["Zašto je tačno", `
        <p>U skupu su tačno čvorovi liste A. Čvorovi B pre preseka nisu u A, a presek jeste. B se čita od glave, pa je prvi pogodak baš presek.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n).</b> m upisa i najviše n traženja. U merenju je ipak oko 6 do 8 puta sporije od izabranog, jer je svako heširanje skuplje od jednog koraka kroz listu.</p>
        <p><b>Memorija, O(m).</b> Za 30.000 čvorova skup ima 30.000 adresa, oko pola megabajta sa praznim mestima.</p>`],
      ["Zamke", `
        <ul><li><b>Skup vrednosti.</b> U prvom primeru LeetCode-a vrednost 1 je u obe liste pre preseka. Skup vrednosti bi vratio pogrešan čvor.</li>
        <li><b>Koju listu zapisati.</b> Bilo koju; manja štedi memoriju, ali dužine se ne znaju bez još jednog prolaza.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Rc::as_ptr")} daje adresu kao ${code("*const")} pokazivač, bez povećanja brojača vlasnika. Skup tako ne drži čvorove u životu, a sirov pokazivač se nikad ne čita, samo poredi.</li>
        <li>${code("HashSet<*const RefCell<CycleNode>>")} radi jer sirovi pokazivači imaju ${code("Hash")} i ${code("Eq")} po adresi.</li></ul>`],
    ],
  };

  // ---------- 3. izjednačavanje dužina ----------
  const lengths = {
    id: "duzine", tab: "3. Iste dužine", name: "Izjednačavanje dužina", file: "equal_lengths", title: "Duža lista odmakne za razliku", height: 395, fromLeft: true,
    time: "O(m + n)", space: "O(1)",
    lead: "Prvo se izbroje obe liste. Duža lista se skrati spreda za razliku dužina. Tada su oba pokazivača jednako daleko od kraja, pa i od preseka, i idu zajedno dok se ne poklope.",
    pro: "Stalna memorija i lako objašnjiv razlog", con: "Tri prolaza: dva brojanja i zajednički hod",
    why: [["Prednost", "Odgovara na dodatno pitanje bez ikakvog trika."], ["Mana", "Obe liste se čitaju do kraja samo da bi se izbrojale."]],
    frames(p) {
      const L = lay(p), f = [], m = L.listA.length, n = L.listB.length;
      f.push({ look: (id) => (L.listA.includes(id) ? "compare" : "idle"), hl: ["let (len_a, len_b) = (length(&head_a), length(&head_b));"], say: `Prvo brojanje: lista A ima ${nodes(m)}, a lista B ${nodes(n)}. Ako se seku, zajednički rep je isti za obe, pa razlika ${Math.abs(m - n)} dolazi samo iz delova pre preseka.` });
      let a = L.firstA, b = L.firstB;
      const diff = Math.abs(m - n);
      for (let k = 0; k < diff; k++) {
        if (m > n) a = L.next(a); else b = L.next(b);
        f.push({ look: (id) => (id === a || id === b ? "active" : "idle"), ptrs: [{ key: "pa", at: a, text: "a" }, { key: "pb", at: b, text: "b", below: true, state: "compare" }], hl: [m > n ? "for _ in len_b..len_a {" : "for _ in len_a..len_b {", m > n ? "a = step(&a);" : "b = step(&b);"], say: k === 0 ? `Lista ${m > n ? "A" : "B"} je duža za ${diff}. Njen pokazivač odmakne ${steps(diff)} sam, da bi oba imala jednako čvorova do kraja.` : `Odmicanje: korak ${k + 1} od ${diff}.` });
      }
      if (!diff) f.push({ look: () => "idle", ptrs: [{ key: "pa", at: a, text: "a" }, { key: "pb", at: b, text: "b", below: true, state: "compare" }], hl: ["for _ in len_b..len_a {", "for _ in len_a..len_b {"], say: "Dužine su iste, pa obe petlje za odmicanje imaju prazan opseg i ne prave nijedan korak." });
      for (;;) {
        if (a === b) {
          f.push({ done: true, answer: L.index(a), look: (id) => (a != null && id === a ? "found" : "idle"), ptrs: [{ key: "pa", at: a, text: "a", state: "found", list: "a" }, { key: "pb", at: b, text: "b", below: true, state: "found", list: "b" }], hl: ["(found, _) => return found,"], say: a != null ? `Oba pokazivača su na istom čvoru, ${L.name(a)}. To je presek: do njega su stigli u istom koraku, jer su krenuli jednako daleko od kraja.` : `Oba su stigla do ${code("None")} u istom koraku, a nijednom nisu bila na istom čvoru. Preseka nema.` });
          return f;
        }
        f.push({ look: (id) => (id === a ? "active" : id === b ? "compare" : "idle"), ptrs: [{ key: "pa", at: a, text: "a" }, { key: "pb", at: b, text: "b", below: true, state: "compare" }], hl: ["(Some(x), Some(y)) if !Rc::ptr_eq(&x, &y) => {", "a = x.borrow().next.clone();", "b = y.borrow().next.clone();"], say: `${L.name(a)} i ${L.name(b)} nisu isti čvor${L.val[a] === L.val[b] ? `, iako imaju istu vrednost ${L.val[a]}` : ""}. Oba idu korak dalje.` });
        a = L.next(a); b = L.next(b);
      }
    },
    draw: (f, p) => { const L = lay(p); return [counter(`dužine: A ${L.listA.length}, B ${L.listB.length}`), ...board(p, f)]; },
    article: [
      ["Ideja", `
        <p>Kad bi obe liste imale isto čvorova pre preseka, dva pokazivača bi išla korak po korak i sreli bi se baš na preseku. Razlika u dužinama potiče samo iz tih delova, jer je rep zajednički. Zato duža lista najpre odmakne za razliku. To je ${concept("izjednacavanje-duzina", "izjednačavanje dužina")}.</p>`],
      ["Zašto je tačno", `
        <p>Neka A ima a čvorova pre preseka, B ima b, a rep c. Tada je m − n = a − b. Posle odmicanja dužeg za |a − b|, oba pokazivača imaju po min(a, b) čvorova do preseka, pa tamo stižu u istom koraku. Pre toga su na različitim čvorovima, jer su u različitim krakovima. Ako preseka nema, oba posle istog broja koraka stignu do ${code("None")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n).</b> Brojanje m + n koraka, odmicanje |m − n|, i zajednički hod najviše min(m, n). Ukupno najviše oko 2(m + n) čitanja.</p>
        <p><b>Memorija, O(1).</b> Dva brojača i dva pokazivača.</p>`],
      ["Zamke", `
        <ul><li><b>Odmicanje pogrešne liste.</b> Odmiče duža; kraća bi pobegla još dalje od preseka.</li>
        <li><b>Poređenje vrednosti.</b> I ovde se porede adrese; u hodu se mogu sresti iste vrednosti na različitim čvorovima.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("for _ in len_b..len_a")} je prazan opseg kad je ${code("len_b ≥ len_a")}, pa jedna od dve petlje uvek ne uradi ništa. Nema ${code("if")} ni oduzimanja koje bi kod ${code("usize")} moglo da padne.</li>
        <li>${code("match (a, b)")} sa uslovom ${code("if !Rc::ptr_eq(...)")} pokriva tri slučaja: dva različita čvora (dalje), isti čvor ili dva ${code("None")} (kraj). Vidi ${concept("match-sa-uslovom", "match sa uslovom")}.</li>
        <li>Grana ${code("(found, _)")} vraća ${code("a")}: kad su isti, svejedno je koji.</li></ul>`],
    ],
  };

  // ---------- 4. prelazak na drugu listu ----------
  const switching = {
    id: "prelazak", tab: "4. Prelazak", name: "Prelazak na drugu listu", file: "switch_lists", title: "Oba pređu A + B", height: 395, fromLeft: true, best: true, technique: ["Two pointers", "Length alignment"],
    time: "O(m + n)", space: "O(1)",
    lead: "Dva pokazivača idu istovremeno, svaki svojom listom. Kad jedan stigne do kraja, nastavi od glave druge liste. Oba tako pređu isti put, A pa B ili B pa A, i stignu na presek u istom koraku.",
    pro: "Jedan zajednički hod, bez brojanja; najbrže u merenju", con: "Razlog zašto radi nije očigledan na prvi pogled",
    why: [["Prednost", "Dužine se izjednače same: prelaskom na drugu listu svaki pokazivač pređe i tuđi deo."], ["Zamka", "None mora da se računa kao korak, inače se bez preseka petlja nikad ne završi."]],
    frames(p) {
      const L = lay(p), f = [];
      let a = L.firstA, b = L.firstB, aOnB = false, bOnA = false, k = 0;
      const ptrs = (st = "active") => [{ key: "pa", at: a, text: "a", list: aOnB ? "b" : "a", state: st }, { key: "pb", at: b, text: "b", below: true, list: bOnA ? "a" : "b", state: st === "found" ? "found" : "compare" }];
      const look = (id) => (id === a ? "active" : id === b ? "compare" : "idle");
      f.push({ k, look, ptrs: ptrs(), hl: ["let (mut a, mut b) = (head_a.clone(), head_b.clone());"], say: `${code("a")} kreće od glave A, ${code("b")} od glave B. Nema brojanja dužina.` });
      while (a !== b) {
        const fromA = a, fromB = b;
        a = a == null ? L.firstB : L.next(a);
        b = b == null ? L.firstA : L.next(b);
        if (fromA == null) aOnB = true;
        if (fromB == null) bOnA = true;
        k++;
        const jump = [fromA == null ? `${code("a")} je bio na kraju A, pa prelazi na glavu B` : "", fromB == null ? `${code("b")} je bio na kraju B, pa prelazi na glavu A` : ""].filter(Boolean);
        f.push({ k, look, ptrs: ptrs(), hl: [...(jump.length ? ["None => other.clone(),"] : []), "a = advance(&a, &head_b);", "b = advance(&b, &head_a);"], say: jump.length ? `${jump.join(", a ")}. ${aOnB && bOnA && !jump[1] ? "" : "Na kraju se staje jedan korak, na None, i tek sledeći korak vodi u drugu listu."}` : a == null || b == null ? `${a == null ? code("a") : code("b")} je stigao do ${code("None")}. I to je korak, i na njemu se proverava da li su isti.` : `Korak ${k}: ${code("a")} na ${L.name(a)}, ${code("b")} na ${L.name(b)}.` });
      }
      const m = L.listA.length, n = L.listB.length;
      f.push({ k, done: true, answer: L.index(a), look: (id) => (a != null && id === a ? "found" : "idle"), ptrs: ptrs("found"), hl: ["while !same(&a, &b) {"], say: a != null ? `Isti čvor, ${L.name(a)}, posle ${steps(k)}. ${code("a")} je prešao deo A pre preseka, ceo rep, None, pa deo B pre preseka; ${code("b")} isto, obrnutim redom. Ti putevi su jednako dugi, pa su na presek stigli zajedno.` : `Oba su na ${code("None")} posle ${steps(k)}: ${code("a")} je prešao A, None i B, a ${code("b")} B, None i A, ukupno ${m} + ${n} + 1. Isti čvor nisu našli, pa preseka nema.` });
      return f;
    },
    draw: (f, p) => [counter(f.done ? `gotovo, koraka: ${f.k}` : `koraka: ${f.k}`), ...board(p, f)],
    article: [
      ["Ideja", `
        <p>Treće rešenje izjednačava dužine brojanjem. Ovde se izjednače same: kad pokazivač stigne do kraja svoje liste, nastavi od glave druge. Neka A ima a čvorova pre preseka, B ima b, a rep c. Pokazivač ${code("a")} do preseka u drugom krugu pređe a + c + b koraka (plus jedan za None), a ${code("b")} pređe b + c + a. To je isti broj. Vidi ${concept("izjednacavanje-duzina", "izjednačavanje dužina")}.</p>`],
      ["Zašto je tačno", `
        <p>Ako je a = b, sretnu se na preseku već u prvom krugu. Inače se u prvom krugu ne sretnu, jer bi to bio presek dostignut u različitom broju koraka. U drugom krugu oba stižu na presek posle a + b + c + 1 koraka, i to je njihov prvi zajednički čvor: pre toga su u različitim krakovima.</p>
        <p>Kad preseka nema, ${code("a")} pređe m + 1 + n koraka do kraja B, a ${code("b")} n + 1 + m do kraja A. Oba su tada ${code("None")}, a ${code("same")} dva ${code("None")} smatra jednakim, pa petlja staje sa odgovorom ${code("None")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n).</b> Najviše m + n + 1 koraka po pokazivaču, ali u jednom zajedničkom hodu. Brojanje iz trećeg rešenja ovde ne postoji, pa se u praksi čita manje: u merenju je ovo rešenje za 30.000 čvorova oko petine brže od izjednačavanja dužina.</p>
        <p><b>Memorija, O(1).</b> Dva pokazivača.</p>`],
      ["Zamke", `
        <ul><li><b>Preskočen None.</b> Ako pokazivač sa poslednjeg čvora skoči pravo na glavu druge liste, bez koraka na ${code("None")}, put mu je kraći za jedan. Sa presekom i dalje radi, ali bez preseka se dva pokazivača nikad ne poklope na ${code("None")} i petlja se vrti zauvek.</li>
        <li><b>Prelazak na sopstvenu glavu.</b> Ko vrati ${code("a")} na glavu A umesto B, ne izjednači ništa.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("same")} je ${code("match")} nad parom ${code("Option")}: dva čvora se porede ${code("Rc::ptr_eq")}, dva ${code("None")} su isti, a čvor i ${code("None")} nisu. Vidi ${concept("match", "match")}.</li>
        <li>${code("advance")} dobija i glavu druge liste. ${code("other.clone()")} povećava brojač vlasnika, a liste ostaju netaknute.</li></ul>`],
    ],
  };

  // ---------- 5. krug, pa Flojd ----------
  const floyd = {
    id: "krug", tab: "5. Krug", name: "Krug i Flojd", file: "floyd_cycle", title: "Poveži rep A sa glavom B, pa traži početak kruga", height: 395, fromLeft: true,
    time: "O(m + n)", space: "O(1)",
    lead: "Poslednji čvor A se privremeno veže na glavu B. Ako se liste seku, nastaje krug koji počinje baš u preseku, a početak kruga nalazi Flojdov postupak iz zadatka 142. Na kraju se veza skida.",
    pro: "Svodi zadatak na već rešen", con: "Privremeno menja listu, i najsporije je od linearnih",
    why: [["Prednost", "Lepa veza sa zadatkom 142."], ["Mana", "Dok traje, liste nisu iste; drugi deo programa koji ih čita video bi krug."]],
    frames(p) {
      const L = lay(p), f = [];
      const nx = (id) => (id == null ? null : id === L.lastA ? L.firstB : L.next(id));
      f.push({ look: (id) => (id === L.lastA ? "active" : L.listA.includes(id) ? "seen" : "idle"), ptrs: [{ key: "tail", at: L.lastA, text: "tail" }], hl: ["Some(next) => tail = next,"], say: `Prvo se nađe poslednji čvor A, ${L.name(L.lastA)}: prolaz kroz celu listu A.` });
      f.push({ linked: true, look: (id) => (id === L.lastA ? "active" : "idle"), ptrs: [{ key: "tail", at: L.lastA, text: "tail" }], hl: ["tail.borrow_mut().next = head_b;"], say: `Njegov ${code("next")} sada pokazuje na glavu B. Od glave A put sada ide kroz A, pa kroz B, ${p.meet ? "pa opet u presek: <b>krug</b> je B pre preseka zajedno sa repom, a počinje baš u preseku." : "i završava se na kraju B, jer B ne vodi nazad u A. Kruga nema."}` });
      let s = L.firstA, q = L.firstA, k = 0;
      for (;;) {
        q = nx(nx(q)); k++;
        if (q == null) { f.push({ linked: true, look: () => "idle", ptrs: [{ key: "slow", at: s, text: "slow" }, { key: "fast", at: null, list: "b", text: "fast", below: true, state: "compare" }], hl: ["fast.as_ref()?;"], say: `Brzi je stigao do ${code("None")} na kraju B: kruga nema, pa ni preseka. ${code("?")} odmah vraća ${code("None")} iz ${code("cycle_start")}.` }); break; }
        s = nx(s);
        if (s === q) { f.push({ linked: true, meet: s, look: (id) => (id === s ? "seen" : "idle"), ptrs: [{ key: "slow", at: s, text: "slow" }, { key: "fast", at: q, text: "fast", below: true, state: "compare" }], hl: ["if same(&slow, &fast) {"], say: `Spori i brzi su se sreli na ${L.name(s)}, posle ${steps(k)}. Krug postoji. Mesto susreta ${s === "t0" ? "je slučajno baš presek, ali to se ne zna bez druge faze" : "nije presek"}.` }); break; }
        f.push({ linked: true, look: () => "idle", ptrs: [{ key: "slow", at: s, text: "slow" }, { key: "fast", at: q, text: "fast", below: true, state: "compare" }], hl: ["fast = step(&step(&fast));", "slow = step(&slow);"], say: k === 1 ? `Prva faza, kao u zadatku 142: brzi dva koraka, spori jedan. Spori ${L.name(s)}, brzi ${L.name(q)}.` : `Spori ${L.name(s)}, brzi ${L.name(q)}.` });
      }
      let found = null;
      if (q != null) {
        let h = L.firstA, mm = s;
        f.push({ linked: true, look: (id) => (id === mm ? "seen" : "idle"), ptrs: [{ key: "slow", at: h, text: "from_head" }, { key: "fast", at: mm, text: "from_meet", below: true, state: "compare" }], hl: ["let (mut from_head, mut from_meet) = (head.clone(), slow);"], say: "Druga faza: jedan pokazivač od glave A, drugi od mesta susreta, oba po jedan korak. Isti račun kao u zadatku 142: sretnu se na početku kruga, a to je presek." });
        while (h !== mm) {
          h = nx(h); mm = nx(mm);
          f.push({ linked: true, look: () => "idle", ptrs: [{ key: "slow", at: h, text: "from_head" }, { key: "fast", at: mm, text: "from_meet", below: true, state: "compare" }], hl: ["from_head = step(&from_head);", "from_meet = step(&from_meet);"], say: `Od glave ${L.name(h)}, od susreta ${L.name(mm)}.` });
        }
        found = h;
      }
      f.push({ done: true, answer: L.index(found), look: (id) => (found != null && id === found ? "found" : "idle"), ptrs: found != null ? [{ key: "slow", at: found, text: "presek", state: "found" }] : [], hl: ["tail.borrow_mut().next = None;"], say: `Privremena veza se skida, i liste su opet kakve su bile. ${found != null ? `Odgovor je ${L.name(found)}.` : `Odgovor je ${code("None")}.`} Bez skidanja bi krug od ${code("Rc")} veza ostao u memoriji zauvek.` });
      return f;
    },
    draw: (f, p) => [counter(f.done ? "gotovo, veza skinuta" : f.linked ? "rep A → glava B" : "traži se rep A"), ...board(p, f)],
    article: [
      ["Ideja", `
        <p>Ako se rep A veže na glavu B, put od glave A ide: A pre preseka, rep, pa B pre preseka, i opet presek. Zajednički rep i deo B čine ${concept("spori-i-brzi-pokazivac", "krug")}, a presek je tačka gde se u njega ulazi. Zadatak 142 traži upravo tu tačku, pa se njegovo rešenje koristi bez izmene.</p>`],
      ["Zašto je tačno", `
        <p>Bez preseka B ne vodi nazad u A, pa put od glave A ima kraj, kruga nema, i brzi pokazivač stigne do ${code("None")}. Sa presekom je presek jedini čvor u koji se ulazi iz dva pravca: iz dela A pre preseka i iz poslednjeg čvora B pre preseka (ili iz repa A, kad je B ceo zajednički). To je definicija početka kruga.</p>`],
      ["Cena izmene", `
        <p>Zadatak traži da liste posle poziva budu iste, i ovo rešenje to ispunjava: veza se skida pre povratka. Ali za vreme rada liste <b>nisu</b> iste. U programu sa više niti, ili ako bi poziv pukao na pola puta, ostao bi krug. Zato je ovo zanimljiva veza, a ne preporuka.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n).</b> Prolaz do repa A (m), pa Flojd na listi od m + n čvorova, sa do tri čitanja po koraku. U merenju je kad se liste seku oko dvaput sporije od izabranog.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let first = head_a.clone()?;")} i ${code("head_b.as_ref()?;")}: prazna lista znači da preseka nema. Vidi ${concept("operator-upitnik", "Operator ?")}.</li>
        <li>${code("tail.borrow_mut().next = head_b;")} premešta ${code("head_b")} u čvor; funkcija ga posle toga više ne koristi. Stari ${code("next")} je bio ${code("None")}, pa se upisom ništa ne gubi.</li>
        <li>Dok je veza postavljena, lista sa presekom je krug od jakih ${code("Rc")} veza. Skidanje nije samo da bi lista bila ista: bez njega se ti čvorovi ne bi nikad oslobodili. Vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</li></ul>`],
    ],
  };

  LC.start({
    number: 160, title: "Intersection of Two Linked Lists", difficulty: "Lako", url: "https://leetcode.com/problems/intersection-of-two-linked-lists/",
    meta: {
      date: "2026-12-17",
      card: "stablo",
      summary: "Nađi čvor od kog dve povezane liste dele zajednički rep.",
      topics: ["Linked list"],
      techniques: ["Two pointers", "Brute force", "Length alignment", "Slow and fast pointers"],
      structures: ["HashSet", "Linked list"],
      rust: ["borrow and borrow_mut", "clone", "match guards", "matches!", "? operator", "Rc and RefCell", "while let"],
    },
    input: {
      fields: [{ id: "a", label: "lista A", size: 16 }, { id: "b", label: "lista B", size: 16 }, { id: "sa", label: "skipA", size: 2 }, { id: "sb", label: "skipB", size: 2 }],
      presets: [
        { label: "Ista vrednost pre preseka", values: { a: "4, 1, 8, 4, 5", b: "5, 6, 1, 8, 4, 5", sa: "2", sb: "3" } },
        { label: "LeetCode 2", values: { a: "1, 9, 1, 2, 4", b: "3, 2, 4", sa: "3", sb: "1" } },
        { label: "LeetCode 3, bez preseka", values: { a: "2, 6, 4", b: "1, 5", sa: "3", sb: "2" } },
        { label: "Presek na glavi B", values: { a: "1, 2, 3, 4", b: "3, 4", sa: "2", sb: "0" } },
        { label: "Iste dužine", values: { a: "1, 2, 7, 8", b: "3, 4, 7, 8", sa: "2", sb: "2" } },
        { label: "Samo poslednji", values: { a: "1, 2, 3, 4, 9", b: "5, 9", sa: "4", sb: "1" } },
      ],
      parse(q) {
        const list = (t, what) => t.split(/[\s,;[\]>→]+/).filter(Boolean).map((x) => { if (!/^\d+$/.test(x) || +x < 1 || +x > 100000) throw new Error(`${what}: „${LC.esc(x)}“ nije broj od 1 do 100.000.`); return +x; });
        const a = list(q.a, "lista A"), b = list(q.b, "lista B");
        if (!a.length || !b.length) throw new Error("Obe liste moraju da imaju bar jedan čvor.");
        const num = (t, what) => { if (!/^\s*\d+\s*$/.test(t)) throw new Error(`${what} mora da bude ceo broj.`); return +t; };
        const sa = num(q.sa, "skipA"), sb = num(q.sb, "skipB");
        const meet = !(sa === a.length && sb === b.length);
        if (meet) {
          if (sa > a.length || sb > b.length) throw new Error("skipA i skipB ne smeju da budu veći od dužina lista.");
          if (sa === a.length || sb === b.length) throw new Error("Bez preseka su skipA i skipB jednaki dužinama obe liste.");
          if (a.length - sa !== b.length - sb || a.slice(sa).some((x, i) => x !== b[sb + i])) throw new Error("Zajednički rep mora da bude isti u obe liste: A od skipA i B od skipB.");
        }
        const T = meet ? a.length - sa : 0;
        if (Math.max(meet ? sa : a.length, meet ? sb : b.length) + T > MOST) throw new Error(`Za prikaz treba najviše ${MOST} kolona: duži deo pre preseka plus rep.`);
        return meet ? { a, b, sa, sb, meet } : { a, b, sa: a.length, sb: b.length, meet };
      },
      random(rnd) {
        const v = () => 1 + Math.floor(rnd() * 4), meet = rnd() < 0.7;
        const T = meet ? 1 + Math.floor(rnd() * 3) : 0, room = MOST - T;
        let sa = Math.floor(rnd() * (room + 1)), sb = Math.floor(rnd() * (room + 1));
        if (!meet) { sa = Math.max(1, sa); sb = Math.max(1, sb); }
        const tail = Array.from({ length: T }, v), a = [...Array.from({ length: sa }, v), ...tail], b = [...Array.from({ length: sb }, v), ...tail];
        return { a, b, sa, sb, meet };
      },
      /** Odgovor je redni broj vraćenog čvora u listi A, ili −1 za None. */
      valid: ({ meet, sa }, ans) => ans === (meet ? sa : -1),
    },
    scenes: [task, brute, hash, lengths, switching, floyd],
    compare: {
      nLabel: "dužina liste A", race: [3, 10, 30, 100, 300, 1000, 3000],
      layouts: [["none", "bez preseka"], ["random", "presek na slučajnom mestu"], ["last", "presek tek na poslednjem"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, i svaki poziv dobija nove liste. Pravljenje i oslobađanje lista se ne mere. Lista B ima do n čvorova (kod „bez preseka“ i „tek na poslednjem“ n/2). Gruba sila se iznad 3.000 čvorova ne meri.",
      verdictTitle: "Izabrano: prelazak na drugu listu",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), us = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const r = at("random", 30000), z = at("none", 30000), r3 = at("random", 3000), r10 = at("random", 10);
        const names = { brute_force: "gruba sila", hash_set: "skup adresa", equal_lengths: "izjednačavanje dužina", floyd_cycle: "krug i Flojd" }, kinds = { none: "bez preseka", random: "slučajan presek", last: "presek na poslednjem" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((s) => b[s] != null && b[s] < b.switch_lists * 0.9).map((s) => `${kinds[l]}, n = ${num(b.n)}: ${names[s]} ${us(b[s])} prema ${us(b.switch_lists)}`)));
        return `<p>O(m + n) vremena i O(1) memorije, bez menjanja lista, i najbrže od svih rešenja sa tom složenošću na svakom merenom rasporedu. Za liste od 30.000 čvorova sa presekom na slučajnom mestu traje ${us(r.switch_lists)}.</p>
        <ul><li><b>Zašto ne izjednačavanje dužina:</b> ista složenost i ista memorija, ali posebno brojanje obe liste. Za 30.000 čvorova ${us(r.equal_lengths)}, ${x(r.equal_lengths, r.switch_lists)} puta duže; bez preseka ${x(z.equal_lengths, z.switch_lists)} puta.</li>
        <li><b>Zašto ne krug i Flojd:</b> privremeno menja liste, i do tri čitanja po koraku. Sa presekom ${us(r.floyd_cycle)}, ${x(r.floyd_cycle, r.switch_lists)} puta duže.</li>
        <li><b>Zašto ne skup adresa:</b> O(m) memorije i skupo heširanje: ${us(r.hash_set)}, ${x(r.hash_set, r.switch_lists)} puta duže.</li>
        <li><b>Zašto ne gruba sila:</b> kvadratna. Za 3.000 čvorova ${num(Math.round(r3.brute_force / 1e5) / 10)} ms prema ${us(r3.switch_lists)}; za 10 čvorova već ${x(r10.brute_force, r10.switch_lists)} puta duže.</li>
        <li><b>Gde izabrano gubi za više od 10 %:</b> ${loses.length ? loses.join("; ") : "ni na jednoj merenoj veličini"}. To su liste od tri čvora, gde ceo poziv traje desetine nanosekundi.</li></ul>`;
      },
      article: [
        ["Kako svako zna gde je presek", `
          <table><thead><tr><th>rešenje</th><th>presek je</th><th>memorija</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>prvi čvor A nađen u B</td><td>O(1)</td></tr>
          <tr><td>skup adresa</td><td>prvi čvor B čija je adresa u skupu A</td><td>O(m)</td></tr>
          <tr><td>izjednačavanje dužina</td><td>prvi zajednički čvor kad oba imaju jednako do kraja</td><td>O(1)</td></tr>
          <tr><td>prelazak na drugu listu</td><td>isto, a dužine se izjednače prelaskom</td><td>O(1)</td></tr>
          <tr><td>krug i Flojd</td><td>početak kruga kad se rep A veže na B</td><td>O(1)</td></tr></tbody></table>`],
        ["Zašto je prelazak brži od brojanja", `
          <p>Oba rešenja rade istu stvar: daju pokazivačima isti broj koraka do preseka. Izjednačavanje dužina za to prvo pročita obe liste do kraja, pa ide ispočetka. Prelazak to radi usput, u istom hodu u kom i traži presek. Prelazak ima jednu petlju umesto tri, i nema posebnog brojanja; u merenju je zato brži na svakom rasporedu od deset čvorova naviše.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Lanac roditelja u pravom programu</b> (dve grane u gitu, dva zaposlena i njihov zajednički šef, dve kategorije): ovo je isti zadatak, jer od nekog pretka dva lanca dele sve iznad. Kad je dubina poznata (upisana u čvor), izjednačavanje dužina je prirodnije: odmah se zna za koliko podići dublji. Vidi karticu <code>stablo</code>.</li>
          <li><b>Lanci se ne smeju čitati dvaput</b> (svaki korak je upit u bazu): skup adresa, jer svaki čvor dira jednom.</li>
          <li><b>Male liste i jednokratna provera:</b> svejedno, i gruba sila je dovoljna.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Poređenje od kraja.</b> Prepisati obe liste u nizove i ići unazad dok su čvorovi isti. Ispravno, ali O(m + n) memorije, kao skup, bez prednosti.</li>
          <li><b>Označavanje čvorova</b> (na primer obrtanje znaka vrednosti). Menja listu i zavisi od opsega vrednosti; zadatak traži da liste ostanu iste.</li>
          <li><b>Obrtanje liste A</b>, pa merenje dužine B. Daje dužine delova, ali menja listu dvaput i ne donosi ništa preko izjednačavanja dužina.</li></ul>`],
      ],
    },
  });
})();
