// Decorator (GoF): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram, W } = LC;
  const { box, wire, token } = diagram;
  // Isti dodaci kao u src/decorator.rs: naziv iz unosa, ime omotača, oznaka i račun.
  const KINDS = {
    popust: { type: "Discount", sign: "−10 %", run: (x) => x - Math.floor(x / 10) },
    kupon: { type: "Coupon", sign: "−200", run: (x) => Math.max(0, x - 200) },
    dostava: { type: "Delivery", sign: "+300", run: (x) => x + 300 },
  };
  const FIXED = ["popust", "kupon", "dostava"];
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  /** Iznos posle svakog koraka, sa početnim na prvom mestu. */
  const trail = (base, extras) => extras.reduce((out, e) => [...out, KINDS[e].run(out.at(-1))], [base]);
  const total = ({ base, extras }) => trail(base, extras).at(-1);
  const flagsTotal = ({ base, extras }) => trail(base, FIXED.filter((e) => extras.includes(e))).at(-1);
  /** Broj spiskova bez ponavljanja od n dodataka, redosled važan: n = 3 daje 16. */
  const arrangements = (n) => { let sum = 1, k = 1; for (let i = 0; i < n; i++) { k *= n - i; sum += k; } return sum; };

  // ---------- 0. zadatak ----------
  const STEP_W = 104, STEP_H = 46;
  const rowX = (i, n) => (W - ((n + 1) * STEP_W + n * 32)) / 2 + i * (STEP_W + 32);
  /** Red računa: cena, pa dodaci; `done` je broj već obračunatih dodataka. */
  const row = (key, y, base, extras, done, last) => {
    const sums = trail(base, extras), n = extras.length;
    const at = (i) => ({ x: rowX(i, n), y, w: STEP_W, h: STEP_H });
    return ["cena", ...extras].flatMap((name, i) => [
      ...box(`${key}${i}`, at(i), name, { lines: [i ? KINDS[name].sign : "osnovna"], state: i > done ? "idle" : i === done ? "active" : "seen" }),
      ...(i ? wire(`${key}w${i}`, at(i - 1), at(i), { state: i <= done ? "active" : "idle" }) : []),
      ...(i <= done ? [mark.text(`${key}s${i}`, rowX(i, n) + STEP_W / 2, y + STEP_H + 22, sums[i], { anchor: "middle", size: 16, cls: i === n && last ? "strong" : "" })] : []),
    ]);
  };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Cena na koju se slažu dodaci", height: 330,
    lead: "Na osnovnu cenu idu popust, kupon i dostava, redom kojim je kupac dobio pogodnosti. Nove pogodnosti stižu stalno, a kod koji naplaćuje ne želimo svaki put da diramo.",
    article: [
      ["Šta se tačno traži", `
        <p>Ulaz je osnovna cena i spisak dodataka. Dodaci se primenjuju <b>redom sa spiska</b>: popust skida 10 % od dosadašnjeg iznosa, kupon skida 200 dinara (nikad ispod nule), a dostava dodaje 300. Isti dodatak sme da se pojavi i dvaput.</p>
        <p>Izlaz je jedan broj. Račun je lak; teško je pitanje gde taj račun stoji u kodu, i šta mora da se menja kad marketing smisli četvrtu pogodnost.</p>`],
      ["Zašto redosled nije sitnica", `
        <p>Popust je množenje, a kupon oduzimanje, pa se ne mogu zameniti mesta. Od 2000 dinara kupon pa popust daje 1620, a popust pa kupon 1600. Razlika je 20 dinara, tačno deset odsto od kupona: kad kupon ide prvi, popust se obračunava na manji iznos.</p>
        <p>Takva razlika se ne vidi u testu sa jednim dodatkom. Pojavi se tek kad kupac uporedi račun sa reklamom.</p>`],
      ["Zašto ne poseban kod za svaku kombinaciju", `
        <p>Sa tri dodatka, bez ponavljanja, ima 16 različitih spiskova: jedan prazan, 3 sa jednim dodatkom, 6 sa dva i 6 sa tri. Četvrti dodatak taj broj podiže na 65, a peti na 326. Broj rešenja mora da raste sa brojem <i>dodataka</i>, a ne sa brojem njihovih rasporeda.</p>`],
    ],
    frames(input) {
      const { base, extras } = input, sums = trail(base, extras), f = [];
      f.push({ done: 0, say: `Osnovna cena je ${code(base)} dinara. ${extras.length ? "Dodaci se primenjuju sleva nadesno, svaki na iznos koji je ostavio prethodni." : "Dodataka nema, pa je to ujedno i iznos za naplatu."}` });
      extras.forEach((e, i) => f.push({ done: i + 1, say: `${code(e)}: ${code(sums[i])} postaje ${code(sums[i + 1])}.` }));
      const other = [...extras].reverse(), sum = trail(base, other).at(-1);
      if (extras.length > 1) f.push({ done: extras.length, other, say: sum === sums.at(-1)
        ? `Obrnut redosled ovde slučajno daje isti iznos, ${code(sum)}. Na to se ne sme računati: popust množi, a kupon i dostava sabiraju i oduzimaju.`
        : `Isti dodaci obrnutim redom daju ${code(sum)}, a ne ${code(sums.at(-1))}. Redosled je deo zahteva, pa kod mora da ga čuva.` });
      f.push({ done: extras.length, count: 3, say: `Prvi pokušaj je poseban kod za svaki raspored dodataka. Već za tri dodatka to je ${code(arrangements(3))} rasporeda.` });
      f.push({ done: extras.length, count: 4, say: `Četvrti dodatak podiže broj na ${code(arrangements(4))}. Tražimo oblik u kome nov dodatak znači <b>jedan</b> nov komad koda, a redosled bira onaj ko sastavlja cenu.`, answer: sums.at(-1) });
      return f;
    },
    draw(f, input) {
      const m = [mark.text("a", 24, 32, "redosled iz porudžbine", { cls: "label", size: 14 }), ...row("r", 48, input.base, input.extras, f.done, true)];
      if (f.other) m.push(mark.text("b", 24, 178, "isti dodaci, obrnut redosled", { cls: "label", size: 14 }), ...row("o", 194, input.base, f.other, f.other.length, true));
      if (f.count) {
        const bar = (n) => 420 * arrangements(n) / arrangements(4);
        m.push(mark.text("b", 24, 178, "rasporeda koje bi trebalo napisati", { cls: "label", size: 14 }));
        for (let n = 3; n <= f.count; n++) {
          const y = 196 + (n - 3) * 52;
          m.push(mark.text(`cl${n}`, 24, y + 24, `${n} dodatka`, { size: 14 }), mark.cell(`cb${n}`, 130, y, bar(n), 36, "", { state: "compare" }),
            mark.text(`cn${n}`, 130 + bar(n) + 14, y + 24, arrangements(n), { size: 18, cls: "strong" }));
        }
      }
      return m;
    },
  };

  // ---------- 1. zastavice ----------
  const FLAG = { popust: ["discount", '"popust" => order.discount = true,', "sum -= sum / 10;"], kupon: ["coupon", '"kupon" => order.coupon = true,', "sum = sum.saturating_sub(200);"], dostava: ["delivery", '"dostava" => order.delivery = true,', "sum += 300;"] };
  const flags = {
    id: "zastavice", tab: "1. Bez obrasca", name: "Zastavice", file: "flags", title: "Jedna struktura, po jedna zastavica za svaki dodatak", height: 330,
    time: "O(d)", space: "O(d)",
    lead: "Prvo što padne na pamet: polje <code>bool</code> za svaki dodatak i niz <code>if</code> naredbi. Radi, dok neko ne zatraži drugi redosled.",
    pro: "Najkraće dok postoje dva ili tri dodatka i jedan dogovoren redosled", con: "Gubi redosled i ponavljanje; svaki nov dodatak menja strukturu i račun",
    article: [
      ["Zašto se ovako počinje", `
        <p>Sa jednim popustom ovo je najbolje rešenje: jedno polje, jedan <code>if</code>. Nevolja nastaje postepeno, jer svaki sledeći dodatak izgleda kao sitna dopuna postojećeg koda.</p>`],
      ["Šta se tiho gubi", `
        <p>Zastavica odgovara na pitanje „da li“, a porudžbina pita i „kojim redom“ i „koliko puta“. Te dve informacije nestaju već u <code>new</code>, pre nego što račun i počne. Zato <code>amount</code> ne može da ih vrati, ma kako ga napisali.</p>
        <p>Program se pri tome ne buni: nema greške, nema upozorenja, samo je iznos pogrešan.</p>`],
      ["Šta bi bila popravka", `
        <p>Može da se doda polje „redosled“, pa brojač ponavljanja, pa izuzetak za neku kampanju. Time struktura polako postaje spisak koraka, što je treće rešenje na ovoj stranici, samo teže za čitanje.</p>`],
      ["Složenost", `
        <p>Za d dodataka popunjavanje i račun prolaze po jednom kroz njih. Brzina ovde nije problem: problem je što svaki nov dodatak menja strukturu koju koristi ceo program.</p>`],
    ],
    frames(input) {
      const { base, extras } = input, set = [], f = [];
      f.push({ set: [], at: -1, say: `Struktura ima cenu i tri zastavice, sve isključene. Spisak dodataka tek treba da se prepiše u njih.`, hl: ["let mut order = Order {"] });
      extras.forEach((e, i) => {
        const again = set.includes(e);
        if (!again) set.push(e);
        f.push({ set: [...set], at: i, again, hl: [FLAG[e][1]], say: again
          ? `${code(e)} se javlja drugi put, ali zastavica je već ${code("true")}. <b>Ponavljanje se ovde gubi.</b>`
          : `${code(e)} uključuje ${code(FLAG[e][0])}. Da je stigao kao ${i + 1}. po redu, ne piše nigde.` });
      });
      let sum = base;
      f.push({ set: [...set], at: extras.length, sum, run: -1, hl: ["let mut sum = self.price;"], say: `Račun kreće od ${code(base)}. Od sada se spisak više ne gleda, samo zastavice, uvek odozgo nadole.` });
      FIXED.forEach((e, i) => {
        const on = set.includes(e), before = sum;
        if (on) sum = KINDS[e].run(sum);
        f.push({ set: [...set], at: extras.length, sum, run: i, hl: [on ? FLAG[e][2] : `if self.${FLAG[e][0]} {`], say: on ? `${code(FLAG[e][0])} je uključen: ${code(before)} postaje ${code(sum)}.` : `${code(FLAG[e][0])} je isključen, pa se preskače.` });
      });
      const want = total(input);
      f.push({ set: [...set], at: extras.length, sum, run: 3, want, answer: sum, hl: ["pub fn amount(&self) -> u32 {"], say: sum === want
        ? `Iznos ${code(sum)} je ovog puta tačan, jer ${extras.length ? "spisak ne traži ništa što zastavice ne umeju" : "dodataka nema"}. Probaj primer „Kupon pa popust“.`
        : `Dobijeno je ${code(sum)}, a po porudžbini treba ${code(want)}. Nijedan red koda nije „pogrešan“: podatak o ${new Set(extras).size < extras.length ? "ponavljanju" : "redosledu"} je izgubljen još pri upisu.` });
      return f;
    },
    draw(f, input) {
      const m = [mark.text("a", 24, 32, "spisak iz porudžbine", { cls: "label", size: 14 }), mark.text("b", 300, 32, "Order", { cls: "label", size: 14 }), mark.text("c", 560, 32, "račun", { cls: "label", size: 14 })];
      if (!input.extras.length) m.push(mark.text("none", 24, 72, "prazan", { size: 14 }));
      input.extras.forEach((e, i) => m.push(mark.cell(`e${i}`, 24, 48 + i * 60, 150, 40, `${i + 1}. ${e}`, { size: 15, state: i === f.at ? (f.again ? "compare" : "active") : i < f.at ? "seen" : "idle" })));
      FIXED.forEach((e, i) => {
        const on = f.set.includes(e), y = 48 + i * 60, b = { x: 300, y, w: 180, h: 46 };
        m.push(...box(`f${i}`, b, `${FLAG[e][0]}: ${on}`, { state: f.run === i ? "active" : on ? "seen" : "idle" }));
        const from = input.extras.indexOf(e);
        if (on && f.run == null && input.extras[f.at] === e) m.push(mark.link("set", 177, 68 + f.at * 60, 296, y + 23, { arrow: true, state: f.again ? "compare" : "active" }));
        if (f.run != null && i <= f.run && from >= 0) m.push(mark.text(`k${i}`, 560, y + 29, KINDS[e].sign, { size: 15 }));
      });
      if (f.sum != null) m.push(mark.text("sl", 300, 270, "sum", { cls: "label", size: 14 }), mark.cell("sum", 560, 244, 110, 42, f.sum, { size: 18, state: f.want == null ? "active" : f.want === f.sum ? "found" : "compare" }));
      if (f.want != null && f.want !== f.sum) m.push(mark.text("want", 560, 312, `treba ${f.want}`, { size: 15, cls: "strong" }));
      return m;
    },
  };

  // ---------- 2. omotači ----------
  const NEW = { popust: '"popust" => Box::new(Discount(price)),', kupon: '"kupon" => Box::new(Coupon(price)),', dostava: '"dostava" => Box::new(Delivery(price)),' };
  const ASK = { popust: "let inner = self.0.amount();", kupon: "self.0.amount().saturating_sub(200)", dostava: "self.0.amount() + 300" };
  const GIVE = { ...ASK, popust: "inner - inner / 10" };
  // Sloj 0 je cena u sredini, a svaki sledeći je za 66 širi sa obe strane.
  const ring = (i) => ({ x: W / 2 - 62 - i * 68, y: 188 - i * 36, w: 124 + i * 136, h: 60 + i * 52 });
  const wrapped = {
    id: "omotaci", tab: "2. Decorator", name: "Omotači", file: "decorator", title: "Svaki dodatak je omotač sa istim interfejsom", height: 330,
    time: "O(d)", space: "O(d)", best: true,
    lead: "Omotač je i sam cena: ume <code>amount()</code>, a unutra drži drugu cenu. Pita je, popravi odgovor i vrati ga. Ko stoji spolja ne vidi koliko slojeva ima ispod.",
    pro: "Redosled i ponavljanje su sam oblik objekta; nov dodatak je nova struktura, i iz tuđeg koda", con: "Jedna alokacija i jedan posredan poziv po sloju; pri traženju greške se prolazi kroz sve slojeve",
    article: [
      ["Ideja", `
        <p>Tri uloge, sve tri iza istog <code>trait Price</code>: <code>Base</code> je stvar koja se ukrašava, <code>Discount</code>, <code>Coupon</code> i <code>Delivery</code> su omotači, a <code>receipt</code> je klijent koji zna samo za <code>Price</code>.</p>
        <p>Ključno je da omotač <b>jeste</b> cena i <b>ima</b> cenu. Zato može da stane oko osnovne cene, oko drugog omotača, i oko samog sebe.</p>`],
      ["Zašto redosled sada ne može da se izgubi", `
        <p>Nema polja „redosled“ koje bi neko zaboravio da popuni. Redosled je ugnežđenje: <code>Discount(Coupon(Base(2000)))</code> i <code>Coupon(Discount(Base(2000)))</code> su dva različita objekta. Isto važi za ponavljanje: <code>Discount(Discount(p))</code> su prosto dva sloja.</p>
        <p>Po indukciji je i račun tačan: unutrašnji sloj vraća iznos posle prvih k dodataka, a sledeći omotač na njega primeni tačno jedan, svoj.</p>`],
      ["Zamke", `
        <ul><li><b>Čita se iznutra.</b> Prvi dodatak sa spiska je najdublji omotač, a poslednji je spolja. Ko napiše omotače redom kojim ih čita, dobije obrnut račun.</li>
        <li><b>Zaboravljena metoda.</b> Ako <code>Price</code> ima i druge metode, omotač mora da prosledi svaku. Podrazumevana implementacija u trait-u je tu opasna: omotač koji je ne pregazi tiho zaobiđe unutrašnji objekat.</li>
        <li><b>Slojevi se ne vide spolja.</b> Iz <code>Box&lt;dyn Price&gt;</code> ne možeš da pitaš „da li ima kupon“. Ako ti to treba, čuvaj spisak, kao u trećem rešenju.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Omotač je generički: <code>Discount&lt;P&gt;</code>. Kad su slojevi poznati pri pisanju, <code>Discount(Coupon(Base(2000)))</code> nema nijednu alokaciju i prevodilac može sve pozive da ugradi na mesto poziva.</p>
        <p>Kad spisak stiže iz unosa, tip ne može da zavisi od njega, pa <code>wrap</code> koristi <code>Box&lt;dyn Price&gt;</code>. Da bi kutija mogla u omotač, i ona mora da bude <code>Price</code>; to radi <code>impl Price for Box&lt;P&gt;</code>. Bez <code>?Sized</code> taj <code>impl</code> ne bi važio baš za <code>dyn Price</code>.</p>
        <p>Dodela <code>price = match …</code> prvo premesti staru cenu u nov omotač, pa rezultat vrati u istu promenljivu. Vlasništvo prelazi sa sloja na sloj, i kad spoljni omotač nestane, nestaju svi.</p>`],
      ["Složenost", `
        <p>Za d dodataka: d + 1 objekat i d + 1 poziv <code>amount()</code>. Poziv ide rekurzivno, pa i stek raste sa d. Za desetak slojeva to je nevažno, a lanac od sto hiljada omotača bi ga prepunio.</p>`],
    ],
    frames(input) {
      const { base, extras } = input, sums = trail(base, extras), n = extras.length, f = [];
      f.push({ built: 0, say: `Najdublji sloj je sama cena, ${code(`Base(${base})`)}. Ona ume da kaže svoj iznos i ni za kakve dodatke ne zna.`, hl: ["let mut price: Box<dyn Price> = Box::new(Base(base));"] });
      extras.forEach((e, i) => f.push({ built: i + 1, hl: [NEW[e]], say: i
        ? `${code(KINDS[e].type)} ide oko svega dosadašnjeg. ${extras.slice(0, i).includes(e) ? "Isti omotač drugi put nije problem: to je samo još jedan sloj." : "Ne zna da unutra već ima omotača."}`
        : `Prvi sa spiska je ${code(e)}, pa ${code(KINDS[e].type)} staje odmah oko cene. Stara cena je premeštena <b>u</b> njega.` }));
      f.push({ built: n, client: true, hl: ['format!("za naplatu: {} din", price.amount())'], say: `Klijent drži samo spoljni sloj i zove ${code("amount()")}. Isti poziv bi napisao i da je unutra gola cena.` });
      for (let i = n; i > 0; i--) f.push({ built: n, down: i, hl: [ASK[extras[i - 1]]], say: i === n ? `${code(KINDS[extras[i - 1]].type)} još ne zna iznos, pa isto pitanje postavlja sloju ispod sebe.` : `${code(KINDS[extras[i - 1]].type)} radi isto: prvo pita unutra.` });
      f.push({ built: n, up: 0, hl: ["impl Price for Base {"], say: `${code("Base")} nema koga da pita i vraća ${code(base)}.${n ? " Odavde odgovor putuje ka spolja." : ""}` });
      extras.forEach((e, i) => f.push({ built: n, up: i + 1, hl: [GIVE[e]], say: `${code(KINDS[e].type)} je dobio ${code(sums[i])}, primeni svoje (${KINDS[e].sign}) i vraća ${code(sums[i + 1])}.` }));
      f.push({ built: n, up: n, end: true, hl: ["pub fn receipt(price: &dyn Price) -> String {"], answer: sums[n], say: `Klijent dobija ${code(sums[n])}.${flagsTotal(input) !== sums[n] ? ` Zastavice su za istu porudžbinu dale ${code(flagsTotal(input))}.` : ""} Nov dodatak bi bio samo još jedan omotač; nijedan postojeći se ne bi menjao.` });
      return f;
    },
    draw(f, input) {
      const { base, extras } = input, n = extras.length, sums = trail(base, extras), m = [];
      for (let i = f.built; i > 0; i--) {
        const r = ring(i), k = KINDS[extras[i - 1]];
        const state = f.down === i ? "active" : f.up === i ? "found" : f.down != null && i > f.down ? "seen" : f.up != null && i < f.up ? "seen" : !f.client && f.down == null && f.up == null && i === f.built ? "active" : "idle";
        m.push(mark.cell(`l${i}`, r.x, r.y, r.w, r.h, "", { state }), mark.text(`t${i}`, W / 2, r.y + 23, `${k.type} ${k.sign}`, { anchor: "middle", size: 14, cls: "strong" }));
      }
      const c = ring(0);
      m.push(...box("l0", c, "Base", { lines: [base], state: f.up === 0 ? "found" : f.up > 0 ? "seen" : f.built === 0 ? "active" : "idle" }));
      if (f.client || f.down != null || f.up != null) {
        m.push(mark.text("kl", 24, 32, "klijent: receipt", { cls: "label", size: 14 }));
        // Pitanje ide levom stranom ka unutra, a odgovor desnom ka spolja; svako je u pojasu sloja koji ga drži.
        const band = (i, side) => (i === 0 ? W / 2 + side * 98 : W / 2 + side * (ring(i).w / 2 - 34));
        if (f.client) m.push(token("ask", 212, 27, "amount()", { state: "active" }));
        else if (f.down != null) m.push(token("ask", band(f.down, -1), c.y + 30, "?", { state: "active" }));
        else if (!f.end) m.push(token("ans", f.up === 0 ? W / 2 + 98 : band(f.up, 1), c.y + 30, sums[f.up], { state: "found" }));
        else m.push(token("ans", 212, 27, sums[n], { state: "found" }));
      } else m.push(mark.text("kl", 24, 32, `slojeva: ${f.built + 1}`, { cls: "label", size: 14 }));
      return m;
    },
  };

  // ---------- 3. niz koraka ----------
  const APPLY = { popust: "Step::Discount => sum - sum / 10,", kupon: "Step::Coupon => sum.saturating_sub(200),", dostava: "Step::Delivery => sum + 300," };
  const steps = {
    id: "koraci", tab: "3. Niz koraka", name: "Niz koraka", file: "steps", title: "Zatvoren spisak: enum i jedan prolaz", height: 330,
    time: "O(d)", space: "O(1)",
    lead: "Kad su svi dodaci poznati unapred, omotači nisu potrebni. Redosled i ponavljanje čuva običan niz, a šta koji dodatak radi piše u jednom <code>match</code>.",
    pro: "Najmanje koda, bez alokacija; spisak se vidi, broji, čuva i ispisuje", con: "Dodatak iz drugog paketa ne može da se doda; korak vidi samo iznos, a ne i ceo unutrašnji poziv",
    article: [
      ["Kada je ovo bolje od omotača", `
        <p>Kad važe tri stvari: svi dodaci su u istom programu, svaki samo menja vrednost koju dobije, i treba ti da ih pregledaš (na primer, da na računu ispišeš „kupon −200“). Tada je spisak podatak, a omotači bi taj podatak samo sakrili.</p>`],
      ["Zašto i ovde redosled radi", `
        <p>Niz pamti i mesto i ponavljanje, pa <code>fold</code> prolazi tačno kako piše na porudžbini. Uporedi sa zastavicama: razlika nije u računu, nego u tome što podatak nije bačen pri upisu.</p>`],
      ["Gde prestaje da važi", `
        <p>Korak ima oblik „iznos uđe, iznos izađe“. Omotač ima više slobode: može da unutrašnji poziv preskoči (jer rezultat već zna), da ga ponovi (jer je pao), ili da nešto uradi i pre i posle. Kad neki dodatak to zatraži, prelazi se na drugo rešenje.</p>
        <p>Takođe, <code>enum</code> je zatvoren: korisnik tvoje biblioteke ne može da mu doda varijantu, a može da napiše svoj omotač.</p>`],
      ["Detalji u Rustu", `
        <p><code>match</code> bez grane <code>_</code> je ovde prednost. Kad dodaš varijantu, prevodilac prijavi svako mesto koje je još ne obrađuje. <code>Step</code> je <code>Copy</code> i zauzima jedan bajt, pa je niz koraka manji od ijednog <code>Box</code>-a.</p>`],
      ["Složenost", `
        <p>Jedan prolaz kroz d koraka, bez dodatne memorije osim samog spiska koji je već ulaz.</p>`],
    ],
    frames(input) {
      const { base, extras } = input, sums = trail(base, extras), f = [];
      f.push({ at: -1, read: 0, hl: ["pub fn parse(name: &str) -> Option<Step> {"], say: `Nazivi iz porudžbine postaju vrednosti tipa ${code("Step")}. ${extras.length ? "Niz ih čuva istim redom, i dvaput ako treba." : "Spisak je prazan."}` });
      f.push({ at: -1, read: 1, hl: ["steps.iter().fold(base, |sum, step| step.apply(sum))"], say: `${code("fold")} nosi jednu vrednost, ${code("sum")}, kroz ceo niz. Na početku je to ${code(base)}.` });
      extras.forEach((e, i) => f.push({ at: i, read: 1, hl: [APPLY[e]], say: `${i + 1}. korak je ${code(KINDS[e].type)}: ${code(sums[i])} postaje ${code(sums[i + 1])}.` }));
      f.push({ at: extras.length, read: 1, answer: sums.at(-1), hl: ["pub fn amount(base: u32, steps: &[Step]) -> u32 {"], say: `Niz je pročitan, iznos je ${code(sums.at(-1))}, isto kao kod omotača. Koda je manje, ali spisak vrsta je zatvoren u ovom fajlu.` });
      f.push({ at: extras.length, read: 1, foreign: true, answer: sums.at(-1), hl: ["pub enum Step {"], say: `Granica ovog oblika: dodatak iz drugog paketa ne može da uđe u naš ${code("enum")}. Omotač može, jer mu treba samo ${code("Price")}.` });
      return f;
    },
    draw(f, input) {
      const { base, extras } = input, sums = trail(base, extras), n = extras.length, w = 124, x = (i) => (W - (n * (w + 16) - 16)) / 2 + i * (w + 16);
      const m = [mark.text("a", 24, 32, "steps: &[Step]", { cls: "label", size: 14 })];
      if (!n) m.push(mark.text("none", W / 2, 88, "prazan niz", { anchor: "middle", size: 15 }));
      extras.forEach((e, i) => m.push(...box(`s${i}`, { x: x(i), y: 58, w, h: 54 }, KINDS[e].type, { lines: [KINDS[e].sign], state: i === f.at ? "active" : i < f.at ? "seen" : "idle" })));
      if (f.read) {
        const done = Math.min(f.at + 1, n), at = f.at < 0 ? W / 2 : f.at >= n ? W / 2 : x(f.at) + w / 2;
        if (f.at >= 0 && f.at < n) m.push(...wire("in", { x: x(f.at), y: 58, w, h: 54 }, { x: at - 60, y: 170, w: 120, h: 46 }, { state: "active" }));
        m.push(mark.cell("sum", at - 60, 170, 120, 46, sums[done], { size: 18, sub: "sum", state: f.at >= n ? "found" : "active" }));
      }
      if (f.foreign) {
        m.push(...box("mod", { x: 24, y: 262, w: 190, h: 52 }, "Minimum", { lines: ["iz drugog paketa"], state: "compare" }));
        m.push(mark.text("no", 236, 293, "nema gde u enum Step", { size: 14, cls: "strong" }));
      }
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: omotači",
    verdict: () => `<p>Zastavice otpadaju jer daju pogrešan iznos čim redosled nije onaj zakucan u kodu. Omotači i niz koraka su oba tačni, pa odlučuje ono što dolazi posle: omotači primaju i dodatke koje ovaj kod ne poznaje.</p>
      <ul><li><b>Gde izabrano gubi:</b> ako su svi dodaci tvoji i samo menjaju broj, niz koraka je kraći, bez alokacija, i može da se ispiše. Tada uzmi njega.</li>
      <li><b>Znak da ti treba omotač:</b> dodatak radi nešto i <i>pre</i> i <i>posle</i> unutrašnjeg poziva, ili odlučuje da li će ga uopšte pozvati.</li>
      <li><b>Brzina nije merena.</b> Sva tri prolaze jednom kroz dodatke, a njih je nekoliko.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>zastavice</th><th>omotači</th><th>niz koraka</th></tr></thead><tbody>
        <tr><td>nova vrsta dodatka</td><td>polje, grana u <code>new</code>, <code>if</code> u <code>amount</code></td><td>nova struktura i jedan red u <code>wrap</code></td><td>varijanta i dve grane</td></tr>
        <tr><td>drugi redosled</td><td>ne može</td><td>ništa</td><td>ništa</td></tr>
        <tr><td>isti dodatak dvaput</td><td>ne može</td><td>ništa</td><td>ništa</td></tr>
        <tr><td>dodatak iz drugog paketa</td><td>ne može</td><td>može</td><td>ne može</td></tr>
        <tr><td>ispis svih dodataka</td><td>lako</td><td>traži novu metodu u <code>Price</code></td><td>lako</td></tr>
        <tr><td>preskoči unutrašnji poziv</td><td>ne može</td><td>može</td><td>ne može</td></tr></tbody></table>`],
      ["Kako to izgleda u standardnoj biblioteci", `
        <p><code>BufReader::new(File::open(p)?)</code> je ovaj obrazac: <code>BufReader&lt;R&gt;</code> drži bilo koji <code>R: Read</code> i sam je <code>Read</code>. Upravo zato ne može da bude niz koraka: bafer iz jednog čitanja fajla odgovori na mnogo kratkih čitanja, dakle <b>preskače</b> unutrašnje pozive. Isto rade <code>BufWriter</code> i <code>Take</code>, a iteratorski adapteri kao <code>map</code> i <code>filter</code> su isti oblik nad <code>Iterator</code>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Nasleđivanje.</b> U jezicima sa klasama knjiga uvodi i osnovnu klasu <i>Decorator</i> koja samo prosleđuje pozive. U Rustu je nema; svaki omotač ima svoj <code>impl</code>.</li>
        <li><b>Niz zatvorenja,</b> <code>Vec&lt;Box&lt;dyn Fn(u32) -&gt; u32&gt;&gt;</code>. Između drugog i trećeg rešenja: prima tuđe korake, ali i dalje vidi samo iznos.</li></ul>`],
    ],
  };

  // ---------- figure za tab „Dublje“ ----------
  const S = { client: { x: 20, y: 24, w: 150, h: 54 }, price: { x: 300, y: 24, w: 180, h: 54 }, base: { x: 110, y: 166, w: 160, h: 54 }, deco: { x: 430, y: 166, w: 230, h: 72 } };
  const structure = {
    label: "Uloge u obrascu Decorator i veze među njima", height: 262,
    frames: () => [
      { on: ["client", "price"], w: ["c"], say: "<b>Klijent</b> zna samo za <code>Price</code>. Nijedan omotač ne pominje po imenu." },
      { on: ["base", "price"], w: ["b"], say: "<b>ConcreteComponent</b>, ovde <code>Base</code>, je stvar koja se ukrašava. Isprekidana strelica znači „implementira“." },
      { on: ["deco", "price"], w: ["d"], say: "<b>Decorator</b> takođe implementira <code>Price</code>. Zato može da stoji svuda gde i obična cena." },
      { on: ["deco", "price"], w: ["h"], say: "Ali on i <b>drži</b> jednu cenu, polje <code>P</code>. Ta strelica nazad ka interfejsu pravi lanac: unutra može biti i drugi omotač." },
    ],
    draw(f) {
      const st = (k) => (f.on.includes(k) ? "active" : "idle"), wi = (k) => (f.w.includes(k) ? "active" : "ghost");
      const up = (key, x, from, k) => mark.link(key, x, from - 2, x, S.price.y + S.price.h + 3, { arrow: true, state: f.w.includes(k) ? "active" : "ghost" });
      return [
        ...box("client", S.client, "receipt", { lines: ["klijent"], state: st("client") }),
        ...box("price", S.price, "trait Price", { lines: ["amount()"], state: st("price") }),
        ...box("base", S.base, "Base", { lines: ["cena"], state: st("base") }),
        ...box("deco", S.deco, "Discount<P>", { lines: ["polje: P", "Coupon, Delivery isto"], state: st("deco") }),
        ...wire("c", S.client, S.price, { state: f.w.includes("c") ? "active" : "idle" }),
        ...wire("b", S.base, S.price, { state: wi("b") }),
        up("d", 450, S.deco.y, "d"),
        mark.link("h1", 600, S.deco.y - 2, 600, 51, { state: f.w.includes("h") ? "active" : "idle" }),
        mark.link("h2", 600, 51, S.price.x + S.price.w + 3, 51, { arrow: true, state: f.w.includes("h") ? "active" : "idle" }),
        mark.text("hn", 612, 112, "drži P: Price", { size: 12 }),
      ];
    },
  };
  // Četiri stvari koje omotač sme, a korak u nizu ne: po jedan kadar za svaku.
  const O = { x: 250, y: 40, w: 420, h: 130 }, I = { x: 470, y: 78, w: 170, h: 60 }, C = { x: 24, y: 78, w: 130, h: 60 };
  const freedom = {
    label: "Šta omotač sme da uradi sa unutrašnjim pozivom", height: 216,
    frames: () => [
      { name: "Popust", does: "posle", calls: 1, say: "Najčešći slučaj: pozovi unutra, pa izmeni <b>odgovor</b>. Tako rade popust, kupon i dostava." },
      { name: "Provera", does: "pre", calls: 1, say: "Omotač može nešto da uradi i <b>pre</b> poziva: zapiše vreme, proveri dozvolu, izmeni pitanje." },
      { name: "Keš", does: "umesto", calls: 0, say: "Može da unutrašnji poziv <b>preskoči</b>, jer odgovor već zna. Klijent razliku ne vidi." },
      { name: "Pokušaj ponovo", does: "više puta", calls: 2, say: "Može i da ga <b>ponovi</b>, ako je prvi put pao. Za ovo mu treba ceo unutrašnji objekat, a ne samo iznos; zato je omotač jači od koraka u nizu." },
    ],
    draw(f) {
      const m = [...box("c", C, "klijent"), mark.cell("o", O.x, O.y, O.w, O.h, "", { state: "active" }), mark.text("on", O.x + 16, O.y + 24, f.name, { size: 15, cls: "strong" }),
        ...box("i", I, "unutra", { state: f.calls ? "seen" : "ghost" }), ...wire("ci", C, { x: O.x, y: 78, w: 2, h: 60 }, { state: "active" }),
        mark.text("d", O.x + 16, O.y + 74, `radi: ${f.does}`, { size: 13 })];
      const from = { x: 400, y: 78, w: 2, h: 60 };
      if (f.calls === 1) m.push(...wire("k0", from, I, { state: "active" }));
      if (f.calls === 2) m.push(...wire("k0", from, I, { state: "active", shift: -14 }), ...wire("k1", from, I, { state: "active", shift: 14 }));
      m.push(mark.text("n", O.x + O.w / 2, 198, `unutrašnjih poziva: ${f.calls}`, { anchor: "middle", size: 14 }));
      return m;
    },
  };

  LC.start({
    title: "Decorator", group: "Structural", home: "patterns/index.html", strict: true,
    summary: "Dodatak je omotač sa istim interfejsom, pa se ponašanja slažu jedno oko drugog, bilo kojim redom.",
    input: {
      fields: [{ id: "base", label: "cena", size: 6 }, { id: "extras", label: "dodaci", size: 30 }],
      presets: [
        { label: "Kupon pa popust", values: { base: "2000", extras: "kupon, popust, dostava" } },
        { label: "Popust dvaput", values: { base: "2000", extras: "popust, popust" } },
        { label: "Četiri sloja", values: { base: "3000", extras: "kupon, popust, kupon, dostava" } },
        { label: "Jedan dodatak", values: { base: "1500", extras: "dostava" } },
        { label: "Bez dodataka", values: { base: "900", extras: "" } },
      ],
      parse({ base, extras }) {
        if (!/^\d{1,4}$/.test(base.trim())) throw new Error("Cena je ceo broj od 0 do 9999.");
        const list = extras.split(/[\s,]+/).filter(Boolean);
        const bad = list.find((e) => !KINDS[e]);
        if (bad) throw new Error(`„${bad}“ nije dodatak: ${FIXED.join(", ")}.`);
        if (list.length > 4) throw new Error("Za prikaz najviše četiri dodatka.");
        return { base: Number(base), extras: list };
      },
      random: (rnd) => ({ base: Math.floor(rnd() * 10000), extras: Array.from({ length: Math.floor(rnd() * 5) }, () => FIXED[Math.floor(rnd() * 3)]) }),
      // Zastavice namerno ne čuvaju redosled, pa se proveravaju prema zakucanom redosledu.
      valid(input, answer, scene) {
        let sum = input.base;
        for (const e of scene.id === "zastavice" ? FIXED.filter((x) => input.extras.includes(x)) : input.extras) sum = e === "popust" ? sum - Math.floor(sum / 10) : e === "kupon" ? Math.max(0, sum - 200) : sum + 300;
        return answer === sum;
      },
    },
    scenes: [task, flags, wrapped, steps],
    compare,
    deep: {
      title: "Decorator, dublje",
      figures: { "Struktura": structure, "Rešenje": freedom },
      article: [
        ["Problem", `
          <p>Postoji stvar koja radi svoj posao, i stalno stižu želje da uz to uradi još nešto: da se iznos umanji, da se poziv zapiše, da se podatak usput sažme. Svaka želja je mala, važi samo ponekad, i kombinuje se sa ostalima.</p>
          <p>Ako dopunjavaš samu stvar, ona vremenom zna za svaku kampanju i svaki izuzetak. Ako praviš posebnu vrstu za svaku kombinaciju, njihov broj raste mnogo brže od broja želja.</p>`],
        ["Rešenje", `
          <p>Ostavi stvar na miru, a želju stavi <b>oko</b> nje. Omotač nudi isti interfejs, pa ga svi koriste kao original, a unutra čuva original i njemu prosleđuje posao. Pošto je omotač ravnopravan sa onim što obmotava, sledeći omotač staje oko njega.</p>
          <p>Time se odluka „šta sve ide uz ovo“ seli sa mesta gde se posao radi na mesto gde se objekat sastavlja.</p>`],
        ["Analogija", `
          <p>Odeća u slojevima. Majica, džemper i jakna ne menjaju osobu, svako je „nešto obučeno“, i jakna ide preko džempera ne pitajući šta je ispod. Skidanje jednog sloja ne dira ostale. A redosled se vidi: džemper preko jakne je druga stvar.</p>`],
        ["Struktura", `
          <ul><li><b>Component</b>: <code>trait Price</code>. Što je manji, to je omotače lakše pisati.</li>
          <li><b>ConcreteComponent</b>: <code>Base</code>, stvar koja se ukrašava.</li>
          <li><b>Decorator</b>: <code>Discount&lt;P&gt;</code>, <code>Coupon&lt;P&gt;</code>, <code>Delivery&lt;P&gt;</code>. Implementira <code>Price</code> i drži jedno <code>P: Price</code>.</li>
          <li><b>Klijent</b>: <code>receipt</code>, radi sa <code>&amp;dyn Price</code>.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Dodaci se biraju tokom rada, iz podešavanja ili porudžbine, i njihov redosled nešto znači.</li>
          <li>Dodatke pišu i drugi: korisnici biblioteke, dodaci za program, testovi.</li>
          <li>Ne smeš ili ne možeš da menjaš original, na primer tip iz tuđeg paketa.</li></ul>
          <p>Ne primenjuje se kad postoji jedan dodatak koji uvek važi (upiši ga u original), niti kad spolja stalno pitaš „koji su dodaci unutra“ (čuvaj spisak).</p>`],
        ["Kako se implementira", `
          <ol><li>Izdvoj najmanji trait koji klijentu treba. Svaka metoda viška je metoda koju svaki omotač mora da prosledi.</li>
          <li>Originalu dodaj <code>impl</code> tog trait-a, bez ijedne izmene njegovog posla.</li>
          <li>Za dodatak napravi strukturu <code>struct Coupon&lt;P&gt;(P)</code> i <code>impl&lt;P: Price&gt; Price for Coupon&lt;P&gt;</code>.</li>
          <li>Ako se slojevi biraju tokom rada, dodaj <code>impl Price for Box&lt;P&gt;</code> sa <code>P: ?Sized</code>.</li>
          <li>Slaganje drži na <b>jednom</b> mestu, kao <code>wrap</code>. Razbacano slaganje vraća problem redosleda.</li>
          <li>Test napiši za dva omotača u oba redosleda. To je greška koju test sa jednim slojem nikad ne uhvati.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> original ostaje mali, dodaci su nezavisni i testiraju se svaki za sebe.</li>
          <li><b>Za:</b> redosled i ponavljanje se ne pamte posebno, oni su oblik objekta.</li>
          <li><b>Protiv:</b> pri traženju greške prolaziš kroz sve slojeve, a ispis tipa je dug: <code>Delivery&lt;Discount&lt;Coupon&lt;Base&gt;&gt;&gt;</code>.</li>
          <li><b>Protiv:</b> sloj iz sredine se ne može lako izvaditi ni pronaći.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../proxy/index.html"><b>Proxy</b></a> ima isti oblik, ali drugu nameru: on sam odlučuje kad i da li se pravi objekat poziva, i obično ga sam i pravi. Dekoratoru original daje neko drugi.</li>
          <li><a href="../adapter/index.html"><b>Adapter</b></a> menja interfejs. Dekorator ga čuva, i baš zato može da se slaže.</li>
          <li><a href="../composite/index.html"><b>Composite</b></a> ima više dece i sabira njihove odgovore. Dekorator ima tačno jedno dete.</li>
          <li><a href="../chain_of_responsibility/index.html"><b>Chain of Responsibility</b></a> je takođe niz u kome svako zove sledećeg, ali tamo karika obično odgovori <i>umesto</i> ostalih. Ovde odgovor grade svi.</li><li><a href="../../rust_patterns/io_traits/index.html"><b>Read and Write instead of File</b></a>: <code>BufWriter</code> kao omotač, i zašto mu treba <code>flush</code>.</li></ul>`],
        ["Više na refactoring.guru", `
          <p>Isti obrazac sa ilustracijama i primerima u drugim jezicima: <a href="https://refactoring.guru/design-patterns/decorator" target="_blank" rel="noopener">Decorator</a>.</p>`],
      ],
    },
  });
})();
