// Additive features: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 298, RH = 66, BH = 58, top = (i) => 32 + i * RH;
  const wish = (p) => (p.keep ? "hoće: jedan kurs za sve" : "hoće: uvek svež kurs");
  /** Šta paket vidi kad pamti prvi odgovor (`keep`), a šta kad svaki put pita banku. */
  const reads = (days, keep) => ({ seen: keep ? days.map(() => days[0]) : days, asked: keep ? 1 : days.length });
  const total = (n) => `pogrešno posebno: 0, pogrešno zajedno: ${n}`;

  // ---------- zajednički crtež ----------
  // Levo su paketi i red iz njihovog Cargo.toml, u sredini prevedene kopije biblioteke, desno ono što je paket video.
  // `own[i]` je kopija prevedena samo za paket i; `all` je jedna kopija za sve.
  const board = (f, { packs, days }) => {
    const m = [label("l0", 16, 22, "paketi"), label("l1", 284, 22, "prevedena biblioteka"), label("l2", 508, 22, "šta je paket video"), label("l3", 16, 288, `kurs u banci, dan po dan: ${days.join(", ")}`)];
    packs.forEach((p, i) => {
      const y = top(i), mid = y + BH / 2, r = f.res[i], at = f.i === i;
      m.push(...box(`p${i}`, { x: 16, y, w: 212, h: BH }, p.name, { lines: [wish(p), f.ask ? f.ask[i] : ""].filter(Boolean), state: at ? "active" : "idle" }));
      if (f.own?.[i]) m.push(...box(`o${i}`, { x: 284, y, w: 176, h: BH }, "kurs", { lines: [f.own[i]], state: at ? "active" : "seen" }));
      if (f.own?.[i] || f.all) m.push(mark.link(`a${i}`, 230, mid, 281, mid, { arrow: true, state: at ? "active" : "idle" }));
      if (r) {
        m.push(...box(`r${i}`, { x: 508, y, w: 236, h: BH }, r.seen.join(" "), { lines: [`upita banci: ${r.asked}`, ...(r.bad ? [`trebalo je: ${r.want}`] : [])], state: r.bad ? "compare" : "found" }));
        if (f.own?.[i] || f.all) m.push(mark.link(`b${i}`, 462, mid, 505, mid, { arrow: true, state: at ? "active" : "idle" }));
      }
    });
    if (f.all) m.push(...box("all", { x: 284, y: top(0), w: 176, h: (packs.length - 1) * RH + BH }, "kurs", { lines: f.all, state: f.i == null ? "active" : "seen" }));
    m.push(mark.cell("note", 16, 234, 728, 34, f.note[0], { size: 14, state: f.note[1] }));
    return m;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Program radi, dok se ne sagradi zajedno sa drugim", height: H,
    lead: "Biblioteka <code>kurs</code> pita banku za kurs evra. Nekima je važno da se banka pita jednom, a drugima da kurs bude svež. Kako im to ponuditi kroz Cargo feature?",
    article: [
      ["Šta se tačno traži", `
        <p>Svaki paket čita kurs nekoliko dana zaredom, a kurs se za to vreme menja. Paket koji hoće <b>jedan kurs za sve</b> treba da vidi prvi broj svaki put, i da banku pita jednom. Paket koji hoće <b>svež kurs</b> treba da vidi svaku promenu. Broji se koliko njih je dobilo pogrešno, posebno i zajedno sagrađeno.</p>`],
      ["Šta je feature", `
        <p>Feature je prekidač koji se odlučuje <b>pre prevođenja</b>. Paket koji koristi biblioteku napiše ga u svom <code>Cargo.toml</code>, a u biblioteci <code>cfg</code> po njemu uključi ili izostavi deo koda. Kad se biblioteka prevede, prekidača više nema: ostaje samo kod koji je izabran.</p>`],
      ["Zašto postoji jedna kopija", `
        <p>Kad više paketa traži istu verziju iste biblioteke, Cargo je prevede jednom i uključi <b>uniju</b> svega što su tražili. Pravilo je opisano u <a href="https://doc.rust-lang.org/cargo/reference/features.html#feature-unification" target="_blank" rel="noopener">Feature unification</a>. Zahvaljujući njemu tip iz biblioteke je isti tip u celom programu, i može da pređe iz jednog paketa u drugi.</p>`],
    ],
    frames(input) {
      const { packs, days } = input, res = [], kinds = new Set(packs.map((p) => p.keep)).size;
      const f = [{ res, note: ["svi koriste istu biblioteku, kurs 1.0", "idle"], say: `Paketa u projektu: ${code(packs.length)}. Kurs evra se iz dana u dan menja: ${code(days.join(", "))}.` }];
      packs.forEach((p, i) => {
        res[i] = reads(days, p.keep);
        f.push({ i, res: [...res], note: [p.keep ? "prvi odgovor banke važi do kraja" : "svako čitanje je nov upit", "active"], say: p.keep ? `${code(p.name)} na celoj strani pokazuje isti kurs, pa hoće prvi broj svaki put. Banku treba pitati jednom.` : `${code(p.name)} upisuje kurs za svaki dan. Zapamćen broj bi bio pogrešan, pa mu treba upit svaki put: ${code(days.length)}.` });
      });
      f.push({ res, all: ["jedna kopija", "za sve pakete"], note: ["cargo build --workspace prevodi biblioteku jednom", "active"], say: `Kad se grade svi paketi odjednom, biblioteka se <b>ne prevodi za svakog posebno</b>. Postoji jedna kopija, i svi je dele.` });
      const answer = `kopija biblioteke: 1, različitih želja: ${kinds}`;
      f.push({ res, all: ["jedna kopija", `želja: ${kinds}`], note: [answer, kinds > 1 ? "compare" : "found"], answer, say: kinds > 1 ? `Jedna kopija, a dve suprotne želje. Šta god da je u nju upisano pri prevođenju, važiće za sve.` : `Ovde svi žele isto, pa sukoba nema. Dovoljno je da se pridruži jedan paket sa drugačijom željom.` });
      return f;
    },
    draw: board,
  };

  // ---------- tok građenja, isti za sva tri rešenja ----------
  // `ask(p)` je red u Cargo.toml, `on(list)` da li je feature uključen za te pakete, `keep(on, p)` da li paket tada pamti.
  const building = ({ word, ask, on, keep, hl, texts }) => (input) => {
    const { packs, days } = input, asks = packs.map(ask), own = [], res = [], f = [];
    const got = (p, flag) => { const k = keep(flag, p), r = reads(days, k); return { ...r, bad: k !== p.keep, want: p.keep ? 1 : days.length }; };
    f.push({ res: [], ask: asks, note: texts.first[0], hl, say: texts.first[1] });
    packs.forEach((p, i) => {
      const flag = on([p]);
      own[i] = flag ? `+ ${word}` : `bez ${word}`; res[i] = got(p, flag);
      f.push({ i, ask: asks, own: [...own], res: [...res], note: [`cargo run -p ${p.name}`, "active"], hl: texts.hlOne?.(p) ?? hl, say: `${i === 0 ? "Prvo svako za sebe. " : ""}${texts.one(p)}` });
    });
    const flag = on(packs), all = ["unija zahteva:", flag ? `+ ${word}` : `bez ${word}`];
    f.push({ ask: asks, all, res: [], note: [`cargo build --workspace: ${flag ? `${word} je uključen` : `${word} nije tražio niko`}`, "active"], hl, say: texts.union(flag, packs) });
    const now = [];
    packs.forEach((p, i) => {
      now[i] = got(p, flag);
      f.push({ i, ask: asks, all, res: [...now], note: now[i].bad ? [`${p.name} nije menjan, a radi drugačije`, "compare"] : [`${p.name}: isto kao kad je sam`, "found"], hl: texts.hlOne?.(p) ?? hl, say: now[i].bad ? texts.bad(p) : texts.good(p, flag) });
    });
    const n = now.filter((r) => r.bad).length;
    f.push({ ask: asks, all, res: now, note: [total(n), n ? "compare" : "found"], answer: total(n), hl, say: texts.last(n, packs) });
    return f;
  };

  // ---------- 1. no_cache ----------
  const negative = {
    id: "no_cache", tab: "1. no_cache", name: "Feature koji isključuje", file: "negative", title: "Jedan zahtev je ugasio pamćenje svima", height: H,
    lead: "Biblioteka podrazumevano pamti prvi odgovor. Kome pamćenje smeta, uključi feature <code>no_cache</code>.",
    pro: "Ko ne napiše ništa, dobije ono što većini treba", con: "Paket koji ništa nije tražio ostane bez pamćenja čim ga neko drugi isključi",
    article: [
      ["Zašto izgleda razumno", `
        <p>Biblioteka je uvek pamtila kurs. Neko je zamolio da se to može isključiti, i dobio reč koja tačno to znači. Test sa tim feature-om prolazi, test bez njega takođe. Oba su građena posebno.</p>`],
      ["Gde se lomi", `
        <p>Feature nema suprotnost. <code>sajt</code> ne može da napiše „i molim da niko ne uključi <code>no_cache</code>“. Njegov <code>Cargo.toml</code> ne kaže ništa, a unija ničega i <code>no_cache</code> je <code>no_cache</code>.</p>`],
      ["Zašto se teško nalazi", `
        <p>Sve se prevede i nijedna poruka se ne pojavi. Program sagrađen sa <code>-p sajt</code> je ispravan, a isti program iz <code>--workspace</code> nije, iako mu kod nije menjan. Zavisi, dakle, od komande kojom je sagrađen. Ko je uključio feature, kaže <code>cargo tree -e features -i kurs</code>.</p>`],
      ["Ne pomaže ni razdvajanje komandi", `
        <p>Građenje paketa jedan po jedan spasava samo odvojene programe. Kad jedan program koristi i <code>sajt</code> i <code>izvestaj</code> kao biblioteke, kopija je jedna u svakom slučaju. Test <code>one_program_has_one_copy</code>.</p>`],
    ],
    frames: building({
      word: "no_cache", hl: ['if cfg!(feature = "no_cache") {'],
      ask: (p) => (p.keep ? 'kurs = "1"' : 'features = ["no_cache"]'), on: (list) => list.some((p) => !p.keep), keep: (on) => !on,
      texts: {
        first: [["pamti se, osim kad je no_cache uključen", "idle"], `Ko hoće pamćenje, ne piše ništa posebno. Ko ga neće, traži ${code("no_cache")}.`],
        one: (p) => (p.keep ? `Uz ${code(p.name)} se biblioteka prevede bez feature-a. Pamti, i program je ispravan.` : `Uz ${code(p.name)} se prevede sa ${code("no_cache")}. Pita banku svaki put, i to je baš ono što treba.`),
        union: (on, packs) => (on ? `Sada svi zajedno. Cargo sabere zahteve: ${code("no_cache")} je tražio ${code(packs.find((p) => !p.keep).name)}, pa je uključen <b>u jedinoj kopiji</b>.` : `Sada svi zajedno. Niko nije tražio ${code("no_cache")}, pa je kopija ista kao malopre.`),
        bad: (p) => `${code(p.name)} sada pita banku svaki put, i ne vidi više isti broj od početka do kraja. U njegovom kodu i njegovom ${code("Cargo.toml")} nije promenjen nijedan znak.`,
        good: (p, on) => (on ? `${code(p.name)} je dobio što je tražio. O drugima ništa nije ni znao.` : `${code(p.name)} pamti kao i pre.`),
        last: (n) => (n ? `Pogrešno je paketa: ${code(n)}. Pogođeni su baš oni koji nisu tražili ništa.` : `Ovog puta niko nije oštećen, jer se želje ne sudaraju. Sledeći dodat paket to može da promeni.`),
      },
    }),
    draw: board,
  };

  // ---------- 2. cache koji menja ponašanje ----------
  const positive = {
    id: "cache", tab: "2. Podrazumevan cache", name: "Feature koji menja ponašanje", file: "positive", title: "Ime je pozitivno, a problem je isti", height: H,
    lead: "Umesto <code>no_cache</code> postoji <code>cache</code>, i podrazumevano je uključen. Kome pamćenje smeta, napiše <code>default-features = false</code>.",
    pro: "Ko hoće pamćenje, sigurno ga dobija", con: "Ko ga je odbio, dobija ga ipak, čim ga bilo ko drugi želi",
    article: [
      ["Šta je popravljeno", `
        <p>Feature sada nešto dodaje, pa unija ne može nikome da oduzme pamćenje. <code>sajt</code> i <code>kiosk</code> su mirni.</p>`],
      ["Šta je ostalo", `
        <p><code>default-features = false</code> ne znači „bez“, nego „<b>ja</b> to ne tražim“. Ako traži neko drugi, uključeno je. Podrazumevani skup nestane tek kad ga se odreknu svi. Jedan koji to zaboravi, uključi ga za sve.</p>`],
      ["Pravi uzrok", `
        <p>Nije u imenu, nego u tome što <b>isti poziv</b>, <code>rates.euro()</code>, znači jedno ili drugo zavisno od feature-a. Paket koji piše taj poziv ne može da zna koje je značenje dobio. Dokle god je tako, neko će u zajedničkom građenju dobiti tuđe ponašanje.</p>`],
      ["Kada je ovo u redu", `
        <p>Kad oba oblika daju isti rezultat, a razlikuju se samo po tome kako do njega dolaze. Na primer, feature uključi brži postupak, a brojevi ostaju isti. Tada pozivalac ne može da bude oštećen.</p>`],
    ],
    frames: building({
      word: "cache", hl: ['if cfg!(not(feature = "cache")) {'],
      ask: (p) => (p.keep ? 'kurs = "1"' : "default-features = false"), on: (list) => list.some((p) => p.keep), keep: (on) => on,
      texts: {
        first: [["cache je u podrazumevanom skupu", "idle"], `Uslov je okrenut: pamti se samo ako je ${code("cache")} uključen. Ko ne piše ništa, dobija ga kao podrazumevan.`],
        one: (p) => (p.keep ? `Uz ${code(p.name)} je uključen podrazumevani skup, dakle i ${code("cache")}. Ispravno.` : `${code(p.name)} se odrekao podrazumevanog skupa. Ostao je bez pamćenja, kako i želi.`),
        union: (on, packs) => (on ? `Unija opet: ${code("cache")} traži ${code(packs.find((p) => p.keep).name)}. ${packs.some((p) => !p.keep) ? "Tuđe odricanje ne oduzima ništa, jer u uniji nema oduzimanja." : "Ostali traže isto."}` : `Svi su se odrekli podrazumevanog skupa, pa je ${code("cache")} isključen.`),
        bad: (p) => `${code(p.name)} je izričito tražio da se ne pamti, a dobio je prvi kurs za svaki dan. Banka je pitana jednom, i zapisani brojevi su zastareli.`,
        good: (p, on) => (on ? `${code(p.name)} pamti, kao i kad je bio sam.` : `${code(p.name)} čita svež kurs, kao i kad je bio sam.`),
        last: (n) => (n ? `Pogrešno je paketa: ${code(n)}. Sada su to oni koji su pazili i napisali šta neće.` : `Niko nije oštećen, ali samo zato što svi žele isto.`),
      },
    }),
    draw: board,
  };

  // ---------- 3. feature koji samo dodaje ----------
  const NEW = "pub fn new(rates: Rates<F>) -> Self {", RAW = "(self.fetch)()", ONLY = "pub struct Cached<F> {";
  const additive = {
    id: "dodaje", tab: "3. Samo dodaje", name: "Feature dodaje tip, a kod bira", file: "additive", title: "Uključen feature ne menja ništa postojeće", height: H, best: true,
    lead: "Isti feature <code>cache</code> sada donosi nov tip, <code>Cached</code>. <code>Rates</code> radi isto, bio on uključen ili ne. Ko hoće pamćenje, napiše to u svom kodu.",
    pro: "Program radi isto, ma sa kim da se gradi", con: "Tip više, i korisnik mora sam da ga izabere",
    article: [
      ["Ideja", `
        <p>Dve odluke su bile spojene u jednu. <b>Da li taj kod uopšte postoji</b> odlučuje se pri prevođenju, za ceo program. <b>Da li ga ovaj paket koristi</b> odlučuje se u njegovom kodu. Feature sme da odgovori samo na prvo pitanje.</p>`],
      ["Zašto je tačno", `
        <p>Uključen feature samo dodaje stavke. Kod koji je radio bez njega nijednu od njih ne pominje, jer se bez njega ne bi ni preveo. Zato uz uniju prolazi i radi isto. Test <code>additive_feature_changes_nobody</code> gradi sva tri paketa posebno, pa zajedno.</p>`],
      ["Provera u jednoj rečenici", `
        <p>Za svaki <code>cfg</code> u biblioteci pitaj: <b>može li kod koji je do sada radio da primeti da je uključen?</b> Ako može, feature nije aditivan. Sumnjivi su <code>cfg(not(feature = …))</code> i funkcija koja ima dve verzije.</p>`],
      ["Čemu feature onda služi", `
        <p>Da se ne prevodi ono što nikome ne treba. Najčešće je to <b>zavisnost</b>: <code>cache = ["dep:neki_paket"]</code>. U ovom malom primeru <code>Cached</code> nema nijednu, pa bi mogao da stoji i bez feature-a. To je i prvo pitanje pre pisanja svakog novog.</p>`],
      ["Zamke", `
        <ul><li><b>Tuđ feature.</b> Kad <code>sajt</code> uključi <code>cache</code>, tip <code>Cached</code> vide i oni koji ga nisu tražili. Mogu slučajno da ga koriste, pa da puknu tek kad se grade sami. Vidi animaciju u tabu Dublje.</li>
        <li><b>Novo polje ili varijanta.</b> Javno polje u strukturi koja se pravi zagradama, ili nova varijanta <code>enum</code>-a, pokvari tuđi kod iako „samo dodaje“. Za to služi <a href="../non_exhaustive/index.html"><code>#[non_exhaustive]</code></a>.</li>
        <li><b>Nova obavezna metoda u trait-u.</b> Ko ga je već implementirao, više se ne prevodi.</li></ul>`],
    ],
    frames: building({
      word: "cache", hl: [ONLY],
      ask: (p) => (p.keep ? 'features = ["cache"]' : 'kurs = "1"'), on: (list) => list.some((p) => p.keep), keep: (_, p) => p.keep,
      texts: {
        first: [["Rates uvek pita banku, a Cached pamti", "idle"], `Biblioteka ima dva tipa. ${code("Cached")} postoji samo uz feature, a u ${code("Rates")} feature nije ni pomenut.`],
        hlOne: (p) => [p.keep ? NEW : RAW],
        one: (p) => (p.keep ? `${code(p.name)} traži feature i piše ${code("Cached::new(Rates::new(…))")}. Pamti, jer je tako napisano u <b>njegovom</b> kodu.` : `${code(p.name)} koristi ${code("Rates")}. Taj tip uvek pita banku.`),
        union: (on, packs) => (on ? `Svi zajedno: ${code("cache")} je uključen${packs.some((p) => !p.keep) ? ", i to i za one koji ga nisu tražili. Za njih to znači samo da u biblioteci postoji još jedan tip" : ""}.` : `Niko nije tražio ${code("cache")}, pa se ${code("Cached")} i ne prevodi.`),
        bad: () => "",
        good: (p, on) => (p.keep ? `${code(p.name)} i dalje koristi ${code("Cached")}, i dalje pita jednom.` : on ? `${code(p.name)} zove istu metodu kao pre. U njoj nema ničega što bi feature promenio.` : `${code(p.name)} čita svež kurs, kao i kad je bio sam.`),
        last: (_, packs) => (packs.length > 1 ? `Svako je dobio isto što i kad je građen sam. Koji paketi se grade zajedno, više nije važno.` : `Jedan paket nema sa kim da se sudari, ali bi i sa drugima radio isto.`),
      },
    }),
    draw: board,
  };

  const compare = {
    verdictTitle: "Izabrano: feature koji samo dodaje",
    verdict: () => `<p>Sva tri rešenja prolaze kad se svaki paket gradi sam, pa ih testovi samih paketa ne razlikuju. Razlika se pojavi u uniji. <code>no_cache</code> ošteti onoga ko ništa nije tražio, a podrazumevani <code>cache</code> onoga ko je tražio da ga nema. Tek kad feature ne menja postojeće pozive, unija nema šta da pokvari.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad je paket program, a ne biblioteka, i niko drugi ga ne uključuje. Tada nema unije, i feature koji menja ponašanje je običan prekidač pri građenju.</li>
      <li><b>Gde još:</b> kad je deo koji se dodaje mali i bez zavisnosti, kao ovde. Tada je najbolje da feature i ne postoji, nego da <code>Cached</code> bude uvek tu.</li>
      <li><b>Korisnik ima više posla:</b> pamćenje mora da izabere i u <code>Cargo.toml</code> i u kodu. Ko zaboravi drugo, pita banku svaki put.</li>
      <li><b>Brzina nije merena.</b> Broj upita banci je izbrojan u testu.</li></ul>`,
    article: [
      ["Tri paketa, posebno i zajedno", `
        <p>Test za svako rešenje pravi radni prostor sa paketima <code>sajt</code>, <code>kiosk</code> (jedan kurs za sve) i <code>izvestaj</code> (svež kurs), pa ga gradi pravim cargo-om:</p>
        <table><thead><tr><th>paket</th><th>sam, u sva tri</th><th>zajedno, no_cache</th><th>zajedno, podrazumevan cache</th><th>zajedno, samo dodaje</th></tr></thead><tbody>
        <tr><td><code>sajt</code></td><td>1 upit</td><td><b>3 upita</b></td><td>1 upit</td><td>1 upit</td></tr>
        <tr><td><code>kiosk</code></td><td>1 upit</td><td><b>3 upita</b></td><td>1 upit</td><td>1 upit</td></tr>
        <tr><td><code>izvestaj</code></td><td>3 upita</td><td>3 upita</td><td><b>1 upit</b></td><td>3 upita</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>no_cache</th><th>podrazumevan cache</th><th>samo dodaje</th></tr></thead><tbody>
        <tr><td>u projekat ulazi paket sa drugom željom</td><td>stari paketi promene ponašanje</td><td>nov paket ne dobije šta traži</td><td>ništa</td></tr>
        <tr><td>jedan program koristi oba paketa</td><td>ne može ispravno</td><td>ne može ispravno</td><td>radi</td></tr>
        <tr><td>isti paket negde pamti, a negde ne</td><td>ne može</td><td>ne može</td><td>dva tipa u istom kodu</td></tr>
        <tr><td>pamćenje traži nov paket kao zavisnost</td><td>povlače ga svi, i oni koji ga isključe</td><td>povlači se uz feature</td><td>povlači se uz feature</td></tr>
        <tr><td>ukloni feature</td><td colspan="3">nova velika verzija, u sva tri slučaja: <a href="https://doc.rust-lang.org/cargo/reference/semver.html#cargo-feature-remove" target="_blank" rel="noopener">SemVer Compatibility</a></td></tr></tbody></table>
        <p>U četvrtom redu, zavisnost koja nije pod feature-om prevodi se uvek. <code>no_cache</code> može da je izbaci iz koda, ali ne i iz spiska, jer zavisnost može da se veže samo za uključen feature, ne i za isključen.</p>`],
      ["Šta kaže Cargo", `
        <p>Dokumentacija to pravilo izvodi baš iz unije: uključivanje feature-a ne treba da isključuje mogućnosti, a svaka kombinacija bi trebalo da bude bezbedna. Primer koji navodi je <code>no_std</code>, umesto kog treba napisati <code>std</code>: <a href="https://doc.rust-lang.org/cargo/reference/features.html#feature-unification" target="_blank" rel="noopener">Feature unification</a>. Taj primer je odigran u tabu Dublje.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Dva feature-a koji se isključuju.</b> Ako zaista ne mogu zajedno, <code>compile_error!</code> pod <code>cfg(all(…))</code> pretvori pogrešan rezultat u poruku. Test <code>exclusive_features_stop_the_build</code>. To je i dalje lom za onoga ko nije kriv, samo glasan.</li>
        <li><b>Dva paketa umesto jednog.</b> Kad se oblici mnogo razlikuju, <code>kurs</code> i <code>kurs_cache</code> se ne mešaju ni u jednom građenju.</li>
        <li><b>Izbor kad program krene.</b> Podešavanje kao vrednost, vidi <a href="../options_default/index.html">Options struct with Default</a>. Ako kod ne vuče zavisnosti, to je često prostije od feature-a.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const row = (key, y, l, r, st, sr) => [mark.cell(`${key}l`, 16, y, 330, 40, l, { size: 14, state: st }), mark.cell(`${key}r`, 362, y, 382, 40, r, { size: 13, state: sr })];
  const borrowed = {
    label: "Tuđ feature: radi zajedno, a ne radi samo", height: 236,
    frames: () => [
      { n: 0, say: "<code>sajt</code> je tražio <code>cache</code>. <code>kiosk</code> nije, a u kodu ipak piše <code>use kurs::Cached;</code>. Neko je prepisao red i zaboravio na <code>Cargo.toml</code>." },
      { n: 1, say: "U zajedničkom građenju prolazi. Feature je uključen zbog paketa <code>sajt</code>, a kopija je ista." },
      { n: 2, say: "Kad se <code>kiosk</code> gradi sam, unija je samo njegova, dakle prazna. Tip ne postoji. Isto bi se desilo i svakome ko ga preuzme bez ostatka projekta." },
      { n: 3, say: "Poruka ipak kaže uzrok: stavka postoji, ali iza feature-a <code>cache</code>. Popravka je u <code>Cargo.toml</code>, a ne u kodu." },
      { n: 4, say: "Sada prolazi oba puta. Pouka: pored <code>--workspace</code>, svaki paket jednom proveri i sam, <code>cargo check -p ime</code>. Test <code>borrowed_feature</code>." },
    ],
    draw(f) {
      const fixed = f.n === 4, m = [label("a", 16, 24, "sajt/Cargo.toml"), label("b", 362, 24, "kiosk/Cargo.toml")];
      m.push(...row("t", 34, 'features = ["cache"]', fixed ? 'features = ["cache"]' : 'kurs = "1"', "seen", fixed ? "active" : f.n === 0 ? "compare" : "idle"));
      m.push(label("c", 16, 100, "komanda"), label("d", 362, 100, "kiosk"));
      m.push(...row("w", 110, "cargo build --workspace", f.n >= 1 ? "prolazi" : "", f.n === 1 ? "active" : f.n > 1 ? "seen" : "idle", f.n >= 1 ? "found" : "ghost"));
      m.push(...row("s", 160, "cargo build -p kiosk", f.n >= 2 ? (fixed ? "prolazi" : "E0432: unresolved import `kurs::Cached`") : "", f.n === 2 ? "active" : f.n > 2 ? "seen" : "idle", f.n >= 2 ? (fixed ? "found" : "compare") : "ghost"));
      m.push(mark.text("h", 380, 224, f.n === 3 ? "note: the item is gated behind the `cache` feature" : "", { anchor: "middle", size: 13 }));
      return m;
    },
  };
  const std = {
    label: "std umesto no_std", height: 262,
    frames: () => [
      { n: 0, say: "<code>alat</code> snima kurs u fajl, i za to mu treba <code>kurs::save</code>. <code>senzor</code> je uređaj bez operativnog sistema, pa traži oblik bez <code>std</code>." },
      { n: 1, say: "Feature se zove <code>no_std</code> i isključuje <code>save</code>. Svaki paket posebno prolazi." },
      { n: 2, say: "Zajedno: unija sadrži <code>no_std</code>, funkcije <code>save</code> nema, i <code>alat</code> ne može da se prevede. Greška je u paketu koji nije pogrešio." },
      { n: 3, say: "Okrenuto: biblioteka je uvek <code>#![no_std]</code>, a feature <code>std</code> <b>dodaje</b> <code>save</code>. Traži ga onaj kome treba." },
      { n: 4, say: "Unija sadrži <code>std</code>. <code>senzor</code> dobija funkciju koju ne zove, i dalje radi isto. Na samom uređaju se gradi bez paketa <code>alat</code>, pa tamo <code>std</code> i ne bude uključen. Test <code>std_instead_of_no_std</code>." },
    ],
    draw(f) {
      const plus = f.n >= 3, m = [label("a", 16, 24, "paket"), label("b", 150, 24, "traži"), label("c", 384, 24, "gradi se sam"), label("d", 568, 24, "gradi se sa drugim")];
      const rows = [["alat", plus ? 'features = ["std"]' : 'kurs = "1"'], ["senzor", plus ? 'kurs = "1"' : 'features = ["no_std"]']];
      rows.forEach(([name, ask], i) => {
        const y = 36 + i * 56, alone = f.n >= 1, both = f.n === 2 || f.n === 4, bad = f.n === 2 && i === 0;
        m.push(mark.cell(`n${i}`, 16, y, 120, 42, name, { size: 14, state: "seen" }), mark.cell(`k${i}`, 150, y, 220, 42, ask, { size: 13, state: [1, 3].includes(f.n) ? "active" : "idle" }));
        m.push(mark.cell(`s${i}`, 384, y, 170, 42, alone ? "prolazi" : "", { size: 13, state: alone ? "found" : "ghost" }));
        m.push(mark.cell(`w${i}`, 568, y, 176, 42, both ? (bad ? "E0425: nema save" : f.n === 2 ? "sam bi prošao" : "prolazi") : "", { size: 13, state: both ? (bad ? "compare" : f.n === 2 ? "dim" : "found") : "ghost" }));
      });
      m.push(label("e", 16, 172, "u biblioteci"), mark.cell("g", 16, 182, 728, 34, plus ? '#[cfg(feature = "std")] pub fn save(…)' : '#[cfg(not(feature = "no_std"))] pub fn save(…)', { size: 14, state: plus ? "found" : f.n ? "compare" : "idle" }));
      m.push(mark.text("u", 380, 244, f.n === 2 ? "unija: no_std" : f.n === 4 ? "unija: std" : "", { anchor: "middle", size: 14 }));
      return m;
    },
  };

  LC.start({
    title: "Additive features", group: "Modules and testing", home: "rust_patterns/index.html", strict: true,
    summary: "Cargo spaja feature-e svih paketa u jednu kopiju biblioteke, pa feature sme samo da doda nešto, a ne da isključi ili promeni.",
    input: {
      fields: [{ id: "packs", label: "paket: keš ili sveže", size: 44 }, { id: "days", label: "kurs po danima", size: 18 }],
      presets: [
        { label: "Dva keš, jedan sveže", values: { packs: "sajt: keš, kiosk: keš, izvestaj: sveže", days: "117, 118, 119" } },
        { label: "Jedan prema dva", values: { packs: "sajt: keš, izvestaj: sveže, dnevnik: sveže", days: "117, 116, 118" } },
        { label: "Svi hoće keš", values: { packs: "sajt: keš, kiosk: keš", days: "117, 118" } },
        { label: "Sam paket", values: { packs: "izvestaj: sveže", days: "117, 118, 118, 121" } },
      ],
      parse({ packs, days }) {
        const list = packs.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const m = /^([a-z][a-z0-9_]{0,9}):\s*(keš|kes|sveže|sveze)$/.exec(t);
          if (!m) throw new Error(`„${t}“: piše se ime paketa (mala slova a–z, do 10), dvotačka, pa keš ili sveže.`);
          return { name: m[1], keep: m[2].startsWith("ke") };
        });
        if (!list.length || list.length > 3) throw new Error("Za prikaz od jednog do tri paketa, odvojena zarezom.");
        if (new Set(list.map((p) => p.name)).size !== list.length || list.some((p) => p.name === "kurs")) throw new Error("Svaki paket treba da ima svoje ime, različito od imena biblioteke.");
        const nums = days.split(",").map((t) => t.trim()).filter(Boolean).map((t) => { if (!/^\d{1,3}$/.test(t)) throw new Error(`„${t}“: kurs je ceo broj do 999.`); return Number(t); });
        if (nums.length < 2 || nums.length > 4) throw new Error("Potrebna su dva do četiri dana.");
        return { packs: list, days: nums };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 3);
        return { packs: ["sajt", "kiosk", "izvestaj"].slice(0, n).map((name) => ({ name, keep: rnd() < 0.5 })), days: Array.from({ length: 2 + Math.floor(rnd() * 3) }, () => 110 + Math.floor(rnd() * 12)) };
      },
      // Ishodi prate testove koji pakete zaista grade: no_cache ošteti one koji pamte, a podrazumevani cache one koji neće.
      valid({ packs }, answer, { id }) {
        const keep = packs.filter((p) => p.keep).length, fresh = packs.length - keep;
        if (id === "zadatak") return answer === `kopija biblioteke: 1, različitih želja: ${keep && fresh ? 2 : 1}`;
        const wrong = { no_cache: fresh ? keep : 0, cache: keep ? fresh : 0, dodaje: 0 }[id];
        return answer === `pogrešno posebno: 0, pogrešno zajedno: ${wrong}`;
      },
    },
    scenes: [task, negative, positive, additive],
    compare,
    deep: {
      figures: { Struktura: borrowed, "Kako se implementira": std },
      article: [
        ["Problem", `
          <p>Feature izgleda kao podešavanje koje svaki korisnik bira za sebe, a u stvari je jedan za ceo program. Onaj ko ga piše, zamišlja jednog korisnika. Onaj ko ga uključi, ne vidi ostale. Sudar se desi u trećem projektu, kod nekoga ko je samo dodao dve zavisnosti, i tamo ga nijedan od njih ne testira.</p>`],
        ["Rešenje", `
          <p>Feature odlučuje samo šta u biblioteci <b>postoji</b>. Kako se radi, bira se u kodu, tipom, metodom ili vrednošću. Tada unija znači „postoji sve što je iko tražio“, i to nikome ne smeta.</p>`],
        ["Analogija", `
          <p>Zajednička kuhinja u zgradi. Stanari mogu da traže da se nabavi mikser ili rerna, i svaki zahtev samo dopuni kuhinju. Zahtev „bez soli u kuhinji“ je drugačiji: ispunjava se jednom, a važi i za one koji so koriste. Ko ne jede slano, treba da ne posoli svoj tanjir.</p>`],
        ["Struktura", `
          <ul><li><b>Biblioteka</b>: u delu <code>[features]</code> navodi imena, a u kodu ih pita sa <code>cfg</code>.</li>
          <li><b>Zahtev</b>: red u <code>Cargo.toml</code> svakog paketa koji je koristi.</li>
          <li><b>Unija</b>: Cargo sabere zahteve svih paketa koji se tada grade.</li>
          <li><b>Dodatak</b>: stavka koje bez feature-a nema, i koju stari kod ne pominje.</li></ul>
          <p>Unija ima i drugu stranu. Dodatak vide svi, i oni koji ga nisu tražili, pa zaboravljen zahtev ostane neprimećen:</p>`],
        ["Kad se primenjuje", `
          <ul><li>Kad deo biblioteke vuče zavisnost, sistem ili duže prevođenje, a ne treba svima.</li>
          <li>Kad biblioteka radi i bez <code>std</code>, a uz njega nudi više.</li>
          <li>Kad se podrška za tuđ paket daje po želji, na primer <code>impl</code> za njegov trait.</li>
          <li><b>Ne:</b> kad se bira između dva ponašanja. To je vrednost ili tip, ne feature.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>Ime neka kaže šta se dobija: <code>cache</code>, <code>std</code>, <code>serde</code>. Reč <code>no_</code> ili <code>disable_</code> je znak da treba okrenuti.</li>
          <li><code>#[cfg(feature = "…")]</code> stavi na cele stavke: tip, <code>impl</code>, modul. <code>cfg!</code> usred funkcije menja postojeće ponašanje.</li>
          <li>Neobaveznu zavisnost veži za feature: <code>cache = ["dep:neki_paket"]</code>, uz <code>optional = true</code>.</li>
          <li>Testove pusti bez ičega, <code>--no-default-features</code>, i sa svim, <code>--all-features</code>. Ako drugo ne prolazi, verovatno neki feature isključuje ono što drugi traži.</li>
          <li>Kad je loš feature već objavljen, dodaj nov tip pored njega, a stari ukloni u sledećoj velikoj verziji.</li></ol>
          <p>Isto na poznatom primeru, <code>std</code>:</p>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> paket koji je proveren sam, radi isto i u tuđem projektu.</li>
          <li><b>Za:</b> <code>--all-features</code> ima smisla, pa jedna provera obuhvati ceo kod.</li>
          <li><b>Protiv:</b> biblioteka ima više tipova ili metoda nego kad bi jedna menjala ponašanje.</li>
          <li><b>Protiv:</b> uklanjanje i dalje ne postoji. Kad jedna zavisnost uključi nešto veliko, ostali ne mogu da ga se oslobode.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../public_api/index.html"><b>Re-export the public API</b></a>: i imena feature-a su deo onoga što je biblioteka obećala.</li>
          <li><a href="../non_exhaustive/index.html"><b>#[non_exhaustive]</b></a>: dozvoljava da se dodaju polja i varijante, i to pod feature-om.</li>
          <li><a href="../options_default/index.html"><b>Options struct with Default</b></a>: izbor ponašanja kao vrednost, za svaki poziv posebno.</li>
          <li><a href="../newtype/index.html"><b>Newtype</b></a>: <code>Cached</code> je omotač koji istoj vrednosti daje drugo ponašanje.</li>
          <li><a href="../../patterns/decorator/index.html"><b>Decorator</b></a>: isti omotač, kad ih treba slagati jedan preko drugog.</li>
          <li><a href="../const_assert/index.html"><b>Compile-time assertions</b></a>: druga odluka koja pada pre pokretanja, ali ona greši glasno.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/cargo/reference/features.html" target="_blank" rel="noopener">Features</a>, posebno <a href="https://doc.rust-lang.org/cargo/reference/features.html#mutually-exclusive-features" target="_blank" rel="noopener">Mutually exclusive features</a>, zatim <a href="https://doc.rust-lang.org/cargo/reference/resolver.html#features" target="_blank" rel="noopener">Dependency Resolution</a> i <a href="https://doc.rust-lang.org/cargo/commands/cargo-tree.html" target="_blank" rel="noopener">cargo tree</a>.</p>`],
      ],
    },
  });
})();
