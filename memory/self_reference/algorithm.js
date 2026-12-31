// Self-referential struct: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true }, GONE = { moved: true };
  const own = (name, t, to, cap, o) => v(name, `ptr, len ${t.length}, cap ${cap}`, { to, ...o });
  // Pogled na `len` slova, počev od mesta `off`; prazan pogled ne vodi nikud.
  const view = (name, to, len, o) => (len ? v(name, `ptr, len ${len}`, { to, borrow: true, ...o }) : v(name, "ptr, len 0", { ...o, bad: undefined }));
  const block = (h, t, o = {}) => ({ id: h, title: "slova", cells: [...t], ...o });
  const span = (from, n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [from + i, "active"]));
  const firstOf = (t) => t.split(" ")[0], grown = (t) => Math.max(8, 2 * t.length);
  const IN = "pub fn run(text: &str) -> String {";
  const begin = (hl, say) => ({ stack: [run()], heap: [], count: [0, 0], hl: [hl], say });
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });

  const E1 = "E0505: note se ne može preseliti dok je first gleda";
  const inside = {
    id: "unutra", tab: "1. E0505: podaci unutra", name: "Slova u samoj strukturi", file: "inside", fails: "E0505", title: "Kuća se preseli, a adresa ostane stara", ...pic(290),
    lead: "Slova su niz bajtova u samoj strukturi, a drugo polje gleda u njih. Kad se struktura preseli, slova dobiju novu adresu, a pogled i dalje pamti staru.",
    pro: "Prevodilac zaustavi baš onaj red koji bi pokvario pogled", con: "Struktura od tada može samo da stoji na mestu i da se čita",
    article: [
      ["Šta je premeštanje", `<p>Prepisivanje bajtova na drugo mesto, i ništa više. Rust pri tome ne pokreće nikakav tvoj kod, pa nema ko da popravi adresu u polju <code>first</code>. Test <code>what_a_move_does_to_addresses</code> pokazuje razliku: niz iz same vrednosti posle premeštanja u <code>Box</code> ima drugu adresu, a slova <code>String</code>-a istu.</p>`],
      ["Šta prevodilac kaže", `<p><code>error[E0505]: cannot move out of \`note\` because it is borrowed</code>. Pokazuje tri mesta: gde je pogled napravljen, gde se <code>note</code> seli, i da se pogled posle toga još koristi. Koristi ga sama nova vrednost, jer ga nosi u sebi.</p>`],
      ["Do premeštanja se sve prevodi", `<p>Red <code>note.first = &amp;note.letters[..end];</code> je ispravan. Struktura sme da gleda u sebe dok stoji na mestu; test <code>a_still_note_compiles</code> to potvrđuje. Ali takva vrednost nije ni za šta: ne može da se vrati iz funkcije, stavi u <code>Vec</code> ni izmeni.</p>`],
      ["Premeštanja ima više nego što izgleda", `<p>Struktura se seli pri dodeli, predaji funkciji, povratku iz nje, ubacivanju u niz, i kad taj niz raste. Zabrana jednog od njih ne bi pomogla.</p>`],
    ],
    frames({ text: t }) {
      const k = firstOf(t).length, full = t.padEnd(12, "."), at = "run.note.letters", let_ = (name, value, o) => v(`${name}.letters`, value, { size: 16, ...o });
      return [
        begin(IN, `Na početku okvir je prazan. Cela struktura će biti na stack-u, pa heap ostaje prazan do kraja.`),
        { stack: [run(let_("note", ".".repeat(12), ON), view("note.first", at, 0, ON))], heap: [], count: [0, 0], hl: ["let mut note = Note {"], say: `Prvo polje je mesto za 12 bajtova, zasad popunjeno tačkama. Drugo je prazan pogled.` },
        { stack: [run(let_("note", full, ON), view("note.first", at, 0))], heap: [], count: [0, 0], hl: ["copy_from_slice(text.as_bytes());"], say: `Slova se upisuju pravo u strukturu, na stack.` },
        { stack: [run(let_("note", full), view("note.first", at, k, ON))], heap: [], count: [0, 0], hl: ["note.first = &note.letters[..end];"], say: `Jedno polje sada pamti adresu drugog. Dovde je sve ispravno, i program bi se preveo.` },
        { stack: [run(let_("note", full, BAD), view("note.first", at, k))], heap: [], count: [0, 0], error: E1, hl: ["let moved = note;"], say: `Struktura treba da pređe u ${code("moved")}. Prevodilac vidi da je pozajmljena i da se pogled još koristi, i tu staje.` },
        { stack: [run(let_("note", "", GONE), v("note.first", "", GONE), let_("moved", full, ON), view("moved.first", at, k, { bad: true, ...BAD }))], heap: [], count: [0, 0], error: E1, hl: ["let moved = note;"], say: `Da se prevede, oba polja bi bila prepisana bajt po bajt. Slova su na novom mestu, ali je i adresa prepisana takva kakva je: vodi na <b>staro</b>.` },
        { stack: [run(let_("note", "nešto drugo", BAD), let_("moved", full), view("moved.first", at, k, { bad: true, ...BAD }))], heap: [], count: [0, 0], error: E1, answer: "ne prevodi se: E0505", hl: ["String::from_utf8_lossy(moved.first).into_owned()"], say: `Staro mesto više nikome ne pripada, pa program sme tu da upiše nešto drugo. ${code("moved.first")} bi to čitao kao prvu reč, iako su prava slova odmah pored.` },
      ];
    },
  };

  const E2 = "E0505: owner se ne može preseliti dok ga first gleda", BUILD = "let mut note = Note { text: owner, first };", PUSH = "note.text.push('!');";
  const onHeap = {
    id: "na_heapu", tab: "2. E0505: podaci na heap-u", name: "Slova na heap-u", file: "on_heap", fails: "E0505", title: "Adresa je ispravna, a ipak ne prolazi", ...pic(320),
    lead: "Česta primedba: slova <code>String</code>-a su na heap-u i pri premeštanju se ne pomeraju, pa bi pogled ostao ispravan. To je tačno, ali samo do prve izmene teksta.",
    pro: "Sprečen je i kvar koji bi se javio tek mnogo redova kasnije", con: "Odbija se i struktura koja se nikad ne bi menjala",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0505]: cannot move out of \`owner\` because it is borrowed</code>, na redu u kom se struktura sastavlja. Pogled je pozajmljen od promenljive <code>owner</code>, a ona baš tada prestaje da važi.</p>`],
      ["Zašto ne zna da su slova na heap-u", `<p>Za prevodilac je <code>&amp;owner[..end]</code> pozajmica od <code>owner</code>. U tipu <code>&amp;str</code> ne piše gde su slova, niti <code>String</code> igde obećava da ih neće pomeriti. Pravilo zato važi isto za sve tipove.</p>`],
      ["Kako bi se zvalo trajanje", `<p>Tip bi bio <code>Note&lt;'a&gt;</code>, gde <code>'a</code> znači „dok važi vlasnik slova“. Vlasnik je sama ta struktura, pa bi oznaka spolja opisivala nešto što je unutra. Za „dok važim ja“ Rust nema zapis. Kako se oznake inače čitaju piše na stranici <a href="../lifetimes/index.html">Lifetimes</a>.</p>`],
      ["Iz funkcije tek ne može", `<p>Konstruktor <code>fn new(input: &amp;str) -&gt; Note</code> koji unutra napravi i tekst i pogled dobija dve greške: E0515, jer vraća pogled na lokalnu promenljivu, i E0505, jer tu promenljivu usput seli.</p>`],
    ],
    frames({ text: t }) {
      const k = firstOf(t).length, n = t.length, cap = grown(t), t2 = `${t}!`, gone = [v("owner", "", GONE), v("first", "", GONE)];
      const note = (s, to, c, o) => own("note.text", s, to, c, o), first = (o) => view("note.first", "h1", k, o);
      return [
        begin(IN, `Isti cilj, samo što je vlasnik slova sada ${code("String")}.`),
        { stack: [run(own("owner", t, "h1", n, ON))], heap: [block("h1", t)], count: [1, 0], hl: ["let owner = String::from(text);"], say: `${code("owner")} je vlasnik, a slova su na heap-u.` },
        { stack: [run(own("owner", t, "h1", n), view("first", "h1", k, ON))], heap: [block("h1", t, { on: span(0, k) })], count: [1, 0], hl: ["let first = &owner[..end];"], say: `${code("first")} gleda pravo u slova: prva reč, ${code(firstOf(t))}. Za prevodilac je to pozajmica od promenljive ${code("owner")}.` },
        { stack: [run(own("owner", t, "h1", n, BAD), view("first", "h1", k))], heap: [block("h1", t)], count: [1, 0], error: E2, hl: [BUILD], say: `${code("owner")} prelazi u strukturu dok ga ${code("first")} još gleda. Prevodilac staje.` },
        { stack: [run(...gone, note(t, "h1", n, ON), first(ON))], heap: [block("h1", t)], count: [1, 0], error: E2, hl: [BUILD], say: `Da se prevede, za sada bi sve bilo u redu. Slova se nisu pomerila, i ${code("note.first")} pokazuje na pravo mesto.` },
        { stack: [run(...gone, note(t2, "h2", cap, ON), first({ bad: true, ...BAD }))], heap: [block("h1", t, { title: "staro mesto", freed: true }), block("h2", t2, { cap, on: { [n]: "active" } })], count: [2, 1], error: E2, hl: [PUSH], say: `Kapacitet je bio ${code(n)}, pun. ${code("push")} traži mesto za ${code(cap)}, slova se sele, a staro mesto se pušta. ${code("note.first")} o tome ne zna ništa.` },
        { stack: [run(...gone, note(t2, "h2", cap), first({ bad: true, ...BAD }))], heap: [block("h1", t, { title: "staro mesto", freed: "možda već tuđe", ...BAD }), block("h2", t2, { cap })], count: [2, 1], error: E2, answer: "ne prevodi se: E0505", hl: ['format!("{} {}", note.first, note.text)'], say: `Čitanje preko ${code("note.first")} bi išlo u oslobođenu memoriju. Kvar nije u premeštanju, nego u tome što vlasnik sme da menja tekst, a ne zna da ga neko gleda.` },
      ];
    },
  };

  const range = {
    id: "opseg", tab: "3. Opseg", name: "Opseg umesto pogleda", file: "range", title: "Pamti se mesto u tekstu, a ne adresa", ...pic(330),
    lead: "Umesto pogleda struktura čuva dva broja: od kog do kog mesta ide reč. Brojevi važe gde god da se slova presele, a pogled se pravi tek kad zatreba.",
    pro: "Struktura se slobodno seli, vraća i menja, bez oznake trajanja", con: "Brojevi ne znaju da se tekst promenio: posle izmene mogu da pokažu pogrešnu reč",
    article: [
      ["Zašto ovo radi", `<p>Adresa kaže „ovo mesto u memoriji“, a opseg „ovo mesto <i>u ovom tekstu</i>“. Tekst je uvek pri ruci, jer je u istoj strukturi, pa se adresa izračuna u trenutku čitanja, iz one koja je tada tačna.</p>`],
      ["Pogled ipak postoji, ali kratko", `<p><code>first(&amp;self) -&gt; &amp;str</code> pravi običan pogled, vezan za pozajmicu cele strukture. Dok se koristi, tekst se ne može menjati; čim prestane, može.</p>`],
      ["Zamka: zastareo opseg", `<p>Prevodilac brojeve ne prati. Ako se na početak teksta ubaci znak, opseg <code>0..5</code> i dalje važi kao broj, ali daje <code>-doba</code> umesto <code>dobar</code>. Ako se tekst skrati, <code>[..]</code> izaziva paniku, a <code>get(..)</code> vraća <code>None</code>. Memorija ostaje ispravna, ali je odgovor pogrešan. Zato polje <code>text</code> neka bude privatno, a svaka metoda koja ga menja neka popravi i opseg.</p>`],
      ["Cena", `<p><code>Range&lt;usize&gt;</code> zauzima 16 bajtova, isto koliko i <code>&amp;str</code>. Pri svakom čitanju se proveri da li je opseg u granicama teksta i na granici znaka. Koliko to košta ovde nije mereno.</p>`],
      ["Isti trik, veća struktura", `<p>Kad delova ima mnogo i pokazuju jedan na drugi, svi stoje u jednom <code>Vec</code>, a veze su indeksi: <a href="../../rust_patterns/arena_indices/index.html">Arena indices</a>.</p>`],
    ],
    frames({ text: t }) {
      const k = firstOf(t).length, n = t.length, cap = grown(t), t2 = `${t}!`, at = (name, o) => v(`${name}.first`, `0..${k}`, { size: 16, ...o }), gone = [v("note.text", "", GONE), v("note.first", "", { ...GONE, size: 16 })];
      const old = block("h1", t, { title: "staro mesto", freed: true }), now = (o) => block("h2", t2, { cap, ...o }), moved = (o) => own("moved.text", t2, "h2", cap, o);
      return [
        begin(IN, `Cilj je isti: tekst i njegova prva reč zajedno, u jednoj strukturi.`),
        { stack: [run(), { name: "Note::new", vars: [v("end", k, ON)] }], heap: [], count: [0, 0], hl: ["let end = text.find(' ').unwrap_or(text.len());"], say: `Prva reč se završava na mestu ${code(k)}. To je običan broj, i nije vezan ni za čiju adresu.` },
        { stack: [run(own("note.text", t, "h1", n, ON), at("note", ON))], heap: [block("h1", t)], count: [1, 0], hl: ["first: 0..end,", "let note = Note::new(text);"], say: `Struktura je napravljena u funkciji i vraćena iz nje. To je već jedno premeštanje, i niko se nije bunio: ${code("first")} je par brojeva, bez strelice.` },
        { stack: [run(...gone, own("moved.text", t, "h1", n, ON), at("moved", ON))], heap: [block("h1", t)], count: [1, 0], hl: ["let mut moved = note;"], say: `Još jedno. Brojevi su prepisani i znače isto što i pre.` },
        { stack: [run(...gone, moved(ON), at("moved"))], heap: [old, now({ on: { [n]: "active" } })], count: [2, 1], hl: ["moved.text.push('!');"], say: `Ovde bi pogled iz prošlog programa ostao na starom mestu. Slova su se preselila, a ${code(`0..${k}`)} je i dalje prva reč.` },
        { stack: [run(...gone, moved(), at("moved", ON)), { name: "first", vars: [v("self", "adresa", { borrow: true, to: "run.moved.text" }), view("rezultat", "h2", k, ON)] }], heap: [old, now({ on: span(0, k) })], count: [2, 1], hl: ["&self.text[self.first.clone()]"], say: `Tek sada nastaje pogled: od trenutne adrese slova i dva broja. Živi koliko i ova pozajmica, i nigde se ne čuva.` },
        { stack: [], heap: [old, block("h2", t2, { cap, freed: true })], count: [2, 2], answer: `${firstOf(t)} ${t2}`, hl: ['format!("{} {}", moved.first(), moved.text)'], say: `Jedan vlasnik, uredno oslobađanje. Struktura se dvaput selila i jednom menjala.` },
      ];
    },
  };

  const separate = {
    id: "razdvojeno", tab: "4. Vlasnik posebno", name: "Vlasnik i pogledi odvojeno", file: "separate", title: "Ko poseduje i ko gleda nisu ista struktura", ...pic(300),
    lead: "Vlasnik ostaje posebna promenljiva, a struktura sadrži samo poglede. Ona sme da se seli koliko hoće, jer se ono u šta gleda ne pomera.",
    pro: "Bez opsega i bez brojača: obični pogledi, koje prevodilac proverava", con: "Dve vrednosti umesto jedne, i vlasnik mora da živi duže",
    article: [
      ["Šta se promenilo", `<p>U prva dva programa se zajedno selilo i ono što gleda i ono što je gledano. Ovde se sele samo adrese. Vlasnik je pozajmljen i zato mora da miruje, a to baš i želimo.</p>`],
      ["Kako izgleda u većem programu", `<p>Spoljna funkcija učita tekst i drži ga. Zatim pravi strukturu sa pogledima i sa njom radi. Kad posao završi, pogledi nestaju, pa tek onda tekst. Tako radi i <code>str::split</code>: komadi koje vraća gledaju u tekst koji drži neko drugi.</p>`],
      ["Kad ne pomaže", `<p>Kad rezultat mora da ode dalje od vlasnika: da se vrati iz funkcije koja je tekst napravila, sačuva u mapi ili pošalje u nit. Tada opseg ili <code>Rc</code>. Struktura sa pogledom na tuđ tekst detaljnije je nacrtana na stranici <a href="../lifetimes/index.html#struktura">Lifetimes</a>.</p>`],
    ],
    frames({ text: t }) {
      const k = firstOf(t).length, n = t.length, text = (o) => own("owner", t, "h1", n, o), pair = (name, o) => [view(`${name}.first`, "h1", k, o), view(`${name}.rest`, "h1", n - k, { off: k, ...o })];
      return [
        begin(IN, `Prvo pitanje nije kako zapisati pogled, nego ko će držati tekst.`),
        { stack: [run(text(ON))], heap: [block("h1", t)], count: [1, 0], hl: ["let owner = String::from(text);"], say: `Vlasnik je ${code("owner")}, promenljiva u funkciji ${code("run")}. Ona ne ulazi ni u jednu strukturu.` },
        { stack: [run(text()), { name: "split", vars: [view("text", "h1", n, ON), v("end", k, ON)] }], heap: [block("h1", t)], count: [1, 0], hl: ["fn split(text: &str) -> Words<'_> {"], say: `${code("split")} dobija pogled, a ne vlasništvo. Zato sme da vrati nove poglede u isti tekst.` },
        { stack: [run(text(), ...pair("words", ON))], heap: [block("h1", t, { on: span(0, k) })], count: [1, 0], hl: ["let words = split(&owner);"], say: `Struktura sa dva pogleda. Vraćena je iz funkcije, i to je u redu: slova nisu bila njena.` },
        { stack: [run(text(), v("words.first", "", GONE), v("words.rest", "", GONE), ...pair("moved", ON))], heap: [block("h1", t)], count: [1, 0], hl: ["let moved = words;"], say: `Isti red koji je u prvom programu bio greška. Adrese su prepisane i <b>i dalje su tačne</b>, jer se vlasnik nije pomerio.` },
        { stack: [run(text(), v("words.first", "", GONE), v("words.rest", "", GONE), ...pair("moved"))], heap: [block("h1", t, { state: "found" })], count: [1, 0], hl: ['format!("{}|{}", moved.first, moved.rest.trim())'], say: `Čita se preko pogleda. ${n > k ? `${code("rest")} počinje razmakom, pa ga ${code("trim")} skida, opet bez kopije.` : `Druge reči nema, pa je ${code("rest")} prazan.`}` },
        { stack: [], heap: [block("h1", t, FREED)], count: [1, 1], answer: `${firstOf(t)}|${t.slice(k + 1)}`, hl: ['format!("{}|{}", moved.first, moved.rest.trim())'], say: `Pogledi nestaju prvi, vlasnik poslednji. Memorija je tražena jednom.` },
      ];
    },
  };

  const shared = {
    id: "rc", tab: "5. Rc", name: "Suvlasnik umesto pogleda", file: "shared", title: "Reč koja tekst drži u životu", ...pic(290),
    lead: "Kad nijedno mesto u programu nije sigurno poslednje, reč postaje suvlasnik teksta. Uz njega čuva opseg, pa joj onaj ko je tekst napravio više ne treba.",
    pro: "Deo teksta sme svuda, bez oznake trajanja i bez kopije slova", con: "Brojač vlasnika, i tekst se više ne može jednostavno menjati",
    article: [
      ["Zašto opet opseg", `<p><code>Rc</code> sam ne rešava pogled na sebe. <code>struct Word&lt;'a&gt; { text: Rc&lt;str&gt;, look: &amp;'a str }</code>, sa pogledom u sopstveni <code>text</code>, daje istu grešku E0505 pri premeštanju. <code>Rc</code> rešava drugo pitanje, ko drži tekst, a opseg kaže koji deo.</p>`],
      ["Opseg ovde ne može da zastari", `<p>Tekst u <code>Rc&lt;str&gt;</code> se kroz <code>Rc</code> samo čita. Dok ima više vlasnika, niko ne može da ga izmeni, pa brojevi ostaju tačni. To je prednost u odnosu na treći program.</p>`],
      ["Ceo tekst živi zbog jedne reči", `<p>Brojač čuva ceo blok. Ako iz velikog fajla sačuvaš jednu reč, u memoriji ostaje ceo fajl. Kad je deo mali, a živi dugo, bolje je <code>String</code> sa kopijom tog dela.</p>`],
      ["Više niti", `<p>Za niti je <code>Arc&lt;str&gt;</code>. Brojanje vlasnika i krugovi su na stranici <a href="../rc_counts/index.html">Rc, cycles and Weak</a>.</p>`],
    ],
    frames({ text: t }) {
      const k = firstOf(t).length, n = t.length, rc = (name, o) => v(name, `ptr, len ${n}`, { to: "h1", ...o }), at = (o) => v("part.at", `0..${k}`, { size: 16, ...o }), b = (strong, o = {}) => block("h1", t, { title: `slova uz brojače: jakih ${strong}`, ...o }), gone = v("owner", "", { moved: "pušteno" });
      return [
        begin(IN, `Ovog puta reč treba da nadživi promenljivu iz koje je uzeta.`),
        { stack: [run(rc("owner", ON))], heap: [b(1)], count: [1, 0], hl: ["let owner: Rc<str> = Rc::from(text);"], say: `Slova i brojač vlasnika su u jednom bloku. Vlasnik je zasad jedan.` },
        { stack: [run(rc("owner"), v("end", k, ON))], heap: [b(1)], count: [1, 0], hl: ["let end = owner.find(' ').unwrap_or(owner.len());"], say: `Kraj prve reči je na mestu ${code(k)}.` },
        { stack: [run(rc("owner"), v("end", k), rc("part.text", ON), at(ON))], heap: [b(2, ON)], count: [1, 0], hl: ["text: Rc::clone(&owner),", "at: 0..end,"], say: `${code("Rc::clone")} prepiše adresu i poveća brojač. Obe strelice su <b>pune</b>: reč nije gost, nego suvlasnik.` },
        { stack: [run(gone, v("end", k), rc("part.text"), at())], heap: [b(1, ON)], count: [1, 0], hl: ["drop(owner);"], say: `Prvi vlasnik nestaje. Sa pogledom bi ovo bila greška; ovde brojač pada na 1 i slova ostaju.` },
        { stack: [run(gone, v("end", k), rc("part.text", ON), at(ON))], heap: [b(1, { on: span(0, k) })], count: [1, 0], hl: ["&part.text[part.at]"], say: `Pogled se pravi tek ovde, od sopstvenog ${code("Rc")} i opsega: ${code(firstOf(t))}.` },
        { stack: [], heap: [b(0, { title: "slova uz brojače", freed: true })], count: [1, 1], answer: `${firstOf(t)}!`, hl: ["&part.text[part.at]"], say: `Nestaje i reč. Brojač je 0, i ceo blok se pušta odjednom.` },
      ];
    },
  };

  LC.start({
    title: "Self-referential struct", group: "Borrowing", home: "memory/index.html", strict: true,
    summary: "Zašto struktura ne može da čuva pogled na sopstvene podatke, ni kad su na heap-u, i šta se umesto toga koristi: opseg, vlasnik posebno ili Rc.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "jedna ili dve reči", size: 12 }],
      presets: [{ label: "Dve reči", values: { text: "dobar dan" } }, { label: "Jedna reč", values: { text: "hvala" } }, { label: "Kratke reči", values: { text: "ne da" } }],
      parse({ text }) {
        const t = text.trim();
        if (!/^[a-zA-Z]+( [a-zA-Z]+)?$/.test(t) || t.length > 9) throw new Error("Jedna ili dve reči, ukupno do 9 znakova, bez kvačica; svaki znak je tada tačno jedan bajt.");
        return { text: t };
      },
      random: (rnd) => {
        const word = (max) => Array.from({ length: 1 + Math.floor(rnd() * max) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("");
        return { text: rnd() < 0.3 ? word(9) : `${word(4)} ${word(4)}` };
      },
      valid({ text }, answer, { id }) {
        const i = `${text} `.indexOf(" "), one = text.slice(0, i);
        return answer === { unutra: "ne prevodi se: E0505", na_heapu: "ne prevodi se: E0505", opseg: `${one} ${text}!`, razdvojeno: `${one}|${text.slice(i + 1)}`, rc: `${one}!` }[id];
      },
    },
    scenes: [inside, onHeap, range, separate, shared],
    compare: {
      tab: "Pravila", verdictTitle: "Ne čuvaj adresu onoga što nosiš sa sobom",
      verdict: () => `<p>Vrednost u Rustu sme da se preseli u svakom trenutku, prostim prepisivanjem bajtova. Pogled na nešto unutra to ne bi preživeo.</p>
        <table><thead><tr><th>šta treba</th><th>šta uzeti</th></tr></thead><tbody>
        <tr><td>tekst i mesta u njemu zajedno, u jednoj strukturi</td><td>opseg ili indeks</td></tr>
        <tr><td>kratak posao nad tekstom koji neko već drži</td><td>vlasnik posebno, struktura sa pogledima</td></tr>
        <tr><td>delovi koji nadžive onog ko je tekst napravio</td><td><code>Rc</code> i opseg</td></tr>
        <tr><td>mali deo koji živi dugo</td><td><code>String</code>, prava kopija</td></tr></tbody></table>
        <p>Kreni od opsega. Najmanje traži od ostatka programa: nema oznake trajanja ni drugog vlasnika. Gubi kad se tekst često menja, jer tada opsege moraš sam da popravljaš.</p>`,
      article: [
        ["Koja greška kada", `<p>Ista ideja daje različite greške, zavisno od toga u kom redu se slomi. Svaka je proverena u <code>src/lib.rs</code>.</p>
          <table><thead><tr><th>pokušaj</th><th>greška</th></tr></thead><tbody>
          <tr><td>preseliti strukturu koja gleda u sebe, ili uneti vlasnika u nju</td><td>E0505</td></tr>
          <tr><td>izmeniti tekst dok ga <code>first</code> gleda</td><td>E0502</td></tr>
          <tr><td>vratiti takvu strukturu iz funkcije koja je pravi</td><td>E0515, i uz nju E0505</td></tr>
          <tr><td>sačuvati pogled posle bloka u kom je tekst</td><td>E0597</td></tr></tbody></table>`],
        ["A Pin?", `<p><code>Pin</code> je obećanje da se vrednost iza pokazivača više neće pomerati dok ne nestane. Sam ne pravi vezu na sebe i ne ukida nijednu grešku sa ove stranice: struktura bi i dalje morala da čuva sirov pokazivač i da ga čita u <code>unsafe</code> kodu.</p>
          <p>Uz to, obećanje nešto znači samo za tipove koji nisu <code>Unpin</code>. <code>String</code>, brojevi i većina običnih tipova jesu, pa se i iz <code>Pin</code>-a slobodno iznesu; test <code>pin_holds_only_what_is_not_unpin</code> to pokazuje. Autor tipa koji mora da miruje dodaje polje <code>PhantomPinned</code>.</p>
          <p>Zašto onda postoji: prevodilac od <code>async</code> funkcije pravi vrednost koja između dva čekanja čuva i promenljive i poglede na njih. To je struktura koja gleda u sebe, i zato <code>Future::poll</code> traži <code>Pin</code>. Za sopstvene strukture skoro uvek je dovoljan opseg.</p>`],
        ["Povezane stranice", `<ul><li><a href="../async_futures/index.html"><b>Async functions and futures</b></a>: mesto gde pogled na sopstvenu vrednost stvarno nastaje, i zašto tu treba <code>Pin</code>.</li>
          <li><a href="../borrowing/index.html"><b>Shared and exclusive borrows</b></a>: pravila iz kojih sve ovo sledi.</li>
          <li><a href="../moves/index.html"><b>Move, clone and copy</b></a>: šta se pri premeštanju prepisuje.</li>
          <li><a href="../partial_moves/index.html"><b>Partial moves</b></a>: kad iz strukture ode samo jedno polje.</li>
          <li><a href="../vec_growth/index.html"><b>Vec growth</b></a>: isti kvar kad niz poraste dok ga neko gleda.</li><li><a href="../small_string/index.html"><b>Small string optimization</b></a>: slova koja se sele zajedno sa vrednošću.</li><li><a href="../../rust_patterns/owned_struct/index.html"><b>Owned struct instead of a lifetime parameter</b></a>: isti izbor između pogleda i vlasnika, kad tekst i struktura ne traju jednako.</li><li><a href="../rc_new_cyclic/index.html"><b>Rc::new_cyclic</b></a>: vrednost koja pamti sopstvenu adresu, ali slabom vezom umesto pogledom.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/pin/index.html" target="_blank" rel="noopener">std::pin</a>, sa primerom strukture koja gleda u sebe, <a href="https://doc.rust-lang.org/std/ops/struct.Range.html" target="_blank" rel="noopener">Range</a>, <a href="https://doc.rust-lang.org/error_codes/E0505.html" target="_blank" rel="noopener">E0505</a>, <a href="https://doc.rust-lang.org/error_codes/E0515.html" target="_blank" rel="noopener">E0515</a> i <a href="https://doc.rust-lang.org/error_codes/E0597.html" target="_blank" rel="noopener">E0597</a>.</p>`],
      ],
    },
  });
})();
