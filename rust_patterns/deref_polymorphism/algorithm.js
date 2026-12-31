// Composition instead of Deref inheritance: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 13, ...o });
  const METHOD = { uplati: "deposit", podigni: "withdraw", plati: "pay_bill" };
  const summary = (t) => `stanje: ${t.end}, odbijeno: ${t.refused}`;

  /** Svi zahtevi redom. `leak`: plaćanje računa gleda samo da li novca ima, a ne i minimum. */
  const trace = ({ start, floor, ops }, leak) => {
    let now = start, refused = 0;
    const steps = ops.map(({ kind, amount }) => {
      const before = now, free = leak && kind === "plati", spare = Math.max(0, before - floor);
      const ok = kind === "uplati" || amount <= (free ? before : spare);
      if (ok) now += kind === "uplati" ? amount : -amount; else refused++;
      return { kind, amount, before, after: now, ok, spare };
    });
    return { steps, end: now, refused };
  };
  const top = (input) => Math.max(...[false, true].flatMap((l) => [input.start, input.floor, ...trace(input, l).steps.map((s) => s.after)]));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Štedni račun je običan račun, osim u jednoj stvari", height: 320,
    lead: "Običan račun već postoji i radi. Štedni treba da ume sve isto, uz jedno pravilo više: na njemu uvek mora da ostane bar minimalni iznos.",
    article: [
      ["Šta se tačno traži", `
        <p>Na račun se novac uplaćuje (<code>uplati</code>), sa njega se podiže (<code>podigni</code>) i njime se plaćaju računi za struju i slično (<code>plati</code>). Plaćanje je podizanje novca koje se još i broji. Kod štednog računa <b>svaki</b> zahtev posle kog bi ostalo manje od minimuma mora da se odbije, i tada se stanje ne menja.</p>`],
      ["Šta već postoji", `
        <p>Tip <code>Account</code> sa tri operacije i dve metode za čitanje. U njemu je <code>pay_bill</code> napisan preko <code>withdraw</code>, što je razumno: plaćanje jeste podizanje. Nove funkcije nad računom se stalno dodaju, i ne mora svako ko ih piše da zna da postoji i štedni račun.</p>`],
      ["Šta je ovde zaista teško", `
        <p>Ne samo pravilo, ono je jedno poređenje. Teško je obezbediti da ga <b>nijedan</b> put do novca ne zaobiđe, i onaj koji još nije napisan. „Skoro sve isto, uz jedan izuzetak“ u drugim jezicima rešava nasleđivanje. Rust ga nema, pa se prvo traži nešto što na njega liči.</p>`],
    ],
    frames(input) {
      const good = trace(input, false), bad = trace(input, true), under = bad.steps.filter((s) => s.after < input.floor).length;
      const f = [{ n: 0, t: good, title: "stanje posle svakog zahteva", say: `Početno stanje je ${code(input.start)}, a minimum ${code(input.floor)}. Donji deo stuba je novac koji ne sme da se dira, gornji je slobodan.` }];
      good.steps.forEach((s, i) => f.push({ n: i + 1, t: good, title: "stanje posle svakog zahteva", say: s.kind === "uplati" ? `${code(`uplati ${s.amount}`)}: uplata je uvek dozvoljena. Stanje je ${code(s.after)}.`
        : s.ok ? `${code(`${s.kind} ${s.amount}`)}: slobodno je ${code(s.spare)}, pa zahtev prolazi. Ostaje ${code(s.after)}.`
          : `${code(`${s.kind} ${s.amount}`)}: slobodno je samo ${code(s.spare)}. Zahtev se <b>odbija</b>${s.amount <= s.before ? ", iako novca na računu ima dovoljno" : ""}. Stanje ostaje ${code(s.after)}.` }));
      f.push({ n: input.ops.length, t: bad, title: "ako plaćanje ne zna za minimum", say: under ? `Isti zahtevi, ali pravilo važi samo za ${code("podigni")}, a ${code("plati")} ga ne zna. Stubova ispod minimuma: ${code(under)}. Nijedan zahtev nije prijavio da nešto nije u redu.` : `Ovako bi bilo kad ${code("plati")} ne bi znalo za minimum. Na ovim zahtevima ispod minimuma se ne pada, pa se propust ne vidi.` });
      f.push({ n: input.ops.length, t: good, title: "ispravno", answer: summary(good), say: `Ispravan ishod: ${code(summary(good))}. Pitanje je kako ponovo iskoristiti običan račun, a da pravilo važi na <b>svakom</b> putu do novca.` });
      return f;
    },
    draw(f, input) {
      const M = top(input), h = (v) => (v / M) * 200, m = [strong("t", 16, 26, f.title, { size: 15 })];
      for (let i = 0; i <= f.n; i++) {
        const s = f.t.steps[i - 1], v = s ? s.after : input.start, low = Math.min(v, input.floor), x = 20 + i * 106, broken = v < input.floor;
        if (low) m.push(mark.cell(`a${i}`, x, 280 - h(low), 72, h(low), "", { state: broken ? "compare" : "seen" }));
        if (v > low) m.push(mark.cell(`b${i}`, x, 280 - h(v), 72, h(v - low), "", { state: i === f.n ? "active" : "found" }));
        m.push(strong(`n${i}`, x + 36, 272 - h(v), v, { size: 16, anchor: "middle" }), mark.text(`x${i}`, x + 36, 298, s ? `${s.kind} ${s.amount}` : "početak", { size: 13, anchor: "middle" }));
        if (s && !s.ok) m.push(mark.text(`o${i}`, x + 36, 314, "odbijeno", { size: 12, anchor: "middle" }));
      }
      return m;
    },
  };

  // ---------- zajednički crtež za rešenja ----------
  const CALL = { x: 8, y: 40, w: 152, h: 50 }, ROW = [58, 106, 154];
  /** Dole stanje i minimum kao traka, pa zahtevi sa ishodom. */
  const ground = (f, input) => {
    const M = top(input), w = (v) => (v / M) * 440, under = f.now < input.floor, at = 8 + w(input.floor);
    const m = [mark.cell("bg", 8, 240, 440, 24, "", { state: "idle" }), mark.link("fl", at, 222, at, 237, { arrow: true, state: under ? "compare" : "idle" }), mark.text("ft", at > 340 ? at - 8 : at + 8, 230, `minimum ${input.floor}`, { size: 13, anchor: at > 340 ? "end" : "start" }),
      strong("now", 470, 258, `stanje: ${f.now}`, { size: 16 }), strong("ref", 620, 258, `odbijeno: ${f.refused}`, { size: 14 })];
    if (f.now) m.push(mark.cell("bar", 8, 240, w(f.now), 24, "", { state: under ? "compare" : "found" }));
    input.ops.forEach((o, i) => {
      const r = f.res[i];
      m.push(mark.cell(`z${i}`, 8 + i * 125, 286, 118, 34, `${o.kind} ${o.amount}`, { size: 13, sub: r == null ? "" : r.ok ? `stanje ${r.after}` : "odbijeno", state: r ? (r.after < input.floor ? "compare" : "seen") : i === f.cur ? "active" : "idle" }));
    });
    m.push(...box("call", CALL, f.who, { lines: [f.s ? `.${METHOD[f.s.kind]}(${f.s.amount})` : "čeka zahtev"], state: f.s ? "active" : "idle" }));
    return m;
  };
  /** Tok: za svaki zahtev jedan ili dva kadra; prvi put se put objasni, posle skraćeno. */
  const flow = (input, leak, who, side, intro, end) => {
    const t = trace(input, leak), known = new Set(), res = [];
    let now = input.start, refused = 0;
    const f = [{ who, now, refused, res: [], ...intro }];
    t.steps.forEach((s, cur) => {
      const b = { who, cur, s, hop: 1 }, first = !known.has(s.kind), [h1, say1, h2] = side[s.kind];
      known.add(s.kind);
      if (first) f.push({ ...b, now, refused, res: [...res], hl: h1, say: `${code(`${s.kind} ${s.amount}`)}: ${say1}` });
      res.push({ ok: s.ok, after: s.after });
      now = s.after;
      if (!s.ok) refused++;
      f.push({ ...b, hop: 2, now, refused, res: [...res], hl: h2, say: side.result(s, first, input) });
    });
    f.push({ who, now, refused, res, answer: summary(t), ...end(t, trace(input, false)) });
    return f;
  };
  const plain = (s, first) => {
    const name = first ? "" : `${code(`${s.kind} ${s.amount}`)}: `;
    if (s.kind === "uplati") return `${name}Uplata nema posebno pravilo. Stanje je ${code(s.after)}.`;
    return s.ok ? `${name}Slobodno je ${code(s.spare)}, traži se ${code(s.amount)}. Prolazi, i stanje je ${code(s.after)}.` : `${name}Slobodno je ${code(s.spare)}, a traži se ${code(s.amount)}. Odbijeno, stanje ostaje ${code(s.after)}.`;
  };

  // ---------- 1. Deref ----------
  const BASE = "let paid = self.withdraw(amount);";
  const deref = {
    id: "deref", tab: "1. Deref", name: "Deref kao nasleđivanje", file: "by_deref", title: "Metode se pozajme, pravilo se ne prenese", height: 345,
    lead: "Savings drži Account i kroz Deref pokazuje na njega. Sve metode običnog računa rade odmah, bez ijednog reda. Zatim se withdraw napiše ponovo, sa pravilom.",
    pro: "Nijedna metoda se ne prosleđuje ručno", con: "Metoda osnovnog tipa nikad ne pozove tvoju, pa se pravilo zaobiđe bez greške i upozorenja",
    article: [
      ["Zašto izgleda kao nasleđivanje", `
        <p>Kad tip nema traženu metodu, tačka proba i ono na šta on pokazuje kroz <code>Deref</code>. Zato <code>savings.deposit(10)</code> radi, iako je <code>Savings</code> nema. Sopstveni <code>withdraw</code> ima prednost, jer se prvo gleda sam tip. Iz ugla pozivaoca to izgleda kao podklasa sa zamenjenom metodom.</p>`],
      ["Gde tačno pukne", `
        <p><code>pay_bill</code> postoji samo u <code>Account</code>. Kad se pozove, njegov <code>self</code> je <code>&amp;mut Account</code>, i red <code>self.withdraw(amount)</code> znači <code>Account::withdraw</code>. To je određeno pri prevođenju, dok se <code>Account</code> prevodio sam za sebe. <code>Savings</code> u tom trenutku nije ni postojao.</p>
        <p>Tako dobijaš metodu koja je <b>sakrivena</b>, a ne zamenjena: zavisi od toga odakle se zove. Uz to, svaki zahtev posle toga računa od stanja koje nije smelo da postoji, pa se odbija i ono što je trebalo da prođe.</p>`],
      ["Još jedan put oko pravila", `
        <p>Funkcija koja prima <code>&amp;mut Account</code> primiće i <code>&amp;mut savings</code>, jer ga prevodilac sam pretvori. Unutra je to običan račun. Test <code>coercion_forgets_the_rule</code> tako skine 80 sa računa na kome je minimum 50, od 100 ostavi 20, i dobije <code>true</code>.</p>`],
      ["Popravka koja se prva nametne", `
        <p>Napisati i <code>pay_bill</code> u <code>Savings</code>. Za danas je dovoljno. Ali sledeću metodu u <code>Account</code> dodaje neko ko ne gleda ovaj fajl, i ona je istog trena dostupna i na štednom računu. Spisak onoga što treba zameniti ne postoji, a prevodilac ne može da ga napravi.</p>`],
      ["Šta se ne nasledi", `
        <p>Trait. Ako <code>Account</code> ima <code>Report</code>, <code>Savings</code> ga <b>nema</b>, pa ne prolazi gde piše <code>T: Report</code> ni u <code>Vec&lt;Box&lt;dyn Report&gt;&gt;</code>. To je obično trenutak kad se primeti da ovo nije nasleđivanje. Šta radi, a šta ne, nacrtano je u tabu „Dublje“.</p>`],
    ],
    frames: (input) => flow(input, true, "savings", {
      uplati: [["Op::Deposit(amount) => savings.deposit(amount)", "fn deref_mut(&mut self)"], `${code("Savings")} nema ${code("deposit")}. Prevodilac ubaci ${code("deref_mut")} i nađe je u ${code("Account")}.`, ["self.balance += amount;"]],
      podigni: [["Op::Withdraw(amount) => savings.withdraw(amount)", "let spare = self.balance()"], `${code("Savings")} ima svoj ${code("withdraw")}, i on se nađe prvi. Proverava minimum.`, ["amount <= spare && self.account.withdraw(amount)"]],
      plati: [["Op::PayBill(amount) => savings.pay_bill(amount)", "pub fn pay_bill(&mut self, amount: u32)"], `${code("pay_bill")} postoji samo u ${code("Account")}, pa poziv ide kroz ${code("Deref")}. Od ovog trenutka ${code("self")} je običan račun.`, [BASE]],
      result(s, first, { floor }) {
        if (s.kind !== "plati") return plain(s, first);
        const name = first ? "" : `${code(`plati ${s.amount}`)}: `;
        if (!s.ok) return `${name}Ni običan račun nema ${code(s.amount)}, pa je odbijeno. Ali ne zbog minimuma: za njega se ovde ne zna.`;
        return s.after < floor ? `${name}${code("self.withdraw")} je ${code("Account::withdraw")}. ${code("Savings::withdraw")} nije ni pozvan. Stanje je ${code(s.after)}, <b>ispod minimuma</b> ${code(floor)}, a odgovor je ${code("true")}.` : `${name}Pozvan je ${code("Account::withdraw")}, bez provere minimuma. Ovaj put stanje, ${code(s.after)}, nije palo ispod njega, pa se propust ne vidi.`;
      },
    }, { hl: ["impl Deref for Savings {"], say: `Levo je poziv, u sredini ${code("Savings")}, desno ${code("Account")} na koji pokazuje. Put kroz ${code("deref")} je otvoren za svaku metodu.` }, (t, good) => ({
      hl: [BASE], say: summary(t) === summary(good) && t.steps.every((s, i) => s.ok === good.steps[i].ok) ? `Ishod je ispravan, ${code(summary(t))}, ali samo zato što nijedno plaćanje nije prešlo granicu. Probaj prvi primer.` : `Na kraju ${code(summary(t))}, a ispravno je ${code(summary(good))}. Nijedan red nije pogrešan sam za sebe: pogrešno je očekivanje da će ${code("Account")} pozvati ${code("Savings")}.`,
    })),
    draw(f, input) {
      const m = ground(f, input), k = f.s?.kind, on = f.hop, pay = k === "plati", late = on === 2, broken = late && pay;
      m.push(mark.cell("S", 210, 34, 206, 166, "", { state: k ? "active" : "idle" }), strong("St", 222, 50, "Savings"), mark.cell("A", 480, 34, 272, 166, "", { state: late || (k && k !== "podigni") ? "active" : "idle" }), strong("At", 492, 50, "Account"),
        mark.cell("sd", 222, ROW[0], 182, 30, "deref → Account", { size: 13, state: k && k !== "podigni" ? "active" : "idle" }), mark.cell("sw", 222, ROW[1], 182, 30, "withdraw + pravilo", { size: 13, state: k === "podigni" ? "active" : pay ? "dim" : "idle" }),
        ...["deposit", "withdraw", "pay_bill"].map((t, i) => mark.cell(`a${i}`, 492, ROW[i], 248, 30, i === 2 ? "pay_bill: self.withdraw" : t, { size: 13, state: (i === 0 && k === "uplati") || (i === 2 && pay) ? "active" : i === 1 && late && k !== "uplati" ? (broken ? "compare" : "active") : "idle" })));
      if (pay) m.push(mark.text("sk", 222, 174, "withdraw preskočen", { size: 13 }));
      if (k === "podigni") m.push(mark.link("c", 163, 70, 219, 119, { arrow: true, state: "active" }));
      else if (k) m.push(mark.link("c", 163, 66, 219, 72, { arrow: true, state: "active" }), mark.link("d", 406, 73, 489, pay ? 167 : 73, { arrow: true, state: "active" }));
      if (late && k === "podigni") m.push(mark.link("w", 406, 121, 489, 121, { arrow: true, state: "active" }));
      if (broken) m.push(mark.link("u", 616, 153, 616, 139, { arrow: true, state: "compare" }));
      return m;
    },
  };

  // ---------- 2. kompozicija ----------
  const composition = {
    id: "kompozicija", tab: "2. Kompozicija", name: "Kompozicija sa prosleđivanjem", file: "by_composition", title: "Običan račun je unutra i spolja se ne vidi", height: 345, best: true,
    lead: "Savings opet drži Account, ali kao privatno polje. Spolja postoji samo ono što je izričito napisano, i svaka metoda sama odluči da li važi pravilo.",
    pro: "Nijedna metoda osnovnog tipa ne postane dostupna dok neko ne odluči kako se ponaša", con: "Svaka metoda se prosleđuje rukom, i nema zajedničke funkcije za obe vrste računa",
    article: [
      ["Ideja", `
        <p>Štedni račun <b>ima</b> običan račun, a nije jedan od njih. Ko drži <code>Savings</code> ne može da dođe do <code>Account</code>, pa ne može ni da ga zamoli da nešto uradi mimo pravila. Jedini put do novca vodi kroz metode koje su napisane ovde.</p>`],
      ["Zašto pravilo ne može da se zaobiđe", `
        <p>Polje <code>account</code> je privatno, i nijedna metoda ga ne izdaje napolje za izmenu. Novac smanjuju samo <code>withdraw</code> i <code>pay_bill</code>, i obe prvo pitaju <code>allows</code>. Za proveru je dovoljno pročitati jedan <code>impl</code>. Test <code>only_pay_bill_breaks_the_rule</code> pušta svih 1.728 nizova od tri zahteva: stanje nikad ne padne ispod minimuma, a <code>Deref</code> se razlikuje samo kad u nizu ima plaćanja.</p>`],
      ["Prosleđivanje je odluka, a ne višak", `
        <p><code>deposit</code> i <code>balance</code> su po jedan red koji samo prosledi poziv. Deluje kao prepisivanje, ali svaki taj red kaže: pogledano je, i ovde pravilo ne važi. Metoda koju niko nije pogledao ne postoji. Zato <code>savings.bills()</code> ne prolazi: <code>E0599</code>. Kod <code>Deref</code>-a prolazi, a da niko nije odlučio da treba.</p>`],
      ["Detalji u Rustu", `
        <ul><li><b><code>&amp;&amp;</code> redosled.</b> <code>self.allows(amount) &amp;&amp; self.account.pay_bill(amount)</code>: desna strana se ne izvrši kad leva kaže ne, pa odbijen zahtev ne dira ništa.</li>
        <li><b><code>saturating_sub</code>.</b> Ako je račun otvoren sa manje od minimuma, obično oduzimanje bi prešlo ispod nule. Ovde je slobodan iznos tada 0.</li>
        <li><b>Samo čitanje sme napolje.</b> Ako treba mnogo metoda za čitanje, <code>pub fn account(&amp;self) -&gt; &amp;Account</code> ih daje sve odjednom. Pošto je pozajmica deljena, preko nje se stanje ne može promeniti.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Getter sa <code>&amp;mut Account</code>.</b> Vraća ceo problem iz prvog rešenja.</li>
        <li><b>Pravilo prepisano u svaku metodu.</b> Zato postoji <code>allows</code>: kad se pravilo promeni, menja se jedno mesto.</li>
        <li><b>Zaboravljen poziv <code>allows</code></b> u novoj metodi je i dalje moguć. Razlika je u tome što je pišeš ovde, pored ostalih koje ga imaju.</li></ul>`],
    ],
    frames: (input) => flow(input, false, "savings", {
      uplati: [["Op::Deposit(amount) => savings.deposit(amount)", "self.account.deposit(amount)"], `${code("Savings")} ima svoj ${code("deposit")}. Neko je odlučio da za uplatu pravilo ne važi, i napisao jedan red koji je prosledi.`, ["self.balance += amount;"]],
      podigni: [["Op::Withdraw(amount) => savings.withdraw(amount)", "fn allows(&self, amount: u32) -> bool {"], `${code("withdraw")} prvo pita ${code("allows")}. Tek ako ono kaže da, poziv ide unutrašnjem računu.`, ["self.allows(amount) && self.account.withdraw(amount)"]],
      plati: [["Op::PayBill(amount) => savings.pay_bill(amount)", "fn allows(&self, amount: u32) -> bool {"], `i ${code("pay_bill")} je napisan u ${code("Savings")}, pa prolazi kroz istu proveru. Do unutrašnjeg računa drugog puta nema.`, ["self.allows(amount) && self.account.pay_bill(amount)"]],
      result: plain,
    }, { hl: ["    account: Account,"], say: `${code("Account")} je sada nacrtan <b>unutar</b> štednog računa. Strelica poziva može da stigne samo do metoda na levoj ivici.` }, (t) => {
      const bad = trace(input, true);
      return { hl: ["fn allows(&self, amount: u32) -> bool {"], say: `Na kraju ${code(summary(t))}, i stanje ni u jednom trenutku nije palo ispod minimuma.${bad.end !== t.end ? ` ${code("Deref")} je na istim zahtevima završio na ${code(bad.end)}.` : ""}` };
    }),
    draw(f, input) {
      const m = ground(f, input), i = f.s ? Object.keys(METHOD).indexOf(f.s.kind) : -1, late = f.hop === 2, through = late && f.s.ok, y = i < 0 ? 0 : ROW[i] + 15;
      m.push(mark.cell("S", 210, 34, 542, 166, "", { state: i >= 0 ? "active" : "idle" }), strong("St", 222, 50, "Savings"), mark.cell("A", 568, 38, 176, 154, "", { state: through ? "active" : "idle" }), strong("At", 580, 52, "account: Account", { size: 12 }));
      Object.values(METHOD).forEach((t, k) => m.push(mark.cell(`s${k}`, 222, ROW[k], 190, 30, t, { size: 13, state: k === i ? "active" : "idle" }), mark.cell(`a${k}`, 580, ROW[k], 152, 30, t, { size: 13, state: k === i && through ? "active" : "idle" })));
      m.push(mark.cell("al", 440, ROW[1], 100, 78, "allows", { size: 14, state: i > 0 ? (late && !f.s.ok ? "compare" : late ? "found" : "active") : "idle" }));
      if (i < 0) return m;
      m.push(mark.link("c", 163, 66, 219, y, { arrow: true, state: "active" }));
      if (i > 0) m.push(mark.link("q", 414, y, 437, y, { arrow: true, state: "active" }));
      if (through) m.push(mark.link("w", i ? 542 : 414, y, 577, y, { arrow: true, state: "active" }));
      return m;
    },
  };

  // ---------- 3. trait ----------
  const trait = {
    id: "trait", tab: "3. Trait", name: "Zajednički trait", file: "by_trait", title: "Zajedničko telo koje zove stvarni tip", height: 345,
    lead: "Ono što računi dele se piše u traitu. pay_bill tamo ima telo, a self.withdraw u njemu znači withdraw onog tipa nad kojim je pozvan. To je zamena za nadjačavanje.",
    pro: "pay_bill je napisan jednom i poštuje pravilo svakog tipa; funkcije primaju bilo koji račun", con: "Tip i dalje sam piše ostale metode, a pomoćni koraci kao count_bill postaju javni",
    article: [
      ["Ideja", `
        <p>Metoda sa telom u traitu nije vezana ni za jedan tip. <code>self</code> je u njoj <code>Self</code>, tip koji je trait implementirao. Za <code>Savings</code> se zato <code>self.withdraw</code> prevodi kao <code>Savings::withdraw</code>, sa pravilom. Baš ono što se od <code>Deref</code>-a pogrešno očekivalo.</p>`],
      ["Zašto je ovo drugačije od Deref", `
        <p>Kod <code>Deref</code>-a je telo <code>pay_bill</code> prevedeno za <code>Account</code> i radi sa njim. Kod traita je telo <b>šablon</b>: svaki tip dobije svoju verziju. Kroz <code>dyn Ledger</code> važi isto, samo se stvarna metoda nađe pri pozivu. Test <code>trait_objects_use_the_real_type</code> to proverava na spisku sa obe vrste računa.</p>`],
      ["Šta se i dalje piše", `
        <p>Trait ne vidi polja, pa <code>balance</code>, <code>deposit</code>, <code>withdraw</code> i <code>count_bill</code> svaki tip mora sam da napiše. <code>Savings</code> ih tri samo prosledi unutrašnjem računu: kompozicija je i ovde unutra. Trait je dodatak na drugo rešenje, a ne druga mogućnost umesto njega.</p>`],
      ["Kada baš ovo", `
        <ul><li>Postoji, ili će sigurno postojati, kod koji radi sa <b>bilo kojim</b> računom.</li>
        <li>Ima više metoda kao <code>pay_bill</code>, koje se cele mogu napisati preko nekoliko osnovnih.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Pomoćni koraci postaju javni.</b> <code>count_bill</code> je ovde metoda traita, pa je može pozvati svako ko vidi trait. Kod kompozicije je to ostalo unutra.</li>
        <li><b>Trait mora da se uveze.</b> Bez <code>use …::Ledger</code> metode se ne vide, i poruka greške to kaže.</li>
        <li><b>Tip sme da zameni i <code>pay_bill</code>.</b> Metoda sa telom je predlog, a ne zabrana. Ako ne sme da se menja, izdvoji je u običnu funkciju koja prima <code>&amp;mut impl Ledger</code>.</li></ul>`],
    ],
    frames: (input) => flow(input, false, "ledger", {
      uplati: [["Op::Deposit(amount) => ledger.deposit(amount)", "self.account.deposit(amount)"], `${code("deposit")} u traitu nema telo, pa se zove ono iz ${code("impl Ledger for Savings")}.`, ["self.balance += amount;"]],
      podigni: [["Op::Withdraw(amount) => ledger.withdraw(amount)", "let spare = self.balance()"], `zove se ${code("withdraw")} iz ${code("impl")} bloka za ${code("Savings")}, sa proverom minimuma.`, ["amount <= spare && self.account.withdraw(amount)"]],
      plati: [["Op::PayBill(amount) => ledger.pay_bill(amount)", "fn pay_bill(&mut self, amount: u32) -> bool {"], `${code("Savings")} nema svoj ${code("pay_bill")}, pa važi telo iz traita. Ali ${code("self")} u njemu je i dalje ${code("Savings")}.`, ["let paid = self.withdraw(amount);", "amount <= spare && self.account.withdraw(amount)"]],
      result: (s, first) => (s.kind === "plati" && first ? `${code("self.withdraw")} silazi u ${code("Savings::withdraw")}. Slobodno je ${code(s.spare)}, traži se ${code(s.amount)}: ${s.ok ? `prolazi, i stanje je ${code(s.after)}.` : `<b>odbijeno</b>, stanje ostaje ${code(s.after)}.`}` : plain(s, first)),
    }, { hl: ["pub trait Ledger {"], say: `Gore je trait sa jednom gotovom metodom. Dole je ono što ${code("Savings")} mora da napiše sam, a desno običan račun koji drži u sebi.` }, (t) => ({ hl: ["impl Ledger for Savings {"], say: `Isti ishod kao kompozicija: ${code(summary(t))}. Razlika je što ${code("apply")} prima <b>bilo koji</b> račun, i što ${code("pay_bill")} postoji samo na jednom mestu.` })),
    draw(f, input) {
      const m = ground(f, input), k = f.s?.kind, late = f.hop === 2, pay = k === "plati", wOn = k === "podigni" || (pay && late), through = late && f.s.ok, bad = late && k && !f.s.ok;
      m.push(mark.cell("T", 210, 30, 542, 58, "", { state: pay ? "active" : "idle" }), strong("Tt", 222, 46, "trait Ledger"), mark.cell("tp", 400, 42, 280, 34, "pay_bill: self.withdraw", { size: 13, state: pay ? "active" : "idle" }),
        mark.cell("S", 210, 108, 330, 94, "", { state: k ? "active" : "idle" }), strong("St", 222, 124, "impl za Savings"), mark.cell("sw", 222, 130, 306, 28, "withdraw + pravilo", { size: 13, state: wOn ? (bad ? "compare" : "active") : "idle" }), mark.cell("sd", 222, 164, 306, 28, "deposit", { size: 13, state: k === "uplati" ? "active" : "idle" }),
        ...box("A", { x: 596, y: 120, w: 156, h: 76 }, "Account", { lines: ["običan račun"], state: through ? "active" : "idle" }));
      if (pay) m.push(mark.link("c", 163, 64, 397, 60, { arrow: true, state: "active" }));
      else if (k) m.push(mark.link("c", 163, 70, 219, k === "podigni" ? 142 : 176, { arrow: true, state: "active" }));
      if (pay && late) m.push(mark.link("u", 470, 78, 470, 127, { arrow: true, state: "active" }));
      if (through) m.push(mark.link("w", 530, k === "uplati" ? 178 : 144, 593, k === "uplati" ? 178 : 144, { arrow: true, state: "active" }));
      return m;
    },
  };

  const compare = {
    verdictTitle: "Izabrano: kompozicija sa prosleđivanjem",
    verdict: () => `<p>Traži se jedan tip koji skoro sve radi kao drugi, i jedno pravilo koje ne sme da se zaobiđe. Kompozicija to daje bez ičega novog: privatno polje, četiri metode i jedna provera. Trait je jednako tačan, ali donosi još jedno ime i javne pomoćne korake, što se isplati tek kad postoji kod koji prima bilo koji račun.</p>
      <ul><li><b>Gde izabrano gubi:</b> u prepisivanju. Kad osnovni tip ima trideset metoda, a pravilo dira dve, prosleđuje se njih dvadeset osam. Tada pomaže pozajmica samo za čitanje, <code>account(&amp;self) -&gt; &amp;Account</code>, pa se rukom pišu samo metode koje menjaju stanje.</li>
      <li><b>I gde još:</b> kad treba spisak u kome su obe vrste računa, ili funkcija za obe. To kompozicija sama ne ume; dodaje se trait iz trećeg rešenja, ili <code>enum</code> sa obe vrste.</li>
      <li><b><code>Deref</code> nije loš sam po sebi.</b> Loš je kad tip ima <i>svoja pravila</i> nad onim na šta pokazuje. Kada jeste pravi izbor, nacrtano je u tabu „Dublje“.</li>
      <li><b>Brzina nije merena.</b> Sva tri rešenja zovu obične funkcije nad istim podacima, a o izboru odlučuje ispravnost.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>Deref</th><th>kompozicija</th><th>trait</th></tr></thead><tbody>
        <tr><td><code>Account</code> dobija metodu <code>close</code>, koja isprazni račun</td><td>odmah radi i na štednom, mimo pravila</td><td>na štednom ne postoji dok se ne napiše</td><td>isto; u traitu bez tela traži je od svakog tipa, <code>E0046</code></td></tr>
        <tr><td>minimum se računa drugačije</td><td>menja se <code>withdraw</code>, a <code>pay_bill</code> i dalje ne zna</td><td>samo <code>allows</code></td><td>samo <code>withdraw</code></td></tr>
        <tr><td>funkcija koja prima <code>&amp;mut Account</code></td><td>prima i štedni, i zaboravi pravilo</td><td>ne prevodi se, <code>E0308</code></td><td>ne prevodi se; piše se <code>&amp;mut impl Ledger</code></td></tr>
        <tr><td>spisak svih računa banke</td><td>ne može, vrste su različite</td><td>treba <code>enum</code> ili trait</td><td><code>Vec&lt;Box&lt;dyn Ledger&gt;&gt;</code></td></tr>
        <tr><td>treća vrsta, dečji račun sa dnevnom granicom</td><td>ista rupa još jednom</td><td>četiri metode i provera iznova</td><td>četiri metode, <code>pay_bill</code> besplatno</td></tr>
        <tr><td>prikaži i broj plaćenih računa</td><td>već radi</td><td>jedan red koji prosledi <code>bills</code></td><td>nova metoda u traitu i u svakom tipu</td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <ul><li><b><code>BufReader</code></b> drži čitač u sebi, a <code>Deref</code> ka njemu <b>nema</b>. Daje <code>get_ref</code> i <code>get_mut</code>, uz napomenu da direktno čitanje iz unutrašnjeg čitača nije preporučljivo. Kad bi <code>Deref</code> postojao, to bi se dešavalo slučajno.</li>
        <li><b><code>HashSet</code></b> je po dokumentaciji <code>HashMap</code> čija je vrednost <code>()</code>. Ni on ne pokazuje na mapu, nego prosleđuje ono što za skup ima smisla.</li>
        <li><b><code>String</code>, <code>Vec&lt;T&gt;</code> i <code>PathBuf</code></b> imaju <code>Deref</code> ka <code>str</code>, <code>[T]</code> i <code>Path</code>. To nije nasleđivanje: cilj je pogled na isti sadržaj, a vlasnik nema pravilo koje bi pogled mogao da prekrši.</li>
        <li><b><code>Iterator</code></b> je treće rešenje u velikom: napišeš <code>next</code>, a ostale metode su gotove i zovu tvoj <code>next</code>.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>Deref</code> bez <code>DerefMut</code>.</b> Metode koje menjaju stanje tada ne prolaze, <code>E0596</code>, pa rupa iz prvog rešenja nestaje. Ostaje to što se ne vidi šta je čije, i što svaka buduća metoda za čitanje procuri. Običan <code>account()</code> daje isto, a piše se.</li>
        <li><b><code>enum Kind { Plain, Savings { floor } }</code></b> unutar jednog tipa <code>Account</code>. Za malo vrsta koje su sve poznate to je često najkraće rešenje. Izostavljeno je jer ovde <code>Account</code> treba da ostane kakav jeste.</li>
        <li><b>Pravilo kao polje.</b> <code>Account</code> dobije <code>floor: u32</code>, a za običan je nula. Za jedan broj je to najjednostavnije; prestaje da važi kod prvog pravila koje nije broj.</li>
        <li><b>Paketi koji pišu prosleđivanje,</b> na primer <code>delegate</code>. Nisu isprobani ovde.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const LOOK = [["Savings", "withdraw"], ["Account", "balance  deposit  withdraw  pay_bill"]];
  const lookup = {
    label: "Kako tačka traži metodu", height: 230,
    frames: () => [
      { call: "savings.withdraw(30)", at: 0, hit: 0, say: "Prvo se gleda sam tip. <code>Savings</code> ima <code>withdraw</code>, pretraga staje, i ona iz <code>Account</code> se i ne pogleda." },
      { call: "savings.pay_bill(40)", at: 0, say: "Za <code>pay_bill</code> se počinje isto, ali je <code>Savings</code> nema. Pre odustajanja se proba ono na šta tip pokazuje." },
      { call: "savings.pay_bill(40)", at: 1, hit: 1, say: "Kroz <code>Deref</code> se stiže do <code>Account</code>, i tu metoda postoji. Prevodilac poziv zapiše kao <code>Account::pay_bill(&amp;mut *savings, 40)</code>." },
      { call: "self.withdraw(40)", at: 1, hit: 1, inside: true, say: "Unutar <code>pay_bill</code> pretraga počinje iznova, ali od <code>Account</code>. Veza vodi samo u jednom smeru: do <code>Savings</code> se odavde ne može stići." },
    ],
    draw(f) {
      const m = [strong("c", 20, 36, f.call, { size: 16 }), label("l", 420, 36, f.inside ? "unutar Account::pay_bill" : "kod pozivaoca")];
      LOOK.forEach(([t, list], i) => {
        const y = 64 + i * 84, skip = f.inside && i === 0;
        m.push(mark.cell(`t${i}`, 20, y, 150, 50, t, { size: 15, state: i === f.at ? "active" : skip ? "dim" : i < f.at ? "seen" : "idle" }), mark.cell(`m${i}`, 230, y, 350, 50, list, { size: 13, state: f.hit === i ? "found" : skip ? "dim" : i === f.at ? "compare" : i < f.at ? "seen" : "idle" }), mark.link(`a${i}`, 172, y + 25, 227, y + 25, { arrow: true, state: i === f.at ? "active" : "idle" }));
        if (f.hit === i) m.push(strong(`h${i}`, 600, y + 30, "nađena", { size: 15 }));
        else if (i <= f.at && !skip) m.push(mark.text(`h${i}`, 600, y + 30, "nema je", { size: 15 }));
      });
      m.push(mark.link("d", 95, 116, 95, 145, { arrow: true, state: f.at === 1 && !f.inside ? "active" : "ghost" }), mark.text("dt", 108, 135, "deref", { size: 12 }));
      return m;
    },
  };
  const virtual = {
    label: "Isti poziv, sa nasleđivanjem i sa Deref", height: 260,
    frames: () => [
      { n: 0, say: "Levo je jezik sa nasleđivanjem, recimo Java. Desno je Rust sa <code>Deref</code>. Na oba mesta se zove <code>pay_bill</code>, koji je napisan samo u osnovnom tipu." },
      { n: 1, say: "Na oba mesta se stigne do istog tela. Dotle razlike nema, i zato <code>Deref</code> prođe prvi pregled." },
      { n: 2, say: "U telu piše poziv <code>withdraw</code>. Levo objekat zna da je štedni, pa se poziv <b>vrati</b> u izvedeni tip. Desno je <code>self</code> običan račun, i poziv ostaje gde jeste." },
      { n: 3, say: "Levo pravilo važi, desno ne. U Rustu se to vraćanje dobija samo kroz trait, i to onde gde je on izričito naveden." },
    ],
    draw(f) {
      const m = [];
      ["nasleđivanje", "Deref"].forEach((t, s) => {
        const x = 10 + s * 390, left = s === 0;
        const own = { x, y: 44, w: 160, h: 60 }, base = { x: x + 200, y: 44, w: 150, h: 60 }, low = { x: left ? x : x + 200, y: 150, w: left ? 160 : 150, h: 46 };
        m.push(label(`t${s}`, x, 26, t), ...box(`o${s}`, own, "Savings", { lines: ["pay_bill nema"], state: f.n === 0 ? "active" : "seen" }), ...box(`b${s}`, base, "Account", { lines: ["pay_bill ima"], state: f.n === 1 ? "active" : f.n > 1 ? "seen" : "idle" }));
        m.push(...wire(`w${s}`, own, base, { state: f.n ? "active" : "idle" }));
        if (f.n > 1) m.push(...box(`l${s}`, low, left ? "Savings.withdraw" : "Account withdraw", { size: 13, state: left ? "found" : "compare" }), ...wire(`v${s}`, base, low, { state: left ? "found" : "compare" }));
        if (f.n > 2) m.push(strong(`r${s}`, x + (left ? 0 : 200), 232, left ? "minimum važi" : "minimum zaobiđen", { size: 15 }));
      });
      return m;
    },
  };
  const USES = [["savings.line()", "radi", "tačka prolazi kroz Deref"], ["print(&savings)", "E0277", "traži se Report baš za Savings"], ["vec![&savings] kao &dyn Report", "E0277", "isti razlog"], ["print(&*savings)", "radi", "predat je &Account"], ["close(savings)", "E0308", "Deref daje pogled, ne vrednost"]];
  const traits = {
    label: "Account ima trait Report, a Savings samo Deref", height: 286,
    frames: () => [
      { on: 0, say: "Metoda iz traita, pozvana tačkom, radi. Tačka ide kroz <code>Deref</code>, i lako se zaključi da je trait nasleđen." },
      { on: 1, say: "Funkcija <code>fn print(item: &amp;impl Report)</code> ne prolazi. Uslov se proverava nad tipom koji je predat, a <code>Savings</code> nema <code>Report</code>." },
      { on: 2, say: "Isto važi za <code>&amp;dyn Report</code>. Spisak u kome su običan i štedni račun ovako ne može da nastane." },
      { on: 3, say: "Ručno <code>&amp;*</code> prolazi, jer sada predaješ <code>&amp;Account</code>. Ali funkcija onda dobija običan račun, bez minimuma." },
      { on: 4, say: "Ni funkcija koja uzima <code>Account</code> kao vrednost ne prima štedni. <code>Deref</code> ume samo da pozajmi ono na šta pokazuje." },
    ],
    draw(f) {
      const m = [label("h0", 12, 26, "poziv"), label("h1", 320, 26, "ishod"), label("h2", 440, 26, "zašto")];
      USES.forEach(([a, b, c], i) => {
        const y = 38 + i * 48, on = i === f.on;
        m.push(mark.cell(`a${i}`, 12, y, 286, 36, a, { size: 13, state: on ? "active" : i < f.on ? "seen" : "idle" }));
        if (i <= f.on) m.push(mark.cell(`b${i}`, 320, y, 98, 36, b, { size: 13, state: b === "radi" ? "found" : "compare" }), mark.cell(`c${i}`, 440, y, 308, 36, c, { size: 13, state: on ? "active" : "seen" }));
      });
      return m;
    },
  };
  const BASEM = ["balance", "deposit", "withdraw", "pay_bill", "close"];
  const leak = {
    label: "Account dobija close, koji isprazni račun", height: 270,
    frames: () => [
      { n: 4, say: "Levo su metode običnog računa. U sredini je ono što se može pozvati na štednom sa <code>Deref</code>, a desno isto to kod kompozicije. Za sada su spiskovi isti." },
      { n: 5, say: "Neko u <code>Account</code> doda <code>close</code>: podigne sve i zatvori. O štednom računu ne razmišlja, i ne mora." },
      { n: 5, d: true, say: "Sa <code>Deref</code> je <code>savings.close()</code> od tog trenutka ispravan poziv, i prazni račun ispod minimuma. Fajl sa <code>Savings</code> niko nije otvorio." },
      { n: 5, d: true, c: true, say: "Kod kompozicije <code>close</code> na štednom ne postoji: <code>E0599</code>. Ko ga zatreba, moraće da ga napiše i usput odluči šta je sa minimumom." },
    ],
    draw(f) {
      const m = [label("h0", 20, 28, "Account"), label("h1", 280, 28, "Savings sa Deref"), label("h2", 540, 28, "Savings sa kompozicijom")];
      BASEM.forEach((t, i) => {
        const y = 42 + i * 44, isNew = i === 4;
        if (i >= f.n) return;
        m.push(mark.cell(`a${i}`, 20, y, 180, 34, t, { size: 14, state: isNew ? "active" : "seen" }));
        if (!isNew || f.d) m.push(mark.cell(`d${i}`, 280, y, 180, 34, t, { size: 14, state: isNew ? "compare" : "seen" }), mark.link(`l${i}`, 202, y + 17, 277, y + 17, { arrow: true, state: isNew ? "compare" : "idle" }));
        if (!isNew || f.c) m.push(mark.cell(`c${i}`, 540, y, 180, 34, isNew ? "E0599" : t, { size: 14, state: isNew ? "found" : "seen" }));
      });
      return m;
    },
  };
  const GOOD = [["Box<T>, Rc<T>", "T", "ne", "da"], ["MutexGuard<T>", "T", "ne", "da"], ["String", "str", "ne", "da"], ["UserId(u64)", "u64", "da, vrstu broja", "ne"], ["Savings", "Account", "da, minimum", "ne"]];
  const right = {
    label: "Da li tip ima pravilo koje cilj ne zna", height: 286,
    frames: () => [
      { on: 0, say: "Pokazivač samo kaže <b>gde</b> je vrednost i ko je čuva. Nad samom vrednošću nema nikakvo pravilo, pa je nema šta prekršiti." },
      { on: 1, say: "Čuvar kaže <b>dokle</b> je vrednost pozajmljena. Dok on postoji, sa vrednošću sme sve." },
      { on: 2, say: "<code>String</code> je vlasnik teksta, a <code>str</code> pogled na isti tekst. Što važi za jedan, važi i za drugi." },
      { on: 3, say: "Newtype postoji baš da se broj korisnika ne bi ponašao kao običan broj. <code>Deref</code> ka <code>u64</code> tu razliku opet izbriše." },
      { on: 4, say: "Štedni račun ima pravilo za koje običan ne zna. Svaka metoda pozvana kroz <code>Deref</code> ga zaobilazi." },
    ],
    draw(f) {
      const m = [label("h0", 12, 26, "tip"), label("h1", 230, 26, "pokazuje na"), label("h2", 400, 26, "ima svoje pravilo"), label("h3", 640, 26, "Deref")];
      GOOD.forEach(([a, b, c, d], i) => {
        const y = 38 + i * 48, on = i === f.on;
        m.push(mark.cell(`a${i}`, 12, y, 190, 36, a, { size: 14, state: on ? "active" : i < f.on ? "seen" : "idle" }));
        if (i > f.on) return;
        m.push(mark.cell(`b${i}`, 230, y, 140, 36, b, { size: 14, state: on ? "active" : "seen" }), mark.cell(`c${i}`, 400, y, 210, 36, c, { size: 14, state: on ? "active" : "seen" }), mark.cell(`d${i}`, 640, y, 100, 36, d, { size: 14, state: d === "da" ? "found" : "compare" }));
      });
      return m;
    },
  };

  LC.start({
    title: "Composition instead of Deref inheritance", group: "Traits and dispatch", home: "rust_patterns/index.html", strict: true,
    summary: "Antiobrazac: Deref daje tuđe metode, ali one nikad ne zovu tvoje, pa se pravilo tiho zaobiđe. Zamena je privatno polje sa izričitim prosleđivanjem.",
    input: {
      fields: [{ id: "start", label: "stanje", size: 4 }, { id: "floor", label: "minimum", size: 4 }, { id: "ops", label: "zahtevi", size: 44 }],
      presets: [
        { label: "Plaćanje prođe ispod minimuma", values: { start: "100", floor: "50", ops: "podigni 30, plati 40, uplati 10, podigni 10" } },
        { label: "Bez plaćanja se ne vidi", values: { start: "100", floor: "50", ops: "podigni 30, podigni 40, uplati 60, podigni 80" } },
        { label: "Malo plaćanje takođe ćuti", values: { start: "500", floor: "100", ops: "plati 50, plati 60, uplati 20" } },
        { label: "Do poslednjeg dinara", values: { start: "80", floor: "60", ops: "plati 80, uplati 70, plati 10" } },
        { label: "Tačno do minimuma", values: { start: "90", floor: "40", ops: "plati 50, podigni 1, plati 1" } },
      ],
      parse({ start, floor, ops }) {
        for (const v of [start, floor]) if (!/^\s*\d{1,3}\s*$/.test(v)) throw new Error("Stanje i minimum su brojevi do 999.");
        if (Number(start) < Number(floor)) throw new Error("Početno stanje ne sme da bude manje od minimuma.");
        if (!Number(start)) throw new Error("Početno stanje mora da bude bar 1.");
        const all = ops.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const hit = /^(uplati|podigni|plati)\s+(\d{1,3})$/.exec(t);
          if (!hit || !Number(hit[2])) throw new Error(`„${t}“: piši uplati, podigni ili plati i iznos od 1 do 999, na primer „plati 40“.`);
          return { kind: hit[1], amount: Number(hit[2]) };
        });
        if (!all.length || all.length > 6) throw new Error("Za prikaz: od 1 do 6 zahteva.");
        return { start: Number(start), floor: Number(floor), ops: all };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), start = 1 + int(300);
        return { start, floor: int(start + 1), ops: Array.from({ length: 1 + int(6) }, () => ({ kind: Object.keys(METHOD)[int(3)], amount: 1 + int(150) })) };
      },
      // Kod Deref rešenja plaćanje zaista ne zna za minimum, pa se od njega to i traži.
      valid({ start, floor, ops }, answer, scene) {
        let now = start, refused = 0;
        for (const { kind, amount } of ops) {
          const least = scene.id === "deref" && kind === "plati" ? 0 : floor;
          if (kind === "uplati") now += amount;
          else if (now - amount >= least) now -= amount;
          else refused++;
        }
        return answer === `stanje: ${now}, odbijeno: ${refused}`;
      },
    },
    scenes: [task, deref, composition, trait],
    compare,
    deep: {
      title: "Composition instead of Deref inheritance, dublje",
      figures: { "Struktura": lookup, "Rešenje": virtual, "Trait se ne nasledi": traits, "Nova metoda u osnovnom tipu": leak, "Kad je Deref pravi izbor": right },
      article: [
        ["Problem", `
          <p>Novi tip treba da ume sve što i postojeći, uz jednu razliku. Prepisivanje metoda deluje kao posao koji bi jezik trebalo da uradi sam, a <code>Deref</code> izgleda kao da baš to nudi. Nudi nešto drugo: pozajmljuje pogled na unutrašnju vrednost, a ona o spoljnoj ne zna ništa.</p>`],
        ["Rešenje", `
          <p>Razdvoji dve stvari koje nasleđivanje spaja. <b>Ponovna upotreba koda</b> ide kroz privatno polje i prosleđivanje. <b>Zajednička upotreba</b>, kad neko hoće da radi sa bilo kojom vrstom, ide kroz trait. Najčešće treba samo prvo.</p>
          <p>Nadjačavanje, poziv koji se iz osnovnog koda vraća u izvedeni tip, u Rustu postoji samo u metodama traita.</p>`],
        ["Analogija", `
          <p>Novi radnik na šalteru ne zna da izda kredit, pa na svako takvo pitanje prebaci stranku kolegi iz druge kancelarije. Kolega radi po svojim pravilima, a ne po pravilima ovog šaltera, i ne zna odakle je stranka došla. Tako radi <code>Deref</code>. Kod kompozicije stranka ostaje na šalteru: radnik proveri uslov, ode kod kolege sa papirom i vrati se sa odgovorom.</p>`],
        ["Struktura", `
          <ul><li><b>Osnovni tip</b>, <code>Account</code>: ne zna ko ga koristi.</li>
          <li><b>Omotač</b>, <code>Savings</code>: drži ga u privatnom polju i ima svoje pravilo.</li>
          <li><b>Prosleđene metode</b>: one kod kojih pravilo ne važi, po jedan red.</li>
          <li><b>Čuvane metode</b>: prvo provera, pa prosleđivanje.</li>
          <li><b>Trait</b>, po potrebi: ono što dele sve vrste računa.</li></ul>
          <p>Figura prikazuje kako tačka bira metodu kad omotač ima <code>Deref</code>. Tačan postupak proba i <code>&amp;T</code> i <code>&amp;mut T</code> na svakom stepeniku; ovde je to izostavljeno.</p>`],
        ["Trait se ne nasledi", `
          <p>Pravilo je kratko: <code>Deref</code> utiče na <b>pozive tačkom</b> i na pretvaranje <code>&amp;Savings</code> u <code>&amp;Account</code> tamo gde se traži baš <code>&amp;Account</code>. Na pitanje „da li ovaj tip ima taj trait“ ne utiče. Kod uslova <code>T: Report</code> nema određenog tipa u koji bi se pretvaralo, pa se ništa ni ne pretvara.</p>
          <pre><code>error[E0277]: the trait bound \`Savings: Report\` is not satisfied
  help: the trait \`Report\` is implemented for \`Account\`</code></pre>
          <p>Svih pet redova sa figure je u <code>lib.rs</code>, kao primeri koji moraju ili ne smeju da se prevedu.</p>`],
        ["Nova metoda u osnovnom tipu", `
          <p>Kvar ne mora da postoji onog dana kad je <code>Deref</code> napisan. Dovoljno je da se osnovni tip kasnije proširi. Ako je on iz tuđeg paketa, to se desi pri običnom osvežavanju verzije.</p>
          <p>Važi i obrnuto: kad omotač ima metodu sa imenom koje cilj dobije kasnije, pozivi tačkom ćutke biraju onu iz omotača.</p>`],
        ["Kad je Deref pravi izbor", `
          <p>Dokumentacija kaže da <code>Deref</code> ima smisla kad se vrednost tipa providno ponaša kao vrednost cilja, kad je pretvaranje jeftino i kad korisnika neće iznenaditi. A odvraća od njega kad tip ima metode koje bi se mogle sudariti sa metodama cilja. <code>Savings</code> sa svojim <code>withdraw</code> je upravo taj slučaj.</p>
          <p>Zbog sudara pametni pokazivači svoje funkcije prave bez <code>self</code>: piše se <code>Rc::clone(&amp;x)</code> i <code>Rc::strong_count(&amp;x)</code>. Da je <code>strong_count</code> metoda, sakrila bi istoimenu metodu vrednosti na koju pokazivač pokazuje.</p>`],
        ["Newtype i Deref", `
          <p>Isto pitanje se postavlja kod <a href="../newtype/index.html">newtype</a> omotača. <code>struct UserId(u64)</code> sa <code>Deref</code> ka <code>u64</code> prolazi svuda gde se traži <code>&amp;u64</code>, pa zaštita zbog koje je napravljen ostaje samo delimično. A <code>struct Email(String)</code> sa <code>DerefMut</code> dozvoli <code>email.clear()</code>, i provera pri pravljenju više ne znači ništa.</p>
          <p>Ako omotač nema nikakvo pravilo, nego postoji samo da bi na tuđ tip mogao da se stavi trait, <code>Deref</code> je razuman: nema šta da se zaobiđe. Inače daj <code>as_str()</code>, <code>get()</code> ili <code>AsRef</code>, koji se vide na mestu poziva.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Novi tip je „isto to, ali“, i iza „ali“ stoji pravilo koje mora uvek da važi.</li>
          <li>U kodu postoji <code>impl Deref</code> na tipu koji nije pokazivač, čuvar ni vlasnik nekog pogleda.</li>
          <li>Postoje parovi metoda istog imena u omotaču i u cilju.</li></ul>`],
        ["Kako se primenjuje", `
          <ol><li>Obriši <code>impl Deref</code> i <code>impl DerefMut</code>. Prevodilac nabroji sve metode koje su se do sada koristile kroz njih.</li>
          <li>Za svaku odluči: prosledi je, ili je čuvaj pravilom. Čitanja su obično prva grupa.</li>
          <li>Pravilo izdvoji u jednu privatnu funkciju.</li>
          <li>Funkcije koje su primale <code>&amp;mut Account</code> a dobijale štedni sada se ne prevode. To su mesta gde je pravilo već bilo zaobiđeno; pogledaj ih posebno pažljivo.</li>
          <li>Tek ako ostane funkcija kojoj trebaju obe vrste, dodaj trait sa onoliko metoda koliko ona koristi.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> ko hoće da proveri pravilo, čita samo <code>impl Savings</code>.</li>
          <li><b>Za:</b> proširenje osnovnog tipa ne menja omotač.</li>
          <li><b>Protiv:</b> prosleđivanje je prepisivanje potpisa, i raste sa brojem metoda.</li>
          <li><b>Protiv:</b> dokumentacija i primeri osnovnog tipa ne važe za omotač, pa se pišu ponovo.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../newtype/index.html"><b>Newtype instead of primitive</b></a>: isti omotač oko prostog tipa, i ista zamka.</li>
          <li><a href="../raii_guard/index.html"><b>RAII guard instead of manual cleanup</b></a>: tip kome <code>Deref</code> zaista treba.</li>
          <li><a href="../../patterns/decorator/index.html"><b>Decorator</b></a> i <a href="../../patterns/proxy/index.html"><b>Proxy</b></a>: omotač koji ima isti trait kao ono što omotava.</li>
          <li><a href="../../patterns/template_method/index.html"><b>Template Method</b></a>: zajedničko telo koje zove korake stvarnog tipa, kao <code>pay_bill</code> u trećem rešenju.</li>
          <li><a href="../../concepts/impl-i-metode.html"><b>impl i metode</b></a>: osnove o metodama i <code>self</code>.</li><li><a href="../redacted_debug/index.html"><b>Redacted Debug for secrets</b></a>: omotač kome <code>Deref</code> ne treba, jer bi otkrio ono što krije.</li><li><a href="../operator_traits/index.html"><b>Operator traits only when obvious</b></a>: isto pravilo za <code>+</code>: operator ne sme da iznenadi.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/ops/trait.Deref.html#when-to-implement-deref-or-derefmut" target="_blank" rel="noopener">Deref: kada ga implementirati</a>, <a href="https://doc.rust-lang.org/reference/expressions/method-call-expr.html" target="_blank" rel="noopener">kako se traži metoda</a>, <a href="https://doc.rust-lang.org/reference/type-coercions.html#coercion-sites" target="_blank" rel="noopener">gde se tip sam pretvara</a>, savet <a href="https://rust-lang.github.io/api-guidelines/predictability.html#c-deref" target="_blank" rel="noopener">C-DEREF</a> i opis antiobrasca u knjizi <a href="https://rust-unofficial.github.io/patterns/anti_patterns/deref.html" target="_blank" rel="noopener">Rust Design Patterns</a>.</p>`],
      ],
    },
  });
})();
