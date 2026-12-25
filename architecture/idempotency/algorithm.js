// Idempotency and retries: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const KEY = "k7";
  /** Mali generator, isti kao u testu u lib.rs: iste pauze za isto seme. */
  const generator = (seed) => (max) => (seed = (seed * 48271) % 2147483647) % (max + 1);

  // ---------- 0. zadatak ----------
  const CASES = [
    { t: "nije stigao", say: `Prvi slučaj: zahtev se izgubio na putu. Server za njega ne zna, i ništa nije naplaćeno.`, one: 0, two: 1 },
    { t: "još radi", say: `Drugi slučaj: zahtev je stigao, ali server je spor. Naplata će proći, samo kasnije nego što kupac čeka.`, one: 1, two: 2 },
    { t: "odgovor izgubljen", say: `Treći slučaj: naplaćeno je i odgovor je poslat, pa se <b>odgovor</b> izgubio. Posao je gotov, a kupac to ne zna.`, one: 1, two: 2 },
  ];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Tišina ne kaže da li je naplaćeno", height: 330,
    lead: "Kupac pošalje zahtev za naplatu i ne dobije odgovor. Da li da pošalje opet? Ako ne pošalje, možda ništa nije kupio. Ako pošalje, možda plaća dvaput.",
    article: [
      ["Šta se tačno traži", `
        <p>Kupovina treba da se naplati <b>tačno jednom</b>, ma koliko puta isti zahtev stigao. Zahtev može da se ponovi:</p>
        <ul><li>dok prvi još radi, jer kupcu dosadi čekanje,</li>
        <li>posle uspeha, jer se odgovor izgubio.</li></ul>
        <p>Oba puta kupac treba da dobije <b>isti</b> odgovor, sa istim brojem računa.</p>`],
      ["Odakle ponavljanje", `
        <p>Ne samo od nestrpljivog kupca. Ponavlja i njegov program posle isteklog vremena, i posrednik u mreži, i pošiljalac sa stranice <a href="../outbox/index.html">Transactional outbox</a>, koji posle pada istu poruku pošalje drugi put. Zato se ponavljanje ne sprečava, nego se napravi da ne šteti.</p>`],
      ["Šta znači idempotent", `
        <p>Radnja je <i>idempotent</i> kad dva ista izvršavanja ostave isto stanje kao jedno. „Postavi adresu na X“ jeste, „dodaj 1200 na račun“ nije. <a href="https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2">HTTP standard</a> to obećava za <code>PUT</code>, <code>DELETE</code> i metode koje samo čitaju. Za <code>POST</code>, kojim se obično naplaćuje, ne obećava ništa, pa to mora da obezbedi sam program.</p>`],
    ],
    frames() {
      const f = [{ n: 0, say: `Kupac je poslao zahtev i čeka. Vreme je isteklo, a odgovora nema. Šta je moglo da se desi?` }];
      CASES.forEach((c, i) => f.push({ n: i + 1, now: i, say: c.say }));
      f.push({ n: 3, same: true, say: `Levo su tri ista polja. Kupac vidi <b>istu tišinu</b> u sva tri slučaja, i nema načina da ih razlikuje.` });
      f.push({ n: 3, one: true, say: `Ako nikad ne ponavlja, prvi slučaj ostane nenaplaćen. Kupovina je propala, a niko nije odbio.` });
      f.push({ n: 3, one: true, two: true, answer: "bez ponavljanja 0 1 1; sa ponavljanjem 1 2 2", say: `Ako uvek ponavlja, druga dva se naplate dvaput. Nijedno pravilo kod kupca ne daje 1 u sva tri reda, pa odluku mora da donese <b>server</b>.` });
      return f;
    },
    draw(f) {
      const m = [label("h1", 16, 40, "kupac vidi"), label("h2", 330, 40, "kod servera"), label("h3", 530, 40, "ne ponovi"), label("h4", 646, 40, "ponovi")];
      CASES.forEach((c, i) => {
        const y = 60 + i * 84, on = i < f.n, C = { x: 16, y, w: 150, h: 58 }, S = { x: 330, y, w: 160, h: 58 };
        m.push(...box(`c${i}`, C, on ? "tišina" : "čeka", { state: f.same ? "compare" : f.now === i ? "active" : on ? "seen" : "idle" }));
        m.push(...box(`s${i}`, S, on ? c.t : "?", { lines: on ? [`naplaćeno: ${c.one}`] : [], state: f.now === i ? "active" : on ? "seen" : "ghost" }));
        m.push(mark.link(`r${i}`, 169, y + 18, on && i === 0 ? 240 : 326, y + 18, { arrow: true, state: on && i === 0 ? "compare" : on ? "active" : "idle" }));
        if (on && i === 2) m.push(mark.link(`b${i}`, 327, y + 42, 256, y + 42, { arrow: true, state: "compare" }));
        const res = (k, x, show, v) => m.push(mark.cell(`${k}${i}`, x, y + 6, 96, 46, show ? v : "", { size: 18, state: !show ? "ghost" : v === 1 ? "found" : "compare" }));
        res("one", 530, f.one, c.one); res("two", 646, f.two, c.two);
      });
      return m;
    },
  };

  // ---------- 1. do 3. dva zahteva, korak po korak ----------
  const COL = { 1: 18, 2: 240 }, CW = 200, TOP = 62, RH = 38, PAN = { x: 470, y: 52, w: 274, h: 240 };
  /** Skuplja kadrove: svaki korak je red u koloni prvog ili drugog zahteva, a desno je stanje baze. */
  function recorder(amount) {
    const rows = [], db = { charges: 0, key: null }, f = [];
    const snap = (o) => f.push({ rows: rows.map((r) => ({ ...r })), charges: db.charges, key: db.key, amount, ...o });
    return { f, db, rows, snap, step(who, text, o = {}) { const { bad, tx, ...rest } = o; rows.push({ who, text, bad, tx }); snap(rest); } };
  }
  const result = (db, amount, a, b) => `naplata ${db.charges}, ukupno ${db.charges * amount}, računi ${a} i ${b}`;
  const late = (when) => (when === 3 ? `Odgovor prvom se izgubio, pa kupac šalje isto još jednom.` : `Prvi još radi, a kupcu je isteklo vreme, pa šalje isto još jednom.`);
  function drawRun(keyed) {
    return (f) => {
      const m = [label("c1", COL[1] + 4, 36, "prvi zahtev"), label("c2", COL[2] + 4, 36, "ponovljeni zahtev"), label("c3", PAN.x + 4, 36, "baza")];
      const tx = f.rows.flatMap((r, i) => (r.tx ? [i] : []));
      if (tx.length) m.push(mark.cell("tx", COL[1] - 8, TOP - 5 + tx[0] * RH, CW + 16, (tx.at(-1) - tx[0] + 1) * RH + 4, "", { state: f.open ? "active" : "seen" }));
      f.rows.forEach((r, i) => m.push(mark.cell(`r${i}`, COL[r.who], TOP + i * RH, CW, 32, r.text, { size: 13, state: r.bad ? "compare" : i === f.rows.length - 1 && !f.end ? "active" : f.end ? "found" : "seen" })));
      m.push(mark.cell("db", PAN.x, PAN.y, PAN.w, PAN.h, ""), label("l1", PAN.x + 12, PAN.y + 24, "naplate"), label("l2", PAN.x + 12, PAN.y + 136, "ključevi"));
      for (let i = 0; i < 2; i++) m.push(mark.cell(`n${i}`, PAN.x + 10, PAN.y + 34 + i * 40, PAN.w - 20, 34, i < f.charges ? `račun ${i + 1}: ${f.amount} din` : "", { size: 14, state: i >= f.charges ? "ghost" : i ? "compare" : f.end ? "found" : "seen" }));
      m.push(mark.cell("k", PAN.x + 10, PAN.y + 146, PAN.w - 20, 34, !keyed ? "zahtev ne nosi ključ" : f.key ? `${KEY}: račun ${f.key}` : "", { size: 14, state: !keyed ? "dim" : !f.key ? "ghost" : f.end ? "found" : "active" }));
      m.push(mark.text("sum", PAN.x + PAN.w / 2, PAN.y + 214, `skinuto ${f.charges * f.amount} din`, { anchor: "middle", size: 16, cls: "strong" }));
      return m;
    };
  }

  const noKey = {
    id: "bez-kljuca", tab: "1. Bez ključa", name: "Ponavljanje bez ključa", file: "no_key", title: "Svaki zahtev je nova naplata", height: 320,
    lead: "Server radi tačno ono što piše u zahtevu: naplati iznos. Dva ista zahteva su za njega dve kupovine, jer ništa ne kaže da nisu.",
    pro: "Ništa se ne pamti; dovoljno je za radnje koje i same podnose ponavljanje", con: "Svako ponavljanje naplati još jednom, ma kad stiglo",
    article: [
      ["Gde je greška", `
        <p>U funkciji je nema. Problem je u <b>zahtevu</b>: „naplati 1200“ ne sadrži podatak koji bi razlikovao ponovljenu kupovinu od nove. Kupac koji zaista želi dve iste stvari šalje potpuno isti tekst.</p>`],
      ["Može li da se pogodi", `
        <p>Čest pokušaj: ako je isti kupac platio isti iznos u poslednjem minutu, preskoči. To greši na obe strane. Dve iste karte kupljene zaredom postanu jedna, a ponavljanje posle minuta prođe. Odgovor zna samo onaj ko šalje, pa on mora da ga upiše u zahtev.</p>`],
      ["Kada je ovo dovoljno", `
        <p>Kad je radnja sama po sebi idempotent. „Postavi stanje porudžbine na <i>plaćena</i>“ može da stigne deset puta. Zato vredi prvo pokušati da se radnja preformuliše: umesto „dodaj“ i „uvećaj“, „postavi na“. Za naplatu to ne ide, jer novac stvarno pređe sa računa na račun.</p>`],
    ],
    frames({ amount, when }) {
      const r = recorder(amount), got = {};
      r.snap({ hl: ["pub charges: Vec<u32>,"], say: `Dve kolone su dva zahteva za istu kupovinu, a vreme ide nadole. Desno je ono što ostaje u bazi.` });
      const start = (w) => r.step(w, `stiže: naplati ${amount}`, { hl: [w === 1 ? "gap(1);" : "pub fn pay("], say: w === 1 ? `Stiže prvi zahtev.` : `${late(when)} U zahtevu piše isto što i u prvom: iznos ${code(amount)}.` });
      const charge = (w) => { r.db.charges++; got[w] = r.db.charges; r.step(w, `naplata ${amount}`, { bad: r.db.charges > 1, hl: ["db.charges.push(amount);"], say: r.db.charges > 1 ? `Naplaćeno je <b>drugi put</b>. Server nema na osnovu čega da posumnja.` : `Skinuto je ${code(amount)}, račun broj ${code(1)}.` }); };
      const reply = (w) => r.step(w, `odgovor: račun ${got[w]}`, { hl: ["db.charges.len()"], say: w === 1 && when === 3 ? `Server odgovara: račun ${code(got[w])}. Odgovor ne stigne do kupca.` : `Odgovor je račun ${code(got[w])}.` });
      const second = () => { start(2); charge(2); reply(2); };
      start(1); if (when === 1) second();
      charge(1); if (when === 2) second();
      reply(1); if (when === 3) second();
      r.snap({ end: true, answer: result(r.db, amount, got[1], got[2]), hl: ["let receipt = {"], say: `Jedna kupovina, dve naplate i dva različita računa. Ishod je isti ma u kom trenutku drugi zahtev stigao.` });
      return r.f;
    },
    draw: drawRun(false),
  };

  const check = {
    id: "provera", tab: "2. Provera pa upis", name: "Ključ proveren pa upisan", file: "check_then_save", title: "Između provere i upisa stane ceo drugi zahtev", height: 320,
    lead: "Kupac uz kupovinu pošalje ključ, isti pri svakom ponavljanju. Server pogleda da li ga je video, naplati, pa ga zapamti. Radi u svakom pokušaju iz ruke, a puca kad se dva zahteva preklope.",
    pro: "Ponavljanje posle završenog posla dobije isti odgovor, bez nove naplate", con: "Dva zahteva koja se preklope oba vide da ključa nema, i oba naplate",
    article: [
      ["Ko pravi ključ", `
        <p>Onaj ko šalje, i to <b>pre prvog slanja</b>, jednom po kupovini. Ako program pravi nov ključ pri svakom pokušaju, ključ ne služi ničemu. Ako ga pravi server, kupac ga sazna iz odgovora, a baš odgovor je ono što se gubi.</p>`],
      ["Gde je rupa", `
        <p>„Ključ nije viđen“ je tačno u trenutku čitanja. Dok se naplata izvrši, to može da prestane da važi. Drugi zahtev koji u međuvremenu pita dobije isti odgovor, i oba nastave. Ova vrsta greške se zove <i>check-then-act</i>.</p>
        <p>Preklapanje nije redak slučaj. Kad kupcu istekne vreme jer je prvi <b>spor</b>, ponovljen zahtev stiže dok prvi još traje.</p>`],
      ["Mutex ovde ne pomaže", `
        <p>Svaki pristup bazi u kodu ide kroz bravu, i Rust ne dozvoljava drugačije. Nema trke nad memorijom, a greška ipak postoji: brava se između tri koraka <b>pušta</b>. Kompajler čuva podatke, a ne redosled poslovnih koraka.</p>`],
      ["Rupa postoji i bez drugog zahteva", `
        <p>Program može da padne posle naplate, a pre upisa ključa. Kupac ponovi, ključa nema, i naplati se opet. Test <code>crash_before_saving_the_key</code> prolazi baš taj put. To je isti pad između dva upisa kao na stranici <a href="../outbox/index.html">Transactional outbox</a>.</p>`],
      ["Može li ključ prvo, pa naplata", `
        <p>Obrnut redosled zatvori trku ako je upis ključa ujedno i provera. Ali pad posle ključa, a pre naplate, ostavi ključ bez naplate. Ponovljeni zahtev dobije „već urađeno“, a ništa nije urađeno.</p>`],
    ],
    frames({ amount, when }) {
      const r = recorder(amount), got = {};
      r.snap({ hl: ["pub seen: HashMap<u32, usize>,"], say: `Oba zahteva sada nose isti ključ ${code(KEY)}. Baza uz naplate pamti i ključeve koje je obradila.` });
      const look = (w) => { r.step(w, r.db.key ? `${KEY} postoji` : `${KEY}: nije viđen`, { hl: ["let known = db.lock().unwrap().seen.get(&ask.key).copied();"], say: w === 1 ? `Prvi zahtev pita za ključ ${code(KEY)}. Nema ga, pa sme da naplati.` : r.db.key ? `${late(when)} Ključ ${code(KEY)} je sada u bazi.` : `${late(when)} Pita za ${code(KEY)}, i <b>ni on ga ne nalazi</b>: prvi još nije stigao da ga upiše.` }); };
      const charge = (w) => { r.db.charges++; got[w] = r.db.charges; r.step(w, `naplata ${amount}`, { bad: r.db.charges > 1, hl: ["db.charges.push(ask.amount);"], say: r.db.charges > 1 ? `${w === 1 ? "Prvi nastavlja gde je stao. Proverio je ranije, i ne proverava opet." : "Provera ga je pustila."} Naplaćeno je <b>drugi put</b>.` : `Skinuto je ${code(amount)}, račun ${code(1)}. Ključ još nije upisan.` }); };
      const save = (w) => { const over = r.db.key; r.db.key = got[w]; r.step(w, `upis ${KEY}: račun ${got[w]}`, { hl: ["seen.insert(ask.key, receipt);"], say: over ? `Upisuje ključ preko već upisanog. U bazi je sada račun ${code(got[w])}, a o računu ${code(over)} više ništa ne govori.` : w === 1 && when === 3 ? `Ključ je upisan uz račun ${code(got[w])}. Odgovor se na putu izgubi.` : `Ključ je upisan uz račun ${code(got[w])}, i to je odgovor kupcu.` }); };
      const second = () => { look(2); if (r.db.key) { got[2] = r.db.key; r.step(2, `odgovor: račun ${got[2]}`, { hl: ["return receipt;"], say: `Vraća zapamćen račun ${code(got[2])}, bez nove naplate. Ovo je slučaj zbog kog se ovakav kod proglasi ispravnim.` }); } else { charge(2); save(2); } };
      look(1); if (when === 1) second();
      charge(1); if (when === 2) second();
      save(1); if (when === 3) second();
      r.snap({ end: true, answer: result(r.db, amount, got[1], got[2]), hl: [when === 1 ? "gap(1);" : when === 2 ? "gap(2);" : "if let Some(receipt) = known {"], say: r.db.charges > 1 ? `Dve naplate, iako su oba zahteva nosila isti ključ. Drugi je stigao ${when === 1 ? "između provere i naplate" : "između naplate i upisa ključa"}.` : `Jedna naplata, jer je drugi stigao tek kad je prvi sve završio. Isti kod naplaćuje dvaput ako stigne ranije; to pokazuju prva dva primera.` });
      return r.f;
    },
    draw: drawRun(true),
  };

  const together = {
    id: "zajedno", tab: "3. Ključ i naplata zajedno", name: "Ključ i naplata u jednoj transakciji", file: "together", title: "Drugi zahtev vidi ili sve ili ništa", height: 320, best: true,
    lead: "Provera, naplata i upis ključa su jedna transakcija. Ko stigne usred nje, sačeka kraj, i tada nađe gotov odgovor.",
    pro: "Jedna naplata za svaki raspored zahteva i za pad na bilo kom mestu", con: "Ključevi i odgovori se čuvaju i brišu, a važi samo dok je i naplata u istoj bazi",
    article: [
      ["Šta je promenjeno", `
        <p>Koraci su isti kao malopre. Razlika je u tome što između njih niko ne može da uđe. U kodu je to jedna brava koja se drži do kraja funkcije, umesto tri kratke.</p>`],
      ["Kako to izgleda u pravoj bazi", `
        <p>Brava iz programa ne pomaže kad server radi na dva računara. Tamo posao radi <b>jedinstven indeks</b> nad ključem. Upis ključa je prvi red transakcije, a naplata drugi.</p>
        <p>Šta tada radi drugi zahtev, propisuje baza. PostgreSQL u <a href="https://www.postgresql.org/docs/current/index-unique-checks.html">dokumentaciji</a> kaže: ako je sporni red upisala transakcija koja još traje, drugi upis <b>čeka</b> njen kraj. Ako je prva potvrđena, drugi dobije grešku o duplikatu, pa posle nje pročita zapamćen odgovor. Ako je prva poništena, drugi prolazi kao da nje nije bilo.</p>`],
      ["Zašto se pamti i odgovor", `
        <p>Kupac koji ponavlja nije dobio prvi odgovor. „Već urađeno“ mu nije dovoljno: treba mu broj računa. Zato uz ključ stoji račun, i oba zahteva dobiju isti broj.</p>`],
      ["Isti ključ, a drugi iznos", `
        <p>To je greška u programu koji šalje: ključ je upotrebljen za drugu kupovinu. Ćutke vratiti stari račun značilo bi da kupac misli da je platio nešto što nije. Zato se uz ključ pamti i iznos, i vraća se greška <code>KeyReused</code>. Isto radi i <a href="https://docs.stripe.com/api/idempotent_requests">Stripe</a>: poredi podatke sa prvim zahtevom, i odbija ako se razlikuju.</p>`],
      ["Granica: tuđa banka", `
        <p>Transakcija pokriva ono što je u bazi. Ako naplatu radi banka preko mreže, ona nije u toj transakciji, i rupa se vraća. Tada se ključ upiše kao „u toku“ <i>pre</i> poziva, a isti ključ se prosledi banci, pa ponavljanje prepozna ona. Ceo tok je u tabu „Dublje“.</p>`],
      ["Detalji u Rustu", `
        <p><code>let Db { charges, seen } = &amp;mut *tx;</code> rastavi bazu na dve odvojene pozajmice. Bez toga bi <code>tx.seen.entry(...)</code> kroz čuvara brave pozajmio ceo <code>Db</code>, pa <code>tx.charges.push(...)</code> usred <code>match</code>-a ne bi prošlo. O tome je <a href="../../rust_patterns/split_borrows/index.html">Split borrows</a>.</p>
        <p><code>entry</code> daje i proveru i mesto za upis u jednom pozivu, pa ne postoji trenutak u kome je ključ proveren a mesto nije zauzeto. <code>Mutex</code> ipak nije cela transakcija: ne ume da poništi. Ovde to ne smeta, jer posle prve izmene više ništa ne može da odbije.</p>`],
    ],
    frames({ amount, when }) {
      const r = recorder(amount);
      r.snap({ hl: ["pub struct Saved {"], say: `Isti ključ ${code(KEY)} i isti koraci. Okvir oko prve kolone biće transakcija: dok traje, niko drugi ne vidi šta je unutra.` });
      const arrive = () => r.step(2, `čeka kraj prvog`, { open: true, hl: ["let mut tx = db.lock().unwrap();"], say: `${late(when)} Isti trenutak kao u prethodnom rešenju, ali sada <b>ne može da pita</b> za ključ: transakcija prvog još traje, pa čeka.` });
      r.step(1, `${KEY}: nije viđen`, { tx: true, open: true, hl: ["match seen.entry(ask.key) {"], say: `Prvi otvara transakciju i pita za ${code(KEY)}. Nema ga.` });
      if (when === 1) arrive();
      r.db.charges = 1;
      r.step(1, `naplata ${amount}`, { tx: true, open: true, hl: ["charges.push(ask.amount);"], say: `Naplata ${code(amount)}, račun ${code(1)}, unutar iste transakcije. U pravoj bazi bi pad u ovom trenutku poništio i nju.` });
      if (when === 2) arrive();
      r.db.key = 1;
      r.step(1, `upis ${KEY}: račun 1`, { tx: true, hl: ["free.insert(Saved { amount, receipt });"], say: `Uz ključ se pamti račun. Tu se transakcija potvrdi, i naplata i ključ postanu vidljivi <b>odjednom</b>.` });
      r.step(2, `${KEY} postoji`, { hl: ["Entry::Occupied(old) => {"], say: when === 3 ? `${late(when)} Ključ ${code(KEY)} je već tu.` : `Prvi je gotov, pa drugi dolazi na red. Tek sada pita, i ključ ${code(KEY)} je tu.` });
      r.step(2, `odgovor: račun 1`, { hl: ["same.then_some(old.receipt).ok_or(KeyReused)"], say: `Iznos je isti kao u prvom zahtevu, pa vraća zapamćen račun ${code(1)}. Kupac konačno dobija odgovor koji je čekao.` });
      r.snap({ end: true, answer: result(r.db, amount, 1, 1), hl: ["pub fn pay(ask: Request, db: &Mutex<Db>) -> Result<usize, KeyReused> {"], say: `Jedna naplata, ${code(amount)} din, i isti račun za oba zahteva. Trenutak dolaska drugog menja samo to koliko će čekati.` });
      return r.f;
    },
    draw: drawRun(true),
  };

  // ---------- 4. strana koja šalje ----------
  const ATTEMPTS = 4, BASE = 100, CAP = 300, limit = (n) => Math.min(CAP, BASE * 2 ** (n - 1));
  const again = (a) => a === null || a === 429 || a === 503, name = (a) => (a === null ? "nema odgovora" : String(a));
  const why = { 200: "Uspeh. Nema razloga za dalje.", 400: "Zahtev je neispravan. Isti tekst bi i drugi put bio neispravan.", 402: "Kartica je odbijena. Server radi ispravno i odgovorio je; ponavljanje ne bi promenilo stanje na kartici.", 429: "Previše zahteva. Server radi, ali traži da se uspori.", 503: "Server trenutno ne može. Za koji trenutak možda može." };
  function sending({ replies, seed }) {
    const random = generator(seed), out = [];
    for (let n = 1; n <= ATTEMPTS; n++) {
      const a = replies[Math.min(n, replies.length) - 1], more = again(a) && n < ATTEMPTS;
      out.push({ n, a, limit: more ? limit(n) : null, pause: more ? random(limit(n)) : null });
      if (!more) break;
    }
    return out;
  }
  const retry = {
    id: "razmak", tab: "4. Kada i posle koliko", name: "Razmak između pokušaja", file: "retry", title: "Strana koja šalje: šta ponoviti i koliko čekati", height: 330,
    lead: "Ključ čini ponavljanje bezbednim. Ostaje da onaj ko šalje odluči da li uopšte vredi, i da ne navali na server koji se jedva drži.",
    pro: "Kratki kvarovi prođu neprimećeno, a server dobije vremena da se oporavi", con: "Kupac čeka duže; bez ključa na serveru svako ponavljanje je opasno",
    article: [
      ["Ovo nije zamena za prethodno", `
        <p>Prva tri rešenja su strana servera, a ovo je strana kupca. Potrebne su obe. Ponavljanje bez ključa naplati dvaput, a ključ bez ponavljanja ostavi kupca bez odgovora.</p>`],
      ["Šta se ponavlja, a šta ne", `
        <table><thead><tr><th>odgovor</th><th>ponoviti</th><th>zašto</th></tr></thead><tbody>
        <tr><td>nema ga</td><td>da, uz ključ</td><td>ne zna se da li je urađeno</td></tr>
        <tr><td>503</td><td>da</td><td>server trenutno ne može</td></tr>
        <tr><td>429</td><td>da, sporije</td><td>previše zahteva</td></tr>
        <tr><td>400</td><td>ne</td><td>isti zahtev je i dalje neispravan</td></tr>
        <tr><td>402, odbijena kartica</td><td>ne</td><td>odgovor je konačan; treba druga kartica i <b>nov</b> ključ</td></tr></tbody></table>
        <p>Pravilo iza tabele: ponavlja se ono što bi moglo da bude drugačije <i>bez ikakve izmene zahteva</i>. Kod <code>500</code> nema opšteg odgovora. Stripe u prvoj verziji API-ja pamti i tu grešku uz ključ, pa isti ključ vraća istu grešku.</p>`],
      ["Zašto granica raste", `
        <p>Prvi pokušaj posle kratke pauze pokrije kvar koji traje trenutak. Ako ni tada ne uspe, kvar je duži, pa nema smisla pitati jednako često. Granica se zato udvostručuje, do <code>cap</code>. Bez gornje granice bi granica posle desetog pokušaja bila 512 puta veća od prve.</p>`],
      ["Zašto slučajan deo", `
        <p>Kad server padne, svi kupci dobiju grešku u istom trenutku. Ako svi čekaju tačno 100 ms, svi se i vrate u istom trenutku. Rast pauze tu ne pomaže, jer im raste jednako. Slučajan izbor između 0 i granice ih raširi. Slika sa pet kupaca je u tabu „Dublje“.</p>
        <p>Amazon je u <a href="https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/">poređenju ovih načina</a> našao da je rast bez slučajnog dela bio najlošiji. Oblik u ovom kodu tamo se zove <i>full jitter</i>.</p>`],
      ["Kada stati", `
        <p>Četiri pokušaja, pa se greška vrati onome ko je zvao. Važno je da ponavlja <b>samo jedan sloj</b>. Ako tri sloja jedan iznad drugog rade po četiri pokušaja, najniži servis za jednu kupovinu dobije i do 4 · 4 · 4 = 64 zahteva, baš kad je najslabiji. Kad kvar potraje, korisnije je privremeno prestati sa slanjem: <a href="../circuit_breaker/index.html">Circuit breaker</a>.</p>`],
      ["Detalji u Rustu", `
        <p>Čekanje i slučajan broj dolaze spolja, kao zatvorenja. Zato test ne spava i ne zavisi od sreće: preda isti mali generator kao ova stranica i dobije iste pauze. U pravom programu tu stoje <code>thread::sleep</code> ili čekanje iz async okruženja.</p>
        <p><code>saturating_pow</code> i <code>saturating_mul</code> čuvaju od prelivanja kad je pokušaja mnogo: rezultat ostane najveći mogući broj, pa ga <code>min(cap)</code> svede na granicu.</p>`],
    ],
    frames(input) {
      const list = sending(input), f = [{ rows: [], hl: ["pub struct Plan {"], say: `Najviše ${code(ATTEMPTS)} pokušaja. Granica pauze kreće od ${code(BASE)} ms i udvostručuje se, do ${code(CAP)} ms. Stvarna pauza se bira slučajno ispod granice.` }];
      const rows = [], push = (o) => f.push({ rows: rows.map((r) => ({ ...r })), ...o });
      list.forEach((s, i) => {
        rows.push({ n: s.n, a: s.a });
        const last = again(s.a) && s.pause === null;
        push({ hl: [s.a === null ? "None => true," : again(s.a) ? "Some(429 | 503) => true," : "Some(_) => false,"], say: `Pokušaj ${code(s.n)}: ${s.a === null ? "odgovora nema. Možda je naplaćeno, pa se ponavlja <b>sa istim ključem</b>." : `${code(s.a)}. ${why[s.a]}`}${last ? " Ali pokušaja više nema." : ""}` });
        if (s.pause === null) return;
        Object.assign(rows[i], { limit: s.limit, pause: s.pause });
        push({ hl: ["wait(random(self.limit(n)));"], say: `Granica je ${code(s.limit)} ms, a izabrano je ${code(s.pause)}. ${i === 0 ? "Drugi kupac bi u istom trenutku izabrao drugačije, pa se ne vraćaju zajedno." : s.limit === CAP ? "Dalje granica ne raste." : "Granica je duplo veća nego posle prvog pokušaja."}` });
      });
      const end = list.at(-1), wait = list.reduce((s, x) => s + (x.pause ?? 0), 0);
      push({ end: true, wait, ok: end.a === 200, answer: `pokušaja ${list.length}, ishod ${name(end.a)}, čekanje ${wait}`, hl: [again(end.a) ? "for n in 1..self.attempts {" : "if !worth_retrying(answer) {"], say: end.a === 200 ? `${list.length > 1 ? `Uspelo je. Ponavljanja: ${code(list.length - 1)}, ukupno čekanje: ${code(wait)} ms. Kupac nije ni primetio kvar.` : "Uspelo je iz prve, pa se ništa ne ponavlja."}` : again(end.a) ? `Posle ${code(ATTEMPTS)} pokušaja se odustaje, i kupac dobija grešku. Beskonačno ponavljanje bi ga ostavilo da čeka bez ikakvog odgovora.` : `Odgovor ${code(end.a)} je konačan, pa se staje odmah. Preostali pokušaji bi samo trošili vreme.` });
      return f;
    },
    draw(f) {
      const m = [label("h1", 20, 34, "pokušaj"), label("h2", 130, 34, "odgovor"), label("h3", 290, 34, "pauza: izabrano ispod granice")];
      for (let i = 0; i < ATTEMPTS; i++) {
        const r = f.rows[i], y = 50 + i * 56, now = i === f.rows.length - 1 && !f.end;
        m.push(mark.cell(`n${i}`, 20, y, 90, 40, r ? i + 1 : "", { size: 16, state: !r ? "ghost" : now ? "active" : "seen" }));
        m.push(mark.cell(`a${i}`, 130, y, 140, 40, r ? name(r.a) : "", { size: 14, state: !r ? "ghost" : r.a === 200 ? "found" : again(r.a) ? "seen" : "compare" }));
        if (r?.limit) m.push(mark.cell(`l${i}`, 290, y, r.limit, 40, "", { state: "ghost" }), mark.cell(`p${i}`, 290, y + 6, Math.max(4, r.pause), 28, "", { state: "active" }), mark.text(`t${i}`, 606, y + 25, `${r.pause} od ${r.limit} ms`, { size: 14 }));
      }
      m.push(mark.text("sum", 380, 306, f.end ? `ishod: ${name(f.rows.at(-1).a)}, ukupno čekanje ${f.wait} ms` : `pokušaja: ${f.rows.length} od najviše ${ATTEMPTS}`, { anchor: "middle", size: 16, cls: "strong" }));
      return m;
    },
  };

  const compare = {
    verdictTitle: "Izabrano: ključ i naplata u jednoj transakciji",
    verdict: () => `<p>Jedino od tri rešenja na serveru koje naplati jednom <b>za svaki</b> raspored zahteva. Provera pa upis naplati jednom samo kad ponovljeni zahtev stigne posle svega, a čim je prvi spor, kupac ponovi ranije. Četvrti tab nije takmac, nego druga strana istog posla: kako šalje onaj ko ponavlja.</p>
      <ul><li><b>Gde izabrano gubi:</b> radnja koja sama podnosi ponavljanje, kao „postavi adresu“, nema potrebu za ključem. Tabela ključeva tu je samo trošak i još nešto za čišćenje.</li>
      <li><b>I gde još:</b> ne pokriva naplatu kod tuđe banke, jer ona nije u istoj transakciji. Tada treba stanje „u toku“ i isti ključ prosleđen banci.</li>
      <li><b>Cena čekanja:</b> drugi zahtev stoji dok prvi ne završi. Ako prvi traje dugo, bolje je odmah odgovoriti „već se obrađuje“, pa neka ponovi kasnije.</li>
      <li><b>Brzina nije merena.</b> Brava u memoriji ne govori ništa o ceni jedinstvenog indeksa u bazi.</li></ul>`,
    article: [
      ["Isti zahtev dvaput, po trenutku dolaska", `
        <table><thead><tr><th>drugi stigne</th><th>bez ključa</th><th>provera pa upis</th><th>zajedno</th></tr></thead><tbody>
        <tr><td>posle provere, pre naplate</td><td><b>2 naplate</b></td><td><b>2 naplate</b></td><td>1</td></tr>
        <tr><td>posle naplate, pre upisa ključa</td><td><b>2 naplate</b></td><td><b>2 naplate</b></td><td>1</td></tr>
        <tr><td>posle svega</td><td><b>2 naplate</b></td><td>1</td><td>1</td></tr>
        <tr><td>posle pada između naplate i ključa</td><td><b>2 naplate</b></td><td><b>2 naplate</b></td><td>1, naplata je poništena sa padom</td></tr></tbody></table>
        <p>Prva tri reda za prva dva rešenja proveravaju testovi, sa zahtevom puštenim baš na to mesto. Treće rešenje test pušta sa četiri prave niti, 200 puta. Poslednji red za treće rešenje važi za transakciju u pravoj bazi, i ovde nema test: brava u memoriji ne ume da poništi.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>bez ključa</th><th>provera pa upis</th><th>zajedno</th></tr></thead><tbody>
        <tr><td>drugi računar za server</td><td>isto loše</td><td>rupa je šira</td><td>jedinstven indeks umesto brave</td></tr>
        <tr><td>kupac traži isti račun pri ponavljanju</td><td>ne može</td><td>može, ako se nisu preklopili</td><td>već radi</td></tr>
        <tr><td>naplata prelazi na tuđu banku</td><td>menja se samo poziv</td><td>ista rupa</td><td>dodaje se stanje „u toku“</td></tr>
        <tr><td>poruke iz outbox-a umesto weba</td><td>duplikat je nova naplata</td><td>duplikat obično prođe</td><td>ključ je broj poruke, ostalo je isto</td></tr>
        <tr><td>ključeve brisati posle jednog dana</td><td>nema ih</td><td>brisanje po vremenu</td><td>brisanje po vremenu</td></tr></tbody></table>`],
      ["Koliko dugo čuvati ključ", `
        <p>Bar onoliko koliko neko još može da ponovi zahtev. Obrisan ključ znači da je zakasnelo ponavljanje nova naplata. Stripe ih u prvoj verziji API-ja briše kad su stari najmanje 24 sata, i u dokumentaciji piše da se posle toga isti ključ računa kao nov zahtev. Ako poruke dolaze iz reda koji ih čuva nedelju dana, jedan dan nije dovoljan.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Prirodan ključ.</b> Umesto izmišljenog ključa jedinstven indeks nad brojem porudžbine: jedna porudžbina, jedna naplata. Najjednostavnije kad takav broj postoji pre naplate. Ista ideja kao treće rešenje.</li>
        <li><b>Uslovna izmena.</b> „Promeni u plaćeno <i>ako je</i> neplaćeno“, u jednom upitu. Dobro za promenu stanja, a ne daje zapamćen odgovor.</li>
        <li><b>Retry-After.</b> Server uz <code>503</code> ili <code>429</code> može sam da kaže koliko čekati. Kad ga ima, važi umesto računate pauze. Izostavljeno da bi pravilo ostalo u jednoj funkciji.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const roles = {
    label: "Ko pravi ključ, a ko ga pamti", height: 240,
    frames: () => [
      { on: ["c"], say: "<b>Kupčev program</b> smisli ključ pre prvog slanja, i sačuva ga dok ne dobije odgovor." },
      { on: ["c", "s"], w: 2, say: "Svako ponavljanje nosi isti ključ. Broj strelica može da raste, a kupovina je jedna." },
      { on: ["s", "k", "n"], w: 2, tx: true, say: "<b>Server</b> u jednoj transakciji upiše ključ i naplatu. Prvi zahtev napravi oba reda, drugi nijedan." },
      { on: ["s", "k"], w: 2, back: true, say: "<b>Zapamćen odgovor</b> stoji uz ključ, pa svaki pokušaj dobije isti račun." },
    ],
    draw(f) {
      const s = (k) => (f.on.includes(k) ? "active" : "idle"), C = { x: 16, y: 84, w: 150, h: 66 }, S = { x: 306, y: 84, w: 130, h: 66 }, K = { x: 566, y: 48, w: 160, h: 56 }, N = { x: 566, y: 140, w: 160, h: 56 };
      const m = [mark.cell("tx", 548, 14, 196, 200, "", { state: f.tx ? "found" : "seen" }), label("tl", 562, 36, "jedna transakcija"), ...box("c", C, "kupac", { lines: [`ključ ${KEY}`], state: s("c") }), ...box("s", S, "server", { state: s("s") }), ...box("k", K, "ključevi", { lines: [f.back ? `${KEY}: račun 1` : "ključ, odgovor"], state: s("k") }), ...box("n", N, "naplate", { state: s("n") }),
        ...wire("sk", S, K, { state: f.tx || f.back ? "active" : "idle" }), ...wire("sn", S, N, { state: f.tx ? "active" : "idle" })];
      for (let i = 0; i < (f.w ?? 1); i++) m.push(mark.link(`r${i}`, 169, 100 + i * 14, 302, 100 + i * 14, { arrow: true, state: f.w ? "active" : "idle" }));
      if (f.back) m.push(mark.link("bk", 303, 138, 170, 138, { arrow: true, state: "found" }));
      return m;
    },
  };
  const bank = {
    label: "Kad naplaćuje tuđa banka", height: 240,
    frames: () => [
      { key: "u toku", at: "s", n: 0, say: "Pre poziva server u svoju bazu upiše ključ sa stanjem <b>u toku</b>, i to potvrdi. Od sada pad ostavlja trag." },
      { key: "u toku", at: "b", call: true, n: 1, say: "Zove banku i prosleđuje isti ključ. Banka naplati i zapamti ga na svojoj strani." },
      { key: "u toku", at: "x", n: 1, say: "Server padne pre nego što upiše ishod. U bazi piše „u toku“: naplata je <i>možda</i> prošla." },
      { key: "u toku", at: "b", call: true, n: 1, again: true, say: "Ponovljeni zahtev nađe „u toku“ i opet pita banku, sa istim ključem. Banka ga prepozna i vrati stari ishod, bez nove naplate." },
      { key: "gotovo", at: "s", n: 1, end: true, say: "Sada se upiše <b>gotovo</b>. Jednu transakciju zamenila su dva ključa: jedan ovde i jedan u banci. Banka koja ne prima ključ mora da se pita „da li je prošlo“." },
    ],
    draw(f) {
      const K = { x: 20, y: 70, w: 190, h: 70 }, S = { x: 300, y: 70, w: 150, h: 70 }, B = { x: 560, y: 70, w: 180, h: 70 };
      return [label("l1", 20, 54, "sopstvena baza"), label("l2", 560, 54, "drugi sistem"),
        ...box("k", K, `${KEY}: ${f.key}`, { state: f.end ? "found" : f.at === "s" ? "active" : "seen" }), ...box("s", S, "server", { lines: [f.at === "x" ? "pad" : f.again ? "drugi pokušaj" : "radi"], state: f.at === "x" ? "compare" : "active" }), ...box("b", B, "banka", { lines: [f.again ? `${KEY} već viđen` : f.n ? `${KEY}: naplaćeno` : "ništa još"], state: f.at === "b" ? "active" : "idle" }),
        ...wire("sk", S, K, { state: f.at === "s" ? "active" : "idle" }), ...wire("sb", S, B, { state: f.call ? "active" : "idle", label: f.call ? KEY : undefined }),
        mark.text("n", 380, 196, `naplata u banci: ${f.n}`, { anchor: "middle", size: 16, cls: "strong" })];
    },
  };
  // Pet kupaca kojima je server otkazao u istom trenutku; vremena tri ponavljanja, u ms.
  const crowd = (kind) => [1, 2, 3, 4, 5].map((c) => { const random = generator(c * 7919); let t = 0; return [1, 2, 3].map((n) => (t += kind === "stalno" ? BASE : kind === "raste" ? limit(n) : random(limit(n)))); });
  const peak = (times) => { const all = times.flat(); return Math.max(...all.map((t) => all.filter((u) => u >= t && u < t + 10).length)); };
  const KINDS = { stalno: crowd("stalno"), raste: crowd("raste"), slucajno: crowd("slucajno") };
  const spread = {
    label: "Pet kupaca posle istog kvara", height: 250,
    frames: () => [
      { say: "Server padne, i pet kupaca dobije grešku u istom trenutku, na početku ose. Kada će se vratiti?" },
      { kind: "stalno", say: `Stalna pauza od 100 ms. Svako vraćanje je <b>zajedničko</b>: najviše zahteva u istih 10 ms je ${peak(KINDS.stalno)}.` },
      { kind: "raste", say: `Pauza raste, a talas ostaje: i dalje ${peak(KINDS.raste)} odjednom. Talasi su ređi, ali jednako visoki.` },
      { kind: "slucajno", say: `Slučajna pauza ispod iste granice. Zahtevi su se raširili: najviše ${peak(KINDS.slucajno)} u istih 10 ms. Broj zahteva je isti, samo ne stižu zajedno.` },
    ],
    draw(f) {
      const X = 110, m = [label("t0", X, 30, "0 ms"), label("t1", X + 600, 30, "600", { anchor: "middle" })];
      for (let c = 0; c < 5; c++) {
        const y = 42 + c * 32;
        m.push(label(`k${c}`, 20, y + 18, `kupac ${c + 1}`), mark.cell(`z${c}`, X - 5, y, 10, 26, "", { state: "compare" }));
        if (f.kind) KINDS[f.kind][c].forEach((t, i) => m.push(mark.cell(`q${c}_${i}`, X - 5 + t, y, 10, 26, "", { over: true, state: "active" })));
      }
      m.push(mark.text("p", 380, 228, f.kind ? `najviše u istih 10 ms: ${peak(KINDS[f.kind])}` : "svi su odbijeni odjednom", { anchor: "middle", size: 16, cls: "strong" }));
      return m;
    },
  };

  LC.start({
    title: "Idempotency and retries", group: "Reliability", home: "architecture/index.html", strict: true,
    summary: "Isti zahtev stigne dvaput, a naplati se jednom: ključ i naplata se upišu zajedno, a ponavlja se sa sve dužim, slučajnim pauzama.",
    input: {
      fields: [{ id: "amount", label: "iznos", size: 5 }, { id: "when", label: "drugi stiže posle koraka (1–3)", size: 3 }, { id: "replies", label: "odgovori (- znači nema ga)", size: 16 }, { id: "seed", label: "seme", size: 5 }],
      presets: [
        { label: "Preklope se posle provere", values: { amount: "1200", when: "1", replies: "503, -, 200", seed: "5" } },
        { label: "Preklope se posle naplate", values: { amount: "1200", when: "2", replies: "429, 503, 503, 200", seed: "11" } },
        { label: "Izgubljen odgovor", values: { amount: "800", when: "3", replies: "-, 200", seed: "7" } },
        { label: "Kartica odbijena", values: { amount: "2500", when: "1", replies: "503, 402, 200", seed: "3" } },
        { label: "Server ne radi", values: { amount: "990", when: "3", replies: "503", seed: "2026" } },
      ],
      parse({ amount, when, replies, seed }) {
        const int = (v, lo, hi, what) => { const t = v.trim(); if (!/^\d+$/.test(t) || +t < lo || +t > hi) throw new Error(`${what}: ceo broj od ${lo} do ${hi}.`); return +t; };
        const list = replies.split(/[\s,]+/).filter(Boolean).map((t) => {
          if (t === "-") return null;
          if (!why[t]) throw new Error(`„${t}“: odgovor je ${Object.keys(why).join(", ")} ili -.`);
          return +t;
        });
        if (!list.length || list.length > ATTEMPTS) throw new Error(`Treba od 1 do ${ATTEMPTS} odgovora; poslednji se ponavlja.`);
        return { amount: int(amount, 1, 9999, "Iznos"), when: int(when, 1, 3, "Drugi zahtev"), replies: list, seed: int(seed, 1, 99999, "Seme") };
      },
      random(rnd) {
        const pick = [null, 503, 429, 200, 402, 400];
        return { amount: 1 + Math.floor(rnd() * 9999), when: 1 + Math.floor(rnd() * 3), replies: Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => pick[Math.floor(rnd() * 6)]), seed: 1 + Math.floor(rnd() * 9999) };
      },
      // Bez ključa se uvek naplati dvaput, a provera pa upis samo kad se zahtevi preklope; od njih se to i traži.
      valid({ amount, when, replies, seed }, answer, scene) {
        if (scene.id === "zadatak") return answer === "bez ponavljanja 0 1 1; sa ponavljanjem 1 2 2";
        if (scene.id === "razmak") {
          const all = [0, 1, 2, 3].map((i) => replies[i] ?? (i < replies.length ? null : replies.at(-1))), stop = all.findIndex((a) => ![null, 429, 503].includes(a)), n = stop < 0 ? 4 : stop + 1;
          let x = seed, wait = 0;
          for (const max of [100, 200, 300].slice(0, n - 1)) { x = (x * 48271) % 2147483647; wait += x % (max + 1); }
          return answer === `pokušaja ${n}, ishod ${all[n - 1] ?? "nema odgovora"}, čekanje ${wait}`;
        }
        const twice = scene.id === "bez-kljuca" || (scene.id === "provera" && when < 3);
        return answer === `naplata ${twice ? 2 : 1}, ukupno ${twice ? 2 * amount : amount}, računi ${!twice ? "1 i 1" : when === 1 ? "2 i 1" : "1 i 2"}`;
      },
    },
    scenes: [task, noKey, check, together, retry],
    compare,
    deep: {
      title: "Idempotency and retries, dublje",
      figures: { "Struktura": roles, "Rešenje": bank, "Kako se implementira": spread },
      article: [
        ["Problem", `
          <p>Mreža ne razlikuje „nije stiglo“ od „stiglo je, ali se odgovor izgubio“. Ko ne dobije odgovor mora da bira između dva zla, da odustane ili da ponovi. Kod radnji koje nešto troše, naplate, slanja robe, oduzimanja sa lagera, oba izbora mogu da budu pogrešna.</p>`],
        ["Rešenje", `
          <p>Odluka se prebaci na onoga ko ima podatke. Kupac uvek sme da ponovi, a server po ključu prepozna da je to ista kupovina. „Tačno jednom“ tako nastaje iz dva jednostavnija dela: slanje <b>bar jednom</b>, i obrada koja ponavljanje <b>prepozna</b>.</p>
          <p>Kad je naplata u tuđem sistemu, jedna transakcija ne može da obuhvati sve. Slika pokazuje kako se tada ključ prosleđuje dalje.</p>`],
        ["Analogija", `
          <p>Broj na garderobi u pozorištu. Ko izgubi iz vida da li je kaput predao, pokaže isti broj, i radnik pogleda vešalicu. Ako kaput visi, neće tražiti drugi. Bez broja bi morao da se osloni na „čini mi se da ste već bili“.</p>`],
        ["Struktura", `
          <ul><li><b>Ključ</b>: jedinstven po kupovini, nastaje kod onoga ko šalje.</li>
          <li><b>Tabela ključeva</b>: ključ, šta je traženo i šta je odgovoreno, sa jedinstvenim indeksom.</li>
          <li><b>Radnja</b>: naplata, u istoj transakciji sa ključem.</li>
          <li><b>Pravilo ponavljanja</b>: koje greške, koliko puta i sa kojim pauzama. Stoji na strani koja šalje.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Radnja nije sama po sebi idempotent, a zahtev ide preko mreže ili kroz red poruka.</li>
          <li>Poruke dolaze iz <a href="../outbox/index.html">outbox-a</a>, koji obećava samo bar jednom.</li>
          <li>Kupac može dvaput da pritisne isto dugme.</li></ul>
          <p>Ne primenjuje se na čitanje i na izmene oblika „postavi na“. Tu ponavljanje ne menja ništa, i ključ bi samo dodao tabelu.</p>`],
        ["Kako se implementira", `
          <ol><li>Napravi ključ kad kupac potvrdi kupovinu, a ne u funkciji koja šalje. Sačuvaj ga dok ne stigne konačan odgovor.</li>
          <li>Na serveru dodaj tabelu sa jedinstvenim indeksom nad ključem. Ključ veži i za kupca, da dva kupca sa istim ključem ne bi videla tuđ račun.</li>
          <li>Upiši ključ, uradi posao i upiši odgovor u istoj transakciji.</li>
          <li>Za isti ključ sa drugim podacima vrati grešku.</li>
          <li>Kod pošiljaoca odredi spisak grešaka koje se ponavljaju, najveći broj pokušaja i pauze sa slučajnim delom. Slika pokazuje šta se desi bez njega.</li>
          <li>Napiši dva testa: isti zahtev posle prvog, i isti zahtev <b>usred</b> prvog. Prvi test prolazi i kod pogrešnog rešenja.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> onaj ko šalje ne mora da zna šta se desilo. Ponovi i dobije isti račun.</li>
          <li><b>Za:</b> isti mehanizam pokriva dvostruki klik, istekao rok i ponovljenu poruku iz reda.</li>
          <li><b>Protiv:</b> svaka naplata je i jedan upis više, i tabela koju treba prazniti.</li>
          <li><b>Protiv:</b> rok čuvanja ključa je dogovor sa svima koji šalju. Ko ponovi posle roka, plaća opet.</li>
          <li><b>Protiv:</b> ponavljanje može da sakrije kvar. Ako se broji samo konačan ishod, ne vidi se da svaki drugi zahtev uspe tek iz drugog puta.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../lease_fencing/index.html"><b>Lease with fencing token</b></a>: kad isti posao ne ponavlja isti pošiljalac, nego ga uporedo rade dva radnika koji oba misle da imaju pravo.</li>
          <li><a href="../outbox/index.html"><b>Transactional outbox</b></a> pravi ponavljanja koja ova stranica podnosi. Zajedno daju poruku koja se ne izgubi i ne uradi dvaput.</li>
          <li><a href="../circuit_breaker/index.html"><b>Circuit breaker</b></a> kaže kada prestati sa ponavljanjem za sve zahteve, a ne samo za jedan.</li>
          <li><a href="../saga/index.html"><b>Saga</b></a> ponavlja i korake i njihovo poništavanje, pa oba moraju da budu idempotent.</li>
          <li><a href="../../patterns/decorator/index.html"><b>Decorator</b></a>: ponavljanje se često doda kao omotač oko veze ka serveru, pa ostatak programa za njega ne zna.</li><li><a href="../retry_backoff/index.html"><b>Retry with backoff and jitter</b></a>: kad ponoviti, i zašto ne svi u istom trenutku.</li><li><a href="../dead_letter_queue/index.html"><b>Dead letter queue</b></a>: ponovno puštanje odloženih poruka traži da obrada podnese ponavljanje.</li></ul>`],
      ],
    },
  });
})();
