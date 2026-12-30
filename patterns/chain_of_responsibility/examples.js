// Chain of Responsibility: UML osnovnog primera i tri cela programa. Oblik je opisan u scripts/dev/OBRASCI.md („Primeri i UML“).
LC.examples({
  uml: {
    file: "handlers",
    rows: [["chain", "Handler"], ["Auth", "Quota", "Cache", "Routes"]],
    classes: {
      chain: { kind: "fn", role: "Client" },
      Handler: { kind: "trait", role: "Handler", methods: ["handle(r: &Request): Response"] },
      Auth: { kind: "struct", role: "ConcreteHandler", fields: ["keys: Vec<&str>", "next: Box<dyn Handler>"], methods: ["handle(..): Response"] },
      Quota: { kind: "struct", role: "ConcreteHandler", fields: ["limit: u32", "next: Box<dyn Handler>"], methods: ["handle(..): Response"] },
      Cache: { kind: "struct", role: "ConcreteHandler", fields: ["paths: Vec<&str>", "next: Box<dyn Handler>"], methods: ["handle(..): Response"] },
      Routes: { kind: "struct", role: "ConcreteHandler", methods: ["handle(..): Response"] },
    },
    relations: [
      ["chain", "creates", "Handler"],
      ["Auth", "implements", "Handler"], ["Quota", "implements", "Handler"], ["Cache", "implements", "Handler"], ["Routes", "implements", "Handler"],
      ["Quota", "owns", "Handler", "next"],
    ],
    note: "Karika <b>jeste</b> <code>Handler</code> i <b>ima</b> sledeći <code>Handler</code>. Isti romb imaju i <code>Auth</code> i <code>Cache</code>; nacrtan je jednom. <code>Routes</code> nema polje <code>next</code>, pa po tipu mora da odgovori. Na dijagramu se ne vidi redosled karika: on piše samo u funkciji <code>chain</code>.",
    sequence: {
      actors: ["client", "Auth", "Quota", "Cache", "Routes"],
      messages: [
        ["client", "Auth", "handle(r)"], ["Auth", "Quota", "handle(r)"], ["Quota", "Cache", "handle(r)"],
        ["Cache", "Quota", "200, keš", "back"], ["Quota", "Auth", "200, keš", "back"], ["Auth", "client", "200, keš", "back"],
      ],
    },
    sequenceNote: "Zahtev za <code>/cene</code> sa ispravnim ključem i slobodnom kvotom. Odgovara <code>Cache</code>, pa <code>Routes</code> ne dobija nijednu strelicu. Odgovor se vraća istim putem, ali ga karike usput ne menjaju.",
  },
  list: [
    {
      file: "settings_source", title: "Izvor podešavanja", height: 270,
      lead: "Isto podešavanje sme da stoji u argumentu, u okruženju ili samo u programu. Traži se redom, a pogrešno upisana vrednost ne sme da prođe kao da je nema.",
      nodes: {
        ask: { at: [16, 100, 120, 60], title: "resolve", lines: ["ključ: port"] },
        arg: { at: [196, 90, 140, 80], title: "argument", lines: ["port=9000"] },
        env: { at: [396, 90, 140, 80], title: "okruženje", lines: ["port=7000", "red=sto"] },
        def: { at: [596, 90, 148, 80], title: "Defaults", lines: ["port=8080", "niti=4"] },
        note: { at: [380, 226], text: "prvi u nizu ima prednost" },
      },
      wires: { a: { from: "ask", to: "arg" }, b: { from: "arg", to: "env" }, c: { from: "env", to: "def" } },
      steps: [
        { say: "Lanac je niz izvora. Prednost argumenta nad okruženjem nije ni u jednoj karici, nego samo u redosledu elemenata.", hl: ["let chain: Vec", "Box::new(Defaults)"], on: ["arg", "env", "def"] },
        { say: "<code>port</code> postoji na sva tri mesta. Argument je prvi, odgovori, i ostali se ni ne pitaju.", hl: ["Answer::Found(n) => return"], out: ["port: Ok(\"9000 (argument)\")"], on: ["a"], ok: ["arg"], dim: ["env", "def", "b", "c"], set: { note: { text: "vrednosti 7000 i 8080 niko ne vidi" } } },
        { say: "<code>niti</code> nema ni u argumentu ni u okruženju. Obe karike kažu <code>Pass</code>, i pitanje stiže do ugrađene vrednosti.", hl: ["return Answer::Pass", "Answer::Pass => {}", "\"niti\" => Answer::Found(4)"], out: ["niti: Ok(\"4 (podrazumevano)\")"], on: ["a", "b", "c"], old: ["arg", "env"], ok: ["def"], set: { ask: { lines: ["ključ: niti"] }, note: { text: "Pass, Pass, pa odgovor" } } },
        { say: "<code>red</code> je u okruženju, ali kao „sto“. To nije isto što i „nemam“: karika <b>prekida</b> lanac i javlja grešku. Da je rekla <code>Pass</code>, program bi radio sa drugom vrednošću, a korisnik ne bi znao zašto.", hl: ["Err(_) => Answer::Invalid", "Answer::Invalid(why) => return"], out: ["red: Err(\"red=„sto“ (okruženje)\")"], on: ["a", "b"], old: ["arg"], bad: ["env"], dim: ["def", "c"], set: { ask: { lines: ["ključ: red"] }, note: { text: "pogrešna vrednost zaustavlja lanac" } } },
        { say: "<code>boja</code> ne postoji nigde. Lanac je prošao ceo, a niko nije odgovorio, i to je poseban, jasno opisan ishod.", hl: ["niko ne zna"], out: ["boja: Err(\"boja: niko ne zna\")"], bad: ["ask"], old: ["arg", "env", "def"], set: { ask: { lines: ["ključ: boja"] }, note: { text: "kraj lanca bez odgovora" } } },
      ],
      uml: {
        rows: [["resolve", "Source", "Answer"], ["Pairs", "Defaults"]],
        classes: {
          resolve: { kind: "fn", role: "Client" },
          Source: { kind: "trait", role: "Handler", methods: ["name(): &str", "lookup(key: &str): Answer"] },
          Answer: { kind: "enum", fields: ["Found(u32)", "Pass", "Invalid(String)"] },
          Pairs: { kind: "struct", role: "ConcreteHandler", fields: ["name: &str", "values: Vec<(&str, &str)>"], methods: ["lookup(..): Answer"] },
          Defaults: { kind: "struct", role: "ConcreteHandler", methods: ["lookup(..): Answer"] },
        },
        relations: [["resolve", "uses", "Source"], ["Source", "creates", "Answer", ""], ["Pairs", "implements", "Source"], ["Defaults", "implements", "Source"]],
        note: "Karike nemaju polje <code>next</code>, za razliku od knjige: niz ih drži, a <code>resolve</code> prelazi sa jedne na drugu. Zato se redosled menja bez diranja ijedne karike.",
      },
      article: [
        ["Problem", "<p>Bez lanca svako čitanje podešavanja ima svoje tri provere, pa jedno mesto gleda prvo okruženje, a drugo prvo argument. Razlika se primeti tek kad su upisana oba.</p>"],
        ["Zašto baš lanac", "<p>Izvora ima različit broj u različitim programima: test dodaje svoj na početak, a servis ubacuje fajl između okruženja i ugrađenih vrednosti. Nov izvor je nova karika i jedno mesto u nizu.</p>"],
        ["Zamka: greška kao „nemam“", "<p>Kad bi <code>lookup</code> vraćao <code>Option</code>, za „sto“ bi najlakše bilo napisati <code>text.parse().ok()</code>. Tada se pogrešna vrednost ponaša kao da nije upisana. Zato karika ima tri ishoda, a ne dva.</p>"],
        ["U stvarnom kodu", "<p>Korisno je što odgovor nosi i ime izvora. Pitanje „odakle ova vrednost“ je kod podešavanja češće od pitanja kolika je.</p>"],
      ],
    },
    {
      file: "expense_approval", title: "Odobravanje troška", height: 330,
      lead: "Svako u firmi odobrava trošak do svog iznosa, a veći ide nadređenom. Zaposleni ne treba da zna ko je za koji iznos nadležan, niti sme sam sebi da odobri.",
      nodes: {
        e: { at: [16, 236, 150, 70], title: "Expense", lines: ["Ivan", "3000"] },
        ana: { at: [226, 236, 140, 70], title: "Ana", lines: ["do 5000"] },
        marko: { at: [396, 130, 140, 70], title: "Marko", lines: ["do 20 000"] },
        vera: { at: [566, 24, 140, 70], title: "Vera", lines: ["do 100 000"] },
        note: { at: [190, 60], text: "svaki viši ima veće ovlašćenje" },
      },
      wires: { a: { from: "e", to: "ana" }, b: { from: "ana", to: "marko" }, c: { from: "marko", to: "vera" } },
      steps: [
        { say: "Lanac se sastavlja od vrha: Vera nema nikoga iznad sebe, Marko drži Veru, a Ana Marka.", hl: ["let director", "let manager", "let lead"], on: ["ana", "marko", "vera"] },
        { say: "Trošak od 3000 staje u Anino ovlašćenje. Prva karika odgovara i lanac se završava.", hl: ["return Some(self.name)", "e.amount <= self.limit"], out: ["Ivan 3000: Ana"], on: ["a"], ok: ["ana"], dim: ["marko", "vera", "b", "c"], set: { note: { text: "3000 ≤ 5000" } } },
        { say: "Za 18 000 Ana nema ovlašćenje. Ne odbija zahtev, nego ga predaje dalje, i odobrava ga Marko.", hl: ["self.next.as_ref()?.approve(e)"], out: ["Ivan 18000: Marko"], on: ["a", "b"], old: ["ana"], ok: ["marko"], dim: ["vera", "c"], set: { e: { lines: ["Ivan", "18 000"] }, note: { text: "5000 < 18 000 ≤ 20 000" } } },
        { say: "Trošak od 900 je Anin sopstveni. Iznos bi prošao, ali se svoj trošak ne odobrava sam sebi, pa i on ide Marku. Odluka karike ne mora da zavisi samo od iznosa.", hl: ["let own = e.who == self.name"], out: ["Ana 900: Marko"], on: ["a", "b"], bad: ["ana"], ok: ["marko"], dim: ["vera", "c"], set: { e: { lines: ["Ana", "900"] }, note: { text: "iznos je u redu, osoba nije" } } },
        { say: "Za 250 000 nema ovlašćenje ni Vera, a iznad nje nema nikoga. <code>?</code> tada vraća <code>None</code>: zahtev je ispao iz lanca.", hl: ["next: Option<Box<Approver>>"], on: ["a", "b", "c"], old: ["ana", "marko"], bad: ["vera"], set: { e: { lines: ["Ivan", "250 000"] }, note: { text: "100 000 < 250 000, kraj lanca" } } },
        { say: "Pošto je odgovor <code>Option</code>, pozivalac mora da kaže šta tada biva. U jeziku bez toga ovaj slučaj se lako zaboravi, i zahtev nestane bez traga.", hl: ["unwrap_or(\"niko, ide na sednicu\")"], out: ["Ivan 250000: niko, ide na sednicu"], ok: ["e"], old: ["ana", "marko", "vera"], set: { note: { text: "neobrađen zahtev ima svoj put" } } },
      ],
      uml: {
        rows: [["link", "Approver", "Expense"]],
        classes: {
          link: { kind: "fn", role: "Client" },
          Approver: { kind: "struct", role: "Handler", fields: ["name: &str", "limit: u32", "next: Option<Box<Approver>>"], methods: ["approve(e: &Expense): Option<&str>"] },
          Expense: { kind: "struct", role: "Request", fields: ["who: &str", "amount: u32"] },
        },
        relations: [["link", "creates", "Approver", ""], ["Approver", "uses", "Expense"]],
        note: "Nema ni trait-a ni više klasa: karike se razlikuju samo po podacima, pa je dovoljan jedan tip koji preko polja <code>next</code> drži sebi sličnog. Trait uvedi tek kad karike imaju različito <b>ponašanje</b>.",
      },
      article: [
        ["Problem", "<p>Bez lanca postoji funkcija sa svim granicama i imenima. Kad neko promeni posao, menja se program, a pravilo o sopstvenom trošku mora da se ponovi za svaku osobu.</p>"],
        ["Zašto baš lanac", "<p>Karika zna dve stvari: svoju granicu i ko je iznad. Ostatak hijerarhije joj nije poznat, pa se nov nivo ubacuje promenom jedne veze.</p>"],
        ["Zamka: zahtev bez odgovora", "<p>Lanac ne garantuje da će neko odgovoriti. Rešenja su dva: poslednja karika koja uvek odgovara, ili tip povratne vrednosti koji ishod bez odgovora čini vidljivim, kao ovde.</p>"],
        ["U stvarnom kodu", "<p>Pravo odobravanje traje danima, pa se ne izvršava kao jedan poziv: zahtev se sačuva sa oznakom kod koga je stao. Pravilo „ko je sledeći“ ostaje isto.</p>"],
      ],
    },
    {
      file: "event_bubbling", title: "Tasteri u prozoru", height: 320,
      lead: "Kursor je u polju, polje u dijalogu, dijalog u prozoru. Isti taster znači različite stvari na različitim mestima, a obrađuje ga najbliži koji ume.",
      nodes: {
        window: { at: [30, 44, 520, 256], title: "" }, wt: { at: [290, 72], text: "prozor: Esc zatvara, F1 pomoć" },
        dialog: { at: [80, 94, 420, 180], title: "" }, dt: { at: [290, 122], text: "dijalog: Esc sklanja" },
        field: { at: [130, 160, 320, 80], title: "polje", lines: ["Enter prima tekst"] },
        key: { at: [590, 160, 140, 80], title: "Enter", lines: ["od polja"] },
        note: { at: [290, 26], text: "događaj kreće od polja sa kursorom" },
      },
      steps: [
        { say: "Svaki deo pamti roditelja. Poseban lanac ne postoji: on je već tu, kao put od polja do prozora.", hl: ["Sledeća karika je roditelj", "let window", "let dialog", "let field"], on: ["window", "dialog", "field"] },
        { say: "<code>Enter</code> ume da obradi samo polje, i to je prva karika. Događaj je potrošen.", hl: ["if let Some((_, does)) = hit", "w.press(field, \"Enter\")"], out: ["polje, Enter: polje prima tekst, koraka 0"], ok: ["field"], on: ["key"], set: { note: { text: "obrađeno na prvom mestu" } } },
        { say: "<code>Esc</code> polje ne ume, pa se penje do dijaloga. I prozor ima <code>Esc</code>, ali do njega događaj <b>ne stiže</b>: inače bi se uz dijalog zatvorio i ceo prozor.", hl: ["at = widget.parent", "w.press(field, \"Esc\")"], out: ["polje, Esc: dijalog se sklanja, koraka 1"], old: ["field"], ok: ["dialog"], on: ["key"], set: { key: { title: "Esc" }, note: { text: "dijalog ga je potrošio" } } },
        { say: "<code>F1</code> obrađuje samo prozor, pa radi iz svakog polja, a nijedno polje za njega ne zna.", hl: ["w.press(field, \"F1\")", "steps += 1"], out: ["polje, F1: prozor daje pomoć, koraka 2"], old: ["field", "dialog"], ok: ["window"], on: ["key"], set: { key: { title: "F1" }, note: { text: "penje se do kraja" } } },
        { say: "Isti <code>Esc</code>, ali kursor nije u dijalogu. Lanac počinje od prozora, pa taster ima drugo značenje. Ko je u lancu zavisi od <b>početka</b>, a ne od podešavanja.", hl: ["w.press(window, \"Esc\")"], out: ["prozor, Esc: prozor se zatvara, koraka 0"], ok: ["window"], dim: ["dialog", "field"], on: ["key"], set: { key: { title: "Esc", lines: ["od prozora"] }, note: { text: "drugi početak, drugi lanac" } } },
        { say: "<code>F9</code> ne ume niko. Prozor nema roditelja, petlja se završava, i to ovde nije greška: neiskorišćen taster se samo zanemari.", hl: ["\"niko\".to_string()", "w.press(field, \"F9\")"], out: ["polje, F9: niko"], old: ["field", "dialog", "window"], bad: ["key"], set: { key: { title: "F9", lines: ["od polja"] }, note: { text: "niko ga ne koristi" } } },
      ],
      uml: {
        rows: [["Window", "Widget", null]],
        classes: {
          Window: { kind: "struct", role: "Client", fields: ["widgets: Vec<Widget>"], methods: ["add(..): usize", "press(focus: usize, key: &str): String"] },
          Widget: { kind: "struct", role: "Handler", fields: ["name: &str", "parent: Option<usize>", "keys: Vec<(&str, &str)>"] },
        },
        relations: [["Window", "owns", "Widget", "0..*"], ["Widget", "knows", "Widget", "parent"]],
        note: "Petlja kod <code>Widget</code> je veza ka sledećoj karici. To je <b>indeks</b>, a ne vlasništvo: sve delove poseduje <code>Window</code>. Da deo drži roditelja, a roditelj delove, u Rustu bi nastao krug vlasništva.",
      },
      article: [
        ["Problem", "<p>Bez penjanja bi svako polje moralo da zna za <code>F1</code> i <code>Esc</code>, ili bi prozor morao da zna šta svako polje radi. Oba načina se menjaju pri svakom novom polju.</p>"],
        ["Lanac koji se ne sastavlja", "<p>Kad objekti već čine stablo, put do korena je gotov lanac. Pomeranje polja u drugi dijalog menja i lanac, bez ijednog dodatnog reda.</p>"],
        ["Zamka: ko je potrošio događaj", "<p>Česta greška je karika koja događaj obradi, a ipak ga pusti dalje. Tada <code>Esc</code> skloni dijalog i zatvori prozor. Ovde <code>return</code> stoji odmah uz obradu.</p>"],
        ["U stvarnom kodu", "<p>Događaji u veb pregledaču se isto penju od elementa ka korenu stranice, a <code>stopPropagation()</code> prekida penjanje. Tamo je podrazumevano da se nastavi, a ovde da se stane.</p>"],
      ],
    },
  ],
});
