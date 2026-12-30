// Prototype: UML osnovnog primera i tri cela programa. Oblik je opisan u scripts/dev/OBRASCI.md („Primeri i UML“).
LC.examples({
  uml: {
    file: "prototype",
    rows: [["quarterly", "Catalog", "Report"]],
    classes: {
      quarterly: { kind: "fn", role: "Client" },
      Catalog: { kind: "struct", role: "Registry", fields: ["items: Vec<(String, Report)>"], methods: ["register(name: &str, r: Report)", "make(name: &str): Option<Report>"] },
      Report: { kind: "struct", role: "Prototype", fields: ["title: String", "currency: String", "columns: Vec<String>", "#[derive(Clone)]"], methods: ["describe(): String"] },
    },
    relations: [["quarterly", "uses", "Catalog"], ["Catalog", "owns", "Report", "0..*"]],
    note: "U knjizi postoji interfejs <i>Prototype</i> sa metodom <code>clone</code>. U Rustu je to <code>Clone</code> iz standardne biblioteke, a izvedbu piše <code>derive</code>, pa uloga staje u jedan red. Registar poseduje primerke, a napolje daje samo kopije.",
    sequence: {
      actors: ["quarterly", "Catalog", "Report"],
      messages: [
        ["quarterly", "Catalog", "make(name)"], ["Catalog", "Report", "found.clone()"], ["Report", "Catalog", "nov Report", "back"], ["Catalog", "quarterly", "Some(Report)", "back"],
        ["quarterly", "quarterly", "report.columns.push(..)"],
      ],
    },
    sequenceNote: "Izmena je tek na kraju, i odnosi se na kopiju. Primerak u registru se posle <code>clone</code> više ne pominje, pa sledeći poziv kreće od istog šablona.",
  },
  list: [
    {
      file: "drawing_copy", title: "Kopiranje oblika", height: 320,
      lead: "U programu za crtanje korisnik izabere nekoliko oblika i traži kopiju. Spisak je mešan, i mesto gde se kopira ne zna koje su vrste.",
      nodes: {
        t1: { at: [120, 30], text: "izabrano" }, t2: { at: [590, 30], text: "kopija", hidden: true },
        c1: { at: [30, 50, 180, 80], title: "Circle", lines: ["x: 5", "r: 3"] }, l1: { at: [30, 170, 180, 80], title: "Label", lines: ["x: 7", "ulaz"] },
        c2: { at: [500, 50, 180, 80], title: "Circle", lines: ["x: 5", "r: 3"], hidden: true }, l2: { at: [500, 170, 180, 80], title: "Label", lines: ["x: 7", "ulaz"], hidden: true },
        note: { at: [380, 296], text: "spisak je Vec<Box<dyn Shape>>" },
      },
      wires: { a: { from: "c1", to: "c2", label: "clone_box()" }, b: { from: "l1", to: "l2", label: "clone_box()" } },
      steps: [
        { say: "Dva oblika različite vrste stoje u istom spisku, iza <code>dyn Shape</code>. Spisak pamti da umeju da se pomere, opišu i kopiraju, a ne i šta su.", hl: ["let selected"], on: ["c1", "l1"] },
        { say: "<code>to_vec</code> traži da element bude <code>Clone</code>. Za kutiju sa nepoznatim oblikom to nije dato samo od sebe, nego ga daje ovaj <code>impl</code>, koji posao prosledi obliku.", hl: ["selected.to_vec()", "impl Clone for Box<dyn Shape>", "(**self).clone_box()"], on: ["c1", "l1", "t1"], set: { note: { text: "Clone kutije zove clone_box oblika" } } },
        { say: "Krug odgovara za sebe: samo on zna da ima <code>x</code> i <code>r</code>. Vraća novu kutiju, i ona je opet <code>dyn Shape</code>.", hl: ["struct Circle"], show: ["c2", "t2"], on: ["c1", "a"], ok: ["c2"] },
        { say: "Natpis isto. Njegov tekst je na heap-u i <code>derive(Clone)</code> ga prepiše, pa kopija ima svoj. Klijent nije ispitivao vrstu ni jednom <code>match</code>-om.", hl: ["struct Label"], show: ["l2"], on: ["l1", "b"], ok: ["l2"], old: ["c2"] },
        { say: "Kopija se pomera za 10. Originali ostaju gde su bili, jer između dva spiska nema ničeg zajedničkog.", hl: ["shape.move_by(10)"], on: ["c2", "l2"], old: ["c1", "l1"], set: { c2: { lines: ["x: 15", "r: 3"] }, l2: { lines: ["x: 17", "ulaz"] }, note: { text: "pomera se samo desna strana" } } },
        { say: "Ispis oba spiska: prvo originali na 5 i 7, zatim kopije na 15 i 17.", hl: ["selected.iter().chain(&copy)"], out: ["krug x=5 r=3", "natpis x=7 ulaz", "krug x=15 r=3", "natpis x=17 ulaz"], ok: ["c1", "l1", "c2", "l2"], set: { note: { text: "četiri nezavisna oblika" } } },
      ],
      uml: {
        rows: [["duplicate", "Shape"], ["Circle", "Label"]],
        classes: {
          duplicate: { kind: "fn", role: "Client" },
          Shape: { kind: "trait", role: "Prototype", methods: ["move_by(dx: i32)", "describe(): String", "clone_box(): Box<dyn Shape>"] },
          Circle: { kind: "struct", role: "ConcretePrototype", fields: ["x: i32", "r: i32"], methods: ["clone_box(): Box<dyn Shape>"] },
          Label: { kind: "struct", role: "ConcretePrototype", fields: ["x: i32", "text: String"], methods: ["clone_box(): Box<dyn Shape>"] },
        },
        relations: [["duplicate", "uses", "Shape"], ["Circle", "implements", "Shape"], ["Label", "implements", "Shape"]],
        note: "Ovo je dijagram iz knjige, a metoda koja kopira se zove <code>clone_box</code>. Pravi <code>Clone</code> ne može da stoji u trait-u koji se koristi kroz <code>dyn</code>, jer vraća <code>Self</code>.",
      },
      article: [
        ["Problem", "<p>Bez metode u samom obliku, kopiranje bi moralo da pita „da li si krug, da li si natpis“ i da prepiše polja. Nova vrsta oblika bi tada nečujno nestajala iz kopije sve dok neko ne doda granu.</p>"],
        ["Zašto dva imena", "<p><code>Shape: Clone</code> prevodilac ne prihvata uz <code>dyn Shape</code>: za <code>clone</code> bi morao da zna veličinu rezultata. <code>clone_box</code> vraća kutiju, čija je veličina uvek ista. <code>impl Clone for Box&lt;dyn Shape&gt;</code> zatim vraća uobičajeno ime, pa rade i <code>to_vec</code> i <code>derive(Clone)</code> na strukturi koja takve kutije sadrži.</p>"],
        ["Zamka", "<p>U tom <code>impl</code>-u sme da stoji samo <code>(**self).clone_box()</code>. Poziv <code>self.clone()</code> bi zvao sam sebe bez kraja; prevodilac na to upozori, ali program prevede.</p>"],
        ["Kad je enum bolji", "<p>Ako su sve vrste oblika poznate i tvoje, <code>enum Shape</code> sa <code>derive(Clone)</code> daje isto bez ijednog reda za kopiranje. Trait je potreban kad vrste dodaju i drugi: <a href=\"../../rust_patterns/dispatch/index.html\">Enum, dyn or generics</a>.</p>"],
      ],
    },
    {
      file: "shared_limits", title: "Plitka i duboka", height: 330,
      lead: "Nov server se podešava kao kopija glavnog. Kad se probnom smanji ograničenje, smanji se i glavnom, iako je clone pozvan i niko nije pogrešio u pisanju.",
      nodes: {
        main: { at: [30, 24, 190, 70], title: "glavni", lines: ["limits"] }, test: { at: [30, 130, 190, 70], title: "proba", lines: ["limits"], hidden: true }, night: { at: [30, 236, 190, 70], title: "noćni", lines: ["limits"], hidden: true },
        v1: { at: [500, 74, 220, 76], title: "[100, 20]", lines: ["vlasnika: 1"] }, v2: { at: [500, 233, 220, 76], title: "[100, 20]", lines: ["vlasnika: 1"], hidden: true },
      },
      wires: { a: { from: "main", to: "v1" }, b: { from: "test", to: "v1" }, c: { from: "night", to: "v2" } },
      steps: [
        { say: "Glavni server ne sadrži spisak, nego <code>Rc</code> ka njemu. To je namerno: na drugim mestima u programu isti spisak treba da se vidi.", hl: ["let limits = Rc::new(RefCell::new(vec!"], on: ["main", "a", "v1"] },
        { say: "Plitka kopija: <code>..self.clone()</code> kopira polja, a kopija polja <code>Rc</code> je novi vlasnik <b>istog</b> spiska. Brojač ide na 2, spisak je i dalje jedan.", hl: ["..self.clone()", "let test"], show: ["test"], on: ["test", "b"], bad: ["v1"], set: { v1: { lines: ["vlasnika: 2"] } } },
        { say: "Duboka kopija prvo prepiše sadržaj, pa od njega napravi nov <code>Rc</code>. To <code>derive</code> ne radi sam; mora da se napiše.", hl: ["self.limits.borrow().clone()", "RefCell::new(own)", "let night"], show: ["night", "v2"], on: ["night", "c"], ok: ["v2"] },
        { say: "Vlasnika gornjeg spiska ima dva: glavni i proba. Noćni nije među njima. To je i jedini znak u programu da nešto nije kako izgleda.", hl: ["Rc::strong_count(&main.limits)"], out: ["vlasnika spiska: 2"], on: ["main", "test", "a", "b", "v1"], dim: ["night", "v2", "c"] },
        { say: "Na probnom se ograničenje spušta na 1. Izmena ide kroz <code>Rc</code> u spisak koji koristi i glavni.", hl: ["test.limits.borrow_mut()[0] = 1"], on: ["test", "b"], bad: ["v1", "main"], set: { v1: { title: "[1, 20]" } } },
        { say: "Glavni server sada propušta jedan zahtev umesto sto. Samo je noćni ostao kakav je bio.", hl: ["main.show();", "test.show();", "night.show();"], out: ["glavni: [1, 20]", "proba: [1, 20]", "noćni: [100, 20]"], bad: ["main"], old: ["test"], ok: ["night", "v2"] },
      ],
      uml: {
        rows: [["main", "Server"]],
        classes: {
          main: { kind: "fn", role: "Client" },
          Server: { kind: "struct", role: "Prototype", fields: ["name: String", "limits: Rc<RefCell<Vec<u32>>>"], methods: ["shallow(name: &str): Server", "deep(name: &str): Server", "show()"] },
        },
        relations: [["main", "uses", "Server"], ["Server", "creates", "Server", ""]],
        note: "Petlja na <code>Server</code> je ceo obrazac: objekat pravi drugi objekat svog tipa. Dijagram klasa ne razlikuje dve metode; razlika je u tome na šta pokazuje <code>limits</code>, i vidi se samo na slici objekata iznad.",
      },
      article: [
        ["Problem", "<p><code>clone</code> u Rustu obično znači nezavisnu kopiju, pa se tako i čita. Tipovi <code>Rc</code> i <code>Arc</code> su izuzetak: njihov <code>clone</code> dodaje vlasnika. Polje takvog tipa čini ceo <code>derive(Clone)</code> plitkim baš na tom mestu.</p>"],
        ["Kad je deljenje ispravno", "<p>Bez <code>RefCell</code> deljenje ne smeta: spisak iza običnog <code>Rc&lt;Vec&lt;u32&gt;&gt;</code> niko ne može da promeni. Kad izmena ipak zatreba, <code>Rc::make_mut</code> prvo napravi sopstvenu kopiju ako ima više vlasnika. Opasan je tek spoj deljenja <b>i</b> izmene.</p>"],
        ["Kako da se vidi u kodu", "<p>Piši <code>Rc::clone(&amp;x)</code> umesto <code>x.clone()</code>, pa se pri čitanju vidi da se deli. A metodama koje kopiraju daj imena po ishodu: na primer <code>with_shared_limits</code> i <code>with_own_limits</code>.</p>"],
        ["Test", "<p>Dovoljan je test koji izmeni kopiju i proveri original. Test koji samo upoređuje kopiju sa originalom prolazi za obe vrste.</p>"],
      ],
    },
    {
      file: "repeat_invoice", title: "Račun po uzoru", height: 300,
      lead: "Svakog meseca se pravi skoro isti račun. Kupac i stavke se prepisuju, a broj i oznaka „plaćen“ ne smeju, i to treba da čuva tip, a ne pažnja.",
      nodes: {
        m: { at: [30, 30, 260, 80], title: "Invoice 41", lines: ["paid: true"] }, md: { at: [30, 160, 260, 90], title: "Details", lines: ["Knjižara", "održavanje 3000"] },
        a: { at: [470, 30, 260, 80], title: "Invoice 57", lines: ["paid: false"], hidden: true }, ad: { at: [470, 160, 260, 90], title: "Details", lines: ["Knjižara", "održavanje 3000"], hidden: true },
        note: { at: [380, 284], text: "gore je ono što pripada jednom računu" },
      },
      wires: { x: { from: "m", to: "md" }, y: { from: "a", to: "ad" }, z: { from: "md", to: "ad", label: "clone()" } },
      steps: [
        { say: "Martovski račun ima dva dela. U <code>Details</code> je ono što se ponavlja, a iznad njega ono što važi samo za ovaj račun.", hl: ["struct Invoice", "struct Details"], on: ["m", "md"], set: { m: { lines: ["paid: false"] } } },
        { say: "Račun je plaćen. Obična kopija bi sada prenela i to: aprilski račun bi bio plaćen pre nego što je poslat, i to pod istim brojem.", hl: ["march.paid = true"], bad: ["m"], set: { m: { lines: ["paid: true"] }, note: { text: "ovo ne sme da se prepiše" } } },
        { say: "Zato <code>Invoice</code> nema <code>Clone</code>. Jedini put do sličnog računa je <code>repeat</code>, a on traži nov broj kao argument, pa se ne može zaboraviti.", hl: ["Nema `Clone`", "fn repeat(&self, number: u32)"], on: ["m"], set: { note: { text: "march.clone() se ne prevodi" } } },
        { say: "Kopiraju se samo podaci iz <code>Details</code>. Ostatak postavlja <code>new</code>, isti onaj kojim nastaje svaki račun, pa <code>paid</code> kreće od <code>false</code>.", hl: ["Invoice::new(number, self.details.clone())", "march.repeat(57)"], show: ["a", "ad"], on: ["z", "md"], ok: ["ad", "a"], set: { note: { text: "nov broj, plaćanje ispočetka" } } },
        { say: "U aprilu je dodata još jedna stavka. Martovski račun to ne oseća, jer je spisak prepisan.", hl: ["april.details.items.push"], on: ["ad"], old: ["m", "md"], set: { ad: { lines: ["Knjižara", "održavanje 3000", "nova strana 1500"] }, note: { text: "menja se samo kopija" } } },
        { say: "Na kraju svaki račun ima svoj broj, svoj iznos i svoje stanje.", hl: ["march.show()", "april.show()"], out: ["41: Knjižara, 3000 din, plaćen", "57: Knjižara, 4500 din, čeka"], ok: ["m", "a"], old: ["md", "ad"], set: { note: { text: "3000 i 4500 din" } } },
      ],
      uml: {
        rows: [["Invoice", "Details"]],
        classes: {
          Invoice: { kind: "struct", role: "Prototype", fields: ["number: u32", "paid: bool", "details: Details"], methods: ["new(..): Invoice", "repeat(number: u32): Invoice", "show()"] },
          Details: { kind: "struct", fields: ["buyer: String", "items: Vec<(String, u32)>", "#[derive(Clone)]"] },
        },
        relations: [["Invoice", "owns", "Details", "details"]],
        note: "Samo desna kutija ima <code>Clone</code>. Podela na dve klase je napravljena baš zbog kopiranja: granica prolazi između podataka koji se ponavljaju i identiteta računa.",
      },
      article: [
        ["Problem", "<p>Skoro svaki zapis ima delove koji mu daju identitet: broj, datum, stanje, potpis. Kopija koja prenese i njih izgleda ispravno na ekranu, a greška se otkrije tek kod knjiženja.</p>"],
        ["Zašto dve strukture", "<p>Može i jedna, sa <code>Invoice { number, paid: false, ..self.clone() }</code>. Ali polje dodato kasnije, na primer <code>sent_at</code>, tada se tiho kopira. Sa podelom onaj ko dodaje polje mora da odluči u koju strukturu ide.</p>"],
        ["Zamka", "<p>Navika da se <code>derive(Clone)</code> doda svuda „za svaki slučaj“ poništila bi celu zaštitu, a nijedan test ne bi pao. Zato razlog piše u komentaru iznad strukture, tamo gde bi se <code>derive</code> dodao.</p>"],
        ["U stvarnom kodu", "<p>Standardna biblioteka radi isto: <code>Mutex</code> i <code>File</code> nemaju <code>Clone</code>, jer nije jasno šta bi kopija značila. <code>File</code> zato ima posebno imenovanu metodu <code>try_clone</code>.</p>"],
      ],
    },
  ],
});
