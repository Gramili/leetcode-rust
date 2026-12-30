// Decorator: UML osnovnog primera i tri cela programa. Oblik je opisan u scripts/dev/OBRASCI.md („Primeri i UML“).
LC.examples({
  uml: {
    file: "decorator",
    rows: [["receipt", "Price"], ["Base", "Discount", "Coupon", "Delivery"]],
    classes: {
      receipt: { kind: "fn", role: "Client" },
      Price: { kind: "trait", role: "Component", methods: ["amount(): u32"] },
      Base: { kind: "struct", role: "ConcreteComponent", fields: ["0: u32"], methods: ["amount(): u32"] },
      Discount: { kind: "struct", title: "Discount<P>", role: "Decorator", fields: ["0: P"], methods: ["amount(): u32"] },
      Coupon: { kind: "struct", title: "Coupon<P>", role: "Decorator", fields: ["0: P"], methods: ["amount(): u32"] },
      Delivery: { kind: "struct", title: "Delivery<P>", role: "Decorator", fields: ["0: P"], methods: ["amount(): u32"] },
    },
    relations: [
      ["receipt", "uses", "Price"],
      ["Base", "implements", "Price"], ["Discount", "implements", "Price"], ["Coupon", "implements", "Price"], ["Delivery", "implements", "Price"],
      ["Discount", "owns", "Price", "P"],
    ],
    note: "Prepoznaje se po dve veze između istih klasa: <code>Discount</code> <b>jeste</b> <code>Price</code> (isprekidana, sa trouglom) i <b>ima</b> jedan <code>Price</code> (puna, sa rombom). Isti romb imaju i <code>Coupon</code> i <code>Delivery</code>; nacrtan je jednom, da se linije ne umnože. <code>Base</code> ga nema, i na njemu se lanac završava.",
    sequence: {
      actors: ["receipt", "Delivery", "Discount", "Base"],
      messages: [
        ["receipt", "Delivery", "amount()"], ["Delivery", "Discount", "amount()"], ["Discount", "Base", "amount()"],
        ["Base", "Discount", "2000", "back"], ["Discount", "Delivery", "2000 − 200 = 1800", "back"], ["Delivery", "receipt", "1800 + 300 = 2100", "back"],
      ],
    },
    sequenceNote: "Slučaj <code>Delivery(Discount(Base(2000)))</code>. Pozivi idu ka unutra, a iznos se menja tek u povratku, od najdubljeg sloja ka spolja. Zato je sloj najbliži ceni prvi u računu.",
  },
  list: [
    {
      file: "http_client", title: "HTTP klijent", height: 270,
      lead: "Servis ponekad ne odgovori iz prve, a iste stranice se traže više puta. Ponavljanje i keš su dva omotača oko istog poziva, i nijedan ne zna za drugog.",
      nodes: {
        show: { at: [16, 100, 110, 60], title: "show", lines: ["klijent"] },
        cache: { at: [186, 90, 150, 80], title: "Cache", lines: ["zapamćeno: 0"] },
        retry: { at: [396, 90, 150, 80], title: "Retry", lines: ["times: 3"] },
        net: { at: [606, 90, 138, 80], title: "Network", lines: ["calls: 0"] },
        note: { at: [380, 226], text: "omotač spolja prvi dobija poziv" },
      },
      wires: {
        a: { from: "show", to: "cache" }, b: { from: "cache", to: "retry" }, c: { from: "retry", to: "net" },
      },
      steps: [
        { say: "Klijent se slaže iznutra ka spolja: mreža, pa <code>Retry</code> oko nje, pa <code>Cache</code> oko svega. Sva tri tipa su <code>Fetch</code>.", hl: ["let network", "let retry", "let client"], on: ["cache", "retry", "net"] },
        { say: "Prvi poziv stiže u keš. Tamo nema ničega za <code>/cene</code>, pa se pita sloj ispod.", hl: ["show(&client); // prvi put", "self.inner.get(url)?"], on: ["show", "a", "cache"], set: { note: { text: "keš je prazan, poziv ide dalje" } } },
        { say: "<code>Retry</code> zove mrežu, a ona prvi put vrati grešku.", hl: ["let mut last", "return Err(\"isteklo"], out: ["mreža: poziv 1"], on: ["b", "retry", "c"], bad: ["net"], set: { net: { lines: ["calls: 1"] }, note: { text: "greška stiže do Retry i tu staje" } } },
        { say: "Omotač sme da unutrašnji poziv <b>ponovi</b>. Drugi put mreža odgovori, i petlja staje na sledećoj proveri.", hl: ["// novi pokušaj"], out: ["mreža: poziv 2"], on: ["c", "retry"], ok: ["net"], set: { net: { lines: ["calls: 2"] }, note: { text: "drugi pokušaj uspeva" } } },
        { say: "Keš vidi samo uspeh. Pamti telo i vraća ga; da su sva tri pokušaja pala, <code>?</code> bi izašao pre upisa, pa se greška ne bi zapamtila.", hl: [".insert(url.into()", "println!(\"stiglo"], out: ["stiglo: sadržaj /cene"], ok: ["cache", "a"], set: { cache: { lines: ["zapamćeno: 1"] }, note: { text: "u keš ulazi samo uspešan odgovor" } } },
        { say: "Drugi put omotač unutrašnji poziv <b>preskače</b>. Mreža ostaje na dva poziva, a klijent razliku ne vidi.", hl: ["show(&client); // drugi put", "println!(\"keš: pogodak\")"], out: ["keš: pogodak", "stiglo: sadržaj /cene"], ok: ["cache", "a"], dim: ["retry", "net", "b", "c"], set: { note: { text: "Retry i Network se ne zovu" } } },
      ],
      uml: {
        rows: [["show", "Fetch"], ["Network", "Retry", "Cache"]],
        classes: {
          show: { kind: "fn", role: "Client" },
          Fetch: { kind: "trait", role: "Component", methods: ["get(url: &str): Result"] },
          Network: { kind: "struct", role: "ConcreteComponent", fields: ["calls: Cell<u32>"], methods: ["get(url: &str): Result"] },
          Retry: { kind: "struct", title: "Retry<F>", role: "Decorator", fields: ["inner: F", "times: u32"], methods: ["get(url: &str): Result"] },
          Cache: { kind: "struct", title: "Cache<F>", role: "Decorator", fields: ["inner: F", "saved: RefCell<HashMap>"], methods: ["get(url: &str): Result"] },
        },
        relations: [["show", "uses", "Fetch"], ["Network", "implements", "Fetch"], ["Retry", "implements", "Fetch"], ["Cache", "implements", "Fetch"], ["Retry", "owns", "Fetch", "inner"], ["Cache", "owns", "Fetch", "inner"]],
        note: "Oba omotača imaju romb ka <code>Fetch</code>, a ne ka <code>Network</code>. Zato mogu da stoje jedan oko drugog, u bilo kom redosledu.",
      },
      article: [
        ["Problem", "<p>Ponavljanje i keš su potrebni na mnogo mesta, ali ne svuda: plaćanje se ne kešira, a test ne treba da čeka tri pokušaja. Kad oba žive u samom klijentu, on dobije podešavanje za svaku kombinaciju, i svaka izmena keša dira kod koji priča sa mrežom.</p>"],
        ["Zašto baš omotač", "<p>Oba dodatka odlučuju <b>da li</b> i <b>koliko puta</b> se zove original. To ne može korak koji samo menja gotov odgovor: ponavljanju treba ceo unutrašnji objekat, a keš mora da stigne pre njega.</p>"],
        ["Redosled", "<p>Ovde je keš spolja. Obrnuto, <code>Retry</code> oko <code>Cache</code>, radi isto za uspešne odgovore, ali svaki pokušaj prvo ponovo pretražuje keš. Dva sloja sa različitim ishodom bila bi merenje vremena i ponavljanje: spolja meri ukupno čekanje, a unutra svaki pokušaj posebno.</p>"],
        ["U stvarnom kodu", "<p>Pravo ponavljanje čeka između pokušaja, i to sve duže; vidi <a href=\"../../architecture/retry_backoff/index.html\">Retry with backoff and jitter</a>. Ponavljaju se samo pozivi koji smeju da se izvrše dvaput. Ovaj keš nikad ne ističe, pa bi u dugotrajnom programu trebalo ograničiti i starost i broj zapisa.</p>"],
      ],
    },
    {
      file: "checked_writer", title: "Upis sa kontrolnim zbirom", height: 270,
      lead: "Uz izveštaj treba zapisati koliko ima bajtova i njegov kontrolni zbir. Funkcija koja piše izveštaj ne treba da zna ni za jedno.",
      nodes: {
        report: { at: [16, 100, 110, 60], title: "report", lines: ["klijent"] },
        sum: { at: [186, 90, 150, 80], title: "Checksum", lines: ["sum: 0"] },
        count: { at: [396, 90, 150, 80], title: "Counted", lines: ["bytes: 0"] },
        vec: { at: [606, 90, 138, 80], title: "Vec<u8>", lines: ["prazan"] },
        note: { at: [380, 226], text: "sva tri sloja su Write" },
      },
      wires: { a: { from: "report", to: "sum" }, b: { from: "sum", to: "count" }, c: { from: "count", to: "vec" } },
      steps: [
        { say: "Ovde interfejs nije naš: <code>Write</code> je iz standardne biblioteke. Omotači ga implementiraju, pa staju oko fajla, mrežne veze ili, kao ovde, oko niza u memoriji.", hl: ["let counted", "let mut out"], on: ["sum", "count", "vec"] },
        { say: "<code>report</code> piše prvi red. Za njega je <code>out</code> samo nešto u šta se piše.", hl: ["report(&mut out)?", "\"januar 120\""], on: ["report", "a"], set: { note: { text: "red ima 11 bajtova, sa znakom za novi red" } } },
        { say: "Podaci prvo prođu do dna. <code>Counted</code> broji onoliko koliko je unutrašnji <b>stvarno primio</b>, a ne koliko mu je ponuđeno: <code>write</code> sme da upiše i samo deo.", hl: ["self.bytes += n"], on: ["b", "c", "count"], ok: ["vec"], set: { count: { lines: ["bytes: 11"] }, vec: { lines: ["1 red"] } } },
        { say: "Isto pravilo važi i za zbir: u njega ulazi samo <code>data[..n]</code>. Inače bi se ostatak, koji se šalje ponovo, uračunao dvaput.", hl: ["for &b in &data[..n]", "self.sum ="], on: ["sum"], old: ["count", "vec"], set: { sum: { lines: ["sum: posle 11 b"] }, note: { text: "zbir se računa od istih 11 bajtova" } } },
        { say: "Drugi red prođe istim putem. Na kraju svaki sloj ima svoj podatak, a do njega se dolazi kroz polja: <code>out.inner.bytes</code>.", hl: ["\"februar 95\"", "println!(\"bajtova", "println!(\"zbir"], out: ["bajtova: 22", "zbir: 805d1db9"], ok: ["sum", "count"], set: { count: { lines: ["bytes: 22"] }, sum: { lines: ["sum: 805d1db9"] }, vec: { lines: ["2 reda"] }, note: { text: "svaki sloj čuva samo svoj rezultat" } } },
        { say: "Na dnu je običan niz, nepromenjen: omotači su samo gledali šta prolazi.", hl: ["println!(\"redova"], out: ["redova: 2"], ok: ["vec"], old: ["sum", "count"], set: { note: { text: "original se dobija nazad, neizmenjen" } } },
      ],
      uml: {
        rows: [["report", null], ["Checksum", "Counted"]],
        classes: {
          report: { kind: "fn", role: "Client" },
          Checksum: { kind: "struct", title: "Checksum<W>", role: "Decorator", fields: ["inner: W", "sum: u32"], methods: ["write(data: &[u8]): Result<usize>", "flush(): Result<()>"] },
          Counted: { kind: "struct", title: "Counted<W>", role: "Decorator", fields: ["inner: W", "bytes: usize"], methods: ["write(data: &[u8]): Result<usize>", "flush(): Result<()>"] },
        },
        relations: [["report", "uses", "Checksum"], ["Checksum", "owns", "Counted"]],
        note: "Uloga <b>Component</b> je <code>std::io::Write</code>, iz standardne biblioteke, pa nije na crtežu: oba omotača ga implementiraju. Romb ovde prikazuje sastavljen objekat iz <code>main</code>-a. U samoj strukturi piše <code>W</code>, dakle unutra može da stoji bilo koji <code>Write</code>.",
      },
      article: [
        ["Problem", "<p>Broj bajtova i zbir mogu da se izračunaju i posle, ponovnim čitanjem gotovog fajla. To je drugi prolaz kroz iste podatke, a kod mrežne veze ga ni nema: ono što je otišlo ne može ponovo da se pročita.</p>"],
        ["Zamka: write i deo podataka", "<p><code>write</code> vraća koliko je bajtova primio, i to sme da bude manje od ponuđenog. <code>writeln!</code> i <code>write_all</code> zato šalju ostatak ponovo. Omotač koji bi računao sa <code>data.len()</code> radio bi tačno nad nizom u memoriji, a pogrešno nad mrežnom vezom, pa takvu grešku test sa <code>Vec</code> ne uhvati.</p>"],
        ["Prosleđivanje", "<p>Omotač mora da prosledi i <code>flush</code>, iako sam nema šta da isprazni. Kad bi samo vratio <code>Ok(())</code>, <code>BufWriter</code> ispod njega ne bi dobio nalog da isprazni bafer.</p>"],
        ["U stvarnom kodu", "<p>Isti oblik imaju <code>BufWriter</code> i <code>LineWriter</code> iz standardne biblioteke. Zbir u ovom primeru je samo za prikaz; za otkrivanje oštećenja se uzima gotov CRC, a za zaštitu od namerne izmene kriptografski heš.</p>"],
      ],
    },
    {
      file: "audited_store", title: "Dozvole i dnevnik", height: 300,
      lead: "Brisanje dokumenta traži dozvolu, a svaki pokušaj treba da ostane zapisan. Ista dva omotača, složena drugim redom, daju dnevnik u kome odbijenih pokušaja nema.",
      nodes: {
        t1: { at: [70, 30], text: "dnevnik spolja" }, t2: { at: [70, 170], text: "dnevnik unutra" },
        a1: { at: [150, 44, 170, 70], title: "Audited", lines: ["zapisa: 0"] }, g1: { at: [370, 44, 150, 70], title: "Guarded", lines: ["samo ana"] }, d1: { at: [570, 44, 160, 70], title: "Documents", lines: ["7, 8"] },
        g2: { at: [150, 184, 170, 70], title: "Guarded", lines: ["samo ana"], hidden: true }, a2: { at: [370, 184, 150, 70], title: "Audited", lines: ["zapisa: 0"], hidden: true }, d2: { at: [570, 184, 160, 70], title: "Documents", lines: ["7, 8"], hidden: true },
      },
      wires: { x1: { from: "a1", to: "g1" }, y1: { from: "g1", to: "d1" }, x2: { from: "g2", to: "a2" }, y2: { from: "a2", to: "d2" } },
      steps: [
        { say: "Prvi raspored: dnevnik je spolja, a provera između njega i dokumenata.", hl: ["let outside"], on: ["a1", "g1", "d1"] },
        { say: "Marko pokušava da obriše dokument 7. Provera ga odbije i <b>ne pozove</b> unutrašnji sloj.", hl: ["return Err(format!(\"{user} nema", "outside.delete(\"marko\""], out: ["Err(\"marko nema dozvolu\")"], bad: ["g1"], on: ["x1"], dim: ["d1", "y1"] },
        { say: "Greška se vraća kroz dnevnik, koji je spolja, pa je pokušaj zapisan.", hl: ["let result = self.inner.delete", "self.log.borrow_mut().push"], ok: ["a1"], old: ["g1"], set: { a1: { lines: ["zapisa: 1"] } } },
        { say: "Ana ima dozvolu, poziv stiže do dna i dokument je obrisan. Dnevnik ima oba pokušaja.", hl: ["outside.delete(\"ana\"", "self.0.delete(user, doc)", "retain(|id|"], out: ["Ok(())", "dnevnik spolja: [\"marko 7 odbijeno\", \"ana 7 obrisano\"]"], ok: ["a1", "g1", "d1", "x1", "y1"], set: { a1: { lines: ["zapisa: 2"] }, d1: { lines: ["8"] } } },
        { say: "Drugi raspored: iste strukture, samo je sada provera spolja.", hl: ["let inside"], show: ["g2", "a2", "d2"], on: ["g2", "a2", "d2"], dim: ["a1", "g1", "d1"] },
        { say: "Marko je opet odbijen, ali poziv nije ni stigao do dnevnika. Program radi, a trag o pokušaju ne postoji. Tu grešku ne prijavi ni prevodilac ni test koji proverava samo odgovor.", hl: ["inside.delete(\"marko\"", "println!(\"dnevnik unutra"], out: ["Err(\"marko nema dozvolu\")", "dnevnik unutra: []"], bad: ["g2", "a2"], dim: ["d2", "x2", "y2"], set: { a2: { lines: ["prazan"] } } },
      ],
      uml: {
        rows: [["Store"], ["Documents", "Guarded", "Audited"]],
        classes: {
          Store: { kind: "trait", role: "Component", methods: ["delete(user: &str, doc: u32): Result"] },
          Documents: { kind: "struct", role: "ConcreteComponent", fields: ["ids: RefCell<Vec<u32>>"], methods: ["delete(..): Result"] },
          Guarded: { kind: "struct", title: "Guarded<S>", role: "Decorator", fields: ["0: S"], methods: ["delete(..): Result"] },
          Audited: { kind: "struct", title: "Audited<S>", role: "Decorator", fields: ["inner: S", "log: RefCell<Vec<String>>"], methods: ["delete(..): Result"] },
        },
        relations: [["Documents", "implements", "Store"], ["Guarded", "implements", "Store"], ["Audited", "implements", "Store"], ["Guarded", "owns", "Store", "S"], ["Audited", "owns", "Store", "inner"]],
        note: "Dijagram klasa je isti za oba rasporeda. Redosled slojeva je osobina <b>objekta</b>, a ne tipova, pa ga treba tražiti na mestu gde se objekat sastavlja, ovde u <code>main</code>.",
      },
      article: [
        ["Problem", "<p>Skladište treba da ostane samo skladište. Kad se u njegovu metodu upišu i dozvole i dnevnik, isti spisak provera mora da stoji u svakoj metodi, i zaboravljena provera u jednoj od njih ne liči na grešku.</p>"],
        ["Redosled je odluka", "<p>Dnevnik spolja odgovara na pitanje „ko je šta <b>pokušao</b>“, a unutra na „šta je stvarno <b>urađeno</b>“. Oba pitanja imaju smisla, ali za bezbednost treba prvo. Zato slaganje stoji na jednom mestu, sa testom koji proverava zapis o <b>odbijenom</b> pokušaju.</p>"],
        ["Kako se red može zaštititi", "<p>Funkcija <code>open_store(documents) -&gt; Audited&lt;Guarded&lt;Documents&gt;&gt;</code> vraća gotov raspored. Ako su polja omotača privatna u svom modulu, drugačiji raspored niko spolja ne može da napravi.</p>"],
        ["U stvarnom kodu", "<p>Ovako rade slojevi u bibliotekama za veb servere: provera prijave, dnevnik i ograničenje broja zahteva su omotači oko iste obrade. I tamo je redosled slojeva čest izvor grešaka.</p>"],
      ],
    },
  ],
});
