// Memory leaks: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true }, GONE = { moved: true };
  const START = "pub fn run(text: &str) -> String {", NUM = "pub fn run(text: &str) -> usize {", LOST = "izgubljeno 1";
  const str = (name, t, to, o) => v(name, `ptr, len ${t.length}, cap ${t.length}`, { to, ...o });
  const block = (id, t, title, o) => ({ id, title, cells: [...t], ...o });
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const empty = (say, hl) => ({ stack: [run()], heap: [], count: [0, 0], hl: [hl], say });

  const forgotten = {
    id: "forget", tab: "1. drop i forget", name: "mem::forget", file: "forgotten", number: true, title: "Dve funkcije uzmu vrednost, a samo jedna je pusti", ...pic(290),
    lead: "<code>drop(a)</code> i <code>mem::forget(b)</code> imaju isti potpis: preuzmu vrednost i ne vrate ništa. Posle prve je memorija slobodna, a posle druge zauzeta do kraja programa.",
    pro: "Bezbedno: niko ne može da pročita ono što ne sme", con: "Na heap-u ostaje blok do koga više ne vodi nijedna adresa",
    article: [
      ["Zašto forget nije unsafe", `<p>Rust obećava da nema pogleda na pušteno mesto i da ništa neće biti pušteno dvaput. Ne obećava da će svaki <code>drop</code> biti pozvan. Dokumentacija to kaže izričito, i navodi da se do istog stiže i bez ove funkcije: krugom od <code>Rc</code>-ova ili pozivom <code>process::exit</code>. Krug je nacrtan na stranici <a href="../rc_counts/index.html#krug">Rc, cycles and Weak</a>.</p>`],
      ["Šta nestaje, a šta ne", `<p>Ono što je na stack-u nestaje uvek, i kod <code>forget</code>-a: tri broja od <code>b</code> su bila u okviru funkcije, a okvira više nema. Ostaje samo ono što je vrednost posedovala negde drugde. Kad se zaboravi <code>Vec&lt;String&gt;</code> sa tri teksta, ostaju četiri bloka: tri teksta i sam niz. Test: <code>everything_inside_is_lost_too</code>.</p>`],
      ["Kako je potvrđeno", `<p>Test <code>one_of_two_is_never_freed</code> broji pozive dodeljivaču memorije: dva traženja, jedno oslobađanje. Test <code>forget_skips_drop</code> vidi isto i bez toga, po brojaču vlasnika u <code>Rc</code>.</p>`],
      ["Kome forget uopšte treba", `<p>Onome ko je sadržaj već predao nekom drugom, pa ne sme da ga pusti i sam. Dokumentacija za to predlaže <code>ManuallyDrop</code>; to je četvrti program.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, a = (o) => str("a", t, "a", o), b = (o) => str("b", t, "b", o), A = (o) => block("a", t, "slova od a", o), B = (o) => block("b", t, "slova od b", o), sum = (o) => v("n", 2 * n, o);
      return [
        empty("Prazan okvir.", NUM),
        { stack: [run(a(ON), b(ON))], heap: [A(), B()], count: [2, 0], hl: ["let b = String::from(text);"], say: `Dva jednaka teksta, svaki sa svojim vlasnikom i svojim slovima.` },
        { stack: [run(a(), b(), sum(ON))], heap: [A(), B()], count: [2, 0], hl: ["let n = a.len() + b.len();"], say: `Posao je obavljen: ${code(2 * n)}. Tekstovi više ne trebaju.` },
        { stack: [run(v("a", "", GONE), b(), sum()), { name: "drop", vars: [str("_x", t, "a", ON)] }], heap: [A(), B()], count: [2, 0], hl: ["drop(a);"], say: `Prvi se predaje funkciji ${code("drop")}. Njeno telo je prazno; posao se desi kad njen parametar nestane.` },
        { stack: [run(v("a", "", GONE), b(), sum())], heap: [A(FREED), B()], count: [2, 1], hl: ["drop(a);"], say: `Okvir funkcije ${code("drop")} se zatvorio, vlasnik je nestao, i slova su oslobođena.` },
        { stack: [run(v("a", "", GONE), v("b", "", GONE), sum()), { name: "forget", vars: [str("t", t, "b", ON)] }], heap: [A(FREED), B()], count: [2, 1], hl: ["mem::forget(b);"], say: `Drugi se predaje funkciji ${code("forget")}. Na slici je sve isto kao pre dva koraka.` },
        { stack: [run(v("a", "", GONE), v("b", "", GONE), sum())], heap: [A(FREED), B(BAD)], count: [2, 1, LOST], hl: ["mem::forget(b);"], say: `I njen okvir se zatvorio, ali <b>bez</b> oslobađanja. Adresa slova je bila samo u tom okviru, pa je više nema niko.` },
        { stack: [], heap: [A(FREED), B(BAD)], count: [2, 1, LOST], answer: String(2 * n), hl: ["mem::forget(b);"], say: `Rezultat je tačan, ${code(2 * n)}, a brojevi ispod slike se ne slažu: traženo 2, oslobođeno 1. U petlji bi razlika rasla sa svakim krugom.` },
      ];
    },
  };

  const MAKE = "let first = Seat::new(&taken);", PASS = 'format!("{text} {}", taken.get())';
  const guard = {
    id: "cuvar", tab: "2. Zaboravljen čuvar", name: "Čuvar koji ne otključa", file: "guard", title: "Heap je prazan, a nešto ipak curi", ...pic(280),
    lead: "<code>Seat</code> pri nastanku zauzme mesto, a u svom <code>drop</code>-u ga vrati. Na heap-u nema ničega. Zaboravi ga, i mesto ostaje zauzeto zauvek.",
    pro: "Prevodilac i dalje čuva da pogled ne nadživi brojač", con: "Mesto se ne vraća, a brojač memorije pokazuje da je sve u redu",
    article: [
      ["Ne curi samo memorija", `<p>Sve što se vraća u <code>drop</code>-u može da ostane nevraćeno: otvoren fajl, zaključana brava, mesto u skupu veza. Za fajl dokumentacija kaže da se prostor promenljive vrati, a da se fajl nikad ne zatvori. Memorije pri tome može da bude dovoljno, a program ipak stane, jer čeka mesto koje niko neće vratiti.</p>`],
      ["Pouka za onoga ko piše čuvara", `<p>Tačnost može da se osloni na <code>drop</code>, a bezbednost ne sme. Dokumentacija kaže da <code>unsafe</code> kod mora da podnese i slučaj kad <code>drop</code> nije pozvan. Dobar primer je <code>Vec::drain</code>: ako se iterator zaboravi, niz sme da ostane bez nekih elemenata, ali nikad sa dva vlasnika istog. Test: <code>a_forgotten_drain_loses_elements</code>.</p>`],
      ["Kako se ovo stvarno desi", `<p>Retko pozivom <code>forget</code>. Češće tako što čuvar završi u strukturi koja nikad ne nestane: u krugu od <code>Rc</code>-ova, u <code>static</code> spisku, ili u niti koja se ne završava. Kako se čuvar pravi, pokazuje <a href="../../rust_patterns/raii_guard/index.html">RAII guard</a>.</p>`],
      ["Zašto Cell", `<p>Dva čuvara istovremeno gledaju isti broj, i oba ga menjaju. To sme samo kroz <a href="../cell_types/index.html">Cell</a>.</p>`],
    ],
    frames({ text: t }) {
      const T = (k, o) => v("taken", k, o), seat = (name, o) => v(name, "Seat, taken: adresa", { to: "run.taken", borrow: true, ...o }), f = (stack, hl, say, o) => ({ stack, heap: [], count: [0, 0], hl: [hl].flat(), say, ...o });
      return [
        empty("Prazan okvir.", START),
        f([run(T(0, ON))], "let taken = Cell::new(0);", `Broj zauzetih mesta. Kreće od 0.`),
        f([run(T(1, ON), seat("first", ON))], [MAKE, "taken.set(taken.get() + 1);"], `Prvi čuvar. Pri nastanku uveća broj, i zapamti gde je on.`),
        f([run(T(2, ON), seat("first"), seat("second", ON))], ["let second = Seat::new(&taken);", "taken.set(taken.get() + 1);"], `Drugi čuvar. Zauzeta su dva mesta.`),
        f([run(T(1, ON), v("first", "", { moved: "pušteno" }), seat("second"))], ["drop(first);", "self.taken.set(self.taken.get() - 1);"], `Prvi se pušta. Izvrši se njegov ${code("drop")}, i broj padne na 1.`),
        f([run(T(1, BAD), v("first", "", { moved: "pušteno" }), v("second", "", { moved: "zaboravljeno" }))], "mem::forget(second);", `Drugi se zaboravlja. Čuvara više nema, a njegov ${code("drop")} nije izvršen, pa broj ostaje 1. Nema više nikoga ko bi ga umanjio.`),
        f([], PASS, `Traženo 0, oslobođeno 0, a mesto je ipak izgubljeno. Alat koji prati samo memoriju ovo ne bi prijavio.`, { answer: `${t} 1` }),
      ];
    },
  };

  const SPAWN = "let other = thread::spawn(move || name.len());";
  const leaked = {
    id: "leak", tab: "3. Box::leak", name: "Box::leak", file: "leaked", number: true, title: "Curenje sa razlogom: pogled bez roka", ...pic(330),
    lead: "Ako vrednost treba do kraja programa, nema ko ni kada da je pusti. <code>Box::leak</code> to kaže otvoreno: vlasnik se potroši, a nazad dobiješ <code>&amp;'static</code> pogled.",
    pro: "Pogled sme svuda: iz funkcije, u strukturu, u drugu nit, bez brojača", con: "Svaki poziv trajno zauzme memoriju, pa ne sme u petlju ni u obradu zahteva",
    article: [
      ["Razlika prema forget", `<p><code>forget</code> vrednost sakrije, a <code>leak</code> vrati pogled na nju. Zato je memorija i dalje korisna, samo se više ne oslobađa. Slova se pri tome ne prepisuju; test <code>leak_keeps_the_address</code> proverava adresu.</p>`],
      ["Odakle 'static", `<p><code>'static</code> znači da pogled važi do kraja programa. Obično ga ima samo tekst napisan u kodu, kao na stranici <a href="../static_memory/index.html">Static memory</a>. Ovde je tekst nastao dok program radi, ali pošto ga niko neće osloboditi, isto obećanje je tačno.</p>`],
      ["Kada je ovo dobar izbor", `<p>Za ono što se napravi jednom, na početku: podešavanja, spisak reči, ime programa. Ako je potrebno samo da vrednost bude dostupna svuda, prvo pogledaj <code>static</code> sa <code>LazyLock</code> ili <code>OnceLock</code>. Ako više niti deli nešto što jednog dana prestaje da važi, treba <code>Arc</code>; vidi <a href="../threads/index.html#deljenje">Threads and Arc</a>.</p>`],
      ["Srodne funkcije", `<p><code>Vec::leak</code> i <code>String::leak</code> rade isto, ali ne smanjuju kapacitet: i neiskorišćeno mesto ostaje zauzeto. Zato se ovde prvo pravi <code>Box&lt;str&gt;</code>, koji viška nema.</p>`],
      ["Šta nije nacrtano", `<p>Ono što <code>thread::spawn</code> zauzme za samu nit. To se oslobodi, i sa curenjem nema veze.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, H = (o) => [block("h", t, "slova", o)], ptr = (name, o) => v(name, `ptr, len ${n}`, { to: "h", ...o }), name = (o) => ptr("name", { borrow: true, ...o });
      const other = (o) => v("other", "ručka niti", o), nit = (...vars) => ({ name: "nit", thread: "other", vars });
      return [
        empty("Prazan okvir.", NUM),
        { stack: [run(), { name: "load", vars: [ptr("boxed", ON)] }], heap: H(), count: [1, 0], hl: ["let boxed: Box<str> = Box::from(text);"], say: `Funkcija ${code("load")} pravi tekst na heap-u. ${code("boxed")} je vlasnik, i na kraju funkcije bi ga pustio.` },
        { stack: [run(name(ON)), { name: "load", vars: [v("boxed", "", { moved: "potrošeno" })] }], heap: H(), count: [1, 0], hl: ["Box::leak(boxed)"], say: `Vlasnik je potrošen, a napolje izlazi pogled. Puna strelica je postala isprekidana: ovaj blok od sada <b>nema vlasnika</b>.` },
        { stack: [run(name())], heap: H(), count: [1, 0], hl: ["let name = load(text);"], say: `Okvir funkcije ${code("load")} je nestao, a pogled i dalje važi. Kod običnog ${code("String")}-a bi ovo bila greška E0515.` },
        { stack: [run(name(), other(ON)), nit(name(ON))], heap: H(), count: [1, 0], hl: [SPAWN], say: `Nova nit dobija kopiju pogleda. ${code("thread::spawn")} prima samo ono što može da važi do kraja programa, a ovaj pogled to ispunjava. Nije potreban ni ${code("Arc")}.` },
        { stack: [run(name(), other()), nit(name(), v("rezultat", n, ON))], heap: H({ on: Object.fromEntries([...t].map((_, i) => [i, "active"])) }), count: [1, 0], hl: [SPAWN], say: `Obe niti čitaju isti tekst. Niko ga ne menja i niko ga neće pustiti, pa nema ni šta da se usklađuje.` },
        { stack: [run(name(ON), v("other", "gotova"))], heap: H(), count: [1, 0], hl: ["name.len() + other.join().unwrap()"], say: `Nit je završila. Njen pogled je nestao, a tekst nije.` },
        { stack: [], heap: H(BAD), count: [1, 0, "namerno ostavljeno 1"], answer: String(2 * n), hl: ["name.len() + other.join().unwrap()"], say: `Rezultat je ${code(2 * n)}. I poslednji pogled je nestao, pa do teksta više niko ne može. Da je ${code("name")} zapamćen negde trajno, blok bi i dalje služio. Zato se ${code("leak")} zove jednom, a ne u funkciji koja se poziva stalno, kao ovde radi prikaza.` },
      ];
    },
  };

  const SHOW = 'format!("{back} {n}")', IVA = "Iva";
  const byHand = {
    id: "rukom", tab: "4. ManuallyDrop", name: "ManuallyDrop", file: "by_hand", title: "Automatsko puštanje je isključeno, a vrednost je tu", ...pic(290),
    lead: "<code>ManuallyDrop</code> je omotač koji ne menja ni veličinu ni raspored. Jedina razlika je na kraju bloka: tada se ne desi ništa.",
    pro: "Vrednost se i dalje normalno koristi, i može da se vrati pod običan nadzor", con: "Ko je ne odmota, ostavio je memoriju zauzetu, bez upozorenja",
    article: [
      ["Razlika prema forget", `<p><code>forget</code> se zove na kraju i vrednost tada nestaje. <code>ManuallyDrop::new</code> se zove na početku, pa se vrednost posle toga još koristi. To je važno kad između ima koda koji može da izazove paniku: omotana vrednost ni tada neće biti puštena.</p>`],
      ["Dva načina da se ipak pusti", `<ul><li><code>into_inner</code> vrati običnu vrednost, koja nestaje kao i svaka druga. Potpuno je bezbedno, jer se omotač troši.</li>
        <li><code>ManuallyDrop::drop(&amp;mut x)</code> pusti sadržaj na mestu. To je <code>unsafe</code>: <code>x</code> i dalje postoji, a u njemu je vrednost koja više ne važi, i niko ne brani da se pusti još jednom.</li></ul>`],
      ["Kome treba", `<p>Kodu koji sam rukuje memorijom: kad delove vrednosti preuzima neko drugi, ili kad se redosled puštanja određuje rukom. Ako samo želiš da jedno polje nestane posle drugog, dovoljno je da ga napišeš posle njega; polja nestaju redom kojim su navedena, kao na stranici <a href="../drop_order/index.html">Drop order</a>.</p>`],
      ["Kako je potvrđeno", `<p>Test <code>only_the_unwrapped_one_is_freed</code> broji: bez odmotavanja jedno traženje i nijedno oslobađanje, sa njim jedno i jedno. Proverava i da su veličine jednake.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, a = (o) => str("a", t, "a", o), b = (o) => str("b", IVA, "b", o), A = (o) => block("a", t, "slova od a", o), B = (o) => block("b", IVA, "slova od b", o), N = (o) => v("n", n + 3, o), back = (o) => str("back", t, "a", o);
      return [
        empty("Prazan okvir.", START),
        { stack: [run(a(ON), b(ON))], heap: [A(), B()], count: [2, 0], hl: ['let b = ManuallyDrop::new(String::from("Iva"));'], say: `Dva umotana teksta. Na slici se od običnih ne razlikuju, jer omotač ne zauzima ništa. Razlika je u tome što im prevodilac neće pozvati ${code("drop")}.` },
        { stack: [run(a(), b(), N(ON))], heap: [A(), B()], count: [2, 0], hl: ["let n = a.len() + b.len();"], say: `Kroz omotač se poziva sve što ima i ${code("String")}. Posle ${code("forget")}-a ovo ne bi bilo moguće.` },
        { stack: [run(v("a", "", GONE), b(), N(), back(ON))], heap: [A(), B()], count: [2, 0], hl: ["let back = ManuallyDrop::into_inner(a);"], say: `Prvi se odmotava. ${code("back")} je običan ${code("String")}, i za njega opet važe obična pravila.` },
        { stack: [run(v("a", "", GONE), b(BAD), N())], heap: [A(FREED), B()], count: [2, 1], hl: [SHOW], say: `Kraj funkcije, unazad. ${code("back")} nestaje i pušta slova. Sledeći na redu je ${code("b")}, a on je i dalje umotan.` },
        { stack: [], heap: [A(FREED), B(BAD)], count: [2, 1, LOST], answer: `${t} ${n + 3}`, hl: [SHOW], say: `Za ${code("b")} se nije desilo ništa: okvir je nestao, a slova su ostala. Prevodilac o tome ne kaže ni reč, jer je omotač baš to i tražio.` },
      ];
    },
  };

  const ERR = "E0505: s ne može da se preda dok ga look gleda";
  const wrong = {
    id: "greska", tab: "5. E0505", name: "Pogled na zaboravljeno", file: "forget_borrowed", fails: "E0505", title: "Slova ostaju zauvek, a pogled ipak ne sme", ...pic(330),
    lead: "Ako <code>forget</code> ništa ne oslobađa, zašto pogled na slova ne bi i dalje važio? Prevodilac gleda potpis, a u njemu piše samo da vrednost odlazi.",
    pro: "Isto pravilo za svaku funkciju, bez izuzetka koji treba pamtiti", con: "Odbijen je i program koji bi ovog puta možda radio",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0505]: cannot move out of \`s\` because it is borrowed</code>. Ispod toga pokaže tri reda: gde je pogled uzet, gde je <code>s</code> predat, i gde se pogled posle toga koristi.</p>`],
      ["Šta potpis zna, a šta ne", `<p><code>pub const fn forget&lt;T&gt;(t: T)</code>. Isti oblik ima i <code>drop</code>. Iz potpisa se ne vidi da jedna oslobađa, a druga ne. Prevodilac telo tuđe funkcije ne čita, pa za obe važi isto.</p>`],
      ["Ni dokumentacija to ne obećava", `<p>O <code>forget</code>-u piše da memorija ostaje zauzeta, ali i da nema garancije da će pokazivači na nju i dalje važiti. Za neki drugi tip to je i očigledno: niz <code>[u8; 4]</code> je ceo na stack-u, pa bi pogled na njega vodio u okvir koga više nema.</p>`],
      ["Kako se popravlja", `<ul><li>Ako tekst treba da živi do kraja programa: <code>Box::leak</code>. On vraća pogled, pa prevodilac zna šta je ostalo.</li>
        <li>Ako tekst treba još malo: ne zovi <code>forget</code>.</li>
        <li>Ako sadržaj preuzima neko drugi: <code>ManuallyDrop</code>, i pogled uzmi iz njega.</li></ul>`],
    ],
    frames({ text: t }) {
      const n = t.length, s = (o) => str("s", t, "h", o), look = (o) => v("look", `ptr, len ${n}`, { to: "h", borrow: true, ...o }), H = (o) => [block("h", t, "slova", o)], F = "mem::forget(s);";
      return [
        empty("Prazan okvir.", NUM),
        { stack: [run(s(ON))], heap: H(), count: [1, 0], hl: ["let s = String::from(text);"], say: `Običan vlasnik.` },
        { stack: [run(s(), look(ON))], heap: H(), count: [1, 0], hl: ["let look = s.as_str();"], say: `Pogled vodi pravo na slova, a ne preko ${code("s")}.` },
        { stack: [run(s(BAD), look())], heap: H(), count: [1, 0], error: ERR, hl: [F], say: `${code("s")} bi trebalo da se preda, a ${code("look")} se čita i u sledećem redu. Prevodilac staje ovde.` },
        { stack: [run(v("s", "", GONE), look()), { name: "forget", vars: [str("t", t, "h", ON)] }], heap: H(), count: [1, 0], error: ERR, hl: [F], say: `Da se prevede, vlasnik bi prešao u okvir funkcije ${code("forget")}. Pozivalac od tog trenutka ne zna šta se sa vrednošću radi.` },
        { stack: [run(v("s", "", GONE), look({ bad: true, borrow: false, ...BAD }))], heap: H(BAD), count: [1, 0, LOST], error: ERR, answer: "ne prevodi se: E0505", hl: ["look.len()"], say: `Baš ovde bi slova verovatno i bila na svom mestu. Ali isti red sa ${code("drop")} umesto ${code("forget")} bi čitao oslobođeno, a razlika se iz poziva ne vidi. Pogled bez pokrića zato ne prolazi, i kad bi slučajno radio.` },
      ];
    },
  };

  LC.start({
    title: "Memory leaks", group: "Heap", home: "memory/index.html", strict: true,
    summary: "Curenje je u Rustu bezbedno, i zato moguće: mem::forget, čuvar koji ne otključa, Box::leak kad je namerno, i ManuallyDrop.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst", size: 10 }],
      presets: [{ label: "Četiri slova", values: { text: "mapa" } }, { label: "Jedno slovo", values: { text: "x" } }],
      parse({ text }) {
        if (!/^[a-zA-Z]{1,6}$/.test(text.trim())) throw new Error("Od 1 do 6 slova bez kvačica.");
        return { text: text.trim() };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("") }),
      valid: ({ text: t }, answer, { id }) => answer === { forget: String(2 * t.length), cuvar: `${t} 1`, leak: String(2 * t.length), rukom: `${t} ${t.length + 3}`, greska: "ne prevodi se: E0505" }[id],
    },
    scenes: [forgotten, guard, leaked, byHand, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Rust sprečava pogrešno čitanje, a ne curenje",
      verdict: () => `<p>Običan kod ne curi, jer svaki vlasnik na kraju pusti svoje. Curenje nastaje kad se taj kraj preskoči.</p>
        <table><thead><tr><th>poziv</th><th>šta ostane</th><th>može li još da se koristi</th></tr></thead><tbody>
        <tr><td><code>drop(x)</code></td><td>ništa</td><td>ne</td></tr>
        <tr><td><code>mem::forget(x)</code></td><td>sve što je <code>x</code> posedovao</td><td>ne</td></tr>
        <tr><td><code>Box::leak(x)</code></td><td>vrednost na heap-u</td><td>da, do kraja programa</td></tr>
        <tr><td><code>ManuallyDrop::new(x)</code></td><td>sve, ako se ne odmota</td><td>da, dok omotač postoji</td></tr>
        <tr><td><code>Box::into_raw(x)</code></td><td>vrednost na heap-u</td><td>da, kroz <code>unsafe</code></td></tr>
        <tr><td>krug od <code>Rc</code>-ova</td><td>ceo krug</td><td>ne</td></tr></tbody></table>
        <p>Namerno curenje neka bude jedan poziv na početku programa. Sve ostalo je greška, samo što je ne prijavljuje niko.</p>`,
      article: [
        ["Curenje bez ijedne od ovih funkcija", `<p>Najčešće „curenje“ u programu koji dugo radi nije izgubljen blok, nego kolekcija u koju se samo dodaje: keš bez granice, spisak prijavljenih koji se nikad ne odjave. Vlasnik postoji i sve je ispravno, a memorija raste. Tu pomaže ograničena veličina, kao na stranici <a href="../../data_structures/lru_cache/index.html">LRU cache</a>, a ne traženje zaboravljenog <code>drop</code>-a.</p>`],
        ["Povezane stranice", `<ul><li><a href="../rc_counts/index.html"><b>Rc, cycles and Weak</b></a>: krug koji sam sebe drži, i kako ga slaba veza prekida.</li>
          <li><a href="../raw_pointers/index.html"><b>Raw pointers</b></a>: <code>into_raw</code> i vraćanje vlasnika.</li>
          <li><a href="../drop_order/index.html"><b>Drop order</b></a>: šta se dešava kad kraj nije preskočen.</li>
          <li><a href="../vec_reuse/index.html"><b>Reusing a Vec</b></a>: memorija koja nije iscurila, ali stoji neiskorišćena.</li>
          <li><a href="../../rust_patterns/raii_guard/index.html"><b>RAII guard</b></a>: čuvar iz drugog programa, kao obrazac.</li>
          <li><a href="../../concepts/drop.html"><b>Drop</b></a>: kao pojam.</li><li><a href="../../rust_patterns/retain_drain/index.html"><b>Retain and drain instead of removing in a loop</b></a>: šta <code>drain</code> radi dok nije zaboravljen.</li><li><a href="../panic_unwind/index.html"><b>Panic and unwinding</b></a>: obrnut slučaj, gde se <code>drop</code> izvrši iako je funkcija prekinuta.</li><li><a href="../allocator/index.html"><b>What the allocator does</b></a>: šta se desi sa blokom koji je vraćen.</li><li><a href="../bump_allocation/index.html"><b>Bump allocation</b></a>: prostor je vraćen, a ono što su vrednosti u njemu posedovale nije.</li><li><a href="../../rust_patterns/owned_struct/index.html"><b>Owned struct instead of a lifetime parameter</b></a>: <code>Box::leak</code> pri svakom ponovnom čitanju podešavanja, i kako se izbegne.</li><li><a href="../constant_promotion/index.html"><b>Constant promotion</b></a>: <code>&amp;'static</code> bez heap-a, kad je vrednost poznata pri prevođenju.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/mem/fn.forget.html" target="_blank" rel="noopener">mem::forget</a>, <a href="https://doc.rust-lang.org/std/boxed/struct.Box.html#method.leak" target="_blank" rel="noopener">Box::leak</a>, <a href="https://doc.rust-lang.org/std/mem/struct.ManuallyDrop.html" target="_blank" rel="noopener">ManuallyDrop</a>, <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#method.drain" target="_blank" rel="noopener">Vec::drain</a> i <a href="https://doc.rust-lang.org/error_codes/E0505.html" target="_blank" rel="noopener">E0505</a>.</p>`],
      ],
    },
  });
})();
