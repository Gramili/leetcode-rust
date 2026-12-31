// Cheap clone handle: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const NAMES = ["Kasa", "Magacin", "Dostava"], LAST = NAMES[2], H = 372;
  const PX = (i) => 16 + i * 248, PW = 232, MX = (k) => 16 + k * 91;
  const outcome = (names, refused) => `${names.join(", ") || "ništa"}; odbijeno: ${refused}`;

  /** Kad svaki deo ima svoju kopiju: da li je poruka prošla, i koja je po redu među poslatima. */
  const separate = ({ quota, order }) => {
    const left = NAMES.map(() => quota);
    let sent = 0;
    return order.map((p) => (left[p] > 0 ? (left[p]--, ++sent) : 0));
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Jedna kvota, a tri potpisa", height: 330,
    lead: "Tri dela programa šalju kupcima poruke preko istog operatera. Zakupljen je određen broj poruka, zajedno za sve. Na svakoj poruci treba da piše koji je deo poslao.",
    article: [
      ["Šta se tačno traži", `
        <p>Klijent je tip koji razgovara sa operaterom. Kasa, Magacin i Dostava ga dobijaju na početku, i svaki šalje kad mu zatreba. Dva su uslova:</p>
        <ul><li><b>Kvota je jedna.</b> Kad se potroši, odbija se svaka sledeća poruka, ko god da je šalje. Poruke preko kvote se posebno naplaćuju.</li>
        <li><b>Svako ima svoj potpis.</b> Kupac treba da vidi da li mu piše Kasa ili Dostava.</li></ul>`],
      ["U čemu je teškoća", `
        <p>U istom tipu su dve vrste podataka. Jedni su istina za ceo program, a drugi samo za onoga ko klijenta drži. Ako se sve kopira, kvota se umnoži. Ako se sve deli, potpis je jedan za sve. Tabela na crtežu prolazi kroz oba slučaja.</p>`],
      ["Gde se ovo sreće", `
        <p>Klijent za bazu, za HTTP, za red poruka, za dnevnik. Svuda postoji nešto skupo i jedno (veze, kvota, keš), i nešto sitno što svaki korisnik hoće po svome: ime, rok čekanja, dodatna zaglavlja.</p>`],
    ],
    frames({ quota, order }) {
      const n = order.length, over = Math.max(0, n - quota), extra = Math.max(0, separate({ quota, order }).filter(Boolean).length - quota), wrong = order.filter((p) => p !== 2).length;
      return [
        { upto: 0, say: `Poruka: ${code(n)}, a zakupljeno je ${code(quota)}. U prvom redu piše ko šalje koju.` },
        { upto: 1, say: `Prva zamisao: svaki deo dobije <b>svoju kopiju</b> klijenta, sa svojom kvotom. Potpisi su tačni.` },
        { upto: 1, over: true, bill: extra, say: extra ? `Ali svaka kopija broji od ${code(quota)}, pa nijedna ne zna za poruke ostalih. Preko zakupljenog prođe još ${code(extra)}, i to se vidi tek na računu operatera.` : `Ovog puta kvota nije prekoračena. Ali svaka kopija broji od ${code(quota)}, i ne zna za ostale.` },
        { upto: 2, over: true, say: `Druga zamisao: klijent je <b>jedan za sve</b>, zajedno sa potpisom. Kvota je tačna, a važi potpis koji je poslednji postavljen.${wrong ? "" : " Ovde je to slučajno i onaj pravi, jer šalje samo Dostava."}` },
        { upto: 3, over: true, say: `Traži se spoj ova dva: kvota kao u trećem redu, a potpisi kao u drugom.` },
        { upto: 3, over: true, end: true, answer: outcome(order.slice(0, quota).map((p) => NAMES[p]), over), say: `Dakle, pre kopiranja treba odgovoriti za svako polje posebno: da li je jedno za sve, ili pripada onome ko klijenta drži?` },
      ];
    },
    draw(f, { quota, order }) {
      const X = (k) => 176 + k * 72, m = [], own = separate({ quota, order });
      const row = (r, y, name, cell) => { m.push(label(`l${r}`, 16, y + 24, name)); order.forEach((p, k) => { const [t, state] = cell(p, k); m.push(mark.cell(`c${r}_${k}`, X(k), y, 68, 36, t, { size: 12, state })); }); };
      row(0, 20, "ko šalje", (p) => [NAMES[p], "idle"]);
      if (f.upto >= 1) row(1, 90, "svako svoj klijent", (p, k) => (!own[k] ? ["odbijeno", "ghost"] : [NAMES[p], f.over && own[k] > quota ? "compare" : "seen"]));
      if (f.upto >= 2) row(2, 160, "sve je zajedničko", (p, k) => (k >= quota ? ["odbijeno", "ghost"] : [LAST, p === 2 ? "seen" : "compare"]));
      if (f.upto >= 3) row(3, 230, "traži se", (p, k) => (k >= quota ? ["odbijeno", "ghost"] : [NAMES[p], "found"]));
      if (f.bill != null) m.push(mark.cell("need", 16, 284, 728, 34, `poslato preko zakupljenog: ${f.bill}`, { size: 14, state: f.bill ? "compare" : "seen" }));
      if (f.end) m.push(mark.cell("need", 16, 284, 728, 34, "kvota: jedna za sve, a potpis: svako svoj", { size: 14, state: "found" }));
      return m;
    },
  };

  // ---------- zajednički crtež ----------
  // Gore su delovi programa i šta svaki drži, u sredini zajednički nalog, a dole poruke redom.
  const board = (f, { order }) => {
    const m = [label("lp", 16, 26, "delovi programa"), label("lm", 16, 282, "poruke, redom")];
    NAMES.forEach((n, i) => {
      const lines = f.parts?.[i];
      m.push(...box(`p${i}`, { x: PX(i), y: 36, w: PW, h: 82 }, n, { lines: lines ?? ["još nema klijenta"], state: f.on === i ? (f.warn ? "compare" : "active") : lines ? "seen" : "ghost" }));
      if (lines) m.push(mark.link(`w${i}`, PX(i) + PW / 2, 121, 380 + (i - 1) * 60, 163, { arrow: true, state: f.on === i ? "active" : "idle" }));
    });
    m.push(...box("a", { x: 264, y: 166, w: 232, h: 92 }, f.name, { lines: [`ostalo poruka: ${f.left}`, ...(f.from ? [`from: ${f.from}`] : []), `ručki: ${f.owners}`], state: f.aState ?? "idle" }));
    order.forEach((p, k) => {
      const s = f.log[k];
      m.push(mark.cell(`s${k}`, MX(k), 292, 86, 32, s == null ? "" : s === false ? "odbijeno" : s, { size: 12, state: s == null ? "idle" : s === false ? "ghost" : s !== NAMES[p] ? "compare" : "found" }));
    });
    if (f.note) m.push(mark.cell("note", 16, 334, 728, 30, f.note[0], { size: 13, state: f.note[1] }));
    return m;
  };
  /** Slanje redom: `sign(i)` je potpis koji ode kad šalje deo i. */
  const sendAll = (f, { quota, order }, base, sign, hl, say) => {
    const log = [];
    let left = quota;
    for (const i of order) {
      const ok = left > 0, name = sign(i);
      if (ok) left--;
      log.push(ok ? name : false);
      f.push({ ...base, on: i, left, log: [...log], warn: ok && name !== NAMES[i], aState: ok ? "active" : "compare", hl: ok ? hl : ["if account.left == 0 {"], say: ok ? say(i, name, left) : `${NAMES[i]} traži slanje, ali je zajednička kvota potrošena. Poruka je odbijena, umesto da se posebno naplati.` });
    }
    return { log, left, answer: outcome(log.filter(Boolean), log.filter((x) => !x).length) };
  };

  // ---------- 1. Arc<Client> ----------
  const outside = {
    id: "arc", tab: "1. Arc<Client>", name: "Arc<Client> u potpisima", file: "arc_everywhere", title: "Tačno je, a deljenje nosi svaki korisnik", height: H,
    lead: "<code>Client</code> je običan tip, a ko hoće da ga deli, sam ga stavi u <code>Arc</code>. Tako <code>Arc&lt;Client&gt;</code> uđe u polja i potpise svih delova, a potpis poruke putuje kao argument.",
    pro: "Iz tipa se vidi da je klijent zajednički, i nema čime da se pogreši", con: "Arc se ponavlja u svakom polju i konstruktoru, a potpis u svakom pozivu",
    article: [
      ["Zašto je tačno", `
        <p>Nalog je jedan, iza jednog <code>Mutex</code>-a, i svi do njega dolaze kroz isti <code>Arc</code>. Kvota zato ne može da se udvoji. Potpis nije u klijentu, nego u <code>Part</code>, pa ga ne može promeniti niko drugi.</p>`],
      ["Šta se ponavlja", `
        <p><code>Arc</code> se van klijenta pojavljuje na četiri mesta: u polju <code>client</code>, u potpisu <code>Part::new</code>, i u <code>run</code> kao <code>Arc::new</code> i <code>Arc::clone</code>. Prva dva se ponove za <b>svaki</b> nov tip koji klijenta čuva. A kakav pokazivač drži klijenta na okupu, to se korisnika ne tiče.</p>`],
      ["Šta ne može da se zadrži uz ručku", `
        <p><code>Arc&lt;Client&gt;</code> je samo pokazivač i nema gde da ponese još nešto. Zato svaki deo vodi dva polja koja idu zajedno, <code>client</code> i <code>from</code>, i mora sam da ih spoji pri svakom slanju. Kad se doda i rok čekanja, to su tri polja i tri argumenta.</p>`],
      ["Pola problema ima lakše rešenje", `
        <p>Funkcija koja klijenta samo <b>koristi</b> ne treba da traži <code>Arc&lt;Client&gt;</code>, nego <code>&amp;Client</code>. Prevodilac <code>&amp;Arc&lt;Client&gt;</code> sam pretvori. <code>Arc</code> tada ostane samo kod onih koji klijenta <b>čuvaju</b>. Oba oblika su doktestovi, kao i greška E0308 kad se <code>Part::new</code> da običan <code>Client</code>.</p>`],
    ],
    frames(input) {
      const { quota } = input, base = { name: "Client", owners: 4, parts: NAMES.map((n) => ["client: Arc<Client>", `from: ${n}`]) };
      const f = [
        { name: "Client", owners: 1, left: quota, log: [], aState: "active", hl: ["let client = Arc::new(Client::new(quota));"], say: `${code("Client")} o deljenju ne zna ništa. Omot ${code("Arc")} dodaje program koji ga koristi.` },
        { ...base, left: quota, log: [], hl: ["    client: Arc<Client>,", "pub fn new(client: Arc<Client>, from: &str) -> Part {", "let open = |name| Part::new(Arc::clone(&client), name);"], say: `Svaki deo dobija svoj ${code("Arc")} i svoj potpis. Tip ${code("Arc<Client>")} je sada u polju i u potpisu konstruktora, a tako će biti i kod svakog sledećeg dela.` },
      ];
      const end = sendAll(f, input, base, (i) => NAMES[i], ["self.client.send(&self.from)", "account.sent.push(from.to_string());"], (i, name, left) => `Šalje ${name}. Potpis mora da navede svaki poziv, jer klijent ne zna ko ga zove. Ostalo je ${code(left)}.`);
      f.push({ ...base, left: end.left, log: end.log, aState: "found", note: ["ispravno, uz Arc i from kod svakog korisnika", "found"], hl: ["client.sent()"], answer: end.answer, say: `I kvota i potpisi su tačni. Cena je u kodu: svaki deo programa zna kako se klijent deli, i mora da vodi računa o potpisu.` });
      return f;
    },
    draw: board,
  };

  // ---------- 2. sve unutra ----------
  const inside = {
    id: "unutra", tab: "2. Sve unutra", name: "Ručka, a sve je zajedničko", file: "all_inside", title: "Liči na kopiju, a menja tuđi potpis", height: H,
    lead: "<code>Arc</code> se preseli unutra, pa svuda piše samo <code>Client</code>. I potpis se preseli za njim, jer tako <code>send</code> nema argumenata. Svaki deo dobije svoj <code>clone()</code> i na njemu postavi svoj potpis.",
    pro: "Potpisi su čisti, a send nema šta da se zaboravi", con: "Podešavanje jedne kopije menja sve ostale, bez ijednog upozorenja",
    article: [
      ["Gde se pogrešilo", `
        <p>Red <code>client.set_from(from);</code> izgleda bezazleno: promenljiva je naša, dobili smo je u vlasništvo, i ime tipa ne pominje deljenje. Ali <code>clone()</code> je kopirao samo pokazivač. Svi delovi pišu u isto polje, i ostane ono što je upisano poslednje.</p>`],
      ["Zašto clone() zavede", `
        <p>Kod <code>String</code>-a i <code>Vec</code>-a kopija je nezavisna: promeniš jednu, druga ostane ista. Zbog toga se isto očekuje svuda. Dokumentacija za <code>Clone</code> to ne obećava; kod <code>Arc</code>-a i kod svake ručke <code>clone</code> znači „još jedan put do istog“.</p>`],
      ["Zašto se kvar vidi kasno", `
        <p>U testu sa jednim delom programa sve radi. Kvar se pojavi kad se doda drugi, i to kod <b>prvog</b>, u čijem kodu niko ništa nije menjao. A zavisi i od redosleda kojim se delovi prave.</p>`],
      ["&mut self ne bi pomogao", `
        <p>Kad bi <code>set_from</code> tražio <code>&amp;mut self</code>, izgledalo bi još više kao da je kopija samo naša. <code>&amp;mut</code> kaže da niko drugi ne drži <b>ovu ručku</b>, a ne da niko drugi ne vidi podatak iza nje.</p>`],
      ["Kada je ovo ispravno", `
        <p>Kad je podešavanje zaista zajedničko. Metoda koja menja kvotu ili nivo ispisa za ceo program treba da utiče na sve. Tada to neka piše u imenu ili opisu, recimo <code>set_quota_for_all</code>.</p>`],
    ],
    frames(input) {
      const { quota } = input, line = ["client: Client"];
      const f = [{ name: "Account", owners: 1, from: "Prodavnica", left: quota, log: [], aState: "active", hl: ["inner: Arc<Mutex<Account>>,", "let client = Client::new(quota);"], say: `${code("Arc")} je sada unutra i spolja se ne vidi. U nalogu su i kvota i potpis, zasad ${code("Prodavnica")}.` }];
      NAMES.forEach((n, i) => f.push({ name: "Account", owners: i + 2, from: n, left: quota, log: [], on: i, aState: i ? "compare" : "active", parts: NAMES.map((_, k) => (k <= i ? line : null)), hl: ["client.set_from(from);", "Part::new(client.clone(), name)"],
        say: i === 0 ? `${n} dobija svoj ${code("clone()")} i na njemu postavi potpis. Upis ode u zajednički nalog, i zasad se to ni po čemu ne primeti.` : i === 1 ? `${n} uradi isto. Time je promenjen i potpis koji je Kasa malopre postavila, a Kasa o tome ne zna ništa.` : `I ${n} postavi svoj. Ostaje poslednji upisan potpis, za sva tri dela.` }));
      const base = { name: "Account", owners: 4, from: LAST, parts: NAMES.map(() => line) };
      const end = sendAll(f, input, base, () => LAST, ["let from = account.from.clone();"], (i, name, left) => (i === 2 ? `${NAMES[i]} šalje, i potpis je tačan, jer je baš on poslednji upisan. Ostalo je ${code(left)}.` : `Šalje ${NAMES[i]}, a potpis se čita iz naloga: ${code(name)}. Kupac dobija poruku sa pogrešnim potpisom. Ostalo je ${code(left)}.`));
      const wrong = end.log.filter((s, k) => s && input.order[k] !== 2).length;
      f.push({ ...base, left: end.left, log: end.log, aState: wrong ? "compare" : "found", note: wrong ? [`poruka sa tuđim potpisom: ${wrong}`, "compare"] : ["ovog puta nijedan potpis nije pogrešan", "seen"], hl: ["client.sent()"], answer: end.answer, say: wrong ? `Kvota je tačna, jer nju i treba deliti. Potpis nije, jer je završio na istom mestu.` : `Greška se ne vidi, jer od ostalih delova nije prošla nijedna poruka. Potpis je i dalje jedan za sve.` });
      return f;
    },
    draw: board,
  };

  // ---------- 3. ručka sa svojim delom ----------
  const handle = {
    id: "rucka", tab: "3. Ručka", name: "Ručka sa svojim delom", file: "handle", title: "Nalog je iza Arc-a, a potpis pored njega", height: H, best: true,
    lead: "<code>Client</code> ima dva polja: <code>inner</code> vodi do zajedničkog naloga, a <code>from</code> pripada samo ovoj ručki. Drugi potpis se ne upisuje, nego se napravi <b>druga ručka</b>.",
    pro: "Korisnici ne vide Arc, kvota je jedna, a potpis ne može da se prepiše iz drugog dela", con: "Iz potpisa se ne vidi da je klijent zajednički, pa to mora da kaže dokumentacija",
    article: [
      ["Ideja", `
        <p>Mesto polja je odluka. Šta stoji <b>iza</b> <code>Arc</code>-a, jedno je za sve kopije. Šta stoji <b>pored</b> njega, svaka kopija ima svoje. Tip je i dalje jedan, a pravilo se vidi iz definicije.</p>`],
      ["Zašto with_from, a ne set_from", `
        <p><code>with_from(&amp;self)</code> vraća novu ručku i ne dira onu od koje je nastala. Ko klijenta već drži, ne može da primeti da je neko napravio još jednu. Metoda <code>set_from(&amp;mut self)</code> bi ovde takođe bila ispravna, jer je polje samo naše, ali bi sa strane izgledala isto kao ona iz prethodnog rešenja.</p>`],
      ["Koliko košta clone", `
        <p>Kopiraju se dva <code>Arc</code>-a: poveća se brojač naloga i brojač potpisa. Memorija se ne traži, i to proverava test <code>a_clone_is_the_same_account</code>. Zato je potpis <code>Arc&lt;str&gt;</code>, a ne <code>String</code>: sa <code>String</code>-om bi svaki <code>clone</code> tražio memoriju za tekst (drugi test). Novi blok nastane samo u <code>with_from</code>.</p>`],
      ["Zamke", `
        <ul><li><b>Napiši da je zajedničko.</b> Rečenica iznad tipa, „sve kopije troše istu kvotu“, jedino je mesto gde korisnik to može da sazna.</li>
        <li><b>Ne otkrivaj <code>inner</code>.</b> Dok je polje privatno, <code>Arc</code> može da se zameni nečim drugim, a da nijedan korisnik ne menja kod.</li>
        <li><b>Ipak se nešto vidi.</b> Ako unutra umesto <code>Arc</code>-a dođe <code>Rc</code>, klijent više ne može u drugu nit, i korisnicima se javi E0277. Doktest to pokazuje.</li>
        <li><b>Nezavisna kopija nije <code>clone</code>.</b> Ako nekome treba drugi nalog, neka zove <code>Client::new</code>, ili metodu čije ime to kaže.</li></ul>`],
      ["derive(Clone) je ovde dobar", `
        <p><code>Client</code> nema parametar tipa, pa <code>derive</code> nema čemu da doda uslov. Kad ručka postane <code>Client&lt;T&gt;</code>, to više ne važi: vidi <a href="../manual_clone/index.html">Manual Clone instead of derive</a>.</p>`],
    ],
    frames(input) {
      const { quota } = input, own = (n) => ["inner: na isti nalog", `from: ${n}`];
      const f = [{ name: "Account", owners: 1, left: quota, log: [], aState: "active", hl: ["inner: Arc<Mutex<Account>>,", "from: Arc<str>,"], say: `U nalogu je ostalo samo ono što je jedno za ceo program. Potpis je polje same ručke, pored ${code("Arc")}-a.` }];
      NAMES.forEach((n, i) => f.push({ name: "Account", owners: i + 2, left: quota, log: [], on: i, parts: NAMES.map((x, k) => (k <= i ? own(x) : null)), hl: ["pub fn with_from(&self, from: &str) -> Client {", "Part::new(client.with_from(name))"],
        say: i === 0 ? `${n} dobija <b>novu ručku</b>: isti nalog, drugi potpis. Na nalogu se nije promenilo ništa osim broja ručki.` : i === 1 ? `${n} dobija svoju. Potpis Kase je ostao kakav je bio, jer nema zajedničkog mesta na kome bi se prepisao.` : `I ${n}. Ručki je četiri, sa onom u ${code("run")}, a nalog je jedan.` }));
      const base = { name: "Account", owners: 4, parts: NAMES.map(own) };
      const end = sendAll(f, input, base, (i) => NAMES[i], ["account.sent.push(Arc::clone(&self.from));"], (i, name, left) => `${name} zove ${code("send()")} bez argumenata. Potpis je iz ručke, a kvota sa naloga. Ostalo je ${code(left)}.`);
      f.push({ ...base, left: end.left, log: end.log, aState: "found", note: ["kvota je zajednička, a svaki potpis je svoj", "found"], hl: ["client.sent()"], answer: end.answer, say: `Isti ishod kao sa ${code("Arc<Client>")}, a nijedan deo programa ne zna da ${code("Arc")} postoji, niti pri slanju navodi potpis.` });
      return f;
    },
    draw: board,
  };

  const compare = {
    verdictTitle: "Izabrano: ručka sa svojim delom",
    verdict: () => `<p><code>Arc&lt;Client&gt;</code> i ručka daju isti, ispravan ishod. Ručka je izabrana jer se odluka o deljenju donese jednom, u klijentu, a ne u svakom delu programa. Srednje rešenje pokazuje šta se desi kad se <code>Arc</code> sakrije, a ne razmisli koja polja idu iza njega.</p>
      <ul><li><b>Gde izabrano gubi:</b> kod tipa koji se deli na jednom ili dva mesta. <code>Arc&lt;T&gt;</code> tada ne traži nijedan red u samom tipu, i svako vidi da je vrednost zajednička.</li>
      <li><b>Gde još:</b> ko klijenta ne deli, svejedno dobija <code>Arc</code> i bravu. Kod klijenta koji čeka mrežu to je lako prihvatiti. Za sitan tip koji se koristi u petlji prvo izmeri.</li>
      <li><b>Šta se gubi:</b> upozorenje u tipu. <code>Arc&lt;Client&gt;</code> kaže da je klijent zajednički; <code>Client</code> to kaže samo u dokumentaciji.</li>
      <li><b>Brzina nije merena.</b> Da <code>clone</code> ručke ne traži memoriju, proverava test.</li></ul>`,
    article: [
      ["Šta svako rešenje daje", `
        <table><thead><tr><th>pitanje</th><th>Arc&lt;Client&gt;</th><th>sve unutra</th><th>ručka</th></tr></thead><tbody>
        <tr><td>kvota je jedna</td><td>da</td><td>da</td><td>da</td></tr>
        <tr><td>svako ima svoj potpis</td><td>da, uz argument</td><td><b>ne</b></td><td>da</td></tr>
        <tr><td>korisnik piše <code>Arc</code></td><td><b>da</b></td><td>ne</td><td>ne</td></tr>
        <tr><td>iz tipa se vidi deljenje</td><td>da</td><td>ne</td><td>ne</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>Arc&lt;Client&gt;</th><th>sve unutra</th><th>ručka</th></tr></thead><tbody>
        <tr><td>četvrti deo programa</td><td>još jedno polje i potpis sa <code>Arc</code>-om</td><td>prepiše potpis ostalima</td><td>jedan <code>with_from</code></td></tr>
        <tr><td>svaki deo ima svoj rok čekanja</td><td>još jedan argument u <code>send</code></td><td>isti kvar kao sa potpisom</td><td>još jedno polje pored <code>inner</code></td></tr>
        <tr><td>kvota se dopuni u toku rada</td><td>metoda na <code>Client</code></td><td>metoda na <code>Client</code></td><td>metoda na <code>Client</code></td></tr>
        <tr><td>umesto <code>Arc</code>-a nešto drugo</td><td>menja se svaki korisnik</td><td>menja se samo klijent</td><td>menja se samo klijent</td></tr>
        <tr><td>klijent za test, bez mreže</td><td colspan="3">ne zavisi od ovog izbora; pomaže trait ispred klijenta</td></tr></tbody></table>`],
      ["Ko ovako radi", `
        <ul><li><b><code>reqwest::Client</code></b>: dokumentacija izričito kaže da ga ne treba stavljati u <code>Rc</code> ili <code>Arc</code>, jer <code>Arc</code> već koristi iznutra.</li>
        <li><b><code>sqlx::Pool</code></b>: opisan je kao ručka sa brojanjem vlasnika, i zato se jeftino kopira.</li>
        <li><b><code>std::sync::mpsc::Sender</code></b>: svaki <code>clone</code> šalje u isti kanal.</li>
        <li><b><code>std::fs::File</code></b>: i on je ručka, ali se kopija zove <code>try_clone</code>. Kopije dele i mesto čitanja: kad jedna skoči na četvrti bajt, i druga nastavlja odatle. Test <code>a_cloned_file_shares_its_position</code>.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Klijent u <code>static</code>.</b> Tada se ništa ne prosleđuje, ali se ne vidi ko ga koristi, i ne može da postoji drugi za test. Vidi <a href="../lazy_lock/index.html">LazyLock instead of static mut</a>.</li>
        <li><b><code>&amp;'a Client</code> u svakom delu.</b> Bez brojača, kad svi delovi žive kraće od klijenta. Parametar životnog veka se tada širi kroz sve tipove, kao na strani <a href="../owned_struct/index.html">Owned struct instead of a lifetime parameter</a>.</li>
        <li><b><code>Deref</code> sa ručke na nalog.</b> Uštedi nekoliko metoda, ali spolja otkrije sve što nalog ume. Vidi <a href="../deref_polymorphism/index.html">Composition instead of Deref inheritance</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  // Polja koja treba rasporediti: [ime, unutra?, šta odlučuje].
  const FIELDS = [["ostalo poruka", true, "kvota je zakupljena za ceo program"], ["veza sa operaterom", true, "otvara se jednom, i to je skupo"], ["potpis", false, "svaki deo ima svoj"], ["rok čekanja", false, "Kasa čeka kraće od Magacina"], ["broj ponavljanja", true, "pitanje je čiji broj treba da bude"]];
  const sorting = {
    label: "Unutra ili pored", height: 300,
    frames: () => [
      { n: 0, say: "Pet polja, i za svako isto pitanje: <b>ako ga promeni Kasa, treba li Dostava to da primeti?</b>" },
      { n: 1, say: "Preostale poruke: da. Kad Kasa pošalje poruku, Dostava ima jednu manje. Ide iza <code>Arc</code>-a." },
      { n: 2, say: "Veza sa operaterom: da, jer je jedna. Da je pored, svaka ručka bi otvarala svoju." },
      { n: 3, say: "Potpis: ne. Ide pored, i kopira se sa ručkom." },
      { n: 4, say: "Rok čekanja: ne. Kasa ima kupca ispred sebe, a Magacin može da sačeka." },
      { n: 5, say: "Broj ponavljanja: zavisi šta znači. Ako broji sva ponavljanja u programu, unutra je. Kad bi to bio najveći broj pokušaja za jednu poruku, stajao bi pored. Pitanje je isto, a odgovor daje zahtev, ne tip polja." },
    ],
    draw(f) {
      const m = [...box("in", { x: 16, y: 16, w: 340, h: 222 }, "", { state: "idle" }), ...box("out", { x: 404, y: 16, w: 340, h: 222 }, "", { state: "idle" }), label("li", 32, 40, "iza Arc-a: jedno za sve"), label("lo", 420, 40, "pored Arc-a: svaka ručka svoje")];
      const at = { true: 0, false: 0 };
      FIELDS.slice(0, f.n).forEach(([t, inner], i) => m.push(mark.cell(`f${i}`, inner ? 36 : 424, 54 + at[inner]++ * 58, 300, 44, t, { size: 14, state: i === f.n - 1 ? "active" : "seen" })));
      m.push(mark.cell("why", 16, 252, 728, 34, f.n ? FIELDS[f.n - 1][2] : "treba li ostali to da primete?", { size: 14, state: f.n ? "found" : "idle" }));
      return m;
    },
  };
  const closing = {
    label: "Kad se veza zatvori", height: 300,
    frames: () => [
      { own: [1, 1, 1], open: true, say: "Tri ručke, jedna veza sa operaterom. Treća je ostala u spisku poslova koji niko ne prazni." },
      { own: [0, 1, 1], open: true, on: 0, say: "Kasa završi rad i njena ručka nestane. Veza ostaje, jer je drže još dve." },
      { own: [0, 0, 1], open: true, on: 1, say: "Dostava takođe. Program misli da je gotovo, a veza je i dalje otvorena: drži je zaboravljena ručka. Da veza treba da se zatvori, ne piše nigde." },
      { own: [0, 0, 0], open: false, on: 2, say: "Tek sa poslednjom ručkom se veza zatvori. Kad će to biti, zavisi od dela programa koji je najmanje važan. Test <code>the_last_handle_closes_the_wire</code>." },
      { own: [1, 1, 1], open: false, on: 0, call: true, say: "Zato takav klijent može da ima i metodu <code>close()</code>. Ona zatvara odmah, ali zatvara <b>svima</b>: ostale ručke postoje, a svako slanje im vraća grešku. Test <code>close_reaches_every_handle</code>." },
    ],
    draw(f) {
      const m = [], W = 220, T = ["Kasa", "Dostava", "zaboravljena"], n = f.own.reduce((a, b) => a + b, 0);
      T.forEach((t, i) => {
        const x = 16 + i * 254, alive = f.own[i];
        m.push(...box(`h${i}`, { x, y: 20, w: W, h: 64 }, t, { lines: [!alive ? "ručka je nestala" : f.call ? (i ? "send: zatvoreno" : "zove close()") : "ima ručku"], state: !alive ? "ghost" : f.call ? (i ? "compare" : "active") : i === 2 && n === 1 ? "compare" : "seen" }));
        if (alive) m.push(mark.link(`w${i}`, x + W / 2, 87, 380 + (i - 1) * 70, 157, { arrow: true, state: f.call && i ? "ghost" : "idle" }));
      });
      m.push(...box("wire", { x: 240, y: 160, w: 280, h: 74 }, f.open ? "veza je otvorena" : "veza je zatvorena", { size: 15, lines: [`ručki: ${n}`], state: f.open ? "active" : f.call ? "compare" : "found" }));
      m.push(mark.cell("t", 16, 252, 728, 34, f.call ? "close(): odmah, i za sve ručke" : "bez close(): tek kad nestane poslednja ručka", { size: 14, state: "idle" }));
      return m;
    },
  };

  LC.start({
    title: "Cheap clone handle", group: "Ownership and borrowing", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Klijent u sebi drži Arc, pa se kopira kao ručka: zajedničko stoji iza Arc-a, a ono što svako ima svoje pored njega.",
    input: {
      fields: [{ id: "quota", label: "kvota", size: 4 }, { id: "order", label: "šalju", size: 20 }],
      presets: [
        { label: "Kvota se potroši", values: { quota: "4", order: "K M D K M" } },
        { label: "Dovoljno poruka", values: { quota: "9", order: "M K D M" } },
        { label: "Šalje samo Dostava", values: { quota: "2", order: "D D D" } },
        { label: "Bez ijedne poruke", values: { quota: "0", order: "K D M" } },
        { label: "Osam poruka", values: { quota: "6", order: "K K M D M K D M" } },
      ],
      parse({ quota, order }) {
        if (!/^\d{1,2}$/.test(quota.trim())) throw new Error("Kvota je ceo broj od 0 do 99.");
        const list = order.toUpperCase().replace(/[\s,]+/g, "").split("").filter(Boolean);
        if (!list.length || list.length > 8) throw new Error("Za prikaz od jedne do osam poruka.");
        const strange = list.find((t) => !"KMD".includes(t));
        if (strange) throw new Error(`„${strange}“: šalje K (Kasa), M (Magacin) ili D (Dostava).`);
        return { quota: Number(quota), order: list.map((t) => "KMD".indexOf(t)) };
      },
      random(rnd) {
        return { quota: Math.floor(rnd() * 8), order: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => Math.floor(rnd() * 3)) };
      },
      // Prolaze prve poruke, koliko ima kvote. Kad je sve zajedničko, svaka nosi potpis poslednjeg dela.
      valid({ quota, order }, answer, { id }) {
        const [names, refused] = answer.split("; odbijeno: "), sent = Math.min(quota, order.length);
        const want = Array.from({ length: sent }, (_, k) => (id === "unutra" ? "Dostava" : { 0: "Kasa", 1: "Magacin", 2: "Dostava" }[order[k]]));
        return Number(refused) === order.length - sent && names === (sent ? want.join(", ") : "ništa");
      },
    },
    scenes: [task, outside, inside, handle],
    compare,
    deep: {
      title: "Cheap clone handle, dublje",
      figures: { "Struktura": sorting, "Kako se implementira": closing },
      article: [
        ["Problem", `
          <p>Nešto skupo postoji jednom, a treba na mnogo mesta. Pošto u Rustu vrednost ima jednog vlasnika, svako mesto mora da dobije pokazivač. Ako tip o tome ne vodi računa, vodiće korisnici: <code>Arc&lt;Client&gt;</code> se pojavi u jednom polju, pa u konstruktoru, pa u svemu što taj tip dalje pravi.</p>`],
        ["Rešenje", `
          <p>Klijent <b>jeste</b> pokazivač, samo to ne kaže spolja. Javni tip je mali i ima <code>Clone</code>, a ono što se deli je u privatnom tipu iza <code>Arc</code>-a. Uz pokazivač može da stoji i ono što svaki korisnik ima za sebe, a to običan <code>Arc</code> ne ume.</p>`],
        ["Analogija", `
          <p>Platna kartica. Porodica ima jedan račun i tri kartice. Kad se napravi još jedna kartica, novca nema više; ko potroši, potrošio je svima. Ali na svakoj kartici piše drugo ime i svaka može da ima svoj dnevni limit. Srednje rešenje bi bilo da ime piše na računu, pa se svima promeni kad ga jedan ispravi.</p>`],
        ["Struktura", `
          <p>Javni <code>Client</code> je ručka: <code>inner</code> i ono što je njeno. Privatni <code>Account</code> je zajednički deo, sa bravom ako se menja. Ostaje da se svako polje stavi na pravu stranu:</p>`],
        ["Kad se primenjuje", `
          <ul><li>Tip predstavlja nešto što postoji jednom: skup veza, kanal, keš, nalog.</li>
          <li>Koristi ga mnogo delova programa, ili ide u više niti.</li>
          <li>Tip je deo biblioteke, pa ne želiš da korisnik zna čime se deli.</li>
          <li><b>Ne:</b> za obične podatke. Porudžbina ili adresa se kopiraju tako da kopija bude nezavisna, i čitalac baš to očekuje.</li>
          <li><b>Ne:</b> kad klijenta ima samo jedan vlasnik. Tada su dovoljni <code>&amp;self</code> i <code>&amp;mut self</code>, bez brave i brojača.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>Sve što se deli stavi u privatan tip, a <code>Client</code> neka drži <code>Arc</code> na njega.</li>
          <li>Metode uzimaju <code>&amp;self</code>. Ono što se menja ide iza brave ili u atomik; bravu ne drži dok se čeka mreža, kao na strani <a href="../lock_scope/index.html">Short lock scope</a>.</li>
          <li>Ono što svaka ručka ima za sebe stavi pored, i menjaj ga metodom <code>with_…</code> koja vraća novu ručku.</li>
          <li>Iznad tipa napiši šta kopije dele.</li>
          <li>Odluči kako se veza zatvara. Podrazumevano je sa poslednjom ručkom, i to ume da potraje; animacija pokazuje oba načina.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> <code>Part</code> čuva <code>Client</code>, i to je sve što zna o deljenju.</li>
          <li><b>Za:</b> potpis i nalog su u istoj vrednosti, pa ne može da se prosledi jedno bez drugog.</li>
          <li><b>Protiv:</b> <code>clone()</code> ovde ne znači ono što znači kod <code>String</code>-a, i to neko nauči tek na kvaru.</li>
          <li><b>Protiv:</b> dve ručke koje pokazuju jedna na drugu nikad ne nestanu. Za to služi <a href="../weak_back_refs/index.html">Weak</a>.</li>
          <li><b>Protiv:</b> ne vidi se ko sve drži klijenta, pa ni zašto se veza nije zatvorila.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../arc_snapshot/index.html"><b>Snapshot behind Arc</b></a>: i tamo se kopira <code>Arc</code>, ali da bi čitalac <b>zadržao staru</b> verziju. Ovde sve kopije vide svaku izmenu.</li>
          <li><a href="../manual_clone/index.html"><b>Manual Clone instead of derive</b></a>: ista ručka nad opštim tipom, gde <code>derive</code> traži previše.</li>
          <li><a href="../interior_mutability/index.html"><b>Interior mutability behind a shared reference</b></a>: kako metoda sa <code>&amp;self</code> menja ono što je unutra.</li>
          <li><a href="../explicit_close/index.html"><b>Explicit close instead of Drop</b></a>: zašto zatvaranje koje može da ne uspe ne treba prepustiti poslednjoj ručki.</li>
          <li><a href="../private_fields/index.html"><b>Private fields for invariants</b></a>: zašto <code>inner</code> ostaje privatno.</li>
          <li><a href="../../memory/rc_counts/index.html"><b>Rc, cycles and Weak</b></a>: brojač vlasnika, korak po korak.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/sync/struct.Arc.html" target="_blank" rel="noopener">std::sync::Arc</a>, <a href="https://doc.rust-lang.org/std/clone/trait.Clone.html" target="_blank" rel="noopener">Clone</a>, <a href="https://doc.rust-lang.org/std/fs/struct.File.html#method.try_clone" target="_blank" rel="noopener">File::try_clone</a>, a od paketa <a href="https://docs.rs/reqwest/latest/reqwest/struct.Client.html" target="_blank" rel="noopener">reqwest::Client</a> i <a href="https://docs.rs/sqlx/latest/sqlx/struct.Pool.html" target="_blank" rel="noopener">sqlx::Pool</a>.</p>`],
      ],
    },
  });
})();
