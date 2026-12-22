// Reverse Linked List II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CW = 50, CH = 44, STEP = 84;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const arrows = (d) => (d.length ? code(d.join(" → ")) : "prazna lista");
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  /** Redni brojevi čvorova posle obrtanja dela od l do r (brojano od jedan). */
  const turned = (n, l, r) => [...range(0, l - 1), ...range(l - 1, r).reverse(), ...range(r, n)];
  const pick = (v, ids) => ids.map((i) => v[i]);

  // ---------- zajedničko crtanje ----------
  // Iza poslednjeg čvora je nacrtan i kraj liste, pa mesta ima jedno više.
  const X = (i, len) => (W - (len * STEP + CW)) / 2 + i * STEP;
  const mid = (i, len) => X(i, len) + CW / 2;
  const counter = (t) => mark.text("count", W / 2, 28, t, { anchor: "middle", cls: "label", size: 15 });
  const label = (key, y, t) => mark.text("l" + key, 14, y, t, { cls: "label", size: 14 });
  const spot = (key, i, len, y, t) => mark.text(key, mid(i, len), y, t, { anchor: "middle", cls: "strong", size: 15 });
  /**
   * Niz povezanih čvorova od mesta `at`. `ids` su redni brojevi u polaznoj listi, pa čvor zadržava ključ
   * i vidi se kako putuje. Svaki čvor crta vezu ka sledećem; poslednji ka None ako je `none`.
   */
  function chain(v, ids, at, y, state = () => "idle", { none = false } = {}) {
    const len = v.length, m = [];
    ids.forEach((n, i) => {
      m.push(mark.cell("a" + n, X(at + i, len), y, CW, CH, v[n], { size: String(v[n]).length > 3 ? 15 : 19, state: state(n) }));
      if (i + 1 < ids.length || none) m.push(mark.link("al" + n, X(at + i, len) + CW + 4, y + CH / 2, X(at + i + 1, len) - 5, y + CH / 2, { arrow: true }));
    });
    if (none) m.push(mark.cell(`none${y}`, X(at + ids.length, len), y + 6, CW, CH - 12, "None", { size: 13, state: "ghost" }));
    return m;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 220, fromLeft: true,
    lead: "Data je povezana lista i dva mesta, <code>left</code> i <code>right</code>. Obrni samo čvorove između njih, uključujući i njih. Sve ispred i iza toga ostaje kako jeste.",
    frames({ v, l, r }) {
      const n = v.length, out = pick(v, turned(n, l, r)), part = v.slice(l - 1, r), f = [];
      f.push({ order: range(0, n), say: `Lista je ${arrows(v)}. Mesta se broje <b>od jedan</b>, pa je na mestu 1 čvor ${v[0]}.` });
      f.push({ order: range(0, n), on: true, say: `Deo koji se obrće ide od mesta ${l} do mesta ${r}: ${arrows(part)}. ${l === r ? "To je samo jedan čvor, a jedan čvor obrnut je isti taj čvor." : `To je ${nodes(part.length)}.`}` });
      f.push({ order: turned(n, l, r), on: true, answer: out, say: `Rezultat je ${arrows(out)}. ${l === r ? "Ništa se nije promenilo." : `${l === 1 ? "Deo počinje od prvog čvora, pa se promenio i sam početak liste" : `Iza čvora ${v[l - 2]} sada stoji ${v[r - 1]}`}${r === n ? ", a novi poslednji čvor je " + v[l - 1] : `, a iza čvora ${v[l - 1]} stoji ${v[r]}`}.`}` });
      return f;
    },
    draw(f, { v, l, r }) {
      const n = v.length, m = [counter(`left = ${l}, right = ${r}`), ...chain(v, f.order, 0, 90, (i) => (f.on && i >= l - 1 && i < r ? (f.answer ? "found" : "active") : "idle"), { none: true })];
      range(0, n).forEach((i) => m.push(mark.text("p" + i, mid(i, n), 160, i + 1, { anchor: "middle", cls: i === l - 1 || i === r - 1 ? "strong" : "label", size: 15 })));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Iz reda ljudi izdvoj grupu koja stoji zajedno, okreni je naopako, i vrati na isto mesto. Ostali se ne pomeraju, ali dva para ljudi dobijaju nove susede: na početku i na kraju grupe.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>1 → 2 → 3 → 4 → 5,  left = 2, right = 4   ->  1 → 4 → 3 → 2 → 5
5,                  left = 1, right = 1   ->  5</pre>`],
      ["Šta se zapravo menja", `
        <p>Unutar dela se okreće svaka strelica. Uz to se menjaju još dve veze, i baš se one najčešće zaborave:</p>
        <ul><li>veza koja <b>ulazi</b> u deo: čvor ispred dela sada treba da pokazuje na bivši poslednji čvor dela;</li>
        <li>veza koja <b>izlazi</b> iz dela: bivši prvi čvor dela sada treba da pokazuje na ono što je iza.</li></ul>`],
      ["Zamke", `
        <ul><li><b>left = 1.</b> Ispred dela nema čvora, pa se menja sam početak liste. Ko traži „prethodnika“ mora da izmisli čvor pre prvog, ili da radi sa mestima umesto sa čvorovima.</li>
        <li><b>right = n.</b> Iza dela nema ničega. Bivši prvi čvor dela postaje kraj liste.</li>
        <li><b>left = right.</b> Nema šta da se obrne, i ništa ne sme da se pokvari.</li>
        <li><b>Brojanje od jedan.</b> Do mesta left se ide left − 1 koraka, a deo ima right − left + 1 čvorova. Greška za jedan se vidi tek u rezultatu.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 1 do 500, pa lista nikad nije prazna.</li>
        <li>Vrednosti su od −500 do 500 i smeju da se ponavljaju.</li>
        <li>Uvek je 1 ≤ left ≤ right ≤ n, pa hod do tih mesta ne može da ispadne iz liste.</li></ul>
        <p>Uz zadatak stoji i dodatno pitanje: može li u jednom prolazu? Odgovor je uz četvrto rešenje.</p>`],
    ],
  };

  // ---------- 1. zamena vrednosti ----------
  const swap = {
    id: "zamena_vrednosti", tab: "1. Zamena vrednosti", name: "Zamena vrednosti", file: "value_swap", title: "Čvorovi stoje, brojevi se menjaju", height: 270, fromLeft: true,
    time: "O(n)", space: "O(n)",
    lead: "Ako se gledaju samo brojevi, čvorove ne treba ni dirati. Zapamti se gde stoje vrednosti iz dela, pa prva menja mesto sa poslednjom, druga sa pretposlednjom i tako do sredine.",
    pro: "Nijedna veza se ne menja, pa lista ne može da se prekine", con: "Traži niz adresa, i ne važi ako neko drugi pamti same čvorove",
    why: [["Prednost", "Nema posebnih slučajeva za početak i kraj liste, jer se početak nikad ne menja."], ["Mana", "Premešta podatke umesto čvorova. Sa velikim podatkom u čvoru to je skupo."]],
    frames({ v, l, r }) {
      const f = [], now = [...v];
      let held = 0;
      const snap = (o) => f.push({ now: [...now], held, ...o });
      snap({ hl: ["let mut spots: Vec<&mut i32> = Vec::new();"], say: `U niz ${code("spots")} će ući adrese vrednosti iz dela. Lista se čita samo unapred, a za zamenu treba stići i do kraja dela, pa unazad. Niz to omogućava.` });
      for (let i = 1; i <= r; i++) {
        held = Math.max(0, i - l + 1);
        snap({ at: i - 1, hl: i < l ? ["rest = node.next.as_deref_mut();"] : ["spots.push(&mut node.val);"], say: i < l ? `Mesto ${i} je ispred dela, pa se čvor ${v[i - 1]} samo preskače.` : i === l ? `Mesto ${i} je početak dela. Pamti se adresa vrednosti ${v[i - 1]}, a ne njena kopija: kroz nju će moći i da se piše.` : `I vrednost ${v[i - 1]} je u delu.${i === r ? " Ovo je poslednja, pa čvorovi iza nje nisu ni pogledani." : ""}` });
      }
      for (let a = l - 1, b = r - 1; a < b; a++, b--) {
        [now[a], now[b]] = [now[b], now[a]];
        snap({ a, b, hl: ["std::mem::swap(*first, *last);"], say: a === l - 1 ? `Prva i poslednja vrednost menjaju mesta: ${v[b]} je sada na mestu ${a + 1}, a ${v[a]} na mestu ${b + 1}. Strelice nisu dirane.` : `Sledeći par ka sredini: ${v[b]} i ${v[a]}.` });
      }
      const odd = (r - l + 1) % 2;
      snap({ done: true, answer: [...now], hl: ["while let [first, inner @ .., last] = middle {"], say: `${odd ? `Ostala je jedna vrednost, ${v[(l + r) / 2 - 1]}, u samoj sredini. Nema sa kim da se zameni, pa šablon ne odgovara i petlja staje.` : "Parova više nema, pa petlja staje."} Rezultat je ${arrows(now)}.` });
      return f;
    },
    draw(f, { v, l, r }) {
      const n = v.length, inside = (i) => i >= l - 1 && i < r;
      const look = (i) => (f.done ? (inside(i) ? "found" : "idle") : i === f.a || i === f.b ? "found" : i === f.at ? "active" : inside(i) && i < l - 1 + f.held ? "seen" : "idle");
      const m = [counter(f.done ? "gotovo" : f.a != null ? "2. zameni sa krajeva ka sredini" : "1. zapamti gde su vrednosti"), ...chain(f.now, range(0, n), 0, 110, look, { none: true })];
      if (f.a != null) m.push(mark.arc("swap", mid(f.a, n), mid(f.b, n), 104, {}));
      m.push(label("s", 206, "spots"));
      range(0, f.held).forEach((i) => m.push(mark.cell("s" + i, X(l - 1 + i, n) + 6, 212, CW - 12, 30, i, { size: 14, state: l - 1 + i === f.a || l - 1 + i === f.b ? "found" : "seen" })));
      return m;
    },
    article: [
      ["Ideja", `
        <p>LeetCode poredi samo vrednosti rezultata, redom. Da li je obrnut redosled nastao premeštanjem čvorova ili premeštanjem brojeva, spolja se ne vidi. Zato je dovoljno uraditi ono što bi se radilo u nizu: zameniti krajeve i ići ka sredini.</p>
        <p>Prepreka je samo to što lista nema put unazad. Niz ${code("spots")} pamti adrese svih vrednosti iz dela, pa se do svake dolazi odmah. To su ${concept("dva-pokazivaca", "dva pokazivača")} koja se kreću jedan ka drugom.</p>`],
      ["Zašto je tačno", `
        <p>Vrednost na i-tom mestu od početka dela i ona na i-tom od kraja zamene se tačno jednom. To je upravo definicija obrtanja. Kad je broj vrednosti neparan, srednja ostaje gde jeste, a tako i treba. Van dela se ništa ne piše.</p>`],
      ["Šta se ovim ne dobija", `
        <p>Na razgovoru za posao uz ovaj zadatak često stoji i uslov „ne menjaj vrednosti, samo veze“. Razlozi su praktični. U pravom programu čvor može da nosi veliki zapis, pa je premeštanje skupo. Može i da postoji neko ko pamti adresu jednog čvora, i onda bi mu se podatak promenio iza leđa. LeetCode tekst ovog zadatka taj uslov ne postavlja, pa je rešenje ispravno.</p>
        <p>Razlika se vidi u testu ${code("who_moves_nodes")} u fajlu ${code("lib.rs")}: samo ovde vrednosti promene adresu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Prolazi se do mesta right, a zatim se radi pola dela zamena. Za 500 čvorova i celu listu to je 500 koraka i 250 zamena.</p>
        <p><b>Memorija, O(n).</b> Osam bajtova po vrednosti iz dela, dakle najviše 4.000 bajtova, i nekoliko ponovnih zauzimanja dok niz raste.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Vec&lt;&amp;mut i32&gt;")} je niz promenljivih referenci. Kompajler ga dozvoljava zato što svaka pokazuje na drugi čvor. Da smo pokušali da istu vrednost stavimo dvaput, kod se ne bi preveo.</li>
        <li>${code("node.val")} i ${code("node.next")} su različita polja, pa smeju da budu pozajmljena istovremeno. Zato jedna ide u niz, a druga vodi dalje.</li>
        <li>Šablon ${code("[first, inner @ .., last]")} odjednom skida oba kraja i vraća ono između. Ne treba ni račun sa indeksima, ni provera da li su se mimoišli. Vidi ${concept("sabloni-isecaka", "Šabloni isečaka")}.</li>
        <li>${code("swap(*first, *last)")} menja sadržaj na dve adrese. Vidi ${concept("mem-swap", "mem::swap")}.</li></ul>`],
    ],
  };

  // ---------- 2. stek ----------
  const stack = {
    id: "stek", tab: "2. Stek", name: "Stek", file: "stack", title: "Ko je poslednji ušao, prvi izlazi", height: 320, fromLeft: true,
    time: "O(n)", space: "O(n)",
    lead: "Čvorovi iz dela se skidaju i ređaju na stek. Sa vrha silaze obrnutim redom, i tako se vraćaju u listu.",
    pro: "Obrtanje radi sam stek, i veze se prave samo unapred", con: "Zauzima memoriju za ceo deo, a čvorovi je već imaju u sebi",
    why: [["Prednost", "Lako se proverava: ulaze redom, izlaze obrnuto."], ["Mana", "Veza između čvorova je i sama stek, pa je drugi suvišan."]],
    frames({ v, l, r }) {
      const n = v.length, f = [], order = turned(n, l, r);
      f.push({ pre: 0, whole: true, slot: 0, hl: ["let mut slot = &mut head;"], say: `${code("slot")} nije čvor, nego <b>mesto</b> u kom čvor stoji. Na početku je to ${code("head")}. ${l === 1 ? "Deo počinje od prvog čvora, pa se slot ne pomera." : `Treba ga pomeriti ${l - 1} ${plural(l - 1, "put", "puta", "puta")}.`}` });
      for (let i = 1; i < l; i++) f.push({ whole: true, slot: i, hl: ["slot = &mut slot.as_mut().unwrap().next;"], say: `${code("slot")} je sada polje ${code("next")} čvora ${v[i - 1]}.${i === l - 1 ? ` Tu stoji ${v[i]}, prvi iz dela.` : ""}` });
      f.push({ kept: l - 1, rest: l - 1, stack: 0, slot: l - 1, hl: ["let mut rest = slot.take();"], say: `${code("take")} odnese sve od čvora ${v[l - 1]} nadalje, a u listi ostaje prazno mesto. Njega na kraju treba popuniti.` });
      for (let i = l; i <= r; i++) f.push({ kept: l - 1, rest: i, stack: i - l + 1, slot: l - 1, now: i - 1, hl: ["stack.push(node);"], say: i === l ? `${v[i - 1]} se skine sa ostatka i ode na stek. Pre toga mu je ${code("next")} ispražnjen, pa ne vuče nikoga za sobom.` : i === r ? `${v[i - 1]} je poslednji iz dela i sada je na vrhu steka. ${r < n ? `U ostatku je prvi ${v[r]}, i on se više ne dira.` : "U ostatku nema više nikoga."}` : `${v[i - 1]} ide na vrh, iznad čvora ${v[i - 2]}.` });
      const size = r - l + 1;
      for (let i = 1; i <= size; i++) f.push({ kept: l - 1 + i, rest: r, stack: size - i, slot: l - 1 + i, now: order[l - 2 + i], hl: ["slot = &mut slot.insert(node).next;"], say: i === 1 ? `Sa vrha silazi ${v[r - 1]} i staje u prazno mesto${l > 1 ? `, iza čvora ${v[l - 2]}` : ", na sam početak liste"}. ${code("insert")} vrati referencu na njega, pa je novo prazno mesto njegovo polje ${code("next")}.` : `Iza njega staje ${v[order[l - 2 + i]]}.${i === size ? " Stek je prazan." : ""}` });
      const out = pick(v, order);
      f.push({ done: true, answer: out, hl: ["*slot = rest;"], say: `U poslednje prazno mesto upisuje se ostatak${r < n ? `, koji počinje čvorom ${v[r]}` : ", koji je prazan, pa je tu i kraj liste"}. Rezultat je ${arrows(out)}.` });
      return f;
    },
    draw(f, { v, l, r }) {
      const n = v.length, order = turned(n, l, r), inside = (i) => i >= l - 1 && i < r;
      if (f.done) return [counter("gotovo"), ...chain(v, order, 0, 90, (i) => (inside(i) ? "found" : "idle"), { none: true })];
      const m = [counter(f.whole ? "1. nađi početak dela" : f.kept >= l ? "3. vraćaj sa vrha steka" : "2. skini deo na stek"), spot("slot", f.slot, n, 78, "slot")];
      if (f.whole) return [...m, ...chain(v, range(0, n), 0, 90, () => "idle", { none: true })];
      m.push(...chain(v, order.slice(0, f.kept), 0, 90, (i) => (i === f.now ? "found" : inside(i) ? "found" : "idle")), label("r", 182, "rest"), label("s", 262, "stack"));
      m.push(...chain(v, range(f.rest, n), f.rest, 160, () => "idle", { none: true }));
      range(l - 1, l - 1 + f.stack).forEach((i) => m.push(mark.cell("a" + i, X(i, n), 240, CW, CH, v[i], { size: String(v[i]).length > 3 ? 15 : 19, state: i === l - 2 + f.stack ? "active" : "seen" })));
      if (f.stack) m.push(spot("top", l - 2 + f.stack, n, 304, "vrh"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>${concept("stek", "Stek")} obrće redosled sam od sebe: ko prvi uđe, izlazi poslednji. Dovoljno je dakle da kroz njega prođu svi čvorovi iz dela, i samo oni.</p>
        <p>Isti postupak, ali za svaku grupu od k čvorova, radi <a href="../leetcode_0025_reverse_k_group/index.html#stek">Reverse Nodes in k-Group</a>. Ovde je grupa jedna, i nije na početku.</p>`],
      ["Zašto je tačno", `
        <p>Lista je u tri dela: ono ispred, deo i ostatak. Ono ispred se nikad ne otkači. Deo prođe kroz stek i vrati se obrnut. Ostatak čeka sa strane, u svom redosledu, i zakači se na kraju. Svaki čvor je u svakom trenutku na tačno jednom od ta tri mesta, pa nijedan ne može ni da se izgubi ni da se pojavi dvaput.</p>`],
      ["Mesto umesto prethodnika", `
        <p>U mnogim jezicima se pamti čvor ispred dela, pa se onda posebno rešava slučaj kad njega nema. Ovde se pamti <b>mesto</b>: promenljiva u kojoj čvor stoji. Za left = 1 je to ${code("head")}, a inače polje ${code("next")} nekog čvora. Oba su istog tipa, ${code("Option&lt;Box&lt;ListNode&gt;&gt;")}, pa je kod isti i posebnog slučaja nema. To je opisano na stranici ${concept("mut-option", "&mut Option")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Najviše n koraka do kraja dela, i još toliko vraćanja sa steka. Za 500 čvorova i celu listu to je 1.000 koraka.</p>
        <p><b>Memorija, O(n).</b> Na steku je po jedna adresa za svaki čvor iz dela, najviše 4.000 bajtova.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Na steku su sami čvorovi, tačnije njihove adrese u ${code("Box")}. Vrednosti se ne kopiraju.</li>
        <li>Veličina steka se zna unapred, pa ${concept("with-capacity", "with_capacity")} zauzme memoriju jednom.</li>
        <li>${concept("option-insert", "insert")} upiše vrednost i odmah vrati promenljivu referencu na nju. Bez njega bi trebalo prvo upisati, pa kroz ${code("as_mut().unwrap()")} ponovo otvoriti isto mesto.</li>
        <li>${code("rest.unwrap()")} ne može da prekine program, jer zadatak garantuje right ≤ n.</li></ul>`],
    ],
  };

  // ---------- 3. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "3. Rekurzija", name: "Rekurzija", file: "recursive", title: "Prvo svi iza mene, pa onda ja", height: 290, fromLeft: true,
    time: "O(n)", space: "O(n)",
    lead: "Dok deo ne počne, čvor samo prepušta posao kraćoj listi. U delu svaki čvor sačeka da se svi iza njega poređaju, pa stane iza njih.",
    pro: "Pomeranje do početka dela je ista funkcija sa manjim brojevima", con: "Poziv po čvoru, i kad se obrću samo dva čvora na kraju liste",
    why: [["Prednost", "Pitanje „obrni od 3 do 5“ postaje „obrni od 2 do 4 u listi bez prvog čvora“."], ["Mana", "Svaki čvor do kraja dela drži jedan otvoren poziv."]],
    frames({ v, l, r }) {
      const n = v.length, f = [], order = turned(n, l, r);
      for (let i = 1; i < l; i++) f.push({ held: i, calls: i, hl: ["node.next = walk(node.next.take(), left - 1, right - 1);"], say: i === 1 ? `left je ${l}, pa prvi čvor, ${v[0]}, zadržava mesto. Za listu bez njega pitanje je isto, samo sa manjim brojevima: od ${l - 1} do ${r - 1}. Poziv čeka odgovor i za to vreme drži čvor.` : `I ${v[i - 1]} je ispred dela. Sledeće pitanje je od ${l - i} do ${r - i}.` });
      f.push({ held: l - 1, calls: l - 1, hl: ["turn(list, right, &mut result);"], say: `left je sada 1: deo počinje ovde. Obrtanje prvih ${nodes(r - l + 1)} preuzima funkcija ${code("turn")}, a rezultat će se graditi u promenljivoj ${code("result")}.` });
      for (let i = l; i <= r; i++) f.push({ held: i, calls: i, hl: ["let end = turn(node.next.take(), count - 1, slot);"], say: i === l ? `${v[i - 1]} će u rezultatu biti poslednji iz dela, pa mora da sačeka sve ostale. Ostaje u rukama ovog poziva, a sledeći poziv dobija ostatak.` : i === r ? `Čeka i ${v[i - 1]}. On je poslednji iz dela, pa sledeći poziv neće imati šta da obrne.` : `I ${v[i - 1]} čeka.` });
      f.push({ held: r, calls: r + 1, built: 0, low: l - 1, hl: ["*slot = list;"], say: `Brojač je stigao do nule. Sve što je preostalo${r < n ? `, dakle ${arrows(v.slice(r))},` : ", a ovde je to prazna lista,"} upisuje se u ${code("result")} bez izmene. Poziv vraća mesto ispred toga: tu treba da stane sledeći čvor.` });
      for (let i = 1; i <= r - l + 1; i++) { const id = r - i; f.push({ held: id, calls: id, built: i, low: l - 1, now: id, hl: ["node.next = end.take();", "&mut end.insert(node).next"], say: i === 1 ? `Pozivi se sada vraćaju, od poslednjeg ka prvom. ${v[id]} preuzme ostatak iza sebe i stane na njegovo mesto. Vraća se mesto odmah iza njega.` : `${v[id]} staje iza čvora ${v[id + 1]}, a ispred ostatka.${i === r - l + 1 ? " Deo je gotov." : ""}` }); }
      for (let i = l - 1; i >= 1; i--) f.push({ held: i - 1, calls: i - 1, built: r - l + 1, low: i - 1, now: i - 1, hl: ["return Some(node);"], say: i === l - 1 ? `Vraćaju se i pozivi od pre dela. ${v[i - 1]} dobija sređenu listu iza sebe.` : `Isto i ${v[i - 1]}.` });
      const out = pick(v, order);
      f.push({ held: 0, calls: 0, built: r - l + 1, low: 0, done: true, answer: out, hl: ["walk(head, left, right)"], say: `Nijedan poziv više ne čeka. Rezultat je ${arrows(out)}.` });
      return f;
    },
    draw(f, { v, l, r }) {
      const n = v.length, inside = (i) => i >= l - 1 && i < r;
      const m = [counter(f.done ? "gotovo" : `otvorenih poziva: ${f.calls}`)];
      if (f.held || f.built == null) m.push(label("1", 60, "čvorovi u rukama poziva"));
      range(0, f.held).forEach((i) => m.push(mark.cell("a" + i, X(i, n), 76, CW, CH, v[i], { size: String(v[i]).length > 3 ? 15 : 19, state: inside(i) ? "active" : "seen" })));
      if (f.built == null) return [...m, ...chain(v, range(f.held, n), f.held, 76, () => "idle", { none: true })];
      const ids = [...range(f.low, l - 1), ...range(r - f.built, r).reverse(), ...range(r, n)];
      return [...m, label("2", 180, "result"), ...chain(v, ids, f.low, 196, (i) => (i === f.now || (f.done && inside(i)) ? "found" : inside(i) ? "seen" : "idle"), { none: true })];
    },
    article: [
      ["Ideja", `
        <p>Rešenje ima dve male funkcije. ${code("walk")} rešava deo zadatka pre početka obrtanja: prvi čvor ostaje prvi, a za ostatak liste važi isto pitanje sa brojevima manjim za jedan. Kad left postane 1, posao preuzima ${code("turn")}, koja obrće prvih ${code("count")} čvorova.</p>`],
      ["Kako radi turn", `
        <p>Da bi se obrnulo ${code("count")} čvorova, prvi treba da stane iza svih ostalih. Zato se prvo, istom funkcijom, obrne ostalih ${code("count − 1")}. Ona vrati <b>mesto</b> na kom se završava obrnuti deo, a počinje ostatak. Tu se prvi čvor umetne.</p>
        <pre>turn(1 2 3 | 9, 3)
  turn(2 3 | 9, 2)
    turn(3 | 9, 1)
      turn(9, 0)      ->  | 9
    umetni 3          ->  3 | 9
  umetni 2            ->  3 2 | 9
umetni 1              ->  3 2 1 | 9</pre>`],
      ["Zašto je tačno", `
        <p>Dokaz ide po broju čvorova. Za nula čvorova u rezultat ulazi ceo ostatak, i mesto ispred njega je traženo. Ako je za ${code("count − 1")} tačno, onda su svi iza prvog čvora već obrnuti, i prvi staje tačno između njih i ostatka. To je obrnut redosled za ${code("count")} čvorova.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Po jedan poziv za svaki čvor do mesta right, i još jedan.</p>
        <p><b>Memorija, O(n).</b> Svi ti pozivi su otvoreni istovremeno. Za najviše 500 čvorova to je bezbedno. Za listu od milion čvorova program bi ostao bez steka i prekinuo rad.</p>
        <p>Za razliku od steka iz prethodnog rešenja, ovde se plaća i hod do početka dela. Zato najviše gubi kad se obrće mali deo daleko od početka.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("turn")} prima ${code("&mut List")} i vraća ${code("&mut List")}. Vraćena referenca pokazuje unutar liste koja je stigla kao parametar, pa važi koliko i ona. Kompajler to zaključuje sam, jer je referenca među parametrima samo jedna. Vidi ${concept("zivotni-vek", "Životni vek")}.</li>
        <li>Redosled ${code("end.take()")} pa ${code("end.insert(node)")} je obavezan: ostatak prvo mora da pređe u čvor, pa tek onda čvor na njegovo mesto.</li>
        <li>${code("list?")} u funkciji ${code("walk")} vraća praznu listu ako čvorova nestane. Po uslovu zadatka se to ne događa, ali je kraće od ${code("unwrap")}. Vidi ${concept("operator-upitnik", "Operator ?")}.</li></ul>`],
    ],
  };

  // ---------- 4. isecanje ----------
  const cut = {
    id: "isecanje", tab: "4. Iseci i vrati", name: "Iseci i vrati", file: "in_place", best: true, technique: ["Reversing a linked list", "In-place modification"], title: "Iseci deo, okreni mu strelice, vrati ga", height: 330, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Lista se preseče ispred dela. Čvorovi iz dela se jedan po jedan slažu jedan ispred drugog, pa se tako obrnu. Zatim se vrate na isto mesto, a iza njih ostatak.",
    pro: "Ne zauzima ništa: redosled pamte same veze", con: "Kroz deo se prođe dvaput: jednom pri obrtanju, jednom do njegovog kraja",
    why: [["Prednost", "Početak liste, kraj liste i deo od jednog čvora prolaze kroz isti kod."], ["Zamka", "Ostatak liste mora da se sačuva pre nego što se okrene strelica."]],
    frames({ v, l, r }) {
      const n = v.length, f = [], size = r - l + 1;
      f.push({ step: 1, slot: 0, hl: ["let mut slot = &mut head;"], say: `${code("slot")} je <b>mesto</b> u kom stoji čvor, a ne sam čvor. Kreće od ${code("head")}. ${l === 1 ? "Deo počinje od prvog čvora, pa je ovo već pravo mesto, i poseban slučaj nije potreban." : `Do početka dela ima ${l - 1} ${plural(l - 1, "korak", "koraka", "koraka")}.`}` });
      for (let i = 1; i < l; i++) f.push({ step: 1, slot: i, hl: ["slot = &mut slot.as_mut().unwrap().next; // ka početku dela"], say: `${code("slot")} je sada polje ${code("next")} čvora ${v[i - 1]}.${i === l - 1 ? " Tu se seče." : ""}` });
      f.push({ step: 2, moved: 0, hl: ["let mut rest = slot.take();"], say: `Rez. Sve od čvora ${v[l - 1]} nadalje prelazi u ${code("rest")}, a na mestu ${code("slot")} ostaje rupa. Ona čeka obrnuti deo.` });
      for (let i = 1; i <= size; i++) { const id = l - 2 + i; f.push({ step: 2, moved: i, now: id, hl: ["rest = node.next.take();", "node.next = done;", "done = Some(node);"], say: i === 1 ? `${v[id]} se skine sa ostatka. Pre nego što mu se strelica okrene, ono iza njega je sačuvano u ${code("rest")}. Ispred njega još nema nikoga, pa pokazuje na ${code("None")}.` : `${v[id]} staje ispred čvora ${v[id - 1]}: strelica između njih je okrenuta.${i === size ? ` Ovo je bio poslednji iz dela, pa petlja staje. ${r < n ? `U ostatku je prvi ${v[r]}.` : "Ostatak je prazan."}` : ""}` }); }
      f.push({ step: 3, slot: l - 1, hl: ["*slot = done;"], say: `Rupa se popuni: ${l > 1 ? `iza čvora ${v[l - 2]} dolazi ${v[r - 1]}` : `početak liste je sada ${v[r - 1]}`}. Ulazna veza je gotova. Ostaje izlazna, od kraja dela do ostatka.` });
      for (let i = 1; i <= size; i++) f.push({ step: 3, slot: l - 1 + i, hl: ["slot = &mut slot.as_mut().unwrap().next; // ka kraju dela"], say: i === 1 && i < size ? `${code("slot")} nastavlja kroz obrnuti deo i prelazi iza čvora ${v[r - 1]}. Ti čvorovi su upravo menjani, pa su u keš memoriji i hod je brz.` : `${code("slot")} je iza čvora ${v[r - i]}.${i === size ? " To je čvor koji je pre obrtanja bio prvi u delu, a sada je poslednji." : ""}` });
      const out = pick(v, turned(n, l, r));
      f.push({ step: 4, answer: out, hl: ["*slot = rest;"], say: `Tu se prikači ostatak${r < n ? `: ${v[l - 1]} → ${v[r]}` : ", koji je prazan, pa je to i kraj liste"}. Rezultat je ${arrows(out)}.` });
      return f;
    },
    draw(f, { v, l, r }) {
      const n = v.length, inside = (i) => i >= l - 1 && i < r, order = turned(n, l, r);
      const m = [counter(["", "1. nađi početak dela", "2. iseci deo i okreni strelice", "3. vrati deo i nađi mu kraj", "gotovo"][f.step])];
      if (f.step === 4) return [...m, ...chain(v, order, 0, 80, (i) => (inside(i) ? "found" : "idle"), { none: true })];
      m.push(spot("slot", f.slot ?? l - 1, n, 68, "slot"), label("h", 68, "head"));
      if (f.step === 1) return [...m, ...chain(v, range(0, n), 0, 80, () => "idle", { none: true })];
      m.push(label("p", 152, "rest"));
      if (f.step === 3) return [...m, ...chain(v, order.slice(0, r), 0, 80, (i) => (inside(i) ? "found" : "idle")), ...chain(v, range(r, n), r, 164, () => "idle", { none: true })];
      m.push(...chain(v, range(0, l - 1), 0, 80), label("d", 248, "done"));
      m.push(...chain(v, range(l - 1 + f.moved, n), l - 1 + f.moved, 164, (i) => (inside(i) ? "active" : "idle"), { none: true }));
      return [...m, ...chain(v, range(l - 1, l - 1 + f.moved).reverse(), r - f.moved, 260, (i) => (i === f.now ? "found" : "seen"), { none: true })];
    },
    article: [
      ["Ideja", `
        <p>Obrtanje cele liste je poznat postupak: skidaj čvor po čvor sa početka i stavljaj ga ispred već skinutih. Ovaj zadatak se svede na njega ako se deo prvo odvoji od onoga ispred. Zato rešenje ima tri koraka: rez, obrtanje tačno ${code("right − left + 1")} čvorova, i vraćanje na staro mesto.</p>
        <p>Osnovni postupak je na stranici ${concept("obrtanje-povezane-liste", "Obrtanje povezane liste")}.</p>`],
      ["Dve granične veze", `
        <p>Pri obrtanju se same od sebe srede sve veze unutar dela. Ostaju dve na granicama:</p>
        <pre>ispred → [ 8 → 1 → 5 → 2 ] → ostatak
       ^ ulazna             ^ izlazna</pre>
        <p>Ulazna je laka, jer ${code("slot")} sve vreme stoji baš na tom mestu. Za izlaznu treba stići do kraja obrnutog dela. Isti ${code("slot")} zato nastavi kroz deo koji je upravo upisan, onoliko koraka koliko deo ima čvorova.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog kruga petlje važi: u ${code("done")} su skinuti čvorovi obrnutim redom, a u ${code("rest")} svi ostali polaznim redom. Na početku je to tačno, jer nijedan nije skinut. Posle ${code("right − left + 1")} krugova je u ${code("done")} ceo deo, a u ${code("rest")} tačno ono što je bilo iza njega. Poslednja dva upisa ih postave na njihova mesta.</p>`],
      ["Može li u jednom prolazu", `
        <p>To je dodatno pitanje uz zadatak. U drugim jezicima se prvi čvor dela zapamti u posebnoj promenljivoj, jer se zna da će on posle obrtanja biti poslednji. Tada do kraja dela ne treba hodati.</p>
        <p>Bezbedan Rust to ne dozvoljava. ${code("Box")} ima samo jednog vlasnika, a kad ispred zapamćenog čvora stane sledeći, vlasnik je on. Promenljiva referenca na isti čvor ne sme da postoji dok se vlasništvo seli. Moguće je sa sirovim pokazivačima i ${code("unsafe")}. Dobitak bi bio mali, jer drugi prolaz ide kroz čvorove koji su upravo menjani.</p>
        <p>Vredi i reći šta se uopšte broji. Ovde se čvorovi ispred dela pređu jednom, čvorovi u delu dvaput, a oni iza dela nijednom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Pređe se right čvorova, i još jednom onoliko koliko ih ima u delu. Za 500 čvorova i celu listu to je 1.000 koraka. Kad se obrću mesta od 1 do 4, bude ih samo 8, ma koliko lista bila duga.</p>
        <p><b>Memorija, O(1).</b> Nekoliko adresa.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("take")} u rezu radi dva posla: preuzme sve od tog mesta i ostavi ${code("None")}. Vidi ${concept("take", "take")}.</li>
        <li>${code("slot")} ostaje pozajmljen sve vreme dok traje obrtanje. To sme, jer ${code("rest")} i ${code("done")} više nisu deo iste liste: ${code("take")} ih je odvojio.</li>
        <li>${code("rest.unwrap()")} potroši ${code("rest")}, a već sledeći red mu vrati ostatak. Kad bi se prvo upisalo ${code("node.next = done")}, ostatak bi bio izgubljen.</li>
        <li>Upisi ${code("*slot = done")} i ${code("*slot = rest")} idu preko ${code("None")}, pa se pri njima ništa ne oslobađa.</li></ul>`],
    ],
  };

  LC.start({
    number: 92, title: "Reverse Linked List II", difficulty: "Srednje", url: "https://leetcode.com/problems/reverse-linked-list-ii/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: povezane liste su retke; za nizove postoji reverse nad isečkom",
      summary: "Obrni deo povezane liste između dva zadata mesta.",
      topics: ["Linked list"],
      techniques: ["Two pointers", "In-place modification", "Reversing a linked list", "Recursion"],
      structures: ["Linked list", "Stack", "Vec"],
      rust: ["&mut Option", "as_mut and as_ref", "let else", "mem::swap", "Option::insert", "Option<Box<T>>", "push and pop", "Slice patterns", "take", "while let", "with_capacity"],
    },
    input: {
      fields: [{ id: "v", label: "lista", size: 18 }, { id: "l", label: "left", size: 3 }, { id: "r", label: "right", size: 3 }],
      presets: [
        { label: "Deo u sredini", values: { v: "7, 2, 5, 1, 8, 4", l: "2", r: "5" } },
        { label: "LeetCode 1", values: { v: "1, 2, 3, 4, 5", l: "2", r: "4" } },
        { label: "LeetCode 2", values: { v: "5", l: "1", r: "1" } },
        { label: "Od prvog čvora", values: { v: "3, 9, 6, 1", l: "1", r: "3" } },
        { label: "Do poslednjeg", values: { v: "3, 9, 6, 1, 4", l: "3", r: "5" } },
        { label: "Cela lista", values: { v: "1, 2, 3, 4, 5, 6", l: "1", r: "6" } },
        { label: "left = right", values: { v: "8, 8, -500, 500", l: "3", r: "3" } },
      ],
      parse(q) {
        const v = q.v.split(/[\s,;[\]>→]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t) || Math.abs(+t) > 500) throw new Error(`lista: „${t}“ nije broj od −500 do 500.`); return +t; });
        if (!v.length) throw new Error("lista: treba bar jedan čvor.");
        if (v.length > 7) throw new Error("lista: za prikaz treba najviše 7 čvorova.");
        const [l, r] = [q.l, q.r].map((t) => (/^\d+$/.test(t.trim()) ? +t : NaN));
        if (!(l >= 1 && l <= r && r <= v.length)) throw new Error(`Mora da važi 1 ≤ left ≤ right ≤ ${v.length}.`);
        return { v, l, r };
      },
      random: (rnd) => {
        const n = 1 + Math.floor(rnd() * 7), v = Array.from({ length: n }, () => (rnd() < 0.1 ? (rnd() < 0.5 ? -500 : 500) : Math.floor(rnd() * 41) - 20));
        const l = 1 + Math.floor(rnd() * n);
        return { v, l, r: l + Math.floor(rnd() * (n - l + 1)) };
      },
      /** Nezavisno od scena: na mestu i unutar dela mora da stoji vrednost sa mesta l + r − i. */
      valid: ({ v, l, r }, ans) => ans.length === v.length && ans.every((x, at) => { const i = at + 1; return x === v[(i >= l && i <= r ? l + r - i : i) - 1]; }),
    },
    scenes: [task, swap, stack, recursive, cut],
    compare: {
      nLabel: "dužina liste", race: [4, 10, 30, 100, 300, 500],
      layouts: [["middle", "srednja polovina"], ["whole", "cela lista"], ["short", "četiri čvora bilo gde"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, da raspored čvorova u memoriji ne zavisi od prethodnog merenja. Pravljenje ulaza i oslobađanje rezultata se ne mere, a oslobađanje pomoćnog niza se meri. Zadatak dozvoljava najviše 500 čvorova; red sa 1.000 pokazuje kako vreme raste.",
      verdictTitle: "Izabrano: iseci i vrati",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), us = (v) => num(Math.round(v / 10) / 100);
        const names = { middle: "srednja polovina", whole: "cela lista", short: "četiri čvora" };
        const m = at("middle", 500), w = at("whole", 500), t = at("middle", 10), s = at("short", 500);
        const loses = Object.keys(names).flatMap((l) => bench[l].filter((r) => r.n <= 500).flatMap((r) => { const best = Math.min(r.value_swap, r.stack, r.recursive); return best < r.in_place * 0.97 ? [`${names[l]}, n = ${r.n} (${Math.round((1 - best / r.in_place) * 100)} %)`] : []; }));
        return `<p>Ima istu složenost kao ostala, ali jedino ne traži dodatnu memoriju, i na kratkim listama je ubedljivo najbrže. Za 500 čvorova, koliko zadatak najviše dozvoljava, i obrnutu srednju polovinu traje ${us(m.in_place)} µs.</p>
        <ul><li><b>Zašto ne zamena vrednosti:</b> za 10 čvorova je ${x(t.value_swap, t.in_place)} puta sporija, jer pravi niz. Na najdužim listama ta cena postane nevažna, pa su dva rešenja blizu: za celu listu od 500 čvorova ${us(w.value_swap)} prema ${us(w.in_place)} µs. Ona menja podatke umesto veza, pa radi samo dok niko drugi ne pamti čvorove.</li>
        <li><b>Zašto ne stek:</b> radi isti posao, i uz to puni i prazni niz. Za 500 čvorova traje ${x(m.stack, m.in_place)} puta duže.</li>
        <li><b>Zašto ne rekurzija:</b> otvara poziv za svaki čvor do kraja dela. Najviše gubi kad se obrću samo četiri čvora, jer plaća i hod do njih: za 500 čvorova ${x(s.recursive, s.in_place)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `drugo rešenje je brže za više od 3 % na ovim ulazima: ${loses.join("; ")}. Ta razlika se plaća dodatnom memorijom i time što se menjaju podaci, a ne veze.` : "ni na jednom merenom ulazu do 500 čvorova nije sporije od drugih za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Četiri načina da se zapamti redosled", `
          <p>Lista se čita samo unapred, a za obrtanje treba nekako ići i unazad. Rešenja se razlikuju po tome gde pamte put nazad:</p>
          <table><thead><tr><th>rešenje</th><th>put nazad pamti</th><th>šta se menja</th></tr></thead><tbody>
          <tr><td>zamena vrednosti</td><td>niz adresa</td><td>brojevi u čvorovima</td></tr>
          <tr><td>stek</td><td>niz čvorova</td><td>veze</td></tr>
          <tr><td>rekurzija</td><td>otvoreni pozivi</td><td>veze</td></tr>
          <tr><td>iseci i vrati</td><td>sami čvorovi, kroz okrenute veze</td><td>veze</td></tr></tbody></table>
          <p>Poslednje ne treba dodatnu memoriju baš zato što polje ${code("next")}, koje ionako postoji, iskoristi za pamćenje.</p>`],
        ["Zašto je zamena vrednosti brza na dugim listama", `
          <p>Ona kroz listu prođe jednom, a zatim radi po nizu adresa. Procesor unapred zna koja adresa iz niza sledi, pa može da započne nekoliko zamena odjednom. Kod obrtanja veza svaki sledeći korak zavisi od prethodnog: dok se ne pročita ${code("next")}, ne zna se gde je sledeći čvor. Na kratkim listama tu prednost pojede zauzimanje memorije.</p>`],
        ["Veza sa drugim zadacima", `
          <ul><li><a href="../leetcode_0025_reverse_k_group/index.html#u_mestu">Reverse Nodes in k-Group</a> obrće više delova zaredom, a ovde je deo jedan. Ko ima ovo rešenje, dobija ono tako što ga ponavlja dok ima punih grupa.</li>
          <li><a href="../leetcode_0061_rotate_list/index.html#jedan_rez">Rotate List</a> isto seče listu na zadatom mestu pomoću ${code("take")}, ali delove samo zameni, pa se nijedna strelica ne okreće.</li></ul>`],
        ["Kada koje rešenje", `
          <ul><li><b>Lista je u tvom vlasništvu i sme da se menja:</b> iseci i vrati.</li>
          <li><b>Podatak u čvoru je mali, a veze ne smeju da se diraju:</b> zamena vrednosti.</li>
          <li><b>Podaci su u nizu:</b> ${code("v[left - 1..right].reverse()")}, jedan red. Vidi ${concept("swap-i-reverse", "swap i reverse")}.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Prebacivanje čvor po čvor na početak dela.</b> Uobičajeno rešenje u jednom prolazu u drugim jezicima. Traži dva pokazivača koji menjaju istu listu, pa u Rustu traži ${code("unsafe")}. Broj okrenutih strelica je isti.</li>
          <li><b>Obrtanje koje kreće od ostatka.</b> Lista se preseče i iza dela, pa se čvorovi slažu ispred ostatka umesto ispred praznog. Izlazna veza tada nastane sama. Kraj dela ipak treba naći pre obrtanja, pa je broj koraka isti. Probano je, i na dugim listama je bilo nešto sporije. Taj oblik je objašnjen na stranici ${concept("obrtanje-povezane-liste", "Obrtanje povezane liste")}.</li>
          <li><b>Čuvar na početku liste.</b> Dodatni čvor ispred prvog uklanja poseban slučaj left = 1. Ovde ga uklanja već to što ${code("slot")} pokazuje na mesto, pa čuvar ne bi doneo ništa.</li>
          <li><b>Svi čvorovi u niz, pa obrni isečak.</b> Ista ideja kao stek, samo što u niz idu i čvorovi koji se ne menjaju, i zatim se ponovo prave sve veze.</li>
          <li><b>Nova lista od kopiranih vrednosti.</b> Zauzima memoriju za svaki čvor posebno, a stari se odmah zatim oslobađaju.</li></ul>`],
      ],
    },
  });
})();
