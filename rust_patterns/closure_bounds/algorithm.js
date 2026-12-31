// Least demanding closure bound: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 344;
  /** Prvi pokušaj (od nule) koji server primi, ili -1. */
  const firstOk = ({ limit, answers }) => answers.slice(0, limit).indexOf(true);
  const outcome = (input) => { const k = firstOk(input); return k < 0 ? input.note : `primljeno iz ${k + 1}. pokušaja`; };
  const reply = (input, k) => (input.answers[k] ? "primljeno" : "ne prima");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Funkcija koja poziva tuđ kod", height: 356,
    lead: "Kasa šalje račun na server, a server ume da odbije. Funkcija <code>retry</code> ponavlja posao dok ne uspe, a kad pokušaja ponestane, uzima rezervu. I posao i rezervu piše pozivalac, kao zatvorenje (closure).",
    article: [
      ["Šta se tačno traži", `
        <p><code>retry(limit, job, spare)</code> zove <code>job</code> najviše <code>limit</code> puta i vraća prvi uspeh. Ako ga nema, vraća ono što da <code>spare</code>. Za svako zatvorenje u potpisu mora da piše jedno od tri: <code>Fn</code>, <code>FnMut</code> ili <code>FnOnce</code>. Pitanje je samo koje.</p>`],
      ["Uslov ima dve strane", `
        <p>Uslov uz parametar je dogovor. Što je stroži prema zatvorenju, to funkcija sme više: da ga zove više puta, i sa više mesta odjednom. A pozivalac sme manje. <code>Fn</code> daje najviše funkciji, a <code>FnOnce</code> najviše pozivaocu. Ne postoji „najbolji“, nego onaj koji odgovara onome što funkcija stvarno radi.</p>`],
      ["Gde se ovo sreće", `
        <p>U svakoj funkciji koja prima tuđ kod: ponavljanje, merenje vremena, obilazak strukture, transakcija, obrada događaja. Kako zatvorenje pamti ono iz okoline i zašto neka smeju samo jednom, nacrtano je na stranici <a href="../../memory/fn_traits/index.html">Fn, FnMut and FnOnce</a>. Ovde je pitanje šta <b>tražiti</b>.</p>`],
    ],
    frames(input) {
      const { limit, note } = input, k = firstOk(input), used = k < 0 ? limit : k + 1;
      return [
        { n: 0, say: `Dozvoljeno je pokušaja: ${code(limit)}. Ispod je šta server odgovara u svakom od njih.` },
        { n: 0, done: true, say: k < 0 ? `Server nijednom nije primio račun, pa važi rezerva: ${code(note)}.` : `Uspeva u pokušaju broj ${code(k + 1)}, i tu se staje. Rezerva ${code(note)} ovog puta nije potrebna.` },
        { n: 1, done: true, say: `Posao može da se zove <b>više puta</b>. Ovde će poziva biti ${code(used)}. A pozivalac hoće da u njemu broji pokušaje, dakle da menja svoju promenljivu.` },
        { n: 2, done: true, say: `Rezerva se zove <b>najviše jednom</b>. Pozivalac belešku već ima, i hoće da je preda, a ne da je kopira.` },
        { n: 2, done: true, scale: true, say: `Tri uslova stoje na istoj lestvici. Sleva nadesno funkcija sme sve manje, a pozivalac sve više.` },
        { n: 2, done: true, scale: true, end: true, answer: outcome(input), say: `Traži se zato <b>najblaži</b> uslov sa kojim funkcija još može da radi svoj posao, i to za svaki parametar posebno.` },
      ];
    },
    draw(f, input) {
      const { limit } = input, k = firstOk(input), m = [label("la", 16, 28, "pokušaji")];
      for (let i = 0; i < limit; i++) { const skip = f.done && k >= 0 && i > k; m.push(mark.cell(`t${i}`, 110 + i * 128, 10, 120, 32, skip ? "" : `${i + 1}: ${reply(input, i)}`, { size: 13, state: !f.done ? "idle" : skip ? "ghost" : i === k ? "found" : "seen" })); }
      m.push(label("h1", 150, 76, "koliko puta ga funkcija zove"), label("h2", 450, 76, "šta pozivalac u njemu radi"));
      [["job", `više puta, do ${limit}`, "menja tries"], ["spare", "najviše jednom", "predaje note"]].forEach((r, i) => {
        const y = 86 + i * 46, on = f.n > i, state = f.n === i + 1 && !f.scale ? "active" : on ? "seen" : "idle";
        m.push(mark.cell(`a${i}`, 16, y, 120, 38, r[0], { size: 15, state }), mark.cell(`b${i}`, 150, y, 286, 38, on ? r[1] : "?", { size: 14, state }), mark.cell(`c${i}`, 450, y, 294, 38, on ? r[2] : "?", { size: 14, state }));
      });
      if (f.scale) {
        m.push(label("s1", 16, 254, "funkcija sme"), label("s2", 16, 296, "pozivalac sme"));
        [["Fn", "više puta, i uporedo", "samo da čita"], ["FnMut", "više puta, redom", "i da menja"], ["FnOnce", "samo jednom", "i da preda"]].forEach(([t, a, b], i) => {
          const x = 130 + i * 208, picked = f.end && i > 0;
          m.push(mark.text(`s${i}h`, x + 99, 222, t, { anchor: "middle", size: 15, cls: "strong" }), mark.cell(`s${i}a`, x, 232, 198, 34, a, { size: 13, state: picked ? "found" : "idle" }), mark.cell(`s${i}b`, x, 274, 198, 34, b, { size: 13, state: picked ? "found" : "idle" }));
        });
        if (f.end) m.push(mark.text("p1", 437, 332, "dovoljno za job", { anchor: "middle", size: 13 }), mark.text("p2", 645, 332, "dovoljno za spare", { anchor: "middle", size: 13 }));
      }
      return m;
    },
  };

  // ---------- zajednički crtež ----------
  // Levo je šta pozivalac ima, u sredini šta funkcija traži, desno da li se slažu; ispod pokušaji i ishod.
  const board = (f, input) => {
    const { limit, note } = input, [jobBound, spareBound] = f.bounds, m = [label("l1", 16, 26, "run: zatvorenje"), label("l2", 280, 26, "retry: uslov"), label("l3", 566, 26, "slažu li se"), label("l4", 16, 176, "pokušaji")];
    const rows = [["|| tries += 1 …", `tries: ${f.tries ?? 0}`, `job: ${jobBound}`, "zove se u petlji"], ["|| note", f.given ? "note: predato" : `note: ${note}`, `spare: ${spareBound}`, "zove se na kraju"]];
    rows.forEach(([a, a2, b, b2], i) => {
      const y = 34 + i * 62, s = f.rows?.[i] ?? {}, st = (part) => s[part] ?? "idle";
      m.push(...box(`c${i}`, { x: 16, y, w: 220, h: 54 }, a, { lines: [a2], state: st("call") }), ...box(`b${i}`, { x: 280, y, w: 242, h: 54 }, b, { lines: [b2], state: st("bound") }), mark.link(`w${i}`, 239, y + 27, 277, y + 27, { arrow: true, state: st("bound") === "idle" ? "idle" : "active" }));
      m.push(mark.cell(`r${i}`, 566, y, 178, 54, s.res ?? "", { size: 14, state: !s.res ? "ghost" : s.res.startsWith("E") ? "compare" : "found" }));
    });
    for (let i = 0; i < limit; i++) { const t = f.log?.[i]; m.push(mark.cell(`t${i}`, 16 + i * 147, 186, 140, 34, t ? t[0] : `${i + 1}.`, { size: 13, state: t ? t[1] : "ghost" })); }
    if (f.err) m.push(...box("err", { x: 16, y: 240, w: 728, h: 54 }, f.err[0], { size: 13, lines: [f.err[1]], state: "compare" }));
    if (f.out) m.push(mark.cell("out", 16, 240, 728, 44, f.out[0], { size: 15, state: f.out[1] }));
    if (f.note) m.push(mark.cell("n", 16, 306, 728, 30, f.note, { size: 13, state: f.end ?? "idle" }));
    return m;
  };

  // ---------- 1. svuda Fn ----------
  const allFn = {
    id: "fn", tab: "1. Svuda Fn", name: "impl Fn za oba", file: "all_fn", fails: "E0594,E0507", title: "Funkcija traži više nego što koristi", height: H,
    lead: "Parametar je funkcija, pa se napiše <code>Fn</code>. Sama <code>retry</code> se prevede bez primedbe. Greške dobije pozivalac, i to dve.",
    pro: "Funkcija sme da zove zatvorenje kako hoće, i iz više niti uz Sync", con: "Pozivalac ne sme ni da broji ni da preda svoju vrednost, iako funkciji to ne bi smetalo",
    article: [
      ["Zašto se ne vidi kod autora", `
        <p>Telo <code>retry</code> je sa <code>Fn</code> ispravno: ko sme sve, sme i da zove redom. Zato se biblioteka prevede, i njeni testovi prođu, ako su zatvorenja u njima dovoljno prosta. Na grešku naiđe tek prvi korisnik koji hoće da broji, da upiše u spisak ili da pročita sledeću vrednost iz iteratora.</p>`],
      ["Šta poruke kažu", `
        <p>E0594: <i>cannot assign to <code>tries</code>, as it is a captured variable in a <code>Fn</code> closure</i>. Ispod je i prava popravka, uz potpis: <i>change this to accept <code>FnMut</code> instead of <code>Fn</code></i>.</p>
        <p>E0507: <i>cannot move out of <code>note</code>, a captured variable in an <code>Fn</code> closure</i>. Ovde je ponuđeno <code>note.clone()</code>. To jeste izlaz ako je funkcija tuđa, ali kopija postoji samo zbog potpisa.</p>`],
      ["Ista greška pod drugim brojem", `
        <p>Ako zatvorenje prvo ode u promenljivu, <code>let count = || tries += 1;</code>, pa tek onda u <code>retry(count)</code>, poruka je E0525: <i>expected a closure that implements the <code>Fn</code> trait, but this closure only implements <code>FnMut</code></i>. Uzrok je isti. Sve tri poruke proveravaju doktestovi.</p>`],
      ["Kako se pozivalac snalazi", `
        <p>Brojač postane <code>Cell&lt;usize&gt;</code>, jer se on menja i kroz običnu pozajmicu, a beleška se kopira. Program radi, što proverava test <code>what_the_caller_pays_for_fn</code>. Ali to su dva zaobilaženja kod <b>svakog</b> pozivaoca, zbog dve reči kod autora.</p>`],
      ["Kada je Fn prava reč", `
        <p>Kad funkcija zatvorenje zaista zove sa više mesta odjednom, ili ga drži u polju i zove kroz <code>&amp;self</code>. Primeri su u figuri u tabu Dublje.</p>`],
    ],
    frames({ note }) {
      const bounds = ["impl Fn", "impl Fn"], job = "job: impl Fn() -> Option<T>,", spare = "spare: impl Fn() -> T,", ON = { bound: "active" };
      const bad = { call: "compare", bound: "seen", res: "E0594" }, bad2 = { call: "compare", bound: "seen", res: "E0507" };
      const e1 = ["E0594: cannot assign to `tries`, as it is a captured variable", "in a `Fn` closure"], e2 = ["E0507: cannot move out of `note`, a captured variable", "in an `Fn` closure"];
      return [
        { bounds, rows: [ON, ON], hl: [job, spare], say: `Oba parametra su ${code("impl Fn")}. To znači: zatvorenje koje sme da se zove koliko god puta, i sa više mesta odjednom.` },
        { bounds, rows: [{ bound: "seen" }, { bound: "seen" }], note: "retry zove redom, jedan poziv za drugim", hl: ["if let Some(value) = job() {", "    spare()"], say: `Telo tu slobodu ne koristi: posao ide redom, a rezerva jednom. Prevodiocu to ne smeta, pa je funkcija sama po sebi ispravna.` },
        { bounds, rows: [{ call: "active", bound: "seen" }, {}], hl: ["tries += 1;"], say: `Sada pozivalac. Njegov posao pri svakom pozivu poveća ${code("tries")}, dakle menja ono što je zapamtio.` },
        { bounds, rows: [bad, {}], err: e1, hl: ["tries += 1;", job], say: `Uz ${code("Fn")} zatvorenje svoju okolinu sme samo da čita, jer bi dva poziva mogla da teku istovremeno. Ovde to nikad ne bi bio slučaj, ali potpis kaže da može.` },
        { bounds, rows: [bad, { call: "active", bound: "seen" }], err: e1, hl: ["|| note,"], say: `Drugo zatvorenje predaje belešku ${code(note)}. Posle toga je više nema.` },
        { bounds, rows: [bad, bad2], err: e2, hl: ["|| note,", spare], say: `Ni to ne može: ${code("Fn")} obećava da poziv može da se ponovi, a predati se može samo jednom.` },
        { bounds, rows: [bad, bad2], err: e2, note: "poslatih računa: 0, jer se program ne prevodi", end: "compare", hl: [job, spare], answer: "E0594, E0507", say: `Oba zatvorenja su razumna, i nijedno ne bi smetalo onome što ${code("retry")} radi. Smeta potpis.` },
      ];
    },
    draw: board,
  };

  // ---------- 2. svuda FnOnce ----------
  const allOnce = {
    id: "fnonce", tab: "2. Svuda FnOnce", name: "impl FnOnce za oba", file: "all_once", fails: "E0382", title: "Blago prema svima, a petlja ne može", height: H,
    lead: "Druga krajnost: <code>FnOnce</code> prima svako zatvorenje, pa se stavi svuda. Pozivalac je zadovoljan. Greška se sada javi u samoj funkciji.",
    pro: "Nijedan pozivalac ne može da pogreši: prolazi i ono što čita, i ono što menja, i ono što predaje", con: "Funkcija sme da ga pozove samo jednom, a posao mora da se ponovi",
    article: [
      ["Zašto jedan poziv troši posao", `
        <p><code>FnOnce</code> se zove preko <code>self</code>, a ne preko pozajmice. Poziv preuzme zatvorenje, zajedno sa svim što pamti. Zato <code>job</code> posle prvog prolaza kroz petlju više ne postoji, i drugi prolaz je upotreba premeštene vrednosti: E0382.</p>`],
      ["Greška je na pravom mestu", `
        <p>Za razliku od prvog rešenja, ovde kvar vidi autor, i to odmah. Zato je dobro krenuti od <code>FnOnce</code> i popuštati samo kad se telo pobuni. Obrnutim putem, od <code>Fn</code>, telo se nikad ne pobuni, a pobune se korisnici.</p>`],
      ["Pazi na savet", `
        <p>Poruka predlaže: <i>consider moving the expression out of the loop so it is only moved once</i>. To bi se prevelo, ali bi posao bio pozvan jednom, pre petlje, i ponavljanja više ne bi bilo. Prevodilac ne zna da je ponavljanje svrha funkcije. Prava popravka je druga reč u potpisu.</p>`],
      ["Prevodilac ne broji prolaze", `
        <p>Greška je ista i kad je <code>limit</code> jedan. Prevodilac vidi petlju koja može da se ponovi, a vrednost promenljive ne zna.</p>`],
    ],
    frames({ limit }) {
      const bounds = ["impl FnOnce", "impl FnOnce"], job = "job: impl FnOnce() -> Option<T>,", spare = "spare: impl FnOnce() -> T,", ON = { bound: "active" };
      const ok = { call: "seen", bound: "seen", res: "prolazi" }, bad = { call: "seen", bound: "compare", res: "E0382" };
      const err = ["E0382: use of moved value: `job`", "`job` moved due to this call, in previous iteration of loop"], log = [["job()", "active"]];
      const after = limit > 1 ? [["job()", "seen"], ["job više ne postoji", "compare"]] : [["job()", "compare"]];
      const small = after.map(([t, s]) => [t === "job više ne postoji" ? "job je potrošen" : t, s]);
      return [
        { bounds, rows: [ON, ON], hl: [job, spare], say: `Oba parametra su ${code("impl FnOnce")}: zatvorenje koje sme da se pozove bar jednom. To važi za svako, pa je ovo najblaži mogući uslov.` },
        { bounds, rows: [{ call: "active", bound: "seen", res: "prolazi" }, {}], hl: ["tries += 1;"], say: `Posao koji menja ${code("tries")} sada prolazi.` },
        { bounds, rows: [ok, { call: "active", bound: "seen", res: "prolazi" }], hl: ["|| note,"], say: `Prolazi i rezerva koja predaje belešku. Kod pozivaoca je sve u redu, bez kopije i bez ${code("Cell")}.` },
        { bounds, rows: [ok, ok], log, hl: ["for _ in 0..limit {", "if let Some(value) = job() {"], say: `Sada telo funkcije. Prvi poziv preuzme ${code("job")}. Posle njega ta promenljiva nema šta da ponudi.` },
        { bounds, rows: [bad, ok], log: small, err, hl: ["if let Some(value) = job() {", job], say: `${limit > 1 ? "Drugi prolaz traži isti posao, a on je potrošen." : "Dozvoljen je samo jedan pokušaj, ali prevodilac to ne zna. Petlja bi mogla da se ponovi, i tada posla više ne bi bilo."} Prevodilac staje ovde, u ${code("retry")}, a ne kod pozivaoca.` },
        { bounds, rows: [bad, ok], log: small, err, note: "poslatih računa: 0, jer se program ne prevodi", end: "compare", hl: [job], answer: "E0382", say: `Za ${code("spare")} je ${code("FnOnce")} tačan. Za ${code("job")} nije, jer telo od njega traži više nego što je u potpisu dogovoreno.` },
      ];
    },
    draw: board,
  };

  // ---------- 3. prema upotrebi ----------
  const byUse = {
    id: "upotreba", tab: "3. Prema upotrebi", name: "FnMut za posao, FnOnce za rezervu", file: "by_use", title: "Svaki parametar traži samo ono što telo koristi", height: H, best: true,
    lead: "<code>job</code> se zove u petlji, pa je <code>FnMut</code>. <code>spare</code> se zove najviše jednom, pa je <code>FnOnce</code>. Potpis tačno opisuje telo.",
    pro: "Pozivalac broji i predaje bez zaobilaženja, a potpis kaže koliko će puta šta biti pozvano", con: "Ako funkcija kasnije zatreba više, stroži uslov kvari tuđi kod",
    article: [
      ["Pravilo", `
        <p>Pogledaj svaki parametar u telu i pitaj koliko se puta zove. Najviše jednom: <code>FnOnce</code>. Više puta, jedan za drugim: <code>FnMut</code>. Sa više mesta odjednom, ili kroz <code>&amp;self</code>: <code>Fn</code>. Isto savetuje i dokumentacija za ova tri trait-a.</p>`],
      ["Zašto se ne gubi nijedan pozivalac", `
        <p>Svako <code>Fn</code> zatvorenje je ujedno i <code>FnMut</code>, a svako <code>FnMut</code> i <code>FnOnce</code>. Ko samo čita, prolazi svuda (test <code>a_reader_fits_everywhere</code>). Blaži uslov zato samo <b>dodaje</b> dozvoljena zatvorenja.</p>`],
      ["Potpis je i dokumentacija", `
        <p><code>spare: impl FnOnce() -&gt; T</code> kaže korisniku nešto što bi inače pisalo u komentaru: rezerva se ne računa više puta. A <code>job: impl FnMut</code> kaže: ovo će se možda ponoviti, pa pazi šta radi.</p>`],
      ["Zamke", `
        <ul><li><b><code>mut</code> ispred parametra.</b> <code>FnMut</code> se zove preko <code>&amp;mut self</code>, pa mora <code>mut job</code>. To je stvar funkcije i pozivalac ga ne vidi.</li>
        <li><b>Posao treba i posle poziva.</b> <code>retry(2, &amp;mut job, …)</code>: i <code>&amp;mut job</code> je <code>FnMut</code>, pa <code>job</code> ostaje kod pozivaoca. Test <code>a_job_can_be_lent</code>.</li>
        <li><b>Rekurzija ne traži <code>Fn</code>.</b> Dovoljno je <code>job: &amp;mut impl FnMut(u32)</code>, prosleđeno dalje. Test <code>recursion_needs_only_fnmut</code>.</li>
        <li><b><code>FnOnce</code> ne znači da će biti pozvan.</b> Kad posao uspe, rezerva se samo oslobodi, zajedno sa beleškom.</li></ul>`],
      ["Beleška se zaista ne kopira", `
        <p>Test <code>the_note_is_moved_not_copied</code> poredi adresu teksta pre poziva i u rezultatu. Ista je. Uz <code>Fn</code> i <code>note.clone()</code> bila bi druga.</p>`],
    ],
    frames(input) {
      const { limit, note } = input, bounds = ["impl FnMut", "impl FnOnce"], job = "mut job: impl FnMut() -> Option<T>,", spare = "spare: impl FnOnce() -> T,";
      const ok = { call: "seen", bound: "seen", res: "prolazi" }, k = firstOk(input), log = [];
      const f = [
        { bounds, rows: [{ bound: "active" }, { bound: "active" }], hl: [job, spare], say: `Uslovi su prepisani iz tela: ${code("job")} stoji u petlji, pa je ${code("FnMut")}, a ${code("spare")} na kraju, pa je ${code("FnOnce")}.` },
        { bounds, rows: [{ call: "active", bound: "seen", res: "prolazi" }, {}], hl: ["tries += 1;"], say: `${code("FnMut")} dozvoljava izmenu, jer dva poziva nikad ne teku istovremeno. Brojač je obična promenljiva.` },
        { bounds, rows: [ok, { call: "active", bound: "seen", res: "prolazi" }], hl: ["|| note,"], say: `${code("FnOnce")} dozvoljava predaju, jer drugog poziva neće biti. Beleška ne mora da se kopira.` },
      ];
      for (let i = 0; i < (k < 0 ? limit : k + 1); i++) {
        const good = i === k;
        log.push([`${i + 1}: ${reply(input, i)}`, good ? "found" : "seen"]);
        f.push({ bounds, rows: [{ ...ok, call: "active" }, ok], tries: i + 1, log: log.map((x, j) => (j === i && !good ? [x[0], "active"] : x)), hl: ["if let Some(value) = job() {"], say: good ? `Pokušaj ${code(i + 1)}: server prima račun. Posao vraća ${code("Some")}, i petlja se tu prekida.` : `Pokušaj ${code(i + 1)}: server ne prima. Posao je usput povećao ${code("tries")}, i ostaje spreman za sledeći poziv.` });
      }
      const n = k < 0 ? limit : k + 1;
      if (k < 0) f.push({ bounds, rows: [ok, { ...ok, call: "active" }], tries: n, given: true, log: [...log], out: [note, "active"], hl: ["    spare()"], say: `Pokušaja više nema. ${code("spare")} se zove prvi i jedini put, i predaje belešku.` });
      const answer = outcome(input);
      f.push({ bounds, rows: [ok, ok], tries: n, given: k < 0, log: [...log], out: [answer, "found"], note: k < 0 ? "rezerva je pozvana jednom, a beleška nije kopirana" : "rezerva nije pozvana, pa je beleška oslobođena bez upotrebe", end: "seen", hl: k < 0 ? ["    spare()"] : ["return value;"], answer, say: `Rezultat: ${code(answer)}. Oba zatvorenja su napisana onako kako bi ih svako prvo napisao, i nijedno nije moralo da se prilagođava potpisu.` });
      return f;
    },
    draw: board,
  };

  const compare = {
    verdictTitle: "Izabrano: uslov prema tome kako se zatvorenje zove",
    verdict: () => `<p>Prva dva rešenja se ne prevode, i to na suprotnim stranama: uz <code>Fn</code> ne može pozivalac, a uz <code>FnOnce</code> svuda ne može funkcija. Izabrano uzima za svaki parametar najblaži uslov koji telu dopušta da radi.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad se funkcija kasnije menja. Ako <code>spare</code> jednog dana zatreba dvaput, <code>FnOnce</code> mora da postane <code>FnMut</code>, i svako ko je predavao vrednost dobije grešku. U javnoj biblioteci to je izmena koja kvari tuđi kod.</li>
      <li><b>Gde još:</b> <code>FnMut</code> ne može da se podeli između niti. Ako je uporedno ponavljanje u planu, pošteno je odmah tražiti <code>Fn + Sync</code> i to reći.</li>
      <li><b>Obrnuto je bezbolno:</b> iz <code>Fn</code> u <code>FnMut</code> sme se uvek preći, jer svi stari pozivi i dalje prolaze.</li>
      <li><b>Brzina nije merena.</b> Bira se između onoga što se prevodi i onoga što se ne prevodi.</li></ul>`,
    article: [
      ["Ko dobija grešku", `
        <table><thead><tr><th>zatvorenje radi</th><th>traži se Fn</th><th>traži se FnMut</th><th>traži se FnOnce</th></tr></thead><tbody>
        <tr><td>samo čita</td><td>prolazi</td><td>prolazi</td><td>prolazi</td></tr>
        <tr><td>menja zapamćeno</td><td><b>E0594</b></td><td>prolazi</td><td>prolazi</td></tr>
        <tr><td>predaje zapamćeno</td><td><b>E0507</b></td><td><b>E0507</b></td><td>prolazi</td></tr>
        <tr><td><i>funkcija ga zove u petlji</i></td><td>prolazi</td><td>prolazi</td><td><b>E0382</b></td></tr></tbody></table>
        <p>Prva tri reda su greške kod pozivaoca, a poslednji kod autora. Brojevi važe za zatvorenje napisano u samom pozivu; iz promenljive je to E0525.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>svuda Fn</th><th>svuda FnOnce</th><th>prema upotrebi</th></tr></thead><tbody>
        <tr><td>posao čita iz iteratora</td><td>pozivalac uvodi <code>RefCell</code></td><td>petlja i dalje ne može</td><td>radi</td></tr>
        <tr><td>rezerva predaje otvoren fajl</td><td>ne može, fajl nema <code>Clone</code></td><td>radi</td><td>radi</td></tr>
        <tr><td>pokušaji iz dve niti</td><td>dodaje se <code>Sync</code></td><td>ne može</td><td>posao mora u <code>Fn + Sync</code></td></tr>
        <tr><td>posao se čuva za kasnije</td><td colspan="3">isto u sva tri: parametar tipa ili <code>Box&lt;dyn …&gt;</code>, i pitanje ko ga zove</td></tr>
        <tr><td>između pokušaja se čeka</td><td colspan="3">bez izmene uslova; čekanje je u petlji</td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <ul><li><b><code>FnOnce</code></b>: <code>Option::unwrap_or_else</code>, <code>Entry::or_insert_with</code>, <code>thread::spawn</code>. Svaka zove najviše jednom.</li>
        <li><b><code>FnMut</code></b>: <code>Vec::retain</code>, <code>Iterator::map</code>, <code>iter::from_fn</code>. Zovu redom, za svaki element.</li>
        <li><b><code>Fn</code></b>: <code>panic::set_hook</code> traži <code>Fn(…) + Sync + Send</code>, jer panika može da se desi u dve niti u isto vreme.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>fn() -&gt; T</code>, pokazivač na funkciju.</b> Prima samo ono što ništa ne pamti, pa je stroži i od <code>Fn</code>. Vidi <a href="../../memory/fn_traits/index.html">Fn, FnMut and FnOnce</a>.</li>
        <li><b><code>&amp;mut dyn FnMut()</code> umesto <code>impl FnMut()</code>.</b> Isti uslov, drugačije prosleđen. To je pitanje sa strane <a href="../dispatch/index.html">Enum, dyn or generics for dispatch</a>.</li>
        <li><b>Vrednost umesto zatvorenja.</b> Ako je beleška već gotova, <code>spare: T</code> je prostije od <code>impl FnOnce() -&gt; T</code>. Zatvorenje vredi kad rezerva nešto košta, pa ne treba da se računa uzalud.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  // Objavljena funkcija menja uslov: koji od tri stara poziva i dalje prolazi.
  const KINDS = ["Fn", "FnMut", "FnOnce"], USERS = [["samo čita", 0], ["broji pozive", 1], ["predaje vrednost", 2]];
  const evolve = {
    label: "Izmena uslova kad funkciju već neko koristi", height: 290,
    frames: () => [
      { at: 0, say: "Prva verzija traži <code>Fn</code>. Prolazi samo pozivalac koji čita. Ostala dva bi hteli da je koriste, ali ne mogu." },
      { at: 1, from: 0, say: "Druga verzija traži <code>FnMut</code>. Niko nije izgubljen, a dodat je onaj koji broji. Prelaz na blaži uslov ne kvari nijedan postojeći poziv." },
      { at: 2, from: 1, say: "Treća traži <code>FnOnce</code>, i prolaze sva tri. Ali funkcija sada sme da zove samo jednom." },
      { at: 1, from: 2, bad: true, say: "Posle godinu dana funkciji zatreba drugi poziv, pa se vrati na <code>FnMut</code>. Ko je predavao vrednost, posle nadogradnje dobija E0507 u kodu koji nije menjao. Doktest radi baš to." },
      { at: 0, from: 1, bad: true, say: "Povratak na <code>Fn</code> pokvari i onoga koji broji. Zato se na blaži uslov prelazi kad god se poželi, a na stroži samo uz novu glavnu verziju." },
    ],
    draw(f) {
      const m = [label("l0", 16, 30, "uslov u potpisu"), label("l1", 16, 122, "tuđi pozivi")];
      KINDS.forEach((k, i) => m.push(mark.cell(`k${i}`, 16 + i * 250, 42, 228, 44, k, { size: 16, state: f.at === i ? (f.bad ? "compare" : "active") : "idle" })));
      if (f.from != null) { const right = f.at > f.from, a = 16 + f.from * 250, b = 16 + f.at * 250; m.push(mark.link("step", right ? a + 230 : a - 2, 64, right ? b - 3 : b + 231, 64, { arrow: true, state: f.bad ? "compare" : "active" })); }
      USERS.forEach(([t, need], i) => {
        const y = 134 + i * 50, ok = f.at >= need, lost = !ok && f.bad && f.from >= need;
        m.push(mark.cell(`u${i}`, 16, y, 300, 40, t, { size: 14, state: ok ? "seen" : lost ? "compare" : "idle" }), mark.cell(`v${i}`, 332, y, 412, 40, ok ? "prevodi se" : lost ? "do juče radilo, sada E0594 ili E0507".replace("E0594 ili E0507", need === 1 ? "E0594" : "E0507") : "ne može", { size: 14, state: ok ? "found" : lost ? "compare" : "ghost" }));
      });
      return m;
    },
  };
  const BODY = [["spare() na kraju", "FnOnce", "najviše jedan poziv"], ["job() u petlji", "FnMut", "pozivi idu redom"], ["walk(child, job) rekurzivno", "&mut FnMut", "i dalje redom"], ["(self.action)() uz &self", "Fn", "&self ne da izmenu"], ["job() iz dve niti", "Fn + Sync", "pozivi teku uporedo"]];
  const reading = {
    label: "Od tela do uslova", height: 306,
    frames: () => [
      { n: 1, say: "Prvo pogledaj gde se parametar zove. Jedan poziv, na jednom mestu, van petlje: <code>FnOnce</code>." },
      { n: 2, say: "U petlji se zove više puta, ali novi poziv počne tek kad se prethodni završi: <code>FnMut</code>." },
      { n: 3, say: "Funkcija koja zove samu sebe prosleđuje isti posao dalje. Ni tu nema dva poziva odjednom, pa je dovoljno <code>&amp;mut impl FnMut</code>." },
      { n: 4, say: "Zatvorenje u polju, a metoda ima <code>&amp;self</code>. Kroz deljenu pozajmicu <code>FnMut</code> ne može da se pozove (E0596). Ili <code>Fn</code>, ili metoda mora da traži <code>&amp;mut self</code>." },
      { n: 5, say: "Iz više niti: <code>FnMut</code> daje E0499, jer bi dve niti menjale isto. <code>Fn + Sync</code> prolazi. Oba slučaja su doktestovi." },
    ],
    draw(f) {
      const X = [16, 326, 494], W = [298, 156, 250], m = ["telo funkcije", "uslov", "zašto"].map((t, i) => label(`h${i}`, X[i], 26, t));
      BODY.forEach((r, i) => r.forEach((t, k) => m.push(mark.cell(`c${i}_${k}`, X[k], 36 + i * 52, W[k], 42, i < f.n ? t : "", { size: 14, state: i >= f.n ? "ghost" : i === f.n - 1 ? (k === 1 ? "found" : "active") : "seen" }))));
      return m;
    },
  };

  LC.start({
    title: "Least demanding closure bound", group: "Ownership and borrowing", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "FnOnce ako funkcija zatvorenje zove jednom, FnMut ako ga zove redom više puta, a Fn tek kad ga zove uporedo ili kroz &self.",
    input: {
      fields: [{ id: "limit", label: "pokušaja", size: 3 }, { id: "answers", label: "server prima", size: 18 }, { id: "note", label: "beleška", size: 20 }],
      presets: [
        { label: "Uspeva iz trećeg", values: { limit: "3", answers: "ne, ne, da", note: "sačuvano na kasi" } },
        { label: "Nijednom ne prima", values: { limit: "3", answers: "ne, ne, ne", note: "sačuvano na kasi" } },
        { label: "Odmah", values: { limit: "4", answers: "da", note: "pošalji kasnije" } },
        { label: "Jedan pokušaj", values: { limit: "1", answers: "ne, da", note: "zovi podršku" } },
        { label: "Pet pokušaja", values: { limit: "5", answers: "ne, ne, ne, ne, da", note: "sačuvano na kasi" } },
      ],
      parse({ limit, answers, note }) {
        if (!/^[1-5]$/.test(limit.trim())) throw new Error("Broj pokušaja je od 1 do 5.");
        const list = answers.toLowerCase().split(/[\s,]+/).filter(Boolean);
        const strange = list.find((t) => t !== "da" && t !== "ne");
        if (strange) throw new Error(`„${strange}“: server prima ili ne, pa piši da ili ne.`);
        if (list.length > 5) throw new Error("Za prikaz najviše pet odgovora.");
        const text = note.trim();
        if (!text || text.length > 20) throw new Error("Beleška ima od 1 do 20 znakova.");
        // Što nije navedeno, server ne prima.
        return { limit: Number(limit), answers: Array.from({ length: 5 }, (_, i) => list[i] === "da"), note: text };
      },
      random(rnd) {
        return { limit: 1 + Math.floor(rnd() * 5), answers: Array.from({ length: 5 }, () => rnd() < 0.3), note: ["na kasi", "kasnije", "zovi podršku"][Math.floor(rnd() * 3)] };
      },
      // Dva rešenja se ne prevode; ostalo je prvi uspeh među dozvoljenim pokušajima, ili beleška.
      valid({ limit, answers, note }, answer, { id }) {
        if (id === "fn") return answer === "E0594, E0507";
        if (id === "fnonce") return answer === "E0382";
        for (let i = 0; i < limit; i++) if (answers[i]) return answer === `primljeno iz ${i + 1}. pokušaja`;
        return answer === note;
      },
    },
    scenes: [task, allFn, allOnce, byUse],
    compare,
    deep: {
      title: "Least demanding closure bound, dublje",
      figures: { "Rešenje": evolve, "Kako se implementira": reading },
      article: [
        ["Problem", `
          <p>Ko piše funkciju koja prima zatvorenje, mora u potpisu da izabere jednu od tri reči. Pogrešan izbor se često ne vidi: <code>Fn</code> se uvek prevede, a tek korisnik sazna da ne sme da broji. Tada je potpis već objavljen.</p>`],
        ["Rešenje", `
          <p>Traži najmanje. Uslov treba da opiše kako funkcija zatvorenje <b>zove</b>, a ne kakvo zatvorenje autor zamišlja. Usput se dobija i prostor za kasnije, ali samo u jednom smeru:</p>`],
        ["Analogija", `
          <p>Pozajmljivanje bušilice. Ako kažeš „treba mi jednom“, svako će ti je dati, i onaj ko ima burgiju koja se posle baca. Ako kažeš „treba mi cele nedelje, i možda će raditi dvojica“, mnogi će odbiti. Ko traži nedelju, a buši jednu rupu, ostao je bez pomoći koju je mogao da dobije.</p>`],
        ["Struktura", `
          <ul><li><b>Funkcija</b>: <code>retry</code>. Zna koliko puta i kojim redom zove.</li>
          <li><b>Uslov</b>: reč u potpisu. Jedino što obe strane vide.</li>
          <li><b>Zatvorenje</b>: piše ga pozivalac. Prevodilac iz tela zaključi šta ume; autor zatvorenja to ne navodi.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Funkcija ili metoda prima zatvorenje, naročito ako je javna.</li>
          <li>Pozivaoci uvode <code>Cell</code>, <code>RefCell</code> ili <code>clone()</code> samo da bi se poziv preveo. To je znak da je uslov prestrog.</li>
          <li><b>Ne:</b> kad je stroži uslov deo dogovora. Spisak obrada koji više niti poziva treba da traži <code>Fn + Send + Sync</code>, i kad ga danas zove samo jedna.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>Napiši telo, a u potpis stavi <code>FnOnce</code>.</li>
          <li>Ako prevodilac kaže E0382, pređi na <code>FnMut</code> i dodaj <code>mut</code>.</li>
          <li>Ako kaže E0596 ili E0499, pogledaj da li ti zaista trebaju uporedni pozivi, ili samo <code>&amp;mut</code> na pravom mestu.</li>
          <li>Tek ako trebaju, pređi na <code>Fn</code>.</li>
          <li>U testu pozovi funkciju zatvorenjem koje menja, ili predaje. Takav test pada čim neko uslov pooštri.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> <code>tries</code> je običan broj, a <code>note</code> se ne kopira.</li>
          <li><b>Za:</b> iz potpisa <code>retry</code> se vidi šta se ponavlja, a šta ne.</li>
          <li><b>Protiv:</b> <code>FnOnce</code> obavezuje funkciju: drugi poziv kasnije nije sitna izmena.</li>
          <li><b>Protiv:</b> <code>FnMut</code> pušta i posao koji pri svakom pozivu radi nešto drugo. Ako to funkciji smeta, <code>Fn</code> donekle štiti, ali ne potpuno, jer <code>Cell</code> prolazi i tada.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../../memory/fn_traits/index.html"><b>Fn, FnMut and FnOnce</b></a>: šta poziv radi sa onim što zatvorenje pamti, na stack-u i heap-u.</li>
          <li><a href="../../memory/closures/index.html"><b>Closures</b></a>: šta se pamti kao pogled, a šta se preuzima.</li>
          <li><a href="../scoped_access/index.html"><b>Closure scope instead of returned guard</b></a>: funkcija kojoj je posao zatvorenje, i zove ga najviše jednom.</li>
          <li><a href="../flexible_params/index.html"><b>Flexible parameters</b></a>: isto pravilo za obične vrednosti. Traži onoliko koliko koristiš.</li>
          <li><a href="../option_combinators/index.html"><b>Option combinators instead of nested match</b></a>: mesto gde se <code>FnOnce</code> svakodnevno koristi.</li>
          <li><a href="../scoped_threads/index.html"><b>Scoped threads instead of Arc</b></a>: šta još treba kad zatvorenje ide u drugu nit.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/ops/trait.FnOnce.html" target="_blank" rel="noopener">FnOnce</a>, <a href="https://doc.rust-lang.org/std/ops/trait.FnMut.html" target="_blank" rel="noopener">FnMut</a>, <a href="https://doc.rust-lang.org/std/ops/trait.Fn.html" target="_blank" rel="noopener">Fn</a>, <a href="https://doc.rust-lang.org/book/ch13-01-closures.html" target="_blank" rel="noopener">Closures</a> u knjizi, i <a href="https://doc.rust-lang.org/error_codes/E0525.html" target="_blank" rel="noopener">E0525</a>.</p>`],
      ],
    },
  });
})();
