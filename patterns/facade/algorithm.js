// Facade (GoF): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram, W } = LC;
  const { box, wire } = diagram;
  const PRICE = 500;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;

  /**
   * Stvarni tok svih porudžbina. `mode` je "callers" (svaki klijent na svoj način), "facade" ili "tokens".
   * Vraća { events, outcomes, state }: po jedan događaj za svaki poziv podsistema, sa stanjem posle njega.
   */
  const run = ({ free, balance, orders }, mode) => {
    const st = { free, money: balance, sent: 0 }, events = [], outcomes = [];
    orders.forEach(({ who, pieces }, i) => {
      const cost = pieces * PRICE, add = (step, ok) => events.push({ i, who, pieces, cost, step, ok, st: { ...st } });
      const reserve = () => { const ok = pieces <= st.free; if (ok) st.free -= pieces; add("reserve", ok); return ok; };
      const charge = () => { const ok = cost <= st.money; if (ok) st.money -= cost; add("charge", ok); return ok; };
      const send = () => { st.sent += pieces; add("send", true); outcomes.push({ text: `poslato ${pieces}` }); };
      if (mode === "callers" && who === "telefon") {
        if (!charge()) outcomes.push({ text: "nema novca" });
        else if (!reserve()) outcomes.push({ text: "plaćeno, bez robe", bad: true });
        else send();
      } else if (!reserve()) outcomes.push({ text: "nema robe" });
      else if (!charge()) {
        if (mode === "callers") outcomes.push({ text: `zadržano ${pieces} kom`, bad: true });
        else { st.free += pieces; add("release", true); outcomes.push({ text: "nema novca" }); }
      } else send();
    });
    return { events, outcomes, state: { ...st } };
  };
  const lost = (input, st) => ({ goods: input.free - st.free - st.sent, money: input.balance - st.money - st.sent * PRICE });

  /** Porudžbine na dnu, sa ishodom ispod obrađenih. */
  const list = (input, outcomes, done, now, y) => {
    const n = input.orders.length, w = 166, x = (i) => (W - (n * (w + 12) - 12)) / 2 + i * (w + 12);
    return input.orders.flatMap(({ who, pieces }, i) => [
      mark.cell(`o${i}`, x(i), y, w, 32, `${who} ${pieces}`, { size: 14, state: i === now ? "active" : i < done ? (outcomes[i].bad ? "compare" : "seen") : "idle" }),
      ...(i < done ? [mark.text(`on${i}`, x(i) + w / 2, y + 51, outcomes[i].text, { anchor: "middle", size: 13, cls: outcomes[i].bad ? "strong" : "" })] : []),
    ]);
  };
  const SUB = { reserve: "stock", release: "stock", charge: "card", send: "shipping" };
  const CALL = (e) => (e.step === "charge" ? `charge(${e.cost})` : `${e.step}(${e.pieces})`);
  /** Tri podsistema na zadatim mestima, sa stanjem i pozivom koji je upravo u toku. */
  const subsystems = (at, st, e, idle = "idle") => [["stock", "Stock", `slobodno: ${st.free}`], ["card", "Card", `kartica: ${st.money}`], ["shipping", "Shipping", `poslato: ${st.sent}`]].flatMap(([k, name, line]) => {
    const on = e && SUB[e.step] === k;
    return box(k, at[k], name, { lines: [line, on ? `${CALL(e)}${e.ok ? "" : ": ne"}` : "čeka"], state: on ? (!e.ok ? "compare" : e.step === "send" ? "found" : "active") : idle });
  });
  /** Da li je ovaj događaj poslednji u svojoj porudžbini. */
  const closes = (events, k) => events[k + 1]?.i !== events[k].i;

  // ---------- 0. zadatak ----------
  const F = { reserve: { x: 40, y: 50, w: 190, h: 60 }, charge: { x: 285, y: 50, w: 190, h: 60 }, send: { x: 530, y: 50, w: 190, h: 60 } };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Porudžbina kroz tri podsistema", height: 340,
    lead: "Porudžbina stiže sa sajta ili telefonom. Da bi bila izvršena, treba odvojiti robu na lageru, naplatiti sa kartice i poslati paket. Svaki deo radi ispravno za sebe; greške nastaju između njih.",
    article: [
      ["Šta se tačno traži", `
        <p>Ulaz je broj slobodnih komada na lageru, novac na kartici i spisak porudžbina, svaka sa mestom (<code>sajt</code> ili <code>telefon</code>) i brojem komada. Komad košta 500 dinara. Porudžbine se obrađuju redom, i svaka mora da prođe <b>cela ili nikako</b>.</p>
        <p>Izlaz je novac koji ostane na kartici. Uz njega pratimo i robu, jer se greška nekad vidi samo na jednom od ta dva mesta.</p>`],
      ["Zašto redosled nije svejedno", `
        <p>Odvajanje robe može da se poništi bez ičijeg znanja: broj na lageru se vrati. Skinut novac ne može tako lako, jer kupac to vidi, a povraćaj traje. Zato korak koji se lako vraća ide pre koraka koji se teško vraća.</p>`],
      ["Skriveno znanje", `
        <p>U potpisima metoda <code>reserve</code>, <code>charge</code> i <code>send</code> ne piše ni kojim redom idu, ni da posle neuspele naplate treba pozvati <code>release</code>. To znanje postoji samo u glavi onoga ko je pisao prvi poziv. Ko piše sledeći, mora da ga otkrije iznova.</p>`],
    ],
    frames(input) {
      const o = input.orders[0], { outcomes, state } = run(input, "facade"), f = [];
      f.push({ at: 1, say: `Porudžbina ${code(`${o.who} ${o.pieces}`)}: prvo se na lageru odvoje komadi, ${code(`reserve(${o.pieces})`)}. Ako robe nema, tu se i staje, i niko nije oštećen.` });
      f.push({ at: 2, say: `Zatim naplata: ${code(o.pieces)} puta 500 je ${code(o.pieces * PRICE)} dinara. Ako kartica odbije, roba je već odvojena, pa mora i da se <b>vrati</b>. Taj četvrti korak se lako zaboravi.` });
      f.push({ at: 3, say: `Na kraju slanje. Kad se dođe dovde, i roba i novac su sigurni.` });
      f.push({ at: 4, say: `Isti pozivi drugim redom: prvo naplata, pa lager. Kad robe nema, <b>novac je već skinut</b>. Nijedan podsistem nije pogrešio.` });
      f.push({ at: 5, answer: state.money, say: `Kad svaka porudžbina prođe cela ili nikako, na kartici ostaje ${code(state.money)}, a poslato je komada: ${code(state.sent)}. Pravilo o redu i vraćanju važi za svakog ko prodaje. Gde da stoji?` });
      return f;
    },
    draw(f, input) {
      const o = input.orders[0], m = [], swap = f.at === 4;
      const steps = swap ? [["charge", "skini novac"], ["reserve", "odvoji robu"], ["send", "pošalji"]] : [["reserve", "odvoji robu"], ["charge", "skini novac"], ["send", "pošalji"]];
      const slots = [F.reserve, F.charge, F.send], now = f.at - 1;
      steps.forEach(([name, what], i) => {
        const state = swap ? (i === 2 ? "ghost" : i === 1 ? "compare" : "seen") : f.at === 5 ? "seen" : i === now ? "active" : i < now ? "seen" : "idle";
        m.push(...box(name, slots[i], `${i + 1}. ${name}`, { lines: [what], state }));
        if (i) m.push(...wire(`w${i}`, slots[i - 1], slots[i], { state: swap ? (i === 1 ? "active" : "ghost") : i <= now && f.at < 5 ? "active" : "idle" }));
      });
      m.push(mark.text("fl", 24, 34, swap ? "pogrešan red" : "dogovoren red", { cls: "label", size: 14 }));
      const under = swap ? ["ne uspe: stani", "ne uspe: povraćaj", ""] : ["ne uspe: stani", "ne uspe: release", ""];
      under.forEach((t, i) => { if (t && (swap || f.at > i)) m.push(mark.text(`u${i}`, slots[i].x + 95, 134, t, { anchor: "middle", size: 13, cls: (swap && i === 1) || (f.at === 2 && i === 1) ? "strong" : "" })); });
      if (swap) m.push(mark.cell("bad", 180, 160, 400, 44, `kupac bez ${o.pieces * PRICE} din i bez robe`, { size: 15, state: "compare" }));
      else if (f.at === 2) m.push(...box("rel", { x: 285, y: 154, w: 190, h: 52 }, "release", { lines: ["vrati odvojenu robu"], state: "active" }));
      const all = run(input, "facade");
      m.push(mark.text("st", 24, 240, `lager ${f.at === 5 ? all.state.free : input.free} kom, kartica ${f.at === 5 ? all.state.money : input.balance} din`, { cls: "label", size: 14 }), ...list(input, all.outcomes, f.at === 5 ? input.orders.length : 0, f.at < 5 ? 0 : -1, 258));
      return m;
    },
  };

  // ---------- 1. svaki klijent sam ----------
  const K1 = { sajt: { x: 24, y: 56, w: 150, h: 54 }, telefon: { x: 24, y: 152, w: 150, h: 54 } };
  const D1 = { stock: { x: 540, y: 18, w: 196, h: 66 }, card: { x: 540, y: 98, w: 196, h: 66 }, shipping: { x: 540, y: 178, w: 196, h: 66 } };
  const HL1 = {
    sajt: { reserve: "if !shop.stock.reserve(pieces) {", charge: "if !shop.card.charge(pieces * PRICE) {", send: "self.sent.push(pieces);" },
    telefon: { reserve: "if paid && shop.stock.reserve(pieces) {", charge: "let paid = shop.card.charge(pieces * PRICE);", send: "self.sent.push(pieces);" },
  };
  const callers = {
    id: "sami", tab: "1. Bez obrasca", name: "Klijenti sami", file: "callers", title: "Svaki klijent sam zove sva tri podsistema", height: 340,
    time: "O(1)", space: "O(1)",
    lead: "Sajt i telefon su pisani u razna vremena. Oba zovu iste tri metode, i oba rade dok sve ide kako treba. Svako je zaboravio nešto drugo.",
    pro: "Klijent sme da složi korake po svom; za jednog klijenta nema šta da se izdvaja", con: "Red koraka i vraćanje se pišu kod svakog klijenta; greška se vidi tek kad neki korak ne uspe",
    article: [
      ["Dve različite greške", `
        <p><b>Sajt</b> ima dobar red, ali kad kartica odbije, samo vrati <code>false</code>. Odvojena roba ostaje odvojena: nije poslata, nije ni slobodna. Lager se polako prazni, a da niko ništa nije kupio.</p>
        <p><b>Telefon</b> prvo naplaćuje. Dok robe ima, razlike nema. Kad je nestane, kupac je platio paket koji ne postoji.</p>`],
      ["Zašto testovi to propuste", `
        <p>Test sa dovoljno robe i novca prolazi kod oba. Greške žive samo na putevima kad <i>drugi</i> korak ne uspe, a tih puteva ima po jedan za svakog klijenta. Ko piše test, najčešće proba uspeh i neuspeh prvog koraka.</p>`],
      ["Zašto nije dovoljno popraviti oba", `
        <p>Oba se mogu popraviti sa po dva reda. Ali treći klijent, recimo uvoz porudžbina iz fajla, opet polazi od tri gole metode i praznog papira. Znanje o redu i dalje nije nigde zapisano osim u prepisanom kodu.</p>`],
      ["Složenost", "<p>Najviše tri poziva po porudžbini. Na ovoj stranici se rešenja ne razlikuju po brzini.</p>"],
    ],
    frames(input) {
      const { events, outcomes, state } = run(input, "callers"), good = run(input, "facade").state, f = [];
      f.push({ e: null, done: 0, st: { free: input.free, money: input.balance, sent: 0 }, hl: ["pub struct Shop {"], say: `Dva klijenta, tri podsistema, šest veza. Svaki klijent mora da zna sva tri i red kojim se zovu.` });
      events.forEach((e, k) => {
        const last = closes(events, k), bad = last && outcomes[e.i].bad;
        const say = e.step === "reserve" ? (e.ok ? `${code(e.who)} odvaja komada: ${code(e.pieces)}. Slobodno ostaje ${code(e.st.free)}.` : bad
          ? `Na lageru je samo ${code(e.st.free)}, a traži se ${code(e.pieces)}. <b>Novac je već skinut</b>, a paket neće otići.` : `Robe nema dovoljno: ${code(e.st.free)} od ${code(e.pieces)}. Sajt ovde staje, i to je u redu.`)
          : e.step === "charge" ? (e.ok ? `${e.who === "telefon" ? `${code("telefon")} odmah naplaćuje ${code(e.cost)}, pre nego što pogleda lager.` : `Skinuto je ${code(e.cost)}.`} Na kartici ostaje ${code(e.st.money)}.` : bad
            ? `Kartica odbija ${code(e.cost)}. Funkcija se vraća, a odvojeni komadi <b>ostaju odvojeni</b>. Nema poziva ${code("release")}.` : `Kartica odbija ${code(e.cost)}. Telefon ovde nije napravio štetu.`)
            : `Poslato komada: ${code(e.pieces)}. Kad oba koraka uspeju, greška se ne vidi.`;
        f.push({ e, done: last ? e.i + 1 : e.i, st: e.st, bad, hl: [e.step === "charge" && bad ? HL1.sajt.charge : HL1[e.who][e.step]], say });
      });
      const l = lost(input, state);
      f.push({ e: null, done: input.orders.length, st: state, l, good: good.money, answer: state.money, hl: ["pub fn phone(shop: &mut Shop, pieces: u32) -> bool {"], say: l.money || l.goods
        ? `Na kartici je ${code(state.money)}, a po pravilu treba ${code(good.money)}. Skinuto bez robe: ${code(l.money)} din. Roba bez kupca: ${code(l.goods)} kom.`
        : `Na kartici je ${code(state.money)} i ništa se nije izgubilo, jer nijedan drugi korak nije pao. Probaj primer „Dve greške“.` });
      return f;
    },
    draw(f, input) {
      const { outcomes } = run(input, "callers"), e = f.e, m = [];
      for (const k of ["sajt", "telefon"]) {
        m.push(...box(k, K1[k], k, { lines: [k === "sajt" ? "lager, pa kartica" : "kartica, pa lager"], state: e?.who === k ? "active" : "idle" }));
        for (const s of ["stock", "card", "shipping"]) m.push(...wire(`w${k}${s}`, K1[k], D1[s], { state: e?.who === k && SUB[e.step] === s ? (e.ok ? "active" : "compare") : "idle" }));
      }
      m.push(...subsystems(D1, f.st, e), ...list(input, outcomes, f.done, e ? e.i : -1, 262));
      if (f.l) m.push(mark.text("l1", 24, 30, f.l.money || f.l.goods ? `izgubljeno: ${f.l.money} din, ${f.l.goods} kom` : "ništa nije izgubljeno", { size: 15, cls: "strong" }));
      return m;
    },
  };

  // ---------- 2. fasada ----------
  const K2 = { sajt: { x: 24, y: 50, w: 120, h: 54 }, telefon: { x: 24, y: 160, w: 120, h: 54 } };
  const O2 = { x: 246, y: 12, w: 494, h: 238 }, R2 = { x: 264, y: 98, w: 150, h: 66 };
  const D2 = { stock: { x: 540, y: 28, w: 184, h: 62 }, card: { x: 540, y: 100, w: 184, h: 62 }, shipping: { x: 540, y: 172, w: 184, h: 62 } };
  const HL2 = { reserve: "if !self.stock.reserve(pieces) {", charge: "if !self.card.charge(pieces * PRICE) {", release: "self.stock.release(pieces);", send: "self.shipping.send(pieces);" };
  const facade = {
    id: "fasada", tab: "2. Facade", name: "Fasada", file: "facade", title: "Jedan poziv, a red koraka je unutra", height: 340,
    time: "O(1)", space: "O(1)", best: true,
    lead: "Fasada drži sva tri podsistema i nudi jednu metodu, <code>order</code>. U njoj je jednom zapisano šta ide prvo i šta se vraća kad nešto ne uspe.",
    pro: "Red i vraćanje su na jednom mestu; klijent ne može da ih pogreši jer podsisteme i ne vidi", con: "Ko želi drugačiji put (odvoji danas, plati sutra) mora da čeka novu metodu; fasada vremenom naraste",
    article: [
      ["Ideja", `
        <p><code>Store</code> ne radi ništa što podsistemi već ne umeju. Ne broji robu i ne skida novac. Ona zna <b>kako se koriste zajedno</b>, a upravo to znanje je klijentima nedostajalo.</p>`],
      ["Zašto „cela ili nikako“ zaista važi", `
        <p>Tri su izlaza iz <code>order</code>. Ako lager odbije, ništa nije promenjeno. Ako kartica odbije, jedina promena je odvojena roba, i ona se vraća u istom bloku. Ako oboje uspe, slanje ne može da odbije. Dakle posle svakog izlaza važi: roba je slobodna ili poslata, novac je na kartici ili je za njega nešto otišlo.</p>
        <p>Test <code>books_always_balance</code> to proverava na 400 raznih stanja, i usput potvrđuje da prvo rešenje pada na nekima od njih.</p>`],
      ["Zamke", `
        <ul><li><b>Fasada sa rupom.</b> Ako je polje <code>card</code> javno „samo za izveštaj“, neko će preko njega i da naplati. Za čitanje napravi metodu, kao <code>status</code>.</li>
        <li><b>Fasada koja sve zna.</b> Popusti, porezi i slanje mejlova lako se usele u <code>order</code>. Tada je to nov podsistem bez svog imena. Fasada treba da ostane spisak poziva.</li>
        <li><b>Progutan razlog.</b> Prvo rešenje vraća <code>bool</code>. <code>OrderError</code> kaže da li nema robe ili novca, pa telefonista zna šta da kaže kupcu.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Ono što u drugim jezicima zavisi od dogovora, ovde radi vidljivost. Polja strukture <code>Store</code> su privatna za modul, pa kod van njega ne može da napiše <code>store.card.charge(…)</code>. Za veći podsistem isto se radi na nivou modula: delovi su <code>mod</code> bez <code>pub</code>, a izlazi samo <code>pub use</code> onoga što treba.</p>
        <p>U Rustu ovo rešava i jednu praktičnu muku: klijent pozajmljuje jednu stvar, <code>&amp;mut Store</code>, a ne tri, pa je i pozajmica kratka i jasna.</p>`],
      ["Složenost", "<p>Najviše tri poziva podsistema, ili dva i jedno vraćanje. Fasada ne dodaje alokacije: podsistemi su joj polja.</p>"],
    ],
    frames(input) {
      const { events, outcomes, state } = run(input, "facade"), was = run(input, "callers").state, f = [];
      f.push({ e: null, done: 0, st: { free: input.free, money: input.balance, sent: 0 }, hl: ["pub struct Store {"], say: `Umesto šest veza, klijenti imaju po jednu. Podsistemi su unutra, kao privatna polja.` });
      let told = false;
      events.forEach((e, k) => {
        const last = closes(events, k), o = input.orders[e.i];
        const say = e.step === "reserve" ? `${code(o.who)} zove ${code(`order(${e.pieces})`)}. ${e.ok ? `Unutra se prvo odvaja roba, ostaje ${code(e.st.free)}.` : `Na lageru je ${code(e.st.free)}, pa se vraća ${code("NoStock")}. Kartica nije ni dodirnuta.`}${e.i && o.who === "telefon" && !told ? " Telefon više ne bira red." : ""}`
          : e.step === "charge" ? (e.ok ? `Roba je sigurna, tek sada naplata: ${code(e.cost)}. Na kartici ostaje ${code(e.st.money)}.` : `Kartica odbija ${code(e.cost)}, jer na njoj ima ${code(e.st.money)}. Roba je još odvojena.`)
            : e.step === "release" ? `Fasada sama vraća komade: ${code(e.pieces)}, i javlja ${code("NoMoney")}. Klijent za ovaj korak i ne zna.` : `Poslato komada: ${code(e.pieces)}. Porudžbina je prošla cela.`;
        if (o.who === "telefon") told = true;
        f.push({ e, done: last ? e.i + 1 : e.i, st: e.st, hl: [HL2[e.step]], say });
      });
      const l = lost(input, was);
      f.push({ e: null, done: input.orders.length, st: state, end: true, answer: state.money, hl: ["pub fn order(&mut self, pieces: u32) -> Result<(), OrderError> {"], say: `Na kartici ostaje ${code(state.money)}, poslato je komada: ${code(state.sent)}. ${l.money || l.goods ? `Bez fasade je na istom spisku nestalo ${code(l.money)} din i ${code(l.goods)} kom.` : "Na ovom spisku se i klijenti sami nisu spotakli."} ${events.some((e) => e.step === "release") ? "Treći klijent bi dobio isti poziv." : `Vraćanje robe, ${code("release")}, vidi se u primeru „Zadržana roba“.`}` });
      return f;
    },
    draw(f, input) {
      const { outcomes } = run(input, "facade"), e = f.e;
      const m = [mark.cell("store", O2.x, O2.y, O2.w, O2.h, "", { state: f.end ? "found" : "idle" }), mark.text("sn", 264, 38, "Store", { size: 15, cls: "strong" })];
      m.push(...box("ord", R2, "order", { lines: e ? [`komada: ${e.pieces}`, e.step] : ["red koraka"], state: e ? "active" : "idle" }));
      for (const k of ["sajt", "telefon"]) {
        const on = e?.who === k, a = K2[k], y = a.y + 27, to = R2.y + (k === "sajt" ? 20 : 46);
        m.push(...box(k, a, k, { lines: ["zna: order"], state: on ? "active" : "idle" }), mark.link(`w${k}`, a.x + a.w + 2, y, R2.x - 3, to, { arrow: true, state: on ? "active" : "idle" }));
      }
      for (const s of ["stock", "card", "shipping"]) m.push(...wire(`w${s}`, R2, D2[s], { state: e && SUB[e.step] === s ? (e.ok ? "active" : "compare") : "idle" }));
      return [...m, ...subsystems(D2, f.st, e), ...list(input, outcomes, f.done, e ? e.i : -1, 268)];
    },
  };

  // ---------- 3. potvrde ----------
  const D3 = { stock: { x: 196, y: 30, w: 168, h: 66 }, card: { x: 380, y: 30, w: 168, h: 66 }, shipping: { x: 564, y: 30, w: 172, h: 66 } }, K3 = { x: 24, y: 30, w: 130, h: 66 };
  const HL3 = { reserve: "let Some(reservation) = shop.stock.reserve(pieces) else {", charge: "let Some(paid) = shop.card.charge(reservation) else {", release: "fn drop(&mut self) {", send: "shop.shipping.send(paid);" };
  const tokens = {
    id: "potvrde", tab: "3. Potvrde u tipovima", name: "Potvrde u tipovima", file: "tokens", title: "Pogrešan red koraka se ne prevodi", height: 340,
    time: "O(1)", space: "O(1)",
    lead: "Drugi put do istog cilja: podsistemi ostaju vidljivi, ali svaki korak traži potvrdu prethodnog. Lager izdaje <code>Reservation</code>, naplata je troši i daje <code>Paid</code>, a slanje prima samo <code>Paid</code>.",
    pro: "Klijent sam slaže korake, a prevodilac čuva red; zaboravljena potvrda sama vraća robu", con: "Više tipova i deljen brojač; svaki klijent i dalje piše sva tri koraka",
    article: [
      ["Šta je ovde drugačije", `
        <p>Fasada sakriva korake. Ovde su svi na videlu, ali su oblikovani kao slagalica: <code>charge</code> nema parametar za iznos, nego za potvrdu o robi. Telefon koji bi prvo naplatio nema šta da prosledi, i program se ne prevodi.</p>`],
      ["Zašto se potvrda ne može zloupotrebiti", `
        <p>Polja su joj privatna, pa je pravi samo <code>Stock::reserve</code>. Nije <code>Clone</code> ni <code>Copy</code>, i prosleđuje se po vrednosti, pa posle naplate više ne postoji kod klijenta. Druga naplata iste potvrde je greška E0382. Oba slučaja su zapisana kao testovi koji <i>ne smeju</i> da se prevedu.</p>`],
      ["Ko vraća robu", `
        <p>Kad kartica odbije, <code>?</code> izlazi iz <code>charge</code>, a potvrda koju je funkcija dobila tu i nestaje. Njen <code>Drop</code> vraća komade na lager. Nema grane koju bi neko zaboravio da napiše, i to važi i kad klijent samo odustane.</p>
        <p>Kod uspešnog slanja <code>send</code> broj komada postavi na nulu, pa isti <code>Drop</code> nema šta da vrati.</p>`],
      ["Detalji u Rustu", `
        <p>Potvrda mora da dopre do brojača lagera i kad lager nije u blizini, pa ga dele kroz <code>Rc&lt;Cell&lt;u32&gt;&gt;</code>. Za više niti to postaje <code>Arc&lt;AtomicU32&gt;</code> ili <code>Mutex</code>.</p>
        <p>Isti oblik ima <code>MutexGuard</code> iz standardne biblioteke: dobija se samo zaključavanjem, a otključa se kad nestane.</p>
        <p>Jedna rupa ostaje: <code>std::mem::forget</code> i krug od <code>Rc</code> preskaču <code>Drop</code>. Zato se na njega sme osloniti za urednost, a ne za bezbednost memorije.</p>`],
      ["Složenost", "<p>Isti broj koraka. Jedna alokacija za deljeni brojač, i uvećanje broja vlasnika po potvrdi.</p>"],
    ],
    frames(input) {
      const { events, state } = run(input, "tokens"), f = [];
      f.push({ e: null, done: 0, st: { free: input.free, money: input.balance, sent: 0 }, hl: ["pub struct Reservation {"], say: `Podsistemi su u nizu. Od jednog do drugog se stiže samo sa potvrdom, i nju izdaje prethodni.` });
      events.forEach((e, k) => {
        const last = closes(events, k);
        const say = e.step === "reserve" ? (e.ok ? `${code(input.orders[e.i].who)}: lager izdaje potvrdu ${code("Reservation")} za komada: ${code(e.pieces)}.` : `Robe je samo ${code(e.st.free)}, pa potvrde nema. Bez nje se do kartice ne stiže.`)
          : e.step === "charge" ? (e.ok ? `Potvrda o robi se troši, a umesto nje se dobija ${code("Paid")}. Na kartici ostaje ${code(e.st.money)}.` : `Na kartici je ${code(e.st.money)}, a treba ${code(e.cost)}. Naplata se prekida, a potvrda je još u njenim rukama.`)
            : e.step === "release" ? `Potvrda nestaje, i njen ${code("Drop")} sam vraća komade: ${code(e.pieces)}. Nijedan klijent to nije morao da napiše.` : `${code("send")} prima samo ${code("Paid")}. Poslato komada: ${code(e.pieces)}.`;
        f.push({ e, done: last ? e.i + 1 : e.i, st: e.st, hl: [HL3[e.step]], say });
      });
      f.push({ e: null, done: input.orders.length, st: state, wrong: true, answer: state.money, hl: ["pub fn charge(&mut self, reservation: Reservation) -> Option<Paid> {"], say: `Na kartici ostaje ${code(state.money)}, isto kao kroz fasadu. A naplata pre lagera, greška sa telefona, ovde se i ne prevodi: ${code("charge")} traži potvrdu koje još nema.` });
      return f;
    },
    draw(f, input) {
      const { outcomes } = run(input, "tokens"), e = f.e;
      const m = [...box("k", K3, "klijent", { lines: [e ? e.who : "sajt, telefon"], state: e?.step === "reserve" ? "active" : "idle" }), ...subsystems(D3, f.st, e)];
      const T = { reserve: [D3.stock, "Reservation", e?.ok ? "active" : null], charge: [D3.card, e?.ok ? "Paid" : "Reservation", e?.ok ? "active" : "compare"], release: [D3.stock, "Drop", "found"], send: [D3.shipping, "Paid", "found"] }[e?.step];
      if (T?.[2]) m.push(...box("tk", { x: T[0].x + 14, y: 140, w: 140, h: 54 }, T[1], { lines: [`komada: ${e.pieces}`], state: T[2] }), mark.link("tl", T[0].x + 84, e.step === "release" || e.step === "send" ? 138 : 99, T[0].x + 84, e.step === "release" || e.step === "send" ? 99 : 137, { arrow: true, state: T[2] }), mark.text("tt", 24, 170, "potvrda", { cls: "label", size: 14 }));
      if (f.wrong) m.push(...box("no", { x: 180, y: 140, w: 400, h: 60 }, "card.charge(500)", { lines: ["E0308: očekuje se Reservation, stigao je broj"], state: "compare" }));
      m.push(...list(input, outcomes, f.done, e ? e.i : -1, 246));
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: fasada",
    verdict: () => `<p>Klijenti sami otpadaju: jedan gubi robu, drugi novac, a oba prolaze kroz test uspešne porudžbine. Fasada i potvrde su obe tačne. Ovde svi klijenti žele <b>isti</b> put od početka do kraja, pa je najbolje da taj put bude napisan jednom, i da ga ne pišu oni.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad klijenti zaista imaju različite puteve, na primer odvoji robu danas, a naplati kad kupac potvrdi. Fasada tada dobija po metodu za svaki, a potvrde to dozvoljavaju odmah.</li>
      <li><b>Mogu i zajedno:</b> fasada spolja, a potvrde između podsistema, da se ni pisac fasade ne prevari.</li>
      <li><b>Brzina nije merena.</b> Sva tri rade iste korake.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>klijenti sami</th><th>fasada</th><th>potvrde</th></tr></thead><tbody>
        <tr><td>treći klijent, uvoz iz fajla</td><td>ponovo sva tri koraka</td><td>jedan poziv</td><td>tri koraka, red čuva prevodilac</td></tr>
        <tr><td>nov korak, provera adrese</td><td>2 klijenta</td><td>samo <code>order</code></td><td>nova potvrda i svi klijenti</td></tr>
        <tr><td>odvoji danas, plati sutra</td><td>može</td><td>nova metoda</td><td>može, potvrda se sačuva</td></tr>
        <tr><td>drugi dobavljač dostave</td><td>2 klijenta, ako se promeni poziv</td><td>samo fasada</td><td>potpis <code>send</code> i klijenti</td></tr>
        <tr><td>javi kupcu zašto ne može</td><td>promena u oba klijenta</td><td>već u <code>OrderError</code></td><td><code>Option</code> postaje <code>Result</code></td></tr>
        <tr><td>klijent preskoči vraćanje robe</td><td>desilo se</td><td>nema gde</td><td>radi <code>Drop</code></td></tr></tbody></table>`],
      ["Kako to izgleda u standardnoj biblioteci", `
        <p><code>std::fs::read_to_string(path)</code> je fasada od jednog reda: otvori fajl, proceni veličinu, napravi <code>String</code>, pročita sve, proveri da li je UTF-8 i zatvori. Sve te korake možeš i sam, preko <code>File</code> i <code>Read</code>, i tako se radi kad je fajl prevelik da stane u memoriju.</p>
        <p>To pokazuje i dobru osobinu fasade: podsistem ispod nje je i dalje dostupan onome kome treba više. U našem primeru to <i>nije</i> slučaj, i to namerno, jer bi svako zaobilaženje moglo da izgubi novac.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Slobodna funkcija</b> <code>order(&amp;mut Stock, &amp;mut Card, &amp;mut Shipping, u32)</code>. Isto znanje na jednom mestu, i često sasvim dovoljno. Ali podsistemi ostaju kod klijenta, pa može i da je zaobiđe.</li>
        <li><b>Povraćaj posle neuspelog slanja.</b> Da i dostava može da odbije, fasada bi vraćala i novac. Na više servera, gde i samo vraćanje može da padne, to je poseban postupak poznat kao <i>saga</i>.</li>
        <li><b>Trait za fasadu.</b> Uvodi se kad klijentu u testu treba lažna prodavnica. Sam obrazac ga ne traži.</li></ul>`],
    ],
  };

  // ---------- figure za tab „Dublje“ ----------
  const S = { c1: { x: 24, y: 30, w: 130, h: 50 }, c2: { x: 24, y: 130, w: 130, h: 50 }, f: { x: 270, y: 70, w: 170, h: 70 }, a: { x: 570, y: 16, w: 166, h: 50 }, b: { x: 570, y: 82, w: 166, h: 50 }, c: { x: 570, y: 148, w: 166, h: 50 } };
  const structure = {
    label: "Uloge u obrascu Facade i veze među njima", height: 216,
    frames: () => [
      { on: ["a", "b", "c"], w: "", say: "<b>Podsistemi</b> rade posao. Za fasadu ne znaju i mogu da se koriste i testiraju bez nje." },
      { on: ["f"], w: "s", say: "<b>Facade</b> zna podsisteme, njihov red i šta se vraća kad nešto ne uspe. Sama ne računa ništa." },
      { on: ["c1", "c2", "f"], w: "k", say: "<b>Klijenti</b> znaju samo za fasadu. Nov podsistem ili drugačiji red njih se ne tiče." },
      { on: ["c2", "a"], w: "x", say: "Prečica pored fasade je odluka, a ne greška po sebi. Ako red koraka čuva novac, polja treba da budu privatna i prečice nema." },
    ],
    draw(f) {
      const st = (k) => (f.on.includes(k) ? (f.w === "x" ? "compare" : "active") : "idle"), g = (k) => (f.w === k ? "active" : "idle");
      const m = [...box("c1", S.c1, "sajt", { lines: ["klijent"], state: st("c1") }), ...box("c2", S.c2, "telefon", { lines: ["klijent"], state: st("c2") }), ...box("f", S.f, "Store", { lines: ["Facade: order()"], state: st("f") }),
        ...box("a", S.a, "Stock", { state: st("a") }), ...box("b", S.b, "Card", { state: st("b") }), ...box("c", S.c, "Shipping", { state: st("c") }),
        ...wire("k1", S.c1, S.f, { state: g("k") }), ...wire("k2", S.c2, S.f, { state: g("k") }), ...["a", "b", "c"].flatMap((k) => wire(`s${k}`, S.f, S[k], { state: g("s") }))];
      if (f.w === "x") m.push(mark.link("x1", 89, 182, 89, 208, { state: "compare" }), mark.link("x2", 89, 208, 748, 208, { state: "compare" }), mark.link("x3", 748, 208, 748, 41, { state: "compare" }), mark.link("x4", 748, 41, 739, 41, { arrow: true, state: "compare" }));
      return m;
    },
  };
  // Koji korak sme prvi: šta ostane pokvareno kad sledeći padne.
  const ORDERS = [
    { steps: ["reserve", "charge"], fail: "charge", left: "odvojena roba", fix: "release, kupac ne primeti", ok: true, say: "Roba pa novac. Ako padne drugi korak, ostane samo broj na lageru, i fasada ga vrati u istom trenutku." },
    { steps: ["charge", "reserve"], fail: "reserve", left: "skinut novac", fix: "povraćaj, kupac vidi i čeka", ok: false, say: "Novac pa roba. Isti broj koraka, ali ono što ostane je vidljivo kupcu i vraća se danima." },
    { steps: ["reserve", "send", "charge"], fail: "charge", left: "poslat paket", fix: "paket je otišao", ok: false, say: "Slanje pre naplate ne može ni da se vrati. Pravilo: korake poređaj od onoga što se najlakše poništava ka onome što se ne poništava." },
  ];
  const undo = {
    label: "Koji red koraka ostavlja najmanju štetu", height: 220,
    frames: () => ORDERS.map((o, i) => ({ i, say: o.say })),
    draw(f) {
      const o = ORDERS[f.i], n = o.steps.length, r = (i) => ({ x: 24 + i * 190, y: 40, w: 150, h: 54 }), m = [mark.text("t", 24, 26, "koraci", { cls: "label", size: 14 })];
      o.steps.forEach((s, i) => { m.push(...box(`s${i}`, r(i), s, { lines: [i === n - 1 ? "padne" : "uspe"], state: i === n - 1 ? "compare" : "seen" })); if (i) m.push(...wire(`w${i}`, r(i - 1), r(i), { state: "active" })); });
      m.push(mark.text("l", 24, 130, "ostaje iza toga", { cls: "label", size: 14 }), ...box("left", { x: 24, y: 144, w: 200, h: 54 }, o.left, { state: "active" }), ...box("fix", { x: 320, y: 144, w: 290, h: 54 }, o.fix, { state: o.ok ? "found" : "compare" }), ...wire("lf", { x: 24, y: 144, w: 200, h: 54 }, { x: 320, y: 144, w: 290, h: 54 }, { state: "active" }));
      return m;
    },
  };

  LC.start({
    title: "Facade", group: "Structural", home: "patterns/index.html", strict: true,
    summary: "Jedan jednostavan poziv ispred više podsistema, koji zna njihov red i šta se vraća kad nešto ne uspe.",
    input: {
      fields: [{ id: "free", label: "lager", size: 4 }, { id: "balance", label: "kartica (din)", size: 6 }, { id: "orders", label: "porudžbine", size: 34 }],
      presets: [
        { label: "Dve greške", values: { free: "5", balance: "4000", orders: "sajt 2, telefon 4, sajt 3" } },
        { label: "Sve prolazi", values: { free: "9", balance: "5000", orders: "sajt 2, telefon 3" } },
        { label: "Plaćeno bez robe", values: { free: "1", balance: "3000", orders: "telefon 2, telefon 1" } },
        { label: "Zadržana roba", values: { free: "4", balance: "1500", orders: "sajt 4, sajt 3" } },
      ],
      parse({ free, balance, orders }) {
        if (!/^\d{1,2}$/.test(free.trim())) throw new Error("Lager je ceo broj od 0 do 99.");
        if (!/^\d{1,5}$/.test(balance.trim())) throw new Error("Kartica je ceo broj od 0 do 99999.");
        const l = orders.split(",").map((s) => s.trim()).filter(Boolean).map((s) => {
          const m = /^(sajt|telefon)\s+([1-9])$/.exec(s);
          if (!m) throw new Error(`„${s}“: piši sajt ili telefon i broj komada od 1 do 9.`);
          return { who: m[1], pieces: Number(m[2]) };
        });
        if (!l.length || l.length > 4) throw new Error("Treba od jedne do četiri porudžbine.");
        return { free: Number(free), balance: Number(balance), orders: l };
      },
      random: (rnd) => ({ free: Math.floor(rnd() * 15), balance: Math.floor(rnd() * 20) * 500, orders: Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => ({ who: rnd() < 0.5 ? "sajt" : "telefon", pieces: 1 + Math.floor(rnd() * 6) })) }),
      // Ispravna rešenja: novac nestaje samo za poslato. Klijenti sami imaju svoja, pogrešna pravila.
      valid({ free, balance, orders }, answer, scene) {
        let goods = free, money = balance;
        for (const { who, pieces } of orders) {
          const enough = pieces <= goods, pays = pieces * PRICE <= money;
          if (scene.id === "sami") {
            if (pays && (enough || who === "telefon")) money -= pieces * PRICE;
            if (enough && (pays || who === "sajt")) goods -= pieces;
          } else if (enough && pays) { goods -= pieces; money -= pieces * PRICE; }
        }
        return answer === money;
      },
    },
    scenes: [task, callers, facade, tokens],
    compare,
    deep: {
      title: "Facade, dublje",
      figures: { "Struktura": structure, "Rešenje": undo },
      article: [
        ["Problem", `
          <p>Posao traži više delova sistema, i to određenim redom. Svaki deo ima svoj poziv, svoje greške i svoje uslove. Ko god taj posao pokrene, mora da zna sve to, iako ga zanima samo ishod.</p>
          <p>Što je takvih mesta više, to je više prepisa istog postupka. Prepisi se razlikuju baš tamo gde je najvažnije: šta se radi kad korak ne uspe.</p>`],
        ["Rešenje", `
          <p>Postupak se zapiše jednom, u metodi koja se zove po ishodu, a ne po koracima: <code>order</code>, a ne <code>reserve_and_charge</code>. Klijent dobija jedan poziv i jasan spisak razloga zašto nije uspelo.</p>
          <p>Pošto je ceo postupak na jednom mestu, o redu koraka može jednom i dobro da se razmisli. Na figuri su tri reda i ono što ostane iza svakog.</p>`],
        ["Analogija", `
          <p>Prijemni šalter u bolnici. Pacijent kaže šta mu je potrebno, a službenik zna da prvo ide uput, pa laboratorija, pa lekar, i šta se otkazuje kad termin propadne. Laboratorija postoji i bez šaltera, ali niko ne želi da svaki pacijent sam otkriva njen redosled.</p>`],
        ["Struktura", `
          <ul><li><b>Facade</b>: <code>Store</code>, drži podsisteme i nudi <code>order</code> i <code>status</code>.</li>
          <li><b>Subsystem</b>: <code>Stock</code>, <code>Card</code>, <code>Shipping</code>. Ne znaju jedan za drugi, ni za fasadu.</li>
          <li><b>Client</b>: <code>website</code> i <code>phone</code>.</li></ul>
          <p>Trait-a nema. Fasada ne menja jednu stvar drugom, nego smanjuje koliko toga mora da se zna.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Isti niz poziva se pojavljuje na dva mesta, a greška u redosledu ima cenu.</li>
          <li>Biblioteka je velika, a program koristi jedan njen uzak deo, uvek na isti način.</li>
          <li>Želiš da deo programa kasnije zameniš, pa unapred svodiš broj mesta koja ga dodiruju.</li></ul>
          <p>Ne primenjuje se kad bi svaka metoda samo prosledila poziv jednom podsistemu. Takva fasada ne nosi nikakvo znanje i samo udvaja nazive.</p>`],
        ["Kako se implementira", `
          <ol><li>Nađi niz poziva koji se ponavlja i zapiši šta klijent zapravo želi na kraju.</li>
          <li>Poređaj korake od lako poništivih ka neponištivim.</li>
          <li>Za svaki korak napiši šta treba vratiti ako padne <i>sledeći</i>, i to stavi u istu granu.</li>
          <li>Podsisteme učini privatnim poljima ili privatnim modulima. Za čitanje stanja napravi posebne metode.</li>
          <li>Vrati <code>Result</code> sa razlogom koji klijentu nešto znači, a ne sa greškom podsistema.</li>
          <li>Testiraj po jedan neuspeh za svaki korak, i posle svakog proveri stanje <b>svih</b> podsistema.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> <code>release</code> posle odbijene kartice piše na jednom mestu, i nijedan klijent ne mora da zna da postoji.</li>
          <li><b>Za:</b> zamena dobavljača dostave menja jednu metodu, a ne svakog prodavca.</li>
          <li><b>Protiv:</b> svaki poseban zahtev traži novu metodu. Posle desete, fasada je opet složena kao podsistemi.</li>
          <li><b>Protiv:</b> klijent zavisi od svega što fasada vuče. Program koji samo čita stanje lagera dobija i karticu i dostavu.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../adapter/index.html"><b>Adapter</b></a> pogađa oblik koji neko već očekuje. Fasada smišlja nov, jednostavniji, i obično stoji ispred više delova.</li>
          <li><a href="../mediator/index.html"><b>Mediator</b></a> takođe stoji u sredini, ali tamo delovi znaju za njega i razgovaraju preko njega. Ovde podsistemi za fasadu ne znaju.</li>
          <li><a href="../singleton/index.html"><b>Singleton</b></a> se često pominje uz fasadu jer je dovoljna jedna. U Rustu je dovoljno napraviti je jednom i prosleđivati pozajmicu.</li>
          <li><a href="../command/index.html"><b>Command</b></a> pomaže kad se koraci moraju zapisati da bi se kasnije poništili, a ne odmah u istoj funkciji.</li><li><a href="../../rust_patterns/public_api/index.html"><b>Re-export the public API</b></a>: jedan ulaz bez ijednog novog tipa: spisak <code>pub use</code> u korenu paketa.</li></ul>`],
        ["Više na refactoring.guru", `
          <p>Isti obrazac sa ilustracijama i primerima u drugim jezicima: <a href="https://refactoring.guru/design-patterns/facade" target="_blank" rel="noopener">Facade</a>.</p>`],
      ],
    },
  });
})();
