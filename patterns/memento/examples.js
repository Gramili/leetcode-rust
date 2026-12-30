// Memento: UML osnovnog primera i tri cela programa. Oblik je opisan u scripts/dev/OBRASCI.md („Primeri i UML“).
LC.examples({
  uml: {
    file: "memento",
    rows: [["run"], ["History", "Snapshot", "Editor"]],
    classes: {
      run: { kind: "fn", role: "Client" },
      History: { kind: "struct", role: "Caretaker", fields: ["past: Vec<Snapshot>"], methods: ["remember(editor: &Editor)", "undo(editor: &mut Editor)"] },
      Snapshot: { kind: "struct", role: "Memento", fields: ["text: String", "cursor: usize"] },
      Editor: { kind: "struct", role: "Originator", fields: ["text: String", "cursor: usize", "zoom: u32"], methods: ["save(): Snapshot", "restore(snapshot)", "insert(word: &str)"] },
    },
    relations: [["run", "uses", "History"], ["run", "uses", "Editor"], ["History", "owns", "Snapshot", "*"], ["Editor", "creates", "Snapshot", ""]],
    note: "Istorija poseduje snimke, a pravi ih i čita samo uređivač. <code>Snapshot</code> nema nijednu metodu, a polja su mu privatna u modulu <code>editor</code>; tu granicu UML strelice ne pokazuju. <code>zoom</code> postoji u uređivaču, a u snimku ne, i to je namerno. <code>History</code> uz to zove <code>save</code> i <code>restore</code>, što radi lakšeg čitanja nije nacrtano.",
    sequence: {
      actors: ["run", "History", "Editor"],
      messages: [
        ["run", "History", "remember(&editor)"], ["History", "Editor", "save()"], ["Editor", "History", "Snapshot", "back"], ["run", "Editor", "insert(\"k\")"],
        ["run", "History", "undo(&mut editor)"], ["History", "Editor", "restore(snapshot)"],
      ],
    },
    sequenceNote: "Snimak se uzima <b>pre</b> izmene. Posle nje je kasno: vratilo bi se stanje sa već upisanim slovom.",
  },
  list: [
    {
      file: "game_save", title: "Sačuvana igra", height: 330,
      lead: "Igrač snimi igru pre teške borbe i učitava je dok ne uspe. Ne vraća se sve: broj poraza mora da ostane, inače učitavanje briše i njega.",
      nodes: {
        game: { at: [40, 50, 270, 130], title: "Game", lines: ["level: 2", "health: 100", "items: ključ", "deaths: 0"] },
        slot: { at: [450, 50, 270, 110], title: "slots: „pre zmaja“", lines: ["level: 2", "health: 100", "items: ključ"], hidden: true },
        note: { at: [380, 260], text: "igra pre borbe" },
      },
      wires: { s: { from: "game", to: "slot", shift: -14, hidden: true }, l: { from: "slot", to: "game", shift: -14, hidden: true } },
      steps: [
        { say: "Igrač je našao ključ i prešao na drugi nivo.", hl: ["game.find(\"ključ\")"], on: ["game"] },
        { say: "Igra sama pravi snimak i bira šta u njega ulazi. Torba se <b>kopira</b>, a <code>deaths</code> namerno ne ulazi.", hl: ["slots.insert(\"pre zmaja\", game.save())", "let items = self.items.clone()"], show: ["slot", "s"], on: ["s", "slot"], old: ["game"], set: { note: { text: "snimak nema broj poraza" } } },
        { say: "Prva borba: šteta je 150 i igrač gubi. Usput je uzeo i mač, ali snimak o tome ne zna ništa, jer ima svoju torbu.", hl: ["self.deaths +=", "uzeto posle snimanja"], out: ["borba: nivo 3, 0 %, [\"ključ\", \"mač\"], poraza 1"], hide: ["s"], bad: ["game"], old: ["slot"], set: { game: { lines: ["level: 3", "health: 0", "items: ključ, mač", "deaths: 1"] }, note: { text: "izgubljena borba" } } },
        { say: "Učitavanje vraća nivo, zdravlje i torbu. Poraz ostaje zabeležen: on pripada igraču, a ne položaju u igri.", hl: ["self.items = save.items.clone()", "game.load(save)"], out: ["učitano: nivo 2, 100 %, [\"ključ\"], poraza 1"], show: ["l"], on: ["l", "slot"], ok: ["game"], set: { game: { lines: ["level: 2", "health: 100", "items: ključ", "deaths: 1"] }, note: { text: "deaths se ne vraća na 0" } } },
        { say: "Druga borba: šteta je 60 i igrač preživi, sa 40 odsto zdravlja.", hl: ["self.health.saturating_sub(damage)"], out: ["borba: nivo 3, 40 %, [\"ključ\", \"mač\"], poraza 1"], hide: ["l"], on: ["game"], old: ["slot"], set: { game: { lines: ["level: 3", "health: 40", "items: ključ, mač", "deaths: 1"] }, note: { text: "ovog puta uspešno" } } },
        { say: "Isti snimak se učitava i drugi put. To može jer <code>load</code> snimak samo pozajmi; da ga je uzeo, sveska bi posle prvog učitavanja bila prazna.", hl: ["pub fn load(&mut self, save: &Save)"], out: ["učitano: nivo 2, 100 %, [\"ključ\"], poraza 1"], show: ["l"], on: ["l"], ok: ["slot", "game"], set: { game: { lines: ["level: 2", "health: 100", "items: ključ", "deaths: 1"] }, note: { text: "snimak je neizmenjen" } } },
      ],
      uml: {
        rows: [["Save", "Game"]],
        classes: {
          Save: { kind: "struct", role: "Memento", fields: ["level: u32", "health: u32", "items: Vec<&str>"] },
          Game: { kind: "struct", role: "Originator", fields: ["level: u32", "health: u32", "items: Vec<&str>", "deaths: u32"], methods: ["save(): Save", "load(save: &Save)", "find(item: &str)", "fight(damage: u32)"] },
        },
        relations: [["Game", "creates", "Save", ""], ["Game", "uses", "Save"]],
        note: "<b>Caretaker</b> nije klasa: dovoljna je <code>BTreeMap&lt;&amp;str, Save&gt;</code> u <code>main</code>-u. Uporedi polja dva tipa. Razlika, <code>deaths</code>, tačno je ono što učitavanje ne dira.",
      },
      article: [
        ["Problem", "<p>Kad bi <code>main</code> sam prepisivao polja, svako novo polje igre bi moralo da se doda i tamo. Zaboravljeno polje se ne vidi odmah: igra radi, samo se posle učitavanja ponaša čudno.</p>"],
        ["Šta ne ulazi u snimak", "<p>To je odluka, a ne propust. Broj poraza, podešavanja zvuka i ukupno vreme igranja ne pripadaju položaju u igri. Zato je <code>Save</code> poseban tip, a ne <code>Clone</code> cele igre.</p>"],
        ["Zamka: zajednička torba", "<p>U jezicima gde se liste dele po referenci, snimak bez kopiranja torbe bi posle borbe imao i mač. U Rustu to ne prolazi neprimećeno: <code>Vec</code> ima jednog vlasnika, pa <code>clone</code> mora da se napiše.</p>"],
        ["U stvarnom kodu", "<p>Snimak se upisuje u fajl i čita ga i novija verzija igre. Zato fajl treba da nosi broj verzije, a nova polja podrazumevanu vrednost; vidi <a href=\"../../architecture/expand_contract/index.html\">Expand and contract migration</a>.</p>"],
      ],
    },
    {
      file: "stock_transaction", title: "Sve ili ništa", height: 320,
      lead: "Porudžbina skida više artikala sa zaliha. Ako za poslednji nema dovoljno, ni prvi ne sme da ostane skinut.",
      nodes: {
        order: { at: [30, 60, 190, 80], title: "order", lines: ["čaša 2", "tanjir 1"] },
        stock: { at: [300, 60, 180, 80], title: "stock", lines: ["čaša 10", "tanjir 4"] },
        before: { at: [560, 60, 180, 80], title: "before", lines: ["čaša 10", "tanjir 4"], hidden: true },
        tr: { at: [300, 200, 180, 60], title: "transaction", lines: ["počinje"] },
        note: { at: [380, 300], text: "zalihe na početku" },
      },
      wires: { a: { from: "order", to: "stock" }, s: { from: "stock", to: "before", hidden: true }, b: { from: "before", to: "stock", hidden: true } },
      steps: [
        { say: "Pre posla se uzme snimak celih zaliha. Ovde je dovoljan <code>Clone</code>, jer u stanju nema ničega što ne treba vratiti.", hl: ["let before = state.clone()"], show: ["before", "s"], on: ["s", "tr"], ok: ["before"], dim: ["a"], set: { note: { text: "snimak pre prve izmene" } } },
        { say: "Mala porudžbina prođe. Snimak se odbacuje, i zalihe ostaju izmenjene.", hl: ["let result = work(state)", "order(s, &small)"], out: ["Ok(()) {\"tanjir\": 3, \"čaša\": 8}"], hide: ["before", "s"], on: ["a"], ok: ["order", "stock", "tr"], set: { stock: { lines: ["čaša 8", "tanjir 3"] }, tr: { lines: ["Ok"] }, note: { text: "snimak više nije potreban" } } },
        { say: "Velika porudžbina: nov snimak, pa se skida 6 čaša. To uspe, i zalihe su trenutno na pola posla.", hl: ["stock.take(name, *n)?", "*have = have.checked_sub(n)"], show: ["before"], on: ["a", "order", "stock"], old: ["before"], set: { order: { lines: ["čaša 6", "tanjir 9"] }, stock: { lines: ["čaša 2", "tanjir 3"] }, before: { lines: ["čaša 8", "tanjir 3"] }, tr: { lines: ["u toku"] }, note: { text: "8 − 6 = 2 čaše" } } },
        { say: "Tanjira ima 3, a traži se 9. Greška izlazi iz petlje, a snimak se vraća ceo. Funkcija ne mora da zna koliko je artikala bilo skinuto.", hl: ["*state = before", "order(s, &large)"], out: ["Err(\"premalo: tanjir\") {\"tanjir\": 3, \"čaša\": 8}"], show: ["b"], hide: ["a"], on: ["b"], bad: ["order", "tr"], ok: ["stock"], set: { stock: { lines: ["čaša 8", "tanjir 3"] }, tr: { lines: ["Err, vraćeno"] }, note: { text: "kao da porudžbine nije bilo" } } },
        { say: "Ista porudžbina bez snimka. Greška je ista, ali 6 čaša je nestalo sa zaliha, a niko ih nije kupio. Poziv se od prethodnog razlikuje samo po omotaču.", hl: ["let r = order(&mut stock, &large)", "bez snimka: {r:?}"], out: ["bez snimka: Err(\"premalo: tanjir\") {\"tanjir\": 3, \"čaša\": 2}"], show: ["a"], hide: ["b", "before"], on: ["a"], bad: ["order", "stock"], dim: ["tr"], set: { stock: { lines: ["čaša 2", "tanjir 3"] }, note: { text: "6 čaša manje, a porudžbina odbijena" } } },
      ],
      uml: {
        rows: [["transaction", "Stock", "order"]],
        classes: {
          transaction: { kind: "fn", title: "transaction<T>", role: "Caretaker" },
          Stock: { kind: "struct", role: "Originator, Memento", fields: ["items: BTreeMap<&str, u32>"], methods: ["take(name: &str, n: u32): Result"] },
          order: { kind: "fn", role: "Client" },
        },
        relations: [["transaction", "owns", "Stock", "T"], ["order", "uses", "Stock"]],
        note: "Snimak je istog tipa kao i stanje, pa su dve uloge u jednoj klasi. <code>transaction</code> traži samo <code>T: Clone</code>, dakle ni ne zna da su u pitanju zalihe. Romb je lokalna promenljiva <code>before</code>, a ne polje: snimak traje koliko i jedan poziv.",
      },
      article: [
        ["Problem", "<p>Operator <code>?</code> uredno javi grešku, ali ne vraća ono što je pre nje urađeno. Greška i polovična izmena stižu zajedno, a vidi se samo greška.</p>"],
        ["Drugi način: prvo proveri", "<p>Mogla bi da se cela porudžbina proveri, pa tek onda skine. Za ovaj primer je i to dobro i ne traži kopiju. Prestaje da bude kad provera zavisi od prethodnih izmena, na primer kad se isti artikal javlja u dva reda.</p>"],
        ["Zamka: šta snimak ne vraća", "<p>Vraća se samo stanje u memoriji. Ako je <code>work</code> usput poslao mejl ili upisao fajl, to ostaje. Uz to se snimak ovde ne vraća ako posao padne sa panikom.</p>"],
        ["U stvarnom kodu", "<p>Kopija celog stanja košta srazmerno njegovoj veličini, i kad se menja jedan red. Za veliko stanje se pamte samo promenjeni redovi, ili se posao prepusti transakciji u bazi. Srodno: <a href=\"../command/index.html\">Command</a> pamti kako da se izmena poništi, umesto celog stanja.</p>"],
      ],
    },
    {
      file: "settings_history", title: "Ograničena istorija", height: 350,
      lead: "Podešavanja treba da mogu da se vrate, uz meni koji kaže šta se poništava. Istorija ne sme da raste bez kraja, pa se pamte samo tri poslednja snimka.",
      nodes: {
        now: { at: [40, 90, 200, 90], title: "Settings", lines: ["theme: svetla", "font: 14"] },
        t: { at: [590, 34], text: "past, najviše 3" },
        h1: { at: [460, 50, 260, 60], title: "tamna tema", lines: ["svetla, 14"], hidden: true }, h2: { at: [460, 126, 260, 60], title: "font 16", lines: ["tamna, 14"], hidden: true }, h3: { at: [460, 202, 260, 60], title: "font 18", lines: ["tamna, 16"], hidden: true },
        note: { at: [380, 320], text: "naslov je opis, ispod je sadržaj" },
      },
      steps: [
        { say: "Pre promene teme uzme se snimak starog stanja, sa opisom onoga što <b>sledi</b>. Zato u meniju piše „tamna tema“, a u snimku je svetla.", hl: ["now.snapshot(\"tamna tema\")", "now.theme = \"tamna\""], show: ["h1"], on: ["now", "h1"], set: { now: { lines: ["theme: tamna", "font: 14"] } } },
        { say: "Još dve izmene fonta, i istorija je puna.", hl: ["history.remember(now.snapshot(label))"], show: ["h2", "h3"], on: ["now", "h2", "h3"], old: ["h1"], set: { now: { lines: ["theme: tamna", "font: 18"] }, note: { text: "3 od 3 mesta" } } },
        { say: "Četvrta izmena, font 40. Najstariji snimak ispada, i svetla tema više ne može da se vrati. <code>VecDeque</code> ga skida sa početka bez pomeranja ostalih.", hl: ["self.past.pop_front()", "println!(\"sada:"], out: ["sada: Settings { theme: \"tamna\", font: 40 }"], bad: ["h1"], on: ["now", "h2", "h3"], set: { now: { lines: ["theme: tamna", "font: 40"] }, h1: { title: "font 16", lines: ["tamna, 14"] }, h2: { title: "font 18", lines: ["tamna, 16"] }, h3: { title: "font 40", lines: ["tamna, 18"] }, note: { text: "snimak „tamna tema“ je izbačen" } } },
        { say: "Meni se pravi samo od opisa. Istorija sadržaj ne može da pročita, jer su ta polja privatna u modulu <code>settings</code>.", hl: ["map(|s| s.label.as_str())", "pub label: String"], out: ["može da se vrati: [\"font 40\", \"font 18\", \"font 16\"]"], on: ["h1", "h2", "h3"], old: ["now"], set: { note: { text: "najnovije prvo" } } },
        { say: "Poništavanje ide od najnovijeg. Prvo se vraća font 18.", hl: ["history.past.pop_back()", "println!(\"poništeno"], out: ["poništeno: font 40"], hide: ["h3"], ok: ["now"], old: ["h1", "h2"], set: { now: { lines: ["theme: tamna", "font: 18"] }, note: { text: "sledeće na redu: font 18" } } },
        { say: "Posle sva tri font je opet 14, ali tema je ostala tamna. To nije greška: granica od tri snimka znači da četvrti korak unazad ne postoji.", hl: ["println!(\"na kraju"], out: ["poništeno: font 18", "poništeno: font 16", "na kraju: Settings { theme: \"tamna\", font: 14 }"], hide: ["h1", "h2"], ok: ["now"], set: { now: { lines: ["theme: tamna", "font: 14"] }, note: { text: "početna svetla tema nije dostupna" } } },
      ],
      uml: {
        rows: [["History", "Snapshot", "Settings"]],
        classes: {
          History: { kind: "struct", role: "Caretaker", fields: ["past: VecDeque<Snapshot>", "limit: usize"], methods: ["remember(snapshot: Snapshot)", "menu(): Vec<&str>"] },
          Snapshot: { kind: "struct", role: "Memento", fields: ["+ label: String", "− theme: &str", "− font: u32"] },
          Settings: { kind: "struct", role: "Originator", fields: ["theme: &str", "font: u32"], methods: ["snapshot(label: &str): Snapshot", "restore(old: Snapshot)"] },
        },
        relations: [["History", "owns", "Snapshot", "*"], ["Settings", "creates", "Snapshot", ""]],
        note: "Plus je javno, a minus privatno polje. Knjiga ovo zove uzak i širok interfejs: <code>History</code> vidi samo <code>label</code>, a <code>Settings</code> sve. U Rustu ta dva lica pravi granica modula, bez posebnog trait-a.",
      },
      article: [
        ["Problem", "<p>Neograničena istorija u programu koji radi mesecima stalno raste. Ograničena bez opisa daje meni „Vrati, vrati, vrati“, iz kog se ne vidi šta će se dogoditi.</p>"],
        ["Zašto opis nije deo stanja", "<p>„font 40“ ne opisuje snimak, nego izmenu posle njega. Zato opis daje onaj ko menja, a sadržaj popunjava samo <code>Settings</code>. Kad bi se opis izvodio iz sadržaja, istorija bi morala u njega da zaviri.</p>"],
        ["Zamka: šta se izbacuje", "<p>Izbacuje se sa <code>pop_front</code>, a vraća sa <code>pop_back</code>. Kad se ta dva zamene, program i dalje radi i broj snimaka je ispravan, a gubi se poslednja izmena umesto najstarije.</p>"],
        ["U stvarnom kodu", "<p>Kad su snimci različite veličine, bolje je ograničiti ukupnu memoriju nego njihov broj. Brze uzastopne izmene, kao povlačenje klizača za font, spajaju se u jedan snimak, inače tri mesta potroši jedan pokret.</p>"],
      ],
    },
  ],
});
