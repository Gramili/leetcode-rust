// Return the input on failure: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/std/${path}" target="_blank" rel="noopener">${t}</a>`;
  const show = (j) => `${j.name} ${j.pages}`;
  const total = (m, b, k, l) => `glavni: ${m}, rezervni: ${b}, kod pozivaoca: ${k}, nestalo: ${l}`;
  const sum = (list) => list.reduce((n, j) => n + j.pages, 0);

  // ---------- zajednički crtež ----------
  // Svaki posao je jedna kutija koja se seli: spisak, ruka pozivaoca, pa jedan od četiri reda desno.
  const ROWS = ["main", "backup", "kept", "lost"], rowY = (r) => 32 + r * 70, slotX = (i) => 390 + i * 90, W = 84, H = 34;
  const HAND = { x: 150, y: 28, w: 98, h: 42 }, NOTE = { x: 150, y: 194, w: 170, h: 54 };
  /** `at[i]` je [mesto, redni broj] posla i; `copy` je isto to za prepisan primerak. */
  const board = (f, input) => {
    const m = [label("l0", 16, 22, "poslovi"), label("lh", 150, 22, "u ruci"), label("ln", 150, 186, "ishod poziva")];
    [`glavni red, mesta: ${input.a}`, `rezervni red, mesta: ${input.b}`, "ostalo kod pozivaoca", "nestalo"].forEach((t, r) => m.push(label(`r${r}`, 390, rowY(r) - 8, t)));
    input.jobs.forEach((_, i) => m.push(mark.cell(`g${i}`, 16, 32 + i * 44, W, H, "", { state: "ghost" })));
    [input.a, input.b].forEach((n, r) => { for (let i = 0; i < n; i++) m.push(mark.cell(`s${r}_${i}`, slotX(i), rowY(r), W, H, "", { state: "idle" })); });
    m.push(mark.cell("hand", HAND.x, HAND.y, HAND.w, HAND.h, "", { state: f.empty ? "compare" : "idle" }));
    const spot = ([where, k]) => (where === "list" ? [16, 32 + k * 44] : where === "hand" ? [157, 32] : where === "copy" ? [157, 104] : [slotX(k), rowY(ROWS.indexOf(where))]);
    const put = (key, place, j, copy) => {
      if (!place) return;
      const [x, y] = spot(place), state = place[0] === "lost" ? "compare" : copy && place[0] === "copy" ? "compare" : key === f.hot ? "active" : ["main", "backup", "kept"].includes(place[0]) ? "found" : "idle";
      m.push(mark.cell(key, x, y, W, H, show(j), { size: 12, state }));
    };
    input.jobs.forEach((j, i) => { put(`j${i}`, f.at[i], j); put(`c${i}`, f.copies?.[i], j, true); });
    if (f.copies && Object.values(f.copies).some((c) => c?.[0] === "copy")) m.push(label("lc", 150, 96, "kopija"));
    if (f.to != null) m.push(mark.link("go", 250, 49, 386, rowY(f.to) + 17, { arrow: true, state: f.bad ? "compare" : "active" }));
    m.push(...box("note", NOTE, f.note?.[0] ?? "još ništa", { lines: [f.note?.[1] ?? "posao nije predat"], state: f.note?.[2] ?? "idle" }));
    if (f.copied != null) m.push(mark.text("cp", 150, 274, `prepisano strana: ${f.copied}`, { size: 14, cls: "strong", state: f.copied ? "active" : "idle" }));
    return m;
  };
  const start = (input) => input.jobs.map((_, i) => ["list", i]);
  /** Gde posao i završi kad ništa ne sme da nestane. */
  const goal = ({ a, b }, i) => (i < a ? ["main", i] : i < a + b ? ["backup", i - a] : ["kept", i - a - b]);
  const goodTotal = ({ jobs: { length: n }, a, b }) => { const m = Math.min(n, a), s = Math.min(n - m, b); return total(m, s, n - m - s, 0); };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Red je pun. Gde je sada posao?", height: 292,
    lead: "Poslovi za štampu idu u glavni red, a kad u njemu nema mesta, u rezervni. Red prima posao u vlasništvo. Šta je sa poslom kad ga ne primi?",
    article: [
      ["Šta se tačno traži", `
        <p>Svaki posao ima ime i broj strana. Šalje se redom: prvo u glavni red, a ako je pun, u rezervni. Što ne stane ni tamo, ostaje kod pozivaoca, koji može da pokuša ponovo ili da javi čoveku.</p>
        <p>Pravilo je jedno: <b>zbir na kraju mora da bude jednak broju poslova</b>. Posao sme da bude u nekom redu ili kod pozivaoca, ali ne sme da ga nigde nema.</p>`],
      ["Zašto je pitanje baš o neuspehu", `
        <p>Red zadržava posao dugo posle poziva, pa mu nije dovoljna pozajmica: traži celu vrednost. Dok sve staje, o tome se ne razmišlja. Kad ne stane, vrednost je već <b>unutar</b> funkcije koja nema šta sa njom, a pozivalac, koji bi znao šta dalje, ostao je bez nje.</p>
        <p>Isti položaj ima svaka funkcija koja uzima vrednost a može da ne uspe: slanje kroz kanal, pretvaranje bajtova u tekst, upis u ćeliju koja se puni samo jednom.</p>`],
    ],
    frames(input) {
      const { jobs, a, b } = input, n = jobs.length, f = [], at = start(input);
      f.push({ at: [...at], say: `Poslova ima ${code(n)}. U glavni red staje ${code(a)}, u rezervni ${code(b)}. Uz ime piše broj strana.` });
      for (let i = 0; i < Math.min(n, a); i++) at[i] = ["main", i];
      f.push({ at: [...at], note: ["primljeno", "ima mesta", "found"], say: `Dok u glavnom redu ima mesta, posao promeni vlasnika i pozivalac na njega može da zaboravi.` });
      if (n > a) {
        at[a] = ["hand", 0];
        f.push({ at: [...at], hot: `j${a}`, to: 0, bad: true, note: ["nema mesta", `${jobs[a].name}: čiji je?`, "compare"], say: `${code(show(jobs[a]))} je sledeći, a mesta nema. Red ga nije zadržao. Ako ga nema ni pozivalac, posao više ne postoji nigde.` });
        for (let i = a; i < Math.min(n, a + b); i++) at[i] = ["backup", i - a];
        f.push({ at: [...at], note: ["drugi pokušaj", "traži isti posao", "active"], say: `Rezervni red pomaže samo ako pozivalac i dalje ima <b>isti posao</b> u ruci. Tada u njega staje još ${code(Math.min(n - a, b))}.` });
      }
      for (let i = a + b; i < n; i++) at[i] = ["kept", i - a - b];
      f.push({ at: [...at], note: ["zbir se slaže", `poslova: ${n}`, "found"], answer: goodTotal(input), say: n > a + b ? `Ostatak nije propao: pozivalac ga još ima i može da pokuša kasnije. Svaki od ${code(n)} poslova je na tačno jednom mestu.` : `Svaki od ${code(n)} poslova je na tačno jednom mestu, i ništa nije nestalo.` });
      return f;
    },
    draw: board,
  };

  // ---------- 1. gola greška ----------
  const TRY = "if main.push(job).is_err() {", DROP = "return Err(Full);";
  const lost = {
    id: "nestane", tab: "1. Gola greška", name: "Err(Full)", file: "lost", title: "Greška stigne, a posao ne", height: 292,
    lead: "<code>push</code> uzima posao i vraća <code>Result</code>. Greška pošteno kaže da nema mesta. Ne kaže da je posao upravo pušten.",
    pro: "Najmanji tip greške; dovoljno kad se odbijena vrednost ionako baca", con: "Posle neuspeha vrednosti nema, pa pozivalac ne može ni da ponovi ni da skrene na drugo mesto",
    article: [
      ["Šta se desi sa poslom", `
        <p><code>push(&amp;mut self, item: T)</code> je vlasnik parametra <code>item</code>. Vrednost koju funkcija poseduje, a nikome je nije predala, na izlazu se pušta. U grani sa <code>return Err(Full)</code> nema nijednog slova o tome, a posledica je najveća u celoj funkciji. Test <code>page_example</code> broji žive poslove posle poziva i potvrđuje da su odbijeni zaista pušteni.</p>`],
      ["Zašto rezervni red stoji prazan", `
        <p>Prvo što bi se napisalo je <code>backup.push(job)</code> u grani za grešku. Prevodilac to odbije:</p>
        <pre><code>error[E0382]: use of moved value: \`job\`
4 |     if main.push(job).is_err() {
  |                  --- value moved here
5 |         let _ = backup.push(job);
  |                             ^^^ value used here after move
help: consider cloning the value if the performance cost is acceptable
4 |     if main.push(job.clone()).is_err() {
  |                     ++++++++</code></pre>
        <p>Greška je tačna, ali predlog leči pozivaoca umesto potpisa. Zato se ovakav <code>push</code> obično završi drugim rešenjem, sa kopijom na svakom pozivu.</p>`],
      ["Kada je ovo sasvim u redu", `
        <ul><li>Kad je vrednost <code>Copy</code>: pozivalac ionako i dalje ima svoju.</li>
        <li>Kad se odbijeno namerno odbacuje, na primer uzorak merenja koji je zastareo dok je čekao.</li>
        <li>Kad funkcija samo gleda, pa prima <code>&amp;T</code>: tada ništa nije ni predato. To je prvo što treba proveriti.</li></ul>`],
    ],
    frames(input) {
      const { jobs, a } = input, at = start(input), f = [];
      let gone = 0;
      f.push({ at: [...at], hl: ["pub fn push(&mut self, item: T) -> Result<(), Full> {"], say: `Iz potpisa: ${code("item: T")} ulazi ceo, a u ${code("Full")} nema mesta ni za šta. Ko pažljivo čita, već ovde vidi da odbijen posao nema kuda.` });
      jobs.forEach((j, i) => {
        if (i < a) {
          at[i] = ["main", i];
          f.push({ at: [...at], hot: `j${i}`, to: 0, note: ["Ok(())", "posao je u redu", "found"], hl: ["self.items.push(item);"], say: i ? `Ima mesta i za ${code(show(j))}.` : `${code(show(j))} staje. Vlasnik je sada red, i to je u redu: zato je i predat.` });
          return;
        }
        at[i] = ["hand", 0];
        if (!gone) f.push({ at: [...at], hot: `j${i}`, to: 0, bad: true, note: ["nema mesta", `mesta: ${a}`, "compare"], hl: ["if self.items.len() == self.room {"], say: `${code(show(j))} je predat, a red je pun. U ovom trenutku ga poseduje funkcija ${code("push")}, u svom parametru ${code("item")}.` });
        at[i] = ["lost", gone++];
        f.push({ at: [...at], hot: `j${i}`, empty: true, note: ["Err(Full)", "bez posla", "compare"], hl: [DROP, ...(gone > 1 ? [TRY] : [])], say: gone > 1 ? `I ${code(show(j))} prolazi isto. Za svaki odbijen posao ostane samo jedan više u brojaču ${code("lost")}.` : `${code("push")} se vraća, i na izlazu pušta ${code("item")}. Pozivalac dobija razlog i <b>praznu ruku</b>.` });
      });
      f.push({ at: [...at], empty: gone > 0, note: ["kraj", gone ? `nestalo: ${gone}` : "sve je stalo", gone ? "compare" : "found"], answer: total(jobs.length - gone, 0, 0, gone), hl: [TRY], say: gone ? `Nestalo je strana: ${code(sum(jobs.slice(a)))}. Rezervni red je sve vreme bio prazan, ali ${code("route")} nije imao šta da mu da.` : `Sve je stalo, pa se nedostatak ne vidi. Tako izgleda i svaki test u kome red nije pun.` });
      return f;
    },
    draw: board,
  };

  // ---------- 2. kopija unapred ----------
  const C1 = "if main.push(job.clone()).is_ok() {", C2 = "if backup.push(job.clone()).is_err() {";
  const copied = {
    id: "kopija", tab: "2. Kopija", name: "clone() pre poziva", file: "copied", title: "Kopija za slučaj da ne uspe", height: 292,
    lead: "<code>push</code> je isti kao malopre. Pozivalac se čuva sam: preda kopiju, a original zadrži dok ne vidi ishod.",
    pro: "Radi i kad je potpis tuđ i ne može da se menja", con: "Kopija se plaća na svakom pozivu, i kad uspe, a vrednost mora da ume Clone",
    article: [
      ["Šta je tačno, a šta skupo", `
        <p>Ishod je ispravan: nijedan posao ne nestane. Ali odluka da se kopira mora da padne <b>pre</b> nego što se zna da li je kopija potrebna. Kad je uspeh običan ishod, skoro svaka kopija je napravljena da bi se odmah bacila.</p>
        <p>Za <code>String</code> i <code>Vec</code> kopija znači novu alokaciju i prepisivanje sadržaja. Test <code>page_example</code> u početnom primeru broji 263 prepisane strane, za poslove koji ih zajedno imaju 153.</p>`],
      ["Šta nema Clone", `
        <p>Otvoren fajl, mrežna veza, <code>JoinHandle</code> niti, čuvar brave, <code>Box&lt;dyn FnOnce()&gt;</code>. Za njih ovo rešenje ne postoji: doktest u <code>lib.rs</code> pokušava sa <code>File</code> i dobija <code>E0277</code>. A baš su poslovi u redu često takvi.</p>`],
      ["Kada je ipak dobro", `
        <p>Kad je funkcija iz tuđe biblioteke i grešku ne vraća sa vrednošću, a vrednost je mala. Kad je velika, stavi je u <code>Arc</code>: tada <code>clone</code> samo uveća brojač, a sadržaj ostaje jedan.</p>`],
    ],
    frames(input) {
      const { jobs, a, b } = input, at = start(input), copies = {}, f = [];
      let n = 0;
      const snap = (o) => f.push({ at: [...at], copies: { ...copies }, copied: n, ...o });
      snap({ hl: ["pub fn route<T: Clone>("], say: `Nov uslov je u potpisu: ${code("T: Clone")}. Samom redu ne treba; treba pozivaocu, jer se ovako čuva od neuspeha.` });
      jobs.forEach((j, i) => {
        at[i] = ["hand", 0]; copies[i] = ["copy", 0]; n += j.pages;
        const first = i === 0, inMain = i < a;
        snap({ hot: `j${i}`, hl: [C1], say: first ? `Original ${code(show(j))} ostaje u ruci, a pravi se kopija, strana: ${code(j.pages)}. Da li će zatrebati, još se ne zna.` : `Kopija za ${code(show(j))}: još strana ${code(j.pages)}.` });
        if (inMain) {
          at[i] = null; copies[i] = ["main", i];
          snap({ to: 0, note: ["Ok(())", "original se baca", "found"], hl: ["continue;"], say: first ? `Primljeno je. U redu je kopija, a original na kraju kruga nestaje. Kopija je bila nepotrebna.` : `Uspelo je, pa se original baca.` });
          return;
        }
        const inBackup = i < a + b;
        copies[i] = inBackup ? ["copy", 0] : null; n += j.pages;
        const more = `Glavni je pun i pustio je kopiju. Original je još tu, pa se za rezervni pravi <b>druga</b>, opet strana ${code(j.pages)}.`;
        if (inBackup) snap({ hot: `j${i}`, to: 0, bad: true, note: ["Err(Full)", "original je tu", "compare"], hl: [C2], say: more });
        at[i] = inBackup ? null : ["kept", i - a - b]; if (inBackup) copies[i] = ["backup", i - a];
        snap({ hot: inBackup ? `c${i}` : `j${i}`, to: inBackup ? 1 : 2, note: inBackup ? ["Ok(())", "original se baca", "found"] : ["Err(Full)", "dvaput odbijen", "compare"], hl: [inBackup ? C2 : "left.push(job);"], say: inBackup ? `Rezervni red prima kopiju, a original opet nestaje.` : `Pun je i rezervni, pa su obe kopije bile uzalud. Original ide u ${code("left")}, bez kopiranja.` });
      });
      snap({ note: ["kraj", "ništa nije nestalo", "found"], answer: goodTotal(input), hl: ["let mut left = Vec::new();"], say: `Ishod je ispravan. Cena: prepisano je strana ${code(n)}, a svi poslovi zajedno imaju ${code(sum(jobs))}.` });
      return f;
    },
    draw: board,
  };

  // ---------- 3. vrednost u grešci ----------
  const GIVE = "return Err(Full(item));", R1 = "let Err(Full(job)) = main.push(job) else {", R2 = "if let Err(Full(job)) = backup.push(job) {";
  const returned = {
    id: "vraceno", tab: "3. Vrednost u grešci", name: "Err(Full(item))", file: "returned", title: "Odbijeno se vraća zajedno sa razlogom", height: 292, best: true,
    lead: "Greška nosi vrednost koja nije primljena. Vlasništvo ode u funkciju, a ako ona nema šta sa njim, vrati se istim putem kao i razlog.",
    pro: "Bez kopije i bez uslova Clone; pozivalac posle neuspeha ima sve što je imao pre poziva", con: "Greška je velika koliko i vrednost, i teže se šalje naviše kroz ?",
    article: [
      ["Ideja", `
        <p>Potpis <code>Result&lt;(), Full&lt;T&gt;&gt;</code> kaže: ili je posao kod mene, ili je kod tebe. Grana za neuspeh ne može da se napiše bez vrednosti: <code>Full</code> se bez nje ne prevodi. Funkcija koja uzima vrednost i može da ne uspe treba tako da se potpiše čim odbijeno nekome vredi.</p>`],
      ["Zašto nema kopije", `
        <p>Premeštanje <code>String</code>-a prenosi tri broja: adresu, dužinu i kapacitet. Slova ostaju gde su bila. Test <code>same_allocation_comes_back</code> poredi adresu pre poziva i posle greške: isti blok na heap-u. Slika istog puta kroz memoriju je na stranici <a href="../../memory/channels_memory/index.html">Channels in memory</a>, gde tekst putuje u drugu nit i nazad.</p>`],
      ["Detalji u Rustu", `
        <p><b>Isto ime u obrascu.</b> <code>let Err(Full(job)) = main.push(job) else { continue; };</code> pravi novu promenljivu <code>job</code> iz greške. Stara je predata i više se ne može koristiti, pa je novo ime preko nje i tačno i čitljivo.</p>
        <p><b>Kraći zapis.</b> Isto se može napisati kao <code>main.push(job).or_else(|Full(job)| backup.push(job))</code>. Zatvorenje dobija odbijen posao i nudi ga sledećem redu; za tri reda se samo doda još jedan <code>or_else</code>.</p>
        <p><b><code>Debug</code> napisan ručno.</b> <code>#[derive(Debug)]</code> bi važio samo za <code>T: Debug</code>, a sadržaj posla bi se pojavio u svakom dnevniku. Ručni ispiše <code>Full(..)</code> za svaki <code>T</code>. Isto radi <code>SendError</code>: ispiše <code>SendError { .. }</code>.</p>`],
      ["Zamke", `
        <ul><li><b>Velika greška.</b> <code>Result</code> mora da ima mesta za veći od dva ishoda, pa i uspešan poziv nosi prostor za ceo <code>T</code>. Clippy na to upozorava pravilom <code>result_large_err</code>. Leči se sa <code>Full&lt;Box&lt;T&gt;&gt;</code>, gde se <code>Box</code> pravi tek u grani za grešku; brojevi su u tabu „Dublje“.</li>
        <li><b>Upitnik.</b> <code>q.push(job)?</code> pošalje posao naviše zajedno sa greškom. Ako funkcija vraća <code>Box&lt;dyn Error&gt;</code>, vrednost mora da bude <code>'static</code>, pa pozajmljen tekst ne prolazi. Ko posao ne želi nazad, neka to i napiše: <code>.map_err(|e| e.to_string())?</code>.</li>
        <li><b><code>.is_err()</code> i <code>.ok()</code></b> puste grešku, a sa njom i posao. Potpis daje mogućnost, ali ne tera nikoga da je iskoristi.</li>
        <li><b>Tajne.</b> Greške se ispisuju. Vidi <a href="../redacted_debug/index.html">Redacted Debug for secrets</a>.</li></ul>`],
    ],
    frames(input) {
      const { jobs, a, b } = input, at = start(input), f = [];
      f.push({ at: [...at], copied: 0, hl: ["pub struct Full<T>(pub T);"], say: `Greška sada ima mesto za jednu vrednost. ${code("Full(job)")} znači: nema mesta, a evo ti posla nazad.` });
      let refused = false;
      jobs.forEach((j, i) => {
        if (i < a) {
          at[i] = ["main", i];
          f.push({ at: [...at], copied: 0, hot: `j${i}`, to: 0, note: ["Ok(())", "posao je u redu", "found"], hl: ["self.items.push(item);"], say: i ? `Staje i ${code(show(j))}.` : `${code(show(j))} staje i seli se u red. Kopija nije pravljena, jer za slučaj neuspeha već postoji put nazad.` });
          return;
        }
        at[i] = ["hand", 0];
        f.push({ at: [...at], copied: 0, hot: `j${i}`, to: 0, bad: true, note: [`Err(Full(${j.name}))`, "posao je vraćen", "compare"], hl: refused ? [R1] : [GIVE, R1], say: refused ? `Glavni je pun, i ${code(show(j))} se vraća u ruku.` : `Glavni red je pun. ${code("push")} pakuje ${code("item")} u grešku, a ${code("let")} ga iz nje izvadi. ${code(show(j))} je opet kod pozivaoca, isti primerak.` });
        refused = true;
        at[i] = goal(input, i);
        f.push(i < a + b ? { at: [...at], copied: 0, hot: `j${i}`, to: 1, note: ["Ok(())", "u rezervnom redu", "found"], hl: [R2], say: `Isti posao se nudi rezervnom redu, i tamo ima mesta.` }
          : { at: [...at], copied: 0, hot: `j${i}`, to: 2, note: [`Err(Full(${j.name}))`, "vraćen i drugi put", "compare"], hl: [R2, "left.push(job);"], say: `I rezervni je pun, i opet vraća posao. ${code("route")} ga čuva u ${code("left")} i predaje svom pozivaocu.` });
      });
      f.push({ at: [...at], copied: 0, note: ["kraj", "ništa nije nestalo", "found"], answer: goodTotal(input), hl: ["let mut left = Vec::new();"], say: `Isti ishod kao sa kopijama, a prepisano je strana ${code(0)}. Zbir se slaže: poslova je ${code(jobs.length)}, i svaki ima tačno jednog vlasnika.` });
      return f;
    },
    draw: board,
  };

  const compare = {
    verdictTitle: "Izabrano: vrednost u grešci",
    verdict: () => `<p>Gola greška izgubi posao, a kopija ga sačuva tako što svaki put plati i ono što neće zatrebati. Vrednost u grešci daje isto što i kopija, bez prepisivanja i bez uslova <code>Clone</code>, a pozivalac i dalje bira šta sa odbijenim.</p>
      <ul><li><b>Gde izabrano gubi:</b> kod velikih vrednosti koje stoje cele na stack-u. <code>Result&lt;(), Full&lt;[u8; 256]&gt;&gt;</code> zauzima 257 bajtova i kad je ishod <code>Ok</code>, prema jednom bajtu za golu grešku.</li>
      <li><b>I gde još:</b> kad greška samo putuje naviše do ispisa. Tada je vrednost u njoj teret: smeta <code>'static</code>, smeta ispis, a niko je neće izvaditi. Gola greška je tu bolja.</li>
      <li><b>Prvo proveri potpis:</b> ako funkcija vrednost samo gleda, neka primi <code>&amp;T</code>, i pitanje ne postoji.</li>
      <li><b>Brzina nije merena.</b> Prebrojano je kopiranje: 263 strane prema 0 u početnom primeru.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>gola greška</th><th>kopija</th><th>vrednost u grešci</th></tr></thead><tbody>
        <tr><td>pokušaj ponovo za sekund</td><td>nema šta da se pošalje</td><td>još jedna kopija po pokušaju</td><td>petlja nad istim poslom</td></tr>
        <tr><td>treći red</td><td>ne pomaže</td><td>treći <code>clone</code></td><td>još jedan <code>or_else</code></td></tr>
        <tr><td>posao drži otvoren fajl</td><td>fajl se zatvori pri odbijanju</td><td>ne prevodi se, <code>E0277</code></td><td>ništa se ne menja</td></tr>
        <tr><td>javi čoveku šta je odbijeno</td><td>ime mora unapred da se zapamti</td><td>iz originala</td><td>iz greške</td></tr>
        <tr><td>još jedan razlog, na primer zatvoren red</td><td>nova varijanta</td><td>nova varijanta</td><td>nova varijanta, i ona sa vrednošću</td></tr>
        <tr><td>posao od 256 bajtova bez heap-a</td><td>ništa</td><td>kopira se svaki put</td><td>spakuj ga u <code>Box</code></td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <p>Isto pravilo se ponavlja svuda gde se vrednost uzima, a posao može da ne uspe. Test <code>std_gives_it_back</code> prolazi kroz ove pozive:</p>
        <table><thead><tr><th>poziv</th><th>u slučaju neuspeha</th></tr></thead><tbody>
        <tr><td><code>Sender::send(x)</code></td><td><code>SendError(x)</code>, polje je javno</td></tr>
        <tr><td><code>SyncSender::try_send(x)</code></td><td><code>TrySendError::Full(x)</code> ili <code>Disconnected(x)</code></td></tr>
        <tr><td><code>String::from_utf8(bytes)</code></td><td><code>FromUtf8Error</code>, bajtovi se vade sa <code>into_bytes</code></td></tr>
        <tr><td><code>OnceLock::set(x)</code></td><td><code>Err(x)</code>, bez posebnog tipa</td></tr>
        <tr><td><code>Vec&lt;T&gt;</code> u niz, <code>try_into()</code></td><td><code>Err(vec)</code></td></tr></tbody></table>
        <p>Vide se dva oblika: gola vrednost kad je razlog samo jedan i jasan, i poseban tip kad razloga ima više ili treba još podataka.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Provera pre poziva</b>, <code>if !q.is_full()</code>. U jednoj niti radi, ali između provere i poziva druga nit može da zauzme mesto. Tada opet treba odgovor na isto pitanje.</li>
        <li><b><code>&amp;mut Option&lt;T&gt;</code> kao parametar.</b> Funkcija vrednost uzme sa <code>take()</code> tek kad uspe. Radi (test <code>option_slot_alternative</code>), ali pozivalac mora da pakuje i raspakuje <code>Option</code>, a iz potpisa se pravilo ne vidi.</li>
        <li><b>Red koji raste bez granice.</b> Neuspeha nema, dok ne ponestane memorije. Problem je odložen, a ne rešen.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const WHO = { c: { x: 20, y: 60, w: 190, h: 70 }, p: { x: 285, y: 60, w: 190, h: 70 }, q: { x: 550, y: 60, w: 190, h: 70 } };
  const owner = {
    label: "Ko je vlasnik u kom trenutku", height: 216,
    frames: () => [
      { at: "c", say: "Pre poziva je vlasnik pozivalac." },
      { at: "p", say: "Tokom poziva je vlasnik <code>push</code>, kroz parametar <code>item</code>. Ovo je jedini trenutak u kome se odlučuje." },
      { at: "q", ok: true, say: "<code>Ok(())</code>: vlasnik je red. Pozivalac nema ništa, i to je dogovoreno." },
      { at: "c", back: true, say: "<code>Err(Full(item))</code>: vlasnik je opet pozivalac. Za svaki ishod postoji tačno jedan odgovor, i oba pišu u potpisu." },
    ],
    draw: (f) => [
      ...box("c", WHO.c, "pozivalac", { lines: [f.at === "c" ? "vlasnik" : "nema ga"], state: f.at === "c" ? (f.back ? "found" : "active") : "idle" }),
      ...box("p", WHO.p, "push", { lines: [f.at === "p" ? "vlasnik: item" : "nema ga"], state: f.at === "p" ? "active" : "idle" }),
      ...box("q", WHO.q, "red", { lines: [f.at === "q" ? "vlasnik" : "nema ga"], state: f.at === "q" ? "found" : "idle" }),
      ...wire("w1", WHO.c, WHO.p, { shift: -14, state: f.at === "p" ? "active" : "idle" }), ...wire("w2", WHO.p, WHO.q, { state: f.ok ? "active" : "idle" }),
      ...wire("w3", WHO.p, WHO.c, { shift: -14, state: f.back ? "compare" : "ghost" }),
      mark.cell("v", { c: 73, p: 338, q: 603 }[f.at], 154, 84, 34, "plan 12", { size: 12, state: f.at === "p" ? "active" : "found" }),
      label("vl", 20, 208, "posao i ko ga poseduje"),
    ],
  };
  const SIZES = [["Full", 1, "gola greška"], ["Full<String>", 24, "tri broja"], ["Full<[u8; 256]>", 257, "ceo niz i oznaka"], ["Full<Box<[u8; 256]>>", 8, "samo adresa"]];
  const sizes = {
    label: "Koliko bajtova ima Result<(), E>, i kad je Ok", height: 226,
    frames: () => [
      { n: 1, say: "Gola greška: ceo <code>Result</code> staje u jedan bajt." },
      { n: 2, say: "Sa <code>String</code>-om u grešci je 24 bajta, koliko i sam <code>String</code>. To je premeštanje tri broja." },
      { n: 3, say: "Niz od 256 bajtova stoji u samoj vrednosti, pa i <code>Result</code> mora da ima mesta za njega. Toliko zauzima i kad je ishod <code>Ok</code>." },
      { n: 4, say: "<code>Box</code> vrati grešku na 8 bajtova. Cena je jedna alokacija. Ako se pakuje tek u grani za grešku, plaća se samo pri neuspehu." },
    ],
    draw: (f) => SIZES.slice(0, f.n).flatMap(([t, n, why], i) => {
      const y = 14 + i * 52, on = i === f.n - 1;
      return [mark.cell(`e${i}`, 16, y, 200, 36, t, { size: 13, state: on ? "active" : "seen" }), mark.cell(`b${i}`, 236, y, Math.max(6, n), 36, "", { state: n > 128 ? "compare" : "found" }),
        mark.text(`n${i}`, 506, y + 23, `${n}`, { size: 16, cls: "strong" }), mark.text(`t${i}`, 546, y + 23, why, { size: 13 })];
    }),
  };

  LC.start({
    title: "Return the input on failure", group: "Error handling", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Funkcija koja uzme vrednost pa ne uspe vrati je u samoj grešci, da pozivalac ne bi morao unapred da pravi kopiju.",
    input: {
      fields: [{ id: "a", label: "glavni", size: 3 }, { id: "b", label: "rezervni", size: 3 }, { id: "jobs", label: "poslovi", size: 48 }],
      presets: [
        { label: "Pun i rezervni", values: { a: "2", b: "2", jobs: "račun 3, ugovor 40, plan 12, ponuda 8, knjiga 90" } },
        { label: "Rezervni prima ostatak", values: { a: "1", b: "3", jobs: "račun 3, ugovor 40, plan 12" } },
        { label: "Sve staje", values: { a: "4", b: "1", jobs: "račun 3, ugovor 40, plan 12" } },
        { label: "Mnogo odbijenih", values: { a: "1", b: "1", jobs: "knjiga 90, atlas 60, račun 3, plan 12, ponuda 8" } },
      ],
      parse({ a, b, jobs }) {
        for (const t of [a, b]) if (!/^\s*[1-4]\s*$/.test(t)) throw new Error("Svaki red ima od 1 do 4 mesta.");
        const list = jobs.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const hit = /^([a-zčćšđž]{1,6})\s+(\d{1,2})$/.exec(t);
          if (!hit) throw new Error(`„${t}“: piši ime (do 6 malih slova) i broj strana do 99, na primer „plan 12“.`);
          return { name: hit[1], pages: Number(hit[2]) };
        });
        if (!list.length || list.length > 5) throw new Error("Za prikaz: poslova od 1 do 5.");
        return { a: Number(a), b: Number(b), jobs: list };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n);
        return { a: 1 + int(4), b: 1 + int(4), jobs: Array.from({ length: 1 + int(5) }, () => ({ name: ["račun", "plan", "ugovor", "atlas"][int(4)], pages: int(100) })) };
      },
      // Gola greška zaista izgubi odbijene poslove, i od nje se to i traži.
      valid({ a, b, jobs }, answer, scene) {
        let [m, s, k, l] = [0, 0, 0, 0];
        for (const _ of jobs) { if (m < a) m++; else if (scene.id === "nestane") l++; else if (s < b) s++; else k++; }
        return answer === `glavni: ${m}, rezervni: ${s}, kod pozivaoca: ${k}, nestalo: ${l}`;
      },
    },
    scenes: [task, lost, copied, returned],
    compare,
    deep: {
      title: "Return the input on failure, dublje",
      figures: { "Struktura": owner, "Rešenje": sizes },
      article: [
        ["Problem", `
          <p>Funkcija uzima vrednost zato što će je zadržati ako uspe. Ako ne uspe, ona joj ne treba, ali je već njena. Običan tip greške opisuje <i>razlog</i> i prećuti da je vrednost puštena. Pozivalac to otkrije tek kad pokuša da je upotrebi, a prevodilac mu tada predloži kopiju.</p>`],
        ["Rešenje", `
          <p>Tip greške dobija polje sa vrednošću. Cena je veličina: <code>Result</code> je velik bar koliko njegov veći ishod. Zato je dobro znati šta je u grešci: <code>String</code>, <code>Vec</code> i <code>Box</code> su mali ma koliko podataka držali, a niz i velika struktura nisu. Brojeve sa slike proverava test <code>size_of_the_result</code>.</p>
          <p>Clippy upozorava kad greška ima bar 128 bajtova, i predlaže <code>Box</code>. To je podrazumevana granica, a ne zakon; može da se promeni u podešavanjima.</p>`],
        ["Analogija", `
          <p>Pošiljka koju pošta ne može da uruči vraća se pošiljaocu, sa nalepnicom na kojoj piše razlog. Gola greška je samo nalepnica, dok je paket bačen. Kopija unapred je pravljenje dva ista paketa za svaki slučaj, za svaku pošiljku.</p>`],
        ["Struktura", `
          <ul><li><b>Funkcija koja uzima vrednost</b>, <code>push(item: T)</code>: vlasnik je dok traje poziv.</li>
          <li><b>Greška sa vrednošću</b>, <code>Full&lt;T&gt;</code>: razlog i ono što nije primljeno.</li>
          <li><b>Pozivalac</b>: raspakuje grešku i odlučuje: ponovi, skreni, sačuvaj ili pusti.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Funkcija prima vrednost u vlasništvo i može da ne uspe pre nego što je potroši.</li>
          <li>Posle neuspeha ima smisla pokušati ponovo ili drugde.</li>
          <li>Vrednost se skupo kopira, ili se ne može kopirati.</li></ul>
          <p>Ne primenjuje se kad je vrednost usput već izmenjena ili delom potrošena: nemoj vraćati nešto što više nije ono što je predato. Tada vrati ono što je ostalo i jasno to nazovi.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Pogledaj da li je dovoljna pozajmica. Ako jeste, stani tu.</li>
          <li>Dodaj vrednost u grešku: <code>struct Full&lt;T&gt;(pub T)</code>, ili polje u svakoj varijanti enuma koja nastaje pre potrošnje.</li>
          <li>Napiši <code>Debug</code>, <code>Display</code> i <code>Error</code> bez uslova na <code>T</code> i bez ispisivanja sadržaja.</li>
          <li>U svakoj grani za neuspeh proveri da vrednost stvarno izlazi, a ne da se pušta.</li>
          <li>Obriši <code>clone</code> kod pozivalaca.</li>
          <li>Testom potvrdi da se vraća ista vrednost, i da zbir pre i posle poziva ostaje isti.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> neuspeh ostavi pozivaoca sa svime što je imao.</li>
          <li><b>Za:</b> radi i za vrednosti koje ne umeju <code>Clone</code>, kao što su fajlovi i niti.</li>
          <li><b>Protiv:</b> tip greške postaje generički, pa se teže meša sa drugim greškama iza jednog <code>?</code>.</li>
          <li><b>Protiv:</b> velika vrednost čini velikim i uspešan ishod.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../../memory/channels_memory/index.html"><b>Channels in memory</b></a>: <code>SendError</code> na slici: poruka se vrati kad primaoca nema.</li>
          <li><a href="../../memory/rc_try_unwrap/index.html"><b>Rc::try_unwrap</b></a>: ako nije poslednji vlasnik, ručka se vraća u <code>Err</code>.</li>
          <li><a href="../error_enum/index.html"><b>Error enum instead of String errors</b></a>: kad razloga ima više, a vrednost ide uz svaki.</li>
          <li><a href="../question_mark/index.html"><b>Question mark instead of unwrap</b></a>: put kojim greška, i sve u njoj, ide naviše.</li>
          <li><a href="../borrow_not_clone/index.html"><b>Borrow instead of clone</b></a>: prvo proveri da li vrednost uopšte mora da se preda.</li>
          <li><a href="../let_else/index.html"><b>Let-else and guard clauses</b></a>: oblik <code>let Err(Full(job)) = … else</code> iz izabranog rešenja.</li>
          <li><a href="../explicit_close/index.html"><b>Explicit close instead of Drop</b></a>: zatvaranje koje troši vrednost i može da ne uspe.</li><li><a href="../conversion_names/index.html"><b>as_, to_ and into_ conversions</b></a>: šta prefiks <code>into_</code> obećava, i zašto original posle njega ne postoji.</li></ul>`],
        ["Dokumentacija", `
          <p>${doc("sync/mpsc/struct.SendError.html", "SendError")}, ${doc("sync/mpsc/enum.TrySendError.html", "TrySendError")}, ${doc("string/struct.FromUtf8Error.html", "FromUtf8Error")}, ${doc("sync/struct.OnceLock.html#method.set", "OnceLock::set")} i pravilo <a href="https://rust-lang.github.io/rust-clippy/master/index.html#result_large_err" target="_blank" rel="noopener">result_large_err</a>.</p>`],
      ],
    },
  });
})();
