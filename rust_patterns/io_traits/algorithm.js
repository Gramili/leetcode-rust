// Read and Write instead of File: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 320;

  /** Redovi izveštaja: tekst, zbir do tada, i na kom bajtu red počinje (svaki se završava novim redom). */
  const linesOf = ({ items }) => {
    let total = 0, from = 0;
    return items.map((item) => { total += Number(item.split(" ")[1]); const text = `${item} -> ${total}`, row = { item, total, text, from }; from += text.length + 1; return row; });
  };
  const sizeOf = (input) => linesOf(input).reduce((n, r) => n + r.text.length + 1, 0);
  const totalOf = (input) => linesOf(input).at(-1).total;
  const written = (input) => Math.min(input.room, sizeOf(input));
  const fits = (input) => sizeOf(input) <= input.room;
  const answerOf = (input, ok) => `${ok ? `Ok(${totalOf(input)})` : "Err"}; na disku ${written(input)} od ${sizeOf(input)} bajtova`;

  const X = { in: 16, fn: 168, mid: 346, disk: 552 }, rowY = (i) => 40 + i * 38;
  /**
   * Četiri stupca: ulaz, funkcija, izlaz u memoriji i disk. `mid` je broj redova u srednjem stupcu,
   * a `flushed` kaže da su prešli na disk, koliko ih je stalo. Red koji nije stao ceo se vidi odsečen.
   */
  const board = (f, input) => {
    const rows = linesOf(input), m = [label("l1", X.in, 26, f.inName ?? "ulaz: fajl"), label("l2", X.fn, 26, "funkcija"), label("l3", X.mid, 26, f.midName ?? "u memoriji"), label("l4", X.disk, 26, f.diskName ?? "disk")];
    rows.forEach((r, i) => m.push(mark.cell(`i${i}`, X.in, rowY(i), 110, 30, r.item, { size: 13, state: i === f.at ? "active" : f.all ? "compare" : i < f.done ? "seen" : "idle" })));
    m.push(...box("fn", { x: X.fn, y: 40, w: 146, h: 68 }, "report", { lines: [`zbir: ${f.done ? rows[f.done - 1].total : 0}`], state: f.over ? "seen" : f.at != null ? "active" : "idle" }));
    if (f.need) f.need.forEach((t, k) => m.push(mark.cell(`nd${k}`, X.fn, 128 + k * 38, 146, 30, t, { size: 12, state: "found" })));
    rows.slice(0, f.done).forEach((r, i) => {
      if (!f.flushed) { m.push(mark.cell(`o${i}`, X.mid, rowY(i), 180, 30, r.text, { size: 13, state: f.test ? "found" : i === f.at ? "active" : "seen" })); return; }
      const got = Math.max(0, Math.min(r.text.length + 1, input.room - r.from)), whole = got === r.text.length + 1;
      m.push(mark.cell(`o${i}`, X.disk, rowY(i), 180, 30, whole ? r.text : r.text.slice(0, got), { size: 13, state: whole ? "found" : got ? "compare" : "ghost" }));
    });
    if (!f.test) m.push(mark.text("room", X.disk, 252, `mesta: ${input.room} bajtova`, { size: 13 }));
    if (f.flushed) m.push(mark.text("wr", X.disk, 276, `upisano: ${written(input)} od ${sizeOf(input)}`, { size: 13, cls: "strong" }));
    if (f.out) m.push(...box("res", { x: X.in, y: 242, w: 510, h: 58 }, f.out[0], { lines: [f.out[1]], size: 16, state: f.out[2] }));
    return m;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Izveštaj koji ne stane na disk", height: H,
    lead: "Iz spiska stavki treba napraviti izveštaj sa zbirom posle svake, i upisati ga. Računanje je lako. Teže je znati da li je izveštaj zaista stigao na disk, i to proveriti u testu.",
    article: [
      ["Šta se tačno traži", `
        <p>Ulaz su redovi oblika <code>hleb 120</code>. Izlaz je isti red sa zbirom do tada, <code>hleb 120 -&gt; 120</code>, a funkcija na kraju vraća ukupan zbir. Ako bilo šta usput ne uspe, vraća se greška, a ne zbir.</p>
        <p>Uz stavke se zadaje i koliko mesta ima na disku, u bajtovima. Tako je „pun disk“ deo ulaza, kao i sve drugo, i može da se ponovi koliko god puta treba.</p>`],
      ["Zašto baš pun disk", `
        <p>To je kvar koji svako zaboravi da proveri, jer ga nije lako napraviti. Na računaru na kom se piše kod ima mesta, test prolazi, a na serveru jednog dana ostane pola izveštaja i poruka da je sve u redu.</p>`],
      ["Šta funkcija od fajla uopšte koristi", `
        <p>Fajl ume mnogo toga: da skoči na neko mesto, promeni dužinu, kaže kada je menjan i ko sme da ga otvori. Ovoj funkciji trebaju samo dve stvari: <b>daj sledeći red</b> i <b>primi ove bajtove</b>. Sve ostalo u potpisu je zahtev koji pozivalac mora da ispuni bez razloga.</p>`],
    ],
    frames(input) {
      const rows = linesOf(input), n = rows.length, f = [], ok = fits(input);
      f.push({ done: 0, say: `Stavki ima ${code(n)}, a na disku je slobodno ${code(input.room)} bajtova.` });
      rows.forEach((r, i) => f.push({ done: i + 1, at: i, say: i ? `Zbir raste na ${code(r.total)}.` : `Prvi red izveštaja je stavka i zbir do tada: ${code(r.text)}.` }));
      f.push({ done: n, over: true, flushed: true, say: ok ? `Ceo izveštaj je ${code(sizeOf(input))} bajtova, zajedno sa znakom za kraj svakog reda. Stao je.` : `Izveštaj je dug ${code(sizeOf(input))} bajtova, a mesta ima za ${code(input.room)}. Ostatak nema gde da ode.` });
      f.push({ done: n, over: true, flushed: true, out: ok ? [`Ok(${totalOf(input)})`, "zbir, i ceo izveštaj je na disku", "found"] : ["Err: nema mesta", "nepotpun izveštaj ne sme da prođe kao uspeh", "found"], say: ok ? `Tada, i samo tada, sme da se vrati ${code(`Ok(${totalOf(input)})`)}.` : `Zbir je izračunat, ali posao nije urađen. Jedini pošten odgovor je greška.` });
      f.push({ done: n, over: true, flushed: true, need: ["daj sledeći red", "primi bajtove"], out: ok ? [`Ok(${totalOf(input)})`, "zbir, i ceo izveštaj je na disku", "found"] : ["Err: nema mesta", "nepotpun izveštaj ne sme da prođe kao uspeh", "found"], answer: answerOf(input, ok), say: `Od ulaza i izlaza funkciji trebaju samo <b>dve radnje</b>. Ako u potpisu piše samo to, na mesto diska može da stane i nešto što se ponaša kao pun disk.` });
      return f;
    },
    draw: board,
  };

  // ---------- 1. putanje ----------
  const byPath = {
    id: "putanje", tab: "1. Putanje", name: "Putanje", file: "by_path", title: "Funkcija sama otvara fajlove", height: H,
    time: "O(n)", space: "O(1)",
    lead: "Potpis prima dve putanje, a sve ostalo je unutra: otvaranje, bafer, čitanje i pisanje. Najkraće za poziv, i jedina verzija koja će javiti uspeh i kad na disku nema ničega.",
    pro: "Najkraći poziv; pozivalac ne mora da zna za bafer", con: "Radi samo sa fajlovima; kvar diska se u testu jedva može napraviti, pa greška ostane skrivena",
    article: [
      ["Zašto se ovako piše", `
        <p>Zahtev glasi „pročitaj fajl i napravi fajl“, pa to i piše u potpisu. Za mali alat u komandnoj liniji ovo je sasvim razumno.</p>`],
      ["Gde nestane greška", `
        <p><code>BufWriter</code> skuplja male upise u memoriji i šalje ih u komadu. Zato <code>writeln!</code> uspe i kad je disk pun: do diska još ništa nije ni stiglo. Kratak izveštaj ceo ostane u baferu do kraja funkcije.</p>
        <p>Bafer se prazni kad <code>output</code> nestane, dakle <b>posle</b> <code>Ok(total)</code>. Dokumentacija je izričita: pri nestajanju će pokušati da isprazni bafer, ali se greške tom prilikom zanemaruju. Zašto <code>drop</code> ne može da ih vrati, piše na stranici <a href="../raii_guard/index.html">RAII guard</a>.</p>`],
      ["Kako bi izgledao test", `
        <p>Za ispravan rad treba napraviti privremeni fajl sa stavkama, smisliti ime koje ne koristi drugi test, pozvati funkciju, pročitati drugi fajl i oba obrisati. To radi test <code>path_version_needs_real_files</code>, i vidi se koliko je duži od ostalih.</p>
        <p>Za pun disk na Linuxu postoji poseban fajl <code>/dev/full</code> koji odbija svaki upis. Isti test ga koristi, i ova funkcija mu vrati <code>Ok(695)</code>. Za „pukne posle četrdesetog bajta“ takvog fajla nema.</p>`],
      ["Popravka je jedan red", `
        <p><code>output.flush()?;</code> pre <code>Ok(total)</code>. Greška dakle nije u tome što funkcija prima putanje. Ali zbog putanja je niko nije <i>video</i>, a ista greška može da se vrati sledećom izmenom.</p>`],
      ["Šta još ne može", `
        <p>Čitanje sa standardnog ulaza, upis u odgovor na mrežni zahtev, sažet fajl, spisak koji je već u memoriji. Za svako od toga bi trebala druga funkcija, ili privremeni fajl između.</p>`],
    ],
    frames(input) {
      const rows = linesOf(input), n = rows.length, ok = fits(input), f = [], mid = "bafer";
      f.push({ done: 0, midName: mid, hl: ["pub fn report(input: &str, output: &str) -> io::Result<u64> {"], say: `Potpis traži dve putanje. Šta je na njima, i da li se otvara, saznaje se tek unutra.` });
      f.push({ done: 0, at: -1, midName: mid, hl: ["let mut output = BufWriter::new(File::create(output)?);"], say: `Između funkcije i diska stoji bafer: upisi se skupljaju u memoriji, da se disk ne bi pozivao za svaki red.` });
      rows.forEach((r, i) => f.push({ done: i + 1, at: i, midName: mid, hl: ['writeln!(output, "{line} -> {total}")?;'], say: i ? `Zbir je ${code(r.total)}, red ide u bafer. Disk i dalje nije dobio ništa.` : `Red ${code(r.text)} je „upisan“, i upitnik nema šta da prijavi. A stigao je samo do bafera.` }));
      f.push({ done: n, midName: mid, over: true, out: [`Ok(${totalOf(input)})`, "vrednost je već izabrana", "seen"], hl: ["Ok(total)"], say: `Funkcija bira odgovor ${code(`Ok(${totalOf(input)})`)}. U tom trenutku je ceo izveštaj još u memoriji.` });
      f.push({ done: n, midName: mid, over: true, flushed: true, out: [`Ok(${totalOf(input)})`, "vrednost je već izabrana", "seen"], hl: ["Ok(total)"], say: ok ? `Tek sada ${code("output")} nestaje i bafer se prazni. Mesta ima, pa sve stigne.` : `Tek sada ${code("output")} nestaje i bafer se prazni. Stane ${code(written(input))} bajtova, a ${code("drop")} grešku nema kome da vrati.` });
      f.push({ done: n, midName: mid, over: true, flushed: true, out: [`Ok(${totalOf(input)})`, ok ? "ovog puta je tačno" : "pozivalac misli da je izveštaj ceo", ok ? "found" : "compare"], answer: answerOf(input, true), hl: ["pub fn report(input: &str, output: &str) -> io::Result<u64> {"], say: ok ? `Sve je u redu. Da fali ${code("flush")}, ne vidi se ni iz ishoda ni iz testa. Probaj sa manje mesta na disku.` : `Pozivalac dobija ${code(`Ok(${totalOf(input)})`)} i može mirno da obriše polazne podatke. <b>Greška je progutana</b>, a na računaru sa slobodnim diskom to nijedan test ne pokaže.` });
      return f;
    },
    draw: board,
  };

  // ---------- 2. tekst ----------
  const byText = {
    id: "tekst", tab: "2. Ceo tekst", name: "Ceo tekst u memoriji", file: "by_text", title: "Tekst uđe, tekst izađe", height: H,
    time: "O(n)", space: "O(n)",
    lead: "Fajlovi izlaze iz funkcije. Ona dobija gotov tekst i vraća gotov tekst, a čitanje i pisanje su posao pozivaoca. Test je jedan red, ali i ulaz i izlaz moraju celi da stanu u memoriju.",
    pro: "Najprostiji potpis i najprostiji test; u funkciji nema nijedne greške diska", con: "Ceo ulaz i ceo izlaz su u memoriji, i ništa ne izlazi dok se sve ne pročita",
    article: [
      ["Zašto je ovo često dovoljno", `
        <p>Podešavanja, mali spiskovi, poruke: sve što sigurno staje u memoriju može ovako. Funkcija je čista, jer za isti tekst uvek daje isti odgovor, i ne zna da diskovi postoje. Test glasi <code>assert_eq!(report("hleb 120")?, …)</code>.</p>`],
      ["Šta biva sa greškom", `
        <p>Upis sada radi pozivalac, sa <code>std::fs::write(putanja, tekst)?</code>. Tu nema bafera koji bi grešku zadržao, pa ona stigne odmah. Mesto na kome se piše i mesto na kome se obrađuje kvar su isto mesto.</p>`],
      ["Gde prestaje da važi", `
        <ul><li><b>Veličina.</b> Dnevnik od nekoliko gigabajta mora ceo u memoriju pre prvog reda, i još jednom kao izveštaj.</li>
        <li><b>Tok bez kraja.</b> Sa standardnog ulaza ili mreže podaci mogu da stižu satima. Funkcija koja čeka ceo tekst nikad ne počne.</li>
        <li><b>Loš red na početku.</b> Otkrije se tek kad je sve pročitano.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Greška je <code>ParseIntError</code>, jer ništa drugo ovde ne može da pođe naopako. To je prednost: potpis nabraja tačno ono što se može desiti. Kod trećeg rešenja ista greška mora da se spakuje u <code>io::Error</code>.</p>`],
    ],
    frames(input) {
      const rows = linesOf(input), n = rows.length, ok = fits(input), f = [], mid = "out: String", size = rows.reduce((s, r) => s + r.item.length + 1, 0);
      f.push({ done: 0, inName: "text: &str", midName: mid, hl: ["pub fn report(text: &str) -> Result<(u64, String), ParseIntError> {"], say: `Nema ni putanje ni fajla. Potpis kaže da jedino loš broj može da pođe naopako.` });
      f.push({ done: 0, all: true, inName: "text: &str", midName: mid, hl: ["for line in text.lines() {"], say: `Pre poziva je <b>ceo</b> ulaz morao da se učita: ${code(size)} bajtova. Ovde sitnica, a za veliki dnevnik je to cela memorija.` });
      rows.forEach((r, i) => f.push({ done: i + 1, at: i, inName: "text: &str", midName: mid, hl: ['out += &format!("{line} -> {total}\\n");'], say: i ? `Zbir ${code(r.total)}, i izveštaj u memoriji je duži za jedan red.` : `Red ${code(r.text)} se dopisuje na kraj teksta koji raste u memoriji.` }));
      f.push({ done: n, over: true, inName: "text: &str", midName: mid, out: [`Ok((${totalOf(input)}, out))`, "zbir i ceo tekst, kod pozivaoca", "seen"], hl: ["Ok((total, out))"], say: `Funkcija je gotova i disk nije ni pomenula. Pozivalac u rukama ima zbir i izveštaj.` });
      f.push({ done: n, over: true, flushed: true, inName: "text: &str", midName: mid, out: ok ? [`Ok(${totalOf(input)})`, "fs::write je uspeo", "found"] : ["Err: nema mesta", "javio fs::write, kod pozivaoca", "found"], answer: answerOf(input, ok), hl: ["pub fn report(text: &str) -> Result<(u64, String), ParseIntError> {"], say: ok ? `Pozivalac sam piše na disk i sam vidi da je uspelo. U testu taj korak prosto izostane.` : `Pozivalac sam piše na disk, stane ${code(written(input))} bajtova i <b>greška stigne odmah</b>. Ishod je ispravan; cena je ceo tekst u memoriji, dvaput.` });
      return f;
    },
    draw: board,
  };

  // ---------- 3. trait-ovi ----------
  const byTraits = {
    id: "traitovi", tab: "3. BufRead i Write", name: "impl BufRead i impl Write", file: "by_traits", title: "Potpis traži samo dve radnje", height: H, best: true,
    time: "O(n)", space: "O(1)",
    lead: "Funkcija prima bilo šta što ume da da redove i bilo šta što prima bajtove. Radi red po red kao prva, testira se u memoriji kao druga, a pun disk može da se odglumi.",
    pro: "Isti kod za fajl, mrežu, standardni ulaz i test; kvar diska je običan ulaz testa", con: "Pozivalac mora sam da napravi bafere; svaka greška, i loš broj, postaje io::Error",
    article: [
      ["Ideja", `
        <p>Standardna biblioteka već ima imena za dve radnje iz zadatka: <code>BufRead</code> je „daj sledeći red“, a <code>Write</code> je „primi bajtove“. Fajl, veza i standardni izlaz ih već imaju, a imaju ih i <code>&amp;[u8]</code> i <code>Vec&lt;u8&gt;</code>. Ništa se ne mora praviti za test.</p>`],
      ["Zašto BufRead, a ne Read", `
        <p><code>Read</code> daje bajtove u komadima koje izvor izabere, bez obzira na redove. <code>lines()</code> traži nekoga ko pamti ostatak komada do sledećeg reda, a to je <code>BufRead</code>. Test <code>slow_source_gives_the_same</code> čita iz izvora koji daje po tri bajta, i izveštaj je isti. Šta se zbiva sa ostatkom, piše na stranici <a href="../../concepts/citanje-u-delovima.html">Chunked reading</a>.</p>
        <p>Goli <code>File</code> zato ne prolazi:</p>
        <pre><code>error[E0277]: the trait bound \`File: BufRead\` is not satisfied
  report(input, Vec::new())
         ^^^^^ the trait \`BufRead\` is not implemented for \`File\`</code></pre>
        <p>Rešenje je <code>BufReader::new(file)</code>, na mestu poziva.</p>`],
      ["Ko prazni bafer", `
        <p>Funkcija ne zna da li iza <code>impl Write</code> stoji bafer. Zato pre <code>Ok</code> zove <code>flush()?</code>: za <code>Vec</code> to ne radi ništa, a za <code>BufWriter</code> je to jedino mesto na kome greška može da se vidi. Test <code>every_disk_size</code> prolazi svaku veličinu diska od 0 do 59 bajtova: greška stiže tačno onda kad ne stane sve.</p>`],
      ["Predaja ili pozajmica", `
        <p><code>impl Write</code> uzima vrednost. Ko hoće posle da pročita svoj <code>Vec</code>, daje <code>&amp;mut out</code>: i <code>&amp;mut W</code> je <code>Write</code> čim je <code>W</code>. Zato potpis ne mora da piše <code>&amp;mut impl Write</code>; takav bi odbio poziv sa <code>stdout()</code> i <code>Vec::new()</code> bez <code>&amp;mut</code> ispred. Nacrtano je u tabu „Dublje“.</p>`],
      ["Zamke", `
        <ul><li><b><code>write</code> sme da upiše samo deo.</b> Vraća koliko je primio. Zato <code>write_all</code> ili <code>writeln!</code>; clippy zaboravljen broj javlja kao grešku, <code>unused_io_amount</code>.</li>
        <li><b><code>flush</code> nije potvrda od samog diska.</b> Bajtovi su predati operativnom sistemu. Ako izveštaj mora da preživi nestanak struje, onaj ko drži <code>File</code> zove još i <code>sync_all()</code>.</li>
        <li><b>Bez bafera je svaki red poseban upis.</b> Ko prosledi goli <code>File</code>, dobije tačan izveštaj uz mnogo sitnih poziva sistemu. Potpis to ne može da spreči, pa neka piše u opisu funkcije.</li>
        <li><b><code>Vec&lt;u8&gt;</code> nikad ne odbije upis.</b> Test samo sa njim ne bi otkrio da <code>flush</code> fali. Treba i onaj sa ograničenim mestom.</li></ul>`],
      ["Složenost", `
        <p>U memoriji je jedan red i bafer stalne veličine, ma koliki bio ulaz. Za svaki par tipova prevodilac pravi posebnu verziju funkcije, pa poziv ne ide kroz tabelu metoda.</p>`],
    ],
    frames(input) {
      const rows = linesOf(input), n = rows.length, ok = fits(input), f = [], sig = "pub fn report(input: impl BufRead, mut out: impl Write) -> io::Result<u64> {";
      const at = { inName: "impl BufRead", midName: "impl Write: bafer" };
      f.push({ ...at, done: 0, hl: [sig], say: `U potpisu nema ni fajla ni diska. Pozivalac je ovog puta dao fajl iza ${code("BufReader")}-a i disk iza ${code("BufWriter")}-a.` });
      rows.forEach((r, i) => f.push({ ...at, done: i + 1, at: i, hl: [i ? "total += price(&line)?;" : 'writeln!(out, "{line} -> {total}")?;'], say: i ? `Sledeći red, zbir ${code(r.total)}. U svakom trenutku se obrađuje samo jedan.` : `Red se pročita, sabere i preda dalje. Funkcija ne zna da je stigao samo do bafera, i to joj nije važno.` }));
      f.push({ ...at, done: n, flushed: true, hl: ["out.flush()?;"], out: ok ? ["Ok(())", "flush je uspeo", "seen"] : ["Err: nema mesta", "flush, usred funkcije", "compare"], say: ok ? `${code("flush")} traži da sve zaista ode. Stiglo je svih ${code(sizeOf(input))} bajtova.` : `${code("flush")} traži da sve zaista ode. Stane ${code(written(input))} bajtova, i greška se javlja <b>dok funkcija još traje</b>, pa upitnik ima kome da je vrati.` });
      f.push({ ...at, done: n, over: true, flushed: true, hl: [ok ? "Ok(total)" : "out.flush()?;"], out: ok ? [`Ok(${totalOf(input)})`, "primljeni su svi bajtovi", "found"] : ["Err: nema mesta", "pozivalac zna da izveštaj nije ceo", "found"], say: ok ? `Tek posle toga ide ${code(`Ok(${totalOf(input)})`)}, i sada zaista znači da je primljen ceo izveštaj, do poslednjeg bajta.` : `Do ${code("Ok(total)")} se i ne stigne. Pozivalac zadrži polazne podatke i pokuša ponovo.` });
      f.push({ done: n, over: true, test: true, inName: "&[u8]", midName: "Vec<u8>", diskName: "disk se ne dira", hl: [sig], out: [`Ok(${totalOf(input)})`, "isti kod, u testu", "found"], answer: answerOf(input, ok), say: `Ista funkcija u testu: čita iz niza bajtova, piše u ${code("Vec")}. Tip sa ograničenim mestom je još desetak redova, i upravo on je odglumio pun disk iz ove animacije.` });
      return f;
    },
    draw: board,
  };

  // ---------- poređenje ----------
  const compare = {
    verdictTitle: "Izabrano: impl BufRead i impl Write",
    verdict: () => `<p>Prva verzija javlja uspeh i kad izveštaj nije ceo, i to se ne vidi dok se disk ne napuni. Druga je ispravna i najjednostavnija, ali sve drži u memoriji. Treća zadrži ono dobro iz obe: radi red po red, a u testu ne dodiruje disk.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad ulaz sigurno staje u memoriju, <code>fn(&amp;str) -&gt; String</code> je kraće, bez <code>io::Error</code> i bez priče o baferima. Za podešavanja i kratke poruke uzmi to.</li>
      <li><b>I gde još:</b> poziv je duži. Umesto dve putanje pišu se <code>BufReader::new(File::open(a)?)</code> i <code>BufWriter::new(File::create(b)?)</code>. Ako se to ponavlja, napravi tanku funkciju sa putanjama koja samo zove ovu.</li>
      <li><b>Šta ne rešava:</b> polovina izveštaja ostaje na disku i kad greška stigne. Za „ili ceo ili nikakav“ piše se u privremeni fajl koji se na kraju preimenuje.</li>
      <li><b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Isti posao, četiri mesta", `
        <table><thead><tr><th>odakle i kuda</th><th>putanje</th><th>ceo tekst</th><th>BufRead i Write</th></tr></thead><tbody>
        <tr><td>fajl u fajl</td><td>radi</td><td>radi, sve u memoriji</td><td>radi</td></tr>
        <tr><td>standardni ulaz i izlaz</td><td>ne može</td><td>tek kad se ulaz završi</td><td><code>stdin().lock()</code>, <code>stdout()</code></td></tr>
        <tr><td>test bez diska</td><td>ne može</td><td>radi</td><td><code>&amp;[u8]</code>, <code>Vec&lt;u8&gt;</code></td></tr>
        <tr><td>pun disk</td><td>vraća <code>Ok</code></td><td>greška kod pozivaoca</td><td>greška iz funkcije</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>putanje</th><th>ceo tekst</th><th>BufRead i Write</th></tr></thead><tbody>
        <tr><td>izveštaj ide kao odgovor na mrežni zahtev</td><td>privremeni fajl između</td><td>pošalji vraćeni tekst</td><td>predaj vezu</td></tr>
        <tr><td>ulaz je sažet</td><td>grananje u funkciji</td><td>raspakuj ceo pre poziva</td><td>predaj čitač koji raspakuje</td></tr>
        <tr><td>ulaz od deset gigabajta</td><td>ništa</td><td>ne staje u memoriju</td><td>ništa</td></tr>
        <tr><td>preskoči loš red i broj ih</td><td>izmena petlje</td><td>izmena petlje</td><td>izmena petlje</td></tr>
        <tr><td>proveri šta biva kad veza pukne na pola</td><td>ne može</td><td>pukne kod pozivaoca</td><td>izvor koji vraća grešku, kao u testu <code>source_that_breaks</code></td></tr></tbody></table>`],
      ["Iz standardne biblioteke i paketa", `
        <ul><li><code>std::io::copy(&amp;mut reader, &amp;mut writer)</code> prepisuje bilo šta u bilo šta, i čita samo preko <code>Read</code> i <code>Write</code>.</li>
        <li><code>serde_json::to_writer(writer, &amp;value)</code> traži <code>W: io::Write</code>, pa isti poziv piše JSON u fajl, u vezu i u <code>Vec</code>.</li>
        <li><code>BufWriter&lt;W&gt;</code> i sam prima bilo koji <code>W: Write</code> i sam je <code>Write</code>; to je obrazac <a href="../../patterns/decorator/index.html">Decorator</a>.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>&amp;mut dyn Write</code>.</b> Isti potpis bez generičkog koda: jedna prevedena verzija, uz poziv kroz tabelu metoda. Dobar kad se izlaz bira dok program radi. Isti <code>report</code> ga već prima, što proverava doktest. Razlike su na stranici <a href="../dispatch/index.html">Enum, dyn or generics for dispatch</a>.</li>
        <li><b>Iterator redova.</b> <code>impl Iterator&lt;Item = String&gt;</code> za ulaz radi kad funkciju ne zanima kako je red nastao, ali greška pri čitanju tada mora da uđe u <code>Item</code>.</li>
        <li><b>Sopstveni trait za skladište.</b> Kad program ne misli u bajtovima nego u porudžbinama, granica treba da stoji više; vidi <a href="../../architecture/hexagonal/index.html">Hexagonal architecture</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const PAIRS = [["File", "File"], ["stdin", "stdout"], ["&[u8]", "Vec<u8>"], ["veza koja pukne", "Disk { room }"]];
  const roles = {
    label: "Ko sve može da stane sa obe strane", height: 268,
    frames: () => [
      { on: -1, say: "U sredini je funkcija. Od leve strane traži redove, od desne da primi bajtove. Imena tipova sa krajeva ne pominje." },
      { on: 0, say: "U programu: fajl sa obe strane, iza <code>BufReader</code> i <code>BufWriter</code>." },
      { on: 1, say: "U komandnoj liniji: standardni ulaz i izlaz. Funkcija se ne menja, menja se samo poziv." },
      { on: 2, say: "U testu: niz bajtova i <code>Vec</code>. Nema fajlova koje treba imenovati i brisati." },
      { on: 3, say: "U testu za kvar: izvor koji vrati grešku i odredište sa ograničenim mestom. Oba su nekoliko redova koda, a kvar je svaki put isti." },
    ],
    draw(f) {
      const L = { x: 204, y: 110, w: 90, h: 44 }, C = { x: 330, y: 100, w: 100, h: 64 }, E = { x: 466, y: 110, w: 90, h: 44 };
      const m = [...box("l", L, "BufRead", { state: f.on < 0 ? "active" : "seen" }), ...box("c", C, "report", { lines: ["dve radnje"], state: "active" }), ...box("e", E, "Write", { state: f.on < 0 ? "active" : "seen" }), ...wire("w1", L, C, { state: "active" }), ...wire("w2", C, E, { state: "active" })];
      PAIRS.forEach(([a, b], i) => {
        const y = 16 + i * 64, on = f.on === i, st = on ? (i === 3 ? "compare" : "found") : "idle";
        m.push(...box(`a${i}`, { x: 14, y, w: 142, h: 42 }, a, { state: st, size: 13 }), ...box(`b${i}`, { x: 604, y, w: 142, h: 42 }, b, { state: st, size: 13 }),
          mark.link(`x${i}`, 158, y + 21, 201, 120 + i * 8, { arrow: true, state: on ? "active" : "ghost" }), mark.link(`y${i}`, 559, 120 + i * 8, 601, y + 21, { arrow: true, state: on ? "active" : "ghost" }));
      });
      return m;
    },
  };
  const lending = {
    label: "report(input, out) ili report(input, &mut out)", height: 214,
    frames: () => [
      { who: 0, text: "prazan", call: "", say: "Pozivalac ima <code>let mut out = Vec::new()</code> i posle poziva želi da pročita šta je upisano." },
      { who: 1, text: "hleb 120 -> 120", call: "report(input, out)", say: "Sa <code>report(input, out)</code> vektor <b>prelazi</b> u funkciju. Upis uspe, ali pozivalac više nema svoj <code>out</code>." },
      { who: 2, text: "nestao", call: "out.len()", say: "Funkcija se završi i vektor nestane sa njom. <code>out.len()</code> se ne prevodi: E0382, <i>borrow of moved value: <code>out</code></i>." },
      { who: 3, text: "hleb 120 -> 120", call: "report(input, &mut out)", say: "Sa <code>&amp;mut out</code> funkcija dobija pozajmicu. I ona je <code>Write</code>, pa se potpis ne menja, a vektor ostaje kod pozivaoca." },
    ],
    draw(f) {
      const A = { x: 20, y: 40, w: 300, h: 140 }, B = { x: 440, y: 40, w: 300, h: 140 }, inside = f.who === 1 || f.who === 2, x = inside ? 490 : 70;
      const m = [mark.cell("a", A.x, A.y, A.w, A.h, "", { state: inside ? "idle" : "seen" }), mark.cell("b", B.x, B.y, B.w, B.h, "", { state: inside ? "seen" : "idle" }),
        mark.text("an", 36, 64, "pozivalac", { size: 14, cls: "strong" }), mark.text("bn", 456, 64, "report", { size: 14, cls: "strong" }),
        ...box("v", { x, y: 82, w: 200, h: 58 }, "Vec<u8>", { lines: [f.text], state: f.who === 2 ? "ghost" : f.who === 3 ? "found" : "active" })];
      if (f.who === 1) m.push(mark.link("mv", 324, 110, 436, 110, { arrow: true, state: "compare" }));
      if (f.who === 2) m.push(mark.text("no", 36, 114, "out: više ne važi", { size: 14 }));
      if (f.who === 3) m.push(mark.link("rf", 436, 110, 274, 110, { arrow: true, state: "found" }), mark.text("rn", 456, 114, "output: &mut Vec<u8>", { size: 14 }));
      if (f.call) m.push(mark.text("cl", 20, 206, f.call, { size: 15, cls: "strong" }));
      return m;
    },
  };

  LC.start({
    title: "Read and Write instead of File", group: "Traits and dispatch", home: "rust_patterns/index.html", strict: true,
    summary: "Funkcija traži samo da čita redove i piše bajtove, pa se ista obrada testira bez diska, a pun disk je običan ulaz testa.",
    input: {
      fields: [{ id: "items", label: "stavke", size: 34 }, { id: "room", label: "mesta na disku (bajtova)", size: 4 }],
      presets: [
        { label: "Fali sedam bajtova", values: { items: "hleb 120, mleko 95, sir 480", room: "40" } },
        { label: "Mesta ima", values: { items: "hleb 120, mleko 95, sir 480", room: "200" } },
        { label: "Disk je već pun", values: { items: "hleb 120, mleko 95", room: "0" } },
        { label: "Fali samo poslednji znak", values: { items: "hleb 120, mleko 95, sir 480", room: "46" } },
        { label: "Pet stavki, malo mesta", values: { items: "hleb 120, mleko 95, sir 480, riba 990, so 45", room: "60" } },
      ],
      parse({ items, room }) {
        const list = items.split(",").map((t) => t.trim().replace(/\s+/g, " ")).filter(Boolean);
        if (!list.length) throw new Error("Treba bar jedna stavka, na primer: hleb 120.");
        if (list.length > 5) throw new Error("Za prikaz najviše pet stavki.");
        const bad = list.find((t) => !/^[a-z]{1,6} (0|[1-9]\d{0,2})$/.test(t));
        if (bad) throw new Error(`„${bad}“: naziv ima do šest malih slova bez kvačica, a cena je od 0 do 999.`);
        if (!/^\d{1,3}$/.test(room.trim())) throw new Error("Mesto na disku je broj od 0 do 999.");
        return { items: list, room: Number(room) };
      },
      random: (rnd) => ({ items: Array.from({ length: 1 + Math.floor(rnd() * 5) }, () => `${["hleb", "so", "jabuke", "sir"][Math.floor(rnd() * 4)]} ${Math.floor(rnd() * 1000)}`), room: Math.floor(rnd() * 110) }),
      // Putanje namerno vraćaju Ok i kad nije sve upisano: od te verzije se to i traži.
      valid({ items, room }, answer, scene) {
        let sum = 0, text = "";
        for (const t of items) { sum += +t.slice(t.indexOf(" ")); text += `${t} -> ${sum}\n`; }
        const head = scene.id === "putanje" || text.length <= room ? `Ok(${sum})` : "Err";
        return answer === `${head}; na disku ${text.slice(0, room).length} od ${text.length} bajtova`;
      },
    },
    scenes: [task, byPath, byText, byTraits],
    compare,
    deep: {
      title: "Read and Write instead of File, dublje",
      figures: { "Struktura": roles, "Kako se primenjuje": lending },
      article: [
        ["Problem", `
          <p>Funkcija koja prima putanju radi dva posla: odlučuje odakle podaci dolaze i šta se sa njima radi. Prvi je vezan za računar na kom se program izvršava, drugi nije. Dok su zajedno, ni drugi ne može da se proveri bez pravog diska, a kvarovi diska skoro nikako.</p>`],
        ["Rešenje", `
          <p>Ostavi u potpisu samo ono što obrada koristi. Pošto su čitanje redova i primanje bajtova već opisani u standardnoj biblioteci, ne treba smišljati svoj trait: dovoljno je da se <code>File</code> zameni sa <code>impl BufRead</code> i <code>impl Write</code>, a otvaranje pomeri jedan nivo više.</p>`],
        ["Analogija", `
          <p>Česma ne pita da li voda stiže iz bunara, cisterne ili gradske mreže; pita za priključak određene mere. Zato majstor može da je proba kantom vode u radionici. Da je bunar uzidan u česmu, svaka proba bi tražila kopanje.</p>`],
        ["Struktura", `
          <ul><li><b>Izvor</b>: <code>BufRead</code>. Imaju ga <code>BufReader&lt;R&gt;</code>, <code>StdinLock</code>, <code>Cursor</code> i <code>&amp;[u8]</code>.</li>
          <li><b>Odredište</b>: <code>Write</code>. Imaju ga <code>File</code>, <code>TcpStream</code>, <code>Stdout</code>, <code>Vec&lt;u8&gt;</code> i <code>BufWriter&lt;W&gt;</code>.</li>
          <li><b>Obrada</b>: <code>report</code>. Zna za oblik reda i za zbir, i ni za šta više.</li>
          <li><b>Sastavljanje</b>: obično <code>main</code>. Jedino mesto na kom piše <code>File::open</code>.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Obrada ide red po red ili komad po komad, a ulaz može da bude velik.</li>
          <li>Isti format se čita sa više mesta, ili se piše na više mesta.</li>
          <li>Važno je šta se desi kad čitanje ili pisanje pukne na pola.</li></ul>
          <p>Ne primenjuje se kad je posao baš oko fajla: preimenovanje, dozvole, zaključavanje, skok na određeno mesto. Tu ti i treba <code>File</code>, ili još trait <code>Seek</code>.</p>`],
        ["Kako se primenjuje", `
          <ol><li>U telu funkcije podvuci šta se od fajla koristi. Ako je to samo čitanje redova i pisanje, nastavi.</li>
          <li><code>File::open</code> i <code>File::create</code> premesti kod pozivaoca, zajedno sa <code>BufReader</code> i <code>BufWriter</code>.</li>
          <li>U potpis stavi <code>impl BufRead</code> i <code>impl Write</code>, bez <code>&amp;mut</code>. Pozivalac sam bira da li predaje ili pozajmljuje, kao na crtežu.</li>
          <li>Pre poslednjeg <code>Ok</code> dodaj <code>flush()?</code>.</li>
          <li>Napiši tri testa: ispravan tekst u <code>Vec</code>, odredište koje pukne na pola, i izvor koji pukne na pola.</li>
          <li>Ako poziv sa putanjama često treba, zadrži ga kao tanku funkciju koja otvara fajlove i zove ovu.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> test ne pravi fajlove, pa testovi mogu uporedo i nemaju šta da počiste.</li>
          <li><b>Za:</b> kvar na bilo kom bajtu može da se ponovi; ovde je to jedan broj.</li>
          <li><b>Za:</b> bafer bira pozivalac, koji zna da li je na drugom kraju disk ili memorija.</li>
          <li><b>Protiv:</b> pozivalac može i da zaboravi bafer, a funkcija to ne vidi.</li>
          <li><b>Protiv:</b> <code>io::Error</code> meša loš broj i loš disk. Razlikuju se po <code>kind()</code>, ili se pravi sopstveni enum kao na stranici <a href="../error_enum/index.html">Error enum instead of String errors</a>.</li>
          <li><b>Protiv:</b> u poruci o grešci više nema imena fajla, jer ga funkcija ne zna. Dodaje ga onaj ko je fajl otvorio; vidi <a href="../error_context/index.html">Error context and source chain</a>.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../flexible_params/index.html"><b>Flexible parameters</b></a>: ista misao za tekst i nizove: traži najmanje što ti je dovoljno.</li>
          <li><a href="../../architecture/hexagonal/index.html"><b>Hexagonal architecture</b></a>: ista granica na nivou celog programa. Ovde su priključci već gotovi, u <code>std::io</code>.</li>
          <li><a href="../raii_guard/index.html"><b>RAII guard instead of manual cleanup</b></a>: zašto <code>drop</code> ne može da vrati grešku.</li>
          <li><a href="../../patterns/adapter/index.html"><b>Adapter</b></a>: kad izvor nema <code>Read</code>, pa mu se napravi omotač koji ga ima.</li><li><a href="../explicit_close/index.html"><b>Explicit close instead of Drop</b></a>: ista progutana greška, kad je poslednji upis deo sopstvenog tipa.</li><li><a href="../inject_clock/index.html"><b>Inject the clock</b></a>: isti potez za vreme i slučajnost.</li><li><a href="../buffer_reuse/index.html"><b>Reuse the read buffer</b></a>: kako se iz <code>BufRead</code> čita bez novog teksta po redu.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/io/trait.BufRead.html" target="_blank" rel="noopener">std::io::BufRead</a>, <a href="https://doc.rust-lang.org/std/io/trait.Write.html" target="_blank" rel="noopener">std::io::Write</a>, <a href="https://doc.rust-lang.org/std/io/struct.BufWriter.html" target="_blank" rel="noopener">BufWriter</a> i <a href="https://doc.rust-lang.org/std/io/fn.copy.html" target="_blank" rel="noopener">std::io::copy</a>.</p>`],
      ],
    },
  });
})();
