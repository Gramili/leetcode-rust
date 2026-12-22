// Layered architecture: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const price = (q) => { const full = q * 500; return q >= 3 ? full - Math.floor(full / 10) : full; };
  const line = (web, phone, left) => `sajt: ${web ?? "odbijeno"}, telefon: ${phone ?? "odbijeno"}, ostalo: ${left}`;

  const WEB = { x: 16, y: 14, w: 240, h: 50 }, TEL = { x: 504, y: 14, w: 240, h: 50 }, DB = { x: 250, y: 252, w: 260, h: 56 };
  const ROWS = ["provera", "cena", "upis"], rowY = (i) => 78 + i * 46;
  const entry = (key, b, title, sub, state) => box(key, b, title, { lines: [sub], state: state ?? "idle" });
  const base = (f) => box("db", DB, `ostalo: ${f.left}`, { lines: [`naplaćeno: ${f.sold}`], state: f.left < 0 ? "compare" : f.write ? "active" : "idle" });

  /** Dve kolone koraka, po jedna za svaki ulaz. `miss` su koraci kojih u toj koloni nema. */
  const columns = (f, shared) => {
    const m = [...entry("web", WEB, "sajt", f.web ?? "qty=…", f.who === "web" ? "active" : f.web ? "seen" : null), ...entry("tel", TEL, "telefon", f.tel ?? "…", f.who === "tel" ? "active" : f.tel ? "seen" : null), ...base(f)];
    [["web", WEB], ["tel", TEL]].forEach(([id, b]) => ROWS.forEach((r, i) => {
      const miss = id === "tel" && r === "provera", calls = shared && r === "cena", on = f.who === id && f.row === i;
      const text = miss ? "nema provere" : calls ? "price(qty)" : r === "cena" ? (id === "tel" ? "cena, bez popusta" : "cena i popust") : r;
      m.push(mark.cell(`${id}${i}`, b.x, rowY(i), b.w, 36, text, { size: 14, state: miss ? (on ? "compare" : "ghost") : on ? (f.bad ? "compare" : "active") : "idle" }));
    }));
    if (shared) {
      const P = { x: 305, y: rowY(1) - 5, w: 150, h: 46 }, on = f.row === 1;
      m.push(...box("price", P, "price", { lines: ["jedno pravilo"], state: on ? "active" : "found" }), mark.link("pw", 259, rowY(1) + 18, 302, rowY(1) + 18, { arrow: true, state: on && f.who === "web" ? "active" : "idle" }), mark.link("pt", 501, rowY(1) + 18, 458, rowY(1) + 18, { arrow: true, state: on && f.who === "tel" ? "active" : "idle" }));
    }
    m.push(mark.link("dw", 136, 209, 247, 270, { arrow: true, state: f.write && f.who === "web" ? "active" : "idle" }), mark.link("dt", 624, 209, 513, 270, { arrow: true, state: f.write && f.who === "tel" ? "active" : "idle" }));
    return m;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ista prodaja sa dva ulaza", height: 320,
    lead: "Prodavnica prima porudžbine sa sajta, a odnedavno i telefonom. Pravila su ista, samo se drugačije pita i drugačije odgovara.",
    article: [
      ["Šta se tačno traži", `
        <p>Komad košta 500, a za tri i više ide 10% popusta. Porudžbina se prihvata samo ako na lageru ima dovoljno, i tada se upiše prodaja i smanji lager. Prvo stiže porudžbina sa sajta, pa telefonska. Izlaz su oba odgovora i stanje lagera posle njih.</p>`],
      ["Koliko tu ima različitih poslova", `
        <p>Tri, i menjaju se iz različitih razloga:</p>
        <ul><li><b>Kako se pita i odgovara.</b> Sajt šalje tekst i čeka broj statusa, a telefonista kuca količinu i čita rečenicu.</li>
        <li><b>Šta je pravilo.</b> Popust, provera, redosled.</li>
        <li><b>Gde se čuva.</b> Danas u jednoj tabeli, sutra u drugoj.</li></ul>
        <p>Ceo razgovor o slojevima je pitanje da li ta tri posla stoje u istoj funkciji.</p>`],
    ],
    frames(input) {
      const { left, web, tel } = input, okW = web <= left, l1 = okW ? left - web : left, okT = tel <= l1, l2 = okT ? l1 - tel : l1;
      return [
        { left, sold: 0, say: `Na lageru je ${code(left)}. Pravila: 500 po komadu, 10% popusta za tri i više, i ne prodaje se ono čega nema.` },
        { left, sold: 0, who: "web", web: `qty=${web}`, say: `Sajt šalje tekst ${code(`qty=${web}`)}. Cena po pravilu je ${code(price(web))}.` },
        { left: l1, sold: okW ? price(web) : 0, who: "web", web: okW ? `200 ${price(web)}` : "409 nema dovoljno", write: okW, say: okW ? `Ima dovoljno, pa se prodaja upisuje. Ostaje ${code(l1)}.` : `Traži se ${code(web)}, a ima ${code(left)}. Odbija se i ništa se ne menja.` },
        { left: l1, sold: okW ? price(web) : 0, who: "tel", web: okW ? `200 ${price(web)}` : "409 nema dovoljno", tel: `${tel} kom`, say: `Zatim telefon: ${code(tel)} komada, od preostalih ${code(l1)}. Cena po <b>istom</b> pravilu je ${code(price(tel))}.` },
        { left: l2, sold: (okW ? price(web) : 0) + (okT ? price(tel) : 0), who: "tel", web: okW ? `200 ${price(web)}` : "409 nema dovoljno", tel: okT ? `naplati ${price(tel)}` : "reci da nema", write: okT, answer: line(okW ? price(web) : null, okT ? price(tel) : null, l2), say: okT ? `I ovde ima dovoljno. Oba ulaza su poštovala isto pravilo, a ostaje ${code(l2)}.` : `Nema dovoljno, pa telefonista mora da čuje „nema“. Lager ostaje ${code(l2)}.` },
      ];
    },
    draw(f) {
      const R = { x: 250, y: 110, w: 260, h: 60 }, w = { x: 16, y: 110, w: 170, h: 60 }, t = { x: 574, y: 110, w: 170, h: 60 };
      return [...entry("web", w, "sajt", f.web ?? "čeka", f.who === "web" ? "active" : null), ...entry("tel", t, "telefon", f.tel ?? "čeka", f.who === "tel" ? "active" : null), ...box("r", R, "ista pravila", { lines: ["500, od tri komada -10%"], state: f.who ? "found" : "idle" }), ...base(f),
        ...wire("a", w, R, { state: f.who === "web" ? "active" : "idle" }), ...wire("b", t, R, { state: f.who === "tel" ? "active" : "idle" }), ...wire("c", R, DB, { state: f.write ? "active" : "idle" })];
    },
  };

  /** Kadrovi za prva dva rešenja: razlikuju se samo po ceni telefonom i po tome gde ona piše. */
  const twoColumns = (input, shared) => {
    const { left, web, tel } = input, f = [], okW = web <= left;
    let l = left, sold = 0;
    f.push({ left: l, sold, hl: ["pub struct Db {"], say: shared ? `Cena je izvučena u ${code("price")}. Sve ostalo je ostalo gde je bilo, u dve funkcije.` : `Svaki ulaz ima svoju funkciju, i u njoj ceo posao. Telefonska je prepisana iz one za sajt, pre godinu dana.` });
    f.push({ left: l, sold, who: "web", row: 0, web: `qty=${web}`, hl: ["if qty < 1 || qty > db.left {"], say: okW ? `Sajt traži ${code(web)}, ima ${code(l)}. Provera prolazi.` : `Sajt traži ${code(web)}, a ima ${code(l)}. Provera odbija i tu je kraj.` });
    let w = null;
    if (okW) {
      w = price(web); l -= web; sold += w;
      f.push({ left: l + web, sold: sold - w, who: "web", row: 1, web: `qty=${web}`, hl: [shared ? "let total = price(qty);" : web >= 3 ? "total -= total / 10;" : "let mut total = qty * 500;"], say: `Cena je ${code(w)}${web >= 3 ? ", sa popustom" : ", bez popusta jer je manje od tri"}.` });
      f.push({ left: l, sold, who: "web", row: 2, web: `200 ${w}`, write: true, hl: ["db.sold.push(total);"], say: `Upisano. Ostaje ${code(l)}.` });
    }
    const webText = okW ? `200 ${w}` : "409 nema dovoljno", over = tel > l, t = shared ? price(tel) : tel * 500, wrong = t !== price(tel);
    f.push({ left: l, sold, who: "tel", row: 0, web: webText, tel: `${tel} kom`, hl: ["pub fn phone(qty: i64, db: &mut Db) -> String {"], say: `Telefonom se traži ${code(tel)}. U ovoj funkciji provere <b>nema</b>: dodata je u ${code("web")}, a ovde je niko nije dodao.${over ? ` Na lageru je samo ${code(l)}.` : " Ovaj put slučajno ne smeta."}` });
    f.push({ left: l, sold, who: "tel", row: 1, bad: wrong, web: webText, tel: `${tel} kom`, hl: [shared ? "let due = price(qty);" : "let price = qty * 500;"], say: shared ? `Cena ide kroz istu funkciju, i tačna je: ${code(t)}. Taj deo je rešen.` : wrong ? `Cena je ${code(t)}, a po pravilu ${code(price(tel))}. Popust je uveden na sajtu, a ovaj prepis za njega ne zna.` : `Cena je ${code(t)}. Za manje od tri komada razlika se ne vidi.` });
    l -= tel; sold += t;
    f.push({ left: l, sold, who: "tel", row: 2, write: true, web: webText, tel: `naplati ${t}`, hl: [shared ? "db.sold.push(due);" : "db.sold.push(price);"], say: l < 0 ? `Upisano je i ono čega nema: na lageru je ${code(l)}.` : `Upisano. Ostaje ${code(l)}.` });
    const right = !over && !wrong;
    f.push({ left: l, sold, web: webText, tel: `naplati ${t}`, answer: line(w, t, l), hl: ["pub fn web(body: &str, db: &mut Db) -> String {"], say: right ? `Ovaj put je ishod ispravan. Dve funkcije i dalje ništa ne drži usklađenim.` : shared ? `Zajednička cena nije dovoljna. Pravilo nije samo broj, nego i <b>redosled</b>: prvo proveri, pa računaj, pa upiši.` : `Isti kupac, isto pravilo, drugačiji ishod zavisno od toga kako je poručio.` });
    return f;
  };

  const handlers = {
    id: "obrada", tab: "1. Sve u obradi", name: "Sve u obradi zahteva", file: "in_handlers", title: "Svaki ulaz ima svoj prepis pravila", height: 320,
    lead: "Funkcija koja prima zahtev radi sve: čita tekst, proverava, računa, upisuje. Za jedan ulaz je to najkraće. Nevolja dolazi sa drugim.",
    pro: "Ceo tok se čita odozgo nadole, u jednoj funkciji", con: "Pravilo se ne može pozvati bez zahteva, pa ga drugi ulaz prepiše, i prepisi se raziđu",
    article: [
      ["Kako je nastalo", `
        <p>Nije nemar. Kad je postojao samo sajt, ovo je bila ispravna i najkraća verzija. Onda je stigao telefon, a pravila su bila zarobljena u funkciji koja prima tekst <code>qty=3</code>. Telefonista takav tekst nema. Najbrže je bilo prepisati potrebne redove.</p>`],
      ["Zašto se prepisi raziđu", `
        <p>Onaj ko uvodi popust radi na zahtevu „popust na sajtu“. Otvori <code>web</code>, promeni, isproba. Da postoji i <code>phone</code>, ne vidi se odatle. Posle godinu dana dve funkcije liče, a nisu iste, i niko ne zna koja razlika je namerna.</p>`],
      ["Šta je sa testom", `
        <p>Da bi se proverio popust, mora da se sklopi tekst zahteva i pročita broj iz teksta odgovora. Test pravila tako puca i kad se promeni samo oblik odgovora.</p>`],
      ["Kada je ovo u redu", `
        <p>Jedan ulaz, nekoliko redova pravila, i alat koji koristiš sam. Slojevi pre prvog drugog ulaza su trošak bez dobitka.</p>`],
    ],
    frames: (input) => twoColumns(input, false),
    draw: (f) => columns(f, false),
  };

  const shared = {
    id: "pravilo", tab: "2. Zajednička cena", name: "Izdvojeno samo računanje", file: "shared_rule", title: "Račun je zajednički, a redosled nije", height: 320,
    lead: "Prvi lek koji svakom padne na pamet: izvuci račun u funkciju. To pomaže, ali samo za ono što je izvučeno.",
    pro: "Jedna mala izmena, a cena je odmah svuda ista", con: "Provera, upis i njihov redosled i dalje postoje u dva primerka",
    article: [
      ["Šta je rešeno", `
        <p>Formula stoji na jednom mestu i može da se proveri bez zahteva: <code>price(3) == 1350</code>. Za mnogo programa je ovo dovoljno, i dobar je prvi korak.</p>`],
      ["Šta nije", `
        <p>Prodaja nije samo račun. To je <i>postupak</i>: proveri, pa izračunaj, pa upiši. Funkcija <code>price</code> ne može da natera pozivaoca da pre nje proveri lager. <code>phone</code> je ne poziva pogrešno; samo preskače korak za koji niko nije rekao da je obavezan.</p>`],
      ["Znak da treba dalje", `
        <p>Kad posle izdvajanja dve funkcije i dalje imaju isti niz poziva, jedan ispod drugog, zajednički je i taj niz. Izvuci njega, a ne još jedan komad iz njega.</p>`],
    ],
    frames: (input) => twoColumns(input, true),
    draw: (f) => columns(f, true),
  };

  // ---------- 3. slojevi ----------
  const layers = {
    id: "slojevi", tab: "3. Tri sloja", name: "Tri sloja", file: "layers", title: "Ceo postupak stoji u sredini, a ulazi ga samo zovu", height: 330, best: true,
    lead: "Prezentacija prevodi pitanje i odgovor, logika sprovodi ceo postupak, podaci čuvaju. Svaki sloj poznaje samo onaj ispod sebe.",
    pro: "Korak ne može da se preskoči, jer ga ulazi i ne vide; logika se proverava bez zahteva", con: "Za najmanju novu stvar, na primer polje u odgovoru, često se diraju sva tri sloja",
    article: [
      ["Ideja", `
        <p>Crta se povlači ispod <i>celog postupka</i>, a ne ispod računa. <code>logic::place</code> je jedina vrata ka prodaji. Ko god stigne, sajt, telefon ili noćni uvoz, mora kroz njih, i dobija proveru hteo ne hteo.</p>`],
      ["Pravilo koje drži slojeve", `
        <p><b>Zavisnost ide samo naniže.</b> Prezentacija zna za logiku, logika za podatke, podaci ni za koga. Zato u logici nema ni <code>409</code> ni reči „telefon“: ona vrati <code>NotEnough</code>, a svaki ulaz to kaže na svoj način.</p>`],
      ["Šta čuva Rust, a šta ne", `
        <p><code>price</code> nije <code>pub</code>, pa je van modula <code>logic</code> niko ne može pozvati mimo postupka. To prevodilac čuva. Ali pravilo „samo naniže“ u okviru istog paketa ne čuva niko: <code>data</code> može da napiše <code>use super::logic</code> i prevešće se. Ako je to važno, slojevi postaju posebni paketi, jer paketi ne mogu da zavise u krug.</p>
        <p>I u ovom primeru postoji pukotina: polja <code>Db</code> su javna, pa bi prezentacija mogla da upiše mimo logike. Ovde su javna da bi ih test pogledao; u pravom programu bi bila zatvorena.</p>`],
      ["Zamke", `
        <ul><li><b>Prolazni sloj.</b> Deset funkcija u logici koje samo zovu podatke istog imena. Za čitanje bez pravila dozvoli preskakanje, i to zapiši kao dogovor.</li>
        <li><b>Curenje naviše.</b> Logika koja vraća red iz tabele, sa brojevima kolona, veže prezentaciju za bazu.</li>
        <li><b>Logika i dalje zavisi od podataka.</b> Da bi se proverila, treba joj <code>Db</code>. Ovde je to obična struktura, pa ne smeta. Kad je prava baza, vredi okrenuti zavisnost, što radi <a href="../hexagonal/index.html">heksagonalna</a>.</li></ul>`],
    ],
    frames(input) {
      const { left, web, tel } = input, f = [];
      let l = left, sold = 0;
      const texts = {}, out = {};
      f.push({ left: l, sold, hl: ["pub mod logic {"], say: `Dva ulaza gore, jedan postupak u sredini, podaci dole. Strelice idu samo naniže.` });
      for (const [who, qty, name] of [["web", web, "Sajt"], ["tel", tel, "Telefon"]]) {
        texts[who] = who === "web" ? `qty=${qty}` : `${qty} kom`;
        const ok = qty <= l;
        f.push({ left: l, sold, who, ...texts, call: true, hl: [who === "web" ? 'let Ok(qty) = digits.parse::<i64>() else {' : "pub fn phone(qty: i64, db: &mut Db) -> String {"], say: who === "web" ? `${name}: iz teksta se vadi broj ${code(qty)} i predaje logici. To je sve što prezentacija ume.` : `${name}: broj ${code(qty)} je već tu, pa se samo predaje <b>istoj</b> funkciji.` });
        f.push({ left: l, sold, who, ...texts, step: 0, bad: !ok, hl: ["if qty < 1 || qty > db.left {"], say: ok ? `Provera: traži se ${code(qty)}, ima ${code(l)}.` : `Provera: traži se ${code(qty)}, a ima ${code(l)}. Vraća se ${code("NotEnough")}, i dalje se ne ide.` });
        if (ok) {
          out[who] = price(qty); l -= qty; sold += out[who];
          texts[who] = who === "web" ? `200 ${out[who]}` : `naplati ${out[who]}`;
          f.push({ left: l, sold, who, ...texts, step: 2, write: true, hl: ["let total = price(qty);", "db.record(qty, total);"], say: `Cena ${code(out[who])}${qty >= 3 ? ", sa popustom" : ""}, pa upis. Ostaje ${code(l)}.` });
        } else {
          texts[who] = who === "web" ? "409 nema dovoljno" : "reci da nema";
          f.push({ left: l, sold, who, ...texts, back: true, hl: [who === "web" ? '"409 nema dovoljno".to_string()' : '"reci da nema".to_string()'], say: who === "web" ? `Prezentacija ${code("NotEnough")} prevodi u status 409.` : `Isti ${code("NotEnough")} ovde postaje rečenica za telefonistu.` });
        }
      }
      f.push({ left: l, sold, ...texts, answer: line(out.web, out.tel, l), hl: ["pub fn place(qty: i64, db: &mut Db) -> Result<i64, NotEnough> {"], say: `Oba ulaza su prošla kroz isti postupak. Na lageru je ${code(l)}, i ispod nule ne može.` });
      return f;
    },
    draw(f) {
      const w = { x: 130, y: 12, w: 220, h: 50 }, t = { x: 410, y: 12, w: 220, h: 50 }, P = { x: 250, y: 102, w: 260, h: 40 }, on = f.call || f.step != null || f.back;
      const m = [label("l0", 12, 42, "prezentacija"), label("l1", 12, 126, "logika"), label("l2", 12, 285, "podaci"),
        ...entry("web", w, "sajt", f.web ?? "qty=…", f.who === "web" ? "active" : f.web ? "seen" : null), ...entry("tel", t, "telefon", f.tel ?? "…", f.who === "tel" ? "active" : f.tel ? "seen" : null),
        ...box("place", P, "place", { state: on ? "active" : "found" }), ...base(f), ...wire("a", w, P, { state: f.who === "web" && on ? "active" : "idle" }), ...wire("b", t, P, { state: f.who === "tel" && on ? "active" : "idle" })];
      ROWS.forEach((r, i) => m.push(mark.cell(`s${i}`, 170 + i * 142, 156, 136, 36, r, { size: 14, state: f.step != null && i <= f.step ? (f.bad ? "compare" : i === f.step ? "active" : "seen") : f.bad ? "ghost" : "idle" })));
      m.push(mark.link("c", 380, 195, 380, 249, { arrow: true, state: f.write ? "active" : "idle" }));
      return m;
    },
  };

  const compare = {
    verdictTitle: "Izabrano: tri sloja",
    verdict: () => `<p>Jedino rešenje kod kog novi ulaz ne može da zaobiđe proveru. Zajednička funkcija za cenu uskladi brojeve, a slojevi usklade ceo postupak.</p>
      <ul><li><b>Gde izabrano gubi:</b> na programu sa jednim ulazom. Tada je prva verzija kraća, a slojevi samo razvuku istu priču na tri mesta.</li>
      <li><b>I gde još:</b> kad se često dodaju nova polja. Svako prolazi kroz prezentaciju, logiku i podatke.</li>
      <li><b>Brzina nije merena.</b> Razlika je u nekoliko poziva funkcija, pored kojih stoje mreža i baza.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>sve u obradi</th><th>zajednička cena</th><th>tri sloja</th></tr></thead><tbody>
        <tr><td>popust od pet komada</td><td>svaki ulaz</td><td><code>price</code></td><td><code>price</code></td></tr>
        <tr><td>najviše deset po kupcu</td><td>svaki ulaz</td><td>svaki ulaz</td><td><code>place</code></td></tr>
        <tr><td>treći ulaz, noćni uvoz</td><td>treći prepis</td><td>prepis postupka</td><td>jedna funkcija u prezentaciji</td></tr>
        <tr><td>druga baza</td><td>svaki ulaz</td><td>svaki ulaz</td><td>samo podaci</td></tr>
        <tr><td>novo polje u odgovoru i tabeli</td><td>jedno mesto po ulazu</td><td>jedno mesto po ulazu</td><td>sva tri sloja</td></tr></tbody></table>`],
      ["Iz stvarnog sveta", `
        <p>Mrežni protokoli su slojevi u najčistijem obliku: ko piše HTTP ne zna da li ispod ide žica ili vazduh. U Rustu se to vidi u <code>std::io</code>: <code>BufReader&lt;TcpStream&gt;</code> čita redove i ne zna odakle stižu bajtovi.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Podela po celinama.</b> Umesto tri vodoravna sloja, po jedan folder za svaku mogućnost: poručivanje, otkazivanje, izveštaj, svaki sa svojom obradom, pravilom i upitom. Bolje kad se mogućnosti menjaju nezavisno. Unutar jedne celine opet važi ista podela, samo manja.</li>
        <li><b>Četvrti sloj, „servisi“.</b> Koristan kad jedan postupak spaja više delova logike. Ovde ih ima samo jedan, pa bi bio prolazni sloj.</li>
        <li><b>Okrenuta zavisnost.</b> To je posebna stranica, <a href="../hexagonal/index.html">Hexagonal architecture</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const L = [["prezentacija", "zna za tekst i status"], ["logika", "zna za pravila"], ["podaci", "zna za tabele"]];
  const rule = {
    label: "Ko koga sme da poznaje", height: 250,
    frames: () => [
      { ok: [0, 1], say: "Dozvoljeno: svaki sloj zove onaj neposredno ispod. To su jedine dve strelice koje treba da postoje." },
      { up: true, say: "Zabranjeno: podaci zovu logiku. Nastaje krug, i nijedan od ta dva sloja više ne može da se menja ili proverava sam." },
      { skip: true, say: "Sporno: prezentacija čita pravo iz podataka. Za običan spisak je korisno. Za upis nije, jer se tako zaobiđu pravila." },
      { word: true, say: "Najtiši prekršaj nema strelicu: kad logika vrati <code>409</code>, ona zna za web iako ga nigde ne poziva. Zavisnost može da bude i u značenju." },
    ],
    draw(f) {
      const b = L.map((_, i) => ({ x: 230, y: 14 + i * 80, w: 260, h: 54 }));
      const m = L.flatMap(([t, s], i) => box(`b${i}`, b[i], t, { lines: [f.word && i === 1 ? "vraća 409" : s], state: f.word && i === 1 ? "compare" : f.ok ? "found" : "idle" }));
      for (const i of [0, 1]) m.push(mark.link(`d${i}`, 330, 70 + i * 80, 330, 91 + i * 80, { arrow: true, state: f.ok ? "active" : "idle" }));
      if (f.up) m.push(mark.link("u", 420, 171, 420, 151, { arrow: true, state: "compare" }), mark.text("ut", 510, 165, "krug", { size: 14 }));
      if (f.skip) m.push(mark.link("s1", 493, 41, 560, 41, { state: "compare" }), mark.link("s2", 560, 41, 560, 201, { state: "compare" }), mark.link("s3", 560, 201, 494, 201, { arrow: true, state: "compare" }), mark.text("st", 574, 125, "mimo pravila", { size: 14 }));
      return m;
    },
  };
  const change = {
    label: "Dokle stigne jedna izmena", height: 230,
    frames: () => [
      { t: "popust je sada 15%", hit: [1], say: "Promena pravila ostaje u logici. Ni ulazi ni tabela je ne primete." },
      { t: "odgovor u drugom obliku", hit: [0], say: "Promena oblika ostaje u prezentaciji." },
      { t: "druga baza", hit: [2], say: "Promena skladišta ostaje u podacima, sve dok iz njih ne cure njihovi tipovi." },
      { t: "uz porudžbinu i napomena", hit: [0, 1, 2], say: "A novo polje prolazi kroz sve. To je prava cena slojeva, i vredi je znati unapred: ako su skoro sve izmene ovakve, slojevi ne pomažu." },
    ],
    draw(f) {
      const m = [mark.cell("z", 20, 88, 270, 44, f.t, { size: 14, state: "active" })];
      L.forEach(([t], i) => { const on = f.hit.includes(i); m.push(mark.cell(`b${i}`, 460, 16 + i * 70, 240, 48, t, { size: 15, state: on ? "compare" : "idle" })); if (on) m.push(mark.link(`w${i}`, 294, 110, 456, 40 + i * 70, { arrow: true, state: "active" })); });
      return m;
    },
  };

  LC.start({
    title: "Layered architecture", group: "Layers", home: "architecture/index.html", strict: true,
    summary: "Ulaz, pravila i čuvanje stoje u tri sloja, pa svaki novi ulaz prolazi kroz isti postupak.",
    input: {
      fields: [{ id: "left", label: "lager", size: 4 }, { id: "web", label: "sajt traži", size: 4 }, { id: "tel", label: "telefon traži", size: 4 }],
      presets: [
        { label: "Nema za oba", values: { left: "5", web: "3", tel: "4" } },
        { label: "Ima za oba", values: { left: "9", web: "3", tel: "4" } },
        { label: "Bez popusta", values: { left: "5", web: "2", tel: "2" } },
        { label: "Sajt odbijen", values: { left: "4", web: "6", tel: "4" } },
        { label: "Prazan lager", values: { left: "0", web: "1", tel: "1" } },
      ],
      parse(v) {
        const n = {};
        for (const [k, name, lo, hi] of [["left", "Lager", 0, 50], ["web", "Porudžbina sa sajta", 1, 20], ["tel", "Porudžbina telefonom", 1, 20]]) {
          if (!/^\d{1,2}$/.test(v[k].trim()) || +v[k] < lo || +v[k] > hi) throw new Error(`${name}: ceo broj od ${lo} do ${hi}.`);
          n[k] = +v[k];
        }
        return n;
      },
      random: (rnd) => ({ left: Math.floor(rnd() * 15), web: 1 + Math.floor(rnd() * 9), tel: 1 + Math.floor(rnd() * 9) }),
      // Prva dva rešenja greše baš onako kako stranica opisuje, pa se od njih to i traži.
      valid({ left, web, tel }, answer, scene) {
        const due = (q) => (q > 2 ? q * 450 : q * 500), okWeb = web <= left, rest = left - (okWeb ? web : 0);
        const early = scene.id === "obrada" || scene.id === "pravilo", okTel = early || tel <= rest;
        const t = okTel ? (scene.id === "obrada" ? tel * 500 : due(tel)) : "odbijeno";
        return answer === `sajt: ${okWeb ? due(web) : "odbijeno"}, telefon: ${t}, ostalo: ${rest - (okTel ? tel : 0)}`;
      },
    },
    scenes: [task, handlers, shared, layers],
    compare,
    deep: {
      title: "Layered architecture, dublje",
      figures: { "Struktura": rule, "Rešenje": change },
      article: [
        ["Problem", `
          <p>Program počne kao jedna funkcija po zahtevu. Pravila se nakupe u njima, pomešana sa čitanjem teksta i upitima. Kad zatreba isto pravilo na drugom mestu, ne može da se pozove, jer uz njega idu i tekst i baza.</p>`],
        ["Rešenje", `
          <p>Podeli program po tome <b>zašto se menja</b>, i dozvoli zavisnost samo naniže. Tada izmena obično ostane u jednom sloju. Kada ne ostane, vidi se na slici iznad.</p>`],
        ["Analogija", `
          <p>Restoran. Konobar zna kako se prima porudžbina, kuvar zna recept, magacioner zna gde šta stoji. Gost za stolom i gost na telefonu dobijaju isto jelo, jer konobar ne kuva. A kad nema sastojka, kuvar to kaže jednom, pa ga konobar prenese kako dolikuje.</p>`],
        ["Struktura", `
          <ul><li><b>Prezentacija</b>: obrada zahteva, komandna linija, ekran. Prevodi oblik.</li>
          <li><b>Logika</b>: postupci i pravila. Vraća svoje tipove i svoje greške.</li>
          <li><b>Podaci</b>: upiti i fajlovi. Ne znaju zašto ih neko čita.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Postoji, ili sigurno stiže, više od jednog ulaza.</li>
          <li>Pravila su stvarna: redosled, ograničenja, izuzeci.</li>
          <li>U timu ljudi rade na različitim delovima.</li></ul>
          <p>Ne primenjuje se kad program samo prikazuje i čuva tabele. Tada je logika prazna, a sloj čist trošak.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Uzmi jednu obradu zahteva i obeleži redove: oblik, pravilo, čuvanje.</li>
          <li>Redove sa pravilom, zajedno sa njihovim <b>redosledom</b>, izvuci u funkciju koja ne prima ni tekst ni zahtev.</li>
          <li>Neka vraća <code>Result</code> sa sopstvenom greškom, a ne status.</li>
          <li>Upite skloni iza metoda sa imenom iz posla: <code>record</code>, a ne <code>insert_row</code>.</li>
          <li>Pomoćne funkcije ostavi bez <code>pub</code>, da ostane samo jedan ulaz.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> svima poznato, lako se objasni i lako se nađe gde šta stoji.</li>
          <li><b>Za:</b> pravila se proveravaju bez zahteva.</li>
          <li><b>Protiv:</b> logika zavisi od podataka, pa baza određuje više nego što bi trebalo.</li>
          <li><b>Protiv:</b> jedna mogućnost je razbacana po tri mesta.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../hexagonal/index.html"><b>Hexagonal architecture</b></a>: isti delovi, ali podaci zavise od logike, a ne obrnuto.</li>
          <li><a href="../../patterns/facade/index.html"><b>Facade</b></a>: <code>place</code> je fasada, jedna vrata ispred više koraka.</li>
          <li><a href="../events/index.html"><b>Events between modules</b></a>: kako da logika javi drugim delovima šta se desilo, a da ih ne zove.</li></ul>`],
      ],
    },
  });
})();
