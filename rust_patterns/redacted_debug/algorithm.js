// Redacted Debug for secrets: kadrovi i crtanje. Motor i oznake su u shared/lc.js. Svi podaci su izmišljeni.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 336, HOST = "db.lokal", HIDDEN = "Secret(***)";

  const urlOf = ({ user, password }) => `db://${user}:${password}@${HOST}`;
  /** Red u dnevniku, isti kao iz log_line u datom fajlu; proverava ga test page_example. */
  const LOG = {
    izveden: (e, i) => (e === "start" ? `start: Config { user: "${i.user}", password: "${i.password}", host: "${HOST}" }` : e === "prijava" ? `prijava: Login { user: "${i.user}", password: "${i.password}" }` : `adresa: "${urlOf(i)}"`),
    rucni: (e, i) => (e === "start" ? `start: Config { user: "${i.user}", password: "***", host: "${HOST}" }` : LOG.izveden(e, i)),
    tip: (e, i) => (e === "start" ? `start: Config { user: "${i.user}", password: ${HIDDEN}, host: "${HOST}" }` : e === "prijava" ? `prijava: Login { user: "${i.user}", password: ${HIDDEN} }` : `adresa: ${HIDDEN}`),
  };
  const leaks = (way, e, input) => LOG[way](e, input).includes(input.password);
  const leakCount = (way, input) => input.events.filter((e) => leaks(way, e, input)).length;
  const answerOf = (n, { user, password, events }) => `redova sa lozinkom: ${n} od ${events.length}; server dobija: ${user} ${password}`;

  const CONF = { x: 16, y: 36, w: 244, h: 106 }, LOGIN = { x: 330, y: 36, w: 214, h: 66 }, SERVER = { x: 602, y: 36, w: 142, h: 66 }, URL = { x: 330, y: 114, w: 290, h: 30 };
  /** Gore podešavanja i šta od njih nastaje, dole dnevnik. `on` je kutija koja je na redu. */
  const top = (f, input, way) => {
    const inside = way === "tip" ? HIDDEN : `"${input.password}"`, st = (k) => (f.on === k ? "active" : f.made?.includes(k) ? "seen" : "idle"), m = [];
    m.push(...box("conf", CONF, "Config", { lines: [`user: "${input.user}"`, `password: ${inside}`, `host: "${HOST}"`], state: f.on === "config" ? "active" : "seen" }));
    m.push(mark.link("wl", 263, 68, 326, 68, { arrow: true, state: f.on === "login" ? "active" : "idle" }), mark.link("wu", 263, 129, 326, 129, { arrow: true, state: f.on === "url" ? "active" : "idle" }));
    m.push(...box("login", LOGIN, "Login", { lines: [`user: "${input.user}"`, `password: ${inside}`], state: st("login") }));
    m.push(mark.cell("url", URL.x, URL.y, URL.w, URL.h, way === "tip" ? HIDDEN : urlOf(input), { size: 13, state: st("url") }));
    m.push(...wire("ws", LOGIN, SERVER, { state: f.on === "server" ? "active" : "idle" }), ...box("server", SERVER, "server", { lines: [f.sent ? `${input.user} ${input.password}` : "čeka prijavu"], state: f.on === "server" ? "found" : f.sent ? "seen" : "idle" }));
    return m;
  };
  const board = (way) => (f, input) => {
    const m = [label("l1", 16, 26, "u programu"), label("l2", 16, 182, "dnevnik"), ...top(f, input, way)];
    input.events.slice(0, f.done).forEach((e, i) => {
      const bad = leaks(way, e, input), y = 192 + i * 36;
      m.push(mark.cell(`r${i}`, 16, y, 592, 30, LOG[way](e, input), { size: 13, state: bad ? "compare" : f.end ? "found" : "seen" }), mark.text(`b${i}`, 620, y + 20, bad ? "lozinka se vidi" : "čisto", { size: 13, cls: bad ? "strong" : "" }));
    });
    if (f.end) m.push(mark.text("sum", 16, 324, `redova sa lozinkom: ${leakCount(way, input)} od ${input.events.length}`, { size: 15, cls: "strong" }));
    return m;
  };

  // ---------- 0. zadatak ----------
  const PLACES = ["fajl dnevnika", "rezervna kopija", "pretraga dnevnika", "prijava greške"];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ista lozinka mora na jedno mesto i ne sme na drugo", height: H,
    lead: "Program čita podešavanja za bazu i javlja se serveru. Uz to piše dnevnik, da bi se kvar mogao pronaći. Serveru mora da stigne prava lozinka, a u dnevnik ne sme nikad.",
    article: [
      ["Šta se tačno traži", `
        <p>Podešavanja imaju korisnika, lozinku i adresu servera. Tri događaja pišu u dnevnik: <code>start</code> ispiše podešavanja, <code>prijava</code> ono što se šalje serveru, a <code>adresa</code> tekst za povezivanje. Broji se u koliko redova se vidi lozinka, i proverava se da server i dalje dobija pravu.</p>
        <p>Korisnik i server treba da ostanu čitljivi. Dnevnik iz kog je izbrisano sve ne pomaže nikome.</p>`],
      ["Zašto je dnevnik loše mesto za tajnu", `
        <p>Lozinku u programu čuva jedan proces. Red u dnevniku živi dugo i putuje: fajl se kopira, šalje u pretragu, lepi u prijavu greške. Čitaju ga ljudi kojima lozinka nikad nije data. Kad se jednom nađe tamo, pravi lek je samo promena lozinke, a ne brisanje reda.</p>`],
      ["Zašto se ovo dešava pažljivim ljudima", `
        <p>Niko ne napiše <code>println!("{}", password)</code>. Napiše se <code>{config:?}</code>, da se vidi sa čim je program krenuo, a lozinka je jedno od polja. Ko čita taj red koda, reč „lozinka“ u njemu ne vidi.</p>`],
    ],
    frames(input) {
      const f = [{ on: "config", say: `Podešavanja su pročitana. Među poljima je i lozinka, ${code(input.password)}.` }];
      f.push({ on: "server", sent: true, made: ["login"], say: `Prijava na server mora da nosi <b>pravu</b> lozinku. Da je sakrivena i ovde, veza ne bi radila.` });
      f.push({ on: "config", sent: true, made: ["login"], wish: true, say: `U dnevniku treba da piše ko se povezuje i kuda. To je dovoljno da se kvar pronađe.` });
      const line = LOG.izveden("start", input);
      PLACES.forEach((p, i) => f.push({ sent: true, made: ["login"], line, places: i + 1, say: [
        `A najkraći način da se to dobije ispiše celu strukturu. Red sa lozinkom je u fajlu.`,
        `Fajl se noću kopira. Lozinka je sada na dva mesta.`,
        `Dnevnici se skupljaju na jedno mesto, da bi mogli da se pretražuju. Vidi ih svako ko ima pristup pretrazi.`,
        `Neko nalepi red u prijavu greške. Izmena programa te kopije više ne dira, pa lozinka mora da bude zaustavljena <b>pre</b> prvog upisa.`,
      ][i], ...(i === PLACES.length - 1 ? { answer: answerOf(0, input) } : {}) }));
      return f;
    },
    draw(f, input) {
      const m = [label("l1", 16, 26, "u programu"), label("l2", 16, 182, "dnevnik"), ...top(f, input, "izveden")];
      if (f.wish) m.push(mark.cell("r", 16, 192, 592, 30, `povezujem se: ${input.user} na ${HOST}`, { size: 13, state: "found" }));
      if (f.line) m.push(mark.cell("r", 16, 192, 592, 30, f.line, { size: 13, state: "compare" }));
      PLACES.slice(0, f.places ?? 0).forEach((p, i) => {
        m.push(...box(`p${i}`, { x: 16 + i * 189, y: 254, w: 161, h: 50 }, p, { lines: ["lozinka je ovde"], size: 13, state: i === f.places - 1 ? "compare" : "seen" }));
        if (i) m.push(mark.link(`pw${i}`, 16 + i * 189 - 26, 279, 16 + i * 189 - 3, 279, { arrow: true, state: "compare" }));
      });
      return m;
    },
  };

  // ---------- zajednički tok scena ----------
  const BOX = { start: "config", prijava: "login", adresa: "url" };
  const HL = { start: '"start" => format!("start: {config:?}"),', prijava: '"prijava" => format!("prijava: {:?}", config.login()),', adresa: '_ => format!("adresa: {:?}", config.url()),' };
  /** Uvod, prijava na server, pa po dva kadra za događaj: ko pravi tekst, i šta je upisano. */
  const story = (way, input, { intro, send, before, after, finish }) => {
    const f = [], made = ["login"], first = new Set();
    f.push({ on: "config", done: 0, hl: intro[1], say: intro[0] });
    f.push({ on: "server", done: 0, sent: true, made: [...made], hl: send[1], say: send[0] });
    input.events.forEach((e, i) => {
      const again = first.has(e);
      first.add(e);
      if (BOX[e] === "url" && !made.includes("url")) made.push("url");
      const [b, bh] = before[e];
      if (!again) f.push({ on: BOX[e], done: i, sent: true, made: [...made], hl: bh, say: b });
      f.push({ on: again ? BOX[e] : null, done: i + 1, sent: true, made: [...made], hl: [HL[e]], say: again ? `Isti događaj još jednom, i isti ishod u dnevniku.` : after[e] });
    });
    const n = leakCount(way, input);
    f.push({ done: input.events.length, sent: true, made: [...made], end: true, hl: finish[1], answer: answerOf(n, input), say: finish[0](n) });
    return f;
  };

  // ---------- 1. derive ----------
  const derived = {
    id: "izveden", tab: "1. derive(Debug)", name: "derive(Debug)", file: "by_derive", title: "Ispiši strukturu, dobićeš sva polja", height: H,
    lead: "<code>#[derive(Debug)]</code> je jedan red i skoro uvek dobar izbor. On ispisuje <b>sva</b> polja, jer ne može da zna da jedno od njih nije za svačije oči.",
    pro: "Nula posla, i dnevnik pokazuje sve; za strukture bez tajni pravi izbor", con: "Lozinka izađe svuda gde neko ispiše strukturu, ili nešto što je sadrži",
    article: [
      ["Šta derive napiše", `
        <p>Za svako polje redom: ime, dvotačka, pa <code>Debug</code> tog polja. Za <code>String</code> je to sam tekst u navodnicima. Nema spiska izuzetaka, niti atributa kojim bi se polje preskočilo; <code>derive(Debug)</code> iz standardne biblioteke to ne ume.</p>`],
      ["Mesta na kojima se Debug pozove, a ne vidi se", `
        <ul><li><b>Spoljna struktura.</b> <code>{app:?}</code> ispiše i <code>Config</code> koji je duboko unutra. Test <code>nested_containers</code> ga nalazi kroz <code>Vec&lt;Option&lt;Config&gt;&gt;</code>.</li>
        <li><b><code>unwrap()</code> i <code>expect()</code></b> nad <code>Result</code> ispišu grešku kroz <code>Debug</code>. Ako greška nosi podešavanja, lozinka je u poruci pada; to pokazuje test <code>panic_messages_use_debug</code>.</li>
        <li><b><code>assert_eq!</code></b> ispiše obe strane kad se razlikuju.</li>
        <li><b><code>dbg!</code></b> koji je neko zaboravio da obriše.</li></ul>`],
      ["Zašto dogovor nije dovoljan", `
        <p>„Ne ispisuj <code>Config</code>“ je pravilo koje mora da pamti svako ko ikad doda red u dnevnik, i svako ko taj red pregleda. A u redu <code>error!("{state:?}")</code> ništa ne upozorava da je <code>Config</code> unutra.</p>`],
      ["Zašto ne izbaciti Debug sasvim", `
        <p>Tada ni <code>App</code> koji sadrži <code>Config</code> ne može da ga izvede: E0277, <i>doesn't implement <code>Debug</code></i>. Sledeći koji naiđe na tu poruku doda <code>#[derive(Debug)]</code>, i sve je kao pre.</p>`],
    ],
    frames: (input) => story("izveden", input, {
      intro: [`Lozinka je običan ${code("String")}, kao i korisnik i adresa. Prevodilac među njima ne vidi razliku.`, ["pub struct Config {"]],
      send: [`Serveru odlazi ${code(`${input.user} ${input.password}`)}, kako i treba. Ovaj deo radi.`, ['format!("{} {}", login.user, login.password)']],
      before: {
        start: [`Pri pokretanju se ispisuje sa čim se krenulo. ${code("{config:?}")} poziva izvedeni ${code("Debug")}, a on redom pita svako polje.`, [HL.start]],
        prijava: [`Za prijavu nastaje nova struktura, ${code("Login")}. Lozinka je prepisana u nju.`, ["pub fn login(&self) -> Login {"]],
        adresa: [`Adresa za povezivanje je jedan tekst, i lozinka je usred njega.`, ["pub fn url(&self) -> String {"]],
      },
      after: {
        start: `Polje ${code("password")} je ispisano kao i svako drugo. U redu koda se reč „lozinka“ nigde ne pominje.`,
        prijava: `I ${code("Login")} ima izvedeni ${code("Debug")}. I ovaj red nosi lozinku.`,
        adresa: `Ovde nema ni imena polja po kome bi se red pronašao pretragom.`,
      },
      finish: [(n) => `Server je dobio pravu lozinku, a dnevnik takođe. Redova sa lozinkom: ${code(n)}. Nigde nije bilo ni greške ni upozorenja.`, ["pub fn log_line(event: &str, config: &Config) -> String {"]],
    }),
    draw: board("izveden"),
  };

  // ---------- 2. ručni Debug ----------
  const byHand = {
    id: "rucni", tab: "2. Ručni Debug", name: "Ručni Debug na strukturi", file: "by_hand", title: "Jedna struktura ćuti, kopija progovori", height: H,
    lead: "Umesto izvedenog, <code>Config</code> dobija <code>Debug</code> napisan rukom, koji umesto lozinke ispiše zvezdice. <code>Config</code> je time rešen. Lozinka nije.",
    pro: "Polje ostaje običan String; dobro kad je tajna samo u jednoj strukturi", con: "Štiti strukturu, a ne vrednost: svaka kopija lozinke traži isti posao iznova",
    article: [
      ["Kako se piše", `
        <p><code>f.debug_struct("Config")</code> daje isti oblik ispisa kao izvedeni, i radi i sa <code>{:#?}</code>. Umesto vrednosti se da stalan tekst. Zvezdice ne zavise od lozinke, pa se ne vidi ni koliko je duga.</p>
        <p>Ako se polje sasvim preskoči, završi sa <code>finish_non_exhaustive()</code>. On na kraj doda <code>..</code>, pa se iz ispisa vidi da nešto nedostaje.</p>`],
      ["Gde pukne", `
        <p>Zaštita je zalepljena za <code>Config</code>. Lozinka u međuvremenu ode u <code>Login</code> i u adresu, a tamo je opet običan <code>String</code>. Svako novo mesto treba da se seti da je u njemu tajna.</p>`],
      ["Druga cena", `
        <p>Novo polje koje <b>nije</b> tajna se ne pojavi u dnevniku dok ga neko ne doda u <code>fmt</code>, i prevodilac na to ne podseća. Rastavljanje <code>let Config { user, password: _, host } = self;</code> na početku <code>fmt</code> to menja: tada se bez novog polja ne prevodi (E0027).</p>`],
      ["Kad je dovoljno", `
        <p>Kad je tajna u jednoj strukturi iz koje ne izlazi, na primer ključ koji se koristi samo u njenim metodama.</p>`],
    ],
    frames: (input) => story("rucni", input, {
      intro: [`${code("Config")} više nema ${code("derive(Debug)")}. Ispis je napisan rukom, i umesto lozinke stoji stalan tekst.`, ['.field("password", &"***")']],
      send: [`Vrednost u polju je i dalje prava, pa prijava radi kao pre.`, ['format!("{} {}", login.user, login.password)']],
      before: {
        start: [`${code("{config:?}")} sada poziva naš ${code("fmt")}.`, [HL.start]],
        prijava: [`${code("Login")} dobija <b>kopiju</b> lozinke. Pravilo o zvezdicama je ostalo u ${code("Config")}.`, ["pub fn login(&self) -> Login {"]],
        adresa: [`Adresa se sklapa od pravih vrednosti i postaje običan tekst.`, ["pub fn url(&self) -> String {"]],
      },
      after: {
        start: `Korisnik i server se vide, lozinka ne. Tačno ono što je traženo.`,
        prijava: `Ista lozinka, druga struktura, i opet je u dnevniku. ${code("Login")} ima izvedeni ${code("Debug")}, i niko nije pogrešio pišući ga.`,
        adresa: `Tekst ne pamti od čega je sastavljen, pa se ispiše ceo.`,
      },
      finish: [(n) => (n ? `Redova sa lozinkom: ${code(n)}. Zaštićena je struktura, a trebalo je zaštititi <b>vrednost</b>.` : `Ovaj put je dnevnik čist, jer je ispisan samo ${code("Config")}. Dodaj događaj ${code("prijava")} ili ${code("adresa")}.`), ["pub fn log_line(event: &str, config: &Config) -> String {"]],
    }),
    draw: board("rucni"),
  };

  // ---------- 3. tip ----------
  const byType = {
    id: "tip", tab: "3. Tip Secret", name: "Tip Secret", file: "by_type", title: "Vrednost sama zna da je tajna", height: H, best: true,
    lead: "Lozinka dobija svoj tip. Njegov <code>Debug</code> ispisuje zvezdice, <code>Display</code> ne postoji, a do teksta se stiže samo kroz <code>expose()</code>. Kud god vrednost ode, pravilo ide sa njom.",
    pro: "Svaka struktura koja ga sadrži sme mirno derive(Debug); mesta čitanja se nalaze pretragom", con: "Svako korišćenje traži expose(), a posle njega zaštite više nema",
    article: [
      ["Ideja", `
        <p>Ručni <code>Debug</code> je bio dobra odluka na pogrešnom mestu. Kad se spusti sa strukture na vrednost, važi jednom za svagda: <code>Config</code>, <code>Login</code> i sve što će tek nastati mogu da izvedu <code>Debug</code>, jer će on kod lozinke pozvati naš.</p>
        <p>To je <a href="../newtype/index.html">Newtype</a> čiji posao nije da razlikuje dva broja, nego da <b>oduzme</b> mogućnosti koje <code>String</code> ima.</p>`],
      ["Tri vrata, dvoja zaključana", `
        <ul><li><code>{:?}</code> postoji i ispisuje <code>Secret(***)</code>. Mora da postoji, inače bi se struktura oko njega bunila.</li>
        <li><code>{}</code> ne postoji. Ko pokuša, dobije E0277: <i>\`Secret\` doesn't implement <code>std::fmt::Display</code></i>.</li>
        <li>Polje <code>.0</code> je privatno, pa ga drugi moduli ne vide (E0616).</li></ul>
        <p>Ostaje <code>expose()</code>. Ime je namerno upadljivo: pretraga za <code>expose(</code> daje spisak svih mesta na kojima tajna izlazi, i taj spisak je kratak.</p>`],
      ["Adresa je takođe tajna", `
        <p>Tekst u koji je lozinka ugrađena je tajna koliko i sama lozinka. Zato <code>url()</code> vraća <code>Secret</code>, a ne <code>String</code>. Ovo prevodilac <b>ne</b> zahteva; to je odluka onoga ko poziva <code>expose()</code>, i mesto na kome treba zastati.</p>`],
      ["Zamke", `
        <ul><li><b><code>derive(Debug)</code> na samom <code>Secret</code>.</b> Jedan red poništi sve. Zato postoji test koji traži lozinku u ispisu.</li>
        <li><b><code>Deref&lt;Target = str&gt;</code></b> „da bude zgodnije“. Tada <code>{}</code> nad <code>*secret</code> opet radi, i <code>expose()</code> više nije jedini put.</li>
        <li><b><code>expose().to_string()</code></b> sačuvan u drugom polju. Od tog trenutka je to opet običan <code>String</code>; pokazuje ga test <code>exposed_text_is_plain_again</code>.</li>
        <li><b>Isti modul.</b> Privatno polje je privatno za modul, ne za strukturu. Neka <code>Secret</code> stoji u svom, bez ostalog koda.</li></ul>`],
      ["Šta ovo nije", `
        <p>Zaštita od slučajnog ispisa, a ne od napadača. Lozinka je u memoriji čitljiva, i ostaje u njoj i posle oslobađanja dok je nešto ne prepiše. Paket <code>secrecy</code> ima isti oblik, <code>SecretString</code> i <code>expose_secret()</code>, a uz to pri nestajanju prebriše memoriju.</p>`],
    ],
    frames: (input) => story("tip", input, {
      intro: [`Lozinka više nije ${code("String")}, nego ${code("Secret")}. Izvedeni ${code("Debug")} na ${code("Config")} može da ostane.`, ["pub struct Secret(String);"]],
      send: [`Serveru treba prava vrednost, pa se ona traži izričito: ${code("expose()")}. Stiže ${code(`${input.user} ${input.password}`)}.`, ['format!("{} {}", login.user, login.password.expose())']],
      before: {
        start: [`Izvedeni ${code("Debug")} opet pita svako polje. Kad stigne do lozinke, ne odgovara ${code("String")}, nego ${code("Secret")}.`, ['f.write_str("Secret(***)")']],
        prijava: [`${code("Login")} dobija kopiju, ali kopiju ${code("Secret")}-a. Pravilo je prešlo zajedno sa vrednošću.`, ["pub fn login(&self) -> Login {"]],
        adresa: [`Za adresu se lozinka iznosi, pa rezultat odmah ide nazad u ${code("Secret")}.`, ["pub fn url(&self) -> Secret {"]],
      },
      after: {
        start: `Korisnik i server su čitljivi, lozinka nije, a za ${code("Config")} nije napisan nijedan red ispisa.`,
        prijava: `${code("Login")} je bezbedan, a niko o tome nije morao da misli.`,
        adresa: `Cela adresa je sakrivena. Gubi se i ime servera; ako ono treba u dnevniku, ispiši ga posebno.`,
      },
      finish: [(n) => `Redova sa lozinkom: ${code(n)}, a server je dobio pravu. U ovom fajlu se ${code("expose()")} poziva na dva mesta, i samo ta dva treba pregledati.`, ["pub fn expose(&self) -> &str {"]],
    }),
    draw: board("tip"),
  };

  // ---------- poređenje ----------
  const compare = {
    verdictTitle: "Izabrano: tip Secret",
    verdict: () => `<p>Lozinka ne ostaje u strukturi u kojoj je pročitana. Prepiše se u prijavu, ugradi u adresu, uđe u grešku. Zato zaštita mora da putuje sa vrednošću, a to može samo tip.</p>
      <ul><li><b>Gde izabrano gubi:</b> svako korišćenje je duže za <code>expose()</code>, a čitanje iz fajla ili okruženja traži korak koji tekst umota. Za jednu tajnu u jednoj strukturi iz koje ne izlazi, ručni <code>Debug</code> je kraći.</li>
      <li><b>Šta ne rešava:</b> posle <code>expose()</code> je sve isto kao pre. Prevodilac ne prati gde je tekst završio, pa ta mesta mora da pogleda čovek.</li>
      <li><b>Za strukture bez tajni</b> ostaje <code>derive(Debug)</code>. Ne umotavaj sve: ako je i korisničko ime <code>Secret</code>, dnevnik više ničemu ne služi.</li>
      <li><b>Brzina nije merena.</b> Omotač je iste veličine kao <code>String</code>, što proverava test <code>same_size_as_string</code>.</li></ul>`,
    article: [
      ["Isti događaj, tri dnevnika", `
        <table><thead><tr><th>događaj</th><th>derive</th><th>ručni Debug</th><th>Secret</th></tr></thead><tbody>
        <tr><td>ispis <code>Config</code></td><td>vidi se</td><td>sakriveno</td><td>sakriveno</td></tr>
        <tr><td>ispis <code>Login</code></td><td>vidi se</td><td>vidi se</td><td>sakriveno</td></tr>
        <tr><td>ispis adrese</td><td>vidi se</td><td>vidi se</td><td>sakriveno, jer <code>url</code> vraća <code>Secret</code></td></tr>
        <tr><td><code>unwrap()</code> nad greškom sa podešavanjima</td><td>vidi se</td><td>sakriveno</td><td>sakriveno</td></tr>
        <tr><td><code>format!("{}", tajna)</code></td><td>vidi se</td><td>vidi se</td><td>ne prevodi se</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>derive</th><th>ručni Debug</th><th>Secret</th></tr></thead><tbody>
        <tr><td>nova struktura sa istom lozinkom</td><td>još jedno mesto koje je ispisuje</td><td>još jedan ručni <code>Debug</code></td><td>ništa</td></tr>
        <tr><td>druga tajna, ključ za servis</td><td>ništa, i vidi se</td><td>red u <code>fmt</code>, ako se neko seti</td><td>polje tipa <code>Secret</code></td></tr>
        <tr><td>novo polje koje nije tajna</td><td>pojavi se samo</td><td>red u <code>fmt</code></td><td>pojavi se samo</td></tr>
        <tr><td>spisak mesta gde se lozinka čita</td><td>pretraga po imenu polja</td><td>pretraga po imenu polja</td><td>pretraga za <code>expose(</code></td></tr>
        <tr><td>podešavanja se šalju kao JSON</td><td>lozinka ode u JSON</td><td>lozinka ode u JSON</td><td>ne prevodi se dok <code>Secret</code> nema <code>Serialize</code></td></tr></tbody></table>`],
      ["Iz standardne biblioteke i paketa", `
        <ul><li><code>Mutex</code> ima ručni <code>Debug</code>: dok je zaključan, umesto podatka piše <code>&lt;locked&gt;</code>, a na kraju <code>..</code> priznaje da ima još polja. Proverava ga test <code>std_mutex_hides_locked_data</code>.</li>
        <li>Paket <a href="https://docs.rs/secrecy" target="_blank" rel="noopener"><code>secrecy</code></a>: <code>Debug</code> ispisuje <code>[REDACTED]</code>, vrednost se čita kroz trait <code>ExposeSecret</code>, a za serijalizaciju se traži poseban pristanak, <code>SerializableSecret</code>. Za pravi program uzmi njega umesto sopstvenog tipa.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Filter u dnevniku</b> koji traži reč <code>password</code> i briše vrednost. Koristan kao druga odbrana, ali u adresi te reči nema, pa bi treći red prošao.</li>
        <li><b>Paketi koji izvode <code>Debug</code> sa preskočenim poljem.</b> Kraći zapis drugog rešenja, sa istom rupom.</li>
        <li><b>Ispis poslednja četiri znaka.</b> Za broj kartice uobičajeno, za kratku lozinku previše.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const RINGS = [["App", "app"], ["Vec<Option<_>>", "pool"], ["Config", "config"], ["Secret", "password"]];
  const descent = {
    label: "Ko koga pita kad se ispisuje {app:?}", height: 266,
    frames: () => [
      { at: 0, out: "App { pool: …", say: "Red u dnevniku ispisuje <code>App</code>. Izvedeni <code>Debug</code> napiše ime i pita svoje polje." },
      { at: 1, out: "App { pool: [Some(…", say: "<code>Vec</code> i <code>Option</code> imaju <code>Debug</code> ako ga ima ono unutra. I oni samo proslede pitanje." },
      { at: 2, out: 'App { pool: [Some(Config { user: "ana", …', say: "<code>Config</code> pita korisnika, pa lozinku. Ko je napisao red u dnevniku, za <code>Config</code> možda i ne zna." },
      { at: 3, out: 'App { pool: [Some(Config { user: "ana", password: Secret(***), …', say: "Pitanje stigne do dna, i tu odgovara <code>Secret</code>. Koliko god slojeva bilo iznad, odgovor je isti." },
    ],
    draw(f) {
      const m = RINGS.map(([t], i) => mark.cell(`r${i}`, 16 + i * 60, 16 + i * 34, 728 - i * 120, 192 - i * 48, "", { state: i === f.at ? (i === 3 ? "found" : "active") : i < f.at ? "seen" : "idle" }));
      RINGS.forEach(([t], i) => m.push(mark.text(`t${i}`, 380, 16 + i * 34 + 23, t, { anchor: "middle", size: 14, cls: "strong" })));
      m.push(mark.text("o", 16, 246, f.out, { size: 14 }));
      return m;
    },
  };
  const DOORS = [["{:?}", "Secret(***)", "seen", "ispis je bezopasan"], ["{}", "ne prevodi se: E0277", "seen", "nema Display"], [".0", "ne prevodi se: E0616", "seen", "polje je privatno"], ["expose()", '"mesec7"', "found", "namerno, i lako se nađe"], ["format!(…)", '"probam sa mesec7"', "compare", "opet običan String"]];
  const doors = {
    label: "Četiri puta do vrednosti, i zamka iza poslednjeg", height: 262,
    frames: () => [
      { n: 1, say: "Ispis za dnevnik je dozvoljen, ali ne otkriva ništa." },
      { n: 2, say: "Običan ispis ne postoji. Greška stiže od prevodioca, a ne iz dnevnika tri meseca kasnije." },
      { n: 3, say: "Ni zaobilazak kroz polje ne prolazi, dok je kod u drugom modulu." },
      { n: 4, say: "Jedini put je <code>expose()</code>. Daje pogled na tekst, i tu mora da stoji dobar razlog." },
      { n: 5, say: "Zamka je korak <b>posle</b> toga: <code>format!</code> od pogleda napravi nov <code>String</code>, koji više ne zna da je tajna. Takav rezultat vrati u <code>Secret</code>, kao <code>url()</code>." },
    ],
    draw(f) {
      const m = [];
      DOORS.slice(0, f.n).forEach(([how, what, st, why], i) => {
        const y = 12 + i * 49, last = i === f.n - 1;
        m.push(mark.cell(`h${i}`, 16, y, 140, 38, how, { size: 14, state: last ? "active" : "idle" }), mark.link(`w${i}`, 159, y + 19, 205, y + 19, { arrow: true, state: last ? "active" : "idle" }),
          mark.cell(`v${i}`, 208, y, 230, 38, what, { size: 14, state: st }), mark.text(`y${i}`, 456, y + 24, why, { size: 14 }));
      });
      return m;
    },
  };

  const EVENTS = ["start", "prijava", "adresa"];
  LC.start({
    title: "Redacted Debug for secrets", group: "Types as guarantees", home: "rust_patterns/index.html", strict: true,
    summary: "Lozinka dobija svoj tip čiji Debug ispisuje zvezdice, pa je nijedna struktura koja je sadrži ne otkrije u dnevniku.",
    input: {
      fields: [{ id: "user", label: "korisnik", size: 8 }, { id: "password", label: "lozinka (izmišljena)", size: 12 }, { id: "events", label: "događaji u dnevniku", size: 26 }],
      presets: [
        { label: "Sva tri događaja", values: { user: "ana", password: "mesec7", events: "start, prijava, adresa" } },
        { label: "Samo pokretanje", values: { user: "ana", password: "mesec7", events: "start" } },
        { label: "Samo adresa", values: { user: "vuk", password: "9jabuka", events: "adresa" } },
        { label: "Prijava dvaput", values: { user: "milica", password: "zima2020x", events: "prijava, prijava, start" } },
      ],
      parse({ user, password, events }) {
        if (!/^[a-z]{2,6}$/.test(user.trim())) throw new Error("Korisnik ima od dva do šest malih slova bez kvačica.");
        if (!/^(?=.*\d)[a-z0-9]{5,10}$/.test(password.trim())) throw new Error("Izmišljena lozinka ima od 5 do 10 malih slova i cifara, i bar jednu cifru.");
        const list = events.split(/[\s,]+/).filter(Boolean), bad = list.find((e) => !EVENTS.includes(e));
        if (bad) throw new Error(`„${bad}“ nije događaj: ${EVENTS.join(", ")}.`);
        if (!list.length || list.length > 3) throw new Error("Treba od jednog do tri događaja.");
        return { user: user.trim(), password: password.trim(), events: list };
      },
      random: (rnd) => ({ user: ["ana", "vuk", "milica", "jo"][Math.floor(rnd() * 4)], password: `${["mesec", "zimazima", "reka"][Math.floor(rnd() * 3)]}${Math.floor(rnd() * 90) + 10}`, events: Array.from({ length: 1 + Math.floor(rnd() * 3) }, () => EVENTS[Math.floor(rnd() * 3)]) }),
      // Prva dva rešenja zaista propuste lozinku; traži se tačno onoliko redova koliko im opis kaže.
      valid({ user, password, events }, answer, scene) {
        const open = { izveden: ["start", "prijava", "adresa"], rucni: ["prijava", "adresa"] }[scene.id] ?? [];
        let n = 0;
        for (const e of events) if (open.includes(e)) n++;
        return answer === `redova sa lozinkom: ${n} od ${events.length}; server dobija: ${user} ${password}`;
      },
    },
    scenes: [task, derived, byHand, byType],
    compare,
    deep: {
      title: "Redacted Debug for secrets, dublje",
      figures: { "Struktura": descent, "Rešenje": doors },
      article: [
        ["Problem", `
          <p>Tajna i običan podatak imaju isti tip, <code>String</code>, pa program ne može da ih razlikuje. Razliku zna samo čovek, i mora da je se seti na svakom mestu na kome se nešto ispisuje, uključujući ona koja ne liče na ispis.</p>`],
        ["Rešenje", `
          <p>Razliku upiši u tip. Zatim iz njega izostavi sve što tajna ne sme da ume, a jedini preostali izlaz nazovi tako da se primeti. Na crtežu su svi pokušaji redom, uključujući i onaj koji tip ne može da spreči.</p>`],
        ["Analogija", `
          <p>PIN u zatvorenoj koverti koju banka pošalje poštom. Kovertu nose, broje i slažu ljudi koji PIN ne treba da znaju, i nikome od njih ne treba posebno uputstvo. Otvara je samo onaj kome je namenjena, i vidi se da je otvorena. Ko PIN posle toga prepiše na papirić, kovertu je učinio beskorisnom.</p>`],
        ["Struktura", `
          <ul><li><b><code>Secret</code></b>: privatno polje, ručni <code>Debug</code>, bez <code>Display</code>.</li>
          <li><b><code>expose()</code></b>: jedini izlaz. Vraća <code>&amp;str</code>, pa kopija nastaje samo ako je neko izričito napravi.</li>
          <li><b>Strukture oko njega</b>: običan <code>derive(Debug)</code>, bez ijedne posebne odluke.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Lozinke, ključevi, tokeni i adrese sa ugrađenom lozinkom.</li>
          <li>Lični podaci koji u dnevnik ne treba da uđu, na primer matični broj.</li>
          <li>Tekst koji prolazi kroz više struktura pre nego što se upotrebi.</li></ul>
          <p>Ne primenjuje se na podatke koji su u dnevniku potrebni da bi se kvar našao. Ako treba razlikovati dve tajne bez otkrivanja, ispiši njihovo <i>ime</i> („ključ za plaćanja“), a ne deo vrednosti.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Napravi modul samo za <code>Secret</code>, sa <code>new</code>, <code>expose</code> i ručnim <code>Debug</code>; ili uzmi paket <code>secrecy</code>.</li>
          <li>U podešavanjima promeni tip polja. Prevodilac pokaže svako mesto na kome se lozinka koristi.</li>
          <li>Na svakom od njih odluči: treba li vrednost stvarno, ili se samo prosleđuje? Ako se prosleđuje, promeni tip i tamo.</li>
          <li>Gde se od tajne pravi nov tekst, kao adresa, neka i rezultat bude <code>Secret</code>.</li>
          <li>Napiši test koji ispiše celu spoljnu strukturu sa <code>{:?}</code> i <code>{:#?}</code> i proveri da lozinke nema.</li>
          <li>Pretragu za <code>expose(</code> uvrsti u pregled izmena.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> nova struktura je bezbedna i kad je piše neko ko za pravilo ne zna.</li>
          <li><b>Za:</b> zaboravljen ispis nije tiha greška: ili su zvezdice, ili se ne prevodi.</li>
          <li><b>Za:</b> spisak mesta gde tajna izlazi dobija se jednom pretragom.</li>
          <li><b>Protiv:</b> granica prestaje kod <code>expose()</code>. Dalje je opet na redu pažnja.</li>
          <li><b>Protiv:</b> sakriva i kad smeta, na primer kad se traži zašto prijava ne prolazi. Tada pomaže ispis dužine ili provera da nije prazna, a ne vrednost.</li>
          <li><b>Protiv:</b> ne štiti memoriju, ni fajl iz kog je lozinka pročitana.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../newtype/index.html"><b>Newtype instead of primitive</b></a>: isti omotač, sa drugim ciljem: da se dve vrednosti ne pobrkaju.</li>
          <li><a href="../parse_dont_validate/index.html"><b>Parse, don't validate</b></a>: i tamo tip nosi znanje koje bi inače moralo da se pamti.</li>
          <li><a href="../deref_polymorphism/index.html"><b>Composition instead of Deref inheritance</b></a>: zašto omotač ne treba sam da se pretvara u ono što krije.</li>
          <li><a href="../error_context/index.html"><b>Error context and source chain</b></a>: greške su najčešći put kojim podešavanja stignu u dnevnik.</li><li><a href="../from_str_display/index.html"><b>FromStr and Display round trip</b></a>: zašto <code>Debug</code> nije format za fajl.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/fmt/trait.Debug.html" target="_blank" rel="noopener">std::fmt::Debug</a>, <a href="https://doc.rust-lang.org/std/fmt/struct.DebugStruct.html#method.finish_non_exhaustive" target="_blank" rel="noopener">DebugStruct::finish_non_exhaustive</a>, <a href="https://docs.rs/secrecy/latest/secrecy/" target="_blank" rel="noopener">secrecy</a>.</p>`],
      ],
    },
  });
})();
