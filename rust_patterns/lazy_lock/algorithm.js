// LazyLock instead of static mut: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const UB = "nedefinisano ponašanje";
  const rateOf = (rates, name) => rates.find((r) => r.name === name)?.rate;
  const reply = ({ rates }, { who, name }) => `${who}: ${name} ${rateOf(rates, name) ?? "nema"}`;
  const join = (input) => input.calls.map((c) => reply(input, c)).join(", ");
  /** Prvi poziv svake niti: oni se preklapaju. */
  const pair = ({ calls }) => { const b = calls.findIndex((c) => c.who !== calls[0].who); return b < 0 ? [0] : [0, b]; };

  // ---------- zajednički crtež ----------
  const TA = { x: 16, y: 30, w: 210, h: 84 }, TB = { x: 16, y: 168, w: 210, h: 84 }, ST = { x: 286, y: 96, w: 190, h: 88 }, H1 = { x: 550, y: 30, w: 194, h: 70 }, H2 = { x: 550, y: 182, w: 194, h: 70 };
  /**
   * `a` i `b` su [redovi, stanje] niti, `s` je [redovi, stanje] mesta RATES, `t1` i `t2` tabele na heap-u.
   * `w` su strelice: a, b (nit ka mestu), s1, s2 (mesto ka tabeli), r1 (pogled niti A pravo u prvu tabelu).
   */
  const scene = (f, input) => {
    const [i, j] = pair(input), one = input.calls[i].who, two = j == null ? null : input.calls[j].who;
    const m = [...box("a", TA, `nit ${one}`, { lines: f.a[0], state: f.a[1] }), ...box("s", ST, "static RATES", { lines: f.s[0], state: f.s[1] })];
    if (two) m.push(...box("b", TB, `nit ${two}`, { lines: f.b[0], state: f.b[1] }));
    if (f.main) m.push(...box("mn", H2, "main", { lines: f.main[0], state: f.main[1] }), ...(f.w?.m ? wire("wm", H2, ST, { state: f.w.m }) : []));
    if (f.t1) m.push(...box("t1", H1, f.t1[2] ?? "tabela", { lines: f.t1[0], state: f.t1[1] }));
    if (f.t2) m.push(...box("t2", H2, f.t2[2] ?? "tabela", { lines: f.t2[0], state: f.t2[1] }));
    const w = f.w ?? {};
    if (w.a) m.push(...wire("wa", TA, ST, { state: w.a }));
    if (w.b) m.push(...wire("wb", TB, ST, { state: w.b }));
    if (w.s1) m.push(...wire("w1", ST, H1, { state: w.s1 }));
    if (w.s2) m.push(...wire("w2", ST, H2, { state: w.s2 }));
    if (w.r1) m.push(mark.link("r1", 229, 50, 546, 50, { arrow: true, state: w.r1 }));
    m.push(label("al", 16, 280, "odgovori"));
    input.calls.forEach((c, k) => m.push(mark.cell(`o${k}`, 16 + k * 184, 290, 176, 36, f.done.includes(k) ? reply(input, c) : "", { size: 13, state: f.done.includes(k) ? "found" : "idle" })));
    return m;
  };
  const REST = [["ne radi ništa"], "idle"];
  /** Ostali pozivi, kad tabela već postoji: redom, po jedan kadar. */
  const readAll = (input, done, base, hl, say) => {
    const out = [], [i, j] = pair(input), one = input.calls[i].who;
    input.calls.forEach((c, k) => {
      if (done.includes(k)) return;
      done = [...done, k];
      const mine = [[`traži: ${c.name}`], "active"], first = c.who === one;
      out.push({ ...base, a: first ? mine : REST, b: first ? REST : mine, w: { ...base.w, [first ? "a" : "b"]: "active" }, done, hl, say: say(c, out.length) });
    });
    return [out, done, j];
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Jedna tabela za ceo program", height: 300,
    lead: "Stope poreza su tekst u programu, a za traženje treba <code>HashMap</code>. On ne može da nastane pri prevođenju, a pravljenje iznova pri svakom pitanju je uzalud. Treba da nastane tačno jednom, i da je vide sve niti.",
    article: [
      ["Šta se tačno traži", `
        <p>Funkcija <code>rate(name)</code> vraća stopu za robu, a zove se sa raznih mesta i iz raznih niti. Polje „pozivi“ se čita ovako: <code>A hleb</code> znači da nit A pita za hleb. Prvi pozivi dve niti se preklapaju; to je raspored koji se proverava na svim scenama.</p>`],
      ["Zašto ne običan static", `
        <p>Vrednost u <code>static</code> mora da se izračuna pri prevođenju. <code>HashMap</code> uzima slučajno seme, a za sadržaj memoriju sa heap-a, pa ne može:</p>
<pre><code>error[E0015]: cannot call non-const associated function
              \`&lt;HashMap&lt;…&gt; as From&lt;…&gt;&gt;::from\` in statics
  = note: consider wrapping this expression in
          \`std::sync::LazyLock::new(|| ...)\`</code></pre>`],
      ["Da li uopšte treba globalna vrednost", `
        <p>Prvo pitanje je uvek to. Ako tabela zavisi od podešavanja, ili ako test treba drugačiju, bolje ju je proslediti kao argument; zašto, piše na strani <a href="../../patterns/singleton/index.html">Singleton</a>. Ovde je tabela deo programa, ista za sve i samo se čita, pa razlog da se prosleđuje kroz svaki potpis ne postoji.</p>`],
    ],
    frames(input) {
      const { rates, calls } = input, n = rates.length, f = [{ k: 0, say: `U programu je tekst sa stopama, redova: ${code(n)}. Da bi se u njemu brzo tražilo, treba od njega napraviti tabelu.` }];
      calls.forEach((c, i) => f.push({ k: i + 1, say: `Nit ${code(c.who)} traži stopu, roba je ${code(c.name)}: ${rateOf(rates, c.name) == null ? "nema ga u tabeli" : `dobija ${code(rateOf(rates, c.name))}`}. ${i ? "Tabela je opet napravljena ispočetka, a u njoj je isto što i prošli put." : "Ako funkcija tabelu pravi sama, prvo pročita ceo tekst, pa tek onda traži."}` }));
      f.push({ k: calls.length, no: true, say: `Da tabela bude odmah u ${code("static")}, prevodilac bi morao da je napravi on. Za ${code("HashMap")} to ne može: E0015.` });
      f.push({ k: calls.length, no: true, want: true, answer: join(input), say: `Traži se isti niz odgovora uz <b>jedno</b> pravljenje. Nastaje dok program radi, pa neko mora da bude prvi. A šta ako su prva dvojica?` });
      return f;
    },
    draw(f, input) {
      const { rates, calls } = input, m = [label("h", 16, 24, "tekst u programu")];
      rates.forEach((r, i) => m.push(mark.cell(`r${i}`, 16 + i * 184, 34, 176, 34, `${r.name} ${r.rate}`, { size: 14, state: calls[f.k - 1]?.name === r.name && !f.no ? "active" : "idle" })));
      m.push(label("h2", 16, 100, "pozivi"));
      calls.forEach((c, i) => m.push(mark.cell(`c${i}`, 16 + i * 184, 110, 176, 36, i < f.k ? reply(input, c) : `${c.who}: ${c.name}`, { size: 14, state: f.want ? "found" : i === f.k - 1 && !f.no ? "active" : i < f.k ? "seen" : "idle" })));
      m.push(mark.cell("n", 16, 170, 360, 40, `pravljenja tabele: ${f.want ? 1 : f.k}`, { size: 15, state: f.want ? "found" : f.k > 1 ? "compare" : "idle" }), mark.cell("l", 384, 170, 360, 40, `pročitano redova: ${f.want ? rates.length : f.k * rates.length}`, { size: 15, state: f.want ? "found" : f.k > 1 ? "compare" : "idle" }));
      if (f.no) m.push(mark.cell("e", 16, 232, 728, 40, "static RATES: HashMap = …: E0015, ne može pri prevođenju", { size: 14, state: "compare" }));
      return m;
    },
  };

  // ---------- 1. static mut ----------
  const IF = "if RATES.is_none() {", SET = "RATES = Some(parse(TABLE));", GET = "RATES.as_ref()?.get(name).copied()";
  const mut = {
    id: "mut", tab: "1. static mut", name: "static mut", file: "static_mut", title: "Dve niti su obe prve", height: 340,
    lead: "Prazno mesto, provera pri svakom pozivu, i popunjavanje kad je prazno. Tako bi se napisalo u mnogim jezicima. Rust za to traži <code>unsafe</code>, jer između provere i upisa može da prođe druga nit.",
    pro: "Radi dok program ima jednu nit; bez ijednog tipa koji treba naučiti", con: "Čim su niti dve, jedna može da oslobodi tabelu koju druga upravo čita",
    article: [
      ["Šta unsafe ovde znači", `
        <p><code>unsafe</code> ne kaže „ovo je opasno“, nego „proverili smo ono što prevodilac ne može“. Uslov je: <code>rate</code> nikad ne zovu dve niti istovremeno. A <code>rate</code> je obična javna funkcija, i taj uslov nigde u potpisu ne piše.</p>`],
      ["Gde tačno pukne", `
        <p>Obe niti vide <code>None</code>, i obe prave tabelu. Druga dodela <code>RATES = Some(…)</code> uradi ono što svaka dodela u Rustu radi: <b>pusti staru vrednost</b>. A u nju još gleda prva nit. Od tog trenutka čita oslobođenu memoriju.</p>
        <p>Isto važi i kad do sudara ne dođe tako vidljivo. Dve niti na istom mestu, od kojih bar jedna piše, bez sinhronizacije, su po <a href="https://doc.rust-lang.org/reference/behavior-considered-undefined.html" target="_blank" rel="noopener">referenci jezika</a> nedefinisano ponašanje, ma šta program ispisao.</p>`],
      ["Šta kaže prevodilac", `
        <p>U izdanju 2024 se ovaj fajl ne prevodi bez reda <code>#[allow(static_mut_refs)]</code>. U 2021 je to upozorenje:</p>
<pre><code>warning: creating a shared reference to mutable static
  |  if RATES.is_none() {
  |     ^^^^^^^^^^^^^^^ shared reference to mutable static</code></pre>
        <p>Znak <code>&amp;</code> se u tom redu i ne vidi: napravi ga sam poziv metode. Dovoljno je da takav pogled <b>postoji</b> dok neko drugi piše, i ne mora ni da se koristi.</p>`],
      ["Zašto nema testa", `
        <p>Sudar sa slike nije pušten kao test. Program sa nedefinisanim ponašanjem može i da prođe, pa zelen test ne bi dokazao ništa. Proveren je samo rad u jednoj niti (<code>page_example</code>), a raspored na slici sledi iz redosleda redova u funkciji.</p>`],
      ["&amp;raw mut nije popravka", `
        <p>Upozorenje nestane ako se umesto pogleda uzme sirov pokazivač, <code>&amp;raw mut RATES</code>. Sudar ostaje isti, samo ga više niko ne prijavljuje. Taj oblik ima smisla kad mesto deliš sa bibliotekom u jeziku C, i sinhronizacija postoji negde drugde.</p>`],
    ],
    frames(input) {
      const { calls, rates } = input, [i, j] = pair(input), A = calls[i], B = calls[j], size = `redova: ${rates.length}`, f = [];
      f.push({ a: REST, b: REST, s: [["None"], "idle"], done: [], hl: ["static mut RATES: Option<Rates> = None;"], say: `Mesto postoji od početka programa i prazno je. Prvi koji pita treba da ga popuni.` });
      if (!B) {
        f.push({ a: [[`traži: ${A.name}`, "is_none? da"], "active"], s: [["None"], "active"], w: { a: "active" }, done: [], hl: [IF], say: `U programu je samo nit ${code(A.who)}. Mesto je prazno, pa ona pravi tabelu.` });
        const base = { s: [["Some"], "seen"], t1: [[size], "seen"], w: { s1: "seen" } };
        const [rest] = readAll(input, [], base, [GET], (c, n) => (n ? `Tabela postoji, pa se samo pročita stopa. Roba: ${code(c.name)}.` : `Tabela je upisana, i iz nje se čita stopa. Roba: ${code(c.name)}. Radi, jer niko drugi nije mogao da se umeša.`));
        f.push(...rest);
        f.push({ ...base, a: REST, s: [["Some"], "found"], done: calls.map((_, k) => k), answer: join(input), hl: ["unsafe {"], say: `Sa jednom niti je sve tačno, i svaka proba prolazi. Dodaj u pozive još jednu nit, i isti kod više nije ispravan.` });
        return f;
      }
      f.push({ a: [[`traži: ${A.name}`, "is_none? da"], "active"], b: REST, s: [["None"], "active"], w: { a: "active" }, done: [], hl: [IF], say: `Nit ${code(A.who)} pita prva. Mesto je prazno, pa počinje da pravi tabelu.` });
      f.push({ a: [[`traži: ${A.name}`, "pravi tabelu"], "seen"], b: [[`traži: ${B.name}`, "is_none? da"], "compare"], s: [["None"], "compare"], w: { b: "compare" }, done: [], hl: [IF], say: `Nit ${code(A.who)} još nije stigla do upisa, a nit ${code(B.who)} postavlja isto pitanje i dobija isti odgovor. <b>Obe su prve.</b>` });
      f.push({ a: [["ima pogled na tabelu 1"], "active"], b: [["pravi tabelu"], "seen"], s: [["Some(tabela 1)"], "seen"], t1: [[size, `napravila nit ${A.who}`], "seen", "tabela 1"], w: { s1: "seen", r1: "active" }, done: [], hl: [SET, GET], say: `Nit ${code(A.who)} upisuje svoju tabelu, uzima pogled na nju i kreće da traži svoju robu, ${code(A.name)}.` });
      f.push({ a: [["ima pogled na tabelu 1"], "compare"], b: [["upisuje tabelu 2"], "active"], s: [["Some(tabela 2)"], "active"], t1: [["oslobođeno"], "ghost", "tabela 1"], t2: [[size, `napravila nit ${B.who}`], "seen", "tabela 2"], w: { b: "active", s2: "active", r1: "compare" }, done: [], hl: [SET], say: `Nit ${code(B.who)} upisuje svoju preko nje. Dodela prvo pusti staru vrednost, pa se tabela 1 oslobađa. Nit ${code(A.who)} još gleda u nju.` });
      f.push({ a: [["čita oslobođeno"], "compare"], b: [[`traži: ${B.name}`], "seen"], s: [["Some(tabela 2)"], "seen"], t1: [["bilo šta"], "compare", "ne postoji"], t2: [[size, `napravila nit ${B.who}`], "seen", "tabela 2"], w: { s2: "seen", r1: "compare" }, done: [], answer: UB, hl: [GET], say: `Nit ${code(A.who)} čita memoriju koja više nije njena. Može da dobije pravu stopu, pogrešnu, ili da program padne. Ishod je ${code(UB)}, a pravljenja su bila dva.` });
      return f;
    },
    draw: scene,
  };

  // ---------- 2. LazyLock ----------
  const LAZY = "static RATES: LazyLock<Rates> = LazyLock::new(|| parse(TABLE));", READ = "RATES.get(name).copied()";
  const lazy = {
    id: "lazy", tab: "2. LazyLock", name: "LazyLock", file: "lazy_lock", title: "Prva nit pravi, druga čeka", height: 340, best: true,
    lead: "Uz mesto stoji i funkcija koja ga popuni. Prvi pristup je pozove, ko stigne usred toga sačeka, a svi posle vide gotovu vrednost. Bez <code>unsafe</code>, i bez ijedne provere u <code>rate</code>.",
    pro: "Jedno pravljenje ma koliko niti bilo, a koristi se kao obična vrednost", con: "Vrednost mora da se izračuna bez ičega spolja, i neuspeh pri pravljenju je trajan",
    article: [
      ["Ideja", `
        <p>Provera i popunjavanje su spojeni u jedan korak koji ne može da se prekine. To nije ništa novo: isto bi se dobilo bravom oko cele funkcije. Razlika je što se brava ovde tiče samo pravljenja, a posle toga svi čitaju uporedo.</p>`],
      ["Zašto je tačno", `
        <p>Dokumentacija za <code>LazyLock</code> kaže da pristup zaustavlja nit ako druga upravo pravi vrednost. Test <code>lazy_builds_once_and_others_wait</code> pušta osam niti odjednom na vrednost koja se pravi 20 ms: pravljenje je jedno, i svih osam dobije istu adresu.</p>
        <p>Gotova vrednost se više ne menja niti pušta, pa pogled na nju važi do kraja programa. Baš to je u prvom rešenju puklo.</p>`],
      ["Kako se koristi", `
        <p><code>LazyLock&lt;T&gt;</code> se ponaša kao pokazivač na <code>T</code>, pa <code>RATES.get(name)</code> radi odmah. Kad vrednost treba spremiti unapred, da prvi korisnik ne čeka, u <code>main</code> ide <code>LazyLock::force(&amp;RATES)</code>.</p>`],
      ["Zamke", `
        <ul><li><b>Neuspeh je trajan.</b> Ako funkcija za pravljenje izazove paniku, svaki sledeći pristup takođe puca, a ona se više ne zove (test <code>failed_build_stays_failed</code>). Zato u njoj ne čitaj fajl ili mrežu, gde drugi pokušaj ima smisla.</li>
        <li><b>Ne prima ništa spolja.</b> Funkcija ne može da ponese promenljivu iz <code>main</code>-a (E0308, <code>expected fn pointer</code>). Za to je treće rešenje.</li>
        <li><b>Samo čitanje.</b> <code>RATES.insert(…)</code> daje E0596. Za menjanje unutra ide <code>Mutex</code>, i važe pravila sa strane <a href="../lock_scope/index.html">Short lock scope</a>.</li>
        <li><b>Nikad se ne pušta.</b> <code>static</code> vrednosti ne zovu <code>drop</code> na kraju programa. Za tabelu je svejedno, a za fajl sa nezapisanim podacima nije.</li></ul>`],
      ["Kada nije ni potreban", `
        <p>Mnogo toga može da nastane pri prevođenju. <code>Mutex::new(Vec::new())</code> i <code>Mutex::new(BTreeMap::new())</code> idu u <code>static</code> bez omotača, i brojač kao <code>AtomicU64::new(0)</code>. A tabela od tri reda može da bude i običan <code>match</code>, kao u testu <code>small_table_as_match</code>.</p>`],
    ],
    frames(input) {
      const { calls, rates } = input, [i, j] = pair(input), A = calls[i], B = calls[j], size = `redova: ${rates.length}`, f = [];
      f.push({ a: REST, b: REST, s: [["prazno", "i || parse(TABLE)"], "idle"], done: [], hl: [LAZY], say: `U mestu nije samo praznina, nego i uputstvo kako se ona popunjava. Dok niko ne pita, ništa se ne pravi.` });
      f.push({ a: [[`traži: ${A.name}`, "pravi tabelu"], "active"], b: REST, s: [["pravi se"], "active"], w: { a: "active" }, done: [], hl: [READ, LAZY], say: `Nit ${code(A.who)} pristupa prva. ${code("LazyLock")} zabeleži da je pravljenje počelo i pozove funkciju.` });
      if (B) f.push({ a: [[`traži: ${A.name}`, "pravi tabelu"], "active"], b: [[`traži: ${B.name}`, "čeka"], "compare"], s: [["pravi se"], "active"], w: { a: "active", b: "compare" }, done: [], hl: [READ], say: `Usred toga stiže nit ${code(B.who)}. U prvom rešenju je ovde videla prazno mesto i počela svoju tabelu. Sada <b>čeka</b>.` });
      const base = { s: [["gotovo"], "seen"], t1: [[size, `napravila nit ${A.who}`], "seen"], w: { s1: "seen" } };
      const order = B ? [i, j] : [i];
      f.push({ ...base, a: [[`traži: ${A.name}`], "active"], b: B ? [[`traži: ${B.name}`, "čeka"], "seen"] : REST, s: [["gotovo"], "active"], w: { s1: "active", a: "active" }, done: [i], hl: ["text.lines().filter_map(row).collect()", READ], say: `Tabela je gotova i upisana. Nit ${code(A.who)} iz nje čita stopu. Od sada se u mesto više ne piše.` });
      if (B) f.push({ ...base, a: REST, b: [[`traži: ${B.name}`], "active"], w: { s1: "seen", b: "active" }, done: [i, j], hl: [READ], say: `Nit ${code(B.who)} nastavlja i dobija <b>istu</b> tabelu. Nikad nije ni znala da je čekala.` });
      const [rest] = readAll(input, order, base, [READ], (c) => `${code(c.name)}: tabela postoji, pa nema ni pravljenja ni čekanja.`);
      f.push(...rest);
      f.push({ ...base, a: REST, b: REST, s: [["gotovo"], "found"], t1: [[size, "pravljenja: 1"], "found"], done: calls.map((_, k) => k), answer: join(input), hl: ["pub fn rate(name: &str) -> Option<u32> {"], say: `Svi odgovori su tu, uz jedno pravljenje. U ${code("rate")} nema ni provere, ni ${code("unsafe")}, ni ičega što bi mogao neko da zaboravi.` });
      return f;
    },
    draw: scene,
  };

  // ---------- 3. OnceLock ----------
  const ONCE = "let rates = RATES.get().expect(\"stope još nisu učitane\");", FIND = "rates.get(name).copied()";
  const once = {
    id: "once", tab: "3. OnceLock", name: "OnceLock", file: "once_lock", title: "Kad vrednost donosi main", height: 340,
    lead: "Stope sada stižu iz fajla čije ime zna samo <code>main</code>. Mesto je prazno, bez uputstva; popuni ga onaj ko ima podatke. Posle toga je kao i <code>LazyLock</code>: jedna vrednost, samo za čitanje.",
    pro: "Vrednost može da zavisi od svega što se sazna pri pokretanju, a greška iz fajla se obradi u main", con: "Neko mora da popuni mesto pre prvog pitanja, i to prevodilac ne proverava",
    article: [
      ["Ideja", `
        <p><code>OnceLock&lt;T&gt;</code> je mesto koje može da se upiše jednom, i to kroz običnu <code>&amp;</code>. <code>set</code> vraća <code>Err</code> sa odbijenom vrednošću ako je neko bio brži. <code>get</code> vraća <code>None</code> dok je prazno.</p>`],
      ["Zašto se deli install od rate", `
        <p>Fajl može da ne postoji ili da bude pokvaren. To treba da vidi <code>main</code>, na početku, dok još može da napiše razumljivu poruku i stane. Kad bi fajl čitao prvi poziv <code>rate</code>, greška bi iskočila negde duboko u računu, u niti koja s tim nema ništa.</p>`],
      ["Zamke", `
        <ul><li><b>Red je opet važan.</b> Pitanje pre <code>install</code> izaziva paniku uz poruku „stope još nisu učitane“. To je namerno: greška je u programu, a ne u podacima. Kada tako, a kada <code>Result</code>, piše na strani <a href="../panic_or_result/index.html">Panic or Result</a>.</li>
        <li><b><code>get_or_init</code> ćutke zanemari drugu vrednost.</b> <code>get_or_init(|| parse(text))</code> sa dva različita teksta koristi onaj ko stigne prvi, i nikome to ne kaže. <code>set</code> bar vrati <code>Err</code>.</li>
        <li><b>Testovi dele isto mesto.</b> Prvi test koji popuni stope odredio ih je svima u istom procesu. Zato je ovde sve u jednom testu.</li></ul>`],
      ["Neuspeh može da se ponovi", `
        <p>Za razliku od <code>LazyLock</code>-a, <code>OnceLock</code> posle panike u <code>get_or_init</code> ostaje prazan, i sledeći poziv pokušava ponovo. Proverava test <code>once_lock_can_retry</code>.</p>`],
      ["Bolje: prosledi", `
        <p>Ako <code>main</code> već drži tabelu, prvo probaj da je daš kao <code>&amp;Rates</code> onima kojima treba. Pitanje pre učitavanja tada ne može ni da se napiše, a test pravi svoju tabelu. <code>OnceLock</code> ostaje za mesta do kojih argument ne stiže, na primer za dnevnik.</p>`],
    ],
    frames(input) {
      const { calls, rates } = input, size = `redova: ${rates.length}`, f = [], none = [["prazno"], "idle"];
      f.push({ a: REST, b: REST, s: none, main: [["čita fajl"], "active"], done: [], hl: ["static RATES: OnceLock<Rates> = OnceLock::new();"], say: `Mesto je prazno i ne zna čime da se popuni. Tekst sa stopama ima samo ${code("main")}.` });
      f.push({ a: [["pita prerano?"], "compare"], b: REST, s: [["get(): None"], "compare"], main: [["čita fajl"], "seen"], w: { a: "compare" }, done: [], hl: [ONCE], say: `Kad bi neka nit pitala već sada, dobila bi paniku sa jasnom porukom. Zato ${code("main")} niti pokreće tek kad popuni mesto.` });
      const t1 = [[size, "doneo main"], "seen"];
      f.push({ a: REST, b: REST, s: [["popunjeno"], "active"], main: [["install: true"], "active"], t1, w: { m: "active", s1: "active" }, done: [], hl: ["RATES.set(parse(text)).is_ok()"], say: `${code("install")} napravi tabelu i upiše je. Da je u fajlu bila greška, ovo je mesto gde bi se prijavila.` });
      const base = { s: [["popunjeno"], "seen"], main: [["čeka niti"], "idle"], t1, w: { s1: "seen" } };
      const [rest] = readAll(input, [], base, [FIND], (c, n) => (n ? `Nit ${code(c.who)} čita iz iste tabele. Roba: ${code(c.name)}.` : `Nit ${code(c.who)} čita stopu. Roba: ${code(c.name)}. Niko ne pravi tabelu i niko ne čeka, jer je sve gotovo pre pokretanja niti.`));
      f.push(...rest);
      f.push({ ...base, a: REST, b: REST, s: [["popunjeno"], "found"], main: [["drugi install: false"], "compare"], w: { m: "compare", s1: "seen" }, done: calls.map((_, k) => k), answer: join(input), hl: ["pub fn install(text: &str) -> bool {"], say: `Odgovori su isti. Drugi ${code("install")} ne menja ništa i vraća ${code("false")}, pa stope ne mogu da se promene usred rada, ni namerno.` });
      return f;
    },
    draw: scene,
  };

  const compare = {
    verdictTitle: "Izabrano: LazyLock",
    verdict: () => `<p>Tabela je deo programa i samo se čita, pa sve što joj treba stoji u njenom <code>static</code>-u. <code>LazyLock</code> daje isto što je <code>static mut</code> pokušao, a sudar prve dve niti u njemu ne može da se dogodi. <code>OnceLock</code> bi ovde samo dodao obavezu da se neko seti da pozove <code>install</code>.</p>
      <ul><li><b>Gde izabrano gubi:</b> čim vrednost zavisi od nečega što se sazna pri pokretanju, ili može da ne uspe. Tada je <code>OnceLock</code>, ili, još bolje, običan argument.</li>
      <li><b>I gde još:</b> kad je tabela mala i zauvek ista. Tri reda su <code>match</code>: bez stanja, bez čekanja i bez heap-a.</li>
      <li><b>Prvi korisnik plaća.</b> Pravljenje se desi usred nečijeg zahteva. Ako dugo traje, pozovi <code>LazyLock::force</code> na početku.</li>
      <li><b><code>static mut</code></b> nema slučaj u kome je ovde bolji. Ostaje za razgovor sa bibliotekama u jeziku C.</li>
      <li><b>Brzina nije merena.</b> Broj pravljenja i čekanje potvrđuju testovi.</li></ul>`,
    article: [
      ["Koji tip za koju globalnu vrednost", `
        <table><thead><tr><th>vrednost</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>poznata pri prevođenju</td><td><code>const</code> ili običan <code>static</code></td></tr>
        <tr><td>jedan broj ili zastavica koja se menja</td><td><code>static</code> sa <code>AtomicU64</code>, <code>AtomicBool</code></td></tr>
        <tr><td>prazna zbirka koja se puni</td><td><code>static</code> sa <code>Mutex&lt;Vec&lt;…&gt;&gt;</code> ili <code>Mutex&lt;BTreeMap&lt;…&gt;&gt;</code></td></tr>
        <tr><td>ista, a <code>HashMap</code></td><td><code>LazyLock&lt;Mutex&lt;HashMap&lt;…&gt;&gt;&gt;</code>, jer <code>HashMap::new</code> ne radi pri prevođenju</td></tr>
        <tr><td>računa se jednom, iz programa</td><td><code>LazyLock</code></td></tr>
        <tr><td>stiže pri pokretanju</td><td>argument, pa tek onda <code>OnceLock</code></td></tr>
        <tr><td>posebna za svaku nit</td><td><a href="../../memory/thread_local_storage/index.html"><code>thread_local!</code></a></td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>static mut</th><th>LazyLock</th><th>OnceLock</th></tr></thead><tbody>
        <tr><td>pozivi iz više niti</td><td>neispravno</td><td>bez izmene</td><td>bez izmene</td></tr>
        <tr><td>stope iz fajla</td><td>parametar koji <code>rate</code> nema</td><td>panika pri grešci je trajna</td><td>grešku vidi <code>main</code></td></tr>
        <tr><td>test sa drugim stopama</td><td>menja ih svima</td><td>ne može</td><td>samo jednom po procesu</td></tr>
        <tr><td>promena stopa dok program radi</td><td>neispravno</td><td>unutra <code>RwLock</code></td><td>unutra <code>RwLock</code></td></tr>
        <tr><td>prelazak na izdanje 2024</td><td>ne prevodi se bez <code>allow</code></td><td>bez izmene</td><td>bez izmene</td></tr></tbody></table>
        <p>Treći red je zajednička slabost svih globalnih vrednosti, i glavni razlog da se tabela prosledi.</p>`],
      ["Od kada postoji", `
        <p><code>OnceLock</code> je u standardnoj biblioteci od izdanja 1.70, a <code>LazyLock</code> od 1.80. Pre toga su isto radili paketi <code>once_cell</code> i <code>lazy_static</code>, pa se u starijem kodu sreće makro <code>lazy_static!</code>. Za jednu nit postoje <code>LazyCell</code> i <code>OnceCell</code>, i oni ne mogu u <code>static</code>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Prosleđena tabela.</b> Poredi se sa globalnom na strani <a href="../../patterns/singleton/index.html">Singleton</a>, i tamo je izabrana. Razlika je što je tamo u pitanju stanje koje se menja.</li>
        <li><b><code>Mutex&lt;Option&lt;Rates&gt;&gt;</code>.</b> Ispravno i bez novih tipova, ali se zaključava pri svakom čitanju, i kad je tabela odavno gotova.</li>
        <li><b><code>Once</code></b>, osnovni oblik koji samo pokrene funkciju jednom. Vrednost bi opet morala u <code>static mut</code>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const S = [{ x: 30, y: 90, w: 170, h: 56 }, { x: 295, y: 90, w: 170, h: 56 }, { x: 560, y: 90, w: 170, h: 56 }], P = { x: 560, y: 190, w: 170, h: 46 };
  const states = {
    label: "Stanja LazyLock-a", height: 250,
    frames: () => [
      { k: 0, say: "Na početku mesto drži funkciju. Tabele nema, i ako je niko ne zatraži, neće je ni biti." },
      { k: 1, say: "Prvi pristup prevodi mesto u stanje „pravi se“. Od više niti to uspe samo jednoj, a ostale čekaju." },
      { k: 2, say: "Kad je gotovo, stanje se više ne menja. Odavde ne vodi nijedna strelica, i zato pogled na vrednost sme da živi do kraja programa." },
      { k: 3, say: "Ako funkcija izazove paniku, i to je kraj: svaki sledeći pristup puca. <code>OnceLock</code> se u istom slučaju vraća u prazno." },
    ],
    draw({ k }) {
      const st = (i) => (k === i ? "active" : k > i ? "seen" : "idle"), m = [...box("a", S[0], "prazno", { lines: ["ima funkciju"], state: st(0) }), ...box("b", S[1], "pravi se", { lines: ["ostali čekaju"], state: st(1) }), ...box("c", S[2], "gotovo", { lines: ["samo čitanje"], state: k === 2 ? "found" : "idle" }), ...box("d", P, "neuspeh", { lines: ["trajan"], state: k === 3 ? "compare" : "idle" })];
      m.push(...wire("ab", S[0], S[1], { state: k === 1 ? "active" : "idle" }), ...wire("bc", S[1], S[2], { state: k === 2 ? "active" : "idle" }), mark.link("bd", 440, 149, 556, 206, { arrow: true, state: k === 3 ? "compare" : "idle" }));
      m.push(mark.text("t1", 247, 76, "prvi pristup", { anchor: "middle", size: 13 }), mark.text("t2", 512, 76, "vrednost", { anchor: "middle", size: 13 }), mark.text("t3", 440, 206, "panika", { anchor: "middle", size: 13 }));
      return m;
    },
  };
  const ROWS = [["da li je poznata pri prevođenju?", "const ili static"], ["da li može kao argument?", "prosledi &T"], ["da li sve piše u programu?", "LazyLock"], ["inače: stiže spolja", "OnceLock"]];
  const choose = {
    label: "Kojim redom se pita", height: 240,
    frames: () => [
      { at: 0, say: "Prvo najprostije. Broj, tekst, niz, prazan <code>Vec</code> ili <code>Mutex</code> oko njega: sve to prevodilac napravi sam." },
      { at: 1, say: "Zatim: da li globalna vrednost uopšte treba? Ako do mesta gde se koristi može argument, dobija se vidljiva zavisnost i lak test." },
      { at: 2, say: "Ako ne može, a sve što treba za račun je već u programu: <code>LazyLock</code>. Regularni izraz, tabela, spisak reči." },
      { at: 3, say: "Ostaje ono što se sazna pri pokretanju i treba svuda. <code>static mut</code> se ne pojavljuje ni na jednom koraku." },
    ],
    draw: ({ at }) => ROWS.slice(0, at + 1).flatMap(([q, a], i) => { const y = 16 + i * 54; return [mark.cell(`q${i}`, 16, y, 400, 40, q, { size: 14, state: i === at ? "active" : "seen" }), mark.cell(`a${i}`, 484, y, 260, 40, a, { size: 14, state: i === at ? "found" : "seen" }), mark.link(`l${i}`, 419, y + 20, 480, y + 20, { arrow: true, state: i === at ? "active" : "idle" })]; }),
  };

  LC.start({
    title: "LazyLock instead of static mut", group: "Concurrency", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Globalna vrednost koja se napravi jednom, pri prvoj upotrebi, i kad dve niti pitaju istovremeno. OnceLock kad stiže spolja.",
    input: {
      fields: [{ id: "rates", label: "stope", size: 34 }, { id: "calls", label: "pozivi", size: 34 }],
      presets: [
        { label: "Dve niti odjednom", values: { rates: "hleb 10, knjiga 10, lampa 20", calls: "A hleb, B lampa, A knjiga" } },
        { label: "Samo jedna nit", values: { rates: "hleb 10, knjiga 10, lampa 20", calls: "A hleb, A lampa" } },
        { label: "Roba koje nema", values: { rates: "hleb 10, lampa 20", calls: "A lampa, B sir, B hleb, A sir" } },
      ],
      parse({ rates, calls }) {
        const cut = (t) => t.split(",").map((p) => p.trim()).filter(Boolean), list = cut(rates).map((t) => {
          const hit = /^([a-zčćžšđ]{1,8})\s+(\d{1,2})$/.exec(t.toLowerCase());
          if (!hit) throw new Error(`„${t}“: treba roba do osam slova i stopa do 99, na primer „hleb 10“.`);
          return { name: hit[1], rate: Number(hit[2]) };
        });
        if (!list.length || list.length > 4) throw new Error("Za prikaz: od jedne do četiri stope, odvojene zarezom.");
        if (new Set(list.map((r) => r.name)).size !== list.length) throw new Error("Ista roba je navedena dvaput.");
        const asked = cut(calls).map((t) => {
          const hit = /^([ab])\s+([a-zčćžšđ]{1,8})$/i.exec(t);
          if (!hit) throw new Error(`„${t}“: treba nit A ili B i roba, na primer „A hleb“.`);
          return { who: hit[1].toUpperCase(), name: hit[2].toLowerCase() };
        });
        if (!asked.length || asked.length > 4) throw new Error("Za prikaz: od jednog do četiri poziva, odvojena zarezom.");
        return { rates: list, calls: asked };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), all = ["hleb", "knjiga", "lampa", "sir", "sveska"];
        return { rates: all.filter(() => rnd() < 0.6).slice(0, 4).concat("voda").slice(0, 4).map((name) => ({ name, rate: int(100) })), calls: Array.from({ length: 1 + int(4) }, () => ({ who: rnd() < 0.5 ? "A" : "B", name: all[int(5)] })) };
      },
      // static mut je neispravan čim pitaju dve niti; ostala rešenja uvek daju sve odgovore.
      valid({ rates, calls }, answer, scene) {
        if (scene.id === "mut" && new Set(calls.map((c) => c.who)).size > 1) return answer === "nedefinisano ponašanje";
        const map = new Map(rates.map((r) => [r.name, r.rate]));
        return answer === calls.map((c) => `${c.who}: ${c.name} ${map.has(c.name) ? map.get(c.name) : "nema"}`).join(", ");
      },
    },
    scenes: [task, mut, lazy, once],
    compare,
    deep: {
      title: "LazyLock instead of static mut, dublje",
      figures: { "Struktura": states, "Rešenje": choose },
      article: [
        ["Problem", `
          <p>Neke vrednosti su jedne za ceo program, a ne mogu da se izračunaju pri prevođenju: tabela, regularni izraz, spisak reči. „Napravi pri prvoj upotrebi“ zvuči kao jedna provera i jedan upis. U programu sa više niti to su dva odvojena koraka, a između njih stane još neko.</p>`],
        ["Rešenje", `
          <p>Uzmi tip koji proveru i upis radi kao jednu celinu. <code>LazyLock</code> uz to pamti i kako se vrednost pravi. Pre toga proveri da li globalna vrednost uopšte treba; figura pokazuje redosled pitanja.</p>`],
        ["Analogija", `
          <p>Prvi koji ujutru uđe u kancelariju kuva kafu za sve. Ako dvoje uđe istovremeno, pa svako vidi praznu džezvu, nastanu dve kafe, a druga ode u džezvu iz koje prvi već sipa. Natpis „kuva se“ na vratima rešava stvar: drugi vidi natpis i sačeka. A kad je kafa gotova, natpis više nikome ne treba.</p>`],
        ["Struktura", `
          <ul><li><b>Mesto</b>: <code>static RATES</code>. Postoji od početka, i ne pušta se nikad.</li>
          <li><b>Stanje</b>: prazno, pravi se, gotovo. O njemu brine <code>LazyLock</code>.</li>
          <li><b>Funkcija za pravljenje</b>: <code>|| parse(TABLE)</code>. Poziva se najviše jednom.</li>
          <li><b>Pristup</b>: <code>rate</code>, obična funkcija. Ostatak programa ne mora ni da zna da je vrednost globalna.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Vrednost je ista za ceo program i samo se čita.</li>
          <li>Za pravljenje je dovoljno ono što već piše u kodu, i ne može da propadne zbog spoljnog sveta.</li>
          <li>Koristi se duboko, i prosleđivanje bi samo opteretilo potpise.</li></ul>
          <p>Ne primenjuje se za vezu sa bazom, za podešavanja i za sve što bi test hteo da zameni.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Potraži <code>static mut</code>. Za svaki odluči po tabeli iz poređenja čime se menja.</li>
          <li><code>Option</code> u njemu je znak da se vrednost pravi kasnije: <code>LazyLock</code> ili <code>OnceLock</code>.</li>
          <li>Neka mesto bude privatno u modulu, a napolje daj funkciju. Tada kasnija zamena argumentom dira jedan fajl.</li>
          <li>Iz funkcije za pravljenje izbaci sve što može da ne uspe.</li>
          <li>Da se <code>static mut</code> ne vrati, u izdanju 2024 je dovoljno ne pisati <code>allow(static_mut_refs)</code>.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> dve prve niti daju jednu tabelu, i to ne zavisi od pažnje onoga ko piše <code>rate</code>.</li>
          <li><b>Za:</b> program koji stope ne koristi, ne plaća njihovo pravljenje.</li>
          <li><b>Za:</b> nema <code>unsafe</code>, pa nema ni uslova koji treba pamtiti.</li>
          <li><b>Protiv:</b> prvi zahtev je sporiji od ostalih, za onoliko koliko pravljenje traje.</li>
          <li><b>Protiv:</b> test ne može da podmetne druge stope.</li>
          <li><b>Protiv:</b> panika pri pravljenju se ne popravlja bez ponovnog pokretanja.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../../patterns/singleton/index.html"><b>Singleton</b></a>: da li jedan primerak uopšte treba da bude globalan.</li>
          <li><a href="../../memory/static_memory/index.html"><b>Static memory</b></a>: gde je <code>static</code>, i zašto dve niti nad običnim brojem gube izmenu.</li>
          <li><a href="../atomic_updates/index.html"><b>Atomic update instead of load and store</b></a>: ista praznina između čitanja i upisa, za jedan broj.</li>
          <li><a href="../lock_scope/index.html"><b>Short lock scope</b></a>: provera i upis pod jednom bravom, kad se vrednost menja.</li>
          <li><a href="../safe_unsafe/index.html"><b>Safe wrapper around unsafe</b></a>: šta mora da važi da bi <code>unsafe</code> smeo iza obične funkcije.</li>
          <li><a href="../../concepts/lenjo-izracunavanje.html"><b>Lazy evaluation</b></a>: ista ideja bez niti.</li><li><a href="../arc_snapshot/index.html"><b>Snapshot behind Arc</b></a>: podešavanja koja se menjaju dok program radi, a svaki zahtev vidi jednu verziju.</li><li><a href="../../memory/executable_sections/index.html"><b>What is in the executable</b></a>: gde stoji početna vrednost koju prevodilac može sam da izračuna.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/sync/struct.LazyLock.html" target="_blank" rel="noopener">LazyLock</a>, <a href="https://doc.rust-lang.org/std/sync/struct.OnceLock.html" target="_blank" rel="noopener">OnceLock</a>, <a href="https://doc.rust-lang.org/edition-guide/rust-2024/static-mut-references.html" target="_blank" rel="noopener">Disallow references to static mut</a> u vodiču za izdanja, i <a href="https://doc.rust-lang.org/reference/items/static-items.html" target="_blank" rel="noopener">Static items</a> u referenci jezika.</p>`],
      ],
    },
  });
})();
