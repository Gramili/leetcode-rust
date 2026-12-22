// Heapsort: od sortiranja izborom do gomile napravljene odozdo. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const R = 38, S = 44, P = 54, AREA = 110, TOP = 62, LEVEL = 60, ROW = 296;
  const left = (i, n) => AREA + (W - 24 - AREA - (n * P - (P - S))) / 2 + i * P;
  const sorted = (nums) => [...nums].sort((a, b) => a - b);
  const sortedText = (nums) => sorted(nums).join(", ");
  const list = (a) => `[${a.join(", ")}]`;
  const code = (s) => `<code>${s}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const steps = (n) => `${n} ${plural(n, "korak", "koraka", "koraka")}`;
  const compares = (n) => `${n} ${plural(n, "poređenje", "poređenja", "poređenja")}`;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  // Jednaki brojevi dobijaju slova a, b, c po redosledu na ulazu, da se vidi da li ga zadržavaju.
  const items = (nums) => nums.map((v, id) => {
    const same = nums.filter((x) => x === v).length > 1;
    return { v, id, t: same ? `${v}${"abcdefghij"[nums.slice(0, id).filter((x) => x === v).length]}` : String(v) };
  });
  const swap = (a, i, j) => { [a[i], a[j]] = [a[j], a[i]]; };
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const up = (i) => Math.floor((i - 1) / 2);
  const depthOf = (i) => Math.floor(Math.log2(i + 1));

  // ---------- crtanje: isti niz kao stablo i kao red polja ----------
  /** Mesto polja i u stablu: red je dubina, a u redu ide sleva nadesno. */
  const spot = (i, x0 = 40, width = W - 80, top = TOP, level = LEVEL) => {
    const d = depthOf(i), k = i + 1 - 2 ** d;
    return { x: x0 + (width * (k + 0.5)) / 2 ** d, y: top + d * level };
  };
  const wire = (key, p, q, r, state) => {
    const an = Math.atan2(q.y - p.y, q.x - p.x), c = Math.cos(an) * (r / 2 + 2), s = Math.sin(an) * (r / 2 + 2);
    return mark.link(key, p.x + c, p.y + s, q.x - c, q.y - s, { state });
  };
  /**
   * f.a je niz, f.size je dužina dela koji je još u stablu, f.look(i) stanje polja (isto u stablu i u redu),
   * f.edge(i) stanje veze od i ka roditelju.
   */
  function both(f, n) {
    const m = [label("rl", 24, ROW + 27, "niz")];
    for (let i = 1; i < f.size; i++) m.push(wire("w" + i, spot(up(i)), spot(i), R, f.edge?.(i) ?? "idle"));
    f.a.forEach((x, i) => {
      const state = i >= (f.known ?? n) ? "found" : f.look?.(i) ?? "idle";
      if (i < f.size) {
        const p = spot(i), side = i > 0 && i % 2 === 1 ? -1 : 1;
        m.push(mark.cell("t" + x.id, p.x - R / 2, p.y - R / 2, R, R, x.t, { round: true, size: 16, state }));
        m.push(label("ti" + i, p.x + side * (R / 2 + 5), p.y - 10, i, { anchor: side < 0 ? "end" : "start", size: 12 }));
      }
      m.push(mark.cell("a" + x.id, left(i, n), ROW, S, S, x.t, { size: 17, state, sub: String(i) }));
    });
    if (f.known != null && f.known < n) m.push(label("kl", (left(f.known, n) + left(n - 1, n) + S) / 2, ROW - 10, f.known === n - 1 ? "gotov" : "uređeno", { anchor: "middle" }));
    if (f.note) m.push(mark.text("note", W - 24, 22, f.note, { anchor: "end", cls: "strong", size: 15 }));
    if (f.phase) m.push(label("phase", 24, 22, f.phase));
    return m;
  }

  /** Spuštanje od mesta i u prvih `size` polja: { path, compares, stop } i izmenjen niz. */
  function sink(a, i, size, onStep) {
    const path = [i];
    let compared = 0;
    for (;;) {
      let child = 2 * i + 1;
      if (child >= size) return { path, compared, why: "leaf" };
      const two = child + 1 < size, kids = two ? [child, child + 1] : [child];
      if (two) { compared++; if (a[child + 1].v > a[child].v) child++; }
      compared++;
      if (a[child].v <= a[i].v) return { path, compared, why: "ok", kids, child };
      const from = i, down = a[i], rise = a[child];
      swap(a, i, child);
      i = child; path.push(i);
      onStep?.({ from, to: i, down, rise, harm: two && a[kids[0] === i ? kids[1] : kids[0]].v < rise.v, compared });
    }
  }
  const heapify = (a) => { for (let i = Math.floor(a.length / 2) - 1; i >= 0; i--) sink(a, i, a.length); };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najveći na vrhu: kad ga skineš, nov najveći je skoro spreman", height: 372,
    lead: "Dat je niz brojeva. Poređaj ih od najmanjeg do najvećeg, u istom nizu, <b>bez dodatne memorije</b> i tako da nijedan raspored ulaza ne bude spor.",
    article: [
      ["Zadatak svojim rečima", `
        <p><a href="../merge_sort/index.html">Merge sort</a> je uvek O(n log n), ali traži pomoćni niz. <a href="../quicksort/index.html">Quicksort</a> radi u istom nizu, ali nema garanciju. Pitanje je da li može oboje: isti niz i siguran najgori slučaj.</p>`],
      ["Od čega se polazi", `
        <p>Najprostiji postupak bez dodatne memorije je: nađi najveći, stavi ga na kraj, pa ponovi sa ostatkom. Uređeni deo raste s kraja, i ništa se ne traži sa strane.</p>
        <p>Skupo je samo traženje. Posle n − 1 poređenja zna se najveći, a sve ostalo što je usput saznato baci se, i sledeći krug kreće iz početka. Ako negde piše da je 8 veće od 3, ne treba to pitati ponovo.</p>`],
      ["Ključno zapažanje", `
        <p>Rezultati poređenja se mogu čuvati u <b>samom rasporedu niza</b>. Zamisli niz kao stablo: ispod polja <code>i</code> su polja <code>2i + 1</code> i <code>2i + 2</code>. Nijedna strelica se ne pamti, mesta se računaju. Ako nijedan roditelj nije manji od svoje dece, to je <b>gomila</b> (engl. <i>heap</i>), i najveći je uvek na mestu 0.</p>
        <p>Kad se vrh zameni sa poslednjim, najveći je na svom konačnom mestu, a pravilo može da bude narušeno samo na vrhu. Popravlja se jednom granom, od vrha naniže, a grana ima oko log₂ n polja. Svi ostali odnosi su i dalje poznati.</p>`],
      ["Gomila nije uređen niz", `
        <p>Zna se odnos roditelja i deteta, a o dva brata ništa. Zato je gomila jeftinija od uređenog niza, a dovoljna za pitanje „ko je najveći“. Isto to pitanje postavljaju prioritetni red i <a href="../dijkstra/index.html">Dijkstrin algoritam</a>; gotov tip u Rustu je ${concept("binaryheap", "BinaryHeap")}.</p>`],
    ],
    frames({ nums }) {
      const n = nums.length, f = [], a = items(nums);
      const snap = (o) => f.push({ a: [...a], size: 0, ...o });
      let best = 0;
      a.forEach((x, i) => { if (x.v > a[best].v) best = i; });
      snap({ look: (i) => (i === best ? "active" : "compare"), note: `za prvi broj: ${compares(n - 1)}`, say: `Najveći je ${code(a[best].t)}, ali da bi se to znalo, pregledan je ceo niz: ${compares(n - 1)}. Za sledećeg bi opet trebao skoro ceo prolaz. Šteta je što se ishodi tih poređenja nigde ne čuvaju.` });
      const kid = n > 4 ? 1 : 0, fam = [kid, 2 * kid + 1, 2 * kid + 2].filter((i) => i < n);
      snap({ size: n, look: (i) => (fam.includes(i) ? "active" : "idle"), edge: (i) => (fam.slice(1).includes(i) ? "active" : "idle"), say: `Isti niz, nacrtan i kao stablo. Ništa se nije pomerilo: ispod polja ${code("i")} su polja ${code("2i + 1")} i ${code("2i + 2")}. Na primer, ispod polja ${kid} ${fam.length > 2 ? `su polja ${fam[1]} i ${fam[2]}` : `je samo polje ${fam[1]}`}. Isto polje je istaknuto na oba mesta.` });
      const bad = a.map((x, i) => i).filter((i) => i > 0 && a[i].v > a[up(i)].v);
      snap({ size: n, look: (i) => (bad.includes(i) ? "compare" : "seen"), edge: (i) => (bad.includes(i) ? "compare" : "idle"), say: bad.length ? `Pravilo koje želimo: <b>nijedno dete nije veće od roditelja</b>. Ovde je narušeno na istaknutim vezama, a takvih ima ${bad.length}.` : "Pravilo koje želimo: <b>nijedno dete nije veće od roditelja</b>. Ovde već svuda važi." });
      heapify(a);
      snap({ size: n, look: (i) => (i === 0 ? "active" : "seen"), say: `Posle sređivanja pravilo važi svuda, i niz je <b>gomila</b>. Najveći, ${code(a[0].t)}, stoji na mestu 0, i ne mora da se traži.${n > 2 ? " O redosledu braće pravilo ne kaže ništa, pa niz još nije uređen." : ""}` });
      const top = a[0], tail = a[n - 1];
      swap(a, 0, n - 1);
      snap({ size: n - 1, known: n - 1, look: (i) => (i === 0 ? "compare" : "seen"), say: `Vrh i poslednji menjaju mesta. ${code(top.t)} je na svom <b>konačnom mestu</b>, a gomila je kraća za jedan. Uređeni deo raste s kraja istog niza, pa dodatna memorija ne treba. Sporan je samo nov vrh, ${code(tail.t)}.` });
      const res = sink(a, 0, n - 1);
      snap({ size: n - 1, known: n - 1, look: (i) => (res.path.includes(i) ? "active" : "seen"), edge: (i) => (res.path.includes(i) ? "active" : "idle"), note: `za sledeći broj: ${compares(res.compared)}`, say: n === 2 ? "Ostao je samo jedan broj, i on je na svom mestu." : `${code(tail.t)} se spušta samo niz jednu granu, i opet je najveći preostali na vrhu. Trebalo je ${compares(res.compared)}, a traženje iz početka bi uzelo ${n - 2}. Na milion brojeva to je najviše oko <b>40 umesto milion</b>.` });
      for (let end = n - 2; end > 0; end--) { swap(a, 0, end); sink(a, 0, end); }
      snap({ size: 0, known: 0, answer: a.map((x) => x.v).join(", "), say: `Ponavljanjem istog koraka uređeni deo dođe do početka: ${code(list(a.map((x) => x.v)))}. Ostaje pitanje kako se od običnog niza najjeftinije napravi gomila.` });
      return f;
    },
    draw: (f, { nums }) => both(f, nums.length),
  };

  // ---------- 1. izbor ----------
  const selection = {
    id: "izbor", tab: "1. Izbor najvećeg", name: "Izbor najvećeg", file: "selection", title: "Izbor: svaki put traži iz početka", height: 260,
    time: "O(n²)", space: "O(1)",
    lead: "Nađi najveći među neuređenima, zameni ga sa poslednjim neuređenim, pa ponovi. Ovo je polazna ideja, bez gomile.",
    pro: "Jedna petlja u petlji, i najviše n − 1 zamena", con: "Uvek svih n(n − 1)/2 poređenja, i kad je niz već uređen",
    article: [
      ["Ideja", `
        <p>Desni deo niza je uređen i u njemu su najveći. U svakom krugu se prođe levi deo, nađe se najveći i zameni sa poslednjim u tom delu. Uređeni deo je tada duži za jedan.</p>`],
      ["Zašto je tačno", `
        <p>Posle prvog kruga je najveći na kraju, i tamo mu je mesto. Posle drugog je drugi najveći ispred njega. U svakom trenutku nijedan broj u levom delu nije veći od bilo kog u desnom, pa se desni više ne dira.</p>`],
      ["Gde nastaje šteta", `
        <p>Krug pronađe najveći, ali zaboravi sve ostalo. Ako su 7 i 9 poređeni u prvom krugu, i jedan od njih ostane, isti parovi se porede opet i opet. Zbir je <code>(n − 1) + (n − 2) + … + 1</code>, dakle 499.500 poređenja za 1.000 brojeva, za <b>svaki</b> raspored. Test u ${code("lib.rs")} broji baš to.</p>
        <p>Sledeća dva rešenja rade isto što i ovo, i uređeni deo im isto raste s kraja. Menja se samo način na koji se dolazi do najvećeg.</p>`],
      ["Složenost", `
        <p><b>Vreme O(n²)</b>, bez izuzetka. <b>Memorija O(1).</b> Zamena ima najviše n − 1, manje nego kod drugih prostih postupaka, pa izbor ima smisla kad je premeštanje mnogo skuplje od poređenja.</p>`],
      ["Zamke i detalji u Rustu", `
        <ul><li>${code("(1..v.len()).rev()")} za prazan niz ne uradi ništa, jer je opseg prazan. Da piše ${code("v.len() - 1")}, program bi za dužinu 0 otišao ispod nule.</li>
        <li>Zamena dalekih polja kvari stabilnost, kao i kod gomile.</li>
        <li>${code("largest")} je mesto, a ne vrednost. Tako ne treba ${code("Copy")}, dovoljno je ${code("Ord")}.</li></ul>`],
    ],
    frames({ nums }) {
      const n = nums.length, a = items(nums), f = [];
      let total = 0;
      const snap = (o) => f.push({ a: [...a], total, ...o });
      snap({ end: n - 1, rounds: [], hl: ["for end in (1..v.len()).rev() {"], say: `Uređeni deo je na početku prazan. Tražimo najveći od ${n} brojeva, da ga stavimo na mesto ${n - 1}.` });
      const rounds = [];
      for (let end = n - 1; end > 0; end--) {
        let largest = 0;
        for (let i = 1; i <= end; i++) if (a[i].v > a[largest].v) largest = i;
        total += end; rounds.push(end);
        snap({ end, rounds: [...rounds], largest, hl: ["if v[i] > v[largest] {"], say: end === n - 1 ? `Prolaz kroz svih ${n}: najveći je ${code(a[largest].t)}. Cena je ${compares(end)}.` : end === n - 2 ? `Novi krug kreće <b>iz početka</b>, iako su ovi brojevi maločas već poređeni. Najveći je ${code(a[largest].t)}, opet ${compares(end)}.` : `Najveći među preostalih ${end + 1} je ${code(a[largest].t)}: još ${compares(end)}.` });
        const x = a[largest], y = a[end];
        swap(a, largest, end);
        snap({ end: end - 1, rounds: [...rounds], hl: ["v.swap(largest, end);"], say: largest === end ? `${code(x.t)} je već na mestu ${end}, pa se samo granica pomera.` : `${code(x.t)} i ${code(y.t)} menjaju mesta. Od mesta ${end} nadesno je sve konačno.` });
      }
      snap({ end: -1, rounds, answer: a.map((x) => x.v).join(", "), hl: [], say: `Niz je uređen, a poređenja je bilo ${total}. Toliko ih je za svaki niz ove dužine, i za već uređen. Trake ispod pokazuju cenu po krugu: skraćuju se samo za jedan.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, y = 50, m = [label("rl", 24, y + 27, "niz"), label("cl", 24, 150, "poređenja"), label("cl2", 24, 168, "po krugu"), mark.text("sum", W - 24, 22, `poređenja: ${f.total}`, { anchor: "end", cls: "strong", size: 15 })];
      f.a.forEach((x, i) => m.push(mark.cell("e" + x.id, left(i, n), y, S, S, x.t, { size: 17, sub: String(i), state: i > f.end ? "found" : f.largest == null ? "idle" : i === f.largest ? "active" : "compare" })));
      f.rounds.forEach((c, k) => m.push(mark.cell("r" + k, left(k, n), 240 - c * 11, S, c * 11, c, { size: c > 1 ? 13 : 11, state: f.largest != null && k === f.rounds.length - 1 ? "active" : "seen" })));
      return m;
    },
  };

  // ---------- drugi deo, isti za oba rešenja sa gomilom ----------
  /** Skidanje sa vrha. Prvo skidanje ide korak po korak, ostala u po dva kadra. */
  function drain(a, snap, st, hl) {
    const n = a.length;
    for (let end = n - 1; end > 0; end--) {
      const top = a[0], tail = a[end], first = end === n - 1;
      swap(a, 0, end);
      snap({ phase: "2. skidanje sa vrha", size: end, known: end, look: (i) => (i === 0 ? "compare" : "seen"), hl: [hl.swap], say: first
        ? `Gomila je gotova, i počinje drugi deo. Najveći, ${code(top.t)}, ide sa vrha na mesto ${end}, i tu ostaje. ${code(tail.t)} privremeno zauzima vrh.`
        : `${code(top.t)} ide na mesto ${end}, a na vrh dolazi ${code(tail.t)}.${end === 1 ? " U gomili je ostao samo on, pa je i on na svom mestu." : ""}` });
      if (end === 1) break;
      const res = sink(a, 0, end, (s) => {
        if (first) snap({ phase: "2. skidanje sa vrha", size: end, known: end, look: (i) => (i === s.to ? "active" : i === s.from ? "compare" : "seen"), edge: (i) => (i === s.to ? "active" : "idle"), hl: [hl.step], say: `Veće dete je ${code(s.rise.t)}, pa se ono penje, a ${code(s.down.t)} silazi na mesto ${s.to}.${s.harm ? " Da se popelo manje, veće bi ostalo ispod njega." : ""}` });
      });
      st.compared += res.compared;
      if (!first && res.path.length > 1) snap({ phase: "2. skidanje sa vrha", size: end, known: end, look: (i) => (res.path.includes(i) ? "active" : "seen"), edge: (i) => (res.path.slice(1).includes(i) ? "active" : "idle"), hl: [hl.sift], say: `${code(tail.t)} tone sa mesta 0 na mesto ${res.path.at(-1)}, i na vrhu je opet najveći preostali, ${code(a[0].t)}. Ostale grane nisu dirane.` });
    }
  }
  const unstable = (a, nums) => {
    const v = nums.find((x) => nums.filter((y) => y === x).length > 1);
    if (v == null) return "";
    const order = a.filter((x) => x.v === v).map((x) => x.t);
    return order.join() !== [...order].sort().join() ? ` Jednaki su na ulazu bili po slovima, a sada su ${order.map(code).join(", ")}: heapsort <b>nije stabilan</b>.` : " Jednaki su ovde slučajno zadržali redosled; garancije za to nema.";
  };

  // ---------- 2. ubacivanje jednog po jednog ----------
  const pushUp = {
    id: "ubacivanje", tab: "2. Ubacivanje u gomilu", name: "Ubacivanje u gomilu", file: "push_up", title: "Gomila raste element po element", height: 372,
    time: "O(n log n)", space: "O(1)",
    lead: "Prvih nekoliko polja je gomila. Sledeći broj dođe na njen kraj i penje se dok je veći od roditelja. Kad svi uđu, najveći se skidaju sa vrha.",
    pro: "Radi i kad brojevi stižu jedan po jedan; nijedan raspored nije kvadratan", con: "Na rastućem nizu svaki nov broj putuje do samog vrha, pa pravljenje gomile košta O(n log n)",
    article: [
      ["Ideja", `
        <p>Ako je prvih ${code("i")} polja gomila, polje ${code("i")} je njen sledeći list. Njegova vrednost može da smeta samo roditelju, i penje se dok ne naiđe na nekog ko nije manji. Tako radi i ${code("push")} u tipu ${concept("binaryheap", "BinaryHeap")}.</p>`],
      ["Zašto je penjanje tačno", `
        <p>Kad se broj popne, na njegovo mesto siđe dotadašnji roditelj. On je veći ili jednak od svega što je bilo ispod njega, pa tamo ništa ne kvari. Sporna ostaje samo veza naviše, i petlja je proverava u sledećem koraku.</p>`],
      ["Skidanje sa vrha", `
        <p>Vrh i poslednji se zamene, gomila se smanji za jedan, i nov vrh tone. Na svakom mestu se prvo nađe veće od dva deteta, pa se uporedi sa onim koji tone. To su najviše dva poređenja po nivou, a nivoa ima oko log₂ n. Ovaj deo je isti i u sledećem rešenju.</p>`],
      ["Gde se gubi", `
        <p>Polovina svih polja su listovi, i stoje na dnu. Baš oni pri ubacivanju imaju najduži mogući put: do vrha. Ako je niz rastući, svaki nov broj je najveći dosad i stvarno ode do vrha. Za 1.000.000 brojeva to je oko 18 miliona poređenja, samo za pravljenje. Koliko se štedi drugim smerom, pokazuje scena <a href="#cena">Zašto je odozdo jeftinije</a>.</p>`],
      ["Složenost", `
        <p><b>Vreme O(n log n)</b> za oba dela zajedno, i u najgorem slučaju. <b>Memorija O(1)</b>: gomila i uređeni deo dele isti niz, jedan se skraćuje tačno koliko drugi raste.</p>`],
      ["Zamke i detalji u Rustu", `
        <ul><li><b>Roditelj je na ${code("(i - 1) / 2")}</b>, ceo broj. Za ${code("i = 0")} bi oduzimanje otišlo ispod nule, pa uslov ${code("i > 0")} mora da bude ispred.</li>
        <li><b>Gomila ima najveći na vrhu</b>, iako uređujemo rastuće. Sa najmanjim na vrhu bi uređeni deo morao da raste od početka, a tamo je gomila.</li>
        <li>${code("&amp;mut v[..end]")} je ${concept("isecak", "isečak")} koji spuštanju sakrije uređeni deo. Nijedan uslov ne mora da pazi na njega.</li></ul>`],
    ],
    frames({ nums }) {
      const n = nums.length, a = items(nums), f = [], st = { compared: 0 };
      const snap = (o) => f.push({ a: [...a], note: `poređenja: ${st.compared}`, ...o });
      const phase = "1. pravljenje gomile";
      let told = false;
      snap({ phase, size: 1, look: (i) => (i === 0 ? "seen" : "idle"), hl: ["for i in 1..v.len() {"], say: `Jedno polje je gomila samo za sebe. Ostali ulaze redom, sleva nadesno.` });
      for (let i = 1; i < n; i++) {
        const x = a[i], start = i;
        let k = i, moved = 0;
        while (k > 0) {
          st.compared++;
          if (a[k].v <= a[up(k)].v) break;
          swap(a, k, up(k)); k = up(k); moved++;
        }
        const path = [start];
        for (let q = start; q !== k;) { q = up(q); path.push(q); }
        snap({ phase, size: i + 1, look: (q) => (q === k ? "active" : path.includes(q) ? "compare" : q <= i ? "seen" : "idle"), edge: (q) => (path.includes(q) && q !== k ? "active" : "idle"), hl: moved ? ["v.swap(i, parent);"] : ["if v[i] <= v[parent] {"], say: moved
          ? `${code(x.t)} ulazi na mesto ${start}, i penje se dok je veći od roditelja: ${steps(moved)}, do mesta ${k}.${k === 0 ? " Veći je od svih dosad, pa ide do samog vrha." : ` Tamo je roditelj ${code(a[up(k)].t)}, koji nije manji.`}`
          : `${code(x.t)} ulazi na mesto ${start}. Roditelj je ${code(a[up(start)].t)}, i nije manji, pa ostaje tu.${told ? "" : " Jedno poređenje je bilo dovoljno."}` });
        if (!moved) told = true;
      }
      const build = st.compared;
      drain(a, snap, st, { swap: "v.swap(0, end);", step: "v.swap(i, child);", sift: "sift_down(&mut v[..end], 0);" });
      snap({ size: 0, known: 0, answer: a.map((x) => x.v).join(", "), hl: [], say: `Niz je uređen posle ${st.compared} ${plural(st.compared, "poređenja", "poređenja", "poređenja")}, od toga ${build} za pravljenje gomile.${unstable(a, nums)}` });
      return f;
    },
    draw: (f, { nums }) => both(f, nums.length),
  };

  // ---------- 3. odozdo ----------
  const heap = {
    id: "odozdo", tab: "3. Gomila odozdo", name: "Gomila odozdo", file: "heapsort", title: "Kreni od poslednjeg roditelja, i pusti ga da potone", height: 372, best: true,
    time: "O(n log n)", space: "O(1)",
    lead: "Listovi su već gomile od po jednog elementa. Od poslednjeg roditelja ka vrhu, svaki tone na svoje mesto. Posle toga se najveći skidaju jedan po jedan.",
    pro: "O(n log n) za svaki ulaz i O(1) memorije, oboje bez izuzetka; pravljenje gomile je samo O(n)", con: "Nestabilno; na nizu koji ne staje u keš memoriju zaostaje za quicksortom, jer skače po memoriji",
    article: [
      ["Ideja", `
        <p>Umesto da gomila raste od vrha, pravi se od dna. Listovi nemaju decu, pa kod njih pravilo ne može da bude narušeno. Zatim se uzme poslednji roditelj i spusti na mesto, pa onaj pre njega, sve do vrha. Kad neko dođe na red, oba njegova podstabla su već gomile.</p>`],
      ["Gde je poslednji roditelj", `
        <p>Polje ${code("i")} ima dete ako je ${code("2i + 1 < n")}. Poslednje takvo je ${code("n / 2 - 1")}, pa petlja ide kroz ${code("(0..n / 2).rev()")}. Za 9 elemenata roditelji su polja 0, 1, 2 i 3, a listovi 4, 5, 6, 7 i 8.</p>
        <p>Da petlja krene od kraja niza, bilo bi tačno, samo bi uzalud obišla listove. Da krene od početka ka kraju, bilo bi <b>pogrešno</b>: kad polje 0 dođe na red, podstabla ispod njega još nisu gomile, i najveći iz dubine ne bi stigao do vrha.</p>`],
      ["Zašto se bira veće dete", `
        <p>Ko se popne, postaje roditelj i svom bratu. Ako se popne manji, brat je veći od njega i pravilo je narušeno baš tamo gde je popravljano. Zato se prvo porede deca, pa veće dete sa onim koji tone: dva poređenja po nivou.</p>`],
      ["Zašto je tačno", `
        <p>Pravljenje: pre obrade polja ${code("i")} sva polja iza njega već poštuju pravilo, a posle obrade i ono samo. Na kraju to važi za polje 0, dakle za sve.</p>
        <p>Skidanje: na vrhu je najveći od preostalih, pa zamena sa poslednjim stavlja tačno onog koji tamo treba. Uređeni deo se više ne dira, jer ga isečak ${code("v[..end]")} ne obuhvata.</p>`],
      ["Složenost", `
        <p><b>Pravljenje gomile je O(n)</b>, najviše oko 2n poređenja. Račun je na sceni <a href="#cena">Zašto je odozdo jeftinije</a>. <b>Skidanje je O(n log n)</b>: n puta po najviše <code>2 · log₂ n</code> poređenja, i taj deo određuje ukupnu cenu. Za 1.000 brojeva to je najviše oko 20.000, prema 499.500 kod izbora.</p>
        <p><b>Memorija O(1)</b>, i nema rekurzije: spuštanje je obična petlja.</p>`],
      ["Zamke", `
        <ul><li><b>Desno dete ne mora da postoji.</b> Kad je dužina parna, poslednji roditelj ima samo levo. Zato ${code("child + 1 < v.len()")} stoji pre čitanja.</li>
        <li><b>Nije stabilno.</b> Već kod dva jednaka broja prvi odlazi na kraj. Test ${code("not_stable")} to pokazuje.</li>
        <li><b>Skače po memoriji.</b> Od polja 1.000 se ide na 2.001, pa na 4.003, i tako dalje. Na dugačkom nizu svaki korak može da traži podatak koji nije u keš memoriji. Quicksort i spajanje čitaju redom.</li>
        <li><b>Poslednji list na vrhu skoro uvek potone do dna.</b> Došao je sa dna i najčešće je mali, pa spuštanje retko stane ranije.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Dovoljno je ${code("T: Ord")}, bez ${code("Copy")}, jer se elementi samo menjaju preko ${concept("swap-i-reverse", "swap")}. Isti kod zato radi i za ${code("String")}.</li>
        <li>${code("build_heap")} je poznata i kao <i>heapify</i>. U standardnoj biblioteci to radi ${code("BinaryHeap::from(vec)")}, takođe u O(n), a ${code("into_sorted_vec")} odradi drugi deo.</li></ul>`],
    ],
    frames({ nums }) {
      const n = nums.length, a = items(nums), f = [], st = { compared: 0 }, half = Math.floor(n / 2);
      const snap = (o) => f.push({ a: [...a], note: `poređenja: ${st.compared}`, ...o });
      const phase = "1. pravljenje gomile";
      let told = false;
      snap({ phase, size: n, look: (i) => (i >= half ? "seen" : "idle"), hl: ["for i in (0..v.len() / 2).rev() {"], say: `Polja od ${half} do ${n - 1} nemaju decu. To su listovi, i svaki je već gomila od jednog: <b>${n - half} od ${n} polja je gotovo bez ijednog koraka</b>. Poslednji roditelj je na mestu ${half - 1}.` });
      for (let i = half - 1; i >= 0; i--) {
        const x = a[i];
        const res = sink(a, i, n), moved = res.path.length - 1, kids = [2 * i + 1, 2 * i + 2].filter((k) => k < n);
        st.compared += res.compared;
        const rose = moved ? a[i] : null;
        snap({ phase, size: n, look: (q) => (q === res.path.at(-1) ? "active" : res.path.includes(q) ? "compare" : q > i ? "seen" : "idle"), edge: (q) => (res.path.slice(1).includes(q) ? "active" : "idle"), hl: moved ? ["v.swap(i, child);"] : ["if v[child] <= v[i] {"], say: moved
          ? `Mesto ${i}: ${code(x.t)} je manje od ${kids.length > 1 ? "većeg deteta" : "jedinog deteta"}, ${code(rose.t)}, pa tone: ${steps(moved)}, do mesta ${res.path.at(-1)}.${i === 0 ? " Vrh je obrađen poslednji, i sada je cela gomila gotova." : told ? "" : " Ispod njega je već sve sređeno, pa je dovoljna jedna grana."}`
          : `Mesto ${i}: ${code(x.t)} nije manje od ${kids.length > 1 ? "dece" : "deteta"}, pa ostaje gde jeste.${i === 0 ? " Cela gomila je gotova." : ""}` });
        if (moved) told = true;
      }
      const build = st.compared;
      drain(a, snap, st, { swap: "v.swap(0, end);", step: "v.swap(i, child);", sift: "sift_down(&mut v[..end], 0);" });
      snap({ size: 0, known: 0, answer: a.map((x) => x.v).join(", "), hl: [], say: `Niz je uređen posle ${st.compared} ${plural(st.compared, "poređenja", "poređenja", "poređenja")}, od toga ${build} za pravljenje gomile.${unstable(a, nums)}` });
      return f;
    },
    draw: (f, { nums }) => both(f, nums.length),
  };

  // ---------- zašto je odozdo O(n) ----------
  /** Najviše koraka po polju: naniže je visina polja, a naviše njegova dubina. */
  const height = (i, n) => { let h = 0; while (2 * i + 1 < n) { i = 2 * i + 1; h++; } return h; };
  const total = (n, one) => Array.from({ length: n }, (_, i) => one(i, n)).reduce((a, b) => a + b, 0);
  const price = {
    id: "cena", tab: "Zašto je odozdo jeftinije", title: "Većina polja je pri dnu: važno je koji smer im je kratak", height: 372,
    lead: "Dva ista stabla. Na levom svako polje može da <b>potone</b>, najdalje do dna. Na desnom svako može da se <b>popne</b>, najdalje do vrha. Broj u polju je najveći mogući broj koraka.",
    article: [
      ["Isti posao, dva smera", `
        <p>Oba načina završe sa ispravnom gomilom, i u oba je put polja najviše visina stabla. Ipak je jedan O(n), a drugi O(n log n). Razlika je u tome <b>koliko polja</b> ima dug put.</p>
        <p>U stablu je polovina polja na dnu, četvrtina red iznad, osmina iznad nje. Pri spuštanju polovina ne ide nikuda, četvrtina najviše jedan korak, osmina najviše dva. Dug put ima samo vrh. Pri penjanju je obrnuto: dug put ima baš ona najbrojnija polovina.</p>`],
      ["Zbir", `
        <p>Odozdo je najveći ukupan broj koraka <code>n/4 · 1 + n/8 · 2 + n/16 · 3 + …</code>. Članovi opadaju brže nego što množilac raste, i zbir nikad ne pređe n. Tačna vrednost je n umanjeno za broj jedinica u binarnom zapisu broja n.</p>
        <p>Jednim po jednim je zbir dubina. Samo donja polovina daje oko <code>n/2 · log₂ n</code>, pa je ukupno O(n log n).</p>
        <table><thead><tr><th>n</th><th>odozdo, koraka najviše</th><th>jedan po jedan, najviše</th></tr></thead><tbody>
        ${[15, 1023, 1048575].map((n) => { const d = Math.log2(n + 1); return `<tr><td>${n.toLocaleString("sr-Latn")}</td><td>${(n - d).toLocaleString("sr-Latn")}</td><td>${((d - 2) * 2 ** d + 2).toLocaleString("sr-Latn")}</td></tr>`; }).join("")}</tbody></table>
        <p>Korak naniže košta dva poređenja, a korak naviše jedno. Test ${code("building_bottom_up_is_linear")} u ${code("lib.rs")} broji poređenja na rastućem nizu i dobija tačno ove zbirove, odozdo puta dva.</p>`],
      ["Kada razlika ne znači mnogo", `
        <p>Ovo su najgori slučajevi. Na slučajnom nizu se nov broj u proseku popne samo mesto-dva, pa je i ubacivanje jednog po jednog tada linearno. Uz to, pravljenje gomile je manji deo heapsorta: skidanje sa vrha je O(n log n) i u jednom i u drugom rešenju.</p>
        <p>Linearno pravljenje najviše vredi kad se ne skida sve. Za deset najvećih od milion napraviš gomilu u O(n) i skineš samo deset.</p>`],
    ],
    frames({ nums }) {
      const n = nums.length, last = depthOf(n - 1), f = [];
      const down = total(n, height), upward = total(n, (i) => depthOf(i));
      f.push({ shown: last + 1, say: `Oba stabla imaju ${n} polja, kao i tvoj niz. Računamo najgori slučaj: koliko koraka polje najviše može da napravi. Idemo red po red, od dna, gde je polja najviše.` });
      for (let d = last; d >= 0; d--) {
        const from = 2 ** d - 1, to = Math.min(n, 2 ** (d + 1) - 1), count = to - from, sum = (one) => Array.from({ length: count }, (_, k) => one(from + k, n)).reduce((a, b) => a + b, 0);
        f.push({ shown: d, now: d, say: d === last
          ? `Najniži red, polja: ${count}. Nadole nemaju kuda, pa je to <b>${sum(height)}</b> koraka. Naviše svako može do vrha, ${steps(d)}, što je zajedno <b>${sum(depthOf)}</b>.`
          : d === 0 ? `Vrh: samo on može da tone do dna, ${steps(last)}. Naviše nema kuda. Najduži put naniže ima jedno jedino polje.`
            : `Red iznad, polja: ${count}. Naniže je to ukupno ${sum(height)}, a naviše ${sum(depthOf)}.` });
      }
      f.push({ shown: 0, sums: true, say: `Zbir je ${down} naniže i ${upward} naviše. ${upward > down ? "Pri spuštanju mnogo polja ima kratak put, a pri penjanju mnogo polja ima dug." : "Na ovako malom stablu se razlika još ne vidi."}` });
      f.push({ shown: 0, sums: true, big: true, answer: `${down} / ${upward}`, say: "Za milion polja je odnos ogroman: najviše oko milion koraka prema skoro 19 miliona. Zato je pravljenje gomile odozdo <b>O(n)</b>, a ubacivanje jednog po jednog <b>O(n log n)</b>." });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [], size = 32;
      const tree = (key, x0, title, one, state) => {
        m.push(label(key + "t", x0 + 170, 24, title, { anchor: "middle" }));
        const at = (i) => spot(i, x0, 340, 66, 58);
        for (let i = 1; i < n; i++) m.push(wire(key + "w" + i, at(up(i)), at(i), size, "idle"));
        for (let i = 0; i < n; i++) {
          const p = at(i), d = depthOf(i), c = one(i, n);
          m.push(mark.cell(key + i, p.x - size / 2, p.y - size / 2, size, size, d >= f.shown ? c : "", { round: true, size: 16, state: d < f.shown ? "idle" : c === 0 ? "dim" : d === f.now ? "active" : state }));
        }
        if (f.sums) m.push(mark.text(key + "s", x0 + 170, 300, `ukupno ${total(n, one)}`, { anchor: "middle", cls: "strong", size: 18 }));
        if (f.big) m.push(label(key + "b", x0 + 170, 336, key === "d" ? "za n = 1.048.575: 1.048.555" : "za n = 1.048.575: 18.874.370", { anchor: "middle", size: 15 }));
      };
      tree("d", 24, "odozdo: koliko može da potone", height, "found");
      tree("u", 396, "jedan po jedan: koliko može da se popne", (i) => depthOf(i), "compare");
      return m;
    },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj elemenata niza",
    layouts: [["slucajan", "slučajan"], ["sortiran", "već sortiran"], ["obrnut", "obrnut"], ["malo", "8 različitih vrednosti"]],
    race: [10, 100, 1000, 10000, 100000],
    benchNote: "Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>; krug duži od 100 ms meren je tri puta, a duži od sekunde jednom. Nanosekunde važe za ovaj računar; bitni su odnosi. Svaki krug sortira više različitih nizova, a vreme kopiranja ulaza je odbijeno. Merge sort i quicksort su rešenja označena kao izabrana na svojim stranicama.",
    verdictTitle: "Izabrano: gomila odozdo, a od tri sortiranja zavisi šta ti treba",
    verdict(bench, num) {
      const r = (x) => num(Math.round(x * 10) / 10), ms = (x) => (x >= 1e9 ? `${r(x / 1e9)} s` : x >= 1e6 ? `${r(x / 1e6)} ms` : x >= 1e3 ? `${r(x / 1e3)} µs` : `${r(x)} ns`);
      const M = 1000000, N = 100000, big = at(bench.slucajan, M), mid = at(bench.slucajan, N), rise = at(bench.sortiran, M), fall = at(bench.obrnut, M), few = at(bench.malo, M), huge = at(bench.slucajan, 10000000);
      const growth = [100, 1000, 10000, 100000, 1000000, 10000000], r2 = (x) => num(Math.round(x * 100) / 100);
      const three = [["merge sort", "merge_sort"], ["quicksort", "quicksort"], ["heapsort", "heapsort"], ["<code>sort</code>", "std_stable"], ["<code>sort_unstable</code>", "std_unstable"]];
      return `<p>Među rešenjima na ovoj stranici izabrana je gomila odozdo. Izbor najvećeg na 100.000 slučajnih brojeva traje ${ms(mid.selection)}, a heapsort ${ms(mid.heapsort)}. Samo pravljenje gomile od milion brojeva u rastućem nizu traje ${ms(rise.build_down)} odozdo i ${ms(rise.build_up)} ubacivanjem, dakle ${r(rise.build_up / rise.build_down)} puta duže. Ceo heapsort time dobija malo: ${ms(rise.heapsort)} prema ${ms(rise.push_up)}.</p>
        <p><b>Tri sortiranja na istim ulazima, milion brojeva:</b></p>
        <table><thead><tr><th>raspored</th>${three.map(([t]) => `<th>${t}</th>`).join("")}</tr></thead><tbody>
        ${compare.layouts.map(([k, t]) => `<tr><td>${t}</td>${three.map(([, key]) => `<td>${ms(at(bench[k], M)[key])}</td>`).join("")}</tr>`).join("")}</tbody></table>
        <table><thead><tr><th></th><th>merge sort</th><th>quicksort</th><th>heapsort</th></tr></thead><tbody>
        <tr><td>najgori slučaj</td><td>O(n log n)</td><td>O(n²)</td><td>O(n log n)</td></tr>
        <tr><td>dodatna memorija</td><td>O(n), za milion <code>i64</code> 8 MB</td><td>O(log n), samo stek</td><td>O(1)</td></tr>
        <tr><td>stabilno</td><td>da</td><td>ne</td><td>ne</td></tr>
        <tr><td>koristi ponavljanja</td><td>ne</td><td>da</td><td>ne</td></tr></tbody></table>
        <p><b>Kako se odnos menja sa dužinom</b>, slučajan niz, heapsort prema quicksortu (više od 1 znači da je heapsort sporiji):</p>
        <table><thead><tr><th>n</th>${growth.map((n) => `<th>${num(n)}</th>`).join("")}</tr></thead><tbody>
        ${[["quicksort sa tri dela", "quicksort"], ["quicksort, medijana od tri", "quicksort_median"]].map(([t, key]) => `<tr><td>${t}</td>${growth.map((n) => `<td>${r2(at(bench.slucajan, n).heapsort / at(bench.slucajan, n)[key])}</td>`).join("")}</tr>`).join("")}</tbody></table>
        <ul><li><b>Gde heapsort gubi, dugačak niz:</b> na deset miliona slučajnih brojeva traje ${ms(huge.heapsort)}, spajanje ${ms(huge.merge_sort)}, a quicksort ${ms(huge.quicksort)}. Na kratkom i srednjem nizu ne zaostaje za rešenjem sa tri dela.</li>
        <li><b>Gde gubi, ponavljanja:</b> sa 8 različitih vrednosti quicksort je na milion brojeva ${r(few.heapsort / few.quicksort)} puta brži, jer jednake sklanja odjednom.</li>
        <li><b>Gde gomila odozdo ne pomaže:</b> obrnut niz je već gomila, pa su oba načina pravljenja linearna. Ceo heapsort tamo traje ${ms(fall.heapsort)}, a sa ubacivanjem ${ms(fall.push_up)}.</li>
        <li><b>U stvarnom programu</b> piši <code>v.sort()</code> kad treba stabilnost, inače <code>v.sort_unstable()</code>. Na milion slučajnih brojeva drugi traje ${ms(big.std_unstable)}. Heapsort je u njemu rezerva za loše podele.</li></ul>`;
    },
    article: [
      ["Kada koje sortiranje", `
        <ul><li><b><a href="../merge_sort/index.html">Merge sort</a></b>: kad redosled jednakih mora da ostane, kad podaci stižu iz datoteke ili mreže pa se čitaju redom, i kad se sortira povezana lista. Cena je pomoćni niz.</li>
        <li><b><a href="../quicksort/index.html">Quicksort</a></b>: kad su podaci u memoriji, stabilnost ne treba i bitna je prosečna brzina.</li>
        <li><b>Heapsort</b>: kad ne sme da se traži memorija, a ne sme ni da se desi loš slučaj: ugrađeni uređaji, jezgro operativnog sistema, ili kao osigurač u drugom postupku.</li></ul>`],
      ["Zašto heapsort zaostaje tek na dugačkom nizu", `
        <p>Slovo O broji korake, ali ne kaže koliko korak košta. Ovde se tri stvari vuku na razne strane.</p>
        <ul><li><b>Više poređenja, na štetu heapsorta.</b> Skidanje jednog elementa košta oko <code>2 · log₂ n</code>: na svakom nivou se porede deca, pa veće dete sa onim koji tone. Quicksort u proseku ima najviše oko <code>1,39 · log₂ n</code> po elementu.</li>
        <li><b>Pogađanje grana, na štetu quicksorta.</b> Pitanje „manji ili veći od pivota“ je na slučajnom nizu nepredvidivo, i procesor često krene pogrešnim putem. Vidi se po tome što je quicksort na 1.000 uređenih brojeva oko dvaput brži nego na 1.000 slučajnih, a heapsort samo oko jedan i po put. Zato na kratkom i srednjem nizu heapsort drži korak sa rešenjem sa tri dela.</li>
        <li><b>Skokovi po memoriji, na štetu heapsorta.</b> Put od vrha do dna u svakom koraku skače na dvostruko dalje mesto. Dok ceo niz staje u keš memoriju, to se malo oseća. Kad ne staje, skoro svaki skok u donjem delu stabla čeka glavnu memoriju. Quicksort i spajanje čitaju redom, a takvo čitanje procesor pripremi unapred.</li></ul>
        <p>Treća stvar se vidi u tabeli odnosa u zaključku: oba postupka su O(n log n), a odnos ipak raste sa dužinom niza. Keš memorija računara na kom je mereno ima 12 MB, dakle oko milion i po brojeva tipa <code>i64</code>.</p>`],
      ["Heapsort kao osigurač", `
        <p>Dobre strane se mogu spojiti: radi quicksort, a ako se deo podeli previše puta a ne skrati, pređi na heapsort samo za njega. Taj postupak se zove <i>introsort</i>. Tako radi i <code>sort_unstable</code> u Rustu: u izvornom kodu za Rust 1.91 granica je <code>2 · log₂ n</code> podela, posle čega se zove funkcija <code>heapsort</code>. Zanimljivo je da ona oba dela, pravljenje i skidanje, radi u jednoj petlji, istim spuštanjem kao ovde.</p>`],
      ["Gde je gomila važnija od sortiranja", `
        <p>Čim se ne traži sve uređeno, nego samo sledeći po redu, gomila je bolja od svakog sortiranja: raspored poslova po važnosti, <a href="../dijkstra/index.html">najkraći putevi</a>, spajanje više uređenih tokova, k najvećih. Za poslednje vidi zadatak <a href="../../problems/leetcode_0215_kth_largest_element_in_an_array/index.html#gomila">Kth Largest Element</a>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Spuštanje do dna pa penjanje.</b> Pošto nov vrh skoro uvek potone do dna, može da siđe bez poređenja sa njim, pa da se malo popne. Upola manje poređenja, ista ideja i isti skokovi po memoriji.</li>
        <li><b>Gomila sa četvoro dece.</b> Niže stablo i manje skokova, ali više poređenja po nivou.</li>
        <li><b>Smoothsort.</b> Varijanta koja je na skoro uređenom nizu O(n), ali je mnogo složenija i retko se koristi.</li>
        <li><b>Sortiranje preko <code>BinaryHeap</code>.</b> Isti postupak iz biblioteke: ${code("BinaryHeap::from(v).into_sorted_vec()")}.</li></ul>`],
    ],
  };

  LC.start({
    title: "Heapsort", group: "Sorting", strict: true,
    summary: "Drži najveći na vrhu gomile i skidaj ga na kraj niza: O(n log n) za svaki ulaz, bez dodatne memorije, ali nestabilno i sa skokovima po memoriji.",
    input: {
      fields: [{ id: "nums", label: "nums", size: 34 }],
      presets: [
        { label: "Izmešan, sa dve četvorke", values: { nums: "2, 8, 1, 4, 6, 3, 9, 4, 7" } },
        { label: "Već uređen (najgore za ubacivanje)", values: { nums: "1, 2, 3, 4, 5, 6, 7, 8, 9, 10" } },
        { label: "Obrnut redosled (već gomila)", values: { nums: "9, 8, 7, 6, 5, 4, 3, 2, 1" } },
        { label: "Parna dužina: roditelj sa jednim detetom", values: { nums: "3, 1, 5, 2, 6, 4" } },
        { label: "Svi jednaki", values: { nums: "5, 5, 5, 5, 5" } },
        { label: "Isti niz kao kod Merge sort", values: { nums: "7, 4, 9, 4, 8, 2, 6, 1" } },
      ],
      parse({ nums }) {
        const a = nums.split(/[\s,;[\]]+/).filter(Boolean).map((s) => { if (!/^[-−]?\d{1,2}$/.test(s)) throw new Error(`„${s}“ nije ceo broj od najviše 2 cifre.`); return parseInt(s.replace("−", "-"), 10); });
        if (a.length < 2 || a.length > 10) throw new Error("Za prikaz treba između 2 i 10 brojeva.");
        return { nums: a };
      },
      // Za scripts/dev/build_algorithms.mjs: slučajni nizovi, često sa ponavljanjima.
      random(rnd) {
        const spread = rnd() < 0.5 ? 4 : 60;
        return { nums: Array.from({ length: 2 + Math.floor(rnd() * 9) }, () => Math.floor(rnd() * spread) - 2) };
      },
      // Scena o ceni proverava se formulama: n minus broj jedinica u binarnom zapisu, i zbir logaritama.
      valid({ nums }, ans, scene) {
        if (scene?.id !== "cena") return ans === sortedText(nums);
        const n = nums.length, ones = n.toString(2).replace(/0/g, "").length;
        return ans === `${n - ones} / ${nums.reduce((s, _, i) => s + (i + 1).toString(2).length - 1, 0)}`;
      },
    },
    scenes: [task, selection, pushUp, heap, price],
    compare,
  });
})();
