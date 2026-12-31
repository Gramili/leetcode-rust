// Modular monolith: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const WORD = { da: "prodato", ne: "nema dovoljno", "bez odgovora": "bez odgovora" };

  /** Ceo dan. `open`: gleda se cela polica. `lost`: odgovor koji se izgubi u mreži (0: nijedan). */
  function day({ shelf, held, buyers, min }, { open = false, lost = 0 } = {}) {
    let now = shelf;
    const steps = buyers.map((qty, i) => {
      const free = open ? now : now - held, ok = free >= qty, before = now;
      if (ok) now -= qty;
      return { qty, free, ok, before, after: now, reply: i + 1 === lost ? "bez odgovora" : ok ? "da" : "ne" };
    });
    const seen = open ? now : now - held, order = seen < min, missing = Math.max(0, held - now);
    return { steps, now, seen, order, missing, answer: `kupci: ${steps.map((s) => s.reply).join(", ")}; nabavka: ${order ? "naruči" : "dosta"}; rezervaciji fali: ${missing}` };
  }

  /** Red kupaca sa odgovorima do sada. `at` je kupac na redu. */
  const buyersRow = (input, d, f, y) => input.buyers.flatMap((q, i) => {
    const done = i < f.done, r = d.steps[i].reply;
    return box(`k${i}`, { x: 24 + i * 180, y, w: 168, h: 46 }, `kupac ${i + 1}: traži ${q}`, { lines: [done ? WORD[r] : "čeka"], state: i === f.at ? (r === "bez odgovora" && done ? "compare" : "active") : done ? "seen" : "idle" });
  });
  /** Polica: prodato je prazno, a rezervisano (R) stoji desno. `took` boji rezervisano koje je neko odneo. */
  const shelfRow = (input, f, y) => {
    const m = [label("pl", 24, y - 9, f.held ? "polica (R je rezervisano, isprekidano je prodato)" : "polica")];
    for (let i = 0; i < input.shelf; i++) {
      const r = i >= input.shelf - f.held, sold = i < input.shelf - f.now;
      m.push(mark.cell(`p${i}`, 24 + i * 46, y, 40, 34, r ? "R" : "", { size: 15, state: sold ? (r ? "compare" : "ghost") : r ? (f.picked ? "found" : "seen") : "idle" }));
    }
    if (!input.shelf) m.push(mark.text("p_", 24, y + 22, "prazna", { size: 14 }));
    return m;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Lager uvodi rezervacije", height: 340,
    lead: "U jednom programu rade tri modula: lager broji robu, prodaja je prodaje, a nabavka naručuje kad je ponestane. Danas lager počinje da pamti i šta je odvojeno za rezervacije.",
    article: [
      ["Šta se tačno traži", `
        <p>Roba odvojena za rezervaciju i dalje stoji na polici, ali više nije na prodaju. Na kraju dana mora da važi troje:</p>
        <ul><li>kupac dobija robu samo ako je ima <b>slobodne</b>,</li>
        <li>nabavka naručuje kad <b>slobodne</b> ima manje od zadate granice,</li>
        <li>ko dođe po svoju rezervaciju, zatekne je celu.</li></ul>`],
      ["Šta je ovde teško", `
        <p>Pravilo je lako, i sve o njemu zna lager. Pitanje je koliko će drugih mesta morati da se izmeni zato što je lager počeo da pamti još jedan broj. Do juče je „koliko ima na polici“ i „koliko sme da se proda“ bio isti broj, pa niko nije morao da kaže na koji misli.</p>`],
      ["Zašto baš u jednom programu", `
        <p>Reč <i>monolit</i> se često koristi kao pogrda, a znači samo da se sve prevodi i pokreće zajedno. To je prednost: poziv je običan poziv, i izmena u dva modula ide u jednoj verziji. Ono što boli nije jedan program, nego program u kome svako čita sve.</p>`],
    ],
    frames(input) {
      const d = day(input), f = [], add = (o) => f.push({ held: input.held, now: input.shelf, done: 0, at: -1, ...o });
      add({ held: 0, day: "juče", say: `Juče: na polici je ${code(input.shelf)}, i sve je na prodaju. Dva pitanja imaju isti odgovor, pa se razlika ni ne primećuje.` });
      add({ day: "danas", say: input.held ? `Danas je odvojeno ${code(input.held)}. Na polici je i dalje ${code(input.shelf)}, a slobodno je ${code(input.shelf - input.held)}. <b>Jedan broj se podelio na dva.</b>` : `Danas lager ume da odvaja robu, ali rezervacija još nema. Brojevi su i dalje isti.` });
      d.steps.forEach((s, i) => add({ day: "danas", now: s.after, done: i + 1, at: i, say: s.ok ? `Kupac ${code(i + 1)} traži ${code(s.qty)}, a slobodno je ${code(s.free)}. Dobija robu, i na polici ostaje ${code(s.after)}.` : `Kupac ${code(i + 1)} traži ${code(s.qty)}. Slobodno je ${code(s.free)}, pa mora da se odbije${s.before >= s.qty ? `, <b>iako na polici stoji</b> ${code(s.before)}` : ""}.` }));
      add({ day: "danas", now: d.now, done: d.steps.length, nab: d.order ? "naruči" : "dosta", say: `Nabavka gleda isto što i prodaja: slobodno je ${code(d.seen)}, a granica je ${code(input.min)}. ${d.order ? "Treba naručiti." : "Ne treba naručiti."}` });
      add({ day: "danas", now: d.now, done: d.steps.length, nab: d.order ? "naruči" : "dosta", picked: true, end: true, answer: d.answer, say: `${input.held ? `Vlasnik rezervacije dolazi i zatiče svih ${code(input.held)}.` : "Po rezervaciju niko ne dolazi."} Promenio se samo lager. Tražimo raspored u kome se zbog toga <b>ne menjaju ni prodaja ni nabavka</b>.` });
      return f;
    },
    draw(f, input) {
      const free = f.now - f.held;
      return [mark.text("day", 24, 40, f.day, { size: 18, cls: "strong" }),
        ...box("a", { x: 150, y: 20, w: 180, h: 60 }, `na polici: ${f.now}`, { lines: ["koliko ima"], state: "idle" }),
        ...box("b", { x: 350, y: 20, w: 180, h: 60 }, `slobodno: ${free}`, { lines: ["koliko sme da se proda"], small: 12, state: free === f.now ? "idle" : "active" }),
        ...box("n", { x: 556, y: 20, w: 180, h: 60 }, "nabavka", { lines: [f.nab ?? `granica: ${input.min}`], state: f.nab ? (f.nab === "naruči" ? "active" : "seen") : "idle" }),
        ...buyersRow(input, day(input), f, 120), ...shelfRow(input, f, 216),
        ...(f.end ? [mark.text("end", 24, 300, `izmenjen modul: lager; ko čita njegove brojeve: prodaja, nabavka`, { size: 14, cls: "strong" })] : [])];
    },
  };

  // ---------- 1. otvorena polja ----------
  const SA = { x: 24, y: 36, w: 176, h: 70 }, NA = { x: 560, y: 36, w: 176, h: 70 };
  const open = {
    id: "polja", tab: "1. Otvorena polja", name: "Moduli sa otvorenim poljima", file: "open_fields", title: "Prodaja i nabavka čitaju polje lagera", height: 340,
    lead: "Program je uredno podeljen na tri modula, svaki u svom fajlu. Ali polja lagera su <code>pub</code>, pa ih prodaja i nabavka čitaju direktno.",
    pro: "Najmanje koda: nijedna metoda samo za čitanje", con: "Svako ko čita polje zna i šta ono znači; kad se značenje promeni, kompajler o tome ne zna ništa",
    article: [
      ["Zašto se ovako počinje", `
        <p>Red <code>stock.shelf &lt; qty</code> je kratak, tačan i jasan. Metoda koja samo vraća polje izgleda kao suvišan posao. I zaista, dok lager pamti samo jedan broj, sve radi. Test <code>same_until_something_is_held</code> prolazi kroz 800 dana bez rezervacija i ne nalazi nijednu razliku prema sledećem rešenju.</p>`],
      ["Gde tačno pukne", `
        <p>Lager je dobio polje <code>held</code>. Nijedno staro polje nije promenilo ni ime ni tip, pa se prodaja i nabavka prevode kao i pre. Promenilo se <b>značenje</b>: <code>shelf</code> više nije „koliko sme da se proda“. Autor izmene ima otvoren samo svoj modul, i u njemu je sve ispravno.</p>`],
      ["Zašto podela na fajlove nije dovoljna", `
        <p>Modul nije fajl nego obećanje: ovo sme da se koristi, ostalo je moja stvar. Ovde obećanja nema. Tri modula su tri fajla sa jednim zajedničkim stanjem, i pravilo o slobodnoj robi je u njima napisano dvaput, a da nigde ne piše kao pravilo.</p>`],
      ["Može li pretragom", `
        <p>Može: traži se <code>.shelf</code> u celom programu, i svako mesto se pregleda. Ovde su tri reda u dva modula. Ali neko ko tada piše četvrti modul to ne zna, i sledećeg meseca opet pročita policu.</p>`],
      ["Kada je dovoljno", `
        <p>Kad podatak nema pravilo koje treba čuvati. Tačka sa poljima <code>x</code> i <code>y</code>, red iz izveštaja ili podešavanja nemaju šta da sakriju, i <code>pub</code> polja su tu pravi izbor.</p>`],
    ],
    frames(input) {
      const d = day(input, { open: true }), f = [], add = (o) => f.push({ held: input.held, now: input.shelf, done: 0, at: -1, ...o });
      add({ hot: "held", hl: ["pub held: u32,"], say: `Lager dobija novo polje, ${code("held")}. Program se prevodi iz prve, bez ijednog upozorenja.` });
      add({ hot: "shelf", s: 1, n: 1, hl: ["pub shelf: u32,"], say: `Ali prodaja i nabavka čitaju ${code("shelf")}. Njihov kod niko nije otvorio, i one ne znaju da postoji ${code("held")}.` });
      d.steps.forEach((s, i) => {
        const stolen = s.ok && s.after < input.held && s.before - input.held < s.qty;
        add({ now: s.after, done: i + 1, at: i, s: stolen ? 2 : 1, hot: "shelf", hl: [s.ok ? "stock.shelf -= qty;" : "if stock.shelf < qty {"], say: s.ok ? `Kupac ${code(i + 1)} traži ${code(s.qty)}, a polje kaže ${code(s.before)}. Prodato. ${stolen ? `${s.before > input.held ? `Slobodnih je bilo samo ${code(s.before - input.held)}` : "Slobodnih više nije bilo"}, pa je otišlo i <b>tuđe, rezervisano</b>.` : "Ovog puta je bilo i slobodnih."}` : `Kupac ${code(i + 1)} traži ${code(s.qty)}, a na polici je ${code(s.before)}. Toliko nema ni ukupno.` });
      });
      const right = day(input), offN = right.order !== d.order;
      add({ now: d.now, done: d.steps.length, n: offN ? 2 : 1, hot: "shelf", nab: d.order ? "naruči" : "dosta", hl: ["stock.shelf < min"], say: `Nabavka poredi celu policu sa granicom: ${code(`${d.now} < ${input.min}`)} je ${code(d.order)}. ${d.order ? "Naručuje." : "Kaže da je dosta."}${offN ? ` Slobodnih u stvari ima ${code(Math.max(0, d.now - input.held))}.` : ""}` });
      add({ now: d.now, done: d.steps.length, nab: d.order ? "naruči" : "dosta", picked: true, miss: d.missing, hot: "held", hl: ["let missing = self.held.saturating_sub(self.shelf);"], say: d.missing ? `Dolazi vlasnik rezervacije. Trebalo je da ga čeka ${code(input.held)}, a <b>fali</b> ${code(d.missing)}.` : `Rezervacija je${input.held ? " cela" : " prazna"}. Ovog puta niko nije oštećen.` });
      const bad = d.answer !== right.answer;
      add({ now: d.now, done: d.steps.length, nab: d.order ? "naruči" : "dosta", picked: true, miss: d.missing, end: true, s: bad ? 2 : 1, n: bad ? 2 : 1, answer: d.answer, hl: ["pub struct Stock {"], say: bad ? `Izmenjen je lager, a pogrešno rade prodaja i nabavka. Ni kompajler ni testovi lagera to ne vide, jer u lageru greške <b>i nema</b>.` : `Ishod je tačan, ali slučajno. Obe funkcije i dalje čitaju pogrešan broj; probaj primer „Rezervisana roba“.` });
      return f;
    },
    draw(f, input) {
      const st = (v) => (v === 2 ? "compare" : v ? "active" : "idle");
      return [mark.cell("S", 270, 20, 220, 118, ""), mark.text("St", 380, 42, "lager", { anchor: "middle", size: 14, cls: "strong" }),
        mark.cell("sh", 284, 54, 192, 34, `shelf: ${f.now}`, { size: 14, state: f.hot === "shelf" ? "active" : "idle" }), mark.cell("he", 284, 96, 192, 34, `held: ${f.held}`, { size: 14, state: f.hot === "held" ? "active" : "idle" }),
        ...box("sa", SA, "prodaja", { lines: ["shelf < qty"], state: st(f.s) }), ...box("na", NA, "nabavka", { lines: [f.nab ?? `shelf < ${input.min}`], state: st(f.n) }),
        mark.link("ws", 203, 71, 281, 71, { arrow: true, state: st(f.s) }), mark.link("wn", 557, 71, 479, 71, { arrow: true, state: st(f.n) }),
        ...buyersRow(input, day(input, { open: true }), f, 160), ...shelfRow(input, f, 244),
        ...(f.miss != null ? [mark.text("end", 24, 316, `rezervaciji fali: ${f.miss}${f.end ? "; izmenjen je samo lager" : ""}`, { size: 14, cls: "strong" })] : [])];
    },
  };

  // ---------- 2. usko lice ----------
  const face = {
    id: "lice", tab: "2. Usko lice", name: "Jedan program, zatvoreni moduli", file: "narrow_face", title: "Lager kaže šta ume, a polja su njegova stvar", height: 340, best: true,
    lead: "I dalje jedan program i obični pozivi. Ali polja nemaju <code>pub</code>, pa ostali moduli mogu samo da pitaju: koliko je slobodno, uzmi za kupca, odvoji.",
    pro: "Pravilo o slobodnoj robi piše na jednom mestu, i kompajler ne da da se zaobiđe", con: "Svaka nova potreba traži novu metodu, i neko mora da pazi da ih ne bude previše",
    article: [
      ["Ideja", `
        <p>Modul ima <b>lice</b>, nekoliko metoda rečima posla, i <b>unutrašnjost</b>, sve ostalo. Prodaja ne pita „koliko je na polici“, nego kaže „uzmi toliko za kupca“. Odgovor je da ili ne. Kako se do njega došlo, prodaju ne zanima, pa ne može ni da pogreši.</p>`],
      ["Zid koji čuva kompajler", `
        <p>U mnogim jezicima je ovakva granica dogovor. U Rustu je polje bez <code>pub</code> vidljivo samo u svom modulu, i u modulima unutar njega. Kad prodaja ipak pokuša:</p>
        <pre><code>error[E0616]: field \`shelf\` of struct \`Stock\` is private
  stock.shelf &gt;= qty
        ^^^^^ private field</code></pre>
        <p>Greška se dobije kod onoga ko je pogrešio, i to pre pokretanja. Ne može se ni sastaviti lažan lager: <code>Stock { shelf: 2, held: 9 }</code> van modula daje E0451, pa broj rezervisanih ne može da preskoči proveru u <code>hold</code>.</p>`],
      ["Zašto je tačno", `
        <p>U modulu važi jedno pravilo: <code>held</code> nikad nije veće od <code>shelf</code>. Polja menjaju samo tri metode. <code>take</code> i <code>hold</code> prvo provere <code>available</code>, a <code>pick_up</code> smanji oba zajedno. Zato je dovoljno pročitati jedan modul da bi se tvrdilo nešto o celom programu. Zbog istog pravila oduzimanje u <code>available</code> ne može da ode ispod nule.</p>`],
      ["Zamka: pub(crate)", `
        <p><code>pub(crate)</code> zvuči kao „samo za nas“. U jednom paketu to znači <b>svi moduli</b>, dakle isto što i <code>pub</code>, bar dok su prodaja i lager u istom paketu. Vredi tek kad lager postane zaseban paket: tada je „mi“ zaista samo lager. Za deljenje između delova istog modula postoji <code>pub(super)</code>. Ko šta vidi nacrtano je u tabu „Dublje“.</p>`],
      ["Zamka: lice koje sve pokazuje", `
        <p>Metode <code>shelf()</code>, <code>held()</code> i <code>set_shelf()</code> su ista otvorena polja, samo sa zagradama. Prodaja bi opet računala sama. Dobro pitanje za svaku metodu: da li bi preživela kad bi lager podatke čuvao sasvim drugačije?</p>`],
    ],
    frames(input) {
      const d = day(input), f = [], add = (o) => f.push({ held: input.held, now: input.shelf, done: 0, at: -1, ...o });
      add({ held: 0, hot: "shelf", hl: ["shelf: u32,"], say: `Ista dva broja, ali bez ${code("pub")}. Napolje vode samo vrata: ${code("take")}, ${code("available")} i još dvoja koja ovde nisu nacrtana.` });
      add({ held: 0, err: true, s: 2, hl: ["pub struct Stock {"], say: `Neka prodaja ipak pokuša da pročita ${code("stock.shelf")}. Program se <b>ne prevodi</b>. Pogrešan red iz prvog rešenja ovde ne može ni da nastane.` });
      add({ hot: "held", hl: ["self.held += qty;"], say: input.held ? `Lager odvaja ${code(input.held)}. Prodaja i nabavka se zbog toga ne diraju, jer i ne znaju kako lager broji.` : `Lager ume da odvaja, ali ovaj put nema šta. Slobodno je sve, ${code(input.shelf)}.` });
      d.steps.forEach((s, i) => add({ now: s.after, done: i + 1, at: i, s: 1, hot: s.ok ? "shelf" : "free", hl: s.ok ? ["stock.take(qty)", "self.shelf -= qty;"] : ["stock.take(qty)", "pub fn take(&mut self, qty: u32) -> bool {"], say: s.ok ? `Kupac ${code(i + 1)}: ${code(`take(${s.qty})`)}. Slobodno je ${code(s.free)}, pa lager skida robu i kaže ${code("true")}. Rezervisano nije dirano.` : `Kupac ${code(i + 1)}: ${code(`take(${s.qty})`)}. Lager zna da je slobodno samo ${code(s.free)} i kaže ${code("false")}. Prodaja ne zna zašto, i ne treba joj.` }));
      add({ now: d.now, done: d.steps.length, n: 1, hot: "free", nab: d.order ? "naruči" : "dosta", hl: ["stock.available() < min"], say: `Nabavka pita ${code("available()")} i dobija ${code(d.seen)}. Granica je ${code(input.min)}, pa je odluka „${d.order ? "naruči" : "dosta"}“.` });
      add({ now: d.now, done: d.steps.length, nab: d.order ? "naruči" : "dosta", picked: true, miss: d.missing, hot: "held", hl: ["let missing = self.held.saturating_sub(self.shelf);"], say: input.held ? `Vlasnik rezervacije zatiče svih ${code(input.held)}. Fali ${code(0)}, i tako je za svaki niz kupaca, a ne samo za ovaj.` : `Rezervacije nema, pa nema ni šta da fali.` });
      add({ now: d.now, done: d.steps.length, nab: d.order ? "naruči" : "dosta", picked: true, miss: d.missing, end: true, hot: "free", s: 1, n: 1, answer: d.answer, hl: ["self.shelf - self.held"], say: `Ovaj red je celo pravilo. Kad sutra stigne i oštećena roba, menja se on, a <b>prodaja i nabavka ostaju iste</b>.` });
      return f;
    },
    draw(f, input) {
      const st = (v) => (v === 2 ? "compare" : v ? "active" : "idle"), free = f.now - f.held;
      return [mark.cell("S", 236, 16, 288, 132, ""), mark.text("St", 380, 38, "lager", { anchor: "middle", size: 14, cls: "strong" }),
        mark.cell("take", 242, 54, 62, 34, "take", { size: 13, state: f.s === 1 ? "active" : "found" }), mark.cell("av", 432, 54, 86, 34, "available", { size: 13, state: f.n === 1 ? "active" : "found" }),
        mark.cell("sh", 318, 54, 100, 34, `shelf ${f.now}`, { size: 13, state: f.hot === "shelf" ? "active" : "idle" }), mark.cell("he", 318, 96, 100, 34, `held ${f.held}`, { size: 13, state: f.hot === "held" ? "active" : "idle" }),
        mark.text("fr", 475, 118, `slobodno ${free}`, { anchor: "middle", size: 12, cls: f.hot === "free" ? "strong" : "" }),
        ...box("sa", { ...SA, w: 160 }, "prodaja", { lines: [f.err ? "stock.shelf" : "take(qty)"], state: st(f.s) }), ...box("na", { ...NA, x: 576, w: 160 }, "nabavka", { lines: [f.nab ?? `granica: ${input.min}`], state: st(f.n) }),
        mark.link("ws", 187, 71, f.err ? 232 : 239, 71, { arrow: true, state: st(f.s) }), mark.link("wn", 573, 71, 521, 71, { arrow: true, state: st(f.n) }),
        ...buyersRow(input, day(input), f, 160), ...shelfRow(input, f, 244),
        ...(f.err ? [mark.text("end", 24, 316, "error[E0616]: field `shelf` of struct `Stock` is private", { size: 14, cls: "strong" })] : f.miss != null ? [mark.text("end", 24, 316, `rezervaciji fali: ${f.miss}${f.end ? "; pravilo je u jednom redu" : ""}`, { size: 14, cls: "strong" })] : [])];
    },
  };

  // ---------- 3. službe ----------
  const SB = { x: 540, y: 20, w: 196, h: 124 }, P1 = { x: 24, y: 20, w: 150, h: 58 }, P2 = { x: 24, y: 88, w: 150, h: 56 };
  const services = {
    id: "sluzbe", tab: "3. Odvojene službe", name: "Odvojeni programi", file: "services", title: "Isti zid, ali se kroz njega ide mrežom", height: 340,
    lead: "Lager je poseban program sa svojom bazom. Niko mu ne može pročitati polje, jer ga u tuđoj memoriji nema. Ali odgovor sada putuje, i može da se izgubi.",
    pro: "Svaki deo se pušta u rad zasebno; pad jednog ne gasi proces drugog", con: "Uz „da“ i „ne“ postoji i „ne zna se“, a zajednička izmena u bazi više nije moguća",
    article: [
      ["Šta se dobija", `
        <p>Granica je ovde najtvrđa: drugi program, druga baza. Lager može da se izmeni i pusti u rad dok prodaja radi. Može da stoji na jačem računaru, i da ga piše druga ekipa.</p>`],
      ["Šta se plaća", `
        <p>Poziv <code>take</code> je dobio treći ishod. Zahtev je stigao, roba je skinuta, a odgovor nije došao. Prodaja iz toga ne može da razlikuje „nije ni počelo“ od „gotovo je“. Ako ponovi poziv, može da skine robu dvaput; test <code>blind_retry_takes_twice</code> to i uradi.</p>
        <p>Lekovi postoje: broj zahteva po kome lager prepozna ponavljanje (<a href="../idempotency/index.html">Idempotency</a>), i postupak koji poništava već urađeno (<a href="../saga/index.html">Saga</a>). Ali to je posao kojeg u jednom programu nije bilo.</p>`],
      ["Mreža ne popravlja granicu", `
        <p>Ako dve službe čitaju istu tabelu, ili jedna vraća sva svoja polja, zid je isto tako probušen kao u prvom rešenju. Samo se sada kvar traži u dva dnevnika umesto u jednom programu. Ko ne ume da povuče granicu između modula, neće je povući ni između službi.</p>`],
      ["Kada je ovo prava stvar", `
        <p>Kad delovi zaista moraju da žive odvojeno: jedan traži mnogo jače računare, jedan ne sme da stane kad drugi padne, ili ekipe ne mogu da se dogovore o zajedničkom puštanju u rad. To su razlozi izvan koda, i vide se tek kad program već radi.</p>`],
      ["Detalji u Rustu", `
        <p>Mreža je ovde glumljena jednom strukturom, da bi izgubljen odgovor mogao da se ponovi u testu. Važno je što <code>sell</code> vraća <code>Sale</code> sa tri vrednosti. Da vraća <code>bool</code>, treći ishod bi morao da se sakrije u jedan od prva dva.</p>`],
    ],
    frames(input) {
      const lost = input.lost, d = day(input, { lost }), f = [], add = (o) => f.push({ held: input.held, now: input.shelf, done: 0, at: -1, ...o });
      add({ hl: ["pub struct Link {"], say: `Dva programa i mreža između njih. Pravilo o slobodnoj robi je opet samo u lageru, kao u drugom rešenju.` });
      d.steps.forEach((s, i) => {
        const no = i + 1 === lost;
        add({ now: s.after, done: i, at: i, req: `take ${s.qty}`, hl: ["let done = self.server.take(qty);"], say: `Kupac ${code(i + 1)}: zahtev ${code(`take ${s.qty}`)} stiže do lagera. ${s.ok ? `Slobodno je ${code(s.free)}, i roba je <b>već skinuta</b>.` : `Slobodno je ${code(s.free)}, pa lager ne skida ništa.`}` });
        add({ now: s.after, done: i + 1, at: i, rep: no ? "izgubljen" : s.ok ? "da" : "ne", lost: no, hl: [no ? "return Err(NoReply);" : "Ok(done)"], say: no ? `Odgovor se izgubio. ${s.ok ? `Roba je skinuta, a prodaja to <b>ne zna</b>.` : `Lager je odbio, a prodaja ne zna ni to.`} Kupac stoji ispred pulta, i nema šta da mu se kaže.` : `Odgovor „${s.ok ? "da" : "ne"}“ se vraća kroz mrežu.` });
      });
      add({ now: d.now, done: d.steps.length, n: 1, nab: d.order ? "naruči" : "dosta", hl: ["pub fn available(&self) -> u32 {"], say: `I nabavka mora da pita preko mreže. Dobija ${code(d.seen)}, a granica je ${code(input.min)}: „${d.order ? "naruči" : "dosta"}“.` });
      const unknown = lost > 0 && lost <= d.steps.length;
      add({ now: d.now, done: d.steps.length, nab: d.order ? "naruči" : "dosta", picked: true, miss: d.missing, end: true, answer: d.answer, hl: ["Err(NoReply) => Sale::Unknown,"], say: unknown ? `Rezervacija je cela, granica drži. Ostao je kupac ${code(lost)} čiji ishod prodaja ne zna. <b>U jednom programu ovaj red ne postoji.</b>` : `Sve je tačno, jer su stigli svi odgovori. Kod i pored toga mora da ima granu za onaj koji ne stigne.` });
      return f;
    },
    draw(f, input) {
      const m = [...box("sa", P1, "prodaja", { lines: ["svoj program"], state: f.req || f.rep ? (f.lost ? "compare" : "active") : "idle" }), ...box("na", P2, "nabavka", { lines: [f.nab ?? "svoj program"], state: f.n ? "active" : "idle" }),
        ...box("S", SB, "lager", { lines: ["svoj program", `shelf: ${f.now}`, `held: ${f.held}`], state: f.req ? "active" : "idle" }),
        label("net", 357, 18, "mreža", { anchor: "middle" }),
        mark.link("rq", 177, 36, 536, 36, { arrow: true, state: f.req ? "active" : "idle" }), mark.link("rp", 536, 66, f.lost ? 420 : 177, 66, { arrow: true, state: f.rep ? (f.lost ? "compare" : "active") : "idle" }),
        mark.link("nq", 177, 116, 536, 116, { arrow: true, state: f.n ? "active" : "idle" })];
      if (f.req) m.push(mark.text("t1", 357, 56, f.req, { anchor: "middle", size: 13, cls: "strong" }));
      if (f.rep) m.push(mark.text("t2", f.lost ? 340 : 357, f.lost ? 70 : 86, f.rep, { anchor: "middle", size: 13, cls: "strong" }));
      if (f.n) m.push(mark.text("t3", 357, 136, "available", { anchor: "middle", size: 13, cls: "strong" }));
      m.push(...buyersRow(input, day(input, { lost: input.lost }), f, 160), ...shelfRow(input, f, 244));
      if (f.end) m.push(mark.text("end", 24, 316, `rezervaciji fali: ${f.miss}; ishoda po pozivu: 3`, { size: 14, cls: "strong" }));
      return m;
    },
  };

  const compare = {
    verdictTitle: "Izabrano: jedan program, zatvoreni moduli",
    verdict: () => `<p>Kvar iz primera je nastao zato što su dva modula znala kako treći pamti robu. Usko lice to uklanja, a poziv ostaje običan poziv: odgovor uvek stigne, i sve ide u jednoj verziji.</p>
      <ul><li><b>Gde izabrano gubi od otvorenih polja:</b> u malom programu, i kod podataka bez pravila. Metoda koja samo vraća polje ne čuva ništa.</li>
      <li><b>Gde gubi od odvojenih službi:</b> svi moduli dele jedan proces. Beskonačna petlja ili potrošena memorija u nabavci može da zaustavi i prodaju, a svako puštanje u rad ide za sve odjednom.</li>
      <li><b>Šta zid ne vidi:</b> bazu. Ako prodaja pošalje SQL nad tabelom lagera, privatno polje ne pomaže. O tome je druga slika u tabu „Dublje“.</li>
      <li><b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>otvorena polja</th><th>usko lice</th><th>odvojene službe</th></tr></thead><tbody>
        <tr><td>oštećena roba se ne prodaje</td><td>lager, <code>sell</code> i <code>must_order</code></td><td>samo <code>available</code></td><td>samo <code>available</code>, i pušta se samo lager</td></tr>
        <tr><td>lager pamti policu po magacinima</td><td>sva tri modula</td><td>samo lager</td><td>samo lager</td></tr>
        <tr><td>nabavci treba i broj rezervisanih</td><td>čita <code>held</code></td><td>nova metoda u lageru</td><td>nova metoda i novi oblik poruke, pa dva puštanja</td></tr>
        <tr><td>prodaja i naplata uspeju zajedno ili nikako</td><td>jedna transakcija</td><td>jedna transakcija</td><td>postupak sa poništavanjem</td></tr>
        <tr><td>lager na jačem računaru</td><td>prvo treba naći sve koji čitaju polja</td><td>lice ostaje, a iza njega dolazi mreža</td><td>već može</td></tr></tbody></table>
        <p>Poslednji red je razlog što se obično počinje od sredine. Iz zatvorenog modula se kasnije lako napravi služba. Iz otvorenih polja se pravi tek pošto se zatvore.</p>`],
      ["Iz standardne biblioteke", `
        <p><code>Vec</code> pamti pokazivač, kapacitet i dužinu, i nijedno od toga nije <code>pub</code>. Red <code>v.len = 5;</code> daje isti E0616 kao na ovoj stranici. Zato niko ne može da slaže dužinu, i zato unutrašnjost sme da se promeni, a da programi koji koriste <code>Vec</code> ostanu isti.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Svaki modul kao zaseban paket.</b> Ista ideja sa jačom bravom: <code>pub(crate)</code> tada zaista štiti, a <code>Cargo.toml</code> kaže ko koga sme da zove. Nije posebna scena, jer se poziv i ishod ne razlikuju. Preporučeno čim program ima nekoliko modula.</li>
        <li><b>Trait ispred lagera.</b> Potreban je kad treba zameniti lager drugim, na primer u testu. Tada se dobija <a href="../hexagonal/index.html">Hexagonal architecture</a>. Za samu granicu nije uslov.</li>
        <li><b>Javljanje događajem.</b> Lager može da objavi da je roba prodata, umesto da ga nabavka pita. Vidi <a href="../events/index.html">Events between modules</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const LEVELS = [["pub", ["da", "da", "da"]], ["pub(crate)", ["da", "da", "ne"]], ["bez pub", ["da", "ne", "ne"]]];
  const locks = {
    label: "Ko vidi polje lagera", height: 230,
    frames: () => [
      { n: 1, say: "<code>pub</code>: vide ga svi. Ovo je prvo rešenje." },
      { n: 2, hot: 1, say: "<code>pub(crate)</code>: vidi ga ceo paket. Ako su prodaja i lager u istom paketu, prodaja ga i dalje čita. Za ovu stranicu je to <b>isto kao</b> <code>pub</code>." },
      { n: 3, say: "Bez <code>pub</code>: samo modul lagera, i moduli unutar njega. Susedni modul dobija E0616." },
      { n: 3, split: true, say: "Lager kao zaseban paket: prodaja prelazi u treću kolonu. Sada i <code>pub(crate)</code> daje E0616, pa fajlovi unutar lagera mogu slobodno da dele polja." },
    ],
    draw(f) {
      const m = [label("h0", 24, 30, "polje je"), label("h1", 270, 30, "u lageru", { anchor: "middle" }), label("h2", 450, 30, f.split ? "isti paket" : "prodaja, isti paket", { anchor: "middle" }), label("h3", 640, 30, f.split ? "prodaja, drugi paket" : "drugi paket", { anchor: "middle" })];
      LEVELS.slice(0, f.n).forEach(([t, row], r) => {
        const y = 46 + r * 58, now = !f.split && r === f.n - 1;
        m.push(mark.text(`t${r}`, 24, y + 27, t, { size: 15, cls: "strong" }));
        row.forEach((v, c) => m.push(mark.cell(`c${r}${c}`, 190 + c * 185, y, 160, 44, v === "da" ? "vidi" : "ne vidi", { size: 14, state: f.split && c === 2 ? (v === "da" ? "compare" : "found") : now && c === 1 ? (v === "da" ? "compare" : "found") : "idle" })));
      });
      return m;
    },
  };
  const H1 = { x: 24, y: 60, w: 170, h: 60 }, H2 = { x: 300, y: 60, w: 170, h: 60 }, H3 = { x: 566, y: 60, w: 170, h: 60 };
  const holes = {
    label: "Tri rupe u zidu, i koja se kako zatvara", height: 240,
    frames: () => [
      { a: "take(5)", b: true, t: "put kroz vrata", say: "Ispravan put: prodaja zove metodu, a tabelu lagera dira samo lager." },
      { a: "&mut shelf", bad: "a", t: "metoda koja vraća &mut polje", say: "Prva rupa: metoda <code>fn shelf_mut(&amp;mut self) -&gt; &amp;mut u32</code>. Polje je privatno, a svako dobije ključ. Kompajler ćuti, jer je lager to sam dozvolio." },
      { sql: true, bad: "s", t: "SQL nad tuđom tabelom", say: "Druga rupa: prodaja šalje <code>SELECT shelf FROM stock</code>. Kompajler ne zna ko je vlasnik tabele. Leči se u bazi: svaki modul ima svoju šemu i svog korisnika koji tuđu ne sme da čita." },
      { a: "take(5)", back: true, bad: "k", t: "lager zove prodaju nazad", say: "Treća: lager zove prodaju. Dva modula u krugu su jedan modul. Unutar paketa Rust to dozvoljava, a između dva paketa Cargo odbija: <code>cyclic package dependency</code>." },
    ],
    draw(f) {
      const s = (k) => (f.bad === k ? "compare" : "active");
      const m = [...box("p", H1, "prodaja", { state: f.bad ? "compare" : "idle" }), ...box("l", H2, "lager", { state: f.bad === "a" || f.bad === "k" ? "compare" : "idle" }), ...box("t", H3, "tabela stock", { state: f.bad === "s" ? "compare" : "idle" }),
        ...wire("lt", H2, H3, { state: f.b ? "active" : "idle" }), mark.text("txt", 380, 216, f.t, { anchor: "middle", size: 15, cls: "strong" })];
      if (f.a) m.push(...wire("pl", H1, H2, { shift: f.back ? -12 : 0, state: f.back ? "idle" : s("a"), label: f.a }));
      if (f.back) m.push(...wire("lp", H2, H1, { shift: -12, state: "compare", label: "sell", labelDy: 18 }));
      if (f.sql) m.push(mark.link("s1", 109, 123, 109, 166, { state: "compare" }), mark.link("s2", 109, 166, 651, 166, { state: "compare" }), mark.link("s3", 651, 166, 651, 124, { arrow: true, state: "compare" }), mark.text("sq", 380, 158, "SELECT shelf FROM stock", { anchor: "middle", size: 13 }));
      return m;
    },
  };

  LC.start({
    title: "Modular monolith", group: "Boundaries", home: "architecture/index.html", strict: true,
    summary: "Jedan program čiji moduli jedan drugom ne vide podatke, pa izmena u jednom ne pokvari ostale.",
    input: {
      fields: [{ id: "shelf", label: "na polici", size: 3 }, { id: "held", label: "rezervisano", size: 3 }, { id: "buyers", label: "kupci traže", size: 12 }, { id: "min", label: "granica nabavke", size: 3 }, { id: "lost", label: "izgubljen odgovor (0: nijedan)", size: 3 }],
      presets: [
        { label: "Rezervisana roba", values: { shelf: "10", held: "6", buyers: "5, 3", min: "2", lost: "2" } },
        { label: "Bez rezervacija", values: { shelf: "10", held: "0", buyers: "5, 3", min: "2", lost: "0" } },
        { label: "Sve je rezervisano", values: { shelf: "4", held: "4", buyers: "1, 2, 1", min: "1", lost: "1" } },
        { label: "Dovoljno za sve", values: { shelf: "12", held: "3", buyers: "2, 4", min: "3", lost: "0" } },
        { label: "Četiri mala kupca", values: { shelf: "7", held: "4", buyers: "1, 2, 2, 1", min: "2", lost: "3" } },
      ],
      parse(v) {
        const int = (id, lo, hi, name) => { const t = v[id].trim(); if (!/^\d{1,2}$/.test(t) || +t < lo || +t > hi) throw new Error(`${name}: ceo broj od ${lo} do ${hi}.`); return +t; };
        const shelf = int("shelf", 0, 12, "Na polici"), held = int("held", 0, shelf, "Rezervisano (ne više nego na polici)");
        const list = v.buyers.split(/[\s,]+/).filter(Boolean), bad = list.find((t) => !/^[1-9]$/.test(t));
        if (bad) throw new Error(`„${bad}“: kupac traži ceo broj od 1 do 9.`);
        if (!list.length || list.length > 4) throw new Error("Za prikaz treba od 1 do 4 kupca.");
        return { shelf, held, buyers: list.map(Number), min: int("min", 0, 9, "Granica nabavke"), lost: int("lost", 0, list.length, "Izgubljen odgovor") };
      },
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n), shelf = r(13), n = 1 + r(4);
        return { shelf, held: r(shelf + 1), buyers: Array.from({ length: n }, () => 1 + r(6)), min: r(6), lost: r(n + 1) };
      },
      // Otvorena polja namerno prodaju i rezervisano, a kod službi jedan odgovor ne stigne.
      valid({ shelf, held, buyers, min, lost }, answer, scene) {
        const keep = scene.id === "polja" ? 0 : held;
        let free = shelf - keep;
        const words = buyers.map((q, i) => { const ok = q <= free; if (ok) free -= q; return scene.id === "sluzbe" && i === lost - 1 ? "bez odgovora" : ok ? "da" : "ne"; });
        return answer === `kupci: ${words.join(", ")}; nabavka: ${free < min ? "naruči" : "dosta"}; rezervaciji fali: ${keep === held ? 0 : Math.max(0, held - free)}`;
      },
    },
    scenes: [task, open, face, services],
    compare,
    deep: {
      title: "Modular monolith, dublje",
      figures: { "Struktura": locks, "Rešenje": holes },
      article: [
        ["Problem", `
          <p>Program raste, i neko ga podeli na fascikle: lager, prodaja, nabavka. Na slici u dokumentaciji su to tri kutije. U kodu svaka i dalje čita polja i tabele ostalih, pa se izmena u jednoj oseti u drugoj, obično nekoliko dana kasnije i kod nekog drugog.</p>
          <p>Tada se često zaključi da je krivo to što je sve u jednom programu, i krene se u službe. A krivo je bilo to što zidovi nisu postojali.</p>`],
        ["Rešenje", `
          <p>Svaki modul je vlasnik svojih podataka i jedini ih dira. Ostali ga pitaju kroz nekoliko metoda. Pravilo se ne oslanja na pažnju, nego na bravu: vidljivost u Rustu, zaseban paket u Cargo-u, zasebna šema u bazi. Slika pokazuje gde brava ne stiže sama.</p>`],
        ["Analogija", `
          <p>Stambena zgrada. Svi dele temelj, krov i ulaz, i to je jeftinije od deset kuća. Ali stanovi imaju vrata. Komšija koji želi šećer pozvoni, a ne ulazi u kuhinju da ga nađe. Kad neko preuredi kuhinju, komšije to i ne primete. Otvorena polja su zgrada bez unutrašnjih vrata, a službe su deset kuća, sa putem između.</p>`],
        ["Struktura", `
          <ul><li><b>Lice modula</b>: <code>take</code>, <code>hold</code>, <code>available</code>, <code>pick_up</code>. Rečima posla, i što manje njih.</li>
          <li><b>Unutrašnjost</b>: <code>shelf</code> i <code>held</code>, i sve pomoćne funkcije bez <code>pub</code>.</li>
          <li><b>Korisnici</b>: prodaja i nabavka. Znaju za <code>Stock</code>, ali ne i od čega se sastoji.</li>
          <li><b>Smer</b>: prodaja zna za lager, lager ne zna za prodaju. Strelice ne prave krug.</li></ul>
          <p>Svaki red tabele sa slike je primer u <code>lib.rs</code> koji mora, ili ne sme, da se prevede.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Program ima više od jedne oblasti posla, i one se menjaju iz različitih razloga.</li>
          <li>Na programu radi više ljudi, a pušta se u rad zajedno.</li>
          <li>Razmišlja se o službama, ali razlog za njih još nije stigao.</li></ul>
          <p>Ne primenjuje se na program od nekoliko fajlova. Tu granica nastane tek pošto se vidi šta se zajedno menja, a povučena prerano obično prođe kroz sredinu nečega.</p>`],
        ["Kako se implementira", `
          <ol><li>Nađi podatak koji čita više modula, i pitaj ko je njegov vlasnik.</li>
          <li>Skini <code>pub</code> sa polja i prevedi. Greške E0616 (čitanje i upis) i E0451 (sastavljanje strukture) su spisak posla.</li>
          <li>Za svaku grešku napiši šta je pozivalac <i>hteo</i>, a ne šta je čitao: „uzmi za kupca“, a ne „daj policu“. To su metode lica.</li>
          <li>Isto uradi sa tabelama: svaka ima jedan modul koji u nju piše i iz nje čita.</li>
          <li>Kad se lice umiri, prebaci modul u zaseban paket. Kružne zavisnosti tada više ne mogu ni da nastanu.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> pravilo o slobodnoj robi se čita i proverava u jednom modulu.</li>
          <li><b>Za:</b> prodaja i lager mogu u istu transakciju, i obično preimenovanje metode prođe kroz ceo program odjednom.</li>
          <li><b>Za:</b> odluka o službama može da sačeka pravi razlog, a posao oko granice nije bačen.</li>
          <li><b>Protiv:</b> ne može da se pusti u rad samo lager.</li>
          <li><b>Protiv:</b> izveštaj koji spaja podatke tri modula ne sme da ih spoji jednim upitom, pa ide sporijim putem ili dobija svoj model za čitanje; vidi <a href="../cqrs/index.html">CQRS</a>.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../layered/index.html"><b>Layered architecture</b></a> seče program popreko: ulaz, logika, podaci. Ovde se seče uzduž, po oblastima posla. Često idu zajedno, pa svaki modul iznutra ima svoje slojeve.</li>
          <li><a href="../anti_corruption/index.html"><b>Anti-corruption layer</b></a> čuva nas od modela koji smišlja <i>neko drugi</i>. Ovde su obe strane naše, pa prevod obično ne treba: dovoljno je da lice govori jezikom posla.</li>
          <li><a href="../../patterns/facade/index.html"><b>Facade</b></a> takođe nudi jedna vrata, ali ostavlja i prolaz pored njih. Lice modula ga zatvara.</li>
          <li><a href="../../rust_patterns/newtype/index.html"><b>Newtype</b></a> je ista brava oko jednog jedinog podatka.</li><li><a href="../../rust_patterns/public_api/index.html"><b>Re-export the public API</b></a>: isto pravilo na granici paketa, i zašto premeštanje fajla ne sme da pokvari tuđi <code>use</code>.</li></ul>`],
        ["Dokumentacija", `
          <p>Poglavlje <a href="https://doc.rust-lang.org/reference/visibility-and-privacy.html" target="_blank" rel="noopener">Visibility and privacy</a>, objašnjenje greške <a href="https://doc.rust-lang.org/error_codes/E0616.html" target="_blank" rel="noopener">E0616</a>, i <a href="https://doc.rust-lang.org/book/ch14-03-cargo-workspaces.html" target="_blank" rel="noopener">Cargo workspaces</a> za podelu na pakete.</p>`],
      ],
    },
  });
})();
