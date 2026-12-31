// From for errors instead of map_err: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const isNumber = (t) => /^\d+$/.test(t);

  /** Četiri poziva u `accept`, redom, i vrsta greške koju svaki može da da. */
  const CALLS = ["quantity.parse()", "days.parse()", "stock.price()", "stock.take()"];
  const TYPES = ["ParseIntError", "ParseIntError", "StockError", "StockError"];
  const KINDS = ["quantity", "days", "unknown", "short"];
  /** Isto što i accept, porudžbina po porudžbina. `at` je poziv koji je stao, ili 4 kad je sve prošlo. */
  const trace = ({ orders, stock }) => {
    const left = Object.fromEntries(stock.map((s) => [s.name, { ...s }]));
    return orders.map(({ item, quantity, days }) => {
      const s = left[item], q = Number(quantity);
      const at = !isNumber(quantity) ? 0 : !isNumber(days) ? 1 : !s ? 2 : s.count < q ? 3 : 4;
      if (at === 4) s.count -= q;
      const right = ["ispravi količinu", "ispravi rok", "nema artikla", `ima samo ${s?.count}`, `${q * (s?.price ?? 0)} din, rok ${Number(days)}`][at];
      return { item, quantity, days, at, right, left: s?.count, shelf: stock.map((x) => `${x.name} ${left[x.name].count}`).join(", ") };
    });
  };
  const summary = (list) => list.map(([item, out]) => `${item}: ${out}`).join("; ");
  const shelf = (stock) => stock.map((x) => `${x.name} ${x.count}`).join(", ") || "prazno";

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Četiri mesta gde porudžbina može da stane", height: 330,
    lead: "Prodavnica prima porudžbine kao tekst: artikal, količina i rok u danima. Svaka prolazi kroz četiri poziva, i na svakom može da stane. Kupac treba da dobije odgovor po kome zna šta da ispravi.",
    article: [
      ["Šta se tačno traži", `
        <p>Porudžbina <code>sveska 2 7</code> znači: dve sveske, za sedam dana. Funkcija <code>accept</code> pročita oba broja, pita magacin za cenu i uzme robu. Ako sve prođe, odgovor je iznos i rok. Ako ne prođe, odgovor je jedan od četiri: <code>ispravi količinu</code>, <code>ispravi rok</code>, <code>nema artikla</code> ili <code>ima samo n</code>.</p>
        <p>U polju „magacin“ uz svaki artikal stoje broj komada i cena jednog.</p>`],
      ["Četiri poziva, dva tipa", `
        <p>Pozivi vraćaju samo dva tipa greške. <code>ParseIntError</code> zna da tekst nije broj, ali ne zna <b>koji</b> je to podatak bio. <code>StockError</code> zna sve što treba: da artikla nema, ili koliko ga je ostalo. Za njega je svejedno koji ga je poziv vratio.</p>
        <p>Ta razlika odlučuje o svemu što sledi. Zato je na kraju animacije izdvojena u tabelu.</p>`],
      ["Šta je već objašnjeno drugde", `
        <p>Da upitnik uopšte zove <code>From</code> je na strani <a href="../question_mark/index.html">Question mark instead of unwrap</a>. Zašto je greška <code>enum</code>, a ne tekst, na strani <a href="../error_enum/index.html">Error enum instead of String errors</a>. Ovde je pitanje samo ko bira varijantu: tip greške ili mesto poziva.</p>`],
    ],
    frames(input) {
      const t = trace(input), f = [{ n: 0, say: `Porudžbina ima: ${code(t.length)}. Svaka prolazi kroz iste pozive, odozgo nadole, i staje na prvom koji ne uspe.` }];
      t.forEach((o, i) => f.push({ n: i + 1, say: `${code(`${o.item} ${o.quantity} ${o.days}`)}: ${[
        `količina ${code(o.quantity)} nije broj. Ostali pozivi se i ne izvrše.`, `količina je u redu, ali rok ${code(o.days)} nije broj.`,
        `oba broja su u redu, ali tog artikla nema u magacinu.`, `artikal postoji, ali se traži ${code(o.quantity)}, a ima ${code(o.left)}.`, `sva četiri poziva su prošla.`][o.at]} Kupac treba da pročita: ${code(o.right)}.` }));
      f.push({ table: 1, say: `Isti pozivi, gledani po tipu greške. Četiri su mesta, a tipa samo dva.` });
      f.push({ table: 2, say: `${code("ParseIntError")} je isti na oba mesta, a odgovori su <b>različiti</b>. Ko vidi samo tip, ne može da zna koji je pravi.` });
      f.push({ table: 3, answer: summary(t.map((o) => [o.item, o.right])), say: `Kod ${code("StockError")} mesto nije važno: vrednost sama kaže da li artikla nema ili ga je malo. Jednom je tip dovoljan, drugi put nije.` });
      return f;
    },
    draw(f, input) {
      if (f.table) {
        const m = [label("h0", 12, 30, "poziv"), label("h1", 262, 30, "tip greške"), label("h2", 500, 30, "šta kupac treba da pročita")];
        const why = ["ispravi količinu", "ispravi rok", "nema artikla", "nema artikla / ima samo n"];
        CALLS.forEach((c, i) => {
          const y = 46 + i * 58, on = f.table === 2 ? i < 2 : f.table === 3 ? i > 1 : null, s = on == null ? "idle" : on ? (i < 2 ? "compare" : "found") : "dim";
          m.push(mark.cell(`c${i}`, 12, y, 210, 42, c, { size: 14, state: s }), mark.cell(`t${i}`, 262, y, 198, 42, TYPES[i], { size: 14, state: s }), mark.cell(`w${i}`, 500, y, 246, 42, why[i], { size: 14, state: s }));
        });
        m.push(mark.text("r", 380, 308, ["", "dva tipa na četiri mesta", "isti tip, dva značenja", "isti tip, isto značenje"][f.table], { size: 16, cls: "strong", anchor: "middle" }));
        return m;
      }
      const t = trace(input), m = [label("h", 12, 66, "porudžbina")];
      CALLS.forEach((c, i) => m.push(mark.cell(`c${i}`, 12, 88 + i * 42, 150, 34, c, { size: 13, state: "idle" })));
      m.push(label("o", 12, 284, "odgovor"));
      t.forEach((o, k) => {
        const x = 172 + k * 146, on = k === f.n - 1, done = k < f.n;
        m.push(mark.cell(`p${k}`, x, 44, 140, 34, `${o.item} ${o.quantity} ${o.days}`, { size: 12, state: on ? "active" : done ? "seen" : "idle" }));
        if (!done) return;
        CALLS.forEach((_, i) => { if (i <= o.at) m.push(mark.cell(`g${k}_${i}`, x, 88 + i * 42, 140, 34, i < o.at ? "prošlo" : TYPES[i], { size: 13, state: i < o.at ? (on ? "found" : "seen") : "compare" })); });
        m.push(mark.cell(`r${k}`, x, 262, 140, 34, o.right, { size: 12, state: o.at === 4 ? "found" : "active" }));
      });
      m.push(label("s", 12, 26, `magacin: ${shelf(input.stock)}`));
      return m;
    },
  };

  // ---------- zajednički crtež za tri rešenja ----------
  const Y = (i) => 40 + i * 48, H = 42;
  /** Levo četiri poziva, u sredini ko bira varijantu, desno grane u `reply`, dole porudžbine. */
  const draw = (side) => (f, input) => {
    const m = [label("l0", 8, 26, "poziv u accept"), label("l1", 232, 26, "ko bira varijantu"), label("l2", 500, 26, "grana u reply"), label("l3", 8, 254, "porudžbine"), label("l4", 232, 254, `magacin: ${f.shelf}`)];
    const bad = f.at != null && f.at < 4;
    CALLS.forEach((c, i) => {
      const s = f.at == null ? "idle" : i < f.at ? "found" : i === f.at ? "compare" : "dim";
      m.push(...box(`c${i}`, { x: 8, y: Y(i), w: 190, h: H }, c, { lines: [i === f.at ? f.err : TYPES[i]], state: s }));
      const v = side.conv[side.via[i]], on = bad && i === f.at && f.phase > 1;
      m.push(mark.link(`a${i}`, 201, Y(i) + 21, 228, v.y + 21, { arrow: true, state: on ? "active" : "idle" }));
    });
    side.conv.forEach((v, k) => m.push(...box(`v${k}`, { x: 232, y: v.y, w: 220, h: H }, v.title, { lines: [v.gives], state: bad && f.phase > 1 && side.via[f.at] === k ? (f.wrong ? "compare" : "active") : "idle" })));
    side.arms.forEach((t, k) => m.push(mark.cell(`r${k}`, 500, Y(k), 252, H, t, { size: 13, state: bad && f.phase === 3 && side.hit[f.at] === k ? (f.wrong ? "compare" : "found") : "idle" })));
    if (bad && f.phase === 3) m.push(mark.link("d", 455, side.conv[side.via[f.at]].y + 21, 496, Y(side.hit[f.at]) + 21, { arrow: true, state: f.wrong ? "compare" : "active" }));
    input.orders.forEach((o, i) => m.push(mark.cell(`p${i}`, 8 + i * 187, 268, 178, 34, `${o.item} ${o.quantity} ${o.days}`, { size: 14, sub: f.res[i] ?? "", state: f.res[i] ? (f.wrongs.includes(i) ? "compare" : i === f.cur ? "active" : "seen") : i === f.cur ? "active" : "idle" })));
    return m;
  };
  const ERR = (o) => [`ParseIntError`, `ParseIntError`, "Unknown", `NotEnough: ima ${o.left}`][o.at];
  /** Kadrovi toka. Prvi put se svaka vrsta greške razloži na tri koraka, posle staje u jedan. */
  const flow = (input, side, intro, end) => {
    const t = trace(input), f = [{ res: [], wrongs: [], shelf: shelf(input.stock), ...intro }], known = new Set(), res = [], wrongs = [], outs = [];
    let now = shelf(input.stock);
    t.forEach((o, cur) => {
      const name = code(`${o.item} ${o.quantity} ${o.days}`), kind = KINDS[o.at], wrong = kind != null && side.wrong === kind, out = wrong ? side.says : o.right;
      outs.push([o.item, out]);
      const base = { cur, at: o.at, shelf: now, err: o.at < 4 ? ERR(o) : undefined };
      const snap = (x) => f.push({ ...base, res: [...res], wrongs: [...wrongs], ...x });
      if (o.at === 4) {
        now = base.shelf = o.shelf; res.push(out);
        snap({ hl: ["Ok(r) =>"], say: `${name}: sva četiri poziva su prošla, pa nema greške ni pretvaranja. Roba je uzeta iz magacina.` });
        return;
      }
      if (!known.has(kind)) {
        snap({ phase: 1, hl: [side.call[o.at]], say: `${name}: ${side.raise(o)[kind]}` });
        snap({ phase: 2, wrong, hl: [side.turn[kind][0]], say: side.turn[kind][1] });
        res.push(out); if (wrong) wrongs.push(cur);
        snap({ phase: 3, wrong, hl: [side.decide[kind][0]], say: side.decide[kind][1](o) });
      } else {
        res.push(out); if (wrong) wrongs.push(cur);
        snap({ phase: 3, wrong, hl: [side.turn[kind][0], side.decide[kind][0]], say: `${name}: opet ${code(TYPES[o.at])} iz ${code(CALLS[o.at])}, istim putem${wrong ? ", i opet pogrešan odgovor" : ""}: ${code(out)}.` });
      }
      known.add(kind);
    });
    f.push({ res, wrongs, shelf: now, answer: summary(outs), ...end(wrongs.length, t, outs) });
    return f;
  };
  const RAISE = (o) => ({
    quantity: `količina ${code(o.quantity)} nije broj. ${code("parse")} vraća ${code("ParseIntError")}, u kome ne piše da je reč o količini.`,
    days: `količina je pročitana, ali rok ${code(o.days)} nije broj. Greška je istog tipa kao da je količina loša.`,
    unknown: `brojevi su u redu, ali u magacinu nema artikla ${code(o.item)}. Vraća se ${code("StockError::Unknown")}.`,
    short: `cena je nađena, ali ${code("take")} ne može da uzme ${code(o.quantity)}. Vraća ${code("NotEnough")}, i u njemu broj komada kojih ima: ${code(o.left)}.`,
  });

  // ---------- 1. map_err svuda ----------
  const MAP = {
    conv: [["map_err(Quantity)", "daje: Quantity(e)"], ["map_err(Days)", "daje: Days(e)"], ["map_err(|_| NoItem)", "daje: NoItem"], ["map_err(|_| NoItem)", "daje: NoItem"]].map(([title, gives], i) => ({ title, gives, y: Y(i) })),
    via: [0, 1, 2, 3], arms: ["Quantity(_)", "Days(_)", "NoItem"], hit: [0, 1, 2, 2], wrong: "short", says: "nema artikla", raise: RAISE,
    call: ["quantity.parse().map_err(OrderError::Quantity)?", "days.parse().map_err(OrderError::Days)?", "stock.price(item).map_err(", "        .take(item, quantity)"],
    turn: {
      quantity: ["quantity.parse().map_err(OrderError::Quantity)?", `Prevod stoji uz sam poziv, pa zna da je ovo količina. ${code("OrderError::Quantity")} je ovde obična funkcija: dobije grešku i spakuje je u varijantu.`],
      days: ["days.parse().map_err(OrderError::Days)?", `Drugi poziv, druga varijanta. Zato što je izabrana na licu mesta, ne može da se pomeša sa količinom.`],
      unknown: ["stock.price(item).map_err(", `Zatvorenje ${code("|_|")} baca ono što je magacin rekao i uvek vraća ${code("NoItem")}. Ovde je to tačno, ali samo zato što ${code("price")} nema drugu grešku.`],
      short: ["        .map_err(|_| OrderError::NoItem)?;", `Isti prevod, prepisan iz reda iznad. ${code("|_|")} baca i broj komada, a varijanta kaže nešto što magacin <b>nije</b> rekao.`],
    },
    decide: {
      quantity: ["Err(Quantity(_)) =>", () => `Kupac dobija tačan odgovor: ${code("ispravi količinu")}.`],
      days: ["Err(Days(_)) =>", () => `Kupac dobija tačan odgovor: ${code("ispravi rok")}.`],
      unknown: ["Err(NoItem) =>", () => `Odgovor je ${code("nema artikla")}, kao što i treba.`],
      short: ["Err(NoItem) =>", (o) => `Kupac čita ${code("nema artikla")}, a u magacinu ima komada: ${code(o.left)}. Umesto da smanji količinu, odlazi.`],
    },
  };
  const mapped = {
    id: "map", tab: "1. map_err svuda", name: "map_err na svakom pozivu", file: "map_everywhere", title: "Svaki poziv ima svoj prevod", height: 336,
    lead: "Uz svaki poziv stoji <code>map_err</code> koji bira varijantu. Nema skrivenih pravila, ali se isto pravilo piše onoliko puta koliko ima poziva, i dovoljno je da jedno prepisivanje ne odgovara.",
    pro: "Vidi se u šta se svaka greška pretvara, i svako mesto može da ima svoje značenje", con: "Isto pravilo na mnogo mesta; |_| usput baci razlog, a prevodilac nema šta da primeti",
    article: [
      ["Kako se ovo napiše", `
        <p>Prvi <code>map_err</code> je nužan, jer upitnik bez <code>From</code> ne radi. Drugi se piše po uzoru na prvi. Poziv <code>price</code> može da vrati samo jednu grešku, <code>Unknown</code>, pa je <code>|_| OrderError::NoItem</code> uz njega tačno. Poziv <code>take</code> je dodat ispod, i red je prepisan.</p>`],
      ["Gde tačno pukne", `
        <p>U <code>take</code>, koji ima <b>dve</b> greške: artikla nema, ili ga nema dovoljno. Zatvorenje <code>|_|</code> obe proglasi istom. <code>StockError::NotEnough { left }</code> je nosio i broj komada, i on je izgubljen. Ishod se prevodi, ne izaziva paniku i izgleda razumno; samo nije istina.</p>`],
      ["Šta prevodilac i clippy vide", `
        <p>Prevodilac ništa: zatvorenje sme da zanemari svoj argument. <code>clippy</code> ima proveru <code>map_err_ignore</code>, i za ovaj fajl javlja tačno ta dva reda, ali je podrazumevano isključena. Treba je tražiti:</p>
        <pre><code>cargo clippy -- -W clippy::map_err_ignore
warning: \`map_err(|_|...\` wildcard pattern discards the original error</code></pre>`],
      ["Šta je ovde ipak dobro", `
        <p>Prva dva reda. <code>map_err(OrderError::Quantity)</code> ništa ne baca, jer je varijanta sa jednim poljem funkcija koja prima baš to polje. I bira po mestu, što nijedan <code>From</code> ne može. Te dve stvari ostaju i u trećem rešenju.</p>`],
      ["Kada je ovo dovoljno", `
        <p>Kad se svaki tip greške javlja tačno jednom. Tada nema ponavljanja, a prevod uz poziv je čitljiviji od <code>impl</code> bloka na drugom kraju fajla.</p>`],
    ],
    frames: (input) => flow(input, MAP, { hl: [") -> Result<Receipt, OrderError> {"], say: `U sredini su četiri prevoda, po jedan za svaki poziv. Poslednja dva su ista, jer je jedan prepisan iz drugog.` },
      (n) => ({ hl: ["        .map_err(|_| OrderError::NoItem)?;"], say: n ? `Pogrešnih odgovora: ${code(n)}. Magacin je znao pravi razlog, a izgubljen je u jednom prepisanom redu.` : `Ovde su svi odgovori tačni, jer nijednoj porudžbini nije nedostajalo robe. Probaj prvi primer.` })),
    draw: draw(MAP),
  };

  // ---------- 2. From svuda ----------
  const FROM = {
    conv: [{ title: "From<ParseIntError>", gives: "daje: Quantity(e)", y: Y(0) + 24 }, { title: "From<StockError>", gives: "daje: Stock(e)", y: Y(2) + 24 }],
    via: [0, 0, 1, 1], arms: ["Quantity(_)", "Stock(Unknown)", "Stock(NotEnough)"], hit: [0, 0, 1, 2], wrong: "days", says: "ispravi količinu", raise: RAISE,
    call: ["let quantity: u32 = quantity.parse()?;", "let days: u32 = days.parse()?;", "let price = stock.price(item)?;", "stock.take(item, quantity)?;"],
    turn: {
      quantity: ["Self::Quantity(error)", `Upitnik po <b>tipu</b> greške nalazi ${code("From<ParseIntError>")}. Pisano je kad je količina bila jedini broj, i za nju je tačno.`],
      days: ["Self::Quantity(error)", `Tip je isti, pa je i ${code("From")} isti. Ne može da zna da je ovog puta pročitan rok, i pravi ${code("Quantity")}.`],
      unknown: ["Self::Stock(error)", `${code("From<StockError>")} ne bira ništa: celu grešku stavi u varijantu ${code("Stock")}.`],
      short: ["Self::Stock(error)", `Isti ${code("From")} kao za ${code("price")}, i to je ovde dobro. Broj komada je i dalje unutra.`],
    },
    decide: {
      quantity: ["Err(Quantity(_)) =>", () => `Odgovor je tačan: ${code("ispravi količinu")}.`],
      days: ["Err(Quantity(_)) =>", (o) => `Kupac čita ${code("ispravi količinu")}, a količina ${code(o.quantity)} je sasvim u redu. Menjaće pogrešno polje.`],
      unknown: ["Err(Stock(StockError::Unknown)) =>", () => `${code("reply")} gleda šta je magacin rekao: ${code("nema artikla")}.`],
      short: ["Err(Stock(StockError::NotEnough { left })) =>", (o) => `Stiže i broj: ${code(`ima samo ${o.left}`)}. Kupac zna koliko sme da traži.`],
    },
  };
  const auto = {
    id: "from", tab: "2. From svuda", name: "From za svaki tip greške", file: "from_everywhere", title: "Samo upitnici, a varijantu bira tip", height: 336,
    lead: "Za svaki tip greške postoji jedan <code>From</code>, i u funkciji ostaju samo upitnici. Lepo se čita, i zato se ne vidi da su dva različita podatka dobila isto ime.",
    pro: "Najkraće telo funkcije; razlog iz magacina stiže ceo", con: "Nov broj u porudžbini se prevede iz prve i tiho dobije tuđe značenje",
    article: [
      ["Ideja", `
        <p>Upitnik na <code>Err(e)</code> vrati <code>Err(From::from(e))</code>. Ako za <code>OrderError</code> postoje oba <code>From</code>, <code>map_err</code> više nije potreban nigde. Pravilo je napisano jednom, i svaka funkcija koja vraća <code>OrderError</code> ga dobija besplatno.</p>`],
      ["Gde tačno pukne", `
        <p>Red <code>let days: u32 = days.parse()?;</code>. Dodat je kasnije, kad su kupci počeli da biraju rok. Prevodilac je bio zadovoljan, jer <code>From&lt;ParseIntError&gt;</code> već postoji. Taj <code>From</code> kaže „svaki broj koji se ne pročita je loša količina“, i to je bilo tačno do tog dana.</p>
        <p>Doktest u <code>lib.rs</code> pokazuje istu stvar na trećem broju, spratu: prevodi se, i greška stiže kao <code>Quantity</code>.</p>`],
      ["Zašto drugi From ne pomaže", `
        <p>Za jedan par tipova sme da postoji samo jedan <code>From</code>; drugi daje <code>E0119</code>. Kako to izgleda, na strani <a href="../error_enum/index.html">Error enum instead of String errors</a>, tab „Dublje“.</p>`],
      ["Zašto neutralno ime nije lek", `
        <p>Varijanta bi mogla da se zove <code>Number</code>. Tada greška ne laže, ali ni ne kaže ništa: odgovor bi bio „neki broj nije u redu“. To je pošteno kad se greška samo upisuje u dnevnik, a premalo kad kupac treba nešto da ispravi.</p>`],
      ["Šta je ovde bolje nego u prvom", `
        <p>Magacin. Oba poziva daju <code>Stock(...)</code> sa celom greškom unutra, pa <code>reply</code> razlikuje dva slučaja i zna broj komada. Prepisivanja nema, pa nema ni pogrešno prepisanog reda.</p>`],
    ],
    frames: (input) => flow(input, FROM, { hl: ["let quantity: u32 = quantity.parse()?;", "let days: u32 = days.parse()?;"], say: `U sredini su samo dva pravila, po jedno za svaki tip. Oba čitanja broja vode u isto.` },
      (n) => ({ hl: ["let days: u32 = days.parse()?;"], say: n ? `Pogrešnih odgovora: ${code(n)}. Red koji to pravi izgleda isto kao i svi ispravni oko njega.` : `Ovde su svi odgovori tačni, jer je svaki pročitan rok bio broj. Probaj prvi primer.` })),
    draw: draw(FROM),
  };

  // ---------- 3. po značenju ----------
  const SPLIT = {
    conv: [{ ...MAP.conv[0] }, { ...MAP.conv[1] }, { ...FROM.conv[1] }],
    via: [0, 1, 2, 2], arms: ["Quantity(_)", "Days(_)", "Stock(Unknown)", "Stock(NotEnough)"], hit: [0, 1, 2, 3], raise: RAISE,
    call: [MAP.call[0], MAP.call[1], FROM.call[2], FROM.call[3]],
    turn: {
      quantity: [MAP.call[0], `Za ${code("ParseIntError")} ovde nema ${code("From")}, pa varijantu bira mesto poziva. Uzrok ulazi u nju ceo.`],
      days: [MAP.call[1], `Isti tip, drugo mesto, druga varijanta. Da je ${code("map_err")} zaboravljen, red se ne bi preveo.`],
      unknown: ["Self::Stock(error)", `Za ${code("StockError")} pravilo je jedno, ma odakle stigao, pa je dovoljan upitnik.`],
      short: ["Self::Stock(error)", `Drugi poziv magacina, isto pravilo. Niko ga nije prepisivao, i broj komada je sačuvan.`],
    },
    decide: {
      quantity: ["Err(Quantity(_)) =>", () => `Odgovor je tačan: ${code("ispravi količinu")}.`],
      days: ["Err(Days(_)) =>", () => `Odgovor je tačan: ${code("ispravi rok")}. Količinu niko ne pominje.`],
      unknown: ["Err(Stock(StockError::Unknown)) =>", () => `Odgovor je tačan: ${code("nema artikla")}.`],
      short: ["Err(Stock(StockError::NotEnough { left })) =>", (o) => `Odgovor je tačan, i ima broj: ${code(`ima samo ${o.left}`)}.`],
    },
  };
  const split = {
    id: "znacenje", tab: "3. Po značenju", name: "From gde tip određuje značenje, map_err gde ne", file: "by_meaning", title: "From gde je značenje jedno, map_err gde nije", height: 336, best: true,
    lead: "<code>StockError</code> svuda znači isto, pa ima <code>From</code>. <code>ParseIntError</code> znači nešto drugo na svakom mestu, pa ga <b>namerno nema</b>, i prevodilac za svaki nov broj traži odluku.",
    pro: "Pravilo koje važi svuda napisano je jednom, a novo čitanje broja ne može da prođe bez izabrane varijante", con: "Dva načina u istoj funkciji, i odluka koju neko mora da objasni komentarom",
    article: [
      ["Pitanje koje odlučuje", `
        <p>Za svaki tip greške pitaj: <b>ako vidim samo njega, znam li koju varijantu hoću?</b> Za <code>StockError</code> znam. Za <code>ParseIntError</code>, <code>io::Error</code> ili <code>Utf8Error</code> obično ne znam, jer su to opšte greške koje stižu sa raznih mesta. <code>From</code> se piše samo za prve.</p>`],
      ["Izostavljen From radi za nas", `
        <p>Kad neko doda sprat i napiše <code>floor.parse()?</code>, dobije:</p>
        <pre><code>error[E0277]: \`?\` couldn't convert the error to \`OrderError\`
  note: \`OrderError\` needs to implement \`From&lt;ParseIntError&gt;\`</code></pre>
        <p>Poruka predlaže baš ono što ne treba uraditi. Zato iznad <code>OrderError</code> stoji komentar da <code>From</code> namerno nema. Bez njega će ga neko dodati, i program će se pretvoriti u drugo rešenje.</p>`],
      ["Zašto nema |_|", `
        <p>Varijanta sa poljem je funkcija, pa <code>map_err(OrderError::Days)</code> ne ostavlja mesto gde bi greška mogla da se baci. Test <code>cause_is_kept</code> iz <code>Days</code> vadi <code>kind()</code> i razlikuje prazan tekst, slovo i prevelik broj.</p>`],
      ["Zamke", `
        <ul><li><b>Značenje se promeni.</b> Ako se doda drugi magacin, za povrat, <code>StockError</code> više ne govori sam za sebe. Tada <code>From</code> treba <b>ukloniti</b>: prevodilac pokaže sve upitnike koji su se na njega oslanjali.</li>
        <li><b>Pogrešna varijanta uz <code>map_err</code>.</b> <code>days.parse().map_err(OrderError::Quantity)</code> se prevodi. Mesto bira, i mesto može da pogreši. Zato test ide za svaku varijantu.</li>
        <li><b>Javni ugovor.</b> <code>impl From&lt;TuđaGreška&gt;</code> nad javnim tipom vide svi korisnici biblioteke. Zamena tog paketa tada može da pokvari i njihov kod.</li></ul>`],
      ["Složenost", `<p>U ovoj funkciji pozivi su četiri, a pravila tri: dva uz poziv i jedno u <code>From</code>. Svaka nova funkcija koja pita magacin ne dodaje nijedno.</p>`],
    ],
    frames: (input) => flow(input, SPLIT, { hl: ["impl From<StockError> for OrderError {"], say: `Gore dva prevoda uz sam poziv, dole jedno zajedničko pravilo. Podela prati tabelu sa kraja zadatka.` },
      (_, t) => ({ hl: ["pub enum OrderError {"], say: `Svi odgovori su tačni. ${t.some((o) => o.at === 1 || o.at === 3) ? `Na istom ulazu prethodna dva rešenja su zajedno dala pogrešnih: ${code(t.filter((o) => o.at === 1 || o.at === 3).length)}. ` : ""}Treći broj u porudžbini se ne bi preveo dok mu se ne izabere varijanta.` })),
    draw: draw(SPLIT),
  };

  const compare = {
    verdictTitle: "Izabrano: From po značenju, map_err po mestu",
    verdict: () => `<p>Prva dva rešenja greše na suprotnim krajevima. Kad je <code>map_err</code> svuda, pravilo koje je jedno mora da se prepisuje, i prepiše se pogrešno. Kad je <code>From</code> svuda, dva pravila moraju da budu jedno, i drugo nestane. Treće rešenje svaku grešku pretvara tamo gde se zna šta ona znači.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad grešku niko ne razlikuje, nego se samo ispiše. Tada nema varijanti, pa ni odluke: <code>Box&lt;dyn Error&gt;</code> prima sve upitnikom, a mesto se dodaje <a href="../error_context/index.html">opisom</a>.</li>
      <li><b>I gde još:</b> u funkciji sa po jednim pozivom svake vrste. Tu <code>impl From</code> ima pet redova, a <code>map_err(OrderError::Stock)</code> pola jednog. <code>From</code> se isplati od drugog mesta.</li>
      <li><b>Kad i broj ima svoj tip,</b> <code>From</code> može opet svuda. To je najčvršće rešenje i najviše koda; nacrtano je u tabu „Dublje“.</li>
      <li><b>Brzina nije merena.</b> Sva tri rešenja pretvaraju grešku jednim pozivom funkcije, i to samo kad greške ima.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>map_err svuda</th><th>From svuda</th><th>po značenju</th></tr></thead><tbody>
        <tr><td>porudžbina dobija i sprat, još jedan broj</td><td>nov <code>map_err</code>, inače <code>E0277</code></td><td>prevodi se, i javlja lošu količinu</td><td>nov <code>map_err</code>, inače <code>E0277</code></td></tr>
        <tr><td>nova funkcija dvaput pita magacin</td><td>još dva <code>map_err</code></td><td>ništa</td><td>ništa</td></tr>
        <tr><td>magacin dobija grešku „zaključan zbog popisa“</td><td>prevodi se; kupac čita „nema artikla“</td><td><code>E0004</code> u <code>reply</code></td><td><code>E0004</code> u <code>reply</code></td></tr>
        <tr><td>uz grešku iz magacina i naziv artikla</td><td>izmeni dva zatvorenja</td><td>ne može kroz <code>From</code>; <code>map_err</code> na oba mesta</td><td>isto: <code>From</code> ne vidi <code>item</code></td></tr>
        <tr><td>drugi magacin, za povrat robe</td><td>nov <code>map_err</code></td><td>greške dva magacina se pomešaju</td><td>ukloni <code>From</code>; prevodilac pokaže mesta</td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <p>Biblioteka <code>From</code> za greške piše baš tamo gde je značenje jedno:</p>
        <ul><li><b><code>From&lt;NulError&gt; for io::Error</code></b>: nula usred teksta za C uvek je <code>InvalidInput</code>.</li>
        <li><b><code>From&lt;RecvError&gt; for TryRecvError</code></b>: <code>RecvError</code> znači samo jedno, da je kanal zatvoren, pa postaje <code>Disconnected</code>.</li>
        <li><b><code>From&lt;E&gt; for Box&lt;dyn Error&gt;</code></b>: ne bira ništa, samo pakuje.</li></ul>
        <p>Sva tri su u testu <code>std_conversions</code>.</p>`],
      ["Paket thiserror", `
        <p>Oznaka <code>#[from]</code> nad poljem varijante napiše isti <code>impl From</code>, pa važi isto pitanje. Uputstvo paketa dodaje i ograničenje: varijanta sa <code>#[from]</code> ne sme da ima druga polja osim uzroka (i, po potrebi, <code>backtrace</code>). Kad uz grešku treba naziv ili mesto, ostaje <code>map_err</code>. Paket nije korišćen ovde.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>match</code> i ručni <code>return Err(...)</code>.</b> Isto što i <code>map_err</code> sa upitnikom, samo duže.</li>
        <li><b><code>map_err(|e| OrderError::from(e))</code>.</b> Upitnik to već radi. Ima smisla samo bez upitnika, u poslednjem izrazu.</li>
        <li><b>Metoda <code>context</code>.</b> Dodaje opis za čoveka, a ne bira varijantu. Ima svoju <a href="../error_context/index.html">stranu</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const LOOK = [["StockError", "OrderError", "Stock(e)", "found"], ["ParseIntError", "OrderError", "nema: E0277", "compare"], ["ParseIntError", "Box<dyn Error>", "kutija oko e", "found"], ["OrderError", "OrderError", "e, bez izmene", "found"]];
  const lookup = {
    label: "Upitnik traži From po paru tipova", height: 262,
    frames: () => [
      { on: 0, say: "Upitnik zna dve stvari: tip greške koja je stigla i tip koji funkcija vraća. Taj par je ključ, i za njega postoji najviše jedno pravilo." },
      { on: 1, say: "Za ovaj par pravila nema, pa se red ne prevodi. Izostavljen <code>From</code> je takođe odluka: pita onoga ko piše poziv." },
      { on: 2, say: "Ista greška, drugi povratni tip, drugo pravilo. Za kutiju ga je napisala biblioteka, za svaki tip koji je <code>Error</code>." },
      { on: 3, say: "Kad su tipovi isti, <code>From&lt;T&gt; for T</code> vrati grešku nepromenjenu. Zato upitnik radi i bez ijednog pisanog <code>From</code>. Mesta poziva nema nigde u ovoj tabeli." },
    ],
    draw(f) {
      const m = [label("h0", 12, 26, "stigla greška"), label("h1", 250, 26, "funkcija vraća"), label("h2", 510, 26, "šta uradi From")];
      LOOK.forEach(([a, b, c, s], i) => {
        const y = 40 + i * 54, on = i === f.on, st = on ? "active" : i < f.on ? "seen" : "idle";
        m.push(mark.cell(`a${i}`, 12, y, 200, 40, a, { size: 14, state: st }), mark.cell(`b${i}`, 250, y, 200, 40, b, { size: 14, state: st }));
        if (i <= f.on) m.push(mark.cell(`c${i}`, 510, y, 236, 40, c, { size: 14, state: on ? s : "seen" }), mark.link(`l${i}`, 453, y + 20, 506, y + 20, { arrow: true, state: on ? "active" : "idle" }));
      });
      return m;
    },
  };
  const HOP = { a: { x: 16, y: 44, w: 190, h: 52 }, b: { x: 285, y: 160, w: 190, h: 52 }, c: { x: 554, y: 44, w: 190, h: 52 } };
  const hop = {
    label: "Jedan upitnik, jedan korak", height: 250,
    frames: () => [
      { on: 0, say: "Magacin se sada čita sa diska. Postoje dva pravila: <code>io::Error</code> ume da postane <code>StockError</code>, a <code>StockError</code> ume da postane <code>OrderError</code>." },
      { on: 1, say: "U <code>accept</code> neko otvori fajl i stavi upitnik. Prevodilac traži pravilo za <b>baš taj</b> par, ne nalazi ga, i ne pokušava da nadoveže dva: <code>E0277</code>." },
      { on: 2, say: "Čitanje fajla ide u funkciju magacina, koja vraća <code>StockError</code>. Njen upitnik pravi prvi korak." },
      { on: 3, say: "Upitnik u <code>accept</code> pravi drugi. Greška je prešla ceo put, a <code>accept</code> ne mora da zna da postoji disk." },
    ],
    draw: (f) => [
      ...box("a", HOP.a, "io::Error", { lines: ["disk"], state: f.on === 0 ? "active" : "seen" }), ...box("b", HOP.b, "StockError", { lines: ["magacin"], state: f.on === 2 ? "active" : f.on === 3 ? "seen" : "idle" }), ...box("c", HOP.c, "OrderError", { lines: ["accept"], state: f.on === 3 ? "found" : "idle" }),
      ...wire("w1", HOP.a, HOP.b, { state: f.on === 2 ? "active" : f.on === 3 ? "seen" : "idle" }), ...wire("w2", HOP.b, HOP.c, { state: f.on === 3 ? "active" : "idle" }),
      mark.text("n1", 190, 160, "From", { size: 13, anchor: "middle" }), mark.text("n2", 570, 160, "From", { size: 13, anchor: "middle" }),
      ...(f.on === 1 ? wire("x", HOP.a, HOP.c, { label: "nema From: E0277", labelSize: 14, state: "compare" }) : []),
    ],
  };
  const OWN = [["količina", "Quantity", "QuantityError"], ["rok", "Days", "DaysError"]];
  const own = {
    label: "Dva broja postaju dva tipa", height: 236,
    frames: () => [
      { on: 0, say: "Oba podatka se čitaju u <code>u32</code>, pa obe greške imaju isti tip. Odavde <code>From</code> ne može dalje." },
      { on: 1, say: "Količina i rok dobijaju svaki svoj tip, sa svojim <code>FromStr</code>. Sada i greške imaju različite tipove." },
      { on: 2, say: "Svaki tip greške opet ima jedno značenje, pa za svaki sme da postoji <code>From</code>. U <code>accept</code> su samo upitnici, i svi su tačni." },
      { on: 3, say: "Dobitak je i dalje od greške: količina se više ne može proslediti tamo gde se očekuje rok. Cena su dva nova tipa i dve nove greške." },
    ],
    draw(f) {
      const m = [label("h0", 12, 30, "podatak"), label("h1", 170, 30, "čita se kao"), label("h2", 340, 30, "greška"), label("h3", 560, 30, "varijanta")];
      OWN.forEach(([a, t, e], i) => {
        const y = 48 + i * 74, typed = f.on > 0;
        m.push(mark.cell(`a${i}`, 12, y, 120, 44, a, { size: 14, state: f.on === 0 ? "active" : "seen" }), mark.cell(`t${i}`, 170, y, 130, 44, typed ? t : "u32", { size: 14, state: f.on === 3 ? "found" : typed ? "active" : "idle" }),
          mark.cell(`e${i}`, 340, y, 170, 44, typed ? e : "ParseIntError", { size: 14, state: typed ? (f.on === 1 ? "active" : "seen") : "compare" }), mark.cell(`v${i}`, 560, y, 186, 44, f.on > 1 ? `${t}(e)` : "?", { size: 14, state: f.on > 1 ? "found" : "ghost" }));
        if (f.on > 1) m.push(mark.link(`l${i}`, 513, y + 22, 556, y + 22, { arrow: true, state: f.on === 2 ? "active" : "idle" }));
      });
      m.push(mark.text("r", 380, 214, ["isti tip, From ne zna", "dva tipa greške", "From za svaki", "ni podaci se ne mogu zameniti"][f.on], { size: 15, cls: "strong", anchor: "middle" }));
      return m;
    },
  };
  const LAST = [["stock.take(item, 1)", "E0308", "greška ostaje StockError"], ["stock.take(item, 1)?; Ok(())", "prevodi se", "upitnik zove From"], ["Ok(stock.take(item, 1)?)", "prevodi se", "isto, i vraća vrednost"], ["….map_err(OrderError::from)", "prevodi se", "isto, bez upitnika"]];
  const last = {
    label: "Poslednji red funkcije koja vraća OrderError", height: 262,
    frames: () => [
      { on: 0, say: "Funkcija se završava pozivom magacina. <code>From</code> postoji, a ipak se ne prevodi: tipovi se ne slažu, a pretvaranje radi upitnik, ne povratak iz funkcije." },
      { on: 1, say: "Najčešći oblik, kad poziv ne vraća ništa korisno." },
      { on: 2, say: "Kad vraća nešto što treba predati dalje: upitnik otpakuje, <code>Ok</code> ponovo upakuje. Izgleda suvišno, ali usput pretvori grešku. Ovo i prevodilac predlaže." },
      { on: 3, say: "Isto to na kraju lanca poziva. <code>From::from</code> je obična funkcija, pa može u <code>map_err</code>." },
    ],
    draw(f) {
      const m = [label("h0", 12, 26, "poslednji izraz"), label("h1", 330, 26, "prevodilac"), label("h2", 490, 26, "zašto")];
      LAST.forEach(([a, b, c], i) => {
        const y = 40 + i * 54, on = i === f.on;
        m.push(mark.cell(`a${i}`, 12, y, 296, 40, a, { size: 14, state: on ? "active" : i < f.on ? "seen" : "idle" }));
        if (i <= f.on) m.push(mark.cell(`b${i}`, 330, y, 140, 40, b, { size: 14, state: i ? "found" : "compare" }), mark.cell(`c${i}`, 490, y, 258, 40, c, { size: 13, state: on ? "active" : "seen" }));
      });
      return m;
    },
  };

  const NAMES = ["sveska", "olovka", "guma", "lepak"];
  LC.start({
    title: "From for errors instead of map_err", group: "Error handling", home: "rust_patterns/index.html", strict: true,
    summary: "From samo za greške čiji tip kaže šta znače, a map_err tamo gde to zna jedino mesto poziva.",
    input: {
      fields: [{ id: "orders", label: "porudžbine", size: 46 }, { id: "stock", label: "magacin", size: 28 }],
      presets: [
        { label: "Loš rok i malo robe", values: { orders: "sveska 2 7, sveska 4 2d, olovka 5 3, guma 1 3", stock: "sveska 10 60, olovka 3 25" } },
        { label: "Sve prolazi", values: { orders: "sveska 2 7, olovka 3 1", stock: "sveska 10 60, olovka 3 25" } },
        { label: "Slovo O umesto nule", values: { orders: "olovka 1O 5, olovka 1 1O, olovka 2 5", stock: "olovka 30 25" } },
        { label: "Roba se potroši", values: { orders: "lepak 2 1, lepak 2 1, lepak 1 1, lepak 1 1", stock: "lepak 3 90" } },
        { label: "Sve pogrešno, javlja se prvo", values: { orders: "guma dve sutra, guma 2 sutra, guma 2 4", stock: "sveska 1 60" } },
      ],
      parse({ orders, stock }) {
        const rows = (text) => text.split(",").map((t) => t.trim()).filter(Boolean);
        const list = rows(orders).map((t) => {
          const hit = /^([a-zčćđšž]{1,8})\s+([0-9A-Za-z]{1,5})\s+([0-9A-Za-z]{1,5})$/.exec(t);
          if (!hit || hit[0].length > 17) throw new Error(`„${t}“: piši artikal, količinu i rok, na primer „sveska 2 7“, najviše 17 znakova.`);
          return { item: hit[1], quantity: hit[2], days: hit[3] };
        });
        const have = rows(stock).map((t) => {
          const hit = /^([a-zčćđšž]{1,8})\s+(\d{1,2})\s+(\d{1,3})$/.exec(t);
          if (!hit) throw new Error(`„${t}“: u magacinu piši artikal, broj komada do 99 i cenu do 999.`);
          return { name: hit[1], count: Number(hit[2]), price: Number(hit[3]) };
        });
        if (!list.length || list.length > 4) throw new Error("Za prikaz: od 1 do 4 porudžbine.");
        if (have.length > 3 || new Set(have.map((h) => h.name)).size < have.length) throw new Error("U magacinu su najviše tri različita artikla.");
        return { orders: list, stock: have };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), number = (n) => (int(5) ? String(int(n)) : ["2d", "x", "1O"][int(3)]);
        return { orders: Array.from({ length: 1 + int(4) }, () => ({ item: NAMES[int(4)], quantity: number(9), days: number(30) })), stock: NAMES.slice(0, int(4)).map((name) => ({ name, count: int(12), price: 1 + int(200) })) };
      },
      // Prva dva rešenja imaju po jednu opisanu grešku, i od njih se traži baš ona.
      valid({ orders, stock }, answer, scene) {
        const count = new Map(stock.map((s) => [s.name, s.count])), price = new Map(stock.map((s) => [s.name, s.price]));
        const out = orders.map(({ item, quantity, days }) => {
          if (/\D/.test(quantity)) return `${item}: ispravi količinu`;
          if (/\D/.test(days)) return `${item}: ispravi ${scene.id === "from" ? "količinu" : "rok"}`;
          if (!count.has(item)) return `${item}: nema artikla`;
          const rest = count.get(item) - quantity;
          if (rest < 0) return scene.id === "map" ? `${item}: nema artikla` : `${item}: ima samo ${count.get(item)}`;
          count.set(item, rest);
          return `${item}: ${price.get(item) * quantity} din, rok ${+days}`;
        });
        return answer === out.join("; ");
      },
    },
    scenes: [task, mapped, auto, split],
    compare,
    deep: {
      title: "From for errors instead of map_err, dublje",
      figures: { "Struktura": lookup, "Rešenje": hop, "Kad svaki podatak ima svoj tip": own, "Poslednji izraz": last },
      article: [
        ["Problem", `
          <p>Funkcija koja spaja dva sveta, unos kupca i magacin, dobija greške iz oba, a vraća jednu svoju. Negde mora da piše kako se jedna pretvara u drugu. To može da piše uz poziv ili uz tip, i svako od ta dva mesta nešto ne zna: uz poziv se ne zna da isto pravilo već postoji, a uz tip se ne zna koji je poziv u pitanju.</p>`],
        ["Rešenje", `
          <p>Pravilo stavi tamo gde se zna značenje. Ako ga zna tip, piši <code>From</code>. Ako ga zna mesto, piši <code>map_err</code>, a <code>From</code> nemoj ni nuditi.</p>
          <p>Uz to važi granica: upitnik zove <code>From</code> <b>jednom</b>. Ne traži put preko trećeg tipa. Zato svaki sloj pretvara samo greške sloja odmah ispod sebe. Oba oblika, onaj koji se ne prevodi i onaj koji radi, jesu doktestovi u <code>lib.rs</code>.</p>`],
        ["Analogija", `
          <p>U zgradi postoji sanduče za kvarove. Prijava „curi voda, stan 12“ može odmah kod vodoinstalatera, ko god je pročita: sve piše na njoj. Prijava „ne radi“ može da bude i lift i sijalica. Nju mora da dopuni onaj ko ju je ubacio, jer samo on zna ispred čega je stajao. Portir koji sve prijave „ne radi“ šalje liftaru je drugo rešenje sa ove strane.</p>`],
        ["Struktura", `
          <ul><li><b>Greška nižeg sloja</b>, <code>ParseIntError</code> i <code>StockError</code>: zna šta se desilo.</li>
          <li><b><code>OrderError</code></b>: varijanta za svaki odgovor koji pozivalac razlikuje.</li>
          <li><b><code>impl From</code></b>: pravilo vezano za par tipova. Važi u svakoj funkciji koja vraća <code>OrderError</code>.</li>
          <li><b><code>map_err</code></b>: pravilo vezano za jedno mesto.</li>
          <li><b>Upitnik</b>: vrati <code>Err</code> i usput pozove <code>From</code>, ma šta da je <code>map_err</code> pre njega uradio.</li></ul>`],
        ["Poslednji izraz", `
          <p>Pretvaranje je posao upitnika. Vrednost koja se vraća bez njega mora već da ima tačan tip, pa <code>From</code> tu ne pomaže. Poruka je drugačija od uobičajene, <code>E0308</code> umesto <code>E0277</code>, i zbunjuje jer isti poziv red iznad radi.</p>
          <p>Srodna prepreka je zatvorenje. Upitnik u njemu ne zna u šta da pretvara dok se povratni tip ne napiše, i prevodilac javlja <code>E0282</code>. Lek je <code>|text: &amp;str| -&gt; Result&lt;u32, ParseIntError&gt; { ... }</code>.</p>`],
        ["Kad svaki podatak ima svoj tip", `
          <p>Dva broja imaju istu grešku zato što imaju isti tip. Ako količina i rok postanu <a href="../newtype/index.html">zasebni tipovi</a> koji se <a href="../parse_dont_validate/index.html">čitaju iz teksta</a>, i greške se razdvoje same. Test <code>own_types_bring_from_back</code> ima ceo oblik: dva upitnika, nijedan <code>map_err</code> u funkciji, i obe varijante tačne.</p>
          <p>Isplati se kad se količina i rok čitaju na više mesta u programu. Za jednu funkciju su dva <code>map_err</code> kraća.</p>`],
        ["Kad se primenjuje", `
          <ul><li><b><code>From</code>:</b> isti <code>map_err</code> piše na dva ili više mesta, i svuda je namerno isti.</li>
          <li><b><code>From</code>:</b> greška dolazi iz sloja koji ima samo jednu ulogu: jedan magacin, jedna baza, jedan servis.</li>
          <li><b><code>map_err</code>:</b> isti tip dolazi iz dva izvora sa različitim odgovorom.</li>
          <li><b><code>map_err</code>:</b> uz grešku ide nešto što zna samo ova funkcija: naziv fajla, broj reda, artikal.</li>
          <li><b><code>map_err</code>:</b> oba tipa su tuđa. <code>From&lt;ParseIntError&gt; for String</code> ne može da se napiše (<code>E0117</code>).</li></ul>`],
        ["Kako se primenjuje", `
          <ol><li>Potraži <code>map_err(|_|</code>. Svako takvo mesto baca razlog; proveri da li ga baš treba baciti.</li>
          <li>Za svaki tip greške prebroj mesta na kojima se pretvara, i da li su prevodi isti.</li>
          <li>Isti prevodi: napiši <code>From</code> i obriši <code>map_err</code>.</li>
          <li>Različiti prevodi: ostavi <code>map_err(Varijanta)</code>, a uz <code>enum</code> napiši da <code>From</code> namerno nema.</li>
          <li>Za svaki postojeći <code>From</code> nad opštim tipom, kao <code>io::Error</code>, proveri da li su sva mesta zaista isto. Privremeno ga obriši: prevodilac će ih nabrojati.</li>
          <li>Napiši po jedan test za svaku varijantu, sa ulazom koji do nje stiže.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> drugo mesto koje pita magacin ne dodaje nijedan red za greške.</li>
          <li><b>Za:</b> nov broj u porudžbini ne može da dobije tuđe ime.</li>
          <li><b>Za:</b> razlog iz magacina stiže do kupca ceo, sa brojem komada.</li>
          <li><b>Protiv:</b> <code>From</code> se u telu funkcije ne vidi. Ko čita <code>stock.take(item, quantity)?</code> mora da zna da pravilo postoji.</li>
          <li><b>Protiv:</b> „da li je značenje jedno“ je procena, i može da zastari kad se program proširi.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../question_mark/index.html"><b>Question mark instead of unwrap</b></a>: šta upitnik radi pre nego što pozove <code>From</code>.</li>
          <li><a href="../error_enum/index.html"><b>Error enum instead of String errors</b></a>: kako se biraju varijante, <code>Display</code> i <code>source</code>.</li>
          <li><a href="../error_context/index.html"><b>Error context and source chain</b></a>: <code>map_err</code> koji dodaje opis, a ne varijantu.</li>
          <li><a href="../newtype/index.html"><b>Newtype</b></a>: količina i rok kao dva tipa.</li>
          <li><a href="../../memory/box_dyn_error/index.html"><b>Box&lt;dyn Error&gt;</b></a>: šta <code>From</code> napravi na heap-u kad je povratni tip kutija.</li>
          <li><a href="../../concepts/operator-upitnik.html"><b>Operator ?</b></a>: osnove.</li><li><a href="../error_kind/index.html"><b>Opaque error with kind()</b></a>: zašto javan <code>From</code> iz tuđe greške na granici biblioteke otkriva ono što je unutra.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/convert/trait.From.html" target="_blank" rel="noopener">From</a>, <a href="https://doc.rust-lang.org/std/result/enum.Result.html#method.map_err" target="_blank" rel="noopener">Result::map_err</a>, <a href="https://doc.rust-lang.org/reference/expressions/operator-expr.html#the-try-propagation-expression" target="_blank" rel="noopener">upitnik u opisu jezika</a>, i poglavlje knjige <a href="https://doc.rust-lang.org/book/ch09-02-recoverable-errors-with-result.html" target="_blank" rel="noopener">Recoverable Errors with Result</a>.</p>`],
      ],
    },
  });
})();
