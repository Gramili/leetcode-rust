// Event sourcing: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire, token } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const DAYS = ["pon", "uto", "sre", "čet", "pet", "sub", "ned"];
  const FULL = ["ponedeljak", "utorak", "sreda", "četvrtak", "petak", "subota", "nedelja"];
  const IN = ["ponedeljak", "utorak", "sredu", "četvrtak", "petak", "subotu", "nedelju"];
  const VERB = { kupi: "Bought", vrati: "Returned", troši: "Spent" };
  const signed = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0");
  const num = (n) => (n < 0 ? `−${-n}` : `${n}`);
  /** Isto kao `effect` u src/events.rs. */
  const effect = ({ kind, n }, fixed) => (kind === "kupi" ? Math.floor(n / 100) : kind === "vrati" ? (fixed ? -Math.floor(n / 100) : 0) : -n);
  const total = (list, fixed) => list.reduce((s, e) => s + effect(e, fixed), 0);
  const until = ({ events, day }) => events.filter((e) => e.day <= day);
  const logged = (list) => list.filter((e) => e.kind === "kupi").reduce((s, e) => s + effect(e), 0);
  const back = (input) => input.events.filter((e) => e.kind === "vrati");
  const answerOf = (input, day, fixed) => `stanje ${num(total(input.events))}; ${FULL[input.day]}: ${day}; ispravljeno: ${fixed}`;
  const right = (input) => [num(total(input.events)), num(total(until(input))), num(total(input.events, true))];

  // Zajednički crtež: gore šta se desilo, dole tri pitanja sa odgovorima.
  const X = (i) => 16 + i * 123, CW = 113, TOP = 32;
  const happened = (input, look) => [label("lh", 16, 22, "šta se desilo na kasi"), ...input.events.flatMap((e, i) => box(`e${i}`, { x: X(i), y: TOP, w: CW, h: 50 }, DAYS[e.day], { lines: [`${e.kind} ${e.n}`], state: look(i) }))];
  /** `a` su odgovori (undefined: još nije pitano), `bad` redni brojevi pogrešnih ili nemogućih. */
  const asks = (input, y, a, bad = []) => ["koliko je sada?", `koliko u ${IN[input.day]}?`, "bez greške u pravilu?"].flatMap((t, i) => box(`q${i}`, { x: 16 + i * 246, y, w: 236, h: 54 }, t, { size: 13, lines: [a[i] ?? "–"], small: 14, state: a[i] == null ? "idle" : bad.includes(i) ? "compare" : "found" }));
  /** Red polja ispod događaja: po jedno za svaki, poravnato sa njim. */
  const under = (key, y, vals, look) => vals.flatMap((v, i) => (v == null ? [] : [mark.cell(`${key}${i}`, X(i), y, CW, 30, v, { size: 14, state: look(i) })]));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Tri pitanja o jednom broju", height: 320,
    lead: "Kupac skuplja bodove: jedan na svakih 100 dinara. Kasa beleži kupovine, vraćanja i trošenje bodova. Koliko bodova ima sada, svako ume da kaže. Pitanja koja stignu kasnije su teža.",
    article: [
      ["Šta se tačno traži", `
        <p>Unos je ono što se desilo, redom po danima. <code>kupi 1200</code> donosi 12 bodova, <code>troši 5</code> skida 5, a <code>vrati 700</code> je vraćena roba. Iz istog programa treba dobiti tri odgovora:</p>
        <ul><li><b>Koliko je sada.</b> To se pita na svakoj kasi.</li>
        <li><b>Koliko je bilo određenog dana.</b> Pita kupac koji tvrdi da je u četvrtak video drugi broj.</li>
        <li><b>Koliko bi bilo bez greške.</b> Prvo pravilo nije skidalo bodove za vraćenu robu, i to se otkrije tek posle nekog vremena.</li></ul>`],
      ["Zašto je broj premalo", `
        <p>Dve potpuno različite nedelje mogu da ostave isti broj. Ko je sačuvao samo broj, ne može da zna koja se desila. Nijedan bolji upit to ne popravlja, jer podatka više nema.</p>`],
      ["Šta znači „bez greške“", `
        <p>Ispravljeno pravilo za vraćenu robu skida onoliko bodova koliko bi ista kupovina donela. Pravilo se menja u kodu za minut. Teže je popraviti stanja <b>svih kupaca</b> koja su već izračunata po starom.</p>`],
    ],
    frames(input) {
      const { events } = input, now = total(events), f = [{ n: 0, a: [], say: `Bodova je ${code(0)}. Na svakih 100 dinara ide jedan bod, a za vraćenu robu se po prvom pravilu ne dešava ništa.` }];
      events.forEach((e, i) => f.push({ n: i + 1, a: [], say: `${DAYS[e.day]}: ${code(`${e.kind} ${e.n}`)}. ${e.kind === "vrati" ? `Roba je vraćena, a bodovi su ostali. To je <b>greška u pravilu</b>, i ovog dana je niko ne vidi.` : `Bodova je sada ${code(num(total(events.slice(0, i + 1))))}.`}` }));
      f.push({ n: events.length, a: [right(input)[0]], twin: true, say: `Na kraju je ${code(num(now))}. ${now ? `Isti broj ostavila bi i jedna jedina kupovina od ${code(now * 100)} dinara.` : "Isti broj ima i kupac koji nikad ništa nije kupio."} <b>Broj ne pamti kojim putem se do njega stiglo.</b>` });
      f.push({ n: events.length, a: right(input).slice(0, 2), day: true, say: `Kupac pita za ${IN[input.day]}. Odgovor je ${code(right(input)[1])}, ali samo ako se zna šta je tog dana već bilo, a šta nije.` });
      f.push({ n: events.length, a: right(input), fix: true, answer: answerOf(input, right(input)[1], right(input)[2]), say: `Greška je otkrivena. ${back(input).length ? `Kad vraćanja skinu svoje, ostaje ${code(right(input)[2])} umesto ${code(right(input)[0])}.` : `U ovoj nedelji vraćanja nema, pa je tačan broj isti, ${code(right(input)[2])}. I to treba umeti da se dokaže.`} Šta mora da bude sačuvano da bi se dobila sva tri odgovora?` });
      return f;
    },
    draw(f, input) {
      const m = [...happened(input, (i) => (f.fix && input.events[i].kind === "vrati" ? "compare" : f.day ? (input.events[i].day <= input.day ? "active" : "dim") : i === f.n - 1 && !f.twin ? "active" : i < f.n ? "seen" : "ghost")), ...asks(input, 250, f.a)];
      m.push(...under("d", 90, input.events.map((e, i) => (i < f.n ? signed(effect(e, f.fix)) : null)), (i) => (f.fix && input.events[i].kind === "vrati" ? "compare" : "idle")));
      const now = total(input.events.slice(0, f.n));
      m.push(...box("sum", { x: 16, y: 154, w: 236, h: 50 }, `bodova: ${num(f.fix ? total(input.events, true) : now)}`, { size: 16, state: f.fix ? "found" : "active" }));
      if (f.twin) m.push(...box("tw", { x: 508, y: 154, w: 236, h: 50 }, now ? `kupi ${now * 100}` : "ništa", { lines: ["druga nedelja, isti broj"], state: "compare" }), mark.link("twl", 504, 179, 256, 179, { arrow: true, state: "compare" }));
      return m;
    },
  };

  // ---------- 1. samo stanje ----------
  const HL1 = { kupi: "Change::Bought(total) => self.points += total / 100,", vrati: "Change::Returned(_) => {}", troši: "Change::Spent(n) => self.points -= n," };
  const only = {
    id: "stanje", tab: "1. Samo stanje", name: "Samo trenutno stanje", file: "only_state", title: "Jedan red u tabeli, i u njemu jedan broj", height: 320,
    lead: "Svaka promena izmeni broj, i time je posao gotov. Ono što je do broja dovelo nigde ne ostaje.",
    pro: "Jedan red po kupcu; čitanje je čitanje jednog polja", con: "Prošlost je izbrisana pri svakom upisu: ni utorak ni greška u pravilu se ne mogu izračunati",
    article: [
      ["Zašto se ovako počinje", `
        <p>Zato što je najčešće i dovoljno. Za većinu podataka niko nikada ne pita kakvi su bili: adresa za dostavu, izabrana tema, broj u korpi. Tada je svaki dodatni zapis samo trošak.</p>`],
      ["Šta se tačno gubi", `
        <p><code>self.points += total / 100</code> pročita stari broj i preko njega upiše novi. Iznos kupovine, dan i vrsta promene postoje samo dok traje poziv. Izgubljene su tri stvari odjednom, i nijedna se kasnije ne može dokučiti iz zbira.</p>`],
      ["Šta kad se greška otkrije", `
        <p>Red <code>Returned</code> se ispravi za minut, i od tada radi kako treba. Za sve što je bilo pre toga nema spiska šta treba popraviti. Ostaje pogađanje po računima sa kase, ako su sačuvani, ili odluka da se stare greške oproste.</p>`],
      ["Da li kopija baze pomaže", `
        <p>Noćna kopija odgovara na „koliko je bilo sinoć u ponoć“. Ne kaže zašto, i ne pomaže kod pravila: i u kopiji je samo broj.</p>`],
    ],
    frames(input) {
      const { events } = input, f = [{ n: 0, a: [], hl: ["pub struct Account {"], say: `U tabeli je jedan red za kupca, i u njemu ${code("points: 0")}.` }];
      events.forEach((e, i) => f.push({ n: i + 1, a: [], hl: [HL1[e.kind]], say: e.kind === "vrati" ? `${code(`vrati ${e.n}`)}: grana je prazna, pa se ne menja ništa. Nema ni traga da je roba vraćena.` : i ? `${code(`${e.kind} ${e.n}`)}: broj postaje ${code(num(total(events.slice(0, i + 1))))}, a prethodni je pregažen.` : `${code(`${e.kind} ${e.n}`)}: u red se upisuje ${code(num(effect(e)))}. Dan i iznos ostaju van tabele.` }));
      f.push({ n: events.length, end: true, a: [right(input)[0]], hl: ["pub points: i32,"], say: `Koliko je sada? ${code(right(input)[0])}. Ovo rešenje na to pitanje odgovara najbolje od svih.` });
      f.push({ n: events.length, end: true, a: [right(input)[0], "ne zna se"], bad: [1], hl: ["pub fn apply(&mut self, change: Change) -> Result<(), NotEnough> {"], say: `Koliko je bilo u ${IN[input.day]}? Taj broj je možda i stajao u redu, ali je izmenjen na mestu.` });
      f.push({ n: events.length, end: true, a: [right(input)[0], "ne zna se", "ne zna se"], bad: [1, 2], answer: answerOf(input, "ne zna se", "ne zna se"), hl: [HL1.vrati], say: `Bez greške u pravilu? Red koda se lako ispravi, ali ${code(right(input)[0])} je već izračunat po starom. Ne zna se ni <b>kome</b> treba popraviti stanje.` });
      return f;
    },
    draw(f, input) {
      const n = f.n, m = [...happened(input, (i) => (!f.end && i === n - 1 ? "active" : i < n ? "ghost" : "idle")), ...asks(input, 250, f.a, f.bad)];
      const T = { x: 262, y: 156, w: 236, h: 58 };
      m.push(label("lt", 250, 190, "tabela", { anchor: "end" }), ...box("t", T, `points: ${num(total(input.events.slice(0, n)))}`, { size: 16, lines: ["to je ceo red"], state: f.end ? "seen" : n ? "active" : "idle" }));
      if (n && !f.end) m.push(mark.link("w", X(n - 1) + CW / 2, TOP + 53, n > 3 ? 470 : 350, 153, { arrow: true, state: input.events[n - 1].kind === "vrati" ? "ghost" : "active" }));
      return m;
    },
  };

  // ---------- 2. dnevnik ----------
  const audit = {
    id: "dnevnik", tab: "2. Dnevnik izmena", name: "Stanje i dnevnik izmena", file: "audit", title: "Uz broj se vodi i spisak izmena", height: 345,
    lead: "Uz stanje se pri svakoj izmeni dopiše i red: kog dana i za koliko. Sada postoje dva zapisa o istoj stvari, i neko mora da pazi da se slažu.",
    pro: "Prošlost postoji, a čitanje stanja ostaje jedno polje; lako se doda postojećem programu", con: "Dva izvora istine: put koji zaboravi dnevnik ih tiho razdvoji, a red sa razlikom ne kaže zašto",
    article: [
      ["Gde su se razišli", `
        <p><code>buy</code> uradi obe stvari. <code>spend</code> je dopisan kasnije i smanji stanje, a dnevnik ne pomene. Prevodilac se ne buni, testovi za trošenje prolaze, jer proveravaju bodove. Razlika se vidi tek kad neko sabere dnevnik.</p>
        <p>Isto naprave i ručna popravka u bazi, uvoz iz starog programa i pad između dva upisa koji nisu u istoj transakciji.</p>`],
      ["Kome tada verovati", `
        <p>To je pravo pitanje. Program odluke donosi po stanju, a kupcu se objašnjava po dnevniku. Kad se ne slažu, nijedan ne dokazuje da je drugi pogrešan. Dnevnik koji niko ne koristi za računanje niko i ne proverava.</p>`],
      ["Zašto pravilo ne može da se ispravi", `
        <p>U redu piše <code>+12</code>. To je <b>posledica</b>, već izračunata po starom pravilu. Vraćena roba po starom pravilu nije menjala bodove, pa za nju reda ni nema. Da bi se račun ponovio, treba zapisati <b>šta se desilo</b>, a ne za koliko se broj pomerio.</p>`],
      ["Kako se ovo popravi", `
        <p>Tri mere uklanjaju najveći deo problema:</p>
        <ul><li>Jedno mesto koje menja i broj i dnevnik, a polje <code>points</code> privatno.</li>
        <li>Oba upisa u istoj transakciji, ili okidač u bazi koji red dnevnika piše sam.</li>
        <li>U redu stoji vrsta promene i iznos sa računa, a ne samo razlika.</li></ul>
        <p>Sa sve tri dnevnik postaje spisak događaja, a broj samo zapamćen zbir. To je već četvrto rešenje na ovoj stranici, ili korak do njega.</p>`],
    ],
    frames(input) {
      const { events } = input, n = events.length, f = [{ n: 0, a: [], hl: ["pub log: Vec<Entry>,"], say: `Pored broja stoji i dnevnik. Dogovor je da svaka izmena upiše oboje.` }];
      events.forEach((e, i) => f.push({ n: i + 1, a: [], hl: e.kind === "kupi" ? ["self.points += delta;", "self.log.push(Entry { day, delta });"] : e.kind === "vrati" ? ["pub fn give_back(&mut self, _day: Day, _total: i32) {}"] : ["self.points -= n;"], say: e.kind === "kupi" ? `${code(`kupi ${e.n}`)}: stanje se menja za ${code(signed(effect(e)))}, i isti broj ide u dnevnik.` : e.kind === "vrati" ? `${code(`vrati ${e.n}`)}: bodovi se po starom pravilu ne menjaju, pa se nema šta ni upisati. Dnevnik izmena <b>ne zna da je roba vraćena</b>.` : `${code(`troši ${e.n}`)} ide kroz funkciju dopisanu kasnije. Stanje je smanjeno, a reda u dnevniku <b>nema</b>.` }));
      const now = total(events), log = logged(events), u = until(input), day = logged(u), dayOk = day === total(u);
      f.push({ n, sum: true, a: [num(now)], hl: ["until.map(|e| e.delta).sum()"], say: log === now ? `Zbir dnevnika je ${code(num(log))}, isto kao stanje. ${events.some((e) => e.kind === "troši") ? "Slažu se slučajno." : "Ovog puta niko nije trošio bodove, pa se propust u kodu ne vidi."}` : `Zbir dnevnika je ${code(num(log))}, a stanje ${code(num(now))}. Dva izvora istine, dva odgovora. <b>Koji je tačan?</b>` });
      f.push({ n, sum: true, day: true, a: [num(now), num(day)], bad: dayOk ? [] : [1], hl: ["let until = self.log.iter().filter(|e| e.day <= day);"], say: `Za ${IN[input.day]} dnevnik kaže ${code(num(day))}. ${dayOk ? "To je ovde tačno, jer do tog dana ništa nije preskočeno." : `Bilo je ${code(right(input)[1])}. Odgovor izgleda ubedljivo, a netačan je.`}` });
      f.push({ n, sum: true, a: [num(now), num(day), "ne zna se"], bad: dayOk ? [2] : [1, 2], answer: answerOf(input, num(day), "ne zna se"), hl: ["pub delta: i32,"], say: `Bez greške u pravilu? U dnevniku su samo gotove razlike. ${back(input).length ? "Vraćanja, zbog kojih se i pita, u njemu ne postoje." : "Da li je bilo vraćanja, iz njega se ne može videti."}` });
      return f;
    },
    draw(f, input) {
      const { events } = input, done = events.slice(0, f.n), m = [...happened(input, (i) => (!f.sum && i === f.n - 1 ? "active" : i < f.n ? "ghost" : "idle")), ...asks(input, 282, f.a, f.bad)];
      m.push(label("ll", 16, 112, "dnevnik izmena"), ...under("g", 122, events.map((e, i) => (i >= f.n ? null : e.kind === "kupi" ? signed(effect(e)) : "nema reda")), (i) => (events[i].kind !== "kupi" ? (i === f.n - 1 && !f.sum ? "compare" : "ghost") : f.day && events[i].day > input.day ? "dim" : i === f.n - 1 || f.sum ? "active" : "seen")));
      const now = total(done), log = logged(done), differ = now !== log;
      m.push(...box("t", { x: 16, y: 190, w: 236, h: 52 }, `points: ${num(now)}`, { size: 16, state: f.sum && differ ? "compare" : f.n && !f.sum ? "active" : "idle" }));
      m.push(...box("s", { x: 508, y: 190, w: 236, h: 52 }, `zbir dnevnika: ${num(log)}`, { size: 15, state: f.sum ? (differ ? "compare" : "found") : "idle" }));
      m.push(mark.text("eq", 380, 224, differ ? "≠" : "=", { anchor: "middle", size: 24, cls: "strong" }));
      return m;
    },
  };

  // ---------- 3. događaji ----------
  const sourced = {
    id: "dogadjaji", tab: "3. Događaji", name: "Događaji kao jedini izvor", file: "events", title: "Čuva se šta se desilo, a stanje je zbir", height: 345, best: true,
    lead: "Nalog nema polje sa bodovima. Ima samo spisak događaja, koji se dopisuje. Svaki od tri odgovora je isti račun, pušten nad drugim delom spiska ili sa drugim pravilom.",
    pro: "Svaki dan, svako novo pitanje i ispravljeno pravilo dobiju tačan odgovor iz istih podataka", con: "Svako čitanje prolazi kroz istoriju, a oblik starih događaja se nosi zauvek",
    article: [
      ["Ideja", `
        <p>Zapisuje se <b>činjenica</b>, <code>Returned(700)</code>, a ne posledica, „0 bodova“. Bodovi se dobijaju funkcijom <code>points</code>, koja sabere učinke. Isti spisak i isto pravilo uvek daju isti broj.</p>
        <p>Dva izvora istine se ovde ne mogu razići, jer drugog nema. Ako je neko trošenje preskočilo spisak, ono se nije ni desilo: ni stanje se nije promenilo.</p>`],
      ["Tri odgovora, jedan račun", `
        <ul><li><b>Sada:</b> ceo spisak, tekuće pravilo.</li>
        <li><b>Određenog dana:</b> početak spiska do tog dana.</li>
        <li><b>Bez greške:</b> ceo spisak, ispravljeno pravilo. Nijedan zapis se ne menja; menja se funkcija.</li></ul>
        <p>Test na 2000 slučajnih istorija potvrđuje da je stanje isto kao kod običnog broja, za svaki dan.</p>`],
      ["Zahtev nije događaj", `
        <p><code>record</code> prvo proveri da li kupac ima dovoljno bodova. „Hoću da potrošim 50“ može da se odbije; „potrošeno je 5“ ne može, jer se već desilo. U spisak ide samo ovo drugo.</p>
        <p>Kad dve kase odlučuju istovremeno, obe mogu da vide isto stanje. Zato se uz upis šalje i broj događaja koji je odluka videla, a baza odbije upis ako ih je u međuvremenu više. Isti postupak nad običnim zapisom je <a href="../optimistic_concurrency/index.html">Optimistic concurrency control</a>.</p>`],
      ["Zamka: ispravka menja prošlost, ali ne i odluke", `
        <p>Kupac je kupio za 1000, vratio sve, i potrošio 6 od 10 bodova koje po ispravnom pravilu nema. Ponovljen račun daje <b>−6</b>. To nije kvar u računu: trošenje je stvarno odobreno. Šta sa minusom, odlučuje radnja, a ne program.</p>
        <p>Druga strana iste zamke: ako se pravilo promeni <i>od marta</i>, to nije ispravka greške. Događaji pre marta i dalje se računaju po starom, pa pravilo mora da gleda dan događaja.</p>`],
      ["Zamka: dva dana u jednom događaju", `
        <p>Primer pretpostavlja da događaji stižu redom. Kasa koja je bila bez mreže pošalje utorak tek u četvrtak. Tada treba zapisati oba dana, kad se desilo i kad je upisano, jer „koliko je bilo u utorak“ i „koliko smo u utorak znali“ postaju dva pitanja.</p>`],
      ["Detalji u Rustu", `
        <p>Polje <code>events</code> je privatno, pa se van modula stari događaj ne može ni izmeniti ni obrisati. <code>points</code> prima <code>&amp;[Event]</code> i ništa drugo: nema čime da pošalje poruku, pa se sme pozvati koliko god puta. <code>match</code> u <code>effect</code> nema granu <code>_</code> za događaj, pa novu vrstu prevodilac ne pušta dok joj se ne odredi učinak.</p>`],
    ],
    frames(input) {
      const { events } = input, n = events.length, r = right(input), f = [{ n: 0, a: [], hl: ["events: Vec<Event>,"], say: `Nalog ima samo prazan spisak. Polja sa bodovima nema.` }];
      events.forEach((e, i) => f.push({ n: i + 1, a: [], hl: [e.kind === "troši" ? "if matches!(event.what, Change::Spent(n) if n > self.now()) {" : "self.events.push(event);"], say: e.kind === "troši" ? `Pre trošenja se sabere spisak: ima ${code(num(total(events.slice(0, i))))}, traži se ${code(e.n)}. Dovoljno je, pa ${code(`Spent(${e.n})`)} postaje događaj.` : e.kind === "vrati" ? `${code(`Returned(${e.n})`)} se zapisuje iako bodove sada ne menja. Zapisuje se <b>šta se desilo</b>, a ne šta mislimo da to znači.` : i ? `${code(`Bought(${e.n})`)} ide na kraj. Raniji zapisi se ne diraju.` : `${code(`Bought(${e.n})`)}: u zapisu je iznos sa računa, a ne broj bodova.` }));
      f.push({ n, sum: true, a: r.slice(0, 1), hl: ["events.iter().map(|e| effect(e.what, rule)).sum()"], say: `Koliko je sada? Pravilo svakom događaju odredi učinak, i zbir je ${code(r[0])}. Zapamćen nije nigde.` });
      const u = until(input).length;
      f.push({ n, sum: true, day: true, a: r.slice(0, 2), hl: ["let end = self.events.partition_point(|e| e.day <= day);"], say: `Za ${IN[input.day]} se sabira samo početak spiska, događaja ${code(u)} od ${code(n)}. Rezultat je ${code(r[1])}, bez ijednog posebnog zapisa za taj dan.` });
      f.push({ n, sum: true, fix: true, a: r, hl: ["(Change::Returned(total), Rule::Fixed) => -(total / 100),"], say: back(input).length ? `Pravilo se ispravi, i isti spisak se sabere ponovo. Vraćanja sada skidaju bodove, pa je zbir ${code(r[2])}. <b>Nijedan događaj nije menjan.</b>` : `Ispravljeno pravilo nad istim spiskom daje ${code(r[2])}. Vraćanja nema, i spisak to dokazuje.` });
      f.push({ n, sum: true, fix: true, end: true, a: r, answer: answerOf(input, r[1], r[2]), hl: ["pub fn points(events: &[Event], rule: Rule) -> i32 {"], say: `A zašto je baš ${code(r[2])}? Račun je na slici, polje po polje: ${code(events.map((e) => signed(effect(e, true))).join(" "))}. Isto objašnjenje može da dobije i kupac.` });
      return f;
    },
    draw(f, input) {
      const { events } = input, m = [label("lh", 16, 22, "događaji, jedini zapis"), ...events.flatMap((e, i) => (i >= f.n ? [] : box(`e${i}`, { x: X(i), y: TOP, w: CW, h: 50 }, `${VERB[e.kind]}`, { size: 13, lines: [`${DAYS[e.day]} ${e.n}`], state: f.day && e.day > input.day ? "dim" : i === f.n - 1 && !f.sum ? "active" : f.sum ? "active" : "seen" }))), ...asks(input, 282, f.a)];
      if (!f.n) m.push(mark.text("none", 16, 62, "prazan spisak", { size: 14 }));
      m.push(...box("t", { x: 262, y: 194, w: 236, h: 52 }, f.sum ? `zbir: ${num(total(f.day ? until(input) : events, f.fix))}` : "zbir se računa na pitanje", { size: f.sum ? 16 : 13, state: f.end ? "found" : f.sum ? "active" : "ghost" }));
      if (f.sum) {
        m.push(label("lr", 16, 112, f.fix ? "učinak po ispravljenom pravilu" : "učinak po prvom pravilu"));
        m.push(...under("u", 122, events.map((e) => (f.day && e.day > input.day ? null : signed(effect(e, f.fix)))), (i) => (f.fix && events[i].kind === "vrati" ? "compare" : "seen")));
        m.push(mark.link("dw", 380, 158, 380, 190, { arrow: true, state: "active" }));
      }
      return m;
    },
  };

  // ---------- 4. snimak ----------
  const EVERY = 3;
  /** Kao `read` u src/snapshot.rs: zbir prvih `end` i od kog mesta se čitalo. */
  const readFrom = (n, end) => { const seen = Math.floor(n / EVERY) * EVERY; return seen && seen <= end ? seen : 0; };
  const snap = {
    id: "snimak", tab: "4. Sa snimkom", name: "Događaji i snimak stanja", file: "snapshot", title: "Međuzbir, da čitanje ne ide od početka", height: 345,
    lead: "Istorija raste, a pitanje „koliko je sada“ stiže stalno. Na svaka tri događaja zapamti se međuzbir. Izvor istine su i dalje događaji: snimak sme da se baci u svakom trenutku.",
    pro: "Stanje se dobije iz snimka i nekoliko poslednjih događaja, ma koliko istorija bila duga", con: "Još jedan zapis koji može da zastari; posle promene pravila ne vredi",
    article: [
      ["Ideja", `
        <p>Zbir prvih pet jednak je zbiru prva tri plus zbir preostala dva. Zato je dovoljno zapamtiti međuzbir i <b>koliko događaja je u njemu</b>. Bez tog drugog broja ne bi se znalo odakle nastaviti.</p>`],
      ["Po čemu se razlikuje od stanja uz dnevnik", `
        <p>Na disku izgleda slično: broj i spisak. Razlika je u tome ko koga pravi. Ovde se broj <b>uvek</b> dobija iz spiska, istom funkcijom, i niko ga ne menja posebno. Ako se posumnja u njega, obriše se i izračuna ponovo.</p>`],
      ["Kada snimak ne vredi", `
        <ul><li><b>Pitanje o danu pre njega.</b> Međuzbir se ne može odmotati unazad na jeftin način, pa se kreće od ranijeg snimka ili od početka.</li>
        <li><b>Promenjeno pravilo.</b> Snimak je izračunat po starom. Zato nosi i oznaku pravila, i <code>read</code> ga preskoči ako se ne slaže. Bez te provere početni primer bi posle ispravke i dalje davao 18 umesto 11. Test to pokazuje.</li></ul>`],
      ["Koliko se štedi", `
        <p>Sa snimkom na svaka tri događaja, za tekuće stanje se čitaju najviše dva. U stvarnosti razmak bude na primer sto. Broj pročitanih događaja je prebrojan u kodu; vreme nije mereno.</p>`],
      ["Kada uopšte dodati snimak", `
        <p>Tek kad se vidi da čitanje traje. Kupac sa nekoliko desetina događaja godišnje ga verovatno nikad neće tražiti. Često pomogne i drugačija podela: poseban spisak po kupcu, a ne jedan za celu radnju, ili zatvaranje perioda, kao što knjigovođa u januaru počne od početnog stanja.</p>`],
    ],
    frames(input) {
      const { events } = input, n = events.length, r = right(input), f = [{ n: 0, a: [], hl: ["pub struct Snapshot {"], say: `Isti spisak događaja, a uz njega mesto za jedan snimak: međuzbir, koliko je događaja u njemu, i po kom pravilu.` }];
      const last = readFrom(n, n);
      for (let i = 1; i <= n; i++) if (i % EVERY === 0 || i === n) {
        const s = i % EVERY === 0;
        f.push({ n: i, a: [], made: s, hl: [s ? "if seen.is_multiple_of(EVERY) {" : "self.events.push(event);"], say: s ? `Upisan je događaj broj ${code(i)}, pa se pravi snimak. U njemu piše: bodova ${code(num(total(events.slice(0, i))))}, događaja ${code(i)}.${i > EVERY ? " Stari snimak više ne treba." : ""}` : last ? `Iza snimka je sada događaja: ${code(n - last)}. Snimak se zbog toga <b>ne menja</b>, i dalje važi za prvih ${code(last)}.` : `Upisano ih je ${code(n)}, a snimak se pravi tek na trećem. Do tada se čita sve.` });
      }
      f.push({ n, from: last, end: n, a: r.slice(0, 1), hl: ["pub fn now(&self) -> (i32, usize) {"], say: last ? `Koliko je sada? Kreće se od snimka, i dodaje se samo ono iza njega. Pročitanih događaja: ${code(n - last)} od ${code(n)}. Rezultat je ${code(r[0])}.` : `Koliko je sada? Snimka nema, pa se čita ceo spisak, događaja ${code(n)}. Rezultat je ${code(r[0])}.` });
      const u = until(input).length, uf = readFrom(n, u);
      f.push({ n, from: uf, end: u, day: true, a: r.slice(0, 2), hl: ["s.rule == self.rule && s.seen <= end;"], say: `Za ${IN[input.day]} treba početak spiska, događaja ${code(u)}. ${uf ? `Snimak pokriva njih ${code(uf)}, pa može da se koristi. Pročitano: ${code(u - uf)}.` : last ? `Snimak već sadrži i ono posle toga, pa je <b>neupotrebljiv</b>. Čita se od početka.` : `Snimka nema, pa se čita od početka.`} Rezultat je ${code(r[1])}.` });
      f.push({ n, from: 0, end: n, fix: true, a: r, hl: ["None => (0, 0),"], answer: answerOf(input, r[1], r[2]), say: last ? `Pravilo je ispravljeno. Snimak nosi staro, pa se <b>odbacuje</b> i sabira se ceo spisak: ${code(r[2])}. ${total(events.slice(0, last)) !== total(events.slice(0, last), true) ? "Da se koristio, stara greška bi ostala u zbiru." : "Ovde bi slučajno bio tačan, ali program to ne može da zna."}` : `Pravilo je ispravljeno. Snimka nije ni bilo, pa se ceo spisak sabere iznova: ${code(r[2])}.` });
      return f;
    },
    draw(f, input) {
      const { events } = input, asked = f.end != null, seen = Math.floor(f.n / EVERY) * EVERY;
      const m = [label("lh", 16, 22, "događaji"), ...events.flatMap((e, i) => (i >= f.n ? [] : box(`e${i}`, { x: X(i), y: TOP, w: CW, h: 50 }, `${VERB[e.kind]}`, { size: 13, lines: [`${DAYS[e.day]} ${e.n}`], state: !asked ? (i < seen && f.made ? "active" : "seen") : i >= f.from && i < f.end ? "active" : "dim" }))), ...asks(input, 282, f.a)];
      if (!f.n) m.push(mark.text("none", 16, 62, "prazan spisak", { size: 14 }));
      const used = asked && f.from > 0, old = asked && !used;
      // Snimak se proteže tačno ispod događaja koje pokriva.
      if (seen) m.push(mark.cell("sn", 16, 100, X(seen - 1) + CW - 16, 38, `snimak: ${num(total(events.slice(0, seen)))} posle prvih ${seen}`, { size: 14, state: f.fix ? "compare" : old ? "ghost" : used || f.made ? "active" : "seen" }));
      else m.push(mark.text("sn0", 16, 124, "snimka nema", { size: 14 }));
      m.push(...box("t", { x: 16, y: 190, w: 236, h: 52 }, asked ? `zbir: ${num(total(events.slice(0, f.end), f.fix))}` : "zbir", { size: 16, state: asked ? "found" : "ghost" }));
      m.push(...box("c", { x: 508, y: 190, w: 236, h: 52 }, asked ? `pročitano: ${f.end - f.from} od ${events.length}` : "pročitano: 0", { size: 15, state: asked ? "active" : "idle" }));
      if (used) m.push(mark.link("us", 134, 141, 134, 187, { arrow: true, state: "active" }));
      return m;
    },
  };

  const compare = {
    verdictTitle: "Izabrano: događaji kao jedini izvor",
    verdict: () => `<p>Jedino se iz zapisanih događaja dobijaju sva tri odgovora. Snimak je dodatak istom rešenju, za duge istorije, a ne zamena.</p>
      <ul><li><b>Gde izabrano gubi:</b> na najčešćem pitanju, „koliko je sada“. Samo stanje pročita jedno polje, a ovde se sabira cela istorija, ili se održava snimak.</li>
      <li><b>I gde još:</b> spisak svih kupaca sa preko 100 bodova je običan upit nad stanjem. Nad događajima treba posebno pripremljena tabela (<a href="../cqrs/index.html">CQRS</a>).</li>
      <li><b>Kada ga ne uzeti:</b> za većinu podataka. Ako niko ne pita za prošlost, uzmi samo stanje. Ako se pita samo „ko je i kada menjao“, dovoljan je dnevnik izmena upisan u istoj transakciji. Događaje uzmi tamo gde je istorija sam posao: bodovi, novac, zalihe.</li>
      <li><b>Brzina nije merena.</b> Prebrojani su samo pročitani događaji.</li></ul>`,
    article: [
      ["Početni primer, tri pitanja", `
        <table><thead><tr><th></th><th>samo stanje</th><th>uz dnevnik</th><th>događaji</th><th>sa snimkom</th></tr></thead><tbody>
        <tr><td>sada</td><td>18</td><td>18</td><td>18</td><td>18</td></tr>
        <tr><td>u četvrtak</td><td><b>ne zna se</b></td><td><b>20</b></td><td>15</td><td>15</td></tr>
        <tr><td>bez greške u pravilu</td><td><b>ne zna se</b></td><td><b>ne zna se</b></td><td>11</td><td>11</td></tr>
        <tr><td>pročitano događaja za „sada“</td><td>0</td><td>0</td><td>5</td><td>2</td></tr></tbody></table>
        <p>Podebljano je pogrešno ili nemoguće. Brojeve proveravaju testovi u <code>lib.rs</code>.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>samo stanje</th><th>uz dnevnik</th><th>događaji</th></tr></thead><tbody>
        <tr><td>kupac osporava broj</td><td>nema šta da se pokaže</td><td>spisak razlika, bez razloga</td><td>spisak događaja</td></tr>
        <tr><td>ispravka pravila unazad</td><td>ne može</td><td>ne može iz razlika</td><td>izmena u <code>effect</code></td></tr>
        <tr><td>nov izveštaj: koliko se robe vraća</td><td>od danas</td><td>od danas</td><td>i za prošlost</td></tr>
        <tr><td>polje više u kupovini</td><td>nova kolona</td><td>nova kolona</td><td>i stari oblik mora da se čita</td></tr>
        <tr><td>brisanje ličnih podataka</td><td>obriše se red</td><td>red i dnevnik</td><td>mora da se predvidi unapred</td></tr>
        <tr><td>svi sa preko 100 bodova</td><td>jedan upit</td><td>jedan upit</td><td>posebna tabela za čitanje</td></tr></tbody></table>
        <p>U poslednja tri reda prostije rešenje je bolje. To su stvarni troškovi, i plaćaju se od prvog dana.</p>`],
      ["Iz poznatog sistema", `
        <p>PostgreSQL promene prvo upiše u dnevnik (<i>write-ahead log</i>). Posle pada kreće od poslednje <b>kontrolne tačke</b> i ponovi samo ono iza nje, isto kao snimak i događaji ovde. Ako se dnevnik čuva, iz starije kopije baze i njega može da se vrati stanje u izabranom trenutku. Vidi <a href="https://www.postgresql.org/docs/current/wal-intro.html">uvod u WAL</a> i <a href="https://www.postgresql.org/docs/current/wal-configuration.html">kontrolne tačke</a>.</p>
        <p>Razlika: taj dnevnik opisuje promene u fajlovima baze, a ne u radnji. Iz njega se ne vidi da je roba vraćena. Nepotrebni delovi se brišu ili ponovo koriste.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Dnevnik kao pošta između modula.</b> To je <a href="../events/index.html">Events between modules</a>. Tamo događaji obaveštavaju druge, a stanje svako čuva kako hoće. Ovde je stanje samo iz njih.</li>
        <li><b>Istorija u samoj bazi</b>, tabela u kojoj svaki red ima vreme od kada i do kada važi. Odgovara na „koliko je bilo u utorak“, a na „zašto“ i na ispravku pravila ne.</li>
        <li><b>Gotove baze za događaje.</b> Za početak je dovoljna obična tabela: kupac, redni broj, vrsta, podaci. Jedinstven par kupca i rednog broja sprečava dva istovremena upisa na isto mesto.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const roles = {
    label: "Od zahteva do stanja, i nazad", height: 230,
    frames: () => [
      { on: ["ask", "dec"], w: ["ad"], say: "<b>Zahtev</b> je želja: „potroši 5“. Još se ništa nije desilo, i može da se odbije." },
      { on: ["dec", "st"], w: ["sd"], say: "<b>Odluka</b> traži trenutno stanje. Kupac ima 20 bodova, pa sme." },
      { on: ["dec", "ev"], w: ["de"], say: "Nastaje <b>događaj</b>, u prošlom vremenu: potrošeno je 5. On ide na kraj spiska, i to je jedini upis." },
      { on: ["ev", "st"], w: ["es"], now: 15, say: "<b>Stanje</b> se dobija iz spiska. Strelica ide samo u tom smeru: stanje niko ne menja direktno." },
    ],
    draw(f) {
      const B = { ask: { x: 16, y: 30, w: 170, h: 60 }, dec: { x: 290, y: 30, w: 180, h: 60 }, ev: { x: 574, y: 30, w: 170, h: 60 }, st: { x: 290, y: 150, w: 180, h: 60 } };
      const s = (k) => (f.on.includes(k) ? "active" : "idle"), w = (k) => ({ state: f.w.includes(k) ? "active" : "idle" });
      return [...box("ask", B.ask, "zahtev", { lines: ["potroši 5"], state: s("ask") }), ...box("dec", B.dec, "odluka", { lines: ["record"], state: s("dec") }), ...box("ev", B.ev, "događaji", { lines: [f.now || f.w[0] === "de" ? "… Spent(5)" : "…"], state: s("ev") }), ...box("st", B.st, `stanje: ${f.now ?? 20}`, { lines: ["points"], state: s("st") }),
        ...wire("ad", B.ask, B.dec, w("ad")), ...wire("sd", B.st, B.dec, w("sd")), ...wire("de", B.dec, B.ev, w("de")), mark.link("es", 659, 93, 474, 180, { arrow: true, ...w("es") })];
    },
  };
  const replay = {
    label: "Ponovno računanje ne sme da ponovi i pisma", height: 240,
    frames: () => [
      { mail: 1, at: 0, say: "Trošenje bodova šalje kupcu pismo. Ako slanje stoji u <b>obradi događaja</b>, prvi put sve izgleda ispravno." },
      { mail: 2, at: 1, bad: true, say: "Pravilo se ispravi i istorija se pusti ponovo. Obrada opet šalje, i kupac dobija <b>drugo pismo</b> o istom trošenju. Sa svakim novim računanjem po još jedno." },
      { mail: 1, at: 2, split: true, say: "Popravka: pismo ide posle <b>odluke</b>, a zbir samo sabira. Događaj se odlučuje jednom, a sabira se koliko god treba." },
      { mail: 1, at: 3, split: true, answer: true, say: "Da pismo ne nestane ako pošta ne radi, i slanje se zapiše: „pismo poslato“ je takođe događaj. O tome je stranica o izlaznoj tabeli, <i>outbox</i>." },
    ],
    draw(f) {
      const L = { x: 16, y: 40, w: 180, h: 60 }, H = { x: 290, y: 40, w: 180, h: 60 }, P = { x: 290, y: 150, w: 180, h: 60 };
      const m = [...box("l", L, "događaji", { lines: [f.at === 3 ? "Spent, MailSent" : "Spent(5)"], state: "seen" }), ...box("h", H, f.split ? "zbir" : "obrada", { lines: [f.split ? "samo sabira" : "sabira i šalje"], state: f.bad ? "compare" : "active" }), ...wire("lh", L, H, { state: "active" }),
        ...box("p", P, "odluka", { lines: [f.split ? "jednom, pa pismo" : "samo upisuje"], state: f.split ? "active" : "idle" }), label("k", 570, 28, "kod kupca")];
      for (let i = 0; i < f.mail; i++) m.push(mark.cell(`m${i}`, 570, 40 + i * 54, 170, 44, "potrošeno 5", { size: 14, state: i ? "compare" : "found" }));
      m.push(f.split ? mark.link("s", 473, 180, 610, 88, { arrow: true, state: "active" }) : mark.link("s", 473, 70, 566, 62 + (f.mail - 1) * 54, { arrow: true, state: f.bad ? "compare" : "active" }));
      if (f.at === 3) m.push(mark.link("b", 286, 180, 106, 104, { arrow: true, state: "active" }));
      return m;
    },
  };
  const shape = {
    label: "Oblik događaja se promeni, a stari ostaju", height: 230,
    frames: () => [
      { k: 0, say: "Tri zapisa. Prva dva su od lane, a od ove godine kupovina ima i mesto: <code>300;telefon</code>." },
      { k: 1, say: "Novi kod traži oba polja, i na starim zapisima stane. Kod običnog stanja bi se tabela jednom prepravila; ovde su stari zapisi <b>istorija</b>." },
      { k: 2, say: "Zato između spiska i pravila stoji <b>prevod pri čitanju</b>. Stari oblik se pretvori u novi, a mesto postaje „nepoznato“, jer se stvarno ne zna." },
      { k: 3, say: "Pravilo vidi samo nov oblik. Zapisi su netaknuti, a svaki sledeći oblik dodaje još jedan mali prevod. Taj kod se ne briše dok postoji i jedan takav događaj." },
    ],
    draw(f) {
      const rows = [["1200", false], ["800", false], ["300;telefon", true]], T = { x: 270, y: 76, w: 180, h: 60 };
      const m = [label("l", 16, 26, "zapisano")];
      rows.forEach(([t, fresh], i) => {
        const y = 40 + i * 58;
        m.push(mark.cell(`r${i}`, 16, y, 160, 40, t, { size: 14, state: f.k === 1 && !fresh ? "compare" : "seen" }), mark.link(`a${i}`, 179, y + 20, 266, 106 + (i - 1) * 14, { arrow: true, state: f.k === 1 && !fresh ? "compare" : f.k ? "active" : "idle" }));
      });
      m.push(...box("t", T, f.k < 2 ? "novi kod" : "prevod", { lines: [f.k < 2 ? "traži dva polja" : "stari u nov oblik"], state: f.k === 1 ? "compare" : f.k ? "active" : "idle" }));
      m.push(label("o", 560, 26, "stiže do pravila"));
      if (f.k) rows.forEach(([t, fresh], i) => m.push(mark.cell(`o${i}`, 560, 40 + i * 58, 184, 40, fresh ? "300, telefon" : f.k === 1 ? "greška" : `${t}, nepoznato`, { size: 14, state: f.k === 1 && !fresh ? "compare" : f.k === 3 ? "found" : "active" })));
      m.push(mark.link("n", 454, 106, 556, 118, { arrow: true, state: f.k > 1 ? "active" : "idle" }));
      return m;
    },
  };
  const privacy = {
    label: "Kupac traži da se njegovi podaci obrišu", height: 210,
    frames: () => [
      { k: 0, say: "Ime je u samom događaju. Dok se samo dopisuje, to izgleda zgodno: sve je na jednom mestu." },
      { k: 1, say: "Stigne zahtev za brisanje. Izmeniti stare događaje znači odreći se pravila da se istorija ne menja, i to u <b>svakoj</b> kopiji i snimku." },
      { k: 2, say: "Bolje je unapred: u događaju je samo broj kupca, a ime je u posebnoj, običnoj tabeli." },
      { k: 3, say: "Briše se jedan red te tabele. Bodovi i zbirovi ostaju isti, a broj 7 više ne vodi ni do koga u ovom programu." },
    ],
    draw(f) {
      const late = f.k > 1, m = [label("l", 16, 26, "događaji"), label("r", 560, 26, "tabela kupaca")];
      ["Bought(1200)", "Spent(5)"].forEach((t, i) => m.push(mark.cell(`e${i}`, 16, 40 + i * 62, 300, 46, `${late ? "kupac 7" : "Mira"}: ${t}`, { size: 14, state: f.k === 1 ? "compare" : late ? "found" : "seen" })));
      m.push(...box("p", { x: 560, y: 66, w: 184, h: 56 }, f.k === 2 ? "7: Mira" : f.k === 3 ? "7: obrisano" : "ne postoji", { size: 14, state: f.k === 2 ? "active" : f.k === 3 ? "compare" : "ghost" }));
      if (late) m.push(mark.link("a", 320, 94, 556, 94, { arrow: true, state: f.k === 3 ? "ghost" : "active" }));
      return m;
    },
  };

  LC.start({
    title: "Event sourcing", group: "Data", home: "architecture/index.html", strict: true,
    summary: "Čuva se svaka promena, a stanje se izračuna iz njih, pa se zna i koliko je bilo u utorak i zašto.",
    input: {
      fields: [{ id: "events", label: "šta se desilo", size: 60 }, { id: "day", label: "pitanje za dan", size: 5 }],
      presets: [
        { label: "Vraćeno i trošeno", values: { events: "pon kupi 1200, uto kupi 800, sre vrati 700, čet troši 5, pet kupi 300", day: "čet" } },
        { label: "Trošeni bodovi kojih nema", values: { events: "pon kupi 1000, uto vrati 1000, sre troši 6", day: "uto" } },
        { label: "Pun snimak", values: { events: "pon kupi 500, uto kupi 900, uto troši 4, sre vrati 200, pet kupi 1500, sub troši 10", day: "uto" } },
        { label: "Samo kupovine", values: { events: "pon kupi 700, čet kupi 400, sub kupi 250, ned kupi 100", day: "sub" } },
        { label: "Jedna kupovina", values: { events: "sre kupi 950", day: "uto" } },
      ],
      parse({ events, day }) {
        const dayOf = (t) => { const d = DAYS.indexOf(t.toLowerCase().replace("cet", "čet")); if (d < 0) throw new Error(`„${t}“: dan je jedan od ${DAYS.join(", ")}.`); return d; };
        const list = events.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const [d, k = "", n = "", ...rest] = t.split(/\s+/), kind = k.toLowerCase().replace("trosi", "troši");
          if (!VERB[kind] || !/^\d{1,4}$/.test(n) || +n < 1 || rest.length) throw new Error(`„${t}“: piši na primer „pon kupi 1200“, „sre vrati 700“ ili „čet troši 5“, sa brojem od 1 do 9999.`);
          return { day: dayOf(d), kind, n: +n };
        });
        if (!list.length || list.length > 6) throw new Error("Za prikaz treba od 1 do 6 promena.");
        let have = 0;
        list.forEach((e, i) => {
          if (i && e.day < list[i - 1].day) throw new Error("Promene idu redom po danima.");
          if (e.kind === "troši" && e.n > have) throw new Error(`Kupac tada ima ${have} bodova, pa ne može da potroši ${e.n}.`);
          have += effect(e);
        });
        return { events: list, day: dayOf(day.trim()) };
      },
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n), events = [];
        let day = pick(3), have = 0;
        for (let i = 1 + pick(6); i > 0; i--) {
          const kind = ["kupi", "vrati", "troši", "kupi"][pick(4)], e = { day, kind: kind === "troši" && !have ? "kupi" : kind, n: 1 + pick(3000) };
          if (e.kind === "troši") e.n = 1 + pick(have);
          have += effect(e);
          events.push(e);
          day = Math.min(6, day + pick(3));
        }
        return { events, day: pick(7) };
      },
      // Samo stanje ne zna prošlost, a dnevnik nema trošenje ni vraćanja: od njih se to i traži.
      valid({ events, day }, answer, scene) {
        let now = 0, then = 0, fixed = 0, log = 0;
        for (const { day: d, kind, n } of events) {
          const b = Math.trunc(n / 100), old = { kupi: b, vrati: 0, troši: -n }[kind];
          now += old; fixed += kind === "vrati" ? -b : old;
          if (d <= day) { then += old; if (kind === "kupi") log += b; }
        }
        const t = (x) => String(x).replace("-", "−"), none = "ne zna se";
        const [d, c] = scene.id === "stanje" ? [none, none] : scene.id === "dnevnik" ? [t(log), none] : [t(then), t(fixed)];
        return answer === `stanje ${t(now)}; ${FULL[day]}: ${d}; ispravljeno: ${c}`;
      },
    },
    scenes: [task, only, audit, sourced, snap],
    compare,
    deep: {
      title: "Event sourcing, dublje",
      figures: { "Struktura": roles, "Rešenje": replay, "Kako se implementira": shape, "Prednosti i mane": privacy },
      article: [
        ["Problem", `
          <p>Tabela pamti kako stvari stoje, a zaboravlja kako su do toga stigle. Dok niko ne pita, to se ne primeti. Kad kupac ospori broj, ili se posle tri meseca nađe greška u računu, podatak koji bi pomogao već je pregažen.</p>`],
        ["Rešenje", `
          <p>Izvor istine postaje spisak događaja, koji se samo dopisuje. Sve ostalo, stanje, izveštaj, snimak, izvodi se iz njega i sme da se obriše. Time se ispravka u računu svodi na novo računanje.</p>
          <p>To važi samo za <b>račun</b>. Poslato pismo i naplaćena kartica se ne mogu vratiti, pa ne smeju da budu deo onoga što se ponavlja.</p>`],
        ["Analogija", `
          <p>Izvod iz banke. Na njemu su uplate i isplate, a stanje je zbir. Pogrešna uplata se ne briše, nego se dopiše nova stavka koja je poništava, i obe ostaju vidljive. „Prenos od prošlog meseca“ na vrhu je snimak.</p>`],
        ["Struktura", `
          <ul><li><b>Događaj</b>: <code>Event</code>, dan i šta se desilo. Prošlo vreme, i iznosi iz stvarnosti.</li>
          <li><b>Odluka</b>: <code>record</code>. Jedino mesto gde zahtev može da bude odbijen.</li>
          <li><b>Pravilo</b>: <code>effect</code>. Šta događaj znači; ovo sme da se menja.</li>
          <li><b>Stanje</b>: <code>points</code>. Izvedeno, bez ijednog upisa.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Broj mora da se obrazloži: novac, bodovi, zalihe.</li>
          <li>Pravila računanja se menjaju, i nekad treba da važe unazad.</li>
          <li>Pojavljuju se nova pitanja o prošlosti, koja danas niko ne ume da nabroji.</li></ul>
          <p>Ne primenjuje se na ceo program. Bodovi mogu da budu događaji, a adresa kupca i dalje običan red.</p>`],
        ["Kako se implementira", `
          <ol><li>Nabroj šta se dešava, rečima ljudi koji taj posao rade: kupljeno, vraćeno, potrošeno. „Red izmenjen“ nije događaj.</li>
          <li>Upiši ono što se kasnije ne može saznati: iznos sa računa, dan, ko je odobrio.</li>
          <li>Napiši stanje kao funkciju spiska, bez pristupa bazi i pošti.</li>
          <li>Uz svaki događaj drži i oznaku oblika. Stari se prevode pri čitanju.</li>
          <li>Pogrešan događaj ispravi novim, koji ga poništava.</li>
          <li>Snimak dodaj tek kad čitanje zasmeta, i u njega upiši pravilo po kom je izračunat.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> „zašto je 11“ ima odgovor, stavku po stavku.</li>
          <li><b>Za:</b> greška u računu se popravlja i za prošlost. Greška u <i>zapisivanju</i> ne: ono što nije upisano ne može se izračunati.</li>
          <li><b>Protiv:</b> svaki oblik događaja koji je ikada upisan mora da se čita i ubuduće.</li>
          <li><b>Protiv:</b> pretraga po stanju traži posebnu tabelu za čitanje.</li>
          <li><b>Protiv:</b> lični podaci i istorija koja se ne briše vuku na suprotne strane. Ili stoje van događaja, ili se šifruju ključem po kupcu koji se uništi. Da li je uništen ključ dovoljan, pitanje je za pravnika, a ne za ovu stranicu.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../cqrs/index.html"><b>CQRS</b></a>: posebna tabela za čitanje, koja se može puniti iz događaja. Jedno ne traži drugo.</li>
          <li><a href="../events/index.html"><b>Events between modules</b></a>: isti spisak, a druga svrha, da se drugi moduli obaveste.</li>
          <li><a href="../outbox/index.html"><b>Transactional outbox</b></a>: kako da događaj sigurno stigne i napolje.</li>
          <li><a href="../functional_core/index.html"><b>Functional core, imperative shell</b></a>: zbir je čista funkcija, a upis i pošta su oko nje.</li>
          <li><a href="../../data_structures/persistent_vector/index.html"><b>Persistent vector</b></a>: čuva svaku verziju stanja, a verzije dele ono što se nije promenilo.</li>
          <li><a href="../../patterns/memento/index.html"><b>Memento</b></a> čuva stanja, a ne promene. Snimak je njegov rođak.</li><li><a href="../write_ahead_log/index.html"><b>Write-ahead log</b></a>: takođe dnevnik, ali služi samo oporavku posle pada, a stari deo se briše.</li><li><a href="../expand_contract/index.html"><b>Expand and contract migration</b></a>: promena oblika podataka dok staro izdanje još radi.</li></ul>`],
      ],
    },
  });
})();
