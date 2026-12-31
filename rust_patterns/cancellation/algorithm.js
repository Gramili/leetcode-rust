// Cooperative cancellation: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 316, EACH = 10;
  const answerOf = (late, whole, kind) => `strana posle prekida: ${late}, celih prodavnica: ${whole}, izveštaj: ${kind}`;

  /** Sve strane redom, sa prodavnicom kojoj pripadaju. `n` je mesto od 1, `page` redni broj u prodavnici. */
  const plan = ({ stores, stop }) => {
    const pages = [];
    stores.forEach((s, i) => { for (let page = 1; page <= s.pages; page++) pages.push({ n: pages.length + 1, page, name: s.name, i, last: page === s.pages }); });
    const total = pages.length, hit = stop <= total, cur = pages[stop - 1];
    return { stores, stop, pages, total, hit, cur, endOf: (i) => pages.filter((p) => p.i <= i).length };
  };
  const rowsAt = (p, read) => p.stores.filter((_, i) => p.endOf(i) <= read).map((s) => ({ name: s.name, sum: s.pages * EACH }));
  const names = (list) => list.map((s) => code(s.name)).join(", ");

  // ---------- zajednički crtež ----------
  // Gore strane redom, ispod njih provere i prekid; zatim ko šta radi, pa izveštaj.
  const board = (f, input) => {
    const p = plan(input), w = Math.min(56, (728 - (p.stores.length - 1) * 10) / p.total), m = [], at = [];
    let x = 16;
    p.pages.forEach((g) => {
      if (g.page === 1) { if (g.i) x += 10; m.push(label(`s${g.i}`, x, 20, g.name)); }
      at[g.n] = x;
      const late = f.flag && g.n > p.stop && g.n <= f.read;
      m.push(mark.cell(`p${g.n}`, x, 28, w - 4, 34, g.page, { size: 14, state: g.n <= f.read ? (late ? "compare" : g.n === f.read && !f.end ? "active" : "seen") : f.end ? "ghost" : "idle" }));
      if (f.checks?.includes(g.n)) m.push(mark.text(`c${g.n}`, x + 4, 80, "?", { size: 13, cls: "strong" }));
      x += w;
    });
    if (f.flag) {
      if (p.stop) { const c = at[p.stop] + (w - 4) / 2; m.push(mark.link("stop", c, 106, c, 66, { arrow: true, state: "compare" }), mark.text("stopt", Math.max(42, Math.min(718, c)), 120, "prekid", { anchor: "middle", size: 13 })); } else m.push(mark.text("stopt", 16, 120, "prekid pre početka", { size: 13 }));
    }
    [[16, 170, f.flagText], [190, 270, f.worker], [464, 280, f.user]].forEach(([cx, cw, c], i) => { if (c) m.push(mark.cell(`w${i}`, cx, 136, cw, 30, c[0], { size: 13, state: c[1] })); });
    if (f.rows) {
      m.push(label("rl", 16, 196, "izveštaj"));
      [...f.rows.map((r) => [`${r.name}: ${r.sum}`, r.gone ? "ghost" : f.rowState ?? "seen", r.name]), ...(f.half ? [[`${f.half.name}: ${f.half.sum}, nije ceo`, f.halfState ?? "ghost", f.half.name]] : [])].forEach(([t, state, key], i) => m.push(mark.cell(`r${key}`, 16 + i * 146, 204, 140, 32, t, { size: 13, state })));
    }
    if (f.out) m.push(mark.cell("out", 16, 262, 728, 36, f.out[0], { size: 14, state: f.out[1] }));
    return m;
  };
  const FLAG = { none: ["oznake nema", "idle"], down: ["stop: false", "idle"], up: ["stop: true", "compare"] };
  const USER = { waits: ["korisnik čeka", "idle"], left: ["korisnik je kliknuo Prekini", "compare"] };
  const reading = (g) => [`radnik čita ${g.name}, strana ${g.page}`, "active"];

  /** Kadrovi do prekida su svuda isti: strana po strana. `checksTo(n)` daje mesta provere do strane n. */
  const before = (p, { flag, checksTo, hl, first }) => {
    const f = [];
    p.pages.filter((g) => g.n <= p.stop).forEach((g) => {
      const now = p.hit && g.n === p.stop, half = g.last ? null : { name: g.name, sum: g.page * EACH };
      f.push({
        read: g.n, flag: now, checks: checksTo?.(g.n), flagText: flag ? FLAG[now ? "up" : "down"] : FLAG.none, worker: reading(g), user: now ? USER.left : USER.waits, rows: rowsAt(p, g.n), half, hl,
        say: now ? `Dok se čita ${code(g.name)}, strana ${code(g.page)}, korisnik klikne Prekini. ${flag ? `Druga nit upiše ${code("true")} u oznaku, i to je sve što ona može. Radnik je usred čitanja.` : "Prozor se zatvori, ali radniku to niko ne javlja, niti ima kako."}` : g.n === 1 ? first : `${code(g.name)}, strana ${code(g.page)}.${g.last ? ` Prodavnica je gotova: ${code((g.page) * EACH)}.` : ""}`,
      });
    });
    return f;
  };
  const checksPage = (n) => Array.from({ length: n }, (_, i) => i + 1);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Korisnik odustane, a posao traje", height: H,
    lead: "Izveštaj čita račune prodavnicu po prodavnicu, stranu po stranu. Traje dugo, pa radi u posebnoj niti. Na pola posla korisnik klikne Prekini.",
    article: [
      ["Šta se tačno traži", `
        <p>Unos <code>b 4</code> je prodavnica <code>b</code> sa četiri strane. Broj u polju „prekid“ kaže <b>tokom koje strane</b> stiže klik, brojano od početka; nula je pre početka. Traži se troje:</p>
        <ul><li><b>Radnik stane ubrzo posle prekida.</b> Strane koje pročita posle toga niko neće videti.</li>
        <li><b>Broj u izveštaju je uvek ceo.</b> Pola prodavnice ne sme da izgleda kao cela.</li>
        <li><b>Zna se da je izveštaj nepotpun.</b></li></ul>`],
      ["Kako čitati crtež", `
        <p>Svako polje gore je jedna strana, i sve su jednako dugačke. Radi jednostavnosti svaka donosi 10. Znak <b>?</b> ispod strane je mesto na kom radnik pre čitanja pogleda oznaku. Strane pročitane posle prekida su obojene kao upozorenje.</p>`],
      ["Zašto se nit ne može ugasiti spolja", `
        <p>Standardna biblioteka to ne nudi. <code>JoinHandle</code> ume da sačeka nit i da kaže da li je gotova, a da je zaustavi ne ume. I dobro je što je tako: nit bi mogla da drži bravu ili da je usred upisa, a njen <code>drop</code> se ne bi izvršio. Zato prekid mora da bude <b>dogovor</b>: jedan zamoli, a drugi u pravom trenutku stane.</p>`],
      ["Prekid nije gašenje", `
        <p>Na strani <a href="../graceful_shutdown/index.html">Graceful shutdown</a> se program gasi, a poslovi u redu su i dalje potrebni, pa se dovrše ili vrate. Ovde rezultat više <b>nije potreban</b>. Zato se ne čeka kraj ni započetog posla.</p>`],
    ],
    frames(input) {
      const p = plan(input), left = p.hit ? p.total - p.stop : 0;
      const base = { user: USER.waits, rows: [] }, f = [{ read: 0, ...base, say: `Prodavnica: ${code(p.stores.length)}, strana ukupno: ${code(p.total)}. Radnik ide redom.` }];
      f.push({ read: 0, ...base, worker: ["radnik kreće", "active"], say: "Radnik je posebna nit. Korisnik za to vreme gleda prozor sa dugmetom Prekini." });
      p.stores.forEach((s, i) => { const e = p.endOf(i); if (!p.hit || e < p.stop) f.push({ read: e, ...base, worker: [`radnik: ${s.name} je gotova`, "active"], rows: rowsAt(p, e), say: `${code(s.name)} je sabrana: ${code(s.pages * EACH)}.` }); });
      if (p.hit) {
        const g = p.cur, half = g && !g.last ? { name: g.name, sum: g.page * EACH } : null;
        f.push({ read: p.stop, flag: true, user: USER.left, worker: g ? reading(g) : ["radnik tek treba da počne", "idle"], rows: rowsAt(p, p.stop), half, say: g ? `Tokom strane ${code(g.page)} prodavnice ${code(g.name)} korisnik klikne Prekini. ${half ? `Do sada je iz nje sabrano ${code(half.sum)}, a to nije njen zbir.` : "Prodavnica je ovom stranom upravo završena."}` : "Korisnik klikne Prekini pre nego što je išta pročitano." });
      }
      const answer = `strana koje više nikome ne trebaju: ${left}`;
      f.push({ read: p.stop > p.total ? p.total : p.stop, end: true, flag: p.hit, user: p.hit ? USER.left : USER.waits, worker: ["šta sada?", "active"], rows: rowsAt(p, Math.min(p.stop, p.total)), half: p.hit && p.cur && !p.cur.last ? { name: p.cur.name, sum: p.cur.page * EACH } : null, halfState: "compare", answer, out: [answer, left ? "compare" : "found"], say: !p.hit ? "Prekid nije ni stigao: posao je bio gotov pre njega. I to je slučaj koji mora da radi." : left ? `Preostalo je strana: ${code(left)}. Pitanja su dva: kada će radnik primetiti, i šta će vratiti od onoga što već ima.` : "Prekid je stigao tokom poslednje strane. Uštedeti se nema šta, a izveštaj je ceo." });
      return f;
    },
    draw: board,
  };

  // ---------- 1. bez provere ----------
  const noCheck = {
    id: "bez", tab: "1. Bez provere", name: "Rezultat se samo baci", file: "no_check", title: "Prozor je zatvoren, a radnik radi", height: H,
    lead: "Najjednostavnije: program prestane da čeka rezultat. Korisniku izgleda kao prekid. Radnik ne zna ništa o tome, i čita do poslednje strane.",
    pro: "U poslu nema nijednog reda o prekidu, i izveštaj je uvek ceo", con: "Posao koji nikome ne treba troši procesor, disk i bazu do kraja",
    article: [
      ["Šta se ovde stvarno prekine", `
        <p>Samo čekanje. Kad se <code>JoinHandle</code> pusti, nit ostaje odvojena i radi dalje; to piše i u njegovoj <a href="https://doc.rust-lang.org/std/thread/struct.JoinHandle.html" target="_blank" rel="noopener">dokumentaciji</a>. Isto je kad se pusti primalac kanala: radnik to sazna tek kad pokuša da pošalje rezultat, dakle kad je sve već urađeno.</p>`],
      ["Zašto se ne vidi odmah", `
        <p>Prozor se zatvori i sve deluje u redu. Vidi se tek kad korisnik klikne Prekini pa opet Napravi, nekoliko puta zaredom. Tada uporedo radi nekoliko izveštaja, od kojih treba samo poslednji, i svi čitaju istu bazu.</p>`],
      ["Kada je dovoljno", `
        <p>Kad je posao kratak, ili kad rezultat ide u keš, pa će ga sledeći zahtev iskoristiti. Tada bi prekid bacio nešto što vredi.</p>`],
      ["Isto i u asinhronom kodu", `
        <p>Obična funkcija puštena sa <code>spawn_blocking</code> u paketu tokio se takođe ne može prekinuti spolja: <a href="https://docs.rs/tokio/latest/tokio/task/fn.spawn_blocking.html" target="_blank" rel="noopener">dokumentacija</a> kaže da <code>abort</code> na nju ne utiče kad jednom krene. I tamo posao mora sam da pita.</p>`],
    ],
    frames(input) {
      const p = plan(input), READ = "sum += read(name, page);", f = [{ read: 0, flag: p.stop === 0, flagText: FLAG.none, worker: ["radnik kreće", "active"], user: p.stop ? USER.waits : USER.left, rows: [], hl: ["mut read: impl FnMut(&str, u32) -> u32,"], say: `Funkcija dobija prodavnice i način da pročita stranu. Prekid se u potpisu ne pominje.${p.stop ? "" : " Korisnik je već odustao, a ona to ne zna."}` }];
      f.push(...before(p, { flag: false, hl: [READ], first: "Prva strana. Čitanje je spor deo posla." }));
      if (p.hit) p.stores.forEach((s, i) => { const e = p.endOf(i); if (e > p.stop) f.push({ read: e, flag: true, flagText: FLAG.none, worker: [`radnik: ${s.name} je gotova`, "active"], user: USER.left, rows: rowsAt(p, e), hl: ["rows.push((name, sum));"], say: `Radnik je završio ${code(s.name)}. Strana pročitanih posle prekida: ${code(e - p.stop)}.` }); });
      const late = p.hit ? p.total - p.stop : 0, answer = answerOf(late, p.stores.length, "ceo");
      f.push({ read: p.total, end: true, flag: p.hit, flagText: FLAG.none, worker: ["radnik: gotov", "seen"], user: p.hit ? USER.left : ["korisnik dobija izveštaj", "found"], rows: rowsAt(p, p.total), answer, out: [answer, late ? "compare" : "found"], hl: ["pub fn report<'a>("], say: late ? `Izveštaj je ceo i tačan, i niko ga ne čeka. Uzalud pročitanih strana: ${code(late)}.` : p.hit ? "Prekid je stigao tokom poslednje strane, pa ništa nije urađeno uzalud. To je slučajnost, a ne zasluga ovog koda." : "Korisnik je sačekao kraj, i dobio ceo izveštaj. Ovde razlike među rešenjima nema." });
      return f;
    },
    draw: board,
  };

  // ---------- 2. provera po prodavnici ----------
  const LOAD = "if stop.load(Ordering::Relaxed) {";
  const perStore = {
    id: "prodavnica", tab: "2. Između prodavnica", name: "Provera po prodavnici", file: "per_store", title: "Pita se retko, i ne kaže se šta fali", height: H,
    lead: "Zajednička oznaka, <code>AtomicBool</code>. Korisnik je podigne, a radnik je pogleda pre svake prodavnice. Pola prodavnice nikad ne ostane, jer se započeta uvek dovrši.",
    pro: "Jedna provera na jednom mestu, i svaki zbir je ceo", con: "Čeka se kraj započete prodavnice, a prekinut izveštaj izgleda kao potpun",
    article: [
      ["Kako oznaka radi", `
        <p><code>AtomicBool</code> smeju da menjaju i čitaju razne niti, i to kroz običan pogled <code>&amp;</code>. Jedna upiše <code>true</code>, druga to pročita kad sledeći put pogleda. Oznaka ništa ne prekida; ona je samo mesto na kom piše da je prekid zatražen.</p>`],
      ["Prva mana: koliko dugo do provere", `
        <p>Najgori slučaj je najduža prodavnica. Kad su sve male, to je u redu. Drugi primer u meniju ima jednu od deset strana: prekid stigne na njenoj prvoj strani, i ne uštedi se <b>ništa</b>. Koliko će korisnik čekati, zavisi od podataka, a ne od koda.</p>`],
      ["Druga mana: isti tip za oba ishoda", `
        <p>Funkcija vraća <code>Vec</code> i kad je završila i kad je prekinuta. Pozivalac dobije dve prodavnice od četiri, i sabere ih u ukupan promet. Broj je pogrešan, a ništa na njemu to ne pokazuje.</p>`],
      ["Zašto pozivalac ne može sam da proveri", `
        <p>Deluje da je dovoljno da posle poziva pogleda istu oznaku. Ali oznaka kaže da je prekid <b>zatražen</b>, a ne da se <b>desio</b>. Ako je klik stigao tokom poslednje prodavnice, izveštaj je ceo, a oznaka je podignuta. Samo funkcija zna gde je stala.</p>`],
    ],
    frames(input) {
      const p = plan(input), ends = p.stores.map((_, i) => p.endOf(i)), end = p.hit ? [0, ...ends].find((e) => e >= p.stop) : p.total, starts = [1, ...ends.slice(0, -1).map((e) => e + 1)], checksTo = (n) => starts.filter((s) => s <= n);
      const f = [{ read: 0, flag: p.stop === 0, flagText: FLAG[p.stop ? "down" : "up"], worker: ["radnik kreće", "active"], user: p.stop ? USER.waits : USER.left, rows: [], hl: ["stop: &AtomicBool,"], say: `Radnik dobija i pogled na oznaku. ${p.stop ? `Za sada je ${code("false")}.` : `Korisnik ju je već podigao.`}` }];
      f.push(...before(p, { flag: true, checksTo, hl: ["sum += read(name, page);"], first: "Pre prve strane je oznaka pogledana, i čitanje počinje." }));
      if (p.hit && end > p.stop) {
        for (let n = p.stop + 1; n <= end; n++) { const g = p.pages[n - 1]; f.push({ read: n, flag: true, checks: checksTo(n), flagText: FLAG.up, worker: reading(g), user: USER.left, rows: rowsAt(p, n), half: g.last ? null : { name: g.name, sum: g.page * EACH }, hl: ["for page in 1..=pages {", "sum += read(name, page);"], say: n === p.stop + 1 ? `U ovoj petlji provere nema, pa se čita i strana ${code(g.page)}. Oznaka je sve vreme podignuta.` : `Strana ${code(g.page)}, isto.${g.last ? " Prodavnica je gotova." : ""}` }); }
      }
      const stopped = p.hit && end < p.total, late = p.hit ? end - p.stop : 0, rows = rowsAt(p, end);
      if (stopped) f.push({ read: end, flag: true, checks: checksTo(end + 1), flagText: FLAG.up, worker: ["radnik gleda oznaku", "active"], user: USER.left, rows, hl: [LOAD, "break;"], say: `Pred prodavnicom ${code(p.pages[end].name)} oznaka se ${end ? "opet " : ""}gleda. Podignuta je, i petlja se napušta. Strana pročitanih posle prekida: ${code(late)}.` });
      const answer = answerOf(late, rows.length, stopped ? "nepotpun, a ne piše" : "ceo");
      f.push({ read: end, end: true, flag: p.hit, checks: checksTo(stopped ? end + 1 : end), flagText: FLAG[p.hit ? "up" : "down"], worker: ["radnik: gotov", "seen"], user: stopped ? ["pozivalac dobija Vec", "compare"] : ["pozivalac dobija ceo Vec", "found"], rows, rowState: stopped ? "compare" : "seen", answer, out: [answer, stopped || late ? "compare" : "found"], hl: [") -> Vec<(&'a str, u32)> {"], say: stopped ? `Vraća se običan ${code("Vec")}, redova: ${code(rows.length)}. Da ih je trebalo ${code(p.stores.length)}, ne vidi se ni iz tipa ni iz sadržaja.` : late ? `Prekid je bio u poslednjoj prodavnici, pa provera posle njega više nije ni došla na red. Uzalud pročitanih strana: ${code(late)}.` : p.hit ? "Prekid tokom poslednje strane nema šta da prekine. Izveštaj je ceo, pa ni nedostatak oznake na njemu ovde ne smeta." : "Izveštaj je ceo." });
      return f;
    },
    draw: board,
  };

  // ---------- 3. provera po strani, ishod sa imenom ----------
  /** Zajedničko za dva oblika koji pitaju pred svaku stranu. */
  const checkedPages = (p, { start, stopHl, sayStop, hlRead }) => {
    const f = [{ read: 0, flag: p.stop === 0, flagText: FLAG[p.stop ? "down" : "up"], worker: ["radnik kreće", "active"], user: p.stop ? USER.waits : USER.left, rows: [], ...start }];
    f.push(...before(p, { flag: true, checksTo: checksPage, hl: hlRead, first: "Oznaka je pogledana, spuštena je, i strana se čita. Tako će biti pred svaku." }));
    const stopped = p.hit && p.stop < p.total, end = p.hit ? p.stop : p.total, g = p.pages[end];
    const half = g && g.page > 1 ? { name: g.name, sum: (g.page - 1) * EACH } : null;
    if (stopped) f.push({ read: end, flag: true, checks: checksPage(end + 1), flagText: FLAG.up, worker: ["radnik gleda oznaku", "active"], user: USER.left, rows: rowsAt(p, end), half, hl: stopHl, say: sayStop(g, half) });
    return { f, stopped, end, rows: rowsAt(p, end) };
  };
  const perPage = {
    id: "strana", tab: "3. Pred svaku stranu", name: "Provera po strani, imenovan ishod", file: "per_page", title: "Stani brzo, i reci da nije sve", height: H, best: true,
    lead: "Oznaka se gleda pred svaki spor korak, a to je strana. Započeti zbir se odbaci, cele prodavnice se vrate, i ishod ima svoje ime: <code>Complete</code> ili <code>Partial</code>.",
    pro: "Posle prekida se dovrši najviše započeta strana, a nepotpun izveštaj se ne može pomešati sa celim", con: "Provera u unutrašnjoj petlji i još jedan tip; pozivalac mora da odluči šta sa delom",
    article: [
      ["Koliko često pitati", `
        <p>Pred svaki korak koji <b>osetno traje</b>. Ovde je to čitanje strane: posle klika radnik završi samo onu koju je već počeo. Gušće od toga ne vredi, jer se unutar čitanja ionako ne može stati.</p>
        <p>Kad je korak sitan, na primer jedno sabiranje, pitaj u svakom 1024. krugu: <code>if i % 1024 == 0 &amp;&amp; stop.load(…)</code>. Kašnjenje je tada najviše 1024 sabiranja, a proverava ga test <code>checking_every_1024_steps</code>.</p>`],
      ["Šta sa započetim zbirom", `
        <p>Odbaci se. Promenljiva <code>sum</code> živi unutar petlje, a <code>return</code> je iznad <code>rows.push</code>, pa nedovršen zbir nema kako da uđe u izveštaj. Da na tom mestu piše <code>break</code>, ušao bi: slika „Polovičan zbir“ u tabu „Dublje“.</p>`],
      ["Šta sa gotovim prodavnicama", `
        <p>One su ispravne, i skupo su plaćene. <code>Partial</code> ih vraća, a pozivalac bira: prikaže ih uz napomenu, sačuva da sledeći put krene odatle, ili ih baci. Funkcija ne može da zna šta je od toga pravo.</p>`],
      ["Zašto enum", `
        <p>Do redova se ne može bez <code>match</code>, pa se i slučaj <code>Partial</code> mora pomenuti. Poziv <code>report.len()</code> se ne prevodi: E0599, <i>no method named len found for enum Report</i>. Isto razmišljanje je na strani <a href="../match_exhaustive/index.html">Exhaustive match instead of wildcard</a>.</p>`],
      ["Prekid koji zakasni", `
        <p>Posle poslednje strane provere nema. Ako klik stigne tokom nje, vraća se <code>Complete</code>, jer posao zaista jeste gotov. Test <code>every_moment</code> prekida posao tokom svake moguće strane, i pre početka, i proverava sva tri zahteva iz zadatka.</p>`],
      ["Zašto Relaxed", `
        <p>Uz oznaku ne putuje ništa drugo: radnik na osnovu nje samo stane. Rezultat stiže kroz <code>join</code>, koji sam obezbeđuje da se sve iz niti vidi. Kad bi oznaka značila „podaci su spremni, čitaj ih“, bilo bi potrebno <code>Release</code> i <code>Acquire</code>. To je tema strane <a href="../../memory/atomics_ordering/index.html">Atomics and ordering</a>.</p>`],
      ["Nova oznaka za svaki posao", `
        <p>Oznaka se podigne jednom, i ne spušta se. Ako se ista upotrebi i za sledeći izveštaj, on stane pre prve strane (test <code>a_flag_is_for_one_job</code>). A ako je neko vrati na <code>false</code>, prethodni posao, koji je možda još nije pogledao, nikad neće saznati da je prekinut.</p>`],
    ],
    frames(input) {
      const p = plan(input);
      const { f, stopped, end, rows } = checkedPages(p, {
        start: { hl: ["Complete(Vec<(&'a str, u32)>),", "Partial(Vec<(&'a str, u32)>),"], say: `Isti ulaz, a ishod su dva slučaja sa imenom. ${p.stop ? `Oznaka je za sada ${code("false")}.` : "Oznaka je već podignuta."}` },
        hlRead: [LOAD, "sum += read(name, page);"], stopHl: [LOAD, "return Report::Partial(rows);"],
        sayStop: (g, h) => `Pred stranom ${code(g.page)} prodavnice ${code(g.name)} oznaka je podignuta, i funkcija se odmah završava. ${h ? `Započeti zbir, ${code(h.sum)}, ostaje u ${code("sum")} i nestaje sa njim.` : "Nijedna prodavnica nije ostala na pola."}`,
      });
      const answer = answerOf(0, rows.length, stopped ? "nepotpun, i piše" : "ceo");
      f.push({ read: end, end: true, flag: p.hit, checks: checksPage(stopped ? end + 1 : end), flagText: FLAG[p.hit ? "up" : "down"], worker: ["radnik: gotov", "seen"], user: [stopped ? "pozivalac dobija Partial" : "pozivalac dobija Complete", "found"], rows, rowState: "found", answer, out: [answer, "found"], hl: [stopped ? "return Report::Partial(rows);" : "Report::Complete(rows)"], say: stopped ? `${rows.length ? `U ${code("Partial")} su samo cele prodavnice: ${names(rows)}.` : `${code("Partial")} je prazan, jer nijedna prodavnica nije cela.`} Strana pročitanih posle prekida: ${code(0)}, a bez provere bi ih bilo ${code(p.total - p.stop)}.` : p.hit ? `Prekid je stigao tokom poslednje strane. Posla više nema, pa je izveštaj ceo i tako se i zove.` : `Prekida nije bilo, i vraća se ${code("Complete")}.` });
      return f;
    },
    draw: board,
  };

  // ---------- 4. prekid kao greška ----------
  const asError = {
    id: "greska", tab: "4. Prekid kao greška", name: "Provera sa upitnikom", file: "as_error", title: "Jedan znak po proveri, i nijedan red u ishodu", height: H,
    lead: "Provera postane funkcija koja vraća <code>Result</code>. Tada je dovoljno <code>check(stop)?</code>, ma koliko duboko posao bio podeljen na funkcije. Sve što je do tada urađeno se baca.",
    pro: "Provera je jedan red na svakoj dubini, i pola rezultata ne može ni slučajno da izađe", con: "Bacaju se i gotove prodavnice, a prekid se meša sa pravim greškama",
    article: [
      ["Kada je ovo bolje", `
        <p>Kad deo rezultata ne vredi ništa: prevođenje programa, provera potpisa, najkraći put. Tada <code>Partial</code> samo tera pozivaoca da baci ono što je dobio. Oblik je zahvalan i kad je posao podeljen na mnogo funkcija, jer <code>?</code> kroz sve njih iznese prekid bez ijednog <code>match</code>. Kako <code>?</code> radi, vidi <a href="../question_mark/index.html">Question mark instead of unwrap</a>.</p>`],
      ["Prekid nije kvar", `
        <p>Zove se <code>Err</code>, ali se ništa nije pokvarilo. Zato <code>Cancelled</code> neka bude svoj tip ili posebna grana u tipu greške: u dnevnik grešaka ne ide, korisniku se ne prikazuje kao neuspeh, i <b>ne pokušava se ponovo</b>. Petlja koja svaki <code>Err</code> ponavlja tri puta bi prekinut posao pokrenula još triput.</p>`],
      ["Šta ostane iza", `
        <p><code>?</code> je običan izlazak iz funkcije, pa se svi <code>drop</code> izvrše: fajl se zatvori, brava se otključa, privremeni folder se obriše ako ima svog čuvara. Ono što je već <b>upisano</b> u bazu ostaje. Zato upis ide na kraju, odjednom, ili u transakciji koja se bez potvrde poništi.</p>`],
      ["Srodno: ControlFlow", `
        <p>Kad se obilazi zatvorenjem, rani izlazak koji nije greška ima i svoj tip u standardnoj biblioteci. O njemu je strana <a href="../control_flow/index.html">ControlFlow for early exit</a>.</p>`],
    ],
    frames(input) {
      const p = plan(input);
      const { f, stopped, end, rows } = checkedPages(p, {
        start: { hl: ["fn check(stop: &AtomicBool) -> Result<(), Cancelled> {"], say: `Provera je izdvojena u ${code("check")}. ${p.stop ? `Dok je oznaka ${code("false")}, vraća ${code("Ok(())")}.` : `Oznaka je već podignuta, pa će odmah vratiti ${code("Err")}.`}` },
        hlRead: ["check(stop)?;", "sum += read(name, page);"], stopHl: ["Err(Cancelled)", "check(stop)?;"],
        sayStop: (g, h) => `Pred stranom ${code(g.page)} prodavnice ${code(g.name)} ${code("check")} vraća ${code("Err(Cancelled)")}, i ${code("?")} napušta ${code("store_sum")}.${h ? ` Započeti zbir ${code(h.sum)} nestaje.` : ""}`,
      });
      if (stopped) f.push({ read: end, flag: true, checks: checksPage(end + 1), flagText: FLAG.up, worker: ["greška izlazi iz report", "active"], user: USER.left, rows: rows.map((r) => ({ ...r, gone: true })), hl: ["rows.push((name, store_sum(name, pages, &mut read, stop)?));"], say: `Drugi ${code("?")} napušta i ${code("report")}. ${rows.length ? `Gotovi redovi su bili u ${code("rows")}, i nestaju sa njim: ${names(rows)}.` : "Gotovih redova nije ni bilo."}` });
      const whole = stopped ? 0 : rows.length, answer = answerOf(0, whole, stopped ? "nema ga, samo Cancelled" : "ceo");
      f.push({ read: end, end: true, flag: p.hit, checks: checksPage(stopped ? end + 1 : end), flagText: FLAG[p.hit ? "up" : "down"], worker: ["radnik: gotov", "seen"], user: [stopped ? "pozivalac: Err(Cancelled)" : "pozivalac dobija Ok", "found"], rows: stopped ? [] : rows, rowState: "found", answer, out: [answer, stopped && rows.length ? "compare" : "found"], hl: [stopped ? "pub struct Cancelled;" : "Ok(rows)"], say: stopped ? `Radnik je stao jednako brzo kao u prethodnom rešenju. ${rows.length ? `Razlika je u ishodu: celih prodavnica je bilo ${code(rows.length)}, a pozivalac nije dobio nijednu.` : "I ishod je isti, jer nijedna prodavnica nije bila cela."}` : p.hit ? "Prekid tokom poslednje strane više nema šta da prekine, pa se vraća ceo izveštaj." : `Prekida nije bilo, i vraća se ${code("Ok")}.` });
      return f;
    },
    draw: board,
  };

  // ---------- poređenje ----------
  const compare = {
    verdictTitle: "Izabrano: provera pred svaku stranu, i ishod Partial",
    verdict: () => `<p>Prvo rešenje ne prekida ništa. Drugo prekida, ali kasni onoliko koliko je duga prodavnica, i vraća nepotpun izveštaj koji izgleda kao ceo. Treće i četvrto staju posle iste strane. Razlika je u tome šta biva sa gotovim prodavnicama, a one ovde vrede i same za sebe.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad deo rezultata nema smisla. Tada je četvrto rešenje kraće, i pozivalac ne mora da odlučuje o nečemu što će ionako baciti.</li>
      <li><b>I gde još:</b> kad je posao podeljen na mnogo funkcija. Tada svaka vraća <code>Result</code> i piše <code>check(stop)?</code>, a samo spoljna, koja ima gotove redove, od greške pravi <code>Partial</code>. To je spoj trećeg i četvrtog.</li>
      <li><b>Šta ne rešava nijedno:</b> korak koji sam traje dugo. Dok se čeka odgovor baze ili poruka iz kanala, oznaku niko ne gleda. Slika je u tabu „Dublje“.</li>
      <li><b>Brzina nije merena.</b> Poređenje broji strane, a sve su na crtežu jednako dugačke.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>bez provere</th><th>po prodavnici</th><th>po strani, Partial</th><th>prekid kao greška</th></tr></thead><tbody>
        <tr><td>prozor se zatvara za najviše jednu stranu</td><td>ne može</td><td>zavisi od podataka</td><td>već jeste</td><td>već jeste</td></tr>
        <tr><td>prikaži ono što je gotovo</td><td>gotovo je tek na kraju</td><td>da, ali bez napomene</td><td>već jeste</td><td>redovi moraju napolje pre greške</td></tr>
        <tr><td>nastavi sutra odavde</td><td>nema odakle</td><td>broj redova je mesto</td><td>broj redova je mesto</td><td>ispočetka</td></tr>
        <tr><td>i rok, ne samo dugme</td><td>ne može</td><td>još jedan uslov u petlji</td><td>još jedan uslov u petlji</td><td>jedan red u <code>check</code></td></tr>
        <tr><td>čitanje strane ume da ne uspe</td><td colspan="2">potpis postaje <code>Result</code></td><td><code>Result&lt;Report, _&gt;</code></td><td>još jedna grana u tipu greške</td></tr></tbody></table>
        <p>Rok koji prolazi kroz više servisa je posebna tema: <a href="../../architecture/deadline_propagation/index.html">Deadline propagation</a>.</p>`],
      ["Isto to u poznatom paketu", `
        <p>Paket tokio-util ima <a href="https://docs.rs/tokio-util/latest/tokio_util/sync/struct.CancellationToken.html" target="_blank" rel="noopener">CancellationToken</a>. To je ista oznaka, sa tri dodatka: na nju može i da se <b>čeka</b> (<code>cancelled().await</code>), od nje se prave podređene (<code>child_token</code>), pa se prekine ili ceo posao ili samo jedan deo, i ume da se podigne sama kad se pusti čuvar (<code>drop_guard</code>). Paket nije proban ovde.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Prekid iz <code>read</code>.</b> Zatvorenje koje dobavlja stranu može da vrati <code>None</code> kad treba stati. Funkcija tada ne zna za oznaku, ali prekid više ne razlikuje od kraja podataka.</li>
        <li><b>Zatvoren kanal umesto oznake.</b> Kad radnik rezultate šalje jedan po jedan, a primalac nestane, <code>send</code> vrati <code>Err</code>. To je prekid bez ijednog dodatnog polja, ali samo za posao koji stalno šalje. Kanali su na strani <a href="../channels/index.html">Channels instead of shared state</a>.</li>
        <li><b>Poseban proces.</b> Njega sistem može da ugasi u svakom trenutku, bez pitanja. Vredi kad se u tuđi kod ne može dodati provera.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const waiting = {
    label: "Oznaka je podignuta, a radnik stoji u recv", height: 260,
    frames: () => [
      { k: 0, say: "Radnik u petlji gleda oznaku, pa čeka sledeću poruku iz kanala. Poruke trenutno nema." },
      { k: 1, say: "Oznaka je podignuta. Ali radnik ne izvršava ništa: stoji u <code>recv</code>, a tu oznaku niko ne gleda. Može da stoji satima." },
      { k: 2, say: "Prva popravka: <code>recv_timeout</code>. Radnik se povremeno sam probudi, pogleda oznaku i stane. Kasni najviše za taj rok." },
      { k: 3, say: "Druga popravka: pusti pošiljaoca. Zatvoren kanal <b>jeste</b> događaj koji budi <code>recv</code>, pa oznaka ovde nije ni potrebna." },
    ],
    draw({ k }) {
      const U = { x: 16, y: 40, w: 220, h: 56 }, F = { x: 290, y: 40, w: 180, h: 56 }, W = { x: 524, y: 40, w: 220, h: 56 }, C = { x: 290, y: 140, w: 180, h: 56 }, ok = k > 1, st = k === 1 ? "compare" : ok ? "found" : "idle";
      return [...box("u", U, "glavna nit", { lines: [["radi svoje", "store(true)", "store(true)", "drop(tx)"][k]], state: k ? "active" : "idle" }),
        ...box("f", F, `stop: ${k === 1 || k === 2}`, { lines: ["AtomicBool"], state: k === 1 || k === 2 ? "active" : "idle" }),
        ...box("w", W, "radnik", { lines: [["čeka u recv", "i dalje čeka u recv", "recv_timeout, pa provera", "recv vraća Err"][k]], state: st }),
        ...box("c", C, "kanal", { lines: [k === 3 ? "zatvoren" : "otvoren, prazan"], state: k === 3 ? "active" : "idle" }),
        ...wire("uf", U, F, { state: k === 1 || k === 2 ? "active" : "ghost" }), ...wire("wf", W, F, { state: k === 2 ? "found" : "ghost" }), ...wire("cw", C, W, { state: k === 3 ? "found" : "ghost" }),
        mark.cell("n", 16, 214, 728, 32, ["petlja: pogledaj oznaku, pa čekaj poruku", "oznaka ne budi nit", "budi se sam, i pita", "kraj kanala budi radnika"][k], { size: 14, state: k === 1 ? "compare" : ok ? "found" : "idle" })];
    },
  };
  const HALF = [["a", 20, "ceo"], ["b", 10, "fale tri strane"], ["c", 0, "nije ni čitana"], ["d", 0, "nije ni čitana"]];
  const halfSum = {
    label: "break napušta jednu petlju, a ima ih dve", height: 280,
    frames: () => [
      { rows: 1, k: 0, say: "Prodavnice iz početnog primera, prekid tokom prve strane prodavnice <code>b</code>. Oznaka se gleda pred svaku stranu, ali pod njom piše <code>break</code>." },
      { rows: 1, k: 1, say: "Pred drugom stranom je oznaka podignuta. <code>break</code> napušta petlju po stranama, i samo nju." },
      { rows: 2, k: 2, say: "Prvi red iza te petlje je <code>rows.push</code>. U izveštaj ulazi <code>b: 10</code>, a tačno je 40." },
      { rows: 4, k: 3, say: "Spoljna petlja nije prekinuta. Za <code>c</code> i <code>d</code> se odmah izađe iz unutrašnje, i upiše nula. Izveštaj ima sva četiri reda, i tri su netačna." },
      { rows: 1, k: 4, say: "Sa <code>return</code> se do <code>rows.push</code> više ne stiže. Ostaje samo <code>a</code>. Isto radi i <code>break</code> sa imenom spoljne petlje, ali ishod tada treba posebno označiti." },
    ],
    draw({ k, rows }) {
      const fixed = k === 4, code2 = [["for prodavnica", 0], ["for strana", 24], [fixed ? "if stop { return Partial }" : "if stop { break }", 48], ["sum += read(…)", 48], ["rows.push((name, sum))", 24]];
      const on = [null, 2, 4, 4, 2][k], m = [label("cl", 16, 22, "petlja"), label("rl", 420, 22, "izveštaj")];
      code2.forEach(([t, dx], i) => m.push(mark.cell(`k${i}`, 16 + dx, 32 + i * 40, 250, 32, t, { size: 13, state: i === on ? (fixed ? "found" : k === 1 ? "active" : "compare") : "idle" })));
      HALF.slice(0, rows).forEach(([name, sum, why], i) => m.push(mark.cell(`r${i}`, 420, 32 + i * 40, 90, 32, `${name}: ${sum}`, { size: 14, state: i ? "compare" : "found" }), mark.text(`t${i}`, 524, 53 + i * 40, why, { size: 13 })));
      m.push(mark.text("n", 16, 262, ["prekid stiže tokom strane 1 prodavnice b", "napuštena je samo unutrašnja petlja", "polovičan zbir je upisan", "netačnih redova: 3", "netačnih redova: 0"][k], { size: 14, cls: "strong" }));
      return m;
    },
  };

  LC.start({
    title: "Cooperative cancellation", group: "Concurrency", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Dug posao sam gleda oznaku pred svaki spor korak i stane. Vraća samo cele delove, i ishod kaže da je nepotpun.",
    input: {
      fields: [{ id: "stores", label: "prodavnice i broj strana", size: 26 }, { id: "stop", label: "prekid tokom strane", size: 4 }],
      presets: [
        { label: "Usred prodavnice", values: { stores: "a 2, b 4, c 3, d 1", stop: "3" } },
        { label: "Jedna velika", values: { stores: "a 1, b 10", stop: "2" } },
        { label: "Tačno između dve", values: { stores: "a 2, b 2, c 3", stop: "2" } },
        { label: "Tokom poslednje strane", values: { stores: "a 2, b 3", stop: "5" } },
        { label: "Pre početka", values: { stores: "a 2, b 1, c 2", stop: "0" } },
        { label: "Prekid ne stigne", values: { stores: "a 1, b 2", stop: "9" } },
      ],
      parse({ stores, stop }) {
        const list = stores.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const hit = /^([a-z])\s+(\d{1,2})$/.exec(t);
          if (!hit || !Number(hit[2])) throw new Error(`„${t}“: piši jedno malo slovo i broj strana, na primer „b 4“.`);
          return { name: hit[1], pages: Number(hit[2]) };
        });
        if (!list.length || list.length > 5) throw new Error("Za prikaz: od 1 do 5 prodavnica.");
        if (new Set(list.map((s) => s.name)).size < list.length) throw new Error("Ista prodavnica je navedena dvaput.");
        if (list.reduce((n, s) => n + s.pages, 0) > 14) throw new Error("Za prikaz: ukupno najviše 14 strana.");
        if (!/^\s*\d{1,2}\s*$/.test(stop)) throw new Error("Prekid: broj strane, a 0 je pre početka.");
        return { stores: list, stop: Number(stop) };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), stores = [..."abcde"].slice(0, 1 + int(5)).map((name) => ({ name, pages: 1 + int(4) }));
        while (stores.reduce((n, s) => n + s.pages, 0) > 14) stores.pop();
        return { stores, stop: int(17) };
      },
      // Od svake scene se traži ono što njen kod stvarno vraća: bez provere sve, a po prodavnici tek na sledećoj granici.
      valid({ stores, stop }, got, scene) {
        const total = stores.reduce((n, s) => n + s.pages, 0);
        const run = (perPage) => {
          let read = 0, whole = 0;
          for (const s of stores) {
            if (read >= stop) return { read, whole, cut: true };
            for (let i = 0; i < s.pages; i++) { if (perPage && read >= stop) return { read, whole, cut: true }; read++; }
            whole++;
          }
          return { read, whole, cut: false };
        };
        const say = ({ read, whole }, kind) => `strana posle prekida: ${Math.max(0, read - stop)}, celih prodavnica: ${whole}, izveštaj: ${kind}`;
        const some = run(false), each = run(true);
        return got === {
          zadatak: `strana koje više nikome ne trebaju: ${Math.max(0, total - stop)}`, bez: say({ read: total, whole: stores.length }, "ceo"),
          prodavnica: say(some, some.cut ? "nepotpun, a ne piše" : "ceo"), strana: say(each, each.cut ? "nepotpun, i piše" : "ceo"),
          greska: say(each.cut ? { ...each, whole: 0 } : each, each.cut ? "nema ga, samo Cancelled" : "ceo"),
        }[scene.id];
      },
    },
    scenes: [task, noCheck, perStore, perPage, asError],
    compare,
    deep: {
      title: "Cooperative cancellation, dublje",
      figures: { "Nit koja čeka": waiting, "Polovičan zbir": halfSum },
      article: [
        ["Problem", `
          <p>Posao je pokrenut, a onda prestane da bude potreban: korisnik je zatvorio prozor, otkucao drugi upit, ili je istekao rok. Nit se spolja ne može zaustaviti, pa bez dogovora radi do kraja, za nikoga.</p>`],
        ["Rešenje", `
          <p>Dogovor ima dve strane. Ko prekida, podigne oznaku i to je sve. Ko radi, pogleda je na mestima gde <b>sme</b> da stane, i odatle izađe običnim putem, uz sve svoje <code>drop</code>. Treći deo se najčešće zaboravi: ishod mora da kaže da posao nije završen.</p>`],
        ["Analogija", `
          <p>Kuvar i konobar. Gost otkaže jelo, a konobar okrene ceduljicu na tabli. Kuvara niko ne vuče za rukav dok drži vreo tiganj; on tablu pogleda pre svakog sledećeg jela. Ako je gleda samo na kraju smene, ceduljica ne vredi ništa. A jelo koje je na pola se ne iznosi kao da je gotovo.</p>`],
        ["Struktura", `
          <ul><li><b>Oznaka</b>: <code>AtomicBool</code>, jedna po poslu. Kreće od <code>false</code>, i menja se samo jednom.</li>
          <li><b>Ko prekida</b>: ima pogled ili <code>Arc</code> na oznaku, i zove <code>store(true, …)</code>.</li>
          <li><b>Mesto provere</b>: red pred sporim korakom, gde ništa nije započeto.</li>
          <li><b>Ishod</b>: tip koji razlikuje ceo rezultat od prekinutog.</li>
          <li><b>Stražar</b>, po potrebi: vrednost koja u <code>drop</code> podigne oznaku. Ko god napusti funkciju, i preko <code>?</code>, time prekine i posao. Oblik je u testu <code>dropping_a_guard_cancels</code>.</li></ul>`],
        ["Nit koja čeka", `
          <p>Provera pomaže samo niti koja se izvršava. <code>recv</code>, <code>join</code>, <code>sleep</code> i čitanje sa mreže su mesta gde ona stoji, i oznaku tada ne gleda niko. Svako takvo mesto traži ili rok, ili događaj koji ga budi. Oba izlaza sa slike imaju test: <code>recv_timeout_sees_the_flag</code> i <code>the_flag_does_not_wake_recv</code>.</p>
          <p>Kad se čeka na uslovnu promenljivu, oznaka je deo uslova, a posle upisa ide <code>notify_all</code>. Vidi <a href="../condvar/index.html">Condvar instead of a busy loop</a>.</p>`],
        ["Polovičan zbir", `
          <p>Ovo je najčešća greška pri dodavanju provere u postojeće petlje, a ne vidi se dok neko ne uporedi brojeve. Zapamti pitanje: <b>koji red se izvršava odmah posle izlaska?</b> Ako on čuva rezultat, čuva i pola. Test <code>break_leaves_only_the_inner_loop</code> daje baš brojeve sa slike.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Dugme Prekini uz izvoz, uvoz, pretragu ili obradu slika.</li>
          <li>Pretraga dok se kuca: svako novo slovo čini prethodni upit suvišnim.</li>
          <li>Više niti traži isto, a dovoljan je prvi nalaz. Ko nađe, podigne oznaku ostalima.</li>
          <li>Posao sa rokom, gde je uslov proteklo vreme umesto klika.</li></ul>
          <p>Ne primenjuje se na posao koji mora da se završi kad jednom počne, na primer na naplatu. Tamo prekid važi samo pre prvog upisa.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Nađi najsporiji korak u petlji. Provera ide <b>pred</b> njega.</li>
          <li>Dodaj parametar <code>stop: &amp;AtomicBool</code>. Kad posao traje duže od poziva, <code>Arc&lt;AtomicBool&gt;</code>.</li>
          <li>Odluči šta vredi od polovine posla: cele delove vrati u <code>Partial</code>, a ako ne vrede, <code>Err(Cancelled)</code>.</li>
          <li>Iz unutrašnje petlje izađi sa <code>return</code>, ne sa <code>break</code>.</li>
          <li>Pregledaj svako mesto na kom nit čeka, i daj mu rok.</li>
          <li>U testu neka <b>sam korak</b> podigne oznaku, tokom zadate strane. Tako je prekid svaki put na istom mestu, bez niti i bez <code>sleep</code>. Pa prođi kroz sve strane.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> nit staje na mestu koje je sama izabrala, pa ništa ne ostaje otključano, otvoreno ili na pola.</li>
          <li><b>Za:</b> prekid je običan ulaz funkcije, i proverava se bez niti.</li>
          <li><b>Protiv:</b> svaka duga petlja mora da učestvuje. Jedna bez provere, i prekid opet kasni.</li>
          <li><b>Protiv:</b> tuđ kod bez parametra za prekid se ne može prekinuti u sredini.</li>
          <li><b>Protiv:</b> prekid je samo zahtev. Ko ga pošalje, ne zna kada je uslišen dok ne sačeka nit.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../graceful_shutdown/index.html"><b>Graceful shutdown</b></a>: kad se program gasi, a posao u redu i dalje vredi.</li>
          <li><a href="../../architecture/deadline_propagation/index.html"><b>Deadline propagation</b></a>: prekid zbog vremena, kroz više servisa.</li>
          <li><a href="../control_flow/index.html"><b>ControlFlow for early exit</b></a>: rani izlazak iz obilaska koji nije greška.</li>
          <li><a href="../raii_guard/index.html"><b>RAII guard</b></a>: zašto izlazak na pola posla ne ostavlja otključano ni otvoreno.</li>
          <li><a href="../local_then_merge/index.html"><b>Local results, then merge</b></a>: podeljen posao; svaka nit gleda istu oznaku, i vraća svoj deo.</li>
          <li><a href="../../memory/atomics_ordering/index.html"><b>Atomics and ordering</b></a>: kad je uz oznaku potreban i jači redosled.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/sync/atomic/type.AtomicBool.html" target="_blank" rel="noopener">std::sync::atomic::AtomicBool</a>, <a href="https://doc.rust-lang.org/std/thread/struct.JoinHandle.html" target="_blank" rel="noopener">std::thread::JoinHandle</a> i <a href="https://doc.rust-lang.org/std/sync/mpsc/struct.Receiver.html#method.recv_timeout" target="_blank" rel="noopener">Receiver::recv_timeout</a>.</p>`],
      ],
    },
  });
})();
