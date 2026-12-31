// FromStr and Display round trip: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/std/${path}" target="_blank" rel="noopener">${t}</a>`;
  const BAD = "greška";
  // Rust deli ka nuli i ostatak nosi znak deljenika, isto kao Math.trunc i % u JavaScriptu.
  const whole = (c) => String(Math.trunc(c / 100) || 0), rest = (c) => String(c % 100 || 0);
  const good = (c) => `${c < 0 ? "-" : ""}${whole(Math.abs(c))}.${rest(Math.abs(c)).padStart(2, "0")}`;
  const uneven = (c) => `${whole(c)}.${rest(c)}`;
  const unevenBack = (t) => { const [w, p] = t.split("."); return /^\d+$/.test(p) ? Number(w) * 100 + Number(p) * (p.length === 1 ? 10 : 1) : null; };
  const debug = (c) => `Money { cents: ${c} }`;
  const list = (back) => back.map((b) => (b == null ? BAD : b)).join(", ");

  // ---------- zajednički crtež ----------
  const Y = (i) => 34 + i * 46, H = 34, A = { x: 16, w: 150 }, B = { x: 232, w: 230 }, C = { x: 528, w: 216 };
  /** Red po iznos: vrednost, tekst, pa vrednost posle čitanja. `f.calc` je račun ispod tabele. */
  const board = (f, { cents }) => {
    const m = [label("h0", A.x, 24, "u memoriji, u parama"), label("h1", B.x, 24, "red u fajlu"), label("h2", C.x, 24, "posle čitanja")];
    cents.forEach((c, i) => {
      const t = f.text[i], read = i < f.back.length, b = f.back[i], ok = b === c, y = Y(i);
      m.push(mark.cell(`a${i}`, A.x, y, A.w, H, `${c}`, { size: 15, state: f.cur === i && !f.reading ? "active" : t == null ? "idle" : "seen" }));
      m.push(mark.cell(`b${i}`, B.x, y, B.w, H, t ?? "", { size: 14, state: t == null ? "ghost" : f.warn?.includes(i) ? "compare" : f.cur === i ? "active" : "idle" }));
      m.push(mark.cell(`c${i}`, C.x, y, C.w, H, !read ? "" : ok ? `${b}` : b == null ? BAD : `${b} ≠ ${c}`, { size: 14, state: !read ? "ghost" : ok ? "found" : "compare" }));
      m.push(mark.link(`p${i}`, A.x + A.w + 2, y + 17, B.x - 4, y + 17, { arrow: true, state: f.cur === i && !f.reading ? "active" : "idle" }), mark.link(`q${i}`, B.x + B.w + 2, y + 17, C.x - 4, y + 17, { arrow: true, state: f.cur === i && f.reading ? "active" : "idle" }));
    });
    m.push(mark.cell("calc", 16, 272, 728, 38, f.calc ?? "", { size: 14, state: f.calcState ?? (f.calc ? "active" : "ghost") }));
    return m;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Upiši iznos, pa ga pročitaj", height: 320,
    lead: "Iznosi se u memoriji čuvaju u parama, kao ceo broj. U fajl idu kao tekst koji čovek može da pročita, a program ih sutra čita nazad. Moraju da se vrate isti.",
    article: [
      ["Šta se tačno traži", `
        <p>Tekst treba da zadovolji dvoje: čovek u njemu vidi <code>12.05</code>, a program iz njega dobija tačno <code>1205</code>. Uslov za program je oštar: za <b>svaku</b> vrednost, ispis pa čitanje vraća istu vrednost. To se na engleskom zove <i>round trip</i>, put tamo i nazad.</p>`],
      ["Zašto se ovo lako promaši", `
        <p>Ispis i čitanje su dve funkcije, često napisane različitog dana. Svaka za sebe izgleda ispravno, i svaka ima svoje testove. Uslov važi samo za <b>par</b>, a par nije ničija funkcija, pa ga niko i ne testira.</p>
        <p>Ovde postoje dva mesta na kojima se tekst i broj razilaze: pare manje od 10 i iznosi manji od nule.</p>`],
    ],
    frames(input) {
      const { cents } = input, text = cents.map(good), f = [], n = cents.length;
      f.push({ text: [], back: [], say: `Iznosa ima ${code(n)}. Svaki je ceo broj para, pa nema zaokruživanja.` });
      f.push({ text, back: [], calc: "dinari . pare, uvek dve cifre za pare", say: `Ovako ih očekuje čovek. Prvi je ${code(text[0])}.` });
      f.push({ text, back: [], calc: "12.05 je 1205    12.5 je 1250    12.50 je 1250", calcState: "compare", say: `Pažnja na nulu: ${code("12.5")} nije skraćeno od ${code("12.05")}. Kad se nula izostavi, pet para postane pedeset, a tekst i dalje izgleda uredno.` });
      f.push({ text, back: [], calc: "-5 / 100 = 0    -5 % 100 = -5", calcState: "compare", say: `I pažnja na znak: ${code("-5")} para je manje od jednog dinara, pa je ceo deo ${code("0")}. Nula nema minus, i neko mora da ga zapamti.` });
      f.push({ text, back: cents, calc: "svaka vrednost se vratila ista", calcState: "found", answer: list(cents), say: `Posle čitanja svaki broj mora da bude jednak onom levo. Ne sličan, nego isti.` });
      return f;
    },
    draw: board,
  };

  // ---------- 1. Debug ----------
  const byDebug = {
    id: "debug", tab: "1. Debug", name: "{:?} i skidanje okvira", file: "by_debug", title: "Fajl zavisi od imena polja", height: 320,
    lead: "<code>derive(Debug)</code> već ume da ispiše sve, a čitanje samo skine ono oko broja. Radi od prve. Format fajla je sada izvorni kod strukture.",
    pro: "Nijedan red za ispis; sve vrednosti se vide", con: "Preimenovano polje kvari stare fajlove, a oblik ispisa nije obećan ni između verzija Rusta",
    article: [
      ["Zašto prolazi testove", `
        <p>Za ovaj tip i ovu verziju, ispis i čitanje se zaista slažu, i to za svaki <code>i64</code>. Zato je ovo opasnije od očigledno pogrešnog rešenja: greška ne zavisi od podataka, nego od sledeće izmene koda.</p>`],
      ["Šta je Debug obećao", `
        <p>Čitljivost za programera, i ništa više. U ${doc("fmt/trait.Debug.html", "dokumentaciji")} piše da oblik koji pravi <code>derive(Debug)</code> nije stabilan i da sme da se promeni u sledećim verzijama Rusta. Isto važi za <code>Debug</code> tipova iz standardne biblioteke.</p>`],
      ["Šta ga menja bez ijednog upozorenja", `
        <ul><li>Preimenovano polje ili tip. Alat za preimenovanje promeni sva mesta u kodu, osim teksta <code>"Money { cents: "</code>.</li>
        <li>Još jedno polje u strukturi.</li>
        <li><code>{:#?}</code> umesto <code>{:?}</code>: isti podatak u tri reda.</li>
        <li>Ručno napisan <code>Debug</code>, na primer da bi se <a href="../redacted_debug/index.html">sakrila tajna</a>. Tada se u fajl upiše sakrivena vrednost.</li></ul>
        <p>Test <code>renamed_field_breaks_the_debug_file</code> proverava prvi i treći slučaj.</p>`],
      ["Gde je Debug na mestu", `
        <p>U poruci testa, u dnevniku za programera, u <code>dbg!</code>. Svuda gde tekst čita čovek koji ima i izvorni kod, a program ga nikad ne čita nazad.</p>`],
    ],
    frames(input) {
      const { cents } = input, f = [], text = [], back = [];
      f.push({ text: [], back: [], hl: ["#[derive(Debug, Clone, Copy, PartialEq)]"], say: `Ispis je napisao prevodilac, iz imena tipa i imena polja.` });
      cents.forEach((c, i) => { text.push(debug(c)); f.push({ text: [...text], back: [], cur: i, calc: 'format!("{m:?}")', hl: ['format!("{m:?}\\n")'], say: i ? `Isto za ${code(c)}.` : `U fajl ide ${code(debug(c))}. Program će to umeti da pročita. Knjigovođa neće videti ni dinare ni tačku.` }); });
      cents.forEach((c, i) => { back.push(c); f.push({ text, back: [...back], cur: i, reading: true, calc: `skini "Money { cents: " i " }", ostaje ${c}`, hl: ['line.strip_prefix("Money { cents: ")?', 'rest.strip_suffix(" }")?.parse().ok()?'], say: i ? `I ${code(c)} se vraća isti.` : `Čitanje skida okvir i ostaje ${code(c)}. Ime polja sada piše na <b>dva</b> mesta: u strukturi i u ovom tekstu.` }); });
      f.push({ text, back, warn: cents.map((_, i) => i), calc: "cents preimenovano u minor: nijedan red se ne čita", calcState: "compare", answer: list(back), hl: ["pub cents: i64,"], say: `Sve se vratilo isto. Ali preimenuj polje ${code("cents")} u ${code("minor")}: kod se prevodi, novi fajlovi imaju drugačiji okvir, a svaki red u starim fajlovima postaje neispravan.` });
      return f;
    },
    draw: board,
  };

  // ---------- 2. par koji se ne slaže ----------
  const WRITE = 'write!(f, "{}.{}", self.cents / 100, self.cents % 100)', SCALE = "if frac.len() == 1 { pare * 10 } else { pare };", U8 = "let pare: u8 = frac.parse()";
  const unevenScene = {
    id: "neslozno", tab: "2. Svako za sebe", name: "Display i FromStr, svako za sebe", file: "uneven", title: "Obe funkcije su razumne, a par nije", height: 320,
    lead: "<code>Display</code> ispiše dinare, tačku i pare. <code>FromStr</code> čita ono što čovek otkuca, pa i <code>0.5</code>. Svaka strana ima svoj razlog, a između njih se iznos promeni.",
    pro: "Pravi trait-ovi: rade to_string, parse i {}", con: "Pare od 1 do 9 se vrate deset puta veće, bez greške; negativan iznos sa parama se ne pročita",
    article: [
      ["Gde nestane nula", `
        <p><code>1205 % 100</code> je broj <code>5</code>, a broj nema vodeću nulu. U tekstu <code>12.5</code> se više ne vidi da je pet para, a ne pedeset. Čitač s pravom uzme pedeset: tako ljudi i pišu. Greška je u ispisu, ali se vidi tek kod čitanja.</p>
        <p>Test <code>how_often_the_uneven_pair_lies</code> prolazi kroz sve iznose od 0 do 9999 para: 900 od 10.000 se vrati pogrešno, i <b>nijedan</b> od njih ne javi grešku.</p>`],
      ["Gde nestane znak", `
        <p>U Rustu ostatak ima znak deljenika: <code>-5 % 100</code> je <code>-5</code>. Zato ispis bude <code>0.-5</code>, i čitanje ga odbije, jer pare ne mogu da budu negativne. To je srećniji ishod: greška se makar vidi.</p>
        <p>Lošije prođe iznos otkucan rukom. Za <code>-12.05</code> čitač nađe ceo deo <code>-12</code>, doda 5 para i dobije <code>-1195</code>.</p>`],
      ["Zašto to testovi ne uhvate", `
        <p>Test za ispis obično proba <code>1250</code> i vidi <code>12.50</code>. Test za čitanje proba <code>"12.05"</code> i dobije <code>1205</code>. Oba prolaze. Nijedan ne uzima izlaz jedne funkcije kao ulaz druge.</p>`],
    ],
    frames(input) {
      const { cents } = input, f = [], text = [], back = [], warn = [];
      f.push({ text: [], back: [], hl: ["impl fmt::Display for Money {", "impl FromStr for Money {"], say: `Dva trait-a, dve funkcije. Nijedna ne pominje onu drugu.` });
      cents.forEach((c, i) => {
        const t = uneven(c), same = t === good(c);
        text.push(t); if (!same) warn.push(i);
        f.push({ text: [...text], back: [], cur: i, warn: [...warn], calc: `${c} / 100 = ${whole(c)}    ${c} % 100 = ${rest(c)}`, hl: [WRITE], say: same ? `${code(c)} postaje ${code(t)}. Baš ovakav primer se obično nađe u testu.` : c < 0 ? `Ostatak negativnog broja je negativan, pa u fajlu piše ${code(t)}, umesto ${code(good(c))}.` : `Ostatak je ${code(rest(c))}, bez nule ispred. U fajlu piše ${code(t)}, umesto ${code(good(c))}. Ispis nije javio ništa.` });
      });
      cents.forEach((c, i) => {
        const t = text[i], b = unevenBack(t), p = t.split(".")[1];
        back.push(b);
        f.push({ text, back: [...back], warn, cur: i, reading: true, calc: b == null ? `"${p}" nije broj od 0 do 255` : p.length === 1 ? `jedna cifra iza tačke: ${p} * 10 = ${p * 10}` : `dve cifre iza tačke: ${p}`, calcState: b === c ? "active" : "compare", hl: [b == null ? U8 : SCALE],
          say: b == null ? `Deo iza tačke je ${code(p)}, a pare ne mogu da imaju znak. Red je odbijen, iako ga je napisao isti ovaj program.` : b === c ? `${code(t)} se vraća kao ${code(b)}.` : `Jedna cifra znači desetice, jer čovek ${code("0.5")} piše za pola dinara. Vraća se ${code(b)}, a upisano je ${code(c)}. <b>Čitanje je uspelo.</b>` });
      });
      const wrong = cents.filter((c, i) => back[i] != null && back[i] !== c).length, refused = back.filter((b) => b == null).length;
      f.push({ text, back, warn, calc: `tiho promenjeno: ${wrong}    odbijeno: ${refused}`, calcState: wrong + refused ? "compare" : "found", answer: list(back), hl: ["text.lines().map(str::parse).collect()"], say: wrong + refused ? `Tiho promenjeno: ${code(wrong)}, odbijeno: ${code(refused)}. Obe funkcije rade ono što im autor misli da treba, a ugovor među njima ne piše nigde.` : `Ovi iznosi prolaze. Dodaj neki sa parama od 1 do 9, ili negativan.` });
      return f;
    },
    draw: board,
  };

  // ---------- 3. usaglašen par ----------
  const PAD = 'let digits = format!("{}.{:02}", size / 100, size % 100);', SIZE = "let size = self.cents.unsigned_abs();", SIGN = "f.pad_integral(self.cents >= 0, \"\", &digits)";
  const roundTrip = {
    id: "slozno", tab: "3. Usaglašen par", name: "Display i FromStr kao par", file: "round_trip", title: "Čita se sve što se ispiše, i to je zapisano kao test", height: 320, best: true,
    lead: "<code>Display</code> ispisuje jedan tačno određen oblik. <code>FromStr</code> prima taj oblik i još ponešto što pišu ljudi. Test spaja obe funkcije i prolazi kroz stotine hiljada vrednosti.",
    pro: "Format je odluka, a ne posledica imena polja; čovek i program čitaju isti tekst", con: "Najviše koda, i format posle objavljivanja mora da se čuva",
    article: [
      ["Ugovor u dva smera", `
        <ul><li><b>Vrednost, tekst, vrednost.</b> Mora da bude isto, za svaku vrednost. Ovo čuva podatke.</li>
        <li><b>Tekst, vrednost, tekst.</b> Sme da se promeni, ali samo jednom: <code>12.5</code> postane <code>12.50</code>, a <code>12.50</code> ostane <code>12.50</code>. Čitanje je šire od ispisa, a ispis uvek daje isti, uredan oblik.</li></ul>`],
      ["Test koji to čuva", `
        <pre><code>for cents in cents_to_try() {
    let money = Money { cents };
    assert_eq!(money.to_string().parse(), Ok(money));
}</code></pre>
        <p><code>cents_to_try</code> daje sve iznose od −100.000 do 100.000, krajeve <code>i64</code> i 20.000 rasutih brojeva svih veličina. Test je kratak zato što ne zna ništa o formatu: ne pominje ni tačku ni nule, pa ostaje isti i kad se format promeni.</p>`],
      ["Znak se obrađuje na jednom mestu", `
        <p>Ispis prvo uzme veličinu broja, pa tek onda deli. <code>unsigned_abs</code> umesto <code>abs</code>: najmanji <code>i64</code> nema pozitivan par u istom tipu, pa <code>abs</code> tu pukne u debug izdanju. Iz istog razloga čitanje sabira u <code>i128</code>, i tek na kraju proverava da li staje. Tako i <code>i64::MIN</code> prođe put tamo i nazad.</p>`],
      ["Detalji u Rustu", `
        <p><b><code>Display</code> daje <code>to_string</code></b>, a <b><code>FromStr</code> daje <code>parse</code></b>. Nijedna od te dve metode se ne piše rukom.</p>
        <p><b><code>pad_integral</code></b> dopiše minus i poštuje širinu iz <code>{:&gt;10}</code>, pa se iznosi u tabeli poravnaju. Sa običnim <code>write!</code> se širina prećuti: test <code>width_is_respected</code> pokazuje oba ponašanja.</p>
        <p><b>Provera cifara pre <code>parse</code>.</b> Brojevi u Rustu primaju i plus ispred, pa bi <code>1.+5</code> inače prošlo.</p>`],
      ["Zamke", `
        <ul><li><b>Ispis za čoveka nije uvek za čitanje.</b> Čim dodaš „din“, razmak kod hiljada ili zaokružiš, izgubio si put nazad. Za to napravi posebnu metodu ili omotač, a ne <code>Display</code>.</li>
        <li><b>Zarez umesto tačke.</b> <code>12,05</code> se ovde odbija. Ako treba da se prima, neka to bude odluka u <code>FromStr</code>, a ispis i dalje jedan.</li>
        <li><b>Zajednički fajl.</b> Vrednost koja u sebi sme da ima nov red kvari format „jedan red, jedna vrednost“. Iznos ga nema; ime ga možda ima.</li>
        <li><b><code>FromStr</code> ne može da vrati pozajmicu</b> iz teksta. Tip koji drži <code>&amp;str</code> ide kroz <code>TryFrom&lt;&amp;str&gt;</code>.</li></ul>`],
    ],
    frames(input) {
      const { cents } = input, f = [], text = [], back = [];
      f.push({ text: [], back: [], hl: ["/// Uvek dve cifre za pare. `FromStr` čita sve što ovo ispiše."], say: `Prvo je zapisan dogovor: šta ${code("Display")} uvek radi, i da ${code("FromStr")} mora to da pročita.` });
      cents.forEach((c, i) => { text.push(good(c)); const n = Math.abs(c); f.push({ text: [...text], back: [], cur: i, calc: `${c < 0 ? "minus, pa " : ""}${n} / 100 = ${whole(n)}    ${n} % 100 = ${rest(n).padStart(2, "0")}`, hl: c < 0 ? [SIZE, SIGN] : [PAD], say: c < 0 ? `Znak je sklonjen pre deljenja, pa se deli ${code(n)}. Minus se dopisuje na kraju: ${code(good(c))}.` : n % 100 < 10 ? `${code("{:02}")} dopunjava pare do dve cifre: ${code(good(c))}. Nula je deo podatka.` : `${code(c)} postaje ${code(good(c))}.` }); });
      cents.forEach((c, i) => { back.push(c); f.push({ text, back: [...back], cur: i, reading: true, calc: `${c < 0 ? "minus, pa " : ""}${whole(Math.abs(c))} * 100 + ${Math.abs(c) % 100} = ${Math.abs(c)}`, hl: c < 0 ? ["let (minus, rest) = match text.strip_prefix('-') {", "let cents = if minus { -size } else { size };"] : ["let size = i128::from(whole) * 100 + frac * scale;"], say: c < 0 ? `Znak se skida prvi i pamti. Zato je svejedno što je ceo deo možda ${code("0")}. Vraća se ${code(c)}.` : `Dve cifre iza tačke su pare, bez nagađanja. Vraća se ${code(c)}.` }); });
      f.push({ text, back, calc: "tekst.parse() == vrednost, za svaki red", calcState: "found", answer: list(back), hl: ["text.lines().map(str::parse).collect()"], say: `Svaki iznos se vratio isti. To ne garantuje pažnja, nego test koji izlaz jedne funkcije daje drugoj.` });
      return f;
    },
    draw: board,
  };

  const compare = {
    verdictTitle: "Izabrano: Display i FromStr kao par",
    verdict: () => `<p>Prvo rešenje vraća iste brojeve dok neko ne dirne ime polja. Drugo ih menja odmah, i to ćutke. Treće jedino ima format koji je izabran, čitljiv čoveku i proveren u oba smera.</p>
      <ul><li><b>Gde izabrano gubi:</b> ima najviše koda, a format je obećanje. Kad fajlovi jednom odu korisnicima, ispis se više ne menja slobodno; čitanje sme samo da se širi.</li>
      <li><b>I gde još:</b> kod struktura sa mnogo polja. Tamo ne piši svoj format, nego uzmi JSON ili sličan, preko gotove biblioteke. Ovo je za <i>jednu</i> vrednost: iznos, oznaku, datum, verziju.</li>
      <li><b>Kad je <code>Debug</code> dovoljan:</b> kad tekst čita samo programer, i nikad program.</li>
      <li><b>Brzina nije merena.</b> Prebrojane su greške: 900 od 10.000 iznosa se kod neusaglašenog para tiho promeni.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>Debug</th><th>svako za sebe</th><th>usaglašen par</th></tr></thead><tbody>
        <tr><td>preimenuj polje</td><td>stari fajlovi se ne čitaju</td><td>ništa</td><td>ništa</td></tr>
        <tr><td>primi i <code>12</code> bez para</td><td>čovek ovo ni ne kuca</td><td>izmena u <code>FromStr</code></td><td>već radi</td></tr>
        <tr><td>poravnaj iznose u tabeli</td><td>ne vidi se iznos</td><td>širina se prećuti</td><td><code>{:&gt;10}</code></td></tr>
        <tr><td>iznos kao argument programa</td><td>ne može</td><td><code>parse</code>, uz greške</td><td><code>parse</code></td></tr>
        <tr><td>tri decimale</td><td>ništa, piše ceo broj</td><td>dve izmene, bez zaštite</td><td>dve izmene, isti test kaže da li se slažu</td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <ul><li><b>Celi brojevi, <code>bool</code>, <code>char</code> i <code>IpAddr</code></b> imaju oba trait-a. Kod adrese se vidi i ulepšavanje: <code>0:0::1</code> se pročita, a ispiše se <code>::1</code>.</li>
        <li><b><code>f64</code></b> se ispiše sa onoliko cifara koliko treba da se pročita isti broj. Test <code>std_round_trips</code> poredi bitove za nekoliko nezgodnih vrednosti.</li>
        <li><b><code>Duration</code></b> ima <code>Debug</code>, a <code>Display</code> nema: <code>println!("{}", d)</code> daje <code>E0277</code>. Kad nema jednog očiglednog oblika, bolje je da ga nema.</li>
        <li>Dokumentacija za <code>FromStr</code> upozorava da čitanje ne mora da primi ispis iz <code>Display</code>, ali i da to ume da iznenadi korisnike tipa.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Izvedeno čitanje i pisanje</b>, <code>serde</code>. Pravi izbor za cele strukture. I tamo je korisno da pojedina vrednost ima svoj <code>Display</code> i <code>FromStr</code>. Nije korišćen ovde.</li>
        <li><b>Slobodne funkcije</b> <code>format_money</code> i <code>parse_money</code>. Isti ugovor i isti test, ali <code>{}</code> i <code>parse</code> ne rade.</li>
        <li><b><code>f64</code> za iznose.</b> Drugi problem: dve cifre iza tačke uglavnom nemaju tačan zapis u binarnom obliku. Vidi <a href="../../memory/float_bits/index.html">Floats in memory</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const V = { x: 40, y: 60, w: 200, h: 60 }, T = { x: 520, y: 60, w: 200, h: 60 };
  const ways = {
    label: "Dva smera, dva različita uslova", height: 226,
    frames: () => [
      { v: "1205", t: "?", say: "Prvi smer polazi od vrednosti." },
      { v: "1205", t: "12.05", go: 1, say: "<code>Display</code> joj da tačno jedan tekst." },
      { v: "1205", t: "12.05", go: 2, ok: true, note: "ista vrednost, uvek", say: "<code>FromStr</code> mora da vrati istu vrednost. Bez izuzetka: svaki izuzetak je izgubljen podatak." },
      { v: "?", t: "12.5", say: "Drugi smer polazi od teksta, na primer onog koji je neko otkucao." },
      { v: "1250", t: "12.5", go: 2, say: "Čitanje sme da primi više oblika za istu vrednost." },
      { v: "1250", t: "12.50", go: 1, ok: true, note: "drugi tekst, ista vrednost", say: "Ispis vrati uredan oblik. Tekst se promenio, i to je u redu, jer se od sada više ne menja." },
    ],
    draw: (f) => [
      ...box("v", V, f.v, { lines: ["Money"], size: 18, state: f.v === "?" ? "ghost" : f.ok && f.go === 2 ? "found" : "active" }), ...box("t", T, f.t, { lines: ["tekst"], size: 18, state: f.t === "?" ? "ghost" : f.ok && f.go === 1 ? "found" : "active" }),
      mark.link("d", 244, 78, 515, 78, { arrow: true, state: f.go === 1 ? "active" : "idle" }), mark.text("dt", 380, 68, "Display", { anchor: "middle", size: 14 }),
      mark.link("p", 516, 104, 245, 104, { arrow: true, state: f.go === 2 ? "active" : "idle" }), mark.text("pt", 380, 126, "FromStr", { anchor: "middle", size: 14 }),
      ...(f.note ? [mark.text("n", 380, 186, f.note, { anchor: "middle", size: 16, cls: "strong" })] : []),
    ],
  };
  const TYPED = [["12.5", "1250", "12.50"], ["-0.05", "-5", "-0.05"], ["007.10", "710", "7.10"], ["12,05", BAD, ""], ["1.+5", BAD, ""], ["1.234", BAD, ""]];
  const typed = {
    label: "Šta čitanje prima, a šta ne", height: 306,
    frames: () => [
      { n: 1, say: "Jedna cifra iza tačke su desetice. Ispis od sada piše obe." },
      { n: 2, say: "Znak se skida pre broja, pa preživi i kad je ceo deo nula." },
      { n: 3, say: "Nule ispred ne menjaju vrednost. Primaju se, a ispis ih izostavi." },
      { n: 4, say: "Zarez se odbija. Nagađanje bi negde <code>1,234</code> pročitalo kao hiljadu i nešto, a negde kao jedan i nešto." },
      { n: 5, say: "Ugrađeni <code>parse</code> za brojeve bi <code>+5</code> primio. Provera cifara ga zaustavi." },
      { n: 6, say: "Treća cifra se ne odseca ćutke. Ko je otkucao delove pare, treba da sazna da ih nema." },
    ],
    draw(f) {
      const m = [label("h0", 16, 24, "otkucano"), label("h1", 270, 24, "vrednost"), label("h2", 524, 24, "ponovo ispisano")];
      TYPED.slice(0, f.n).forEach(([a, b, c], i) => {
        const y = 34 + i * 44, on = i === f.n - 1, bad = b === BAD;
        m.push(mark.cell(`a${i}`, 16, y, 190, 34, a, { size: 14, state: on ? "active" : "seen" }), mark.cell(`b${i}`, 270, y, 190, 34, b, { size: 14, state: bad ? "compare" : "found" }), mark.link(`p${i}`, 209, y + 17, 266, y + 17, { arrow: true, state: on ? "active" : "idle" }));
        if (!bad) m.push(mark.cell(`c${i}`, 524, y, 190, 34, c, { size: 14, state: "found" }), mark.link(`q${i}`, 463, y + 17, 520, y + 17, { arrow: true, state: on ? "active" : "idle" }));
      });
      return m;
    },
  };

  LC.start({
    title: "FromStr and Display round trip", group: "Types as guarantees", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Display ispisuje oblik koji FromStr čita nazad bez gubitka, i test to proverava u oba smera; Debug nije format za fajl.",
    input: {
      fields: [{ id: "cents", label: "iznosi u parama", size: 40 }],
      presets: [
        { label: "Nula i znak", values: { cents: "1250, 1205, -5, 10000" } },
        { label: "Samo oni iz testa", values: { cents: "1250, 9999, 10000" } },
        { label: "Negativni", values: { cents: "-1205, -1250, -300, -5" } },
        { label: "Mali iznosi", values: { cents: "0, 1, 9, 10, 99" } },
      ],
      parse({ cents }) {
        const all = cents.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          if (!/^-?\d{1,7}$/.test(t)) throw new Error(`„${t}“: piši ceo broj para, najviše sedam cifara.`);
          return Number(t) || 0;
        });
        if (!all.length || all.length > 5) throw new Error("Za prikaz: iznosa od 1 do 5.");
        return { cents: all };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n);
        return { cents: Array.from({ length: 1 + int(5) }, () => { const n = int([10, 100, 2000, 9999999][int(4)]); return int(3) || !n ? n : -n; }) };
      },
      // Neusaglašen par zaista promeni ili odbije neke iznose, i od njega se to i traži.
      valid({ cents }, answer, scene) {
        const back = cents.map((c) => { if (scene.id !== "neslozno") return `${c}`; const r = Math.abs(c) % 100; return r === 0 ? `${c}` : c < 0 ? "greška" : r < 10 ? `${c + 9 * r}` : `${c}`; });
        return answer === back.join(", ");
      },
    },
    scenes: [task, byDebug, unevenScene, roundTrip],
    compare,
    deep: {
      title: "FromStr and Display round trip, dublje",
      figures: { "Struktura": ways, "Rešenje": typed },
      article: [
        ["Problem", `
          <p>Tekst je granica programa: fajl, argument, red u bazi, poruka. Vrednost je na njoj dvaput, jednom kad izlazi i jednom kad ulazi. Ako se ta dva prolaza ne slažu, podatak se promeni bez greške, a otkrije se kad je original odavno prepisan.</p>`],
        ["Rešenje", `
          <p>Izaberi <b>jedan</b> oblik i neka ga <code>Display</code> uvek daje. <code>FromStr</code> prima taj oblik, a ostale samo ako im je značenje nesumnjivo. Što je sumnjivo, odbija se. Slika prolazi kroz šest tekstova; svi su i u testu <code>text_to_value_and_back</code>.</p>`],
        ["Analogija", `
          <p>Prevod na drugi jezik proverava se tako što ga neko drugi prevede nazad. Ako se vrati druga rečenica, nije važno koji od dva prevodioca je pogrešio. Dva prevodioca koja svako za sebe hvale svoj rad nisu nikakva provera.</p>`],
        ["Struktura", `
          <ul><li><b>Tip</b>, <code>Money</code>: vrednost u najtačnijem obliku, ovde cele pare.</li>
          <li><b><code>Display</code></b>: iz vrednosti u jedan, uvek isti tekst.</li>
          <li><b><code>FromStr</code></b>: iz teksta u vrednost, ili greška koja kaže koji oblik se očekuje.</li>
          <li><b>Test puta tamo i nazad</b>: jedino mesto gde se dve strane sreću.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Vrednost ima kratak i opšte poznat zapis: iznos, datum, verzija, oznaka, boja, adresa.</li>
          <li>Isti tekst čitaju i ljudi i program.</li></ul>
          <p>Ne primenjuje se na tipove koji nemaju jedan prirodan zapis, ni na poruke koje su samo za čitanje. Tip greške ima <code>Display</code>, a niko ne očekuje <code>FromStr</code> za njega.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Napiši iznad <code>impl Display</code> koji oblik daje, i da ga <code>FromStr</code> čita.</li>
          <li>Napiši test puta tamo i nazad <b>pre</b> čitanja: petlja, ispis, <code>parse</code>, poređenje.</li>
          <li>U petlju stavi sve male vrednosti, krajeve tipa i rasute brojeve. Mali iznosi i negativni ovde nalaze obe greške.</li>
          <li>Dodaj spisak tekstova koje čitanje prima, sa urednim oblikom pored, i spisak onih koje odbija.</li>
          <li>Potraži <code>{:?}</code> van dnevnika i testova. Svaki koji završi u fajlu ili u bazi je format koji niko nije izabrao.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> fajl se čita okom i proverava ručno.</li>
          <li><b>Za:</b> <code>parse</code> radi svuda gde se čita tekst, na primer za argumente programa.</li>
          <li><b>Protiv:</b> <code>Display</code> je samo jedan po tipu. Ispis za ekran sa valutom traži drugi put.</li>
          <li><b>Protiv:</b> objavljen format se teško menja.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../parse_dont_validate/index.html"><b>Parse, don't validate</b></a>: zašto čitanje vraća tip, a ne proverena slova.</li>
          <li><a href="../newtype/index.html"><b>Newtype instead of primitive</b></a>: sopstveni tip oko broja, bez koga nema gde da stoji <code>Display</code>.</li>
          <li><a href="../try_from_conversion/index.html"><b>TryFrom instead of as</b></a>: provera na kraju čitanja, da li zbir staje u <code>i64</code>.</li>
          <li><a href="../redacted_debug/index.html"><b>Redacted Debug for secrets</b></a>: <code>Debug</code> koji namerno ne kaže sve.</li>
          <li><a href="../explicit_overflow/index.html"><b>Explicit overflow handling</b></a>: zašto <code>abs</code> nad najmanjim brojem nije bezazlen.</li>
          <li><a href="../../memory/float_bits/index.html"><b>Floats in memory</b></a>: zašto iznosi nisu <code>f64</code>.</li><li><a href="../display_fragment/index.html"><b>Return impl Display instead of String</b></a>: isti <code>Display</code> kao deo većeg teksta, bez ijednog međuteksta, i šta bude sa širinom iz zagrada.</li><li><a href="../model_tests/index.html"><b>Test against a simple model</b></a>: kad postoji prostija verzija, ona sama računa očekivani odgovor; krug upiši pa pročitaj je za slučaj kad je nema.</li></ul>`],
        ["Dokumentacija", `
          <p>${doc("str/trait.FromStr.html", "std::str::FromStr")}, ${doc("fmt/trait.Display.html", "std::fmt::Display")}, ${doc("fmt/trait.Debug.html", "std::fmt::Debug")} i ${doc("fmt/struct.Formatter.html#method.pad_integral", "Formatter::pad_integral")}.</p>`],
      ],
    },
  });
})();
