// Closures capture fields: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true }, GONE = { moved: true };
  const FROM = "Iva", START = "pub fn run(text: &str) -> String {", MAKE = "let msg = Message {";
  // Polje strukture i polje zatvorenja crtaju se isto: „msg.body“, „size.body“. Slova od `from` su blok f, a od `body` blok b.
  const str = (name, t, to, o = {}) => (o.moved ? v(name, "", o) : v(name, `ptr, len ${t.length}, cap ${t.length}`, { to, ...o }));
  const from = (o, name = "msg.from") => str(name, FROM, "f", o), body = (t, o, name = "msg.body") => str(name, t, "b", o);
  const heap = (t, f = {}, b = {}) => [{ id: "f", title: "slova od from", cells: [...FROM], ...f }, { id: "b", title: "slova od body", cells: [...t], ...b }];
  const all = (t) => ({ on: Object.fromEntries([...t].map((_, i) => [i, "active"])) });
  const begin = (say) => ({ stack: [run()], heap: [], count: [0, 0], hl: [START], say });
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });

  const oneField = {
    id: "polje", tab: "1. Samo polje", name: "Pogled na jedno polje", file: "one_field", title: "Dok size gleda body, from sme da se menja", ...pic(310),
    lead: "Telo zatvorenja pominje <code>msg.body</code>. Od izdanja 2021 zato pamti samo to polje, a ne celu promenljivu <code>msg</code>. Ostala polja su slobodna i dok se zatvorenje još koristi.",
    pro: "Dva dela iste strukture mogu da se koriste u isto vreme, bez izmene koda", con: "Šta je uzeto zavisi od toga šta tačno piše u telu",
    article: [
      ["Šta je u zatvorenju", `<p>Zatvorenje (closure) je mala struktura koju pravi prevodilac; o tome je stranica <a href="../closures/index.html">Closures</a>. Ovde ima jedno polje: adresu od <code>msg.body</code>. To je 8 bajtova. Da telo pominje i <code>msg.from</code>, bile bi dve adrese, 16 bajtova. Oba broja su u testu <code>size_shows_what_was_captured</code>.</p>`],
      ["Kako je bilo ranije", `<p>U izdanju 2018 isti program ne prolazi (E0502): zatvorenje je pozajmljivalo celu promenljivu, pa je i <code>from</code> bio zauzet. Oba izdanja su u <code>lib.rs</code>, jedno kao primer koji se ne prevodi, drugo kao primer koji prolazi. Izdanje je osobina projekta i piše u <code>Cargo.toml</code>, u redu <code>edition</code>.</p>`],
      ["Isto važi za self", `<p>U metodi sa <code>&amp;mut self</code>, zatvorenje <code>|| self.body.len()</code> pozajmi samo to polje, pa <code>self.from</code> sme da se menja. Test <code>one_field_through_self</code>. Tu se ova osobina najčešće i koristi, a da se ne primeti.</p>`],
      ["Šta je putanja", `<p>Prati se cela putanja koju telo pominje: <code>msg.body</code>, ali i <code>shop.owner.name</code> ili <code>pair.0</code>. Element niza se ne prati: <code>both[1]</code> zauzme ceo niz, i kad je broj napisan.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, BIG = FROM.toUpperCase(), size = (o) => v("size.body", "adresa", { borrow: true, to: "run.msg.body", ...o }), big = (o = {}) => ({ cells: [...BIG], ...o });
      return [begin("Prazan okvir."),
        { stack: [run(from(ON), body(t, ON))], heap: heap(t), count: [2, 0], hl: ["let mut msg = Message {"], say: `Struktura sa dva teksta. Svako polje je vlasnik svojih slova.` },
        { stack: [run(from(), body(t), size(ON))], heap: heap(t), count: [2, 0], hl: ["let size = || msg.body.len();"], say: `Telo se još ne izvršava. Pravi se samo struktura u kojoj piše gde je ${code("msg.body")}. Strelica vodi do <b>tog polja</b>, a ne do cele ${code("msg")}.` },
        { stack: [run(from(ON), body(t), size())], heap: heap(t, big({ on: { 1: "active", 2: "active" } })), count: [2, 0], hl: ["msg.from.make_ascii_uppercase();"], say: `Slova u ${code("from")} postaju velika, na istom mestu. ${code("size")} će tek biti pozvan, ali u ${code("from")} ne gleda, pa nikom ne smeta.` },
        { stack: [run(from(), body(t), size()), { name: "poziv size", vars: [v("rezultat", n, ON)] }], heap: heap(t, big()), count: [2, 0], hl: ["let n = size();"], say: `Poziv kroz zapamćenu adresu nalazi ${code("body")}, i vraća ${code(n)}.` },
        { stack: [run(from(ON), body(t), size(), v("n", n, ON))], heap: heap(t, big()), count: [2, 0], hl: ['format!("{} {n}", msg.from)'], say: `Čita se izmenjeno polje i broj.` },
        { stack: [], heap: heap(t, big(FREED), FREED), count: [2, 2], answer: `${BIG} ${n}`, hl: ['format!("{} {n}", msg.from)'], say: `Kraj funkcije. Oba teksta oslobađa ${code("msg")}. Zatvorenje je imalo samo adresu.` },
      ];
    },
  };

  const FIELD = "let size = move || msg.body.len();", TAKE = "let from = msg.from;", CALL = 'format!("{from} {}", size())';
  const movedField = {
    id: "move", tab: "2. move", name: "Preuzimanje jednog polja", file: "moved_field", title: "move ne znači „uzmi celu strukturu“", ...pic(330),
    lead: "Sa <code>move</code> zatvorenje postaje vlasnik. Ali opet samo onoga što telo pominje: jedno polje odlazi u njega, a drugo ostaje i može da se preda nekom drugom.",
    pro: "Zatvorenje nosi 24 bajta umesto 48, i ne drži ono što ne koristi", con: "Ostatak strukture nestaje na svom starom mestu, a ne sa zatvorenjem",
    article: [
      ["Šta radi move", `<p>Menja <b>način</b> uzimanja: umesto adrese uzima vrednost. Koje se delove uzima i dalje određuje telo. To je isto delimično premeštanje kao <code>let body = msg.body;</code>, nacrtano na stranici <a href="../partial_moves/index.html">Partial moves</a>.</p>`],
      ["Koliko je veliko", `<p><code>msg</code> ima dva teksta, 48 bajtova. U zatvorenju je jedan, 24 bajta. U izdanju 2018 bi odlazila cela struktura, a red <code>let from = msg.from;</code> bi dao E0382.</p>`],
      ["Kroz pogled se uzima pogled", `<p>Ako je <code>r: &amp;Message</code>, onda <code>move || r.body.len()</code> uzme samo adresu, 8 bajtova, i <code>msg</code> ostaje cela. Kroz pogled ništa ne može da se odnese. Test <code>move_through_a_reference_takes_the_reference</code>.</p>`],
      ["Box i Rc se uz move uzimaju celi", `<p>Kad je <code>msg</code> u <code>Box</code>-u, <code>move</code> prenese ceo <code>Box</code>, jer je njegova adresa manja od polja iza nje. <code>Rc</code> se uzima ceo uvek: do polja se stiže preko poziva <code>deref</code>, a kroz njega se ne vidi koje je polje. Oba slučaja su u <code>lib.rs</code>.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length;
      return [begin("Prazan okvir."),
        { stack: [run(from(ON), body(t, ON))], heap: heap(t), count: [2, 0], hl: [MAKE], say: `Ista struktura.` },
        { stack: [run(from(), body(t, GONE), body(t, ON, "size.body"))], heap: heap(t), count: [2, 0], hl: [FIELD], say: `U zatvorenje prelazi samo ${code("body")}: adresa, dužina i kapacitet. Slova se nisu pomerila. ${code("from")} je ostalo u ${code("msg")}, iako piše ${code("move")}.` },
        { stack: [run(from(GONE), body(t, GONE), body(t, {}, "size.body"), from(ON, "from"))], heap: heap(t), count: [2, 0], hl: [TAKE], say: `Drugo polje odlazi u svoju promenljivu. Struktura je sada prazna, a oba teksta imaju po jednog vlasnika.` },
        { stack: [run(from(GONE), body(t, GONE), body(t, {}, "size.body"), from({}, "from")), { name: "poziv size", vars: [v("rezultat", n, ON)] }], heap: heap(t), count: [2, 0], hl: [CALL], say: `Poziv čita sopstveno polje i vraća ${code(n)}.` },
        { stack: [run(from(GONE), body(t, GONE), body(t, {}, "size.body"))], heap: heap(t, FREED), count: [2, 1], hl: [CALL], say: `Kraj funkcije, unazad: prvo nestaje ${code("from")}, jer je napravljeno poslednje.` },
        { stack: [], heap: heap(t, FREED, FREED), count: [2, 2], answer: `${FROM} ${n}`, hl: [CALL], say: `Zatim zatvorenje, kao vlasnik drugog teksta. Za ${code("msg")} nema više šta da se uradi.` },
      ];
    },
  };

  const E1 = "E0382: metoda traži celu msg, pa je i from otišlo u size", BY = "let size = move || msg.size();";
  const byMethod = {
    id: "metoda", tab: "3. E0382: metoda", name: "Poziv metode", file: "by_method", fails: "E0382", title: "Iz poziva se ne vidi koje polje treba", ...pic(330),
    lead: "Metoda <code>size</code> čita samo <code>body</code>, isto kao malopre. Ali u telu zatvorenja sada piše <code>msg.size()</code>, a ne <code>msg.body</code>, pa odlazi cela struktura.",
    pro: "Izmena unutar metode ne može da pokvari kod koji je zove", con: "Sređivanje koda, polje zamenjeno metodom, može da izazove grešku",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0382]: use of moved value: \`msg.from\`</code>. Ispod toga, uz zatvorenje: <code>value moved into closure here</code>, i strelica na <code>msg</code> u telu: <code>variable moved due to use in closure</code>. Kad ta strelica pokazuje samo <code>msg</code>, a ne <code>msg.body</code>, uzeto je sve.</p>`],
      ["Zašto ne pogleda metodu", `<p>Potpis <code>fn size(&amp;self)</code> traži celu vrednost. Prevodilac se drži potpisa: kad bi gledao telo metode, neko bi dodao jedno čitanje u nju i pokvario tuđi program.</p>`],
      ["Bez move je isto", `<p><code>|| msg.size()</code> pozajmi celu <code>msg</code>, i izmena drugog polja daje E0502. Po veličini se to ne vidi, jer je u oba slučaja to jedna adresa. Razlika je u tome da li vodi do polja ili do cele strukture.</p>`],
      ["Kako se popravlja", `<ul><li>U telu napiši polje: <code>msg.body.len()</code>.</li><li>Izdvoj ga pre zatvorenja: <code>let body = msg.body;</code>, pa <code>move || body.len()</code>. Test <code>a_local_variable_narrows_the_capture</code>.</li></ul><p>Zamena redova ovde ne pomaže. Ako <code>from</code> ode prvi, struktura je nepotpuna, i nad njom metoda ne sme ni da se pozove.</p>`],
    ],
    frames({ text: t }) {
      const inside = (o) => [from(o, "size.msg.from"), body(t, o, "size.msg.body")];
      return [begin("Prazan okvir. Metoda <code>size</code> je običan deo programa i ovde nije nacrtana."),
        { stack: [run(from(ON), body(t, ON))], heap: heap(t), count: [2, 0], hl: [MAKE], say: `Ista struktura.` },
        { stack: [run(from(GONE), body(t, GONE), ...inside(ON))], heap: heap(t), count: [2, 0], hl: [BY], say: `Metoda traži ${code("&self")}, dakle celu ${code("msg")}. Uz ${code("move")} zato odlaze <b>oba</b> polja. U zatvorenju je 48 bajtova umesto 24.` },
        { stack: [run(from({ ...GONE, ...BAD }), body(t, GONE), ...inside())], heap: heap(t), count: [2, 0], error: E1, hl: [TAKE], say: `Red koji je u prošlom programu radio ovde nema šta da uzme. Prevodilac staje.` },
        { stack: [run(from(GONE), body(t, GONE), from(BAD, "size.msg.from"), body(t, {}, "size.msg.body"), from(BAD, "from"))], heap: heap(t), count: [2, 0], error: E1, hl: [TAKE], say: `Da se prevede, ista slova bi imala dva vlasnika: promenljivu ${code("from")} i zatvorenje.` },
        { stack: [], heap: heap(t, { freed: "oslobođeno dvaput", ...BAD }, FREED), count: [2, 3], error: E1, answer: "ne prevodi se: E0382", hl: [CALL], say: `Na kraju bi svako oslobodio svoje, a mesto je jedno. To što metoda ${code("from")} uopšte ne čita ništa ne menja: vlasnik oslobađa sve što ima.` },
      ];
    },
  };

  const E2 = "E0382: Message ima Drop, pa u size odlazi cela";
  const withDrop = {
    id: "drop", tab: "4. E0382: Drop", name: "Struktura sa Drop", file: "with_drop", fails: "E0382", title: "Struktura sa drop se ne deli na polja", ...pic(340),
    lead: "Telo opet pominje samo <code>msg.body</code>. Razlika je u tipu: <code>Message</code> ima svoj <code>drop</code>. Iz takve strukture polje ne može da ode samo, pa <code>move</code> odnese sve.",
    pro: "drop uvek zatekne potpunu strukturu", con: "Dodavanje Drop na tip menja šta uzimaju zatvorenja širom programa",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0382]: borrow of moved value: \`msg\`</code>. Uz zatvorenje pokazuje na <code>msg.body</code> i kaže <code>variable moved due to use in closure</code>: pomenuto je polje, a otišla je promenljiva. Ta razlika je trag koji vodi do <code>Drop</code>. O njemu sama poruka ne kaže ništa.</p>`],
      ["Zašto ne samo polje", `<p>Kad bi polje otišlo, na kraju bi <code>drop</code> dobio strukturu sa rupom. Za <code>let body = msg.body;</code> prevodilac zato javlja E0509. Kod zatvorenja ne javlja grešku, nego uzme sve, pa je i <code>drop</code> prešao u zatvorenje i radiće kad ono nestane.</p>`],
      ["Bez move nema razlike", `<p>Kad zatvorenje samo gleda, <code>|| msg.body.len()</code> i ovde uzme adresu jednog polja, a <code>msg.from</code> ostaje slobodno. Pogled ne pravi rupu. Test <code>drop_matters_only_with_move</code>.</p>`],
      ["Kako se popravlja", `<ul><li>Pročitaj ono što treba pre zatvorenja: ovde je dovoljno pomeriti red <code>let first</code> iznad.</li><li>Prepiši polje: <code>let body = msg.body.clone();</code>.</li><li>Ako <code>Drop</code> treba samo jednom polju, neka ga ima tip tog polja. Tada se struktura opet deli.</li></ul>`],
    ],
    frames({ text: t }) {
      const inside = (o) => [from(o, "size.msg.from"), body(t, o, "size.msg.body")];
      return [begin("Prazan okvir. <code>Message</code> sada pri nestajanju ispisuje oba polja."),
        { stack: [run(from(ON), body(t, ON))], heap: heap(t), count: [2, 0], hl: [MAKE], say: `Na slici se ništa ne razlikuje od ranijih programa.` },
        { stack: [run(from(GONE), body(t, GONE), ...inside(ON))], heap: heap(t), count: [2, 0], hl: [FIELD], say: `U drugom programu je isti red odneo jedno polje. Ovde odnosi oba, zbog ${code("Drop")}.` },
        { stack: [run(from({ ...GONE, ...BAD }), body(t, GONE), ...inside())], heap: heap(t), count: [2, 0], error: E2, hl: ["let first = msg.from.len();"], say: `Zato ${code("msg.from")} više ne može ni da se pročita. Prevodilac ovde staje.` },
        { stack: [run(from(), body(t, { bad: true, ...BAD }), body(t, ON, "size.body"), v("first", FROM.length))], heap: heap(t), count: [2, 0], error: E2, hl: ["let first = msg.from.len();"], say: `Zamisli da je otišlo samo ${code("body")}. Čitanje bi prošlo, ali bi u ${code("msg")} ostala stara adresa slova koja više nisu njena.` },
        { stack: [run(from(), body(t, { bad: true, ...BAD })), { name: "drop", vars: [v("self", "adresa", { borrow: true, to: "run.msg.from", ...ON })] }], heap: heap(t, {}, { ...FREED, ...BAD }), count: [2, 1], error: E2, answer: "ne prevodi se: E0382", hl: ['println!("kraj: {} {}", self.from, self.body);'], say: `Na kraju bi prvo nestalo zatvorenje i oslobodilo slova. Onda bi ${code("drop")} od ${code("msg")} čitao oba polja, a drugo bi vodilo na oslobođeno mesto.` },
      ];
    },
  };

  const LOCKED = "let locked = Cell::new(true);", NEW = "let size = make(Job {", SET = "self.0.set(false);", DURING = "let during = locked.get();", LAST = 'format!("{} {during}", size())';
  const flag = (x, o) => v("locked", String(x), o), text = (t, name, o) => str(name, t, "h", o), lock = (name, o = {}) => (o.moved ? v(name, "", o) : v(name, "adresa", { borrow: true, to: "run.locked", ...o })), slova = (t, o = {}) => ({ id: "h", title: "slova od text", cells: [...t], ...o });
  const guardLeft = {
    id: "cuvar", tab: "5. Čuvar ostane", name: "Polje koje nije pomenuto", file: "guard_left", title: "Program radi, a brava je puštena prerano", ...pic(290),
    lead: "Posao nosi tekst i čuvara brave. Telo zatvorenja pominje samo tekst, pa čuvar ne odlazi sa njim. Greške nema, ni pri prevođenju ni u radu, a brava je otključana pre nego što posao počne.",
    pro: "Ništa nepotrebno ne putuje u zatvorenju", con: "Kad je nepomenuto polje čuvar, prestaje pre vremena, i to bez ijedne poruke",
    article: [
      ["Šta je Lock", `<p>Zamena za čuvara kao što je <code>MutexGuard</code>: dok postoji, u <code>locked</code> piše <code>true</code>, a njegov <code>drop</code> upiše <code>false</code>. Rezultat pokazuje šta je pisalo pre prvog poziva zatvorenja. Očekuje se <code>true</code>, a dobija <code>false</code>.</p>`],
      ["Ko pušta čuvara", `<p>Parametar <code>job</code>. U njemu je posle zatvorenja ostalo samo polje <code>_lock</code>, i ono nestaje na kraju funkcije <code>make</code>. To je pravilo za ostatak strukture, i isto je kod svakog delimičnog premeštanja.</p>`],
      ["Da li prevodilac upozorava", `<p>Ne u običnom radu. Pri prelasku projekta sa izdanja 2018 na 2021 to radi <code>cargo fix --edition</code>: na mestima gde bi se red nestajanja promenio dopiše <code>let _ = &amp;job;</code> u zatvorenje. U novom projektu te pomoći nema.</p>`],
      ["Gde se sreće", `<p>Kod poslova koji se predaju niti ili redu, a uz podatke nose dozvolu, privremen folder ili merač vremena. Znak je polje sa donjom crtom na početku imena: tu je samo zbog svog <code>drop</code>, pa ga niko neće pomenuti.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, make = (...vars) => ({ name: "make", vars });
      return [begin("Prazan okvir."),
        { stack: [run(flag(true, ON))], heap: [], count: [0, 0], hl: [LOCKED], say: `Zaključano je dok ovde piše ${code("true")}.` },
        { stack: [run(flag(true)), make(text(t, "job.text", ON), lock("job._lock", ON))], heap: [slova(t)], count: [1, 0], hl: [NEW], say: `Posao se predaje funkciji ${code("make")}. Nosi tekst i čuvara, koji pamti gde je ${code("locked")}.` },
        { stack: [run(flag(true)), make(text(t, "job.text", GONE), lock("job._lock"), text(t, "novo.text", ON))], heap: [slova(t)], count: [1, 0], hl: ["move || job.text.len()"], say: `U zatvorenje prelazi samo ${code("text")}. ${code("_lock")} se u telu ne pominje, pa ostaje u ${code("job")}.` },
        { stack: [run(flag(false, BAD)), make(text(t, "job.text", GONE), lock("job._lock", { moved: "pušteno", ...BAD }), text(t, "novo.text"))], heap: [slova(t)], count: [1, 0], hl: [SET], say: `Kraj funkcije ${code("make")}. Ostatak posla nestaje, a sa njim i čuvar: njegov ${code("drop")} upisuje ${code("false")}.` },
        { stack: [run(flag(false), text(t, "size.text"), v("during", "false", ON))], heap: [slova(t)], count: [1, 0], hl: [DURING], say: `Zatvorenje je stiglo, još nijednom nije pozvano, a brava je već otključana.` },
        { stack: [run(flag(false), text(t, "size.text"), v("during", "false")), { name: "poziv size", vars: [v("rezultat", n, ON)] }], heap: [slova(t, all(t))], count: [1, 0], hl: [LAST], say: `Posao radi bez zaštite. Rezultat je tačan, ${code(n)}, pa se kvar ne primeti dok se dva posla ne sudare.` },
        { stack: [], heap: [slova(t, FREED)], count: [1, 1], answer: `${n} false`, hl: [LAST], say: `Slova oslobađa zatvorenje, a čuvar je nestao mnogo ranije.` },
      ];
    },
  };

  const whole = {
    id: "sve", tab: "6. let _ = &job", name: "Namerno cela struktura", file: "whole", title: "Jedan red vraća čuvara u zatvorenje", ...pic(330),
    lead: "Red <code>let _ = &amp;job;</code> ne radi ništa dok program radi. Ali pominje celu promenljivu, pa zatvorenje mora da je preuzme celu, zajedno sa čuvarom.",
    pro: "Čuvar traje tačno koliko i zatvorenje", con: "Red izgleda suvišno; bez komentara će ga neko obrisati",
    article: [
      ["Zašto baš & ispred job", `<p><code>&amp;job</code> traži adresu cele vrednosti, i to je upotreba. <code>let _ = job;</code> bez znaka <code>&amp;</code> nije: donja crta ništa ne čita i ne preuzima, pa zatvorenje ne uzme <b>ništa</b>. Test <code>a_wildcard_captures_nothing</code> pokazuje da takvo zauzima 0 bajtova.</p>`],
      ["Drugi zapisi", `<ul><li><code>let _lock = &amp;job._lock;</code> uzima oba polja, i vidi se zbog čega.</li><li>Metoda na <code>Job</code>, <code>move || job.run()</code>: potpis traži celu vrednost, pa ostane cela. Ovo ne izgleda kao suvišan red, i u većem programu je najbolji izbor.</li></ul>`],
      ["Kada je ovo potrebno", `<p>Samo kad nepomenuto polje nešto radi pri nestajanju. Ako su ostala polja običan tekst i brojevi, manje je bolje, i treba pustiti prevodioca da bira.</p>`],
      ["Kad nestaje", `<p>Na kraju bloka u kome je zatvorenje, ili na <code>drop(size)</code>. Test <code>the_guard_lives_in_the_closure</code> proverava oba stanja brave. O čuvarima uopšte je <a href="../../rust_patterns/raii_guard/index.html">RAII guard</a>.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, make = (...vars) => ({ name: "make", vars }), inside = (o) => [text(t, "size.job.text", o), lock("size.job._lock", o)];
      return [begin("Prazan okvir. Isti posao, isti čuvar."),
        { stack: [run(flag(true, ON))], heap: [], count: [0, 0], hl: [LOCKED], say: `Zaključano.` },
        { stack: [run(flag(true)), make(text(t, "job.text", ON), lock("job._lock", ON))], heap: [slova(t)], count: [1, 0], hl: [NEW], say: `Posao stiže u ${code("make")}, kao i pre.` },
        { stack: [run(flag(true)), make(text(t, "job.text", GONE), lock("job._lock", GONE), text(t, "novo.job.text", ON), lock("novo.job._lock", ON))], heap: [slova(t)], count: [1, 0], hl: ["let _ = &job;"], say: `U telu se pominje ceo ${code("job")}, pa u zatvorenje prelaze oba polja. Od njega u ${code("make")} ne ostaje ništa.` },
        { stack: [run(flag(true), ...inside(), v("during", "true", ON))], heap: [slova(t)], count: [1, 0], hl: [DURING], say: `Funkcija ${code("make")} je gotova i nije imala šta da pusti. Brava je i dalje zaključana.` },
        { stack: [run(flag(true), ...inside(), v("during", "true")), { name: "poziv size", vars: [v("rezultat", n, ON)] }], heap: [slova(t, all(t))], count: [1, 0], hl: [LAST], say: `Posao radi pod bravom. ${code("let _ = &job;")} se pri pozivu ne vidi ni po čemu.` },
        { stack: [run(flag(false, ON))], heap: [slova(t, FREED)], count: [1, 1], hl: [SET], say: `Kraj funkcije. Zatvorenje nestaje, a sa njim tekst i čuvar. Tek sada se upisuje ${code("false")}.` },
        { stack: [], heap: [slova(t, FREED)], count: [1, 1], answer: `${n} true`, hl: [LAST], say: `Promenljiva ${code("locked")} nestaje poslednja, jer je napravljena prva. Zato čuvar sme u nju da upiše i na samom kraju.` },
      ];
    },
  };

  LC.start({
    title: "Closures capture fields", group: "Ownership", date: "2026-12-31", home: "memory/index.html", strict: true,
    summary: "Zatvorenje uzme samo polje koje pominje, a ne celu strukturu. Kada ipak uzme sve, i kada je nezgodno što nije.",
    main: { param: "text", arg: ({ text: t }) => ({ name: "word", kind: "string", lit: JSON.stringify(t), shown: t }) },
    input: {
      fields: [{ id: "text", label: "tekst", size: 10 }],
      presets: [{ label: "Pet slova", values: { text: "hvala" } }, { label: "Dva slova", values: { text: "ok" } }, { label: "Osam slova", values: { text: "memorija" } }],
      parse({ text: t }) {
        if (!/^[a-zA-Z]{1,8}$/.test(t.trim())) throw new Error("Od 1 do 8 slova bez kvačica; svako je tada tačno jedan bajt.");
        return { text: t.trim() };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("") }),
      valid: ({ text: t }, answer, { id }) => answer === { polje: `IVA ${t.length}`, move: `Iva ${t.length}`, metoda: "ne prevodi se: E0382", drop: "ne prevodi se: E0382", cuvar: `${t.length} false`, sve: `${t.length} true` }[id],
    },
    scenes: [oneField, movedField, byMethod, withDrop, guardLeft, whole],
    compare: {
      tab: "Pravila", verdictTitle: "Uzima se putanja koja piše u telu",
      verdict: () => `<p>Zatvorenje pamti ono što telo pominje, sa tačnošću do polja. Reč <code>move</code> menja samo način: adresa ili vrednost. Ovo važi od izdanja 2021. Veličine su za strukturu sa dva <code>String</code>-a, 48 bajtova, na 64-bitnom računaru.</p>
        <table><thead><tr><th>u telu piše</th><th>bez <code>move</code></th><th>sa <code>move</code></th></tr></thead><tbody>
        <tr><td><code>msg.body.len()</code></td><td>adresa polja, 8</td><td>polje, 24</td></tr>
        <tr><td><code>msg.body.len()</code>, tip ima <code>Drop</code></td><td>adresa polja, 8</td><td>cela, 48</td></tr>
        <tr><td><code>msg.size()</code></td><td>adresa cele, 8</td><td>cela, 48</td></tr>
        <tr><td><code>let _ = &amp;msg;</code></td><td>adresa cele, 8</td><td>cela, 48</td></tr>
        <tr><td><code>let _ = msg;</code></td><td>ništa, 0</td><td>ništa, 0</td></tr>
        <tr><td><code>r.body.len()</code>, gde je <code>r = &amp;msg</code></td><td>adresa polja, 8</td><td>pogled <code>r</code>, 8</td></tr></tbody></table>
        <ul><li><b>Niz</b> se uzima ceo, i kad telo pominje samo jedan element.</li>
        <li><b><code>Rc</code></b> se uzima ceo uvek, a <b><code>Box</code></b> uz <code>move</code>.</li>
        <li><b>Čuvar</b> mora da se pomene, inače ostaje napolju.</li></ul>`,
      article: [
        ["Kako da se vidi šta je uzeto", `<p><code>size_of_val(&amp;zatvorenje)</code> daje broj bajtova, i to je najbrža provera: 24 je jedan <code>String</code>, 48 su dva. U poruci o grešci gledaj šta je podvučeno u telu: polje ili samo ime promenljive.</p>`],
        ["Šta je od ovoga važno u praksi", `<p>Najčešće ništa ne treba raditi: zatvorenje samo uzme manje, i više programa se prevodi. Misli o tome u dva slučaja. Kad greška kaže da je premešteno polje koje se u telu ne pominje, traži metodu ili <code>Drop</code>. Kad zatvorenje nosi čuvara, proveri da ga telo pominje.</p>`],
        ["Povezane stranice", `<ul><li><a href="../closures/index.html"><b>Closures</b></a>: od čega se zatvorenje sastoji, i šta menja <code>move</code>.</li><li><a href="../fn_traits/index.html"><b>Fn, FnMut and FnOnce</b></a>: šta poziv radi sa onim što je uzeto.</li><li><a href="../partial_moves/index.html"><b>Partial moves</b></a>: isto odnošenje jednog polja, bez zatvorenja.</li><li><a href="../drop_order/index.html"><b>Drop order</b></a>: kada nestaje ostatak.</li><li><a href="../../rust_patterns/split_borrows/index.html"><b>Split borrows</b></a>: kako se struktura podeli kad smeta metoda.</li><li><a href="../../rust_patterns/lock_scope/index.html"><b>Short lock scope</b></a>: dokle treba da traje pravi čuvar brave.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/reference/types/closure.html#capture-precision" target="_blank" rel="noopener">Capture precision</a>, <a href="https://doc.rust-lang.org/edition-guide/rust-2021/disjoint-capture-in-closures.html" target="_blank" rel="noopener">Disjoint capture in closures</a> i <a href="https://doc.rust-lang.org/error_codes/E0382.html" target="_blank" rel="noopener">E0382</a>.</p>`],
      ],
    },
  });
})();
