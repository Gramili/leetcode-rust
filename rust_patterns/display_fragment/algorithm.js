// Return impl Display instead of String: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const money = (p) => `${Math.floor(p / 100)}.${String(p % 100).padStart(2, "0")}`;
  const len = (t) => [...t].length;
  const left = (t, n) => t + " ".repeat(Math.max(0, n - len(t)));
  const full = ({ name, para }) => left(name, 8) + money(para).padStart(9);
  const bareRow = ({ name, para }) => left(name, 8) + money(para);
  const H = 344, U = 23, GX = 350;

  // ---------- zajednički crtež ----------
  // Gore desno je tabla, mesto po mesto; tačka je upisana praznina. Dole levo su tekstovi na heap-u, desno ko koga zove.
  const grid = (items, out, now, bad = []) => {
    const m = [label("lo", GX, 24, "out")];
    items.forEach((_, i) => {
      const t = [...(out[i] ?? "")];
      for (let k = 0; k < 17; k++) m.push(mark.cell(`g${i}_${k}`, GX + k * U, 34 + i * 32, U, 28, t[k] === " " ? "·" : t[k] ?? "", { size: 14, state: t[k] == null ? "idle" : now?.[0] === i && k >= now[1] ? (now[2] ?? "active") : bad.includes(i) && k >= 8 ? "compare" : "seen" }));
    });
    m.push(mark.cell("w8", GX, 134, 8 * U - 2, 22, "naziv, 8 mesta", { size: 12, state: "dim" }), mark.cell("w9", GX + 8 * U + 2, 134, 9 * U - 2, 22, "iznos, 9 mesta", { size: 12, state: "dim" }));
    return m;
  };
  const list = (items, i) => [label("ls", 16, 24, "stavke, u parama"), ...items.map((x, k) => mark.cell(`s${k}`, 16, 34 + k * 32, 300, 28, `${x.name}  ${x.para}`, { size: 14, state: k === i ? "active" : "idle" }))];
  const board = (names, mem) => (f, { items }) => {
    const m = [...list(items, f.i), ...grid(items, f.out, f.now, f.bad), label("lm", 16, 186, mem)];
    [0, 1].forEach((k) => m.push(mark.cell(`t${k}`, 16, 196 + k * 38, 300, 32, f.temp?.[k]?.[0] ?? "", { size: 13, state: f.temp?.[k]?.[1] ?? "ghost" })));
    m.push(label("lc", GX, 186, "ko koga zove"));
    names.forEach(([t, l], k) => {
      const b = (n) => ({ x: GX + n * 138, y: 196, w: 115, h: 58 }), on = f.call === k;
      m.push(...box(`c${k}`, b(k), t, { lines: [f.asks?.[k] ?? l], state: on ? (f.lost ? "compare" : "active") : "idle" }));
      if (k) m.push(...wire(`a${k}`, b(k - 1), b(k), { state: f.call >= k ? "active" : "idle" }));
    });
    m.push(mark.cell("note", 16, 296, 728, 32, f.note[0], { size: 14, state: f.note[1] }));
    return m;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko puta se isti znak upiše", height: 330,
    lead: "Račun ima jedan red po stavci: naziv levo, iznos desno, poravnat po tački. Ceo račun na kraju stoji u jednom tekstu.",
    article: [
      ["Šta se tačno traži", `
        <p>Naziv zauzima osam mesta i počinje levo. Iznos zauzima devet mesta i završava se desno, sa dve cifre iza tačke. Redovi se dopisuju u <code>out</code>, koji već ima dovoljno mesta. Broji se koliko se tekstova usput napravi, a da ih niko neće zadržati.</p>`],
      ["Zašto postoje posebne funkcije", `
        <p>Pravilo „pare su dve cifre iza tačke“ treba da stoji na jednom mestu, i pravilo kako izgleda red takođe. Zato <code>money</code> i <code>row</code> ostaju funkcije u svim rešenjima. Menja se samo <b>šta vraćaju</b>.</p>`],
      ["Kada je ovo važno, a kada nije", `
        <p>Za račun od tri reda nije. Isti oblik se javlja kod izvoza tabele, dnevnika i odgovora servera, gde se <code>row</code> zove za svaki red. Tada je broj suvišnih tekstova jednak broju poziva puta dubina slaganja.</p>`],
    ],
    frames({ items }) {
      const n = items.length, once = 18 * n, digits = items.reduce((s, x) => s + money(x.para).length, 0), three = digits + 17 * n + once;
      const f = [{ out: [], say: `Stavki ima ${code(n)}. Iznosi su celi brojevi para, da nema zaokruživanja.` }], out = [];
      items.forEach((x, i) => { out.push(full(x)); f.push({ i, out: [...out], now: [i, 8], say: `${code(x.para)} para je ${code(money(x.para))}. Ispred ide praznina: ${code(9 - money(x.para).length)}, da se tačke poklope sa ostalima.` }); });
      f.push({ out, once, say: `U tabli je znakova: ${code(once)}, sa prelomom na kraju svakog reda. Svaki ima jedno svoje mesto, i može da se upiše pravo na njega.` });
      f.push({ out, once, three, answer: `najmanje upisa: ${once}`, say: `Ako prvo nastane tekst iznosa, pa tekst reda, pa se red prepiše u ${code("out")}, upisa je ${code(three)}. Cifre iznosa su upisane tri puta. Ima li načina da funkcije ostanu, a međutekstovi nestanu?` });
      return f;
    },
    draw(f, { items }) {
      const m = [...list(items, f.i), ...grid(items, f.out, f.now)], u = 480 / (90 * 3);
      [["pravo na mesto", f.once, "found"], ["preko dva teksta", f.three, "compare"]].forEach(([t, v, s], k) => {
        m.push(label(`b${k}`, 16, 211 + k * 50, t));
        if (v) m.push(mark.cell(`v${k}`, 180, 190 + k * 50, Math.max(60, v * u * 1.8), 32, v, { size: 14, state: s }));
      });
      m.push(label("bt", 16, 308, "dužina trake je broj upisanih znakova"));
      return m;
    },
  };

  // ---------- 1. String ----------
  const strings = {
    id: "string", tab: "1. String", name: "Funkcije vraćaju String", file: "strings", title: "Svaki sloj pravi tekst da bi ga sledeći prepisao", height: H,
    lead: "<code>money</code> vraća <code>String</code>, <code>row</code> ga ugradi u svoj <code>String</code>, a <code>receipt</code> red prepiše u <code>out</code>. Rezultat je tačan.",
    pro: "Najjednostavniji potpis; tekst je gotov, može da se čuva, meri i poredi", con: "Međutekst za svaki sloj i svaku stavku, a nijedan ne ostane",
    article: [
      ["Zašto se ovako počinje", `
        <p><code>fn money(para: u32) -&gt; String</code> kaže tačno ono što se misli: od broja napravi tekst. Pozivalac može sa njim šta hoće. Cena se ne vidi u potpisu <code>money</code>, nego tek kad se funkcije slože jedna u drugu.</p>`],
      ["Odakle toliko zahteva za memoriju", `
        <p>Test <code>where_the_requests_come_from</code> broji: jedan zahtev za <code>money</code>, a četiri za ceo <code>row</code>. Red naraste u tri koraka, jer <code>format!</code> ne zna unapred da će od dve vrednosti nastati sedamnaest znakova. Za tri stavke to je 12 zahteva, a u <code>out</code> je od početka bilo mesta za sve. Kako tekst raste, nacrtano je na strani <a href="../../memory/string_building/index.html">Building a String</a>.</p>`],
      ["Šta ovde radi bez greške", `
        <p>Širina. <code>{price:&gt;9}</code> nad <code>String</code>-om doda praznine, jer je tekst gotov i dužina mu se zna. Zapamti to za sledeće rešenje, gde će nestati bez ijedne poruke.</p>`],
      ["Šta kaže clippy", `
        <p>Kad je <code>format!</code> napisan pravo unutar drugog <code>format!</code>, javlja se <code>format_in_format_args</code>, a za suvišno <code>to_string()</code> u zagradi <code>to_string_in_format_args</code>. Ovde ćuti: tekst nastaje u drugoj funkciji, pa se iz jednog mesta ne vidi da je suvišan.</p>`],
    ],
    frames({ items }) {
      const out = [], f = [{ out: [], call: 0, note: ["međutekstova: 0", "idle"], hl: ["out.push_str(&row(name, *para));"], say: `${code("receipt")} za svaku stavku zove ${code("row")}, a ovaj zove ${code("money")}. Svaka vraća gotov ${code("String")}.` }];
      items.forEach((x, i) => {
        const a = `"${money(x.para)}"`, b = `"${full(x)}"`;
        f.push({ i, out: [...out], call: 2, temp: [[a, "active"]], note: [`međutekstova: ${2 * i + 1}`, "compare"], hl: ['format!("{}.{:02}", para / 100, para % 100)'], say: i ? `Nov tekst za iznos: ${code(money(x.para))}.` : `${code("money")} pravi nov tekst na heap-u, ${code(money(x.para))}. Potreban je samo dok se ne prepiše u red.` });
        f.push({ i, out: [...out], call: 1, temp: [[a, "seen"], [b, "active"]], note: [`međutekstova: ${2 * i + 2}`, "compare"], hl: ['format!("{name:<8}{price:>9}")'], say: i ? `Nov tekst za red, a iznos je u njega prepisan.` : `${code("row")} pravi drugi tekst i prepisuje iznos u njega. Praznine dodaje ${code("{price:>9}")}, i broji ih tačno.` });
        out.push(full(x));
        f.push({ i, out: [...out], now: [i, 0], call: 0, temp: [["", "ghost"], [b, "ghost"]], note: [`međutekstova: ${2 * i + 2}, sačuvanih: 0`, "compare"], hl: ["out.push_str(&row(name, *para));"], say: i ? `Red se prepisuje u ${code("out")}, i oba teksta se oslobađaju.` : `Red se prepisuje u ${code("out")}. Oba teksta se odmah posle toga oslobađaju: iznos je nestao već na kraju ${code("row")}.` });
      });
      f.push({ out, call: 0, note: [`tabla je tačna, međutekstova: ${2 * items.length}`, "found"], answer: out.join(" / "), hl: ["pub fn receipt(items: &[(&str, u32)], out: &mut String) {"], say: `Tabla je ispravna. Napravljeno je i bačeno tekstova: ${code(2 * items.length)}, po dva za svaku stavku. Još jedan sloj funkcija bi dodao još po jedan.` });
      return f;
    },
    draw: board([["receipt", "push_str"], ["row", "-> String"], ["money", "-> String"]], "međutekstovi na heap-u"),
  };

  // ---------- 2. Display sa write! ----------
  const WR = 'writeln!(out, "{}", row(name, *para))?;', ROW = 'write!(f, "{:<8}{:>9}", self.name, money(self.para))';
  const bare = {
    id: "write", tab: "2. Samo write!", name: "impl Display sa write!", file: "bare", title: "Međutekstova nema, ali nema ni poravnanja", height: H,
    lead: "Funkcije vraćaju <code>impl Display</code>: malu vrednost koja zna da se ispiše. Znakovi idu pravo u <code>out</code>. Red traži iznos na devet mesta, a iznos taj zahtev ne pročita.",
    pro: "Nijedan međutekst; dovoljno za sve što se nikad ne poravnava", con: "Širina, poravnanje i preciznost se tiho zanemare",
    article: [
      ["Šta se vraća", `
        <p><code>Money(15050)</code> je broj u omotaču, a <code>Row</code> su adresa naziva i broj. Pozivom funkcije ne nastaje ni jedan znak. Tek <code>writeln!</code> zove <code>Row::fmt</code>, a on kroz <code>write!</code> zove <code>Money::fmt</code>. Svi pišu na isto odredište, koje putuje kroz <code>f</code>.</p>
        <p>Potpis <code>-&gt; impl Display</code> ne odaje ime tipa. Pozivalac zna samo ono što mu treba: da se vrednost može ispisati.</p>`],
      ["Gde nestanu praznine", `
        <p>Iz <code>{:&gt;9}</code> nastaje <code>Formatter</code> u kome piše „širina 9, desno“. <code>Money::fmt</code> ga dobije i pozove <code>write!(f, "{}.{:02}", …)</code>. Za svako <code>{}</code> unutra važe zahtevi iz <b>tih</b> zagrada, a na širinu 9 niko ne pogleda. To nije greška u jeziku: samo tip zna šta za njega znači širina, pa mora sam da je primeni.</p>`],
      ["Zašto se ne primeti", `
        <p>Prevodilac ćuti, program ne pada, a svaki iznos je tačan. Proba koja poredi <code>money(15050).to_string()</code> prolazi. Vidi se tek kad se tip stavi u kolonu. Isto važi za <code>#[derive(Debug)]</code> na drugi način: tamo se zahtev iz <code>{:&gt;9?}</code> prosledi svakom polju posebno.</p>`],
      ["Kada je ovo dovoljno", `
        <p>Za delove koji se ne poravnavaju: spisak odvojen zarezima, adresa zahteva, poruka o grešci. I <code>Row</code> u ovom programu piše samo sa <code>write!</code>, jer niko ne traži ceo red na određenoj širini.</p>`],
    ],
    frames({ items }) {
      const out = [], bad = [], f = [{ out: [], call: 0, note: ["međutekstova: 0", "idle"], hl: ["pub fn money(para: u32) -> impl Display {"], say: `Iste tri funkcije, drugačiji potpis. ${code("money")} i ${code("row")} vraćaju uputstvo za ispis, a ne tekst.` }];
      items.forEach((x, i) => {
        out[i] = left(x.name, 8);
        f.push({ i, out: [...out], bad: [...bad], now: [i, 0], call: 1, note: ["međutekstova: 0", "found"], hl: i ? [ROW] : [WR, ROW], say: i ? `Naziv i praznine idu pravo u ${code("out")}.` : `${code("writeln!")} zove ${code("Row::fmt")}. Naziv i njegove praznine idu pravo u ${code("out")}. Poravnanje naziva radi, jer ${code("&str")} poštuje širinu.` });
        f.push({ i, out: [...out], bad: [...bad], call: 2, asks: [null, null, "širina: 9"], note: [`traži se 9 mesta, a ${money(x.para)} ima ${money(x.para).length}`, "active"], hl: [ROW], say: i ? `Za ${code(money(x.para))} isti zahtev: širina ${code(9)}, desno.` : `Na redu je iznos. ${code("Money::fmt")} dobija ${code("f")} u kome piše: širina ${code(9)}, poravnaj desno.` });
        const miss = 9 - money(x.para).length;
        out[i] = bareRow(x);
        if (miss) bad.push(i);
        f.push({ i, out: [...out], bad: [...bad], now: [i, 8, miss ? "compare" : "found"], call: 2, lost: miss > 0, asks: [null, null, "nije pročitano"], note: [miss ? `nedostaje praznina: ${miss}` : "iznos sam popunjava svih 9 mesta", miss ? "compare" : "found"], hl: ['write!(f, "{}.{:02}", self.0 / 100, self.0 % 100)'], say: miss ? i ? `Opet bez praznina: ${code(money(x.para))} stoji odmah iza naziva, a kolona ostaje nepopunjena.` : `${code("write!")} upiše celi deo, tačku i pare. Širinu niko nije pogledao, pa iznos počinje odmah iza naziva umesto da se završi na kraju kolone.` : `Iznos ima tačno devet znakova, pa se ovde razlika ne vidi. Baš zato greška ume da prođe probu.` });
      });
      f.push({ out, bad, call: 0, lost: bad.length > 0, note: [`međutekstova: 0, redova van kolone: ${bad.length}`, bad.length ? "compare" : "found"], answer: out.join(" / "), hl: ["pub fn receipt(items: &[(&str, u32)], out: &mut String) -> fmt::Result {"], say: bad.length ? `Memorija nije tražena nijednom, a tabla je pogrešna. Nema ni poruke ni upozorenja: zahtev za širinu je stigao gde treba, i tu se izgubio.` : `Tabla izgleda ispravno, ali samo zato što su svi iznosi široki tačno koliko i kolona.` });
      return f;
    },
    draw: board([["receipt", "writeln!"], ["Row::fmt", "write!"], ["Money::fmt", "write!"]], "međutekstovi na heap-u"),
  };

  // ---------- 3. Display sa pad ----------
  const padded = {
    id: "pad", tab: "3. Uz f.pad", name: "impl Display sa f.pad", file: "padded", title: "Dužina se sazna na stack-u, pa se dodaju praznine", height: H, best: true,
    lead: "Isti potpisi kao u prethodnom rešenju. Razlika je samo u <code>Money::fmt</code>: iznos se složi u mali niz na stack-u, a <code>f.pad</code> ga upiše sa svime što je pozivalac tražio.",
    pro: "Nijedan zahtev za memoriju, a tip se u zagradama ponaša kao običan tekst", con: "Desetak redova u tipu, i mora da se zna najduži mogući ispis",
    article: [
      ["Zašto pomoćni niz", `
        <p>Praznine sa leve strane se pišu <b>pre</b> iznosa, a koliko ih treba zna se tek kad se zna njegova dužina. Zato neko mora da zna ceo iznos pre prvog upisa. U prvom rešenju je to bio <code>String</code>, a ovde je niz od 11 bajtova, dovoljan i za najveći <code>u32</code>.</p>`],
      ["Šta radi f.pad", `
        <p>Prima gotov <code>&amp;str</code> i primeni ceo zahtev: širinu, stranu, znak za popunu i preciznost. Test <code>same_text_for_many_amounts</code> poredi <code>{:&gt;14}</code>, <code>{:*&lt;14}</code>, <code>{:^14}</code> i <code>{:.3}</code> sa istim zahtevima nad <code>String</code>-om, za više od dve hiljade iznosa. Preciznost kod teksta znači „najviše toliko znakova“, pa i ovde skraćuje iznos.</p>`],
      ["Zašto Row nema pad", `
        <p>Red se ne poravnava kao celina, nego poravnava svoje delove. Zahteve piše on sam, u <code>{:&lt;8}{:&gt;9}</code>. Da neko napiše <code>{:&gt;30}</code> nad redom, taj zahtev bi se izgubio. Pravilo je: <code>pad</code> treba tipu koji se u tabeli ponaša kao jedna vrednost.</p>`],
      ["Kraći put kad već postoji tekst", `
        <p>Omotač oko jedne vrednosti ne mora da slaže ništa: <code>self.0.fmt(f)</code> prosledi isti <code>f</code>, sa svim zahtevima. Za ceo broj koji je već pretvoren u cifre postoji <code>pad_integral</code>, koji zna i za znak; vidi <a href="../from_str_display/index.html">FromStr and Display round trip</a>.</p>`],
      ["Zamke", `
        <ul><li><b>Prosleđivanje u delovima.</b> <code>whole.fmt(f)?</code> pa <code>rest.fmt(f)</code> primeni širinu dva puta: umesto <code>150.50</code> na šest mesta dobije se <code>   150.    50</code>.</li>
        <li><b>Premali niz.</b> Upis tada vrati grešku, pa je vrati i <code>fmt</code>, a <code>to_string()</code> na to padne. Zato je mera najveća vrednost tipa, i to stoji u testu.</li>
        <li><b><code>f.pad(&amp;format!(…))</code></b> radi isto, uz jedan međutekst po iznosu. To je pošten kompromis kad najveća dužina nije poznata.</li></ul>`],
    ],
    frames({ items }) {
      const out = [], f = [{ out: [], call: 0, note: ["međutekstova: 0", "idle"], hl: ["pub fn money(para: u32) -> impl Display {"], say: `Potpisi su isti kao malopre, pa se nijedan pozivalac ne menja. Drugačiji je samo ispis iznosa.` }];
      items.forEach((x, i) => {
        const t = money(x.para), miss = 9 - t.length;
        out[i] = left(x.name, 8);
        f.push({ i, out: [...out], now: [i, 0], call: 1, note: ["međutekstova: 0", "found"], hl: i ? [ROW] : [WR, ROW], say: i ? `Naziv i praznine idu pravo u ${code("out")}.` : `${code("Row::fmt")} upiše naziv i traži iznos na devet mesta. Do ovde je sve isto.` });
        f.push({ i, out: [...out], call: 2, asks: [null, null, "širina: 9"], temp: [[`${t}`, "active"], [`used = ${t.length}`, "active"]], note: [`dužina iznosa: ${t.length}, u ${"out"} još ništa`, "active"], hl: ['write!(free, "{whole}.{rest:02}")', "let used = 11 - free.len();"], say: i ? `Iznos je složen na stack-u: ${code(t)}, bajtova ${code(t.length)}.` : `Iznos se prvo složi u niz od 11 bajtova na stack-u: ${code(t)}. Heap se ne dira, a sada se zna i dužina, ${code(t.length)}.` });
        out[i] = full(x);
        f.push({ i, out: [...out], now: [i, 8, "found"], call: 2, asks: [null, null, "f.pad"], temp: [[`${t}`, "seen"], [`9 - ${t.length} = ${miss}`, "found"]], note: [`praznina: ${miss}, pa ${t}`, "found"], hl: ["f.pad(text.map_err(|_| fmt::Error)?)"], say: i ? `${code("f.pad")} upiše praznina: ${code(miss)}, pa iznos.` : `${code("f.pad")} pročita širinu ${code(9)}, upiše praznina: ${code(miss)}, pa iznos. Tačka je na svom mestu.` });
      });
      f.push({ out, call: 0, note: ["tabla je tačna, međutekstova: 0", "found"], answer: out.join(" / "), hl: ["pub fn receipt(items: &[(&str, u32)], out: &mut String) -> fmt::Result {"], say: `Ista tabla kao u prvom rešenju, bez ijednog zahteva za memoriju. Cifre su upisane dva puta: na stack i u ${code("out")}. Toliko košta to što se dužina zna unapred.` });
      return f;
    },
    draw: board([["receipt", "writeln!"], ["Row::fmt", "write!"], ["Money::fmt", "f.pad"]], "niz na stack-u"),
  };

  const compare = {
    verdictTitle: "Izabrano: impl Display, uz f.pad tamo gde se poravnava",
    verdict: () => `<p>Prvo i treće rešenje daju istu tablu. Prvo za tri stavke traži memoriju 12 puta, a treće nijednom. Drugo je na pola puta: memoriju ne traži, ali je izgubilo osobinu koju je <code>String</code> imao sam od sebe.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad tekst treba <b>zadržati</b>. Ako ide u polje strukture, u ključ mape ili se ispisuje više puta, <code>String</code> je pravi odgovor, jer se uputstvo izvršava iznova pri svakom ispisu.</li>
      <li><b>Gde još:</b> u količini koda. <code>money</code> je imala jedan red, a sada je tip sa svojim <code>fmt</code>. Za poruku koja se napravi jednom to ne vredi.</li>
      <li><b>I u potpisu:</b> vrednost pozajmljuje svoje podatke, pa ne može iz funkcije koja je tekst sama napravila (E0597).</li>
      <li><b>Brzina nije merena.</b> Izbrojani su samo zahtevi za memoriju, u testu <code>page_example</code>.</li></ul>`,
    article: [
      ["Šta vratiti iz funkcije koja pravi tekst", `
        <table><thead><tr><th>rezultat</th><th>kada</th></tr></thead><tbody>
        <tr><td><code>String</code></td><td>tekst se čuva, meri, poredi ili ispisuje više puta</td></tr>
        <tr><td><code>impl Display</code></td><td>tekst ide pravo u nešto veće: red, fajl, poruku</td></tr>
        <tr><td><code>&amp;str</code> ili <code>Cow</code></td><td>tekst već postoji, ceo ili skoro ceo; vidi <a href="../cow/index.html">Cow</a></td></tr>
        <tr><td>ništa, uz <code>&amp;mut impl fmt::Write</code></td><td>piše se mnogo delova, sa petljama i uslovima</td></tr></tbody></table>
        <p>Od <code>impl Display</code> se do teksta uvek stiže sa <code>.to_string()</code>. Obrnuto ne vredi: kad funkcija jednom vrati <code>String</code>, tekst je već napravljen.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>String</th><th>samo write!</th><th>uz f.pad</th></tr></thead><tbody>
        <tr><td>oznaka valute iza iznosa</td><td>izmena u <code>money</code></td><td>izmena u <code>Money::fmt</code></td><td>isto, i veći niz</td></tr>
        <tr><td>kolona od 12 mesta</td><td>broj u <code>row</code></td><td>opet se zanemari</td><td>broj u <code>row</code></td></tr>
        <tr><td>račun ide pravo u fajl</td><td>međutekstovi ostaju</td><td>drugi parametar u <code>receipt</code></td><td>drugi parametar u <code>receipt</code></td></tr>
        <tr><td>iznos se pamti uz porudžbinu</td><td>bez izmene</td><td>dodaj <code>.to_string()</code></td><td>dodaj <code>.to_string()</code></td></tr>
        <tr><td>iznos između zvezdica, <code>{:*^12}</code></td><td>radi</td><td>zvezdica nema</td><td>radi</td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <p><code>Path::display()</code> vraća tip <code>Display</code>, a ne tekst, i poštuje širinu. <code>char::to_uppercase()</code> takođe vraća vrednost koja ume da se ispiše. <code>Ipv4Addr</code> radi isto što i treće rešenje: kad širina nije tražena piše pravo, a kad jeste, složi adresu u niz stalne dužine, pa zove <code>pad</code> (<a href="https://doc.rust-lang.org/src/core/net/ip_addr.rs.html" target="_blank" rel="noopener">izvorni kod</a>). Test <code>standard_library</code> proverava ponašanje sva tri.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>fmt::from_fn</code>.</b> Pravi <code>Display</code> od zatvorenja, bez posebnog tipa. Stabilan je od verzije 1.93, a stranica se proverava sa 1.91. Zamena od deset redova je u testu <code>from_a_closure</code>.</li>
        <li><b><code>format_args!</code>.</b> Ni on ne traži memoriju, ali njegov rezultat pozajmljuje privremene vrednosti, pa ne može da se vrati iz funkcije (E0716). Dobar je kao argument.</li>
        <li><b><code>write_money(out, para)</code>.</b> Bez međuteksta, ali ne može da stane u <code>{}</code>, pa se red raspadne na više poziva.</li>
        <li><b>Rezervisanje mesta u <code>out</code>.</b> Drugi deo istog posla; vidi <a href="../string_capacity/index.html">Reserve String capacity</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const ways = {
    label: "Kuda ode širina 9", height: 270,
    frames: () => [
      { at: 0, say: "<code>{:&gt;9}</code> se pretvori u <code>Formatter</code>: odredište i spisak zahteva. Tip koji se ispisuje dobija oba." },
      { at: 1, say: "<code>write!(f, \"{}\", …)</code> zadrži odredište, a zahteve uzme iz <b>svojih</b> zagrada. U <code>{}</code> ne piše ništa, pa širina ne važi ni za šta." },
      { at: 2, say: "<code>self.0.fmt(f)</code> prosledi isti <code>f</code>. Zahtev stigne do unutrašnje vrednosti i ona ga ispuni. Za omotač oko jedne vrednosti ovo je sve." },
      { at: 3, say: "Isti trik nad dva dela ispuni zahtev dva puta, pa praznine osvanu i u sredini iznosa. Prosleđivanje važi samo za jedan deo." },
      { at: 4, say: "<code>f.pad(text)</code> primeni zahtev jednom, na ceo tekst. Zato tekst mora da bude složen pre poziva." },
    ],
    draw(f) {
      const F = { x: 16, y: 100, w: 170, h: 70 }, R = [["write!(f, \"{}\", ..)", "[150.50]"], ["self.0.fmt(f)", "[    15050]"], ["dva puta .fmt(f)", "[      150.       50]"], ["f.pad(\"150.50\")", "[   150.50]"]];
      const m = [...box("f", F, "Formatter", { lines: ["odredište: out", "širina 9, desno"], state: f.at === 0 ? "active" : "idle" })];
      R.forEach(([t, o], i) => {
        const b = { x: 270, y: 16 + i * 62, w: 210, h: 40 }, on = f.at === i + 1, seen = f.at > i + 1, bad = i === 0 || i === 2;
        m.push(mark.cell(`w${i}`, b.x, b.y, b.w, b.h, t, { size: 13, state: on ? "active" : seen ? "seen" : "ghost" }), mark.link(`l${i}`, 189, 118 + i * 11, 266, b.y + 20, { arrow: true, state: on ? "active" : "idle" }));
        m.push(mark.cell(`o${i}`, 500, b.y, 244, b.h, on || seen ? o : "", { size: 13, state: on || seen ? (bad ? "compare" : "found") : "ghost" }));
      });
      return m;
    },
  };
  const lazy = {
    label: "Uputstvo, a ne tekst", height: 240,
    frames: () => [
      { calls: 0, on: 0, dest: ["", "", ""], say: "<code>let red = row(\"kafa\", 15050);</code> Ništa nije ispisano i ništa nije napravljeno. U promenljivoj su adresa naziva i broj." },
      { calls: 1, on: 1, dest: ["red", "", ""], say: "<code>write!(out, \"{red}\")</code>: tek sada se zove <code>fmt</code>, i znakovi odlaze u <code>out</code>." },
      { calls: 2, on: 2, dest: ["red", "red", ""], say: "Ista vrednost ide i u fajl, bez izmene. Ali <code>fmt</code> radi ponovo: ništa od prvog ispisa nije zapamćeno." },
      { calls: 3, on: 3, dest: ["red", "red", "String"], say: "Kad će isti tekst trebati više puta, napravi ga jednom: <code>red.to_string()</code>. Od tada se samo prepisuje." },
      { calls: 3, on: 4, dest: ["red", "red", "String"], say: "Dok uputstvo postoji, naziv je pozajmljen. Ako treba da ga nadživi, na primer u drugoj niti ili u strukturi, opet je potreban <code>String</code>." },
    ],
    draw(f) {
      const R = { x: 16, y: 82, w: 200, h: 70 }, m = [...box("r", R, "red", { lines: ["naziv: &str", "para: 15050"], state: f.on === 0 ? "active" : f.on === 4 ? "compare" : "idle" })];
      ["out", "fajl", "to_string()"].forEach((t, i) => {
        const b = { x: 480, y: 16 + i * 70, w: 264, h: 50 }, done = f.dest[i], now = f.on === i + 1;
        m.push(...box(`d${i}`, b, t, { lines: [done ? "kafa ... 150.50" : "još ništa"], state: now ? "found" : done ? "seen" : "ghost" }), ...wire(`l${i}`, R, b, { state: now ? "active" : "idle" }));
      });
      m.push(mark.cell("n", 16, 186, 200, 34, `poziva fmt: ${f.calls}`, { size: 14, state: f.calls > 1 ? "compare" : "idle" }));
      return m;
    },
  };

  LC.start({
    title: "Return impl Display instead of String", group: "Strings and memory", home: "rust_patterns/index.html", strict: true,
    summary: "Funkcija koja pravi deo većeg teksta vraća uputstvo za ispis, pa međutekstova nema; širinu iz zagrada mora sama da primeni kroz f.pad.",
    input: {
      fields: [{ id: "items", label: "stavke, u parama", size: 44 }],
      presets: [
        { label: "Tri stavke", values: { items: "kafa 15050, čaj 9000, kolač 132005" } },
        { label: "Pun iznos", values: { items: "laptop 12999900, miš 249900" } },
        { label: "Pare bez dinara", values: { items: "kesa 5, račun 0" } },
        { label: "Greška se ne vidi", values: { items: "auto 95000000, kombi 87000050" } },
      ],
      parse({ items }) {
        const list = items.normalize("NFC").split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const m = /^([\p{L}\d]{1,7}) (\d{1,8})$/u.exec(t);
          if (!m) throw new Error(`„${t}“: stavka je naziv do 7 slova, razmak, pa broj para do 8 cifara.`);
          return { name: m[1], para: Number(m[2]) };
        });
        if (!list.length || list.length > 3) throw new Error("Za prikaz od jedne do tri stavke, odvojene zarezom.");
        return { items: list };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)];
        return { items: Array.from({ length: 1 + Math.floor(rnd() * 3) }, () => ({ name: Array.from({ length: 1 + Math.floor(rnd() * 7) }, () => pick([..."abčdežšo5"])).join(""), para: Math.floor(rnd() * 10 ** (1 + Math.floor(rnd() * 8))) })) };
      },
      // Tekst se rastavi nazad: iz svakog reda moraju da se vrate naziv i broj para.
      valid({ items }, answer, { id }) {
        if (id === "zadatak") return answer === `najmanje upisa: ${items.length * 18}`;
        const rows = answer.split(" / ");
        return rows.length === items.length && rows.every((r, i) => {
          const c = [...r], sum = c.slice(8).join(""), m = /^( *)(\d+)\.(\d\d)$/.exec(sum);
          return c.slice(0, 8).join("").trimEnd() === items[i].name && m && Number(m[2] + m[3]) === items[i].para && (id === "write" ? m[1] === "" : c.length === 17);
        });
      },
    },
    scenes: [task, strings, bare, padded],
    compare,
    deep: {
      figures: { Rešenje: lazy, Struktura: ways },
      article: [
        ["Problem", `
          <p>Funkcije koje prave tekst se slažu jedna u drugu: iznos u red, red u tabelu, tabela u poruku. Kad svaka vraća <code>String</code>, svaki sloj pravi tekst samo da bi ga sloj iznad prepisao. Funkcije su ispravno podeljene, a cena raste sa brojem slojeva, iako se u gotovom tekstu ništa od toga ne vidi.</p>`],
        ["Rešenje", `
          <p>Funkcija ne vrati tekst, nego vrednost koja zna kako se tekst piše. Slojevi ostaju, a znakovi putuju samo jednom, pravo na odredište. Koje je to odredište, bira onaj na vrhu: tekst, fajl ili ekran. Animacija pokazuje i drugu stranu: uputstvo se izvršava pri svakom ispisu.</p>`],
        ["Analogija", `
          <p>Kuvar može da pošalje gotovo jelo ili recept. Jelo se jede odmah, ali ako ide u veći obrok, mora da se prepakuje u svaki sledeći tanjir. Recept se izvede tek u tanjiru u kom će se jesti. Zato recept koji važi za svaki tanjir mora da kaže i šta kad je tanjir veći od porcije. To je <code>f.pad</code>.</p>`],
        ["Struktura", `
          <ul><li><b>Tip dela</b>, <code>Money</code> i <code>Row</code>: privatan, nosi samo podatke ili pozajmice.</li>
          <li><b>Funkcija</b> koja ga vraća kao <code>impl Display</code>: jedino što se spolja vidi.</li>
          <li><b><code>Formatter</code></b>: odredište i zahtevi iz zagrada, zajedno.</li>
          <li><b>Vrh</b>: jedno <code>write!</code> ili <code>println!</code>, koje sve pokrene.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Kad rezultat funkcije skoro uvek završi u <code>format!</code>, <code>write!</code> ili <code>println!</code>.</li>
          <li>Kad se zove u petlji: redovi tabele, zapisi dnevnika, delovi upita.</li>
          <li>Kad se poruka možda i neće ispisati. Uputstvo koje niko ne ispiše ne košta ništa osim podataka u njemu.</li>
          <li><b>Ne:</b> kad pozivalac traži dužinu, poredi tekst ili ga čuva. Tada bi svako prvo napisao <code>.to_string()</code>.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>Napravi malu strukturu od parametara funkcije. Tekst pozajmi, brojeve kopiraj.</li>
          <li>Telo funkcije prebaci u <code>fmt</code>, a <code>format!</code> zameni sa <code>write!(f, …)</code>.</li>
          <li>Povratni tip promeni u <code>impl Display</code>, uz <code>+ 'a</code> ako pozajmljuje. U izdanju 2024 se pozajmica podrazumeva.</li>
          <li>Odluči da li se vrednost poravnava. Ako da, složi je pa pozovi <code>f.pad</code>.</li>
          <li>U test stavi <code>{:&gt;14}</code> i uporedi sa istim zahtevom nad <code>to_string()</code>. Bez tog testa se gubitak širine ne primeti.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> nijedan međutekst, ma koliko slojeva bilo.</li>
          <li><b>Za:</b> isti deo ide u tekst, fajl ili na ekran.</li>
          <li><b>Protiv:</b> svaki deo je tip sa svojim <code>fmt</code>, umesto jednog reda.</li>
          <li><b>Protiv:</b> zahtevi iz zagrada se izgube ako se na njih ne misli.</li>
          <li><b>Protiv:</b> posao se ponavlja pri svakom ispisu.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../../memory/string_building/index.html"><b>Building a String</b></a>: šta <code>format!</code> i <code>write!</code> traže od heap-a, korak po korak.</li>
          <li><a href="../string_capacity/index.html"><b>Reserve String capacity</b></a>: kad međutekstova nema, ostaje još da i <code>out</code> ne raste.</li>
          <li><a href="../from_str_display/index.html"><b>FromStr and Display round trip</b></a>: kad se ispis kasnije čita nazad, pa je oblik obećanje.</li>
          <li><a href="../return_impl_trait/index.html"><b>impl Trait instead of Box&lt;dyn Iterator&gt;</b></a>: ista vrsta potpisa, za lanac umesto za tekst.</li>
          <li><a href="../buffer_reuse/index.html"><b>Reuse the read buffer</b></a>: isti cilj na strani čitanja.</li>
          <li><a href="../redacted_debug/index.html"><b>Redacted Debug for secrets</b></a>: još jedan slučaj kad <code>fmt</code> treba napisati ručno.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/fmt/struct.Formatter.html#method.pad" target="_blank" rel="noopener">Formatter::pad</a>, <a href="https://doc.rust-lang.org/std/fmt/trait.Display.html" target="_blank" rel="noopener">fmt::Display</a>, <a href="https://doc.rust-lang.org/std/fmt/fn.from_fn.html" target="_blank" rel="noopener">fmt::from_fn</a> i <a href="https://doc.rust-lang.org/std/macro.format_args.html" target="_blank" rel="noopener">format_args!</a>.</p>`],
      ],
    },
  });
})();
