// Sealed trait instead of open trait: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 15, ...o });
  const count = ({ programs }) => { const adds = programs.filter((p) => p.adds).length; return { adds, calls: programs.length - adds }; };
  const total = (early, late) => `odbijeno odmah: ${early}, puklo posle nadogradnje: ${late}`;
  const names = (list) => list.map((p) => code(p.name)).join(", ");

  // ---------- 0. zadatak ----------
  const TX = [16, 286, 436, 586], TW = [250, 130, 130, 130];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Nova kolona u tabeli čije redove ne vidiš sve", height: 340,
    lead: "Javna biblioteka ima trait <code>Carrier</code> i dva tipa koji ga ispunjavaju. U sledećoj verziji trait dobija još jednu metodu. Ko treba da je napiše?",
    article: [
      ["Šta se tačno traži", `
        <p>Biblioteka računa cenu slanja. <code>Carrier</code> ima metode <code>name</code> i <code>price</code>, a tipovi su <code>Post</code> i <code>Courier</code>. Verzija 1.1 treba da kaže i za koliko dana paket stiže, pa trait dobija <code>days</code>.</p>
        <p>Brojimo programe koji koriste biblioteku i koji posle te nadogradnje više ne mogu da se prevedu, a u njima niko ništa nije menjao. Cilj je da ih bude nula.</p>`],
      ["Dve vrste korisnika", `
        <p>Jedni trait <b>zovu</b>: dobiju prevoznika i pitaju za cenu. Za njih je nova metoda samo nova mogućnost. Drugi ga <b>dodaju svom tipu</b>: imaju dron ili bicikl i žele da ga biblioteka prihvati. Oni su obećali da će ispuniti ceo trait, pa i ono što mu se kasnije doda.</p>`],
      ["Zašto je ovo odluka na početku", `
        <p>Običan <code>pub trait</code> dozvoljava oboje, i to bez ijedne reči o tome. Dozvola se kasnije ne može povući bez nove velike verzije, jer bi i samo zabranjivanje slomilo one koji su već dodali svoj tip. Pitanje „sme li neko spolja da implementira ovaj trait“ zato se postavlja <b>pre</b> prvog objavljivanja.</p>`],
    ],
    frames({ programs }) {
      const { adds, calls } = count({ programs }), mine = programs.filter((p) => p.adds);
      return [
        { own: 1, users: 0, cols: 2, say: "Verzija 1.0 kao tabela: redovi su tipovi, a kolone metode. Svaki red mora da bude pun, i prevodilac to proverava." },
        { own: 1, users: 0, cols: 2, note: `programa koji samo zovu: ${calls}`, say: calls ? `Programi ${names(programs.filter((p) => !p.adds))} samo čitaju iz tabele. Njima je važno da kolone koje koriste ostanu.` : "Nijedan od ovih programa ne koristi samo gotove tipove." },
        { own: 1, users: 1, cols: 2, note: `programa koji dodaju svoj tip: ${adds}`, say: adds ? `${names(mine)}: ovde je dodat i svoj tip, dakle svoj red. Sa dve kolone svi redovi su puni i sve radi. Autor biblioteke te redove <b>ne vidi</b>.` : "Niko nije dodao svoj tip, pa autor zaista vidi sve redove. Ali to ne može da zna." },
        { own: 0, users: 1, cols: 3, hole: 1, note: "verzija 1.1: nova kolona days", say: `Stiže nova kolona, ${code("days")}. Otvorila se rupa u svakom redu, i u tuđim.` },
        { own: 1, users: 1, cols: 3, hole: 1, note: "biblioteka popunjava svoje redove", say: "Autor popuni redove koje ima pred sobom. Njegovi testovi prolaze, i verzija se objavljuje." },
        { own: 1, users: 1, cols: 3, bad: 1, note: `praznih polja u tuđem kodu: ${adds}`, say: adds ? `Ostale su rupe u redovima koje autor ne vidi. Oni koji bi ih popunili ne znaju da treba, dok im prevođenje ne padne.` : "Ovog puta rupa nema, pukom srećom. Probaj prvi primer." },
        { own: 1, users: 1, cols: 3, bad: 1, lock: 1, answer: "puklo posle nadogradnje: 0", note: "cilj: nadogradnja ne lomi nikoga", say: `Da posle nadogradnje ne pukne <b>niko</b>, autor mora unapred da zna da je video sve redove. Cilj je ${code("puklo posle nadogradnje: 0")}, ma koliko programa postojalo.` },
      ];
    },
    draw(f, { programs }) {
      const mine = programs.filter((p) => p.adds), m = ["tip", "name", "price", "days"].slice(0, f.cols + 1).map((t, i) => label(`h${i}`, TX[i] + (i ? 65 : 0), 24, t, i ? { anchor: "middle" } : {}));
      const row = (key, i, title, cells, state) => {
        const y = 34 + i * 36;
        m.push(mark.cell(key, TX[0], y, TW[0], 30, title, { size: 13, state }));
        cells.forEach(([t, s], k) => m.push(mark.cell(`${key}_${k}`, TX[k + 1], y, 130, 30, t, { size: 13, state: s })));
      };
      [["Post", '"pošta"'], ["Courier", '"kurir"']].forEach(([t, n], i) => row(`o${i}`, i, `${t} (biblioteka)`, [[n, "seen"], ["formula", "seen"], f.own ? [i ? "1 ili 2" : "3", f.lock ? "found" : "active"] : ["", "compare"]].slice(0, f.cols), f.lock ? "found" : "idle"));
      if (f.users) mine.forEach((p, i) => row(`u${i}`, i + 2, `tip iz programa ${p.name}`, [[`"${p.name}"`, "seen"], ["formula", "seen"], [f.bad ? "nema" : "", "compare"]].slice(0, f.cols), f.bad ? "compare" : "dim"));
      if (f.note) m.push(strong("note", 16, 326, f.note));
      return m;
    },
  };

  // ---------- zajednički crtež za tri rešenja ----------
  const CRATE = { x: 16, y: 28, w: 728, h: 158 }, BAND = { x: 32, y: 130, w: 696, h: 42 }, MID = { x: 260, y: 42, w: 240, h: 54 }, LEFT = { x: 32, y: 42, w: 150, h: 54 }, RIGHT = { x: 578, y: 42, w: 150, h: 54 };
  /** Programi ispod biblioteke. Onaj koga pečat zaustavi ima strelicu koja staje na zidu. */
  const clients = (f, programs, open) => {
    const x0 = (760 - programs.length * 146 + 14) / 2;
    return programs.flatMap((p, i) => {
      const x = x0 + i * 146, r = p.adds ? f.adds : f.calls, b = { x, y: 240, w: 132, h: 66 };
      const state = !r ? "idle" : r.bad ? "compare" : r.now ? "active" : "found";
      const stop = p.adds && !open;
      return [...box(`p${i}`, b, p.name, { lines: [p.adds ? "dodaje svoj tip" : "samo zove", r?.text ?? "…"], state }),
        ...(r ? [mark.link(`l${i}`, x + 66, 237, x + 66, stop ? 190 : 175, { arrow: true, state: r.bad ? "compare" : r.now ? "active" : p.adds ? "ghost" : "idle" })] : [])];
    });
  };
  const base = (f, programs, open) => [
    label("ver", 16, 20, `paket prevoz, verzija ${f.v}`), mark.cell("crate", CRATE.x, CRATE.y, CRATE.w, CRATE.h, "", { state: "idle" }),
    ...clients(f, programs, open), strong("st", 16, 338, f.note),
  ];
  const OK = (v, now = true) => ({ text: `${v}: prolazi`, now }), BAD = (v, e) => ({ text: `${v}: ${e}`, bad: true });

  // ---------- 1. otvoren ----------
  const open = {
    id: "otvoren", tab: "1. Otvoren trait", name: "Otvoren trait", file: "open", title: "Svako sme da ispuni trait, pa svako mora i novu metodu", height: 350,
    lead: "<code>pub trait Carrier</code>, bez ičega drugog. Radi za sve i dozvoljava sve, dok trait ne zatreba da se promeni.",
    pro: "Korisnik može da doda svoj tip, i biblioteka ga koristi kao svoje", con: "Svaka nova obavezna metoda lomi sve koji su to uradili",
    article: [
      ["Zašto se ovako počinje", `
        <p>Reč <code>pub</code> je potrebna da bi korisnik uopšte mogao da napiše <code>fn cheap(c: &amp;impl Carrier)</code>. Uz nju ide i dozvola za <code>impl Carrier for Drone</code>, koju možda niko nije nameravao da da. Rust nema posebnu reč za „sme da se zove, a ne sme da se implementira“.</p>`],
      ["Gde tačno pukne", `
        <p>Ne kod autora. Njegov paket se prevodi, testovi prolaze. Grešku dobije program koji je napisao svoj tip:</p>
        <pre><code>error[E0046]: not all trait items implemented, missing: `+"`days`"+`</code></pre>
        <p>Dovoljno je da se pri gradnji povuče nova mala verzija, što <code>cargo update</code> radi sam. Doktestovi u <code>lib.rs</code> imaju isti <code>Drone</code> uz obe verzije: uz 1.0 prolazi, uz 1.1 ne.</p>`],
      ["Šta kažu pravila o verzijama", `
        <p>Nova metoda bez podrazumevanog tela je velika izmena, pa traži verziju 2.0: <a href="https://doc.rust-lang.org/cargo/reference/semver.html#trait-new-item-no-default" target="_blank" rel="noopener">SemVer Compatibility</a>. To važi i kad niko nije implementirao trait, jer autor to ne može da proveri.</p>`],
      ["Kada je otvoreno baš ono što treba", `
        <p>Kad je smisao trait-a da ga drugi ispune. <code>Iterator</code>, <code>Display</code> i <code>Drop</code> bi bez toga bili beskorisni. Takav trait se objavljuje mali, sa jednom ili dve obavezne metode, i obavezne mu se posle ne dodaju.</p>`],
    ],
    frames({ programs }) {
      const { adds, calls } = count({ programs }), DAYS = "fn days(&self) -> u32;";
      return [
        { v: "1.0", note: "v1.0: name, price", hl: ["pub trait Carrier {"], say: `U verziji 1.0 trait ima dve metode. ${code("pub")} znači da ga spolja sme zvati i implementirati svako.` },
        { v: "1.0", calls: OK("1.0"), adds: OK("1.0"), note: `v1.0: prolaze svi, ${programs.length}`, hl: ["fn price(&self, grams: u32) -> u32;"], say: adds ? `Svi se prevode. Isprekidana strelica znači da program ${code("Carrier")} ispunjava svojim tipom, a puna da ga zove.` : "Svi se prevode. Svi samo zovu." },
        { v: "1.1", days: true, note: "v1.1: dodato days", hl: [DAYS], say: `Trait dobija ${code("days")}. Biblioteka dopuni svoja dva tipa, prevede se i objavi. Programi još nisu prevedeni ponovo.` },
        { v: "1.1", days: true, calls: OK("1.1"), note: `v1.1: onih koji zovu i prolaze: ${calls}`, hl: ["pub fn offer(carrier: &dyn Carrier, grams: u32) -> String {"], say: calls ? `Ko samo zove, ništa ne primeti. Ponuda koju dobija sada ima i rok.` : "Nema nijednog programa koji samo zove." },
        { v: "1.1", days: true, calls: OK("1.1", false), adds: BAD("1.1", "E0046"), note: `v1.1: onih kojima fali days: ${adds}`, hl: [DAYS], say: adds ? `Ko je dodao svoj tip, dobija grešku: ${code("missing: days")}. U njegovom kodu se ništa nije promenilo.` : "Nema ni onih koji su dodali svoj tip, pa greške nema. Autor to nije mogao da zna." },
        { v: "1.1", days: true, calls: OK("1.1", false), adds: BAD("1.1", "E0046"), done: true, note: total(0, adds), answer: total(0, adds), hl: ["pub trait Carrier {"], say: adds ? `Puklo: ${code(adds)} od ${code(programs.length)}. Zbog ovoga bi verzija morala da se zove 2.0, i svaka sledeća metoda bi tražila još jednu.` : "Nije puklo ništa, ali po pravilima o verzijama i ovo je velika izmena." },
      ];
    },
    draw: (f, { programs }) => [
      ...base(f, programs, true),
      ...box("post", { ...LEFT, x: 160 }, "Post", { state: f.days && !f.calls ? "active" : "idle" }), ...box("cour", { ...LEFT, x: 450 }, "Courier", { state: f.days && !f.calls ? "active" : "idle" }),
      ...box("band", BAND, f.days ? "pub trait Carrier: name, price, days" : "pub trait Carrier: name, price", { state: f.done ? "compare" : f.days && !f.calls ? "active" : "idle" }),
      mark.link("i1", 235, 99, 235, 127, { arrow: true, state: "ghost" }), mark.link("i2", 525, 99, 525, 127, { arrow: true, state: "ghost" }),
    ],
  };

  // ---------- 2. zapečaćen ----------
  const sealed = {
    id: "pecat", tab: "2. Sealed trait", name: "Sealed trait", file: "sealed", title: "Trait traži pečat koji spolja ne može da se stavi", height: 350, best: true,
    lead: "<code>Carrier</code> traži da tip ima i trait <code>Sealed</code>, a on je u privatnom modulu. Spolja se <code>Carrier</code> vidi i zove, ali mu nedostaje uslov koji niko drugi ne može da ispuni.",
    pro: "Nova obavezna metoda nikoga spolja ne lomi; tipovi ostaju odvojeni, svaki sa svojim podacima", con: "Korisnik ne može da doda svoj tip, ni za probu u testu, dok mu biblioteka ne otvori vrata",
    article: [
      ["Ideja", `
        <p>Zapis <code>pub trait Carrier: private::Sealed</code> kaže: ko hoće da ispuni <code>Carrier</code>, mora da ispuni i <code>Sealed</code>. A <code>Sealed</code> stoji u modulu koji nije <code>pub</code>, pa se njegovo ime van paketa ne može ni napisati.</p>
        <p>Trait <code>Sealed</code> nema nijednu metodu. Jedini posao mu je da postoji na mestu do kog drugi ne mogu. To nije poseban deo jezika, nego dogovor, ali toliko čest da ga prevodilac prepoznaje i u poruci kaže <code>`+"`Carrier`"+` is a "sealed trait"</code>.</p>`],
      ["Zašto je zatvoreno sa obe strane", `
        <p>Korisnik ima dva puta. Može da napiše <code>impl Carrier for Drone</code>: greška E0277, jer <code>Drone</code> nema <code>Sealed</code>. Onda može da pokuša da ga doda: greška E0603, jer je modul privatan. Trećeg puta nema, jer implementacija trait-a mora da ga imenuje.</p>
        <p>Pošto autor zna da su svi <code>impl</code> blokovi u njegovom paketu, rupe posle nove metode vidi on, i to pre objavljivanja: prevodilac mu ih nabroji.</p>`],
      ["Zašto je Sealed ipak pub", `
        <p>Reč <code>pub</code> ispred trait-a, u privatnom modulu, izgleda kao greška. Nije: trait koji se pominje u javnom potpisu treba i sam da bude <code>pub</code>. Sa <code>pub(crate) trait Sealed</code> prevodilac daje upozorenje <code>private_bounds</code>. Nedostupan je zbog modula, ne zbog trait-a.</p>`],
      ["Zamke", `
        <ul><li><b>Pečat na otvorenom trait-u je velika izmena.</b> Dodat kasnije, slomi baš one koje je trebalo da sačuva. Stavlja se pre prvog objavljivanja; skida se kad god hoćeš.</li>
        <li><b><code>pub use private::*</code></b> ili <code>pub mod private</code> odaju ime, i pečata više nema.</li>
        <li><b>Opšta implementacija</b>, kao <code>impl&lt;T: Debug&gt; Sealed for T</code>, propušta svaki tuđ tip koji ima <code>Debug</code>.</li>
        <li><b>Nove metode i dalje nose ime.</b> Ako korisnik ima drugi trait sa metodom <code>days</code> na istom tipu, poziv postaje dvosmislen (E0034). Pravila o verzijama to ne smatraju velikom izmenom.</li></ul>`],
      ["Dokumentuj pečat", `
        <p>Alat <code>rustdoc</code> sam ne objašnjava zašto trait ne može da se implementira. Jedna rečenica iznad trait-a štedi čitaocu pola sata: ko sme da ga zove, ko da ga implementira, i šta da radi ako mu treba svoj tip. U <code>sealed.rs</code> ta rečenica stoji iznad <code>Carrier</code>.</p>`],
    ],
    frames({ programs }) {
      const { adds, calls } = count({ programs }), DAYS = "fn days(&self) -> u32;", HEAD = "pub trait Carrier: private::Sealed {";
      return [
        { v: "1.0", note: "v1.0: name, price", lock: true, hl: [HEAD, "mod private {"], say: `Iza dvotačke stoji uslov: ko ispunjava ${code("Carrier")}, mora da ima i ${code("Sealed")}. A on je u modulu koji se spolja ne vidi.` },
        { v: "1.0", note: "pečat imaju samo Post i Courier", stamp: true, hl: ["impl Sealed for super::Post {}", "impl Sealed for super::Courier {}"], say: "Ova dva reda su potpun spisak onih koji smeju da budu prevoznici. Ceo se vidi u jednom modulu." },
        { v: "1.0", calls: OK("1.0"), note: `v1.0: onih koji zovu i prolaze: ${calls}`, hl: ["pub fn offer(carrier: &dyn Carrier, grams: u32) -> String {"], say: calls ? `Za zvanje pečat ne treba. ${code("&dyn Carrier")} i ${code("&impl Carrier")} rade kao i kod otvorenog trait-a.` : "Nema programa koji samo zove. Da ga ima, pečat mu ne bi smetao." },
        { v: "1.0", calls: OK("1.0", false), adds: BAD("1.0", "E0277"), wall: true, note: `zaustavljeno na zidu: ${adds}`, hl: [HEAD], say: adds ? `Ko hoće svoj tip, staje odmah: ${code("the trait bound `Drone: Sealed` is not satisfied")}. Ovo se dešava prvog dana, dok se kod piše, a ne posle nadogradnje.` : `Niko ne pokušava da doda svoj tip. Ko bi pokušao, dobio bi E0277.` },
        { v: "1.0", calls: OK("1.0", false), adds: BAD("1.0", "E0603"), wall: true, lock: true, note: "ni Sealed ne može: modul je privatan", hl: ["mod private {", "pub trait Sealed {}"], say: `Može li se ${code("Sealed")} dodati spolja? Ne: ${code("module `private` is private")}, E0603. Zato je spisak zaista potpun.` },
        { v: "1.1", days: true, calls: OK("1.1"), adds: BAD("1.0", "nije ušao"), note: "v1.1: dodato days", hl: [DAYS], say: `Verzija 1.1 dodaje ${code("days")}. Rupe su nastale samo u ${code("Post")} i ${code("Courier")}, a njih autor popuni pre objavljivanja.` },
        { v: "1.1", days: true, done: true, calls: OK("1.1", false), adds: BAD("1.0", "nije ušao"), note: total(adds, 0), answer: total(adds, 0), hl: [HEAD], say: adds ? `Nadogradnja nije slomila nikoga. Programi koji su hteli svoj tip, njih ${code(adds)}, odbijeni su na početku i morali su da nađu drugi put. To je cena, i plaća se jednom.` : "Nadogradnja nije slomila nikoga, i ovog puta autor to zna unapred." },
      ];
    },
    draw: (f, { programs }) => [
      ...base(f, programs, false),
      ...box("post", LEFT, "Post", { state: f.stamp ? "active" : f.days && !f.done ? "active" : "idle" }), ...box("cour", RIGHT, "Courier", { state: f.stamp ? "active" : f.days && !f.done ? "active" : "idle" }),
      ...box("seal", MID, "private::Sealed", { lines: ["spolja se ne vidi"], state: f.lock ? "active" : f.stamp ? "found" : "seen" }),
      ...box("band", BAND, f.days ? "pub trait Carrier: name, price, days" : "pub trait Carrier: name, price", { state: f.done ? "found" : f.days || f.wall ? "active" : "idle" }),
      ...wire("s1", LEFT, MID, { state: f.stamp ? "active" : "ghost" }), ...wire("s2", RIGHT, MID, { state: f.stamp ? "active" : "ghost" }),
      mark.link("need", 380, 127, 380, 99, { arrow: true, state: f.lock || f.wall ? "active" : "idle" }), label("needt", 392, 118, "traži"),
    ],
  };

  // ---------- 3. enum ----------
  const closed = {
    id: "enum", tab: "3. Enum", name: "Enum", file: "closed", title: "Spisak prevoznika je sam tip", height: 350,
    lead: "Ako spolja ionako niko ne sme da doda prevoznika, trait možda i ne treba. Enum nabraja sve slučajeve, a metode su jedan <code>match</code> po pitanju.",
    pro: "Najmanje koda, jedan tip za sve prevoznike, i lako se čuva u spisku", con: "Nema tipa „samo kurir“, i svaki nov prevoznik dira svaku metodu",
    article: [
      ["Ideja", `
        <p>Enum je zatvoren po prirodi: varijante postoje samo u svojoj definiciji. Pokušaj <code>impl Carrier for Drone</code> nema smisla, jer <code>Carrier</code> nije trait (E0404). Pečat ne treba, jer nema šta da se zapečati.</p>`],
      ["Šta se dešava sa novom metodom", `
        <p>Nova metoda je nov <code>match</code>, u istom paketu. Pošto nabraja sve varijante, prevodilac autoru prijavi onu koju je zaboravio. Isto kao kod pečata, rupe vidi onaj ko može da ih popuni.</p>`],
      ["Zašto je tu non_exhaustive", `
        <p>Kod enuma korisnik vidi spisak varijanti i može da grana po njemu. Nova varijanta bi zato slomila tuđ <code>match</code>. Uz <a href="https://doc.rust-lang.org/reference/attributes/type_system.html#the-non_exhaustive-attribute" target="_blank" rel="noopener"><code>#[non_exhaustive]</code></a> prevodilac od drugih paketa traži granu <code>_</code> odmah, pa je nova varijanta mala izmena. U sopstvenom paketu atribut ne menja ništa: tamo <code>match</code> i dalje mora da nabroji sve.</p>
        <p>Kod zapečaćenog trait-a ovog pitanja nema, jer spisak tipova nigde nije javno obećan.</p>`],
      ["Gde smeta", `
        <p>Varijanta nije tip. Funkcija koja prima samo kurira, ili struktura <code>Shipment&lt;Courier&gt;</code> sa posebnim metodama, sa enumom ne može. Ni pridružen tip po prevozniku, kao <code>type Receipt</code>, nema gde da stoji. Za to treba trait.</p>`],
    ],
    frames({ programs }) {
      const { adds, calls } = count({ programs });
      return [
        { v: "1.0", note: "v1.0: name, price", hl: ["pub enum Carrier {"], say: "Trait-a više nema. Prevoznici su varijante jednog tipa, i spisak se završava zatvorenom zagradom." },
        { v: "1.0", mark: true, note: "tuđ match mora da ima granu _", hl: ["#[non_exhaustive]"], say: `Ovaj atribut je obaveštenje drugima da će varijanti biti još. Bez njega bi nov prevoznik slomio svaki tuđ ${code("match")}.` },
        { v: "1.0", calls: OK("1.0"), note: `v1.0: onih koji zovu i prolaze: ${calls}`, hl: ["pub fn offer(carrier: Carrier, grams: u32) -> String {"], say: calls ? `Pozivi rade kao i pre. Vrednost je običan ${code("Copy")} tip, pa nema ni ${code("dyn")} ni pozajmice.` : "Nema programa koji samo zove." },
        { v: "1.0", calls: OK("1.0", false), adds: BAD("1.0", "E0404"), wall: true, note: `nema šta da implementira: ${adds}`, hl: ["impl Carrier {"], say: adds ? `${code("impl Carrier for Drone")} ne može: ${code("expected trait, found enum")}. Odbijeno je isto koliko i kod pečata.` : "Niko ne pokušava da doda svoj tip." },
        { v: "1.1", days: true, calls: OK("1.1"), adds: BAD("1.0", "nije ušao"), note: "v1.1: dodato days", hl: ["pub fn days(self) -> u32 {"], say: `Nova metoda je još jedan ${code("match")}. Da je autor zaboravio varijantu, njegov paket se ne bi preveo.` },
        { v: "1.1", days: true, done: true, calls: OK("1.1", false), adds: BAD("1.0", "nije ušao"), note: total(adds, 0), answer: total(adds, 0), hl: ["pub enum Carrier {"], say: `Isti ishod kao sa pečatom, uz manje koda. Razlika se vidi tek kad neko zatraži <b>samo</b> kurira: ${code("Courier")} ovde nije tip, nego slučaj.` },
      ];
    },
    draw: (f, { programs }) => [
      ...base(f, programs, false),
      mark.cell("en", 32, 38, 696, 64, "", { state: f.mark ? "active" : "idle" }), strong("ent", 48, 76, "enum Carrier"),
      ...box("v0", { x: 190, y: 48, w: 120, h: 44 }, "Post", { state: "seen" }), ...box("v1", { x: 330, y: 48, w: 180, h: 44 }, "Courier", { lines: ["express: bool"], state: "seen" }),
      ...box("v2", { x: 530, y: 48, w: 180, h: 44 }, f.mark ? "još neki, kasnije" : "…", { state: f.mark ? "active" : "ghost" }),
      ...box("band", BAND, f.days ? "impl Carrier: name, price, days" : "impl Carrier: name, price", { lines: ["svaka metoda je jedan match"], state: f.done ? "found" : f.days || f.wall ? "active" : "idle" }),
    ],
  };

  const compare = {
    verdictTitle: "Izabrano: sealed trait",
    verdict: () => `<p>Otvoren trait ispada, jer posle nadogradnje lomi programe koji ništa nisu menjali. Pečat i enum su tu jednaki. Za <b>javnu</b> biblioteku čiji tipovi imaju svoje podatke odlučuje to što kod pečata <code>Post</code> i <code>Courier</code> ostaju pravi tipovi: mogu da stoje u potpisu, u parametru strukture i da dobiju svoje metode.</p>
      <ul><li><b>Gde izabrano gubi:</b> korisnik sa svojim prevoznikom ostaje bez rešenja. Otvoren trait mu ga daje odmah. Ako je dodavanje tipova <i>svrha</i> trait-a, pečat je greška.</li>
      <li><b>I gde još:</b> od enuma je duži, i traži da se zna trik. Kad svi slučajevi stanu u jedan tip i niko ne traži samo jedan od njih, uzmi enum. U ovom malom primeru bi i on bio sasvim dobar.</li>
      <li><b>U programu koji nije biblioteka</b> ne treba ništa od ovoga. Svi <code>impl</code> blokovi su tu, i prevodilac ih sve nabroji kad dodaš metodu.</li>
      <li><b>Brzina nije merena.</b> Pečat postoji samo pri prevođenju; <code>Sealed</code> nema metoda, pa nema ni šta da se zove.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>otvoren trait</th><th>sealed trait</th><th>enum</th></tr></thead><tbody>
        <tr><td>nova obavezna metoda</td><td>verzija 2.0</td><td>mala verzija</td><td>mala verzija</td></tr>
        <tr><td>nov prevoznik u biblioteci</td><td>tip i <code>impl</code></td><td>tip, <code>impl</code> i red u <code>private</code></td><td>varijanta, i grana u svakoj metodi</td></tr>
        <tr><td>prevoznik iz korisnikovog programa</td><td>radi odmah</td><td>ne može, osim kroz omot</td><td>ne može, osim kroz varijantu za to</td></tr>
        <tr><td>funkcija koja prima samo kurira</td><td><code>&amp;Courier</code></td><td><code>&amp;Courier</code></td><td>provera dok program radi</td></tr>
        <tr><td>spisak raznih prevoznika</td><td><code>Vec&lt;Box&lt;dyn Carrier&gt;&gt;</code></td><td><code>Vec&lt;Box&lt;dyn Carrier&gt;&gt;</code></td><td><code>Vec&lt;Carrier&gt;</code></td></tr>
        <tr><td>ipak dozvoliti tuđe tipove</td><td>već je</td><td>skinuti pečat, mala verzija</td><td>preći na trait, verzija 2.0</td></tr></tbody></table>
        <p>Poslednji red je razlog da u nedoumici prvo zapečatiš. Od zatvorenog ka otvorenom se ide bez štete, a obrnuto ne.</p>`],
      ["Iz standardne biblioteke", `
        <ul><li><b><code>SliceIndex</code></b> je trait zbog kog <code>v[2]</code> i <code>v[1..3]</code> rade istim zapisom. Koristi ga svako, a u dokumentaciji piše da ne može da se implementira van biblioteke.</li>
        <li><b><code>OsStrExt</code></b> dodaje metode tipu <code>OsStr</code>, i zapečaćen je. Doktest u <code>lib.rs</code> pokušava da ga implementira i dobija isti E0277 kao i naš <code>Drone</code>.</li>
        <li>Rust API Guidelines imaju pečat kao preporuku, <a href="https://rust-lang.github.io/api-guidelines/future-proofing.html#sealed-traits-protect-against-downstream-implementations-c-sealed" target="_blank" rel="noopener">C-SEALED</a>.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Privatan trait.</b> Bez <code>pub</code> niko spolja ne može ni da ga pozove ni da ga pomene. Kad korisniku i ne treba, to je najjednostavnije.</li>
        <li><b>Podrazumevano telo za <code>days</code>.</b> Nije drugi pristup, nego zakrpa otvorenog. Zašto nije lek, nacrtano je u tabu „Dublje“.</li>
        <li><b>Rečenica „nemojte implementirati ovaj trait“.</b> Prevodilac je ne čita, a pravila o verzijama važe bez obzira na nju.</li>
        <li><b>Drugi trait, <code>CarrierV2: Carrier</code>.</b> Stari ostaje, novi ima <code>days</code>. Ne lomi nikoga, ali svaka funkcija sada mora da bira, i posle tri metode ima četiri trait-a.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const S = { x: 280, y: 20, w: 200, h: 62 }, K = { x: 280, y: 150, w: 200, h: 62 }, T = { x: 30, y: 84, w: 170, h: 62 }, U = { x: 560, y: 84, w: 170, h: 62 };
  const roles = {
    label: "Ko vidi koji trait", height: 232,
    frames: () => [
      { on: 0, say: "<code>Sealed</code> je prazan trait u privatnom modulu. Njegovo ime postoji samo unutar paketa." },
      { on: 1, say: "<code>Carrier</code> je javan i traži <code>Sealed</code>. U njemu su sve prave metode." },
      { on: 2, say: "Tip iz biblioteke ispunjava oba. Za njega su to dva <code>impl</code> bloka, od kojih je jedan prazan." },
      { on: 3, say: "Tip iz tuđeg paketa vidi samo <code>Carrier</code>. Put do <code>Sealed</code> mu je zatvoren, pa ni <code>Carrier</code> ne može da ispuni." },
    ],
    draw: (f) => [
      ...box("s", S, "private::Sealed", { lines: ["bez metoda"], state: f.on === 0 ? "active" : "seen" }),
      ...box("k", K, "pub trait Carrier", { lines: ["name, price, days"], state: f.on === 1 ? "active" : f.on > 1 ? "seen" : "idle" }),
      ...wire("r", K, S, { state: f.on === 1 ? "active" : "idle" }), label("rt", 392, 122, "traži"),
      ...box("t", T, "Post", { lines: ["u biblioteci"], state: f.on === 2 ? "found" : "idle" }), ...box("u", U, "Drone", { lines: ["u tuđem paketu"], state: f.on === 3 ? "compare" : "idle" }),
      mark.link("ts", 203, 104, 277, 62, { arrow: true, state: f.on === 2 ? "active" : "ghost" }), mark.link("tk", 203, 126, 277, 168, { arrow: true, state: f.on === 2 ? "active" : "ghost" }),
      ...(f.on === 3 ? [mark.link("us", 557, 104, 483, 62, { arrow: true, state: "compare" }), mark.text("ust", 560, 62, "E0603", { size: 14, cls: "strong" }), mark.link("uk", 557, 126, 483, 168, { arrow: true, state: "compare" }), mark.text("ukt", 560, 184, "E0277", { size: 14, cls: "strong" })] : []),
    ],
  };
  const CH = [["nova metoda bez tela", "velika", "mala"], ["nova metoda sa telom", "mala, uz rizik", "mala, uz rizik"], ["nov tip u biblioteci", "mala", "mala"], ["izbačena metoda", "velika", "velika"], ["trait više ne može u dyn", "velika", "velika"]];
  const changes = {
    label: "Koju verziju traži izmena trait-a", height: 270,
    frames: () => [
      { on: 0, say: "Jedini red u kome se razlikuju, i zbog njega pečat postoji. Kod zapečaćenog nema tuđeg tipa koji bi ostao bez metode." },
      { on: 1, say: "Podrazumevano telo popuni sve rupe. Rizik je isti kod oba: korisnik može imati drugi trait sa istim imenom metode, pa mu poziv postane dvosmislen." },
      { on: 2, say: "Nov tip ne dira nikoga. Zapečaćen trait sme da raste i po tipovima i po metodama, a da spolja niko ne primeti." },
      { on: 3, say: "Ovde pečat ne pomaže. Štiti od posledica za one koji <i>implementiraju</i>, a metodu koje nema izgube oni koji je <i>zovu</i>." },
      { on: 4, say: "Isto i ovde: nova opšta metoda bez uslova <code>where Self: Sized</code> obori svaki tuđ <code>&amp;dyn Carrier</code>. Pre objavljivanja proveri i to." },
    ],
    draw(f) {
      const m = [label("h0", 16, 24, "izmena"), label("h1", 320, 24, "otvoren trait"), label("h2", 540, 24, "sealed trait")];
      CH.forEach(([t, a, b], i) => {
        const y = 34 + i * 46, now = i === f.on, st = (v) => (!now ? "seen" : v === "velika" ? "compare" : "found");
        m.push(mark.cell(`a${i}`, 16, y, 280, 34, t, { size: 14, state: now ? "active" : i < f.on ? "seen" : "idle" }));
        if (i <= f.on) m.push(mark.cell(`b${i}`, 320, y, 200, 34, a, { size: 14, state: st(a) }), mark.cell(`c${i}`, 540, y, 200, 34, b, { size: 14, state: st(b) }));
      });
      return m;
    },
  };
  const DR = { x: 20, y: 40, w: 210, h: 74 }, LB = { x: 275, y: 40, w: 210, h: 74 }, SH = { x: 530, y: 40, w: 210, h: 74 };
  const lie = {
    label: "fn days(&self) -> u32 { 3 }", height: 190,
    frames: () => [
      { on: 0, say: "Otvoren trait dobija <code>days</code> sa podrazumevanim telom, 3. Za dron, koji stiže istog dana, ništa ne pukne: nedostajući red se popuni sam." },
      { on: 1, say: "Biblioteka pita za rok i dobija 3. Ne može da zna da to niko nije rekao, jer telo ne ostavlja trag." },
      { on: 2, say: "Kupac vidi tri dana i odustane. Greška u prevođenju je zamenjena pogrešnim podatkom, a on se teže nalazi." },
      { on: 3, say: "Ako podrazumevana vrednost nije tačna za svakoga, neka tip to kaže: <code>Option&lt;u32&gt;</code> i telo <code>None</code>. Tada „ne zna se“ stigne do kupca kao takvo." },
    ],
    draw: (f) => [
      ...box("d", DR, "Drone", { lines: ["stiže istog dana", "days nije napisan"], state: f.on === 0 ? "active" : "seen" }),
      ...(f.on > 0 ? [...box("l", LB, "offer", { lines: [f.on === 3 ? "days() = None" : "days() = 3"], state: f.on === 1 ? "active" : f.on === 3 ? "found" : "seen" }), ...wire("w", LB, DR, { state: f.on === 1 ? "active" : "idle" })] : []),
      ...(f.on > 1 ? [...box("s", SH, "kupac vidi", { lines: [f.on === 3 ? "rok nije poznat" : "dana: 3"], state: f.on === 3 ? "found" : "compare" }), ...wire("v", LB, SH, { state: "active" })] : []),
      strong("b", 380, 160, f.on === 3 ? "None: ne zna se" : "3: pretpostavka bez oznake", { anchor: "middle" }),
    ],
  };
  const ONE = [["fn price(&self, grams: u32)", "sme", "sme", true], ["fn code(&self, _: private::Token)", "ne može", "ne može", false]];
  const token = {
    label: "Ista kapija, samo na jednoj metodi", height: 200,
    frames: () => [
      { on: 0, say: "Trait je otvoren. <code>price</code> je obična metoda: tuđ tip je piše, i svako je zove." },
      { on: 1, say: "<code>code</code> ima parametar čiji je tip u privatnom modulu. Da bi je neko zamenio, morao bi da napiše <code>private::Token</code>, a to je E0603." },
      { on: 2, say: "Ni da je pozove ne može, jer nema odakle da uzme vrednost <code>Token</code>. Biblioteka je zove sa <code>private::Token</code>. Tuđ tip dobija podrazumevano telo, koje zato mora da postoji." },
    ],
    draw(f) {
      const m = [label("h0", 16, 24, "metoda"), label("h1", 350, 24, "napisati spolja"), label("h2", 560, 24, "zvati spolja")];
      ONE.forEach(([t, a, b, good], i) => {
        const y = 36 + i * 54;
        m.push(mark.cell(`a${i}`, 16, y, 310, 40, t, { size: 14, state: (f.on > 0) === (i === 1) ? "active" : "seen" }));
        if (i > f.on) return;
        m.push(mark.cell(`b${i}`, 350, y, 180, 40, a, { size: 14, state: good ? "found" : "compare" }));
        if (good || f.on === 2) m.push(mark.cell(`c${i}`, 560, y, 180, 40, b, { size: 14, state: good ? "found" : "compare" }));
      });
      if (f.on === 2) m.push(strong("n", 16, 178, "u biblioteci: carrier.code(private::Token)"));
      return m;
    },
  };
  const ASK = [["Da li korisnik treba da doda svoj tip?", "otvoren trait"], ["Da li neko traži samo jedan od tipova?", "sealed trait"], ["Da li je spisak tipova kratak?", "enum"]];
  const choose = {
    label: "Tri pitanja, ovim redom", height: 240,
    frames: () => [
      { on: 0, say: "Ako da, to mu je svrha. Trait ostaje otvoren, a ti ga držiš malim i ne dodaješ mu obavezne metode." },
      { on: 1, say: "Ako ne, spisak je zatvoren. Kad funkcija ili struktura traži baš <code>Courier</code>, ili svaki tip ima svoj pridružen tip, treba trait sa pečatom." },
      { on: 2, say: "Ako je svima dovoljan „neki prevoznik“, enum je najkraći. Za dug spisak sa mnogo metoda svaki <code>match</code> postane dugačak, pa se opet ide na pečat." },
    ],
    draw(f) {
      const m = [];
      ASK.forEach(([q, a], i) => {
        const y = 16 + i * 76, now = i === f.on;
        m.push(mark.cell(`q${i}`, 16, y, 400, 46, q, { size: 14, state: now ? "active" : i < f.on ? "seen" : "idle" }));
        if (i <= f.on) m.push(mark.cell(`a${i}`, 540, y, 200, 46, a, { size: 14, state: now ? "found" : "seen" }), mark.link(`y${i}`, 418, y + 23, 537, y + 23, { arrow: true, state: now ? "active" : "idle" }), label(`t${i}`, 478, y + 15, "da", { anchor: "middle" }));
        if (i < 2) m.push(mark.link(`n${i}`, 216, y + 48, 216, y + 73, { arrow: true, state: i < f.on ? "active" : "idle" }), label(`m${i}`, 228, y + 66, "ne"));
      });
      return m;
    },
  };

  LC.start({
    title: "Sealed trait instead of open trait", group: "Traits and dispatch", home: "rust_patterns/index.html", strict: true,
    summary: "Javni trait koji spolja svako zove, a niko ne implementira, pa nova metoda ne lomi tuđ kod.",
    input: {
      fields: [{ id: "programs", label: "programi", size: 58 }],
      presets: [
        { label: "Dva tuđa tipa", values: { programs: "sajt zove, dron dodaje, kiosk zove, bicikl dodaje" } },
        { label: "Svi samo zovu", values: { programs: "sajt zove, kiosk zove, magacin zove" } },
        { label: "Svi dodaju", values: { programs: "dron dodaje, bicikl dodaje, kombi dodaje" } },
        { label: "Jedan jedini korisnik", values: { programs: "dron dodaje" } },
        { label: "Pet programa", values: { programs: "sajt zove, dron dodaje, kiosk zove, bicikl dodaje, balon dodaje" } },
      ],
      parse({ programs }) {
        const list = programs.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const hit = /^([a-zčćšđž]{1,8})\s+(zove|dodaje)$/.exec(t);
          if (!hit) throw new Error(`„${t}“: piši ime programa (do 8 malih slova) i „zove“ ili „dodaje“, na primer „dron dodaje“.`);
          return { name: hit[1], adds: hit[2] === "dodaje" };
        });
        if (!list.length || list.length > 5) throw new Error("Za prikaz: od 1 do 5 programa.");
        if (new Set(list.map((p) => p.name)).size < list.length) throw new Error("Dva programa imaju isto ime.");
        return { programs: list };
      },
      random(rnd) {
        const all = ["sajt", "kiosk", "dron", "bicikl", "magacin"];
        return { programs: all.slice(0, 1 + Math.floor(rnd() * 5)).map((name) => ({ name, adds: rnd() < 0.5 })) };
      },
      // Otvoren trait pukne kod svakog ko je dodao svoj tip; druga dva ga odbiju na početku.
      valid({ programs }, answer, scene) {
        let adds = 0;
        for (const p of programs) if (p.adds) adds++;
        if (scene.id === "zadatak") return answer === "puklo posle nadogradnje: 0";
        const [early, late] = scene.id === "otvoren" ? [0, adds] : [adds, 0];
        return answer === `odbijeno odmah: ${early}, puklo posle nadogradnje: ${late}`;
      },
    },
    scenes: [task, open, sealed, closed],
    compare,
    deep: {
      title: "Sealed trait instead of open trait, dublje",
      figures: { "Struktura": roles, "Rešenje": changes, "Podrazumevano telo nije lek": lie, "Zapečaćena samo jedna metoda": token, "Pečat, enum ili otvoreno": choose },
      article: [
        ["Problem", `
          <p>Javni trait je ugovor sa dve strane. Onima koji ga zovu obećava da metode postoje. Od onih koji ga implementiraju traži da ih napišu. Nova metoda je za prve poklon, a za druge nov zahtev, postavljen posle potpisivanja. A autor objavljivanjem dobija obe grupe, i kad je mislio samo na prvu.</p>`],
        ["Rešenje", `
          <p>Razdvoji te dve dozvole. Trait ostaje javan za zvanje, a za implementaciju traži uslov koji samo tvoj paket može da ispuni. Spisak implementacija je tada konačan i ceo pred tobom.</p>
          <p>Oznake „velika“ i „mala“ su po pravilima koje koristi Cargo: <a href="https://doc.rust-lang.org/cargo/reference/semver.html#trait-new-item-no-default" target="_blank" rel="noopener">metoda bez tela</a>, <a href="https://doc.rust-lang.org/cargo/reference/semver.html#trait-new-default-item" target="_blank" rel="noopener">metoda sa telom</a> i <a href="https://doc.rust-lang.org/cargo/reference/semver.html#trait-object-safety" target="_blank" rel="noopener">trait koji više ne može u <code>dyn</code></a>. Kod prve od njih se pečat izričito preporučuje.</p>`],
        ["Analogija", `
          <p>Jelovnik u restoranu sme da čita svako, i svako po njemu naručuje. Dopisati jelo sme samo kuhinja. Kad bi gosti dopisivali svoja jela, kuhinja ne bi mogla da uvede pravilo „uz svako jelo piše i vreme pripreme“, jer za tuđa jela ga ne zna.</p>`],
        ["Struktura", `
          <ul><li><b><code>mod private</code></b>: nije <code>pub</code>. Cela zaštita je u tome.</li>
          <li><b><code>Sealed</code></b>: prazan <code>pub trait</code> u tom modulu.</li>
          <li><b><code>Carrier</code></b>: javni trait, sa <code>Sealed</code> kao uslovom.</li>
          <li><b>Tipovi iz paketa</b>: imaju i <code>Sealed</code> i <code>Carrier</code>.</li>
          <li><b>Korisnik</b>: zove, prima i čuva, ali ne implementira.</li></ul>
          <p>Jedan <code>Sealed</code> može da posluži za više trait-ova u paketu. Tada tip koji ima pečat sme da dobije bilo koji od njih, što je unutar paketa sasvim u redu.</p>`],
        ["Podrazumevano telo nije lek", `
          <p>Najkraća popravka otvorenog trait-a je da nova metoda dobije telo. Tuđ kod se tada prevodi, i za metode koje se računaju iz postojećih to je i pravo rešenje: <code>Iterator</code> ima jednu obaveznu metodu i desetine sa telom.</p>
          <p>Ali rok isporuke ne može da se izračuna iz imena i cene. Svaki broj u tom telu je za nekoga netačan. Pitanje je zato: <i>može li se tačan odgovor dobiti iz metoda koje već postoje?</i> Ako može, telo je dobro i za otvoren trait.</p>`],
        ["Zapečaćena samo jedna metoda", `
          <p>Nekad tuđi tipovi smeju da uđu, ali jedna metoda mora da ostane u rukama biblioteke, na primer ona koju biblioteka sama zove i čije ponašanje menja iz verzije u verziju:</p>
          <pre><code>mod private {
    pub struct Token;
}

pub trait Carrier {
    fn price(&amp;self, grams: u32) -&gt; u32;

    #[doc(hidden)]
    fn code(&amp;self, _: private::Token) -&gt; u8 {
        0
    }
}</code></pre>
          <p>Parametar ne nosi nikakav podatak, pa služi samo kao propusnica. Oba pravila, da tuđ tip prolazi bez <code>code</code> i da ne može da ga zameni, proveravaju doktestovi u <code>lib.rs</code>.</p>`],
        ["Pečat, enum ili otvoreno", `
          <p>Pečat i enum odgovaraju na isto pitanje, „ko sve postoji“, a razlikuju se po tome šta je član spiska. Kod pečata je to tip, kod enuma vrednost. Trait može da ima pridružene tipove i konstante po članu, a enum staje u polje strukture bez parametra i bez <code>Box</code>.</p>
          <p>Mogu i zajedno: zapečaćen trait za one kojima treba određen tip, i enum <code>AnyCarrier</code> koji ga implementira, za one koji čuvaju bilo kog.</p>`],
        ["Vrata za korisnika", `
          <p>Ako se pokaže da ljudi ipak žele svog prevoznika, ne mora se skinuti pečat. Biblioteka može da ponudi omot koji sama zapečati:</p>
          <pre><code>pub struct Custom&lt;F: Fn(u32) -&gt; u32&gt;(pub F);

impl&lt;F: Fn(u32) -&gt; u32&gt; Sealed for Custom&lt;F&gt; {}
impl&lt;F: Fn(u32) -&gt; u32&gt; Carrier for Custom&lt;F&gt; { … }</code></pre>
          <p>Korisnik daje samo formulu za cenu. Kad stigne <code>days</code>, biblioteka odlučuje šta <code>Custom</code> odgovara, i tuđ kod se ne menja. Test <code>closure_as_an_open_door</code> ima taj oblik. Isto rešava i testiranje: korisnik napravi <code>Custom(|_| 100)</code> umesto lažnog tipa.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Paket je javan, ili ga koristi tim čiji kod ne vidiš.</li>
          <li>Trait služi da potpisi budu opšti nad <i>tvojim</i> tipovima, a ne da ga drugi ispune.</li>
          <li>Trait samo dodaje metode tuđem tipu, kao <code>LabelExt</code>. Druga implementacija tu nikome ne treba.</li>
          <li>Neki <code>unsafe</code> kod se oslanja na to šta implementacije rade, pa ih moraš poznavati sve.</li></ul>
          <p>Ne treba u programu, niti u paketu koji koristi samo taj program. Ni kad je trait stvarno tačka proširenja.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Pre prvog objavljivanja prođi kroz svaki <code>pub trait</code> i pitaj ko treba da ga implementira.</li>
          <li>Za one sa odgovorom „samo mi“ dodaj <code>mod private { pub trait Sealed {} }</code> i uslov iza dvotačke.</li>
          <li>Upiši <code>impl Sealed</code> za svaki svoj tip. Ako zaboraviš, prevodilac će reći koji.</li>
          <li>Napiši u dokumentaciji da je zapečaćen i šta korisnik može umesto toga.</li>
          <li>Dodaj doktest sa <code>compile_fail,E0277</code> koji pokušava tuđu implementaciju. Tako ćeš saznati ako pečat jednog dana procuri. Broj greške proverava samo razvojna verzija alata; stabilna traži tek da prevođenje ne uspe.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> <code>days</code> je mogao da stigne u verziji 1.1, bez pitanja i najave.</li>
          <li><b>Za:</b> sve implementacije su u jednom paketu, pa i pretpostavke, na primer da cena raste sa težinom, mogu da se provere testom nad svima.</li>
          <li><b>Za:</b> odluka može da se promeni. Skidanje pečata ne lomi nikoga.</li>
          <li><b>Protiv:</b> korisnik zavisi od autora za svaki nov tip, i za lažan tip u testu.</li>
          <li><b>Protiv:</b> ko trik vidi prvi put, ne razume čemu prazan trait u privatnom modulu. Komentar je obavezan.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../extension_trait/index.html"><b>Extension trait for foreign types</b></a>: trait koji je skoro uvek dobro zapečatiti.</li>
          <li><a href="../match_exhaustive/index.html"><b>Exhaustive match instead of wildcard</b></a>: zašto zatvoren spisak pomaže autoru, i šta <code>non_exhaustive</code> traži od ostalih.</li>
          <li><a href="../typestate/index.html"><b>Typestate instead of runtime flags</b></a>: stanja kao tipovi; njihov zajednički trait je po pravilu zapečaćen.</li>
          <li><a href="../../patterns/strategy/index.html"><b>Strategy</b></a>: suprotan slučaj, gde je svrha da se nova izvedba doda spolja.</li>
          <li><a href="../../patterns/visitor/index.html"><b>Visitor</b></a>: isto pitanje, šta je lakše dodati, nov tip ili novu operaciju.</li><li><a href="../blanket_impl/index.html"><b>Blanket implementation</b></a>: trait koji dobija svaki tip sa određenom osobinom, umesto zatvorenog spiska.</li><li><a href="../non_exhaustive/index.html"><b>#[non_exhaustive]</b></a>: isto pitanje kod enuma: šta sme da se doda.</li><li><a href="../default_methods/index.html"><b>Small required core, default methods</b></a>: nova metoda sa telom, koja ne lomi tuđe tipove.</li><li><a href="../public_api/index.html"><b>Re-export the public API</b></a>: privatan modul kao pravilo za celu biblioteku, uz spisak javnih imena u korenu.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/cargo/reference/semver.html" target="_blank" rel="noopener">SemVer Compatibility</a> iz Cargo knjige, <a href="https://rust-lang.github.io/api-guidelines/future-proofing.html" target="_blank" rel="noopener">Future proofing</a> iz Rust API Guidelines, <a href="https://doc.rust-lang.org/reference/items/traits.html" target="_blank" rel="noopener">Traits</a> u priručniku, greška <a href="https://doc.rust-lang.org/error_codes/E0046.html" target="_blank" rel="noopener">E0046</a>, i zapečaćeni <a href="https://doc.rust-lang.org/std/slice/trait.SliceIndex.html" target="_blank" rel="noopener">SliceIndex</a> i <a href="https://doc.rust-lang.org/std/os/unix/ffi/trait.OsStrExt.html" target="_blank" rel="noopener">OsStrExt</a>.</p>`],
      ],
    },
  });
})();
