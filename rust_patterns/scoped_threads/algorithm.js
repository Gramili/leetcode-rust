// Scoped threads instead of Arc: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  /** Podela na uzastopne delove, kao `chunks(size)` u src/. */
  const plan = ({ amounts, parts }) => {
    const size = Math.ceil(amounts.length / parts), list = [];
    for (let from = 0; from < amounts.length; from += size) { const part = amounts.slice(from, from + size); list.push({ from, to: from + part.length, part, sum: sum(part) }); }
    return { size, list, last: size };
  };
  const answerOf = (total, wait, copied) => `zbir: ${total}, čekanje: ${wait} s, prepisano: ${copied}`;

  // ---------- zajednički crtež ----------
  // Gore su računi, ispod njih kopija ili podela na delove, a dole vreme: u jednoj sekundi nit sabere jedan račun.
  const X = (k) => 150 + k * 74, CW = 66, LEFT = 122;
  const billsRow = (key, y, amounts, state) => amounts.map((a, k) => mark.cell(`${key}${k}`, X(k), y, CW, 34, a, { size: 14, state: state(k) }));
  /** `f.rows` su redovi vremena: { key, name, cells: [natpis, stanje][] }. */
  const timeline = (f, top, n) => {
    const m = [label("lt", 16, top, "sekunda")];
    for (let k = 0; k < n; k++) m.push(mark.text(`h${k}`, X(k) + CW / 2, top, k + 1, { size: 13, anchor: "middle", state: f.t === k + 1 ? "active" : "idle" }));
    (f.rows ?? []).forEach((r, i) => {
      const y = top + 10 + i * 30;
      m.push(mark.cell(`n_${r.key}`, 16, y, LEFT, 26, r.name, { size: 13, state: r.state ?? "idle" }));
      r.cells.forEach(([t, state], k) => m.push(mark.cell(`${r.key}_${k}`, X(k), y, CW, 26, t, { size: 12, state })));
    });
    return m;
  };
  /** Redovi niti u trenutku t: svaki račun koji je sabran, i delimičan zbir kad je nit gotova. */
  const threadRows = (p, t) => p.list.map((c, i) => ({ key: `w${i}`, name: t >= c.part.length ? `nit ${i + 1}: ${c.sum}` : `nit ${i + 1}`, state: t >= c.part.length ? "found" : "active", cells: c.part.slice(0, t).map((a, k) => [a, k === t - 1 ? "active" : "seen"]) }));
  const reading = (p, t) => (k) => { const c = p.list.find((x) => k >= x.from && k < x.to), at = k - c.from; return t && at === t - 1 ? "active" : at < t ? "seen" : "idle"; };
  const repeat = (n, text, state) => Array.from({ length: n }, () => [text, state]);
  const running = (p, t) => p.list.filter((c) => t < c.part.length).length;
  const H = 372, TOP = 136;
  const board = (f, input) => {
    const { amounts } = input, m = [mark.cell("own", 16, 20, LEFT, 34, f.own ?? "računi", { size: 13, state: f.ownState ?? "idle" })];
    m.push(...billsRow("b", 20, amounts, f.bills ?? (() => "idle")));
    if (f.copy) m.push(mark.cell("arc", 16, 66, LEFT, 34, f.copy.name, { size: 13, state: f.copy.state }), ...billsRow("k", 66, amounts, f.copy.at));
    if (f.split) m.push(mark.cell("blk", 16, 66, LEFT, 34, f.split.name, { size: 13, state: f.split.state }), ...plan(input).list.map((c, i) => mark.cell(`d${i}`, X(c.from), 66, X(c.to - 1) + CW - X(c.from), 34, c.part.length > 1 ? `deo niti ${i + 1}` : `deo ${i + 1}`, { size: 12, state: f.split.each(c, i) })));
    m.push(...timeline(f, TOP, amounts.length));
    if (f.out) m.push(mark.cell("out", 16, 332, 728, 32, f.out[0], { size: 14, state: f.out[1] }));
    return m;
  };
  /** Rečenica o jednoj sekundi: koliko niti radi i ko je upravo završio. */
  const second = (p, t) => {
    const done = p.list.map((c, i) => [c, i]).filter(([c]) => c.part.length === t).map(([c, i]) => `nit ${i + 1} ima ${code(c.sum)}`);
    return done.length ? `Gotovo: ${done.join(", ")}.` : `Niti koje rade: ${code(running(p, t - 1))}. Svaka je sabrala još jedan račun.`;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Računi su tuđi, a posao treba podeliti", height: 332,
    lead: "Funkcija dobija <code>&amp;[u32]</code>, pogled na račune koje čuva neko drugi, i treba da vrati njihov zbir. Posao može da se podeli na više niti. Pitanje je kako će niti doći do računa.",
    article: [
      ["Šta se tačno traži", `
        <p>Potpis je <code>fn total(amounts: &amp;[u32], parts: usize) -&gt; u32</code>. Računi pripadaju pozivaocu, koji posle poziva radi sa njima dalje. Rezultat mu treba odmah, pa sme da sačeka.</p>
        <p>Podela je na uzastopne delove iste veličine, zaokružene naviše. Zato delova nekad ima manje nego što je traženo: pet računa na četiri niti daje delove od 2, 2 i 1.</p>`],
      ["Vreme na crtežu", `
        <p>Vreme je zamišljeno: jedan račun je jedna sekunda, a pokretanje niti ne traje ništa. U stvarnosti ni pokretanje niti nije besplatno, a koliko košta, ovde nije mereno. Uzmi da iza svakog računa stoji nešto duže, na primer čitanje i provera dokumenta.</p>`],
      ["Šta kaže prevodilac", `
        <p>Za <code>thread::spawn(move || amounts.iter().sum::&lt;u32&gt;())</code> poruka je E0521: <i>borrowed data escapes outside of function</i>, i ispod toga <i>argument requires that <code>'1</code> must outlive <code>'static</code></i>. Ni <code>move</code> ne pomaže: premesti se samo pogled, a računi ostaju tuđi. Šta bi se u memoriji desilo da ovo prolazi, crta strana <a href="../../memory/scoped_threads/index.html">Scoped threads</a>.</p>`],
    ],
    frames(input) {
      const { amounts } = input, n = amounts.length, p = plan(input), k = p.list.length, all = sum(amounts);
      const one = (t) => ({ key: "one", name: t === n ? `jedna: ${all}` : "jedna nit", state: t === n ? "seen" : "active", cells: amounts.slice(0, t).map((a, i) => [a, i === t - 1 ? "active" : "seen"]) });
      return [
        { rows: [], say: `Računa: ${code(n)}. Pripadaju onome ko je pozvao funkciju; ona ih samo gleda.` },
        { t: 1, rows: [one(1)], bills: (i) => (i ? "idle" : "active"), say: `Jedna nit ide redom, jedan račun u sekundi.` },
        { t: n, rows: [one(n)], own: "svi sabrani", bills: () => "seen", say: `Posle ${code(`${n} s`)} zbir je ${code(all)}.` },
        { t: p.last, rows: [one(n), ...threadRows(p, p.last)], bills: () => "seen", say: k > 1 ? `Podeljeno na delove, a ima ih ${code(k)}: gotovo za ${code(`${p.last} s`)}, koliko traje najduži deo.` : `Deo je samo jedan, pa podela ovde ništa ne ubrzava. Pitanje kako nit dolazi do računa ostaje isto.` },
        { t: p.last, rows: [one(n), ...threadRows(p, p.last)], bills: () => "compare", own: "pozajmljeni", bad: true, answer: `jedna nit: ${n} s, podeljeno: ${p.last} s`, say: `Ali funkcija ima samo pogled, a ${code("thread::spawn")} traži nešto što ne zavisi ni od čijeg okvira. Kod koji mu preda ${code("amounts")} se ne prevodi: E0521.` },
      ];
    },
    draw(f, input) {
      const m = [mark.cell("own", 16, 20, LEFT, 34, f.own ?? "računi", { size: 13, state: f.bad ? "compare" : "idle" }), ...billsRow("b", 20, input.amounts, f.bills ?? (() => "idle")), ...timeline(f, 88, input.amounts.length)];
      if (f.bad) m.push(mark.cell("err", 16, 284, 728, 34, "E0521: borrowed data escapes outside of function", { size: 14, state: "compare" }));
      return m;
    },
  };

  // ---------- 1. Arc i kopija ----------
  const JOIN = "handles.into_iter().map(|h| h.join().unwrap()).sum()";
  const copied = {
    id: "arc", tab: "1. Kopija u Arc", name: "Arc i kopija računa", file: "copied", title: "Prepiši sve, da bi nit smela da gleda", height: H,
    lead: "Ako nit ne sme da pozajmi, neka bude suvlasnik. Računi se prepišu u <code>Arc</code>, svaka nit dobije svoju ručku i granice svog dela.",
    pro: "Radi sa običnim spawn, i niti ne zavise od pozivaoca", con: "Svi računi se prepišu iako se samo čitaju, a granice delova se računaju rukom",
    article: [
      ["Zašto se ovako počinje", `
        <p>Uz E0373, srodnu grešku, prevodilac predlaže <code>move</code>. Kad <code>move</code> premesti samo pogled, sledeći pokušaj je kopija, a zatim <code>Arc</code>, da se kopija ne bi pravila za svaku nit posebno. Svaki korak je razuman, i na kraju se prevodi.</p>`],
      ["Šta to košta", `
        <ul><li><b>Prepisivanje.</b> <code>to_vec()</code> pravi drugi niz iste dužine. Ovde to nije cena podele, nego cena potpisa: računi već postoje, samo su tuđi.</li>
        <li><b>Računanje granica.</b> Isečak iz <code>Arc</code>-a je opet pogled, pa ne može u nit. Umesto njega putuju <code>from</code> i <code>to</code>, a <code>min</code> pazi na poslednji deo. Bez njega bi poslednja nit paničila čim deljenje nije tačno.</li>
        <li><b>Brojač.</b> Nije važan zbog vremena, nego zbog čitaoca: <code>Arc</code> kaže da se ne zna ko će poslednji pustiti račune. Ovde se tačno zna.</li></ul>`],
      ["Drugi izlaz: promeni potpis", `
        <p>Kopija nestaje ako funkcija primi <code>Arc&lt;Vec&lt;u32&gt;&gt;</code>. Tada je cena na strani pozivaoca: i on mora da drži <code>Arc</code>, i svako ko mu je dao račune. Osim toga kroz <code>Arc</code> se ne piše (E0596), pa posle toga ni izmena računa više nije obična. Kad je to opravdano, pokazuje treće rešenje.</p>`],
      ["Zamka", `
        <p>Nije svaki <code>Arc</code> kopija. <code>Arc::new(vec)</code> uzme postojeći <code>Vec</code> i brojeve ne dira. <code>Arc&lt;[u32]&gt;</code> napravljen od isečka ih prepiše. Obe tvrdnje proverava test <code>who_copies_the_bills</code>.</p>`],
    ],
    frames(input) {
      const { amounts } = input, n = amounts.length, p = plan(input), k = p.list.length, f = [], all = sum(amounts);
      const caller = (t) => ({ key: "c", name: "pozivalac", cells: repeat(t, "čeka", "ghost") });
      const copy = (name, state, at) => ({ name, state, at });
      f.push({ rows: [], hl: ["pub fn total(amounts: &[u32], parts: usize) -> u32 {"], say: `Funkcija dobija pogled na račune, i treba joj niti: ${code(input.parts)}.` });
      f.push({ rows: [], copy: copy("Arc: 1", "active", () => "active"), hl: ["let shared = Arc::new(amounts.to_vec());"], say: `Računi se prepišu u nov niz, i njega drži ${code("Arc")}. Prepisano računa: ${code(n)}. Nijedan se neće menjati.` });
      f.push({ t: 0, rows: [caller(0), ...threadRows(p, 0)], copy: copy(`Arc: ${k + 1}`, "active", () => "idle"), hl: ["let mine = Arc::clone(&shared);", "let to = (from + size).min(mine.len());"], say: `Svaka nit dobija svoju ručku i svoje granice: ${p.list.map((c) => code(`${c.from}..${c.to}`)).join(", ")}. Suvlasnika je sada ${code(k + 1)}.` });
      for (let t = 1; t <= p.last; t++) f.push({ t, rows: [caller(t), ...threadRows(p, t)], copy: copy(`Arc: ${running(p, t) + 1}`, "seen", reading(p, t)), hl: [t === 1 ? "let part = &mine[from..to];" : JOIN], say: `${second(p, t)} ${t === 1 ? "Niti čitaju kopiju, a pravi računi stoje iznad i niko ih ne gleda." : t === p.last ? "Kad nit završi, pusti svoju ručku." : "Pozivalac stoji u <code>join</code>."}` });
      const answer = answerOf(all, p.last, n);
      f.push({ t: p.last, rows: [caller(p.last), ...threadRows(p, p.last)], copy: copy("pušteno", "ghost", () => "ghost"), answer, out: [answer, "compare"], hl: [JOIN], say: `Zbir je tačan. Kopija je poslužila i odmah je bačena. Pozivalac je ionako čekao do kraja, pa njegovi računi nisu mogli da nestanu: kopija je štitila od nečega što se ovde ne dešava.` });
      return f;
    },
    draw: board,
  };

  // ---------- 2. scope ----------
  const S_SPAWN = ".map(|part| scope.spawn(|| part.iter().sum::<u32>()))";
  const scoped = {
    id: "scope", tab: "2. thread::scope", name: "Pozajmica u bloku scope", file: "scoped", title: "Nit gleda prave račune, jer je blok čeka", height: H, best: true,
    lead: "Blok <code>scope</code> obećava prevodiocu da nijedna njegova nit neće trajati duže od njega. Zato nit sme da dobije isečak, isti onaj koji i funkcija ima.",
    pro: "Ništa se ne prepisuje, potpis ostaje &[u32], a granice delova računa chunks", con: "Pozivalac stoji dok ne završi i najsporija nit",
    article: [
      ["Ideja", `
        <p><code>Arc</code> odgovara na pitanje „šta ako nit traje duže od podataka“. Ovde se umesto odgovora ukida pitanje: nit ne može da traje duže. Kako to obećanje radi iznutra, i kada tačno blok čeka, je na strani <a href="../../memory/scoped_threads/index.html#cekanje">Scoped threads</a>. Ovde je važno šta se time dobija u kodu.</p>`],
      ["Šta je nestalo", `
        <p>Nema <code>Arc</code>-a, nema <code>to_vec</code>, i nema <code>from</code> i <code>to</code>. <code>chunks(size)</code> daje gotove isečke, i poslednji je sam kraći. Pozivalac ne zna da unutra ima niti: potpis je isti kao za običnu petlju, pa podela može da se doda ili ukloni bez ijedne izmene van funkcije.</p>`],
      ["Zašto collect nije suvišan", `
        <p>Lanac iteratora je lenj. Bez <code>collect::&lt;Vec&lt;_&gt;&gt;()</code> bi se jedna nit pokrenula, odmah sačekala, pa tek onda pokrenula sledeća. Zbir bi bio isti, a uporednog rada ne bi bilo. Zato ovu grešku ne hvata nijedan test rezultata. Slika je u tabu Dublje, a red pokretanja proverava <code>lazy_chain_waits_after_every_spawn</code>.</p>`],
      ["I pisanje, bez brave", `
        <p>Sa <code>chunks_mut</code> svaka nit dobije svoj deo <b>za izmenu</b>:</p>
        <pre><code>thread::scope(|s| {
    for part in bills.chunks_mut(3) {
        s.spawn(|| part.iter_mut().for_each(|x| *x /= 10));
    }
});</code></pre>
        <p>Nema ni kopije, ni <code>Mutex</code>-a, ni sastavljanja delova na kraju (test <code>writing_in_place</code>). Kroz <code>Arc</code> se ne piše, pa bi za isto trebala brava oko celog niza, ili kopija dela za svaku nit. Kad niti ipak pišu na <b>isto</b> mesto, brava treba, ali <code>Arc</code> i dalje ne: dovoljan je <code>&amp;Mutex</code> (test <code>a_borrowed_mutex_is_enough</code>).</p>`],
      ["Zamke", `
        <ul><li><b>Neravnomerni delovi.</b> Blok traje koliko najduži deo. Kad jedan račun traži mnogo više posla od ostalih, podela na iste komade ostavi ostale niti bez posla.</li>
        <li><b>Panika u niti.</b> Ko pozove <code>join</code>, dobija je kao <code>Err</code>. Ko ne pozove, dobija paniku na kraju bloka. U oba slučaja se ostale niti prvo dovrše (test <code>panic_leaves_after_the_others_finish</code>).</li>
        <li><b>Zaboravljena ručka.</b> <code>mem::forget</code> nad ručkom iz bloka ne preskoči čekanje, nego ga produži zauvek. Pogledi ostaju ispravni, a program stoji. Zašto, piše uz istu sliku na strani o memoriji.</li>
        <li><b>Promenljiva napravljena u samom bloku</b> nije zaštićena, jer nestaje pre čekanja. Napravi je iznad bloka.</li></ul>`],
      ["Od koje verzije", `
        <p><code>thread::scope</code> postoji od verzije 1.63. U starijem kodu se zato sreće <code>Arc</code> i tamo gde danas ne bi trebao.</p>`],
    ],
    frames(input) {
      const { amounts } = input, p = plan(input), f = [], all = sum(amounts);
      const caller = (t) => ({ key: "c", name: "pozivalac", cells: repeat(t, "čeka", "ghost") });
      const split = (name, state, each) => ({ name, state, each });
      f.push({ rows: [], hl: ["pub fn total(amounts: &[u32], parts: usize) -> u32 {"], say: `Isti potpis i isti računi. Traženo niti: ${code(input.parts)}.` });
      f.push({ rows: [], split: split("blok scope", "active", () => "idle"), hl: ["thread::scope(|scope| {", ".chunks(size)"], say: `U bloku se računi podele na isečke, najviše po ${code(p.size)}. To su samo pogledi, a brojevi ostaju gde jesu. Prepisano računa: ${code(0)}.` });
      f.push({ t: 0, rows: [caller(0), ...threadRows(p, 0)], split: split("blok scope", "active", () => "active"), hl: [S_SPAWN, ".collect();"], say: `Svaka nit dobija svoj isečak. ${code("collect")} ih sve pokrene pre nego što se bilo koja čeka.` });
      for (let t = 1; t <= p.last; t++) f.push({ t, rows: [caller(t), ...threadRows(p, t)], split: split("blok scope", "seen", (c) => (t >= c.part.length ? "found" : "active")), bills: reading(p, t), hl: [t === 1 ? S_SPAWN : JOIN], say: `${second(p, t)} ${t === 1 ? "Čitaju <b>prave</b> račune: pozivalac stoji u bloku, pa ne može ni da ih pusti ni da ih promeni." : t === p.last ? "Blok više nema koga da čeka." : "Blok još traje."}` });
      const answer = answerOf(all, p.last, 0);
      f.push({ t: p.last, rows: [caller(p.last), ...threadRows(p, p.last)], split: split("blok gotov", "ghost", () => "ghost"), own: "računi", ownState: "found", answer, out: [answer, "found"], hl: [JOIN], say: `Isti zbir i isto čekanje, a ništa nije prepisano. Pogledi iz niti su prestali sa blokom, i pozivalac opet sme da menja svoje račune.` });
      return f;
    },
    draw: board,
  };

  // ---------- 3. pozadina ----------
  const background = {
    id: "pozadina", tab: "3. Kad Arc treba", name: "Arc i nit u pozadini", file: "background", title: "Pozivalac ne čeka, pa mora da deli", height: H,
    lead: "Zahtev je drugačiji: prozor ne sme da stoji dok se sabira. Funkcija se vraća odmah, a nit nastavlja. Sada niko ne može da obeća da će računi postojati, osim ako je i nit njihov suvlasnik.",
    pro: "Pozivalac nastavlja odmah, i sme da pusti račune dok nit još radi", con: "Arc ulazi u potpis, pa i pozivalac mora da ga ima",
    article: [
      ["Zašto scope ovde ne može", `
        <p>Blok se ne vraća dok niti rade. To mu je i svrha. Ručka iz bloka ne može ni da se iznese napolje: prevodilac to odbija uz <i>lifetime may not live long enough</i> (doktest). Pozadinski posao iz bloka zato nije teško napisati, nego nemoguće.</p>`],
      ["Šta Arc sada stvarno radi", `
        <p>Pozivalac pusti svoju ručku usred posla, jer je korisnik zatvorio prozor. Računi ostaju, jer ih drži i nit. Ko će ih osloboditi, ne zna se unapred: poslednji koji ih pusti. To je tačno pitanje za koje <code>Arc</code> postoji.</p>`],
      ["Oba zajedno", `
        <p>Unutra je opet <code>thread::scope</code>. Nit u pozadini je suvlasnik i živi koliko hoće, a svoje pomoćnike čeka, pa im daje samo isečke. <b><code>Arc</code> jednom, na granici gde se životni vekovi razilaze; pozajmica svuda ispod nje.</b></p>`],
      ["Kako računi uđu u Arc", `
        <p>Potpis prima <code>Arc&lt;Vec&lt;u32&gt;&gt;</code>, a ne pogled koji bi sam prepisao. Ko račune učita, odmah ih stavi u <code>Arc::new(vec)</code>, i brojevi se ne prepisuju. Da funkcija prima <code>&amp;[u32]</code>, kopija bi bila skrivena u njoj.</p>`],
      ["Rezultat", `
        <p>Ručka <code>JoinHandle&lt;u32&gt;</code> nosi zbir. <code>join</code> čeka ako nit nije gotova, pa ga prozor zove tek kad <code>is_finished()</code> kaže da jeste. Kad rezultata ima više, i stižu jedan po jedan, bolji je <a href="../channels/index.html">kanal</a>.</p>`],
    ],
    frames(input) {
      const { amounts } = input, p = plan(input), f = [], all = sum(amounts);
      const caller = (t) => ({ key: "c", name: "pozivalac", state: "found", cells: repeat(t, "slobodan", "found") }), helper = (t, done) => ({ key: "h", name: "pozadina", state: done ? "found" : "active", cells: repeat(t, "čeka", "ghost") });
      const split = (state, each) => ({ name: "blok scope", state, each });
      f.push({ rows: [], own: "Arc: 1", ownState: "active", hl: ["pub fn start(amounts: Arc<Vec<u32>>, parts: usize) -> JoinHandle<u32> {"], say: `Računi su od učitavanja u ${code("Arc")}-u. Vlasnik je za sada jedan, pozivalac, i ništa nije prepisano.` });
      f.push({ t: 0, rows: [caller(0), helper(0)], own: "Arc: 2", ownState: "active", hl: ["thread::spawn(move || {"], say: `U nit odlazi druga ručka. Funkcija se <b>vraća odmah</b>, a nit tek počinje.` });
      f.push({ t: 0, rows: [caller(0), helper(0), ...threadRows(p, 0)], own: "Arc: 2", split: split("active", () => "active"), hl: ["thread::scope(|scope| {", S_SPAWN], say: `Nit u pozadini ima svoj blok ${code("scope")}. Pomoćnici dobijaju isečke, bez novih ručki: brojač ostaje 2.` });
      for (let t = 1; t <= p.last; t++) f.push({ t, rows: [caller(t), helper(t), ...threadRows(p, t)], own: "Arc: 1", ownState: t === 1 ? "compare" : "idle", split: split("seen", (c) => (t >= c.part.length ? "found" : "active")), bills: reading(p, t), hl: [t === 1 ? "thread::spawn(move || {" : JOIN], say: t === 1 ? `Niti rade, a korisnik zatvori prozor: pozivalac pusti svoju ručku, i brojač pada na 1. Sa običnim pogledom bi računi sada nestali. ${p.last === 1 ? second(p, t) : ""}` : `${second(p, t)} Pozivalac za to vreme radi svoje.` });
      const answer = answerOf(all, 0, 0);
      f.push({ t: p.last, rows: [caller(p.last), helper(p.last, true), ...threadRows(p, p.last)], own: "pušteno", ownState: "ghost", bills: () => "ghost", answer, out: [answer, "found"], hl: [JOIN], say: `Zbir čeka u ručki, a račune je pustila nit u pozadini, kao poslednji vlasnik. Pozivalac nije stajao nijednu sekundu.` });
      return f;
    },
    draw: board,
  };

  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: pozajmica u bloku scope",
    verdict: () => `<p>Funkcija dobija pogled i vraća zbir, dakle pozivalac ionako čeka. Tada niti smeju da gledaju njegove račune, i <code>Arc</code> nema šta da reši. Prvo rešenje daje isti zbir, uz kopiju svih računa i ručno računanje granica.</p>
      <ul><li><b>Gde izabrano gubi:</b> čim pozivalac ne sme da čeka. Blok traje do kraja najsporije niti, i nema način da se vrati ranije. Tada je treće rešenje jedino od ova tri.</li>
      <li><b>Gde još:</b> kad se funkcija zove često. Svaki <code>spawn</code>, u bloku ili van njega, pravi novu nit sistema. Kad je poslova mnogo, vredi probati niti koje se naprave jednom.</li>
      <li><b>I kad je posao mali.</b> Zbir šest brojeva ne treba deliti. Pre podele izmeri običnu petlju nad pravim podacima.</li>
      <li><b>Brzina nije merena.</b> Sekunde na crtežu su zamišljene. Šta se prepisuje, a šta ne, potvrđuju testovi.</li></ul>`,
    article: [
      ["Kada Arc ipak treba", `
        <table><thead><tr><th>situacija</th><th>zašto scope ne može</th><th>šta uzeti</th></tr></thead><tbody>
        <tr><td>nit radi i pošto se funkcija vrati</td><td>blok bi čekao</td><td><code>thread::spawn</code> i <code>Arc</code></td></tr>
        <tr><td>stalni radnici kojima posao stiže kroz kanal</td><td>poruka nadživi onog ko je šalje</td><td>predaj vlasništvo u poruci; <code>Arc</code> ako isto treba više radnika</td></tr>
        <tr><td>zadatak u <code>tokio</code>-u</td><td><code>tokio::spawn</code> traži <code>'static</code></td><td>vlasništvo ili <code>Arc</code></td></tr>
        <tr><td>ne zna se ko će poslednji pustiti podatke</td><td>nema jednog bloka koji traje najduže</td><td><code>Arc</code></td></tr></tbody></table>
        <p>U svim ostalim slučajevima prvo probaj sa pogledom. Ako se ne prevede, poruka kaže koja promenljiva ne živi dovoljno dugo.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>kopija u Arc</th><th>scope</th><th>Arc u pozadini</th></tr></thead><tbody>
        <tr><td>umanji svaki račun na licu mesta</td><td>brava, pa vraćanje iz <code>Arc</code>-a</td><td><code>chunks_mut</code></td><td>brava; pozivalac vidi pola posla</td></tr>
        <tr><td>nit treba i kurs, sa stack-a pozivaoca</td><td>još jedna kopija ili <code>Arc</code></td><td>samo pogled</td><td>još jedno polje koje putuje</td></tr>
        <tr><td>umesto brojeva stižu dugački tekstovi</td><td>prepisuju se i tekstovi</td><td>bez izmene</td><td>bez izmene</td></tr>
        <tr><td>prikaži napredak dok traje</td><td>kanal</td><td>kanal, ali iz niti u bloku</td><td>kanal</td></tr>
        <tr><td>prekini na zahtev korisnika</td><td>zajednička oznaka</td><td>ista oznaka, ali je mora postaviti druga nit</td><td>oznaka koju postavi pozivalac</td></tr></tbody></table>`],
      ["U poznatom paketu", `
        <p>Paket <code>rayon</code> ima isti oblik: <code>rayon::scope</code> takođe ne pusti dalje dok svi zadaci ne završe, pa oni smeju da gledaju podatke koji su postojali pre bloka. Razlika je u tome što zadaci idu na niti koje već postoje, a ne na nove. Nije meren ovde.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>Arc</code> unutar bloka <code>scope</code>.</b> Prevodi se, ali je višak: obična pozajmica je dovoljna. Čest ostatak posle prelaska sa <code>spawn</code>.</li>
        <li><b>Kopija dela za svaku nit</b>, <code>part.to_vec()</code>. Ukupno se prepiše isto brojeva kao u prvom rešenju, samo bez brojača i bez granica. Dobar izbor kad niti ionako treba da menjaju svoj deo i zadrže ga.</li>
        <li><b><code>Box::leak</code></b>, da pogled postane <code>'static</code>. Radi, a memorija se više ne vraća. Prihvatljivo samo za podatke koji žive koliko i program.</li>
        <li><b>Koliko niti uzeti.</b> Pitanje za <code>available_parallelism</code>, na strani <a href="../../memory/thread_functions/index.html#podela">Thread functions</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const BAR = (a, b) => ({ x: 170 + a * 56, w: (b - a) * 56 });
  // Redovi: [ime, od, do, natpis, stanje]. Vreme ide sleva nadesno, bez jedinica.
  const SPANS = [
    { rows: [["funkcija", 0, 6, "total(amounts)", "idle"], ["pogled", 0, 6, "važi do povratka", "compare"], ["nit", 1, 10, "traje dokle hoće", "compare"]], note: "E0521: nit može da nadživi pogled", bad: true, say: "Obična nit sa pogledom: njena traka nema poznat kraj, a traka pogleda ima. Prevodilac odbija, bez obzira na to da li je negde ispod <code>join</code>." },
    { rows: [["funkcija", 0, 6, "total(amounts)", "idle"], ["kopija", 0.5, 10, "dok je drži bar jedan Arc", "active"], ["nit", 1, 10, "traje dokle hoće", "seen"]], note: "podaci se produže koliko treba", say: "<code>Arc</code> produžava <b>podatke</b>. Kopija traje dok je neko drži, pa nit može da bude koliko god duga. Pogled pozivaoca se više ne koristi." },
    { rows: [["funkcija", 0, 6, "total(amounts)", "idle"], ["pogled", 0, 6, "važi do povratka", "active"], ["blok", 0.5, 5.5, "thread::scope", "active"], ["nit", 1, 5, "staje u blok", "found"]], note: "nit je skraćena na dužinu bloka", say: "<code>scope</code> ograničava <b>nit</b>. Njena traka je unutar trake bloka, a blok unutar funkcije. Pogled je duži od svega toga, i nema šta da se produžava." },
    { rows: [["funkcija", 0, 9.5, "stoji dok najduža nit ne završi", "compare"], ["pogled", 0, 9.5, "važi do povratka", "active"], ["blok", 0.5, 9, "thread::scope", "active"], ["nit", 1, 3, "kratka", "found"], ["nit 2", 1, 8.5, "spora", "compare"]], note: "najsporija nit određuje kada se funkcija vraća", say: "Cena istog obećanja: ako je jedna nit spora, produže se i blok i funkcija. Kad to ne sme, treba prethodni način, sa <code>Arc</code>-om." },
  ];
  const spans = {
    label: "Ko koga mora da nadživi", height: 292,
    frames: () => SPANS,
    draw(f) {
      const m = [label("l0", 16, 24, "ko"), label("l1", 170, 24, "koliko traje, sleva nadesno")];
      f.rows.forEach(([name, a, b, t, state], i) => { const y = 36 + i * 42, s = BAR(a, b); m.push(mark.cell(`n${i}`, 16, y, 130, 34, name, { size: 14 }), mark.cell(`s${i}`, s.x, y, s.w, 34, t, { size: 12, state })); });
      m.push(mark.cell("note", 16, 250, 728, 32, f.note, { size: 14, state: f.bad ? "compare" : "found" }));
      return m;
    },
  };
  // Dva lanca, isti posao: tri niti po dve jedinice vremena.
  const lazy = {
    label: "Isti lanac, sa collect i bez njega", height: 316,
    frames: () => [
      { a: 0, b: 0, say: "Dva zapisa razlikuju se u jednom pozivu. U oba se od tri dela prave niti, pa se zbirovi saberu." },
      { a: 1, b: 0, say: "Sa <code>collect</code>: prvo se pokrenu <b>sve tri</b>, jer <code>collect</code> mora da napuni ceo <code>Vec</code> ručki." },
      { a: 2, b: 0, say: "Tek tada se zove <code>join</code>. Čeka se koliko traje najduža." },
      { a: 2, b: 1, say: "Bez <code>collect</code>: <code>sum</code> traži prvi zbir, pa lanac pokrene prvu nit i <b>odmah</b> je čeka. Druga još ne postoji." },
      { a: 2, b: 2, say: "Tek kad je prvi zbir stigao, traži se drugi. Pokreće se druga nit, i opet čeka." },
      { a: 2, b: 3, say: "I tako do kraja. Tri niti su napravljene, a nikad nisu radile dve odjednom. Zbir je isti, pa ga nijedan test rezultata ne razlikuje." },
    ],
    draw(f) {
      const m = [], T = (k) => 250 + k * 82;
      m.push(mark.text("ta", 16, 26, ".map(spawn).collect::<Vec<_>>().into_iter().map(join).sum()", { size: 13, state: f.b ? "dim" : "idle" }));
      m.push(mark.text("tb", 16, 176, ".map(spawn).map(join).sum()", { size: 13 }));
      [0, 1, 2].forEach((i) => {
        const ya = 40 + i * 36, yb = 190 + i * 36, done = f.a > 1;
        m.push(mark.cell(`a${i}`, 16, ya, 200, 28, f.a ? (done ? `spawn ${i}, join ${i}` : `spawn ${i}`) : "još nije pokrenuta", { size: 13, state: f.a ? (done ? "found" : "active") : "idle" }));
        if (f.a) m.push(mark.cell(`at${i}`, T(0), ya, done ? 2 * 82 : 40, 28, done ? "radi" : "", { size: 12, state: done ? "found" : "active" }));
        const on = f.b > i;
        m.push(mark.cell(`b${i}`, 16, yb, 200, 28, on ? `spawn ${i}, join ${i}` : "još nije pokrenuta", { size: 13, state: on ? "compare" : "idle" }));
        if (on) m.push(mark.cell(`bt${i}`, T(2 * i), yb, 2 * 82, 28, "radi", { size: 12, state: "compare" }));
      });
      return m;
    },
  };

  LC.start({
    title: "Scoped threads instead of Arc", group: "Concurrency", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Kad se posao podeli na niti i sačeka u istoj funkciji, dovoljna je pozajmica; Arc treba tek kad nit nadživi poziv.",
    input: {
      fields: [{ id: "amounts", label: "računi", size: 32 }, { id: "parts", label: "niti", size: 3 }],
      presets: [
        { label: "Šest računa, dve niti", values: { amounts: "40, 10, 70, 20, 90, 30", parts: "2" } },
        { label: "Tri niti", values: { amounts: "40, 10, 70, 20, 90, 30", parts: "3" } },
        { label: "Poslednji deo je kraći", values: { amounts: "15, 25, 35, 45, 55", parts: "2" } },
        { label: "Manje delova od traženog", values: { amounts: "15, 25, 35, 45, 55", parts: "4" } },
        { label: "Jedna nit", values: { amounts: "12, 8, 30", parts: "1" } },
      ],
      parse({ amounts, parts }) {
        const list = amounts.split(",").map((t) => t.trim()).filter(Boolean);
        if (!list.length || list.length > 8) throw new Error("Za prikaz od jednog do osam računa, odvojenih zarezom.");
        for (const t of list) if (!/^\d{1,3}$/.test(t)) throw new Error(`„${t}“: iznos je ceo broj od 0 do 999.`);
        if (!/^\s*[1-4]\s*$/.test(parts)) throw new Error("Niti može da bude od 1 do 4.");
        return { amounts: list.map(Number), parts: Number(parts) };
      },
      random: (rnd) => ({ amounts: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => Math.floor(rnd() * 1000)), parts: 1 + Math.floor(rnd() * 4) }),
      // Bez scena: najduži deo je količnik zaokružen naviše.
      valid({ amounts, parts }, answer, { id }) {
        let total = 0, longest = 0;
        for (const a of amounts) total += a;
        while (longest * parts < amounts.length) longest++;
        if (id === "zadatak") return answer === `jedna nit: ${amounts.length} s, podeljeno: ${longest} s`;
        const [wait, copies] = { arc: [longest, amounts.length], scope: [longest, 0], pozadina: [0, 0] }[id];
        return answer === `zbir: ${total}, čekanje: ${wait} s, prepisano: ${copies}`;
      },
    },
    scenes: [task, copied, scoped, background],
    compare,
    deep: {
      figures: { Struktura: spans, "Kako se implementira": lazy },
      article: [
        ["Problem", `
          <p><code>thread::spawn</code> prima samo ono što ne zavisi ni od čijeg okvira, jer ne zna koliko će nit trajati. Funkcija koja ima samo pogled zato mora da pravi kopiju, ili da traži <code>Arc</code> od pozivaoca. <code>Arc</code> se tako širi naviše kroz program, iako nit traje kraće od svega toga.</p>`],
        ["Rešenje", `
          <p>Ako se niti čekaju u istoj funkciji u kojoj su pokrenute, to se kaže oblikom koda: blokom <code>thread::scope</code>. Prevodilac tada zna gornju granicu trajanja niti, i pušta poglede. <code>Arc</code> ostaje za slučaj kad takve granice nema.</p>`],
        ["Analogija", `
          <p>Dokumenta u čitaonici i dokumenta kući. Ko čita u čitaonici dobija original, jer se ona ne zatvara dok i poslednji čitalac ne izađe. Ko hoće da ih odnese i vrati kad stigne, mora da dobije svoj primerak.</p>`],
        ["Struktura", `
          <p>Pravilo je jedno: podaci moraju da traju bar koliko i nit. <code>Arc</code> ga ispuni produžavanjem podataka, a <code>scope</code> ograničavanjem niti.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Podaci već postoje, a posao se deli na nekoliko većih delova.</li>
          <li>Rezultat treba istoj funkciji, pre nego što se vrati.</li>
          <li>Niti treba da pišu u različite delove istog niza.</li>
          <li><b>Ne:</b> server, pozadinski posao, stalni radnici, i sve što mora da odgovori pre nego što posao završi.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>Sve što niti gledaju napravi <b>pre</b> bloka.</li>
          <li>Podeli podatke sa <code>chunks</code>, a za izmenu sa <code>chunks_mut</code>. Veličina dela mora da bude bar 1, inače <code>chunks</code> paniči; otud <code>.max(1)</code>.</li>
          <li>Pokreni sve niti i skupi ručke u <code>Vec</code>.</li>
          <li>Tek onda zovi <code>join</code>, redom. Ako rezultat ne treba, ručke se mogu baciti: blok svejedno čeka.</li>
          <li>Kad nit treba i nešto po vrednosti, na primer broj iz petlje, dodaj <code>move</code>, a za ono što se samo gleda unapred napravi pogled: <code>let done = &amp;done;</code>.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> potpis ostaje <code>&amp;[T]</code>, pa pozivalac ne zna i ne plaća što unutra ima niti.</li>
          <li><b>Za:</b> nijedna nit ne može da ostane zaboravljena posle povratka.</li>
          <li><b>Za:</b> pisanje u razdvojene delove bez brave.</li>
          <li><b>Protiv:</b> funkcija stoji do kraja najsporije niti.</li>
          <li><b>Protiv:</b> svaki poziv pravi nove niti.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../../memory/scoped_threads/index.html"><b>Scoped threads</b></a>: isti blok u memoriji: ko broji niti, i zašto se čeka i pri panici.</li>
          <li><a href="../../memory/threads/index.html"><b>Threads and Arc</b></a>: predaja, deljenje i pozajmica, jedno pored drugog.</li>
          <li><a href="../channels/index.html"><b>Channels instead of shared state</b></a>: kad rezultati treba da stižu jedan po jedan.</li>
          <li><a href="../graceful_shutdown/index.html"><b>Graceful shutdown</b></a>: kako se završe niti koje traju duže od jednog poziva.</li>
          <li><a href="../scoped_access/index.html"><b>Closure scope instead of returned guard</b></a>: isti oblik za sopstveni tip, i zašto čekanje nije povereno čuvaru.</li>
          <li><a href="../lock_scope/index.html"><b>Short lock scope</b></a>: kad niti ipak pišu na isto mesto.</li>
          <li><a href="../borrow_not_clone/index.html"><b>Borrow instead of clone</b></a>: isto pravilo bez niti.</li><li><a href="../local_then_merge/index.html"><b>Local results, then merge</b></a>: šta nit treba da vrati kad se traži više od zbira, i zašto se spajaju brojevi, a ne odgovori.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/thread/fn.scope.html" target="_blank" rel="noopener">thread::scope</a>, <a href="https://doc.rust-lang.org/std/thread/fn.spawn.html" target="_blank" rel="noopener">thread::spawn</a>, <a href="https://doc.rust-lang.org/std/sync/struct.Arc.html" target="_blank" rel="noopener">Arc</a>, <a href="https://doc.rust-lang.org/error_codes/E0521.html" target="_blank" rel="noopener">E0521</a>, <a href="https://docs.rs/tokio/latest/tokio/task/fn.spawn.html" target="_blank" rel="noopener">tokio::spawn</a> i <a href="https://docs.rs/rayon/latest/rayon/fn.scope.html" target="_blank" rel="noopener">rayon::scope</a>.</p>`],
      ],
    },
  });
})();
