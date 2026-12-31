// Insertion sort: zamene, pomeranja, binarno traženje mesta i Shell sort. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 44, P = 54, AREA = 110;
  const left = (i, n) => AREA + (W - 24 - AREA - (n * P - (P - S))) / 2 + i * P;
  const code = (s) => `<code>${s}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const count = (n, one, few, many) => `${n} ${plural(n, one, few, many)}`;
  const compares = (n) => count(n, "poređenje", "poređenja", "poređenja");
  const after = (n) => (n === 1 ? "jednog poređenja" : `${n} poređenja`);
  const shiftsOf = (n) => count(n, "pomeranje", "pomeranja", "pomeranja");
  const places = (n) => count(n, "mesto", "mesta", "mesta");
  const pairsOf = (n) => count(n, "par", "para", "parova");
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const algo = (page, text) => `<a href="../${page}/index.html">${text}</a>`;
  // Jednaki brojevi dobijaju slova a, b, c po redosledu na ulazu, da se vidi da li ga zadržavaju.
  const items = (nums) => nums.map((v, id) => {
    const same = nums.filter((x) => x === v).length > 1;
    return { v, id, t: same ? `${v}${"abcdefghij"[nums.slice(0, id).filter((x) => x === v).length]}` : String(v) };
  });
  const stable = (a) => [...a].sort((x, y) => x.v - y.v || x.id - y.id);
  const names = (a) => a.map((x) => x.t).join(", ");
  const inversions = (a) => a.reduce((s, x, i) => s + a.slice(i + 1).filter((y) => y.v < x.v).length, 0);
  const all = (n) => (n * (n - 1)) / 2;

  // ---------- 0. zadatak ----------
  const CELL = 17, MAP = 112;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko je niz daleko od uređenog: mapa svih parova", height: 344,
    lead: "Dat je kratak ili <b>skoro uređen</b> niz. Poređaj ga od najmanjeg do najvećeg, u istom nizu, i to tako da jednaki zadrže redosled sa ulaza.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Dnevnik je već uređen po vremenu, samo su dva zapisa zakasnila. Spisak je juče sortiran, a danas su na kraj dodata tri nova reda. Ili je niz prosto kratak, desetak članova. Takvih nizova je u stvarnim programima više nego izmešanih, i za njih vredi pitati: da li cena može da zavisi od toga <b>koliko nereda</b> ima, umesto samo od dužine?</p>
        <pre>[3, 5, 8, 8, 9, 12, 4, 14, 15, 7]  →  [3, 4, 5, 7, 8, 8, 9, 12, 14, 15]</pre>`],
      ["Kako se čita mapa", `
        <p>Ispod svakog broja je stubac sa svima koji stoje <b>levo</b> od njega. Istaknuti su oni koji su veći, dakle oni koji bi trebalo da budu desno. Svako istaknuto polje je jedna ${concept("inverzije", "inverzija")}: par koji stoji naopako. Visina istaknutog dela je tačno broj mesta za koliko taj broj treba da ode ulevo.</p>
        <p>Uređen niz ima praznu mapu. Obrnut ima sve ispunjeno: ${code("n · (n − 1) / 2")} parova, za 10 brojeva 45.</p>`],
      ["Ključno zapažanje: susedi gase po jedno polje", `
        <p>Zameni dva susedna broja koja stoje naopako. Njihov međusobni red se popravio. A šta je sa svima ostalima? Ko je bio levo od oba, i dalje je levo od oba. Ko je bio desno, i dalje je desno. Zato se u mapi ugasi <b>tačno jedno</b> polje, nikad dva.</p>
        <p>Iz toga slede dve stvari, jedna dobra i jedna loša:</p>
        <ul><li><b>Dobra:</b> ako inverzija ima malo, malo je i posla. Niz od 100.000 zapisa u kom svaki kasni najviše deset mesta traži najviše milion pomeranja.</li>
        <li><b>Loša:</b> ko pomera samo za jedno mesto, <b>ne može</b> proći jeftinije od broja inverzija, ma koliko pametno birao. Na 100.000 izmešanih brojeva ih je u proseku oko 2,5 milijarde.</li></ul>`],
      ["Kako se ta granica obilazi", `
        <p>Jedini izlaz je da broj pređe više mesta odjednom. Zamena dva daleka broja gasi i njihov par i parove sa svima između njih koji su po veličini između njih. Na tome počiva poslednje rešenje na ovoj stranici, a i ${algo("quicksort", "Quicksort")} i ${algo("merge_sort", "Merge sort")} premeštaju brojeve na daljinu.</p>`],
      ["Zašto je redosled jednakih deo zadatka", `
        <p>Kad se zapisi ređaju po vremenu, dva sa istim vremenom treba da ostanu kako su stigli. To svojstvo se zove <b>stabilnost</b>. Jednaki brojevi zato nose slova ${code("a")}, ${code("b")}, i dobar odgovor ih drži tim redom. Na početnom primeru jedno od četiri rešenja upravo tu padne.</p>`],
    ],
    frames({ nums }) {
      const a = items(nums), n = a.length, f = [], total = inversions(a), end = stable(a);
      const finish = (say) => { f.push({ row: end, map: true, done: true, answer: names(end), say }); return f; };
      const twins = a.find((x) => x.t !== String(x.v));
      f.push({ row: a, say: `Niz od ${count(n, "broja", "broja", "brojeva")}.${twins ? ` Jednaki nose slova, pa se vidi koji je bio prvi, na primer ${code(twins.t)}.` : ""} Koliko mu fali do uređenog?` });
      f.push({ row: a, map: true, say: `Ispod svakog broja su svi koji stoje levo od njega, a istaknuti su oni koji su <b>veći</b>. ${total ? `To su parovi koji stoje naopako, inverzije: ${total} od mogućih ${all(n)}.` : `Nijedan nije istaknut, dakle nijedan par ne stoji naopako.`}` });
      if (!total) return finish(`Niz je već uređen. Od rešenja se očekuje da to primeti usput i da ne pomeri ništa, a ne da ga ređa iz početka.`);
      const i = a.findIndex((x, k) => k && a[k - 1].v > x.v), x = a[i], bigger = a.slice(0, i).filter((y) => y.v > x.v);
      const one = [...a]; [one[i - 1], one[i]] = [one[i], one[i - 1]];
      f.push({ row: one, map: true, fixed: [[a[i - 1], x]], who: [a[i - 1], x], say: `Zamenimo dva <b>susedna</b> broja, ${code(a[i - 1].t)} i ${code(x.t)}. Ugasilo se tačno jedno polje. Svi ostali su u istom odnosu sa njima kao pre, pa drugo polje i nije moglo da se promeni.` });
      if (bigger.length > 1) {
        const home = a.filter((y) => y !== x);
        home.splice(i - bigger.length, 0, x);
        f.push({ row: home, map: true, fixed: bigger.map((y) => [y, x]), who: [x], say: `Za ${code(x.t)} je istaknutih bilo ${bigger.length}, pa mu treba ${bigger.length} takvih zamena. Toliko mesta je i prešao. Ko pomera za po jedno mesto, <b>mora</b> da plati svako istaknuto polje.` });
      }
      let far = null;
      for (let p = 0; p < n; p++) for (let q = p + 2; q < n; q++) if (a[p].v > a[q].v) {
        const row = [...a]; [row[p], row[q]] = [row[q], row[p]];
        const gain = total - inversions(row);
        if (gain > 1 && (!far || gain > far.gain)) far = { p, q, row, gain };
      }
      if (far) {
        const { p, q, row, gain } = far, was = [], bad = (r, b, c) => (r.indexOf(b) < r.indexOf(c) ? b.v > c.v : c.v > b.v);
        for (const b of a) for (const c of a) if (b.id < c.id && bad(a, b, c) && !bad(row, b, c)) was.push([b, c]);
        f.push({ row, map: true, fixed: was, who: [a[p], a[q]], say: `Vratimo početni niz i zamenimo dva <b>daleka</b> broja, ${code(a[p].t)} i ${code(a[q].t)}. ${was.length > gain ? `Ugasilo se ${was.length} polja, a upalilo ${was.length - gain}, pa je razlika ${gain}` : `Jednim potezom se ugasilo ${was.length} polja`}, i to <b>jednom</b> zamenom. Granica „polje po polje“ važi samo za susede.` });
      }
      return finish(`Cilj je prazna mapa, sa jednakima u početnom redu. Prva tri rešenja idu polje po polje, pa im cena zavisi od ${count(total, "istaknutog polja", "istaknuta polja", "istaknutih polja")}. Četvrto skače.`);
    },
    draw(f, { nums }) {
      const n = nums.length, Y = 44, m = [label("rl", 24, Y + 27, "niz")], fixed = new Set((f.fixed ?? []).map((p) => p.map((x) => x.id).sort((x, y) => x - y).join("_")));
      f.row.forEach((x, i) => m.push(mark.cell("e" + x.id, left(i, n), Y, S, S, x.t, { size: 17, state: f.done ? "found" : f.who?.includes(x) ? "active" : "idle" })));
      if (f.map) {
        m.push(label("ml", 24, MAP + 12, "ko je levo"));
        f.row.forEach((x, j) => f.row.slice(0, j).forEach((y, i) => {
          const key = [x.id, y.id].sort((a, b) => a - b).join("_");
          m.push(mark.cell("p" + key, left(j, n), MAP + i * CELL, S, CELL - 2, y.t, { size: 12, state: fixed.has(key) ? "found" : y.v > x.v ? "compare" : "dim" }));
        }));
        const k = inversions(f.row);
        m.push(mark.text("sum", W / 2, 312, `naopakih parova: ${k} od ${all(n)}`, { anchor: "middle", cls: "strong", size: 17 }));
        if (fixed.size) m.push(label("got", W / 2, 334, `ugašeno ovim potezom: ${fixed.size}`, { anchor: "middle" }));
      }
      return m;
    },
  };

  // ---------- zajedničko crtanje za prva tri rešenja ----------
  const HY = 34, Y = 100, BASE = 322, H = 356;
  const total = (w) => w.reduce((s, x) => s + x, 0);
  /** Niz, broj koji se umeće iznad njega, uređeni deo ispod, i stubići: koliko je puta upisano u koje mesto. */
  function stage(f, n) {
    const m = [mark.text("top", W - 24, 22, `poređenja: ${f.cmp}, upisa u niz: ${total(f.writes)}`, { anchor: "end", cls: "strong", size: 15 }), label("rl", 24, Y + 27, "niz")];
    if (f.held) {
      m.push(label("hl", 24, HY + 27, "umeće se"));
      m.push(mark.cell("hole", left(f.hole, n), Y, S, S, "", { state: "ghost" }));
      m.push(mark.cell("e" + f.held.id, left(f.hole, n), HY, S, S, f.held.t, { size: 17, state: "active" }));
    }
    f.a.forEach((x, i) => {
      if (!x) return;
      const state = f.done ? "found" : f.look?.(i, x) ?? (i < f.sorted ? "seen" : "idle");
      m.push(mark.cell("e" + x.id, left(i, n), Y, S, S, x.t, { size: 17, state }));
    });
    if (f.range) {
      const [lo, hi] = f.range;
      if (hi > lo) m.push(mark.cell("range", left(lo, n), Y + S + 8, (hi - lo) * P - (P - S), 14, "", { state: "active" }), label("rgl", 24, Y + S + 20, "traži se"));
      else m.push(label("spot", 24, Y + S + 20, `mesto: ${lo}`));
    } else m.push(mark.cell("done", left(0, n), Y + S + 8, f.sorted * P - (P - S), 8, "", { state: "found" }), label("dl", 24, Y + S + 17, "uređeno"));
    m.push(label("wl", 24, BASE + 18, "upisi"));
    f.writes.forEach((w, i) => {
      const x = left(i, n);
      if (w) m.push(mark.cell("w" + i, x + 8, BASE - w * 7, S - 16, w * 7, "", { state: f.touched?.includes(i) ? "active" : "seen" }));
      m.push(mark.text("wn" + i, x + S / 2, BASE + 18, String(w), { anchor: "middle", size: 14, cls: "strong" }));
    });
    return m;
  }
  function recorder(nums) {
    const f = [], st = { a: items(nums), cmp: 0, writes: Array(nums.length).fill(0), sorted: 1 };
    return { f, st, snap: (o) => f.push({ ...st, a: [...st.a], writes: [...st.writes], ...o }) };
  }
  /** Broj poređenja kad se mesto traži redom, zdesna nalevo. */
  function linearCompares(nums) {
    const a = [];
    let c = 0;
    for (const x of nums) { let k = a.length; while (k > 0) { c++; if (a[k - 1] <= x) break; k--; } a.splice(k, 0, x); }
    return c;
  }

  // ---------- 1. zamene ----------
  const swaps = {
    id: "zamene", tab: "1. Zamene suseda", name: "Zamene suseda", file: "swaps", title: "Broj se spušta ulevo, zamenu po zamenu", height: H,
    time: "O(n²)", space: "O(1)",
    lead: "Levi deo je uređen. Sledeći broj menja mesto sa levim susedom sve dok je taj veći od njega.",
    pro: "Šest redova; ne traži kopiranje vrednosti, pa radi i za String i za bilo koji tip", con: "Svaka zamena upiše i broj koji već u sledećem koraku opet odlazi: na širokim zapisima se to skupo plaća",
    article: [
      ["Ideja", `
        <p>Levo od mesta ${code("i")} je uređen deo. Na početku je to samo prvi broj, a jedan broj je uvek uređen. Sledeći menja mesto sa levim susedom dok je taj veći. Kad naiđe na manjeg ili jednakog, staje, i uređeni deo je za jedan duži.</p>
        <p>Isti pokret, ređanje karata u ruci, prikazan je korak po korak i na stranici ${algo("merge_sort", "Merge sort")}. Ovde se broji nešto drugo: koliko se puta u niz zaista <b>upisuje</b>. To pokazuju stubići ispod niza, po jedan za svako mesto.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog kruga važi: prvih ${code("i")} brojeva su isti oni sa početka, samo uređeni. Novi se spusti do mesta na kom levo od njega nema većeg, a desno su oni sa kojima se zamenio, dakle svi veći. Uređenost je sačuvana, a deo je za jedan duži.</p>`],
      ["Koliko zamena", `
        <p>Svaka zamena gasi tačno jedno polje mape iz zadatka, pa ih je ukupno koliko i inverzija. Poređenja je još najviše ${code("n − 1")} više: po jedno za svaki broj, ono na kom se staje. Bez nereda je to O(n), a na obrnutom nizu ${code("n · (n − 1) / 2")}, dakle O(n²).</p>`],
      ["Šta je suvišno", `
        <p>Prati jedan broj koji prelazi pet mesta. Zamena ga upiše pet puta, a važan je samo poslednji upis: prethodna četiri obriše već sledeća zamena. Pet zamena je deset upisa, a dovoljno je šest.</p>`],
      ["Zamke", `
        <ul><li><b>Strogo veće.</b> Sa ${code("&gt;=")} bi i jednaki menjali mesta. Brojevi bi na kraju bili uređeni, ali bi svaki par jednakih bio okrenut, a niz od samih jednakih bi od najlakšeg postao najteži. Test ${code("non_strict_comparison_breaks_stability")} to pokazuje: 4.950 poređenja umesto 99, za sto jednakih.</li>
        <li><b>Redosled uslova.</b> ${code("at &gt; 0")} mora da bude ispred poređenja. Obrnuto bi se za ${code("at = 0")} računalo ${code("0 − 1")}, a dužine su bez znaka.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Dovoljno je ${code("T: Ord")}. ${concept("swap-i-reverse", "swap")} zameni dva mesta u isečku, i nijednog trenutka u nizu ne nedostaje vrednost. Zato ovaj oblik uređuje i ${code("Vec&lt;String&gt;")}, dok sledeća dva rešenja traže ${code("Copy")}.</p>`],
    ],
    frames({ nums }) {
      const n = nums.length, r = recorder(nums), { st, snap, f } = r, told = {};
      let made = 0;
      snap({ hl: ["for i in 1..v.len() {"], say: `Prvi broj, ${code(st.a[0].t)}, sam je već uređen deo. Ostali ulaze redom. Stubići ispod će brojati koliko je puta u koje mesto upisano.` });
      for (let i = 1; i < n; i++) {
        const x = st.a[i];
        let at = i, moved = 0;
        for (;;) {
          if (at === 0) break;
          const y = st.a[at - 1];
          st.cmp++;
          if (y.v <= x.v) {
            if (!moved) snap({ sorted: i + 1, look: (k) => (k === at ? "active" : k === at - 1 ? "compare" : undefined), hl: ["while at > 0 && v[at - 1] > v[at] {"], say: y.v === x.v
              ? `${code(x.t)} je jednak levom susedu ${code(y.t)}, a uslov traži <b>strogo</b> većeg. Ostaje iza njega, i redosled sa ulaza je sačuvan.`
              : told.stay ? `${code(x.t)}: levo je ${code(y.t)}, na mestu je.` : `Levo od ${code(x.t)} je ${code(y.t)}, a on nije veći. Jedno poređenje, nijedan upis, i uređeni deo je duži za jedan.` });
            told.stay = true;
            break;
          }
          st.a[at - 1] = x; st.a[at] = y;
          st.writes[at - 1]++; st.writes[at]++;
          at--; moved++; made++;
          const ends = at === 0 || st.a[at - 1].v <= x.v;
          if (ends && at > 0) st.cmp++;
          snap({ sorted: ends ? i + 1 : i, touched: [at, at + 1], look: (k) => (k === at ? "active" : k === at + 1 ? "compare" : k <= i ? "seen" : undefined), hl: ["v.swap(at - 1, at);"], say: `${code(y.t)} &gt; ${code(x.t)}: menjaju mesta. ${ends
            ? `${at ? `Levo je sada ${code(st.a[at - 1].t)}, i tu se staje` : "Stiglo se do početka niza"}: ${code(x.t)} je prešao ${places(moved)}.`
            : moved === 1 && !told.waste ? `Zamena su dva upisa. Ali ${code(x.t)} tu neće ostati, pa će njegov upis odmah biti prepisan.` : ""}` });
          if (!ends) told.waste = true;
          if (ends) break;
        }
      }
      const w = total(st.writes);
      snap({ sorted: n, done: true, answer: names(st.a), hl: ["pub fn sort<T: Ord>(v: &mut [T]) {"], say: `Uređeno: ${count(made, "zamena", "zamene", "zamena")}, koliko je bilo i naopakih parova, uz ${compares(st.cmp)}. ${made ? `Upisa je dvostruko više nego zamena, ${w}. Može li sa manje?` : "Niz je već bio uređen, i to je potvrđeno jednim prolazom."}` });
      return f;
    },
    draw: (f, { nums }) => stage(f, nums.length),
  };

  // ---------- 2. pomeranja ----------
  const shifts = {
    id: "pomeranja", tab: "2. Pomeranja", name: "Pomeranje u rupu", file: "shifts", title: "Broj čeka sa strane, a veći upadaju u rupu", height: H, best: true,
    time: "O(n²)", space: "O(1)",
    lead: "Broj se izvadi iz niza i na njegovom mestu ostane rupa. Veći od njega se redom pomeraju u nju, a on se upiše samo jednom, na kraju.",
    pro: "Posla ima koliko i nereda; stabilno; na kratkim i na skoro uređenim nizovima među najbržima, i cena ne skače na širokim zapisima", con: "Na dugačkom izmešanom nizu kvadratno, pa četiri puta sporije na svako udvostručenje",
    article: [
      ["Ideja", `
        <p>Umesto da se broj vuče kroz niz, izvadi se i drži u promenljivoj ${code("x")}. Njegovo staro mesto je rupa. Svaki veći levo od nje pređe u rupu, pa se rupa pomeri ulevo. Kad levo više nema većeg, ${code("x")} se upiše u rupu.</p>
        <p>Poredi se isto, istim redom i isti broj puta. Menja se samo broj upisa: za ${code("d")} mesta su zamene ${code("2 · d")} upisa, a ovo ${code("d + 1")}. Opštije o tome piše ${concept("pomeranje-vrednosti", "Pomeranje vrednosti")}.</p>`],
      ["Kad se ušteda vidi, a kad ne", `
        <p>Upis jednog broja od 8 bajtova je toliko jeftin da se na stranici sa merenjem razlika jedva vidi. Prevodilac i u obliku sa zamenama broj koji putuje drži u registru, pa oba oblika po koraku čitaju jednom i porede jednom. Ostaje samo jedan upis viška.</p>
        <p>Sa zapisom od 128 bajtova slika je drugačija: svaka zamena prenosi dva puna zapisa, a pomeranje jedan. Tabela je u <a href="#poredjenje">poređenju</a>. Zato je ovo podrazumevani oblik: nikad nije mnogo lošiji, a ume da bude više nego dvostruko bolji.</p>`],
      ["Zašto na skoro uređenom nizu nema bržeg", `
        <p>Svako sortiranje mora da pogleda svaki broj bar jednom, dakle ${code("n − 1")} poređenje je najmanje moguće. Kad je broj inverzija ${code("I")}, umetanje napravi najviše ${code("n − 1 + I")}. Ako je ${code("I")} malo prema ${code("n")}, to je praktično najmanje što može.</p>
        <p>Isto važi i kad je svaki broj najviše ${code("k")} mesta od svog: O(n · k). Za ${code("k = 10")} i 100.000 brojeva je to najviše milion pomeranja, dok običan postupak sa n log n radi oko 1,7 miliona poređenja.</p>`],
      ["Složenost", `
        <p><b>Vreme O(n + I)</b>, gde je I broj inverzija. Uređen niz: O(n). Izmešan: oko ${code("n² / 4")} pomeranja. Obrnut: ${code("n · (n − 1) / 2")}. U najgorem slučaju je to O(n²).</p>
        <p><b>Memorija O(1)</b>: samo broj koji je izvađen.</p>`],
      ["Zamke", `
        <ul><li><b>Prvo sačuvati, pa pomerati.</b> Prvo pomeranje prepiše baš mesto sa kog je broj uzet. Bez ${code("let x = v[i]")} broj nestane, a sused se pojavi dvaput.</li>
        <li><b>Poredi se sa ${code("x")}, a ne sa ${code("v[hole]")}.</b> U rupi još stoji stara vrednost.</li>
        <li><b>Jedan zakasnio na kraju.</b> Najmanji broj na kraju dugačkog uređenog niza pređe ceo niz. Za jedan je to O(n), i nije strašno. Ali kad je novih stoti deo od 100.000, svaki prelazi u proseku polovinu niza, i to više nije „skoro uređen“ ulaz. Vidi raspored „uređen, pa 1 % novih“ u merenju.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let x = v[i]")} pravi kopiju, pa treba ${code("T: Copy")}. Za ${code("String")} bi to bilo iznošenje vrednosti iz niza, što prevodilac ne dozvoljava. Biblioteka to rešava kodom u ${code("unsafe")} bloku; bez njega ostaje oblik sa zamenama.</li>
        <li>U petlji nema ${code("swap")}, pa ni dve provere granica za isti par.</li></ul>`],
    ],
    frames({ nums }) {
      const n = nums.length, r = recorder(nums), { st, snap, f } = r, told = {}, a0 = items(nums), I = inversions(a0);
      snap({ hl: ["for i in 1..v.len() {"], say: `Isti uređeni deo i isti redosled poređenja kao kod zamena. Razlika će biti u stubićima: koliko se puta <b>upisuje</b>.` });
      for (let i = 1; i < n; i++) {
        const x = st.a[i], goes = st.a.slice(0, i).filter((y) => y.v > x.v).length;
        if (!goes) {
          st.cmp++; st.writes[i]++;
          snap({ sorted: i + 1, touched: [i], look: (k) => (k === i ? "active" : k === i - 1 ? "compare" : undefined), hl: ["let x = v[i];", "v[hole] = x;"], say: st.a[i - 1].v === x.v
            ? `${code(x.t)} je jednak susedu ${code(st.a[i - 1].t)}, i ne preskače ga. Vraća se u istu rupu iz koje je izvađen.`
            : told.stay ? `${code(x.t)}: levo je ${code(st.a[i - 1].t)}, vraća se na isto mesto.` : `${code(x.t)} se izvadi, uporedi sa ${code(st.a[i - 1].t)} i vrati na isto mesto. Taj upis je suvišan, ali zbog njega u kodu nema posebnog slučaja.` });
          told.stay = true;
          continue;
        }
        st.a[i] = null;
        snap({ sorted: i, held: x, hole: i, hl: ["let x = v[i];"], say: told.out ? `Vadimo ${code(x.t)}.` : `Vadimo ${code(x.t)}. Na njegovom mestu je rupa, a on čeka u promenljivoj ${code("x")}. U niz se ne vraća dok se ne zna gde.` });
        const step = (h) => { st.a[h] = st.a[h - 1]; st.a[h - 1] = null; st.writes[h]++; st.cmp++; };
        if (!told.out) {
          for (let h = i; h > i - goes; h--) {
            const y = st.a[h - 1];
            step(h);
            snap({ sorted: i, held: x, hole: h - 1, touched: [h], look: (k) => (k === h ? "compare" : k <= i ? "seen" : undefined), hl: ["while hole > 0 && v[hole - 1] > x {", "v[hole] = v[hole - 1];"], say: `${code(y.t)} &gt; ${code(x.t)}: prelazi u rupu, a rupa ide ulevo. ${h === i ? "Jedan upis, a ne dva: " + code(x.t) + " se usput nigde ne upisuje." : ""}` });
          }
        } else {
          const moved = st.a.slice(i - goes, i);
          for (let h = i; h > i - goes; h--) step(h);
          snap({ sorted: i, held: x, hole: i - goes, touched: moved.map((_, k) => i - goes + 1 + k), look: (k) => (k > i - goes && k <= i ? "compare" : k <= i ? "seen" : undefined), hl: ["while hole > 0 && v[hole - 1] > x {", "v[hole] = v[hole - 1];"], say: `${moved.length === 1 ? `Veći je samo ${code(moved[0].t)}, i on prelazi` : `Veći su ${moved.map((y) => code(y.t)).join(", ")}, i svi prelaze`} za jedno mesto udesno: ${shiftsOf(goes)}, isto toliko upisa.` });
        }
        told.out = true;
        const h = i - goes;
        if (h > 0) st.cmp++;
        st.a[h] = x; st.writes[h]++;
        snap({ sorted: i + 1, touched: [h], look: (k) => (k === h ? "found" : undefined), hl: ["v[hole] = x;"], say: `${h ? `Levo je ${code(st.a[h - 1].t)}, a on nije veći.` : "Levo više nema nikoga."} ${code(x.t)} se upisuje jednom: ukupno ${count(goes + 1, "upis", "upisa", "upisa")} za ${places(goes)}, a zamenama bi ih bilo ${2 * goes}.` });
      }
      const w = total(st.writes);
      snap({ sorted: n, done: true, answer: names(st.a), hl: ["pub fn sort<T: Ord + Copy>(v: &mut [T]) {"], say: `Uređeno, uz ${compares(st.cmp)} i ${count(w, "upis", "upisa", "upisa")}. Zamenama bi upisa bilo ${2 * I}. ${2 * I > w ? "Što broj više putuje, razlika je bliža dvostrukoj." : I ? "Na ovako malo nereda se to skoro ne razlikuje: ušteda raste tek sa dužinom puta." : "Na uređenom nizu ovaj oblik čak upisuje više, ali svaki od tih upisa vraća istu vrednost."}` });
      return f;
    },
    draw: (f, { nums }) => stage(f, nums.length),
  };

  // ---------- 3. binarno traženje ----------
  const binary = {
    id: "binarno", tab: "3. Binarno traženje", name: "Binarno traženje mesta", file: "binary", title: "Mesto se nađe brzo, ali svi veći se ipak moraju pomeriti", height: H,
    time: "O(n²)", space: "O(1)",
    lead: "Levi deo je uređen, pa se mesto za novi broj traži polovljenjem, a svi veći se zatim pomere odjednom, jednim kopiranjem.",
    pro: "Najviše oko log₂ i poređenja po broju, bez obzira na raspored; dobro kad je svako poređenje skupo, a niz izmešan", con: "Pomeranja su ista, a na skoro uređenom nizu i poređenja ima više nego kad se ide redom",
    article: [
      ["Ideja", `
        <p>Prva dva rešenja idu ulevo mesto po mesto, iako je levi deo uređen. A u uređenom delu se mesto nalazi ${algo("binary_search", "binarnom pretragom")}: uporedi se sa srednjim i odbaci polovina. Za hiljaditi broj je to deset poređenja, umesto u proseku pet stotina.</p>`],
      ["Zašto to ne menja klasu", `
        <p>Naći mesto i <b>napraviti</b> mesto su dva posla. Drugi je ostao isti: svaki veći mora da se pomeri za jedno mesto, a takvih je ukupno koliko i inverzija. Pogledaj stubiće: identični su onima iz prethodne scene. Zato je i ovo O(n²).</p>
        <p>Pomeranje jeste brže po članu, jer ${concept("copy-within", "copy_within")} prenosi ceo blok odjednom. Na 100.000 izmešanih brojeva to nešto znači, ali kvadrat ostaje kvadrat.</p>`],
      ["Zamka: na skoro uređenom nizu je ovo korak unazad", `
        <p>Broj koji je već na mestu se kod pretrage redom prepozna iz <b>jednog</b> poređenja, sa levim susedom. Polovljenje to ne zna: kreće od sredine i napravi svih log₂ i koraka. Za 1.000 uređenih brojeva je to 7.987 poređenja umesto 999.</p>
        <p>Tako „pametnija“ pretraga pokvari baš onaj ulaz zbog kog se umetanje i bira. Lek je da se prvo pogleda levi sused, pa tek onda polovi. Ko hoće oboje, kreće od kraja koracima 1, 2, 4, 8, pa polovi samo unutar poslednjeg koraka; to je ${concept("eksponencijalna-pretraga", "eksponencijalna pretraga")}.</p>`],
      ["Gde vredi", `
        <p>Kad je poređenje mnogo skuplje od pomeranja: dugački tekstovi sa istim početkom, poređenje po više polja, ili pitanje čoveku „koje ti se više sviđa“. Merenje sa tekstovima je u poređenju. Drugi slučaj je niz u koji se povremeno dodaje po jedan: tada je sve ostalo već uređeno, i to je običan ${code("partition_point")} pa ${concept("vec-insert", "Vec::insert")}.</p>`],
      ["Zamka: jednaki", `
        <p>Uslov je ${code("v[mid] &lt;= x")}, pa se traži mesto <b>iza</b> svih jednakih. Sa ${code("&lt;")} bi novi stao ispred njih i jednaki bi se okrenuli. Zato ne sme ni ${concept("binary-search", "binary_search")} iz biblioteke: kad ima jednakih, on vrati bilo koje njihovo mesto.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("v.copy_within(low..i, low + 1)")} je kopiranje u kom se izvor i cilj preklapaju, i to sme: smer sam odabere tako da ništa ne prepiše pre vremena. Prazan opseg ne radi ništa.</li>
        <li>Ručna petlja se u stvarnom kodu piše kao ${code("v[..i].partition_point(|y| *y &lt;= x)")}. Ovde stoji cela, da bi se koraci videli.</li></ul>`],
    ],
    frames({ nums }) {
      const n = nums.length, r = recorder(nums), { st, snap, f } = r, told = { found: 0 };
      snap({ hl: ["for i in 1..v.len() {"], say: `Uređeni deo je na početku samo ${code(st.a[0].t)}. Sada se za svaki sledeći broj mesto traži polovljenjem uređenog dela.` });
      for (let i = 1; i < n; i++) {
        const x = st.a[i], before = st.cmp, goes = st.a.slice(0, i).filter((y) => y.v > x.v).length, detailed = goes > 0 && told.found < 2;
        let lo = 0, hi = i;
        if (detailed) { told.found++; st.a[i] = null; snap({ sorted: i, held: x, hole: i, range: [0, i], hl: ["let (mut low, mut high) = (0, i);"], say: `Vadimo ${code(x.t)}. Njegovo mesto je ${i === 1 ? "ispred ili iza jedinog uređenog broja" : `negde među prvih ${i} ili odmah iza njih`}. Traka pokazuje gde se još traži.` }); }
        while (lo < hi) {
          const mid = lo + Math.floor((hi - lo) / 2), y = st.a[mid], right = y.v <= x.v;
          st.cmp++;
          if (right) lo = mid + 1; else hi = mid;
          if (detailed) { const range = [lo, hi]; snap({ sorted: i, held: x, hole: i, range, look: (k) => (k === mid ? "compare" : k < i ? (k >= range[0] && k < range[1] ? "seen" : "dim") : undefined), hl: right ? ["low = mid + 1;"] : ["high = mid;"], say: `Srednji je ${code(y.t)}. ${right ? (y.v === x.v ? "Jednak je, a novi mora <b>iza</b> njega" : "Nije veći") : "Veći je"}, pa se traži ${right ? "samo desno" : "samo levo"} od njega. ${lo === hi ? `Ostalo je jedno mesto: ${lo}.` : ""}` }); }
        }
        const used = st.cmp - before;
        if (goes) {
          for (let h = i; h > lo; h--) { st.a[h] = st.a[h - 1]; st.writes[h]++; }
          st.a[lo] = x; st.writes[lo]++;
          snap({ sorted: i + 1, touched: Array.from({ length: goes + 1 }, (_, k) => lo + k), look: (k) => (k === lo ? "found" : k > lo && k <= i ? "compare" : undefined), hl: ["v.copy_within(low..i, low + 1);", "v[low] = x;"], say: `${detailed ? "" : `Mesto za ${code(x.t)} je ${lo}. `}${goes === 1 ? "Jedan veći se pomera" : count(goes, "veći se pomera", "veća se pomeraju", "većih se pomera")} udesno, odjednom, pa ${code(x.t)} seda na mesto ${lo}. ${told.found === 1 ? `Traženje je trajalo ${compares(used)}, ali <b>pomeranja su ostala</b>: opet je upisano u ${count(goes + 1, "mesto", "mesta", "mesta")}.` : `Poređenja: ${used}.`}` });
        } else {
          st.writes[i]++;
          snap({ sorted: i + 1, touched: [i], look: (k) => (k === i ? "active" : undefined), hl: ["while low < high {"], say: `${code(x.t)} ostaje gde jeste, posle ${after(used)}. ${used > 1 ? (told.dear ? "Redom bi bilo jedno." : "Pogled na levog suseda bi to rekao iz <b>jednog</b>, ali polovljenje kreće od sredine.") : ""}` });
          if (used > 1) told.dear = true;
        }
      }
      const lin = linearCompares(nums);
      snap({ sorted: n, done: true, answer: names(st.a), hl: ["pub fn sort<T: Ord + Copy>(v: &mut [T]) {"], say: `Uređeno, uz ${compares(st.cmp)}; redom, zdesna nalevo, bilo bi ih ${lin}. ${st.cmp < lin ? "Ovde je polovljenje uštedelo, jer su brojevi putovali daleko." : st.cmp === lin ? "Na ovom nizu polovljenje <b>nije uštedelo ništa</b>: što je dobilo na zakasnelima, izgubilo je na onima koji su već na mestu." : "Polovljenje je ovde <b>poredilo više</b>, jer većina brojeva nije ni trebalo da se traži."} Upisi su isti kao u prethodnoj sceni.` });
      return f;
    },
    draw: (f, { nums }) => stage(f, nums.length),
  };

  // ---------- 4. Shell sort ----------
  const GY = 158;
  const shell = {
    id: "razmaci", tab: "4. Shell sort", name: "Shell sort", file: "shell", title: "Prvo umetanje na daljinu, pa tek onda sused po sused", height: 372,
    time: "O(n^1,5)", space: "O(1)",
    lead: "Isto umetanje, ali se prvo porede brojevi udaljeni 13, pa 4 mesta, pa susedi. Dok se stigne do suseda, nered je već mali.",
    pro: "Bez dodatne memorije i bez rekurzije, a na dugačkom izmešanom nizu višestruko brže od običnog umetanja", con: "Nije stabilno: jednaki iz različitih kolona zamene redosled; gotovo sortiranje iz biblioteke je ipak brže",
    article: [
      ["Ideja", `
        <p>Umetanje je sporo samo zato što broj ide mesto po mesto. Donald Šel (Donald Shell) je 1959. predložio da se prvo ide krupnim koracima. Izabere se razmak, na primer 4, i brojevi na mestima 0, 4, 8, … čine jednu <b>kolonu</b>, 1, 5, 9, … drugu, i tako dalje. Svaka kolona se uredi umetanjem. Zatim se razmak smanji.</p>
        <p>Jedno pomeranje sada prelazi četiri mesta, pa može da ugasi do sedam polja mape odjednom. Kad razmak padne na 1, ostaje obično umetanje, ali na nizu koji je već <b>skoro uređen</b>, a to je baš ulaz na kom je ono dobro.</p>`],
      ["Zašto je tačno", `
        <p>Poslednji prolaz ima razmak 1, i to je potpuno obično umetanje, tačno za svaki ulaz. Raniji prolazi ne moraju da obećaju ništa: samo mu smanjuju posao.</p>`],
      ["Zašto kasniji prolaz ne pokvari raniji", `
        <p>Kad se niz uređen na razmaku 4 uredi i na razmaku 1, i dalje je uređen na razmaku 4. To važi za svaka dva razmaka, i nije očigledno. Bez toga bi svaki prolaz kretao iz početka. Zahvaljujući tome se zna i koliko daleko neko još može da bude: ako su prošli razmaci 13 i 4, onda je, na primer, broj na mestu 17 sigurno veći ili jednak onima na 13, 4 i 0.</p>`],
      ["Koji razmaci", `
        <p>Od izbora razmaka zavisi sve. Ovde je niz 1, 4, 13, 40, 121, …, gde je svaki triput veći i još jedan. Za njega je dokazano da je najgori slučaj reda ${code("n^1,5")}: za 100.000 brojeva oko 32 miliona koraka, prema 5 milijardi kod običnog umetanja.</p>
        <p>Šelovi prvobitni razmaci, ${code("n/2, n/4, …, 1")}, imaju rupu. Prikazana je u tabu <a href="#dublje">Dublje</a>. Koji je niz razmaka najbolji, ne zna se ni danas.</p>`],
      ["Šta se gubi", `
        <p><b>Stabilnost.</b> Dva jednaka broja su u različitim kolonama i svaki putuje za sebe. Na početnom primeru ${code("8a")} ode udesno zbog zakasnele četvorke, a ${code("8b")} ostane, i na kraju je ${code("8b")} ispred. Zadatak traži da jednaki zadrže red, pa ovo rešenje taj deo <b>ne ispunjava</b>. Za same brojeve je svejedno, za zapise nije.</p>
        <p><b>Laki ulazi više nisu besplatni.</b> Uređen niz prolazi kroz sve razmake, pa je posla O(n log n) umesto O(n).</p>`],
      ["Složenost", `
        <p><b>Vreme O(n^1,5) u najgorem slučaju</b>, za ove razmake. Na slučajnim brojevima je merenje mnogo blaže od te granice: linija raste skoro kao kod n log n.</p>
        <p><b>Memorija O(1).</b> Nema pomoćnog niza, nema rekurzije, a ceo kod staje u dvadesetak redova. Zato se sreće tamo gde je svaki bajt programa skup.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("gap /= 3")} vraća isti niz razmaka unazad, jer je ${code("(3 · h + 1) / 3 = h")} u celobrojnom deljenju.</li>
        <li>${code("while hole &gt;= gap")} umesto ${code("hole &gt; 0")}: levi sused je udaljen ${code("gap")} mesta, pa bi ${code("hole - gap")} inače otišlo ispod nule.</li>
        <li>Kolone se ne obrađuju jedna za drugom. Petlja ide redom kroz niz i u svakom koraku nastavlja drugu kolonu. Rezultat je isti, a memorija se čita redom.</li></ul>`],
    ],
    frames({ nums }) {
      const n = nums.length, f = [], a = items(nums), I = inversions(a), told = {};
      let cmp = 0, moves = 0, gap = 1;
      while (gap < Math.floor(n / 3)) gap = 3 * gap + 1;
      const snap = (o) => f.push({ a: [...a], cmp, moves, gap, left: inversions(a), ...o });
      snap({ hl: ["while gap < n / 3 {"], say: gap > 1
        ? `Za ${count(n, "broj", "broja", "brojeva")} najveći razmak je ${gap}. Ispod je <b>isti niz u ${count(gap, "koloni", "kolone", "kolona")}</b>: u istoj koloni su brojevi udaljeni tačno ${gap} mesta.`
        : `Za ${count(n, "broj", "broja", "brojeva")} razmak je odmah 1, jer niz nema šta da se deli u kolone. Ostaje obično umetanje.` });
      for (;;) {
        for (let i = gap; i < n; i++) {
          const x = a[i], was = inversions(a);
          let h = i, d = 0;
          while (h >= gap) { cmp++; if (a[h - gap].v <= x.v) break; a[h] = a[h - gap]; h -= gap; d++; moves++; }
          a[h] = x;
          const up = i - gap, off = was - inversions(a), met = d ? a[h + gap] : a[up];
          let say;
          if (gap > 1) say = d
            ? `${code(x.t)} je manji od ${code(met.t)} iznad sebe i penje se za ${count(d, "red", "reda", "redova")}, dakle ${d * gap} mesta u nizu. ${told.jump ? `Naopakih parova je manje za ${off}.` : `${d === 1 ? "Jedno pomeranje je ugasilo" : `Pomeranja je bilo ${d}, a ugasila su`} ${pairsOf(off)}${off > d ? `; zamenama suseda bi ih za to trebalo ${off}` : ""}.`}`
            : told.ok ? `${code(x.t)}: iznad je ${code(met.t)}, ostaje.` : `${code(x.t)} se poredi sa ${code(met.t)}, koji je u nizu ${gap} mesta levo, a ovde tačno iznad. Nije manji, pa ostaje.`;
          else say = d ? told.walk ? `${code(x.t)} ide ulevo za ${places(d)}.` : `${code(x.t)} ide ulevo za ${places(d)}, sused po sused.` : told.near ? `${code(x.t)}: na mestu je.` : `Razmak 1: ${code(x.t)} se poredi sa levim susedom ${code(met.t)}. Već je na mestu.`;
          if (gap > 1) told[d ? "jump" : "ok"] = true; else told[d ? "walk" : "near"] = true;
          snap({ at: h, from: i, cmpAt: d ? null : up, path: d ? Array.from({ length: d }, (_, k) => h + (k + 1) * gap) : [], hl: d ? ["v[hole] = v[hole - gap];"] : ["while hole >= gap && v[hole - gap] > x {"], say });
        }
        if (gap === 1) break;
        const rest = inversions(a), old = gap;
        gap = Math.floor(gap / 3);
        snap({ gap, hl: ["gap /= 3;"], say: `Svaka kolona je uređena, za ${shiftsOf(moves)}. Naopakih parova je bilo ${I}, a ostalo je ${rest}. Razmak pada sa ${old} na ${gap}: <b>sada je to obično umetanje</b>, na nizu koji je ${rest < I ? "manje izmešan" : "ostao kakav je bio"}.` });
      }
      const same = a.filter((x, i) => a.some((y, j) => y.v === x.v && (y.id < x.id) !== (j < i) && y !== x));
      snap({ done: true, broken: same.map((x) => x.id), answer: names(a), hl: ["if gap == 1 {"], say: `Uređeno za ${shiftsOf(moves)}; obično umetanje bi ih napravilo ${I}. ${same.length ? `Ali ${same.map((x) => code(x.t)).join(", ")} više nisu redom sa ulaza: Shell sort <b>nije stabilan</b>, i taj deo zadatka nije ispunjen.` : a.some((x) => x.t !== String(x.v)) ? "Jednaki su ovde zadržali redosled, ali to je slučajno, a ne obećano." : n < 6 ? "Na ovako kratkom nizu je to isto što i pomeranje u rupu." : "Prava razlika se vidi tek na hiljadama brojeva."}` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [label("gap", 24, 22, f.done ? "" : `razmak: ${f.gap}`), mark.text("top", W - 24, 22, `poređenja: ${f.cmp}, pomeranja: ${f.moves}`, { anchor: "end", cls: "strong", size: 15 }), label("rl", 24, 71, "niz")].filter((x) => x.text !== "");
      const look = (i, x) => (f.done ? (f.broken.includes(x.id) ? "compare" : "found") : i === f.at ? "active" : i === f.cmpAt || f.path?.includes(i) ? "compare" : "idle");
      f.a.forEach((x, i) => m.push(mark.cell("e" + x.id, left(i, n), 44, S, S, x.t, { size: 17, state: look(i, x) })));
      m.push(mark.text("inv", W / 2, 124, `naopakih parova: ${f.left}`, { anchor: "middle", cls: "strong", size: 16 }));
      if (f.gap > 1 && !f.done) {
        const g = f.gap, x0 = W / 2 - (g * 100 - 56) / 2;
        for (let c = 0; c < g; c++) m.push(label("c" + c, x0 + c * 100 + S / 2, GY, `kolona ${c}`, { anchor: "middle" }));
        f.a.forEach((x, i) => m.push(mark.cell("g" + x.id, x0 + (i % g) * 100, GY + 14 + Math.floor(i / g) * 54, S, S, x.t, { size: 17, state: look(i, x) })));
      }
      return m;
    },
  };

  // ---------- dublje ----------
  const GAPS = [5, 1, 6, 2, 7, 3, 8, 4];
  function gapFigure() {
    const n = 8, base = GAPS.map((v, id) => ({ v, id }));
    const pass = (g) => { const a = [...base]; for (let i = g; i < n; i++) for (let h = i; h >= g && a[h - g].v > a[h].v; h -= g) [a[h], a[h - g]] = [a[h - g], a[h]]; return a; };
    const three = pass(3), end = pass(1);
    return {
      label: "Razmaci 4 i 2 ne popravljaju ništa, a razmak 3 popravi skoro sve", height: 236,
      frames: () => [
        { a: base, tint: () => "idle", note: `naopakih parova: ${inversions(base)}`, say: `Niz je složen naizmenično: na parnim mestima su veći brojevi, 5 do 8, a na neparnim manji, 1 do 4.` },
        { a: base, tint: (i) => (i % 4 === 0 ? "active" : i % 4 === 1 ? "seen" : "idle"), g: 4, note: "razmak 4: ništa se ne pomera", say: `Razmak 4 poredi 5 sa 7, 1 sa 3, 6 sa 8, 2 sa 4. Svaki par je već u redu, i prolaz ne promeni ništa.` },
        { a: base, tint: (i) => (i % 2 === 0 ? "active" : "seen"), g: 2, note: "razmak 2: opet ništa", say: `Razmak 2 poredi samo parna mesta sa parnim, 5, 6, 7, 8, i neparna sa neparnim, 1, 2, 3, 4. Obe grupe su uređene. <b>Parno i neparno mesto se nijednom nisu sreli</b>, a upravo tu je sav nered.` },
        { a: end, tint: () => "compare", g: 1, note: `razmak 1: svih ${inversions(base)} odjednom`, say: `Sve je ostalo poslednjem prolazu, sused po sused. Na ovakvom nizu od 4.096 brojeva razmaci koji se polove traže preko 2 miliona poređenja, a 1, 4, 13, 40, … manje od 100.000.` },
        { a: three, tint: (i) => ["active", "seen", "compare"][i % 3], g: 3, note: `umesto toga razmak 3: ostaje ${inversions(three)}`, say: `Vratimo početni niz i uzmimo razmak 3. On meša parna i neparna mesta, pa od ${inversions(base)} naopakih parova ostaju ${inversions(three)}. Pouka: razmaci ne smeju svi da budu deljivi istim brojem, osim poslednjeg.` },
      ],
      draw(f) {
        const x = (i) => W / 2 - (n * 60 - 16) / 2 + i * 60, m = [];
        f.a.forEach((e, i) => m.push(mark.cell("e" + e.id, x(i), 86, S, S, e.v, { state: f.tint(i), sub: String(i) })));
        if (f.g > 1) for (let i = 0; i + f.g < n; i++) if (i < f.g) m.push(mark.arc("a" + i, x(i) + S / 2, x(i + f.g) + S / 2, 82, { state: f.tint(i), lift: 30 + i * 8 }));
        m.push(mark.text("n", W / 2, 190, f.note, { anchor: "middle", cls: "strong", size: 17 }));
        return m;
      },
    };
  }
  function cutFigure() {
    const N = 64, levels = [64, 32, 16, 8, 4, 2, 1], calls = (upto) => levels.slice(0, upto).reduce((s, len) => s + N / len, 0);
    return {
      label: "Većina poziva spajanja je na samom dnu", height: 262,
      frames: () => [
        { upto: 1, say: `Spajanje deli niz od 64 broja na pola. Prvi red je jedan poziv, za ceo niz.` },
        { upto: 4, say: `Posle tri deljenja su delovi po 8. Do sada je poziva svega ${calls(4)}.` },
        { upto: 7, say: `Do pojedinačnih brojeva su još tri nivoa, a poziva je ukupno ${calls(7)}. <b>${calls(7) - calls(4)} od njih</b> radi na delovima kraćim od 8, gde je posla najmanje, a pripreme isto koliko i gore.` },
        { upto: 7, cut: 4, say: `Zato se kod kratkih delova stane i oni se urede umetanjem. Od ${calls(7)} poziva ostaje ${calls(4)}. Na kratkom delu kvadrat još nije narastao: 8 brojeva ima najviše 28 pomeranja, u proseku 14.` },
      ],
      draw(f) {
        const m = [], U = 9.4, x0 = 128;
        levels.slice(0, f.upto).forEach((len, d) => {
          const gone = f.cut && d >= f.cut, state = gone ? "ghost" : f.cut && d === f.cut - 1 ? "found" : d >= 4 ? "compare" : "seen", pad = len === 1 ? 2 : 3;
          m.push(label("l" + d, 20, 42 + d * 28, `po ${len}`), label("k" + d, 112, 42 + d * 28, String(N / len), { anchor: "end" }));
          for (let k = 0; k < N / len; k++) m.push(mark.cell(`b${d}_${k}`, x0 + k * len * U, 28 + d * 28, len * U - pad, 18, "", { state }));
        });
        m.push(mark.text("sum", W / 2, 244, f.cut ? `poziva: ${calls(f.cut)}, i ${N / 8} kratkih umetanja` : `poziva do sada: ${calls(f.upto)}`, { anchor: "middle", cls: "strong", size: 16 }));
        return m;
      },
    };
  }
  const deep = {
    title: "Insertion sort: spor na papiru, a nezamenljiv",
    figures: { "Razmaci moraju da se mešaju": gapFigure(), "Zašto ga brža sortiranja ugrade u sebe": cutFigure() },
    article: [
      ["Čemu služi", `
        <p>Retko se piše sam, a radi skoro svuda. Tri su prilike: niz je <b>kratak</b>; niz je <b>skoro uređen</b>; ili brojevi stižu <b>jedan po jedan</b>, a spisak posle svakog treba da bude uređen. U sve tri ga O(n²) ne pogađa, jer ili nema velikog n, ili nema mnogo inverzija.</p>`],
      ["Dokaz u jednoj rečenici", `
        <p>Zamena suseda menja odnos samo ta dva broja, pa svaki postupak koji radi isključivo sa susedima ima najmanje onoliko zamena koliko inverzija. Umetanje ih napravi tačno toliko. Dakle, među takvim postupcima <b>nema boljeg</b>: ni sortiranje mehurićima, koliko god se doterivalo. Ko hoće brže, mora da pomera na daljinu.</p>
        <p>Odatle i prosek. U izmešanom nizu bez ponavljanja je svaki par sa jednakom verovatnoćom okrenut na jednu ili drugu stranu, pa je naopaka polovina od ${code("n · (n − 1) / 2")} parova, dakle oko ${code("n² / 4")}.</p>`],
      ["Razmaci moraju da se mešaju", `
        <p>Shell sort radi samo ako raniji prolazi zaista smanje nered. Prvobitni razmaci ${code("n/2, n/4, …, 1")} su za dužinu koja je stepen dvojke svi parni, osim poslednjeg. Tada se broj sa parnog i broj sa neparnog mesta ne porede sve do poslednjeg prolaza.</p>`],
      ["Zašto ga brža sortiranja ugrade u sebe", `
        <p>${algo("merge_sort", "Merge sort")} i ${algo("quicksort", "Quicksort")} dele niz do kraja, i najviše poziva naprave na najkraćim delovima. Svaki poziv ima stalnu cenu: provere, sečenje isečka, kopiranje nazad. Na delu od osam članova je ta cena veća od samog posla.</p>`],
      ["Šta tačno radi biblioteka", `
        <p>U izvornom kodu za Rust 1.91.1 i ${code("sort")} i ${code("sort_unstable")} počinju istom proverom: ako niz ima <b>najviše 20</b> članova, uradi se samo umetanje i to je kraj. Komentar iznad te provere kaže i zašto: za tako kratke nizove postoji i brže, ali je umetanje malo, pa ne istiskuje ostatak programa iz keša za kod.</p>
        <p>I ${code("select_nth_unstable")} završi umetanjem čim deo padne na 16 članova; o njemu je stranica ${algo("quickselect", "Quickselect")}.</p>`],
      ["Kako se implementira", `
        <ol><li>Kreni od drugog člana; prvi je uređen sam po sebi.</li>
        <li>Izvadi član u promenljivu. Ako tip nije ${code("Copy")}, umesto toga menjaj susede.</li>
        <li>Pomeraj <b>strogo</b> veće, i uvek prvo proveri da nisi na početku.</li>
        <li>Upiši jednom, na kraju.</li>
        <li>Testiraj sa jednakim ključevima koji nose oznaku. Greška ${code("&gt;=")} umesto ${code("&gt;")} se na običnim brojevima ne vidi.</li></ol>`],
      ["Prednosti i mane", `
        <ul><li><b>Za:</b> cena prati nered. Uređen niz košta jedan prolaz.</li>
        <li><b>Za:</b> stabilno, bez dodatne memorije, i ume da radi dok podaci još stižu.</li>
        <li><b>Protiv:</b> jedan jedini broj daleko od svog mesta prelazi ceo put peške. Hiljadu takvih na dugačkom nizu je već previše.</li>
        <li><b>Protiv:</b> granica „kratko“ zavisi od tipa i računara, pa se meri, a ne pogađa.</li></ul>`],
      ["Veze sa drugim stranicama", `
        <ul><li>${concept("sortiranje-umetanjem", "Sortiranje umetanjem")}: pojam ukratko, i umetanje u povezanoj listi, gde se troškovi obrnu.</li>
        <li>${concept("inverzije", "Inverzije")}: kako se prebroje u O(n log n), bez pravljenja mape svih parova.</li>
        <li><a href="../../problems/leetcode_0147_insertion_sort_list/index.html#od_poslednjeg">Insertion Sort List</a>: isti zadatak nad listom.</li>
        <li>${algo("heapsort", "Heapsort")}: takođe bez dodatne memorije i nestabilan, ali sa garancijom O(n log n).</li></ul>`],
    ],
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj članova niza",
    layouts: [["slucajan", "slučajan"], ["skoro", "svaki blizu svog mesta"], ["dodati", "uređen, pa 1 % novih"], ["sortiran", "uređen"], ["obrnut", "obrnut"]],
    race: [10, 100, 1000, 10000, 100000],
    benchNote: "Medijana 9 krugova od po najmanje 6 ms, <code>cargo run --release</code>; krug duži od 100 ms meren je tri puta, a duži od pola sekunde jednom. Nanosekunde važe za ovaj računar; bitni su odnosi. Članovi su <code>i64</code>. Svaki krug sortira više različitih nizova, a vreme kopiranja ulaza je odbijeno.",
    verdictTitle: "Izabrano: pomeranje u rupu",
    verdict(bench, num) {
      const r = (x) => num(Math.round(x * 10) / 10), t = (x) => (x >= 1e9 ? `${r(x / 1e9)} s` : x >= 1e6 ? `${r(x / 1e6)} ms` : x >= 1e3 ? `${r(x / 1e3)} µs` : `${r(x)} ns`);
      const cols = ["swaps", "shifts", "binary", "shell", "std"], head = "<th>zamene</th><th>pomeranja</th><th>binarno</th><th>Shell</th><th><code>sort</code></th>";
      const row = (name, b) => `<tr><td>${name}</td>${cols.map((c) => `<td>${t(b[c])}</td>`).join("")}</tr>`;
      const table = (first, rows) => `<div class="scroll"><table><thead><tr><th>${first}</th>${head}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
      const near = at(bench.skoro, 10000), big = at(bench.slucajan, 100000), tiny = at(bench.slucajan, 10), late = at(bench.dodati, 100000), sorted = at(bench.sortiran, 10000);
      const kind = (k, n) => bench.vrste.find((x) => x.kind === k && x.n === n), wide = kind("zapis", 100), text = kind("tekst", 100), num100 = kind("broj", 100);
      const ratio = (a, b) => (a >= b ? `${r(a / b)} puta sporije` : `${r(b / a)} puta brže`);
      const cross = (k) => bench.krizanje.find((x) => x.insertion > x[k])?.n, slope = (k) => { const n = cross(k); return n ? `na ${n}` : "ni na 200"; };
      const cut = bench.granica, whole = cut.find((c) => c.cutoff === 1), best = cut.reduce((a, b) => (b.ns < a.ns ? b : a)), good = cut.filter((c) => c.ns <= best.ns * 1.05).map((c) => c.cutoff);
      return `<p>Zadatak je bio kratak ili skoro uređen niz, sa jednakima u početnom redu. Tu pomeranje ima najmanje posla i ispunjava sve uslove. Shell sort ispada jer nije stabilan, a binarno traženje na skoro uređenom nizu od 10.000 brojeva je od pomeranja ${ratio(near.binary, near.shifts)}.</p>
        ${table("raspored", [row("10 slučajnih", tiny), row("10.000, svaki blizu svog mesta", near), row("10.000 uređenih", sorted), row("100.000, uređen pa 1 % novih", late), row("100.000 slučajnih", big)])}
        <p>Na 10.000 brojeva od kojih je svaki blizu svog mesta, pomeranje je od <code>sort</code> iz biblioteke ${ratio(near.shifts, near.std)}.</p>
        <p><b>Zamene ili pomeranja?</b> Za obične brojeve razlika je mala, i ume da bude i na strani zamena: na 100 slučajnih brojeva zamene su ${ratio(num100.swaps, num100.shifts)} od pomeranja. Presudi veličina člana. Isti posao na 100 članova, po vrsti:</p>
        ${table("100 članova", [row("broj, 8 bajtova", num100), row("zapis, 128 bajtova", wide), row("tekst sa istim početkom", text)])}
        <p>Sa zapisom od 128 bajtova su zamene ${ratio(wide.swaps, wide.shifts)} od pomeranja. Sa tekstovima, gde je skupo poređenje, binarno traženje je ${ratio(text.binary, text.shifts)} od pomeranja.</p>
        <p><b>Dokle je „kratko“?</b> Na slučajnim brojevima umetanje je prvi put sporije od proste podele (quicksort) ${slope("quick")} članova, a od prostog spajanja ${slope("merge")}. Zato se ugrađuje u njih. Spajanje 100.000 brojeva koje deli do kraja traje ${t(whole.ns)}, a kad delove do ${best.cutoff} prepusti umetanju, ${t(best.ns)}. Granica nije osetljiva: u okviru 5 % od najboljeg su ${good.join(", ")}.</p>
        <ul><li><b>Gde gubi, dugačak izmešan niz:</b> na 100.000 slučajnih brojeva traje ${t(big.shifts)}, Shell sort ${t(big.shell)}, a biblioteka ${t(big.std)}.</li>
        <li><b>Gde gubi, potpuno uređen niz:</b> na 10.000 uređenih brojeva traje ${t(sorted.shifts)}, a oblik sa zamenama ${t(sorted.swaps)}, jer ne vraća broj na isto mesto.</li>
        <li><b>Gde gubi, novi na kraju dugačkog niza:</b> hiljadu novih posle 99.000 uređenih je ${t(late.shifts)}, prema ${t(late.std)} iz biblioteke. Svaki novi prelazi u proseku pola niza, pa je bolje urediti samo nove i jednom spojiti.</li>
        <li><b>U stvarnom programu piši <code>v.sort()</code>:</b> do 20 članova i sam radi umetanje, a na dugačkom nizu nema kvadrata.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Uporedi raspored „slučajan“ i „svaki blizu svog mesta“. Na prvom linije prva tri rešenja idu strmo: deset puta duži niz, oko sto puta više vremena. Na drugom su blage, jer inverzija ima samo nekoliko po članu, pa posao raste zajedno sa n. Promenio se samo nered, a ne algoritam.</p>
        <p>Raspored „uređen, pa 1 % novih“ je između. Dok je niz kratak, novih je jedan ili deset i sve je jeftino. Na 100.000 ih je hiljadu, svaki prelazi desetine hiljada mesta, i linija se savije naviše.</p>`],
      ["Šta koje rešenje štedi", `
        <table><thead><tr><th></th><th>zamene</th><th>pomeranja</th><th>binarno</th><th>Shell</th></tr></thead><tbody>
        <tr><td>poređenja, uređen niz</td><td>n − 1</td><td>n − 1</td><td>oko n log₂ n</td><td>oko n po razmaku</td></tr>
        <tr><td>poređenja, najgore</td><td>n²/2</td><td>n²/2</td><td>oko n log₂ n</td><td>reda n^1,5</td></tr>
        <tr><td>upisi za I inverzija</td><td>2 · I</td><td>I + n − 1</td><td>I + n − 1</td><td>zavisi od razmaka</td></tr>
        <tr><td>jednaki ostaju redom</td><td>da</td><td>da</td><td>da</td><td><b>ne</b></td></tr>
        <tr><td>radi bez Copy</td><td>da</td><td>ne</td><td>ne</td><td>ne</td></tr></tbody></table>`],
      ["Zašto zamene nisu dvostruko sporije", `
        <p>Upisa jeste dvostruko više, ali upis je samo deo koraka. U kodu koji prevodilac napravi za <code>i64</code> broj koji putuje stoji u registru, pa oba oblika po koraku urade jedno čitanje, jedno poređenje i jedan skok; zamena doda još jedan upis u isto mesto koje se ionako menja. Tek kad član poraste na 128 bajtova, prenos postane glavni deo posla. Pouka važi i šire: broj operacija predviđa vreme samo kad se broji ono što je zaista skupo.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Sortiranje mehurićima i sortiranje izborom.</b> Prvo ima isti broj zamena kao umetanje, a poređenja više. Drugo pomera malo, ali poredi sve parove i na već uređenom nizu.</li>
        <li><b>Drugi razmaci za Shell sort.</b> Postoje nizovi razmaka nađeni probanjem, koji u praksi rade malo manje poređenja. Ideja je ista, a za 1, 4, 13, 40, … se najgori slučaj zna.</li>
        <li><b>Umetanje u povezanu listu.</b> Pomeranja nema, ali se mesto traži od početka; to je zadatak <a href="../../problems/leetcode_0147_insertion_sort_list/index.html">Insertion Sort List</a>.</li>
        <li><b>Mreže za sortiranje.</b> Za sasvim kratke nizove se redosled poređenja može odrediti unapred, bez grananja. Biblioteka to koristi za neke tipove unutar velikih sortiranja.</li></ul>`],
    ],
  };

  LC.start({
    title: "Insertion sort", group: "Sorting", strict: true, date: "2026-12-30",
    summary: "Ubacuj brojeve jedan po jedan u uređen deo: posla ima tačno koliko i nereda, pa je na kratkim i skoro uređenim nizovima među najbržima, a na izmešanim kvadratan.",
    input: {
      fields: [{ id: "nums", label: "nums", size: 34 }],
      presets: [
        { label: "Skoro uređen, dva zakasnila", values: { nums: "3, 5, 8, 8, 9, 12, 4, 14, 15, 7" } },
        { label: "Već uređen", values: { nums: "1, 2, 3, 4, 5, 6, 7, 8" } },
        { label: "Obrnut (najgori slučaj)", values: { nums: "8, 7, 6, 5, 4, 3, 2, 1" } },
        { label: "Izmešan, sa jednakima", values: { nums: "7, 4, 9, 4, 8, 2, 6, 1, 4" } },
        { label: "Najmanji na kraju", values: { nums: "2, 3, 4, 5, 6, 7, 8, 9, 1" } },
        { label: "Svi jednaki", values: { nums: "5, 5, 5, 5, 5" } },
      ],
      parse({ nums }) {
        const a = nums.split(/[\s,;[\]]+/).filter(Boolean).map((s) => { if (!/^[-−]?\d{1,2}$/.test(s)) throw new Error(`„${s}“ nije ceo broj od najviše 2 cifre.`); return parseInt(s.replace("−", "-"), 10); });
        if (a.length < 2 || a.length > 10) throw new Error("Za prikaz treba između 2 i 10 brojeva.");
        return { nums: a };
      },
      // Za scripts/dev/build_algorithms.mjs: slučajni i skoro uređeni nizovi, često sa ponavljanjima.
      random(rnd) {
        const spread = rnd() < 0.5 ? 5 : 60, a = Array.from({ length: 2 + Math.floor(rnd() * 9) }, () => Math.floor(rnd() * spread) - 2);
        return { nums: rnd() < 0.4 ? [...a.slice(1).sort((x, y) => x - y), a[0]] : a };
      },
      /** Prva tri rešenja moraju da zadrže i redosled jednakih; Shell sort to ne obećava. */
      valid({ nums }, ans, scene) {
        const want = names(stable(items(nums)));
        const plain = (s) => s.replace(/[a-j]/g, "");
        return scene.file === "shell" ? plain(ans) === plain(want) && new Set(ans.split(", ")).size === new Set(want.split(", ")).size : ans === want;
      },
    },
    scenes: [task, swaps, shifts, binary, shell],
    compare,
    deep,
  });
})();
