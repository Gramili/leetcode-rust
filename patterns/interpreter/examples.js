// Interpreter: UML osnovnog primera i tri cela programa. Oblik je opisan u scripts/dev/OBRASCI.md („Primeri i UML“).
LC.examples({
  uml: {
    file: "tree",
    rows: [["parse", "Parser"], ["Expr"]],
    classes: {
      parse: { kind: "fn", role: "Client" },
      Parser: { kind: "struct", fields: ["words: Vec<String>", "at: usize"], methods: ["or(): Option<Expr>", "and(): Option<Expr>", "atom(): Option<Expr>"] },
      Expr: { kind: "enum", role: "AbstractExpression", fields: ["Word(String)", "Not(Box<Expr>)", "And(Box<Expr>, Box<Expr>)", "Or(Box<Expr>, Box<Expr>)"], methods: ["eval(facts: &[&str]): bool", "show(): String"] },
    },
    relations: [["parse", "uses", "Parser"], ["Parser", "creates", "Expr"], ["Expr", "owns", "Expr", "0..2"]],
    note: "U knjizi je svaki izraz posebna klasa: <code>Word</code> je TerminalExpression, a <code>Not</code>, <code>And</code> i <code>Or</code> su NonterminalExpression. U Rustu su to varijante jednog <code>enum</code>-a, pa je četiri klase zamenila jedna, a petlja na crtežu je i dalje stablo.",
    sequence: {
      actors: ["client", "Or", "Word vip", "And"],
      messages: [
        ["client", "Or", "eval(facts)"], ["Or", "Word vip", "eval(facts)"], ["Word vip", "Or", "false", "back"],
        ["Or", "And", "eval(facts)"], ["And", "Or", "true", "back"], ["Or", "client", "true", "back"],
      ],
    },
    sequenceNote: "Stablo „vip ili (novi i kupon)“ za kupca koji je nov i ima kupon. Pitanje se spušta, a odgovori se vraćaju. Da je kupac vip, <code>||</code> bi stao posle prvog odgovora i <code>And</code> se ne bi ni pitao.",
  },
  list: [
    {
      file: "price_rules", title: "Formula popusta", height: 400,
      lead: "Prodavnica menja uslove popusta svake nedelje. Formula je podatak: ista se izračuna za porudžbinu i ispiše kupcu, pa ta dva ne mogu da se raziđu.",
      nodes: {
        iff: { at: [300, 20, 160, 56], title: "IfAtLeast", lines: ["?"] },
        items: { at: [60, 120, 120, 56], title: "Items", lines: ["?"] }, three: { at: [210, 120, 120, 56], title: "Number(3)" },
        min: { at: [470, 120, 130, 56], title: "Min", lines: ["?"] },
        pct: { at: [330, 220, 150, 56], title: "Percent(10)", lines: ["?"] }, times: { at: [580, 220, 130, 56], title: "Times", lines: ["?"] },
        total: { at: [345, 320, 120, 56], title: "Total", lines: ["?"] }, fifty: { at: [510, 320, 110, 56], title: "Number(50)" }, items2: { at: [640, 320, 100, 56], title: "Items", lines: ["?"] },
        note: { at: [150, 350], text: "stablo je sastavljeno" },
      },
      wires: { a: { from: "iff", to: "items" }, b: { from: "iff", to: "three" }, c: { from: "iff", to: "min" }, d: { from: "min", to: "pct" }, e: { from: "min", to: "times" }, f: { from: "pct", to: "total" }, g: { from: "times", to: "fifty" }, h: { from: "times", to: "items2" } },
      steps: [
        { say: "Formula se slaže odozdo: granica po komadu, pa manje od dva iznosa, pa uslov oko svega. Listovi su brojevi i podaci porudžbine.", hl: ["let cap", "let cut", "let rule"], on: ["iff", "min", "times"] },
        { say: "<code>explain</code> obiđe stablo i sastavi tekst. Pošto čita istu formulu koja se i računa, tekst ne može da zastari.", hl: ["fn explain(&self)", "println!(\"{}\", rule.explain())"], out: ["ako komada ≥ 3: manje od (10% × iznos, 50 × komada)"], ok: ["iff"], old: ["min", "pct", "times"], set: { note: { text: "ista formula kao tekst" } } },
        { say: "Porudžbina od 1200 dinara, 3 komada. Uslov važi: 3 ≥ 3, pa se računa i treća grana.", hl: ["Items => order.items", "if a.eval(order) < b.eval(order)"], on: ["iff", "a", "b", "items", "three"], set: { items: { lines: ["3"] }, note: { text: "1200 din, 3 komada" } } },
        { say: "Deset odsto je 120, a granica 3 × 50 = 150. Manji broj pobeđuje i penje se do vrha.", hl: ["of.eval(order) * p / 100", "a.eval(order).min(b.eval(order))"], out: ["1200 din, 3 kom: popust 120"], ok: ["iff", "min", "pct", "d", "c"], old: ["times", "total"], set: { total: { lines: ["1200"] }, pct: { lines: ["120"] }, items2: { lines: ["3"] }, times: { lines: ["150"] }, min: { lines: ["120"] }, iff: { lines: ["120"] } } },
        { say: "Za 9000 dinara i 4 komada deset odsto je 900, ali granica je 200. Isto stablo, drugi podaci, i sada pobeđuje druga grana.", hl: ["a.eval(order) * b.eval(order)"], out: ["9000 din, 4 kom: popust 200"], ok: ["iff", "min", "times", "e", "c"], old: ["pct", "total"], set: { items: { lines: ["4"] }, total: { lines: ["9000"] }, pct: { lines: ["900"] }, items2: { lines: ["4"] }, times: { lines: ["200"] }, min: { lines: ["200"] }, iff: { lines: ["200"] }, note: { text: "9000 din, 4 komada" } } },
        { say: "Dva komada: uslov ne važi, i cela desna strana se <b>preskače</b>. Zato uslov ne može da bude obična funkcija od tri već izračunata broja.", hl: ["treća grana se ne računa"], out: ["9000 din, 2 kom: popust 0"], bad: ["iff"], on: ["items", "a"], dim: ["min", "pct", "times", "total", "fifty", "items2", "c", "d", "e", "f", "g", "h"], set: { items: { lines: ["2"] }, iff: { lines: ["0"] }, note: { text: "2 < 3, ostatak se ne računa" } } },
      ],
      uml: {
        rows: [["Expr", "Order"]],
        classes: {
          Expr: { kind: "enum", role: "AbstractExpression", fields: ["Number(i64)", "Total", "Items", "Percent(i64, Box<Expr>)", "Times(Box<Expr>, Box<Expr>)", "Min(Box<Expr>, Box<Expr>)", "IfAtLeast(..)"], methods: ["eval(order: &Order): i64", "explain(): String"] },
          Order: { kind: "struct", role: "Context", fields: ["total: i64", "items: i64"] },
        },
        relations: [["Expr", "uses", "Order"]],
        note: "Varijante sa <code>Box&lt;Expr&gt;</code> drže druge izraze: to je rekurzija koja pravi stablo. Dve metode su dva različita čitanja istog stabla. Treća se dodaje bez izmene ovih, ali nova varijanta traži granu u svakoj.",
      },
      article: [
        ["Problem", "<p>Kad je popust napisan kao <code>if</code> u programu, za svaku izmenu je potrebno novo izdanje, a tekst na sajtu piše neko drugi. Posle nekoliko nedelja jedno od njih laže.</p>"],
        ["Šta je ovde izostavljeno", "<p>Nema čitanja teksta: stablo sastavlja program. Interpreter je samo stablo i njegovo izračunavanje, a odakle stablo dolazi je posebno pitanje. Može iz teksta, iz JSON-a ili iz obrasca sa padajućim listama.</p>"],
        ["Zamka: deljenje na kraju", "<p><code>x * p / 100</code> i <code>x / 100 * p</code> nisu isto za cele brojeve: za 1250 i 10 % prvo daje 125, a drugo 120. Redosled je zato upisan jednom, u <code>eval</code>, a ne prepušten onome ko piše formulu.</p>"],
        ["U stvarnom kodu", "<p>Jezik ostaje mali dok neko pazi. Kad formulama zatrebaju promenljive, petlje i funkcije, bolje je ugraditi gotov jezik nego dopunjavati svoj.</p>"],
      ],
    },
    {
      file: "log_filter", title: "Pretraga dnevnika", height: 330,
      lead: "Upit kao „nivo:greška naplata“ treba primeniti na svaki red dnevnika. Upit se čita jednom, a greška u njemu se javi odmah, ne tek kod prvog reda.",
      nodes: {
        q: { at: [16, 130, 190, 70], title: "upit", lines: ["nivo:greška naplata"] },
        all: { at: [246, 130, 90, 70], title: "All", lines: ["delova: 2"] },
        p1: { at: [390, 60, 150, 70], title: "Level", lines: ["greška"] }, p2: { at: [390, 200, 150, 70], title: "Contains", lines: ["naplata"] },
        e1: { at: [590, 30, 156, 74], title: "info, 900", lines: ["naplata gotova"] }, e2: { at: [590, 128, 156, 74], title: "greška, 40", lines: ["naplata odbijena"] }, e3: { at: [590, 226, 156, 74], title: "greška, 800", lines: ["naplata istekla"] },
      },
      wires: { a: { from: "q", to: "all" }, b: { from: "all", to: "p1" }, c: { from: "all", to: "p2" } },
      steps: [
        { say: "Reči upita postaju izrazi: <code>nivo:</code> daje <code>Level</code>, a obična reč <code>Contains</code>. Razmak znači „i“, pa sve ulazi u <code>All</code>.", hl: ["Some((\"nivo\", v))", "None => Box::new(Contains", "Ok(All(parts))"], on: ["q", "a", "all", "b", "c", "p1", "p2"] },
        { say: "Isti izrazi se primene na svaki red. Prvi red sadrži „naplata“, ali mu je nivo <code>info</code>, pa ga <code>all</code> odbaci već kod prvog pitanja.", hl: ["self.0.iter().all(|e| e.matches(entry))", "entry.level == self.0"], out: ["nivo:greška naplata -> [\"naplata odbijena\", \"naplata istekla\"]"], ok: ["e2", "e3"], bad: ["e1"], old: ["p1", "p2"] },
        { say: "Drugi upit daje druge izraze. Tekst „500“ se pretvara u broj <b>pri čitanju upita</b>, pa se kasnije porede brojevi.", hl: ["Box::new(Slower(ms))", "entry.ms > self.0"], out: ["naplata duže:500 -> [\"naplata gotova\", \"naplata istekla\"]"], ok: ["e1", "e3"], bad: ["e2"], old: ["p1", "p2"], set: { q: { lines: ["naplata duže:500"] }, p1: { title: "Contains", lines: ["naplata"] }, p2: { title: "Slower", lines: ["500"] } } },
        { say: "„sto“ nije broj. Upit se odbija pre nego što se pogleda ijedan red, pa korisnik dobija jednu poruku.", hl: ["nije broj"], out: ["nivo:info duže:sto -> greška: „sto“ nije broj"], bad: ["q", "p2"], dim: ["all", "a", "b", "c", "e1", "e2", "e3"], set: { q: { lines: ["nivo:info duže:sto"] }, p1: { title: "Level", lines: ["info"] }, p2: { lines: ["sto"] } } },
        { say: "Nepoznato polje je takođe greška. Kad bi se prećutalo, <code>servis:a</code> bi vratio sve redove, i izgledalo bi kao da se svi odnose na taj servis.", hl: ["nema polja"], out: ["servis:a -> greška: nema polja „servis“"], bad: ["q"], hide: ["p1", "p2"], dim: ["all", "a", "e1", "e2", "e3"], set: { q: { lines: ["servis:a"] }, all: { lines: ["—"] } } },
      ],
      uml: {
        rows: [["parse", "Expression", "Entry"], ["Level", "Slower", "Contains", "All"]],
        classes: {
          parse: { kind: "fn", role: "Client" },
          Expression: { kind: "trait", role: "AbstractExpression", methods: ["matches(entry: &Entry): bool"] },
          Entry: { kind: "struct", role: "Context", fields: ["level: &str", "ms: u32", "text: &str"] },
          Level: { kind: "struct", role: "TerminalExpression", fields: ["0: String"], methods: ["matches(..): bool"] },
          Slower: { kind: "struct", role: "TerminalExpression", fields: ["0: u32"], methods: ["matches(..): bool"] },
          Contains: { kind: "struct", role: "TerminalExpression", fields: ["0: String"], methods: ["matches(..): bool"] },
          All: { kind: "struct", role: "Nonterminal", fields: ["0: Vec<Box<..>>"], methods: ["matches(..): bool"] },
        },
        relations: [["parse", "uses", "Expression"], ["Expression", "uses", "Entry"], ["Level", "implements", "Expression"], ["Slower", "implements", "Expression"], ["Contains", "implements", "Expression"], ["All", "implements", "Expression"], ["All", "owns", "Expression", "*"]],
        note: "Ovo je oblik iz knjige: po jedan tip za svako pravilo. <code>All</code> je jedini koji drži druge izraze. Prema osnovnom primeru sa <code>enum</code>-om, ovde nov izraz može da doda i drugi paket, ali nova <b>operacija</b> traži izmenu svakog tipa.",
      },
      article: [
        ["Problem", "<p>Najkraće rešenje čita upit iznova za svaki red. Tada se isti tekst rastavlja milion puta, a greška u upitu se pojavi milion puta, ili nijednom ako je dnevnik prazan.</p>"],
        ["Trait ili enum", "<p>Izrazi za pretragu često rastu: danas nivo i trajanje, sutra adresa i korisnik. Kad ih dodaju različiti delovi programa, <code>trait</code> je bolji izbor. Kad je jezik zatvoren, a operacija ima više, kao u primeru sa formulom, bolji je <code>enum</code>.</p>"],
        ["Zamka: prazan upit", "<p><code>all</code> nad praznim nizom vraća <code>true</code>, pa prazan upit prikazuje sve redove. Ovde je to željeno ponašanje. Da je „ili“ napisano kao <code>any</code>, prazan spisak ne bi našao ništa.</p>"],
        ["U stvarnom kodu", "<p>Nad velikim dnevnikom brže izraze treba pitati prve, pre pretrage teksta. Pošto su izrazi već objekti u nizu, mogu da se preurede pre početka, a odgovor ostaje isti.</p>"],
      ],
    },
    {
      file: "text_template", title: "Šablon poruke", height: 330,
      lead: "Poruka se sastavlja od šablona i podataka korisnika. Kad se zamene rade nad celim tekstom, korisnik sa zgodnim imenom može da izmeni i samu poruku.",
      nodes: {
        p1: { at: [20, 50, 150, 64], title: "Text", lines: ["„Zdravo “"] }, p2: { at: [190, 50, 130, 64], title: "Field", lines: ["ime"] }, p3: { at: [340, 50, 270, 64], title: "When dug", lines: ["delova unutra: 3"] }, p4: { at: [630, 50, 110, 64], title: "Text", lines: ["„.“"] },
        i1: { at: [250, 160, 160, 60], title: "Text", lines: ["„, dug je “"] }, i2: { at: [430, 160, 110, 60], title: "Field", lines: ["dug"] }, i3: { at: [560, 160, 130, 60], title: "Text", lines: ["„ din“"] },
        vals: { at: [20, 160, 190, 60], title: "Values", lines: ["nema još"] },
        out: { at: [130, 256, 500, 50], title: "" , lines: [] },
      },
      wires: { a: { from: "p3", to: "i1" }, b: { from: "p3", to: "i2" }, c: { from: "p3", to: "i3" } },
      steps: [
        { say: "Šablon se jednom pročita i postane niz delova. Uslovni deo drži svoje delove, pa je niz u stvari stablo.", hl: ["let template = parse", "let inner = parse(rest)"], out: ["delova: 4"], on: ["p1", "p2", "p3", "p4"] },
        { say: "Svaki deo daje svoj komad teksta. Dug postoji, pa se ispisuje i ono što je unutar uslova.", hl: ["_ => render(inner, values)", "(\"ime\", \"Ana\")"], out: ["Zdravo Ana, dug je 500 din."], ok: ["p1", "p2", "p3", "p4", "i1", "i2", "i3"], on: ["vals"], set: { vals: { lines: ["ime=Ana, dug=500"] }, out: { title: "Zdravo Ana, dug je 500 din." } } },
        { say: "Ivan nema dug. Uslovni deo vraća prazan tekst i svoju decu ni ne pita, pa u poruci ne ostane „, dug je din“.", hl: ["\"\" => String::new()", "(\"ime\", \"Ivan\")"], out: ["Zdravo Ivan."], ok: ["p1", "p2", "p4"], old: ["p3"], dim: ["i1", "i2", "i3", "a", "b", "c"], set: { vals: { lines: ["ime=Ivan"] }, out: { title: "Zdravo Ivan." } } },
        { say: "Korisnik se zove <code>{dug}</code>. Šablon je rastavljen pre nego što je ime stiglo, pa je ono samo tekst i ispiše se kako piše.", hl: ["Part::Field(name) => find", "let evil", "println!(\"delovi:"], out: ["delovi: Zdravo {dug}, dug je 500 din."], ok: ["p2"], on: ["vals"], set: { vals: { lines: ["ime={dug}, dug=500"] }, out: { title: "Zdravo {dug}, dug je 500 din." } } },
        { say: "Isto sa <code>replace</code>: prva zamena u tekst ubaci <code>{dug}</code>, a druga ga pročita kao polje. Vrednost je postala deo šablona, i korisnik vidi podatak koji poruka nije trebalo da pokaže.", hl: ["text = text.replace", "println!(\"replace:"], out: ["replace: Zdravo 500."], bad: ["out", "vals"], dim: ["p1", "p2", "p3", "p4", "i1", "i2", "i3", "a", "b", "c"], set: { out: { title: "Zdravo {dug}.  →  Zdravo 500." } } },
      ],
      uml: {
        rows: [["parse", "Part", "render"], [null, "Values"]],
        classes: {
          parse: { kind: "fn", role: "Client" },
          Part: { kind: "enum", role: "AbstractExpression", fields: ["Text(String)", "Field(String)", "When(String, Vec<Part>)"] },
          render: { kind: "fn", role: "Interpret" },
          Values: { kind: "type", role: "Context" },
        },
        relations: [["parse", "creates", "Part", ""], ["render", "uses", "Part"], ["render", "uses", "Values"]],
        note: "<code>parse</code> nema vezu ka <code>Values</code>. To je cela zaštita: funkcija koja čita šablon nikad ne vidi podatke korisnika.",
      },
      article: [
        ["Problem", "<p>Niz poziva <code>replace</code> radi dok su podaci pristojni. Rezultat uz to zavisi od redosleda polja: obrnutim redom bi isti korisnik dobio drugu poruku.</p>"],
        ["Zašto baš stablo", "<p>Uslov oko dela teksta ne može da se izrazi jednom zamenom, jer unutar njega opet stoje polja. Kad je šablon stablo, uslov je samo još jedan čvor sa decom.</p>"],
        ["Zamka: podatak postaje kod", "<p>Ista greška u drugom obliku je SQL upit sastavljen spajanjem teksta. Popravka je ista: prvo se pročita jezik, a podaci se dodaju posle, kao vrednosti.</p>"],
        ["Šta ovde nije rešeno", "<p>Nezatvorena zagrada se ovde prihvata kao da je zatvorena na kraju, a zagrada zatvorena viška prekida čitanje. Pravi šablon treba da javi mesto greške. Za HTML je uz to potrebno i kodiranje znakova u vrednostima, što ovaj program ne radi.</p>"],
      ],
    },
  ],
});
