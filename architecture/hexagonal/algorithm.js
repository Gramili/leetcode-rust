// Hexagonal architecture: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram, W } = LC;
  const { box, wire, token } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  /** Ishod kupovine, isto kao u src/hexagonal.rs. */
  const outcome = ({ stock, qty, price, balance }) => {
    const total = qty * price;
    if (qty > stock) return { kind: "nema", total, left: stock, reply: `409 na lageru: ${stock}` };
    if (total > balance) return { kind: "odbijena", total, left: stock, reply: "402 kartica odbijena" };
    return { kind: "plaćeno", total, left: stock - qty, reply: `200 naplaćeno ${total}` };
  };
  const answerOf = (reply, left) => `${reply}; lager ${left}`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });

  /** Polica: jedno polje po komadu. `gone` komada od kraja je prazno, a `mark` komada je istaknuto. */
  const shelf = (key, x, y, all, { gone = 0, hot = 0, state = "active" } = {}) => Array.from({ length: all }, (_, i) => {
    const empty = i >= all - gone, on = !empty && i >= all - gone - hot;
    return mark.cell(`${key}${i}`, x + i * 34, y, 28, 28, "", { state: empty ? "ghost" : on ? state : "seen" });
  });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Jedna kupovina, tri ishoda", height: 330,
    lead: "Kupac traži nekoliko komada. Proveri se lager, naplati se kartica, pa se roba skine sa lagera. Pravilo staje u tri reda; pitanje je gde ta tri reda stoje.",
    article: [
      ["Šta se tačno traži", `
        <p>Ulaz su stanje lagera, tražena količina, cena i novac na kartici. Izlaz je odgovor kupcu i <b>novo stanje lagera</b>. Moguća su tri ishoda: nema dovoljno robe, kartica je odbijena, ili je kupovina uspela.</p>
        <p>Pravilo koje se lako prekrši: lager se menja <b>samo</b> kad je naplata uspela. U druga dva slučaja mora da ostane kakav je bio.</p>`],
      ["Šta je ovde teško", `
        <p>Ne račun, nego okruženje. Lager je u bazi, novac je kod banke, zahtev stiže preko weba. Ako je pravilo napisano unutar tog koda, do njega se stiže samo kroz pravu bazu i pravu banku.</p>
        <p>A ishod „kartica odbijena“ prava banka neće dati na zahtev. Grana koju niko ne može da izazove ostaje grana koju niko nije video da radi.</p>`],
      ["Šta se menja, a šta ostaje", `
        <p>Baza, banka i način na koji zahtev stiže su izbor tehnike, i svaki se menja iz svojih razloga. Pravilo prodaje se menja kad vlasnik radnje promeni mišljenje. Arhitektura odgovara na jedno pitanje: da li promena jednog povlači izmenu drugog.</p>`],
    ],
    frames(input) {
      const o = outcome(input), { stock, qty, price, balance } = input, f = [];
      f.push({ step: 0, say: `Na lageru je komada: ${code(stock)}. Kupac traži ${code(qty)}, po ceni ${code(price)}, a na kartici ima ${code(balance)}.` });
      f.push({ step: 1, say: o.kind === "nema" ? `Traženo je ${code(qty)}, a ima ${code(stock)}. Kupovina staje odmah, i banku ne treba ni zvati.` : `Robe ima dovoljno. Traženi komadi su na polici, ali još nisu prodati.` });
      if (o.kind !== "nema") f.push({ step: 2, say: `Treba naplatiti ${code(`${qty} × ${price} = ${o.total}`)}. Na kartici je ${code(balance)}, pa je kartica <b>${o.kind === "odbijena" ? "odbijena" : "prošla"}</b>.` });
      f.push({ step: 3, say: `Odgovor je „${LC.esc(o.reply)}“, a na lageru ostaje ${code(o.left)}. ${o.kind === "plaćeno" ? "Lager se smanjio jer je novac stigao." : "Lager je netaknut, jer prodaje nije bilo."}` });
      f.push({ step: 4, say: `Pravilo ima tri ishoda, i svaki treba proveriti. Dva se lako izazovu podacima, ali <b>prava banka ne odbija karticu po želji</b>.` });
      f.push({ step: 5, answer: answerOf(o.reply, o.left), say: `Uz to, oko pravila se sve menja: sutra stiže kasa u radnji, druga baza, druga banka. Tražimo raspored u kome se tada pravilo <b>ne dira</b>, a proverava se bez ijednog od njih.` });
      return f;
    },
    draw(f, input) {
      const o = outcome(input), { stock, qty, price, balance } = input, m = [];
      const sold = f.step >= 3 && o.kind === "plaćeno" ? qty : 0;
      m.push(label("la", 24, 32, "lager"), ...shelf("s", 24, 46, stock, { gone: sold, hot: f.step === 1 || f.step === 2 ? Math.min(qty, stock) : 0, state: o.kind === "nema" ? "compare" : "active" }));
      if (!stock) m.push(mark.text("empty", 24, 66, "prazan", { size: 14 }));
      m.push(label("lq", 400, 32, "traži se"), ...shelf("q", 400, 46, qty, { hot: f.step === 0 ? qty : 0 }));
      if (f.step >= 2 && o.kind !== "nema") {
        const max = Math.max(o.total, balance, 1), w = (v) => Math.max(6, 420 * v / max);
        m.push(label("lt", 24, 118, "treba"), mark.cell("bt", 110, 100, w(o.total), 26, "", { state: "active" }), mark.text("nt", 122 + w(o.total), 118, o.total, { size: 15 }));
        m.push(label("lb", 24, 154, "kartica"), mark.cell("bb", 110, 136, w(balance), 26, "", { state: o.kind === "odbijena" ? "compare" : "found" }), mark.text("nb", 122 + w(balance), 154, balance, { size: 15 }));
      }
      if (f.step === 3) m.push(...box("ans", { x: 190, y: 216, w: 380, h: 56 }, o.reply, { lines: [`lager: ${o.left}`], size: 16, state: o.kind === "plaćeno" ? "found" : "compare" }));
      if (f.step >= 4) {
        const K = [["nema robe", "nema", "lager 0"], ["odbijena", "odbijena", "ko da odbije?"], ["plaćeno", "plaćeno", "puna kartica"]];
        m.push(label("lo", 24, 206, "ishodi, i kako ih izazvati"));
        K.forEach(([t, k, how], i) => m.push(...box(`k${i}`, { x: 24, y: 216 + i * 37, w: 210, h: 34 }, t, { state: k === o.kind ? "active" : "idle", size: 13 }), mark.text(`h${i}`, 246, 238 + i * 37, how, { size: 13, cls: i === 1 ? "strong" : "" })));
      }
      if (f.step >= 5) {
        m.push(label("lc", 430, 206, "sutra se menja"));
        [["ulaz", "web, kasa"], ["lager", "druga baza"], ["naplata", "druga banka"]].forEach(([a, b], i) => m.push(...box(`c${i}`, { x: 430, y: 216 + i * 37, w: 270, h: 34 }, `${a}: ${b}`, { state: "compare", size: 13 })));
      }
      return m;
    },
  };

  // ---------- 1. direktno ----------
  const ROWS = [["tekst u broj", "web"], ["ima li robe?", "pravilo"], ["skini sa lagera", "baza"], ["naplati", "banka"], ["sastavi odgovor", "web"]];
  const F = { x: 190, y: 44, w: 300, h: 260 }, DB = { x: 590, y: 120, w: 150, h: 58 }, BK = { x: 590, y: 214, w: 150, h: 58 }, WEB = { x: 16, y: 58, w: 116, h: 46 };
  const rowBox = (i) => ({ x: F.x + 14, y: F.y + 34 + i * 44, w: F.w - 28, h: 36 });
  const direct = {
    id: "direktno", tab: "1. Bez granica", name: "Sve u jednoj funkciji", file: "direct", title: "Pravilo, baza, banka i web u istoj funkciji", height: 330,
    time: "O(1)", space: "O(1)",
    lead: "Funkcija prati zahtev od početka do kraja, pa se lako čita. U njoj je i greška koju niko nije video, jer se do nje stiže samo sa odbijenom karticom.",
    pro: "Najmanje koda, sve se vidi na jednom mestu; dovoljno za malu skriptu", con: "Pravilo se ne može pozvati bez baze i banke; drugi ulaz znači prepisivanje",
    article: [
      ["Zašto se ovako počinje", `
        <p>Prvi put kad se piše, ovo je najkraći put od zahteva do odgovora. Ništa se ne izmišlja unapred. Za program koji radi jednu stvar i neće rasti, to je i dobar izbor.</p>`],
      ["Gde je greška", `
        <p>Roba se skida <b>pre</b> naplate, sa dobrom namerom: da je neko drugi ne kupi u međuvremenu. Ali grana za odbijenu karticu izlazi iz funkcije i ne vraća robu. Tri komada nestaju iz evidencije, a niko ih nije kupio.</p>
        <p>Greška nije <i>posledica</i> ovakvog rasporeda; može se napraviti i u svakom drugom. Posledica rasporeda je to što je ostala. Da bi je test izazvao, morao bi da nagovori banku da odbije karticu.</p>`],
      ["Šta se desi kad stigne i kasa", `
        <p>Kasa ne šalje tekst i ne želi odgovor koji počinje sa 402, pa ovu funkciju ne može da pozove. Najbrže je prepisati je i izmeniti krajeve. Od tog trenutka pravilo postoji dvaput, a popravka greške mora da se seti oba mesta.</p>`],
      ["Detalji u Rustu", `
        <p><code>&amp;mut Table</code> i <code>&amp;Bank</code> su konkretni tipovi. Test može da ih napravi samo ako ume da napravi pravu bazu i pravu banku. Ovde su oba skraćena na jedan broj da bi se primer izvršio; u stvarnom programu iza njih stoje veza i lozinka.</p>`],
    ],
    frames(input) {
      const { stock, qty, price, balance } = input, o = outcome(input), taken = o.kind === "nema" ? 0 : qty, left = stock - taken, f = [];
      f.push({ at: -1, db: stock, hl: ["pub fn buy("], say: `Sa weba stiže tekst ${code(`"${qty}"`)}. Funkcija redom radi pet stvari. Desno piše čemu svaka pripada: samo jedna je pravilo prodaje.` });
      f.push({ at: 0, db: stock, hl: ["body.parse::<u32>()"], say: `Tekst postaje broj ${code(qty)}. To je posao weba, a ne prodaje.` });
      f.push({ at: 1, db: stock, hl: ["if qty == 0 || db.stock < qty {"], say: `Pravilo: ima li dovoljno robe? ${code(`${stock} < ${qty}`)} je ${code(stock < qty)}. ${o.kind === "nema" ? "Nema, pa funkcija odmah odgovara." : "Ima je. Pitanje je pravilo, ali se postavlja direktno bazi."}` });
      if (o.kind !== "nema") {
        f.push({ at: 2, db: left, hl: ["db.stock -= qty;"], say: `Roba se skida odmah, „da je neko drugi ne kupi“. U bazi je sada ${code(left)}. <b>Naplata još nije ni pokušana.</b>` });
        f.push({ at: 3, db: left, hl: ["if bank.balance < total {"], say: `Banci se traži ${code(o.total)}, a na kartici je ${code(balance)}. Kartica je ${o.kind === "odbijena" ? "odbijena" : "prošla"}.` });
      }
      f.push({ at: 4, db: left, bad: left !== o.left, reply: o.reply, hl: [o.kind === "nema" ? "409 na lageru" : o.kind === "odbijena" ? "402 kartica odbijena" : "200 naplaćeno"], say: left !== o.left
        ? `Odgovor „${o.reply}“ je tačan, ali u bazi je ostalo ${code(left)} umesto ${code(o.left)}. <b>Nestalo robe: ${qty}</b>, a niko je nije kupio.`
        : `Odgovor je „${o.reply}“, na lageru je ${code(left)}. Ovog puta je sve tačno. Probaj primer „Kartica odbijena“.` });
      f.push({ at: 5, db: left, bad: left !== o.left, reply: o.reply, till: true, answer: answerOf(o.reply, left), hl: ["pub fn buy("], say: `Kasa u radnji ne može da pozove ovu funkciju: ona hoće tekst sa weba i vraća tekst za web. Ostaje <b>prepisivanje</b>, zajedno sa greškom${left !== o.left ? "" : " koja se ovde nije videla"}.` });
      return f;
    },
    draw(f, input) {
      const m = [mark.cell("fn", F.x, F.y, F.w, F.h, ""), mark.text("fnt", F.x + 16, F.y + 23, "fn buy(...)", { size: 14, cls: "strong" })];
      ROWS.forEach(([t, who], i) => {
        const b = rowBox(i), state = i === f.at ? "active" : i < f.at ? "seen" : "idle";
        m.push(mark.cell(`r${i}`, b.x, b.y, b.w, b.h, "", { state }), mark.text(`rt${i}`, b.x + 12, b.y + 23, t, { size: 14 }), mark.text(`rw${i}`, b.x + b.w - 12, b.y + 23, who, { size: 13, anchor: "end", cls: who === "pravilo" ? "strong" : "label" }));
      });
      m.push(...box("web", WEB, "web", { lines: [f.reply ? f.reply.slice(0, 3) : `"${input.qty}"`], state: f.at === 0 || f.reply ? "active" : "idle" }), mark.link("w", 134, 81, F.x - 3, 81, { arrow: true, state: f.at === 0 ? "active" : "idle" }));
      m.push(...box("db", DB, "Table", { lines: [`stock: ${f.db}`], state: f.bad ? "compare" : f.at === 1 || f.at === 2 ? "active" : "idle" }), ...box("bank", BK, "Bank", { lines: [`kartica: ${input.balance}`], state: f.at === 3 ? "active" : "idle" }));
      const right = F.x + F.w - 12;
      m.push(mark.link("d1", right, rowBox(1).y + 18, DB.x - 3, DB.y + 16, { arrow: true, state: f.at === 1 ? "active" : "idle" }), mark.link("d2", right, rowBox(2).y + 18, DB.x - 3, DB.y + 44, { arrow: true, state: f.at === 2 ? "active" : "idle" }),
        mark.link("b1", right, rowBox(3).y + 18, BK.x - 3, BK.y + 26, { arrow: true, state: f.at === 3 ? "active" : "idle" }));
      if (f.bad) m.push(mark.text("miss", DB.x + DB.w / 2, 106, `treba ${outcome(input).left}`, { anchor: "middle", size: 15, cls: "strong" }));
      if (f.till) m.push(...box("till", { x: 16, y: 190, w: 116, h: 46 }, "kasa", { lines: [`broj ${input.qty}`], state: "compare" }), mark.text("no", 74, 262, "ne može", { anchor: "middle", size: 13, cls: "strong" }));
      return m;
    },
  };

  // ---------- 2. heksagonalno ----------
  const HEX = { x: 262, y: 66, w: 236, h: 200 };
  // Portovi su male kutije na levoj i desnoj strani šestougla, pola unutra.
  const P = { in: { x: 214, y: 148, w: 76, h: 36 }, stock: { x: 462, y: 100, w: 84, h: 36 }, pay: { x: 462, y: 196, w: 84, h: 36 } };
  const A = { web: { x: 16, y: 92, w: 122, h: 54 }, till: { x: 16, y: 186, w: 122, h: 54 }, stock: { x: 614, y: 91, w: 136, h: 54 }, pay: { x: 614, y: 187, w: 136, h: 54 } };
  const hexScene = {
    id: "heksagonalno", tab: "2. Heksagonalno", name: "Portovi i adapteri", file: "hexagonal", title: "Pravilo u sredini, svet iza portova", height: 330,
    time: "O(1)", space: "O(1)", best: true,
    lead: "Jezgro samo kaže <b>šta</b> mu treba: koliko ima robe, skini robu, naplati. To su portovi. <b>Kako</b> se to radi znaju adapteri spolja, i svaki može da se zameni drugim.",
    pro: "Svaka grana pravila se proveri bez baze i banke; drugi ulaz koristi isto pravilo", con: "Više tipova i skakanje između njih; za prost unos i ispis podataka je to višak",
    article: [
      ["Ideja", `
        <p>U sredini je <b>jezgro</b>: <code>Shop::buy</code> i ništa više. Ono ne pominje web, SQL ni banku. Ono što mu treba spolja opisano je <b>portovima</b>, trait-ovima <code>Stock</code> i <code>Payment</code>, rečima prodaje.</p>
        <p>Portova ima dve vrste. Na <b>izlazne</b> jezgro zove napolje: lager i naplata. Na <b>ulazni</b> neko zove jezgro: to je sama metoda <code>buy</code>. Zato adapteri stoje sa obe strane. Levo su oni koji počinju razgovor (web, kasa, test), desno oni koji odgovaraju (baza, banka, lažna banka).</p>`],
      ["Zašto jezgro sme da zove bazu, a da ne zavisi od nje", `
        <p>Poziv ide iz jezgra ka adapteru, ali zavisnost u kodu ide obrnuto. Trait <code>Stock</code> pripada jezgru, a <code>MemoryStock</code> ga ispunjava. Adapter zna za port, port ne zna za adapter. To se proverava lako: obriši sve adaptere i jezgro se i dalje prevodi.</p>`],
      ["Zašto se greška ovde teže provuče", `
        <p>Ista greška može i ovde da se napiše: dovoljno je <code>take</code> staviti ispred <code>charge</code>. Razlika je što je test za nju kratak: lažna banka koja uvek odgovara <code>false</code>, jedan poziv i jedna provera lagera. Takav test postoji u <code>lib.rs</code>, pod imenom <code>declined_card_is_a_one_line_test</code>.</p>
        <p>Lažna banka pamti i šta joj je traženo. Zato se može proveriti i ono čega u rezultatu nema: kad robe nema, banka <b>nije ni pozvana</b>.</p>`],
      ["Zamke", `
        <ul><li><b>Port rečima tehnike.</b> <code>fn query(&amp;self, sql: &amp;str)</code> je trait, ali nije granica: jezgro bi opet pisalo SQL. Port govori jezikom prodaje.</li>
        <li><b>Pravilo u adapteru.</b> Ako <code>web</code> počne da odbija kupovine veće od 10 komada, kasa za to pravilo ne zna.</li>
        <li><b>Port za sve.</b> Računanje cene nije spoljni svet i ne treba mu trait. Port se pravi tamo gde je sa druge strane nešto što ne držiš u rukama.</li>
        <li><b>Dve stvari koje moraju zajedno.</b> Između <code>charge</code> i <code>take</code> program može da padne, pa je novac uzet, a roba nije skinuta. Portovi to ne rešavaju. Treba zapisati nameru pre naplate ili umeti da se novac vrati.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>Shop&lt;S, P&gt;</code> je generički po adapterima, pa prevodilac za svaki spoj napravi poseban kod i poziv je običan. Druga mogućnost je <code>Box&lt;dyn Stock&gt;</code>: spoj se bira tokom rada, a tipovi ostaju kraći. Za program koji adaptere bira jednom, pri pokretanju, oba su u redu.</p>
        <p><code>Refusal</code> je <code>enum</code> bez ijedne reči o webu. Tek <code>web</code> ga prevodi u 409 i 402, a <code>till</code> u „STORNO“. Pošto <code>match</code> u <code>web</code> nema granu <code>_</code>, nov razlog odbijanja neće proći prevođenje dok web ne odluči šta o njemu kaže.</p>`],
      ["Zašto baš šestougao", `
        <p>Broj šest ne znači ništa. Autor ideje, Alistair Cockburn, hteo je crtež bez gore i dole, na kome ima mesta za više strana, umesto uobičajenih slojeva jedan na drugom. Drugi naziv, <i>Ports and adapters</i>, kaže više.</p>`],
    ],
    frames(input) {
      const { stock, qty, price } = input, o = outcome(input), f = [];
      f.push({ on: ["core"], hl: ["pub struct Shop<S, P> {"], say: `U sredini je pravilo prodaje. Oko njega su tri <b>porta</b>: kroz ${code("buy")} se ulazi, a kroz ${code("Stock")} i ${code("Payment")} jezgro traži ono što samo ne ume.` });
      f.push({ on: ["web"], tok: ["web", `"${qty}"`], hl: ["let Ok(qty) = body.parse() else {"], say: `Adapter za web prima tekst i pravi od njega broj. O prodaji ne odlučuje ništa.` });
      f.push({ on: ["web", "in"], wires: ["web"], tok: ["in", qty], hl: ["match shop.buy(qty) {"], say: `Jezgro se zove kroz ulazni port, običnim brojem ${code(qty)}. Da je zvala kasa, poziv bi bio potpuno isti.` });
      f.push({ on: ["core", "stock", "aStock"], wires: ["stock"], tok: ["stock", stock], left: stock, hl: ["let available = self.stock.available();"], say: `Jezgro pita „koliko ima?“ kroz port ${code("Stock")}. Adapter odgovara ${code(stock)}. Jezgro ne vidi da li je to baza ili memorija.` });
      if (o.kind === "nema") f.push({ on: ["core"], hl: ["return Err(Refusal::NotEnough { available });"], say: `Traženo je ${code(qty)}, pa jezgro odbija. Razlog je ${code("NotEnough")}, a ne „409“. Port za naplatu nije ni dodirnut.`, bad: true });
      else {
        f.push({ on: ["core", "pay", "aPay"], wires: ["pay"], tok: ["pay", o.total], hl: ["if !self.payment.charge(total) {"], say: `Robe ima, pa se traži naplata ${code(`${qty} × ${price} = ${o.total}`)}. Lager još <b>nije</b> diran.` });
        if (o.kind === "odbijena") f.push({ on: ["core", "aPay"], wires: ["pay"], bad: true, tok: ["pay", "ne"], hl: ["return Err(Refusal::Declined);"], say: `Odgovor je „ne“, pa jezgro izlazi sa ${code("Declined")}. Do reda koji skida robu se i ne stiže, pa na lageru ostaje ${code(stock)}.` });
        else f.push({ on: ["core", "stock", "aStock"], wires: ["stock"], tok: ["stock", `−${qty}`], left: o.left, hl: ["self.stock.take(qty);"], say: `Novac je stigao, i tek sada se roba skida. Na lageru ostaje ${code(o.left)}.` });
      }
      const line = o.kind === "nema" ? "409 na lageru" : o.kind === "odbijena" ? "402 kartica odbijena" : "200 naplaćeno";
      f.push({ on: ["web"], wires: ["web"], done: true, left: o.left, reply: o.reply, hl: [line], say: `Web prevodi ishod u svoj jezik: „${o.reply}“. Na lageru je ${code(o.left)}${o.kind === "odbijena" ? `, a direktna verzija je ostavila ${code(stock - qty)}` : ""}.` });
      f.push({ on: ["till", "in"], wires: ["till"], done: true, left: o.left, till: true, reply: o.reply, hl: ["pub fn till<S, P>("], say: `Kasa je nov adapter sa leve strane. Za istu kupovinu štampa „${o.kind === "plaćeno" ? `RAČUN ${o.total} din` : "STORNO"}“. Izmena u jezgru: 0 redova.` });
      f.push({ on: ["aStock", "aPay", "test"], wires: ["stock", "pay"], done: true, left: o.left, till: true, test: true, reply: o.reply, answer: answerOf(o.reply, o.left), hl: ["impl Payment for Card {"], say: `Desno isto: u testu umesto kartice stane lažna banka koja uvek kaže „ne“. Grana „odbijeno“, koju prava banka ne daje na zahtev, sada se proverava kad god poželiš.` });
      return f;
    },
    draw(f, input) {
      const on = (k) => f.on.includes(k), st = (k, hot = "active") => (on(k) ? hot : "idle"), wi = (k) => (f.wires?.includes(k) ? (f.bad ? "compare" : "active") : "idle");
      const m = [mark.hex("core", HEX.x, HEX.y, HEX.w, HEX.h, "", { state: on("core") ? (f.bad ? "compare" : "active") : "idle" }), mark.text("ct", 380, 152, "Shop", { anchor: "middle", size: 17, cls: "strong" }), mark.text("cs", 380, 174, "pravila prodaje", { anchor: "middle", size: 13 })];
      m.push(label("l1", 16, 32, "ko zove"), label("l2", 380, 32, "jezgro i portovi", { anchor: "middle" }), label("l3", 750, 32, "koga jezgro zove", { anchor: "end" }));
      m.push(...box("pin", P.in, "buy", { state: st("in") }), ...box("pst", P.stock, "Stock", { state: st("stock") }), ...box("ppa", P.pay, "Payment", { state: st("pay") }));
      m.push(...box("web", A.web, "web", { lines: [f.reply ? f.reply.slice(0, 3) : "tekst zahteva"], state: on("web") ? (f.done ? "found" : "active") : "idle" }));
      m.push(...box("till", A.till, "kasa", { lines: [f.till ? (outcome(input).kind === "plaćeno" ? "RAČUN" : "STORNO") : "još ne postoji"], state: f.till ? st("till", "found") : "ghost" }));
      m.push(...box("ast", A.stock, "MemoryStock", { lines: [`lager: ${f.left ?? input.stock}`], state: f.done ? "found" : st("aStock") }));
      m.push(...box("apa", A.pay, f.test ? "FakeBank" : "Card", { lines: [f.test ? "uvek „ne“" : `stanje: ${f.done && outcome(input).kind === "plaćeno" ? input.balance - outcome(input).total : input.balance}`], state: f.test ? "compare" : on("aPay") ? (f.bad ? "compare" : "active") : "idle" }));
      m.push(...wire("wweb", A.web, P.in, { state: wi("web") }), ...wire("wtill", A.till, P.in, { state: f.till ? wi("till") : "ghost" }), ...wire("wst", P.stock, A.stock, { state: wi("stock") }), ...wire("wpa", P.pay, A.pay, { state: wi("pay") }));
      const spot = { web: [77, 72], in: [176, 106], stock: [580, 92], pay: [580, 188] };
      if (f.tok) m.push(token("tok", ...spot[f.tok[0]], f.tok[1], { state: f.bad ? "compare" : "active" }));
      if (f.reply) m.push(mark.text("rep", 16, 306, `odgovor: ${f.reply}, lager ${f.left}`, { size: 14, cls: "strong" }));
      return m;
    },
  };

  // ---------- 3. čisto jezgro ----------
  const SH = { x: 24, y: 48, w: 712, h: 108 }, CORE = { x: 160, y: 210, w: 440, h: 100 };
  const spotX = [44, 182, 320, 458, 596];
  const pure = {
    id: "funkcije", tab: "3. Čiste funkcije", name: "Čisto jezgro, tanka ljuska", file: "functional", title: "Pravila kao funkcije nad brojevima, svi pozivi u ljusci", height: 330,
    time: "O(1)", space: "O(1)",
    lead: "Umesto da jezgro kroz port zove lager, neka mu <b>neko drugi donese broj</b>. Pravila tada primaju podatke i vraćaju odluku, i ne treba im nijedan trait.",
    pro: "Najkraće, i pravila se proveravaju bez ijedne zamene: broj unutra, odluka napolje", con: "Redosled poziva ostaje u ljusci, van testa pravila; drugi ulaz mora i njega da ponovi",
    article: [
      ["Ideja", `
        <p>Funkcija <code>decide</code> dobije stanje, količinu i cenu, a vrati <code>Refuse</code> ili <code>Charge</code>. Funkcija <code>settle</code> dobije odgovor banke i vrati novo stanje. Nijedna ne zna odakle brojevi stižu. Oko njih je ljuska koja čita, zove banku i upisuje. Ovaj raspored je poznat kao <i>functional core, imperative shell</i>.</p>`],
      ["Kada je ovo bolje od portova", `
        <p>Kad se unapred zna šta sve treba pročitati, pa odluka može da se donese odjednom. Cene, popusti, provere i raspoređivanje su često takvi. Nema trait-ova, nema lažnih objekata, i test je jedna tvrdnja.</p>`],
      ["Gde postaje neudobno", `
        <p>Kad odluka zavisi od odgovora, a odgovor od prethodne odluke. Ovde je to već jedan korak: banka se pita usred posla, pa su pravila morala da se preseku na dve funkcije. Sa pet takvih koraka ljuska postaje mesto gde stoji prava logika, a nju testovi pravila ne vide.</p>
        <p>Ovde je baš redosled „naplati, pa skini“ u ljusci. Greška iz prvog rešenja može da se vrati tamo, i <code>settle</code> je neće primetiti.</p>`],
      ["Ne mora da se bira jedno", `
        <p>Uobičajen spoj: portovi oko procesa koji ima korake, a unutar jezgra čiste funkcije za sve što je samo računica. <code>Shop::buy</code> bi tada zvao <code>decide</code>.</p>`],
    ],
    frames(input) {
      const { stock, qty, price, balance } = input, o = outcome(input), f = [];
      f.push({ at: 0, hl: ["let Ok(qty) = body.parse() else {"], say: `Gore je ljuska: ona razgovara sa svetom. Dole su pravila, dve funkcije koje ne zovu nikoga. Ljuska prvo čita zahtev: ${code(qty)}.` });
      f.push({ at: 1, fn: "decide", give: `${stock}, ${qty}, ${price}`, hl: ["let total = match decide(*stock, qty, price) {"], say: `Ljuska pročita lager i pravilu preda <b>brojeve</b>: stanje ${code(stock)}, količinu ${code(qty)} i cenu ${code(price)}.` });
      if (o.kind === "nema") f.push({ at: 1, fn: "decide", give: `${stock}, ${qty}, ${price}`, get: "Refuse", hl: ["return Decision::Refuse { available };"], say: `Odluka je ${code("Refuse")}. To je podatak, a ne akcija: ljuska će odlučiti šta sa njim.` });
      else {
        f.push({ at: 1, fn: "decide", give: `${stock}, ${qty}, ${price}`, get: `Charge ${o.total}`, hl: ["total: u64::from(qty) * u64::from(price),"], say: `Odluka je „naplati ${code(o.total)}“. Pravilo nije zvalo banku, samo je reklo šta treba.` });
        f.push({ at: 2, hl: ["let paid = money >= total;"], say: `Banku zove ljuska. Na kartici je ${code(balance)}, pa je odgovor ${code(balance >= o.total ? "da" : "ne")}.` });
        f.push({ at: 3, fn: "settle", give: `${stock}, ${qty}, ${o.kind === "plaćeno" ? "da" : "ne"}`, get: `${o.left}`, hl: ["if paid { available - qty } else { available }"], say: `Drugo pravilo iz odgovora banke računa novo stanje: ${code(o.left)}.` });
      }
      f.push({ at: 4, left: o.left, reply: o.reply, answer: answerOf(o.reply, o.left), hl: [o.kind === "nema" ? "409 na lageru" : o.kind === "odbijena" ? "402 kartica odbijena" : "200 naplaćeno"], say: `Ishod je isti kao kod portova: „${o.reply}“, lager ${code(o.left)}. Koda je manje, ali <b>redosled</b> poziva stoji u ljusci, pa bi ga kasa morala ponoviti.` });
      return f;
    },
    draw(f) {
      const m = [label("l1", 24, 32, "ljuska: poziva svet"), mark.cell("sh", SH.x, SH.y, SH.w, SH.h, ""), label("l2", 24, 264, "čista pravila"), mark.cell("co", CORE.x, CORE.y, CORE.w, CORE.h, "", { state: f.fn ? "active" : "idle" })];
      ["čitaj zahtev", "čitaj lager", "pitaj banku", "upiši lager", "odgovori"].forEach((t, i) => m.push(...box(`s${i}`, { x: spotX[i], y: 78, w: 120, h: 46 }, t, { size: 13, state: i === f.at ? "active" : i < f.at ? "seen" : "idle" })));
      const fb = { decide: { x: 180, y: 240, w: 180, h: 50 }, settle: { x: 400, y: 240, w: 180, h: 50 } };
      for (const k of ["decide", "settle"]) m.push(...box(`f${k}`, fb[k], k, { lines: [f.fn === k ? f.give : k === "decide" ? "sme li se?" : "koliko ostaje?"], state: f.fn === k ? (f.get ? "found" : "active") : "idle" }));
      if (f.fn) {
        const x = fb[f.fn].x + 60;
        m.push(mark.link("down", x, 160, x, 236, { arrow: true, state: "active" }));
        if (f.get) m.push(mark.link("up", x + 60, 236, x + 60, 160, { arrow: true, state: "found" }), mark.text("get", x + 72, 188, f.get, { size: 14, cls: "strong" }));
      }
      if (f.reply) m.push(mark.text("rep", 736, 190, `${f.reply}, lager ${f.left}`, { anchor: "end", size: 15, cls: "strong" }));
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: portovi i adapteri",
    verdict: () => `<p>Ova kupovina ima korake koji zavise od tuđih odgovora, i dva različita ulaza. Portovi pokrivaju oba: u jezgru je i pravilo i <b>redosled</b>, pa se i redosled može proveriti.</p>
      <ul><li><b>Gde izabrano gubi:</b> ako se sve može pročitati unapred i odlučiti odjednom, čiste funkcije daju isto sa manje koda i bez lažnih objekata.</li>
      <li><b>Kada nijedno:</b> program koji samo prepisuje podatke iz obrasca u tabelu nema pravilo koje bi se štitilo. Tu je jedna funkcija dovoljna.</li>
      <li><b>Šta portovi ne rešavaju:</b> ako program padne između naplate i lagera, stanje je i dalje polovično.</li>
      <li><b>Brzina nije merena.</b> Razlika između ova tri je nevidljiva pored jednog poziva bazi ili banci.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>sve u jednoj</th><th>portovi i adapteri</th><th>čiste funkcije</th></tr></thead><tbody>
        <tr><td>drugi ulaz (kasa)</td><td>prepis cele funkcije</td><td>jedna nova funkcija, <code>till</code></td><td>nova ljuska, sa ponovljenim redosledom</td></tr>
        <tr><td>druga banka</td><td>izmena funkcije sa pravilom</td><td>nov <code>impl Payment</code></td><td>izmena ljuske</td></tr>
        <tr><td>test: kartica odbijena</td><td>treba banka koja odbija</td><td>lažna banka, odgovor <code>false</code></td><td><code>settle(5, 3, false)</code></td></tr>
        <tr><td>test: banka nije ni zvana</td><td>ne može</td><td>lažna banka je to zapisala</td><td>ne vidi se iz pravila</td></tr>
        <tr><td>novo pravilo: najviše 10 komada</td><td>jedan <code>if</code>, u svakom prepisu</td><td>jedan <code>if</code> u <code>buy</code></td><td>jedan <code>if</code> u <code>decide</code></td></tr></tbody></table>`],
      ["Kako poznati da granica curi", `
        <ul><li>U jezgru se pojavi tip iz paketa za bazu ili web.</li>
        <li>Test pravila traži mrežu, fajl ili podešavanje okruženja.</li>
        <li>Adapter ima <code>if</code> koji bi vlasnik radnje umeo da objasni.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Jezgro i adapteri kao odvojeni paketi.</b> U većem programu jezgro je poseban crate bez ijedne spoljne zavisnosti, pa granicu čuva <code>Cargo.toml</code>, a ne dogovor. Ovde je sve u jednom fajlu da bi se videlo odjednom.</li>
        <li><b>Rezervacija robe.</b> Dva kupca istovremeno mogu da vide isti poslednji komad. Pravi lek je metoda „rezerviši“ u portu <code>Stock</code>, koju baza izvrši odjednom, i „oslobodi“ ako naplata padne.</li>
        <li><b>Onion i Clean architecture.</b> Ista glavna ideja, zavisnosti ka sredini, uz više imenovanih krugova.</li></ul>`],
    ],
  };

  // ---------- figure za tab „Dublje“ ----------
  const D = { web: { x: 16, y: 92, w: 120, h: 50 }, core: { x: 232, y: 92, w: 150, h: 50 }, port: { x: 470, y: 24, w: 160, h: 50 }, ad: { x: 470, y: 166, w: 160, h: 50 } };
  const structure = {
    label: "Smer poziva i smer zavisnosti", height: 240,
    frames: () => [
      { on: ["web", "core"], w: ["wc"], say: "<b>Ulazni adapter</b> zove jezgro. On zna za <code>Shop</code>, a <code>Shop</code> ne zna za njega." },
      { on: ["core", "port"], w: ["cp"], say: "Jezgru treba lager, ali pominje samo <b>port</b>, svoj trait <code>Stock</code>." },
      { on: ["ad", "port"], w: ["ap"], say: "<b>Izlazni adapter</b> ispunjava taj trait. Strelica u kodu ide od njega <b>ka</b> jezgru, iako je on „dalje“." },
      { on: ["core", "ad"], w: ["call"], say: "Tokom rada poziv ipak stigne do adaptera. Smer poziva i smer zavisnosti su ovde suprotni, i to je ceo trik." },
      { on: ["web", "ad"], w: [], cut: true, say: "Provera: skloni sve adaptere. Jezgro i port ostaju celina koja se prevodi sama." },
    ],
    draw(f) {
      const s = (k) => (f.cut && (k === "web" || k === "ad") ? "ghost" : f.on.includes(k) ? "active" : "idle"), w = (k, rest = "idle") => (f.w.includes(k) ? "active" : rest);
      return [mark.cell("zone", 212, 10, 440, 140, "", { state: f.cut ? "found" : "seen" }), mark.text("zt", 228, 36, "jezgro", { size: 13, cls: "strong" }),
        ...box("web", D.web, "web", { state: s("web") }), ...box("core", D.core, "Shop", { lines: ["buy()"], state: s("core") }), ...box("port", D.port, "trait Stock", { lines: ["available, take"], state: s("port") }), ...box("ad", D.ad, "MemoryStock", { state: s("ad") }),
        ...(f.cut ? [] : [...wire("wc", D.web, D.core, { state: w("wc") }), ...wire("ap", D.ad, D.port, { state: w("ap", "ghost") })]),
        ...wire("cp", D.core, D.port, { state: w("cp") }),
        ...(f.w.includes("call") ? [mark.link("call", 384, 134, 467, 180, { arrow: true, state: "compare" }), mark.text("ct", 400, 200, "poziv", { anchor: "end", size: 13 })] : [])];
    },
  };
  const LK = { core: { x: 24, y: 40, w: 170, h: 60 }, port: { x: 262, y: 40, w: 236, h: 60 }, ad: { x: 570, y: 40, w: 170, h: 60 } };
  const leak = {
    label: "Port rečima prodaje i port rečima baze, kad se baza promeni", height: 220,
    frames: () => [
      { port: "available(item)", core: "pita koliko", ad: "SQL baza", say: "Dobar port: jezgro pita <b>koliko ima</b>. Kako se to nađe, zna samo adapter." },
      { port: "available(item)", core: "pita koliko", ad: "fajl", hot: ["ad"], say: "Baza postaje običan fajl. Menja se adapter, i tu je kraj." },
      { port: "query(sql: &str)", core: "piše SQL", ad: "SQL baza", hot: ["port"], say: "Loš port: i ovo je trait, i sve se prevodi. Ali jezgro sada samo sastavlja upite." },
      { port: "query(sql: &str)", core: "piše SQL", ad: "fajl", hot: ["core", "port", "ad"], say: "Ista zamena ruši sva tri dela. Sam trait nije granica; granicu pravi <b>jezik</b> kojim je napisan." },
    ],
    draw(f) {
      const s = (k) => (f.hot?.includes(k) ? "compare" : "idle"), n = f.hot?.length ?? 0;
      return [label("a", 24, 26, "jezgro"), label("b", 262, 26, "port"), label("c", 570, 26, "adapter"),
        ...box("core", LK.core, "Shop", { lines: [f.core], state: s("core") }), ...box("port", LK.port, "trait Stock", { lines: [f.port], state: s("port") }), ...box("ad", LK.ad, f.ad, { state: s("ad") }),
        ...wire("w1", LK.core, LK.port), ...wire("w2", LK.ad, LK.port, { state: "ghost" }),
        mark.text("n", 380, 168, f.ad === "fajl" ? `izmenjenih delova: ${n}` : f.hot ? "jezgro zna za SQL" : "jezgro ne zna za SQL", { anchor: "middle", size: 16, cls: "strong" })];
    },
  };

  LC.start({
    title: "Hexagonal architecture", group: "Ports and adapters", home: "architecture/index.html", strict: true,
    summary: "Pravila u sredini kažu šta im treba, a baza, banka i web se na to prikače spolja i mogu da se zamene.",
    input: {
      fields: [{ id: "stock", label: "lager", size: 3 }, { id: "qty", label: "traži", size: 3 }, { id: "price", label: "cena", size: 5 }, { id: "balance", label: "kartica", size: 6 }],
      presets: [
        { label: "Kartica odbijena", values: { stock: "5", qty: "3", price: "250", balance: "500" } },
        { label: "Plaćeno", values: { stock: "5", qty: "3", price: "250", balance: "2000" } },
        { label: "Nema robe", values: { stock: "2", qty: "4", price: "250", balance: "2000" } },
        { label: "Tačno u dinar", values: { stock: "3", qty: "3", price: "400", balance: "1200" } },
        { label: "Prazan lager", values: { stock: "0", qty: "1", price: "90", balance: "100" } },
      ],
      parse(v) {
        const int = (id, lo, hi, name) => {
          const t = v[id].trim(), x = Number(t);
          if (!/^\d+$/.test(t) || x < lo || x > hi) throw new Error(`${name}: ceo broj od ${lo} do ${hi}.`);
          return x;
        };
        return { stock: int("stock", 0, 9, "Lager"), qty: int("qty", 1, 9, "Količina"), price: int("price", 1, 9999, "Cena"), balance: int("balance", 0, 99999, "Kartica") };
      },
      random: (rnd) => ({ stock: Math.floor(rnd() * 10), qty: 1 + Math.floor(rnd() * 9), price: 1 + Math.floor(rnd() * 999), balance: Math.floor(rnd() * 5000) }),
      // Direktna verzija namerno skida robu i kad je kartica odbijena.
      valid({ stock, qty, price, balance }, answer, scene) {
        const enough = qty <= stock, paid = enough && qty * price <= balance;
        const left = paid || (enough && scene.id === "direktno") ? stock - qty : stock;
        return answer === `${paid ? `200 naplaćeno ${qty * price}` : enough ? "402 kartica odbijena" : `409 na lageru: ${stock}`}; lager ${left}`;
      },
    },
    scenes: [task, direct, hexScene, pure],
    compare,
    deep: {
      title: "Hexagonal architecture, dublje",
      figures: { "Struktura": structure, "Rešenje": leak },
      article: [
        ["Problem", `
          <p>Program obično raste oko tehnike koja je prva izabrana: ruta zove upit, upit vraća red tabele, red tabele postaje odgovor. Pravila po kojima posao radi razlivena su po tom putu, i ne postoje nigde kao celina.</p>
          <p>Tada se na jednostavna pitanja teško odgovara: da li pravilo radi kad banka odbije, i šta sve treba menjati ako pređemo na drugu banku?</p>`],
        ["Rešenje", `
          <p>Povuci liniju oko onoga što bi važilo i da računara nema: prodaja, lager, naplata. Sve što pređe liniju prolazi kroz port, opisan <b>rečima unutrašnjosti</b>. Prevod na jezik baze, weba ili banke radi se spolja.</p>`],
        ["Analogija", `
          <p>Utičnica u zidu. Kuća propisuje oblik i napon, a ne zanima je da li je unutra lampa ili usisivač. Proizvođač se prilagođava utičnici, a ne obrnuto. Majstor koji proverava instalaciju uključi ispitivač, a ne usisivač: to je lažna banka iz testa.</p>`],
        ["Struktura", `
          <ul><li><b>Jezgro</b>: <code>Shop</code> i <code>Refusal</code>. Pravila i njihov redosled.</li>
          <li><b>Ulazni port</b>: <code>Shop::buy</code>, ono što jezgro nudi.</li>
          <li><b>Izlazni portovi</b>: trait <code>Stock</code> i trait <code>Payment</code>, ono što jezgro traži. Pripadaju jezgru.</li>
          <li><b>Ulazni adapteri</b>: <code>web</code> i <code>till</code>. Prevode spoljni poziv u <code>buy</code>, i ishod nazad.</li>
          <li><b>Izlazni adapteri</b>: <code>MemoryStock</code> i <code>Card</code>, a u testu <code>FakeBank</code>.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Postoje pravila vredna zaštite, i grane koje se teško izazivaju: odbijena naplata, istekao rok, prazan lager.</li>
          <li>Isti posao se pokreće sa više mesta: web, kasa, noćna obrada.</li>
          <li>Spoljni sistem je spor, plaća se po pozivu ili ga drži neko drugi.</li></ul>
          <p>Ne primenjuje se kad između unosa i tabele nema nikakve odluke. Portovi tada samo ponavljaju kolone tabele pod drugim imenom.</p>`],
        ["Kako se implementira", `
          <ol><li>Napiši pravilo kao da su svi podaci već tu. Zapiši rečima šta mu nedostaje: „koliko ima“, „naplati“.</li>
          <li>Te rečenice pretvori u metode trait-a. Ako u njima ima reči iz baze ili weba, vrati se korak nazad.</li>
          <li>Napiši test sa adapterima u memoriji, uključujući neuspele odgovore. Ako je test teško napisati, port je prevelik.</li>
          <li>Tek sada napiši pravi adapter, i njega proveri posebno, sa pravom bazom.</li>
          <li>Spoj ih na jednom mestu, u <code>main</code>. O tome govori <a href="../composition_root/index.html">Composition root</a>.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> sve grane kupovine se proveravaju u memoriji, i one koje prava banka ne daje na zahtev.</li>
          <li><b>Za:</b> odluka o bazi može da sačeka; dotle radi <code>MemoryStock</code>.</li>
          <li><b>Protiv:</b> tri tipa i dva trait-a za ono što je stalo u jednu funkciju. Novi čitalac mora da nađe koji adapter stvarno radi.</li>
          <li><b>Protiv:</b> lažni adapter može da se ponaša drugačije od pravog. Testovi u memoriji ne zamenjuju bar jedan test sa pravom bazom.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../../patterns/adapter/index.html"><b>Adapter</b></a> je ista stvar u malom: prevod između dva interfejsa. Ovde ih ima na svakoj granici, i postoji pravilo ko propisuje interfejs.</li>
          <li><a href="../layered/index.html"><b>Layered architecture</b></a> slaže delove jedan na drugi, pa pravila obično stoje <i>iznad</i> baze i zavise od nje. Ovde baza zavisi od pravila.</li>
          <li><a href="../anti_corruption/index.html"><b>Anti-corruption layer</b></a> je adapter koji uz poziv prevodi i tuđe pojmove.</li>
          <li><a href="../../patterns/strategy/index.html"><b>Strategy</b></a> takođe ubacuje zamenljiv deo, ali menja <i>način računanja</i>, a ne vezu ka spoljnom svetu.</li><li><a href="../microkernel/index.html"><b>Microkernel and plugins</b></a>: ugovor kroz koji se jezgru dodaju nove mogućnosti, a ne samo spoljni svet.</li><li><a href="../../rust_patterns/io_traits/index.html"><b>Read and Write instead of File</b></a>: najmanja granica prema disku, gotova u std.</li></ul>`],
      ],
    },
  });
})();
