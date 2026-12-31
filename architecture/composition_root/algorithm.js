// Composition root: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const REAL = 20; // dan koji pokazuje sistemski sat u src/in_place.rs
  const due = (u, today) => u.until - today >= 0 && u.until - today <= 3;
  const names = (users, today) => users.filter((u) => due(u, today)).map((u) => u.name).join(" ") || "niko";
  const left = (u, today) => { const d = u.until - today; return d < 0 ? "isteklo" : d === 0 ? "ističe danas" : `još ${d} d.`; };

  const UW = 176, ux = (i) => 16 + i * (UW + 8);
  /** Dno slike: pretplatnici. `at` je tekući, `mark[i]` je ishod za njega. */
  const people = (f, input) => input.users.flatMap((u, i) => {
    const r = f.done?.[i];
    return box(`u${i}`, { x: ux(i), y: 232, w: UW, h: 52 }, `${u.name}, do ${u.until}.`, { size: 15, lines: [r ?? "čeka"], state: i === f.at ? "active" : r === "pismo" ? "found" : r ? "seen" : "idle" });
  });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koga treba podsetiti desetog?", height: 310,
    lead: "Podsetnik piše svakome kome pretplata ističe za najviše tri dana. Za to mu trebaju sat i pošta. Mi želimo da proverimo šta će uraditi određenog dana.",
    article: [
      ["Šta se tačno traži", `
        <p>Zadat je dan i spisak pretplatnika, svaki sa danom kad mu pretplata ističe. Treba reći kome podsetnik tog dana piše: onima kojima je ostalo nula, jedan, dva ili tri dana. Kome je već isteklo, ne piše se.</p>`],
      ["Zašto je to pitanje uopšte teško", `
        <p>Pravilo staje u jedan red. Ali podsetnik zavisi od dve stvari koje nisu u našim rukama: koji je dan <i>sada</i>, i server za poštu. Ako ih podsetnik sam nabavlja, ne možemo da mu kažemo „zamisli da je deseti“, a svaka proba šalje prava pisma.</p>
        <p>Zato pitanje nije kako podsetnik radi, nego <b>ko mu daje sat i poštu</b>.</p>`],
    ],
    frames(input) {
      const { day, users } = input, done = [], f = [
        { say: `Podsetniku trebaju dve stvari: sat, da zna koji je dan, i pošta, da pošalje pismo.` },
        { clock: true, say: `Želimo da znamo šta će uraditi kad je ${code(`${day}.`)} u mesecu, ma koji dan bio danas.` },
      ];
      users.forEach((u, i) => {
        const yes = due(u, day);
        done.push(yes ? "pismo" : left(u, day));
        f.push({ clock: true, at: i, mail: yes, done: [...done], say: `${u.name}: ${code(left(u, day))}. ${yes ? "Dobija pismo." : u.until < day ? "Kasno je za podsetnik." : "Još je rano."}` });
      });
      f.push({ clock: true, done: [...done], all: true, answer: names(users, day), say: `Ispravan odgovor za ${code(`${day}.`)}: ${code(names(users, day))}. Nijedno pravo pismo ne treba da ode da bismo to saznali.` });
      if (users.length < 2) f.splice(2, 0, { clock: true, ask: true, say: `Pravilo: piše se ako je ostalo od nula do tri dana.` });
      return f;
    },
    draw(f, input) {
      const R = { x: 290, y: 90, w: 180, h: 60 }, C = { x: 20, y: 90, w: 170, h: 60 }, M = { x: 570, y: 90, w: 170, h: 60 };
      return [...box("c", C, "sat", { lines: [f.clock ? `danas je ${input.day}.` : "koji je dan?"], state: f.clock ? "active" : "idle" }), ...box("r", R, "podsetnik", { lines: [f.ask ? "od 0 do 3 dana" : "pravilo"], state: f.ask ? "active" : f.all ? "found" : "idle" }), ...box("m", M, "pošta", { lines: [f.mail ? "šalje" : "čeka"], state: f.mail ? "active" : "idle" }), ...wire("cr", R, C, { state: f.clock ? "active" : "idle" }), ...wire("rm", R, M, { state: f.mail ? "active" : "idle" }), ...people(f, input)];
    },
  };

  // ---------- 1. sam pravi ----------
  const inPlace = {
    id: "sam", tab: "1. Sam pravi", name: "Pravi gde treba", file: "in_place", title: "Podsetnik sam nabavlja sat i poštu", height: 310,
    lead: "Kad mu treba dan, funkcija pita sistem. Kad joj treba pošta, otvori vezu. Spolja se ne vidi ni jedno ni drugo, i ne može da se promeni.",
    pro: "Poziv je kratak, i nema šta da se podešava", con: "Ne može da se pita za drugi dan; svaka proba šalje prava pisma i otvara prave veze",
    article: [
      ["Potpis koji prećuti", `
        <p><code>remind(users)</code> izgleda kao čista funkcija: spisak unutra, spisak napolje. U stvari njen odgovor zavisi od dana kad se pozove, a usput piše ljudima. Ni jedno ni drugo ne stoji u potpisu.</p>`],
      ["Šta se desi u testu", `
        <p>Test koji očekuje „Ana“ prolazi samo određenog dana. Sutra pada, a niko ništa nije menjao. Da ne bi padao, ljudi pišu test koji računa očekivani ishod istim pravilom, pa se proverava da je pravilo jednako samom sebi.</p>
        <p>U primeru na ovoj stranici sistemski sat je zakucan na 20, da bi se ishod mogao ponoviti. U pravom programu ne bi bio ni toliko predvidljiv.</p>`],
      ["Skupa nabavka, više puta", `
        <p><code>Smtp::connect</code> stoji u petlji, pa se veza otvara za svako pismo. Kad bi bila otvorena jednom, morala bi negde da se čuva i preda, a to je upravo ono što ova verzija izbegava.</p>`],
      ["Kada je ovo u redu", `
        <p>Za ono što nema posledice spolja i uvek je isto: <code>Vec::new()</code>, <code>HashMap::new()</code>, obična pomoćna struktura. Ne treba predavati sve, nego samo ono što dodiruje spoljni svet ili se bira.</p>`],
    ],
    frames(input) {
      const { day, users } = input, done = [];
      let links = 0;
      const f = [{ links, done: [], hl: ["pub fn remind(users: &[(&str, i64)]) -> Vec<String> {"], say: `Pitamo za ${code(`${day}.`)}, ali funkcija nema gde da primi dan. Prima samo spisak.` },
        { links, done: [], clock: true, hl: ["let today = system_today();"], say: `Dan uzima sama, od sistema: ${code(REAL)}. ${day === REAL ? "Slučajno je to dan za koji pitamo." : `Nas zanima ${code(day)}, ali to nema kome da se kaže.`}` }];
      users.forEach((u, i) => {
        const yes = due(u, REAL);
        done.push(yes ? "pismo" : left(u, REAL));
        if (yes) links++;
        f.push({ links, clock: true, at: i, mail: yes, done: [...done], hl: yes ? ['let smtp = Smtp::connect("mail.firma.rs");', "smtp.send(name);"] : ["if (0..=3).contains(&(until - today)) {"], say: yes ? `${u.name}: ${code(left(u, REAL))}. Otvara se nova veza, i pismo <b>zaista</b> odlazi.` : `${u.name}: ${code(left(u, REAL))}, računato od ${code(`${REAL}.`)}.` });
      });
      const got = names(users, REAL), want = names(users, day);
      f.push({ links, clock: true, done: [...done], all: true, wrong: got !== want, answer: got, hl: ["reminded.push(name.to_string());"], say: got !== want ? `Odgovor je ${code(got)}, a za ${code(`${day}.`)} treba ${code(want)}. Otvorenih veza: ${code(links)}. Ne može da se popravi spolja.` : `Odgovor je ${code(got)} i poklapa se. Na drugi dan bi ista proba dala drugi ishod.` });
      return f;
    },
    draw(f, input) {
      const R = { x: 250, y: 14, w: 260, h: 60 }, C = { x: 60, y: 124, w: 230, h: 60 }, M = { x: 470, y: 124, w: 230, h: 60 };
      return [...box("r", R, "remind(users)", { lines: [`pitamo za ${input.day}.`], state: f.wrong ? "compare" : f.all ? "found" : "idle" }), ...box("c", C, "system_today()", { lines: [f.clock ? `kaže ${REAL}.` : "sistemski sat"], state: f.clock ? "compare" : "idle" }), ...box("m", M, "Smtp::connect", { lines: [`otvoreno veza: ${f.links}`], state: f.mail ? "compare" : "idle" }),
        ...wire("rc", R, C, { state: f.clock ? "active" : "idle", label: "pravi", labelSize: 13 }), ...wire("rm", R, M, { state: f.mail ? "active" : "idle", label: "pravi", labelSize: 13 }), ...people(f, input)];
    },
  };

  // ---------- 2. spisak usluga ----------
  const locator = {
    id: "spisak", tab: "2. Spisak usluga", name: "Spisak usluga", file: "locator", title: "Podsetnik traži iz zajedničkog spiska", height: 310,
    lead: "Na početku programa usluge se upišu u jedan spisak. Ko god nešto treba, dobije ceo spisak i iz njega uzme svoje. Sat sada može da se zameni.",
    pro: "Dan se zadaje spolja; nova usluga se doda bez menjanja potpisa", con: "Iz potpisa se ne vidi šta treba; zaboravljena usluga obori program tek kad se zatraži",
    article: [
      ["Šta je dobijeno", `
        <p>Zavisnosti se više ne prave usput. U testu se upiše sat koji kaže 10, i pitanje sa početka ima odgovor. U mnogim jezicima ovo radi gotov „kontejner“, i program se tako i piše.</p>`],
      ["Šta je izgubljeno", `
        <p><code>remind(&amp;services, users)</code> kaže samo da joj treba <i>nešto iz spiska</i>. Šta tačno, saznaje se čitanjem tela, i tela svega što ona poziva. Prevodilac ne može da pomogne: <code>get::&lt;Mailer&gt;()</code> je ispravan izraz bilo da pošta postoji ili ne.</p>`],
      ["Najgora vrsta greške", `
        <p>U <code>start</code> je pošta zaboravljena. Program se prevede, pokrene, i radi danima, sve dok nekome ne ostane tri dana. Tada padne. Test <code>locator_hides_the_gap</code> pokazuje isto: prvog u mesecu nema koga da podseti, i sve izgleda u redu.</p>`],
      ["Detalji u Rustu", `
        <p>Spisak po tipu je <code>HashMap&lt;TypeId, Box&lt;dyn Any&gt;&gt;</code>. <code>Any</code> zaboravi tip, a <code>downcast_ref</code> ga proveri pri vađenju. Pošto svi dele isti <code>&amp;Services</code>, pošta mora da menja svoje stanje kroz <code>RefCell</code>. To je još jedna provera preseljena iz prevođenja u rad.</p>`],
      ["Kada ima smisla", `
        <p>Kad se unapred ne zna šta će postojati: dodaci koje korisnik ubacuje, alati koji se učitavaju po imenu. I veb okviri u Rustu koriste sličan spisak za podatke vezane za zahtev. Tada neka <code>get</code> vrati <code>Option</code>.</p>`],
    ],
    frames(input) {
      const { day, users } = input, done = [];
      const f = [{ done: [], hl: ["pub fn start(day: i64) -> Services {"], say: `Pri pokretanju se prave usluge i upisuju u spisak. Ovde je upisan samo sat. Poštu je neko zaboravio.` },
        { done: [], calm: true, hl: ["pub fn remind(services: &Services, users: &[(&str, i64)]) {"], say: `Program se prevodi i pokreće bez primedbe. U potpisu piše ${code("Services")}, a ne „treba mi pošta“.` },
        { done: [], clock: true, hl: ["let today = services.get::<Clock>().0;"], say: `Sat postoji u spisku i kaže ${code(day)}. To je popravljeno: dan zadajemo mi.` }];
      for (const [i, u] of users.entries()) {
        const yes = due(u, day);
        if (yes) {
          f.push({ done: [...done], clock: true, at: i, ask: true, hl: ["let mailer = services.get::<Mailer>();"], say: `${u.name}: ${code(left(u, day))}, treba pismo. Sada se prvi put traži ${code("Mailer")}.` });
          f.push({ done: [...done, "nije stiglo"], clock: true, at: i, ask: true, crash: true, answer: "panic", hl: ['.expect("nema usluge")'], say: `Nema ga, i program pada. Greška je napravljena u ${code("start")}, a vidi se ovde, ${i ? `posle mirno obrađenih: ${code(i)}` : "kod prvog pretplatnika"}.` });
          return f;
        }
        done.push(left(u, day));
        f.push({ done: [...done], clock: true, at: i, hl: ["if (0..=3).contains(&(until - today)) {"], say: `${u.name}: ${code(left(u, day))}. Pismo ne treba, pa se pošta i ne traži.` });
      }
      f.push({ done: [...done], clock: true, all: true, answer: "niko", hl: ["services.add(Clock(day));"], say: `Danas nikome ne treba pismo, pa je sve prošlo. Pošte i dalje nema, i to još niko ne zna.` });
      return f;
    },
    draw(f, input) {
      const S = { x: 30, y: 14, w: 190, h: 60 }, R = { x: 30, y: 134, w: 190, h: 60 };
      const m = [...box("s", S, "start", { lines: ["upisuje usluge"], state: f.clock ? "idle" : "active" }), ...box("r", R, "remind", { lines: ["traži usluge"], state: f.crash ? "compare" : f.clock ? "active" : "idle" }), label("l", 400, 30, "Services"),
        mark.cell("c", 400, 42, 320, 40, `Clock: ${input.day}`, { size: 15, state: f.clock ? "found" : "idle" }), mark.cell("m", 400, 90, 320, 40, f.ask ? "Mailer: nema ga" : "", { size: 15, state: f.crash ? "compare" : f.ask ? "active" : "ghost" }),
        mark.link("sc", 223, 44, 396, 56, { arrow: true, state: f.clock ? "idle" : "active" }), mark.link("rc", 223, 152, 396, 72, { arrow: true, state: f.clock && !f.ask ? "active" : "idle" })];
      if (f.ask) m.push(mark.link("rm", 223, 172, 396, 112, { arrow: true, state: "compare" }));
      if (f.calm) m.push(mark.text("ok", 400, 176, "cargo build: bez primedbe", { size: 15 }));
      if (f.crash) m.push(mark.text("cr", 400, 176, "panic: nema usluge", { size: 16, cls: "strong" }));
      return m.concat(people(f, input));
    },
  };

  // ---------- 3. mesto spajanja ----------
  const composed = {
    id: "spajanje", tab: "3. Mesto spajanja", name: "Mesto spajanja", file: "composed", title: "Sve se pravi na jednom mestu, i predaje", height: 310, best: true,
    lead: "Podsetnik u svom tipu kaže šta mu treba. Jedna funkcija na početku programa to napravi i sastavi. Ako nešto fali, program se ne prevodi.",
    pro: "Šta kome treba piše u tipu; zaboravljena zavisnost je greška pri prevođenju", con: "Funkcija za sastavljanje raste sa programom, a nova zavisnost prolazi kroz potpise",
    article: [
      ["Ideja", `
        <p>Razdvoj <b>korišćenje</b> od <b>pravljenja</b>. Svi delovi samo koriste ono što su dobili. Pravljenje je na jednom mestu, što bliže funkciji <code>main</code>, jer se tek tamo zna da li je ovo pravi program, proba ili test.</p>`],
      ["Zašto ne može da se zaboravi", `
        <p><code>Reminder { clock }</code> bez pošte je greška E0063, <i>missing field `+"`mailer`"+`</i>. Primer u <code>lib.rs</code> označen sa <code>compile_fail,E0063</code> to potvrđuje pri svakom testiranju. Provera koju je spisak radio pri radu ovde je urađena pre pokretanja.</p>`],
      ["Nije potreban nikakav okvir", `
        <p>U nekim jezicima ovo radi posebna biblioteka, koja iz oznaka pogađa šta kome treba. Ovde je to obična funkcija. Čita se odozgo nadole, i pretraga po <code>Reminder {</code> odmah nađe ko ga pravi.</p>`],
      ["Generički tip ili dyn", `
        <p><code>Reminder&lt;C, M&gt;</code> bira sat i poštu pri prevođenju. Kad se pošta bira iz podešavanja, pri radu, polje postaje <code>Box&lt;dyn Mailer&gt;</code>. Mesto spajanja ostaje isto, menja se samo tip polja.</p>`],
      ["Zamke", `
        <ul><li><b>Predavanje celog podešavanja.</b> Ako podsetnik prima <code>&amp;Config</code> i iz njega vadi adresu, opet ne piše šta mu treba. Predaj mu gotovu poštu.</li>
        <li><b>Osobina za svaku sitnicu.</b> Osobina vredi za ono što dodiruje spoljni svet ili zaista ima više oblika. Za račun poreza ne treba.</li>
        <li><b>Posao u mestu spajanja.</b> Tu se samo sastavlja. Ako u <code>compose</code> ima grananja po poslu, pravilo je zalutalo.</li></ul>`],
    ],
    frames(input) {
      const { day, users } = input, done = [];
      const f = [{ step: 0, done: [], hl: ["pub struct Reminder<C, M> {"], say: `Podsetnik kaže šta mu treba: sat i pošta. Ni jedno ni drugo ne pravi.` },
        { step: 1, done: [], hl: ["let clock = FixedClock(day);", "let mailer = Outbox::default();"], say: `${code("compose")} je jedino mesto gde se bira: sat koji kaže ${code(day)} i pošta koja samo pamti kome je pisala.` },
        { step: 2, done: [], hl: ["Reminder { clock, mailer }"], say: `Delovi se sastave. Da je pošta zaboravljena, ovaj red se <b>ne bi preveo</b>: E0063, nedostaje polje ${code("mailer")}.` }];
      users.forEach((u, i) => {
        const yes = due(u, day);
        done.push(yes ? "pismo" : left(u, day));
        f.push({ step: 3, at: i, mail: yes, done: [...done], sent: done.filter((d) => d === "pismo").length, hl: [yes ? "self.mailer.send(name);" : "let today = self.clock.today();"], say: `${u.name}: ${code(left(u, day))}, računato od zadatog dana. ${yes ? "Pošta upisuje ime, a ništa ne odlazi." : "Ne piše se."}` });
      });
      f.push({ step: 3, done: [...done], all: true, sent: done.filter((d) => d === "pismo").length, answer: names(users, day), hl: ["pub fn compose(day: i64) -> Reminder<FixedClock, Outbox> {"], say: `Odgovor: ${code(names(users, day))}. U pravom programu se menja samo ${code("compose")}: pravi sat i prava pošta.` });
      return f;
    },
    draw(f, input) {
      const K = { x: 20, y: 80, w: 150, h: 60 }, C = { x: 280, y: 14, w: 190, h: 56 }, M = { x: 280, y: 150, w: 190, h: 56 }, R = { x: 570, y: 80, w: 170, h: 60 };
      const on = (s) => (f.step >= s ? "found" : "ghost");
      const m = [...box("k", K, "compose", { lines: ["jedini pravi"], state: f.step === 1 || f.step === 2 ? "active" : "idle" }), ...box("r", R, "Reminder", { lines: ["clock, mailer"], state: f.step === 2 || f.step === 0 ? "active" : f.step === 3 ? "found" : "idle" }),
        ...box("c", C, f.step ? `FixedClock ${input.day}` : "sat?", { lines: ["today()"], size: 15, state: f.step === 1 ? "active" : on(1) }), ...box("m", M, f.step ? "Outbox" : "pošta?", { lines: [f.sent != null ? `upisano imena: ${f.sent}` : "send(name)"], size: 15, state: f.mail || f.step === 1 ? "active" : on(1) })];
      if (f.step >= 1) m.push(...wire("kc", K, C, { state: f.step === 1 ? "active" : "idle" }), ...wire("km", K, M, { state: f.step === 1 ? "active" : "idle" }));
      if (f.step >= 2) m.push(...wire("cr", C, R, { state: f.step === 2 ? "active" : "idle" }), ...wire("mr", M, R, { state: f.step === 2 || f.mail ? "active" : "idle" }));
      return m.concat(people(f, input));
    },
  };

  const compare = {
    verdictTitle: "Izabrano: mesto spajanja",
    verdict: () => `<p>Jedino rešenje koje odgovara na pitanje „šta će biti desetog“ i kod kog zaboravljena pošta ne može da stigne do korisnika.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad novi deo duboko u programu zatreba poštu, ona mora da prođe kroz sve koji ga prave. Spisak usluga to ne traži. Ali ti potpisi su i korist: vidi se ko dobija pristup pošti.</li>
      <li><b>Funkcija <code>compose</code> raste.</b> U velikom programu ima stotinu redova. Dosadni su i pravolinijski, i to je njihova prednost.</li>
      <li><b>Brzina nije merena.</b> Kod generičkog tipa se poziv bira pri prevođenju, a spisak u svakom pozivu traži po tabeli. Pored slanja pisma to nije važno.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>sam pravi</th><th>spisak usluga</th><th>mesto spajanja</th></tr></thead><tbody>
        <tr><td>test za zadati dan</td><td>ne može</td><td>upiši drugi sat</td><td>predaj drugi sat</td></tr>
        <tr><td>poruke umesto pisama</td><td>menja se podsetnik</td><td>menja se <code>start</code>, ako <code>Mailer</code> ostane isti tip</td><td>menja se <code>compose</code></td></tr>
        <tr><td>jedna veza za ceo program</td><td>nema gde da se čuva</td><td>u spisku</td><td>napravi se jednom i preda</td></tr>
        <tr><td>zaboravljena zavisnost</td><td>ne postoji kao slučaj</td><td>pad u radu</td><td>ne prevodi se</td></tr>
        <tr><td>podsetniku treba i dnevnik</td><td>red u podsetniku</td><td>red u podsetniku i u <code>start</code></td><td>polje u tipu i red u <code>compose</code></td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <p>Isti rez postoji u malom: <code>write!(out, "…")</code> prima bilo šta što ume da se piše, a ne pita gde to ide. Funkcija koja prima <code>&amp;mut impl Write</code> u testu dobije <code>Vec&lt;u8&gt;</code>, a u programu <code>stdout</code>. <code>println!</code> unutar nje je „sam pravi“.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Predaj vrednost umesto zavisnosti.</b> <code>remind(today, users) -&gt; Vec&lt;&amp;str&gt;</code>: bez sata, bez pošte, samo odgovor kome treba pisati, a slanje je posao pozivaoca. Za ovako malo pravilo je to najjednostavnije i često najbolje. Nije glavno rešenje jer ne pokazuje šta raditi kad je posao isprepletan sa spoljnim svetom. Opisano je kao „funkcije“ na stranici <a href="../hexagonal/index.html">Hexagonal architecture</a>.</li>
        <li><b>Globalna promenljiva.</b> <code>static</code> sa poštom je spisak usluga u kome se ni spisak ne predaje. Vidi <a href="../../patterns/singleton/index.html">Singleton</a>.</li>
        <li><b>Okviri za ubacivanje zavisnosti.</b> U Rustu postoje, ali su retki, jer običan kod radi isti posao uz proveru tipova.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const tree = {
    label: "Sastavlja se od dna ka vrhu", height: 260,
    frames: () => [
      { n: 1, say: "<code>main</code> prvo pravi ono što ne zavisi ni od čega: čita podešavanja." },
      { n: 3, say: "Od njih pravi sat i vezu za poštu. <b>Jednu</b> vezu." },
      { n: 5, say: "Zatim delove koji nešto rade. I podsetnik i računi dobijaju istu poštu." },
      { n: 6, say: "Na kraju sastavi sve i pokrene. Posle ovog reda niko više ništa ne pravi, samo koristi." },
    ],
    draw(f) {
      const N = [["podešavanja", 285, 200, 190], ["sat", 90, 136, 150], ["pošta", 480, 136, 170], ["podsetnik", 130, 72, 170], ["računi", 470, 72, 170], ["main pokreće", 285, 8, 190]];
      const B = N.map(([, x, y, w]) => ({ x, y, w, h: 38 })), E = [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [3, 5], [4, 5]];
      const m = N.flatMap(([t], i) => box(`n${i}`, B[i], t, { size: 15, state: i < f.n ? (i === 5 || (f.n === 1 && i === 0) || (f.n === 3 && i > 0) || (f.n === 5 && i > 2) ? "active" : "seen") : "ghost" }));
      for (const [a, b] of E) if (b < f.n) m.push(...wire(`e${a}${b}`, B[a], B[b], { state: "active" }));
      return m;
    },
  };
  const swap = {
    label: "Isti podsetnik, tri sastava", height: 220,
    frames: () => [
      { k: "main", c: "SystemClock", m: "SmtpMailer", say: "<b>Pravi program.</b> Pravi sat, prava pošta." },
      { k: "proba", c: "SystemClock", m: "PrintMailer", say: "<b>Proba na računaru.</b> Pravi sat, a pisma se samo ispišu na ekran." },
      { k: "test", c: "FixedClock(10)", m: "Outbox", say: "<b>Test.</b> Zadati dan, i pošta koja pamti. Podsetnik je u sva tri slučaja isti, ni red nije promenjen." },
    ],
    draw(f) {
      const K = { x: 20, y: 80, w: 130, h: 56 }, C = { x: 250, y: 20, w: 210, h: 52 }, M = { x: 250, y: 148, w: 210, h: 52 }, R = { x: 570, y: 80, w: 170, h: 56 };
      return [...box("k", K, f.k, { lines: ["sastavlja"], state: "active" }), ...box("c", C, f.c, { lines: ["Clock"], size: 15, state: "active" }), ...box("m", M, f.m, { lines: ["Mailer"], size: 15, state: "active" }), ...box("r", R, "Reminder", { lines: ["bez izmene"], state: "found" }), ...wire("kc", K, C), ...wire("km", K, M), ...wire("cr", C, R), ...wire("mr", M, R)];
    },
  };

  LC.start({
    title: "Composition root", group: "Wiring", home: "architecture/index.html", strict: true,
    summary: "Delovi programa dobijaju sat, poštu i bazu spolja, a pravi ih i sastavlja samo jedno mesto, na početku.",
    input: {
      fields: [{ id: "day", label: "dan", size: 4 }, { id: "users", label: "pretplate (ime i dan)", size: 40 }],
      presets: [
        { label: "Pitamo za deseti", values: { day: "10", users: "Ana 12, Marko 18, Iva 13, Petar 22" } },
        { label: "Nema koga", values: { day: "1", users: "Ana 12, Marko 18" } },
        { label: "Danas i već isteklo", values: { day: "15", users: "Ana 15, Marko 14, Iva 18" } },
        { label: "Slučajno isti dan", values: { day: "20", users: "Ana 21, Petar 30" } },
        { label: "Jedan pretplatnik", values: { day: "10", users: "Ana 11" } },
      ],
      parse({ day, users }) {
        const okDay = (t) => /^\d{1,2}$/.test(t) && +t >= 1 && +t <= 31;
        if (!okDay(day.trim())) throw new Error("Dan je ceo broj od 1 do 31.");
        const list = users.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const hit = /^([A-Za-z]{1,7})\s+(\d{1,2})$/.exec(t);
          if (!hit || !okDay(hit[2])) throw new Error(`„${t}“: piši ime do 7 slova i dan od 1 do 31, na primer „Ana 12“.`);
          return { name: hit[1], until: +hit[2] };
        });
        if (!list.length || list.length > 4) throw new Error("Za prikaz treba od 1 do 4 pretplatnika.");
        return { day: +day, users: list };
      },
      random: (rnd) => ({ day: 1 + Math.floor(rnd() * 28), users: ["Ana", "Marko", "Iva", "Petar"].slice(0, 1 + Math.floor(rnd() * 4)).map((name) => ({ name, until: 1 + Math.floor(rnd() * 31) })) }),
      // Prvo rešenje gleda svoj sat, a drugo pada čim nekome treba pismo: to je njihov odgovor.
      valid({ day, users }, answer, scene) {
        const from = scene.id === "sam" ? 20 : day, list = users.filter(({ until }) => [0, 1, 2, 3].includes(until - from));
        if (scene.id === "spisak" && list.length) return answer === "panic";
        return answer === (list.length ? list.map((u) => u.name).join(" ") : "niko");
      },
    },
    scenes: [task, inPlace, locator, composed],
    compare,
    deep: {
      title: "Composition root, dublje",
      figures: { "Struktura": tree, "Rešenje": swap },
      article: [
        ["Problem", `
          <p>Program ima sat, bazu, poštu i podešavanja, a koriste ih mnogi delovi. Ako ih svako pravi za sebe, nema ih gde zameniti, ima ih previše, i niko ne zna ko šta koristi.</p>`],
        ["Rešenje", `
          <p>Odluka <i>šta se koristi</i> donosi se na jednom mestu i na početku. Svi ostali dobiju gotovo. Tada su pravi program, proba i test tri različita sastava istih delova.</p>`],
        ["Analogija", `
          <p>Kuhinja u stanu. Šporet ne buši zid da nađe struju; ima utičnicu i ne zna šta je iza nje. Električar je jednom, pre useljenja, odlučio gde koja žica ide. Ako nešto nije povezano, vidi se na prijemu, a ne usred ručka.</p>`],
        ["Struktura", `
          <ul><li><b>Delovi</b>: strukture koje u poljima navode šta im treba.</li>
          <li><b>Osobine</b>: <code>Clock</code>, <code>Mailer</code>, uzane, pisane prema potrebi onoga ko ih koristi.</li>
          <li><b>Mesto spajanja</b>: <code>compose</code> ili sam <code>main</code>. Jedino zna stvarne tipove.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Nešto dodiruje spoljni svet: vreme, mreža, fajlovi, slučajni brojevi.</li>
          <li>Skup resurs treba da postoji jednom i da se deli.</li>
          <li>Isti posao radi u programu, u probi i u testu.</li></ul>
          <p>Ne primenjuje se na obične podatke i račun: njih pravi ko hoće i gde hoće.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Potraži po kodu <code>now()</code>, <code>connect</code>, <code>File::open</code> i <code>env::var</code> van funkcije <code>main</code>.</li>
          <li>Za svaku upotrebu pitaj: može li se predati samo <b>vrednost</b>? Dan umesto sata, tekst umesto fajla. Ako može, to je dovoljno.</li>
          <li>Ako ne može, uvedi uzanu osobinu i primi je kao polje.</li>
          <li>Pravljenje pomeraj pozivaocu, nivo po nivo, dok ne stigne do <code>main</code>.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> ceo sastav programa se pročita u jednoj funkciji.</li>
          <li><b>Za:</b> prevodilac proverava da ništa nije zaboravljeno.</li>
          <li><b>Protiv:</b> zavisnost koja treba duboko unutra prolazi kroz više nivoa.</li>
          <li><b>Protiv:</b> generički parametri se gomilaju; od trećeg je <code>Box&lt;dyn …&gt;</code> obično čitljiviji.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../hexagonal/index.html"><b>Hexagonal architecture</b></a>: mesto spajanja je gde se adapteri prikače na portove.</li>
          <li><a href="../../patterns/abstract_factory/index.html"><b>Abstract Factory</b></a>: kad delovi moraju da se prave i kasnije, predaje se fabrika.</li>
          <li><a href="../../patterns/singleton/index.html"><b>Singleton</b></a>: i ovde postoji jedan primerak, ali zato što je jednom napravljen, a ne zato što ne može drugačije.</li><li><a href="../microkernel/index.html"><b>Microkernel and plugins</b></a>: mesto gde se dodaci ugrađuju u jezgro.</li><li><a href="../../rust_patterns/inject_clock/index.html"><b>Inject the clock</b></a>: kada je dovoljan trenutak, a kada treba ceo sat.</li></ul>`],
      ],
    },
  });
})();
