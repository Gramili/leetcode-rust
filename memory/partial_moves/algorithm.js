// Partial moves: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true }, GONE = { moved: true };
  const FROM = "Iva", START = "pub fn run(text: &str) -> String {", MAKE = "let msg = Message {", OUT = "let body = msg.body;";
  // Polje strukture se crta kao promenljiva „msg.body“; slova polja `from` su blok f, a polja `body` blok b.
  const str = (name, t, to, o = {}) => (o.moved ? v(name, "", o) : v(name, `ptr, len ${t.length}, cap ${t.length}`, { to, ...o }));
  const from = (o, name = "msg.from") => str(name, FROM, "f", o), body = (t, o, name = "msg.body") => str(name, t, "b", o), id = (o) => v("msg.id", 7, o);
  const heap = (t, f = {}, b = {}) => [{ id: "f", title: "slova od from", cells: [...FROM], ...f }, { id: "b", title: "slova od body", cells: [...t], ...b }];
  const begin = (say) => ({ stack: [run()], heap: [], count: [0, 0], hl: [START], say });
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });

  const one = {
    id: "jedno_polje", tab: "1. Jedno polje", name: "Odlazi jedno polje", file: "one_field", title: "let body = msg.body: ostatak i dalje važi", ...pic(290),
    lead: "Struktura nije jedna nedeljiva vrednost. Prevodilac za svako polje posebno pamti da li je još tu, pa jedno može da ode, a da ostala ostanu upotrebljiva.",
    pro: "Polje se iznese bez kopije, a ostala se normalno čitaju", con: "Struktura kao celina od tog reda više ne važi",
    article: [
      ["Šta se prepisuje", `<p>Isto što i kod svakog premeštanja <code>String</code>-a: adresa, dužina i kapacitet. Slova ostaju gde jesu; test <code>a_partial_move_keeps_the_address</code> proverava da je adresa ista. Na mestu polja ostaju stari bajtovi, ali ih niko više ne sme čitati.</p>`],
      ["Šta posle toga sme, a šta ne", `<p>Sme <code>msg.from</code>, <code>&amp;msg.from</code>, pa i <code>let from = msg.from;</code>. Ne sme ništa što traži celu strukturu: <code>&amp;msg</code>, <code>let other = msg;</code>, ni poziv metode koja prima <code>&amp;self</code>. Metoda ne sme ni kad koristi samo polja koja su ostala, jer iz njenog potpisa to ne može da se vidi.</p>`],
      ["Zašto id nije premešten", `<p><code>u32</code> je <code>Copy</code>. Čitanje takvog polja ga prepiše i ništa ne oduzima, pa posle <code>let id = msg.id;</code> cela struktura i dalje važi. Delimično premeštanje nastaje samo kad ode polje koje nije <code>Copy</code>.</p>`],
      ["Isto važi za torke i Box", `<p>Iz torke se na isti način iznosi <code>pair.0</code>. <code>Box</code> je izuzetak među pokazivačima: i kroz njega polje sme da ode, kao iz obične promenljive. Kroz <code>Rc</code>, <code>&amp;</code> i <code>&amp;mut</code> ne sme.</p>`],
    ],
    frames({ text: t }) {
      return [
        begin("Poziv funkcije pravi okvir na stack-u. Struktura još ne postoji."),
        { stack: [run(from(ON), body(t, ON), id(ON))], heap: heap(t), count: [2, 0], hl: [MAKE], say: `${code("msg")} je na stack-u cela, sa sva tri polja. Dva polja su ${code("String")}, pa svako ima svoja slova na heap-u. Broj nema ništa van stack-a.` },
        { stack: [run(from(), body(t, GONE), id(), body(t, ON, "body"))], heap: heap(t), count: [2, 0], hl: [OUT], say: `Vlasništvo nad slovima prelazi iz polja u promenljivu ${code("body")}. Slova se nisu pomerila. Prevodilac pamti da je prazno <b>samo to polje</b>.` },
        { stack: [run(from(ON), body(t, GONE), id(ON), body(t, ON, "body"))], heap: heap(t), count: [2, 0], hl: ['format!("{}: {body} ({})", msg.from, msg.id)'], say: `Čitaju se ${code("msg.from")}, ${code("msg.id")} i ${code("body")}. Svako je na svom mestu, pa nema greške.` },
        { stack: [run(from(), body(t, GONE), id())], heap: heap(t, {}, FREED), count: [2, 1], hl: ['format!("{}: {body} ({})", msg.from, msg.id)'], say: `Kraj funkcije, unazad: prvo nestaje ${code("body")}, jer je napravljeno posle ${code("msg")}, i pušta svoja slova.` },
        { stack: [], heap: heap(t, FREED, FREED), count: [2, 2], answer: `${FROM}: ${t} (7)`, hl: ['format!("{}: {body} ({})", msg.from, msg.id)'], say: `Zatim ${code("msg")}. Pušta se samo ono što je u njoj ostalo, ${code("from")}. Praznom polju se ne radi ništa, pa su slova od ${code("body")} oslobođena tačno jednom.` },
      ];
    },
  };

  const UNPACK = "let Message { body, id, .. } = msg;", TAKE = "let from = msg.from;", SHOWN = 'format!("{from}: {body} ({id})")';
  const unpacked = {
    id: "razlaganje", tab: "2. let i ..", name: "Razlaganje strukture", file: "unpacked", title: "let Message { body, .. } = msg", ...pic(350),
    lead: "Jedan red vadi više polja odjednom. Dve tačke ne znače „baci ostalo“, nego „ostalo ne diraj“.",
    pro: "Sva potrebna polja u jednom redu, i vidi se koja su to", con: "Lako se pomisli da .. pušta ostatak, a on živi do kraja bloka",
    article: [
      ["Šta rade dve tačke", `<p>Polja pokrivena sa <code>..</code> ostaju u <code>msg</code>, i do njih se i dalje dolazi. Isto važi za <code>body: _</code>: donja crta nije promenljiva, pa ništa ne preuzima. Ime sa donjom crtom na početku, <code>body: _body</code>, jeste promenljiva i polje <b>odlazi</b> u nju.</p>`],
      ["Red nestajanja se menja", `<p>Polja strukture nestaju redom kojim su navedena. Čim ih razložiš, to su obične promenljive, pa nestaju unazad. Kod slova je to nevažno, ali kod brava, fajlova i transakcija nije. Test <code>unpacked_fields_drop_backwards</code> proverava oba reda.</p>`],
      ["Isto to iz druge strane: ..msg", `<p>I <code>Message { body: novo, ..msg }</code> delimično premešta. Iz <code>msg</code> odu samo polja koja nisu navedena, a <code>msg.body</code> ostaje upotrebljivo. Test: <code>struct_update_takes_the_missing_fields</code>.</p>`],
      ["Kad je bolje bez ..", `<p>Ako razlažeš da bi obradio <i>svako</i> polje, navedi ih sva. Kad neko kasnije doda novo polje, prevodilac će te naterati da odlučiš šta sa njim, a <code>..</code> bi ga prećutao.</p>`],
    ],
    frames({ text: t }) {
      const n = (o) => v("id", 7, o);
      return [
        begin("Ista struktura, ali se polja vade obrascem."),
        { stack: [run(from(ON), body(t, ON), id(ON))], heap: heap(t), count: [2, 0], hl: [MAKE], say: `Tri polja, dva sa slovima na heap-u.` },
        { stack: [run(from(), body(t, GONE), id(), body(t, ON, "body"), n(ON))], heap: heap(t), count: [2, 0], hl: [UNPACK], say: `${code("body")} je premešteno, a ${code("id")} prepisan, jer je ${code("Copy")}. ${code("from")} je pokriveno sa ${code("..")}: nije odneto, i nije ni pušteno.` },
        { stack: [run(from(GONE), body(t, GONE), id(), body(t, {}, "body"), n(), from(ON, "from"))], heap: heap(t), count: [2, 0], hl: [TAKE], say: `Dokaz da je ostalo u ${code("msg")}: odatle može da se iznese i kasnije. Sada u ${code("msg")} važi još samo ${code("id")}.` },
        { stack: [run(from(GONE), body(t, GONE), id(), body(t, ON, "body"), n(ON), from(ON, "from"))], heap: heap(t), count: [2, 0], hl: [SHOWN], say: `Struktura je rastavljena na tri obične promenljive, i svaka se čita po svom imenu.` },
        { stack: [run(from(GONE), body(t, GONE), id(), body(t, {}, "body"), n())], heap: heap(t, FREED), count: [2, 1], hl: [SHOWN], say: `Kraj funkcije. Vlasnici su sada promenljive, pa nestaju <b>unazad</b>: prvo ${code("from")}, koje je napravljeno poslednje.` },
        { stack: [], heap: heap(t, FREED, FREED), count: [2, 2], answer: `${FROM}: ${t} (7)`, hl: [SHOWN], say: `Zatim ${code("body")}. Za ${code("msg")} nema posla: polja sa heap-om su prazna, a broj nema šta da oslobodi.` },
      ];
    },
  };

  const REF = "let Message { ref body, .. } = msg;", AMP = "let Message { from, .. } = &msg;", LAST = "({first}+{len})";
  const byRef = {
    id: "pogled", tab: "3. ref i &", name: "Pogled umesto premeštanja", file: "by_ref", title: "Razlaganje koje ništa ne odnosi", ...pic(420),
    lead: "Isti obrazac može da napravi poglede na polja umesto da ih odnese. Struktura tada ostaje cela, i kasnije sme da se preda dalje.",
    pro: "Struktura ostaje cela", con: "Pogledi važe samo dok struktura stoji gde jeste i dok je niko ne menja",
    article: [
      ["Dva zapisa za isto", `<p><code>ref body</code> u obrascu kaže: ovo ime neka bude pogled. <code>= &amp;msg</code> sa desne strane kaže to isto za sva imena odjednom. Oba daju <code>&amp;String</code>.</p>`],
      ["Koji da pišeš", `<p>Skoro uvek <code>&amp;msg</code>. <code>ref</code> ostaje za slučaj kad iz iste strukture jedno polje odnosiš, a drugo samo gledaš: <code>let Message { from, ref body } = msg;</code>. To se znakom <code>&amp;</code> ne može reći u jednom redu. Za izmenu postoje <code>ref mut</code> i <code>&amp;mut msg</code>.</p>`],
      ["Kroz pozajmicu se polje ne može odneti", `<p>U funkciji koja dobije <code>msg: &amp;Message</code>, red <code>let body = msg.body;</code> daje E0507. Vlasnik je pozivalac, i on ne bi znao da mu nedostaje polje. To je isti slučaj kao iznošenje elementa iz niza, nacrtan na stranici <a href="../vec_of_strings/index.html#greska">Vec of strings</a>.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, both = [from(), body(t)], look = (name, o) => v(name, "adresa", { borrow: true, to: `run.msg.${name}`, ...o }), len = (o) => v("len", n, o), first = (o) => v("first", 3, o), over = { moved: "više ne treba" };
      return [
        begin("Struktura ovog puta ima dva polja, i na kraju treba da se preda funkciji <code>show</code>."),
        { stack: [run(from(ON), body(t, ON))], heap: heap(t), count: [2, 0], hl: [MAKE], say: `${code("msg")} je vlasnik oba teksta.` },
        { stack: [run(...both, look("body", ON))], heap: heap(t), count: [2, 0], hl: [REF], say: `Zbog reči ${code("ref")} promenljiva ${code("body")} dobija samo adresu polja. Bez nje bi polje bilo premešteno, kao u prošlom programu.` },
        { stack: [run(...both, look("body"), len(ON))], heap: heap(t), count: [2, 0], hl: ["let len = body.len();"], say: `Dužina se čita preko pogleda: ${code(n)}. To je i njegova poslednja upotreba.` },
        { stack: [run(...both, look("body"), len(), look("from", ON))], heap: heap(t), count: [2, 0], hl: [AMP], say: `Isto, zapisano na drugi način. Kad je desno ${code("&msg")}, sva imena u obrascu su pogledi, pa ${code("ref")} ne treba.` },
        { stack: [run(...both, look("body"), len(), look("from"), first(ON))], heap: heap(t), count: [2, 0], hl: ["let first = from.len();"], say: `I drugi pogled je obavio posao: ${code(3)}.` },
        { stack: [run(from(GONE), body(t, GONE), v("body", "", over), len(), v("from", "", over), first()), { name: "show", vars: [from(ON), body(t, ON)] }], heap: heap(t), count: [2, 0], hl: ["fn show(msg: Message) -> String {"], say: `Nijedno polje nije odneto, pa ${code("msg")} sme da se preda <b>cela</b>. Pogledi se više ne koriste, i zato ne smetaju premeštanju.` },
        { stack: [], heap: heap(t, FREED, FREED), count: [2, 2], answer: `${FROM}: ${t} (3+${n})`, hl: [LAST], say: `Struktura nestaje na kraju funkcije ${code("show")}, jer je ona bila poslednji vlasnik. Polja idu redom kako su navedena: ${code("from")}, pa ${code("body")}. Posle toga se dopisuju dva broja i ${code("run")} je gotov.` },
      ];
    },
  };

  const NOTE = "PS", DROP = "self.log.borrow_mut().push(self.name.clone());";
  const rest = {
    id: "ostatak", tab: "4. Ko pušta ostatak", name: "Red nestajanja ostatka", file: "the_rest", title: "Srednje polje ode, a prvo i treće ostanu", ...pic(320),
    lead: "Svako polje ovde pri nestajanju upiše svoje ime. Tako se vidi ko je pušten, kojim redom, i da ništa nije preskočeno.",
    pro: "Ništa ne ostane zaboravljeno, iako je struktura nepotpuna", con: "Odneto polje više ne nestaje na svom starom mestu u redu",
    article: [
      ["Pravilo", `<p>Na kraju bloka promenljive nestaju unazad. Kad na red dođe struktura kojoj nedostaju polja, puštaju se samo preostala, redom kojim su navedena. Odneto polje prati svog novog vlasnika.</p>`],
      ["Da nije ništa odneto", `<p>Red bi bio <code>Iva</code>, pa tekst iz unosa, pa <code>PS</code>. Jedan dodat red, <code>let _body = msg.body;</code>, pomerio je sredinu na početak. Ako je redosled važan, na primer kad jedno polje koristi drugo, to je promena ponašanja, a ne samo zapisa.</p>`],
      ["Drop imaju polja, a ne struktura", `<p>Zato je premeštanje ovde dozvoljeno. Da <code>impl Drop</code> stoji na samoj <code>Message</code>, program se ne bi preveo; to je poslednji program na ovoj stranici.</p>`],
      ["Šta nije nacrtano", `<p>Lista <code>log</code> i imena prepisana u nju, i zatvorenje <code>item</code> koje pravi vrednosti. Tip <code>Item</code> je isti kao na stranici <a href="../drop_order/index.html">Drop order</a>. Donje crte ispred imena samo utišavaju upozorenje da se vrednost ne čita.</p>`],
    ],
    frames({ text: t }) {
      const it = (name, to, o = {}) => (o.moved ? v(name, "", o) : v(name, "Item, name: ptr", { to, ...o })), F = (o) => it("msg._from", "f", o), B = (o) => it("msg.body", "b", o), P = (o) => it("msg._note", "p", o);
      const h = (f, b, p) => [...heap(t, f, b), { id: "p", title: "slova od _note", cells: [...NOTE], ...p }], log = (...a) => [3, a.length, a.length ? `nestalo: ${a.join(" ")}` : ""];
      return [
        begin("Priprema: prazna lista <code>log</code>, u koju će se upisivati imena."),
        { stack: [run(F(ON), B(ON), P(ON))], heap: h(), count: log(), hl: [MAKE], say: `Tri polja istog tipa. Bez daljih izmena nestala bi redom kojim su navedena.` },
        { stack: [run(F(), B(GONE), P(), it("_body", "b", ON))], heap: h(), count: log(), hl: ["let _body = msg.body;"], say: `Srednje polje dobija novog vlasnika. ${code("msg")} sada ima rupu između dva popunjena polja.` },
        { stack: [run(F(), B(GONE), P())], heap: h({}, FREED), count: log(t), hl: [DROP], say: `Kraj bloka. ${code("_body")} je napravljeno poslednje, pa nestaje prvo.` },
        { stack: [run(B(GONE), P())], heap: h(FREED, FREED), count: log(t, FROM), hl: [DROP], say: `Sledeća je ${code("msg")}, ili ono što je od nje ostalo. Polja idu <b>unapred</b>, pa je prvo ${code("_from")}.` },
        { stack: [], heap: h(FREED, FREED, FREED), count: log(t, FROM, NOTE), answer: `${t} ${FROM} ${NOTE}`, hl: [DROP], say: `Prazno polje se preskače, i na redu je ${code("_note")}. Tri vrednosti, tri nestajanja.` },
      ];
    },
  };

  const E382 = "E0382: iz msg je već odneto jedno polje";
  const whole = {
    id: "cela", tab: "5. E0382", name: "Cela struktura posle toga", file: "whole", fails: "E0382", title: "Struktura sa rupom nije struktura", ...pic(350),
    lead: "Polje je predato funkciji <code>drop</code>, a zatim neko traži celu strukturu. On bi u njoj našao adresu slova kojih više nema.",
    pro: "Greška pokazuje i koje polje je odneto i u kom redu", con: "Ne prolazi ni kad funkcija to polje uopšte ne čita",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0382]: borrow of partially moved value: \`msg\`</code>. Reč <i>partially</i> je razlika u odnosu na obično premeštanje. Ispod piše i zašto: <code>partial move occurs because \`msg.body\` has type \`String\`, which does not implement the \`Copy\` trait</code>.</p>`],
      ["Kako se popravlja", `<ul><li>Predaj funkciji samo ono što joj treba: <code>show(&amp;msg.from)</code>.</li>
        <li>Prvo pozovi <code>show(&amp;msg)</code>, pa tek onda odnesi polje.</li>
        <li>Popuni rupu: uz <code>let mut msg</code> i red <code>msg.body = String::from("novo");</code> struktura je opet cela i sme svuda. Test: <code>refilled_is_whole_again</code>.</li></ul>`],
      ["Zašto ne gleda telo funkcije", `<p>Potpis <code>fn show(msg: &amp;Message)</code> obećava pozivaocu i funkciji istu stvar: sva polja su tu. Da se pravilo oslanja na telo, izmena unutar <code>show</code> bi pokvarila tuđi kod.</p>`],
    ],
    frames({ text: t }) {
      const show = (o) => ({ name: "show", vars: [v("msg", "adresa", { borrow: true, to: "run.msg.from", ...o })] });
      return [
        begin("Ista struktura sa dva teksta."),
        { stack: [run(from(ON), body(t, ON))], heap: heap(t), count: [2, 0], hl: [MAKE], say: `Oba polja su puna.` },
        { stack: [run(from(), body(t, GONE))], heap: heap(t, {}, FREED), count: [2, 1], hl: ["drop(msg.body);"], say: `${code("drop")} dobija samo jedno polje i pušta njegova slova. Dovde je sve ispravno.` },
        { stack: [run(from(), body(t, { moved: true, ...BAD }))], heap: heap(t, {}, FREED), count: [2, 1], error: E382, hl: ["show(&msg)"], say: `${code("&msg")} je pogled na <b>celu</b> strukturu, a jedno polje je prazno. Prevodilac staje ovde.` },
        { stack: [run(from(), body(t, { bad: true, ...BAD })), show(ON)], heap: heap(t, {}, FREED), count: [2, 1], error: E382, hl: ["fn show(msg: &Message) -> String {"], say: `Da se prevede, ${code("show")} bi dobio adresu početka strukture i verovao da su sva polja ispravna. U ${code("body")} su ostali stari bajtovi, sa adresom oslobođenog mesta.` },
        { stack: [], heap: heap(t, FREED, { freed: "oslobođeno dvaput", ...BAD }), count: [2, 3], error: E382, answer: "ne prevodi se: E0382", hl: ["show(&msg)"], say: `Prvo bi pročitao tuđu memoriju. A kad bi se struktura pri nestajanju smatrala celom, ista slova bi bila oslobođena još jednom.` },
      ];
    },
  };

  const E509 = "E0509: Message ima Drop, pa polje ne može da ode";
  const withDrop = {
    id: "drop", tab: "6. E0509", name: "Struktura sa Drop", file: "with_drop", fails: "E0509", title: "drop dobija self, a u njemu mora da bude sve", ...pic(360),
    lead: "Kad struktura ima sopstveni <code>drop</code>, nijedno polje koje nije <code>Copy</code> ne može iz nje da ode. Na kraju bi <code>drop</code> dobio strukturu sa rupom.",
    pro: "U drop su sva polja uvek ispravna", con: "Dodavanje Drop na postojeći tip može da pokvari kod koji ga razlaže",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0509]: cannot move out of type \`Message\`, which implements the \`Drop\` trait</code>. Greška je već na redu <code>let body = msg.body;</code>, iako se <code>msg</code> posle toga nigde ne pominje.</p>`],
      ["Zašto se drop ne preskoči", `<p>Neko je <code>drop</code> napisao s razlogom: da otključa, zatvori ili zabeleži. Da ga prevodilac prećutno izostavi, posao se ne bi obavio. Da ga pozove, dobio bi strukturu sa rupom. Zato ne radi ni jedno ni drugo.</p>`],
      ["Kako se popravlja", `<ul><li><code>let body = std::mem::take(&amp;mut msg.body);</code>, uz <code>let mut msg</code>. Na mestu ostaje prazan tekst, pa je struktura cela, a <code>drop</code> vidi prazan. Test: <code>take_works_with_drop</code>. Više o tome: <a href="../../rust_patterns/take_replace/index.html">Take and replace</a>.</li>
        <li>Polje tipa <code>Option&lt;String&gt;</code> i <code>msg.body.take()</code>, kad <code>drop</code> mora da razlikuje „odneto“ od „prazno“.</li>
        <li>Pogled ili <code>clone</code>, što predlaže i sam prevodilac.</li>
        <li>Ako <code>Drop</code> treba samo jednom polju, prebaci ga na tip tog polja. Tada se struktura opet slobodno razlaže, kao u četvrtom programu.</li></ul>`],
      ["Polje koje je Copy", `<p><code>let id = msg.id;</code> prolazi i ovde, jer ništa ne odnosi.</p>`],
    ],
    frames({ text: t }) {
      const drop = { name: "drop", vars: [v("self", "adresa", { borrow: true, to: "run.msg.from", ...ON })] };
      return [
        begin("Ista struktura, ali sa sopstvenim <code>drop</code>, koji pri nestajanju ispiše oba polja."),
        { stack: [run(from(ON), body(t, ON))], heap: heap(t), count: [2, 0], hl: [MAKE], say: `Pravljenje je isto. Razlika je samo u tome što će na kraju biti pozvan ${code("drop")}.` },
        { stack: [run(from(), body(t, BAD))], heap: heap(t), count: [2, 0], error: E509, hl: [OUT], say: `U prvom programu je ovaj red bio ispravan. Ovde prevodilac staje, jer zna da ${code("Message")} ima ${code("Drop")}.` },
        { stack: [run(from(), body(t, { moved: true, ...BAD }), body(t, ON, "body"))], heap: heap(t), count: [2, 0], error: E509, hl: [OUT], say: `Da se prevede, slova bi prešla u ${code("body")}, a struktura bi ostala sa rupom. Do sada to nije smetalo.` },
        { stack: [run(from(), body(t, { bad: true, ...BAD })), drop], heap: heap(t, {}, FREED), count: [2, 1], error: E509, hl: ['println!("{}: {}", self.from, self.body);'], say: `Na kraju nestaje ${code("body")} i pušta slova. Onda ${code("drop")} dobija ${code("msg")} i čita oba polja, a drugo vodi do oslobođenog mesta.` },
        { stack: [], heap: heap(t, FREED, { freed: "pročitano prekasno", ...BAD }), count: [2, 2], error: E509, answer: "ne prevodi se: E0509", hl: ["fn drop(&mut self) {"], say: `Iz tela funkcije ${code("drop")} se ne vidi da nešto nedostaje: ${code("&mut self")} obećava celu strukturu. Zato je zabranjeno već i samo odnošenje polja.` },
      ];
    },
  };

  LC.start({
    title: "Partial moves", group: "Ownership", home: "memory/index.html", strict: true,
    summary: "Iz strukture ode jedno polje, a ostala ostanu: šta posle toga još važi, ko pušta ostatak, i zašto to ne sme kad tip ima Drop.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst poruke", size: 10 }],
      presets: [{ label: "Pet slova", values: { text: "hvala" } }, { label: "Dva slova", values: { text: "ok" } }, { label: "Osam slova", values: { text: "memorija" } }],
      parse({ text }) {
        if (!/^[a-zA-Z]{1,8}$/.test(text.trim())) throw new Error("Od 1 do 8 slova bez kvačica; svako je tada tačno jedan bajt.");
        return { text: text.trim() };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("") }),
      valid: ({ text }, answer, { id: scene }) => answer === { jedno_polje: `Iva: ${text} (7)`, razlaganje: `Iva: ${text} (7)`, pogled: `Iva: ${text} (3+${text.length})`, ostatak: `${text} Iva PS`, cela: "ne prevodi se: E0382", drop: "ne prevodi se: E0509" }[scene],
    },
    scenes: [one, unpacked, byRef, rest, whole, withDrop],
    compare: {
      tab: "Pravila", verdictTitle: "Vlasništvo se prati po poljima",
      verdict: () => `<p>Za promenljivu koja je struktura prevodilac pamti posebno za svako polje da li je još tu.</p>
        <table><thead><tr><th>red u kodu</th><th>šta ostaje u <code>msg</code></th></tr></thead><tbody>
        <tr><td><code>let body = msg.body;</code></td><td>sve osim <code>body</code></td></tr>
        <tr><td><code>let Message { body, .. } = msg;</code></td><td>sve osim <code>body</code></td></tr>
        <tr><td><code>let Message { body: _, .. } = msg;</code></td><td>sve; ništa nije odneto</td></tr>
        <tr><td><code>let Message { ref body, .. } = msg;</code></td><td>sve; <code>body</code> je pogled</td></tr>
        <tr><td><code>let Message { body, .. } = &amp;msg;</code></td><td>sve; <code>body</code> je pogled</td></tr>
        <tr><td><code>let id = msg.id;</code></td><td>sve; broj je prepisan</td></tr></tbody></table>
        <ul><li><b>Cela struktura</b> važi samo dok su sva polja tu. Popunjeno polje je vraća.</li>
        <li><b>Ostatak</b> pušta <code>msg</code> kad na nju dođe red, polja unapred. Odneto polje pušta novi vlasnik.</li>
        <li><b>Ne sme</b> kad tip ima <code>Drop</code> (E0509) ni kroz pozajmicu (E0507).</li></ul>`,
      article: [
        ["Kada je ovo korisno", `<p>Kad funkcija dobije strukturu u vlasništvo i svako polje treba negde drugde: zahtev se razloži na zaglavlja i telo, podešavanja na delove programa. Razlaganje tada zameni niz poziva <code>clone</code>. Ako strukturu ne poseduješ, nego je samo gledaš, treba ti pogled ili <code>mem::take</code>.</p>`],
        ["Dve pozajmice različitih polja", `<p>Isto praćenje po poljima dozvoljava i da se jedno polje menja dok se drugo čita. To je <a href="../../rust_patterns/split_borrows/index.html">Split borrows</a>, sa istim ograničenjem: kroz metodu se ne vidi koja polja su u pitanju.</p>`],
        ["Povezane stranice", `<ul><li><a href="../take_replace_swap/index.html"><b>Take, replace and swap</b></a>: kako se vrednost iznese iza <code>&amp;mut</code>, gde delimično premeštanje ne sme.</li>
          <li><a href="../moves/index.html"><b>Move, clone and copy</b></a>: premeštanje cele vrednosti.</li>
          <li><a href="../drop_order/index.html"><b>Drop order</b></a>: red nestajanja promenljivih i elemenata niza.</li>
          <li><a href="../vec_of_strings/index.html"><b>Vec of strings</b></a>: zašto element niza ne može da ode kao polje.</li>
          <li><a href="../self_reference/index.html"><b>Self-referential struct</b></a>: šta je sa pogledom kad se struktura preseli.</li>
          <li><a href="../../concepts/drop.html"><b>Drop</b></a>: kao pojam.</li><li><a href="../binding_modes/index.html"><b>Pattern binding modes</b></a>: šta obrazac premesti, a šta samo pogleda.</li><li><a href="../closure_captures/index.html"><b>Closures capture fields</b></a>: isto odnošenje jednog polja, ali ga izvede <code>move</code> u zatvorenju.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/rust-by-example/scope/move/partial_move.html" target="_blank" rel="noopener">Partial moves</a>, <a href="https://doc.rust-lang.org/reference/destructors.html" target="_blank" rel="noopener">Destructors</a>, <a href="https://doc.rust-lang.org/error_codes/E0382.html" target="_blank" rel="noopener">E0382</a>, <a href="https://doc.rust-lang.org/error_codes/E0507.html" target="_blank" rel="noopener">E0507</a> i <a href="https://doc.rust-lang.org/error_codes/E0509.html" target="_blank" rel="noopener">E0509</a>.</p>`],
      ],
    },
  });
})();
