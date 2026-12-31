// Error context and source chain: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const TOP = "dnevni izveštaj", MISSING = "No such file or directory (os error 2)";
  const pathOf = (shop) => `promet/${shop}.txt`;
  /** Jedna prodavnica: { value } ili { kind, what, cause }, kao u src/chain.rs. */
  const look = (disk, shop) => {
    const t = disk[shop], path = pathOf(shop);
    if (t == null) return { kind: "read", what: `čitam ${path}`, cause: MISSING };
    if (/^\d+$/.test(t)) return { value: Number(t) };
    return { kind: "parse", what: `broj u ${path}`, cause: t === "" ? "cannot parse integer from empty string" : "invalid digit found in string" };
  };
  /** Prođe kao report: dobre prodavnice do prve greške, i sama greška ako je ima. */
  const run = ({ shops, disk }) => {
    const good = [];
    for (const shop of shops) { const r = look(disk, shop); if (r.kind) return { good, bad: { shop, ...r } }; good.push({ shop, value: r.value }); }
    return { good, bad: null };
  };
  const sum = (good) => good.reduce((s, g) => s + g.value, 0);

  // ---------- zajednički crtež ----------
  // Levo su pozivi jedan ispod drugog, a u istom redu desno greška kakva izlazi iz tog poziva.
  const ROW = (i) => 38 + i * 64, CALL = (i) => ({ x: 12, y: ROW(i), w: 122, h: 42 }), ERR = (i) => ({ x: 146, y: ROW(i), w: 606, h: 42 });
  /** `errs[i]` je tekst greške u redu i, `links` broj strelica source (odozdo), `print` spisak [tekst, stanje]. */
  const board = (f) => {
    const m = [label("h1", 12, 24, "pozivi"), label("h2", 146, 24, "greška koja izlazi iz poziva")];
    const names = ["report", "load", f.last ?? "read"];
    names.forEach((n, i) => m.push(...box(`c${i}`, CALL(i), n, { lines: [f.notes[i]], state: f.at === i ? (f.errs?.[i] ? "compare" : "active") : "idle" })));
    [0, 1].forEach((i) => m.push(mark.link(`d${i}`, 73, ROW(i) + 44, 73, ROW(i + 1) - 3, { arrow: true, state: f.errs ? "idle" : "active" })));
    (f.errs ?? []).forEach((t, i) => { if (t) m.push(mark.cell(f.moving ? "e" : `e${i}`, ERR(i).x, ERR(i).y, ERR(i).w, ERR(i).h, t, { size: 12, state: f.read === i ? "active" : f.at === i ? "compare" : "seen" })); });
    [0, 1].forEach((i) => { if (f.links?.[i]) m.push(mark.link(`s${i}`, 440, ROW(i) + 44, 440, ROW(i + 1) - 3, { arrow: true, state: f.read === i + 1 ? "active" : "idle" }), mark.text(`sn${i}`, 456, ROW(i) + 57, "source()", { size: 12 })); });
    if (f.print) {
      m.push(label("h3", 12, 236, "ispis"));
      f.print.forEach(([t, s], i) => m.push(mark.cell(`o${i}`, 12, 246 + i * 34, 740, 28, t, { size: 12, state: s })));
    }
    return m;
  };
  /** Zajednički početak: poziv i dobre prodavnice. */
  const opening = (input, first, line) => {
    const { good, bad } = run(input), f = [];
    f.push({ at: 0, notes: [`fajlova: ${input.shops.length}`, "-", "-"], hl: [first], say: `<code>report</code> treba da sabere promet za prodavnice: ${code(input.shops.join(", "))}.` });
    good.forEach((g, i) => f.push({ at: 2, notes: [`zbir: ${sum(good.slice(0, i))}`, `${i + 1}/${input.shops.length} ${g.shop}`, `"${input.disk[g.shop]}"`], hl: [line], say: `Fajl ${code(pathOf(g.shop))} postoji i u njemu piše ${code(input.disk[g.shop])}.${i ? "" : " Do sada je sve u redu."}` }));
    return { good, bad, f, base: bad && { last: bad.kind, notes: [`zbir: ${sum(good)}`, `${good.length + 1}/${input.shops.length} ${bad.shop}`, bad.kind === "read" ? "nema fajla" : `"${input.disk[bad.shop]}"`] } };
  };
  const fine = (f, good, hl) => { const t = `ukupno: ${sum(good)}`; f.push({ at: 0, notes: [`zbir: ${sum(good)}`, "gotovo", "gotovo"], print: [[t, "found"]], answer: t, hl, say: `Svi fajlovi su ispravni, i zbir je ${code(sum(good))}. Ovakva proba ne govori ništa o tome kako izgleda greška.` }); return f; };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Poruka je tačna, a ne kaže ništa", height: 334,
    lead: "Noću se iz fajlova sabira promet svih prodavnica. Ujutru u dnevniku piše da nešto nije uspelo. Onaj ko čita dnevnik nije pisao program i nema ga pred sobom.",
    article: [
      ["Šta se tačno traži", `
        <p>Polje „prodavnice“ kaže koje se fajlove čitaju, redom. Polje „disk“ kaže šta u njima piše: <code>centar=1200</code> znači da u fajlu <code>promet/centar.txt</code> stoji 1200. Prodavnica koje nema na disku nema ni fajl.</p>
        <p>Ako sve uspe, rezultat je zbir. Ako ne uspe, staje se na prvoj grešci, i ispis mora da odgovori na tri pitanja: <b>koji posao</b> nije urađen, <b>nad čim</b> se zapelo i <b>šta</b> je tačno pošlo naopako.</p>`],
      ["Zašto sistem ne kaže ime fajla", `
        <p>Operativni sistem vrati broj 2, a biblioteka ga prevede u <code>No such file or directory (os error 2)</code>. Ime fajla znaš ti, jer si ga ti i prosledio; greška ga ne nosi. Test <code>real_file_system_says_the_same</code> to pokazuje i sa pravim <code>std::fs::read_to_string</code>.</p>`],
      ["Šta se ovde pretpostavlja", `
        <p>Da greška putuje kroz <code>?</code>, i da <code>From</code> usput pretvara tip, objašnjeno je na strani <a href="../question_mark/index.html">Question mark instead of unwrap</a>. Kako pozivalac po vrsti greške bira reakciju, na strani <a href="../error_enum/index.html">Error enum instead of String errors</a>. Ovde je tema samo <b>objašnjenje za čoveka</b>.</p>`],
    ],
    frames(input) {
      const { good, bad } = run(input), f = [];
      f.push({ upto: 0, say: `Prodavnica ima: ${code(input.shops.length)}. Za svaku se čita jedan fajl i sabira broj iz njega.` });
      good.forEach((g, i) => f.push({ upto: i + 1, say: `${code(pathOf(g.shop))}: ${code(g.value)}.` }));
      if (!bad) { f.push({ upto: good.length, ok: true, message: `ukupno: ${sum(good)}`, answer: `ukupno: ${sum(good)}`, say: `Zbir je ${code(sum(good))}. Izaberi primer sa greškom da vidiš šta bi ujutru pisalo u dnevniku.` }); return f; }
      const all = good.length + 1, want = `${TOP}: ${bad.what}: ${bad.cause}`;
      f.push({ upto: all, say: bad.kind === "read" ? `Fajla ${code(pathOf(bad.shop))} nema. Ovde se to vidi, jer gledamo disk.` : `U fajlu ${code(pathOf(bad.shop))} ne stoji broj, nego ${code(`"${input.disk[bad.shop]}"`)}. Ovde se to vidi, jer gledamo disk.` });
      f.push({ upto: all, message: bad.cause, blind: true, say: `A ovo stiže u dnevnik. Rečenica je tačna, ali može da se odnosi na <b>bilo koju</b> prodavnicu, i na bilo koji drugi fajl u programu.` });
      f.push({ upto: all, message: bad.cause, knows: true, say: `Podaci nisu bili nepoznati. Svaka funkcija je u tom trenutku držala svoj deo odgovora, i nijedna ga nije zapisala.` });
      f.push({ upto: all, message: bad.cause, knows: true, want, answer: want, say: `Ovako treba da glasi: posao, mesto, uzrok, i <b>svaki deo tačno jednom</b>. Pitanje je ko ga sastavlja, a da niko ne mora da zna sve.` });
      return f;
    },
    draw(f, input) {
      const m = [label("h1", 16, 26, "prodavnica"), label("h2", 146, 26, "fajl"), label("h3", 366, 26, "sadržaj")];
      input.shops.forEach((s, i) => {
        const y = 38 + i * 40, r = look(input.disk, s), seen = i < f.upto, st = f.blind ? "compare" : !seen ? "idle" : r.kind ? "compare" : "seen";
        m.push(mark.cell(`s${i}`, 16, y, 110, 32, s, { size: 14, state: st }), mark.cell(`f${i}`, 146, y, 200, 32, pathOf(s), { size: 13, state: st }), mark.cell(`v${i}`, 366, y, 110, 32, f.blind ? "?" : !seen ? "" : input.disk[s] == null ? "nema ga" : input.disk[s] || "prazno", { size: 14, state: st }));
      });
      if (f.knows) m.push(label("h4", 506, 26, "ko je šta znao"), ...["report: koji posao", "load: koji fajl", "read, parse: uzrok"].map((t, i) => mark.cell(`k${i}`, 506, 38 + i * 40, 238, 32, t, { size: 13, state: f.want ? "found" : "active" })));
      if (f.message) m.push(label("h5", 16, 220, "u dnevniku piše"), mark.cell("msg", 16, 230, 728, 34, f.message, { size: 13, state: f.ok ? "found" : "compare" }));
      if (f.want) m.push(label("h6", 16, 284, "a treba da piše"), mark.cell("want", 16, 294, 728, 34, f.want, { size: 12, state: "found" }));
      return m;
    },
  };

  // ---------- 1. gola greška ----------
  const bare = {
    id: "gola", tab: "1. Samo upitnik", name: "Samo upitnik", file: "bare", title: "Greška putuje, a ništa ne pokupi usput", height: 350,
    lead: "Svaka funkcija stavi <code>?</code> i pusti grešku dalje. Ništa nije prećutano i program ne pada. Do vrha ipak stigne samo ono što je znalo dno.",
    pro: "Najkraće moguće; dovoljno kad pozivalac već zna nad čim se radilo", con: "Iz ispisa se ne vidi ni koji fajl, ni koji posao",
    article: [
      ["Zašto izgleda ispravno", `
        <p>Prošlo je sve što se obično traži: nema <code>unwrap</code>, <code>Result</code> je u potpisu, greška stiže do vrha. Dok program piše i pušta ista osoba, i u njemu je jedan fajl, poruka je i dovoljna.</p>`],
      ["Šta je tačno izgubljeno", `
        <p><code>?</code> radi <code>From::from</code>, a <code>Box&lt;dyn Error&gt;</code> prima svaku grešku ne pitajući odakle je. U tom trenutku je <code>shop</code> lokalna promenljiva u <code>load</code>. Funkcija se završi, promenljiva nestane, i sa njom i jedini zapis o tome nad čim se radilo.</p>`],
      ["Kada je ovo dobro", `
        <ul><li>Mala pomoćna funkcija čiji pozivalac ima sve podatke, kao <code>fn read(path)</code>: on je prosledio putanju, pa može i da je doda.</li>
        <li>Biblioteka koja prosto vraća <code>io::Error</code>. Tako radi i <code>std::fs</code>; opis dodaje onaj ko je zove.</li></ul>`],
      ["Zamka sa main", `
        <p>Kad <code>main</code> vrati <code>Err</code>, ispiše se <code>Debug</code>, a ne <code>Display</code>. Za isti slučaj na ovom računaru piše <code>Error: Os { code: 2, kind: NotFound, message: "No such file or directory" }</code>. Ni tu nema imena fajla, samo je rečenica teža za čitanje.</p>`],
    ],
    frames(input) {
      const { good, bad, f, base } = opening(input, "pub fn report(shops: &[&str], read: Read) -> Result<u32, Box<dyn Error>> {", "Ok(text.trim().parse()?)");
      if (!bad) return fine(f, good, ["Ok(total)"]);
      const line = bad.kind === "read" ? 'let text = read(&format!("promet/{shop}.txt"))?;' : "Ok(text.trim().parse()?)", b = { ...base, moving: true };
      f.push({ ...b, at: 2, errs: [null, null, bad.cause], hl: [line], say: `Za ${code(bad.shop)} ${code(bad.kind)} vraća grešku. U njoj je samo uzrok; o fajlu ne kaže ništa.` });
      f.push({ ...b, at: 1, errs: [null, bad.cause, null], hl: [line], say: `Upitnik u <code>load</code> je preda dalje, nepromenjenu. A <code>load</code> je upravo držao ime ${code(bad.shop)}.` });
      f.push({ ...b, at: 0, errs: [bad.cause, null, null], hl: ["total += load(shop, read)?;"], say: `Isto i u <code>report</code>. Tri funkcije, tri upitnika, a greška je ista kao na dnu.` });
      f.push({ ...b, at: 0, errs: [bad.cause, null, null], print: [[bad.cause, "compare"]], answer: bad.cause, hl: ["pub fn report(shops: &[&str], read: Read) -> Result<u32, Box<dyn Error>> {"], say: `Ispisano je sve što je stiglo. Ko ovo pročita, zna <b>šta</b> se desilo, ali mora da pogađa <b>gde</b>.` });
      return f;
    },
    draw: board,
  };

  // ---------- 2. uzrok na dva mesta ----------
  const doubled = {
    id: "dvaput", tab: "2. Uzrok na dva mesta", name: "Uzrok i u Display i u source", file: "doubled", title: "Svaki sloj ponovi sve ispod sebe", height: 350,
    lead: "Greška se omota u <code>Context</code>: šta se radilo i zbog čega nije uspelo. Uzrok ide u rečenicu, da se vidi, i u <code>source</code>, jer tako piše u dokumentaciji. Svako za sebe je dobro.",
    pro: "I običan {} kaže sve, pa nije potreban poseban ispis", con: "Ko prođe kroz lanac, dobije svaki uzrok onoliko puta koliko je duboko",
    article: [
      ["Šta je popravljeno", `
        <p>Sada svaka funkcija doda ono što samo ona zna: <code>load</code> ime fajla, <code>report</code> posao. Ispis samog vrha sa <code>{}</code> je tačno ona rečenica koja se tražila.</p>`],
      ["Gde nastaje ponavljanje", `
        <p><code>Display</code> spoljne greške pozove <code>Display</code> unutrašnje, a ona svoje. Jedan <code>{}</code> na vrhu zato već ispiše ceo lanac. Kad zatim neko prođe i kroz <code>source</code>, svaki sloj ponovo ispiše sve ispod sebe.</p>
        <p>Za tri sloja uzrok sa dna piše tri puta. Za pet slojeva bi pisao pet puta. Zato se ovo u probi sa jednim omotačem čini kao sitnica, a u dnevniku velikog programa kao zid teksta.</p>`],
      ["Pravilo iz dokumentacije", `
        <p>Dokumentacija za <code>std::error::Error</code> kaže: uzrok ili vraća <code>source()</code>, ili ga ispiše <code>Display</code>, <b>ali ne oboje</b>. Razlog je upravo ovo: ko ispisuje, mora da zna da li lanac treba da prođe ili ne.</p>`],
      ["Dve ispravne polovine", `
        <ul><li><b>Uzrok samo u rečenici</b>, bez <code>source</code>. Ispis je jednostavan, ali program više ne može da pita koja je vrsta greške na dnu.</li>
        <li><b>Uzrok samo u <code>source</code>.</b> Treće rešenje. Ispis traži petlju, ali se ništa ne gubi.</li></ul>`],
    ],
    frames(input) {
      const { good, bad, f, base } = opening(input, "pub fn report(shops: &[&str], read: Read) -> Result<u32, Context> {", "let sum = text.trim().parse::<u32>();");
      if (!bad) return fine(f, good, ["Ok(total)"]);
      const e2 = bad.cause, e1 = `${bad.what}: ${e2}`, e0 = `${TOP}: ${e1}`, line = bad.kind === "read" ? 'let text = read(&file).map_err(|e| wrap(format!("čitam {file}"), e))?;' : 'sum.map_err(|e| wrap(format!("broj u {file}"), e))';
      f.push({ ...base, at: 2, errs: [null, null, e2], hl: [line], say: `Za ${code(bad.shop)} ${code(bad.kind)} vraća grešku, kao i malopre bez imena fajla.` });
      f.push({ ...base, at: 1, errs: [null, e1, e2], links: [false, true], hl: ['write!(f, "{}: {}", self.what, self.cause)'], say: `<code>load</code> je omota i doda ${code(bad.what)}. Rečenica novog sloja sadrži i celu rečenicu starog.` });
      f.push({ ...base, at: 0, errs: [e0, e1, e2], links: [true, true], hl: ['total += sum.map_err(|e| wrap("dnevni izveštaj".to_string(), e))?;'], say: `<code>report</code> doda posao. U gornjem redu je već sve što nam treba, i tu bi trebalo stati.` });
      f.push({ ...base, at: 0, read: 0, errs: [e0, e1, e2], links: [true, true], print: [[e0, "found"]], hl: ["let mut line = error.to_string();"], say: `Ali onaj ko ispisuje ne zna kako je greška napravljena. Ispiše vrh, i to je za sada dobro.` });
      f.push({ ...base, at: 0, read: 1, errs: [e0, e1, e2], links: [true, true], print: [[e0, "seen"], [`: ${e1}`, "compare"]], hl: ["Some(self.cause.as_ref())"], say: `Zatim pita <code>source()</code>, i dobije sledeći sloj. Njegova rečenica je u prvom redu već bila.` });
      f.push({ ...base, at: 0, read: 2, errs: [e0, e1, e2], links: [true, true], print: [[e0, "seen"], [`: ${e1}`, "compare"], [`: ${e2}`, "compare"]], answer: `${e0}: ${e1}: ${e2}`, hl: ['line += &format!(": {cause}");'], say: `I dno još jednom. Uzrok piše <b>tri puta</b>, a sve u jednom redu dnevnika. Nijedan sloj sam nije pogrešan; pogrešno je što svi rade isto.` });
      return f;
    },
    draw: board,
  };

  // ---------- 3. lanac ----------
  const chain = {
    id: "lanac", tab: "3. Lanac kroz source", name: "Opis po sloju i source", file: "chain", title: "Svaki sloj kaže svoje, a lanac ih poveže", height: 350, best: true,
    lead: "<code>Display</code> govori samo za svoj sloj. Uzrok daje <code>source()</code>. Ceo ispis sastavlja jedna funkcija, na jednom mestu, tamo gde se greška i ispisuje.",
    pro: "Svaki podatak tačno jednom, a uzrok na dnu ostaje prava greška sa svojom vrstom", con: "Običan {} pokaže samo vrh, pa ispis mora da prođe kroz lanac",
    article: [
      ["Ideja", `
        <p>Greška postaje spisak: na vrhu posao, ispod njega korak, na dnu uzrok. Svaki sloj zna samo za onaj odmah ispod. Zato može da se ubaci ili izbaci sloj, a da se nijedna druga rečenica ne menja.</p>`],
      ["Kratak zapis kroz trait", `
        <p><code>WithContext</code> dodaje metodu <code>context</code> svakom <code>Result</code>-u čija greška ume da postane <code>Box&lt;dyn Error&gt;</code>. Zahvaljujući tome opis stoji odmah iza poziva koji opisuje, a <code>?</code> ostaje na kraju. Sam obrazac je na strani <a href="../extension_trait/index.html">Extension trait for foreign types</a>.</p>
        <p>Opis je zatvorenje, a ne gotov tekst: <code>format!</code> se izvrši samo kad greške ima. Test <code>description_is_lazy</code> to proverava opisom koji bi izazvao paniku.</p>`],
      ["Kako se piše dobar opis", `
        <ul><li><b>Šta si pokušao, a ne da nije uspelo.</b> „čitam promet/novi.txt“, a ne „greška pri čitanju“. Da nije uspelo, zna se već iz toga što se ispisuje.</li>
        <li><b>Sa podatkom.</b> Ime fajla, broj reda, adresa. Opis bez podatka uglavnom ponavlja ono što se vidi iz uzroka.</li>
        <li><b>Bez onoga što zna sloj iznad.</b> <code>load</code> ne pominje izveštaj, jer ne zna ko ga zove.</li>
        <li><b>Kratko, bez tačke na kraju.</b> Tako preporučuje i dokumentacija za <code>Error</code>, jer se rečenice spajaju dvotačkom.</li></ul>`],
      ["Šta ostaje programu", `
        <p>Dno lanca je i dalje <code>io::Error</code>. Test <code>root_cause_is_still_typed</code> prođe kroz <code>source</code>, spusti se <code>downcast_ref</code>-om i dobije <code>ErrorKind::NotFound</code>. Ako po tome treba da se <i>odlučuje</i>, a ne samo ispisuje, bolji je enum.</p>`],
      ["Zamke", `
        <ul><li><b><code>println!("{error}")</code> na vrhu.</b> Ispiše samo „dnevni izveštaj“, što je manje korisno od gole greške. Ko uvede lanac, mora da promeni i ispis.</li>
        <li><b>Opis na svakom upitniku.</b> Dva sloja koja kažu isto različitim rečima su isto ponavljanje, samo ručno.</li>
        <li><b><code>Report</code> iz standardne biblioteke</b> radi ovaj ispis, ali još nije stabilan (E0658 na verziji 1.91). Zato je <code>explain</code> napisan ručno.</li></ul>`],
    ],
    frames(input) {
      const { good, bad, f, base } = opening(input, "pub fn report(shops: &[&str], read: Read) -> Result<u32, Context> {", 'text.trim().parse().context(|| format!("broj u {file}"))');
      if (!bad) return fine(f, good, ["Ok(total)"]);
      const errs = [TOP, bad.what, bad.cause], line = bad.kind === "read" ? 'let text = read(&file).context(|| format!("čitam {file}"))?;' : 'text.trim().parse().context(|| format!("broj u {file}"))';
      f.push({ ...base, at: 2, errs: [null, null, errs[2]], hl: [line], say: `Za ${code(bad.shop)} ${code(bad.kind)} vraća istu grešku kao i u prethodnim rešenjima.` });
      f.push({ ...base, at: 1, errs: [null, errs[1], errs[2]], links: [false, true], hl: [line], say: `<code>context</code> doda samo ono što <code>load</code> zna: ${code(bad.what)}. Uzrok se ne prepisuje, nego se na njega pokazuje.` });
      f.push({ ...base, at: 0, errs, links: [true, true], hl: ['total += load(shop, read).context(|| "dnevni izveštaj".into())?;'], say: `<code>report</code> doda posao. Tri kratke rečenice, i nijedna ne ponavlja drugu.` });
      f.push({ ...base, at: 0, read: 0, errs, links: [true, true], print: [[errs[0], "active"]], hl: ["let mut line = error.to_string();"], say: `Ispis kreće od vrha. Da se ovde stane, pisalo bi samo ${code(TOP)}, zato se ide dalje.` });
      f.push({ ...base, at: 0, read: 1, errs, links: [true, true], print: [[`${errs[0]}: ${errs[1]}`, "active"]], hl: ["Some(self.cause.as_ref())"], say: `<code>source()</code> vodi do sledećeg sloja, i njegova rečenica se dopiše iza dvotačke.` });
      const full = errs.join(": ");
      f.push({ ...base, at: 0, read: 2, errs, links: [true, true], print: [[full, "found"]], answer: full, hl: ['line += &format!(": {cause}");'], say: `Dno nema svoj <code>source</code>, pa je kraj. Posao, mesto i uzrok, svako jednom, a niko nije morao da zna sve.` });
      return f;
    },
    draw: board,
  };

  const compare = {
    verdictTitle: "Izabrano: opis po sloju i source",
    verdict: () => `<p>Samo upitnik daje tačnu poruku iz koje se ne vidi mesto. Uzrok na dva mesta daje sve, ali onoliko puta koliko ima slojeva. Treće rešenje svaki podatak ispiše jednom, i uzrok ostavlja kao pravu grešku.</p>
      <ul><li><b>Gde izabrano gubi:</b> traži svoj tip, trait i funkciju za ispis pre prvog korisnog reda. I ko zaboravi na lanac, pa ispiše samo <code>{error}</code>, dobije <b>manje</b> nego bez ikakvog opisa. U alatu od jednog ekrana dovoljno je <code>map_err(|e| format!("čitam {file}: {e}"))</code>.</li>
      <li><b>Kad opis nije dovoljan:</b> ako pozivalac treba da <i>odluči</i> šta dalje, a ne da ispiše, napravi <a href="../error_enum/index.html">enum</a>. Opis i enum idu i zajedno.</li>
      <li><b>Brzina nije merena.</b> Opis se sastavlja samo kad greške ima.</li></ul>`,
    article: [
      ["Ista greška, dva načina ispisa", `
        <table><thead><tr><th>kako se ispisuje</th><th>samo upitnik</th><th>uzrok dvaput</th><th>lanac</th></tr></thead><tbody>
        <tr><td><code>{error}</code></td><td>uzrok</td><td>posao, mesto, uzrok</td><td>samo posao</td></tr>
        <tr><td><code>explain(&amp;error)</code></td><td>uzrok</td><td>uzrok tri puta</td><td>posao, mesto, uzrok</td></tr></tbody></table>
        <p>Nijedna kolona nije dobra u oba reda. Zato pravilo mora da važi za ceo program: <b>rečenica za svoj sloj, i ispis kroz lanac</b>.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>samo upitnik</th><th>uzrok dvaput</th><th>lanac</th></tr></thead><tbody>
        <tr><td>dodaj u poruku i datum izveštaja</td><td>nema gde</td><td>opis u <code>report</code></td><td>opis u <code>report</code></td></tr>
        <tr><td>nov sloj između</td><td>jedan <code>?</code></td><td>uzrok se ponovi još jednom</td><td>jedan opis</td></tr>
        <tr><td>korisniku samo prva rečenica</td><td>ne može</td><td>vrh već sadrži sve</td><td><code>{error}</code></td></tr>
        <tr><td>drugačije ako fajla nema</td><td><code>downcast_ref</code></td><td>kroz <code>source</code></td><td>kroz <code>source</code></td></tr>
        <tr><td>svaki uzrok u svom redu</td><td>jedan je</td><td>u svakom redu i svi ispod njega</td><td>izmena u <code>explain</code></td></tr></tbody></table>`],
      ["Gotovi paketi", `
        <ul><li><b><code>anyhow</code></b>, za programe. Ima <code>.context("...")</code> i <code>.with_context(|| ...)</code>. Po dokumentaciji <code>{}</code> ispisuje samo vrh, <code>{:#}</code> ceo lanac u jednom redu, a <code>{:?}</code>, koji se dobije i kad <code>main</code> vrati grešku, vrh i spisak pod naslovom <code>Caused by:</code>.</li>
        <li><b><code>thiserror</code></b>, za biblioteke. Od oznaka iznad varijanti pravi <code>Display</code> i <code>source</code>. Polje sa imenom <code>source</code>, ili sa oznakom <code>#[source]</code> ili <code>#[from]</code>, vraća se iz <code>source()</code>. Zato takvo polje ne treba pisati i u <code>#[error("...")]</code>.</li></ul>
        <p>Navedeno je iz njihove dokumentacije; na ovoj stranici nisu korišćeni.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Opis zalepljen u <code>String</code>.</b> Ispis je dobar, ali vrsta greške nestaje. To je prvo rešenje na strani <a href="../error_enum/index.html">Error enum instead of String errors</a>.</li>
        <li><b>Zapis steka poziva</b> (<i>backtrace</i>). Kaže kroz koje je funkcije greška prošla, ali ne i nad kojim fajlom. Dopunjava opis, ne zamenjuje ga.</li>
        <li><b>Sve greške odjednom.</b> Ovde se staje na prvoj. Kako se skupljaju sve, piše na strani <a href="../collect_result/index.html">Collect into Result</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const L = (i) => ({ x: 16, y: 30 + i * 74, w: 290, h: 50 }), READERS = [["korisnik", "samo vrh", [0]], ["dnevnik", "ceo lanac", [0, 1, 2]], ["program", "dno: ErrorKind", [2]]];
  const readers = {
    label: "Tri čitaoca istog lanca", height: 246,
    frames: () => [
      { on: null, say: "Lanac ima tri sloja. Svaki je zaseban podatak, pa svako može da uzme onoliko koliko mu treba." },
      { on: 0, say: "<b>Korisniku</b> na ekranu ide samo vrh: <code>{error}</code>. Putanja na serveru ga se ne tiče." },
      { on: 1, say: "<b>U dnevnik</b> ide sve. Ko traži kvar, treba mu i mesto i uzrok." },
      { on: 2, say: "<b>Program</b> gleda dno: <code>downcast_ref::&lt;io::Error&gt;()</code>, pa <code>kind()</code>. Da je uzrok samo prepisan u rečenicu, ovoga ne bi bilo." },
    ],
    draw(f) {
      const hot = f.on == null ? [] : READERS[f.on][2], m = [];
      ["dnevni izveštaj", "čitam promet/novi.txt", "io::Error, NotFound"].forEach((t, i) => m.push(mark.cell(`n${i}`, L(i).x, L(i).y, L(i).w, L(i).h, t, { size: 14, state: hot.includes(i) ? "found" : "idle" })));
      [0, 1].forEach((i) => m.push(...wire(`s${i}`, L(i), L(i + 1), { state: "idle" }), mark.text(`sn${i}`, 176, L(i).y + 66, "source()", { size: 12 })));
      READERS.forEach(([name, what, rows], r) => {
        const b = { x: 560, y: 30 + r * 74, w: 180, h: 50 };
        m.push(...box(`r${r}`, b, name, { lines: [what], state: f.on === r ? "active" : "idle" }));
        if (f.on === r) rows.forEach((i) => m.push(...wire(`w${i}`, L(i), b, { state: "active" })));
      });
      return m;
    },
  };
  const LOG = ["load: čitam promet/novi.txt: No such file...", "report: dnevni izveštaj: čitam promet/novi...", "main: dnevni izveštaj: čitam promet/novi..."];
  const onlyTop = {
    label: "Ko sme da upiše grešku u dnevnik", height: 236,
    frames: () => [
      { at: 0, logs: [0], say: "Greška nastane u <code>load</code>. Iz opreza je odmah upiše u dnevnik, pa je vrati dalje." },
      { at: 1, logs: [0, 1], say: "<code>report</code> radi isto: upiše i vrati. Nijedna funkcija ne zna da je ona pre nje već pisala." },
      { at: 2, logs: [0, 1, 2], say: "Upiše je i <code>main</code>. Jedan fajl nedostaje, a dnevnik izgleda kao da su bile <b>tri</b> greške." },
      { at: 2, logs: [2], good: true, say: "Pravilo: <b>ili dodaj opis i vrati, ili upiši i završi</b>. Ko grešku vraća, taj je ne ispisuje. U dnevniku ostaje jedan red, i u njemu je sve." },
    ],
    draw(f) {
      const m = [label("l1", 16, 24, "ko je drži"), label("l2", 250, 24, "dnevnik")];
      ["load", "report", "main"].forEach((n, i) => {
        const b = { x: 16, y: 170 - i * 66, w: 150, h: 44 };
        m.push(...box(`c${i}`, b, n, { lines: [f.good ? (i < 2 ? "opiše i vrati" : "upiše") : i <= f.at ? (i < 2 ? "upiše i vrati" : "upiše") : "-"], state: i === f.at ? "active" : i < f.at ? "seen" : "idle" }));
        if (i) m.push(mark.link(`u${i}`, 91, b.y + 63, 91, b.y + 47, { arrow: true, state: i <= f.at ? "compare" : "idle" }));
        if (f.logs.includes(i)) m.push(mark.cell(`g${i}`, 250, b.y + 6, 490, 32, LOG[i], { size: 13, state: f.good ? "found" : "compare" }), mark.link(`w${i}`, 169, b.y + 22, 246, b.y + 22, { arrow: true, state: "active" }));
      });
      return m;
    },
  };

  LC.start({
    title: "Error context and source chain", group: "Error handling", home: "rust_patterns/index.html", strict: true,
    summary: "Svaki sloj doda šta je radio, a source povezuje do uzroka: ispis kaže i koji fajl, i svaki podatak samo jednom.",
    input: {
      fields: [{ id: "shops", label: "prodavnice", size: 26 }, { id: "disk", label: "disk", size: 34 }],
      presets: [
        { label: "Nema fajla", values: { shops: "centar, novi, sever", disk: "centar=1200, sever=800" } },
        { label: "Slovo O umesto nule", values: { shops: "centar, sever", disk: "centar=1200, sever=8O0" } },
        { label: "Prazan fajl", values: { shops: "sever, jug", disk: "sever=640, jug=" } },
        { label: "Sve u redu", values: { shops: "centar, sever, jug", disk: "centar=1200, sever=800, jug=450" } },
        { label: "Greška odmah", values: { shops: "obala", disk: "" } },
      ],
      parse({ shops, disk }) {
        const list = shops.split(/[\s,]+/).filter(Boolean), out = {};
        if (!list.length || list.length > 4) throw new Error("Navedi od jedne do četiri prodavnice.");
        const bad = list.find((s) => !/^[a-z]{1,6}$/.test(s));
        if (bad) throw new Error(`„${bad}“: ime prodavnice ima 1 do 6 malih slova, bez kvačica.`);
        for (const part of disk.split(",").map((t) => t.trim()).filter(Boolean)) {
          const [, name, text] = part.match(/^([a-z]{1,6})=([0-9A-Za-z]{0,6})$/) ?? [];
          if (!name) throw new Error(`„${part}“ nije oblika centar=1200 (sadržaj ima najviše 6 slova ili cifara).`);
          out[name] = text;
        }
        return { shops: list, disk: out };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)], names = ["centar", "novi", "sever", "jug", "obala"], disk = {};
        for (const n of names) if (rnd() < 0.8) disk[n] = pick(["0", "12", "800", "999999", "007", "8O0", "x", ""]);
        return { shops: Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => pick(names)), disk };
      },
      // Gola greška sme da kaže samo uzrok, a drugo rešenje zaista ponavlja: broj pojavljivanja uzroka je provera.
      valid({ shops, disk }, answer, scene) {
        const stop = shops.findIndex((s) => !/^[0-9]+$/.test(disk[s] ?? "x"));
        if (stop < 0) return answer === `ukupno: ${shops.reduce((t, s) => t + +disk[s], 0)}`;
        const text = disk[shops[stop]], cause = text === undefined ? "os error 2" : text ? "invalid digit" : "empty string";
        const count = (t) => answer.split(t).length - 1, file = count(`promet/${shops[stop]}.txt`);
        const [causes, files, jobs] = { gola: [1, 0, 0], dvaput: [3, 2, 1] }[scene.id] ?? [1, 1, 1];
        return count(cause) === causes && file === files && count("dnevni izveštaj") === jobs;
      },
    },
    scenes: [task, bare, doubled, chain],
    compare,
    deep: {
      title: "Error context and source chain, dublje",
      figures: { "Struktura": readers, "Rešenje": onlyTop },
      article: [
        ["Problem", `
          <p>Funkcija na dnu zna uzrok, a ne zna zašto je pozvana. Funkcija na vrhu zna posao, a ne zna šta je puklo. Greška koja putuje između njih nosi samo ono što joj je dato na početku. Ako joj niko ništa ne doda, na vrh stigne rečenica koja bi mogla da se odnosi na bilo šta.</p>`],
        ["Rešenje", `
          <p>Svaki sloj koji zna nešto novo doda jednu rečenicu i vrati grešku dalje. Rečenice se ne lepe u tekst, nego se povezuju kroz <code>source</code>, pa se o izgledu ispisa odlučuje tek na vrhu. Tamo se, i samo tamo, greška i upisuje.</p>`],
        ["Analogija", `
          <p>Uput kod lekara. Svako dopiše svoj red: ko je poslao, zbog čega, šta je našao. Poslednji u nizu čita sve redom. Kad bi svako prepisao i sve prethodne redove, posle trećeg lekara uput niko ne bi čitao. A kad niko ne bi dopisao ništa, na kraju bi stajalo samo „boli“.</p>`],
        ["Struktura", `
          <ul><li><b>Uzrok</b>: tuđa greška sa dna, <code>io::Error</code> ili <code>ParseIntError</code>, nepromenjena.</li>
          <li><b>Omotač</b>: <code>Context</code>, jedna rečenica i <code>Box&lt;dyn Error&gt;</code>. <code>Display</code> ispisuje samo rečenicu, a <code>source</code> vraća uzrok.</li>
          <li><b>Metoda za dodavanje</b>: <code>WithContext::context</code>, da opis stane u isti red sa pozivom.</li>
          <li><b>Ispis</b>: <code>explain</code>, jedina funkcija koja zna za ceo lanac.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Isti posao se radi nad mnogo stvari: fajlova, redova, zahteva. Uzrok bez imena tada ne vredi mnogo.</li>
          <li>Greška prolazi kroz bar dva sloja pre nego što se ispiše.</li>
          <li>Dnevnik čita neko ko nije pisao program.</li></ul>
          <p>Ne primenjuje se tamo gde sloj nema šta da doda. Opis „greška u load“ je gori od nikakvog: duži je, a ne kaže ništa novo.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Kod svakog <code>?</code> se pitaj: šta ja znam, a onaj ispod mene ne zna? Ako ništa, ostavi samo <code>?</code>.</li>
          <li>Napiši to kao radnju sa podatkom: „čitam promet/novi.txt“.</li>
          <li>U <code>Display</code> samo ta rečenica. Uzrok u <code>source</code>.</li>
          <li>Na vrhu ispiši ceo lanac. Potraži stare <code>{error}</code> i <code>{e}</code> i zameni ih.</li>
          <li>Napiši test koji uporedi <b>ceo</b> ispis sa očekivanim. Ponavljanje se vidi samo tako.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> ispis je dovoljan da se nađe mesto, bez ponovnog pokretanja programa.</li>
          <li><b>Za:</b> uzrok zadržava svoj tip, pa <code>ErrorKind</code> može da se pita i posle dva omotača.</li>
          <li><b>Protiv:</b> <code>downcast_ref</code> na samom vrhu više ne nalazi <code>io::Error</code>, jer je tamo sada <code>Context</code>. Mora da se prođe kroz lanac.</li>
          <li><b>Protiv:</b> dogovor „uzrok na jednom mestu“ kompajler ne proverava. Čuva ga samo test.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../question_mark/index.html"><b>Question mark instead of unwrap</b></a>: kako greška uopšte stigne do vrha.</li>
          <li><a href="../error_enum/index.html"><b>Error enum instead of String errors</b></a>: kad po grešci odlučuje program.</li>
          <li><a href="../extension_trait/index.html"><b>Extension trait for foreign types</b></a>: kako <code>Result</code> dobije novu metodu.</li>
          <li><a href="../collect_result/index.html"><b>Collect into Result</b></a>: prva greška ili sve greške iz niza.</li><li><a href="../redacted_debug/index.html"><b>Redacted Debug for secrets</b></a>: šta ne sme da uđe u poruku greške.</li><li><a href="../../memory/box_dyn_error/index.html"><b>Box&lt;dyn Error&gt;</b></a>: koliko blokova traži greška, i zašto ih prolaz kroz funkcije ne dodaje.</li><li><a href="../from_errors/index.html"><b>From for errors instead of map_err</b></a>: <code>map_err</code> koji bira varijantu, umesto da dodaje opis.</li><li><a href="../error_kind/index.html"><b>Opaque error with kind()</b></a>: <code>source()</code> je za dnevnik, a za odluku pozivaoca služi vrsta koju biblioteka obećava.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/error/trait.Error.html" target="_blank" rel="noopener">std::error::Error</a>, <a href="https://doc.rust-lang.org/std/error/trait.Error.html#method.source" target="_blank" rel="noopener">Error::source</a>, <a href="https://docs.rs/anyhow/latest/anyhow/struct.Error.html" target="_blank" rel="noopener">anyhow::Error</a> i <a href="https://docs.rs/thiserror/latest/thiserror/" target="_blank" rel="noopener">thiserror</a>.</p>`],
      ],
    },
  });
})();
