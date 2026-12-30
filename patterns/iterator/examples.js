// Iterator: UML osnovnog primera i tri cela programa. Oblik je opisan u scripts/dev/OBRASCI.md („Primeri i UML“).
LC.examples({
  uml: {
    file: "iterator",
    rows: [["total", "pick"], ["Album", "Songs"], ["Song"]],
    classes: {
      total: { kind: "fn", role: "Client" }, pick: { kind: "fn", role: "Client" },
      Album: { kind: "struct", role: "ConcreteAggregate", fields: ["disks: Vec<Vec<Song>>"], methods: ["iter(): Songs"] },
      Songs: { kind: "struct", role: "ConcreteIterator", fields: ["disks: &[Vec<Song>]", "disk: usize", "track: usize"], methods: ["next(): Option<&Song>"] },
      Song: { kind: "struct", fields: ["name: &str", "minutes: u32"] },
    },
    relations: [["total", "uses", "Album"], ["pick", "uses", "Songs"], ["Album", "creates", "Songs", ""], ["Album", "owns", "Song", "0..*"], ["Songs", "holds", "Song", "&"]],
    note: "Uloga <b>Iterator</b> je trait iz standardne biblioteke, pa nije na crtežu; implementira ga <code>Songs</code>. Pun romb kod albuma i prazan kod obilaska kažu ko poseduje pesme: zato može da postoji više obilazaka istog albuma, a nijedan ne sme da ga nadživi.",
    sequence: {
      actors: ["pick", "Album", "Songs"],
      messages: [
        ["pick", "Album", "iter()"], ["Album", "Songs", "disk 0, track 0", "back"],
        ["pick", "Songs", "next()"], ["Songs", "pick", "Some(pesma)", "back"], ["pick", "Songs", "next()"], ["Songs", "pick", "None", "back"],
      ],
    },
    sequenceNote: "Album učestvuje samo na početku. Posle toga klijent razgovara sa obilaskom, a klijent odlučuje kada će pitati sledeći put i da li će uopšte.",
  },
  list: [
    {
      file: "paged_api", title: "Stranice iz servisa", height: 330,
      lead: "Servis daje porudžbine po tri na stranici. Ko ih koristi hoće jedan niz, a svaka nepotrebno preuzeta stranica je suvišan poziv preko mreže.",
      nodes: {
        p1: { at: [560, 24, 170, 64], title: "stranica 1", lines: ["120, 80, 310"] }, p2: { at: [560, 114, 170, 64], title: "stranica 2", lines: ["45, 500, 60"] }, p3: { at: [560, 204, 170, 64], title: "stranica 3", lines: ["75"] },
        it: { at: [260, 100, 190, 92], title: "Orders", lines: ["page: 0", "ready: prazno"] },
        client: { at: [24, 114, 140, 64], title: "find", lines: ["traži > 400"] },
        note: { at: [250, 304], text: "još ništa nije preuzeto" },
      },
      wires: { n: { from: "client", to: "it" }, a: { from: "it", to: "p1" }, b: { from: "it", to: "p2" }, c: { from: "it", to: "p3" } },
      steps: [
        { say: "<code>orders()</code> samo napravi obilazak. Servis nije pozvan: iterator ne radi ništa dok ga neko ne pita.", hl: ["fn orders(&self)", "ready: Vec::new().into_iter()"], on: ["it"], dim: ["p1", "p2", "p3", "a", "b", "c"] },
        { say: "Prvi <code>next</code> nema šta da da, pa preuzme prvu stranicu. Ostale dve porudžbine čekaju u <code>ready</code>.", hl: ["self.api.fetch(self.page)", "self.ready = fresh.into_iter()"], out: ["preuzeta stranica 1"], on: ["n", "it", "a", "p1"], dim: ["p2", "p3", "b", "c"], set: { it: { lines: ["page: 1", "ready: 80, 310"] }, note: { text: "120 nije preko 400" } } },
        { say: "Sledeće dve porudžbine se daju iz <code>ready</code>, bez poziva servisa. Tek kad se potroše, traži se druga stranica.", hl: ["if let Some(order) = self.ready.next()"], out: ["preuzeta stranica 2"], on: ["n", "it", "b", "p2"], old: ["p1"], dim: ["p3", "a", "c"], set: { it: { lines: ["page: 2", "ready: 500, 60"] }, note: { text: "45 je odmah predato" } } },
        { say: "500 je preko 400. <code>find</code> staje i više ne zove <code>next</code>, pa treća stranica nikad nije preuzeta. O tome nije odlučio ni servis ni obilazak, nego klijent.", hl: ["let big = api.orders().find"], out: ["prva preko 400: Some(500)"], ok: ["client", "n"], old: ["p1", "p2"], dim: ["p3", "a", "b", "c"], set: { it: { lines: ["page: 2", "ready: 60"] }, client: { lines: ["našao: 500"] }, note: { text: "stranica 3 je preskočena" } } },
        { say: "Zbiru trebaju sve porudžbine. Nov <code>orders()</code> je nov obilazak, od početka, i ovog puta se preuzimaju sve tri stranice.", hl: ["let sum: u32 = api.orders().sum()"], out: ["preuzeta stranica 1", "preuzeta stranica 2", "preuzeta stranica 3"], on: ["n", "it", "a", "b", "c"], old: ["p1", "p2", "p3"], set: { client: { title: "sum", lines: ["sabira sve"] }, it: { lines: ["page: 3", "ready: 75"] }, note: { text: "drugi obilazak ne zna za prvi" } } },
        { say: "Treća stranica ima samo jednu porudžbinu, dakle poslednja je. Zato posle nje nema četvrtog poziva, koji bi vratio prazan spisak.", hl: ["self.done = fresh.len() < 3", "println!(\"ukupno"], out: ["ukupno: 1190"], ok: ["client", "it"], old: ["p1", "p2", "p3"], set: { client: { lines: ["1190"] }, it: { lines: ["done: true", "ready: prazno"] }, note: { text: "1 < 3, kraj" } } },
      ],
      uml: {
        rows: [["Orders", "Api"]],
        classes: {
          Orders: { kind: "struct", role: "ConcreteIterator", fields: ["api: &Api", "page: usize", "ready: IntoIter<u32>", "done: bool"], methods: ["next(): Option<u32>"] },
          Api: { kind: "struct", role: "ConcreteAggregate", fields: ["pages: [&[u32]; 3]"], methods: ["fetch(page: usize): Vec<u32>", "orders(): Orders"] },
        },
        relations: [["Orders", "holds", "Api", "api"], ["Api", "creates", "Orders", ""]],
        note: "Obilazak drži servis, pa sam traži sledeću stranicu. Klijent vidi samo <code>Iterator&lt;Item = u32&gt;</code>: iz tog tipa se ne vidi ni da stranice postoje.",
      },
      article: [
        ["Problem", "<p>Bez obilaska svaki klijent piše petlju po stranicama, sa svojim uslovom za kraj. Kraće rešenje, funkcija koja vraća <code>Vec</code> svega, preuzme sve i kad je dovoljna prva stranica.</p>"],
        ["Zašto baš iterator", "<p>On razdvaja dva pitanja: <b>odakle</b> dolazi sledeći element i <b>koliko</b> ih treba. Zato <code>find</code> i <code>sum</code> iz standardne biblioteke rade nad mrežnim servisom, iako za njega ne znaju.</p>"],
        ["Zamka: kraj po nepunoj stranici", "<p>Kad je broj porudžbina deljiv sa tri, poslednja stranica je puna, pa sledi još jedan poziv koji vrati prazno. To je tačno, samo je jedan poziv više. Sigurnije je kad servis u odgovoru sam kaže da li ima još.</p>"],
        ["Šta ovde nije rešeno", "<p>Pravi poziv može da ne uspe. Tada je <code>Item</code> obično <code>Result&lt;u32, Greška&gt;</code>, pa klijent odlučuje da li da stane. Uz to, spisak može da se promeni između dve stranice; zato servisi umesto broja stranice često daju oznaku poslednjeg viđenog zapisa.</p>"],
      ],
    },
    {
      file: "folder_walk", title: "Obilazak foldera", height: 340,
      lead: "Folder sadrži foldere. Rekurzivna funkcija ga lako obiđe, ali klijent tada ne može da stane usred posla ni da uzima fajl po fajl.",
      nodes: {
        root: { at: [170, 40, 150, 56], title: "projekat" }, src: { at: [70, 140, 120, 56], title: "src" }, todo: { at: [300, 140, 130, 56], title: "todo.md", lines: ["5"] },
        m: { at: [20, 240, 120, 56], title: "main.rs", lines: ["40"] }, l: { at: [170, 240, 120, 56], title: "lib.rs", lines: ["90"] },
        s: { at: [630, 34], text: "stack, vrh je gore" },
        s1: { at: [530, 60, 200, 50], title: "projekat" }, s2: { at: [530, 120, 200, 50], title: "-", hidden: true }, s3: { at: [530, 180, 200, 50], title: "-", hidden: true },
        note: { at: [560, 304], text: "poseta: još nijedna" },
      },
      wires: { a: { from: "root", to: "src" }, b: { from: "root", to: "todo" }, c: { from: "src", to: "m" }, d: { from: "src", to: "l" } },
      steps: [
        { say: "Obilazak kreće sa jednim članom na steku, korenom. Stek je polje obilaska, a ne stek poziva, pa rad može da se prekine i nastavi kad god klijent hoće.", hl: ["stack: vec![(0, self)]"], on: ["s1", "root"] },
        { say: "Skida se koren, a dodaju njegova deca, <b>obrnutim redom</b>: poslednje dodato se prvo skida, pa <code>src</code> mora da bude na vrhu.", hl: ["self.stack.pop()?", "node.children.iter().rev()"], out: ["projekat"], ok: ["root"], on: ["s1", "s2"], show: ["s2"], set: { s1: { title: "src" }, s2: { title: "todo.md" }, note: { text: "poseta: projekat" } } },
        { say: "Skida se <code>src</code> i na vrh idu njegovi fajlovi. <code>todo.md</code> čeka na dnu dok se ceo <code>src</code> ne završi.", hl: ["self.stack.push((depth + 1, child))"], out: ["- src"], ok: ["src"], old: ["root"], on: ["s1", "s2"], show: ["s3"], set: { s1: { title: "main.rs" }, s2: { title: "lib.rs" }, s3: { title: "todo.md" }, note: { text: "poseta: src" } } },
        { say: "Fajlovi nemaju decu, pa se stek samo prazni. Dubina putuje uz čvor, i zato ispis zna koliko da uvuče.", hl: ["\"- \".repeat(depth)", "for (depth, node) in root.walk()"], out: ["- - main.rs", "- - lib.rs", "- todo.md"], ok: ["m", "l", "todo"], old: ["root", "src"], hide: ["s1", "s2", "s3"], set: { note: { text: "stek je prazan, kraj" } } },
        { say: "Drugi klijent sabira veličine. Obilazak je isti, a kod za kretanje kroz foldere nije napisan ponovo.", hl: ["let total: u32 = root.walk()"], out: ["ukupno 135"], ok: ["root", "src", "m", "l", "todo"], set: { note: { text: "40 + 90 + 5" } } },
        { say: "Treći traži prvi fajl veći od 30. Nađe ga u trećem koraku i staje; <code>lib.rs</code> i <code>todo.md</code> ostaju na steku, neposećeni.", hl: ["let big = root.walk().find"], out: ["prvi veliki: main.rs"], ok: ["m"], old: ["root", "src"], dim: ["l", "todo"], show: ["s1", "s2"], set: { s1: { title: "lib.rs" }, s2: { title: "todo.md" }, note: { text: "poseta: 3 od 5" } } },
      ],
      uml: {
        rows: [["file", "folder"], ["Node", "Walk"]],
        classes: {
          file: { kind: "fn", role: "Client" }, folder: { kind: "fn", role: "Client" },
          Node: { kind: "struct", role: "ConcreteAggregate", fields: ["name: &str", "size: u32", "children: Vec<Node>"], methods: ["walk(): Walk"] },
          Walk: { kind: "struct", role: "ConcreteIterator", fields: ["stack: Vec<(usize, &Node)>"], methods: ["next(): Option<(usize, &Node)>"] },
        },
        relations: [["file", "creates", "Node", ""], ["folder", "creates", "Node", ""], ["Walk", "holds", "Node", "0..*"], ["Node", "creates", "Walk", ""]],
        note: "<code>Walk</code> na steku drži samo pozajmljene čvorove, pa folder ostaje ceo i posle obilaska. <code>Node</code> uz to drži svoju decu, dakle i on je <a href=\"../composite/index.html\">Composite</a>; ta veza ovde nije nacrtana.",
      },
      article: [
        ["Problem", "<p>Rekurzivna funkcija <code>obiđi(folder)</code> drži tok u svojim rukama. Da bi klijent nešto uradio usput, mora da joj preda funkciju, a da bi je zaustavio, i dogovoren znak za kraj.</p>"],
        ["Kako rekurzija postaje iterator", "<p>Ono što bi se između poziva pamtilo na steku poziva seli se u polje <code>stack</code>. Tada <code>next</code> može da uradi tačno jedan korak i vrati se klijentu.</p>"],
        ["Zamka: redosled dece", "<p>Bez <code>rev()</code> bi obilazak bio ispravan, ali bi deca išla unazad: <code>todo.md</code>, pa <code>src</code>. Zbir bi ostao isti, pa se greška vidi samo na ispisu.</p>"],
        ["U stvarnom kodu", "<p>Na pravom disku čitanje foldera može da ne uspe, a veza (symlink) ka folderu iznad pravi krug. Zato alat za obilazak prati koje je foldere već video ili veze ne prati. Kad se umesto steka uzme red, isti obilazak ide nivo po nivo.</p>"],
      ],
    },
    {
      file: "status_runs", title: "Uzastopna ista stanja", height: 300,
      lead: "Provera servisa daje dug niz stanja. Zanima nas koliko je koje trajalo, i to istim alatom nad bilo kojim izvorom, čak i nad beskonačnim.",
      nodes: {
        c0: { at: [30, 50, 100, 50], title: "radi" }, c1: { at: [150, 50, 100, 50], title: "radi" }, c2: { at: [270, 50, 100, 50], title: "pao" }, c3: { at: [390, 50, 100, 50], title: "pao" }, c4: { at: [510, 50, 100, 50], title: "pao" }, c5: { at: [630, 50, 100, 50], title: "radi" },
        run: { at: [240, 160, 280, 80], title: "Runs", lines: ["inner: na početku"] },
        note: { at: [380, 280], text: "inner je bilo koji iterator" },
      },
      steps: [
        { say: "<code>Runs</code> drži drugi iterator. Dok ga <code>for</code> ne pita, nije pročitao nijedno stanje.", hl: ["inner: Peekable<I>", "for (state, count) in checks"], on: ["run"] },
        { say: "Uzima prvo stanje, pa sledeća dok su ista. <code>next_if</code> pogleda sledeći element i uzme ga <b>samo ako odgovara</b>.", hl: ["let first = self.inner.next()?", "self.inner.next_if"], out: ["radi × 2"], ok: ["c0", "c1"], on: ["run"], bad: ["c2"], set: { run: { lines: ["first: radi, count: 2"] }, note: { text: "pao je viđen, a nije uzet" } } },
        { say: "Prvo „pao“ nije izgubljeno, pa se sada broji. Običan <code>next</code> u petlji bi ga potrošio, i prekid bi izgledao kraći za jedno merenje.", hl: ["count += 1"], out: ["pao × 3"], ok: ["c2", "c3", "c4"], old: ["c0", "c1"], bad: ["c5"], set: { run: { lines: ["first: pao, count: 3"] }, note: { text: "sva tri su u istom redu" } } },
        { say: "Poslednja grupa ima jedan element. Ona se ne zaboravlja, jer grupa izlazi čim se pročita, a ne tek kad se stanje promeni.", hl: ["Some((first, count))", "println!(\"{state} × {count}\")"], out: ["radi × 1"], ok: ["c5"], old: ["c0", "c1", "c2", "c3", "c4"], set: { run: { lines: ["first: radi, count: 1"] }, note: { text: "sledeći poziv vraća None" } } },
        { say: "Naš adapter je i sam iterator, pa se na njega nastavljaju <code>filter</code>, <code>map</code> i <code>max</code> iz biblioteke.", hl: ["let worst = runs.filter"], out: ["najduži prekid: Some(3)"], ok: ["c2", "c3", "c4"], on: ["run"], dim: ["c0", "c1", "c5"], set: { run: { title: "Runs → filter → map → max", lines: ["3"] }, note: { text: "ostaju samo grupe sa stanjem pao" } } },
        { say: "Izvor je sada beskonačan: 0, 0, 0, 0, 1, 1... Pošto <code>take(2)</code> pita samo dvaput, pročita se tačno onoliko koliko je potrebno za dve grupe.", hl: ["let steps = (0u32..)", "steps.collect::<Vec<_>>()"], out: ["[(0, 4), (1, 4)]"], ok: ["c0", "c1", "c2", "c3"], old: ["c4", "c5"], set: { c0: { title: "0" }, c1: { title: "0" }, c2: { title: "0" }, c3: { title: "0" }, c4: { title: "1" }, c5: { title: "1 ..." }, run: { title: "Runs → take(2)", lines: ["(0, 4), (1, 4)"] }, note: { text: "izvor nema kraj, a program ima" } } },
      ],
      uml: {
        rows: [["RunsExt", "Runs"]],
        classes: {
          RunsExt: { kind: "trait", methods: ["runs(self): Runs<Self>"] },
          Runs: { kind: "struct", title: "Runs<I>", role: "ConcreteIterator", fields: ["inner: Peekable<I>"], methods: ["next(): Option<(Item, usize)>"] },
        },
        relations: [["RunsExt", "creates", "Runs", ""]],
        note: "Uloge <b>Aggregate</b> ovde nema: izvor je drugi iterator, polje <code>inner</code>. Zato je <code>Runs</code> istovremeno i <a href=\"../decorator/index.html\">Decorator</a> nad trait-om <code>Iterator</code>. <code>RunsExt</code> samo dodaje metodu <code>runs</code> svim iteratorima.",
      },
      article: [
        ["Problem", "<p>Petlja sa promenljivom „prethodno stanje“ ima dve poznate greške: poslednja grupa se ne ispiše, ili se prva prebroji za jedan manje. Uz to se piše ponovo za svaki izvor podataka.</p>"],
        ["Zašto baš adapter", "<p>Logika grupisanja je na jednom mestu, a šta se sa grupama radi bira onaj ko ih troši. Isto <code>runs()</code> ovde daje ispis, najduži prekid i prve dve grupe beskonačnog niza.</p>"],
        ["Zamka: gledanje unapred", "<p>Kraj grupe se vidi tek na elementu koji joj ne pripada. Taj element ne sme da se potroši, i zato postoji <code>Peekable</code>. Cena: ako posle dve grupe nastaviš da čitaš izvor bez <code>Runs</code>, viđeni element je ostao u njemu.</p>"],
        ["U stvarnom kodu", "<p>Za niz koji je već ceo u memoriji postoji <code>slice::chunk_by</code>, i tada svoj adapter nije potreban. Ovaj ima smisla kad stanja stižu jedno po jedno.</p>"],
      ],
    },
  ],
});
