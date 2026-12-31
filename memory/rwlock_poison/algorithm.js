// RwLock and lock poisoning: stanja memorije korak po korak, i ispod njih traka po nitima (LC.lifeline, red sa `parts`).
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const START = "pub fn run(n: u32) -> String {", MAKE = "let hall = Arc::new(RwLock::new(Hall { free: n, sold: 0 }));", CLONE = "let shared = Arc::clone(&hall);";
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  const page = (path, t) => `<a href="../${path}/index.html"><b>${t}</b></a>`;
  const run = (...vars) => ({ name: "run", vars }), there = (name, ...vars) => ({ name: `${name}, druga`, thread: "other", vars });
  const arc = (name, o) => v(name, "adresa", { to: "hall", ...o }), guard = (name, o) => v(name, "čuvar", { to: "hall", borrow: true, ...o });
  const G = v("shared", "", { moved: true }), H = (o) => v("other", "ručka niti", o);
  const sala = (free, sold, lock, poison = false, o = {}) => [{ id: "hall", title: "u Arc: RwLock, sala", text: `slobodno ${free}, prodato ${sold}, otrovana: ${poison ? "da" : "ne"}`, lock, ...o }];
  const st = (who, stack, heap, hl, say, o = {}) => ({ who, stack, heap, count: [1, 0], hl, say, ...o });
  const scene = (o, mem, steps) => ({
    ...o, height: mem + LC.lifeline.height(2),
    frames: ({ n }) => {
      const all = steps(n), rows = ["glavna nit", "druga nit"].map((name, i) => ({ name, parts: all.map((f) => f.who[i]) }));
      return all.map(({ who, ...f }, at) => ({ ...f, life: { title: "ko šta radi, po koracima", legend: "„brava“: piše sam, „čita“: čita uz druge", cols: all.map((_, i) => String(i + 1)), rows, at } }));
    },
    draw: (f) => [...LC.memory(f, mem), ...LC.lifeline(f.life, mem)],
  });
  const empty = (say) => st(["radi", null], [run()], [], [START], say, { count: [0, 0] });
  const made = (n, say) => st(["radi", null], [run(arc("hall", ON))], sala(n, 0, "slobodna"), [MAKE], say);

  // ---------- 1. čitaoci ----------
  const reading = scene({
    id: "citaoci", tab: "1. read", name: "Dva čitaoca odjednom", file: "reading", title: "Dve niti drže istu bravu",
    lead: "Glavna nit čita salu, i ne puštajući bravu čeka drugu nit, koja takođe čita. Sa <code>Mutex</code>-om bi ovaj program stao zauvek. Sa <code>RwLock</code>-om prolazi.",
    pro: "Čitaoci ne čekaju jedan drugog", con: "Čuvar za čitanje ne može da se pretvori u čuvara za pisanje",
    article: [
      ["Pravilo koje već znaš", `<p>Više pogleda ili jedna izmena: isto pravilo koje prevodilac proverava za ${code("&")} i ${code("&mut")}. ${code("RefCell")} ga proverava dok program radi, u jednoj niti, i na prekršaj odgovara panikom. ${code("RwLock")} radi isto između niti, a umesto panike čeka.</p>`],
      ["Šta vraća read", `<p>Čuvara, ${code("RwLockReadGuard")}. Kroz njega se vrednost čita kao kroz običan pogled, a upis se ne prevodi: E0594. Kad čuvar nestane, nestane i jedan čitalac. O čuvarima uopšte: <a href="../../rust_patterns/raii_guard/index.html">RAII guard</a>.</p>`],
      ["Zašto je ovaj redosled siguran", `<p>${code("join")} čeka da druga nit završi, a ${code("mine")} nestaje tek na kraju funkcije. Dakle druga nit <b>mora</b> da pročita salu dok je prva drži. Pošto se program završi, sigurno su držale bravu zajedno.</p>`],
      ["Ne uzimaj isti read dvaput", `<p>Iz ovoga se čini da jedna nit sme da pozove ${code("read")} dvaput. Dokumentacija upozorava da ne sme da se računa na to: ako između ta dva poziva pisac stane u red, drugi ${code("read")} može da čeka njega, a on čeka prvi. Zato jedna nit neka ima jednog čuvara, i dalje predaje pogled.</p>`],
      ["Šta je na slici izostavljeno", `<p>Memorija koju biblioteka i sistem zauzmu za samu nit nije uračunata u brojač. Šta se dešava sa ručkama u ${code("Arc")}-u, pokazuje <a href="../threads/index.html">Threads and Arc</a>.</p>`],
    ],
  }, 420, (n) => {
    const R = (...x) => run(arc("hall"), G, guard("mine"), ...x);
    return [
      empty(`Sala ima ${code(n)} slobodnih mesta. Ispod slike je traka po nitima; puni se usput.`),
      made(n, `Sala je na heap-u, i oko nje je brava. U opisu bloka je i oznaka <b>otrovana</b>; za sada piše „ne“, a zašto postoji, pokazuje treći program.`),
      st(["čita", null], [run(arc("hall"), arc("shared"), guard("mine", ON))], sala(n, 0, "1 čitalac"), [CLONE, "let mine = hall.read().unwrap();"], `Pravi se druga ručka, za drugu nit. Zatim ${code("read")} uzima bravu za čitanje: jedan čitalac.`),
      st(["čita", "radi"], [R(H(ON)), there("look", arc("shared", ON))], sala(n, 0, "1 čitalac"), ["let other = thread::spawn(move || look(&shared));"], `Nastaje druga nit i dobija svoju ručku. Glavna i dalje drži čuvara.`),
      st(["čeka", "čita"], [R(H()), there("look", arc("shared"), guard("h", ON))], sala(n, 0, "2 čitaoca"), ["let h = hall.read().unwrap();", "let seen = other.join().unwrap();"], `Druga traži ${code("read")} i dobija ga odmah, iako je brava već uzeta. Glavna je stigla do ${code("join")} i čeka kraj druge niti, a ne bravu.`),
      st(["čita", null], [R(H(), v("seen", n, ON))], sala(n, 0, "1 čitalac"), ["let seen = other.join().unwrap();"], `Druga nit je vratila ${code(n)} i nestala, a sa njom i njen čuvar. Ostao je jedan čitalac.`),
      st(["radi", null], [], sala(n, 0, "slobodna", false, FREED), [`format!("{seen} i {}, prodato {}", mine.free, mine.sold)`], `Obe su videle isto. Da je ovde bio ${code("Mutex")}, druga nit bi čekala glavnu, a glavna drugu.`, { count: [1, 1], answer: `${n} i ${n}, prodato 0` }),
    ];
  });

  // ---------- 2. pisac ----------
  const writing = scene({
    id: "pisac", tab: "2. write", name: "Pisac čeka čitaoce", file: "writing", title: "Ko menja, mora da bude sam",
    lead: "Druga nit hoće da proda dva mesta, a glavna u tom trenutku čita. Pisac čeka dok ne ode i poslednji čitalac, i za to vreme čitalac vidi salu koja se ne menja.",
    pro: "Čitalac nikad ne vidi pola izmene", con: "Jedan čitalac koji ne pušta bravu zaustavi sve pisce",
    article: [
      ["Zašto pisac mora da bude sam", `<p>Prodaja su dva upisa. Posle prvog je sala netačna: mesta su skinuta, a nigde nisu upisana kao prodata. To stanje smeju da vide samo oni koji ga prave, i zato u tom trenutku nema čitalaca.</p>`],
      ["Red drop(view)", `<p>Da ga nema, glavna bi čekala drugu nit, druga bi čekala da glavna pusti bravu, i program bi stao. Prevodilac to ne vidi. Isti uzrok i širi pregled su na stranici <a href="../../rust_patterns/lock_scope/index.html">Short lock scope</a>.</p>`],
      ["Ko ima prednost", `<p>Ne zna se. Dokumentacija kaže da redosled zavisi od sistema i da se nijedna politika ne garantuje. Ako čitaoci stalno pristižu, ne može se računati ni da će pisac brzo doći na red, ni da neće.</p>`],
      ["Kad ne želiš da čekaš", `<p>${code("try_read")} i ${code("try_write")} odmah vrate ${code("Err(WouldBlock)")} ako brava nije slobodna za tu vrstu pristupa. Ko sme uz koga proverava primer u <code>lib.rs</code>.</p>`],
    ],
  }, 460, (n) => {
    const R = (...x) => run(arc("hall"), G, ...x), S = (h) => there("sell", arc("shared"), v("k", 2), h), gone = v("view", "", { moved: "pušteno" }), before = (o) => v("before", n, o);
    return [
      empty(`Ista sala, ${code(n)} slobodnih mesta, i jedna prodaja.`),
      made(n, `Brava je slobodna.`),
      st(["čita", null], [run(arc("hall"), arc("shared"), guard("view", ON))], sala(n, 0, "1 čitalac"), [CLONE, "let view = hall.read().unwrap();"], `Glavna uzima bravu za čitanje.`),
      st(["čita", "čeka"], [R(guard("view"), H(), before(ON)), S(v("h", "čeka bravu", BAD))], sala(n, 0, "1 čitalac"), ["let other = thread::spawn(move || sell(&shared, 2));", "let mut h = hall.write().unwrap();", "let before = view.free;"], `Druga nit traži ${code("write")} i staje, jer čitalac postoji. Glavna mirno čita ${code(n)}.`),
      st(["čeka", "brava"], [R(gone, H(), before()), S(guard("h", ON))], sala(n, 0, "piše druga"), ["drop(view);"], `Glavna pušta čuvara, i pisac dolazi na red. Sada je on jedini, pa bi i novi čitalac morao da čeka.`),
      st(["čeka", "brava"], [R(gone, H(), before()), S(guard("h"))], sala(n - 2, 0, "piše druga", false, BAD), ["h.free -= k;"], `Prvi upis. Slobodno i prodato se sada <b>ne slažu</b>: zajedno ih je ${code(n - 2)}, a sala ima ${code(n)} mesta. Niko drugi to ne vidi.`),
      st(["čeka", "brava"], [R(gone, H(), before()), S(guard("h"))], sala(n - 2, 2, "piše druga"), ["h.sold += k;"], `Drugi upis, i zbir je opet ${code(n)}. Tek posle ovoga čuvar nestaje. Zapamti trenutak između dva upisa: u sledećem programu se baš tu desi panika.`),
      st(["čita", null], [R(gone, H(), before(), guard("after", ON))], sala(n - 2, 2, "1 čitalac"), ["other.join().unwrap();", "let after = hall.read().unwrap();"], `Druga nit je gotova. Novi ${code("read")} vidi celu izmenu.`),
      st(["radi", null], [], sala(n - 2, 2, "slobodna", false, FREED), [`format!("{before} pa {}, prodato {}", after.free, after.sold)`], `Jedno čitanje pre i jedno posle, i oba su tačna.`, { count: [1, 1], answer: `${n} pa ${n - 2}, prodato 2` }),
    ];
  });

  // Prodaja koja premaši broj mesta: zajednički početak trećeg i četvrtog programa.
  const SOLD = "h.sold += k;", TAKE = `h.free = h.free.checked_sub(k).expect("nema mesta");`, JOIN = "let failed = other.join().is_err();", P1 = "panika u drugoj niti: nema mesta";
  const brokenSale = (n, intro) => {
    const R = (...x) => run(arc("hall"), G, ...x), S = (h) => there("sell", arc("shared"), v("k", n + 1), h);
    return [
      empty(intro),
      made(n, `Sala je ispravna: slobodno i prodato zajedno daju ${code(n)}.`),
      st(["radi", "brava"], [R(H(ON)), S(guard("h", ON))], sala(n, 0, "piše druga"), [CLONE, "let other = thread::spawn(move || sell(&shared, n + 1));", "let mut h = hall.write().unwrap();"], `Druga nit prodaje ${code(n + 1)} mesta, jedno više nego što postoji. Bravu za pisanje je dobila.`),
      st(["čeka", "brava"], [R(H()), S(guard("h"))], sala(n, n + 1, "piše druga", false, BAD), [SOLD], `Prvi upis prolazi: prodato ${code(n + 1)}. Da li toliko mesta ima, još niko nije proverio.`),
      st(["čeka", "panika"], [R(H()), S(guard("h", BAD))], sala(n, n + 1, "piše druga", false, BAD), [TAKE], `Drugi upis ne stiže da se desi. Od ${code(n)} ne može da se oduzme ${code(n + 1)}, i nit paniči dok drži bravu.`, { error: P1 }),
    ];
  };

  // ---------- 3. otrovana ----------
  const STOP = "panika u glavnoj niti: Err(PoisonError)";
  const poisoned = scene({
    id: "otrov", tab: "3. Otrovana brava", name: "Panika dok se piše", file: "poisoned", crashes: "PoisonError", title: "Brava je puštena, ali sa oznakom",
    lead: "Druga nit padne između dva upisa. Čuvar pri razmotavanju pusti bravu, pa niko ne ostaje da čeka. Ali sala je ostala netačna, i brava to zapamti. Sledeći koji je zatraži dobije grešku umesto vrednosti.",
    pro: "Pokvaren podatak ne može da se upotrebi a da se to ne primeti", con: "Uz unwrap jedna panika obara i ostale niti",
    article: [
      ["Šta je tačno otrov", `<p>Jedna oznaka uz bravu. Kad se čuvar za pisanje pušta, proveri da li je nit upravo počela da paniči dok ga je držala. Ako jeste, oznaka ostaje. U dokumentaciji se to zove <i>poisoning</i>. Podatak nije obrisan ni zaključan, samo je sumnjiv.</p>`],
      ["Zašto ne samo greška u drugoj niti", `<p>Glavna je preko ${code("join")} saznala da je druga pala, ali nije morala da pita. Uz to, bravu mogu da koriste i niti koje sa palom nemaju nikakvu vezu. Oznaka na bravi stiže do svih.</p>`],
      ["Šta znači unwrap posle read", `<p>${code("hall.read().unwrap()")} znači: „ako je neko pao dok je menjao salu, neću ni ja da nastavim“. To je često ispravna odluka, jer pad obara one koji bi inače računali sa netačnim brojem. Nije nemar, ali treba da bude odluka.</p>`],
      ["Panika čisti memoriju, ne i podatke", `<p>Slika to pokazuje: čuvar je nestao kako treba, a brojevi su ostali pola izmenjeni. Isti razmak bez brave je na stranici <a href="../panic_unwind/index.html#greska">Panic and unwinding</a>, i tamo ga čuva E0277.</p>`],
      ["Mutex radi isto, i strože", `<p>${code("Mutex")} se otruje svakom panikom dok je uzet, i kad je nit samo čitala: on ne zna šta je ko radio. Kod ${code("RwLock")}-a to može samo pisac, što pokazuje peti program. Oba proverava test <code>only_a_writer_poisons</code>.</p>`],
    ],
  }, 500, (n) => {
    const R = (...x) => run(arc("hall"), G, H(), ...x);
    return [
      ...brokenSale(n, `Isti posao, ali druga nit traži više mesta nego što ih ima.`),
      st(["radi", null], [R(v("failed", "true", ON))], sala(n, n + 1, "slobodna", true, BAD), [JOIN], `Razmotavanje je pustilo čuvara, pa je brava slobodna. Usput je ostala oznaka: <b>otrovana</b>. Glavna je preko ${code("join")} saznala za paniku, i nije uradila ništa.`),
      st(["panika", null], [R(v("failed", "true"), v("h", "Err(PoisonError)", BAD))], sala(n, n + 1, "1 čitalac", true, BAD), ["let h = hall.read().unwrap();"], `${code("read")} jeste dobio bravu, ali vraća ${code("Err")}. ${code("unwrap")} od toga pravi paniku, sada u glavnoj niti.`, { error: STOP, crash: "PoisonError" }),
      st([null, null], [], sala(n, n + 1, "slobodna", true, FREED), [`format!("{failed}: {} i {}", h.free, h.sold)`], `Do ovog reda se ne stiže. Program se gasi, a rečenica „prodato ${n + 1} od ${n}“ nije nikome prikazana.`, { count: [1, 1], error: STOP, crash: "PoisonError", answer: "pada: PoisonError" }),
    ];
  });

  // ---------- 4. oporavak ----------
  const recovered = scene({
    id: "oporavak", tab: "4. into_inner", name: "Uzmi, popravi, skini oznaku", file: "recovered", title: "Greška nosi i ono što tražiš",
    lead: "Ista panika, ali glavna nit zna kako da salu dovede u red: ukupan broj mesta je poznat, pa se prodato može izračunati iz slobodnog.",
    pro: "Jedna pala nit ne zaustavlja ceo program", con: "Ispravno je samo ako popravka zaista vraća tačno stanje",
    article: [
      ["Dva različita into_inner", `<ul><li>${code("PoisonError::into_inner")} vadi <b>čuvara</b> iz greške. Brava je pri tom već uzeta. To je oblik iz ovog programa.</li>
        <li>${code("RwLock::into_inner")} rasklopi samu bravu i vrati <b>vrednost</b>. Za to treba da budeš njen jedini vlasnik, pa kroz ${code("Arc")} ne ide direktno.</li></ul>`],
      ["Oznaka se ne skida sama", `<p>Ni ${code("into_inner")}, ni ispravan upis je ne brišu: svaki sledeći ${code("read")} bi opet dobio ${code("Err")}. Skida je samo ${code("clear_poison")}, u biblioteci od Rusta 1.77. Test: <code>the_mark_stays_until_cleared</code>.</p>`],
      ["Zašto se veruje slobodnom, a ne prodatom", `<p>Iz koda funkcije ${code("sell")}: ${code("sold")} se menja pre moguće panike, a ${code("free")} tek posle nje. Popravka zato mora da zna kako je do pada došlo. Ako ne zna, bolje je ponovo učitati podatak iz izvora, ili ipak pustiti program da padne.</p>`],
      ["Kad je oznaka lažna uzbuna", `<p>Brojač, keš ili spisak u koji se dodaje jednim pozivom nemaju međustanje, pa ih panika pre ili posle upisa ne kvari. Tu je ${code("unwrap_or_else(PoisonError::into_inner)")} bez popravke razuman, uz komentar zašto.</p>`],
      ["Bolje od popravke", `<p>Da ${code("sell")} prvo proveri, pa tek onda menja, pola izmene ne bi ni postojalo. Takav oblik, koji uz to vraća ${code("Option")} umesto panike, je u <code>lib.rs</code>. Nedostatak mesta je očekivan ishod, i ne treba da bude panika: <a href="../../rust_patterns/panic_or_result/index.html">Panic or Result</a>.</p>`],
    ],
  }, 500, (n) => {
    const F = (o) => v("failed", "true", o), R = (...x) => run(arc("hall"), G, H(), ...x), gone = v("h", "", { moved: "pušteno" });
    return [
      ...brokenSale(n, `Početak je isti kao u prethodnom programu.`),
      st(["radi", null], [R(F(ON))], sala(n, n + 1, "slobodna", true, BAD), [JOIN], `Dovde je sve isto: brava slobodna, podatak netačan, oznaka stoji.`),
      st(["brava", null], [R(F(), guard("h", ON))], sala(n, n + 1, "piše glavna", true, BAD), ["let mut h = hall.write().unwrap_or_else(PoisonError::into_inner);"], `${code("write")} vraća ${code("Err")}, ali u toj grešci je čuvar. ${code("into_inner")} ga vadi. Glavna sada drži bravu i zna da je podatak sumnjiv.`),
      st(["brava", null], [R(F(), guard("h"))], sala(n, 0, "piše glavna", true), ["h.sold = n - h.free;"], `Slobodno nije stiglo da se promeni, pa je prodato ${code(n)} - ${code(n)} = ${code(0)}. Podatak je opet tačan, a oznaka još stoji.`),
      st(["radi", null], [R(F(), gone)], sala(n, 0, "slobodna", false, { state: "found" }), ["drop(h);", "hall.clear_poison();"], `Čuvar se pušta, a ${code("clear_poison")} skida oznaku. Od sada ${code("unwrap")} opet prolazi svima.`),
      st(["brava", null], [R(F(), gone), { name: "sell", vars: [v("k", 2), guard("h", ON)] }], sala(n - 2, 2, "piše glavna"), ["sell(&hall, 2);"], `Sledeća prodaja, u glavnoj niti i u granicama: dva mesta. Ista funkcija sada završi oba upisa.`),
      st(["radi", null], [], sala(n - 2, 2, "slobodna", false, FREED), [`format!("{failed}: {} i {}", h.free, h.sold)`], `Jedna prodaja je propala, druga uspela, i brojevi se slažu.`, { count: [1, 1], answer: `true: ${n - 2} i 2` }),
    ];
  });

  // ---------- 5. panika čitaoca ----------
  const P5 = "panika u drugoj niti: attempt to divide by zero";
  const readerPanics = scene({
    id: "citalac", tab: "5. Panika čitaoca", name: "Panika dok se čita", file: "reader_panics", title: "Ko samo gleda, ne može da pokvari",
    lead: "Druga nit opet padne dok drži bravu, ali ovog puta bravu za čitanje. Čuvar za čitanje ne dozvoljava izmenu, pa posle pada nema razloga za sumnju. Brava ostaje čista.",
    pro: "Greška u izveštaju ne zaustavlja prodaju", con: "Za paniku se tada zna samo preko join",
    article: [
      ["Odakle razlika", `<p>${code("RwLock")} zna ko je tražio čitanje, a ko pisanje, jer su to dve funkcije i dve vrste čuvara. Dokumentacija kaže izričito: otruje ga samo panika dok je zaključan za pisanje.</p>`],
      ["Ako neko ipak piše samo da bi čitao", `<p>Ko uzme ${code("write")} „za svaki slučaj“, gubi dvoje: zaustavlja ostale čitaoce, i svaka njegova panika otruje bravu. Uzmi najslabiji pristup koji ti treba.</p>`],
      ["Zašto se deli nulom", `<p>Uobičajena greška u izveštajima: prosek po prodatom mestu, a prodato je nula. ${code("checked_div")} bi vratio ${code("None")}. Prevodilac ovde ne može da pomogne, jer se broj sazna tek dok program radi.</p>`],
      ["Šta ako join niko ne pozove", `<p>Poruka se ispiše na izlaz za greške, i to je sve. Nit nestaje, a ostatak programa nastavlja. Zato kod čitalaca vredi proveriti ishod niti: brava ga neće javiti.</p>`],
    ],
  }, 460, (n) => {
    const F = (o) => v("failed", "true", o), R = (...x) => run(arc("hall"), G, H(), ...x), S = (h) => there("per_sold", arc("shared"), h);
    return [
      empty(`Sala se ne menja. Druga nit samo računa koliko slobodnih mesta dolazi na jedno prodato.`),
      made(n, `Slobodno ${code(n)}, prodato 0.`),
      st(["radi", "čita"], [R(), S(guard("h", ON))], sala(n, 0, "1 čitalac"), [CLONE, "let other = thread::spawn(move || per_sold(&shared));", "let h = hall.read().unwrap();"], `Druga nit uzima bravu za čitanje.`),
      st(["čeka", "panika"], [R(), S(guard("h", BAD))], sala(n, 0, "1 čitalac"), ["h.free / h.sold"], `${code(n)} podeljeno sa 0: panika, i to dok je brava uzeta. Do sada je sve kao u trećem programu.`, { error: P5 }),
      st(["radi", null], [R(F(ON))], sala(n, 0, "slobodna"), [JOIN], `Čuvar je pušten, a oznaka je i dalje „ne“. Kroz ${code("read")} ništa nije moglo da se promeni, pa je podatak sigurno ceo.`),
      st(["brava", null], [R(F(), guard("h", ON))], sala(n, 0, "piše glavna"), ["let mut h = hall.write().unwrap();"], `Običan ${code("unwrap")} prolazi. U trećem programu je na ovom mestu program pao.`),
      st(["brava", null], [R(F(), guard("h"))], sala(n - 2, 2, "piše glavna"), ["h.free -= 2;", "h.sold += 2;"], `Prodaja dva mesta, kao da se u drugoj niti ništa nije desilo.`),
      st(["radi", null], [], sala(n - 2, 2, "slobodna", false, FREED), [`format!("{failed}: {} i {}", h.free, h.sold)`], `${code("true")} kaže da je druga nit pala. Brojevi su tačni.`, { count: [1, 1], answer: `true: ${n - 2} i 2` }),
    ];
  });

  // ---------- 6. Cell u RwLock-u ----------
  const ERR = "E0277: Cell ne sme da se gleda iz dve niti";
  const cell = scene({
    id: "cell", tab: "6. E0277", name: "Izmena kroz čitanje", file: "cell_inside", fails: "E0277", title: "Čitaoci koji ipak menjaju",
    lead: "<code>Cell</code> dozvoljava izmenu kroz običan pogled, pa se čini da je za brojač pregleda dovoljno <code>read</code>. Ali čitalaca može biti više u istom trenutku.",
    pro: "Prevodilac odbija tip, pre nego što se niti uopšte puste", con: "Poruka predlaže RwLock, a on je već tu",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0277]: \`Cell&lt;u32&gt;\` cannot be shared between threads safely</code>, i niže lanac: <code>required for \`std::sync::RwLock&lt;Cell&lt;u32&gt;&gt;\` to implement \`Sync\`</code>. Predlog uz nju, da se uzme ${code("RwLock")} ili ${code("AtomicU32")}, ovde je koristan samo drugom polovinom.</p>`],
      ["Zašto isto prolazi sa Mutex-om", `<p>${code("Mutex")} pušta jednu nit, pa sadržaj nikad ne gledaju dve. Traži samo da vrednost sme da pređe u drugu nit, ${code("Send")}. ${code("RwLock")} pušta više čitalaca zajedno, pa traži i ${code("Sync")}. Primer u <code>lib.rs</code> prevodi ${code("Mutex<Cell<u32>>")}, a ${code("RwLock<Cell<u32>>")} odbija.</p>`],
      ["Kako se popravlja", `<ul><li>${code("RwLock<u32>")} i ${code("write")}: ko menja, neka to i kaže.</li>
        <li>${code("AtomicU32")} bez ikakve brave, kad je zajednički samo broj; vidi <a href="../atomics_ordering/index.html">Atomics and ordering</a>.</li>
        <li>${code("Mutex")}, kad skoro svaki pristup ionako menja.</li></ul>`],
      ["Gde se ovo stvarno sretne", `<p>Kod keša koji pri čitanju beleži poslednju upotrebu. Izgleda kao čitanje, a jeste izmena, pa ${code("RwLock")} tu ne pomaže.</p>`],
    ],
  }, 500, (n) => {
    const box = (k, lock, o = {}) => [{ id: "hall", title: "u Arc: RwLock, Cell", text: `pregleda: ${k}`, lock, ...o }], A = (...x) => ({ name: "count", vars: x }), B = (...x) => there("count", arc("shared"), ...x), R = run(arc("views"), G, H()), E = { error: ERR };
    const FN = "pub fn run(n: u32) -> u32 {", ADD = "v.set(v.get() + 1);";
    return [
      st(["radi", null], [run()], [], [FN], `Brojač pregleda stoji na ${code(n)}. Dve niti treba da ga uvećaju, svaka za jedan.`, { count: [0, 0] }),
      st(["radi", null], [run(arc("views", ON))], box(n, "slobodna"), ["let views = Arc::new(RwLock::new(Cell::new(n)));"], `U bravi je ${code("Cell")}, a ne sam broj.`),
      st(["radi", "radi"], [R, B()], box(n, "slobodna"), ["let shared = Arc::clone(&views);", "let other = thread::spawn(move || count(&shared));"], `Prevodilac staje ovde. Da bi dve niti delile bravu, mora da bude bezbedno i da zajedno <b>gledaju</b> ono unutra, a za ${code("Cell")} nije.`, E),
      st(["čita", "čita"], [R, A(guard("v", ON)), B(guard("v", ON))], box(n, "2 čitaoca"), ["count(&views);"], `Da se prevede: obe niti traže ${code("read")} i obe ga dobiju. Za čitaoce je to redovno stanje.`, E),
      st(["čita", "čita"], [R, A(guard("v"), v("pročitano", n, ON)), B(guard("v"), v("pročitano", n, ON))], box(n, "2 čitaoca"), [ADD], `Obe pročitaju ${code(n)}, pre nego što ijedna upiše.`, E),
      st(["čita", "čita"], [R, A(guard("v"), v("upisuje", n + 1, BAD)), B(guard("v"), v("upisuje", n + 1, BAD))], box(n + 1, "2 čitaoca", BAD), [ADD], `Obe upišu ${code(n + 1)}. Pregleda je bilo dva, a brojač je porastao za jedan. Uz to je ovo istovremen pristup istom mestu bez ikakvog reda, dakle nedefinisano ponašanje.`, { ...E, answer: "ne prevodi se: E0277" }),
    ];
  });

  LC.start({
    title: "RwLock and lock poisoning", group: "Concurrency", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "Više čitalaca ili jedan pisac, i šta ostane u bravi kad nit padne između dva upisa: oznaka, greška, i kako se vrednost ipak uzme nazad.",
    main: { param: "n", arg: ({ n }) => ({ name: "seats", kind: "copy", lit: n, shown: n, value: n }) },
    input: {
      fields: [{ id: "n", label: "broj mesta u sali", size: 4 }],
      presets: [{ label: "Pet mesta", values: { n: "5" } }, { label: "Samo dva", values: { n: "2" } }, { label: "Devet", values: { n: "9" } }],
      parse({ n }) {
        if (!/^[2-9]$/.test(n.trim())) throw new Error("Jedan broj od 2 do 9.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 2 + Math.floor(rnd() * 8) }),
      valid: ({ n }, answer, { id }) => answer === { citaoci: `${n} i ${n}, prodato 0`, pisac: `${n} pa ${n - 2}, prodato 2`, otrov: "pada: PoisonError", oporavak: `true: ${n - 2} i 2`, citalac: `true: ${n - 2} i 2`, cell: "ne prevodi se: E0277" }[id],
    },
    scenes: [reading, writing, poisoned, recovered, readerPanics, cell],
    compare: {
      tab: "Pravila", verdictTitle: "Prvo odluči šta znači polovina izmene",
      verdict: () => `<p>Kad ${code("read")}, ${code("write")} ili ${code("lock")} vrate ${code("Err")}, neko je pao dok je menjao. Pitanje je samo da li podatak tada može da bude netačan.</p>
        <table><thead><tr><th>podatak</th><th>šta uraditi sa Err</th></tr></thead><tbody>
        <tr><td>više polja koja moraju da se slažu, popravka nije poznata</td><td>${code("unwrap()")}: neka padne i ova nit</td></tr>
        <tr><td>više polja, a tačno stanje može da se izračuna ili ponovo učita</td><td>${code("PoisonError::into_inner")}, popravi, pa ${code("clear_poison")}</td></tr>
        <tr><td>jedan broj ili dodavanje u spisak, bez međustanja</td><td>${code("unwrap_or_else(PoisonError::into_inner)")}, uz komentar zašto</td></tr>
        <tr><td>do panike ne mora ni da dođe</td><td>prvo proveri, pa menjaj, i vrati ${code("Result")}</td></tr></tbody></table>
        <p>Poslednji red probaj prvi: tada prva tri postaju retka.</p>`,
      article: [
        ["RwLock ili Mutex", `<table><thead><tr><th></th><th>Mutex</th><th>RwLock</th></tr></thead><tbody>
          <tr><td>dva čitaoca odjednom</td><td>ne</td><td>da</td></tr>
          <tr><td>šta sadržaj mora da ume</td><td>${code("Send")}</td><td>${code("Send")} i ${code("Sync")}</td></tr>
          <tr><td>ko ga otruje</td><td>svako ko padne dok ga drži</td><td>samo pisac</td></tr>
          <tr><td>nov način da se program zaglavi</td><td>ista nit traži bravu dvaput</td><td>to isto, i dva čitanja sa piscem između</td></tr></tbody></table>
          <p>${code("RwLock")} ima smisla kad čitanje traje i kad je mnogo češće od pisanja. Za kratko čitanje počni od ${code("Mutex")}-a, jer je jednostavniji. Koji je brži za tvoj odnos čitanja i pisanja, ovde nije mereno; izmeri na svom programu.</p>`],
        ["Kad brava ne treba uopšte", `<p>Podešavanja koja se učitaju jednom i više se ne menjaju: ${code("Arc<T>")} je dovoljan, i nema čekanja ni otrova. Cela lista izbora je na stranici <a href="../shared_state/index.html">Shared state between threads</a>.</p>`],
        ["Od čitanja do pisanja", `<p>Čuvar za čitanje ne može da se pretvori u pisca. Mora da se pusti, pa da se zatraži ${code("write")}. Između ta dva koraka neko drugi može da promeni podatak, pa uslov treba <b>ponovo proveriti</b> pod novom bravom. Ko umesto toga zatraži ${code("write")} dok još drži ${code("read")}, čeka samog sebe: poziv nikad ne uspe, a sme i da paniči.</p>`],
        ["Šta oznaka ne garantuje", `<p>Oznaka znači da je bilo panike, a ne da je podatak loš. Važi i obrnuto: pogrešan račun bez panike je ne ostavlja. A panika posle puštene brave, kao u ${code("*w.write().unwrap() += 1; panic!()")}, takođe ne ostavlja trag; test <code>a_panic_outside_the_lock_leaves_no_mark</code>.</p>`],
        ["Povezane stranice", `<ul><li>${page("shared_state", "Shared state between threads")}: ${code("Arc")}, ${code("Mutex")} i kanal na istom poslu.</li>
          <li>${page("panic_unwind", "Panic and unwinding")}: kako panika prolazi kroz okvire i pušta čuvare.</li>
          <li>${page("refcell_runtime", "RefCell at runtime")}: isto pravilo u jednoj niti, sa panikom umesto čekanja.</li>
          <li>${page("shadowing", "Shadowing")}: čuvar koji drži bravu i kad mu se ime sakrije.</li>
          <li>${page("thread_functions", "Thread functions")}: ${code("join")} i panika kao vrednost.</li>
          <li><a href="../../rust_patterns/lock_scope/index.html"><b>Short lock scope</b></a>: koliko dugo brava sme da traje.</li><li><a href="../../rust_patterns/lock_ordering/index.html"><b>Lock ordering</b></a>: više brava odjednom, i zašto i dva čitanja mogu da stanu.</li><li><a href="../../rust_patterns/arc_snapshot/index.html"><b>Snapshot behind Arc</b></a>: kako čitalac pusti bravu pre sporog posla, a zadrži ceo podatak.</li><li><a href="../mutex_cost/index.html"><b>What a Mutex costs</b></a>: gde u <code>Mutex</code>-u stoji oznaka trovanja, i šta je oko nje.</li></ul>`],
        ["Dokumentacija", `<p>${doc("std/sync/struct.RwLock.html", "RwLock")}, ${doc("std/sync/struct.RwLock.html#poisoning", "Poisoning")}, ${doc("std/sync/struct.PoisonError.html", "PoisonError")}, ${doc("std/sync/struct.RwLock.html#method.clear_poison", "clear_poison")}, ${doc("std/sync/struct.Mutex.html#poisoning", "Mutex: Poisoning")} i ${doc("error_codes/E0277.html", "E0277")}.</p>`],
      ],
    },
  });
})();
