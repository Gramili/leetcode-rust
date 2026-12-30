// Singleton: UML osnovnog primera i tri cela programa. Oblik je opisan u scripts/dev/OBRASCI.md („Primeri i UML“).
LC.examples({
  uml: {
    file: "singleton",
    rows: [["run", "Module", "Ids"]],
    classes: {
      run: { kind: "fn" },
      Module: { kind: "struct", role: "Client", methods: ["issue(): u64"] },
      Ids: { kind: "struct", role: "Singleton", fields: ["static INSTANCE: Ids", "next: AtomicU64"], methods: ["instance(): &'static Ids", "next_id(): u64"] },
    },
    relations: [["run", "uses", "Module"], ["Module", "uses", "Ids"]],
    note: "<code>Module</code> nema nijedno polje, pa ni vezu sa rombom: da koristi <code>Ids</code> vidi se samo iz tela metode. Baš ta isprekidana strelica je cena obrasca. U knjizi je <code>instance</code> statično polje klase; ovde je <code>static</code> pored strukture, jer struktura u Rustu ne može da sadrži statično polje.",
    sequence: {
      actors: ["prodaja: Module", "servis: Module", "Ids"],
      messages: [
        ["prodaja: Module", "Ids", "Ids::instance()"], ["Ids", "prodaja: Module", "&'static Ids", "back"], ["prodaja: Module", "Ids", "next_id()"], ["Ids", "prodaja: Module", "1", "back"],
        ["servis: Module", "Ids", "Ids::instance()"], ["Ids", "servis: Module", "isti &'static Ids", "back"], ["servis: Module", "Ids", "next_id()"], ["Ids", "servis: Module", "2", "back"],
      ],
    },
    sequenceNote: "Dva modula nemaju ništa zajedničko osim što oba zovu <code>instance()</code>, a brojevi se ipak nastavljaju. Prva poruka ne pravi objekat: vrednost u <code>static</code> postoji od početka programa.",
  },
  list: [
    {
      file: "app_settings", title: "Podešavanja programa", height: 280,
      lead: "Podešavanja se saznaju tek kad program krene, a posle toga ne smeju da se menjaju. Problem su dva trenutka: čitanje pre upisa i drugi upis.",
      nodes: {
        main: { at: [16, 90, 200, 80], title: "Settings::install", lines: ["čeka"] },
        cell: { at: [290, 80, 210, 100], title: "SETTINGS", lines: ["OnceLock", "prazno"] },
        log: { at: [580, 90, 164, 80], title: "log_path", lines: ["čita"] },
        note: { at: [380, 246], text: "mesto postoji, vrednosti još nema" },
      },
      wires: { a: { from: "main", to: "cell" }, b: { from: "log", to: "cell" } },
      steps: [
        { say: "Neko čita pre nego što su podešavanja učitana. <code>get</code> vraća <code>None</code>, pa se to vidi i može da se obradi. Da je tu <code>get_or_init</code> sa početnim vrednostima, one bi se ovim čitanjem <b>zauvek</b> upisale.", hl: ["// prerano", "None => \"podešavanja"], out: ["podešavanja nisu učitana"], on: ["log", "b"], bad: ["cell"] },
        { say: "Neispravan tekst pada pre poziva <code>set</code>, pa mesto ostaje prazno i sme da se pokuša ponovo.", hl: [".ok_or(\"fali folder\")?", "Settings::install(\"8080\")"], out: ["Err(\"fali folder\")"], bad: ["main"], set: { main: { lines: ["8080"] }, note: { text: "ništa nije upisano" } } },
        { say: "Ispravan upis. <code>set</code> prima samo <code>&amp;self</code>, iako menja, i radi ispravno i kad dve niti pokušaju istovremeno: jedna uspe, druga dobije grešku.", hl: [".set(Settings { port, folder })", "Settings::install(\"8080 /var/app\")"], out: ["Ok(())"], on: ["main", "a"], ok: ["cell"], set: { main: { lines: ["8080 /var/app"] }, cell: { lines: ["OnceLock", "8080 /var/app"] }, note: { text: "od sada je samo za čitanje" } } },
        { say: "Isti poziv kao na početku sada daje putanju. Funkciji ništa nije predato; do podešavanja je došla sama.", hl: ["// na vreme", "Some(s) => format!"], out: ["/var/app/8080.log"], on: ["log", "b"], ok: ["cell"], set: { log: { lines: ["8080.log"] } } },
        { say: "Drugi upis je odbijen, a <code>set</code> odbijenu vrednost vraća, da se u poruci vidi šta je izgubljeno. Tiho preskakanje bi značilo da neko misli da je promenio port.", hl: [".map_err(|lost|", "Settings::install(\"9090 /tmp\")"], out: ["Err(\"već upisano, odbijen 9090\")"], bad: ["main", "a"], old: ["cell"], set: { main: { lines: ["9090 /tmp"] }, note: { text: "prvi upis važi" } } },
        { say: "Vrednost je ostala ista. Zato svako ko je već uzeo <code>&amp;'static Settings</code> može da je drži koliko hoće.", hl: ["// i posle odbijenog upisa"], out: ["/var/app/8080.log"], on: ["log"], ok: ["cell", "b"] },
      ],
      uml: {
        rows: [["log_path", "Settings"]],
        classes: {
          log_path: { kind: "fn", role: "Client" },
          Settings: { kind: "struct", role: "Singleton", fields: ["static SETTINGS: OnceLock<Settings>", "port: u16", "folder: String"], methods: ["install(text: &str): Result", "get(): Option<&'static Settings>"] },
        },
        relations: [["log_path", "uses", "Settings"]],
        note: "Singleton iz knjige ima jednu statičnu metodu. Ovde su dve, jer podaci dolaze spolja: <code>install</code> može da ne uspe i zove se jednom, a <code>get</code> se zove svuda.",
      },
      article: [
        ["Problem", "<p>Podešavanja su potrebna na dnu programa, a poznata su na vrhu. Predavanje kroz deset funkcija kojima ne trebaju je dosadno, a obična promenljiva dostupna svima bi mogla da se promeni usred rada.</p>"],
        ["Zašto OnceLock", "<p>On dozvoljava tačno jedan upis, a čitanje posle toga ne traži bravu i daje <code>&amp;'static</code>. Sa <code>Mutex</code>-om bi svako čitanje čekalo na bravu, a tip ne bi govorio da se vrednost više ne menja.</p>"],
        ["Zamka: redosled pokretanja", "<p>Čitanje pre upisa je moguće uvek, jer ga tip ne zabranjuje. Pomaže da <code>install</code> bude prvi red u <code>main</code>-u, i da se <code>None</code> ne zamenjuje tiho nekom početnom vrednošću.</p>"],
        ["Bolje, kad može", "<p>Većini funkcija ne trebaju podešavanja nego jedan podatak iz njih. <code>fn log_path(folder: &amp;Path, port: u16)</code> nema ni singleton ni <code>None</code>. Globalno mesto ostaje za ono što stvarno koristi svaki deo programa, na primer za dnevnik.</p>"],
      ],
    },
    {
      file: "letter_table", title: "Tabela po potrebi", height: 290,
      lead: "Tabela za prevođenje slova je uvek ista, pa nema smisla praviti je pri svakom pozivu. A ako je program ne koristi, ne treba je praviti ni jednom.",
      nodes: {
        call: { at: [16, 100, 170, 80], title: "to_latin", lines: ["još nije zvana"] },
        lazy: { at: [270, 90, 210, 100], title: "LETTERS", lines: ["LazyLock", "samo zatvorenje"] },
        table: { at: [560, 90, 184, 100], title: "Letters", lines: ["њ -> nj", "џ -> dž", "slova: 30"], hidden: true },
        note: { at: [380, 256], text: "tabela još ne postoji" },
      },
      wires: { a: { from: "call", to: "lazy" }, b: { from: "lazy", to: "table" } },
      steps: [
        { say: "Program radi, a tabele nema. U <code>static</code>-u je samo uputstvo kako da se napravi.", hl: ["static LETTERS", "println!(\"program radi\")"], out: ["program radi"], on: ["lazy"] },
        { say: "Prvi pristup. <code>LETTERS.convert</code> izgleda kao obično korišćenje vrednosti, ali se pre njega izvrši zatvorenje.", hl: ["// prvi pristup", "println!(\"pravim tabelu\")", "from.zip(to.split_whitespace())"], out: ["pravim tabelu"], show: ["table"], on: ["call", "a", "lazy", "b"], ok: ["table"], set: { call: { lines: ["њива"] }, lazy: { lines: ["LazyLock", "napravljeno"] }, note: { text: "ispis dolazi usred poziva" } } },
        { say: "Zatim ide sam posao. Jedno ćirilično slovo može da postane dva latinična, zato je vrednost u tabeli <code>&amp;str</code>, a ne <code>char</code>.", hl: ["out.push_str(latin)"], out: ["njiva"], ok: ["call"], on: ["table"], old: ["lazy"], set: { note: { text: "њ postaje nj" } } },
        { say: "Drugi poziv ne ispisuje „pravim tabelu“. Razmak i cifra nisu u tabeli i prelaze neizmenjeni.", hl: ["// tabela postoji", "None => out.push(letter)"], out: ["džep 2"], ok: ["call", "table"], old: ["lazy"], set: { call: { lines: ["џеп 2"] }, note: { text: "џ postaje dž, 2 ostaje 2" } } },
        { say: "Trideset slova, koliko ih azbuka i ima. <code>zip</code> staje na kraćem nizu bez ikakve greške, pa ovaj broj vredi proveriti u testu: zaboravljeno slovo bi samo tiho ostalo ćirilično.", hl: ["LETTERS.map.len()"], out: ["slova: 30"], ok: ["table"], dim: ["call", "a"], set: { note: { text: "jedna tabela, tri korišćenja" } } },
      ],
      uml: {
        rows: [["to_latin", "Letters"]],
        classes: {
          to_latin: { kind: "fn", role: "Client" },
          Letters: { kind: "struct", role: "Singleton", fields: ["static LETTERS: LazyLock<Letters>", "map: HashMap<char, &str>"], methods: ["convert(text: &str): String"] },
        },
        relations: [["to_latin", "uses", "Letters"]],
        note: "Metode <code>instance</code> nema. Njen posao, „napravi ako nema, pa vrati“, radi <code>LazyLock</code> pri svakom pristupu imenu <code>LETTERS</code>.",
      },
      article: [
        ["Problem", "<p>Tabela sa <code>HashMap</code> ne može da bude <code>const</code>, jer se za nju traži memorija na heap-u dok program radi. Bez odlaganja ostaju dva lošija izbora: praviti je pri svakom pozivu, ili je predavati kroz ceo program iako je uvek ista.</p>"],
        ["Zašto ovaj singleton ne smeta", "<p>Tabela je nepromenljiva i ne zavisi ni od čega spolja. Dva testa je mogu koristiti istovremeno i nijedan ne vidi trag drugog. Smetaju singletoni čije se stanje menja; to je u primeru „Kurs i testovi“.</p>"],
        ["LazyLock ili OnceLock", "<p><code>LazyLock</code> nosi zatvorenje sa sobom, pa je za vrednost koja se pravi bez ičega spolja. Kad podatak stiže tokom rada, kao podešavanja, koristi se <code>OnceLock</code>. Oba su u standardnoj biblioteci, <code>LazyLock</code> od izdanja 1.80.</p>"],
        ["Zamka", "<p>Ako zatvorenje izazove paniku, tabela se više ne pravi: i svaki sledeći pristup izaziva paniku. Zato u njemu ne treba da bude ničega što može da ne uspe, kao čitanje fajla.</p>"],
      ],
    },
    {
      file: "exchange_rate", title: "Kurs i testovi", height: 300,
      lead: "Dva testa su ispravna i svaki sam za sebe prolazi. Kad se puste zajedno, jedan padne, i to samo u jednom redosledu.",
      nodes: {
        inv: { at: [30, 30, 200, 70], title: "test_invoice", lines: ["očekuje 1170"] }, low: { at: [30, 160, 200, 70], title: "test_low_rate", lines: ["očekuje 1000"] },
        rate: { at: [400, 95, 150, 70], title: "RATE", lines: ["117"] },
        own: { at: [600, 95, 144, 70], title: "Rates", lines: ["100 i 117"], hidden: true },
        note: { at: [380, 274], text: "jedan kurs za ceo program" },
      },
      wires: { a: { from: "inv", to: "rate" }, b: { from: "low", to: "rate" } },
      steps: [
        { say: "Cena se računa iz evra i kursa, a u potpisu <code>global_price(euros)</code> stoji samo jedno od ta dva. Drugo je u <code>static</code>-u.", hl: ["static RATE", "fn global_price(euros: u32)"], on: ["rate"] },
        { say: "Prvi test računa po kursu 117 i prolazi.", hl: ["// pušten prvi", "global_price(10) == 1170"], out: ["račun: true"], ok: ["inv", "a"], on: ["rate"], set: { note: { text: "10 · 117 = 1170" } } },
        { say: "Drugom testu treba nizak kurs, pa ga postavi. I on prolazi, ali za sobom ostavlja 100.", hl: ["set_rate(100);", "global_price(10) == 1000"], out: ["nizak kurs: true"], ok: ["low"], on: ["b"], bad: ["rate"], set: { rate: { lines: ["100"] }, note: { text: "10 · 100 = 1000, kurs nije vraćen" } } },
        { say: "Isti prvi test, bez ijedne izmene, sada pada. <code>cargo test</code> pušta testove uporedo, pa bi se ovo dešavalo povremeno, a poruka bi pokazivala na test u kome greške nema.", hl: ["// pušten drugi"], out: ["račun: false"], bad: ["inv", "a", "rate"], set: { note: { text: "10 · 100 nije 1170" } } },
        { say: "Kad je kurs argument, svaki test ima svoj. Nema šta da se vrati, redosled ne znači ništa, a u potpisu piše od čega cena zavisi.", hl: ["fn price(euros: u32, rates: &Rates)", "let low = Rates", "let usual = Rates", "test_passed());"], out: ["sa predatim kursom: true"], show: ["own"], ok: ["own"], dim: ["inv", "low", "rate", "a", "b"], set: { note: { text: "RATE više nikome ne treba" } } },
      ],
      uml: {
        rows: [["test_invoice", "test_low_rate", "test_passed"], ["global_price", "price", "Rates"]],
        classes: {
          test_invoice: { kind: "fn" }, test_low_rate: { kind: "fn" }, test_passed: { kind: "fn" },
          global_price: { kind: "fn", title: "global_price(euros)", role: "čita static RATE" }, price: { kind: "fn", title: "price(euros, rates)" },
          Rates: { kind: "struct", fields: ["euro: u32"] },
        },
        relations: [["test_invoice", "uses", "global_price"], ["test_low_rate", "uses", "global_price"], ["test_passed", "uses", "price"], ["price", "uses", "Rates"]],
        note: "Leva polovina je sa singletonom, desna bez njega. Levo se dve strelice sastaju u istom promenljivom stanju, pa testovi utiču jedan na drugi. Desno je stanje na dijagramu <b>vidljivo</b>, kao klasa koju neko pravi i predaje.",
      },
      article: [
        ["Problem", "<p>Singleton koji se menja je skriveni argument svake funkcije koja ga čita i skriveni rezultat svake koja ga menja. U programu to može dugo da radi, a testovi prvi pokažu cenu, jer oni istu stvar traže u više stanja.</p>"],
        ["Zašto vraćanje nije dovoljno", "<p>Test može na kraju da vrati stari kurs. To ne pomaže kad se testovi izvršavaju istovremeno, a ni kad test padne pre poslednjeg reda. Puštanje sa <code>--test-threads=1</code> uklanja samo prvi od ta dva problema.</p>"],
        ["Kako se izlazi iz postojećeg koda", "<p>Prvo se napravi <code>price(euros, rates)</code>, a <code>global_price</code> ostane kao tanak omotač koji pročita <code>RATE</code> i pozove nju. Testovi odmah prelaze na novu, a ostali pozivi jedan po jedan. Omotač nestane kad ga niko više ne zove.</p>"],
        ["Brava ne rešava problem", "<p><code>Mutex</code> čuva da se kurs ne čita dok se upisuje. O tome da između dva računa niko ne promeni kurs ne govori ništa. Program je bez trke, a rezultat ipak zavisi od redosleda.</p>"],
      ],
    },
  ],
});
