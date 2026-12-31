// Explicit overflow handling: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const MAX = 4294967295, SIZE = MAX + 1;
  const signed = (n) => (n < 0 ? `−${-n}` : `+${n}`), exact = (n) => String(n).replace("-", "−");
  const fits = (n) => n >= 0 && n <= MAX, wrap = (n) => ((n % SIZE) + SIZE) % SIZE;
  /** Red po red: šta daje svaki od tri načina. Prvi red je početno stanje. */
  const plainRows = ({ start, changes }) => { let debug = start, release = start; return changes.map((c) => { const paper = debug == null ? null : debug + c, before = release, broke = debug != null && !fits(paper), over = !fits(release + c); debug = debug == null || broke ? null : paper; release = wrap(release + c); return { c, debug, broke, before, release, over }; }); };
  const satRows = ({ start, changes }) => { let b = start; return changes.map((c) => { const paper = b + c, before = b; b = Math.min(MAX, Math.max(0, paper)); return { c, before, paper, value: b, lost: Math.abs(paper - b) }; }); };
  const checkRows = ({ start, changes }) => { let b = start; return changes.map((c) => { const paper = b + c, ok = fits(paper), before = b; if (ok) b = paper; return { c, before, paper, ok, value: b }; }); };
  const finish = (input) => { const rows = checkRows(input); return { value: rows.at(-1).value, refused: rows.filter((r) => !r.ok).length }; };
  const final = (input) => { const { value, refused } = finish(input); return `stanje ${value}, odbijeno: ${refused}`; };
  const PANIC = (c) => `attempt to ${c < 0 ? "subtract" : "add"} with overflow`;

  // ---------- zajednički crtež ----------
  // Red po promena, kolona po tome šta se sa njom desilo. `cols` su { x, w, title, cell(i) }, a cell daje [tekst, stanje].
  const rowY = (i) => 34 + i * 48;
  const board = (f, { start, changes }, cols) => {
    const m = [label("h", 16, 24, "promena")];
    m.push(mark.cell("c0", 16, rowY(0), 150, 38, "početak", { size: 14, state: f.i === 0 ? "active" : "idle" }));
    changes.forEach((c, k) => m.push(mark.cell(`c${k + 1}`, 16, rowY(k + 1), 150, 38, signed(c), { size: 15, state: f.i === k + 1 && !f.out ? "active" : k + 1 <= f.i ? "seen" : "idle" })));
    cols.forEach((col, j) => {
      m.push(label(`t${j}`, col.x, 24, col.title));
      for (let k = 0; k <= Math.min(f.i, changes.length); k++) {
        const [t, state] = k ? col.cell(k - 1) : col.first ?? [String(start), "seen"];
        if (t !== "") m.push(mark.cell(`v${j}_${k}`, col.x, rowY(k), col.w, 38, t, { size: 15, state: k === f.i && !f.out && state === "seen" ? "active" : state }));
      }
    });
    if (f.out) m.push(mark.cell("out", 16, 288, 728, 38, f.out[0], { size: 15, state: f.out[1] }));
    return m;
  };

  // ---------- 0. zadatak ----------
  const MEANING = [["novac na računu", "nema dovoljno: odbij promenu"], ["preostalo vreme", "isteklo je: ostaje nula"], ["heš teksta", "višak bitova nije važan"]];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Rezultat koji tip ne može da zapiše", height: 336,
    lead: "Stanje na računu se čuva kao <code>u32</code>, u dinarima. Stižu uplate i isplate, a neka od njih ume da odvede stanje tamo gde <code>u32</code> nema broja.",
    article: [
      ["Šta se tačno traži", `
        <p>Uplate i isplate se primenjuju redom. Promena koja bi stanje odvela ispod nule, ili preko najvećeg <code>u32</code> (4294967295), <b>odbija se cela</b>, stanje ostaje isto, i ide se na sledeću. Na kraju treba znati stanje i koliko je promena odbijeno.</p>`],
      ["Šta je prekoračenje", `
        <p>Tip od 32 bita ima tačno 2<sup>32</sup> vrednosti i nijednu više. Kad tačan rezultat nije među njima, neko mora da odluči šta se dešava. Taj neko može da bude onaj ko piše kod, ili podešavanje sa kojim je program preveden.</p>`],
      ["Zašto ne postoji jedan ispravan odgovor", `
        <p>„Pedeset manje od nule“ kod novca znači da promena ne sme da prođe. Kod odbrojavanja znači da je vreme isteklo. Kod heša ne znači ništa: računa se u krug. Račun je isti, a značenje je drugo, pa ni jezik ne može da izabere umesto nas.</p>`],
    ],
    frames(input) {
      const { start, changes } = input, rows = checkRows(input), f = [{ i: 0, say: `Na računu je ${code(start)} dinara. Broj promena: ${code(changes.length)}. Računa se redom, kao na papiru.` }];
      rows.forEach((r, k) => f.push({ i: k + 1, say: r.ok ? `${code(signed(r.c))}: od ${code(r.before)} postaje ${code(r.value)}.` : `${code(signed(r.c))}: na papiru je to ${code(exact(r.paper))}, a takvog broja u ${code("u32")} <b>nema</b>. ${r.c < 0 ? "Nema dovoljno novca" : "Stanje ne može da poraste toliko"}, pa se promena odbija i ostaje ${code(r.value)}.` }));
      f.push({ i: changes.length, ring: true, say: `Brojevi u računaru idu <b>ukrug</b>. Levo od nule je ${code(MAX)}, najveći od svih, a desno od njega opet nula. Ko tu granicu pređe, ne dobije malo pogrešan broj, nego sasvim pogrešan.` });
      f.push({ i: changes.length, ring: true, mean: true, say: `Šta tada treba uraditi, zavisi od toga <b>šta broj znači</b>. Isti račun, tri različita ispravna odgovora.` });
      f.push({ i: changes.length, ring: true, mean: true, pick: true, out: [final(input), "found"], answer: final(input), say: `Ovo je novac, pa važi prvi red: promena prođe cela ili nikako. Ispravan odgovor je ${code(final(input))}.` });
      return f;
    },
    draw(f, input) {
      const rows = checkRows(input), m = [label("h", 16, 24, "promena"), label("h2", 156, 24, "na papiru")];
      m.push(mark.cell("c0", 16, rowY(0), 128, 38, "početak", { size: 14, state: f.i ? "seen" : "active" }), mark.cell("v0", 156, rowY(0), 160, 38, input.start, { size: 15, state: f.i ? "seen" : "active" }));
      rows.forEach((r, k) => {
        const now = f.i === k + 1 && !f.ring;
        m.push(mark.cell(`c${k + 1}`, 16, rowY(k + 1), 128, 38, signed(r.c), { size: 15, state: now ? "active" : k < f.i ? "seen" : "idle" }));
        if (k < f.i) m.push(mark.cell(`v${k + 1}`, 156, rowY(k + 1), 160, 38, exact(r.paper), { size: 15, state: r.ok ? (now ? "active" : "seen") : "compare" }));
      });
      if (f.ring) [[MAX - 1, 0], [MAX, 1], [0, 2], [1, 3]].forEach(([v, k]) => m.push(mark.cell(`r${k}`, 352 + k * 99, rowY(0), 95, 38, v, { size: 13, state: k === 1 || k === 2 ? "active" : "idle" })));
      if (f.ring) m.push(label("rl", 352, 24, "susedi u u32"));
      if (f.mean) MEANING.forEach(([a, b], k) => m.push(...box(`k${k}`, { x: 352, y: 92 + k * 60, w: 392, h: 50 }, a, { lines: [b], state: f.pick ? (k ? "ghost" : "found") : "idle" })));
      if (f.out) m.push(mark.cell("out", 16, 288, 728, 38, f.out[0], { size: 15, state: f.out[1] }));
      return m;
    },
  };

  // ---------- 1. obični znaci ----------
  const plain = {
    id: "obicno", tab: "1. + i −", name: "Obični + i −", file: "plain", title: "Isti kod, dva ponašanja", height: 336,
    lead: "Običan znak znači „siguran sam da staje“. Kad ne staje, debug izdanje obori program, a release podrazumevano nastavi sa premotanim brojem.",
    pro: "Čita se kao formula, i pravi je izbor kad se zna da rezultat staje", con: "Šta se desi na granici ne zavisi od koda, nego od podešavanja prevođenja",
    article: [
      ["Odakle dva ponašanja", `
        <p>Prevodilac uz svaki <code>+</code>, <code>-</code> i <code>*</code> ume da doda proveru koja obori program. U debug izdanju je dodaje, a u release podrazumevano ne. Oba slučaja su potvrđena pokretanjem istih testova, <code>cargo test</code> i <code>cargo test --release</code>: prvi put stiže <i>attempt to subtract with overflow</i>, a drugi put broj 4294967146.</p>`],
      ["Zašto je release gori", `
        <p>Posle −250 na računu piše preko četiri milijarde dinara. Svaka sledeća isplata prolazi, a stanje i dalje izgleda kao broj. Pad u probi je neprijatan, ali pokaže red. Premotan broj se otkrije tek kad neko pogleda izveštaj.</p>`],
      ["Provera koja ništa ne proverava", `
        <p>Često se pokuša ovako:</p>
        <pre><code>if balance - amount &gt;= 0 { … }</code></pre>
        <p>Broj bez znaka je <b>uvek</b> veći ili jednak nuli, pa je uslov uvek tačan, a oduzimanje se već desilo. Prevodilac na to upozori: <i>comparison is useless due to type limits</i>. Ispravno se poredi pre oduzimanja, <code>if balance &gt;= amount</code>.</p>`],
      ["Dužina manje jedan", `
        <p>Isto se najčešće sretne kod <code>usize</code>: <code>for i in 0..v.len() - 1</code>. Za prazan <code>v</code> debug izdanje pukne na oduzimanju, a release napravi opseg do 18446744073709551615, pa pukne na <code>v[0]</code>, sa porukom o mestu u nizu umesto o oduzimanju. Obično ni ne treba oduzimati: <code>windows(2)</code> za susedne parove i <code>last()</code> za kraj rade i sa praznim nizom.</p>`],
      ["Šta puca u oba izdanja", `
        <p>Deljenje nulom i <code>i32::MIN / -1</code>, koje takođe ne staje. Deljenje se proverava uvek. Puca i oduzimanje dva <code>Duration</code>, jer je to obična metoda koja sama proverava.</p>`],
    ],
    frames(input) {
      const { start, changes } = input, rows = plainRows(input), f = [{ i: 0, hl: ["let mut balance = start;"], say: `Isti program je preveden dva puta: levo debug, desno release. Oba kreću od ${code(start)}.` }];
      let dead = false, wrong = false;
      rows.forEach((r, k) => {
        const hl = [r.c < 0 ? "Change::Out(amount) => balance -= amount," : "Change::In(amount) => balance += amount,"];
        const rel = r.over && wrong ? `Release opet pređe granicu: od ${code(r.before)} dobije ${code(r.release)}.` : r.over ? `Release nastavlja: od ${code(r.before)} dobije ${code(r.release)}, jer se broj premota preko granice.` : wrong ? `Release računa sa pogrešnim brojem kao da je ispravan: ${code(r.release)}.` : `Release ima ${code(r.release)}.`;
        f.push({ i: k + 1, hl, say: r.broke ? `${code(signed(r.c))} ne staje. Debug pada: <i>${PANIC(r.c)}</i>. ${rel}` : dead ? `Debug izdanje je već palo. ${rel}` : `${code(signed(r.c))}: oba izdanja daju ${code(r.release)}.` });
        if (r.broke) dead = true;
        if (r.over) wrong = true;
      });
      const last = rows.at(-1), ans = `debug: ${dead ? "panic" : last.debug}; release: ${last.release}`, sum = start + changes.reduce((a, b) => a + b, 0);
      f.push({ i: changes.length, out: [ans, dead ? "compare" : "found"], answer: ans, hl: ["pub fn settle(start: u32, changes: &[Change]) -> u32 {"], say: !dead ? `Sve je stalo, pa se izdanja slažu. Dok podaci ne stignu do granice, ovaj kod je ispravan, i probe to potvrde.`
        : sum === last.release ? `Release je završio na ${code(last.release)}, koliko i daje ceo zbir: broj se premotao i vratio. Ali jedna promena je prošla iako nije smela, i to nigde ne piše.`
        : `Iz potpisa se ne vidi ni jedno ni drugo. Trebalo je ${code(final(input))}, a dobijen je ili pad ili ${code(last.release)}.` });
      return f;
    },
    draw(f, input) {
      const rows = plainRows(input);
      let bad = false;
      const after = rows.map((r) => (bad = bad || r.over));
      return board(f, input, [
        { x: 190, w: 260, title: "debug", cell: (k) => (rows[k].broke ? ["panic", "compare"] : rows[k].debug == null ? ["ne stigne dovde", "ghost"] : [rows[k].debug, "seen"]) },
        { x: 474, w: 270, title: "release", cell: (k) => [rows[k].release, after[k] ? "compare" : "seen"] },
      ]);
    },
  };

  // ---------- 2. zasićenje ----------
  const saturating = {
    id: "zasicenje", tab: "2. saturating_", name: "saturating_add i saturating_sub", file: "saturating", title: "Na granici se stane, a razlika nestane", height: 336,
    lead: "Oba izdanja se sada ponašaju isto i ništa ne pada. Ali za novac „stani na nuli“ znači da je roba izdata, a nije naplaćena.",
    pro: "Uvek vrati broj, isti u svakom izdanju; tačno kad je granica smislen odgovor", con: "Iz rezultata se ne vidi da je nešto odsečeno",
    article: [
      ["Šta je popravljeno", `
        <p>Ponašanje sada piše u kodu. Nema pada i nema premotavanja, i isplata od 250 sa računa na kom je 200 ostavi nulu. Rezultat je „blizu“ tačnog, za razliku od četiri milijarde.</p>`],
      ["Šta je i dalje pogrešno", `
        <p>Isplata je prošla cela, a sa računa je skinuto samo ono što je bilo. Razlika je nestala bez traga. Isto važi i gore: uplata preko granice poveća stanje samo do najvećeg broja, i ostatak se izgubi.</p>
        <p>To je gore od prekida zato što izgleda uredno. Stanje nula je sasvim uobičajeno, i ne može da se razlikuje od računa koji je pošteno ispražnjen.</p>`],
      ["Kada je baš ovo ispravno", `
        <ul><li><b>Preostalo vreme:</b> <code>limit.saturating_sub(elapsed)</code>. Ispod nule nema šta da se čeka.</li>
        <li><b>Preostali pokušaji i zdravlje u igri.</b> Nula je dno po pravilu, a ne po tipu.</li>
        <li><b>Brojač pregleda</b> koji sme da stane na najvećem broju, jer niko ne donosi odluku na osnovu tačne vrednosti.</li>
        <li><b>Širina minus okvir</b> pri crtanju: kad nema mesta, širina je nula.</li></ul>`],
      ["Redosled postaje važan", `
        <p>Kod običnog sabiranja je svejedno kojim redom idu uplate i isplate. Kod zasićenja nije: od 100, prvo −300 pa +250 daje 250, a obrnuto daje 50. Vidi primer „Premota se i vrati“.</p>`],
    ],
    frames(input) {
      const { start, changes } = input, rows = satRows(input), f = [{ i: 0, hl: ["let mut balance = start;"], say: `Na početku je ${code(start)}. Desno se beleži koliko je dinara usput nestalo; program sam to ne zna.` }];
      rows.forEach((r, k) => f.push({ i: k + 1, hl: [r.c < 0 ? "balance.saturating_sub(amount)" : "balance.saturating_add(amount)"], say: r.lost ? (r.c < 0 ? `Treba skinuti ${code(-r.c)}, a ima ${code(r.before)}. Stane se na nuli, i ${code(r.lost)} dinara niko nije platio.` : `Zbir ne staje, pa stanje ostane na ${code(MAX)}. Od uplate je nestalo ${code(r.lost)} dinara.`) : `${code(signed(r.c))} staje: ${code(r.value)}, isto kao sa običnim znakom.` }));
      const last = rows.at(-1).value, lost = rows.reduce((s, r) => s + r.lost, 0);
      f.push({ i: changes.length, out: [`stanje ${last}`, lost ? "compare" : "found"], answer: `stanje ${last}`, hl: ["pub fn settle(start: u32, changes: &[Change]) -> u32 {"], say: lost ? `Funkcija vraća ${code(last)} i ništa više. Da je usput nestalo ukupno ${code(lost)} dinara, pozivalac ne može da sazna. Trebalo je ${code(final(input))}.` : `Nijedna granica nije dostignuta, pa je rezultat tačan: ${code(last)}.` });
      return f;
    },
    draw(f, input) {
      const rows = satRows(input);
      return board(f, input, [
        { x: 190, w: 260, title: "stanje", cell: (k) => [rows[k].value, rows[k].lost ? "compare" : "seen"] },
        { x: 474, w: 270, title: "nestalo (program ne zna)", first: ["0", "ghost"], cell: (k) => [rows[k].lost, rows[k].lost ? "compare" : "ghost"] },
      ]);
    },
  };

  // ---------- 3. checked ----------
  const checked = {
    id: "provera", tab: "3. checked_", name: "checked_add i checked_sub", file: "checked", title: "Promena prođe cela ili nikako", height: 336, best: true,
    lead: "<code>checked_sub</code> ne vraća broj, nego <code>Option</code>. Kad rezultat ne postoji, stiže <code>None</code>, i kod mora da kaže šta tada.",
    pro: "Pogrešan broj ne može da nastane, a odbijena promena se zna po rednom broju", con: "Svaki račun postaje match ili ?, pa se duža formula teže čita",
    article: [
      ["Zašto provera ne može da se zaboravi", `
        <p><code>checked_sub</code> vraća <code>Option&lt;u32&gt;</code>, a <code>balance</code> je <code>u32</code>. Dodela bez obrade se ne prevodi (E0308). Kod ručnog <code>if</code> ispred oduzimanja ta zaštita ne postoji: obriši ga, i sve se i dalje prevodi.</p>`],
      ["Provera i račun su ista stvar", `
        <p>Uz ručno poređenje uslov i oduzimanje su dva reda koja mora da se slažu. Ovde je račun samo jedan, i njegov ishod je ujedno i odgovor na pitanje da li sme. Uplata i isplata zato imaju isti oblik, iako im je granica na suprotnim stranama.</p>`],
      ["Šta sa None", `
        <p>Ovde se promena preskače i pamti njen redni broj, jer tako traži zadatak. Kad jedna loša promena treba da zaustavi sve, funkcija vrati <code>Result</code> i piše <code>balance.checked_sub(amount).ok_or(Error::NotEnough)?</code>. <code>unwrap_or(0)</code> bi sve vratio na prethodno rešenje.</p>`],
      ["Zbir celog niza", `
        <p><code>iter().sum()</code> koristi običan <code>+</code>, sa istim dvojakim ponašanjem. Zbir koji javi granicu je <code>iter().try_fold(0u32, |s, &amp;n| s.checked_add(n))</code>: stane na prvom koraku koji ne staje.</p>`],
      ["Zamke", `
        <ul><li><b>Proverava se svaki korak.</b> U <code>(a * b).checked_add(c)</code> množenje i dalje može da se premota.</li>
        <li><b>Međurezultat ume da ne stane iako konačan staje.</b> 100 − 300 + 250 je 50, a <code>checked_</code> odbije prvi korak. Za račun na računu je to tačno; za formulu je lek širi tip.</li>
        <li><b>Granica tipa nije granica posla.</b> Ako je najveće dozvoljeno stanje milion, <code>u32</code> to ne zna. Tu proveru piši posebno.</li></ul>`],
    ],
    frames(input) {
      const { start, changes } = input, rows = checkRows(input), f = [{ i: 0, hl: ["let mut balance = start;", "let mut refused = Vec::new();"], say: `Stanje je ${code(start)}, a spisak odbijenih promena je prazan. U potpisu piše da se vraća oboje.` }];
      rows.forEach((r, k) => f.push({ i: k + 1, hl: [r.c < 0 ? "balance.checked_sub(amount)" : "balance.checked_add(amount)", r.ok ? "Some(value) => balance = value," : "None => refused.push(i),"], say: r.ok ? `${code(signed(r.c))} staje, pa stiže ${code(`Some(${r.value})`)}. Tek sada se stanje menja.` : `${code(`${r.before}.checked_${r.c < 0 ? "sub" : "add"}(${Math.abs(r.c)})`)} daje ${code("None")}. Stanje nije ni taknuto, ostaje ${code(r.value)}, a pamti se da promena ${code(k + 1)} nije prošla.` }));
      const { refused } = finish(input);
      f.push({ i: changes.length, out: [final(input), "found"], answer: final(input), hl: ["(balance, refused)"], say: refused ? `Stanje je tačan zbir promena koje su prošle, a za ostale se zna koje su. Isto je u debug i u release izdanju.` : `Sve promene su prošle i spisak odbijenih je prazan. Kad nema prekoračenja, rezultat je isti kao sa običnim znacima.` });
      return f;
    },
    draw(f, input) {
      const rows = checkRows(input);
      return board(f, input, [
        { x: 190, w: 260, title: "šta vrati checked_", first: ["", "ghost"], cell: (k) => (rows[k].ok ? [`Some(${rows[k].value})`, "seen"] : ["None", "compare"]) },
        { x: 474, w: 270, title: "stanje", cell: (k) => [rows[k].value, rows[k].ok ? "seen" : "found"] },
      ]);
    },
  };

  // ---------- poređenje ----------
  const compare = {
    verdictTitle: "Izabrano: checked_",
    verdict: () => `<p>Za novac je to jedini od tri načina koji daje tačno stanje i kaže šta nije prošlo. Običan znak ponašanje prepusti izdanju, a zasićenje zadrži broj u granicama tako što izgubi razliku.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad je granica smislen odgovor, kao kod preostalog vremena, <code>saturating_sub</code> je jedan poziv bez ijedne grane. Kad se računa u krug, kao kod heša, <code>checked_</code> bi odbio sasvim ispravan rezultat.</li>
      <li><b>Kad je običan znak u redu:</b> kad iz okolnog koda sledi da rezultat staje, na primer <code>high - low</code> posle provere <code>low &lt;= high</code>. Znak tada kaže upravo to, a debug izdanje proverava da je istina.</li>
      <li><b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Izbor po značenju", `
        <table><thead><tr><th>šta je broj</th><th>rezultat van granica znači</th><th>oblik</th></tr></thead><tbody>
        <tr><td>novac, zalihe, veličina fajla</td><td>posao ne sme da prođe</td><td><code>checked_</code></td></tr>
        <tr><td>preostalo vreme, pokušaji, širina</td><td>došlo se do kraja</td><td><code>saturating_</code></td></tr>
        <tr><td>brojač za statistiku</td><td>„najmanje toliko“</td><td><code>saturating_</code></td></tr>
        <tr><td>heš, slučajni brojevi, kontrolni zbir</td><td>ništa, računa se u krug</td><td><code>wrapping_</code> ili <code>Wrapping</code></td></tr>
        <tr><td>brojač otkucaja koji se okreće</td><td>ništa, važna je samo razlika</td><td><code>wrapping_sub</code></td></tr>
        <tr><td>broj duži od jedne reči</td><td>prenos u sledeću reč</td><td><code>overflowing_</code></td></tr>
        <tr><td>rezultat dokazano staje</td><td>greška u programu</td><td>običan znak</td></tr></tbody></table>`],
      ["Isti račun, tri ishoda", `
        <table><thead><tr><th>primer</th><th>+ i − (debug)</th><th>+ i − (release)</th><th>saturating_</th><th>checked_</th></tr></thead><tbody>
        <tr><td>500: −300, −250, −100</td><td>pad</td><td>4294967146</td><td>0</td><td>100, jedna odbijena</td></tr>
        <tr><td>4294967000: +300, −50</td><td>pad</td><td>4294967250</td><td>4294967245</td><td>4294966950, jedna odbijena</td></tr>
        <tr><td>100: −300, +250</td><td>pad</td><td>50</td><td>250</td><td>350, jedna odbijena</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>+ i −</th><th>saturating_</th><th>checked_</th></tr></thead><tbody>
        <tr><td>zapiši svaku odbijenu isplatu</td><td>nema je gde videti</td><td>nema je gde videti</td><td>već u <code>None</code> grani</td></tr>
        <tr><td>dozvoljen minus do 1000</td><td>drugi tip i ručna provera</td><td>drugi tip i ručna provera</td><td>drugi tip i ručna provera</td></tr>
        <tr><td>prva greška zaustavlja sve</td><td>samo padom</td><td>ne može</td><td><code>ok_or</code> i upitnik</td></tr>
        <tr><td>kamata, dakle i množenje</td><td>još jedno nevidljivo mesto</td><td>pogrešno na granici</td><td><code>checked_mul</code></td></tr></tbody></table>
        <p>U drugom redu nijedno rešenje nema prednost: granica posla se tada više ne poklapa sa granicom tipa, pa je mora napisati čovek.</p>`],
      ["Vreme ima svoja pravila", `
        <p>Oduzimanje dva <code>Duration</code> puca u <b>oba</b> izdanja kad je drugi duži (<i>overflow when subtracting durations</i>); za preostalo vreme uzmi <code>saturating_sub</code>. Oduzimanje dva <code>Instant</code> trenutno stane na nuli, a <code>checked_duration_since</code> kaže <code>None</code> kad je redosled obrnut. Sve četiri tvrdnje su u testu <code>time</code>.</p>`],
      ["Provera i u release izdanju", `
        <p>U <code>Cargo.toml</code> može da se uključi:</p>
        <pre><code>[profile.release]
overflow-checks = true</code></pre>
        <p>Tada običan znak pada i u release izdanju. To je dobra mreža za ono što je promaklo, ali nije obrada: pozivalac i dalje dobije pad, a ne odluku. Od Rusta 1.91 postoji i <code>strict_add</code> sa porodicom, koji pada u svakom izdanju, bez obzira na podešavanje.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Širi tip.</b> Računaj u <code>i64</code>, pa na kraju jednom pretvori sa <code>u32::try_from</code>. Za formulu sa mnogo koraka je to često najčitljivije. Ovde svaka promena treba da se odobri posebno, pa ne pomaže. Pretvaranje je tema stranice <a href="../try_from_conversion/index.html">TryFrom instead of as</a>.</li>
        <li><b>Ručno <code>if balance &gt;= amount</code>.</b> Tačno je i čitljivo. Slabije je samo zato što ga prevodilac ne traži, i što za sabiranje uslov nije tako očigledan.</li>
        <li><b><code>wrapping_sub</code> kao treće rešenje.</b> Za novac daje isto što i release izdanje, samo namerno.</li>
        <li><b>Tipovi <code>Wrapping</code> i <code>Saturating</code></b> daju ista ponašanja uz obične znake. Zgodni su kad cela promenljiva uvek ima to značenje, a ne samo jedan račun.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const family = {
    label: "Jedan račun, četiri načina da se kaže ishod", height: 262,
    frames: () => [
      { on: -1, b: 100, say: "Tačan zbir 300 ne staje u <code>u8</code>. Računar zadrži 44 (300 − 256), i zabeleži da je bilo viška." },
      { on: 0, b: 100, say: "<code>overflowing_add</code> preda <b>oba</b> podatka. Ostale tri metode su izbor šta se od njih zadrži." },
      { on: 1, b: 100, say: "<code>wrapping_add</code> zadrži broj, a znak o višku baci. Namerno, i u svakom izdanju isto." },
      { on: 2, b: 100, say: "<code>checked_add</code> gleda prvo znak: ako je bilo viška, broj ne vredi, pa daje <code>None</code>." },
      { on: 3, b: 100, say: "<code>saturating_add</code> na isti znak odgovori najbližim brojem koji postoji, ovde 255." },
      { on: 4, b: 50, say: "Kad zbir staje, svi se slažu: 250. Razlika među njima postoji samo na granici, i zato se u probama lako previdi." },
    ],
    draw(f) {
      const over = f.b === 100, A = { x: 16, y: 102, w: 150, h: 58 }, B = { x: 230, y: 102, w: 150, h: 58 };
      const list = [["overflowing_add", over ? "(44, true)" : "(250, false)"], ["wrapping_add", over ? "44" : "250"], ["checked_add", over ? "None" : "Some(250)"], ["saturating_add", over ? "255" : "250"]];
      return [...box("a", A, `200 + ${f.b}`, { lines: ["oba su u8"], size: 16, state: f.on < 0 ? "active" : "seen" }), ...box("b", B, over ? "44" : "250", { lines: [over ? "višak: da" : "višak: ne"], size: 16, state: over ? "compare" : "found" }), ...diagram.wire("w", A, B, { state: "active" }),
        ...list.flatMap(([n, t], i) => { const on = f.on === i || f.on === 4, y = 8 + i * 62; return [...box(`r${i}`, { x: 480, y, w: 264, h: 50 }, t, { lines: [n], size: 16, state: on ? "found" : i < f.on ? "seen" : "ghost" }), mark.link(`l${i}`, 384, 116 + i * 10, 476, y + 25, { arrow: true, state: on ? "active" : "ghost" })]; })];
    },
  };
  const middle = {
    label: "Sredina dva broja, bez izlaska iz tipa", height: 214,
    frames: () => [
      { lo: 200, hi: 250, say: "Traži se sredina između 200 i 250, a oba broja su <code>u8</code>. Rezultat je između njih, pa sigurno staje." },
      { lo: 200, hi: 250, mid: 194, name: "low + high", bad: true, say: "<code>low + high</code> je 450 i <b>ne staje</b>, iako sredina staje. Debug tu pada, a release zadrži 194." },
      { lo: 200, hi: 250, mid: 97, name: "(low + high) / 2", bad: true, say: "Polovina od 194 je 97: „sredina“ koja je manja od oba broja. Deljenje ne popravlja premotan zbir." },
      { lo: 200, hi: 250, mid: 225, name: "low + (high - low) / 2", say: "Razlika je 50, i uvek staje kad je <code>low &lt;= high</code>. Pola razlike dodato na manji broj daje 225. Isto daje i <code>low.midpoint(high)</code>." },
      { lo: -100, hi: 100, sig: true, mid: -128, name: "low + (high - low) / 2", bad: true, say: "Kod tipova sa znakom ni to nije dovoljno: razlika između −100 i 100 je 200, a u <code>i8</code> staje najviše 127. Release dobije −128." },
      { lo: -100, hi: 100, sig: true, mid: 0, name: "low.midpoint(high)", say: "<code>midpoint</code> je ispravan za oba slučaja. Za tipove bez znaka postoji od Rusta 1.85, a za <code>i8</code> do <code>i64</code> od 1.87." },
    ],
    draw(f) {
      const min = f.sig ? -128 : 0, x = (v) => 40 + ((v - min) / 255) * 680;
      const m = [mark.link("axis", 40, 110, 720, 110, { state: "idle" }), mark.text("lo", 40, 100, exact(min), { anchor: "middle", size: 13 }), mark.text("hi", 730, 100, min + 255, { anchor: "middle", size: 13 }), label("ty", 40, 24, f.sig ? "i8" : "u8")];
      m.push(mark.cell("a", x(f.lo) - 28, 44, 56, 34, exact(f.lo), { size: 15, state: "active" }), mark.cell("b", x(f.hi) - 28, 44, 56, 34, exact(f.hi), { size: 15, state: "active" }));
      m.push(mark.link("ta", x(f.lo), 80, x(f.lo), 109, { state: "active" }), mark.link("tb", x(f.hi), 80, x(f.hi), 109, { state: "active" }));
      if (f.mid != null) m.push(mark.link("tm", x(f.mid), 111, x(f.mid), 128, { state: f.bad ? "compare" : "active" }), mark.cell("m", x(f.mid) - 28, 130, 56, 34, exact(f.mid), { size: 15, state: f.bad ? "compare" : "found" }), mark.text("n", 380, 198, f.name, { anchor: "middle", size: 15, cls: "strong" }));
      return m;
    },
  };

  LC.start({
    title: "Explicit overflow handling", group: "Error handling", home: "rust_patterns/index.html", strict: true,
    summary: "Šta se dešava kad račun izađe iz tipa piše u kodu, prema značenju broja, umesto da debug padne a release ćutke premota.",
    input: {
      fields: [{ id: "start", label: "početno stanje", size: 11 }, { id: "changes", label: "promene", size: 26 }],
      presets: [
        { label: "Isplata veća od stanja", values: { start: "500", changes: "-300, -250, -100" } },
        { label: "Uplata preko granice", values: { start: "4294967000", changes: "+300, -50" } },
        { label: "Premota se i vrati", values: { start: "100", changes: "-300, +250" } },
        { label: "Sve staje", values: { start: "500", changes: "-300, +250, -450" } },
        { label: "Dve odbijene", values: { start: "80", changes: "-100, +20, -101, -100" } },
      ],
      parse({ start, changes }) {
        const list = changes.replaceAll("−", "-").split(/[\s,]+/).filter(Boolean), good = (t) => /^\d{1,10}$/.test(t) && Number(t) <= MAX;
        if (!good(start.trim())) throw new Error(`Početno stanje je ceo broj od 0 do ${MAX}.`);
        const bad = list.find((t) => !/^[+-]/.test(t) || !good(t.slice(1)) || Number(t.slice(1)) === 0);
        if (bad) throw new Error(`„${bad}“ nije promena; piši na primer -300 ili +250.`);
        if (!list.length || list.length > 4) throw new Error("Od jedne do četiri promene, razdvojene zarezom.");
        return { start: Number(start), changes: list.map(Number) };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), big = rnd() < 0.4;
        return { start: big ? MAX - int(400) : int(600), changes: Array.from({ length: 1 + int(4) }, () => { const n = rnd() < 0.1 ? MAX - int(3) : 1 + int(500); return rnd() < 0.5 ? n : -n; }) };
      },
      // Prva dva rešenja imaju opisanu manu; od njih se traži baš ono što bi Rust stvarno dao.
      valid({ start, changes }, answer, scene) {
        const top = 2n ** 32n, list = changes.map(BigInt);
        let value = BigInt(start), broke = false, refused = 0;
        for (const c of list) {
          const next = value + c, inside = next >= 0n && next < top;
          if (scene.id === "obicno") { broke ||= !inside; value = BigInt.asUintN(32, next); }
          else if (scene.id === "zasicenje") value = inside ? next : c < 0n ? 0n : top - 1n;
          else if (inside) value = next; else refused++;
        }
        if (scene.id === "obicno") return answer === `debug: ${broke ? "panic" : value}; release: ${value}`;
        if (scene.id === "zasicenje") return answer === `stanje ${value}`;
        return answer === `stanje ${value}, odbijeno: ${refused}`;
      },
    },
    scenes: [task, plain, saturating, checked],
    compare,
    deep: {
      title: "Explicit overflow handling, dublje",
      figures: { "Struktura": family, "Rešenje": middle },
      article: [
        ["Problem", `
          <p>U matematici <code>200 − 250</code> ima odgovor. U <code>u32</code> ga nema, a <code>balance - amount</code> ipak nešto mora da uradi. Kod koji to ne kaže nije neutralan: odluku je prepustio podešavanju prevođenja, i to tako da se u probi vidi jedno, a kod korisnika desi drugo.</p>`],
        ["Rešenje", `
          <p>Na mestu gde račun može da izađe iz granica napiši <b>koje</b> ponašanje je ispravno. Metoda se bira prema značenju broja, a ne prema tome koja najlakše ućutka pad. Nekad je najbolje da se račun preuredi tako da granica i ne bude dostignuta. Na slici je poznat primer: sredina dva broja.</p>`],
        ["Analogija", `
          <p>Merač kilometara sa pet cifara posle 99999 pokaže 00000. To je <code>wrapping_</code>. Kazaljka za gorivo se zaustavi na nuli, ma koliko dugo motor radio na rezervi: <code>saturating_</code>. Bankomat odbije da isplati više nego što ima na računu: <code>checked_</code>. Nijedan od ta tri uređaja nije pokvaren, i nijedan ne bi mogao da zameni drugi.</p>`],
        ["Struktura", `
          <ul><li><b><code>overflowing_</code></b>: broj i znak da li je bilo viška, <code>(u8, bool)</code>.</li>
          <li><b><code>wrapping_</code></b>: samo broj.</li>
          <li><b><code>checked_</code></b>: <code>Option</code>, bez broja kad ga ne treba koristiti.</li>
          <li><b><code>saturating_</code></b>: najbliža granica.</li>
          <li><b>Običan znak</b>: tvrdnja da viška nema. Debug izdanje je proverava, release podrazumevano ne.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Bar jedan broj stiže spolja: iznos, količina, dužina iz zaglavlja fajla.</li>
          <li>Oduzimaju se brojevi bez znaka, a nije dokazano koji je veći.</li>
          <li>Zbir ili proizvod raste sa količinom podataka.</li></ul>
          <p>Ne primenjuje se na svaki <code>i + 1</code> u petlji do dužine niza. Tu granica ne može da bude dostignuta, i <code>checked_add</code> bi čitaoca samo naterao da traži opasnost koje nema.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Potraži oduzimanje nad <code>usize</code> i <code>u32</code>. To je najčešće mesto.</li>
          <li>Za svako pitaj šta <i>znači</i> kad je rezultat van granica, i uzmi oblik iz tabele u poređenju.</li>
          <li>Ako je odgovor „to ne može da se desi“, ostavi običan znak, a uslov iz kog to sledi neka bude blizu.</li>
          <li>Test napiši za samu granicu: nula, najveći broj, prazan niz. Pusti ga i sa <code>cargo test --release</code>.</li>
          <li>U programu gde je tačnost važnija od neprekidnog rada uključi <code>overflow-checks</code> i za release.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> isto ponašanje u probi i kod korisnika.</li>
          <li><b>Za:</b> iz koda se vidi da je neko o granici razmišljao, i šta je odlučio.</li>
          <li><b>Protiv:</b> <code>a.checked_mul(b)?.checked_add(c)?</code> se čita teže od <code>a * b + c</code>.</li>
          <li><b>Protiv:</b> pogrešan izbor iz porodice je tiši od pada. <code>saturating_</code> stavljen samo da ne puca krije isti kvar.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../try_from_conversion/index.html"><b>TryFrom instead of as</b></a>: broj se ne menja računom, nego prelaskom u drugi tip. Provera prekoračenja to ne pokriva ni u debug izdanju.</li>
          <li><a href="../question_mark/index.html"><b>Question mark instead of unwrap</b></a>: kako <code>None</code> iz računa stigne do onoga ko odlučuje.</li>
          <li><a href="../newtype/index.html"><b>Newtype instead of primitive</b></a>: tip za iznos može da ponudi samo proveravano oduzimanje, pa se običan znak ne može ni napisati.</li>
          <li>Pojmovi: <a href="../../concepts/checked-mul.html">checked_mul</a>, <a href="../../concepts/saturating-mul.html">saturating_mul</a>, <a href="../../concepts/wrapping-add.html">wrapping_add</a>, <a href="../../concepts/overflowing-add.html">overflowing_add</a> i <a href="../../concepts/checked-add-signed.html">checked_add_signed</a>, svaki sa svojim zadacima.</li><li><a href="../panic_or_result/index.html"><b>Panic or Result</b></a>: kad je prekoračenje greška programera, a kad podatak iz unosa.</li><li><a href="../../memory/integer_bytes/index.html"><b>Numbers in bytes</b></a>: šta se pri prekoračenju desi sa bitovima, za tip sa znakom i bez njega.</li><li><a href="../operator_traits/index.html"><b>Operator traits only when obvious</b></a>: drugi razlog da zbira nema: različite valute.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/book/ch03-02-data-types.html#integer-overflow" target="_blank" rel="noopener">Integer Overflow</a> iz knjige, <a href="https://doc.rust-lang.org/reference/expressions/operator-expr.html#overflow" target="_blank" rel="noopener">tačan spisak operacija koje se proveravaju</a> i <a href="https://doc.rust-lang.org/cargo/reference/profiles.html#overflow-checks" target="_blank" rel="noopener">overflow-checks</a>.</p>`],
      ],
    },
  });
})();
