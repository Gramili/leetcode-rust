// CQRS: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const MAX = 10;
  const pieces = (o) => o.lines.reduce((s, l) => s + l.qty, 0);
  const total = (o) => o.lines.reduce((s, l) => s + l.qty * l.price, 0);
  const lineCount = (orders) => orders.reduce((s, o) => s + o.lines.length, 0);
  const row = (o) => `${o.name} ${pieces(o)} kom ${total(o)}`;
  const rows = (orders) => orders.map(row).join(", ");
  const item = (l) => `${l.qty}×${l.price}`;
  /** Ishod izmene: da li je prošla, i porudžbine posle nje. */
  const change = ({ orders, id, add }) => {
    const ok = pieces(orders[id]) + add.qty <= MAX;
    return { ok, after: orders.map((o, i) => (ok && i === id ? { ...o, lines: [...o.lines, add] } : o)) };
  };

  // Zajednički crtež: jedna porudžbina po redu, levo tri tabele, desno ekran.
  const Y = (i) => 42 + i * 54, LX = (j) => 220 + j * 88, SCR = 616;
  const heads = () => [label("h1", 16, 24, "porudžbina"), label("h2", 112, 24, "kupac"), label("h3", 220, 24, "stavke"), label("h4", SCR, 24, "ekran")];
  /** `look(vrsta, i)` daje stanje: "id", "name", "line", "row". Red ekrana bez podatka je prazan. */
  const tables = (orders, look, shown, fresh) => orders.flatMap((o, i) => [
    mark.cell(`i${i}`, 16, Y(i), 60, 40, `#${i + 1}`, { size: 15, state: look("id", i) }),
    mark.cell(`n${i}`, 112, Y(i), 96, 40, o.name, { size: 14, state: look("name", i) }),
    ...o.lines.map((l, j) => mark.cell(`l${i}_${j}`, LX(j), Y(i), 80, 40, item(l), { size: 14, state: fresh && fresh[0] === i && j === o.lines.length - 1 ? fresh[1] : look("line", i) })),
    ...(shown(i) ? box(`s${i}`, { x: SCR, y: Y(i) - 3, w: 132, h: 46 }, o.name, { lines: [`${pieces(o)} kom, ${total(o)}`], state: look("row", i) }) : [mark.cell(`s${i}`, SCR, Y(i) - 3, 132, 46, "", { state: "ghost" })]),
  ]);
  const foot = (key, x, w, t, l, state = "idle") => box(key, { x, y: 272, w, h: 54 }, t, { lines: l ? [l] : [], state });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Izmena i ekran traže različite stvari", height: 340,
    lead: "Radnja čuva porudžbine, kupce i stavke. Radnik doda stavku u jednu porudžbinu, pa pogleda spisak svih. Iste tabele, a dva potpuno različita pitanja.",
    article: [
      ["Šta se tačno traži", `
        <p>Dve radnje nad istim podacima:</p>
        <ul><li><b>Izmena.</b> U zadatu porudžbinu se dodaje stavka, pod uslovom da ukupno nema više od 10 komada. Ako bi ih bilo više, izmena se odbija.</li>
        <li><b>Ekran.</b> Za <i>svaku</i> porudžbinu piše ime kupca, broj komada i iznos.</li></ul>
        <p>Posle izmene spisak mora da bude tačan. Pitanje je i <b>kada</b>, i to je u trećem rešenju.</p>`],
      ["Dva oblika istih podataka", `
        <p>Izmeni treba jedna porudžbina, sa svim stavkama, jer se pravilo o broju komada bez njih ne može proveriti. Ime kupca joj ne treba. Ekranu trebaju sve porudžbine i sva imena, a pojedinačne stavke ne: samo njihov zbir.</p>`],
      ["Šta znači skraćenica", `
        <p><i>Command Query Responsibility Segregation</i>: odvojena odgovornost za naredbe, koje menjaju, i upite, koji čitaju. Koliko ih treba odvojiti, tema je ove stranice.</p>`],
    ],
    frames(input) {
      const { orders, id, add } = input, { ok, after } = change(input), have = pieces(orders[id]), f = [];
      f.push({ s: orders, k: "all", say: `Porudžbine: ${code(orders.length)}, stavke u njima: ${code(lineCount(orders))}. Oznaka ${code("2×300")} znači dva komada po 300 dinara. Ekran je još prazan.` });
      f.push({ s: orders, k: "write", need: true, say: `Radnik u #${id + 1} dodaje ${code(item(add))}. Da bi se to odobrilo, trebaju <b>sve stavke te porudžbine</b>: ima ${code(have)} kom, i još ${code(add.qty)} je ${code(have + add.qty)}.` });
      f.push({ s: after, k: "write", need: true, done: true, ok, say: ok ? `Najviše je ${code(MAX)}, pa izmena prolazi. Ime kupca nije trebalo ni pogledati, kao ni ostale porudžbine.` : `Najviše je ${code(MAX)}, pa se izmena <b>odbija</b>. Ime kupca nije trebalo ni pogledati, kao ni ostale porudžbine.` });
      f.push({ s: after, k: "read", show: true, need: true, done: true, ok, say: `Ekran traži obrnuto: ime i zbir za <b>sve</b> porudžbine. Pojedinačne stavke se na njemu nigde ne vide.` });
      f.push({ s: after, k: "both", show: true, need: true, done: true, ok, both: true, answer: rows(after), say: `Izmeni treba malo porudžbina sa svim detaljima, a ekranu mnogo porudžbina bez detalja. Treba li to da bude <b>isti oblik</b> u programu?` });
      return f;
    },
    draw(f, input) {
      const mine = (i) => i === input.id;
      const look = (what, i) => (f.k === "write" ? (mine(i) && what !== "name" ? "active" : "dim") : f.k === "read" ? (what === "line" ? "dim" : what === "row" ? "found" : "active") : what === "row" ? "found" : f.k === "both" ? (what === "line" ? (mine(i) ? "active" : "dim") : "seen") : "idle");
      const m = [...heads(), ...tables(f.s, look, () => f.show, f.done && f.ok && f.k === "write" ? [input.id, "found"] : null)];
      m.push(...foot("w", 16, 350, f.need ? `izmena #${input.id + 1}: ${pieces(input.orders[input.id])} + ${input.add.qty} kom` : "izmena", f.done ? (f.ok ? "dozvoljeno" : "odbijeno, više od 10") : "najviše 10", f.k === "write" ? (f.done && !f.ok ? "compare" : "active") : f.both ? "active" : "idle"));
      m.push(...foot("r", 394, 354, "ekran", f.show ? "ime, broj komada, iznos" : "još nije tražen", f.show ? "found" : "idle"));
      return m;
    },
  };

  /** Dva kadra izmene, ista u prva dva rešenja: učitavanje i pravilo. */
  const writing = (input, hlLoad, hlRefuse, extra) => {
    const { orders, id, add } = input, { ok, after } = change(input);
    return [
      { s: orders, k: "write", q: 0, r: 0, hl: [hlLoad], say: `Izmena: učitavaju se stavke porudžbine #${id + 1}, i pravilo ih sabere. ${extra}` },
      { s: after, k: "wrote", ok, q: 0, r: 0, hl: [ok ? "db.lines.push((id, line));" : hlRefuse], say: ok ? `Najviše je ${code(MAX)}, a biće ${code(pieces(after[id]))}. Stavka ${code(item(add))} je upisana. Sada se otvara spisak, i brojanje kreće od nule.` : `Bilo bi ${code(pieces(orders[id]) + add.qty)} komada, pa je izmena odbijena. Spisak se svejedno otvara, i brojanje kreće od nule.` },
    ];
  };

  // ---------- 1. jedan model ----------
  const one = {
    id: "jedan", tab: "1. Jedan model", name: "Jedan model za sve", file: "one_model", title: "Ekran učitava cele porudžbine da bi pokazao zbir", height: 340,
    lead: "Postoji jedan tip <code>Order</code>, sa stavkama i pravilom. Izmena ga koristi kako treba. Ekran koristi isti, jer već postoji, i zbog toga učitava sve.",
    pro: "Jedan tip i jedno mesto gde se računa iznos; za mali spisak je sasvim dobro", con: "Ekran vuče sve stavke, a broj upita raste sa brojem porudžbina",
    article: [
      ["Zašto se ovako počinje", `
        <p>Tip <code>Order</code> ume da izračuna i komade i iznos. Ponovna upotreba izgleda kao pravi izbor: ekran dobije iste metode, i broj na njemu se sigurno slaže sa pravilom.</p>`],
      ["Šta se desi kod ekrana", `
        <p>Jedan upit donese spisak porudžbina. Zatim za svaku idu još dva: stavke i ime kupca. Za n porudžbina to je <b>1 + 2n</b> upita. Ovo je poznato kao <i>N+1 problem</i>, i u testu sa dve porudžbine se ne primeti.</p>
        <p>U program stignu i sve stavke, pa se odmah saberu i bace. Na ekranu od njih ostane jedan broj.</p>`],
      ["Može li sa manje upita", `
        <p>Može. Stavke za sve porudžbine se zatraže odjednom, pa imena odjednom, i ostanu tri upita bez obzira na n. To treba uraditi pre nego što se bilo šta razdvaja. Redova i dalje stigne isto, jer <code>Order</code> bez stavki ne postoji.</p>`],
      ["Drugi smer kvara", `
        <p>Tip počne da raste zbog ekrana. Neko u <code>Order</code> doda ime kupca, pa status dostave, pa boju oznake. Izmena onda učitava i to, a polje koje je potrebno samo ekranu ostane prazno kad porudžbina stigne drugim putem. Takva polja se poznaju po komentaru „popunjeno samo na spisku“.</p>`],
    ],
    frames(input) {
      const { after } = change(input), n = after.length, f = writing(input, "let mut order = Order {", "return Err(TooMany);", "Za ovo je tip dobar.");
      let q = 1, r = n;
      f.push({ s: after, k: "ids", at: -1, q, r, hl: ["for (id, customer) in db.all_orders().into_iter().enumerate() {"], say: `Prvi upit donosi spisak porudžbina, redova ${code(n)}. Ni imena ni iznosa još nema.` });
      after.forEach((o, i) => {
        q += 2; r += 1 + o.lines.length;
        f.push({ s: after, k: "load", at: i, q, r, hl: ["let name = db.name(order.customer);", "screen.push((name, order.pieces(), order.total()));"], say: i ? `#${i + 1}: opet dva upita. Upita je do sada ${code(q)}.` : `Za #1 idu još dva upita: stavke i ime. Stavki je stiglo ${code(o.lines.length)}, a na ekran ide samo zbir ${code(total(o))}.` });
      });
      f.push({ s: after, k: "end", at: n, q, r, answer: `${rows(after)}; upita ${q}, redova ${r}`, hl: ["pub fn list(db: &mut Db) -> Vec<Row> {"], say: `Spisak je tačan. Redova na ekranu: ${code(n)}. Upita za njih: ${code(q)}, a redova koji su stigli u program: ${code(r)}. Za sto porudžbina bilo bi upita ${code(201)}.` });
      return f;
    },
    draw(f, input) {
      const look = (what, i) => (f.k === "write" ? (i === input.id && what !== "name" ? "active" : "dim") : f.k === "wrote" ? "idle" : what === "id" ? (f.k === "ids" ? "active" : "seen") : f.k === "end" ? (what === "row" ? "found" : what === "line" ? "compare" : "seen") : i === f.at ? (what === "line" ? "compare" : what === "row" ? "found" : "active") : i < f.at ? "seen" : "idle");
      return [...heads(), ...tables(f.s, look, (i) => f.at > i, f.k === "wrote" && f.ok ? [input.id, "found"] : null),
        ...foot("q", 16, 230, `upita: ${f.q}`, "za ovaj ekran", f.k === "end" ? "compare" : f.q ? "active" : "idle"), ...foot("r", 264, 230, `redova: ${f.r}`, "izašlo iz baze", f.k === "end" ? "compare" : f.r ? "active" : "idle"), ...foot("e", 512, 236, `na ekranu: ${Math.max(0, Math.min(f.at ?? -1, f.s.length - 1) + 1)}`, "redova")];
    },
  };

  // ---------- 2. posebni upiti ----------
  const SQL = `SELECT o.id, c.name, SUM(l.qty) AS pieces,
       SUM(l.qty * l.price) AS total
FROM orders o
JOIN customers c ON c.id = o.customer_id
JOIN lines l ON l.order_id = o.id
GROUP BY o.id, c.name
ORDER BY o.id;`;
  const two = {
    id: "upiti", tab: "2. Posebni upiti", name: "Poseban upit, ista baza", file: "queries", title: "Ekran ima svoj oblik, nad istim tabelama", height: 340, best: true,
    lead: "Izmena i dalje radi sa <code>Order</code> i pravilom. Ekran dobija svoj tip <code>Row</code> i svoj upit, koji vraća tačno ono što se crta. Baza ostaje jedna, pa nema ko da kasni.",
    pro: "Jedan upit po ekranu, i uvek tačno stanje; tip za izmenu ostaje mali", con: "Svako otvaranje ponovo spaja i sabira; isti iznos se računa na dva mesta u kodu",
    article: [
      ["Šta je tačno razdvojeno", `
        <p>Samo <b>oblik u programu</b>. <code>Order</code> ima stavke i pravilo, a nema ime. <code>Row</code> ima ime i zbirove, a nema ni stavke ni pravilo, pa se kroz njega ništa ne može izmeniti. Tabele, transakcije i baza su iste kao pre.</p>
        <p>I to je CQRS. Naziv ne traži ni drugu bazu, ni poruke, ni <a href="../event_sourcing/index.html">event sourcing</a>.</p>`],
      ["Upit", `<pre><code>${LC.esc(SQL)}</code></pre>
        <p>Nad podacima iz početnog primera, posle izmene, sqlite3 vraća <code>1|Ana|3|750</code>, <code>2|Mira|5|1600</code> i <code>3|Ana|5|1100</code>, isto što i Rust kod sa strane. Tamo su petlje samo zamena za ono što radi baza.</p>
        <p><code>JOIN lines</code> bi izostavio porudžbinu bez ijedne stavke. Ako takve postoje, treba <code>LEFT JOIN</code> i <code>COALESCE</code> oko zbira.</p>`],
      ["Zašto nema kašnjenja", `
        <p>Upit čita iste tabele u koje je izmena upisala. Ko otvori spisak posle potvrđenog upisa, vidi ga. Ovo važi dok se čita sa istog servera; kopija baze samo za čitanje (<i>replika</i>) može da kasni, i tada važi priča iz trećeg rešenja.</p>`],
      ["Zamka: dva računa istog iznosa", `
        <p>Iznos se računa u SQL-u, a možda i u <code>Order</code>, kad ga pravilo zatraži. Kad se uvede popust, lako se promeni samo jedno. Zato se drži jedan test koji isti podatak provuče kroz oba i uporedi, kao <code>all_agree</code> u <code>lib.rs</code>.</p>`],
      ["Gde stoje delovi", `
        <p>Upit za ekran ne mora da prolazi kroz sve slojeve. Pravila nema, pa nema ni šta da se zaštiti: ulaz pozove upit i vrati redove. Izmena i dalje ide kroz pravilo, uvek.</p>`],
    ],
    frames(input) {
      const { after } = change(input), n = after.length, all = lineCount(after), f = writing(input, "let mut order = Order {", "return Err(TooMany);", "Ovaj oblik više nema ni kupca, jer mu ne treba.");
      f.push({ s: after, k: "ask", at: -1, q: 1, r: 0, hl: ["pub fn list(db: &mut Db) -> Vec<Row> {"], say: `Ekran šalje <b>jedan</b> upit: ime, broj komada i iznos za svaku porudžbinu.` });
      f.push({ s: after, k: "join", at: -1, q: 1, r: 0, hl: ["screen[order].total += line.qty * line.price;"], say: `Baza sama spoji imena i sabere stavke, njih ${code(all)}. Taj posao nije nestao, ali se radi <b>tamo gde su podaci</b>.` });
      f.push({ s: after, k: "come", at: n, q: 1, r: n, hl: ["db.rows += screen.len();"], say: `Iz baze izlaze samo gotovi redovi: ${code(n)}. Svaki ide pravo na ekran, i ništa se ne baca.` });
      f.push({ s: after, k: "end", at: n, q: 1, r: n, answer: `${rows(after)}; upita 1, redova ${n}`, hl: ["pub struct Row {"], say: `Isti spisak kao pre, uz jedan upit umesto ${code(1 + 2 * n)}. Redova iz baze: ${code(n)} umesto ${code(2 * n + all)}. Izmena se vidi odmah.` });
      return f;
    },
    draw(f, input) {
      const look = (what, i) => (f.k === "write" ? (i === input.id && what !== "name" ? "active" : "dim") : f.k === "wrote" || f.k === "ask" ? "idle" : what === "row" ? "found" : f.k === "join" ? "active" : "seen");
      const h = f.s.length * 54, zone = !["write", "wrote"].includes(f.k);
      return [mark.cell("db", 8, 34, 572, h + 2, "", { state: zone && f.k !== "end" ? "active" : "idle" }), ...heads(), ...tables(f.s, look, (i) => f.at > i, f.k === "wrote" && f.ok ? [input.id, "found"] : null),
        ...(f.k === "come" || f.k === "end" ? f.s.map((_, i) => mark.link(`a${i}`, 583, Y(i) + 20, SCR - 4, Y(i) + 20, { arrow: true, state: "found" })) : []),
        ...foot("q", 16, 230, `upita: ${f.q}`, "za ovaj ekran", f.k === "end" ? "found" : f.q ? "active" : "idle"), ...foot("r", 264, 230, `redova: ${f.r}`, "izašlo iz baze", f.k === "end" ? "found" : f.r ? "active" : "idle"), ...foot("e", 512, 236, `na ekranu: ${f.at > 0 ? f.s.length : 0}`, "redova")];
    },
  };

  // ---------- 3. posebna tabela ----------
  const ready = {
    id: "tabela", tab: "3. Posebna tabela", name: "Pripremljena tabela", file: "read_table", title: "Zbirovi su već izračunati, ali kasne", height: 360,
    lead: "Uz izvor stoji i tabela u obliku ekrana, sa gotovim zbirovima. Puni se malo posle upisa. Čitanje više ništa ne spaja, a između upisa i punjenja pokazuje staro.",
    pro: "Čitanje je prepis gotovih redova; može i u drugoj bazi, napravljenoj baš za pretragu", con: "Kasni za upisom, i traži poseban posao koji je puni, prati i po potrebi pravi iznova",
    article: [
      ["Ideja", `
        <p>Ako se spisak otvara mnogo češće nego što se menja, isti zbir se računa mnogo puta. Ovde se računa jednom po izmeni, i zapamti. Tabela je <b>izvedena</b>: sme da se obriše i napravi iznova iz stavki.</p>`],
      ["Kašnjenje, i ko ga primeti", `
        <p>Između <code>add</code> i <code>refresh</code> tabela pokazuje staro stanje. Ostalima to najčešće ne smeta: oni ne znaju da je izmena upravo nastala. Smeta <b>onome ko ju je napravio</b>. On sačuva, vrati se na spisak, vidi staro, i sačuva još jednom.</p>`],
      ["Izlaz: čitalac kaže šta je već video", `
        <p><code>add</code> vraća verziju, redni broj izmene. Ekran je pošalje nazad uz čitanje. Ako tabela još nije stigla do te verzije, <code>list</code> dopuni redove iz izvora. Ostali šalju 0 i dobijaju tabelu kakva jeste. Dodatno čitanje izvora tako plaća samo onaj ko je upravo menjao.</p>
        <p>Drugi mogući izlazi, od jeftinijeg:</p>
        <ul><li>Posle čuvanja se prikaže odgovor same izmene, a ne nov spisak.</li>
        <li>Na ekranu piše „stanje od 14:05“. Pošteno je, i za izveštaje dovoljno.</li>
        <li>Čitanje sačeka da tabela stigne do verzije, uz ograničeno vreme.</li></ul>`],
      ["Zamka: odluka po tabeli koja kasni", `
        <p><code>add</code> pravilo proverava nad izvorom. Ko proveri nad tabelom, radi sa starim brojem. Test: porudžbina ima 6 komada, doda se 3, a pre punjenja stigne još 3. Tabela kaže 6 + 3 = 9 i propušta, a u stvarnosti ih je tada <b>12</b>. Tabela je za gledanje, a ne za odlučivanje.</p>`],
      ["Zamka: punjenje dvaput", `
        <p><code>refresh</code> sabira samo stavke posle <code>applied</code>. Redovi i taj broj moraju da se sačuvaju u istoj transakciji. Ako program padne između, iste stavke se saberu još jednom. O tome je <a href="../idempotency/index.html">Idempotency</a>.</p>`],
      ["Šta sve treba održavati", `
        <p>Posao koji puni tabelu, merenje koliko kasni, uzbunu kad stane, i postupak za pravljenje iz početka kad se promeni oblik ekrana. Kad punjenje stane, ekran se ne pokvari vidljivo. Samo tiho pokazuje sve starije stanje.</p>`],
    ],
    frames(input) {
      const { orders, id, add } = input, { ok, after } = change(input), v0 = lineCount(orders), v1 = lineCount(after), n = orders.length, f = [];
      const old = row(orders[id]), fresh = row(after[id]);
      f.push({ src: orders, tab: orders, v: v0, t: v0, hl: ["pub table: Vec<Row>,"], say: `Levo je izvor, desno tabela sa već sabranim redovima. Ušle su sve stavke, njih ${code(v0)}, pa se slažu.` });
      if (!ok) {
        f.push({ src: orders, tab: orders, v: v0, t: v0, no: true, hl: ["return Err(TooMany);"], say: `Izmena ${code(item(add))} u #${id + 1} se proverava nad <b>izvorom</b>. Bilo bi više od ${code(MAX)} komada, pa je odbijena.` });
        f.push({ src: orders, tab: orders, v: v0, t: v0, no: true, me: [old, "found"], they: [old, "found"], hl: ["pub fn list(&self, seen: usize) -> Vec<Row> {"], answer: `${rows(after)}; upita 1, redova ${n}; ne kasni`, say: `Izvor se nije promenio, pa tabela nema šta da kasni. Svi vide isto: ${code(old)}.` });
        return f;
      }
      f.push({ src: after, tab: orders, v: v1, t: v0, wrote: true, hl: ["Ok(self.lines.len())"], say: `Radnik u #${id + 1} dodaje ${code(item(add))}. Izvor je sada na verziji ${code(v1)}, a tabela je <b>ostala na ${v0}</b>. Radnik kao odgovor dobija broj ${code(v1)}.` });
      f.push({ src: after, tab: orders, v: v1, t: v0, they: [old, "seen"], hl: ["let mut screen = self.table.clone();"], say: `Drugi u tom trenutku otvore spisak i vide ${code(old)}. To je staro, ali njima ništa ne izgleda čudno.` });
      f.push({ src: after, tab: orders, v: v1, t: v0, they: [old, "seen"], me: [old, "compare"], from: "t", hl: ["pub fn list(&self, seen: usize) -> Vec<Row> {"], say: `Ako i radnik čita samo tabelu, <b>ne vidi svoju izmenu</b>. Pomisli da čuvanje nije uspelo i doda stavku još jednom.` });
      f.push({ src: after, tab: orders, v: v1, t: v0, they: [old, "seen"], me: [fresh, "found"], from: "s", hl: ["if self.applied < seen {"], say: `Izlaz: radnikov ekran uz čitanje pošalje verziju ${code(v1)}. Tabela je na ${code(v0)}, pa se razlika dopuni iz izvora i on vidi ${code(fresh)}.` });
      f.push({ src: after, tab: after, v: v1, t: v1, moved: true, they: [fresh, "found"], me: [fresh, "found"], from: "t", hl: ["apply(&mut self.table, &self.lines[self.applied..]);"], say: `Posao u pozadini stigne na red i dopuni tabelu. Verzije su iste, ${code(v1)}, i svi čitaju samo nju.` });
      f.push({ src: after, tab: after, v: v1, t: v1, they: [fresh, "found"], me: [fresh, "found"], from: "t", end: true, answer: `${rows(after)}; upita 1, redova ${n}; dok kasni: ${old}`, hl: ["pub applied: usize,"], say: `Kraj je isti kao kod prva dva rešenja, a čitanje je samo prepis gotovih redova. Cena je bio trenutak u kom su drugi videli ${code(old)}.` });
      return f;
    },
    draw(f, input) {
      const m = [label("h1", 16, 24, "izvor: stavke"), label("h2", 292, 24, "tabela za ekran"), label("h3", 560, 24, "dokle se stiglo")], SX = 16, TX = 292, W2 = 200, y = (i) => 36 + i * 52;
      const changed = f.v !== f.t || f.moved;
      f.src.forEach((o, i) => {
        const on = i === input.id && changed;
        m.push(...box(`s${i}`, { x: SX, y: y(i), w: W2, h: 44 }, `#${i + 1} ${o.name}`, { lines: [`${pieces(o)} kom, ${total(o)}`], state: on ? "active" : f.no && i === input.id ? "compare" : "idle" }));
        const t = f.tab[i];
        m.push(...box(`t${i}`, { x: TX, y: y(i), w: W2, h: 44 }, `#${i + 1} ${t.name}`, { lines: [`${pieces(t)} kom, ${total(t)}`], state: on ? (f.moved ? "found" : "compare") : "idle" }));
      });
      m.push(mark.link("mv", 219, y(input.id) + 22, 288, y(input.id) + 22, { arrow: true, state: f.moved ? "active" : changed ? "ghost" : "idle" }));
      m.push(...box("v", { x: 560, y: 36, w: 184, h: 44 }, `izvor: verzija ${f.v}`, { size: 14, state: f.wrote ? "active" : "idle" }), ...box("tv", { x: 560, y: 88, w: 184, h: 44 }, `tabela: verzija ${f.t}`, { size: 14, state: f.v !== f.t ? "compare" : f.moved || f.end ? "found" : "idle" }));
      m.push(...box("lag", { x: 560, y: 140, w: 184, h: 44 }, f.v !== f.t ? `kasni za: ${f.v - f.t}` : "ne kasni", { size: 14, state: f.v !== f.t ? "compare" : "idle" }));
      const viewer = (key, x, who, v) => box(key, { x, y: 288, w: 234, h: 54 }, who, { lines: [v ? v[0] : "nije otvorio spisak"], state: v ? v[1] : "ghost" });
      m.push(...viewer("me", 16, "radnik vidi", f.me), ...viewer("they", 292, "drugi vide", f.they));
      const low = y(f.src.length - 1) + 47;
      if (f.they) m.push(mark.link("rt", 420, low, 420, 285, { arrow: true, state: "active" }));
      if (f.me) m.push(f.from === "s" ? mark.link("rm", 110, low, 110, 285, { arrow: true, state: "active" }) : mark.link("rm", 310, low, 200, 285, { arrow: true, state: f.me[1] === "compare" ? "compare" : "active" }));
      return m;
    },
  };

  const compare = {
    verdictTitle: "Izabrano: poseban upit nad istom bazom",
    verdict: () => `<p>Ekran dobija svoj oblik, a ne uvodi se ništa što može da kasni. U početnom primeru to je 1 upit umesto 7, i 3 reda umesto 12. Sve razdvajanje je u kodu, pa nema novog posla u pozadini koji treba pratiti.</p>
      <ul><li><b>Gde izabrano gubi:</b> svako otvaranje spiska ponovo spaja i sabira. Kad je čitanja mnogo više nego izmena, ili zbir ide preko velikog broja stavki, pripremljena tabela to radi jednom.</li>
      <li><b>I gde još:</b> kad ekran traži nešto što ova baza ne ume dobro, na primer pretragu teksta ili podatke iz više programa.</li>
      <li><b>Kada ni ono:</b> dok su ekran i izmena skoro isti, na primer obrazac za adresu. Tada je jedan model najbolji.</li>
      <li><b>Brzina nije merena.</b> Prebrojani su upiti i redovi koji izađu iz baze. Koliko koji upit traje, zavisi od baze i indeksa.</li></ul>`,
    article: [
      ["Početni primer u brojevima", `
        <table><thead><tr><th></th><th>jedan model</th><th>poseban upit</th><th>posebna tabela</th></tr></thead><tbody>
        <tr><td>upita za spisak</td><td><b>7</b></td><td>1</td><td>1</td></tr>
        <tr><td>redova stigne u program</td><td><b>12</b></td><td>3</td><td>3</td></tr>
        <tr><td>stavki koje baza sabira pri čitanju</td><td>0, sabira program</td><td><b>6</b></td><td>0</td></tr>
        <tr><td>spisak odmah posle izmene</td><td>tačan</td><td>tačan</td><td><b>star, dok se ne dopuni</b></td></tr></tbody></table>
        <p>Podebljano je mesto gde rešenje plaća. Upite i redove broji kod, a proveravaju testovi.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>jedan model</th><th>poseban upit</th><th>posebna tabela</th></tr></thead><tbody>
        <tr><td>na ekran ide i grad kupca</td><td>još jedno polje kroz ceo model</td><td>upit i <code>Row</code></td><td>nova kolona, i punjenje iz početka</td></tr>
        <tr><td>najviše 12 komada</td><td>pravilo</td><td>pravilo</td><td>pravilo</td></tr>
        <tr><td>drugi ekran: promet po danu</td><td>opet sve porudžbine</td><td>još jedan upit</td><td>još jedna tabela i njeno punjenje</td></tr>
        <tr><td>broj na ekranu mora da bude tačan u sekundi</td><td>jeste</td><td>jeste</td><td>treba verzija ili čitanje iz izvora</td></tr>
        <tr><td>spisak se otvara stalno, a menja retko</td><td>sve iznova</td><td>zbir iznova</td><td>gotov red</td></tr></tbody></table>`],
      ["Ne ide uvek uz event sourcing", `
        <p>Često se pominju zajedno, pa izgleda kao da su jedno. Nisu. Nijedno rešenje ovde ne čuva događaje, a drugo i treće jesu CQRS. Obrnuto je veza jača: kad je stanje samo zbir <a href="../event_sourcing/index.html">događaja</a>, spisak svih kupaca se teško dobija bez posebne tabele za čitanje.</p>`],
      ["Iz poznatih sistema", `
        <p>PostgreSQL ima <code>MATERIALIZED VIEW</code>: rezultat upita sačuvan kao tabela, koji se osvežava naredbom <code>REFRESH MATERIALIZED VIEW</code>. <a href="https://www.postgresql.org/docs/current/rules-materializedviews.html">Dokumentacija</a> kaže isto što i treća scena: čitanje je često mnogo brže, a podaci nisu uvek tekući.</p>
        <p>Martin Fowler u <a href="https://martinfowler.com/bliki/CQRS.html">tekstu o CQRS-u</a> upozorava da za većinu sistema donosi rizičnu složenost. To se odnosi na dva odvojena modela, a najviše na treće rešenje.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Zbir upisan uz porudžbinu.</b> Kolone <code>pieces</code> i <code>total</code> u tabeli porudžbina, menjane u istoj transakciji kad i stavka. Nema kašnjenja, i čitanje ništa ne sabira. Dobar korak pre posebne tabele, dok je zbir samo jedan i vezan za jedan red.</li>
        <li><b>Keš ispred upita.</b> Zapamti ceo odgovor na kratko. I on kasni, samo se to ređe kaže naglas.</li>
        <li><b>Odvojena baza za čitanje.</b> Ista ideja kao treće rešenje, uz punjenje preko mreže, pa treba i <a href="../outbox/index.html">pouzdana isporuka</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const roles = {
    label: "Dve putanje kroz program, jedna baza", height: 240,
    frames: () => [
      { on: ["cmd", "ord"], w: ["co"], say: "<b>Naredba</b> hoće promenu: „dodaj stavku“. Ide kroz model sa pravilom i sme da bude odbijena." },
      { on: ["ord", "db"], w: ["od"], say: "Ako pravilo dozvoli, promena ide u bazu. Nazad se vraća samo „uspelo“ ili razlog, a ne ceo spisak." },
      { on: ["qry", "row"], w: ["qr"], say: "<b>Upit</b> hoće podatke. Ide drugim putem, kroz oblik u kom nema nijednog pravila, jer ništa ne menja." },
      { on: ["row", "db"], w: ["rd"], say: "Čita iste tabele. Putanje kroz <b>kod</b> su dve, a izvor istine je jedan. Druga baza bi bila sledeći korak, i to neobavezan." },
    ],
    draw(f) {
      const B = { cmd: { x: 16, y: 24, w: 170, h: 60 }, ord: { x: 280, y: 24, w: 180, h: 60 }, qry: { x: 16, y: 156, w: 170, h: 60 }, row: { x: 280, y: 156, w: 180, h: 60 }, db: { x: 570, y: 80, w: 174, h: 80 } };
      const s = (k) => ({ state: f.on.includes(k) ? "active" : "idle" }), w = (k) => ({ state: f.w.includes(k) ? "active" : "idle" });
      return [...box("cmd", B.cmd, "naredba", { lines: ["dodaj stavku"], ...s("cmd") }), ...box("ord", B.ord, "Order", { lines: ["stavke i pravilo"], ...s("ord") }), ...box("qry", B.qry, "upit", { lines: ["pokaži spisak"], ...s("qry") }), ...box("row", B.row, "Row", { lines: ["ime i zbirovi"], ...s("row") }), ...box("db", B.db, "baza", { lines: ["iste tabele"], ...s("db") }),
        ...wire("co", B.cmd, B.ord, w("co")), ...wire("od", B.ord, B.db, w("od")), ...wire("qr", B.qry, B.row, w("qr")), ...wire("rd", B.db, B.row, w("rd"))];
    },
  };
  const late = {
    label: "Odluka po tabeli koja kasni", height: 240,
    frames: () => [
      { src: 6, tab: 6, say: "U porudžbini je 6 komada, a najviše sme 10. Izvor i tabela se slažu." },
      { src: 9, tab: 6, say: "Prvi radnik doda 3. Izvor je na 9, a tabela još pokazuje 6." },
      { src: 12, tab: 6, ask: "t", say: "Drugi doda još 3, a provera pita <b>tabelu</b>: 6 + 3 = 9, dozvoljeno. U izvoru je sada 12, i pravilo je prekršeno a da niko nije dobio grešku." },
      { src: 9, tab: 6, ask: "s", say: "Ispravno: naredba uvek pita <b>izvor</b>. 9 + 3 = 12 je previše, pa se odbija. Tabela sme da kasni upravo zato što po njoj niko ne odlučuje." },
    ],
    draw(f) {
      const S = { x: 40, y: 30, w: 200, h: 60 }, T = { x: 520, y: 30, w: 200, h: 60 }, D = { x: 260, y: 156, w: 240, h: 60 };
      return [...box("s", S, `izvor: ${f.src} kom`, { state: f.src > 10 ? "compare" : f.ask === "s" ? "found" : f.src > 6 ? "active" : "idle" }), ...box("t", T, `tabela: ${f.tab} kom`, { state: f.src !== f.tab ? "compare" : "idle" }), ...wire("p", S, T, { label: "punjenje, kasnije", state: "ghost" }),
        ...box("d", D, "sme li još 3?", { lines: [f.ask === "t" ? "6 + 3 = 9, sme" : f.ask === "s" ? "9 + 3 = 12, ne sme" : "još niko ne pita"], state: f.ask === "t" ? "compare" : f.ask ? "found" : "idle" }),
        ...(f.ask === "t" ? wire("a", T, D, { state: "compare" }) : f.ask === "s" ? wire("a", S, D, { state: "active" }) : [])];
    },
  };
  const ladder = {
    label: "Tri stepena, i kada se ide na sledeći", height: 230,
    frames: () => [
      { k: 0, say: "Kreni od jednog modela. Dok je ekran skoro isti kao obrazac za izmenu, razdvajanje samo udvostruči kod." },
      { k: 1, say: "Prvi znak: ekran učitava nešto što ne prikazuje, ili tip ima polja koja izmeni ne trebaju. Tada taj <b>jedan ekran</b> dobija svoj upit." },
      { k: 2, say: "Drugi znak: taj upit je izmeren, ima indeks, i ipak je prespor za broj otvaranja. Tek tada tabela koja kasni. Ostali ekrani ostaju gde su bili." },
    ],
    draw(f) {
      const T = [["jedan model", "ništa ne kasni"], ["poseban upit", "ništa ne kasni"], ["posebna tabela", "kasni"]], b = (i) => ({ x: 16 + i * 262, y: 130 - i * 50, w: 204, h: 70 });
      return T.flatMap(([t, l], i) => [...box(`b${i}`, b(i), t, { lines: [l], state: i === f.k ? (i === 2 ? "compare" : "active") : i < f.k ? "seen" : "idle" }), ...(i ? wire(`w${i}`, b(i - 1), b(i), { state: i <= f.k ? "active" : "ghost" }) : [])]);
    },
  };

  LC.start({
    title: "CQRS", group: "Data", home: "architecture/index.html", strict: true,
    summary: "Izmena i ekran dobijaju svaki svoj oblik podataka, najčešće nad istom bazom, a posebna tabela za čitanje kasni.",
    input: {
      fields: [{ id: "orders", label: "porudžbine", size: 58 }, { id: "change", label: "dodaj (broj: kom x cena)", size: 12 }],
      presets: [
        { label: "Tri porudžbine", values: { orders: "Ana 2x300 1x150; Mira 3x200; Ana 1x900 4x50", change: "2: 2x500" } },
        { label: "Izmena odbijena", values: { orders: "Ana 2x300 1x150; Mira 5x200 2x80", change: "2: 4x100" } },
        { label: "Četiri, sa više stavki", values: { orders: "Iva 1x500 1x250 1x90; Vuk 2x700 3x60; Ana 1x1200; Mira 2x35 2x45 1x15", change: "4: 5x100" } },
        { label: "Jedna porudžbina", values: { orders: "Ana 3x400", change: "1: 1x250" } },
      ],
      parse({ orders, change: text }) {
        const line = (t) => { const g = /^(\d{1,2})\s*[x×*]\s*(\d{1,4})$/i.exec(t.trim()); if (!g || +g[1] < 1 || +g[1] > MAX || +g[2] < 1) throw new Error(`„${t}“: stavka je na primer 2x300, sa 1 do ${MAX} komada i cenom do 9999.`); return { qty: +g[1], price: +g[2] }; };
        const list = orders.split(";").map((t) => t.trim()).filter(Boolean).map((t) => {
          const [name, ...items] = t.split(/\s+/);
          if (!/^\p{L}{1,8}$/u.test(name)) throw new Error(`„${name}“: ime ima do 8 slova.`);
          if (!items.length || items.length > 3) throw new Error(`${name}: za prikaz treba od 1 do 3 stavke.`);
          const o = { name, lines: items.map(line) };
          if (pieces(o) > MAX) throw new Error(`${name}: u porudžbini je najviše ${MAX} komada.`);
          return o;
        });
        if (!list.length || list.length > 4) throw new Error("Za prikaz treba od 1 do 4 porudžbine.");
        const [at, what, ...rest] = text.split(":");
        if (!/^\s*\d\s*$/.test(at) || !what || rest.length || +at < 1 || +at > list.length) throw new Error(`Izmena je na primer „1: 2x500“, a porudžbina od 1 do ${list.length}.`);
        return { orders: list, id: +at - 1, add: line(what) };
      },
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n), item1 = (q) => ({ qty: 1 + pick(q), price: 1 + pick(9999) });
        const orders = Array.from({ length: 1 + pick(4) }, () => ({ name: ["Ana", "Mira", "Vuk", "Aleksand"][pick(4)], lines: Array.from({ length: 1 + pick(3) }, () => item1(3)) }));
        return { orders, id: pick(orders.length), add: item1(MAX) };
      },
      // Spisak na kraju je svuda isti; razlikuju se broj upita i redova, i ono što se vidi dok tabela kasni.
      valid({ orders, id, add }, answer, scene) {
        const show = (name, lines) => { let q = 0, t = 0; for (const l of lines) { q += l.qty; t += l.qty * l.price; } return [q, `${name} ${q} kom ${t}`]; };
        const [have, old] = show(orders[id].name, orders[id].lines), ok = have + add.qty <= 10;
        const list = orders.map((o, i) => show(o.name, ok && i === id ? o.lines.concat(add) : o.lines)[1]).join(", ");
        const n = orders.length, lines = orders.flatMap((o) => o.lines).length + (ok ? 1 : 0);
        const tail = { zadatak: "", jedan: `; upita ${1 + 2 * n}, redova ${2 * n + lines}`, upiti: `; upita 1, redova ${n}`, tabela: `; upita 1, redova ${n}; ${ok ? `dok kasni: ${old}` : "ne kasni"}` };
        return answer === list + tail[scene.id];
      },
    },
    scenes: [task, one, two, ready],
    compare,
    deep: {
      title: "CQRS, dublje",
      figures: { "Struktura": roles, "Rešenje": late, "Kad se primenjuje": ladder },
      article: [
        ["Problem", `
          <p>Isti tip služi i za izmenu i za prikaz, a oni vuku na suprotne strane. Izmena traži malo podataka i sva pravila. Prikaz traži mnogo podataka, spojenih na način koji zavisi od ekrana, i nijedno pravilo. Svaki nov ekran dodaje poneko polje tipu koji čuva pravila.</p>`],
        ["Rešenje", `
          <p>Dva oblika, i dve putanje kroz program. Naredba menja, i sme da bude odbijena. Upit čita, i ne menja ništa. Da li ispod njih stoje i dve tabele, posebna je odluka, sa posebnom cenom.</p>
          <p>Jedno pravilo važi na svakom stepenu: <b>naredba nikad ne odlučuje po podacima za čitanje</b>. Čim tabela kasni, takva odluka je pogrešna.</p>`],
        ["Analogija", `
          <p>Magacin i izlog. U magacinu roba stoji kako je zgodno za prijem i popis. U izlogu je ono što kupac treba da vidi, posloženo za gledanje. Izlog ponekad pokazuje i ono što je jutros rasprodato. Zato se pre naplate gleda magacin.</p>`],
        ["Struktura", `
          <ul><li><b>Naredba</b>: <code>add_line</code>. Ulazi izmena, izlazi uspeh ili razlog odbijanja.</li>
          <li><b>Model za upis</b>: <code>Order</code>, samo ono što pravilu treba.</li>
          <li><b>Model za čitanje</b>: <code>Row</code>, tačno ono što ekran crta. Različit ekran, različit <code>Row</code>.</li>
          <li><b>Punjenje</b>: <code>refresh</code>. Postoji samo kad je tabela za čitanje posebna.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Ekran spaja više tabela, a pravila gledaju jednu.</li>
          <li>Čita se mnogo češće nego što se menja, pa se isplati da se čitanje posebno doteruje.</li>
          <li>Više različitih ekrana gleda iste podatke, svaki na svoj način.</li></ul>
          <p>Odlučuje se <b>po ekranu</b>, a ne za ceo program. Većini ekrana posebna tabela nikad neće trebati.</p>`],
        ["Kako se implementira", `
          <ol><li>Nađi ekran koji učitava više nego što prikazuje. Kreni samo od njega.</li>
          <li>Napiši tip sa poljima tog ekrana, i jedan upit koji ga puni.</li>
          <li>Iz modela za upis skloni polja koja su služila samo tom ekranu.</li>
          <li>Dodaj test koji uporedi zbir iz upita sa zbirom iz modela.</li>
          <li>Ako izmereno vreme i dalje ne zadovoljava, prvo indeks, pa zbir upisan u istoj transakciji, pa tek onda posebna tabela.</li>
          <li>Kad tabela kasni, od početka predvidi verziju za onoga ko je menjao, i merenje kašnjenja.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> <code>Order</code> ostaje mali, pa se pravilo čita bez polja za prikaz.</li>
          <li><b>Za:</b> nov ekran ne dira kod koji menja podatke.</li>
          <li><b>Protiv:</b> isti pojam postoji u dva oblika, pa nova kolona ponekad traži izmenu na oba mesta.</li>
          <li><b>Protiv:</b> posebna tabela donosi kašnjenje, a ono je vidljivo korisniku, i mora da se reši na ekranu, ne samo u bazi.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../event_sourcing/index.html"><b>Event sourcing</b></a>: tabela za čitanje može da se puni iz događaja, ali ne mora.</li>
          <li><a href="../events/index.html"><b>Events between modules</b></a>: punjenje tabele je čitalac dnevnika, sa svojim mestom.</li>
          <li><a href="../outbox/index.html"><b>Transactional outbox</b></a>: kad je tabela za čitanje u drugoj bazi, izmena mora sigurno da stigne do nje.</li>
          <li><a href="../layered/index.html"><b>Layered architecture</b></a>: upit za ekran sme da preskoči sloj sa pravilima, jer ništa ne menja.</li>
          <li><a href="../../patterns/command/index.html"><b>Command</b></a>: naredba kao objekat. Ovde je dovoljna i obična funkcija.</li><li><a href="../expand_contract/index.html"><b>Expand and contract migration</b></a>: kako se nov oblik tabele uvede bez gašenja programa.</li></ul>`],
      ],
    },
  });
})();
