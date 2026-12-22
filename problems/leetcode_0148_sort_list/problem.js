// Sort List: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CW = 48, CH = 42, STEP = 72, X0 = 96, GAP = 12;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const arrows = (d) => (d.length ? code(d.join(" → ")) : "prazna lista");
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const order = (v) => range(0, v.length).sort((a, b) => v[a] - v[b] || a - b);
  /** Spajanje dve uređene liste rednih brojeva, kao u Rustu: kod jednakih ide prva. */
  function merge(v, a, b) {
    const out = [];
    let i = 0, j = 0, cmp = 0;
    while (i < a.length && j < b.length) { cmp++; out.push(v[a[i]] <= v[b[j]] ? a[i++] : b[j++]); }
    return { out: [...out, ...a.slice(i), ...b.slice(j)], cmp };
  }
  const vals = (v, ids) => ids.map((i) => v[i]);

  // ---------- zajedničko crtanje ----------
  const X = (i) => X0 + i * STEP;
  const counter = (t) => mark.text("count", 14, 26, t, { cls: "label", size: 15 });
  const label = (key, y, t) => mark.text("l" + key, 14, y + CH / 2 + 5, t, { cls: "label", size: 14 });
  const node = (v, id, x, y, state) => mark.cell("a" + id, x, y, CW, CH, v[id], { size: String(v[id]).length > 4 ? 12 : String(v[id]).length > 3 ? 14 : 18, state });
  /** Povezani čvorovi; `x(i)` daje položaj i-tog. Poslednji pokazuje na None ako je `none`. */
  function chain(v, ids, x, y, state = () => "idle", { none = false, key = "" } = {}) {
    const m = [];
    ids.forEach((id, i) => {
      m.push(node(v, id, x(i), y, state(id, i)));
      if (i + 1 < ids.length || none) m.push(mark.link("al" + id, x(i) + CW + 4, y + CH / 2, x(i + 1) - 5, y + CH / 2, { arrow: true }));
    });
    if (none) m.push(mark.cell("none" + key, x(ids.length), y + 6, CW, CH - 12, "None", { size: 13, state: "ghost" }));
    return m;
  }
  const at = (from) => (i) => X(from + i);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 220, fromLeft: true,
    lead: "Data je povezana lista brojeva. Vrati je uređenu rastuće. Traži se O(n log n) vremena, a kao dodatak i O(1) dodatne memorije.",
    frames({ v }) {
      const o = order(v), out = vals(v, o);
      return [
        { ids: range(0, v.length), say: v.length ? `Lista je ${arrows(v)}. Do čvora se stiže samo preko onih ispred njega, pa nema skakanja na sredinu.` : "Lista je prazna, i to je dozvoljen ulaz. Odgovor je takođe prazna lista." },
        { ids: o, answer: out, say: `Rezultat je ${arrows(out)}. Isti čvorovi, prevezani.` },
      ];
    },
    draw(f, { v }) {
      return [counter(f.answer ? "uređeno" : "ulaz"), ...chain(v, f.ids, at(0), 100, () => (f.answer ? "found" : "idle"), { none: true })];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Lista se mora urediti brzo, i to tako da vreme raste kao n log n, a ne kao n². Za 50.000 čvorova to je razlika između oko 800.000 i oko 1,25 milijardi koraka. Prethodni zadatak, <a href="../leetcode_0147_insertion_sort_list/index.html">Insertion Sort List</a>, radi isto, ali umetanjem, u O(n²).</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>4 → 2 → 1 → 3          ->  1 → 2 → 3 → 4
-1 → 5 → 3 → 4 → 0     ->  -1 → 0 → 3 → 4 → 5
(prazna)               ->  (prazna)</pre>`],
      ["Koje sortiranje", `
        <p>Brzo sortiranje (quicksort) i sortiranje hipom traže skakanje po indeksima, a lista to nema. ${concept("sortiranje-spajanjem", "Sortiranje spajanjem")} je prirodno za listu: spajanje dve liste samo prevezuje čvorove, ne zauzima ništa, i čita obe liste unapred. Sva tri rešenja koja prevezuju čvorove su sortiranje spajanjem, i razlikuju se po tome kako dele posao.</p>`],
      ["Dodatno pitanje: O(1) memorije", `
        <p>Uobičajeno sortiranje spajanjem je rekurzija, i ona drži log n otvorenih poziva. Za 50.000 čvorova je to 16 poziva, malo, ali nije O(1). Za pravih O(1) treba spajati bez rekurzije: odozdo, prolaz po prolaz, ili binarnim brojačem.</p>`],
      ["Zamke", `
        <ul><li><b>Prazna lista i jedan čvor</b> su već uređeni, i rekurzija mora tu da stane.</li>
        <li><b>Neparna dužina.</b> Polovine su različite, pa se na kraju prolaza odozdo desni deo ume da bude kraći ili prazan.</li>
        <li><b>Duga lista se oslobađa rekurzivno.</b> Podrazumevano brisanje ${code("Box&lt;ListNode&gt;")} poziva samo sebe za svaki čvor, pa testovi i merenje oslobađaju 50.000 čvorova petljom.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 50.000.</li>
        <li>Vrednosti su od −100.000 do 100.000.</li></ul>`],
    ],
  };

  // ---------- 1. vrednosti u niz ----------
  const values = {
    id: "vrednosti", tab: "1. Vrednosti u niz", name: "Vrednosti u niz", file: "values_sort", title: "Prepiši, sortiraj, upiši nazad", height: 250, fromLeft: true,
    time: "O(n log n)", space: "O(n)",
    lead: "Vrednosti se prepišu u niz, niz se sortira gotovom funkcijom, i brojevi se upišu nazad u iste čvorove, redom. Veze se ne diraju.",
    pro: "Višestruko najbrže na svakom merenom ulazu", con: "O(n) dodatne memorije, i menja podatke umesto veza",
    why: [["Prednost", "Sortira se niz, gde je svaki element na poznatoj adresi."], ["Mana", "Ne ispunjava dodatni uslov O(1) memorije."]],
    frames({ v }) {
      const n = v.length, f = [], now = [...v], read = [];
      f.push({ now: [...now], read: [], hl: ["let mut values = Vec::new();"], say: `Niz ${code("values")} je prazan. U prvom prolazu lista se samo čita.` });
      for (let i = 0; i < n; i++) { read.push(v[i]); f.push({ now: [...now], read: [...read], at: i, hl: ["values.push(current.val);"], say: i === 0 ? `Vrednost ${v[0]} se kopira u niz. Čvor ostaje gde je.` : `I ${v[i]}.${i === n - 1 ? " Sve vrednosti su u nizu." : ""}` }); }
      const sorted = [...v].sort((a, b) => a - b);
      f.push({ now: [...now], read: [...sorted], sorted: true, hl: ["values.sort_unstable();"], say: "Niz se sortira gotovom funkcijom. Nijedna veza se pri tome ne čita: brojevi su jedan do drugog u memoriji." });
      for (let i = 0; i < n; i++) { now[i] = sorted[i]; f.push({ now: [...now], read: [...sorted], sorted: true, at: i, wrote: i, hl: ["current.val = value;"], say: i === 0 ? `Drugi prolaz piše: u prvi čvor ide najmanja vrednost, ${sorted[0]}.` : `U čvor broj ${i + 1} ide ${sorted[i]}.` }); }
      f.push({ now: [...now], read: [...sorted], sorted: true, done: true, answer: [...now], hl: ["for value in values {"], say: `Lista je ${arrows(now)}. Isti čvorovi, iste veze, drugi brojevi.` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, m = [counter(f.done ? "gotovo" : f.sorted ? "2. upiši nazad" : "1. prepiši u niz"), label("h", 70, "head"), label("v", 170, "values")];
      range(0, n).forEach((i) => {
        m.push(mark.cell("a" + i, X(i), 70, CW, CH, f.now[i], { size: String(f.now[i]).length > 4 ? 12 : String(f.now[i]).length > 3 ? 14 : 18, state: f.done || (f.wrote != null && i <= f.wrote) ? "found" : i === f.at ? "active" : "idle" }));
        m.push(mark.link("al" + i, X(i) + CW + 4, 70 + CH / 2, X(i + 1) - 5, 70 + CH / 2, { arrow: true }));
      });
      m.push(mark.cell("none", X(n), 76, CW, CH - 12, "None", { size: 13, state: "ghost" }));
      f.read.forEach((x, j) => m.push(mark.cell("w" + j, X(j), 170, CW, CH, x, { size: String(x).length > 4 ? 12 : String(x).length > 3 ? 14 : 18, state: f.sorted ? (j === f.wrote ? "found" : "seen") : j === f.at ? "active" : "seen" })));
      return m;
    },
    article: [
      ["Ideja", `
        <p>LeetCode poredi samo vrednosti rezultata, redom. Ako se brojevi izvade, srede u nizu i vrate, lista je uređena, iako se nijedan čvor nije pomerio. Niz sortira ${code("sort_unstable")}. Vidi ${concept("sortiranje", "Sortiranje")}.</p>`],
      ["Zašto je tako brzo", `
        <p>Spajanje čvorova je niz zavisnih čitanja: adresa sledećeg čvora se zna tek kad se pročita ovaj. U nizu su brojevi jedan do drugog, procesor ih čita unapred, a sortiranje iz biblioteke je godinama doterivano. Ovde se lista prođe samo dvaput, oba puta redom.</p>`],
      ["Zašto je tačno", `
        <p>U i-ti čvor dođe i-ta najmanja vrednost, jer drugi prolaz ide istim redom kao prvi. Lista je zato uređena, a dužina i veze su nepromenjene.</p>`],
      ["Šta se ovim ne dobija", `
        <p>Zadatak to ne zabranjuje, ali dodatno pitanje traži O(1) memorije, a ovde se zauzima niz od n brojeva, 200 KB za 50.000 čvorova. U pravom programu čvor može da nosi veliki zapis, ili neko drugi može da pamti adresu čvora, i tada premeštanje brojeva nije isto što i premeštanje čvorova. Test ${code("who_moves_nodes")} pokazuje da samo ovo rešenje ostavlja čvorove istim redom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>, i to u nizu, ne u listi.</p>
        <p><b>Memorija, O(n).</b> Četiri bajta po čvoru.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("as_deref")} i ${code("as_deref_mut")} daju ${code("Option&lt;&amp;ListNode&gt;")} i ${code("Option&lt;&amp;mut ListNode&gt;")}, pa se kroz listu ide bez pozajmljivanja celog ${code("Box")}-a.</li>
        <li>${code("node.unwrap()")} u drugom prolazu ne može da padne: vrednosti ima tačno koliko i čvorova.</li></ul>`],
    ],
  };

  // ---------- 2. odozgo ----------
  const topDown = {
    id: "odozgo", tab: "2. Odozgo", name: "Odozgo, rekurzijom", file: "top_down", title: "Uzmi prvih n čvorova kao dve uređene polovine", height: 390, fromLeft: true,
    time: "O(n log n)", space: "O(log n)",
    lead: "Funkcija sort(rest, count) skine prvih count čvorova sa početka liste i vrati ih uređene. Za to prvo isto uradi za prvu polovinu, pa za drugu, i spoji ih. Lista se nikad ne seče: troši se redom.",
    pro: "Najbrže od rešenja koja prevezuju čvorove", con: "Drži log n otvorenih poziva, pa nije O(1) memorije",
    why: [["Prednost", "Spaja dok su čvorovi još u kešu, a seći i tražiti sredinu ne treba."], ["Mana", "Dodatno pitanje traži O(1), a ovo je O(log n)."]],
    frames({ v }) {
      const n = v.length, f = [], pieces = [];
      let rest = range(0, n), cmp = 0, maxDepth = 0;
      const snap = (o) => f.push({ pieces: pieces.map((p) => ({ ...p, ids: [...p.ids] })), rest: [...rest], cmp, ...o });
      snap({ hl: ["sort(&mut rest, length)"], say: n ? `Prvo se izbroje čvorovi: ima ih ${n}. Dalje se ne seče lista, nego se polovi taj broj: ${code(`sort(rest, ${n})`)} će tražiti ${code(`sort(rest, ${n >> 1})`)} pa ${code(`sort(rest, ${n - (n >> 1)})`)}.` : "Lista je prazna, pa nema šta da se uređuje." });
      if (!n) { snap({ done: true, answer: [], hl: ["return None;"], say: "Vraća se prazna lista." }); return f; }
      let firstLeaf = true, firstMerge = true;
      const sort = (count, depth, lo, path) => {
        maxDepth = Math.max(maxDepth, depth);
        if (count === 1) {
          const id = rest.shift();
          pieces.push({ ids: [id], depth, lo });
          snap({ now: [id], calls: depth + 1, hl: ["let mut node = rest.take().unwrap();", "*rest = node.next.take();"], say: firstLeaf ? `Pozivi su se spustili do ${code("count = 1")}: ${path}. Jedan čvor je već uređen, pa se ${v[id]} samo otkači sa početka ostatka. Ispod je nacrtan na dubini poziva koji ga je uzeo.` : `${v[id]} se otkači sa početka ostatka.` });
          firstLeaf = false;
          return;
        }
        const half = count >> 1;
        sort(half, depth + 1, lo, `${path} → ${half}`);
        sort(count - half, depth + 1, lo + half, `${path} → ${count - half}`);
        const b = pieces.pop(), a = pieces.pop(), r = merge(v, a.ids, b.ids);
        cmp += r.cmp;
        pieces.push({ ids: r.out, depth, lo });
        snap({ now: r.out, calls: depth + 1, hl: ["merge(left, right)"], say: firstMerge ? `Obe polovine su gotove: ${arrows(vals(v, a.ids))} i ${arrows(vals(v, b.ids))}. ${concept("spajanje-sortiranih-nizova", "Spajanje")} uvek uzme manji od dva početka, a kod jednakih levi. Ovde je trebalo ${r.cmp} ${plural(r.cmp, "poređenje", "poređenja", "poređenja")}.` : `${arrows(vals(v, a.ids))} i ${arrows(vals(v, b.ids))} se spoje u ${arrows(vals(v, r.out))}.` });
        firstMerge = false;
      };
      sort(n, 0, 0, `sort(${n})`);
      const out = vals(v, pieces[0].ids);
      snap({ done: true, answer: out, hl: ["sort(&mut rest, length)"], say: `Prvi poziv je vratio celu listu: ${arrows(out)}, posle ukupno ${cmp} poređenja. Nikad nije bilo otvoreno više od ${maxDepth + 1} poziva.` });
      return f;
    },
    draw(f, { v }) {
      const m = [counter(f.done ? `gotovo, poređenja: ${f.cmp}` : `poređenja: ${f.cmp}${f.calls ? `, otvorenih poziva: ${f.calls}` : ""}`), label("r", 52, "rest")];
      m.push(...chain(v, f.rest, at(v.length - f.rest.length), 52, () => "idle", { none: true, key: "r" }));
      f.pieces.forEach((p) => {
        const y = 128 + p.depth * 62;
        m.push(...chain(v, p.ids, at(p.lo), y, (id) => (f.done ? "found" : f.now && f.now.includes(id) ? (f.now.length > 1 ? "found" : "active") : "seen")));
      });
      return m;
    },
    article: [
      ["Ideja", `
        <p>Uobičajen zapis je: nađi sredinu liste, preseci je, uredi obe polovine, spoji ih. Sredina se u drugim jezicima traži ${concept("spori-i-brzi-pokazivac", "sporim i brzim pokazivačem")}, što je još jedan prolaz kroz polovinu liste na svakom nivou.</p>
        <p>Ovde se okreće pitanje. Funkcija ne dobija listu koju treba urediti, nego ${code("rest")}, mesto sa kog uzima čvorove, i broj ${code("count")}. Leva polovina uzme prvih ${code("count / 2")}, i ${code("rest")} posle toga pokazuje baš na početak desne. Seći i tražiti ne treba.</p>`],
      ["Zašto je tačno", `
        <p>Dokaz ide po broju ${code("count")}. Za 1 se uzme jedan čvor, a on je uređen. Za veći broj prvi poziv uzme prvih ${code("count / 2")} i vrati ih uređene, drugi uzme sledećih ${code("count − count / 2")}, i spajanje dve uređene liste daje uređenu. Ukupno je uzeto tačno ${code("count")} čvorova sa početka.</p>`],
      ["Zašto je najbrže od tri spajanja", `
        <p>Spaja se <b>dubinom prvo</b>: čim su dva mala dela gotova, spoje se, dok su njihovi čvorovi još u kešu procesora. Spajanje odozdo, prolaz po prolaz, ide kroz celu listu za svaki nivo, i na 50.000 čvorova keš više ne pomaže.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n).</b> Na svakom nivou svaki čvor prođe kroz jedno spajanje, a nivoa je log₂ n: za 50.000 čvorova 16 nivoa.</p>
        <p><b>Memorija, O(log n).</b> Najviše 17 otvorenih poziva za 50.000 čvorova. Malo, ali dodatno pitanje traži O(1).</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("sort")} prima ${code("&amp;mut List")}, a ne ${code("List")}: posle poziva pozivalac i dalje ima ostatak, pomeren za uzete čvorove.</li>
        <li>U ${code("merge")}, ${code("while let (Some(x), Some(y)) = (&amp;a, &amp;b)")} radi dok obe imaju čvorova. ${code("x")} i ${code("y")} su samo za poređenje; posle njega se pozajmica završava, pa sme ${code("&amp;mut a")}.</li>
        <li>${code("tail = &amp;mut tail.insert(node).next")} dodaje na kraj rezultata bez čuvara. Vidi ${concept("dodavanje-na-kraj-liste", "Dodavanje na kraj liste")}.</li>
        <li>${code("a.or(b)")} vrati onu koja nije prazna, pa se ostatak prikači ceo.</li></ul>`],
    ],
  };

  // ---------- 3. odozdo ----------
  const bottomUp = {
    id: "odozdo", tab: "3. Odozdo", name: "Odozdo, prolaz po prolaz", file: "bottom_up", title: "Spoji susedne delove od 1, pa od 2, pa od 4", height: 250, fromLeft: true,
    time: "O(n log n)", space: "O(1)",
    lead: "Bez rekurzije: u svakom prolazu se sa početka liste iseku dva dela zadate širine, spoje, i prikače na kraj nove liste. Posle prolaza se širina duplira.",
    pro: "Pravih O(1) dodatne memorije, i bez rekurzije", con: "Svaki prolaz ide kroz celu listu, pa je najsporije od spajanja",
    why: [["Prednost", "Ispunjava i dodatni uslov, a kod je jednostavna petlja."], ["Mana", "Na dugoj listi svaki prolaz čita čvorove koji više nisu u kešu."]],
    frames({ v }) {
      const n = v.length, f = [];
      let cmp = 0, runs = range(0, n).map((id) => [id]);
      const snap = (o) => f.push({ runs: runs.map((r) => [...r]), cmp, ...o });
      snap({ width: 0, hl: ["length += 1;"], say: n ? `Prvo se izbroji ${nodes(n)}. Broj kaže koliko prolaza treba: dok širina ne dostigne ${n}.` : "Lista je prazna, pa je dužina 0 i nijedan prolaz se ne radi." });
      let width = 1, firstPair = true;
      while (width < n) {
        snap({ width, hl: ["while width < length {"], say: width === 1 ? "Širina je 1: svaki čvor je za sebe uređen deo. Spajaće se susedni parovi." : `Novi prolaz, širina ${width}. Lista se sada sastoji od uređenih delova od po ${width} čvorova.` });
        const next = [], old = runs;
        for (let i = 0; i < old.length; i += 2) {
          const a = old[i], b = old[i + 1] || [];
          runs = [...next, ...old.slice(i)];
          snap({ width, left: a, right: b, done: next.length, hl: ["let left = cut(&mut rest, width);", "let right = cut(&mut rest, width);"], say: firstPair ? `Sa početka ostatka se odseče deo od ${width}, pa još jedan: ${arrows(vals(v, a))} i ${arrows(vals(v, b))}. ${code("cut")} hoda ${width} koraka i preseče vezu.` : b.length ? `Sledeći par: ${arrows(vals(v, a))} i ${arrows(vals(v, b))}.` : `Ostao je samo ${arrows(vals(v, a))}; desni deo je prazan.` });
          const r = merge(v, a, b);
          cmp += r.cmp;
          next.push(r.out);
          runs = [...next, ...old.slice(i + 2)];
          snap({ width, merged: r.out, done: next.length - 1, hl: ["tail = merge(tail, left, right);"], say: firstPair ? `Spojeno u ${arrows(vals(v, r.out))} i prikačeno na kraj nove liste. ${code("merge")} vrati mesto iza poslednjeg čvora, a tamo ide sledeći par.` : `Spojeno: ${arrows(vals(v, r.out))}.` });
          firstPair = false;
        }
        runs = next;
        width *= 2;
      }
      const out = vals(v, runs[0] || []);
      snap({ end: true, answer: out, hl: ["width *= 2;"], say: `Širina je ${width}, što je bar ${n}, pa je deo ostao samo jedan. Rezultat je ${arrows(out)}, posle ${cmp} poređenja.` });
      return f;
    },
    draw(f, { v }) {
      const m = [counter(f.end ? `gotovo, poređenja: ${f.cmp}` : f.width ? `širina ${f.width}, poređenja: ${f.cmp}` : "brojanje")];
      let col = 0;
      f.runs.forEach((r, k) => {
        const start = col, gaps = k;
        const state = (id) => (f.end ? "found" : f.merged && f.merged.includes(id) ? "found" : f.left && f.left.includes(id) ? "active" : f.right && f.right.includes(id) ? "compare" : k < (f.done ?? 0) ? "seen" : "idle");
        m.push(...chain(v, r, (i) => X(start + i) + gaps * GAP - (f.runs.length - 1) * GAP / 2 + 20, 110, state));
        col += r.length;
      });
      return m;
    },
    article: [
      ["Ideja", `
        <p>Rekurzija odozgo na kraju radi isto: spaja delove od 1, pa od 2, pa od 4. Ovde se taj redosled izvodi petljom. Posle prolaza sa širinom ${code("width")} lista se sastoji od uređenih delova od ${code("2 · width")} čvorova (poslednji može da bude kraći). Kad je širina bar n, deo je jedan.</p>
        <p>Pomoćne funkcije su dve. ${code("cut")} odseče prvih k čvorova sa ostatka i vrati ih. ${code("merge")} spoji dva dela na zadato mesto i vrati mesto iza poslednjeg čvora, da se zna gde ide sledeći par.</p>`],
      ["Zašto je tačno", `
        <p>Na početku prolaza su svi delovi širine ${code("width")} uređeni. Prolaz ih uzima redom po dva i spaja, pa su posle njega uređeni delovi duplo duži, poređani istim redom. Nijedan čvor ne preskoči deo ni ne pređe u drugi par, jer ${code("cut")} uzima tačno sa početka ostatka.</p>`],
      ["Zašto je najsporije", `
        <p>Broj poređenja je isti kao kod rekurzije. Ali svaki prolaz ide kroz celu listu: ${code("cut")} hoda kroz levi i desni deo, ${code("merge")} ih spaja, a na kraju još hoda do kraja ostatka. To je tri puta kroz iste čvorove, i za 50.000 čvorova (oko 1,6 MB) oni više nisu u bližem kešu kad se do njih ponovo dođe.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n).</b> log₂ n prolaza, svaki O(n): za 50.000 čvorova 16 prolaza.</p>
        <p><b>Memorija, O(1).</b> Nekoliko adresa i dva broja, ma koliko lista bila duga.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("cut")} pomera ${code("slot")} kroz listu, pa ${code("slot.take()")} preseče vezu, a ${code("mem::replace(rest, after)")} vrati odsečeni početak i u ${code("rest")} upiše ostatak. Vidi ${concept("mem-replace", "mem::replace")}.</li>
        <li>${code("merge")} prima i vraća ${code("&amp;mut List")}. Vraćena referenca pokazuje u istu listu, pa ${code("tail")} preživi do sledećeg para.</li>
        <li>Na početku prolaza ${code("head.take()")} prebaci celu listu u ${code("rest")}, a ${code("head")} se puni ispočetka. Tako je ${code("head")} sve vreme početak nove liste.</li></ul>`],
    ],
  };

  // ---------- 4. binarni brojač ----------
  const counterScene = {
    id: "brojac", tab: "4. Binarni brojač", name: "Binarni brojač", file: "counter", best: true, technique: ["Merge sort", "Binary representation"], title: "Jednako duge liste se spajaju kao prenos pri sabiranju", height: 350, fromLeft: true,
    time: "O(n log n)", space: "O(1)",
    lead: "Čvorovi ulaze jedan po jedan. Na mestu ranks[i] stoji uređena lista od tačno 2ⁱ čvorova, ili ništa. Kad novi čvor naiđe na zauzeto mesto, dve liste iste dužine se spoje i idu mesto više, kao jedinica koja se prenosi pri sabiranju.",
    pro: "O(1) memorije, a spaja dok su čvorovi još u kešu", con: "Na nasumičnom ulazu je sporije od rekurzije odozgo",
    why: [["Prednost", "Jedan prolaz kroz ulaz, bez brojanja i bez sečenja; memorija je 64 mesta za bilo koje n."], ["Mana", "Na kratkim listama plaća pripremu 64 mesta."]],
    frames({ v }) {
      const n = v.length, f = [], ranks = [];
      let rest = range(0, n), cmp = 0, seen = 0, sorted = null;
      const snap = (o) => f.push({ ranks: ranks.map((r) => (r ? [...r] : null)), rest: [...rest], cmp, seen, sorted: sorted && [...sorted], ...o });
      snap({ hl: ["let mut ranks = [EMPTY; 64];"], say: `Sva mesta su prazna. Mesto ${code("ranks[i]")} može da drži samo listu od 2ⁱ čvorova: 1, 2, 4, 8... Zauzeta mesta će uvek biti jedinice u binarnom zapisu broja do sada viđenih čvorova.` });
      let firstMerge = true;
      for (const id of range(0, n)) {
        rest.shift();
        let carry = [id], rank = 0;
        seen++;
        if (!ranks[0]) { ranks[0] = carry; snap({ now: carry, hl: ["rest = node.next.take();", "ranks[rank] = carry;"], say: `${v[id]} se otkači sa ulaza. Mesto 0 je prazno, pa čvor staje tamo. Viđeno je ${seen} = ${seen.toString(2)}₂.` }); continue; }
        snap({ carry, carryRank: 0, now: carry, hl: ["rest = node.next.take();"], say: `${v[id]} se otkači sa ulaza. Mesto 0 je zauzeto, kao jedinica na najnižem mestu.` });
        while (ranks[rank]) {
          const older = ranks[rank], r = merge(v, older, carry);
          ranks[rank] = null; cmp += r.cmp; carry = r.out; rank++;
          snap({ carry, carryRank: rank, now: carry, hl: ["while let Some(older) = ranks[rank].take() {", "carry = merge(Some(older), carry);"], say: firstMerge ? `Dve liste od po ${nodes(older.length)} se spoje u jednu od ${carry.length}: ${arrows(vals(v, carry))}. Starija ide kao prva, pa jednaki ostaju redom. Mesto ${rank - 1} se oslobađa, a rezultat ide na mesto ${rank}.` : `Spojeno u ${arrows(vals(v, carry))}, ide na mesto ${rank}.` });
          firstMerge = false;
        }
        ranks[rank] = carry;
        snap({ now: carry, hl: ["ranks[rank] = carry;"], say: `Mesto ${rank} je bilo prazno, pa lista ostaje tu. Viđeno je ${seen} = ${seen.toString(2)}₂, i zauzeta su baš mesta jedinica.` });
      }
      sorted = [];
      for (let r = 0; r < ranks.length; r++) {
        if (!ranks[r]) continue;
        const m = merge(v, ranks[r], sorted);
        ranks[r] = null; cmp += m.cmp; sorted = m.out;
        snap({ now: sorted, hl: ["sorted = merge(slot.take(), sorted);"], say: `Ulaz je prazan. Lista sa mesta ${r} se spoji sa onim što je već skupljeno: ${arrows(vals(v, sorted))}. Ide se od kraćih ka dužim.` });
      }
      const out = vals(v, sorted);
      snap({ done: true, answer: out, hl: ["for slot in &mut ranks[..used] {"], say: `Rezultat je ${arrows(out)}, posle ${cmp} poređenja. Osim ulaza i rezultata, sve vreme je postojalo samo 64 mesta.` });
      return f;
    },
    draw(f, { v }) {
      const m = [counter(f.done ? `gotovo, poređenja: ${f.cmp}` : `viđeno: ${f.seen} = ${f.seen.toString(2)}₂, poređenja: ${f.cmp}`)];
      const yRank = (r) => 120 + r * 60;
      m.push(label("r", 52, f.sorted ? "sorted" : "rest"));
      if (f.sorted) m.push(...chain(v, f.sorted, at(0), 52, () => (f.done ? "found" : "found"), { none: true, key: "r" }));
      else m.push(...chain(v, f.rest, at(v.length - f.rest.length), 52, () => "idle", { none: true, key: "r" }));
      const rows = Math.max(1, Math.ceil(Math.log2(Math.max(1, v.length))) + (v.length & (v.length - 1) ? 0 : 1));
      range(0, Math.min(4, Math.max(rows, f.ranks.length))).forEach((r) => m.push(label("k" + r, yRank(r), `ranks[${r}]`)));
      f.ranks.forEach((list, r) => list && m.push(...chain(v, list, at(0), yRank(r), (id) => (f.now && f.now.includes(id) ? "found" : "seen"))));
      if (f.carry) { const from = f.ranks[f.carryRank] ? f.ranks[f.carryRank].length : 0; m.push(...chain(v, f.carry, (i) => X(from + i) + GAP, yRank(f.carryRank), () => "active")); }
      return m;
    },
    article: [
      ["Ideja", `
        <p>Sortiranje spajanjem odozgo spaja dve polovine iste dužine. Isti redosled spajanja se može dobiti i bez znanja o dužini: dovoljno je pamtiti uređene liste dužine 1, 2, 4, 8... i spajati dve iste dužine čim se pojave. To je isto što i dodavanje jedinice na ${concept("binarni-zapis", "binarni broj")}: jedinica na zauzetom mestu postaje prenos za mesto više.</p>
        <pre>viđeno 1 = 1₂     ranks: [1]
viđeno 2 = 10₂    ranks: [-, 2]
viđeno 3 = 11₂    ranks: [1, 2]
viđeno 4 = 100₂   ranks: [-, -, 4]</pre>
        <p>Ovako sortira i jezgro Linuksa svoje povezane liste.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog čvora važi: na mestu i je uređena lista od tačno 2ⁱ čvorova, ili ništa, i svi do sada viđeni čvorovi su u tačno jednoj od tih lista. Novi čvor je lista dužine 1. Dok mu je mesto zauzeto, spaja se sa listom iste dužine i ide mesto više, pa svojstvo ostaje. Na kraju se sve liste spoje u jednu, a spajanje uređenih daje uređenu.</p>
        <p>Starija lista uvek ide kao prva u spajanju, jer sadrži ranije čvorove. Zato jednaki ostaju redom: sortiranje je stabilno.</p>`],
      ["Zašto je O(1) memorije", `
        <p>Mesta ima 64. Lista od 2⁶⁴ čvorova ne može da postoji, pa 64 mesta uvek dovoljno, ma koliko n bilo. To je 512 bajtova, isto za listu od deset i od pedeset hiljada čvorova. Rekurzija odozgo, nasuprot tome, drži log n poziva, a njihov broj raste sa n.</p>`],
      ["Brzina", `
        <p>Kao i rekurzija, spaja dubinom prvo: dva čvora se spoje odmah posle čitanja, dve liste od dva odmah kad nastane druga. Zato je na dugoj listi osetno brže od prolaza odozdo, oko 1,4 do 1,7 puta za 50.000 čvorova. Od rekurzije je u merenju ipak sporije, najviše na nasumičnom ulazu. Pri probama je potpuno isti kod, preveden u drugom programu, bio brz kao rekurzija, pa deo razlike verovatno potiče od toga kako je prevodilac rasporedio kod, a ne od broja koraka.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n).</b> Svaki čvor prođe kroz najviše log₂ n spajanja dok se prenosi naviše, i još kroz završna spajanja.</p>
        <p><b>Memorija, O(1).</b> 64 mesta i nekoliko promenljivih.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("[EMPTY; 64]")} pravi niz od 64 prazne liste. ${code("[None; 64]")} ne prolazi, jer ${code("Option&lt;Box&lt;ListNode&gt;&gt;")} nije ${code("Copy")}; konstanta se ponavlja bez kopiranja. Vidi ${concept("const", "const")}.</li>
        <li>${code("while let Some(older) = ranks[rank].take()")} u jednom koraku proveri da li je mesto zauzeto i isprazni ga. Vidi ${concept("take", "take")}.</li>
        <li>${code("used")} pamti najviše zauzeto mesto, pa završno spajanje ne obilazi svih 64.</li></ul>`],
    ],
  };

  LC.start({
    number: 148, title: "Sort List", difficulty: "Srednje", url: "https://leetcode.com/problems/sort-list/",
    meta: {
      date: "2026-12-17",
      card: "samo vežba: u programu se sortira niz bibliotekom (sort, sort_unstable); povezana lista koja mora da se sortira se ne sreće",
      summary: "Uredi povezanu listu u O(n log n), po mogućstvu sa O(1) dodatne memorije.",
      topics: ["Linked list", "Sorting"],
      techniques: ["Binary representation", "Appending to a list tail", "Divide and conquer", "Recursion", "Sorting", "Merge sort", "Merging sorted arrays"],
      structures: ["Linked list", "Vec"],
      rust: ["&mut Option", "const", "mem::replace", "Option::insert", "take", "while let"],
    },
    input: {
      fields: [{ id: "v", label: "lista", size: 24 }],
      presets: [
        { label: "Neparna dužina", values: { v: "5, 2, 8, 2, 9, 1, 7" } },
        { label: "LeetCode 1", values: { v: "4, 2, 1, 3" } },
        { label: "LeetCode 2", values: { v: "-1, 5, 3, 4, 0" } },
        { label: "LeetCode 3", values: { v: "" } },
        { label: "Osam čvorova", values: { v: "8, 7, 6, 5, 4, 3, 2, 1" } },
        { label: "Već uređeno", values: { v: "1, 2, 3, 4, 5, 6" } },
        { label: "Krajnje vrednosti", values: { v: "100000, -100000, 0, -100000" } },
      ],
      parse(q) {
        const v = q.v.split(/[\s,;[\]>→]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t) || Math.abs(+t) > 100000) throw new Error(`lista: „${LC.esc(t)}“ nije broj od −100000 do 100000.`); return +t; });
        if (v.length > 8) throw new Error("lista: za prikaz treba najviše 8 čvorova.");
        return { v };
      },
      random: (rnd) => ({ v: Array.from({ length: Math.floor(rnd() * 9) }, () => (rnd() < 0.1 ? (rnd() < 0.5 ? -100000 : 100000) : Math.floor(rnd() * 21) - 10)) }),
      /** Nezavisno od scena: isti brojevi, rastućim redom. */
      valid: ({ v }, ans) => ans.length === v.length && [...v].sort((a, b) => a - b).every((x, i) => x === ans[i]),
    },
    scenes: [task, values, topDown, bottomUp, counterScene],
    compare: {
      nLabel: "dužina liste", race: [10, 100, 1000, 3000, 10000, 50000],
      layouts: [["random", "nasumično"], ["nearly", "skoro uređeno"], ["reversed", "opadajuće"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, da raspored čvorova u memoriji ne zavisi od prethodnog merenja, i svaki poziv dobija drugačiju listu. „Skoro uređeno“ je rastući niz u kom je svaka vrednost najviše nekoliko mesta daleko od svog. Pravljenje ulaza i oslobađanje rezultata se ne mere. Zadatak dozvoljava najviše 50.000 čvorova.",
      verdictTitle: "Izabrano: binarni brojač",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), ms = (v) => num(Math.round(v / 1e4) / 100), pct = (a, b) => Math.round((a / b - 1) * 100);
        const r = at("random", 50000), s = at("nearly", 50000), d = at("reversed", 50000), t = at("random", 10);
        return `<p>Jedino rešenje koje ispunjava i dodatni uslov, O(1) memorije, a da nije najsporije. Za 50.000 nasumičnih čvorova traje ${ms(r.counter)} ms.</p>
        <ul><li><b>Zašto ne odozdo:</b> i ono je O(1), ali svaki prolaz ide kroz celu listu. Za 50.000 čvorova je ${x(r.bottom_up, r.counter)} puta sporije na nasumičnom ulazu, a ${x(s.bottom_up, s.counter)} puta na skoro uređenom.</li>
        <li><b>Zašto ne odozgo:</b> drži log n otvorenih poziva, pa nije O(1). <b>Ipak je brže</b>: na 50.000 nasumičnih čvorova ${ms(r.top_down)} prema ${ms(r.counter)} ms, pa brojač gubi ${pct(r.counter, r.top_down)} %. Na skoro uređenom i opadajućem ulazu razlika je ${pct(s.counter, s.top_down)} i ${pct(d.counter, d.top_down)} %, a na deset čvorova brojač je ${x(t.counter, t.top_down)} puta sporiji, jer priprema 64 mesta. Ako dodatni uslov nije važan, rekurzija odozgo je bolji izbor.</li>
        <li><b>Zašto ne vrednosti u niz:</b> najbrže je svuda, ${x(r.counter, r.values_sort)} puta brže od izabranog na 50.000 nasumičnih, ali zauzima niz od n brojeva i menja podatke umesto veza.</li></ul>`;
      },
      article: [
        ["Tri načina da se rasporedi isto spajanje", `
          <p>Sva tri rešenja koja prevezuju čvorove spajaju iste delove, uz isti broj poređenja. Razlikuju se po tome kako znaju šta sledeće treba spojiti:</p>
          <table><thead><tr><th>rešenje</th><th>šta pamti</th><th>memorija</th><th>redosled</th></tr></thead><tbody>
          <tr><td>odozgo</td><td>otvorene pozive</td><td>O(log n)</td><td>dubinom prvo</td></tr>
          <tr><td>odozdo</td><td>širinu i mesto u prolazu</td><td>O(1)</td><td>nivo po nivo</td></tr>
          <tr><td>binarni brojač</td><td>64 mesta za liste 2ⁱ</td><td>O(1)</td><td>dubinom prvo</td></tr></tbody></table>
          <p>Redosled „dubinom prvo“ spaja čvorove dok su još u kešu, i zato su ta dva rešenja brža od prolaza nivo po nivo.</p>`],
        ["Zašto je niz najbrži", `
          <p>Svako spajanje čvorova čita adresu sledećeg čvora pre nego što može da ga poredi. To je lanac zavisnih čitanja memorije, koji procesor ne može da ubrza. Sortiranje niza brojeva čita susedne adrese i uz to koristi doterane postupke iz biblioteke. Povezana lista je spora za sortiranje bez obzira na algoritam; zato se u pravim programima podaci za sortiranje drže u nizu.</p>`],
        ["Veza sa drugim zadacima", `
          <ul><li><a href="../leetcode_0021_merge_two_lists/index.html">Merge Two Sorted Lists</a> je korak spajanja, koji sva tri rešenja koriste.</li>
          <li><a href="../leetcode_0023_merge_k_lists/index.html">Merge k Sorted Lists</a> spaja već uređene liste; spajanje u parovima tamo je isto što i jedan nivo prolaza odozdo.</li>
          <li><a href="../leetcode_0147_insertion_sort_list/index.html">Insertion Sort List</a> uređuje istu listu u O(n²).</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Sredina sporim i brzim pokazivačem.</b> Klasičan oblik rekurzije odozgo: brzi pokazivač ide dva koraka, spori jedan, i preseče se iza sporog. U Rustu se ne mogu držati promenljiva i obična referenca u istu listu, pa bi se pozicija prvo brojala, pa onda išlo do nje. Rešenje odozgo izbegava to, jer troši listu redom.</li>
          <li><b>Čvorovi u niz, pa sortiranje niza po vrednosti.</b> Prevezuje čvorove umesto da menja brojeve, ali je isto rešenje kao „vrednosti u niz“, sa istom memorijom.</li>
          <li><b>Brzo sortiranje (quicksort) liste.</b> Deli listu oko jednog čvora na manje i veće. U proseku O(n log n), ali na uređenom ulazu O(n²) i sa 50.000 otvorenih poziva.</li>
          <li><b>Prirodno spajanje.</b> Brojač koji umesto pojedinačnih čvorova uzima već rastuće delove ulaza. Brže na skoro uređenom ulazu, ali je to dorada istog brojača.</li></ul>`],
      ],
    },
  });
})();
