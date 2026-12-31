// Atomic update instead of load and store: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const NAMES = "ABC", CAP = 2 ** 32;
  const passed = (list) => (list.length ? [...list].sort().join(", ") : "niko");
  const summary = (list, left) => `prošlo: ${passed(list)}; ostalo: ${left}`;

  /**
   * Pušta korake zadatim redom, pa ostatak nit po nit. `act(world, i)` uradi jedan korak niti i, i vrati opis za kadar.
   * `blocked(world, i)` kaže da nit čeka bravu, pa korak ne uradi ništa.
   */
  const play = ({ free, wants, order }, act, blocked = () => false) => {
    const world = { free, wants, seen: wants.map(() => null), got: wants.map(() => null), lock: null, groups: [], done: [] }, out = [], ran = [];
    const go = (i) => { ran.push(i); const o = blocked(world, i) ? { wait: true } : act(world, i); out.push({ i, ran: [...ran], free: world.free, seen: [...world.seen], got: [...world.got], lock: world.lock, groups: [...world.groups], ...o }); };
    for (const i of order) if (world.got[i] == null) go(i);
    while (world.got.includes(null)) go(wants.findIndex((_, i) => world.got[i] == null && !blocked(world, i)));
    return { steps: out, world };
  };
  const winners = (got) => got.flatMap((g, i) => (g ? [NAMES[i]] : []));
  const read = (w, i) => { w.seen[i] = w.free; if (w.free < w.wants[i]) { w.got[i] = false; return { kind: "refuse" }; } return { kind: "read" }; };
  const loadStore = (w, i) => {
    if (w.seen[i] == null) return read(w, i);
    const old = w.free;
    w.free = w.seen[i] - w.wants[i]; w.got[i] = true;
    return { kind: "store", old, lost: old !== w.seen[i] };
  };
  const checkSub = (w, i) => {
    if (w.seen[i] == null) return read(w, i);
    const old = w.free;
    w.free = (old - w.wants[i] + CAP) % CAP; w.got[i] = true;
    return { kind: "sub", old, below: w.free > old };
  };
  const update = (w, i) => {
    if (w.seen[i] == null) return read(w, i);
    const old = w.free, saw = w.seen[i];
    if (old === saw) { w.free = old - w.wants[i]; w.got[i] = true; return { kind: "swap", old }; }
    w.seen[i] = old;
    if (old < w.wants[i]) { w.got[i] = false; return { kind: "giveup", saw, old }; }
    return { kind: "retry", saw, old };
  };
  const locked = (w, i) => {
    if (w.lock !== i) { const r = read(w, i); if (r.kind === "read") w.lock = i; return r; }
    const old = w.free;
    w.free -= w.wants[i]; w.groups.push(w.wants[i]); w.got[i] = true; w.lock = null;
    return { kind: "write", old };
  };

  // ---------- zajednički crtež ----------
  const TX = (i) => 16 + i * 246, T = (i) => ({ x: TX(i), y: 78, w: 236, h: 76 });
  /** Gore raspored koraka, u sredini niti, ispod njih zajednički broj. `f.arrow` je "up" za čitanje i "down" za upis. */
  const board = (f, input, isLock) => {
    const { wants } = input, M = isLock ? { x: 230, y: 212, w: 300, h: 50 } : { x: 290, y: 212, w: 180, h: 50 }, m = [label("l1", 16, 40, "koraci")];
    f.ran.forEach((i, k) => m.push(mark.cell(`o${k}`, 84 + k * 46, 20, 40, 32, NAMES[i], { size: 14, state: k === f.ran.length - 1 && !f.answer ? "active" : "seen" })));
    if (!f.ran.length) m.push(mark.text("o", 84, 40, "još nijedan", { size: 13 }));
    wants.forEach((n, i) => {
      const seen = f.seen[i], got = f.got[i], cur = f.cur === i;
      m.push(...box(`t${i}`, T(i), `nit ${NAMES[i]}, traži ${n}`, { lines: [seen == null ? "još nije pročitala" : `pročitala: ${seen}`, f.note?.[i] ?? (got == null ? (seen == null ? "čeka red" : `namerava: ${Math.max(0, seen - n)}`) : got ? "prošlo" : "odbijeno")], state: cur ? (f.bad ? "compare" : "active") : got ? "found" : got === false ? "seen" : "idle" }));
    });
    m.push(...box("m", M, "free", { lines: [isLock ? `${f.free}, grupe: ${f.groups.length ? f.groups.join(", ") : "nema"}` : f.free], state: f.bad ? "compare" : f.arrow === "down" ? "active" : "idle" }));
    if (isLock) m.push(mark.cell("lock", 560, 220, 184, 34, f.lock == null ? "brava: slobodna" : `brava: ${NAMES[f.lock]}`, { size: 13, state: f.lock == null ? "idle" : f.wait ? "compare" : "active" }));
    if (f.cur != null && f.arrow) {
      const a = [TX(f.cur) + 118, T(0).y + T(0).h + 3], b = [M.x + M.w / 2 + (f.cur - 1) * 40, M.y - 3];
      m.push(mark.link("a", ...(f.arrow === "up" ? [...b, ...a] : [...a, ...b]), { arrow: true, state: f.bad ? "compare" : "active" }));
    }
    if (f.out) m.push(mark.cell("out", 16, 284, 728, 38, f.out[0], { size: 15, state: f.out[1] }));
    return m;
  };
  /** Kadrovi jedne scene: uvod, koraci i zbir. `tell(step, nth)` daje rečenicu, redove i stanje. */
  const frames = (input, intro, act, tell, end, blocked) => {
    const { steps, world } = play(input, act, blocked), count = {};
    const zero = { ran: [], free: input.free, seen: input.wants.map(() => null), got: input.wants.map(() => null), lock: null, groups: [] };
    const f = [{ ...zero, ...intro }];
    for (const s of steps) { const kind = s.wait ? "wait" : s.kind; count[kind] = (count[kind] ?? 0) + 1; f.push({ ...s, cur: s.i, ...tell(s, count[kind]) }); }
    const sold = input.wants.reduce((n, w, i) => n + (world.got[i] ? w : 0), 0), fair = sold + world.free === input.free, answer = summary(winners(world.got), world.free);
    f.push({ ...steps.at(-1), cur: null, arrow: null, wait: false, bad: !fair, answer, out: [`izdato ${sold}, ostalo ${world.free}, a bilo je ${input.free}`, fair ? "found" : "compare"], ...end({ sold, fair, world, steps, count }) });
    return f;
  };
  const refuseSay = (s, w) => `Nit ${NAMES[s.i]} čita ${code(s.seen[s.i])}, a traži ${code(w)}. Nema dovoljno, pa odmah odustaje i ništa ne upisuje.`;

  // ---------- 0. zadatak ----------
  /** Svi redosledi niti, i šta bi bilo kad bi svaka završila pre nego što sledeća počne. */
  const orders = ({ free, wants }) => {
    const all = (list) => (list.length ? list.flatMap((x) => all(list.filter((y) => y !== x)).map((r) => [x, ...r])) : [[]]);
    return all(wants.map((_, i) => i)).map((order) => { let left = free; const ok = order.filter((i) => left >= wants[i] && (left -= wants[i], true)).map((i) => NAMES[i]); return { order, ok, left }; });
  };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Više niti uzima mesta sa istog brojača", height: 330,
    lead: "Autobus ima određen broj slobodnih mesta. Svaka nit traži mesta za svoju grupu, i sme da ih dobije samo ako ima dovoljno za celu grupu. Niti rade istovremeno.",
    article: [
      ["Šta se tačno traži", `
        <p>Funkcija <code>take(&amp;free, n)</code> vraća <code>true</code> i smanji broj za <code>n</code>, ili vraća <code>false</code> i ne dira ništa. Poziva je više niti nad istim brojem.</p>
        <p>Polje „traže“ je veličina grupe za niti A, B i C. Polje „koraci“ kaže koja nit radi sledeća: <code>A B A B</code> znači da se dve niti smenjuju posle svakog koraka. Kad se spisak potroši, preostale niti završe redom. U stvarnom programu taj raspored bira operativni sistem. Ovde je ulaz, da bi se ista greška mogla ponoviti koliko god puta treba.</p>`],
      ["Šta je ispravan ishod", `
        <p>Ne postoji jedan. Ako A stigne prva, B može da ostane bez mesta, i obrnuto. Oba ishoda su u redu. Neispravan je onaj koji ne bi mogao da nastane ni u jednom redosledu u kome niti rade jedna po jedna. Zato se proverava pravilo, a ne tačan broj: <b>izdato + ostalo = koliko je bilo</b>.</p>`],
      ["Zašto se to ne vidi u probi", `
        <p>Koraci traju kratko, pa se niti retko umešaju jedna drugoj baš na pogrešnom mestu. Kod prođe hiljadu proba i pogreši u hiljadu prvoj. Isto pitanje kod baze i obrasca koji popunjavaju ljudi, gde između čitanja i upisa prođu minuti, obrađuje strana <a href="../../architecture/optimistic_concurrency/index.html">Optimistic concurrency</a>.</p>`],
    ],
    frames(input) {
      const rows = orders(input), f = [], kinds = new Set(rows.map((r) => summary(r.ok, r.left)));
      f.push({ shown: 0, say: `Slobodnih mesta je ${code(input.free)}. Niti koje ih traže: ${input.wants.map((n, i) => `${NAMES[i]} hoće ${code(n)}`).join(", ")}. Pogledajmo prvo kako izgleda kad rade <b>jedna po jedna</b>.` });
      rows.forEach((r, k) => f.push({ shown: k + 1, say: `Redom ${r.order.map((i) => NAMES[i]).join(", ")}: ${r.ok.length ? `prolazi ${r.ok.join(", ")}` : "ne prolazi niko"}, a ostaje ${code(r.left)}.${!k ? " Ko stigne kasnije, vidi umanjen broj." : ""}` }));
      f.push({ shown: rows.length, rule: true, say: kinds.size > 1 ? `Ishoda ima više, i svi su ispravni. Zajedničko im je samo jedno: izdato i ostalo uvek daju ${code(input.free)}.` : `Ovde svaki redosled daje isto. I kad ne daje, jedno uvek važi: izdato i ostalo zajedno daju ${code(input.free)}.` });
      f.push({ shown: rows.length, rule: true, wrong: true, answer: `ispravnih ishoda: ${kinds.size}`, say: `Kad niti rade istovremeno, sme da ispadne samo nešto iz ove tabele. Sve drugo znači da su neka mesta izdata dvaput ili da su nestala.` });
      return f;
    },
    draw(f, input) {
      const rows = orders(input), m = [label("h0", 16, 24, "redosled"), label("h1", 170, 24, "prolazi"), label("h2", 330, 24, "ostaje"), label("h3", 450, 24, "izdato + ostalo")];
      rows.forEach((r, k) => {
        const y = 36 + k * 37, on = k < f.shown, state = !on ? "ghost" : k === f.shown - 1 && !f.rule ? "active" : "seen", sold = input.free - r.left;
        m.push(mark.cell(`a${k}`, 16, y, 140, 31, r.order.map((i) => NAMES[i]).join(", "), { size: 14, state }), mark.cell(`b${k}`, 170, y, 146, 31, on ? passed(r.ok) : "", { size: 14, state }),
          mark.cell(`c${k}`, 330, y, 106, 31, on ? r.left : "", { size: 14, state }), mark.cell(`d${k}`, 450, y, 294, 31, on ? `${sold} + ${r.left} = ${input.free}` : "", { size: 14, state: f.rule ? "found" : state }));
      });
      if (f.wrong) m.push(mark.cell("out", 16, 276, 728, 40, "sve što nije u tabeli je greška", { size: 15, state: "compare" }));
      return m;
    },
  };

  // ---------- 1. load pa store ----------
  const loadScene = {
    id: "upis", tab: "1. load pa store", name: "load, račun, store", file: "load_store", title: "Upis na osnovu zastarelog broja", height: 334,
    lead: "Svaki pristup broju je atomski, a izmena kao celina nije. Ona ima dva koraka, čitanje i upis, i između njih može da prođe cela druga nit.",
    pro: "Tačno dok broj menja samo jedna nit, a ostale ga čitaju", con: "Upis pregazi sve što se desilo posle čitanja, i niko to ne sazna",
    article: [
      ["Šta atomik garantuje, a šta ne", `
        <p><code>load</code> nikad ne pročita pola broja, i <code>store</code> nikad ne upiše pola. To je sve. Da se između dva poziva ništa neće promeniti, ne garantuje niko. Prevodilac to ne može da primeti, jer nema neispravnog pristupa memoriji, samo pogrešnog zaključka o njoj.</p>`],
      ["Zašto se izmena izgubi", `
        <p>Nit upisuje <code>left - n</code>, a <code>left</code> je ono što je <i>nekad</i> pročitala. Ako je broj u međuvremenu smanjio neko drugi, njegova izmena nestaje. Kad obe pročitaju isti broj, u njemu na kraju ostane samo druga izmena.</p>`],
      ["Kod sa običnim brojem se ne prevodi", `
        <p>Dve niti ne mogu da menjaju isti <code>let mut free</code>: greška je E0499. Atomik ukloni grešku prevodioca, ali ne i razlog zbog kog je postojala. Kad se kod prevede tek posle zamene <code>u32</code> sa <code>AtomicU32</code>, vredi još jednom pogledati svako čitanje iza koga ide upis.</p>`],
      ["Gde je load pa store u redu", `
        <p>Kad postoji tačno jedan pisac. Na primer, jedna nit upisuje koliko je posla uradila, a druga to povremeno prikazuje. Upis tada nema koga da pregazi.</p>`],
      ["Koliko često se to desi", `
        <p>Test <code>every_schedule</code> prolazi sve rasporede od osam koraka za tri niti, i traži one kod kojih se zbir ne slaže. Nađe ih. U stvarnom programu su retki, pa se ovakva greška obično vidi kao broj koji je na kraju meseca malo pogrešan.</p>`],
    ],
    frames: (input) => frames(input, { hl: ["let left = free.load(Relaxed);"], say: `Slobodno je ${code(input.free)}. Svaka nit ima dva koraka: pročita broj, pa upiše umanjen.` }, loadStore, (s, nth) => ({
      refuse: { arrow: "up", hl: ["return false;"], say: refuseSay(s, input.wants[s.i]) },
      read: { arrow: "up", hl: ["let left = free.load(Relaxed);"], say: `Nit ${NAMES[s.i]} čita ${code(s.free)} i namerava da upiše ${code(s.free - input.wants[s.i])}.${nth > 1 ? "" : " Tu kopiju od sada nosi sa sobom."}` },
      store: { arrow: "down", bad: s.lost, hl: ["free.store(left - n, Relaxed);"], say: s.lost ? `Nit ${NAMES[s.i]} upisuje ${code(s.free)}, jer je pročitala ${code(s.seen[s.i])}. Ali u međuvremenu je tu već pisalo ${code(s.old)}. <b>Tuđa izmena je pregažena.</b>` : `Nit ${NAMES[s.i]} upisuje ${code(s.free)}. Broj se od njenog čitanja nije promenio, pa je upis tačan.` },
    })[s.kind], ({ sold, fair, world }) => ({ hl: ["pub fn take(free: &AtomicU32, n: u32) -> bool {"], say: fair ? `Ovaj raspored nije nikome smetao, pa je zbir tačan. Baš zato ovakav kod prolazi probe.` : `Izdato je ${code(sold)}, a piše da je ostalo ${code(world.free)}. Zajedno to nije ${code(input.free)}. ${sold > input.free ? "Mesta je prodato više nego što ih autobus ima." : "Autobus izgleda praznije nego što jeste, pa će se neka mesta prodati ponovo."}` })),
    draw: (f, input) => board(f, input, false),
  };

  // ---------- 2. provera pa oduzimanje ----------
  const checkScene = {
    id: "provera", tab: "2. Provera, fetch_sub", name: "Provera pa fetch_sub", file: "check_then_sub", title: "Oduzimanje je tačno, a uslov je zastareo", height: 334,
    lead: "<code>fetch_sub</code> čita i upisuje u jednom potezu, pa se nijedna izmena više ne gubi. Ali provera da li mesta ima dovoljno i dalje stoji ispred, kao poseban korak.",
    pro: "Nijedna izmena se ne gubi; bez uslova je ovo i najkraće i tačno", con: "Uslov važi samo u trenutku provere, pa broj može da pređe ispod nule",
    article: [
      ["Šta je popravljeno", `
        <p>Prethodno rešenje je upisivalo <i>rezultat</i>, a ovo šalje <i>izmenu</i>: „smanji za n“. Tu izmenu procesor primeni na broj koji zaista piše u tom trenutku. Dve takve izmene ne mogu da pregaze jedna drugu.</p>`],
      ["Šta je ostalo pokvareno", `
        <p>Uslov. „Ima dovoljno“ je tačno kad se pročita, a oduzima se kasnije. Dve niti mogu obe da prođu proveru za ista mesta. To je ista praznina kao malopre, samo sada u njoj stoji odluka, a ne račun.</p>`],
      ["Zašto ispod nule nema panike", `
        <p>Obično oduzimanje bi u debug izdanju stalo. <code>fetch_sub</code> ne staje ni u jednom: dokumentacija kaže da pri prelasku opsega broj ide u krug. Od 1 minus 2 ispadne 4294967295, i od tog trenutka svaka provera prolazi. Test <code>fetch_sub_wraps</code>. Zašto se broj uopšte premota, piše na strani <a href="../explicit_overflow/index.html">Explicit overflow</a>.</p>`],
      ["Oduzmi, pa vrati ako je previše", `
        <p>Ponekad se vidi popravka u kojoj se prvo oduzme, pa ako je ispalo premalo, doda nazad. Između ta dva poteza druge niti vide pogrešan broj, i mogu biti odbijene iako mesta ima. Uz <code>u32</code> vide i ogroman broj, pa mogu i da prođu. Uslov treba da stoji u istom potezu, a to je sledeće rešenje.</p>`],
      ["Kada je fetch_sub ili fetch_add pravi izbor", `
        <p>Kad nema uslova: brojanje poziva, bajtova, grešaka. <code>fetch_add</code> uz to vraća <b>prethodnu</b> vrednost, pa može da deli redne brojeve. Četiri niti po sto puta dobiju tačno brojeve od 0 do 399, svaki jednom; test <code>fetch_add_hands_out_unique_numbers</code>.</p>`],
    ],
    frames: (input) => frames(input, { hl: ["if free.load(Relaxed) < n {"], say: `Slobodno je ${code(input.free)}. Koraka je opet dva: provera, pa oduzimanje.` }, checkSub, (s, nth) => ({
      refuse: { arrow: "up", hl: ["return false;"], say: refuseSay(s, input.wants[s.i]) },
      read: { arrow: "up", note: { [s.i]: "ima dovoljno" }, hl: ["if free.load(Relaxed) < n {"], say: `Nit ${NAMES[s.i]} proverava: slobodno je ${code(s.free)}, a treba ${code(input.wants[s.i])}. ${nth > 1 ? "Uslov je ispunjen i za nju." : "Uslov je ispunjen, ali <b>sada</b>."}` },
      sub: { arrow: "down", bad: s.below, hl: ["free.fetch_sub(n, Relaxed);"], say: s.below ? `Nit ${NAMES[s.i]} oduzima ${code(input.wants[s.i])} od broja ${code(s.old)}. Ispod nule nema, pa broj ide u krug: ${code(s.free)}. Panike nema ni u jednom izdanju.` : s.old !== s.seen[s.i] ? `Nit ${NAMES[s.i]} oduzima ${code(input.wants[s.i])} od broja koji <b>sada</b> piše, ${code(s.old)}, a ne od onog koji je videla. Ostaje ${code(s.free)}, i ničija izmena nije izgubljena.` : `Nit ${NAMES[s.i]} oduzima ${code(input.wants[s.i])} u jednom potezu: ${code(s.old)} postaje ${code(s.free)}.` },
    })[s.kind], ({ sold, fair, world }) => ({ hl: ["pub fn take(free: &AtomicU32, n: u32) -> bool {"], say: fair ? `Zbir je tačan. Izmene se ovde ne gube ni u jednom rasporedu; kvar nastaje samo kad mesta ima za jednu nit, a proveru prođu dve.` : `Izdato je ${code(sold)}, a bilo je ${code(input.free)}. Još gore je ono što sledi: piše da je slobodno ${code(world.free)}, pa će svaki sledeći zahtev proći.` })),
    draw: (f, input) => board(f, input, false),
  };

  // ---------- 3. fetch_update ----------
  const updateScene = {
    id: "zamena", tab: "3. fetch_update", name: "fetch_update sa uslovom", file: "update", title: "Upiši samo ako je broj još isti", height: 334, best: true,
    lead: "Zatvorenje od viđenog broja pravi nov, ili kaže da ne može. <code>fetch_update</code> ga upiše samo ako u memoriji i dalje piše viđeni broj. Ako ne piše, računa ponovo sa novim.",
    pro: "Uslov i izmena važe za isti broj, bez brave i bez čekanja na nit koja spava", con: "Radi samo za jednu vrednost koja staje u atomik, a uz mnogo sudara se račun ponavlja",
    article: [
      ["Ideja", `
        <p>Procesor ume jedan potez više od sabiranja: „ako ovde piše X, upiši Y, inače mi reci šta piše“. To je <code>compare_exchange</code>. Nit ne može da spreči druge da promene broj, ali može da <b>primeti</b> da su ga promenile, i to u istom potezu u kome bi upisala.</p>`],
      ["Zašto je tačno", `
        <p>Upis uspe samo ako u memoriji piše baš onaj broj od koga je račun pošao. Zato je i uslov, da mesta ima dovoljno, ispunjen u trenutku upisa, a ne nekad ranije. Svaka uspela izmena je kao da je nit radila sama. Test <code>every_schedule</code> pušta 6561 raspored za svaki od osam početnih brojeva, i zbir se svaki put slaže.</p>`],
      ["Može li da se vrti zauvek", `
        <p>Pokušaj propadne kad je neko drugi u međuvremenu uspešno upisao. Dakle, za svaki neuspeh jedne niti posao je završila neka druga, i program kao celina napreduje. Ovde je i broj izmena ograničen, jer broj mesta samo opada. Pojedina nit nema garanciju u kom pokušaju će proći.</p>
        <p>Dokumentacija dodaje izuzetak: <code>compare_exchange_weak</code>, koji <code>fetch_update</code> koristi iznutra, sme da ne uspe i kad je broj isti. Petlja tada samo pokuša još jednom.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>checked_sub</code> vraća tačno ono što <code>fetch_update</code> očekuje: <code>Some(novo)</code> ili <code>None</code>. <code>None</code> prekida i ništa se ne upisuje.</li>
        <li>Rezultat je <code>Ok(prethodno)</code> ili <code>Err(prethodno)</code>. Oba nose <b>staru</b> vrednost, a ne novu. Ovde treba samo <code>is_ok()</code>.</li>
        <li>Zatvorenje može da se pozove više puta. U njega ne ide ništa što se vidi spolja: ni ispis, ni slanje, ni brojanje.</li>
        <li>Prvi <code>Ordering</code> je za uspešan upis, drugi za čitanja.</li></ul>`],
      ["Zašto Relaxed", `
        <p>Pravilo „izdato + ostalo“ govori samo o ovom jednom broju. Za <code>Relaxed</code> dokumentacija kaže da se usklađuje samo memorija koju operacija neposredno dira, a Rustonomicon daje baš brojač kao primer gde je to dovoljno, sve dok brojačem ne javljaš nešto o <i>drugim</i> podacima.</p>
        <p>Ako broj znači „podaci su spremni, čitaj ih“, <code>Relaxed</code> nije dovoljan. Tu se bira između ostalih redosleda, i to je druga tema; polazna tačka je u dokumentaciji na dnu taba „Dublje“. Ko nije siguran, uzme <code>Mutex</code> ili kanal, jer oni o tome brinu sami.</p>`],
    ],
    frames: (input) => frames(input, { hl: ["let next = |left: u32| left.checked_sub(n);"], say: `Slobodno je ${code(input.free)}. Zatvorenje ne dira memoriju: od viđenog broja samo napravi nov, ili ${code("None")} ako mesta nema dovoljno.` }, update, (s, nth) => ({
      refuse: { arrow: "up", hl: ["let next = |left: u32| left.checked_sub(n);"], say: `Nit ${NAMES[s.i]} čita ${code(s.free)}, a traži ${code(input.wants[s.i])}. ${code("checked_sub")} daje ${code("None")}, pa se ništa ne upisuje.` },
      read: { arrow: "up", hl: ["let next = |left: u32| left.checked_sub(n);"], say: `Nit ${NAMES[s.i]} vidi ${code(s.free)} i izračuna ${code(s.free - input.wants[s.i])}.${nth > 1 ? "" : " Do sada je sve kao u prvom rešenju."}` },
      swap: { arrow: "down", hl: ["free.fetch_update(Relaxed, Relaxed, next).is_ok()"], say: nth > 1 ? `Nit ${NAMES[s.i]}: i dalje piše ${code(s.old)}, pa upis prolazi. Ostaje ${code(s.free)}.` : `Nit ${NAMES[s.i]} upisuje uz uslov: „ako još piše ${code(s.old)}, stavi ${code(s.free)}“. Piše, i u istom potezu se menja.` },
      retry: { arrow: "up", bad: true, note: { [s.i]: `ponovo: ${s.old - input.wants[s.i]}` }, hl: ["free.fetch_update(Relaxed, Relaxed, next).is_ok()"], say: `Nit ${NAMES[s.i]} očekuje ${code(s.saw)}, a piše ${code(s.old)}. Upis je <b>odbijen</b>, i nit dobija nov broj. Od njega računa ponovo: ${code(s.old - input.wants[s.i])}.` },
      giveup: { arrow: "up", bad: true, hl: ["let next = |left: u32| left.checked_sub(n);"], say: `Nit ${NAMES[s.i]} očekuje ${code(s.saw)}, a piše ${code(s.old)}. Upis je odbijen, a od novog broja ${code("checked_sub")} daje ${code("None")}. Mesta više nema, i to se saznalo <b>na vreme</b>.` },
    })[s.kind], ({ count }) => ({ hl: ["pub fn take(free: &AtomicU32, n: u32) -> bool {"], say: `Izdato i ostalo daju tačno ono što je bilo. ${count.retry || count.giveup ? `Odbijenih upisa: ${code((count.retry ?? 0) + (count.giveup ?? 0))}. Bez poređenja bi svaki od njih pregazio tuđu izmenu.` : "Niko nikoga nije ometao, pa je svaki upis prošao iz prve."}` })),
    draw: (f, input) => board(f, input, false),
  };

  // ---------- 4. brava ----------
  const lockScene = {
    id: "brava", tab: "4. Mutex", name: "Mutex oko oba polja", file: "locked", title: "Kad uz broj ide još nešto", height: 334,
    lead: "Autobus sada pamti i spisak grupa. Broj i spisak moraju da se slažu, a nijedan atomik ne menja dve stvari odjednom. Brava može.",
    pro: "Bilo koliko polja, i bilo kakav račun između čitanja i upisa", con: "Ko stigne dok je zaključano, čeka; a nit koja drži bravu može da bude prekinuta baš tada",
    article: [
      ["Zašto ne dva atomika", `
        <p>Uz <code>AtomicU32</code> za slobodna i još jedan za izdata mesta, svaki je za sebe tačan. Ali između dve izmene postoji trenutak u kome je jedna urađena, a druga nije. Ko tada pročita oba, vidi zbir koji nikad nije važio. To je druga slika na tabu „Dublje“ i test <code>two_atomics_are_not_one_value</code>. A <code>Vec</code> sa grupama ionako ne staje ni u jedan atomik.</p>`],
      ["Šta se ovde menja", `
        <p>Kod je isti kao u prvom rešenju: pročitaj, proveri, upiši. Tačan je zato što brava drži sva tri koraka zajedno. Niko drugi ne može ni da pročita dok se ne završi.</p>`],
      ["Čekanje", `
        <p>Nit koja naiđe na zaključanu bravu ne radi ništa dok se ne otključa. U <code>fetch_update</code> niko ne čeka drugoga, ali se račun ponavlja. Šta je od to dvoje brže zavisi od broja niti i dužine posla, i ovde nije mereno.</p>`],
      ["Koliko dugo držati bravu", `
        <p>Ovde su pod njom tri kratka reda. Čim u sredinu dođe nešto sporo, važi strana <a href="../lock_scope/index.html">Short lock scope</a>.</p>`],
      ["Kada je bolja od atomika i za jedan broj", `
        <p>Kad je račun dug, pa se ne isplati ponavljati ga posle svakog sudara, i kad je vrednost veća od onog što atomik prima. I kad naredni programer treba da razume kod iz prve: brava se čita kao običan kod.</p>`],
    ],
    frames: (input) => frames(input, { hl: ["pub struct Trip {"], say: `Slobodno je ${code(input.free)}, spisak grupa je prazan, a brava slobodna. Oba polja su iza iste brave.` }, locked, (s, nth) => s.wait ? { arrow: null, note: { [s.i]: "čeka bravu" }, hl: ["let mut trip = trip.lock().unwrap();"], say: s.ran.slice(0, -1).includes(s.i) ? `Nit ${NAMES[s.i]} i dalje čeka. Dok ne dobije bravu, ne može ni da pročita broj.` : `Nit ${NAMES[s.i]} je na redu, ali bravu drži ${NAMES[s.lock]}. Čeka, i zato <b>ne pročita ništa</b> što bi posle zastarelo.` } : ({
      refuse: { arrow: "up", hl: ["if trip.free < n {"], say: `Nit ${NAMES[s.i]} uzima bravu i vidi ${code(s.free)}, a traži ${code(input.wants[s.i])}. Odustaje, i brava se pušta na izlazu iz funkcije.` },
      read: { arrow: "up", hl: ["let mut trip = trip.lock().unwrap();"], say: `Nit ${NAMES[s.i]} uzima bravu i čita ${code(s.free)}.${nth > 1 ? "" : " Dok je drži, ovaj broj ne može da zastari."}` },
      write: { arrow: "down", note: { [s.i]: "prošlo" }, hl: ["trip.free -= n;", "trip.groups.push(n);"], say: `Nit ${NAMES[s.i]} menja oba polja: slobodno ${code(s.free)}, a u spisku je i grupa od ${code(input.wants[s.i])}.${nth > 1 ? " Brava se pušta." : " Tek onda se brava pušta, pa niko nije video samo jednu izmenu."}` },
    })[s.kind], ({ count, world }) => ({ hl: ["pub fn take(trip: &Mutex<Trip>, n: u32) -> bool {"], say: `Broj i spisak se slažu. ${count.wait ? `Koraka provedenih u čekanju: ${code(count.wait)}.` : "Niko nije čekao."} ${world.groups.length ? "Kad bi trebalo pamtiti samo broj, ovo bi radio i jedan atomik." : "Nijedna grupa nije stala."}` }), (w, i) => w.lock != null && w.lock !== i),
    draw: (f, input) => board(f, input, true),
  };

  const compare = {
    verdictTitle: "Izabrano: fetch_update, sa uslovom u istom potezu",
    verdict: () => `<p>Prva dva rešenja imaju istu manu na dva mesta: nešto se pročita, pa se na to osloni kasnije. U prvom zastari račun, u drugom uslov. <code>fetch_update</code> oba veže za upis, a brava ih zaštiti tako što ostale zaustavi. Za jedan broj je dovoljno prvo od to dvoje.</p>
      <ul><li><b>Gde izabrano gubi od brave:</b> čim uz broj ide još jedno polje koje mora da se slaže sa njim. Tada atomik ustupa mesto <code>Mutex</code>-u, i slaganje više atomika to ne može da odloži.</li>
      <li><b>Gde gubi od običnog <code>fetch_add</code>:</b> kad uslova nema. Brojač poziva ne treba petlju ni zatvorenje.</li>
      <li><b>Šta traži od pisca:</b> zatvorenje koje sme da se ponovi. Poziv banke ili upis u fajl u njemu bi se izvršio više puta.</li>
      <li><b>Brzina nije merena.</b> Raspored koraka je zadat, pa broj ponavljanja na crtežu ne govori ništa o tome koliko ih ima u stvarnom programu.</li></ul>`,
    article: [
      ["Isti rasporedi, četiri rešenja", `
        <p>Slobodna su 3 mesta, a niti traže 2 i 2:</p>
        <table><thead><tr><th>koraci</th><th>load pa store</th><th>provera, fetch_sub</th><th>fetch_update</th><th>Mutex</th></tr></thead><tbody>
        ${["A A B B", "A B A B", "A B B A"].map((t) => { const input = { free: 3, wants: [2, 2], order: [...t.replaceAll(" ", "")].map((c) => NAMES.indexOf(c)) }, show = (act, blocked) => { const { world } = play(input, act, blocked), sold = 2 * winners(world.got).length, text = `${passed(winners(world.got))}; ${world.free}`; return `<td>${sold + world.free === 3 ? text : `<b>${text}</b>`}</td>`; }; return `<tr><td><code>${t}</code></td>${show(loadStore)}${show(checkSub)}${show(update)}${show(locked, (w, i) => w.lock != null && w.lock !== i)}</tr>`; }).join("")}</tbody></table>
        <p>U svakom polju je ko je prošao i šta je ostalo. Podebljano je ono što ne sme da se desi. U poslednjem redu <code>fetch_update</code> propusti B, jer je prva upisala, a brava propusti A, jer ju je prva uzela. Oba su ispravna.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>load pa store</th><th>provera, fetch_sub</th><th>fetch_update</th><th>Mutex</th></tr></thead><tbody>
        <tr><td>vraćanje mesta kad grupa otkaže</td><td>gubi izmene i ovde</td><td><code>fetch_add</code>, tačno</td><td><code>fetch_add</code>, tačno</td><td>još jedna funkcija</td></tr>
        <tr><td>uzmi koliko ima, do <code>n</code></td><td>pogrešno</td><td>pogrešno</td><td>drugo zatvorenje: <code>saturating_sub</code></td><td>jedan red</td></tr>
        <tr><td>zapamti ko je uzeo</td><td>ne može</td><td>ne može</td><td>ne može</td><td>još jedno polje</td></tr>
        <tr><td>sačekaj dok se mesto ne oslobodi</td><td>ne može</td><td>ne može</td><td>vrti se u petlji</td><td><code>Condvar</code></td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <p>Brojač vlasnika u <code>Arc</code>-u se povećava jednim <code>fetch_add</code>, jer uslova nema. <code>Weak::upgrade</code> ima uslov, „samo ako još ima vlasnika“, pa radi sa <code>fetch_update</code>: od nule daje <code>None</code>. To su drugo i treće rešenje sa ove strane, svako na svom mestu.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Petlja napisana rukom</b> sa <code>compare_exchange</code>. To je isto rešenje; <code>fetch_update</code> je ta petlja, i nacrtana je na tabu „Dublje“. Rukom se piše kad između pokušaja treba uraditi još nešto.</li>
        <li><b>Dva broja u jednom <code>AtomicU64</code>.</b> Gornja polovina jedno, donja drugo. Radi, ali se čita mnogo teže od brave.</li>
        <li><b>Kanal.</b> Jedna nit je vlasnik broja, a ostale joj šalju zahteve: <a href="../channels/index.html">Channels instead of shared state</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const L = { x: 16, y: 40, w: 150, h: 56 }, F = { x: 226, y: 40, w: 190, h: 56 }, X = { x: 496, y: 40, w: 248, h: 56 }, OKB = { x: 496, y: 158, w: 248, h: 56 }, ER = { x: 226, y: 158, w: 190, h: 56 };
  const inside = {
    label: "fetch_update iznutra, za A i B koje traže po 2 od 5", height: 236,
    frames: () => [
      { on: "l", v: 5, say: "Prvo jedno obično čitanje. Vrednost se zapamti kao <code>prev</code>." },
      { on: "f", v: 5, say: "Zatvorenje dobije <code>prev</code>. Za <code>None</code> petlja se završava i vraća <code>Err(prev)</code>, a ovde je rezultat <code>Some(3)</code>." },
      { on: "x", v: 5, say: "Poredi i zameni: „ako još piše 5, upiši 3“. Druga nit je bila brža, i sada piše 3." },
      { on: "r", v: 3, say: "Neuspeh sa sobom donosi broj koji zaista piše. On postaje nov <code>prev</code>, pa ponovno čitanje nije potrebno." },
      { on: "f", v: 3, again: true, say: "Zatvorenje se poziva drugi put, sada sa 3. Zato u njemu ne sme da bude ničega što se vidi spolja." },
      { on: "o", v: 3, say: "Ovog puta niko nije stigao između. Upisano je 1, a vraća se prethodna vrednost, <code>Ok(3)</code>." },
    ],
    draw: (f) => [...box("l", L, "load", { lines: [f.on === "l" ? "prev = 5" : "samo jednom"], state: f.on === "l" ? "active" : "seen" }),
      ...box("f", F, "f(prev)", { lines: [`f(${f.v}) = Some(${f.v - 2})`], state: f.on === "f" ? "active" : "idle" }),
      ...box("x", X, "compare_exchange_weak", { lines: [`ako piše ${f.v}, upiši ${f.v - 2}`], state: f.on === "x" || f.on === "r" ? "compare" : f.on === "o" ? "active" : "idle" }),
      ...box("e", ER, "None", { lines: ["vrati Err(prev)"], state: "ghost" }), ...box("o", OKB, "upisano", { lines: [f.on === "o" ? "vrati Ok(3)" : "vrati Ok(prev)"], state: f.on === "o" ? "found" : "idle" }),
      ...wire("w1", L, F, { state: f.on === "l" ? "active" : "idle" }), ...wire("w2", F, X, { shift: -12, state: f.on === "x" ? "active" : "idle" }), ...wire("w3", X, F, { shift: -12, state: f.on === "r" ? "compare" : "idle" }),
      ...wire("w4", F, ER, { state: "ghost" }), ...wire("w5", X, OKB, { state: f.on === "o" ? "active" : "idle" }), mark.text("n", 456, 120, f.on === "r" || f.again ? "drugi krug" : f.on === "o" ? "gotovo" : "prvi krug", { anchor: "middle", size: 13 })],
  };
  const two = {
    label: "Dva atomika i čitalac između njih", height: 236,
    frames: () => [
      { free: 3, sold: 0, say: "Slobodna mesta u jednom atomiku, izdata u drugom. Zbir je 3, koliko autobus ima." },
      { free: 1, sold: 0, on: 0, say: "Nit A uspešno umanji prvi broj za 2. Drugi još nije stigla da promeni." },
      { free: 1, sold: 0, seen: true, say: "Baš tada neko čita oba, na primer za prikaz na ekranu. Vidi 1 + 0. Dva mesta nisu ni slobodna ni izdata." },
      { free: 1, sold: 2, on: 1, say: "Nit A menja i drugi broj. Sada se opet slaže, ali je pogrešan zbir već prikazan. Uz bravu čitalac ne bi mogao da uđe između." },
    ],
    draw(f) {
      const A = { x: 16, y: 86, w: 170, h: 60 }, B = [{ x: 290, y: 24, w: 180, h: 60 }, { x: 290, y: 148, w: 180, h: 60 }], C = { x: 574, y: 86, w: 170, h: 60 };
      return [...box("a", A, "nit A", { lines: ["uzima 2 mesta"], state: f.on != null ? "active" : "idle" }), ...box("b0", B[0], "slobodno", { lines: [f.free], state: f.on === 0 ? "active" : "idle" }), ...box("b1", B[1], "izdato", { lines: [f.sold], state: f.on === 1 ? "active" : "idle" }),
        ...box("c", C, "čitalac", { lines: [f.seen ? "vidi 1 + 0 = 1" : `zbir: ${f.free + f.sold}`], state: f.seen ? "compare" : "idle" }),
        ...B.flatMap((b, i) => [...wire(`w${i}`, A, b, { state: f.on === i ? "active" : "ghost" }), ...wire(`r${i}`, b, C, { state: f.seen ? "compare" : "ghost" })])];
    },
  };
  const history = {
    label: "Broj je isti, a dogodilo se mnogo toga", height: 210,
    frames: () => [
      { at: 0, v: 3, say: "Nit A pročita 3 i počne da računa." },
      { at: 1, v: 1, say: "Nit B uzme 2 mesta. U memoriji je 1." },
      { at: 2, v: 3, say: "Grupa niti B otkaže i mesta se vrate. Opet piše 3." },
      { at: 3, v: 1, say: "Nit A pita „piše li još 3“. Piše, i upis prolazi. <code>compare_exchange</code> poredi vrednost, a ne istoriju. Za brojač je to u redu: 3 slobodna mesta su 3 slobodna mesta, ma kako nastala. Kad vrednost samo <i>pokazuje</i> na nešto što je u međuvremenu zamenjeno, na primer indeks u nizu, nije." },
    ],
    draw: (f) => [["A čita 3", 3], ["B uzima 2", 1], ["B vraća 2", 3], ["A menja 3 u 1", 1]].flatMap(([t, v], i) => {
      const b = { x: 16 + i * 186, y: 40, w: 160, h: 60 };
      return [...box(`s${i}`, b, t, { lines: [i <= f.at ? `u memoriji: ${v}` : "još nije"], state: i === f.at ? "active" : i < f.at ? "seen" : "ghost" }), ...(i ? wire(`w${i}`, { ...b, x: b.x - 186 }, b, { state: i <= f.at ? "active" : "ghost" }) : [])];
    }).concat(mark.cell("m", 250, 134, 260, 44, `free = ${f.v}`, { size: 16, state: f.at === 3 ? "found" : "idle" })),
  };

  LC.start({
    title: "Atomic update instead of load and store", group: "Concurrency", home: "rust_patterns/index.html", strict: true,
    summary: "Izmena zajedničkog broja je jedan potez: fetch_add bez uslova, fetch_update sa uslovom, a Mutex kad se dva polja menjaju zajedno.",
    input: {
      fields: [{ id: "free", label: "slobodno", size: 4 }, { id: "wants", label: "traže", size: 8 }, { id: "order", label: "koraci", size: 18 }],
      presets: [
        { label: "Mesta ima samo za jednu grupu", values: { free: "3", wants: "2, 2", order: "A B A B" } },
        { label: "Mesta ima za obe", values: { free: "5", wants: "2, 2", order: "A B A B" } },
        { label: "Tri niti u isto vreme", values: { free: "6", wants: "2, 3, 1", order: "A B C A B C" } },
        { label: "Jedna nit čeka usred posla", values: { free: "9", wants: "2, 3, 4", order: "A B B C C A" } },
        { label: "Jedna za drugom", values: { free: "3", wants: "2, 2", order: "A A B B" } },
      ],
      parse({ free, wants, order }) {
        if (!/^\d{1,2}$/.test(free.trim())) throw new Error("Slobodnih mesta može da bude od 0 do 99.");
        const list = wants.split(/[\s,]+/).filter(Boolean), steps = order.toUpperCase().replace(/[\s,]+/g, "");
        if (!list.length || list.length > 3 || list.some((n) => !/^[1-9]\d?$/.test(n))) throw new Error("Jedna do tri grupe, svaka od 1 do 99 mesta.");
        const bad = [...steps].find((c) => !NAMES.slice(0, list.length).includes(c));
        if (bad) throw new Error(`„${bad}“ nije nit: postoje ${[...NAMES.slice(0, list.length)].join(", ")}.`);
        if (steps.length > 8) throw new Error("Za prikaz najviše osam zadatih koraka.");
        return { free: Number(free), wants: list.map(Number), order: [...steps].map((c) => NAMES.indexOf(c)) };
      },
      random(rnd) {
        const n = (k) => Math.floor(rnd() * k), wants = Array.from({ length: 1 + n(3) }, () => 1 + n(4));
        return { free: n(9), wants, order: Array.from({ length: n(9) }, () => n(wants.length)) };
      },
      // Prva dva rešenja namerno greše, pa se računaju posebno. Za druga dva važi pravilo: izdato + ostalo = koliko je bilo.
      valid({ free, wants, order }, answer, scene) {
        if (scene.id === "zadatak") {
          const seen = new Set(), walk = (left, rest, ok) => { if (!rest.length) seen.add(ok.sort().join() + left); rest.forEach((i) => { const r = rest.filter((j) => j !== i); if (left >= wants[i]) walk(left - wants[i], r, [...ok, i]); else walk(left, r, [...ok]); }); };
          walk(free, wants.map((_, i) => i), []);
          return answer === `ispravnih ishoda: ${seen.size}`;
        }
        const hit = /^prošlo: (.+); ostalo: (\d+)$/.exec(answer), ok = hit[1] === "niko" ? [] : hit[1].split(", ").map((c) => NAMES.indexOf(c)), left = Number(hit[2]), sold = ok.reduce((n, i) => n + wants[i], 0);
        if (scene.id === "zamena" || scene.id === "brava") return sold + left === free && wants.every((n, i) => ok.includes(i) || n > left);
        // Svaka nit ima dva trenutka: kad je pročitala i kad je upisala.
        let now = free;
        const saw = {}, done = {};
        for (const i of [...order, ...wants.flatMap((_, i) => [i, i])]) {
          if (i in done) continue;
          if (!(i in saw)) { saw[i] = now; if (now < wants[i]) done[i] = false; } else { now = scene.id === "upis" ? saw[i] - wants[i] : now - wants[i]; if (now < 0) now += 2 ** 32; done[i] = true; }
        }
        return left === now && wants.every((_, i) => done[i] === ok.includes(i));
      },
    },
    scenes: [task, loadScene, checkScene, updateScene, lockScene],
    compare,
    deep: {
      title: "Atomic update instead of load and store, dublje",
      figures: { "Struktura": inside, "Dva atomika nisu jedna vrednost": two, "Ista vrednost, druga istorija": history },
      article: [
        ["Problem", `
          <p>Atomski tip obećava da nijedan pristup neće biti prepolovljen. Lako je pročitati to kao „ovaj broj je bezbedan za niti“, i nastaviti da se piše kao pre: pročitaj, izračunaj, upiši. Obećanje važi za svaki pristup posebno, a greška je između njih.</p>`],
        ["Rešenje", `
          <p>Opiši <b>izmenu</b>, a ne novu vrednost, i predaj je atomiku kao jedan potez. „Dodaj jedan“ je <code>fetch_add</code>. „Umanji za n, ako ima toliko“ je <code>fetch_update</code>. Kad izmena obuhvata više od jedne vrednosti, atomik nije pravi alat i tu počinje <code>Mutex</code>.</p>`],
        ["Analogija", `
          <p>Na tabli piše „slobodno 3“. Ko pogleda, ode do kancelarije da izračuna i vrati se da napiše 1, možda briše tuđu izmenu. Ko umesto toga ostane pored table i kaže „ako još piše 3, pišem 1“, ne može da pogreši: ili piše 3 i menja ga, ili vidi drugi broj i računa opet. Brava bi bila ključ od prostorije sa tablom: dok je jedan unutra, ostali ni ne vide šta piše.</p>`],
        ["Struktura", `
          <ul><li><b>Zajednička vrednost</b>: <code>AtomicU32</code>, dostupan preko <code>&amp;</code>, jer se menja i bez <code>&amp;mut</code>.</li>
          <li><b>Izmena</b>: zatvorenje iz stare vrednosti u novu, bez ikakvih drugih posledica.</li>
          <li><b>Uslov</b>: <code>None</code> iz zatvorenja.</li>
          <li><b>Zamena uz poređenje</b>: jedini upis u celom postupku.</li></ul>
          <p>Slika prati izvorni kod <code>fetch_update</code> iz biblioteke koja dolazi uz Rust 1.91.</p>`],
        ["Dva atomika nisu jedna vrednost", `
          <p>Svaki broj na slici je u svakom trenutku ispravan. Neispravan je par. Nikakav izbor <code>Ordering</code>-a ne pomaže, jer pitanje nije kojim redom se izmene vide, nego to što ih je dve. Ko mora da vidi oba broja iz istog trenutka, mora da ih drži iza jedne brave ili u jednoj vrednosti.</p>`],
        ["Ista vrednost, druga istorija", `
          <p>U literaturi se ovo zove <i>ABA</i>: vrednost je bila A, pa B, pa opet A. Za brojače je bezopasno. Za indekse, na primer glavu spiska slobodnih mesta, isti broj može da znači drugi podatak. Uobičajena popravka je redni broj izmene uz vrednost, isto kao verzija na strani <a href="../../data_structures/slab_generations/index.html">Slab with generations</a>.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Zajednički je tačno jedan broj ili oznaka: slobodna mesta, preostali pokušaji, najveća viđena vrednost.</li>
          <li>Nova vrednost se računa brzo i samo iz stare.</li>
          <li>U kodu postoji <code>load</code> iza koga, makar i nekoliko redova niže, ide <code>store</code> na isti atomik.</li></ul>
          <p>Za najveću vrednost već postoji <code>fetch_max</code>, a za „samo prvi put“ <code>swap</code> nad <code>AtomicBool</code>. Kad se vrednost samo jednom postavi, tu je <code>OnceLock</code>.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Potraži svaki <code>store</code>. Ako vrednost potiče iz <code>load</code>-a istog atomika, to je izgubljena izmena koja čeka svoj dan.</li>
          <li>Bez uslova: zameni par sa <code>fetch_add</code>, <code>fetch_sub</code> ili <code>fetch_max</code>.</li>
          <li>Sa uslovom: prebaci i uslov i račun u zatvorenje za <code>fetch_update</code>. Ništa ne ostavljaj ispred.</li>
          <li>Ako posle toga moraš da promeniš još nešto što se sa brojem slaže, stani i uzmi <code>Mutex</code>.</li>
          <li>Test ne prepuštaj sreći: razloži funkciju na korake i pusti ih svim redosledima, kao <code>every_schedule</code>. Za veće slučajeve postoji paket <code>loom</code>, koji ovde nije korišćen.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> nema brave, pa nema ni niti koja je drži dok je operativni sistem ne vrati na rad.</li>
          <li><b>Za:</b> ne može da se zatruje, i ne može da čeka samu sebe.</li>
          <li><b>Protiv:</b> pravila koja obuhvataju dve vrednosti ne mogu da se iskažu.</li>
          <li><b>Protiv:</b> <code>Ordering</code> mora da se izabere, a pogrešan izbor se ne vidi ni pri prevođenju ni u većini proba.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../lock_scope/index.html"><b>Short lock scope</b></a>: ista praznina između provere i upisa, kad su podaci iza brave.</li>
          <li><a href="../interior_mutability/index.html"><b>Interior mutability</b></a>: zašto se atomik menja preko <code>&amp;</code>, i <code>Cell</code> kao njegov par u jednoj niti.</li>
          <li><a href="../../memory/shared_state/index.html"><b>Shared state</b></a>: gde su brava i podatak u memoriji.</li>
          <li><a href="../../memory/static_memory/index.html"><b>Static memory</b></a>: atomski brojač koji vidi ceo program.</li>
          <li><a href="../../architecture/optimistic_concurrency/index.html"><b>Optimistic concurrency</b></a>: poredi i zameni u bazi, sa brojem verzije.</li>
          <li><a href="../../architecture/bulkhead/index.html"><b>Bulkhead</b></a>: ograničen broj mesta kao zaštita servisa.</li><li><a href="../../memory/thread_local_storage/index.html"><b>Thread-local storage</b></a>: svaka nit broji za sebe, a zbir se pravi na kraju.</li><li><a href="../../memory/cell_types/index.html"><b>Cell and OnceCell</b></a>: ista ideja izmene kroz pogled, u jednoj niti.</li><li><a href="../../memory/atomics_ordering/index.html"><b>Atomics and ordering</b></a>: šta izbor redosleda menja, a šta ne.</li><li><a href="../condvar/index.html"><b>Condvar instead of a busy loop</b></a>: kad treba sačekati da se vrednost promeni, a ne samo promeniti je.</li><li><a href="../lazy_lock/index.html"><b>LazyLock instead of static mut</b></a>: ista praznina između provere i upisa, kad se vrednost pravi pri prvoj upotrebi.</li><li><a href="../check_then_act/index.html"><b>Check and act under one lock</b></a>: ista trka kad stanje nije jedan broj, nego spisak sa pravilom.</li><li><a href="../local_then_merge/index.html"><b>Local results, then merge</b></a>: kad zajednički broj nije ni potreban dok posao traje: svaka nit broji kod sebe.</li><li><a href="../../memory/mutex_cost/index.html"><b>What a Mutex costs</b></a>: koliko košta brava, a koliko atomski korak, sa gužvom i bez nje.</li><li><a href="../../memory/compare_and_swap/index.html"><b>Compare-and-swap and ABA</b></a>: slučaj kad isti broj ipak smeta: indeks koji vodi na vrh spiska.</li><li><a href="../../memory/bit_flags/index.html"><b>Flags in one byte</b></a>: ista greška kad niti menjaju različite bitove, a ne isti broj.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/sync/atomic/struct.Atomic.html#method.fetch_update" target="_blank" rel="noopener">AtomicU32::fetch_update</a>, <a href="https://doc.rust-lang.org/std/sync/atomic/struct.Atomic.html#method.fetch_add" target="_blank" rel="noopener">fetch_add</a>, <a href="https://doc.rust-lang.org/std/sync/atomic/struct.Atomic.html#method.compare_exchange_weak" target="_blank" rel="noopener">compare_exchange_weak</a>, <a href="https://doc.rust-lang.org/std/sync/atomic/enum.Ordering.html" target="_blank" rel="noopener">Ordering</a>, i poglavlje <a href="https://doc.rust-lang.org/nomicon/atomics.html" target="_blank" rel="noopener">Atomics</a> iz Rustonomicon-a.</p>`],
      ],
    },
  });
})();
