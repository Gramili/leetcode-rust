// Linked List Cycle: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CW = 50, CH = 44, STEP = 84, ROW = 100, SET = 232;
  /** Na sceni granica koraka zamenjuje 10.000 iz zadatka: više čvorova ne staje. */
  const LIMIT = 8;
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
    lead: "Data je glava povezane liste. Da li lista ima krug, to jest da li se, prateći veze <code>next</code>, iz nekog čvora ponovo stiže u njega?",
    frames(p) {
      const { v, pos } = p, n = v.length, f = [];
      f.push({ say: n ? `Lista ima ${nodes(n)}: ${v.join(", ")}. ${pos < 0 ? `Poslednji čvor pokazuje na ${code("None")}, kao u običnoj listi.` : `Poslednji čvor ne pokazuje na ${code("None")}, nego nazad na čvor #${pos}.`}` : "Lista je prazna: glava je odmah None." });
      f.push({ on: true, say: `Broj ${code("pos")} postoji samo u zapisu primera. Funkcija ga <b>ne dobija</b>: ona vidi samo glavu i veze, i krug mora da otkrije sama. ${v.some((x, i) => v.indexOf(x) !== i) ? "Vrednosti se ovde ponavljaju, pa ista vrednost ne znači isti čvor." : "Vrednosti se ne mogu koristiti kao ime čvora, jer smeju da se ponavljaju."}` });
      f.push({ on: true, answer: pos >= 0, say: pos >= 0 ? `Krug ima ${nodes(n - pos)}, od #${pos} do #${n - 1}. Ko krene od glave, nikad ne stiže do kraja. Odgovor je ${code("true")}.` : `Kraj postoji, pa kruga nema. Odgovor je ${code("false")}.` });
      return f;
    },
    draw(f, p) {
      return [counter(p.pos >= 0 ? `pos = ${p.pos}` : "pos = −1, bez kruga"), ...board(p, (i) => (f.on && inCycle(i, p) ? (f.answer != null ? "found" : "active") : "idle"), { index: true })];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Lista je niz čvorova, a svaki zna samo gde je sledeći. Običan niz se negde završi. Ali poslednji čvor može da pokaže i nazad, na neki raniji. Onda put nema kraja: posle poslednjeg dolazi ponovo deo koji je već pređen, i tako zauvek.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>3 → 2 → 0 → -4, pos = 1    ->  true  (-4 pokazuje na 2)
1 → 2, pos = 0             ->  true
1, pos = -1                ->  false</pre>`],
      ["Šta je teško", `
        <p>Obična petlja „idi do kraja“ ovde nikad ne staje. Treba prepoznati da se ponavlja <b>čvor</b>, a ne vrednost: u listi 5 → 5 → 5 kruga nema, iako se vrednost ponavlja. Čvor se prepoznaje po adresi.</p>
        <p>Postoje dva načina. Prvi je pamćenje: zapiši svaki viđen čvor. Drugi ne pamti ništa, nego koristi to što se u krugu dva pokazivača različitih brzina moraju sresti. Uz zadatak stoji i dodatno pitanje: može li sa O(1) memorije?</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 10.000.</li>
        <li>Vrednosti su od −100.000 do 100.000 i smeju da se ponavljaju.</li>
        <li>${code("pos")} je −1 ili ispravan indeks; služi samo za zapis primera.</li></ul>
        <p>Granica od 10.000 čvorova je važna za drugo rešenje: ono se na nju oslanja.</p>`],
      ["Rust na LeetCode-u", `
        <p>LeetCode ovaj zadatak nema u Rustu. Razlog je tip: ${code("Option&lt;Box&lt;ListNode&gt;&gt;")} ima tačno jednog vlasnika za svaki čvor, a u krugu bi čvor na koji pokazuje poslednji imao dva (svog prethodnika i poslednji čvor). Takva lista u bezbednom Rustu ne može ni da se napravi.</p>
        <p>Ovde je čvor ${code("CycleNode { val, next: CycleList }")}, a ${code("CycleList = Option&lt;Rc&lt;RefCell&lt;CycleNode&gt;&gt;&gt;")}. ${concept("rc-i-refcell", "Rc")} dozvoljava više vlasnika, pa krug postoji. Potpis je ${code("fn has_cycle(head: CycleList) -> bool")}. Dugme „Kopiraj za LeetCode“ zato daje kod koji se tamo ne može predati.</p>
        <p>Cena je oslobađanje: krug od jakih veza drži sam sebe, pa ga testovi i merenje posle upotrebe raskidaju (${code("cycle_free")}).</p>`],
    ],
  };

  // ---------- 1. skup adresa ----------
  const hash = {
    id: "skup", tab: "1. Skup adresa", name: "Skup adresa", file: "hash_set", title: "Zapiši svaki čvor koji prođeš", height: 280, fromLeft: true,
    time: "O(n)", space: "O(n)",
    lead: "Ide se od glave i svaka adresa se upisuje u skup. Ako je adresa već tu, ovuda se već prošlo: krug postoji. Ako se stigne do kraja, kruga nema.",
    pro: "Najlakše za proveru, i odmah kaže i gde krug počinje", con: "Skup raste sa listom, a heširanje svake adrese je skupo",
    why: [["Prednost", "Stane na prvom čvoru koji se ponovi, pa nijedan čvor ne obiđe dvaput."], ["Mana", "Za 10.000 čvorova skup drži 10.000 adresa."]],
    frames(p) {
      const { v } = p, f = [], seen = [];
      if (!v.length) {
        f.push({ seen: [], done: true, answer: false, hl: ["    false"], say: `Glava je ${code("None")}: petlja se ni ne pokreće. Prazna lista nema krug.` });
        return f;
      }
      f.push({ seen: [], at: 0, hl: ["let mut seen = HashSet::new();"], say: `Skup ${code("seen")} pamti <b>adrese</b> čvorova. Vrednost ne bi bila dovoljna, jer se ponavlja i u listama bez kruga.` });
      for (let at = 0, k = 0; ; k++) {
        if (at == null) { f.push({ seen: [...seen], done: true, answer: false, hl: ["    false"], say: `Stiglo se do ${code("None")}. Lista koja ima kraj nema krug. Odgovor je ${code("false")}.` }); break; }
        if (seen.includes(at)) { f.push({ seen: [...seen], at, hit: true, answer: true, hl: ["if !seen.insert(Rc::as_ptr(&node)) {"], say: `Adresa čvora #${at} (vrednost ${v[at]}) je već u skupu. Ovde se već bilo, pa put ide u krug. Odgovor je ${code("true")}, a #${at} je baš čvor gde krug počinje.` }); break; }
        seen.push(at);
        const dup = v.indexOf(v[at]) !== at;
        f.push({ seen: [...seen], at, hl: ["if !seen.insert(Rc::as_ptr(&node)) {", "at = node.borrow().next.clone();"], say: k === 0 ? `Čvor #${at} je nov: ${code("insert")} ga upiše i vrati ${code("true")}. Ide se dalje, na ${name(after(at, p), p)}.` : dup ? `Vrednost ${v[at]} je već viđena, ali na drugoj adresi. Za skup je #${at} nov čvor, i to je tačno.` : `#${at} je nov. Skup ima ${seen.length}.` });
        at = after(at, p);
      }
      return f;
    },
    draw(f, p) {
      const n = p.v.length;
      const m = [counter(f.done || f.hit ? "gotovo" : `u skupu: ${f.seen.length}`), ...board(p, (i) => (i === f.at ? (f.hit ? "found" : "active") : i === "back" ? "idle" : f.seen.includes(i) ? "seen" : "idle"), { index: true })];
      if (n) m.push(label("s", SET - 10, "seen"));
      f.seen.forEach((i) => m.push(mark.cell("s" + i, X(i, n) + 6, SET, CW - 12, 30, `#${i}`, { size: 13, state: f.hit && i === f.at ? "found" : "seen" })));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Ko ide kroz lavirint i kreči svaki zid pored kog prođe, zna da se vrti u krug čim naiđe na okrečen zid. Ovde je kreč ${concept("hashset", "HashSet")}: posle svakog koraka se u njega upiše adresa čvora.</p>
        <p>${code("insert")} odjednom radi oba posla, i upis i proveru: vraća ${code("false")} kad je vrednost već bila u skupu.</p>`],
      ["Zašto je tačno", `
        <p>Ako krug postoji, put od glave ulazi u njega i posle jednog obilaska dolazi ponovo na prvi čvor kruga. Taj čvor je već u skupu, pa funkcija vraća ${code("true")}. Ako kruga nema, svaki čvor se vidi tačno jednom i put se završi na ${code("None")}.</p>
        <p>Usput se dobija i više nego što zadatak traži: prvi ponovljeni čvor je baš <b>početak kruga</b>. To je odgovor na sledeći zadatak, <a href="../leetcode_0142_linked_list_cycle_2/index.html">Linked List Cycle II</a>.</p>`],
      ["Adresa, a ne vrednost", `
        <p>${code("Rc::as_ptr(&node)")} daje adresu čvora kao ${code("*const RefCell&lt;CycleNode&gt;")}. Takva adresa ima ${code("Hash")} i ${code("Eq")}, pa ide u skup. Dok je lista živa, adrese se ne menjaju i nijedna dva čvora ih ne dele.</p>
        <p>Skup vrednosti bi bio pogrešan: lista 5 → 5 nema krug, a druga petica bi bila „viđena“.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor se upiše jednom. Za 10.000 čvorova to je 10.000 heširanja. Ono je skupo: podrazumevani heš u Rustu (SipHash) je otporan na napade, a ne brz, pa je ovo rešenje u merenju višestruko sporije od ostalih.</p>
        <p><b>Memorija, O(n).</b> Osam bajtova po adresi, uz prazna mesta u tabeli: za 10.000 čvorova oko 160 KB, i nekoliko premeštanja dok tabela raste.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("while let Some(node) = at")} uzima ${code("Rc")} iz ${code("at")}; u telu se ${code("at")} ponovo puni klonom sledećeg. Klon ${code("Rc")} samo poveća brojač, čvor se ne kopira. Vidi ${concept("clone", "clone")}.</li>
        <li>${code("node.borrow()")} privremeno pozajmi sadržaj čvora iz ${code("RefCell")}; pozajmica traje do kraja reda. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li>
        <li>Kad se zna veličina, ${code("HashSet::with_capacity")} bi izbegao premeštanja, ali dužina liste se ne zna unapred.</li></ul>`],
    ],
  };

  // ---------- 2. granica koraka ----------
  const limit = {
    id: "granica", tab: "2. Granica koraka", name: "Granica koraka", file: "step_limit", title: "Više koraka nego čvorova znači krug", height: 220, fromLeft: true,
    time: "O(N)", space: "O(1)",
    lead: "Lista ima najviše 10.000 čvorova. Ko napravi 10.000 koraka i još nije stigao do kraja, mora da se vrti u krug. Na sceni je granica 8, jer više čvorova ne staje.",
    pro: "Najprostiji kod i nikakva memorija; za najduže liste sa krugom najbrže", con: "Uvek 10.000 koraka kad krug postoji, i za listu od tri čvora; tačno samo dok važi granica",
    why: [["Prednost", "Ne treba ni skup ni drugi pokazivač, samo brojač."], ["Mana", "Radi koliko dozvoljava zadatak, a ne koliko je lista duga. Ako se granica promeni, rešenje postaje netačno."]],
    frames(p) {
      const { v } = p, f = [];
      f.push({ at: v.length ? 0 : null, k: 0, hl: ["const MOST_NODES: usize = 10_000;"], say: `Zadatak garantuje najviše 10.000 čvorova. Na sceni ih staje najviše ${LIMIT}, pa ovde granica glumi ${code("MOST_NODES")} = ${LIMIT}.` });
      let at = v.length ? 0 : null;
      for (let k = 1; k <= LIMIT; k++) {
        if (at == null) { f.push({ at, k: k - 1, done: true, answer: false, hl: ["None => return false,"], say: `Posle ${steps(k - 1)} stiglo se do ${code("None")}: lista ima kraj. Odgovor je ${code("false")}.` }); return f; }
        const from = at;
        at = after(at, p);
        f.push({ at, k, hl: ["Some(node) => at = node.borrow().next.clone(),"], say: k === 1 ? `Svaki korak prelazi sa čvora na sledeći, bez ikakvog pamćenja. Sa ${name(from, p)} na ${name(at, p)}.` : at != null && at <= from ? `Korak ${k}: sa #${from} nazad na #${at}. Rešenje to ne primećuje, ono samo broji.` : `Korak ${k}: ${name(at, p)}.` });
      }
      f.push({ at, k: LIMIT, done: true, answer: at != null, hl: ["at.is_some()"], say: at != null ? `${LIMIT} koraka, a kraja nema. Čvorova je najviše ${LIMIT}, pa je posle toliko koraka bar jedan obiđen dvaput: krug postoji. ${v.length < LIMIT ? `Lista ima samo ${nodes(v.length)}, ali se ide do granice. U pravom zadatku to je uvek 10.000 koraka.` : ""}` : `Posle tačno ${LIMIT} koraka stiglo se na ${code("None")}: lista ima najveći dozvoljen broj čvorova i nema krug.` });
      return f;
    },
    draw(f, p) {
      return [counter(f.done ? "gotovo" : `korak ${f.k} od ${LIMIT}`), ...board(p, (i) => (i === f.at ? (f.done ? "found" : "active") : f.done && f.answer && inCycle(i, p) ? "seen" : "idle"), { index: true })];
    },
    article: [
      ["Ideja", `
        <p>Ovo je rešenje koje čita uslove zadatka. Lista bez kruga ima najviše 10.000 čvorova, pa se kroz nju može napraviti najviše 10.000 koraka pre ${code("None")}. Ako je posle 10.000 koraka ${code("at")} i dalje čvor, iza nas je 10.001 posećeno mesto, a različitih čvorova nema toliko. Po principu golubarnika, jedan je posećen dvaput.</p>`],
      ["Zašto je tačno", `
        <p>Bez kruga, k-ti korak vodi na čvor #k. Do ${code("None")} se stiže posle n ≤ 10.000 koraka, pa funkcija vrati ${code("false")} pre kraja petlje. Sa krugom ${code("None")} ne postoji, pa posle petlje ${code("at")} sigurno nije prazan i odgovor je ${code("true")}. Oba ishoda su tačna <b>samo zato</b> što važi n ≤ 10.000.</p>`],
      ["Zamka", `
        <p>Cena ne zavisi od liste, nego od granice. Krug od tri čvora se obiđe 3.333 puta. U merenju je za tri čvora sa krugom više od hiljadu puta sporije od Flojdovog postupka.</p>
        <p>Sa druge strane, za najduže liste sa krugom je ovo najbrže od svih: ostali pre susreta naprave i više od 10.000 koraka, a ovo staje tačno na 10.000. Zato složenost piše O(N), gde je N granica iz zadatka, a ne dužina liste n.</p>`],
      ["Gde se ovo sreće", `
        <p>U praksi je to „najviše 20 preusmeravanja“ u pregledaču, ili ograničen broj skokova (TTL) u mreži. Tamo granica nije dokaz kruga, nego zaštita: posle nje se odustaje. To je dobra odluka kad je odgovor „predugo je“ isto toliko koristan kao „krug je“.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(N).</b> Bez kruga n koraka, sa krugom uvek N = 10.000.</p>
        <p><b>Memorija, O(1).</b> Jedan pokazivač i brojač.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("for _ in 0..MOST_NODES")} sa ${code("match")} unutra: grana ${code("None")} izlazi iz funkcije, a grana ${code("Some")} pomera ${code("at")}. Vidi ${concept("match", "match")}.</li>
        <li>${code("const")} unutar funkcije je vidljiv samo u njoj, i ne zauzima ništa u vreme rada. Vidi ${concept("const", "const")}.</li></ul>`],
    ],
  };

  // ---------- 3. Flojd ----------
  /** Kadrovi Flojdove trke; deli ih i poređenje. */
  function floydRace(p) {
    const f = [];
    let s = 0, q = 0;
    f.push({ s, q, hl: ["let (mut slow, mut fast) = (head.clone(), head);"], say: `Oba pokazivača kreću od glave. ${code("clone")} nad ${code("Option&lt;Rc&gt;")} samo poveća brojač vlasnika, pa je to jeftino. U svakom krugu brzi pravi dva koraka, a spori jedan.` });
    for (let k = 1; ; k++) {
      q = after(after(q, p), p);
      s = after(s, p);
      if (q == null) { f.push({ s, q, done: true, answer: false, hl: ["(_, None) => return false,"], say: `Brzi je izašao iz liste. Lista koja ima kraj nema krug: odgovor je ${code("false")}. Brzi je do kraja stigao posle pola liste, pa ostatak spori nije ni morao da pređe.` }); return f; }
      if (s === q) { f.push({ s, q, done: true, answer: true, hl: ["(Some(s), Some(f)) if Rc::ptr_eq(s, f) => return true,"], say: `Spori i brzi stoje na istom čvoru, #${s}. ${code("Rc::ptr_eq")} poredi adrese, ne vrednosti. Brzi je stigao sporog s leđa, a to je moguće samo u krugu. Odgovor je ${code("true")}, posle ${steps(k)} sporog.` }); return f; }
      const both = s >= p.pos && p.pos >= 0;
      f.push({ s, q, hl: ["fast = step(&step(&fast));", "slow = step(&slow);"], say: k === 1 ? `Brzi je na ${name(q, p)}, spori na ${name(s, p)}. Brzi ide prvi: ako on ne nađe kraj, nema ga ni za sporog, pa spori ne mora da proverava.${both ? ` Oba su već u krugu, i brzi je ${gap(s, q, p)} mesta iza sporog.` : ""}` : both ? `Brzi ${name(q, p)}, spori ${name(s, p)}. U krugu je brzi ${gap(s, q, p)} ${plural(gap(s, q, p), "mesto", "mesta", "mesta")} iza sporog, i taj razmak se u svakom krugu smanjuje za tačno jedan.` : `Brzi ${name(q, p)}, spori ${name(s, p)}.${q != null && p.pos >= 0 && q >= p.pos ? " Brzi je već u krugu, spori još nije." : ""}` });
    }
  }
  const floyd = {
    id: "flojd", tab: "3. Spori i brzi", name: "Spori i brzi pokazivač", file: "floyd", best: true, technique: ["Slow and fast pointers"], title: "Brži trkač u krugu stigne sporijeg", height: 220, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Dva pokazivača kreću od glave. Brzi pravi dva koraka, spori jedan. Bez kruga brzi stigne do kraja. Sa krugom ga ne može naći, nego stigne sporog s leđa.",
    pro: "Bez memorije, i najbrže na najgorem ulazu, kad je cela lista krug", con: "Svaki čvor se čita i do tri puta: jednom spori, dvaput brzi",
    why: [["Prednost", "O(1) memorije i nijedna pretpostavka o dužini liste."], ["Mana", "Kad krug postoji, spori pre susreta pređe do n koraka, a brzi dvostruko."]],
    frames: floydRace,
    draw(f, p) {
      const done = f.done && f.answer;
      return [counter(f.done ? "gotovo" : "brzi dva koraka, spori jedan"), ...board(p, (i) => (i === "back" ? "idle" : done && i === f.s ? "found" : "idle"), { index: true, ptrs: [{ key: "slow", at: f.s, text: "spori", state: done ? "found" : "active" }, { key: "fast", at: f.q, text: "brzi", state: done ? "found" : "compare" }] })];
    },
    article: [
      ["Ideja", `
        <p>Na kružnoj stazi brži trkač pre ili kasnije sustigne sporijeg. Na pravoj stazi samo prvi stigne na cilj. To je ${concept("spori-i-brzi-pokazivac", "spori i brzi pokazivač")}, poznat i kao Flojdov postupak ili „kornjača i zec“.</p>`],
      ["Zašto se sretnu", `
        <p>Kad oba uđu u krug dužine c, neka je brzi d mesta iza sporog. Posle jednog kruga petlje spori odmakne za jedan, a brzi za dva, pa je razmak d − 1. Razmak pada tačno za jedan, pa mora da dođe do nule: brzi ne može da <b>preskoči</b> sporog. Pošto je d &lt; c, to se desi pre nego što spori obiđe ceo krug.</p>
        <p>Bez kruga brzi uvek ide ispred, pa ${code("None")} nađe on. Zato se proverava samo brzi.</p>`],
      ["Koliko koraka", `
        <p>Neka rep pre kruga ima a čvorova, a krug c. Spori uđe u krug posle a koraka, i za još najviše c koraka ga brzi sustigne. Ukupno je spori napravio najviše a + c = n koraka, a brzi dvostruko. To je oko 3n čitanja čvora, za 10.000 čvorova najviše 30.000.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Najviše n krugova petlje, svaki sa tri koraka.</p>
        <p><b>Memorija, O(1).</b> Dva ${code("Rc")}, šesnaest bajtova.</p>`],
      ["Zašto je brže nego što izgleda", `
        <p>Spori i brzi su dva nezavisna lanca čitanja. Dok procesor čeka čvor za brzi pokazivač, može već da čita čvor za sporog. Zato tri čitanja po krugu ne koštaju trostruko. U merenju je kod cele liste u krugu, za 10.000 čvorova, ovo brže od Brentovog postupka, iako taj čita manje čvorova.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Pomoćna funkcija ${code("step")} je unutar glavne, da bi kod mogao da se kopira. Ona vraća ${code("None")} i kad dobije ${code("None")}, pa dvostruki korak ne treba posebnu proveru između.</li>
        <li>${code("match (&slow, &fast)")} sa uslovom u grani: ${code("if Rc::ptr_eq(s, f)")}. Vidi ${concept("match-sa-uslovom", "match sa uslovom")}.</li>
        <li>${code("Rc::ptr_eq")} poredi adrese. ${code("==")} nad ${code("Rc&lt;RefCell&lt;..&gt;&gt;")} bi poredio sadržaj, a sadržaj uključuje ${code("next")}: u listi sa krugom to bi bila beskonačna rekurzija. Vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</li></ul>`],
    ],
  };

  // ---------- 4. Brent ----------
  const brent = {
    id: "brent", tab: "4. Brent", name: "Brentov postupak", file: "brent", title: "Kornjača čeka, pa skoči do zeca", height: 220, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Zec ide sam, korak po korak. Kornjača stoji i čeka. Posle 1, 2, 4, 8… koraka ona skoči do zeca, a prozor se udvostruči. Kad je prozor bar dug kao krug, zec obiđe krug i nađe kornjaču.",
    pro: "Svaki čvor se čita jednom po koraku; na većini merenih ulaza najbrže", con: "Kad je cela lista krug, zec napravi i do tri kruga liste, jedan za drugim",
    why: [["Prednost", "Samo jedan pokazivač se kreće, pa je čitanja manje nego kod Flojda."], ["Mana", "Prozori su stepeni dvojke, pa zec ume da napravi nepotrebne korake."]],
    frames(p) {
      const { v } = p, f = [];
      if (!v.length) { f.push({ done: true, answer: false, hl: ["let Some(first) = head else {"], say: `Glava je ${code("None")}, pa ${code("let else")} odmah vraća ${code("false")}.` }); return f; }
      let t = 0, h = after(0, p), win = 1, walked = 1;
      f.push({ t, h, win, walked, hl: ["let mut tortoise = Rc::clone(&first);", "let mut hare = first.borrow().next.clone();"], say: `Kornjača stoji na glavi, a zec je korak ispred, na ${name(h, p)}. Prozor je 1: posle jednog koraka kornjača skače.` });
      for (;;) {
        if (h == null) { f.push({ t, h, win, walked, done: true, answer: false, hl: ["    false"], say: `Zec je stigao do ${code("None")}. Kraj postoji, kruga nema. Odgovor je ${code("false")}.` }); return f; }
        if (h === t) { f.push({ t, h, win, walked, done: true, answer: true, hl: ["if Rc::ptr_eq(&node, &tortoise) {"], say: `Zec je stigao na čvor gde kornjača čeka, #${t}. Kornjača se nije pomerala, a zec ide samo napred, pa se na isto mesto vratio krugom. Odgovor je ${code("true")}. Usput se dobilo i ${code("walked")} = ${walked}: to je dužina kruga.` }); return f; }
        if (walked === win) {
          t = h; win *= 2; walked = 0;
          f.push({ t, h, win, walked, jump: true, hl: ["tortoise = Rc::clone(&node);", "window *= 2;"], say: `Prozor je istrošen, a zec kornjaču nije sreo. Kornjača skoči na zečev čvor, ${name(t, p)}, a prozor postaje ${win}. Ako je krug kraći od ${win}, zec će je u ovom prozoru naći.` });
        }
        h = after(h, p); walked++;
        f.push({ t, h, win, walked, hl: ["hare = node.borrow().next.clone();"], say: walked === 1 ? `Zec ide jedan korak, na ${name(h, p)}. Kornjača čeka.` : `Zec: ${name(h, p)}. Od skoka ${steps(walked)}.` });
      }
    },
    draw(f, p) {
      const hit = f.done && f.answer;
      return [counter(f.done ? "gotovo" : `prozor ${f.win}, iskorišćeno ${f.walked}`), ...board(p, (i) => (i === "back" ? "idle" : hit && i === f.t ? "found" : "idle"), { index: true, ptrs: f.t == null ? [] : [{ key: "tort", at: f.t, text: "kornjača", state: hit ? "found" : f.jump ? "active" : "seen" }, { key: "hare", at: f.h, text: "zec", state: hit ? "found" : "active" }] })];
    },
    article: [
      ["Ideja", `
        <p>Ričard Brent je 1980. primetio da Flojdov spori pokazivač troši čitanja: on prolazi čvorove koje je brzi već video. Umesto toga neka kornjača stoji. Zec ide sam, a kornjača ga posle 1, 2, 4, 8… koraka sustigne skokom, tako što prepiše njegovo mesto. Skok ne čita nijedan čvor.</p>`],
      ["Zašto se sretnu", `
        <p>Kad kornjača skoči na čvor u krugu, a prozor je bar dug kao krug c, zec će posle tačno c koraka ponovo stati na nju. Prozori rastu kao stepeni dvojke, pa se pre ili kasnije desi oba: kornjača je u krugu, i prozor je ≥ c. Bez kruga zec stigne do kraja, kao i kod Flojda.</p>
        <p>Brojač ${code("walked")} u trenutku susreta je baš c, dužina kruga. Zadatak 142 to koristi.</p>`],
      ["Koliko koraka", `
        <p>Zec napravi najviše oko 2·max(a, c) + c koraka, gde je a dužina repa. To nije uvek manje od Flojdovih 3n čitanja. Kad je cela lista krug od 300 čvorova, prozor mora da dostigne 512, pa zec napravi 511 + 300 koraka, a Flojd 900 čitanja u dva nezavisna lanca.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Najviše oko 3n koraka.</p>
        <p><b>Memorija, O(1).</b> Dva ${code("Rc")} i dva brojača.</p>`],
      ["Šta pokazuje merenje", `
        <p>Kad kruga nema, ili krug počinje na slučajnom mestu, Brent je u merenju brži od Flojda, za većinu dužina oko 10 %. Kad je cela lista krug, za 300 i za 10.000 čvorova je sporiji. Tada nema repa, pa Flojdov spori kreće iz kruga, a dva nezavisna lanca čitanja se plaćaju manje od jednog dužeg.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let Some(first) = head else { return false; }")} skida slučaj prazne liste na početku. Vidi ${concept("let-else", "let else")}.</li>
        <li>Kornjača je ${code("Rc")}, ne ${code("Option")}: posle prvog reda ona uvek stoji na čvoru, pa poređenje ne mora da proverava prazno.</li>
        <li>${code("while let Some(node) = hare")} preuzima zeca; na kraju tela on se ponovo puni. Vidi ${concept("while-let", "while let")}.</li></ul>`],
    ],
  };

  LC.start({
    number: 141, title: "Linked List Cycle", difficulty: "Lako", url: "https://leetcode.com/problems/linked-list-cycle/",
    meta: {
      date: "2026-12-17",
      card: "krug-u-lancu",
      summary: "Da li povezana lista ima krug, bez dodatne memorije.",
      topics: ["Linked list"],
      techniques: ["Slow and fast pointers"],
      structures: ["HashSet", "Linked list"],
      rust: ["borrow and borrow_mut", "clone", "const", "let else", "match guards", "Rc and RefCell", "while let"],
    },
    input: {
      fields: [{ id: "v", label: "lista", size: 18 }, { id: "pos", label: "pos", size: 3 }],
      presets: [
        { label: "Rep i krug", values: { v: "3, 2, 0, -4, 2, 7", pos: "1" } },
        { label: "LeetCode 1", values: { v: "3, 2, 0, -4", pos: "1" } },
        { label: "LeetCode 2", values: { v: "1, 2", pos: "0" } },
        { label: "LeetCode 3", values: { v: "1", pos: "-1" } },
        { label: "Iste vrednosti, bez kruga", values: { v: "5, 5, 5, 5", pos: "-1" } },
        { label: "Čvor sam na sebe", values: { v: "4, 8, 1", pos: "2" } },
        { label: "Cela lista je krug", values: { v: "1, 2, 3, 4, 5, 6, 7", pos: "0" } },
      ],
      parse(q) {
        const v = q.v.split(/[\s,;[\]>→]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t) || Math.abs(+t) > 100000) throw new Error(`lista: „${LC.esc(t)}“ nije broj od −100.000 do 100.000.`); return +t; });
        if (v.length > LIMIT) throw new Error(`lista: za prikaz treba najviše ${LIMIT} čvorova.`);
        const pos = /^\s*-?\d+\s*$/.test(q.pos) ? +q.pos : NaN;
        if (!(pos === -1 || (pos >= 0 && pos < v.length))) throw new Error(v.length ? `pos mora da bude −1 ili od 0 do ${v.length - 1}.` : "Prazna lista: pos mora da bude −1.");
        return { v, pos };
      },
      random: (rnd) => {
        const n = Math.floor(rnd() * (LIMIT + 1)), v = Array.from({ length: n }, () => Math.floor(rnd() * 9) - 4);
        return { v, pos: n && rnd() < 0.7 ? Math.floor(rnd() * n) : -1 };
      },
      valid: ({ pos }, ans) => ans === pos >= 0,
    },
    scenes: [task, hash, limit, floyd, brent],
    compare: {
      nLabel: "broj čvorova", race: [3, 10, 30, 100, 300, 1000, 3000, 10000],
      layouts: [["none", "bez kruga"], ["whole", "cela lista je krug"], ["random", "krug na slučajnom mestu"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, da raspored čvorova u memoriji ne zavisi od prethodnog merenja. Pravljenje liste i raskidanje kruga posle poziva se ne mere.",
      verdictTitle: "Izabrano: spori i brzi pokazivač",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), us = (v) => num(Math.round(v / 10) / 100);
        const pct = (a, b) => Math.round((a / b - 1) * 100);
        const w = at("whole", 10000), r = at("random", 1000), z = at("none", 10000), s = at("whole", 3);
        const worst = (k) => Math.max(...["none", "whole", "random"].map((l) => at(l, 10000)[k]));
        return `<p>Ne traži memoriju, ne oslanja se na granicu iz zadatka, i ima najkraće najgore vreme od dva takva rešenja: na najsporijem ulazu, kad je cela lista od 10.000 čvorova krug, traje ${us(w.floyd)} µs, a Brentov postupak ${us(w.brent)} µs.</p>
        <ul><li><b>Zašto ne skup adresa:</b> heširanje svake adrese je skupo. Za 10.000 čvorova bez kruga ${x(z.hash_set, z.floyd)} puta sporije, uz oko 160 KB memorije.</li>
        <li><b>Zašto ne granica koraka:</b> radi koliko dozvoljava zadatak, a ne koliko je lista duga. Krug od tri čvora traje ${us(s.step_limit)} µs, ${x(s.step_limit, s.floyd)} puta duže. I tačno je samo dok važi granica od 10.000.</li>
        <li><b>Zašto ne Brent:</b> u najgorem slučaju je sporiji, a dva rešenja su inače blizu. Flojdov postupak je i kraći za proveru.</li>
        <li><b>Gde izabrano gubi:</b> Brent je brži kad kruga nema ili je na slučajnom mestu: za 1.000 čvorova sa krugom na slučajnom mestu ${us(r.brent)} prema ${us(r.floyd)} µs (${pct(r.floyd, r.brent)} %), za 10.000 bez kruga ${pct(z.floyd, z.brent)} %. Granica koraka je brža za najduže liste sa krugom: za 10.000 čvorova u krugu ${us(w.step_limit)} µs. Najgore vreme je ipak najmanje kod izabranog: ${us(worst("floyd"))} µs, prema ${us(worst("brent"))} µs kod Brenta.</li></ul>`;
      },
      article: [
        ["Četiri načina da se zna da je čvor već viđen", `
          <table><thead><tr><th>rešenje</th><th>kako zna</th><th>memorija</th></tr></thead><tbody>
          <tr><td>skup adresa</td><td>pamti svaki čvor</td><td>O(n)</td></tr>
          <tr><td>granica koraka</td><td>više koraka nego što čvorova sme da bude</td><td>O(1)</td></tr>
          <tr><td>spori i brzi</td><td>dva pokazivača se sretnu samo u krugu</td><td>O(1)</td></tr>
          <tr><td>Brent</td><td>zec se vrati na mesto gde kornjača čeka</td><td>O(1)</td></tr></tbody></table>`],
        ["Zašto Flojd, a ne Brent", `
          <p>Brent čita manje čvorova, i u većini merenja je brži za oko 10 %. Ali kad je cela lista krug, njegov zec mora da sačeka prozor koji je stepen dvojke i bar dug kao krug, pa za 300 čvorova napravi oko 800 koraka u jednom lancu. Flojd napravi oko 900 čitanja, ali u dva nezavisna lanca, koje procesor čita uporedo. Tu je Flojd brži, i to je baš najsporiji ulaz za oba.</p>
          <p>Pravilo izbora je: kad je složenost ista, odlučuje merenje. Ovde merenje ne daje jasnog pobednika na svim ulazima, pa je presudilo najgore vreme i jednostavnost.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Lista sa krugom u Rustu:</b> retka. U pravom programu krug se pravi kroz indekse u nizu ili kroz ${code("Weak")}, a ne kroz jake ${code("Rc")} veze.</li>
          <li><b>Niz prelaza, gde svaka vrednost vodi na sledeću</b> (preusmeravanja, roditelj u tabeli, generator brojeva): isti postupak, samo je „sledeći“ funkcija umesto polja ${code("next")}.</li>
          <li><b>Kad treba i spisak čvorova u krugu, ili poruka korisniku:</b> skup, jer odmah kaže i gde je krug.</li>
          <li><b>Kad je dovoljno odustati posle razumnog broja koraka:</b> granica, kao kod preusmeravanja u pregledaču.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Označavanje vrednosti.</b> Svaki pređeni čvor dobije vrednost van dozvoljenog opsega, pa se krug prepozna po oznaci. Kvari ulaz i ne može da ga vrati.</li>
          <li><b>Obrtanje liste.</b> Ko obrće listu sa krugom, vrati se na glavu. Menja ulaz, i mora da ga obrne nazad.</li>
          <li><b>Preusmeravanje na sebe.</b> Svaki pređeni čvor se veže sam za sebe; ako se stigne do čvora čiji je ${code("next")} on sam, krug postoji. I ovo kvari listu.</li>
          <li><b>Brzi sa tri koraka.</b> Razmak tada pada za dva u svakom krugu. Kad je krug paran, a razmak neparan, nikad ne postane nula, pa se pokazivači mimoilaze zauvek. Samo razlika brzina jedan garantuje susret.</li></ul>`],
      ],
    },
  });
})();
