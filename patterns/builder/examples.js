// Builder: UML osnovnog primera i tri cela programa. Oblik je opisan u scripts/dev/OBRASCI.md („Primeri i UML“).
LC.examples({
  uml: {
    file: "builder",
    rows: [["RequestBuilder", "Request"], [null, "BuildError"]],
    classes: {
      RequestBuilder: { kind: "struct", role: "Builder", fields: ["url: String", "method: String", "timeout: u32", "retries: u32", "body: Option<String>"], methods: ["method(m: &str): Self", "timeout(seconds: u32): Self", "retries(count: u32): Self", "body(body: &str): Self", "build(): Result"] },
      Request: { kind: "struct", role: "Product", fields: ["url: String", "method: String", "timeout: u32", "retries: u32", "body: Option<String>"], methods: ["builder(url: &str)", "describe(): String"] },
      BuildError: { kind: "enum", fields: ["ZeroTimeout", "BodyWithGet"] },
    },
    relations: [["RequestBuilder", "creates", "Request"], ["RequestBuilder", "creates", "BuildError"]],
    note: "Dve strukture imaju ista polja, a razlikuju se po metodama: graditelj ima korake koji vraćaju <code>Self</code>, a proizvod nijednu metodu koja ga menja. Uloge <i>Director</i> i trait za više graditelja ovde ne postoje; vide se u primeru „Jedan red, dva izlaza“.",
    sequence: {
      actors: ["klijent", "RequestBuilder", "Request"],
      messages: [
        ["klijent", "Request", "Request::builder(url)"], ["Request", "klijent", "RequestBuilder", "back"],
        ["klijent", "RequestBuilder", "method(\"POST\")"], ["RequestBuilder", "klijent", "Self", "back"],
        ["klijent", "RequestBuilder", "timeout(30)"], ["RequestBuilder", "klijent", "Self", "back"],
        ["klijent", "RequestBuilder", "build()"], ["RequestBuilder", "klijent", "Ok(Request)", "back"],
      ],
    },
    sequenceNote: "Svaki korak pojede graditelja i vrati ga, pa se pozivi nadovezuju tačkama. Pun zahtev postoji tek posle <code>build()</code>: do tada nema objekta koji bi neko mogao da pošalje napola podešenog.",
  },
  list: [
    {
      file: "search_query", title: "Upit iz pretrage", height: 330,
      lead: "Obrazac za pretragu ima dva polja i oba mogu da ostanu prazna. Upit zato ima četiri oblika, a sa svakim novim poljem duplo više.",
      nodes: {
        form: { at: [16, 40, 180, 80], title: "search", lines: ["grad: prazno", "promet: prazno"] },
        tests: { at: [270, 20, 220, 90], title: "tests", lines: ["prazno"] },
        args: { at: [270, 150, 220, 90], title: "args", lines: ["prazno"] },
        limit: { at: [560, 85, 170, 60], title: "limit", lines: ["20"] },
        sql: { at: [30, 266, 700, 44], title: "SELECT * FROM kupci LIMIT 20" },
      },
      wires: { a: { from: "form", to: "tests" }, b: { from: "form", to: "args" } },
      steps: [
        { say: "Graditelj čuva delove odvojeno: uslove, vrednosti i ograničenje. Klijent odmah upisuje <code>limit</code>, iako on u tekstu dolazi poslednji. Redosled poziva i redosled u upitu su dve stvari.", hl: ["Query::from(\"kupci\")", "query.limit(20)"], on: ["limit"], hide: ["sql"] },
        { say: "Oba polja su prazna, pa <code>filter</code> nije pozvan. Reč <code>WHERE</code> se dodaje tek u <code>build</code>, jer se tek tu zna da li ijedan uslov postoji.", hl: ["search(None, None)", "if !self.tests.is_empty()", "if let Some(rows)"], out: ["SELECT * FROM kupci LIMIT 20  []"], show: ["sql"], ok: ["sql"], old: ["limit"] },
        { say: "Popunjena su oba polja. Prvi uslov: vrednost ide u <code>args</code>, a u tekst samo njen broj.", hl: ["search(Some(\"Niš\"), Some(\"500\"))", "query.filter(\"grad =\", city)", "self.args.push"], on: ["form", "a", "b", "tests", "args"], hide: ["sql"], set: { form: { lines: ["grad: Niš", "promet: 500"] }, tests: { lines: ["grad = $1"] }, args: { lines: ["Niš"] } } },
        { say: "Drugi uslov dobija <code>$2</code>, jer su sada dve vrednosti. <code>AND</code> dolazi između njih tek pri spajanju, pa nema viška na početku ni na kraju.", hl: ["query.filter(\"promet >\", min)", "self.tests.join(\" AND \")"], out: ["SELECT * FROM kupci WHERE grad = $1 AND promet > $2 LIMIT 20  [\"Niš\", \"500\"]"], show: ["sql"], ok: ["sql"], on: ["tests", "args"], set: { tests: { lines: ["grad = $1", "promet > $2"] }, args: { lines: ["Niš", "500"] }, sql: { title: "SELECT * FROM kupci WHERE grad = $1 AND promet > $2 LIMIT 20" } } },
        { say: "Sada je popunjen samo promet, i on je <code>$1</code>. Broj nije vezan za polje nego se računa, pa preskočen uslov ne ostavlja rupu.", hl: ["search(None, Some(\"500\"))", "self.args.len()"], out: ["SELECT * FROM kupci WHERE promet > $1 LIMIT 20  [\"500\"]"], ok: ["sql"], on: ["tests"], set: { form: { lines: ["grad: prazno", "promet: 500"] }, tests: { lines: ["promet > $1"] }, args: { lines: ["500"] }, sql: { title: "SELECT * FROM kupci WHERE promet > $1 LIMIT 20" } } },
        { say: "Neko je u polje upisao deo SQL-a. U tekst upita to ne ulazi; baza traži grad koji se <b>zove</b> <code>' OR 1=1</code>. Tip <code>&amp;'static str</code> još i ne dozvoljava da se tekst sa spolja preda kao ime kolone.", hl: ["search(Some(\"' OR 1=1\"), None)", "test: &'static str"], out: ["SELECT * FROM kupci WHERE grad = $1 LIMIT 20  [\"' OR 1=1\"]"], bad: ["form"], ok: ["sql"], on: ["args"], set: { form: { lines: ["grad: ' OR 1=1", "promet: prazno"] }, tests: { lines: ["grad = $1"] }, args: { lines: ["' OR 1=1"] }, sql: { title: "SELECT * FROM kupci WHERE grad = $1 LIMIT 20" } } },
      ],
      uml: {
        rows: [["search", "Query"]],
        classes: {
          search: { kind: "fn", role: "Client" },
          Query: { kind: "struct", role: "Builder", fields: ["table: &str", "tests: Vec<String>", "args: Vec<String>", "limit: Option<u32>"], methods: ["from(table: &str): Query", "filter(test: &str, value: &str): &mut Self", "limit(rows: u32): &mut Self", "build(): (String, Vec<String>)"] },
        },
        relations: [["search", "uses", "Query"]],
        note: "Uloga <i>Product</i> nema svoju klasu: proizvod je običan par, tekst i vrednosti. Koraci vraćaju <code>&amp;mut Self</code>, a ne <code>Self</code> kao u osnovnom primeru, pa graditelj ostaje u promenljivoj i može da se dopuni unutar <code>if</code>.",
      },
      article: [
        ["Problem", "<p>Lepljenje teksta sa <code>if</code> granama prvo dobije višak reči <code>AND</code>, zatim pogrešan broj parametra, i na kraju neko zalepi i samu vrednost. Sve tri greške nestaju kad se delovi čuvaju odvojeno i spoje jednom.</p>"],
        ["&mut self ili self", "<p>Graditelj koji uzima <code>self</code> lepo izgleda u jednom nizu poziva, ali u <code>if</code> grani traži <code>query = query.filter(..)</code>. Kad su koraci uslovni, <code>&amp;mut self</code> je prirodniji. Cena je da <code>build(&amp;self)</code> mora da kopira vrednosti.</p>"],
        ["Zamka", "<p>Upit bez ijednog uslova vraća sve redove. Ovde to ublažava <code>LIMIT</code>, a kod brisanja bi isti oblik obrisao celu tabelu. Graditelj za <code>DELETE</code> zato u <code>build</code> treba da odbije prazan spisak uslova.</p>"],
        ["U stvarnom kodu", "<p><code>std::process::Command</code> je graditelj istog oblika: <code>arg</code> i <code>env</code> vraćaju <code>&amp;mut Command</code>, pa se argumenti dodaju u petlji ili pod uslovom.</p>"],
      ],
    },
    {
      file: "letter_steps", title: "Obavezan primalac", height: 270,
      lead: "Pismo bez primaoca ne sme da se pošalje. Umesto provere u build, ovde poziv send za takvo pismo ne postoji, pa se greška vidi pri prevođenju.",
      nodes: {
        no: { at: [40, 50, 250, 110], title: "Letter<NoAddress>", lines: ["to: NoAddress", "copies: 0", "send: ne postoji"] },
        yes: { at: [470, 50, 250, 110], title: "Letter<Address>", lines: ["to: ana", "copies: 1", "send: postoji"], hidden: true },
        note: { at: [380, 220], text: "tema: Račun" },
      },
      wires: { a: { from: "no", to: "yes", label: "to(..)" } },
      steps: [
        { say: "Funkcija <code>letter</code> vraća tip <code>Letter&lt;NoAddress&gt;</code>. Ono što nedostaje nije prazan <code>Option</code> nego piše u samom tipu.", hl: ["fn letter(subject: &str)", "to: NoAddress,"], on: ["no"] },
        { say: "Kopija ne zavisi od primaoca, pa je korak napisan jednom, za svako <code>T</code>. Vraća isti tip.", hl: ["impl<T> Letter<T>", "fn copy_to(mut self", "let draft"], on: ["no"], set: { no: { lines: ["to: NoAddress", "copies: 1", "send: ne postoji"] } } },
        { say: "Šta bi bilo sa <code>send()</code> ovde? Metoda je u bloku <code>impl Letter&lt;Address&gt;</code>, a ovo je drugi tip. Prevodilac javlja E0599, i takav program se ne može ni pokrenuti.", hl: ["impl Letter<Address>", "greška E0599"], bad: ["no"], set: { note: { text: "draft.send() se ne prevodi" } } },
        { say: "<code>to</code> uzima jedno pismo i vraća <b>drugi tip</b>. Staro više ne postoji, jer je <code>self</code> potrošen, pa drugi primalac ne može da se upiše preko prvog.", hl: ["fn to(self, address: &str) -> Letter<Address>", "let ready"], show: ["yes"], on: ["yes", "a"], dim: ["no"], set: { note: { text: "tema i kopije su preseljene" } } },
        { say: "Sada <code>send</code> postoji. U njemu nema provere adrese ni <code>unwrap</code>-a: <code>self.to.0</code> je običan tekst, koji sigurno postoji.", hl: ["fn send(self)", "self.to.0", "ready.send()"], out: ["Račun -> ana, primalaca: 2"], ok: ["yes"], dim: ["no", "a"], set: { note: { text: "poslato: ana i arhiva" } } },
        { say: "Bez kopije, sve u jednom nizu. Klijent za tipove ni ne mora da zna; oni se vide tek kad preskoči korak.", hl: ["letter(\"Podsetnik\")"], out: ["Podsetnik -> marko, primalaca: 1"], ok: ["yes"], old: ["no", "a"], set: { no: { lines: ["to: NoAddress", "copies: 0", "send: ne postoji"] }, yes: { lines: ["to: marko", "copies: 0", "send: postoji"] }, note: { text: "tema: Podsetnik" } } },
      ],
      uml: {
        rows: [["letter", "Letter"], ["NoAddress", "Address"]],
        classes: {
          letter: { kind: "fn", role: "Client" },
          Letter: { kind: "struct", title: "Letter<T>", role: "Builder", fields: ["to: T", "subject: String", "copies: Vec<String>"], methods: ["copy_to(address: &str): Self", "to(address: &str): Letter<Address>", "send(): String"] },
          NoAddress: { kind: "struct", role: "stanje" }, Address: { kind: "struct", role: "stanje", fields: ["0: String"] },
        },
        relations: [["letter", "creates", "Letter"], ["Letter", "owns", "NoAddress", "T"], ["Letter", "owns", "Address", "T"]],
        note: "UML ne ume da kaže najvažnije: <code>to</code> postoji samo dok je <code>T</code> jednako <code>NoAddress</code>, a <code>send</code> samo kad je <code>Address</code>. Na dijagramu su sve metode u istoj kutiji, a u kodu su u tri odvojena <code>impl</code> bloka.",
      },
      article: [
        ["Problem", "<p>Obično <code>build</code> vraća <code>Result</code>, i klijent mora da obradi grešku koja, kad je kod dobro napisan, nikad ne nastaje. Ako obavezno polje uvek dolazi iz koda, a ne od korisnika, bolje je da prevodilac proveri da je korak pozvan.</p>"],
        ["Kada ne", "<p>Dva obavezna polja već traže dva parametra, <code>Letter&lt;T, S&gt;</code>, i poruke prevodioca postaju teške za čitanje. Najjednostavnije je da obavezna polja budu argumenti početne funkcije: <code>letter(\"ana\", \"Račun\")</code>. Stanje u tipu vredi kad se obavezan podatak sazna <b>kasnije</b> od ostalih.</p>"],
        ["Zamka", "<p>Kad se adresa bira u <code>if</code> grani, dve grane daju dva različita tipa i ne mogu u istu promenljivu. Tada obe grane moraju da pozovu <code>to</code>, ili se obrazac ne isplati.</p>"],
        ["Dalje", "<p>Ista ideja bez graditelja, za tok rada sa više stanja: <a href=\"../../rust_patterns/typestate/index.html\">Typestate</a>.</p>"],
      ],
    },
    {
      file: "receipt_director", title: "Jedan red, dva izlaza", height: 320,
      lead: "Kasa iz iste porudžbine treba da napravi tekst za štampač i iznos poreza. Prolazak kroz stavke je napisan jednom, a šta nastaje odlučuje graditelj.",
      nodes: {
        dir: { at: [16, 110, 180, 90], title: "describe_order", lines: ["sum: 0"] },
        text: { at: [420, 24, 310, 110], title: "Printed", lines: ["prazno"] },
        tax: { at: [420, 180, 310, 80], title: "Tax", lines: ["amount: 0"] },
        step: { at: [300, 296], text: "još nijedan korak" },
      },
      wires: { a: { from: "dir", to: "text" }, b: { from: "dir", to: "tax" } },
      steps: [
        { say: "Direktor dobija <code>&amp;mut dyn ReceiptBuilder</code>. Zna redosled stavki i kako se sabira, a da li nastaje tekst ili broj, ne zna.", hl: ["fn describe_order(builder: &mut dyn", "describe_order(&mut printed)"], on: ["dir", "text", "a"], dim: ["tax", "b"] },
        { say: "Prva stavka. <code>Printed</code> od nje pravi red poravnat u kolone. Stopa mu ne treba.", hl: ["builder.item(name, price, rate)", "{name:<6}{price:>5}"], on: ["a", "text"], dim: ["tax", "b"], set: { dir: { lines: ["sum: 110"] }, text: { lines: ["hleb    110"] }, step: { text: "item(\"hleb\", 110, 10)" } } },
        { say: "Druga stavka, pa zbir. Zbir računa direktor, jer je isti za svaki izlaz.", hl: ["sum += price;", "builder.total(sum)"], on: ["a"], ok: ["text"], dim: ["tax", "b"], set: { dir: { lines: ["sum: 350"] }, text: { lines: ["hleb    110", "čaj     240", "ukupno  350"] }, step: { text: "item(\"čaj\", 240, 20), total(350)" } } },
        { say: "<code>finish</code> daje tekst. Metoda namerno <b>nije</b> u trait-u: ovde vraća <code>String</code>, a kod poreza <code>u32</code>, i zajednički potpis bi morao da izmisli zajednički tip.", hl: ["fn finish(self) -> String", "printed.finish()"], out: ["hleb    110", "čaj     240", "ukupno  350"], ok: ["text"], dim: ["tax", "b"], set: { step: { text: "finish() daje String" } } },
        { say: "Isti direktor, drugi graditelj. Porez je već u ceni, pa je od 110 sa stopom 10 udeo 110 · 10 / 110 = 10.", hl: ["describe_order(&mut tax)", "self.amount += price * rate"], on: ["dir", "b", "tax"], old: ["text"], dim: ["a"], set: { dir: { lines: ["sum: 110"] }, tax: { lines: ["amount: 10"] }, step: { text: "item(\"hleb\", 110, 10)" } } },
        { say: "Od 240 sa stopom 20 udeo je 40, ukupno 50. Korak <code>total</code> je kod poreza prazan. To je znak granice: ako je mnogo koraka prazno, dva izlaza možda i nemaju zajednički postupak.", hl: ["fn total(&mut self, _sum: u32) {}", "fn finish(self) -> u32", "println!(\"porez"], out: ["porez: 50"], ok: ["tax"], old: ["text"], set: { dir: { lines: ["sum: 350"] }, tax: { lines: ["amount: 10 + 40 = 50"] }, step: { text: "finish() daje u32" } } },
      ],
      uml: {
        rows: [["describe_order", "ReceiptBuilder"], ["Printed", "Tax"]],
        classes: {
          describe_order: { kind: "fn", role: "Director" },
          ReceiptBuilder: { kind: "trait", role: "Builder", methods: ["item(name: &str, price: u32, rate: u32)", "total(sum: u32)"] },
          Printed: { kind: "struct", role: "ConcreteBuilder", fields: ["lines: Vec<String>"], methods: ["item(..)", "total(..)", "finish(): String"] },
          Tax: { kind: "struct", role: "ConcreteBuilder", fields: ["amount: u32"], methods: ["item(..)", "total(..)", "finish(): u32"] },
        },
        relations: [["describe_order", "uses", "ReceiptBuilder"], ["Printed", "implements", "ReceiptBuilder"], ["Tax", "implements", "ReceiptBuilder"]],
        note: "Ovo je Builder kakav je u knjizi, sa sve četiri uloge. Proizvodi (<code>String</code> i <code>u32</code>) nemaju zajedničkog pretka, i zato <code>finish</code> stoji u strukturama, a ne u trait-u.",
      },
      article: [
        ["Problem", "<p>Dve funkcije koje obe prolaze kroz porudžbinu vremenom se raziđu: u jednoj se uračuna popust, a u drugoj zaboravi. Tada porez ne odgovara iznosu na računu, a nijedna funkcija za sebe nema grešku.</p>"],
        ["Kad je lakše bez direktora", "<p>Ako porudžbina već postoji kao spisak, dovoljne su dve funkcije koje primaju <code>&amp;[Item]</code>. Direktor vredi kad su koraci različite vrste, zavise jedan od drugog, ili kad međurezultat ne treba da postoji u memoriji, na primer kod čitanja velikog fajla.</p>"],
        ["Zamka: zaokruživanje", "<p>Porez se ovde zaokružuje po stavci. Zaokruživanje jednom, na zbiru iste stope, može da da drugačiji broj. Koje pravilo važi određuje propis, pa ono treba da stoji na jednom mestu, u <code>Tax</code>.</p>"],
        ["U stvarnom kodu", "<p>Isti odnos imaju <code>Serialize</code> i <code>Serializer</code> iz paketa <code>serde</code>: podatak redom javlja svoja polja, a da li od toga nastaje JSON ili nešto drugo odlučuje serializer.</p>"],
      ],
    },
  ],
});
