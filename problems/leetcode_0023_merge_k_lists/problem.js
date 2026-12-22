// Merge k Sorted Lists: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CW = 44, CH = 30, STEP = 64, X0 = 60, TOP = 48, PITCH = 42, OUT = 340, HEIGHT = 400;
  const MAX_K = 6, MAX_LEN = 5, MAX_N = 10;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const listsText = (n) => `${n} ${plural(n, "lista", "liste", "lista")}`;
  const arrows = (d) => (d.length ? `<code>${d.join(" → ")}</code>` : "prazna lista");

  // Čvor je { v, i, j }: vrednost, lista iz koje potiče i mesto u njoj. Ime mu je stalno.
  const toNodes = (lists) => lists.map((l, i) => l.map((v, j) => ({ v, id: `${i}_${j}` })));
  const values = (list) => list.map((n) => n.v);
  /** Spajanje dve liste; kod jednakih vrednosti prvo iz prve. */
  function merge(a, b) {
    const out = []; let i = 0, j = 0;
    while (i < a.length && j < b.length) out.push(a[i].v <= b[j].v ? a[i++] : b[j++]);
    return [...out, ...a.slice(i), ...b.slice(j)];
  }
  /** Koliko čvorova najviše pređe jedno spajanje: ako je jedna lista prazna, nijedan. */
  const cost = (a, b) => (a.length && b.length ? a.length + b.length : 0);

  const X = (c) => X0 + c * STEP, rowY = (i) => TOP + i * PITCH;
  const label = (key, y, text) => mark.text(key, 14, y, text, { cls: "label", size: 15 });
  const counter = (text) => mark.text("count", W / 2, 26, text, { anchor: "middle", cls: "label", size: 15 });

  /** Lista u jednom redu. state(node, i) vraća stanje čvora. */
  function chain(name, list, y, { state = () => "idle", link = true, none = true, noneState = "ghost" } = {}) {
    const m = [];
    list.forEach((n, i) => {
      m.push(mark.cell("n" + n.id, X(i), y, CW, CH, n.v, { size: String(n.v).length > 3 ? 14 : 16, state: state(n, i) }));
      if (link && (none || i + 1 < list.length)) m.push(mark.link("l" + n.id, X(i) + CW + 2, y + CH / 2, X(i + 1) - 3, y + CH / 2, { arrow: true }));
    });
    if (none) m.push(mark.cell("none" + name, X(list.length), y + 3, CW, CH - 6, "None", { size: 12, state: noneState }));
    return m;
  }
  /** Sve ulazne liste, jedna ispod druge; null znači da na tom mestu više nema ničega. */
  const rows = (lists, state = () => "idle", noneState = () => "ghost") => lists.length
    ? lists.flatMap((l, i) => [mark.text("r" + i, 22, rowY(i) + 21, i, { cls: "label", size: 15 }), ...chain(i, l, rowY(i), { state: (n, j) => state(i, n, j), noneState: noneState(i) })])
    : [mark.text("empty", W / 2, 130, "lists je prazan niz", { anchor: "middle", cls: "label", size: 16 })];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: HEIGHT,
    lead: "Dat je niz od <code>k</code> povezanih lista, i svaka je uređena od manjeg ka većem. Spoji ih sve u jednu uređenu listu.",
    frames(input) {
      const lists = toNodes(input.lists), all = lists.flat(), out = values(all).sort((a, b) => a - b), full = lists.filter((l) => l.length), empty = lists.length - full.length, f = [];
      f.push({ say: lists.length ? `Niz ima ${listsText(lists.length)}, a u njima je ukupno ${nodes(all.length)}. Broj lista se označava sa <b>k</b>, a ukupan broj čvorova sa <b>n</b>. Oba su važna za brzinu.` : "Niz lista je prazan. I to je dozvoljen ulaz: k je nula, pa ne postoji ni prva lista." });
      if (empty && full.length) f.push({ empties: true, say: `Među njima ${plural(empty, "je", "su", "je")} ${empty} ${plural(empty, "prazna", "prazne", "praznih")}. Ko uzme prvi čvor bez provere, tu će pogrešiti.` });
      if (full.length > 1) f.push({ heads: true, say: `Najmanji od svih čvorova mora da bude početak neke liste. Kandidata je dakle najviše k, ovde ${full.length}: ${full.map((l) => l[0].v).join(", ")}. Pitanje je samo kako da se najmanji od njih <b>brzo</b> nađe, i to iznova posle svakog uzetog čvora.` });
      f.push({ done: true, answer: out, say: out.length ? `Rezultat je ${arrows(out)}. Jednake vrednosti ostaju sve, i čvorovi su isti oni iz ulaza, samo drugačije povezani.` : "Čvorova nema, pa je rezultat prazna lista, <code>None</code>." });
      return f;
    },
    draw(f, input) {
      const lists = toNodes(input.lists);
      if (f.done) return [counter("rezultat"), ...chain("out", lists.reduce(merge, []), 150, { state: () => "found" })];
      return [counter(`k = ${lists.length}, n = ${lists.flat().length}`), ...rows(lists, (i, n, j) => (f.heads && j === 0 ? "compare" : "idle"), (i) => (f.empties && !lists[i].length ? "compare" : "ghost"))];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Na nekoliko kasa stoje redovi ljudi, i svaki red je poređan po broju na listiću. Sve treba spojiti u jedan red, opet po broju. Sledeći je uvek neko sa početka nekog reda. Teškoća je u tome što redova može da bude mnogo, pa se ne isplati svaki put obići sve.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>[1 → 4 → 5,  1 → 3 → 4,  2 → 6]   ->  1 → 1 → 2 → 3 → 4 → 4 → 5 → 6
[]                                ->  prazna
[prazna]                          ->  prazna</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Lista ima od 0 do 10.000.</b> Niz sme da bude prazan.</li>
        <li><b>Svaka ima od 0 do 500 čvorova, a ukupno ih je najviše 10.000.</b> Lista dakle može da bude mnogo i da su kratke, ili malo i da su duge, ali ne oboje.</li>
        <li><b>Vrednosti su od −10.000 do 10.000</b>, i svaka lista je uređena neopadajuće.</li></ul>`],
      ["Šta je teže nego kod dve liste", `
        <p>Spajanje <a href="../leetcode_0021_merge_two_lists/index.html">dve liste</a> je rešeno u zadatku 21: u svakom koraku se uporede dva početka. Kad je lista k, isti postupak bi tražio poređenje k početaka za svaki čvor. Uz 10.000 lista i 10.000 čvorova to je sto miliona poređenja.</p>
        <p>Sva brža rešenja izbegavaju da se isto poređenje ponavlja. Hip pamti šta je već upoređeno. Spajanje u parovima pravi sve duže uređene delove. Sortiranje uopšte ne gleda početke.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Prazan niz lista.</b> <code>lists[0]</code> tada prekida program.</li>
        <li><b>Prazna lista među ostalima.</b> Nema početak, pa ne sme ni da se prijavi za poređenje.</li>
        <li><b>Neparan broj lista.</b> Kod spajanja u parovima jedna ostane bez para i lako se zaboravi.</li></ul>`],
    ],
  };

  // ---------- 1. sortiranje ----------
  const sorting = {
    id: "sortiranje", tab: "1. Sortiranje", name: "Sortiranje čvorova", file: "sort_nodes", title: "Sve čvorove u jedan niz, pa sortiraj", height: HEIGHT,
    time: "O(n log n)", space: "O(n)",
    lead: "Nije važno ko je iz koje liste. Svi čvorovi se skupe u niz, niz se sortira, i od njega se opet napravi lista.",
    pro: "Najkraće i bez ijednog posebnog slučaja, a u praksi iznenađujuće brzo", con: "Dodatni niz za sve čvorove, i ne koristi to što su liste uređene",
    why: [["Prednost", "Broj lista ne igra nikakvu ulogu: 2 ili 10.000, kod i vreme su skoro isti."], ["Mana", "Za malo dugih lista radi više poređenja nego što treba."]],
    frames(input) {
      const left = toNodes(input.lists), row = [], n = left.flat().length, f = [];
      const snap = (o) => f.push({ lists: left.map((l) => [...l]), row: [...row], ...o });
      snap({ hl: ["let mut nodes = Vec::new();"], say: "Niz u koji će ući čvorovi svih lista. Ulaze adrese čvorova, pa se sami brojevi ne prepisuju." });
      let told = false;
      left.forEach((l, i) => {
        if (!l.length) return snap({ at: i, hl: ["while let Some(mut node) = list"], say: `Lista ${i} je prazna. Petlja se ne izvrši nijednom, i to je sve.` });
        row.push(...l); left[i] = [];
        snap({ at: i, hl: ["list = node.next.take();", "nodes.push(node);"], say: told ? `Iz liste ${i} dolazi još ${nodes(l.length)}. U nizu ih je sada ${row.length}.` : `Lista ${i} se rastavi na čvorove. <code>take</code> iz svakog izvadi ostatak, pa čvor u nizu ne vuče ništa za sobom.` });
        told = true;
      });
      row.sort((a, b) => a.v - b.v);
      snap({ sorted: true, hl: ["nodes.sort_by_key(|node| node.val);"], say: n > 1 ? `Jedan poziv uredi svih ${n}. Broj lista se ovde više ne pominje: složenost zavisi samo od ukupnog broja čvorova.` : "Niz ima najviše jedan čvor, pa sortiranje nema šta da radi." });
      const out = values(row);
      snap({ sorted: true, linked: true, done: true, answer: out, hl: ["node.next = head;", "head = Some(node);"], say: n ? `Čvorovi se vade sa kraja niza i svaki dobija već sastavljen ostatak. Vraća se ${arrows(out)}.` : "Niz je prazan, pa se ne povezuje ništa. Vraća se <code>None</code>." });
      return f;
    },
    draw(f) {
      const m = [counter(f.linked ? "čvorovi su ponovo povezani" : `u nizu: ${f.row.length}`)];
      if (f.lists.length) m.push(...rows(f.lists, undefined, (i) => (i === f.at ? "active" : "ghost"))); else m.push(...rows([]));
      m.push(label("lo", OUT - 12, f.linked ? "rezultat" : f.sorted ? "nodes, sortirano" : "nodes"));
      m.push(...chain("out", f.row, OUT, { link: !!f.linked, none: !!f.linked, state: (n) => (f.done ? "found" : f.sorted ? "compare" : n.id.startsWith(f.at + "_") ? "active" : "seen") }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Zadatak traži uređen spisak svih čvorova. Najkraći put do njega je da se svi skupe i sortiraju. To je isto što i prvo rešenje zadatka <a href="../leetcode_0021_merge_two_lists/index.html#sortiranje">21</a>, samo što petlja prolazi kroz k lista umesto kroz dve.</p>`],
      ["Zašto je tačno", `
        <p>U niz uđe svaki čvor tačno jednom. Sortiranje ga postavi na pravo mesto, a povezivanje od kraja ka početku taj redosled prenese u listu. Prazne liste i prazan niz lista ne traže nikakvu proveru, jer se odgovarajuće petlje jednostavno ne izvrše.</p>`],
      ["Zašto ovde nije tako loše kao kod dve liste", `
        <p>Kod dve liste sortiranje troši oko log n poređenja po čvoru tamo gde je dovoljno jedno. Kod k lista i najbolja rešenja troše oko log k. Ako su liste kratke, k je skoro veliko kao n, pa su ta dva logaritma skoro jednaka. Za 10.000 čvorova u listama od po 5, log n je oko 13, a log k oko 11.</p>
        <p>Tada odlučuje cena jednog poređenja, a sortiranje iz biblioteke je u tome veoma dobro. Koliko, vidi se u <a href="#poredjenje">poređenju</a>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>, gde je n ukupan broj čvorova.</p>
        <p><b>Memorija, O(n).</b> Niz adresa traži 8 bajtova po čvoru, a sortiranje još i pomoćni prostor. Za 10.000 čvorova to je stotinak kilobajta.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>for mut list in lists</code> preuzima liste jednu po jednu. Niz <code>lists</code> posle petlje više ne postoji.</li>
        <li><code>sort_by_key</code> čuva redosled jednakih i ume da iskoristi delove koji su već uređeni, ali samo ako su dovoljno dugi. Delovi od po pet čvorova mu ne znače ništa.</li>
        <li><code>nodes.pop()</code> vadi sa kraja, pa je prvi izvađen najveći. Zato se lista sastavlja unazad.</li></ul>`],
    ],
  };

  // ---------- 2. jedna po jedna ----------
  const oneByOne = {
    id: "jedna_po_jedna", tab: "2. Jedna po jedna", name: "Jedna po jedna", file: "one_by_one", title: "Svaku listu spoji sa dosadašnjim rezultatom", height: HEIGHT,
    time: "O(k · n)", space: "O(1)",
    lead: "Spajanje dve liste je već rešeno u zadatku 21. Dovoljno je ponoviti ga: rezultat i prva lista, pa rezultat i druga, i tako do kraja.",
    pro: "Zadatak 21 i petlja oko njega; bez dodatne memorije", con: "Čvorovi iz prvih lista se prelaze u svakom sledećem spajanju",
    why: [["Prednost", "Ako već imaš spajanje dve liste, ostaju samo tri reda koda."], ["Mana", "Rezultat stalno raste, pa je svako spajanje skuplje od prethodnog."]],
    frames(input) {
      const left = toNodes(input.lists), f = []; let result = [], total = 0, merges = 0;
      const snap = (o) => f.push({ lists: left.map((l) => [...l]), result, total, ...o });
      snap({ hl: ["let mut result = None;"], say: "Rezultat je na početku prazan. U njega će liste ulaziti jedna za drugom." });
      left.forEach((l, i) => {
        const c = cost(result, l), old = result;
        if (!c) {
          result = merge(result, l); left[i] = [];
          return snap({ at: i, fresh: values(l).length ? i : null, hl: ["result = merge(result, list);"], say: l.length ? `${old.length ? "" : "Rezultat je još prazan, pa "}spajanje samo preuzme listu ${i}. Nijedan čvor nije morao da se pređe.` : `Lista ${i} je prazna, pa <code>merge</code> odmah vraća rezultat kakav je bio.` });
        }
        snap({ at: i, pre: true, hl: ["for list in lists"], say: merges === 0 ? `Na redu je lista ${i}. Spaja se sa rezultatom, u kom je za sada ${nodes(old.length)}. Da bi svaki nov čvor našao svoje mesto, hoda se po rezultatu <b>od početka</b>.` : `Lista ${i} ima samo ${nodes(l.length)}, ali spajanje opet kreće od početka rezultata, koji sada ima ${old.length}.` });
        result = merge(result, l); left[i] = []; total += c; merges++;
        snap({ at: i, fresh: i, hl: ["while let Some(other) = &b", "slot = &mut slot.as_mut().unwrap().next;", "std::mem::swap(slot, &mut b);"], say: merges === 1 ? `U ovom spajanju učestvuje ${old.length} + ${l.length} = ${nodes(c)}. Kako ono radi iznutra, prikazano je u zadatku <a href="../leetcode_0021_merge_two_lists/index.html#zamena">21</a>.` : `Učestvuje ${old.length} + ${l.length} = ${nodes(c)}, a ukupno do sada ${total}. ${nodes(old.length)} iz rezultata ${plural(old.length, "je bio", "su bila", "je bilo")} uređeno i pre ovoga.` });
      });
      const out = values(result);
      snap({ done: true, answer: out, hl: ["fn merge(mut a: List, mut b: List)"], say: `Nema više lista. Vraća se ${arrows(out)}. ${merges > 1 ? `Čvorova je ${out.length}, a kroz spajanja ih je prošlo ${total}. Isti čvorovi iz prvih lista su brojani ${merges} puta.` : "Ovako malo lista ne pokazuje manu ovog rešenja."}` });
      return f;
    },
    draw(f) {
      const m = [counter(`čvorova u spajanjima do sada: ${f.total}`), ...rows(f.lists, (i) => (f.pre && i === f.at ? "active" : "idle"), (i) => (i === f.at && !f.pre ? "active" : "ghost"))];
      m.push(label("lo", OUT - 12, "result"), ...chain("out", f.result, OUT, { state: (n) => (f.done ? "found" : f.pre ? "compare" : f.fresh != null && n.id.startsWith(f.fresh + "_") ? "active" : "seen") }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Složeniji zadatak se svede na jednostavniji koji je već rešen. Spoj prvih i lista je jedna uređena lista. Ako se s njom spoji sledeća, dobija se spoj prvih i + 1. Posle k koraka je gotovo.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog kruga je <code>result</code> uređen i sadrži tačno čvorove iz lista koje su bile na redu. <code>merge</code> od dve uređene liste pravi uređenu, pa to važi i posle kruga. Prazna lista ne menja ništa.</p>`],
      ["Gde nestaje vreme", `
        <p>Neka je lista k i neka su sve jednako duge, po m čvorova. Prvo spajanje dobija m i m čvorova, drugo 2m i m, treće 3m i m. Ukupno je to oko k²m / 2. Pošto je k · m = n, dobija se k · n / 2.</p>
        <p>Drugim rečima, čvor iz prve liste učestvuje u svakom spajanju, a svaki put je već bio na pravom mestu. Za 2.000 lista od po pet čvorova to je oko deset miliona koraka, iako čvorova ima deset hiljada.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · n)</b>, gde je n ukupan broj čvorova. Kad je k mali stalan broj, to je isto što i O(n), i rešenje je sasvim dobro.</p>
        <p><b>Memorija, O(1).</b> Spajanje samo menja veze.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>type List = ...</code> unutar funkcije daje kratko ime dugačkom tipu, i važi samo u njoj.</li>
        <li><code>fn merge</code> je unutrašnja funkcija, da bi se sve moglo nalepiti u LeetCode odjednom.</li>
        <li><code>result = merge(result, list)</code> preda staru vrednost i odmah upiše novu. Kompajler vidi da promenljiva između nije prazna duže od tog reda.</li>
        <li>Cela petlja može da se zapiše i kao <code>lists.into_iter().fold(None, merge)</code>.</li></ul>`],
    ],
  };

  // ---------- 3. hip ----------
  const less = (x, y) => x.v < y.v || (x.v === y.v && x.i < y.i);
  /** Isti raspored kao BinaryHeap: rupa siđe do dna, pa se element popne na svoje mesto. */
  function up(h, p) { while (p) { const q = (p - 1) >> 1; if (!less(h[p], h[q])) break; [h[p], h[q]] = [h[q], h[p]]; p = q; } }
  const push = (h, x) => { h = [...h, x]; up(h, h.length - 1); return h; };
  function pop(h) {
    h = [...h]; const last = h.pop(); if (!h.length) return h;
    h[0] = last; let p = 0;
    while (2 * p + 1 < h.length) { let c = 2 * p + 1; if (c + 1 < h.length && less(h[c + 1], h[c])) c++; [h[p], h[c]] = [h[c], h[p]]; p = c; }
    up(h, p); return h;
  }
  const TREE = [[612, 62], [532, 142], [692, 142], [492, 222], [572, 222], [652, 222]], TW = 56, TH = 32;

  const heap = {
    id: "hip", tab: "3. Hip", name: "Hip sa počecima", file: "heap", title: "Počeci svih lista čekaju u hipu", height: HEIGHT,
    time: "O(n log k)", space: "O(k)",
    lead: "Sledeći čvor je uvek početak neke liste. Hip čuva po jedan podatak za svaku listu i najmanji drži na vrhu, pa ne treba svaki put porediti sve.",
    pro: "Čvorovi izlaze redom, pa može da se stane kad god, i radi i kad liste tek stižu", con: "Svaki čvor prođe kroz hip, i kad iz iste liste dolazi deset uzastopnih",
    why: [["Prednost", "Prvi čvor rezultata je poznat odmah, a ne tek kad se sve spoji."], ["Mana", "Dodatna memorija za hip, i dva uređivanja hipa po čvoru."]],
    frames(input) {
      const left = toNodes(input.lists), k = left.length, n = left.flat().length, f = []; let h = []; const result = [];
      const snap = (o) => f.push({ lists: left.map((l) => [...l]), heap: h, result: [...result], ...o });
      snap({ hl: ["let mut heap = BinaryHeap::with_capacity(lists.len());"], say: `Hip je struktura koja na vrhu uvek drži najveći element, a uz <code>Reverse</code> najmanji. U njemu nikad neće biti više od ${k} ${plural(k, "elementa", "elementa", "elemenata")}, po jedan za svaku listu.` });
      let pushed = 0;
      left.forEach((l, i) => {
        if (!l.length) return snap({ at: i, hl: ["if let Some(node) = list"], say: `Lista ${i} je prazna, nema početak, i u hip ne ulazi.` });
        h = push(h, { v: l[0].v, i }); pushed++;
        snap({ at: i, fresh: i, hl: ["heap.push(Reverse((node.val, i)));"], say: pushed === 1 ? `Iz liste ${i} u hip ulazi par: vrednost ${l[0].v} i redni broj liste, ${i}. Bez rednog broja se kasnije ne bi znalo odakle je broj došao.` : `Iz liste ${i} ulazi ${l[0].v}. ${h[0].i === i ? "Manji je od svih, pa se penje na vrh." : `Na vrhu ostaje ${h[0].v}.`}` });
      });
      let told = false;
      while (h.length) {
        const top = h[0], count = result.length, tie = h.some((x) => x !== top && x.v === top.v);
        snap({ top: top.i, hl: ["while let Some(Reverse((_, i))) = heap.pop()", "let mut node = lists[i].take().unwrap();"], say: count === 0 ? `Na vrhu je ${top.v}, iz liste ${top.i}. To je najmanji od svih početaka, pa i od svih čvorova uopšte. <code>pop</code> ga skida, a čvor se uzima iz liste ${top.i}.` : tie ? `Na vrhu je ${top.v}, a ista vrednost čeka i iz druge liste. Kod jednakih odlučuje drugi deo para, manji redni broj liste.` : `Na vrhu je ${top.v}, iz liste ${top.i}.` });
        h = pop(h); result.push(left[top.i].shift());
        const next = left[top.i][0];
        if (next) h = push(h, { v: next.v, i: top.i });
        snap({ fresh: next ? top.i : null, at: next ? null : top.i, newest: true, hl: next ? ["lists[i] = node.next.take();", "heap.push(Reverse((next.val, i)));", "tail = &mut tail.insert(node).next;"] : ["lists[i] = node.next.take();", "tail = &mut tail.insert(node).next;"], say: next ? (told ? `${top.v} ide u rezultat, a iz liste ${top.i} u hip ulazi ${next.v}.` : `Čvor ${top.v} ide na kraj rezultata. Lista ${top.i} sada počinje sa ${next.v}, i taj broj ulazi u hip umesto prethodnog. Ostale liste se nisu ni pogledale.`) : `${top.v} ide u rezultat. Lista ${top.i} je potrošena, pa hip ostaje manji za jedan.` });
        if (next) told = true;
      }
      const out = values(result);
      snap({ done: true, answer: out, hl: ["let mut head = None;"], say: n ? `Hip je prazan, dakle sve liste su potrošene. Vraća se ${arrows(out)}.` : "Hip je prazan od početka, pa se petlja ne izvrši. Vraća se <code>None</code>." });
      return f;
    },
    draw(f) {
      const m = [...rows(f.lists, (i, n, j) => (j === 0 ? (f.top === i ? "compare" : f.fresh === i ? "active" : "seen") : "idle"), (i) => (i === f.at ? "active" : "ghost")), mark.text("lh", 612, 44, f.heap.length ? "hip" : "hip je prazan", { anchor: "middle", cls: "label", size: 15 })];
      f.heap.forEach((x, p) => {
        const [cx, y] = TREE[p];
        if (p) { const [px, py] = TREE[(p - 1) >> 1]; m.push(mark.link("t" + p, px, py + TH + (p > 2 ? 22 : 22), cx, y - 3)); }
        m.push(mark.cell("h" + x.i, cx - TW / 2, y, TW, TH, x.v, { size: 17, sub: `lista ${x.i}`, state: f.top === x.i ? "compare" : f.fresh === x.i ? "active" : "idle" }));
      });
      m.push(label("lo", OUT - 12, "rezultat"), ...chain("out", f.result, OUT, { state: (n, i) => (f.done ? "found" : f.newest && i === f.result.length - 1 ? "active" : "seen") }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Najmanji od k početaka može da se nađe i tako što se svaki put pogledaju svi. Ali između dva koraka se promeni samo <b>jedan</b> od njih. Bilo bi šteta zaboraviti sve što se o ostalima već zna.</p>
        <p>Hip baš to pamti. Najmanji je na vrhu, a kad se jedan element zameni drugim, dovoljno je popraviti jednu granu stabla, dakle oko log k poređenja. Kako radi iznutra, opisano je na stranici <a href="../../concepts/binaryheap.html">BinaryHeap</a>.</p>`],
      ["Kako čitati sliku", `
        <p>Desno je hip, nacrtan kao stablo: nijedan element nije veći od onih ispod sebe. Levi i desni sused se među sobom ne porede, i zato hip nije isto što i uređen niz. Ispod vrednosti piše iz koje je liste.</p>`],
      ["Zašto je tačno", `
        <p>U hipu je u svakom trenutku početak svake liste koja još nije potrošena. Svaki preostali čvor je ili početak ili stoji iza nekog početka koji nije veći od njega. Zato je vrh hipa najmanji od svih preostalih čvorova, i sme da ide na kraj rezultata.</p>`],
      ["Zašto u hip ide redni broj, a ne čvor", `
        <p>Bilo bi prirodno ubaciti sam čvor. Ali hip mora da ume da poredi svoje elemente, a <code>ListNode</code> sa LeetCode-a to ne podržava. Trebalo bi napraviti omotač i za njega napisati <code>Ord</code>, <code>PartialOrd</code>, <code>Eq</code> i <code>PartialEq</code>, dakle dvadesetak redova.</p>
        <p>Par <code>(vrednost, redni broj)</code> već ume da se poredi: prvo po vrednosti, pa kod jednakih po rednom broju. Čvorovi za to vreme ostaju u nizu <code>lists</code>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log k).</b> Svaki čvor jednom uđe u hip i jednom izađe iz njega, a u hipu nikad nema više od k elemenata. Za 1.000 lista je log k oko 10.</p>
        <p><b>Memorija, O(k)</b> za hip. Rezultat se pravi od postojećih čvorova.</p>`],
      ["Jedan skok manje", `
        <p>Kad lista ima još čvorova, <code>pop</code> i <code>push</code> uređuju hip dvaput. Metoda <code>peek_mut</code> dozvoljava da se vrednost na vrhu samo promeni, pa se hip uredi jednom. U probnom merenju je to pomoglo kad je lista malo, a duge su. Kod je malo zapetljaniji, jer se potrošena lista ipak mora skinuti sa vrha.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>BinaryHeap</code> na vrhu drži <b>najveći</b> element. <code>Reverse</code> obrće poređenje, pa na vrh dolazi najmanji. Vidi <a href="../../concepts/reverse.html">Reverse</a>.</li>
        <li><code>while let Some(Reverse((_, i)))</code> u jednom potezu skida omotač i rastavlja par. Vrednost nije potrebna, jer je i u samom čvoru.</li>
        <li><code>lists[i].take().unwrap()</code> sme, jer se u hip prijavljuju samo liste koje imaju početak.</li>
        <li><code>with_capacity(lists.len())</code> zauzme mesto unapred. Hip posle toga više ne raste.</li></ul>`],
    ],
  };

  // ---------- 4. u parovima ----------
  const pairwise = {
    id: "parovi", tab: "4. U parovima", name: "Spajanje u parovima", file: "pairwise", best: true, technique: ["Merging sorted arrays", "Divide and conquer"], title: "Spajaj u parovima, kao na turniru", height: HEIGHT,
    time: "O(n log k)", space: "O(1)",
    lead: "Opet samo spajanje dve liste, ali drugim redom: prva sa drugom, treća sa četvrtom, pa dobijene opet u parovima. Broj lista se u svakom krugu prepolovi.",
    pro: "Najbolja složenost bez ikakve dodatne memorije, i isto spajanje kao u zadatku 21", con: "Nijedan čvor rezultata nije konačan dok se ne završi poslednji krug",
    why: [["Prednost", "Svaki čvor učestvuje u najviše log k spajanja, a ne u k."], ["Na šta paziti", "Kad je lista neparan broj, jedna nema par i samo čeka sledeći krug."]],
    frames(input) {
      const lists = toNodes(input.lists), k = lists.length, f = []; let total = 0, merges = 0, gap = 1, round = 0;
      const gone = new Set(), snap = (o) => f.push({ lists: lists.map((l) => [...l]), gone: [...gone], total, gap: gap < k ? gap : null, round, ...o });
      snap({ hl: ["let mut gap = 1;"], say: k > 1 ? `Promenljiva <code>gap</code> kaže koliko su udaljene dve liste koje se spajaju. U prvom krugu je to 1: lista 0 sa listom 1, lista 2 sa listom 3.` : k ? "Lista je samo jedna, pa <code>gap</code> odmah nije manji od broja lista i petlja se neće ni izvršiti." : "Lista uopšte nema. Petlja se neće izvršiti, pa se neće ni pristupiti listi koje nema." });
      while (gap < k) {
        round++;
        let last = -1;
        for (let i = 0; i < k - gap; i += 2 * gap) {
          const j = i + gap, a = lists[i], b = lists[j], c = cost(a, b);
          snap({ pair: [i, j], hl: ["for i in (0..lists.len() - gap).step_by(2 * gap)", "let (left, right) = (lists[i].take(), lists[i + gap].take());"], say: round === 1 && i === 0 ? `Prvi par su liste 0 i 1. <code>take</code> ih izvadi iz niza, a na njihovim mestima ostavi <code>None</code>. Inače bi trebalo držati dve promenljive reference u isti niz, što Rust ne dozvoljava.` : i === 0 ? `${round}. krug: razmak je sada ${gap}, pa se spajaju liste 0 i ${j}. ${a.length && b.length ? "Obe su nastale u prethodnim krugovima ili su čekale na red." : ""}` : `Sledeći par su liste ${i} i ${j}.` });
          lists[i] = merge(a, b); lists[j] = []; gone.add(j); total += c; merges++; last = i;
          snap({ made: i, hl: ["lists[i] = merge(left, right);"], say: c ? `Spojena lista ostaje na mestu ${i}. U spajanju je učestvovalo ${nodes(c)}, a ukupno do sada ${total}.` : `${b.length || a.length ? `Jedna od njih je prazna, pa je rezultat ona druga, bez ijednog koraka.` : "Obe su prazne, pa je i rezultat prazan."}` });
        }
        const alone = last + 2 * gap;
        const rest = alone < k ? alone : null;
        gap *= 2;
        snap({ alone: rest, hl: ["gap *= 2;"], say: `${rest != null ? `Lista ${rest} u ovom krugu nije imala par, pa samo čeka. ` : ""}Krug je gotov, i razmak se udvostručava na ${gap}. ${gap < k ? `Ostalo je ${listsText(k - gone.size)}.` : `To nije manje od ${k}, pa petlja staje.`}` });
      }
      const out = values(lists[0] ?? []);
      snap({ done: true, answer: out, hl: ["lists.into_iter().next().flatten()"], say: k ? `Sve se skupilo na mestu 0. Vraća se ${arrows(out)}. ${merges > 1 ? `Bilo je ${round} ${plural(round, "krug", "kruga", "krugova")}, i kroz spajanja je prošlo ukupno ${total} ${plural(total, "čvor", "čvora", "čvorova")}.` : ""}` : "Niz je prazan, pa <code>next</code> daje <code>None</code>, i to je odgovor. Pristup preko <code>lists[0]</code> bi ovde prekinuo program." });
      return f;
    },
    draw(f) {
      const m = [counter(f.round ? `${f.round}. krug · čvorova u spajanjima do sada: ${f.total}` : "pre prvog kruga")];
      if (!f.lists.length) return [...m, ...rows([])];
      f.lists.forEach((l, i) => {
        const on = f.pair?.includes(i), gone = f.gone.includes(i);
        m.push(mark.text("r" + i, 22, rowY(i) + 21, i, { cls: "label", size: 15 }));
        m.push(...chain(i, l, rowY(i), { state: () => (f.done || f.made === i ? "found" : on ? (f.pair[0] === i ? "active" : "compare") : f.alone === i ? "seen" : "idle"), noneState: gone ? "dim" : on && !l.length ? "compare" : "ghost" }));
      });
      if (f.gap) m.push(mark.text("gap", W / 2, OUT, `razmak gap = ${f.gap}`, { anchor: "middle", cls: "strong", size: 18 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Na turniru ne igra jedan igrač protiv svih redom. Igraju se parovi, pobednici opet čine parove, i posle nekoliko krugova ostaje jedan. Sa 1.000 igrača krugova je samo deset.</p>
        <p>Isto važi za liste. Posao jednog kruga je uvek približno isti, jer svaki čvor učestvuje u najviše jednom spajanju. Bitno je dakle da <b>krugova</b> bude malo, a u svakom se broj lista prepolovi. To je primer postupka <a href="../../concepts/podeli-pa-vladaj.html">podeli pa vladaj</a>.</p>`],
      ["U čemu je razlika prema jednoj po jednoj", `
        <p>Oba rešenja pozivaju istu funkciju <code>merge</code>, i to isti broj puta: k − 1. Razlikuje se samo redosled. Kad se uvek dodaje na isti rezultat, jedna strana je dugačka, a druga kratka, i duga se prelazi iznova. Kad se spajaju parovi, obe strane su približno jednake, pa nijedan čvor ne putuje često.</p>
        <p>Uporedi brojač čvorova u ove dve scene. Na šest kratkih lista je razlika mala, a raste sa brojem lista.</p>`],
      ["Kako se parovi nalaze u nizu", `
        <p>Nov niz nije potreban. Spojena lista ostaje na mestu leve, a desno mesto ostaje prazno. Posle prvog kruga su zauzeta mesta 0, 2, 4…, posle drugog 0, 4, 8… Razmak između dve susedne je <code>gap</code>, a između dva para <code>2 * gap</code>.</p>
        <pre>gap = 1:   0+1   2+3   4+5
gap = 2:   0+2         4
gap = 4:   0+4</pre>
        <p>Gornja granica petlje je <code>lists.len() - gap</code>. Tako desna lista para sigurno postoji, a ona bez para se preskoči.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog kruga svaki čvor je u tačno jednoj listi, i sve liste su uređene, jer <code>merge</code> od uređenih pravi uređenu. Kad <code>gap</code> dostigne broj lista, jedino mesto koje još može da bude zauzeto je 0.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log k).</b> Krugova je log k zaokruženo naviše, a u svakom se pređe najviše n čvorova. Za 1.000 lista i 10.000 čvorova to je najviše sto hiljada koraka. Jedna po jedna bi ih imala oko pet miliona.</p>
        <p><b>Memorija, O(1).</b> Međurezultati stoje u samom nizu <code>lists</code>, a čvorovi se samo drugačije povezuju. Rekurzivna verzija bi trošila i log k mesta na steku.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>lists[i].take()</code> vadi listu iz niza i ostavlja <code>None</code>. Vidi <a href="../../concepts/take.html">take</a>.</li>
        <li><code>(0..lists.len() - gap).step_by(2 * gap)</code> je bezbedno: uslov petlje kaže da je <code>gap</code> manji od dužine, pa oduzimanje ne može da ode ispod nule. Vidi <a href="../../concepts/step-by.html">step_by</a>.</li>
        <li><code>lists.into_iter().next()</code> daje prvi element, ako postoji. Tip je <code>Option&lt;Option&lt;Box&lt;ListNode&gt;&gt;&gt;</code>: spoljni sloj kaže ima li lista uopšte, a unutrašnji ima li čvorova. <code>flatten</code> ih spoji u jedan.</li>
        <li>Broj koraka u <code>while</code> petlji ne zavisi od praznih lista. Njihovo spajanje je gotovo odmah.</li></ul>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Kad se mnogo stvari spaja u jednu, redosled spajanja je važan. Spajaj ono što je slične veličine. Isto pravilo važi za spajanje tekstova, uređenih datoteka i velikih brojeva.</p>`],
    ],
  };

  LC.start({
    number: 23, title: "Merge k Sorted Lists", difficulty: "Teško", url: "https://leetcode.com/problems/merge-k-sorted-lists/",
    meta: {
      date: "2026-12-13",
      card: "spajanje-uredjenih",
      summary: "Spoji k sortiranih povezanih lista u jednu sortiranu.",
      topics: ["Linked list"],
      techniques: ["Divide and conquer", "Merging sorted arrays", "In-place modification", "Appending to a list tail", "Sorting"],
      structures: ["BinaryHeap", "Linked list", "Vec"],
      rust: ["Option<Box<T>>", "&mut Option", "enumerate", "if let", "mem::swap", "Option::insert", "Reverse", "step_by", "take", "while let", "with_capacity"],
    },
    input: {
      fields: [{ id: "lists", label: "lists", size: 34 }],
      presets: [
        { label: "Šest lista, jedna prazna", values: { lists: "1, 8 | 4, 6 | 2, 9 | | 3, 6 | 5, 7" } },
        { label: "LeetCode 1", values: { lists: "1, 4, 5 | 1, 3, 4 | 2, 6" } },
        { label: "LeetCode 2: nema lista", values: { lists: "[]" } },
        { label: "LeetCode 3: jedna prazna", values: { lists: "[[]]" } },
        { label: "Jedna duga i kratke", values: { lists: "10, 20, 30, 40, 50 | 15 | 35 | 5 | 60" } },
        { label: "Jednake vrednosti", values: { lists: "7, 7 | 7 | -7, 7" } },
      ],
      parse(q) {
        const text = q.lists.trim(), bracket = /^\[\s*\[/.test(text);
        const parts = text === "" || /^\[\s*\]$/.test(text) ? [] : bracket ? [...text.slice(1).matchAll(/\[([^\]]*)\]/g)].map((m) => m[1]) : text.split("|");
        const lists = parts.map((part, i) => {
          const v = part.split(/[\s,;→>]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t) || Math.abs(+t) > 999) throw new Error(`lista ${i}: „${t}“ nije broj od -999 do 999. Liste se razdvajaju znakom |.`); return +t; });
          if (v.length > MAX_LEN) throw new Error(`lista ${i}: za prikaz može najviše ${MAX_LEN} čvorova.`);
          if (v.some((x, j) => j && v[j - 1] > x)) throw new Error(`lista ${i}: brojevi moraju da budu poređani od manjeg ka većem.`);
          return v;
        });
        if (lists.length > MAX_K) throw new Error(`lists: za prikaz može najviše ${MAX_K} lista.`);
        if (lists.flat().length > MAX_N) throw new Error(`lists: za prikaz može ukupno najviše ${MAX_N} čvorova.`);
        return { lists };
      },
      random(rnd) {
        const range = rnd() < 0.5 ? 4 : 999, lists = []; let left = MAX_N;
        const k = Math.floor(rnd() * (MAX_K + 1));
        for (let i = 0; i < k; i++) {
          const len = Math.min(left, Math.floor(rnd() * 5)); left -= len;
          lists.push(Array.from({ length: len }, () => Math.floor(rnd() * (2 * range + 1)) - range).sort((a, b) => a - b));
        }
        return { lists };
      },
      /** Nezavisno od scena: sve zajedno, pa obično sortiranje. */
      valid: ({ lists }, ans) => String(ans) === String(lists.flat().sort((a, b) => a - b)),
    },
    scenes: [task, sorting, oneByOne, heap, pairwise],
    compare: {
      nLabel: "ukupan broj čvorova",
      layouts: [["short", "mnogo lista od po 5"], ["long", "uvek 10 lista"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, da raspored čvorova u memoriji ne zavisi od prethodnog merenja. Na osi je ukupan broj čvorova, najviše 10.000, koliko i zadatak dozvoljava. U prvom rasporedu broj lista raste (n / 5), a u drugom raste njihova dužina (n / 10). Vrednosti su nasumične. Pravljenje ulaza i oslobađanje rezultata se ne mere.",
      verdictTitle: "Izabrano: spajanje u parovima",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const x = (layout, n, f) => at(layout, n)[f] / at(layout, n).pairwise, ms = (v) => (v < 1e6 ? num(Math.round(v / 1e4) / 100) : round(v / 1e6));
        const S = at("short", 10000), L = at("long", 10000), s = x("short", 10000, "sort_nodes"), h = x("long", 10000, "heap");
        return `<p>Ima najbolju složenost, kao i hip, ali ne traži nikakvu dodatnu memoriju. Za 2.000 lista od po pet čvorova traje ${ms(S.pairwise)} ms, a spajanje jedne po jedne ${ms(S.one_by_one)} ms, dakle ${round(x("short", 10000, "one_by_one"))} puta duže. Za 100 čvorova u deset lista je ${round(x("long", 100, "heap"))} puta brže od hipa i ${round(x("long", 100, "sort_nodes"))} puta od sortiranja.</p>
        <ul><li><b>Zašto ne jedna po jedna:</b> ista funkcija pozvana lošijim redom. Za deset lista je razlika mala, a za hiljade odlučuje.</li>
        <li><b>Zašto ne hip:</b> ista složenost, ali svaki čvor dvaput prolazi kroz hip. ${h > 1.05 ? `Za deset dugih lista je ${round(h)} puta sporiji.` : h < 0.95 ? `Za deset dugih lista je doduše ${round(1 / h)} puta brži, ali na manjim ulazima zaostaje.` : "Za deset dugih lista je izjednačen, a na manjim ulazima zaostaje."} Nezamenljiv je kad liste nisu cele u memoriji.</li>
        <li><b>Zašto ne sortiranje:</b> lošija složenost i dodatni niz za sve čvorove.</li>
        <li><b>Gde izabrano gubi:</b> ${s < 0.95 ? `kad je lista mnogo, a kratke su. Za 2.000 lista od po pet čvorova je obično sortiranje ${round(1 / s)} puta brže, ${ms(S.sort_nodes)} prema ${ms(S.pairwise)} ms, iako mu je složenost lošija.` : `kad je lista mnogo, a kratke su, sortiranje mu je vrlo blizu: ${ms(S.sort_nodes)} prema ${ms(S.pairwise)} ms.`} Za deset dugih lista je odnos ${ms(L.sort_nodes)} prema ${ms(L.pairwise)} ms.</li></ul>`;
      },
      article: [
        ["Kako čitati ova četiri rešenja", `
          <p>Drugo i četvrto rešenje su isti kod, pozvan drugim redom. Treće ne spaja cele liste, nego stalno bira najmanji početak. Prvo zaboravi da liste postoje.</p>
          <p>Složenosti se razlikuju samo u jednom činiocu po čvoru: k za jednu po jednu, log k za hip i parove, log n za sortiranje. Koji je od njih najmanji zavisi od oblika ulaza.</p>`],
        ["Zašto sortiranje prolazi tako dobro", `
          <p>Izaberi raspored „mnogo lista od po 5“. Broj lista je petina broja čvorova, pa je log k samo za oko dva manji od log n. Teorijska prednost je tada mala, i odlučuje cena jednog koraka.</p>
          <p>Kod spajanja lista procesor u svakom koraku pogađa da li se ide dalje ili se skreće. Kod nasumičnih brojeva pogreši često, a svaka greška košta petnaestak taktova. Uz to, sledeći čvor se ne zna dok se ne pročita prethodni. Sortiranje iz biblioteke je napisano tako da najveći deo poređenja radi bez takvog pogađanja, i nad nizom u kom su svi elementi unapred dostupni.</p>
          <p>Zato vredi zapamtiti oba zaključka. Složenost kaže šta će se dogoditi kad ulaz dovoljno poraste. Merenje kaže da li je u ovom zadatku dovoljno porastao.</p>`],
        ["Kada se linije razdvajaju", `
          <p>U prvom rasporedu broj lista raste zajedno sa n, pa spajanje jedne po jedne raste sa kvadratom: na dugim ulazima deset puta više čvorova znači i preko sto puta duže vreme. Ostale tri linije idu skoro uporedo.</p>
          <p>U drugom rasporedu je k uvek 10. Tada su i k · n i n log k običan umnožak od n, pa su sve četiri linije blizu jedna druge. Loše rešenje se, dakle, na pogrešno izabranom ulazu uopšte ne primeti.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Sve je u memoriji, a važna je garancija:</b> spajanje u parovima.</li>
          <li><b>Mnogo vrlo kratkih lista:</b> sortiranje. Kraće je i brže.</li>
          <li><b>Podaci stižu iz datoteka ili preko mreže, ili treba samo prvih nekoliko:</b> hip. On u memoriji drži samo po jedan element iz svakog izvora. Tako rade baze podataka kad spajaju uređene datoteke.</li>
          <li><b>Dve ili tri liste:</b> jedna po jedna. Nema razloga za bilo šta složenije.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pregled svih početaka za svaki čvor.</b> Isti izbor kao kod hipa, ali bez pamćenja, pa je O(k · n). Složenost je kao kod jedne po jedne, a ideja kao kod hipa.</li>
          <li><b>Podela na pola rekurzijom.</b> Spoji se leva polovina lista, pa desna, pa te dve. Broj spajanja i složenost su isti kao kod izabranog rešenja, uz log k poziva na steku. To je ista ideja, gledana odozgo.</li>
          <li><b>Hip sa samim čvorovima.</b> Traži omotač sa sopstvenim poređenjem, a radi isto što i hip sa parovima.</li>
          <li><b>Stablo pobednika.</b> Srodnik hipa koji za svaki čvor napravi tačno log k poređenja. Koristi se u bazama podataka, ali je kod duži, a složenost ista.</li>
          <li><b>Brojanje po vrednosti.</b> Vrednosti su između −10.000 i 10.000, pa bi čvorovi mogli da se razvrstaju u 20.001 fioku. Vreme bi zavisilo i od opsega, što za kratke ulaze znači mnogo praznog hoda.</li></ul>`],
      ],
    },
  });
})();
