// Rc::new_cyclic: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const page = (path, t) => `<a href="../${path}/index.html">${t}</a>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars }), fn = (name, ...vars) => ({ name, vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FOUND = { state: "found" }, GHOST = { state: "ghost" };
  const rc = (name, o) => v(name, "adresa", { to: "job", ...o }), weak = (name, o) => v(name, "adresa", { to: "job", borrow: true, ...o }), gone = (name, how = "pušteno") => v(name, "", { moved: how });
  // Blok sa brojačima; `link` kaže da li u njemu stoji slaba veza ka njemu samom.
  const job = (strong, slabih, text, o = {}) => ({ id: "job", title: `posao u Rc: jakih ${strong}, slabih ${slabih}`, text, ...o });
  const own = (strong, slabih, n, o) => job(strong, slabih, `id: ${n}, me: adresa`, { to: "job", weak: ["job"], ...o });
  const FREE = { id: "job", title: "posao u Rc", text: "", freed: true };
  const f = (stack, heap, count, hl, say, o) => ({ stack, heap, count, hl: [hl].flat(), say, ...o });
  const START = "pub fn run(n: u64) -> String {";
  const pic = (height) => ({ height, draw: (x) => LC.memory(x, height) });

  const later = {
    id: "naknadno", tab: "1. Upisano naknadno", name: "Veza upisana naknadno", file: "later", title: "Vrednost koja ne zna ko je drži", ...pic(290),
    lead: "Posao treba sam sebe da stavi u red, a metoda ima samo <code>&amp;self</code>. Iz pogleda se ne može doći do <code>Rc</code>-a, pa posao mora da pamti sopstvenu adresu. Ali kad nastaje, adrese još nema.",
    pro: "Veza može da se upiše i promeni kad god treba", con: "Između pravljenja i upisa postoji posao bez veze, a polje zauvek ostaje u RefCell-u",
    article: [
      ["Zašto &amp;self nije dovoljan", `<p><code>&amp;self</code> vodi pravo do vrednosti, a brojači stoje ispred nje u istom bloku. Ista metoda bi mogla da bude pozvana i nad poslom na stack-u, gde brojača uopšte nema. Zato Rust iz <code>&amp;Job</code> ne pravi <code>Rc&lt;Job&gt;</code>.</p>`],
      ["Zašto slaba veza, a ne jaka", `<p>Da posao drži jaku vezu ka sebi, brojač nikad ne bi pao na nulu. Kako takav krug izgleda, nacrtano je na strani ${page("rc_counts", "Rc, cycles and Weak")}. Slaba veza zna adresu, a vrednost ne drži.</p>`],
      ["Cena RefCell-a", `<p>Upis stiže kad je posao već u <code>Rc</code>-u, a kroz <code>Rc</code> se samo čita. Zato polje mora u <code>RefCell</code>, iako se posle prvog upisa više ne menja. Uz vezu od 8 bajtova dolazi još 8 za brojač pozajmica; proverava ih test <code>one_block_with_the_counters</code>.</p>`],
      ["Zaboravljen upis", `<p>Red sa <code>downgrade</code> niko ne traži. Ako ga jedno od mesta koja prave posao izostavi, program se prevodi, a <code>handle()</code> uvek vraća <code>None</code>. Greška se vidi tek kad posao treba da stane u red.</p>`],
    ],
    frames({ n }) {
      const empty = (o) => job(1, 0, `id: ${n}, me: prazna veza`, o), early = (o) => v("early", "true", { size: 1, ...o });
      return [
        f([run()], [], [0, 0], START, `Na početku nema ničega. Cilj je posao koji ume da vrati vlasnika samog sebe.`),
        f([run(v("me", "prazna veza", { size: 16, ...ON }))], [], [0, 0], "let me = RefCell::new(Weak::new());", `Posao mora da ima neku vezu, a prave još nema. ${code("Weak::new()")} ne pokazuje ni na šta i ne traži memoriju.`),
        f([run(gone("me", true), rc("job", ON))], [empty(ON)], [1, 0], "let job = Rc::new(Job { id: n, me });", `Tek ovde nastaje blok, i sa njim adresa. U posao je već ušla <b>prazna</b> veza.`),
        f([run(gone("me", true), rc("job"), early(BAD))], [empty()], [1, 0], ["let early = job.handle().is_none();", "self.me.borrow().upgrade()"], `Posao postoji i ima vlasnika, a sam za to ne zna: ${code("handle()")} vraća ${code("None")}.`),
        f([run(gone("me", true), rc("job"), early())], [own(1, 1, n, ON)], [1, 0], "*job.me.borrow_mut() = Rc::downgrade(&job);", `Sada se veza upiše. Isprekidana strelica polazi iz bloka i vraća se u njega: ${code("me")} pamti adresu, ali se ne broji kao vlasnik. Jaka veza je i dalje jedna.`),
        f([run(gone("me", true), rc("job"), early()), fn("handle", v("self", "adresa", { to: "job", borrow: true }), rc("rezultat", ON))], [own(2, 1, n)], [1, 0], "self.me.borrow().upgrade()", `Isti poziv kao malopre. ${code("upgrade")} nađe živu vrednost, poveća brojač i vrati pravog vlasnika. Do njega se došlo iz običnog ${code("&self")}.`),
        f([run(gone("me", true), rc("job"), early(), v("own", n, ON))], [own(1, 1, n)], [1, 0], "let own = job.handle().map_or(0, |found| found.id);", `Pročitan je ${code("id")}, a privremeni vlasnik je nestao na kraju reda. Jakih je opet 1.`),
        f([], [FREE], [1, 1], 'format!("{early} {own}")', `Nestaje jedini vlasnik, i blok se oslobađa. Veza ka sebi to nije sprečila.`, { answer: `true ${n}` }),
      ];
    },
  };

  const cyclic = {
    id: "new_cyclic", tab: "2. Rc::new_cyclic", name: "Rc::new_cyclic", file: "cyclic", title: "Prvo mesto, pa vrednost", ...pic(330),
    lead: "<code>Rc::new_cyclic</code> okreće redosled: prvo zauzme blok, pa njegovu adresu preda zatvorenju koje pravi vrednost. Posao nastaje sa već upisanom vezom.",
    pro: "Nijedan posao ne postoji bez veze, i polje ne mora da se menja", con: "Vrednost mora da nastane u zatvorenju, koje ne može da vrati grešku",
    article: [
      ["Tri koraka", `<ol><li>Traži se jedan blok, za brojače i vrednost. Jakih veza je 0, jer vrednosti još nema.</li><li>Poziva se zatvorenje, i dobija <code>&amp;Weak&lt;Job&gt;</code> ka tom bloku.</li><li>Ono što zatvorenje vrati upisuje se u blok, i tek tada nastaje prva jaka veza.</li></ol><p>Test <code>the_address_is_known_before_the_value</code> uporedi adresu iz zatvorenja sa adresom gotovog posla: ista je.</p>`],
      ["Zašto se polje više ne menja", `<p>Veza je tačna od prvog trenutka, pa je <code>me</code> običan <code>Weak&lt;Job&gt;</code>. Nema <code>RefCell</code>-a, i posao je manji za 8 bajtova. Nema ni reda koji može da se zaboravi: <code>Job</code> bez polja <code>me</code> se ne prevodi.</p>`],
      ["Brojač slabih veza dok se pravi", `<p>Na slici su nacrtane slabe veze koje stvarno postoje. <code>weak_count()</code> bi u zatvorenju ipak javio 0: dokumentacija kaže da bez jakih veza vraća nulu, i isti test to potvrđuje. Na taj broj se u zatvorenju ne treba oslanjati.</p>`],
      ["Kad pravljenje može da ne uspe", `<p>Zatvorenje mora da vrati <code>Job</code>, a ne <code>Result</code>. Upitnik u njemu daje E0277. Sve što može da ne uspe, čitanje broja iz teksta ili otvaranje fajla, uradi pre poziva <code>new_cyclic</code>, a u zatvorenje unesi gotove vrednosti.</p>`],
      ["Za više niti", `<p><code>Arc::new_cyclic</code> radi isto, sa vezom <code>std::sync::Weak</code>.</p>`],
    ],
    frames({ n }) {
      const id = (o) => v("id", n, o), place = (slabih, o) => job(0, slabih, "mesto za id i me, još prazno", o), all = (...x) => run(rc("job"), rc("own"), ...x);
      return [
        f([run()], [], [0, 0], START, `Isti cilj, samo što posao ovog puta pravi ${code("new_cyclic")}.`),
        f([run(), fn("Job::new", id(ON))], [], [0, 0], ["let job = Job::new(n);", "pub fn new(id: u64) -> Rc<Job> {"], `Ko god pravi posao, ide kroz ovu funkciju. Za vezu ne mora ni da zna.`),
        f([run(), fn("Job::new", id())], [place(1, { state: "active" })], [1, 0], "Rc::new_cyclic(|me| {", `Prvo se zauzme mesto. Jakih veza je 0: posla još nema, pa nema ni ko da ga drži. Adresa je poznata, i na nju već pokazuje jedna slaba veza, koju drži sam ${code("new_cyclic")}.`),
        f([run(), fn("Job::new", id()), fn("zatvorenje", weak("me", ON))], [place(2, GHOST)], [1, 0], "let me = me.clone();", `Zatvorenje vezu dobije na pogled, a poslu treba sopstvena. Kopija slabe veze prepiše adresu i poveća drugi brojač na 2. Ime ${code("me")} od sada znači tu kopiju.`),
        f([run(), fn("Job::new", id()), fn("zatvorenje", gone("me", true), v("Job.id", n, ON), weak("Job.me", ON))], [place(2, GHOST)], [1, 0], "Job { id, me }", `Posao je sastavljen, zasad van bloka. Polje ${code("me")} pokazuje na mesto na koje će posao tek stići.`),
        f([run(rc("job", ON))], [own(1, 1, n, ON)], [1, 0], "let job = Job::new(n);", `Posao je upisan na to mesto i prva jaka veza je nastala. Veza koju je držao ${code("new_cyclic")} više ne postoji, pa ostaje samo ona u poslu. Koraka u kom posao postoji <b>bez</b> veze nije bilo.`),
        f([run(rc("job")), fn("handle", v("self", "adresa", { to: "job", borrow: true }), rc("rezultat", ON))], [own(2, 1, n)], [1, 0], ["let own = job.handle();", "self.me.upgrade()"], `Od ${code("&self")} do novog vlasnika. Ovaj ${code("Rc")} sme u red, u spisak slušalaca ili u povratni poziv.`),
        f([all(v("strong", 2, ON))], [own(2, 1, n)], [1, 0], "let strong = Rc::strong_count(&job);", `Vlasnika je dvoje: ${code("job")} i ${code("own")}. Ravnopravni su, i nijedan nije kopija posla.`),
        f([all(v("strong", 2), v("weak", 1, ON))], [own(2, 1, n)], [1, 0], "let weak = Rc::weak_count(&job);", `Slaba veza je jedna, ona u samom poslu. Svaki posao napravljen ovako je ima, dok god traje.`),
        f([], [FREE], [1, 1], 'format!("{} {strong} {weak}", own.id)', `Nestaju ${code("own")} i ${code("job")}, jakih je 0, i blok se vraća. Memorija je tražena jednom.`, { answer: `${n} 2 1` }),
      ];
    },
  };

  const MSG = "called `Option::unwrap()` on a `None` value", STOP = "panika: upgrade je vratio None, a unwrap traži vrednost";
  const early = {
    id: "prerano", tab: "3. Prerano", name: "upgrade u zatvorenju", file: "early", crashes: MSG, title: "Adresa postoji, a posla još nema", ...pic(370),
    lead: "Kad je veza već tu, deluje zgodno da posao odmah stane u red, još dok se pravi. Program se prevodi, a padne pri prvom pokretanju.",
    pro: "Nedovršen posao niko ne može da dobije", con: "Prevodilac o tome ne kaže ništa; vidi se tek kad program radi",
    article: [
      ["Zašto upgrade ne sme da uspe", `<p>U bloku su samo brojači, a mesto za posao je neispunjeno. Da je <code>upgrade</code> ovde vratio <code>Rc&lt;Job&gt;</code>, neko bi pročitao <code>id</code> koji niko nije upisao. Zato jakih veza ima 0, i <code>upgrade</code> odgovara isto kao za vrednost koje više nema: <code>None</code>.</p>`],
      ["Uslov ne pomaže", `<p>Sa <code>if let Some(own) = me.upgrade()</code> program ne pada, ali posao nikad ne stane u red. Taj uslov u zatvorenju nije ispunjen nijednom, pa je greška samo sakrivena.</p>`],
      ["Kako se popravlja", `<p>Prvo napravi posao, pa ga onda stavi u red:</p><pre><code>let job = Job::new(id);
queue.push(job.handle());</code></pre><p>Test <code>enlist_after_the_job_is_ready</code> prolazi kroz oba reda. U zatvorenju veza sme samo da se kopira i sačuva.</p>`],
      ["Šta bude sa zauzetim mestom", `<p>Panika prođe kroz <code>new_cyclic</code>, a zauzet blok se usput oslobodi. To proverava test <code>a_panic_gives_the_place_back</code>.</p>`],
    ],
    frames({ n }) {
      const queue = (o) => v("queue", "ptr, len 0, cap 0", o), q = v("queue", "adresa", { to: "run.queue", borrow: true }), place = (o) => job(0, 1, "mesto za id i me, još prazno", o), stop = { error: STOP, crash: MSG };
      return [
        f([run()], [], [0, 0], START, `Prazan okvir. Cilj su red i jedan posao u njemu.`),
        f([run(queue(ON))], [], [0, 0], "let mut queue = Queue::new();", `Red je prazan, i zato još nema blok na heap-u.`),
        f([run(queue()), fn("enlist", v("id", n, ON), { ...q, ...ON })], [], [0, 0], ["let job = enlist(n, &mut queue);", "fn enlist(id: u64, queue: &mut Queue) -> Rc<Job> {"], `Funkcija dobija red na pozajmicu. Hoće da napravi posao i da ga odmah prijavi.`),
        f([run(queue()), fn("enlist", v("id", n), q)], [place(ON)], [1, 0], "Rc::new_cyclic(|me| {", `Mesto je zauzeto. Jakih veza je 0, slaba je jedna.`),
        f([run(queue()), fn("enlist", v("id", n), q), fn("zatvorenje", weak("me", ON), v("upgrade()", "None", BAD))], [place(BAD)], [1, 0], "let own = me.upgrade().unwrap();", `${code("upgrade")} pogleda brojač jakih veza i vidi 0. Adresa je ispravna, ali na njoj još nema posla, pa je odgovor ${code("None")}.`),
        f([run(queue()), fn("enlist", v("id", n), q), fn("zatvorenje", weak("me"), v("upgrade()", "None", BAD))], [place()], [1, 0], "let own = me.upgrade().unwrap();", `${code("unwrap")} na ${code("None")} diže paniku. Do reda koji pravi posao se nije ni stiglo.`, stop),
        f([run(queue(BAD))], [FREE], [1, 1], "let mut queue = Queue::new();", `Panika zatvara okvire unazad. Slaba veza nestaje i zauzeto mesto se oslobađa. Red je i dalje prazan.`, stop),
        f([], [FREE], [1, 1], START, `Nestaje i red, i program staje. Memorija je uredno vraćena, ali posla nema.`, { ...stop, answer: "pada: upgrade je None" }),
      ];
    },
  };

  const ERR = "E0308: očekivan je Rc<Job>, a dobijen Weak";
  const strong = {
    id: "jaka", tab: "4. E0308", name: "Jaka veza ka sebi", file: "strong", fails: "E0308", title: "Posao koji bi držao samog sebe", ...pic(290),
    lead: "Polje tipa <code>Rc&lt;Job&gt;</code> bi oslobodilo metodu <code>handle</code> provere da li posao još postoji. <code>new_cyclic</code> to ne dozvoljava, jer daje samo slabu vezu.",
    pro: "Najkraći put do curenja memorije je zatvoren već u tipu", con: "Poruka govori o tipovima, a ne o tome šta bi pošlo naopako",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0308]: mismatched types</code>, uz objašnjenje <code>expected \`Rc&lt;Job&gt;\`, found \`Weak&lt;_&gt;\`</code>. Pokazuje tačno na <code>me.clone()</code>.</p>`],
      ["Zašto ne može ni zaobilazno", `<p>Jaka veza bi mogla da se dobije samo kroz <code>upgrade</code>, a on u zatvorenju vraća <code>None</code>. Vrednost bi morala da drži vlasnika sebe pre nego što postoji.</p>`],
      ["Naknadno ipak može", `<p>Sa poljem <code>RefCell&lt;Option&lt;Rc&lt;Job&gt;&gt;&gt;</code> i upisom posle pravljenja krug se napravi, i prevodilac ćuti. Rust ne obećava da curenja nema. Zato je ovde važno da takvo polje ni ne postoji.</p>`],
      ["Kako se popravlja", `<p>Tip polja je <code>Weak&lt;Job&gt;</code>. Metoda koja vraća vlasnika zove <code>upgrade</code>, kao u drugom programu.</p>`],
    ],
    frames({ n }) {
      const self = (k, o) => job(k, 0, `id: ${n}, me: adresa`, { to: "job", ...o });
      return [
        f([run()], [], [0, 0], START, `Isti posao, ali je u polju ${code("me")} jaka veza.`),
        f([run()], [job(0, 1, "mesto za id i me, još prazno", ON)], [1, 0], "let job = Rc::new_cyclic(|me| Job {", `Do ovog reda je sve kao pre: mesto je zauzeto, a jakih veza nema.`),
        f([run(), fn("zatvorenje", weak("me", BAD))], [job(0, 1, "mesto za id i me, još prazno")], [1, 0], "me: me.clone(),", `Kopija slabe veze je opet slaba, a polje traži vlasnika. Prevodilac staje.`, { error: ERR }),
        f([run(rc("job", ON))], [self(2, BAD)], [1, 0], "pub me: Rc<Job>,", `Da se prevede, puna strelica bi vodila iz bloka u isti blok. Vlasnika bi odmah bilo dvoje: promenljiva ${code("job")} i sam posao.`, { error: ERR }),
        f([], [self(1, BAD)], [1, 0, "izgubljeno 1"], 'format!("{} {strong}", job.id)', `Na kraju funkcije nestane ${code("job")}, i brojač padne sa 2 na 1. Poslednji vlasnik je u samom bloku, a do njega više ne vodi ništa. Blok se nikad ne bi oslobodio.`, { error: ERR, answer: "ne prevodi se: E0308" }),
      ];
    },
  };

  const ending = {
    id: "kraj", tab: "5. Kraj života", name: "Veza ka sebi u drop", file: "ending", title: "Na kraju je opet None", ...pic(330),
    lead: "Dok se pravi, posao ne može da dođe do svog vlasnika. Isto važi i dok nestaje: u <code>drop</code> postoji <code>&amp;self</code>, a <code>upgrade</code> ipak vraća <code>None</code>.",
    pro: "Vrednost koja odlazi ne može da se vrati u život", con: "handle() sa expect iz drugog programa bi u drop-u digao paniku",
    article: [
      ["Kada tačno upgrade uspeva", `<p>Između trenutka kad <code>new_cyclic</code> vrati posao i trenutka kad nestane poslednji vlasnik. Pre i posle toga je <code>None</code>. Zato <code>expect("posao još traje")</code> u običnoj metodi stoji s razlogom, a u kodu koji se poziva iz <code>drop</code>-a ne sme da se nađe.</p>`],
      ["Zašto se u drop-u ne može „oživeti“", `<p>Uništavanje je već počelo, i polja će nestati čim se <code>drop</code> završi. Da je <code>upgrade</code> uspeo, neko bi ostao vlasnik uništenog posla.</p>`],
      ["Ko drži blok", `<p>Vrednost nestaje sa poslednjom jakom vezom, a blok sa poslednjom vezom uopšte. Veza u samom poslu nestaje zajedno sa njim, pa ga ne zadržava. Zadržava ga kopija sačuvana negde drugde. Oba slučaja proverava <code>the_own_link_does_not_hold_the_block</code>.</p>`],
      ["Detalj u Rustu", `<p>Posao pozajmljuje <code>last</code>, pa ta promenljiva mora da nastane pre njega. <code>Cell</code> dozvoljava upis kroz običan pogled, i tako se posle vidi šta se desilo u <code>drop</code>-u.</p>`],
    ],
    frames({ n }) {
      const last = (x, o) => v("last", x, o), dead = (slabih, o) => job(0, slabih, "posao uništen, ostali brojači", { ...GHOST, ...o });
      return [
        f([run()], [], [0, 0], START, `Ovog puta se gleda kraj: šta posao zna o sebi dok nestaje.`),
        f([run(last(0, ON))], [], [0, 0], "let last = Cell::new(0);", `Broj koji posao sme da upiše na odlasku.`),
        f([run(last(0), rc("job", ON))], [own(1, 1, n)], [1, 0], "let job = Rc::new_cyclic(|me| {", `Posao sa vezom ka sebi. U njemu je i pogled na ${code("last")}; strelica ka stack-u nije nacrtana.`),
        f([run(last(0), rc("job"), weak("other", ON))], [own(1, 2, n)], [1, 0], "let other = job.me.clone();", `Ovakvu kopiju čuva neko ko sme da nadživi posao, na primer spisak slušalaca. Slabe veze su dve, a vlasnik jedan.`),
        f([run(last(0), gone("job"), weak("other")), fn("drop", v("self", "adresa", { to: "job", borrow: true, ...ON }))], [own(0, 2, n, BAD)], [1, 0], ["drop(job);", "fn drop(&mut self) {"], `Poslednji vlasnik nestaje i jakih je 0. Tek posle toga se poziva ${code("drop")}. Posao je još ceo, sa oba polja.`),
        f([run(last(n, FOUND), gone("job"), weak("other")), fn("drop", v("self", "adresa", { to: "job", borrow: true }), v("upgrade()", "None", BAD))], [own(0, 2, n)], [1, 0], ["if self.me.upgrade().is_none() {", "self.last.set(self.id);"], `Posao pita za svog vlasnika i dobija ${code("None")}. Zato upisuje svoj ${code("id")}, ${code(n)}, kao dokaz da je dovde stigao.`),
        f([run(last(n), gone("job"), weak("other"))], [dead(1)], [1, 0], "drop(job);", `Posle ${code("drop")}-a nestaju polja, i sa njima veza ka sebi. Blok ipak ostaje, zbog veze ${code("other")}.`),
        f([run(last(n), gone("job"), weak("other"), v("gone", "true", { size: 1, ...ON }))], [dead(1)], [1, 0], "let gone = other.upgrade().is_none();", `I spolja je odgovor isti: posla više nema.`),
        f([], [FREE], [1, 1], 'format!("{} {gone}", last.get())', `Nestaje ${code("other")}, poslednja veza bilo koje vrste, i tek sada se blok vraća.`, { answer: `${n} true` }),
      ];
    },
  };

  LC.start({
    title: "Rc::new_cyclic", group: "Smart pointers", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "Vrednost koja u sebi drži slabu vezu ka sebi: zašto se mesto zauzme pre vrednosti, i kada upgrade vraća None.",
    main: { param: "n", arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "broj posla", size: 4 }],
      presets: [{ label: "Posao 3", values: { n: "3" } }, { label: "Posao 42", values: { n: "42" } }],
      parse({ n }) {
        if (!/^[1-9]\d?$/.test(n.trim())) throw new Error("Broj od 1 do 99.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 99) }),
      valid: ({ n }, answer, { id }) => answer === { naknadno: `true ${n}`, new_cyclic: `${n} 2 1`, prerano: "pada: upgrade je None", jaka: "ne prevodi se: E0308", kraj: `${n} true` }[id],
    },
    scenes: [later, cyclic, early, strong, ending],
    compare: {
      tab: "Pravila", verdictTitle: "Prvo proveri da li veza ka sebi uopšte treba",
      verdict: () => `<p>Većina vrednosti ne mora da zna ko ih drži. Pitanje se javlja tek kad metoda treba da vrati ili sačuva vlasnika svoje vrednosti.</p>
        <table><thead><tr><th>kako stoje stvari</th><th>šta uzeti</th></tr></thead><tbody>
        <tr><td>pozivalac već drži <code>Rc</code></td><td>metoda sa <code>self: &amp;Rc&lt;Self&gt;</code>, bez polja</td></tr>
        <tr><td>metoda dobija samo <code>&amp;self</code></td><td>polje <code>Weak</code> i <code>Rc::new_cyclic</code></td></tr>
        <tr><td>veza se menja dok vrednost traje</td><td><code>RefCell&lt;Weak&lt;T&gt;&gt;</code></td></tr>
        <tr><td>vlasnik treba odmah pri pravljenju</td><td>prvo <code>new_cyclic</code>, pa u sledećem redu <code>upgrade</code></td></tr></tbody></table>
        <p><b>Gde <code>new_cyclic</code> gubi:</b> vrednost dobija polje viška i zamke opisane ispod. Kad pozivalac ima <code>Rc</code>, prvi red tabele daje isto bez ijednog od toga.</p>`,
      article: [
        ["Brojači po koracima", `<table><thead><tr><th>korak</th><th>jakih</th><th>slabih</th><th><code>upgrade</code></th></tr></thead><tbody>
          <tr><td>mesto zauzeto, zatvorenje radi</td><td>0</td><td>1</td><td><code>None</code></td></tr>
          <tr><td>veza kopirana za polje</td><td>0</td><td>2</td><td><code>None</code></td></tr>
          <tr><td>posao upisan</td><td>1</td><td>1</td><td><code>Some</code></td></tr>
          <tr><td>poslednji vlasnik otišao, <code>drop</code> radi</td><td>0</td><td>1</td><td><code>None</code></td></tr>
          <tr><td>polja uništena</td><td>0</td><td>0</td><td>blok je vraćen</td></tr></tbody></table>
          <p>Broje se slabe veze koje stvarno postoje, bez kopija sa strane. <code>weak_count()</code> javlja nulu kad god je jakih nula.</p>`],
        ["Bez polja: self: &amp;Rc&lt;Self&gt;", `<p>Metoda može da traži da bude pozvana baš nad <code>Rc</code>-om. Tada <code>Rc::clone(self)</code> daje novog vlasnika, i ništa se ne pamti u vrednosti. Ograničenje: trait sa takvom metodom ne može iza <code>dyn</code> (E0038). Oblik <code>self: Rc&lt;Self&gt;</code> može, ali preuzima jednu vezu od pozivaoca. Oba su proverena u <code>src/lib.rs</code>.</p>`],
        ["Zamka: kopija posla", `<p>Ako <code>Job</code> dobije <code>derive(Clone)</code>, kopira se i polje <code>me</code>, a ono i dalje pokazuje na <b>original</b>. Kopija bi u red stavila pogrešan posao. Test: <code>a_copy_points_to_the_original</code>. Kopiju pravi kroz isti konstruktor kao i original.</p>`],
        ["Zamka: get_mut i make_mut", `<p><code>Rc::get_mut</code> uspeva samo kad nema nijedne druge veze, ni slabe. Vrednost sa vezom ka sebi je uvek ima, pa odgovor uvek bude <code>None</code>.</p>
          <p><code>Rc::make_mut</code> je gori slučaj, jer uspe. Kad je vlasnik jedan, a slaba veza postoji, vrednost preseli u nov blok. Polje <code>me</code> ostane vezano za stari, i <code>upgrade</code> od tada vraća <code>None</code>. Oboje proverava <code>changing_through_rc_breaks_the_link</code>, a kako radi <code>make_mut</code> crta strana ${page("rc_make_mut", "Rc::make_mut and copy on write")}.</p>`],
        ["Povezane stranice", `<ul><li><a href="../../rust_patterns/weak_back_refs/index.html"><b>Weak back references</b></a>: ista funkcija kad veza ne vodi ka sebi, nego od dela ka celini.</li>
          <li><a href="../rc_counts/index.html"><b>Rc, cycles and Weak</b></a>: brojači jakih i slabih veza od početka.</li>
          <li><a href="../self_reference/index.html"><b>Self-referential struct</b></a>: zašto za istu stvar ne može običan pogled.</li>
          <li><a href="../rc_try_unwrap/index.html"><b>Rc::try_unwrap</b></a>: kako vrednost izađe iz <code>Rc</code>-a. Veza ka sebi posle toga više ne vodi nikud.</li>
          <li><a href="../panic_unwind/index.html"><b>Panic and unwinding</b></a>: kako se okviri zatvaraju kad program padne.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/rc/struct.Rc.html#method.new_cyclic" target="_blank" rel="noopener">Rc::new_cyclic</a> (od izdanja 1.60), <a href="https://doc.rust-lang.org/std/rc/struct.Weak.html#method.upgrade" target="_blank" rel="noopener">Weak::upgrade</a>, <a href="https://doc.rust-lang.org/std/rc/struct.Weak.html#method.weak_count" target="_blank" rel="noopener">Weak::weak_count</a> i <a href="https://doc.rust-lang.org/std/rc/struct.Rc.html#method.make_mut" target="_blank" rel="noopener">Rc::make_mut</a>.</p>`],
      ],
    },
  });
})();
