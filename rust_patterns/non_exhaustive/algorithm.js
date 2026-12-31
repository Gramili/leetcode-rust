// #[non_exhaustive]: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const CODES = ["paid", "pending", "refunded", "disputed"], NAME = { paid: "Paid", pending: "Pending", refunded: "Refunded", disputed: "Disputed" };
  const ACT = { paid: "šalji", pending: "čekaj", refunded: "zatvori", disputed: "ručno" };
  const ships = (c) => (c === "paid" ? "šalji" : "zadrži");
  const join = (list) => list.join(", ");

  // ---------- zajednički crtež ----------
  const ry = (i) => 32 + i * 40, L = 16, LW = 200, R = 420, RW = 324;
  /** Levo stanja iz biblioteke, desno grane prodavnice. `arms`: [tekst, do kog stanja vodi, stanje oznake]. */
  const board = (f, { arms = [], links = true } = {}) => {
    const m = [label("l", L, 22, `biblioteka uplate, ${f.next ? "1.1" : "1.0"}`), label("b", 318, 22, "granica", { anchor: "middle" }), label("r", R, 22, "prodavnica, drugi paket"), mark.link("gr", 318, 30, 318, 190, { state: "ghost" })];
    CODES.slice(0, f.next ? 4 : 3).forEach((c, i) => m.push(mark.cell(`v${i}`, L, ry(i), LW, 32, `Status::${NAME[c]}`, { size: 14, state: f.on === c ? "active" : i === 3 ? (f.fresh ? "active" : "found") : "idle" })));
    arms.forEach(([t, state], i) => m.push(mark.cell(`a${i}`, R, ry(i), RW, 32, t, { size: 14, state: state ?? "idle" })));
    if (links) arms.forEach((_, i) => { if (i < 3 || f.next) m.push(mark.link(`w${i}`, L + LW + 3, ry(i) + 16, R - 3, ry(i) + 16, { arrow: true, state: f.on === CODES[i] ? "active" : "idle" })); });
    if (f.build) m.push(mark.cell("bd", L, 202, 728, 34, f.build[0], { size: 14, state: f.build[1] }));
    return m;
  };
  /** Oznake koje banka šalje, i odluka prodavnice ispod svake. */
  const feed = ({ list }, n, out, cur) => [label("fl", L, 258, "banka šalje, a prodavnica odlučuje"), ...list.flatMap((c, i) => [
    mark.cell(`s${i}`, L + i * 147, 266, 138, 32, c, { size: 14, state: i === cur ? "active" : i < n ? "seen" : "idle" }),
    mark.cell(`o${i}`, L + i * 147, 302, 138, 32, i < n ? out(c) : "", { size: 14, state: i >= n ? "ghost" : out(c) === "nije preveden" || out(c) === "?" ? "compare" : "found" }),
  ])];
  const arm = (c) => `Status::${NAME[c]} => "${ACT[c]}"`;
  const three = (state) => CODES.slice(0, 3).map((c) => [arm(c), state]);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Četvrto stanje, a prodavnica je u tuđim rukama", height: 340,
    lead: "Biblioteka o uplatama ima tri stanja. Prodavnica je drugi paket, i za svako stanje zna šta radi. Sada banka uvodi i osporenu uplatu, <code>disputed</code>. Autor biblioteke prodavnicu ne vidi i ne može da je popravi.",
    article: [
      ["Šta se tačno traži", `
        <p>Biblioteka treba da doda stanje <code>Disputed</code> u verziji 1.1, a da se nijedan program koji je koristi ne pokvari. Osporenu uplatu prodavnica <b>ne sme</b> da obradi kao običnu: ide na ručnu proveru.</p>`],
      ["Zašto ovo nije isto kao u jednom programu", `
        <p>U jednom programu je zaboravljena grana dobra vest: prevodilac pokaže svako mesto, i odmah se popravi. To je strana <a href="../match_exhaustive/index.html">Exhaustive match instead of wildcard</a>. Ovde onaj ko dodaje stanje i onaj ko mora da doda granu nisu ista osoba, a možda se i ne poznaju.</p>`],
      ["Kako je to provereno", `
        <p>Primeri prodavnice stoje u komentarima <code>///</code> iznad enuma. <code>cargo test --doc</code> ih prevodi kao zaseban paket, pa granica nije zamišljena: greška sa slike je prava greška.</p>`],
    ],
    frames(input) {
      const { list } = input, f = [{ n: 0, say: `Biblioteka u verziji 1.0 ima tri stanja uplate.` }, { n: 0, shop: true, say: `Prodavnica ima po jednu odluku za svako. Pisao ju je neko drugi, u svom paketu.` }];
      list.forEach((c, i) => f.push({ n: i + 1, cur: i, shop: true, on: c === "disputed" ? null : c, say: c === "disputed" ? `Banka javlja ${code(c)}. Verzija 1.0 to stanje nema, pa ni prodavnica nema šta da odluči.` : `${code(c)}: ${code(ACT[c])}.` }));
      f.push({ n: list.length, shop: true, next: true, fresh: true, say: `Verzija 1.1 dodaje ${code("Disputed")}. Za prodavnicu je to samo novija verzija iste biblioteke: ${code("cargo update")} je preuzme bez pitanja.` });
      f.push({ n: list.length, shop: true, next: true, full: true, answer: join(list.map((c) => ACT[c])), say: `Traže se dve stvari odjednom: da prodavnica i dalje radi, i da osporena uplata ode na ručnu proveru.` });
      return f;
    },
    draw(f, input) {
      return [...board(f, { arms: f.shop ? [...three(), ...(f.next ? [["Disputed: ?", "compare"]] : [])].map(([t, s], i) => [t, s ?? (f.on === CODES[i] ? "active" : "idle")]) : [] }), ...feed(input, f.n, (c) => (c === "disputed" && !f.full ? "?" : ACT[c]), f.cur)];
    },
  };

  // ---------- 1. bez oznake ----------
  const open = {
    id: "bez", tab: "1. Bez oznake", name: "Javni enum bez oznake", file: "open", title: "Mala nova verzija obori tuđi program", height: 340,
    lead: "Prodavnica je navela sva stanja, baš kako treba. Zbog toga se posle nove verzije više ne prevodi, a u njoj niko ništa nije menjao.",
    pro: "Ko nabraja, sazna za svako novo stanje pri prevođenju, sa tačnim redom", con: "Svako novo stanje je izmena koja kvari tuđ kod, i traži nov glavni broj verzije",
    article: [
      ["Čiji je kod na stranici", `
        <p>U fajlu je biblioteka, a kod prodavnice je u komentaru <code>///</code> iznad enuma. Uz njega piše <code>compile_fail,E0004</code>: test prolazi samo ako prevodilac javi baš tu grešku.</p>`],
      ["Šta vidi prodavnica", `
<pre><code>error[E0004]: non-exhaustive patterns: \`Status::Disputed\` not covered
  |     match status {
  |           ^^^^^^ pattern \`Status::Disputed\` not covered
note: \`Status\` defined here</code></pre>
        <p>Poruka je jasna. Nevolja je u tome <b>kada</b> stiže: posle <code>cargo update</code>, kod nekog ko je hteo samo ispravku greške. Još je gore ako prodavnicu koristi treći paket: njegov autor ne može da popravi nijedno od to dvoje.</p>`],
      ["Šta kaže Cargo", `
        <p>U uputstvu za brojeve verzija nova varijanta javnog enuma bez oznake stoji među izmenama koje traže nov <b>glavni</b> broj. Dakle, 2.0 umesto 1.1. Prodavnica tada ostaje na 1.0 dok neko ne sedne da pređe.</p>`],
      ["Kada je ovo ispravno", `
        <p>Kad je spisak zatvoren po prirodi stvari: smer levo ili desno, dan u nedelji, <code>Option</code>, <code>std::cmp::Ordering</code>. Tu nova varijanta neće stići, a grana <code>_</code> bi samo smetala. I unutar jednog programa, gde su oba kraja tvoja.</p>`],
    ],
    frames(input) {
      const { list } = input;
      return [
        { n: 0, hl: ["pub enum Status {", '///         Status::Refunded => "zatvori",'], build: ["prodavnica uz 1.0: prevodi se", "found"], say: `Tri stanja i tri grane, bez ${code("_")}. Uz verziju 1.0 se prodavnica prevodi.` },
        { n: 0, next: true, fresh: true, hl: ["    Disputed,"], build: ["biblioteka 1.1: prevodi se, i njeni testovi prolaze", "found"], say: `Biblioteka dodaje ${code("Disputed")}. Kod njenog autora je sve u redu, i verzija se objavi.` },
        { n: 0, next: true, bad: true, hl: ["///     match status {"], build: ["error[E0004]: `Status::Disputed` not covered", "compare"], say: `Prodavnica preuzme 1.1 i više se ne prevodi: za četvrto stanje nema granu.` },
        { n: list.length, next: true, bad: true, hl: ["/// ```compile_fail,E0004"], build: ["error[E0004]: `Status::Disputed` not covered", "compare"], say: `Nema programa, pa nema ni odluka. Stanu i uplate koje sa novim stanjem nemaju veze.` },
        { n: list.length, next: true, bad: true, end: true, answer: "E0004", hl: ["pub enum Status {"], build: ["ova izmena traži verziju 2.0, a ne 1.1", "compare"], say: `Prevodilac je uradio svoj posao, ali kod pogrešne osobe. Pošteno bi bilo objaviti 2.0, i tako za svako novo stanje.` },
      ];
    },
    draw(f, input) {
      const m = board(f, { arms: [...three(), ...(f.bad ? [["nema grane za Disputed", "compare"]] : [])] });
      return [...m, ...feed(input, f.n, () => "nije preveden")];
    },
  };

  // ---------- 2. sa oznakom ----------
  const marked = {
    id: "oznaka", tab: "2. Sa oznakom", name: "#[non_exhaustive]", file: "marked", title: "Grana za ono što još ne postoji", height: 340, best: true,
    lead: "Oznaka iznad enuma kaže drugim paketima: spisak nije konačan. Prevodilac od njih od prvog dana traži granu <code>_</code>, pa novo stanje ima gde da padne.",
    pro: "Novo stanje je mala verzija; prodavnica unapred odluči šta radi sa nepoznatim", con: "Prodavnica više ne sazna da je stanje dodato: ono tiho pada u _",
    article: [
      ["Šta oznaka menja", `
        <p>Jedno pravilo, i samo spolja: ni kad su navedene <b>sve</b> varijante, <code>match</code> nije potpun. Prodavnica koja uz 1.0 ima tri grane za tri stanja dobija E0004 odmah, dok još piše kod:</p>
<pre><code>error[E0004]: non-exhaustive patterns: \`_\` not covered
  = note: \`Status\` is marked as non-exhaustive, so a wildcard \`_\` is
          necessary to match exhaustively</code></pre>`],
      ["Šta ne menja", `
        <p>U svom paketu oznaka ne važi. Funkcija <code>title</code> u istom fajlu nabraja sva četiri stanja bez <code>_</code>, i kad se doda peto, prevodilac će i dalje pokazati baš nju. Dakle, autor biblioteke zadržava potpun <code>match</code>, a otvoren spisak vide samo drugi.</p>
        <p>I vrednosti se spolja i dalje slobodno prave: <code>Status::Paid</code> sme da napiše svako. Ni memorija nije drugačija, i to proverava test.</p>`],
      ["Šta napisati u _", `
        <p>To je jedina prava odluka koju oznaka traži od korisnika, i vredi je razmisliti. Dobra grana je oprezna: ručna provera, zadržavanje, zapis u dnevnik, greška pozivaocu. Loše su <code>_ => "šalji"</code>, jer nepoznato proglašava dobrim, i <code>_ => unreachable!()</code>, jer verzija 1.1 dokaže suprotno, i to usred rada.</p>`],
      ["Oznaka ide od početka", `
        <p>Dodavanje oznake enumu koji je već objavljen takođe kvari tuđ kod, jer <code>_</code> odjednom postaje obavezno. Uputstvo za Cargo i to vodi kao izmenu za nov glavni broj. Skidanje oznake kasnije ne traži da iko doda granu, ali ko ima <code>_</code> uz sva stanja dobije upozorenje da se do nje ne stiže.</p>`],
      ["U standardnoj biblioteci", `
        <p><code>std::io::ErrorKind</code> ima ovu oznaku, i zaista raste: Rust 1.83 je odjednom otvorio 16 novih varijanti, a 1.85 još dve, bez nove glavne verzije. Oznaku ima i <code>std::num::IntErrorKind</code>. Nad njim <code>match</code> sa svih pet varijanti iz Rusta 1.91 daje E0004; primer je u <code>lib.rs</code>.</p>`],
    ],
    frames(input) {
      const { list } = input, f = [
        { n: 0, hl: ["#[non_exhaustive]"], arms: 3, build: ["error[E0004]: `_` not covered", "compare"], say: `Oznaka stoji već u 1.0. Prodavnica je navela sva tri stanja, a prevodilac ipak traži još: ${code("_")}.` },
        { n: 0, hl: ['///         _ => "ručno",'], arms: 4, build: ["prodavnica uz 1.0: prevodi se", "found"], say: `Autor prodavnice mora da odluči odmah: šta sa stanjem koje još ne postoji? Bira oprezno, ${code("ručno")}.` },
        { n: 0, next: true, fresh: true, hl: ["    Disputed,", 'Status::Disputed => "osporeno",'], arms: 4, build: ["biblioteka 1.1: i title() je morala da dobije granu", "found"], say: `Stiže ${code("Disputed")}. Unutar biblioteke oznaka ne važi, pa je prevodilac tražio granu i u ${code("title")}.` },
        { n: 0, next: true, hl: ["#[non_exhaustive]"], arms: 4, build: ["prodavnica uz 1.1: prevodi se, bez ijedne izmene", "found"], say: `Prodavnica preuzme 1.1. Grana za ${code("Disputed")} je čeka od prvog dana.` },
      ];
      list.forEach((c, i) => f.push({ n: i + 1, cur: i, next: true, on: c, arms: 4, hl: [c === "disputed" ? '///         _ => "ručno",' : `///         Status::${NAME[c]} => "${ACT[c]}",`], build: f[3].build, say: c === "disputed" ? `${code(c)} nema svoju granu i pada u ${code("_")}: ${code("ručno")}. Baš to se tražilo.` : `${code(c)} ima svoju granu: ${code(ACT[c])}.` }));
      f.push({ n: list.length, next: true, arms: 4, end: true, answer: join(list.map((c) => ACT[c])), hl: ["pub enum Status {"], build: ["cena: niko nije javio prodavnici da postoji novo stanje", "compare"], say: `Sve odluke su tačne, i niko nije morao ništa da popravlja. Ali niko nije ni saznao: ako osporenim uplatama treba poseban postupak, moraće neko da pročita spisak izmena.` });
      return f;
    },
    draw(f, input) {
      const arms = [...three(), ...(f.arms === 4 ? [['_ => "ručno"', f.on === "disputed" || !f.next ? "active" : f.end ? "compare" : "found"]] : [])].map(([t, s], i) => [t, s ?? (f.on === CODES[i] ? "active" : "idle")]);
      return [...board(f, { arms }), ...feed(input, f.n, (c) => ACT[c], f.cur)];
    },
  };

  // ---------- 3. pitanje ----------
  const asked = {
    id: "pitanje", tab: "3. Metoda u biblioteci", name: "Metoda umesto tuđeg match-a", file: "asked", title: "Na pitanje odgovara onaj ko dodaje stanje", height: 340,
    lead: "Prodavnicu možda i ne zanima koje je stanje, nego samo <b>sme li roba da krene</b>. Ako to pita biblioteku, novo stanje dobija pravi odgovor istog dana kad i nastane.",
    pro: "Nema grane _ kod korisnika, a na odgovor za novo stanje prisili prevodilac, unutar biblioteke", con: "Biblioteka mora da pogodi pitanja; za odluke koje su samo tvoje, metode nema",
    article: [
      ["Ideja", `
        <p><code>ships</code> je običan potpun <code>match</code>, ali u paketu gde je enum. Tamo oznaka ne važi, pa novo stanje ne može da se doda dok neko ne kaže da li roba kreće. Odgovor daje onaj ko o osporenoj uplati zna najviše.</p>`],
      ["Šta se izgubi", `
        <p>Tri različite odluke, <code>čekaj</code>, <code>zatvori</code> i <code>ručno</code>, ovde su sve <code>zadrži</code>. Za više od toga treba još pitanja, ili <code>match</code> sa granom <code>_</code>. Biblioteka ne može da zna kako prodavnica obrađuje svoje porudžbine, niti treba.</p>`],
      ["Zajedno sa oznakom", `
        <p>Ovo nije zamena za oznaku, nego dodatak. Enum je i dalje javan, pa je <code>#[non_exhaustive]</code> ostao iznad njega. Metoda samo smanji broj mesta gde je korisniku <code>match</code> uopšte potreban.</p>`],
      ["Gde se sreće", `
        <p>U paketu <code>http</code> tip <code>StatusCode</code> nema enum koji se nabraja, nego metode <code>is_success</code>, <code>is_client_error</code> i <code>is_server_error</code>. Za većinu programa je to tačno ono što ih zanima, a nov kod odgovora ne kvari ništa.</p>`],
    ],
    frames(input) {
      const { list } = input, f = [
        { n: 0, hl: ['///     if status.ships() { "šalji" } else { "zadrži" }'], ans: 3, build: ["prodavnica uz 1.0: prevodi se", "found"], say: `Prodavnica ne nabraja ništa. Pita ${code("ships()")}, a odgovor za svako stanje stoji u biblioteci.` },
        { n: 0, next: true, fresh: true, hl: ["match self {", "    Disputed,"], ans: 3, build: ["biblioteka 1.1: E0004 u ships(), dok se ne odluči", "compare"], say: `Dodaje se ${code("Disputed")}. Greška sada stigne pravoj osobi: ${code("ships")} nema odgovor, i biblioteka ne može da se objavi.` },
        { n: 0, next: true, hl: ["Status::Disputed => false,"], ans: 4, fresh: true, build: ["biblioteka 1.1: prevodi se", "found"], say: `Autor odlučuje: ${code("false")}, jer banka još može da vrati novac.` },
        { n: 0, next: true, hl: ["pub fn ships(self) -> bool {"], ans: 4, build: ["prodavnica uz 1.1: prevodi se, bez ijedne izmene", "found"], say: `Prodavnica preuzme 1.1 i odmah ima odgovor i za novo stanje.` },
      ];
      list.forEach((c, i) => f.push({ n: i + 1, cur: i, next: true, on: c, ans: 4, hl: [c === "paid" ? "Status::Paid => true," : c === "disputed" ? "Status::Disputed => false," : "Status::Pending | Status::Refunded => false,"], build: f[3].build, say: `${code(c)}: ${code(`ships() = ${c === "paid"}`)}, dakle ${code(ships(c))}.` }));
      f.push({ n: list.length, next: true, ans: 4, end: true, answer: join(list.map(ships)), hl: ["pub fn ships(self) -> bool {"], build: ["izgubljeno: čekaj, zatvori i ručno su isto, zadrži", "compare"], say: `Nijedna osporena porudžbina ne kreće. Ali prodavnica više ne razlikuje šta se čeka, a šta treba ručno proveriti.` });
      return f;
    },
    draw(f, input) {
      const m = board(f, { links: false }), arms = [["ships() je true", "šalji"], ["ships() je false", "zadrži"]];
      arms.forEach(([t, a], i) => m.push(mark.cell(`a${i}`, R, ry(i) + 20 + i * 20, RW, 32, `${t}: "${a}"`, { size: 14, state: f.on && ships(f.on) === a ? "active" : "idle" })));
      CODES.slice(0, f.next ? 4 : 3).forEach((c, i) => {
        const known = i < f.ans;
        m.push(mark.cell(`q${i}`, L + LW + 8, ry(i), 64, 32, known ? String(c === "paid") : "?", { size: 14, state: !known ? "compare" : f.on === c ? "active" : i === 3 && f.fresh ? "active" : "seen" }));
        if (known) m.push(mark.link(`w${i}`, L + LW + 75, ry(i) + 16, R - 3, c === "paid" ? ry(0) + 36 : ry(1) + 50 + i * 3, { arrow: true, state: f.on === c ? "active" : "idle" }));
      });
      return [...m, ...feed(input, f.n, ships, f.cur)];
    },
  };

  const compare = {
    verdictTitle: "Izabrano: #[non_exhaustive], od prve verzije",
    verdict: () => `<p>Za javan enum koji će rasti, to je jedino od tri rešenja koje čuva i tuđ kod i pravo korisnika da za svako stanje odluči po svom. Bez oznake svako novo stanje obori prodavnicu; metoda je bolja kad pitanje ima isti odgovor za sve korisnike, ali ne pokriva odluke koje su samo njihove.</p>
      <ul><li><b>Gde izabrano gubi:</b> korisnik ne sazna za novo stanje. Bez oznake bi mu prevodilac pokazao tačan red. Delimičan izlaz je pravilo iz clippy-ja; slika je u tabu „Dublje“.</li>
      <li><b>I gde još:</b> granu <code>_</code> piše i onaj kome ne treba, a ona se ne može isprobati: stanje koje ne postoji ne može ni da se pošalje u test.</li>
      <li><b>Unutar jednog programa oznaka ne radi ništa.</b> Ako enum koristiš samo ti, ostavi potpun <code>match</code> i neka prevodilac pokaže sva mesta.</li>
      <li><b>Zatvoren spisak je ne treba.</b> Kad varijanti po prirodi stvari ne može biti više, oznaka samo dodaje nepotrebnu granu.</li>
      <li><b>Brzina nije merena.</b> Oznaka postoji samo pri prevođenju; veličina enuma je ista.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>bez oznake</th><th>sa oznakom</th><th>metoda</th></tr></thead><tbody>
        <tr><td>novo stanje</td><td>verzija 2.0</td><td>verzija 1.1</td><td>verzija 1.1, i odgovor unutra</td></tr>
        <tr><td>korisnik mora da sazna za njega</td><td>greška pri prevođenju</td><td>samo ako uključi pravilo iz clippy-ja</td><td>ne mora</td></tr>
        <tr><td>stanje se briše</td><td>verzija 2.0</td><td>verzija 2.0</td><td>verzija 2.0</td></tr>
        <tr><td>postojeće stanje dobija novo polje</td><td>verzija 2.0</td><td>verzija 2.0, osim ako je i varijanta označena</td><td>verzija 2.0, isto pravilo</td></tr>
        <tr><td>samo jedan korisnik ima posebnu odluku</td><td>nova grana kod njega</td><td>nova grana kod njega</td><td>njemu ipak treba <code>match</code></td></tr></tbody></table>`],
      ["Greška iz spoljnog sveta nije nova varijanta", `
        <p><code>_</code> u prodavnici hvata stanje koje <b>biblioteka</b> zna, a prodavnica ne. Oznaku koju ni biblioteka ne zna odbija <code>parse</code>, sa <code>None</code>. Kad bi i to upadalo u <code>_</code>, pogrešno otkucana reč bi izgledala kao novo stanje.</p>`],
      ["Tiha izmena, iako se sve prevodi", `
        <p>Pretpostavimo da je 1.0 osporene uplate javljala kao <code>Pending</code>. Od 1.1 one stižu kao <code>Disputed</code> i kod korisnika prelaze iz grane <code>Pending</code> u granu <code>_</code>. Broj verzije je u redu, a ponašanje drugačije. Zato novo stanje ide u spisak izmena, sa rečenicom o tome šta je bilo ranije.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Varijanta <code>Other(String)</code>.</b> Čuva tekst koji biblioteka ne zna, ali sama ne pomaže: i uz nju bi svaka nova varijanta bez oznake pokvarila tuđ potpun <code>match</code>.</li>
        <li><b>Skrivena varijanta <code>__Nonexhaustive</code></b> sa <code>#[doc(hidden)]</code>. Starija zamena za oznaku, iz vremena kad ona nije postojala.</li>
        <li><b>Struktura sa privatnim poljima.</b> Umesto enuma tip bez javnog spiska i konstante, kao <code>http::StatusCode</code>. Najviše slobode za biblioteku, a <code>match</code> kod korisnika je siromašniji.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const PLACES = [["na enumu", "match traži granu _", "E0004"], ["na varijanti", "obrazac traži .., a spolja se ne pravi", "E0638, E0639"], ["na strukturi", "isto: .. u obrascu, bez Tip { … } spolja", "E0638, E0639"]];
  const places = {
    label: "Tri mesta za oznaku, i šta svako otvara", height: 230,
    frames: () => [
      { k: 0, say: "Iznad enuma: može da stigne nova <b>varijanta</b>. Vrednosti se spolja prave kao i pre." },
      { k: 1, say: "Iznad jedne varijante, <code>Failed { code }</code>: može da stigne novo <b>polje</b>. Zato obrazac mora da ima <code>..</code>, a spolja se varijanta ne može napisati, jer bi joj sutra falilo polje." },
      { k: 2, say: "Iznad strukture: isto kao kod varijante. Korisnik je pravi preko funkcije ili <code>Default</code>, pa menja polja." },
      { k: 3, say: "Oznake su nezavisne. Enum može da ima zatvoren spisak varijanti, a jednu od njih otvorenu za nova polja. U svom paketu ne važi nijedna." },
    ],
    draw({ k }) {
      const m = [label("h0", 16, 22, "oznaka"), label("h1", 180, 22, "šta važi za druge pakete"), label("h2", 584, 22, "greška")];
      PLACES.slice(0, Math.min(k, 2) + 1).forEach((r, i) => { const on = i === k; [[16, 150], [180, 390], [584, 160]].forEach(([x, w], j) => m.push(mark.cell(`c${i}${j}`, x, 34 + i * 46, w, 36, r[j], { size: 14, state: on ? (j === 2 ? "compare" : "active") : "seen" }))); });
      if (k === 3) m.push(mark.cell("in", 16, 180, 728, 36, "u svom paketu: nijedno od ovoga", { size: 14, state: "found" }));
      return m;
    },
  };
  const lint = {
    label: "Kako korisnik ipak može da sazna", height: 270,
    frames: () => [
      { k: 0, say: "Prodavnica nabraja tri stanja koja zna, i ima <code>_</code>. Iznad funkcije uključuje pravilo <code>clippy::wildcard_enum_match_arm</code>, koje je inače isključeno." },
      { k: 1, say: "Uz 1.0 je tiho. Grana <code>_</code> ne pokriva nijedno <b>poznato</b> stanje, pa pravilo nema šta da kaže." },
      { k: 2, say: "Posle prelaska na 1.1 program se i dalje prevodi i radi. Ali clippy sada javlja da <code>_</code> hvata poznato stanje, i kaže koje: <code>Status::Disputed | _</code>." },
      { k: 3, say: "Neko pogleda i odluči: doda granu, ili prihvati predlog i time zapiše da je <code>ručno</code> namera. Opet je tiho, do sledećeg stanja." },
    ],
    draw({ k }) {
      const A = { x: 16, y: 34, w: 340, h: 54 }, B = { x: 404, y: 34, w: 340, h: 54 }, C = { x: 16, y: 126, w: 728, h: 54 };
      const msg = [["#[warn(clippy::wildcard_enum_match_arm)]", "iznad funkcije sa match", "active"], ["cargo clippy: bez primedbe", "_ pokriva samo buduća stanja", "found"], ["wildcard matches known variants", "help: try: `Status::Disputed | _`", "compare"], ["cargo clippy: bez primedbe", "odluka o Disputed je zapisana", "found"]][k];
      return [label("l0", 16, 22, "biblioteka"), label("l1", 404, 22, "prodavnica"),
        ...box("a", A, k < 2 ? "verzija 1.0" : "verzija 1.1", { lines: [k < 2 ? "Paid, Pending, Refunded" : "Paid, Pending, Refunded, Disputed"], state: k === 2 ? "active" : "idle" }),
        ...box("b", B, k === 3 ? "tri grane, Disputed | _" : "tri grane i _", { lines: [k === 3 ? "jedan red izmenjen" : "ista kao prvog dana"], state: k === 3 ? "active" : "idle" }),
        ...wire("w", A, B, { state: k === 2 ? "active" : "idle" }), ...box("c", C, msg[0], { lines: [msg[1]], size: 15, state: msg[2] }),
        mark.cell("p", 16, 212, 728, 36, k === 2 ? "cargo build i dalje prolazi: ovo je upozorenje, a ne kvar" : "cargo build prolazi", { size: 14, state: "seen" })];
    },
  };

  LC.start({
    title: "#[non_exhaustive]", group: "Enums and matching", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Javni enum koji će rasti: drugi paketi moraju da imaju granu _, pa nova varijanta ne kvari tuđ kod. Cena je što za nju niko ne sazna.",
    input: {
      fields: [{ id: "codes", label: "oznake iz banke", size: 44 }],
      presets: [
        { label: "Osporena uplata", values: { codes: "paid, disputed, pending, refunded" } },
        { label: "Bez novog stanja", values: { codes: "paid, pending, paid" } },
        { label: "Samo osporene", values: { codes: "disputed, disputed" } },
        { label: "Pet uplata", values: { codes: "pending, paid, disputed, paid, refunded" } },
      ],
      parse({ codes }) {
        const list = codes.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean), bad = list.find((c) => !CODES.includes(c));
        if (bad) throw new Error(`„${bad}“: oznaka je ${CODES.join(", ")}.`);
        if (!list.length || list.length > 5) throw new Error("Za prikaz: od jedne do pet oznaka, odvojenih zarezom.");
        return { list };
      },
      random: (rnd) => ({ list: Array.from({ length: 1 + Math.floor(rnd() * 5) }, () => CODES[Math.floor(rnd() * 4)]) }),
      // Bez oznake se prodavnica ne prevodi. Metoda razlikuje samo „kreće“ i „ne kreće“.
      valid({ list }, got, scene) {
        if (scene.id === "bez") return got === "E0004";
        const each = got.split(", ");
        return each.length === list.length && list.every((c, i) => (scene.id === "pitanje" ? each[i] === (c === "paid" ? "šalji" : "zadrži") : each[i] === { paid: "šalji", pending: "čekaj", refunded: "zatvori" }[c] || (c === "disputed" && each[i] === "ručno")));
      },
    },
    scenes: [task, open, marked, asked],
    compare,
    deep: {
      title: "#[non_exhaustive], dublje",
      figures: { "Struktura": places, "Rešenje": lint },
      article: [
        ["Problem", `
          <p>Potpun <code>match</code> je obećanje u oba smera. Korisnik obećava da je mislio na sve, a biblioteka, i ne znajući, da se „sve“ neće promeniti. Prvi put kad se promeni, plaća onaj ko je bio pažljiv: ko je imao <code>_</code>, ništa nije ni primetio.</p>`],
        ["Rešenje", `
          <p>Biblioteka unapred kaže da spisak nije konačan, i prevodilac to prenese svakom korisniku dok piše kod, a ne godinu dana kasnije. Slika pokazuje i kako se vraća deo onoga što se time gubi: pravilo iz clippy-ja javlja kad <code>_</code> počne da hvata poznato stanje. Probano sa clippy 1.91, u dva odvojena paketa. U samom prevodiocu postoji i pravilo <code>non_exhaustive_omitted_patterns</code>, ali u 1.91 još nije stabilno.</p>`],
        ["Analogija", `
          <p>Obrazac sa poljem „ostalo, navesti šta“. Dok ga nema, svaka nova mogućnost traži da se štampaju novi obrasci i povuku stari. Sa njim stari obrasci važe i dalje. Ali na šalteru mora unapred da se zna šta se radi sa onim što piše pod „ostalo“, i neko mora povremeno da pogleda šta se tamo skuplja.</p>`],
        ["Struktura", `
          <ul><li><b>Enum sa oznakom</b>: u paketu koji ga objavljuje.</li>
          <li><b>Granica paketa</b>: jedino mesto gde oznaka nešto znači. Modul nije granica, a paket jeste, i kad su oba u istom <code>workspace</code>-u.</li>
          <li><b>Grana <code>_</code></b>: kod korisnika, sa opreznom odlukom.</li>
          <li><b>Potpun <code>match</code> unutra</b>: kod autora, da nova varijanta ne bude zaboravljena.</li></ul>
          <p>Na slici su ostala dva mesta gde oznaka može da stoji. Struktura je opisana na strani <a href="../options_default/index.html">Options struct with Default</a>.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Enum je javan, a paket koriste i drugi.</li>
          <li>Očekuješ nove varijante: greške, vrste događaja, stanja iz tuđeg sistema.</li>
          <li>Za nepoznatu varijantu postoji razumna oprezna odluka.</li></ul>
          <p>Ne primenjuje se na zatvorene spiskove, na enume unutar jednog programa, niti tamo gde bi prećutana nova varijanta bila opasna. Tada je bolje da se tuđ program ne prevede, i da verzija bude 2.0.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Pre prvog objavljivanja prođi kroz javne enume, i za svaki se pitaj: hoće li ih za godinu dana biti više?</li>
          <li>Ako hoće, stavi oznaku odmah. Kasnije je i ona izmena koja kvari tuđ kod.</li>
          <li>U opisu enuma napiši šta savetuješ da stoji u <code>_</code>.</li>
          <li>Primer korisnika napiši kao doktest. On se prevodi kao drugi paket, pa jedini od tvojih testova vidi oznaku.</li>
          <li>Za pitanja koja postavljaju skoro svi dodaj metodu.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> nova varijanta ne traži nov glavni broj verzije, ni posao kod korisnika.</li>
          <li><b>Za:</b> odluka o nepoznatom donosi se mirno, dok se kod piše.</li>
          <li><b>Za:</b> autor biblioteke zadržava potpun <code>match</code>.</li>
          <li><b>Protiv:</b> korisnik gubi najbolju osobinu enuma, da ga prevodilac odvede na svako mesto.</li>
          <li><b>Protiv:</b> grana <code>_</code> ne može da se pokrije testom dok nova varijanta ne stigne.</li>
          <li><b>Protiv:</b> mora da se predvidi na početku; naknadno košta isto što i ono od čega štiti.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../match_exhaustive/index.html"><b>Exhaustive match instead of wildcard</b></a>: suprotan savet, za enum unutar jednog programa.</li>
          <li><a href="../error_enum/index.html"><b>Error enum instead of String errors</b></a>: najčešći enum koji raste.</li>
          <li><a href="../options_default/index.html"><b>Options struct with Default</b></a>: ista oznaka na strukturi.</li>
          <li><a href="../sealed_trait/index.html"><b>Sealed trait instead of open trait</b></a>: isto pitanje kod traita, šta sme da se doda a da se tuđ kod ne pokvari.</li>
          <li><a href="../dyn_compatible/index.html"><b>Dyn-compatible trait</b></a>: još jedna izmena koja pukne tek kod korisnika.</li><li><a href="../private_fields/index.html"><b>Private fields for invariants</b></a>: <code>#[non_exhaustive]</code> brani pravljenje, a privatno polje i upis.</li><li><a href="../error_kind/index.html"><b>Opaque error with kind()</b></a>: šta kad se ne doda nova varijanta, nego se promeni tip u postojećoj; tu oznaka ne pomaže.</li><li><a href="../public_api/index.html"><b>Re-export the public API</b></a>: šta još biblioteka obeća a da to ne primeti: raspored svojih fajlova.</li><li><a href="../additive_features/index.html"><b>Additive features</b></a>: novo polje ili varijanta pod feature-om je lom, osim ako je tip ovako označen.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/reference/attributes/type_system.html#the-non_exhaustive-attribute" target="_blank" rel="noopener">The non_exhaustive attribute</a> u referenci jezika, <a href="https://doc.rust-lang.org/cargo/reference/semver.html#enum-variant-new" target="_blank" rel="noopener">nova varijanta</a> i <a href="https://doc.rust-lang.org/cargo/reference/semver.html#attr-adding-non-exhaustive" target="_blank" rel="noopener">naknadna oznaka</a> u uputstvu za Cargo, <a href="https://doc.rust-lang.org/std/io/enum.ErrorKind.html" target="_blank" rel="noopener">io::ErrorKind</a>, <a href="https://doc.rust-lang.org/error_codes/E0004.html" target="_blank" rel="noopener">E0004</a> i <a href="https://rust-lang.github.io/rust-clippy/master/index.html#wildcard_enum_match_arm" target="_blank" rel="noopener">wildcard_enum_match_arm</a>.</p>`],
      ],
    },
  });
})();
