// Strategy: UML osnovnog primera i tri cela programa. Oblik je opisan u scripts/dev/OBRASCI.md („Primeri i UML“).
LC.examples({
  uml: {
    file: "strategy",
    rows: [["run", "Checkout", "Tariff"], ["Post", "Courier", "Locker"]],
    classes: {
      run: { kind: "fn", role: "Client" },
      Checkout: { kind: "struct", role: "Context", fields: ["offered: Vec<Box<dyn Tariff>>"], methods: ["cheapest(kilos): Option<..>"] },
      Tariff: { kind: "trait", role: "Strategy", methods: ["name(): &str", "price(kilos: u32): u32"] },
      Post: { kind: "struct", role: "ConcreteStrategy", fields: ["start: u32", "per_kilo: u32"], methods: ["name()", "price(kilos)"] },
      Courier: { kind: "struct", role: "ConcreteStrategy", fields: ["start: u32", "included: u32", "extra: u32"], methods: ["name()", "price(kilos)"] },
      Locker: { kind: "struct", role: "ConcreteStrategy", methods: ["name()", "price(kilos)"] },
    },
    relations: [
      ["run", "owns", "Checkout"], ["Checkout", "owns", "Tariff", "1..*"],
      ["Post", "implements", "Tariff"], ["Courier", "implements", "Tariff"], ["Locker", "implements", "Tariff"],
    ],
    note: "Crtež je skoro isti kao kod obrasca <a href=\"../state/index.html\">State</a>. Razlika je u onome čega nema: <code>Post</code>, <code>Courier</code> i <code>Locker</code> <b>ne znaju</b> jedan za drugog i nijedan ne bira sledećeg. Bira klijent, ili kao ovde <code>Checkout</code>, poredeći cene. U knjizi kontekst drži jednu strategiju, a ovde više njih, jer ih poredi.",
    sequence: {
      actors: ["run", "Checkout", "Post", "Courier"],
      messages: [
        ["run", "Checkout", "cheapest(7)"], ["Checkout", "Post", "price(7)"], ["Post", "Checkout", "620", "back"],
        ["Checkout", "Courier", "price(7)"], ["Courier", "Checkout", "530", "back"], ["Checkout", "run", "Some(Courier)", "back"], ["run", "Courier", "price(7)"], ["Courier", "run", "530", "back"],
      ],
    },
    sequenceNote: "Slučaj sa dve ponuđene tarife i 7 kilograma. <code>run</code> cenu za naplatu ne računa ponovo, nego je traži od <b>istog</b> objekta koji je pobedio, pa predlog i naplata ne mogu da se raziđu.",
  },
  list: [
    {
      file: "block_codec", title: "Sažimanje blokova", height: 320,
      lead: "Fajl se deli na blokove. Neki se dobro sažimaju, a neki bi posle sažimanja bili duži. Način se bira za svaki blok posebno, a onaj ko čita mora da zna koji je izabran.",
      nodes: {
        ctx: { at: [20, 100, 170, 76], title: "write_block", lines: ["čeka podatke"] },
        plain: { at: [290, 30, 200, 76], title: "Plain, oznaka P", lines: ["–"] },
        runs: { at: [290, 170, 200, 76], title: "Runs, oznaka R", lines: ["–"] },
        block: { at: [580, 100, 160, 76], title: "blok", lines: ["prazan"] },
        note: { at: [380, 298], text: "kontekst poznaje samo spisak CODECS" },
      },
      wires: { p: { from: "ctx", to: "plain" }, r: { from: "ctx", to: "runs" }, po: { from: "plain", to: "block" }, ro: { from: "runs", to: "block" } },
      steps: [
        { say: "Strategija ima dva posla koji moraju da odgovaraju jedan drugom, i oznaku. Zato je ovde trait, a ne jedna funkcija.", hl: ["trait Codec", "const CODECS"], on: ["plain", "runs"] },
        { say: "Prvi blok ima 12 bajtova. Kontekst ga daje <b>svakoj</b> strategiji, jer se unapred ne zna koja je bolja.", hl: ["(c.tag(), c.pack(data))"], on: ["ctx", "p", "r"], old: ["plain", "runs"], set: { ctx: { lines: ["aaaaaaaabbbb"] }, plain: { lines: ["12 bajtova"] }, runs: { lines: ["8a 4b: 4 bajta"] }, note: { text: "sažeto: 4 bajta umesto 12" } } },
        { say: "Pobeđuje kraći rezultat. Ispred podataka ide oznaka <code>R</code>, pa blok ima ukupno 5 bajtova.", hl: ["min_by_key(|(_, body)| body.len())", "[vec![tag], body].concat()"], ok: ["runs", "ro", "block"], dim: ["plain", "p", "po"], set: { block: { lines: ["R 8a 4b", "5 bajtova"] }, note: { text: "oznaka košta jedan bajt" } } },
        { say: "Pri čitanju se ne bira ništa: strategiju određuje oznaka zapisana u bloku. Program proverava da je vraćeno tačno ono što je upisano.", hl: [".find(|c| c.tag() == *tag)", "println!(\"{text}: {tag}"], out: ["aaaaaaaabbbb: R, 5 B, vraćeno isto: true"], ok: ["block", "runs"], dim: ["plain", "p", "po"], set: { ctx: { title: "read_block", lines: ["oznaka: R"] }, note: { text: "piše jedan program, čita možda drugi" } } },
        { say: "Drugi blok, <code>abcd</code>, nema ponavljanja. Svaki bajt bi postao par, pa bi „sažet“ bio dvostruko duži. Zato postoji strategija koja ne radi ništa, i ovde ona pobeđuje.", hl: ["data.chunk_by(|a, b| a == b)"], out: ["abcd: P, 5 B, vraćeno isto: true"], ok: ["plain", "po", "block"], bad: ["runs"], set: { ctx: { title: "write_block", lines: ["abcd"] }, plain: { lines: ["4 bajta"] }, runs: { lines: ["1a1b1c1d: 8"] }, block: { lines: ["P abcd", "5 bajtova"] }, note: { text: "u najgorem slučaju: jedan bajt više" } } },
        { say: "Blok sa oznakom koju ovaj program ne poznaje daje <code>None</code>. Tako izgleda fajl iz novijeg izdanja, i bolje je stati nego raspakovati ga pogrešnom strategijom.", hl: ["println!(\"nepoznata oznaka"], out: ["nepoznata oznaka: None"], bad: ["block"], dim: ["plain", "runs", "p", "r", "po", "ro"], set: { ctx: { title: "read_block", lines: ["oznaka: Z"] }, block: { lines: ["Z abc"] }, note: { text: "nijedna strategija nema oznaku Z" } } },
      ],
      uml: {
        rows: [["write_block", "Codec", "read_block"], ["Plain", "Runs"]],
        classes: {
          write_block: { kind: "fn", role: "Context" }, read_block: { kind: "fn", role: "Context" },
          Codec: { kind: "trait", role: "Strategy", methods: ["tag(): u8", "pack(data): Vec<u8>", "unpack(data): Vec<u8>"] },
          Plain: { kind: "struct", role: "ConcreteStrategy", methods: ["tag()", "pack(data)", "unpack(data)"] },
          Runs: { kind: "struct", role: "ConcreteStrategy", methods: ["tag()", "pack(data)", "unpack(data)"] },
        },
        relations: [["write_block", "uses", "Codec"], ["read_block", "uses", "Codec"], ["Plain", "implements", "Codec"], ["Runs", "implements", "Codec"]],
        note: "Dva konteksta koriste istu strategiju, u različito vreme, i između njih nema linije. Povezuje ih samo oznaka u podacima, a to na dijagramu klasa ne može da se vidi.",
      },
      article: [
        ["Problem", "<p>Jedan način za ceo fajl je loš kompromis: tekst se sažima, a slike koje su već sažete postaju duže. Izbor po bloku traži da se način može zameniti u toku rada, i da se zapamti.</p>"],
        ["Strategija koja ne radi ništa", "<p><code>Plain</code> izgleda suvišno, ali daje granicu: rezultat nikad nije duži za više od jedne oznake. Bez nje bi kontekst morao da ima poseban slučaj „nemoj da sažimaš“.</p>"],
        ["Zamka: oznaka je zauvek", "<p>Kad je jednom upisana u nečiji fajl, oznaka mora da važi dok postoji i taj fajl. Strategija sme da se izbaci iz upisa, ali njeno raspakivanje ostaje. Zato oznaka ne sme da bude mesto u nizu <code>CODECS</code>, koje se menja kad se doda nova.</p>"],
        ["U stvarnom kodu", "<p>Isti oblik imaju ZIP, gde uz svaki fajl piše broj načina sažimanja, i HTTP, gde to kaže zaglavlje <code>Content-Encoding</code>. Isprobavanje svih strategija je skupo, pa se pri velikim količinama proba samo mali deo bloka.</p>"],
      ],
    },
    {
      file: "sort_keys", title: "Sortiranje po koloni", height: 300,
      lead: "Korisnik klikne na zaglavlje kolone i spisak fajlova se preuredi. Sortiranje je uvek isto, a menja se samo odgovor na pitanje koji je od dva fajla prvi.",
      nodes: {
        ch: { at: [20, 50, 180, 70], title: "choose", lines: ["kolona: –"] },
        ord: { at: [280, 50, 220, 70], title: "Order", lines: ["–"] },
        sh: { at: [580, 50, 160, 70], title: "show", lines: ["sort_by"] },
        f1: { at: [90, 180, 180, 60], title: "plan", lines: ["40 kB, 2 dana"] }, f2: { at: [290, 180, 180, 60], title: "slika", lines: ["900 kB, 9 dana"] }, f3: { at: [490, 180, 180, 60], title: "beleške", lines: ["40 kB, 5 dana"] },
        note: { at: [380, 280], text: "početni redosled" },
      },
      wires: { a: { from: "ch", to: "ord" }, b: { from: "ord", to: "sh" } },
      steps: [
        { say: "Strategija je funkcija dva fajla, spakovana u <code>Box&lt;dyn Fn&gt;</code>. Pravi je <code>by</code>, od zatvorenja koje iz fajla izvuče ključ.", hl: ["type Order", "fn by<K: Ord>"], on: ["ord"] },
        { say: "Kolona „ime“ postaje strategija koja poredi imena. <code>show</code> je zove i ne zna o kojoj je koloni reč.", hl: ["\"ime\" =>", "files.sort_by(|a, b| order(a, b))"], out: ["beleške plan slika"], on: ["ch", "a", "ord", "b", "sh"], old: ["f1", "f2", "f3"], set: { ch: { lines: ["kolona: ime"] }, ord: { lines: ["po imenu"] }, f1: { title: "beleške", lines: ["40 kB, 5 dana"] }, f2: { title: "plan", lines: ["40 kB, 2 dana"] }, f3: { title: "slika", lines: ["900 kB, 9 dana"] }, note: { text: "po abecedi" } } },
        { say: "Za „najveći“ se strategije <b>slažu</b>: <code>reversed</code> okreće poređenje po veličini, a <code>then</code> dodaje drugo merilo za slučaj da prvo kaže „isto“.", hl: ["\"najveći\" =>", "order(b, a)"], on: ["ch", "ord"], set: { ch: { lines: ["kolona: najveći"] }, ord: { lines: ["veličina ↓, ime"] }, note: { text: "dva fajla imaju po 40 kB" } } },
        { say: "Slika je prva. Beleške i plan su iste veličine, pa odlučuje ime. Bez drugog merila bi među njima ostao redosled od prethodnog klika.", hl: ["first(a, b).then_with(|| second(a, b))"], out: ["slika beleške plan"], ok: ["f1"], on: ["f2", "f3"], set: { f1: { title: "slika", lines: ["900 kB, 9 dana"] }, f2: { title: "beleške", lines: ["40 kB, 5 dana"] }, f3: { title: "plan", lines: ["40 kB, 2 dana"] }, note: { text: "izjednačene deli ime" } } },
        { say: "„Najnoviji“ poredi broj dana. Ključ je broj, a ne tekst, i <code>by</code> to prihvata jer traži samo da tip ima redosled.", hl: ["\"najnoviji\" =>"], out: ["plan beleške slika"], on: ["ord", "b", "sh"], old: ["f1", "f2", "f3"], set: { ch: { lines: ["kolona: najnoviji"] }, ord: { lines: ["po danima"] }, f1: { title: "plan", lines: ["40 kB, 2 dana"] }, f2: { title: "beleške", lines: ["40 kB, 5 dana"] }, f3: { title: "slika", lines: ["900 kB, 9 dana"] }, note: { text: "manje dana je noviji fajl" } } },
        { say: "Naziv „boja“ nema strategiju. Pošto izbor vraća <code>Option</code>, nepoznata kolona se otkriva pre sortiranja, i spisak ostaje kakav je bio.", hl: ["_ => None", "None => println!"], out: ["nema kolone boja"], bad: ["ch"], dim: ["ord", "sh", "a", "b"], set: { ch: { lines: ["kolona: boja"] }, ord: { lines: ["–"] }, note: { text: "spisak je nepromenjen" } } },
      ],
      uml: {
        rows: [["choose", "Order", "show"], ["by", "reversed", "then", "File"]],
        classes: {
          choose: { kind: "fn", role: "Client" }, show: { kind: "fn", role: "Context" },
          Order: { kind: "type", role: "Strategy", fields: ["Box<dyn Fn(&File, &File) -> Ordering>"] },
          by: { kind: "fn", title: "by(key)" }, reversed: { kind: "fn", title: "reversed(order)" }, then: { kind: "fn", title: "then(first, second)" },
          File: { kind: "struct", fields: ["name: &str", "size: u32", "days: u32"] },
        },
        relations: [["choose", "creates", "Order", ""], ["show", "uses", "Order"], ["by", "creates", "Order"], ["reversed", "creates", "Order"], ["then", "creates", "Order"], ["show", "uses", "File"]],
        note: "Umesto klasa <b>ConcreteStrategy</b> stoje tri funkcije koje prave strategije. <code>reversed</code> i <code>then</code> ih i <b>primaju</b>, pa se od nekoliko malih delova dobije svaka kombinacija, bez novog tipa za svaku.",
      },
      article: [
        ["Problem", "<p>Bez zamenljivog koraka, <code>show</code> ima po jednu granu za svaku kolonu, a u svakoj isto sortiranje. Obrnut redosled bi broj grana udvostručio.</p>"],
        ["Zašto zatvorenje", "<p>Strategija ima jednu metodu i nema svoje ime ni podešavanja. Trait bi za svaku kolonu tražio strukturu i <code>impl</code>, a ovde je kolona jedan red. Poseban tip se isplati tek kad strategija ima više metoda, kao u prvom primeru.</p>"],
        ["Zamka: poređenje koje nije dosledno", "<p>Strategija mora da daje isti redosled ma kojim parom krenula. Zatvorenje koje na pitanje „ko je prvi“ odgovara slučajno, ili brojeve sa zarezom poredi tako da NaN ne liči ni na šta, sme da natera <code>sort_by</code> na paniku. Za brojeve sa zarezom postoji <a href=\"../../rust_patterns/total_order/index.html\">Total order for floats</a>.</p>"],
        ["U stvarnom kodu", "<p>Kad je kolona poznata pri pisanju, sve ovo zamenjuje <code>sort_by_key</code>, i on je sam primer ovog obrasca: algoritam je u biblioteci, a ključ predaješ ti. Za obrnut redosled postoji <code>std::cmp::Reverse</code>.</p>"],
      ],
    },
    {
      file: "retry_policy", title: "Koliko dugo čekati", height: 300,
      lead: "Poziv servisa ponekad ne uspe, pa se ponavlja. Koliko dugo čekati i kada odustati zavisi od posla, a u testu ne treba čekati uopšte.",
      nodes: {
        ctx: { at: [30, 70, 190, 76], title: "retry", lines: ["pokušaj: 1"] },
        pol: { at: [300, 70, 210, 76], title: "impl Backoff", lines: ["–"] },
        wait: { at: [580, 70, 160, 76], title: "čekanja", lines: ["[]"] },
        note: { at: [380, 230], text: "posao uspeva tek iz petog pokušaja" },
      },
      wires: { a: { from: "ctx", to: "pol", label: "wait(n)" }, b: { from: "pol", to: "wait" } },
      steps: [
        { say: "Strategija na pitanje „koliko da čekam pre sledećeg pokušaja“ odgovara brojem, ili sa <code>None</code>: odustani. I odustajanje je dakle njena odluka.", hl: ["trait Backoff", "mut policy: impl Backoff"], on: ["ctx", "pol"] },
        { say: "<code>Fixed</code> čeka uvek isto, najviše tri puta. Posao bi uspeo iz petog pokušaja, pa se odustaje na četvrtom.", hl: ["(n <= self.times).then_some", "\"stalno\","], out: ["stalno: odustaje, čekanja [100, 100, 100]"], bad: ["ctx"], on: ["pol"], set: { ctx: { lines: ["pokušaj: 4, dosta"] }, pol: { title: "Fixed", lines: ["times: 3"] }, wait: { lines: ["100 100 100"] }, note: { text: "ukupno čekanje: 300 ms" } } },
        { say: "<code>Doubling</code> svaki put udvostruči čekanje. Strategija se pri tom <b>menja</b>, pamti sledeće čekanje i ostatak vremena, i zato metoda prima <code>&amp;mut self</code>.", hl: ["self.next *= 2", "\"dvostruko\","], out: ["dvostruko: uspeh iz pokušaja 5, čekanja [50, 100, 200, 400]"], ok: ["ctx", "wait"], on: ["pol"], set: { ctx: { lines: ["pokušaj: 5, uspeh"] }, pol: { title: "Doubling", lines: ["ostalo 250 ms"] }, wait: { lines: ["50 100 200 400"] }, note: { text: "ukupno 750 ms, od dozvoljenih 1000" } } },
        { say: "Ista strategija sa manje vremena. Posle 50 i 100 ostaje 50 ms, a sledeće čekanje bi bilo 200, pa <code>checked_sub</code> vrati <code>None</code> i odustaje se odmah, bez čekanja koje ne bi pomoglo.", hl: ["self.budget.checked_sub(millis)?", "\"kratak rok\","], out: ["kratak rok: odustaje, čekanja [50, 100]"], bad: ["ctx"], on: ["pol"], set: { ctx: { lines: ["pokušaj: 3, dosta"] }, pol: { lines: ["ostalo 50 ms"] }, wait: { lines: ["50 100"] }, note: { text: "200 ms ne staje u 50" } } },
        { say: "Test predaje zatvorenje koje uvek vraća nulu. Zahvaljujući opštem <code>impl</code>-u, svaka takva funkcija je već <code>Backoff</code>, pa test ne traje ništa.", hl: ["Backoff for F {", "\"test\","], out: ["test: uspeh iz pokušaja 5, čekanja [0, 0, 0, 0]"], ok: ["ctx", "pol"], set: { ctx: { lines: ["pokušaj: 5, uspeh"] }, pol: { title: "|_| Some(0)", lines: ["zatvorenje"] }, wait: { lines: ["0 0 0 0"] }, note: { text: "ista petlja, bez čekanja" } } },
      ],
      uml: {
        rows: [["main", "retry", "Backoff"], ["Fixed", "Doubling"]],
        classes: {
          main: { kind: "fn", role: "Client" }, retry: { kind: "fn", title: "retry<B: Backoff>", role: "Context" },
          Backoff: { kind: "trait", role: "Strategy", methods: ["wait(&mut self, n: u32): Option<u32>"] },
          Fixed: { kind: "struct", role: "ConcreteStrategy", fields: ["millis: u32", "times: u32"], methods: ["wait(n)"] },
          Doubling: { kind: "struct", role: "ConcreteStrategy", fields: ["next: u32", "budget: u32"], methods: ["wait(n)"] },
        },
        relations: [["main", "uses", "retry"], ["retry", "uses", "Backoff"], ["Fixed", "implements", "Backoff"], ["Doubling", "implements", "Backoff"]],
        note: "Kontekst je funkcija, pa strategiju ne čuva nego je dobija kao parametar: isprekidana strelica umesto romba. Treća strategija, zatvorenje, nema svoje ime i zato je nema na crtežu.",
      },
      article: [
        ["Problem", "<p>Petlja sa ponavljanjem se lako prepiše na deset mesta, svaki put sa drugim brojevima. Kad treba promeniti pravilo, neka mesta ostanu stara, a testovi traju onoliko koliko i čekanja.</p>"],
        ["Izbor pri prevođenju", "<p><code>impl Backoff</code> pravi po jednu verziju funkcije <code>retry</code> za svaku strategiju, bez <code>Box</code>-a. To je dovoljno kad strategiju bira programer. Kad je bira podešavanje, treba <code>Box&lt;dyn Backoff&gt;</code>, kao u prvom primeru. Razlika je opisana na stranici <a href=\"../../rust_patterns/dispatch/index.html\">Enum, dyn i generics</a>.</p>"],
        ["Zamka: strategija sa stanjem", "<p><code>Doubling</code> se troši. Ista vrednost upotrebljena za drugi posao krenula bi od velikog čekanja i praznog roka. Zato je <code>retry</code> uzima u svoje vlasništvo, i ne može slučajno da se upotrebi dvaput.</p>"],
        ["U stvarnom kodu", "<p>Čekanju se dodaje i slučajan deo, da svi klijenti ne pokušaju u istom trenutku: <a href=\"../../architecture/retry_backoff/index.html\">Retry with backoff and jitter</a>. Ovde ga nema, da bi ispis uvek bio isti.</p>"],
      ],
    },
  ],
});
