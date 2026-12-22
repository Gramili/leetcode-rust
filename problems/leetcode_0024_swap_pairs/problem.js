// Swap Nodes in Pairs: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CW = 50, CH = 44, STEP = 84;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const arrows = (d) => (d.length ? `<code>${d.join(" → ")}</code>` : "prazna lista");
  /** Mesto na koje dolazi i-ti čvor: menja se sa susedom, ako ga ima. */
  const partner = (i, len) => ((i ^ 1) < len ? i ^ 1 : i);
  const swapped = (v) => v.map((_, i) => v[partner(i, v.length)]);

  // Iza poslednjeg čvora je uvek nacrtan i kraj liste, pa mesta ima jedno više.
  const X = (i, len) => (W - (len * STEP + CW)) / 2 + 24 + i * STEP;
  const mid = (i, len) => X(i, len) + CW / 2;
  const label = (key, y, text) => mark.text(key, 14, y, text, { cls: "label", size: 15 });
  const counter = (text) => mark.text("count", W / 2, 30, text, { anchor: "middle", cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);

  /**
   * Čvorovi i veze. place(i) je { at, y, state } za i-ti čvor polazne liste, ili null.
   * links je spisak [od, do]; "kraj" je oznaka None. Čvor zadržava ključ, pa se vidi kako putuje.
   */
  function graph(id, v, place, links, { end = null, endState = "ghost" } = {}) {
    const len = v.length, m = [], pos = v.map((_, i) => place(i));
    pos.forEach((p, i) => p && m.push(mark.cell(id + i, X(p.at, len), p.y, CW, CH, v[i], { size: 19, state: p.state ?? "idle" })));
    if (end != null) m.push(mark.cell(id + "none", X(len, len), end + 6, CW, CH - 12, "None", { size: 13, state: endState }));
    for (const [a, b, state = "idle"] of links) {
      const p = pos[a], q = b === "kraj" ? (end == null ? null : { at: len, y: end }) : pos[b];
      if (!p || !q) continue;
      const x1 = X(p.at, len) + CW + 4, y1 = p.y + CH / 2;
      const flat = p.y === q.y;
      m.push(mark.link(`${id}l${a}`, x1, y1, flat ? X(q.at, len) - 5 : X(q.at, len) + 8, flat ? y1 : q.y < p.y ? q.y + CH + (b === "kraj" ? -2 : 5) : q.y - 5, { arrow: true, state }));
    }
    return m;
  }
  /** Veze duž zadatog redosleda čvorova, do kraja liste. */
  const chain = (order, tail = "kraj") => order.map((i, k) => [i, k + 1 < order.length ? order[k + 1] : tail]);
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, k) => a + k);
  /** Redosled čvorova kad je prvih `done` mesta sređeno. */
  const orderAt = (len, done) => range(0, len).map((i) => (i < done ? partner(i, len) : i));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 300,
    lead: "Data je povezana lista. Zameni mesta svaka dva susedna čvora i vrati početak liste. Vrednosti u čvorovima se <b>ne smeju</b> menjati, premeštaju se sami čvorovi.",
    frames({ v }) {
      const L = v.length, out = swapped(v), f = [];
      if (!L) return [{ answer: [], done: 0, say: "Lista je prazna. Parova nema, pa je i odgovor prazna lista, <code>None</code>. Zadatak ovo izričito dozvoljava." }];
      f.push({ done: 0, say: `Ulaz je lista ${arrows(v)}. Svaki čvor zna samo za sledećeg, i do njega se dolazi isključivo preko prethodnog.` });
      f.push({ done: 0, pairs: true, say: L === 1 ? "Čvor je samo jedan, pa nema sa kim da se zameni." : `Parovi se broje od početka: prvi i drugi čvor, treći i četvrti, i tako dalje. ${L % 2 ? `Ukupno ih je ${L}, dakle neparan broj, pa poslednji, ${v[L - 1]}, ostaje bez para.` : `Ukupno ih je ${L}, pa svaki ima svoj par.`}` });
      f.push({ done: L, pairs: true, answer: out, say: L === 1 ? `Odgovor je ista lista, ${arrows(out)}.` : `U svakom paru čvorovi zamene mesta: ${arrows(out)}. Ne menjaju se samo veze unutar para. Promeni se i veza koja <b>ulazi</b> u par, jer sada na njegovom početku stoji drugi čvor.` });
      return f;
    },
    draw(f, { v }) {
      const L = v.length, m = [counter(L ? `čvorova: ${L}` : "prazna lista")];
      m.push(...graph("a", v, (i) => ({ at: f.done ? partner(i, L) : i, y: 110, state: f.pairs ? (partner(i, L) === i ? "seen" : f.done ? "found" : i % 4 < 2 ? "active" : "compare") : "idle" }), chain(orderAt(L, f.done)), { end: 110 }));
      if (f.pairs) for (let i = 0; i + 1 < L; i += 2) m.push(mark.text("p" + i, (mid(i, L) + mid(i + 1, L)) / 2, 190, `${i / 2 + 1}. par`, { anchor: "middle", cls: "strong", size: 16 }));
      if (f.pairs && L % 2) m.push(mark.text("px", mid(L - 1, L), 190, "bez para", { anchor: "middle", cls: "label", size: 15 }));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Deca stoje u koloni, i svako drži za ruku samo ono iza sebe. Prvo i drugo treba da zamene mesta, pa treće i četvrto, i tako do kraja. Ako na kraju ostane jedno samo, ono se ne pomera.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>1 → 2 → 3 → 4   ->  2 → 1 → 4 → 3
prazna lista    ->  prazna lista
1               ->  1
1 → 2 → 3       ->  2 → 1 → 3</pre>`],
      ["Zašto se ne menjaju vrednosti", `
        <p>Bilo bi najlakše da se brojevi u dva susedna čvora prosto zamene. Zadatak to zabranjuje, i to sa razlogom. U stvarnom programu čvor može da nosi mnogo više od jednog broja, pa je kopiranje skupo. Može i neko drugi da drži pokazivač na čvor i očekuje da u njemu ostane isti sadržaj.</p>
        <p>LeetCode ovo ne može da proveri, jer gleda samo vrednosti u rezultatu. U testovima ovde se zato porede i <b>adrese</b> čvorova.</p>`],
      ["Tri veze po paru", `
        <p>Neka ispred para stoji P, par čine A i B, a iza njega je C. Pre i posle zamene:</p>
        <pre>P → A → B → C
P → B → A → C</pre>
        <p>Menjaju se tačno tri veze: iz P, iz A i iz B. Ako se bilo koja zaboravi, deo liste se izgubi ili nastane krug. U Rustu krug ne može da nastane, jer svaki čvor ima tačno jednog vlasnika, pa se takva greška vidi već pri prevođenju.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Čvorova je od 0 do 100.</b> Lista sme da bude prazna, i to je slučaj koji se lako previdi.</li>
        <li><b>Broj čvorova sme da bude neparan.</b> Tada poslednji ostaje na svom mestu.</li>
        <li><b>Vrednosti su od 0 do 100 i smeju da se ponavljaju.</b> Za zamenu to nije bitno.</li></ul>
        <p>Ovo je poseban slučaj zadatka <a href="../leetcode_0025_reverse_k_group/index.html">Reverse Nodes in k-Group</a>, za k = 2.</p>`],
    ],
  };

  // ---------- 1. čvorovi u nizu ----------
  const vector = {
    id: "niz", tab: "1. Čvorovi u nizu", name: "Čvorovi u nizu", file: "node_vector", title: "Rastavi listu u niz i zameni susede", height: 380,
    time: "O(n)", space: "O(n)",
    lead: "U nizu se dva suseda zamene jednim pozivom. Čvorovi se zato prebace u niz, zamene se po dva, i zatim se ponovo povežu.",
    pro: "Zamena je jedan red koda, bez rada sa vezama", con: "Zauzima niz i ponovo pravi sve veze",
    why: [["Prednost", "Za k čvorova umesto dva menja se samo jedan red."], ["Mana", "Lista se pređe dvaput, i uz nju se čuva i niz adresa."]],
    frames({ v }) {
      const L = v.length, out = swapped(v), f = [];
      f.push({ taken: 0, hl: ["let mut nodes = Vec::new()"], say: "Pomoćni niz je na početku prazan. U njega ulaze sami čvorovi, a ne kopije vrednosti: premešta se samo adresa." });
      for (let i = 0; i < L; i++) f.push({ taken: i + 1, at: i, hl: ["head = node.next.take();", "nodes.push(node);"], say: i === 0 ? `Čvor ${v[0]} se otkači od ostatka. <code>take</code> izvadi ostatak liste i ostavi <code>None</code>, pa čvor u niz ulazi sam.` : i === L - 1 ? `I poslednji čvor, ${v[i]}, je u nizu. Svih ${L} je sada jedno do drugog.` : `Na redu je čvor ${v[i]}.` });
      for (let i = 0; i + 1 < L; i += 2) f.push({ taken: L, swaps: i + 2, hl: ["for pair in nodes.chunks_exact_mut(2)", "pair.swap(0, 1)"], say: i === 0 ? `<code>chunks_exact_mut(2)</code> deli niz na komade od po dva. Prvi komad su ${v[0]} i ${v[1]}, i oni menjaju mesta. Veza još nema, pa nema ni šta da se pokida.` : `Sledeći komad: ${v[i]} i ${v[i + 1]} menjaju mesta.` });
      if (L % 2) f.push({ taken: L, swaps: L, alone: true, hl: ["for pair in nodes.chunks_exact_mut(2)"], say: `Ostao je čvor ${v[L - 1]}. Nema ga ko da dopuni do dva, pa ga <code>chunks_exact_mut</code> izostavi. Posebna provera za neparan broj nije potrebna.` });
      for (let i = L - 1; i >= 0; i--) f.push({ taken: L, swaps: L, built: i, hl: ["node.next = head;", "head = Some(node);"], say: i === L - 1 ? `Povezuje se od poslednjeg. <code>pop</code> daje ${out[i]}, a iza njega je kraj liste.` : i === 0 ? `Poslednji izlazi ${out[0]} i postaje početak liste.` : `Čvor ${out[i]} dobija sve dosad povezano iza sebe.` });
      f.push({ taken: L, swaps: L, built: 0, done: true, answer: out, hl: ["while let Some(mut node) = nodes.pop()"], say: L ? `Niz je prazan, pa petlja staje. Vraća se ${arrows(out)}.` : "Lista je prazna: nijedna petlja se ne izvrši, a <code>head</code> je i dalje <code>None</code>." });
      return f;
    },
    draw(f, { v }) {
      const L = v.length, m = [];
      m.push(counter(f.done ? "gotovo" : f.built != null ? "3. poveži čvorove od kraja" : f.swaps ? "2. zameni po dva" : "1. otkači čvorove"), label("l1", 92, "head"), label("l2", 196, "nodes"), label("l3", 306, "lista"));
      m.push(...graph("a", v, (i) => (i >= f.taken ? { at: i, y: 64 } : null), chain(range(f.taken, L)), { end: 64 }));
      const S = 54, at = (i) => (i < (f.swaps ?? 0) ? partner(i, L) : i);
      for (let i = 0; i < f.taken; i++) {
        const k = at(i);
        if (f.built != null && k >= f.built) continue;
        const now = f.swaps && f.built == null && !f.alone && i >= f.swaps - 2 && i < f.swaps;
        m.push(mark.cell("v" + i, X(0, L) + k * S + (f.swaps ? Math.floor(k / 2) * 14 : 0), 168, CW, CH, v[i], { size: 19, sub: k, state: now ? "found" : f.alone && i === L - 1 ? "compare" : f.swaps == null && i === f.at ? "active" : "seen" }));
      }
      if (f.built != null) m.push(...graph("r", v, (i) => (at(i) >= f.built ? { at: at(i), y: 278, state: f.done || at(i) === f.built ? "found" : "idle" } : null), chain(orderAt(L, L)), { end: 278 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Zamena suseda je teška samo zato što su čvorovi povezani. Kad se veze prekinu i čvorovi stanu u <code>Vec</code>, to je običan zadatak sa nizom: zameni 0 i 1, pa 2 i 3, i tako dalje. Na kraju se lista ponovo poveže, od poslednjeg čvora ka prvom.</p>`],
      ["Zašto je tačno", `
        <p>Redosled u nizu je isti kao u listi. Posle zamene na mestima 0 i 1 stoje drugi i prvi čvor, na 2 i 3 četvrti i treći. Povezivanje daje listu baš tim redom. Ako je čvorova neparno mnogo, poslednji nije ni u jednom komadu, pa ostaje na kraju.</p>`],
      ["Premeštaju se čvorovi, a ne vrednosti", `
        <p>Niz sadrži <code>Box&lt;ListNode&gt;</code>, dakle adrese. <code>swap</code> zameni dve adrese od po 8 bajtova, a sami čvorovi ostaju u memoriji gde jesu. Zabrana iz zadatka je time poštovana. Da je niz sadržao brojeve, ne bi bila.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor se jednom otkači, najviše jednom zameni i jednom poveže.</p>
        <p><b>Memorija, O(n)</b> za niz adresa. Za 100 čvorova to je 800 bajtova. Niz usput nekoliko puta poraste, jer se dužina liste ne zna unapred, i to se u merenju vidi kod kratkih lista.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>chunks_exact_mut(2)</code> daje promenljive isečke od <b>tačno</b> dva elementa. Običan <code>chunks_mut(2)</code> bi na kraju dao i komad od jednog, pa bi <code>pair.swap(0, 1)</code> tu prekinuo program. Vidi <a href="../../concepts/chunks.html">chunks</a>.</li>
        <li><code>while let Some(mut node) = head</code> preuzme čvor iz <code>head</code>, a u istom krugu se u <code>head</code> upiše ostatak. Zato kompajler dozvoljava sledeći krug.</li>
        <li>U drugoj petlji <code>head</code> je <code>None</code>, jer je prva petlja tako završila. Odatle kreće nova lista.</li></ul>`],
    ],
  };

  // ---------- 2. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "2. Rekurzija", name: "Rekurzija", file: "recursive", title: "Zameni prva dva, a ostatak prepusti sebi", height: 330,
    time: "O(n)", space: "O(n)",
    lead: "Lista bez prva dva čvora je isti zadatak, samo manji. Kad se on reši, ostaje da se prva dva okrenu i zakače ispred rešenog ostatka.",
    pro: "Najkraći opis zadatka, skoro rečenica po rečenica", con: "Na svaka dva čvora jedan poziv čeka na steku",
    why: [["Prednost", "U svakom pozivu se razmišlja o samo dva čvora."], ["Mana", "Kod dugačke liste stek može da se prepuni."]],
    frames({ v }) {
      const L = v.length, P = L >> 1, out = swapped(v), f = [];
      f.push({ deep: 0, hl: ["go(head)"], say: "Funkcija <code>go</code> dobija listu i obećava da će vratiti istu listu sa zamenjenim parovima. Kako to radi za ostatak, u jednom pozivu nije bitno." });
      for (let p = 0; p < P; p++) {
        const a = 2 * p;
        f.push({ deep: p + 1, at: p, hl: ["let mut first = list?", "let Some(mut second) = first.next.take() else", "first.next = go(second.next.take())"], say: p === 0 ? `Iz liste se vade <code>first</code>, to je ${v[a]}, i <code>second</code>, to je ${v[a + 1]}. Pre nego što se povežu, ostatak iza njih se preda novom pozivu, a ovaj čeka odgovor.` : `${p + 1}. poziv uzima ${v[a]} i ${v[a + 1]}, pa i on čeka svoj ostatak.` });
      }
      f.push({ deep: P, bottom: true, back: P, hl: L % 2 ? ["return Some(first);"] : ["let mut first = list?"], say: L % 2 ? `${P + 1}. poziv je dobio samo jedan čvor, ${v[L - 1]}. Iza njega nema nikog, pa se vraća takav kakav je.` : `${P + 1}. poziv je dobio praznu listu. Znak <code>?</code> tada odmah vraća <code>None</code>. Odavde kreće povratak.` });
      for (let p = P - 1; p >= 0; p--) {
        const a = 2 * p;
        f.push({ deep: p + 1, back: p, at: p, hl: ["first.next = go(second.next.take())", "second.next = Some(first)", "Some(second)"], say: p === P - 1 ? `Ostatak je stigao, i zakači se iza ${v[a]}. Zatim ${v[a]} ide iza ${v[a + 1]}. Vraća se ${v[a + 1]}, jer je on sada prvi.` : `Isto i ovde: iza ${v[a]} dolazi sređen ostatak, a ispred njega ${v[a + 1]}.` });
      }
      f.push({ deep: 0, back: 0, done: true, answer: out, hl: ["go(head)"], say: L < 2 ? `Nijedan par nije postojao, pa je rezultat isti kao ulaz: ${arrows(out)}.` : `Prvi poziv vraća početak cele liste: ${arrows(out)}. Najviše ${P + 1} ${plural(P + 1, "poziv je bio", "poziva su bila", "poziva je bilo")} na steku u isto vreme.` });
      return f;
    },
    draw(f, { v }) {
      const L = v.length, P = L >> 1, ready = (p) => f.back != null && p >= f.back;
      const isDone = (i) => (i === L - 1 && L % 2 ? f.back != null : ready(i >> 1)), at = (i) => (isDone(i) ? partner(i, L) : i);
      const order = range(0, L).sort((a, b) => at(a) - at(b)), links = [];
      order.forEach((i, k) => {
        const next = order[k + 1], p = i >> 1, lone = L % 2 && i === L - 1;
        // Dok poziv čeka, veze njegovog para su prekinute.
        if (lone || isDone(i) || p >= f.deep) links.push([i, next ?? "kraj"]);
      });
      const m = [counter(f.done ? "gotovo" : `poziva na steku: ${f.deep + (f.bottom ? 1 : 0)}`)];
      m.push(...graph("a", v, (i) => ({ at: at(i), y: 120, state: f.done ? "found" : i >> 1 === f.at && !(L % 2 && i === L - 1) ? (isDone(i) ? "found" : i % 2 ? "compare" : "active") : f.bottom && i >> 1 === P ? "active" : isDone(i) ? "idle" : i >> 1 < f.deep ? "seen" : "idle" }), links, { end: 120, endState: f.bottom && L % 2 === 0 ? "active" : "ghost" }));
      for (let p = 0; p < f.deep + (f.bottom ? 1 : 0); p++) {
        const a = 2 * p, x = a + 1 < L ? (mid(a, L) + mid(a + 1, L)) / 2 : mid(Math.min(a, L), L);
        m.push(mark.text("c" + p, x, 98, `${p + 1}. poziv`, { anchor: "middle", cls: "label", size: 15 }));
      }
      if (f.at != null) {
        const a = 2 * f.at, s = ready(f.at);
        m.push(mark.pointer("first", mid(s ? a + 1 : a, L), 172, "first", { state: "active" }), mark.pointer("second", mid(s ? a : a + 1, L), 172, "second", { state: "compare" }));
      }
      return [...m, ...formula(290, f.at != null && ready(f.at) ? `${v[2 * f.at + 1]} → ${v[2 * f.at]} → ${2 * f.at + 2 < L ? "ostatak" : "None"}` : "")];
    },
    article: [
      ["Ideja", `
        <p>Kod rekurzije se ne pita kako se reši cela lista, nego samo dve stvari: šta ako je lista prekratka, i kako se od rešenog ostatka dobije rešena celina.</p>
        <ul><li>Nula ili jedan čvor: nema para, pa je lista već rešena.</li>
        <li>Bar dva: reši sve iza njih, zakači to iza prvog, a prvi iza drugog.</li></ul>`],
      ["Zašto je tačno", `
        <p>Pretpostavi da <code>go</code> radi ispravno za ostatak, koji je kraći za dva čvora. Tada iza <code>first</code> stoji ispravno sređen ostatak, a ispred njega <code>second</code>. To je baš ono što se traži za celu listu. Pošto se lista svaki put skrati, pozivi jednom stignu do liste sa nula ili jednim čvorom.</p>`],
      ["Redosled naredbi", `
        <p>Ostatak mora da se izvadi iz <code>second</code> <b>pre</b> nego što se u njega upiše <code>first</code>. Obrnutim redom bi se ostatak izgubio. U redu <code>first.next = go(second.next.take())</code> to je rešeno samo od sebe: <code>take</code> se izvrši prvi, zatim poziv, pa tek onda upis.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Po jedan poziv na svaka dva čvora i stalan broj koraka u njemu.</p>
        <p><b>Memorija, O(n)</b> za stek, najviše n / 2 + 1 poziva. Za 100 čvorova je to 51. Pozivi posle sebe imaju još posla, pa kompajler ne može da ih pretvori u petlju.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>let mut first = list?;</code> Znak <code>?</code> radi i nad <code>Option</code>: ako je <code>None</code>, funkcija ga odmah vrati, a inače izvadi čvor. Vidi <a href="../../concepts/operator-upitnik.html">Operator ?</a>.</li>
        <li><code>let Some(mut second) = first.next.take() else { ... }</code> obrađuje slučaj sa jednim čvorom, a glavni tok ostaje bez uvlačenja. Vidi <a href="../../concepts/let-else.html">let else</a>.</li>
        <li>Glavna funkcija ne poziva sebe, nego unutrašnju <code>go</code>. Na LeetCode-u bi poziv same sebe morao da se piše <code>Self::swap_pairs</code>, pa isti kod ne bi radio na oba mesta.</li></ul>`],
    ],
  };

  // ---------- 3. izmena u mestu ----------
  const inPlace = {
    id: "u_mestu", tab: "3. Izmena u mestu", name: "Izmena u mestu", file: "in_place", best: true, technique: ["In-place modification"], title: "Okreni par tamo gde stoji", height: 360,
    time: "O(n)", space: "O(1)",
    lead: "Kroz listu ide <code>slot</code>, mesto u kom počinje sledeći par. Par se izvadi, okrene i vrati na isto mesto, a <code>slot</code> pređe iza njega.",
    pro: "Jedan prolaz, bez dodatne memorije i bez lažnog čvora na početku", con: "Treba paziti kojim redom se veze prekidaju i prave",
    why: [["Prednost", "Prvi par se ne razlikuje od ostalih, jer je i <code>head</code> mesto kao svako drugo."], ["Zamka", "Kad se izvadi čvor bez para, mora da se vrati, inače nestane iz liste."]],
    frames({ v }) {
      const L = v.length, out = swapped(v), f = [];
      f.push({ a: 0, hl: ["let mut slot = &mut head"], say: "<code>slot</code> ne pokazuje na čvor, nego na <b>mesto</b> u kom čvor stoji. Na početku je to <code>head</code>, a kasnije polje <code>next</code> poslednjeg sređenog čvora. Upis u njega menja baš vezu koja ulazi u par." });
      for (let a = 0; a < L; a += 2) {
        const first = v[a], second = v[a + 1], more = a + 2 < L, prev = a ? `čvora ${out[a - 1]}` : "";
        f.push({ a, step: 1, hl: ["while let Some(mut first) = slot.take()"], say: a === 0 ? `<code>take</code> vadi čvor ${first}, a mesto ostaje prazno. Sa njim ide i sve što je iza njega, jer je čvor vlasnik svog ostatka.` : `Sledeće mesto je polje <code>next</code> ${prev}. Iz njega se vadi ${first}.` });
        if (a + 1 === L) {
          f.push({ a, lone: true, hl: ["*slot = Some(first);"], say: `Iza ${first} nema nikog, pa para nema. Čvor je već izvađen iz liste, zato <b>mora da se vrati</b> na isto mesto. Bez ovog reda bi poslednji čvor svake liste neparne dužine nestao.` });
          break;
        }
        f.push({ a, step: 2, hl: ["let Some(mut second) = first.next.take() else"], say: a === 0 ? `Iz ${first} se vadi ono iza njega, pa je i ${second} slobodan. Drugi čvor za sobom drži ${more ? "ostatak liste" : "samo kraj liste"}.` : `I ${second} je izvađen.` });
        f.push({ a, step: 3, hl: ["first.next = second.next.take()", "second.next = Some(first)"], text: `${second} → ${first} → ${more ? v[a + 2] : "None"}`, say: a === 0 ? `Dve veze, tačno ovim redom. Prvo ${first} preuzima ostatak od ${second}, a onda ${second} dobija ${first} iza sebe. Obrnutim redom bi se ostatak izgubio.` : `Čvor ${first} preuzima ostatak, a ${second} staje ispred njega.` });
        f.push({ a, step: 4, hl: ["let second = slot.insert(second)", "slot = &mut second.next.as_mut().unwrap().next"], say: a === 0 ? `Okrenut par se vraća na svoje mesto, i time je popravljena i treća veza, ona koja u njega ulazi. <code>insert</code> vraća referencu na ${second}, pa se preko njega i ${first} dolazi do sledećeg mesta.` : `Par je na svom mestu, a <code>slot</code> prelazi iza ${first}.` });
      }
      f.push({ a: L, done: true, answer: out, hl: L % 2 ? ["break;"] : ["while let Some(mut first) = slot.take()"], say: !L ? "Mesto je prazno već na početku, pa se petlja ne izvrši nijednom. Vraća se prazna lista." : L % 2 ? `Petlja se prekida, jer iza čvora bez para sigurno nema ničeg. Vraća se ${arrows(out)}.` : `Na sledećem mestu nema čvora, pa petlja staje. Vraća se ${arrows(out)}.` });
      return f;
    },
    draw(f, { v }) {
      const L = v.length, { a, step } = f, UP = 84, LOW = 190, m = [];
      const fixed = f.done ? L : step === 4 ? a + 2 : a, down = (i) => (step === 1 && i === a) || ((step === 2 || step === 3) && (i === a || i === a + 1));
      const at = (i) => (i < fixed || (step === 3 && (i === a || i === a + 1)) ? partner(i, L) : i);
      const links = [], order = range(0, L).filter((i) => !down(i)).sort((p, q) => at(p) - at(q));
      order.forEach((i, k) => {
        const next = order[k + 1];
        // Veza preko praznog mesta ne postoji dok je par izvađen.
        if (down(a) && i < a && (next == null || next >= a)) return;
        links.push([i, next ?? "kraj"]);
      });
      if (step === 1) links.push([a, a + 1 < L ? a + 1 : "kraj"]);
      if (step === 2) links.push([a + 1, a + 2 < L ? a + 2 : "kraj"]);
      if (step === 3) links.push([a + 1, a, "found"], [a, a + 2 < L ? a + 2 : "kraj", "found"]);
      m.push(counter(f.done ? "gotovo" : a < L ? (a + 1 < L ? `${a / 2 + 1}. par` : "čvor bez para") : "kraj liste"));
      if (down(a)) m.push(mark.cell("hole", X(a, L), UP, CW, CH, "", { state: "ghost" }));
      m.push(...graph("a", v, (i) => ({ at: at(i), y: down(i) ? LOW : UP, state: f.done ? "found" : down(i) ? (i === a ? "active" : "compare") : f.lone && i === a ? "active" : i < fixed ? "found" : "idle" }), links, { end: UP }));
      if (!f.done) m.push(mark.text("sl", mid(step === 4 ? a + 2 : a, L), 68, "slot", { anchor: "middle", cls: "strong", size: 16 }));
      if (down(a)) m.push(mark.pointer("first", mid(at(a), L), LOW + 52, "first", { state: "active" }));
      if (down(a + 1) && step > 1) m.push(mark.pointer("second", mid(at(a + 1), L), LOW + 52, "second", { state: "compare" }));
      return [...m, ...formula(330, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Da bi se par okrenuo, menjaju se tri veze: ona koja u njega ulazi i po jedna iz oba čvora. Teškoća je prva od njih, jer pripada čvoru preko kog se već prešlo, a kod prvog para ni takvog čvora nema.</p>
        <p>Zato se ne pamti čvor ispred para, nego <b>mesto</b> u kom par stoji. Promenljiva <code>head</code> i svako polje <code>next</code> su istog tipa, pa je i prvi par običan slučaj. Vidi <a href="../../concepts/mut-option.html">&mut Option</a>.</p>`],
      ["Korak po korak", `
        <pre>mesto → A → B → C
1. izvadi A          mesto prazno,  A → B → C
2. izvadi B iz A     A,  B → C
3. A preuzima C      A → C,  B
4. B dobija A        B → A → C
5. vrati u mesto     mesto → B → A → C</pre>
        <p>U svakom trenutku svaki čvor ima tačno jednog vlasnika: promenljivu, polje drugog čvora ili mesto u listi. Nijedan zato ne može da završi na dva mesta u listi.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog kruga važi: sve ispred <code>slot</code> je sređeno, a od njega nadalje je lista netaknuta. Na početku to važi jer ispred nema ničega. Jedan krug sredi tačno dva čvora i pomeri <code>slot</code> iza njih. Kad u mestu nema čvora, ili je samo jedan, posao je gotov.</p>`],
      ["Zamka: čvor bez para", `
        <p>Petlja počinje sa <code>slot.take()</code>, pa je čvor izvađen i pre nego što se sazna ima li par. Ako ga nema, mora da se vrati. Ko to zaboravi, dobije program koji radi za sve liste parne dužine, a kod neparnih tiho izgubi poslednji čvor.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor se obradi jednom. Za 100 čvorova je to 50 krugova.</p>
        <p><b>Memorija, O(1).</b> Nekoliko adresa. Nijedan čvor se ne pravi i ne kopira.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>slot.insert(second)</code> upiše čvor u mesto i vrati promenljivu referencu na njega. Bez toga bi posle upisa trebalo opet <code>slot.as_mut().unwrap()</code>. Vidi <a href="../../concepts/option-insert.html">Option::insert</a>.</li>
        <li><code>second.next.as_mut().unwrap().next</code>: iza <code>second</code> je sigurno <code>first</code>, jer je tu upravo upisan, pa <code>unwrap</code> ne može da prekine program.</li>
        <li><code>let second</code> u istom krugu dva puta: prvo je čvor, a zatim referenca na njega. Novo ime sakrije staro, i to je u Rustu uobičajeno.</li>
        <li>Referenca <code>slot</code> živi kroz sve krugove, a <code>head</code> se vraća tek kad ona više nije potrebna. Kompajler to sam vidi.</li></ul>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Kad se menjaju veze u listi, nacrtaj stanje pre i posle, pa izbroj strelice koje se razlikuju. Zatim ih promeni redom koji nijedan deo ne ostavlja bez vlasnika. Sledeći zadatak, <a href="../leetcode_0025_reverse_k_group/index.html">Reverse Nodes in k-Group</a>, isto radi za grupe bilo koje veličine.</p>`],
    ],
  };

  LC.start({
    number: 24, title: "Swap Nodes in Pairs", difficulty: "Srednje", url: "https://leetcode.com/problems/swap-nodes-in-pairs/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: povezane liste se u Rustu retko prave ručno",
      summary: "Zameni mesta svaka dva susedna čvora povezane liste.",
      topics: ["Linked list", "Recursion"],
      techniques: ["In-place modification", "Recursion"],
      structures: ["Linked list", "Vec"],
      rust: ["&mut Option", "chunks", "let else", "? operator", "Option::insert", "Option<Box<T>>", "take", "while let"],
    },
    input: {
      fields: [{ id: "v", label: "lista", size: 20 }],
      presets: [
        { label: "Neparan broj čvorova", values: { v: "4, 7, 1, 8, 3" } },
        { label: "LeetCode 1", values: { v: "1, 2, 3, 4" } },
        { label: "LeetCode 2: prazna lista", values: { v: "" } },
        { label: "LeetCode 3: jedan čvor", values: { v: "1" } },
        { label: "LeetCode 4: tri čvora", values: { v: "1, 2, 3" } },
        { label: "Tri para", values: { v: "5, 5, 2, 9, 6, 0" } },
      ],
      parse(q) {
        const v = q.v.split(/[\s,;[\]>→-]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t) || +t > 100) throw new Error(`lista: „${t}“ nije broj od 0 do 100.`); return +t; });
        if (v.length > 7) throw new Error("lista: za prikaz treba najviše 7 čvorova.");
        return { v };
      },
      random: (rnd) => ({ v: Array.from({ length: Math.floor(rnd() * 8) }, () => Math.floor(rnd() * (rnd() < 0.5 ? 4 : 101))) }),
      /** Nezavisno od scena: po dva se uzimaju sa početka i obrću. */
      valid({ v }, ans) {
        const rest = [...v], want = [];
        while (rest.length) want.push(...rest.splice(0, 2).reverse());
        return String(ans) === String(want);
      },
    },
    scenes: [task, vector, recursive, inPlace],
    compare: {
      nLabel: "dužina liste",
      layouts: [["in_order", "čvorovi redom u memoriji"], ["scattered", "čvorovi razbacani"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, da raspored čvorova u memoriji ne zavisi od prethodnog merenja. Pravljenje ulazne liste i oslobađanje rezultata se ne mere, a oslobađanje pomoćnih podataka da. Zadatak dozvoljava najviše 100 čvorova; duže liste su tu da se vidi kako vreme raste.",
      verdictTitle: "Izabrano: izmena u mestu",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const x = (layout, n, f) => { const r = at(layout, n); return round(r[f] / r.in_place); }, s = at("in_order", 10), near = s.recursive / s.in_place;
        return `<p>Jedini ne traži dodatnu memoriju, a listu pređe samo jednom. Za 100 čvorova, što je granica zadatka, traje ${round(at("in_order", 100).in_place)} ns. To je ${x("in_order", 100, "node_vector")} puta brže od niza čvorova i ${x("in_order", 100, "recursive")} puta brže od rekurzije.</p>
        <ul><li><b>Zašto ne niz čvorova:</b> rastavlja i ponovo sastavlja celu listu, a uz to zauzima niz. Za deset čvorova je zato ${x("in_order", 10, "node_vector")} puta sporiji.</li>
        <li><b>Zašto ne rekurzija:</b> svaki par čeka na steku dok se ne reši sve iza njega, pa se kroz listu prođe i nazad.</li>
        <li><b>Gde izbor nije bitan:</b> kod vrlo kratkih lista. Za deset čvorova je rekurzija ${near < 0.95 ? "čak nešto brža" : near < 1.1 ? "približno jednako brza" : `sporija samo ${round(near)} puta`}, ${round(s.recursive)} prema ${round(s.in_place)} ns, a kraće se piše.</li></ul>`;
      },
      article: [
        ["Isti posao, tri mesta za pamćenje", `
          <p>Sva tri rešenja menjaju iste veze. Razlika je u tome gde stoje čvorovi dok čekaju. Niz ih drži sve odjednom. Rekurzija drži po dva u svakom pozivu, na steku. Izmena u mestu drži najviše dva, a svi ostali su sve vreme u listi.</p>`],
        ["Šta znači „razbacani čvorovi“", `
          <p>Lista napravljena odjednom obično ima čvorove jedan za drugim u memoriji, pa procesor sledeći dovuče unapred. Lista koja je dugo menjana ih ima razbacane. U drugom rasporedu su čvorovi namerno zauzeti nasumičnim redom.</p>
          <p>Uporedi dugačke liste u oba rasporeda. Dok cela lista staje u brzu memoriju procesora, razlika je mala. Kad više ne staje, svako čitanje sledećeg čvora postaje čekanje, i to pogađa sva tri rešenja.</p>`],
        ["Kako čitati grafikon", `
          <p>Sve tri linije imaju isti nagib, jer su sva rešenja linearna. Na levom kraju se linija niza čvorova odvaja naviše: zauzimanje memorije košta isto i za deset čvorova i za sto, pa se kod kratkih lista najviše primeti.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Lista se menja i u tvom je vlasništvu:</b> izmena u mestu.</li>
          <li><b>Lista je sigurno kratka, a bitna je čitljivost:</b> rekurzija.</li>
          <li><b>Posle zamene slede i druge izmene po položaju:</b> niz čvorova, jer se lista rastavi jednom.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Zamena vrednosti.</b> Najkraće se piše, ali zadatak to izričito zabranjuje.</li>
          <li><b>Nova lista sa repom.</b> Po dva čvora se skidaju sa početka stare liste i dodaju na kraj nove. Koraci su isti kao u izabranom rešenju, samo što <code>tail</code> pokazuje u drugu listu. Takvo dodavanje je objašnjeno na stranici <a href="../../concepts/dodavanje-na-kraj-liste.html">Dodavanje na kraj liste</a>.</li>
          <li><b>Lažni čvor na početku.</b> Uobičajen u drugim jezicima, da bi i prvi par imao prethodnika. Uz <code>&mut Option</code> nije potreban.</li>
          <li><b>Podela na parna i neparna mesta.</b> Lista se razdvoji na dve, pa se one spoje naizmenično, počev od druge. Tačno je, ali menja više veza nego što treba.</li></ul>`],
      ],
    },
  });
})();
