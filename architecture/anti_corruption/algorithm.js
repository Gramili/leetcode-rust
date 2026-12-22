// Anti-corruption layer: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const STATES = { 1: "Paid", 2: "Refused", 3: "Pending" };
  const hundredths = (n) => `${Math.floor(n / 100)}.${String(n % 100).padStart(2, "0")}`;
  const truth = (p) => (p.cur === "JPY" ? `${p.amt} JPY` : `${hundredths(p.amt)} ${p.cur}`);
  const goods = (yes) => (yes ? "šalje se" : "ne šalje se");
  /** Ispravan ishod, kao u src/translated.rs. */
  const right = (p) => (STATES[p.st] ? `${truth(p)}, ${goods(p.st === 1)}` : `odbijeno, šifra ${p.st}`);
  const raw = (p) => `${p.st} ${p.amt} ${p.cur}`;

  const rowY = (i) => 40 + i * 62;
  /** Levo zapisi službe, desno dokle je koji stigao. `mid` crta ono što stoji između. */
  const table = (f, input, mid) => {
    const m = [label("l0", 16, 26, "zapis službe"), label("l2", 520, 26, "šta prodavnica uradi")];
    input.list.forEach((p, i) => {
      const on = i === f.at, done = f.out?.[i];
      m.push(mark.cell(`r${i}`, 16, rowY(i), 150, 44, raw(p), { size: 15, state: on ? "active" : i < f.at ? "seen" : "idle" }));
      if (done) m.push(...box(`o${i}`, { x: 520, y: rowY(i), w: 224, h: 44 }, done.a, { lines: [done.b], size: 14, state: done.bad ? "compare" : on ? "found" : "seen" }));
    });
    return m.concat(mid);
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Tuđi zapisi o našim porudžbinama", height: 310,
    lead: "Novac naplaćuje spoljna služba i šalje kratke zapise: šifra, iznos, valuta. Prodavnica iz njih treba da zna šta da napiše kupcu i da li da pošalje robu.",
    article: [
      ["Šta se tačno traži", `
        <p>Za svaki zapis treba iznos ispisan kako ga kupac očekuje i odluka o slanju. Roba se šalje samo kad je plaćeno. Zapis koji ne razumemo treba odbiti, a ne nagađati.</p>`],
      ["Šta piše u njihovom uputstvu", `
        <ul><li>Šifra 1 je plaćeno, 2 je odbijeno. Šifra 3, uplata na čekanju, dodata je kasnije.</li>
        <li>Iznos je u <i>najmanjoj jedinici valute</i>. Za evro je to cent. Jen nema manju jedinicu, pa je 1250 jednako 1250 jena, a ne 12,50.</li></ul>
        <p>Nijedna od tih rečenica se ne vidi u tipu: i šifra i iznos su obični brojevi. Ovakav zapis nije izmišljen radi primera; plaćanja stvarno rade sa najmanjom jedinicom, i jen je poznata zamka.</p>`],
    ],
    frames(input) {
      const { list } = input, out = [], f = [{ at: -1, out: [], say: `Stiglo je zapisa: ${code(list.length)}. Svaki ima tri podatka i nijedno objašnjenje.` }, { at: -1, out: [], rules: true, say: `Objašnjenje je u uputstvu službe. Od njega zavisi sve, a iz samih brojeva se ne vidi.` }];
      list.forEach((p, i) => {
        const known = STATES[p.st];
        out.push(known ? { a: truth(p), b: goods(p.st === 1) } : { a: "odbijeno", b: `šifra ${p.st}`, bad: true });
        f.push({ at: i, out: [...out], rules: true, say: known ? `${code(raw(p))}: ${{ 1: "plaćeno", 2: "odbijeno", 3: "još se čeka uplata" }[p.st]}, ${p.cur === "JPY" ? "a jen nema stote delove" : "a iznos je u centima"}. Dakle ${code(right(p))}.` : `Šifru ${code(p.st)} uputstvo ne pominje. Jedini pošten odgovor je: ne razumem.` });
      });
      f.push({ at: list.length, out, rules: true, done: true, answer: list.map(right).join("; "), say: `To je tačan ishod. Pitanje je koliko mesta u programu mora da zna ova pravila.` });
      if (list.length === 1) f.splice(1, 0, { at: -1, out: [], rules: false, ask: true, say: `Da li je ${code(list[0].st)} dobro ili loše? Da li je ${code(list[0].amt)} mnogo ili malo? Ne piše.` });
      return f;
    },
    draw(f, input) {
      const mid = f.ask ? [...box("q", { x: 200, y: 40, w: 284, h: 56 }, "šta znači?", { lines: ["tri broja bez objašnjenja"], state: "compare" })] : [];
      if (f.rules) ["1 plaćeno", "2 odbijeno", "3 na čekanju", "EUR: 100 je 1.00", "JPY: 100 je 100"].forEach((t, i) => mid.push(mark.cell(`u${i}`, 216, 40 + i * 48, 250, 38, t, { size: 15, state: (f.at >= 0 && input.list[f.at] && (i < 3 ? input.list[f.at].st === i + 1 : (input.list[f.at].cur === "JPY") === (i === 4))) ? "active" : "idle" })));
      return table(f, input, mid);
    },
  };

  // ---------- 1. svuda ----------
  const everywhere = {
    id: "svuda", tab: "1. Tuđe šifre svuda", name: "Tuđi zapis svuda", file: "raw_everywhere", title: "Svaka funkcija sama tumači tuđe brojeve", height: 310,
    lead: "Zapis službe se koristi onakav kakav je stigao. Svaka funkcija kojoj nešto treba pogleda <code>st</code> i <code>amt</code> i izvuče svoj zaključak.",
    pro: "Nema nijednog reda prevođenja; u probi radi odmah", con: "Znanje o tuđem zapisu je razbacano, pa se tumačenja raziđu, a nova šifra prolazi kao nešto poznato",
    article: [
      ["Dve funkcije, dva tumačenja", `
        <p><code>ships</code> kaže „šalji, osim ako je odbijeno“: <code>st != 2</code>. <code>counts</code> kaže „računaj, samo ako je plaćeno“: <code>st == 1</code>. Dok su postojale dve šifre, to je bilo isto. Kad je služba dodala treću, robu za nju šaljemo, a u prihod je ne upisujemo. Test <code>raw_functions_disagree</code> to pokazuje.</p>`],
      ["Zašto niko ne primeti", `
        <p>Nova šifra ne izazove grešku ni pri prevođenju ni u radu. <code>u8</code> prima 256 vrednosti, i za svaku od njih svaka funkcija ima neki odgovor.</p>`],
      ["Iznos", `
        <p>Deljenje sa 100 je tačno za evro, i evro je bio jedina valuta u testu. Kupac iz Japana vidi sto puta manji iznos. Obrnuta greška, sto puta veći, desi se kad neko pri slanju pomnoži sa 100.</p>`],
      ["Kada je ovo u redu", `
        <p>Skripta koja jednom prebaci podatke, ili program koji zapise samo prosleđuje dalje i ne odlučuje na osnovu njih.</p>`],
    ],
    frames(input) {
      const { list } = input, out = [], f = [{ at: -1, out: [], hl: ["pub struct Raw {"], say: `Tri funkcije, i svaka prima ${code("&Raw")}. Između službe i prodavnice ne stoji ništa.` }];
      let odd = 0;
      list.forEach((p, i) => {
        const t = `${hundredths(p.amt)} ${p.cur}`, go = p.st !== 2, badText = t !== truth(p), badGo = go !== (p.st === 1);
        f.push({ at: i, fn: 0, bad: badText, out: [...out], hl: ['format!("{}.{:02} {}", p.amt / 100, p.amt % 100, p.cur)'], say: badText ? `${code("text")} deli sa 100, kao za evro: ${code(t)}. Treba ${code(truth(p))}.` : `${code("text")} deli sa 100: ${code(t)}. Za evro je to ispravno.` });
        out.push({ a: t, b: goods(go), bad: badText || badGo });
        if (badText || badGo) odd++;
        f.push({ at: i, fn: 1, bad: badGo, out: [...out], hl: badGo ? ["p.st != 2", "p.st == 1"] : ["p.st != 2"], say: badGo ? `${code("ships")} vidi da ${code(p.st)} nije 2, pa šalje robu. ${code("counts")} vidi da nije 1, pa je ne upisuje u prihod. Dva tumačenja iste šifre.` : `${code("ships")} pita samo da li je šifra 2. ${go ? "Nije, pa se šalje." : "Jeste, pa se ne šalje."}` });
      });
      f.push({ at: list.length, out, answer: out.map((o) => `${o.a}, ${o.b}`).join("; "), hl: ["pub fn describe(p: &Raw) -> String {"], say: odd ? `Pogrešnih ishoda: ${code(odd)} od ${code(list.length)}. Nijedan nije prijavljen kao greška.` : `Svi ishodi su ispravni, jer su zapisi baš onakvi kakve je autor imao pred sobom.` });
      return f;
    },
    draw(f, input) {
      const mid = [];
      [["text", "amt / 100"], ["ships", "st != 2"], ["counts", "st == 1"]].forEach(([n, s], i) => {
        const b = { x: 270, y: 52 + i * 80, w: 150, h: 54 }, on = f.fn === i || (f.bad && f.fn === 1 && i === 2);
        mid.push(...box(`f${i}`, b, n, { lines: [s], state: on ? (f.bad ? "compare" : "active") : "idle" }));
        if (on && f.at < input.list.length) mid.push(mark.link(`w${i}`, 169, rowY(f.at) + 22, 266, b.y + 27, { arrow: true, state: f.bad ? "compare" : "active" }));
      });
      return table(f, input, mid);
    },
  };

  // ---------- 2. preimenovano ----------
  const renamed = {
    id: "imena", tab: "2. Nova imena", name: "Preimenovan zapis", file: "renamed", title: "Prevedena su imena, a značenje nije", height: 310,
    lead: "Napravljen je naš tip, sa lepim imenima, i pretvaranje na jednom mestu. Ali <code>status</code> je i dalje njihov broj.",
    pro: "Oblik zapisa se menja na jednom mestu; pravilo za jen je ispravljeno jednom za sve", con: "Šifra prolazi kroz granicu netaknuta, pa je tumači ko stigne",
    article: [
      ["Kako izgleda sloj koji ne štiti", `
        <p>Postoji <code>Payment</code>, postoji <code>From&lt;Raw&gt;</code>, sve je na svom mestu. A red <code>status: raw.st</code> je samo prepis. Ko god dalje napiše <code>p.status != 2</code>, mora da zna uputstvo tuđe službe, iako piše u prodavnici.</p>`],
      ["Kako ga prepoznati", `
        <p>Pogledaj tipove sa obe strane pretvaranja. Ako je levo <code>u8</code> i desno <code>u8</code>, a broj nešto <i>znači</i>, značenje nije prevedeno. Drugi znak: u kodu prodavnice stoji gola brojka koju niko u prodavnici nije smislio.</p>`],
      ["Zašto From, a ne TryFrom", `
        <p><code>From</code> obećava da pretvaranje uvek uspe. To je prvi znak upozorenja: tuđ zapis koji <i>uvek</i> može da se prevede znači da nepoznato negde prolazi ćutke.</p>`],
      ["Šta jeste dobijeno", `
        <p>Ako služba preimenuje polje ili pošalje drugačiji oblik, menja se samo <code>from</code>. To nije malo. Kad tuđe vrednosti znače isto što i naše, kao ime i adresa, ovo je i dovoljno.</p>`],
    ],
    frames(input) {
      const { list } = input, out = [], f = [{ at: -1, out: [], hl: ["impl From<Raw> for Payment {"], say: `Između službe i prodavnice sada stoji pretvaranje. Pogledajmo šta zaista pretvara.` }];
      let odd = 0;
      list.forEach((p, i) => {
        const go = p.st !== 2, bad = go !== (p.st === 1);
        f.push({ at: i, fn: 0, out: [...out], got: `status ${p.st}`, hl: [p.cur === "JPY" ? 'format!("{} JPY", raw.amt)' : 'format!("{}.{:02} {}", raw.amt / 100, raw.amt % 100, raw.cur)', "status: raw.st,"], say: `Iznos je preveden, ${code(truth(p))}${p.cur === "JPY" ? ", i jen je ispravan" : ""}. Šifra ${code(p.st)} je samo <b>prepisana</b>.` });
        out.push({ a: truth(p), b: goods(go), bad });
        if (bad) odd++;
        f.push({ at: i, fn: 1, bad, out: [...out], got: `status ${p.st}`, hl: ["p.status != 2"], say: bad ? `Unutra opet neko tumači tuđ broj: ${code(p.st)} nije 2, pa se roba šalje. ${STATES[p.st] ? "A uplata tek treba da stigne." : "A šta ta šifra znači, ne zna niko."}` : `${code("status != 2")} ovaj put daje ispravan odgovor.` });
      });
      f.push({ at: list.length, out, answer: out.map((o) => `${o.a}, ${o.b}`).join("; "), hl: ["pub struct Payment {"], say: odd ? `Iznosi su tačni, a pogrešno je poslatih: ${code(odd)}. Granica postoji, ali kroz nju prolazi tuđ jezik.` : `Sve je ispravno, ali samo dok stižu šifre 1 i 2.` });
      return f;
    },
    draw(f, input) {
      const A = { x: 215, y: 60, w: 260, h: 64 }, B = { x: 215, y: 196, w: 260, h: 64 };
      const mid = [...box("a", A, "From<Raw>", { lines: [f.got ?? "lepša imena"], state: f.fn === 0 ? "active" : "idle" }), ...box("b", B, "ships", { lines: ["status != 2"], state: f.fn === 1 ? (f.bad ? "compare" : "active") : "idle" }), ...wire("ab", A, B, { state: f.fn === 1 ? (f.bad ? "compare" : "active") : "idle" })];
      if (f.fn === 0) mid.push(mark.link("in", 169, rowY(f.at) + 22, 212, 92, { arrow: true, state: "active" }));
      return table(f, input, mid);
    },
  };

  // ---------- 3. prevod ----------
  const translated = {
    id: "prevod", tab: "3. Prevod na granici", name: "Prevod značenja", file: "translated", title: "Kroz granicu prolazi samo ono što razumemo", height: 310, best: true,
    lead: "<code>translate</code> je jedino mesto koje zna oba jezika. Iz njega izlaze naš <code>State</code> i naš <code>Money</code>, ili razlog zašto zapis nije prihvaćen.",
    pro: "Nova tuđa šifra se zaustavi na ulazu, sa imenom; prodavnica o njoj ne mora ništa da zna", con: "Treba napisati i održavati svoj model, i doneti odluku za svaku tuđu vrednost",
    article: [
      ["Ideja", `
        <p>Služba ima svoj jezik, prodavnica svoj. Neko mora da prevodi. Ako to rade svi pomalo, svako prevede drugačije. Zato se postavi jedan prevodilac na vratima, a unutra se govori samo naš jezik.</p>`],
      ["Zašto je pravi prevod strog", `
        <p><code>translate</code> vraća <code>Result</code>. Šifra 7 nije „nešto kao plaćeno“, nego <code>Rejected::Status(7)</code>. Greška se vidi odmah, na mestu gde je nastala, i kaže koju šifru treba dodati.</p>
        <p>U pravom programu takav zapis ne baciti, nego staviti sa strane. Kad se šifra doda, obradi se ponovo.</p>`],
      ["Naš model ne mora da liči na njihov", `
        <p><code>Money::Cents</code> i <code>Money::Yen</code> su dva različita slučaja, jer se drugačije ispisuju, pa <code>text</code> mora da odgovori na oba. Nemoguće je podeliti jene sa 100 greškom.</p>
        <p>Ako služba ima deset stanja, a nas zanimaju tri, prevod spoji njihovih deset u naša tri. To je njegov posao.</p>`],
      ["Šta ide u ovaj sloj", `
        <ul><li>Prevod šifara, jedinica, vremenskih zona i praznih vrednosti.</li>
        <li>Poziv službe i njene greške, prevedene u naše.</li>
        <li><b>Ne</b> ide pravilo „šalji samo plaćeno“. To je odluka prodavnice, i stoji u <code>ships</code>.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Curenje tipa.</b> Ako <code>Payment</code> dobije polje <code>raw: Raw</code> „za svaki slučaj“, neko će ga koristiti.</li>
        <li><b><code>_ =&gt; State::Pending</code>.</b> Izgleda oprezno, a opet je prećutno nagađanje.</li>
        <li><b>Prevod u oba smera.</b> I ono što <i>šaljemo</i> službi treba da prođe istu granicu, inače se množenje sa 100 vrati na mala vrata.</li></ul>`],
    ],
    frames(input) {
      const { list } = input, out = [], f = [{ at: -1, out: [], hl: ["pub fn translate(raw: Raw) -> Result<Payment, Rejected> {"], say: `Levo od granice je njihov jezik, desno naš. ${code("translate")} je jedini koji zna oba.` }];
      let no = 0;
      list.forEach((p, i) => {
        const s = STATES[p.st];
        if (!s) {
          no++;
          out.push({ a: "odbijeno", b: `šifra ${p.st}`, bad: true });
          f.push({ at: i, stop: true, out: [...out], got: "Err(Rejected)", sub: `Status(${p.st})`, hl: ["other => return Err(Rejected::Status(other)),"], say: `Šifra ${code(p.st)} nije u spisku. Ne prolazi, i zna se tačno zašto. Prodavnica za nju nije ni čula.` });
          return;
        }
        const money = p.cur === "JPY" ? `Yen(${p.amt})` : `Cents(${p.amt})`;
        f.push({ at: i, fn: 0, out: [...out], got: s, sub: money, hl: [`${p.st} => State::${s},`, p.cur === "JPY" ? '"JPY" => Money::Yen(raw.amt),' : '"EUR" => Money::Cents(raw.amt),'], say: `${code(p.st)} postaje ${code(s)}, a ${code(`${p.amt} ${p.cur}`)} postaje ${code(money)}. Posle ove tačke šifre više ne postoje.` });
        out.push({ a: truth(p), b: goods(p.st === 1) });
        f.push({ at: i, fn: 1, out: [...out], got: s, sub: money, hl: ["p.state == State::Paid"], say: `Prodavnica pita svojim rečima: da li je ${code("Paid")}? ${p.st === 1 ? "Jeste, šalje se." : "Nije, pa roba čeka."}` });
      });
      f.push({ at: list.length, out, answer: list.map(right).join("; "), hl: ["pub struct Payment {"], say: no ? `Odbijenih zapisa: ${code(no)}, sa razlogom. Ostali su tačni. Kad služba doda šifru, menja se samo ${code("translate")}.` : `Sve je tačno, i bilo bi i kad bi stigla šifra koju ne znamo: stala bi na granici.` });
      return f;
    },
    draw(f, input) {
      const A = { x: 215, y: 60, w: 260, h: 64 }, B = { x: 215, y: 196, w: 260, h: 64 };
      const mid = [...box("a", A, f.got ?? "translate", { lines: [f.sub ?? "jedini zna oba jezika"], state: f.stop ? "compare" : f.fn === 0 ? "active" : "found" }), ...box("b", B, "ships", { lines: ["state == Paid"], state: f.stop ? "ghost" : f.fn === 1 ? "active" : "idle" }), ...wire("ab", A, B, { state: f.stop ? "ghost" : f.fn === 1 ? "active" : "idle" })];
      if (f.fn === 0 || f.stop) mid.push(mark.link("in", 169, rowY(f.at) + 22, 212, 92, { arrow: true, state: f.stop ? "compare" : "active" }));
      return table(f, input, mid);
    },
  };

  const compare = {
    verdictTitle: "Izabrano: prevod značenja na granici",
    verdict: () => `<p>Jedino rešenje kod kog nepoznata šifra ne pošalje robu. Preimenovanje popravlja oblik, a prevod popravlja značenje.</p>
      <ul><li><b>Gde izabrano gubi:</b> ima najviše koda, i dva modela koja liče. Ako služba govori skoro isto što i mi, to je dupliranje bez dobitka.</li>
      <li><b>Kad druga mera nije loša:</b> kad su polja obični podaci, kao ime i adresa, čije značenje nije sporno.</li>
      <li><b>Brzina nije merena.</b> Prevod su dva grananja po zapisu, koji je stigao preko mreže.</li></ul>`,
    article: [
      ["Četiri zapisa, tri rešenja", `
        <table><thead><tr><th>zapis</th><th>svuda</th><th>nova imena</th><th>prevod</th></tr></thead><tbody>
        <tr><td><code>1 1250 EUR</code></td><td>12.50 EUR, šalje se</td><td>12.50 EUR, šalje se</td><td>12.50 EUR, šalje se</td></tr>
        <tr><td><code>1 1250 JPY</code></td><td><b>12.50 JPY</b>, šalje se</td><td>1250 JPY, šalje se</td><td>1250 JPY, šalje se</td></tr>
        <tr><td><code>3 800 EUR</code></td><td>8.00 EUR, <b>šalje se</b></td><td>8.00 EUR, <b>šalje se</b></td><td>8.00 EUR, ne šalje se</td></tr>
        <tr><td><code>7 900 EUR</code></td><td>9.00 EUR, <b>šalje se</b></td><td>9.00 EUR, <b>šalje se</b></td><td>odbijeno, šifra 7</td></tr></tbody></table>
        <p>Podebljano je pogrešno. Tabela je prepisana iz testa <code>page_example</code>, pa se proverava pri svakom testiranju.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>svuda</th><th>nova imena</th><th>prevod</th></tr></thead><tbody>
        <tr><td>služba preimenuje polje</td><td>svaka funkcija</td><td><code>from</code></td><td><code>Raw</code> i <code>translate</code></td></tr>
        <tr><td>služba doda šifru</td><td>niko ne primeti</td><td>niko ne primeti</td><td>odbija se dok se ne doda</td></tr>
        <tr><td>druga služba za naplatu</td><td>sve ponovo</td><td>šifre se sudare</td><td>još jedan <code>translate</code></td></tr>
        <tr><td>naše novo stanje, „vraćeno“</td><td>nema gde</td><td>nema gde</td><td>nova varijanta, prevodilac nađe mesta</td></tr></tbody></table>`],
      ["Iz Rust sveta", `
        <p>Paketi sa imenom na <code>-sys</code> sadrže goli C interfejs: brojeve kao šifre grešaka i sirove pokazivače. Iznad njih stoji poseban paket koji to prevodi u <code>Result</code> i bezbedne tipove. To je isti ovaj sloj, i razlog je isti: da ostatak programa ne mora da čita tuđe uputstvo.</p>
        <p>I <code>std::io::Error</code> radi slično: brojeve grešaka operativnog sistema prevodi u <code>ErrorKind</code>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Prevod pomoću <code>serde</code>.</b> Atributi mogu da pretvore tekst zapisa pravo u naš enum, a nepoznato odbiju. Kraće, ali veže naš tip za njihova imena.</li>
        <li><b>Zaseban program kao prevodilac.</b> Ima smisla kad više naših programa koristi istu službu.</li>
        <li><b>Prilagođavanje.</b> Svesno preuzeti njihov model kao svoj. Pošten izbor kad je njihov dobar, i kad ionako zavisimo od njih.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const two = {
    label: "Dva jezika i jedan prevodilac", height: 220,
    frames: () => [
      { on: 0, say: "<b>Njihova strana.</b> Nazivi, šifre i jedinice koje je izabrao neko drugi, i koje može da promeni bez pitanja." },
      { on: 1, say: "<b>Granica.</b> Prevodi u oba smera. Jedini deo koji čita njihovo uputstvo." },
      { on: 2, say: "<b>Naša strana.</b> Pojmovi kojima se govori u prodavnici. Nijedan broj koji nismo sami smislili." },
      { on: 3, say: "Služba promeni šifre. Talas stane na granici: menja se jedan modul, a desna strana se ni ne prevodi ponovo iz tog razloga." },
    ],
    draw(f) {
      const A = { x: 20, y: 70, w: 190, h: 70 }, B = { x: 290, y: 70, w: 180, h: 70 }, C = { x: 550, y: 70, w: 190, h: 70 };
      return [...box("a", A, f.on === 3 ? "10, 20, 30" : "1, 2, 3", { lines: ["st, amt, cur"], state: f.on === 0 ? "active" : f.on === 3 ? "compare" : "idle" }), ...box("b", B, "translate", { lines: [f.on === 3 ? "menja se" : "oba jezika"], state: f.on === 1 ? "active" : f.on === 3 ? "compare" : "idle" }), ...box("c", C, "Paid, Pending", { lines: ["State, Money"], state: f.on === 2 ? "active" : f.on === 3 ? "found" : "idle" }),
        ...wire("ab", A, B, { state: f.on === 1 ? "active" : "idle" }), ...wire("bc", B, C, { state: f.on === 1 ? "active" : "idle" }), label("la", 115, 46, "služba", { anchor: "middle" }), label("lb", 380, 46, "granica", { anchor: "middle" }), label("lc", 645, 46, "prodavnica", { anchor: "middle" }),
        ...(f.on === 3 ? [mark.text("t", 380, 190, "izmena staje ovde", { anchor: "middle", size: 16, cls: "strong" })] : [])];
    },
  };
  const fan = {
    label: "Koliko mesta zna tuđe šifre", height: 250,
    frames: () => [
      { g: false, n: 4, say: "Bez granice svaki deo programa čita zapis službe. Četiri dela, četiri tumačenja." },
      { g: false, n: 4, hit: true, say: "Služba doda šifru 3. Treba naći i pregledati sva četiri, a nijedno se neće javiti samo." },
      { g: true, n: 1, say: "Sa granicom zapis čita jedan deo. Ostali čitaju njegov prevod." },
      { g: true, n: 1, hit: true, say: "Ista izmena sada dira jedno mesto. Dok se ne uradi, zapisi sa novom šifrom stoje po strani, a ne prolaze kao plaćeni." },
    ],
    draw(f) {
      const S = { x: 20, y: 95, w: 130, h: 60 }, G = { x: 270, y: 95, w: 160, h: 60 };
      const m = box("s", S, "služba", { lines: [f.hit ? "nova šifra" : "zapisi"], state: f.hit ? "compare" : "idle" });
      if (f.g) m.push(...box("g", G, "translate", { state: f.hit ? "compare" : "found" }), ...wire("sg", S, G, { state: f.hit ? "compare" : "active" }));
      ["iznos", "slanje", "prihod", "poruka"].forEach((t, i) => {
        const b = { x: 560, y: 10 + i * 60, w: 170, h: 44 }, y = b.y + 22;
        m.push(mark.cell(`d${i}`, b.x, b.y, b.w, b.h, t, { size: 15, state: !f.g && f.hit ? "compare" : "idle" }), mark.link(`w${i}`, f.g ? 433 : 153, 125, 556, y, { arrow: true, state: !f.g && f.hit ? "compare" : f.g ? "idle" : "active" }));
      });
      m.push(mark.text("n", 20, 226, `mesta koja znaju šifre: ${f.n}`, { size: 15, cls: "strong" }));
      return m;
    },
  };

  LC.start({
    title: "Anti-corruption layer", group: "Boundaries", home: "architecture/index.html", strict: true,
    summary: "Tuđi zapisi se na ulazu prevode u naše pojmove, a ono što ne razumemo se odbija umesto da se nagađa.",
    input: {
      fields: [{ id: "list", label: "zapisi", size: 48 }],
      presets: [
        { label: "Jen, čekanje i nepoznato", values: { list: "1 1250 EUR, 1 1250 JPY, 3 800 EUR, 7 900 EUR" } },
        { label: "Samo evri, 1 i 2", values: { list: "1 1999 EUR, 2 500 EUR" } },
        { label: "Samo na čekanju", values: { list: "3 4200 EUR, 3 4200 JPY" } },
        { label: "Nepoznata šifra", values: { list: "9 100 JPY" } },
      ],
      parse({ list }) {
        const items = list.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const hit = /^(\d)\s+(\d{1,6})\s+(EUR|JPY)$/.exec(t);
          if (!hit) throw new Error(`„${t}“: piši šifru, iznos i valutu (EUR ili JPY), na primer „1 1250 EUR“.`);
          return { st: +hit[1], amt: +hit[2], cur: hit[3] };
        });
        if (!items.length || items.length > 4) throw new Error("Za prikaz treba od 1 do 4 zapisa.");
        return { list: items };
      },
      random: (rnd) => ({ list: Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => ({ st: 1 + Math.floor(rnd() * 5), amt: Math.floor(rnd() * 20000), cur: rnd() < 0.5 ? "EUR" : "JPY" })) }),
      // Prva dva rešenja greše onako kako stranica opisuje, pa se od njih to i traži.
      valid({ list }, answer, scene) {
        const cents = (p) => `${(p.amt / 100).toFixed(2)} ${p.cur}`, money = (p) => (p.cur === "EUR" ? cents(p) : `${p.amt} JPY`);
        return answer === list.map((p) => {
          if (scene.id === "svuda") return `${cents(p)}, ${p.st === 2 ? "ne " : ""}šalje se`;
          if (scene.id === "imena") return `${money(p)}, ${p.st === 2 ? "ne " : ""}šalje se`;
          return p.st >= 1 && p.st <= 3 ? `${money(p)}, ${p.st === 1 ? "" : "ne "}šalje se` : `odbijeno, šifra ${p.st}`;
        }).join("; ");
      },
    },
    scenes: [task, everywhere, renamed, translated],
    compare,
    deep: {
      title: "Anti-corruption layer, dublje",
      figures: { "Struktura": two, "Rešenje": fan },
      article: [
        ["Problem", `
          <p>Svaka spoljna služba donosi svoj pogled na svet: šta je plaćanje, šta je kupac, koja jedinica se podrazumeva. Ako taj pogled uđe u program, pravila prodavnice počnu da se pišu tuđim rečima, pa se ni služba ne može zameniti ni pravilo razumeti bez njenog uputstva.</p>`],
        ["Rešenje", `
          <p>Postavi granicu i na njoj prevedi <b>značenje</b>, a ne samo imena. Sve što prođe je naš pojam, sve što ne može da se prevede ostaje napolju sa objašnjenjem.</p>`],
        ["Analogija", `
          <p>Sudski tumač. Ne prepisuje strane reči našim slovima, nego kaže šta znače. A kad nešto ne razume, to kaže naglas, jer pogrešan prevod u sudnici vredi manje od nikakvog.</p>`],
        ["Struktura", `
          <ul><li><b>Tuđ model</b>: <code>Raw</code>, verna slika onoga što stiže. Ne doteruje se.</li>
          <li><b>Naš model</b>: <code>Payment</code>, <code>State</code>, <code>Money</code>, oblikovani prema pitanjima koja mi postavljamo.</li>
          <li><b>Prevodilac</b>: funkcija koja može da kaže ne, dakle <code>Result</code>.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Tuđa služba, stari sistem ili baza koju deli više programa.</li>
          <li>Značenja se razlikuju, makar malo: njihov „kupac“ je firma, naš je osoba.</li>
          <li>Očekuje se da će druga strana menjati svoj model.</li></ul>
          <p>Ne primenjuje se između dva modula istog programa koje pišu isti ljudi. Tu je lakše dogovoriti se oko jednog jezika.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Nađi sva mesta koja čitaju tuđ tip. Ta mesta su spisak posla.</li>
          <li>Napiši svoj tip polazeći od toga šta ta mesta <b>pitaju</b>, a ne od toga šta zapis sadrži.</li>
          <li>Napiši prevod koji vraća <code>Result</code>, i za svaku tuđu vrednost donesi odluku.</li>
          <li>Skloni tuđ tip: neka <code>Raw</code> bude privatan modulu u kome je prevod.</li>
          <li>Testiraj prevod na pravim zapisima, sačuvanim u fajlu.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> tuđa promena ima jedno mesto.</li>
          <li><b>Za:</b> pravila prodavnice se čitaju bez tuđeg uputstva.</li>
          <li><b>Protiv:</b> dva modela, i prevod koji treba održavati.</li>
          <li><b>Protiv:</b> ako prevod izostavi podatak koji će posle zatrebati, mora se proširiti na oba kraja.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../../patterns/adapter/index.html"><b>Adapter</b></a> prilagodi <i>oblik</i> poziva. Ovaj sloj uz to prevodi pojmove.</li>
          <li><a href="../hexagonal/index.html"><b>Hexagonal architecture</b></a>: prevodilac stoji u adapteru, sa spoljne strane porta.</li>
          <li><a href="../strangler_fig/index.html"><b>Strangler fig</b></a>: dok novi program zamenjuje stari deo po deo, ovaj sloj stoji između njih.</li>
          <li><a href="../../rust_patterns/match_exhaustive/index.html"><b>Exhaustive match</b></a>: zašto posle prevoda vredi nabrajati sva stanja.</li></ul>`],
      ],
    },
  });
})();
