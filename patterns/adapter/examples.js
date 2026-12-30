// Adapter: UML osnovnog primera i tri cela programa. Oblik je opisan u scripts/dev/OBRASCI.md („Primeri i UML“).
LC.examples({
  uml: {
    file: "adapter",
    rows: [["sell", "Payment"], [null, "TerminalAdapter", "Terminal"]],
    classes: {
      sell: { kind: "fn", role: "Client" },
      Payment: { kind: "trait", role: "Target", methods: ["pay(dinars: u32): Result"] },
      TerminalAdapter: { kind: "struct", role: "Adapter", fields: ["terminal: Terminal"], methods: ["pay(dinars: u32): Result", "into_inner(): Terminal"] },
      Terminal: { kind: "struct", role: "Adaptee", fields: ["balance: i64"], methods: ["charge_para(para: i64): i32", "balance(): i64"] },
    },
    relations: [["sell", "uses", "Payment"], ["TerminalAdapter", "implements", "Payment"], ["TerminalAdapter", "owns", "Terminal"]],
    note: "Prepoznaje se po tome što <code>Terminal</code> nema nikakvu vezu sa <code>Payment</code>. Jedini koji zna za oba je adapter: nagore <b>jeste</b> ono što program očekuje, a sa strane <b>ima</b> ono što već postoji. Zbog toga nova verzija terminala menja samo tu jednu klasu.",
    sequence: {
      actors: ["sell", "TerminalAdapter", "Terminal"],
      messages: [["sell", "TerminalAdapter", "pay(300)"], ["TerminalAdapter", "Terminal", "charge_para(30000)"], ["Terminal", "TerminalAdapter", "51", "back"], ["TerminalAdapter", "sell", "Err(NoFunds)", "back"]],
    },
    sequenceNote: "Slučaj kad na računu nema dovoljno. Prevod se dešava dvaput: u odlasku se menja jedinica (dinari u pare), a u povratku značenje (broj 51 u ishod sa imenom). Adapter koji prevede samo pitanje ostavlja brojeve grešaka da cure u program.",
  },
  list: [
    {
      file: "row_cursor", title: "Kursor kao Iterator", height: 290,
      lead: "Stara biblioteka vraća redove kroz argument, a ishod javlja brojem. Program bi da nad redovima koristi <code>sum</code>, <code>filter_map</code> i <code>collect</code>.",
      nodes: {
        client: { at: [16, 96, 150, 72], title: "sum", lines: ["zbir: 0"] },
        rows: { at: [270, 90, 180, 84], title: "Rows", lines: ["Iterator", "done: false"] },
        cursor: { at: [560, 90, 184, 84], title: "Cursor", lines: ["120, 80, 40", "sledeći: 0"] },
        q: { at: [505, 220], text: "u odgovoru je broj: 1, 0 ili manje od nule" },
        a: { at: [215, 50], text: "Some(Ok(red)), None ili Some(Err(...))" },
      },
      wires: { x: { from: "client", to: "rows", label: "next()" }, y: { from: "rows", to: "cursor", label: "next_row" } },
      steps: [
        { say: "Levo je ono što Rust očekuje, <code>Iterator</code>. Desno je kursor koji ne smemo da menjamo. <code>Rows</code> stoji između i drži kursor.", hl: ["cursor: Cursor,", "impl Iterator for Rows"], on: ["rows"], old: ["cursor"] },
        { say: "<code>sum</code> traži sledeći element, a adapter zove stari kursor. Red stiže kroz argument, a broj 1 kaže da reda ima. Od te dve stvari nastaje <b>jedna</b> vrednost.", hl: ["let code = self.cursor", "1 => Some(Ok(amount))"], on: ["x", "y", "rows"], set: { client: { lines: ["zbir: 120"] }, cursor: { lines: ["120, 80, 40", "sledeći: 1"] } } },
        { say: "Posle trećeg reda kursor javi 0. Adapter to prevede u <code>None</code>, i <code>sum</code> zna da je gotovo.", hl: ["0 => None,", "good.sum()"], out: ["zbir: Ok(240)"], ok: ["client"], old: ["cursor"], set: { client: { lines: ["zbir: 240"] }, rows: { lines: ["Iterator", "done: true"] }, cursor: { lines: ["120, 80, 40", "kraj"] } } },
        { say: "Drugi kursor pukne posle dva reda. Broj −7 postaje <code>Err</code> <b>unutar</b> elementa. Ko sabira u <code>Result</code>, dobija grešku, a ne pogrešan zbir 200.", hl: ["code => Some(Err(", "broken.sum()"], out: ["zbir sa greškom: Err(\"baza javlja -7\")"], bad: ["client", "cursor"], on: ["rows"], set: { client: { lines: ["odustaje"] }, cursor: { lines: ["120, 80, greška −7", "sledeći: 2"] } } },
        { say: "Ovaj pozivalac greške preskače, pa zove <code>next</code> i posle njih. A kursor istu grešku javlja <b>zauvek</b>. Adapter zato pamti da je gotovo; bez polja <code>done</code> ova petlja ne bi stala.", hl: ["self.done = code != 1", "if self.done {", "partial.filter_map(Result::ok)"], out: ["ispravni: [120, 80]"], ok: ["rows"], dim: ["cursor", "y"], set: { client: { title: "filter_map", lines: ["[120, 80]"] }, rows: { lines: ["Iterator", "done: true"] } } },
      ],
      uml: {
        rows: [["Rows", "Cursor"]],
        classes: {
          Rows: { kind: "struct", role: "Adapter", fields: ["cursor: Cursor", "done: bool"], methods: ["next(): Option<Result>"] },
          Cursor: { kind: "struct", role: "Adaptee", fields: ["script: Vec<Result>", "at: usize"], methods: ["next_row(out: &mut u32): i32"] },
        },
        relations: [["Rows", "owns", "Cursor"]],
        note: "<b>Target</b> je <code>Iterator</code> iz standardne biblioteke, pa ga na crtežu nema. Polje <code>done</code> pokazuje da adapter ume da ima i svoje stanje: kursor i iterator se razlikuju i u tome šta se dešava posle kraja, a ne samo u obliku poziva.",
      },
      article: [
        ["Problem", "<p>Bez adaptera svako mesto koje čita redove piše istu petlju: pripremi promenljivu, pozovi, uporedi broj, proveri da li je negativan. Ko zaboravi poslednju proveru, dobije zbir samo dela redova, a program ne prijavi ništa.</p>"],
        ["Šta se dobija", "<p>Napisana je jedna metoda, <code>next</code>, a dobijene su sve ostale koje <code>Iterator</code> već ima. Greška je deo elementa, pa pozivalac bira: <code>sum</code> u <code>Result</code> staje na prvoj, a <code>filter_map(Result::ok)</code> ih svesno preskače.</p>"],
        ["Zamka: šta je posle kraja", "<p>Prevesti oblik poziva nije dovoljno; mora da se prevede i ponašanje. Kursor posle greške ponavlja grešku, a <code>filter_map</code>, <code>flatten</code> i slične metode zovu <code>next</code> dok ne dobiju <code>None</code>. Zato adapter posle prve greške kaže da je gotovo.</p>"],
        ["U stvarnom kodu", "<p>Tako su umotane mnoge biblioteke pisane u jeziku C: unutra je poziv koji vraća broj, a spolja iterator čiji je element <code>Result</code>. Isti oblik ima i <code>BufRead::lines</code>: svaki red je <code>io::Result&lt;String&gt;</code>.</p>"],
      ],
    },
    {
      file: "two_loggers", title: "Dva tuđa dnevnika", height: 320,
      lead: "Isti program negde piše u sistemski dnevnik, a negde u servis u oblaku. Oba imaju stepen važnosti kao broj, ali im skale idu u <b>suprotnim</b> smerovima.",
      nodes: {
        imp: { at: [16, 124, 120, 70], title: "import", lines: ["Info, Error"] },
        ja: { at: [226, 50, 180, 74], title: "JournalLog", lines: ["program: uvoz"] },
        ca: { at: [226, 196, 180, 74], title: "CloudLog", lines: ["cloud"] },
        j: { at: [510, 44, 234, 86], title: "Journal", lines: ["prazan", "manji broj je važniji"] },
        c: { at: [510, 190, 234, 86], title: "Cloud", lines: ["prazan", "veći broj je važniji"] },
      },
      wires: { a: { from: "imp", to: "ja" }, b: { from: "imp", to: "ca" }, x: { from: "ja", to: "j", label: "emit" }, y: { from: "ca", to: "c", label: "record" } },
      steps: [
        { say: "Posao <code>import</code> zna samo za <code>Log</code> i za dva stepena iz sopstvenog programa. Desno su dve tuđe biblioteke koje se ne slažu ni u čemu.", hl: ["fn import(log: &mut dyn Log)"], on: ["imp"], old: ["j", "c"] },
        { say: "Prvi adapter prevodi obično obaveštenje u 6 i dodaje ime programa, jer ga sistemski dnevnik traži, a <code>Log</code> ga nema. Ono što nedostaje adapter dobija pri pravljenju.", hl: ["Level::Info => 6", "format!(\"{}: {text}\", self.program)"], on: ["a", "ja", "x"], ok: ["j"], set: { j: { lines: ["6", "manji broj je važniji"] } } },
        { say: "Greška postaje 3, dakle <b>manji</b> broj. Kad bi se naš stepen samo pretvorio u broj, ovaj dnevnik bi greške smatrao manje važnim od obaveštenja.", hl: ["Level::Error => 3"], on: ["a", "ja", "x"], ok: ["j"], set: { j: { lines: ["6, 3", "manji broj je važniji"] } } },
        { say: "Drugi adapter ima istu ulogu i drugu tabelu: 200 i 500, dakle <b>veći</b> broj za grešku. Posao je isti, nijedan njegov red se nije promenio.", hl: ["Level::Info => 200", "Level::Error => 500"], on: ["b", "ca", "y"], ok: ["c"], set: { c: { lines: ["200, 500", "veći broj je važniji"] } } },
        { say: "Adapteri su dnevnike samo pozajmili (<code>&amp;mut</code>), pa posle posla <code>main</code> opet radi sa originalima i ispisuje šta je stiglo.", hl: ["println!(\"journal", "println!(\"cloud"], out: ["journal 6  uvoz: uvoz počeo", "journal 3  uvoz: red 7 je neispravan", "cloud 200  uvoz počeo", "cloud 500  red 7 je neispravan"], ok: ["j", "c"], dim: ["ja", "ca", "a", "b", "x", "y"] },
      ],
      uml: {
        rows: [["import", "Log"], ["JournalLog", "CloudLog"], ["Journal", "Cloud"]],
        classes: {
          import: { kind: "fn", role: "Client" },
          Log: { kind: "trait", role: "Target", methods: ["log(level: Level, text: &str)"] },
          JournalLog: { kind: "struct", role: "Adapter", fields: ["journal: &mut Journal", "program: &str"], methods: ["log(..)"] },
          CloudLog: { kind: "struct", role: "Adapter", fields: ["cloud: &mut Cloud"], methods: ["log(..)"] },
          Journal: { kind: "struct", role: "Adaptee", fields: ["lines: Vec"], methods: ["emit(priority: u8, line: String)"] },
          Cloud: { kind: "struct", role: "Adaptee", fields: ["records: Vec"], methods: ["record(severity: u32, message: &str)"] },
        },
        relations: [["import", "uses", "Log"], ["JournalLog", "implements", "Log"], ["CloudLog", "implements", "Log"], ["JournalLog", "holds", "Journal"], ["CloudLog", "holds", "Cloud"]],
        note: "Romb je prazan: adapter ne poseduje dnevnik, nego ga pozajmljuje. Zato može da nastane u samom pozivu i nestane posle njega. Kad adapter treba da živi dugo, drži original kao vlasnik.",
      },
      article: [
        ["Problem", "<p>Direktni pozivi biblioteke za dnevnik se razbacaju po celom programu. Zamena biblioteke tada znači izmenu na svakom mestu, i na svakom ponovo treba razmisliti u kom smeru ide skala.</p>"],
        ["Zašto adapter, a ne zajednički broj", "<p>Naš <code>Level</code> je <code>enum</code> bez brojeva, pa nema šta greškom da procuri. Svaki adapter ima svoju tabelu, a <code>match</code> bez grane <code>_</code> znači da nov stepen, recimo <code>Warning</code>, prevodilac traži u oba.</p>"],
        ["Zamka: najmanji zajednički sadržalac", "<p>Servis u oblaku možda ume i strukturisana polja, a sistemski dnevnik ne. Ako <code>Log</code> prima samo tekst, ta mogućnost je izgubljena za sve. Interfejs zato treba praviti prema onome što <b>program</b> ima da kaže, a adapter neka to spusti na nivo dnevnika koji ume manje.</p>"],
        ["U stvarnom kodu", "<p>U Rustu tu ulogu obično igra paket <code>log</code>: biblioteke pišu kroz njegov interfejs, a program bira ko zapise prima. Svoj trait ima smisla kad je poruka deo posla, na primer trag o izmenama koji se čuva po zakonu.</p>"],
      ],
    },
    {
      file: "heater_units", title: "Grejač u °F", height: 300,
      lead: "Program zadaje temperaturu u desetim delovima °C, a uređaj prima samo cele °F. Prevod u oba smera radi, ali ne vraća uvek isti broj.",
      nodes: {
        main: { at: [16, 90, 176, 84], title: "program (°C × 10)", lines: ["traži: ?", "pročitano: 200"] },
        ad: { at: [290, 90, 170, 84], title: "Celsius", lines: ["200 je 20,0 °C"] },
        heater: { at: [566, 90, 178, 84], title: "Heater (°F)", lines: ["target: 68", "now: 68"] },
        note: { at: [380, 236], text: "68 °F je tačno 20,0 °C" },
      },
      wires: { a: { from: "main", to: "ad" }, b: { from: "ad", to: "heater" } },
      steps: [
        { say: "Uređaj pokazuje 68 °F. Adapter to prevodi u 200, dakle 20,0 °C. Ovde se brojevi poklope, pa izgleda kao da je prevod savršen.", hl: ["to_celsius(self.heater.now)", "println!(\"sada"], out: ["sada: 200"], on: ["b", "ad"], ok: ["main"] },
        { say: "Program traži 21,5 °C. To je 70,7 °F, a uređaj ume samo cele stepene. Adapter mora da izabere: 71.", hl: ["let degrees = round_div", "program_fahrenheit(degrees);"], on: ["a", "ad", "b"], bad: ["heater"], set: { main: { lines: ["traži: 215", "pročitano: 200"] }, ad: { lines: ["70,7 → 71 °F"] }, heater: { lines: ["target: 71", "now: 68"] }, note: { text: "70,7 ne postoji na uređaju" } } },
        { say: "Umesto da gubitak prećuti, adapter vraća cilj koji je uređaj <b>stvarno prihvatio</b>, preveden nazad: 21,7 °C.", hl: ["        to_celsius(degrees)", "println!(\"traženo"], out: ["traženo 215, prihvaćeno 217"], on: ["a", "ad"], old: ["heater"], set: { main: { lines: ["traži: 215", "prihvaćeno: 217"] }, note: { text: "71 °F je 21,7 °C" } } },
        { say: "Uređaj greje dok ne stigne do svog cilja, 71 °F. Program zatim čita 217.", hl: ["self.now += (self.target", "println!(\"posle grejanja"], out: ["posle grejanja: 217"], ok: ["heater"], on: ["b"], set: { heater: { lines: ["target: 71", "now: 71"] }, ad: { lines: ["217 je 21,7 °C"] } } },
        { say: "Petlja „grej dok ne bude jednako traženom“ nikad se ne bi završila: 215 na ovom uređaju ne postoji. Poređenje sa <b>prihvaćenim</b> ciljem radi.", hl: ["room.current() == wanted", "room.current() == accepted"], out: ["jednako traženom: false", "jednako prihvaćenom: true"], ok: ["main"], old: ["ad", "heater"], set: { main: { lines: ["217 ≠ 215", "217 = 217"] }, note: { text: "poredi se sa onim što je uređaj prihvatio" } } },
      ],
      uml: {
        rows: [["Thermostat"], ["Celsius", "Heater"]],
        classes: {
          Thermostat: { kind: "trait", role: "Target", methods: ["set_target(tenths: i32): i32", "current(): i32"] },
          Celsius: { kind: "struct", role: "Adapter", fields: ["heater: Heater"], methods: ["set_target(tenths: i32): i32", "current(): i32"] },
          Heater: { kind: "struct", role: "Adaptee", fields: ["target: i32", "now: i32"], methods: ["program_fahrenheit(degrees: i32)", "tick()"] },
        },
        relations: [["Celsius", "implements", "Thermostat"], ["Celsius", "owns", "Heater"]],
        note: "Sve je kao u knjizi, osim jednog detalja u potpisu: <code>set_target</code> <b>vraća broj</b>. Oblik strelica ne kaže da se prevodom nešto gubi, pa to mora da kaže interfejs.",
      },
      article: [
        ["Problem", "<p>Dve jedinice na jednom mestu u programu su nevolja koja se ne vidi u tipovima: i 71 i 217 su <code>i32</code>. Adapter obezbeđuje da stepeni Farenhajta postoje samo unutar njega.</p>"],
        ["Zamka: prevod sa gubitkom", "<p>Kad je tuđa skala grublja, prevod tamo i nazad ne vraća isti broj. To nije greška u računu i ne može da se popravi boljim zaokruživanjem. Može samo da se kaže, pa <code>set_target</code> vraća ono što je prihvaćeno.</p>"],
        ["Zašto celi brojevi", "<p>Deseti delovi stepena kao <code>i32</code> prave zaokruživanje vidljivim, na jednom mestu, u <code>round_div</code>. Ona je ispravna samo za brojeve od nule naviše; za temperature ispod nule trebalo bi zaokruživati i u drugu stranu.</p>"],
        ["U stvarnom kodu", "<p>Isto se sreće kod iznosa u drugoj valuti, vremena u celim sekundama i jačine zvuka od 0 do 10. Uz jedinice vredi uvesti i poseban tip; vidi <a href=\"../../rust_patterns/newtype/index.html\">Newtype</a>.</p>"],
      ],
    },
  ],
});
