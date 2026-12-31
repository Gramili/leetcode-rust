// Operator traits only when obvious: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 344, BW = 160, GAP = 24;
  const X = (i, n) => (LC.W - n * BW - (n - 1) * GAP) / 2 + i * (BW + GAP);
  const money = ([amount, cur]) => `${amount} ${cur}`;
  const typeOf = ([amount, cur]) => `${cur === "RSD" ? "Rsd" : "Eur"}(${amount})`;
  const inRsd = ([amount, cur], rate) => (cur === "RSD" ? amount : amount * rate);
  const total = ({ prices, rate }) => prices.reduce((sum, p) => sum + inRsd(p, rate), 0);
  const note = (f) => (f.note ? [mark.cell("note", 16, 296, 728, 34, f.note[0], { size: 13, state: f.note[1] })] : []);
  /** Red kutija, po jedna ispod svakog računa: [natpis, red ispod, stanje] ili null. */
  const row = (key, y, cells) => cells.flatMap((c, i) => (c ? box(`${key}${c[3] ?? i}`, { x: X(i, cells.length), y, w: BW, h: 52 }, c[0], { lines: [c[1]], state: c[2] }) : []));
  const at = (i, n, y) => ({ x: X(i, n), y, w: BW, h: 52 });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Račun u evrima među dinarskim računima", height: H,
    lead: "Prodavnica dobija račune u dinarima i evrima, a na kraju dana treba jedan zbir u dinarima. Kurs se zna.",
    article: [
      ["Šta se tačno traži", `
        <p>Zbir svih računa <b>u dinarima</b>. Račun u evrima se prvo pomnoži kursom. U polju „računi“ je svaki iznos sa valutom, a kurs kaže koliko dinara vredi jedan evro. Iznosi su celi brojevi, da bi račun mogao da se prati napamet.</p>`],
      ["Šta čitalac očekuje od znaka +", `
        <p>Niko ne otvara dokumentaciju za <code>+</code>. Iz škole se zna da zamena mesta ne menja zbir, da je svejedno odakle se počinje, i da se sabiraju stvari iste vrste. Pitanje na ovoj strani je da li naš tip to očekivanje ispunjava. Kad ga ne ispunjava, znak skriva baš ono što je trebalo da se vidi.</p>`],
      ["Šta fali da bi 1200 RSD i 15 EUR imali zbir", `
        <p>Fali treći podatak: kurs. Sabiranje prima samo dve vrednosti, levu i desnu, pa mesta za treći nema. Zato ni najpažljivije napisan <code>+</code> ne može da da tačan odgovor za dve valute.</p>`],
    ],
    frames(input) {
      const { prices, rate } = input, naive = prices.reduce((s, [a]) => s + a, 0), mixed = new Set(prices.map((p) => p[1])).size > 1;
      const top = (state) => prices.map((p, i) => [money(p), `račun ${i + 1}`, state(p), i]);
      const mid = (state) => prices.map((p, i) => [`${inRsd(p, rate)} RSD`, p[1] === "EUR" ? `${p[0]} · ${rate}` : "već dinari", state, i]);
      const sum = prices.map((p) => inRsd(p, rate)).join(" + ");
      return [
        { top: top(() => "idle"), note: [`kurs: 1 EUR = ${rate} RSD`, "idle"], say: `Broj računa: ${code(prices.length)}. Traži se jedan broj, u dinarima.` },
        { top: top(() => (mixed ? "compare" : "seen")), note: [`brojevi sabrani redom: ${naive}`, mixed ? "compare" : "idle"], say: mixed ? `Kad se saberu samo brojevi, dobije se ${code(naive)}. To nisu ni dinari ni evri. Broj izgleda kao zbir, a ne znači ništa.` : `Svi računi su u istoj valuti, pa brojevi mogu da se saberu: ${code(naive)}. To je zbir u ${prices[0][1]}.` },
        { top: top((p) => (p[1] === "EUR" ? "active" : "seen")), mid: mid("active"), note: [`uz kurs ${rate} svaki iznos postaje dinarski`, "active"], say: `Tek kad se umeša kurs, svi iznosi su iste vrste. Do kursa se ne može doći ni iz jednog od dva iznosa, on stiže sa strane.` },
        { top: top(() => "seen"), mid: mid("found"), note: [`${sum} = ${total(input)} RSD`, "found"], say: `Dinari se sabiraju bez ijednog pitanja: ${code(total(input))}.` },
        { top: top(() => "seen").reverse(), mid: mid("found").reverse(), note: [`${prices.length > 1 ? "obrnut red" : "jedan račun"}: opet ${total(input)} RSD`, "found"], answer: `${total(input)} RSD`, say: prices.length > 1 ? `Isti računi obrnutim redom daju isti zbir. To se od sabiranja podrazumeva, i po tome ćemo meriti rešenja.` : `Sa jednim računom nema šta da se zameni. Zbir je ${code(total(input))}.` },
      ];
    },
    draw: (f) => [label("lt", 16, 24, "računi"), ...row("p", 34, f.top), ...(f.mid ? [label("lm", 16, 146, "u dinarima"), ...row("m", 158, f.mid)] : []), ...note(f)],
  };

  // ---------- crtež za sabiranje redom ----------
  const adding = (f) => {
    const n = f.top.length, m = [label("lt", 16, 24, "računi"), ...row("p", 34, f.top)];
    if (f.sums.some(Boolean)) m.push(label("ls", X(0, n), 160, "sum"), ...row("s", 170, f.sums));
    f.sums.forEach((s, i) => {
      if (!s) return;
      m.push(...wire(`d${i}`, at(i, n, 34), at(i, n, 170), { state: s[2] }));
      if (i) m.push(...wire(`h${i}`, at(i - 1, n, 170), at(i, n, 170), { state: s[2] }));
    });
    return [...m, ...note(f)];
  };

  // ---------- 1. + za svaki novac ----------
  const any = {
    id: "svaki", tab: "1. + za svaki novac", name: "Add za Money", file: "any_money", title: "Znak + mora da vrati neku valutu, a nema koga da pita", height: H,
    lead: "Iznos i valuta su u jednoj strukturi, i za nju je napisan <code>Add</code>. Prevodi se i lepo se čita: <code>sum + price</code>.",
    pro: "Najkraći zapis; radi sa <code>reduce</code> i <code>fold</code> kao i obični brojevi", con: "Za dve valute vrati broj bez značenja, a valuta mu zavisi od redosleda računa",
    article: [
      ["Zašto je ovako napisano", `
        <p>Potpis <code>fn add(self, other: Money) -&gt; Money</code> obećava rezultat za <b>svaki</b> par. Kad stignu dinari i evri, telo mora nešto da vrati. Uzeta je valuta sa leve strane, jer su u većini poziva obe iste i razlika se ne vidi.</p>`],
      ["Šta se zaista izgubilo", `
        <p>U <code>1200 RSD + 15 EUR</code> broj 15 je postao petnaest dinara. Uz kurs 117 on vredi 1755 dinara, pa je iz zbira nestalo 1740. Greška raste sa svakim računom u evrima, a nijedan red koda ne izgleda sumnjivo.</p>`],
      ["Redosled menja ishod", `
        <p>Leva strana daje valutu, pa isti računi daju čas dinare, čas evre, prema tome koji je prvi na spisku. Dovoljno je da baza vrati redove drugim redom. Test <code>order_of_operands</code> isproba sve podskupove od četiri računa: čim su prvi i poslednji u različitim valutama, obrnut spisak daje drugačiji odgovor.</p>`],
      ["Zašto ne panika", `
        <p>Može da stoji <code>assert_eq!(self.currency, other.currency)</code>. To je poštenije, jer se greška vidi. Ali sada znak <code>+</code> može da obori program, a na mestu poziva to ništa ne nagoveštava. Dopustivo je kad druga valuta znači grešku programera. Ovde je ona običan podatak sa ulaza.</p>`],
    ],
    frames({ prices }) {
      const n = prices.length, sums = Array(n).fill(null), cur = prices[0][1];
      const top = (k) => prices.map((p, i) => [money(p), `račun ${i + 1}`, i === k ? "active" : i < k ? "seen" : "idle"]);
      const f = [{ top: top(-1), sums: [...sums], note: ["impl Add for Money", "idle"], hl: ["impl Add for Money"], say: `Posle ovog bloka ${code("+")} radi između bilo koja dva iznosa, pa i između dinara i evra.` }];
      let acc = 0, spoiled = false;
      prices.forEach((p, i) => {
        const before = acc, odd = p[1] !== cur; acc += p[0]; spoiled ||= odd;
        sums[i] = [`${acc} ${cur}`, i ? `+ ${p[0]}` : "prvi račun", odd ? "compare" : spoiled ? "seen" : "active"];
        f.push({ top: top(i), sums: [...sums], note: [i ? `${before} ${cur} + ${money(p)} = ${acc} ${cur}` : `počinje se od ${money(p)}`, odd ? "compare" : "active"],
          hl: i ? ["amount: self.amount + other.amount", "currency: self.currency"] : ["reduce(|sum, price| sum + price)"],
          say: !i ? `${code("reduce")} za početak uzima prvi račun. Time je izabrana i valuta zbira: ${code(cur)}.` : odd ? `Brojevi se saberu, a valuta ostaje sa leve strane. ${code(money(p))} je ušlo kao ${code(`${p[0]} ${cur}`)}, i nigde ne piše da se to desilo.` : `Leva i desna strana su u istoj valuti, pa je ovaj korak u redu.${spoiled ? " Ali zbir je pokvaren već ranije." : ""}` });
      });
      const last = prices.at(-1)[1], res = `${acc} ${cur}`;
      f.push({ top: top(n), sums: sums.map((s) => [s[0], s[1], spoiled ? "compare" : "found"]), note: [n > 1 ? `isti računi obrnutim redom: ${acc} ${last}` : `zbir: ${res}`, spoiled ? "compare" : "found"], hl: ["currency: self.currency"], answer: res,
        say: spoiled ? `Zbir je ${code(res)}. ${last !== cur ? `Da su isti računi stigli obrnutim redom, pisalo bi ${code(`${acc} ${last}`)}: <b>zamena mesta promeni valutu</b>, a od sabiranja to niko ne očekuje.` : `Obrnut red ovde slučajno daje isto, jer su prvi i poslednji račun u istoj valuti. Broj je svejedno pogrešan.`}` : `Svi računi su u istoj valuti, pa je zbir ${code(res)} tačan u svojoj valuti. Ovaj ulaz grešku ne pokazuje, a tako obično izgledaju i podaci u testu.` });
      return f;
    },
    draw: adding,
  };

  // ---------- 2. checked_add ----------
  const checked = {
    id: "provera", tab: "2. checked_add", name: "Metoda checked_add", file: "checked", title: "Metoda sme da kaže da zbira nema", height: H,
    lead: "Umesto znaka stoji metoda koja vraća <code>Option</code>. Kad se valute razlikuju, odgovor je <code>None</code>, a pozivalac mora da ga obradi.",
    pro: "Pogrešan zbir ne može da nastane; radi i kad se valute čitaju iz baze i ima ih mnogo", con: "Da neko sabira dve valute, sazna se tek u radu, i svako sabiranje nosi obradu greške",
    article: [
      ["Šta se promenilo u potpisu", `
        <p><code>-&gt; Option&lt;Money&gt;</code> kaže ono što <code>+</code> nije mogao: za neke parove zbira nema. Pozivalac ne može da nastavi dok ne odluči šta tada radi. Ovde <code>ok_or(i + 1)?</code> prekine sabiranje i vrati redni broj računa koji nije mogao da uđe.</p>`],
      ["Zašto ime checked_add", `
        <p>Isto ime imaju metode u standardnoj biblioteci: <code>u32::checked_add</code> i <code>Duration::checked_add</code> vraćaju <code>None</code> kad rezultat ne staje u tip. Ko ih zna, odmah zna i ovu. Dobijena je i provera prekoračenja, u istom redu. Šta se bez nje dešava, piše na strani <a href="../explicit_overflow/index.html">Explicit overflow</a>.</p>`],
      ["Šta i dalje fali", `
        <p>Greška je uhvaćena, ali zbir nije izračunat. Neko tek treba da pomnoži evre kursom, pa da pozove ponovo. A program koji to zaboravi se prevodi, i na podacima bez evra radi. Prvi račun u evrima ga zaustavi, možda tek posle nekoliko meseci.</p>`],
      ["Kada je ovo pravo rešenje", `
        <p>Kad se valuta sazna tek u radu, i kad ih ima mnogo. Za sto valuta niko neće napisati sto tipova, a spisak u bazi može da poraste bez novog izdanja programa.</p>`],
    ],
    frames({ prices }) {
      const n = prices.length, sums = Array(n).fill(null), bad = prices.findIndex((p) => p[1] !== "RSD");
      const top = (k) => prices.map((p, i) => [money(p), `račun ${i + 1}`, i === k ? (i === bad ? "compare" : "active") : i < k ? "seen" : "idle"]);
      const f = [{ top: top(-1), sums: [...sums], note: ["sum = 0 RSD", "idle"], hl: ["currency: Currency::Rsd,"], say: `Ovde je valuta zbira izabrana namerno, dinar, i ne zavisi od toga koji je račun prvi.` }];
      let acc = 0;
      for (let i = 0; i < n; i++) {
        if (i === bad) {
          sums[i] = ["None", "RSD i EUR", "compare"];
          f.push({ top: top(i), sums: [...sums], note: [`(${acc} RSD).checked_add(${money(prices[i])}) = None`, "compare"], hl: ["self.currency != other.currency", "return None;"], say: `Valute se razlikuju, pa metoda vraća ${code("None")} umesto broja. ${i ? `Do ovog mesta je zbir ${code(`${acc} RSD`)} bio ispravan.` : "Zaustavljeno je već na prvom računu."}` });
          break;
        }
        const before = acc; acc += prices[i][0];
        sums[i] = [`${acc} RSD`, `+ ${prices[i][0]}`, "active"];
        f.push({ top: top(i), sums: sums.map((s, k) => (s && k < i ? [s[0], s[1], "seen"] : s)), note: [`(${before} RSD).checked_add(${money(prices[i])}) = Some(${acc} RSD)`, "active"], hl: ["Some(Money { amount, ..self })"], say: `Iste valute i iznos koji staje: ${code(`Some(${acc} RSD)`)}.` });
      }
      const ok = bad < 0, res = ok ? `${acc} RSD` : `Err(${bad + 1})`;
      f.push({ top: ok ? top(n) : prices.map((p, i) => [money(p), i > bad ? "nije ni pogledan" : `račun ${i + 1}`, i > bad ? "ghost" : i === bad ? "compare" : "seen"]), sums: sums.map((s, i) => s && [s[0], s[1], ok ? "found" : i === bad ? "compare" : "seen"]), note: [`total(&prices) = ${ok ? `Ok(${res})` : res}`, ok ? "found" : "compare"], hl: ok ? ["Ok(sum)"] : ["sum.checked_add(*price).ok_or(i + 1)?"], answer: res,
        say: ok ? `Svi računi su u dinarima i zbir je ${code(res)}.` : `Funkcija vraća ${code(res)}: račun ${bad + 1} nije mogao da uđe. Pogrešnog zbira nema, ali nema ni ispravnog. Za njega treba kurs, a njega ova funkcija i ne prima.` });
      return f;
    },
    draw: adding,
  };

  // ---------- 3. + samo za dinare ----------
  const typed = {
    id: "tipovi", tab: "3. + samo za dinare", name: "Add za Rsd", file: "typed", title: "Kad su obe strane iste vrste, + nema šta da prećuti", height: H, best: true,
    lead: "Svaka valuta je svoj tip. <code>+</code> postoji samo između dva iznosa u dinarima, a evri do njega stižu preko metode koja traži kurs.",
    pro: "Dinari i evri se ne mogu sabrati ni greškom, a sabiranje dinara ostaje običan <code>+</code>", con: "Svaka valuta je nov tip, pa ne ide kad se valute dodaju u bazi",
    article: [
      ["Ideja", `
        <p>Isti znak kao u prvom rešenju, a drugačije obećanje. <code>impl Add for Rsd</code> kaže: dinar i dinar daju dinar. To važi za svaki par, u svakom redosledu, i tu nema skrivene odluke. Zato čitalac s pravom ne otvara dokumentaciju.</p>`],
      ["Šta kaže prevodilac", `
        <p>Red <code>Rsd(1200) + Eur(15)</code> daje <b>E0308</b>, <i>expected <code>Rsd</code>, found <code>Eur</code></i>. Greška pokazuje na evre, dok se kod piše, bez ijednog računa sa ulaza. Za <code>Eur(15) + Eur(20)</code> poruka je <b>E0369</b>, <i>cannot add <code>Eur</code> to <code>Eur</code></i>: niko ga nije tražio, pa ga nema. Oba slučaja su doktestovi.</p>`],
      ["Kurs je vidljiv", `
        <p><code>eur.to_rsd(rate)</code> je metoda, a ne operator, jer joj treba podatak sa strane. Napisati <code>impl Add&lt;Eur&gt; for Rsd</code> bilo bi moguće samo sa kursom zakucanim u kodu ili u globalnoj promenljivoj. To bi bila ista tišina kao u prvom rešenju, samo na drugom mestu.</p>`],
      ["Gde se valuta ipak sazna u radu", `
        <p>Račun sa ulaza je <code>enum Price</code>, i <code>match</code> je jedino mesto na kome se dve valute sreću. Iza njega su samo dinari. Nova varijanta bez svoje grane ne prolazi, o čemu je strana <a href="../match_exhaustive/index.html">Exhaustive match</a>.</p>`],
      ["Zašto i Sum", `
        <p>Bez <code>impl Sum for Rsd</code> poziv <code>sum()</code> nad dinarima se ne prevodi, i ostaje <code>fold</code>. Kad tip ima <code>+</code> i nulu, dobro je dati mu i <code>Sum</code>. Prazan zbir je <code>Rsd(0)</code>, i to je smislen odgovor: dan bez računa.</p>`],
    ],
    frames(input) {
      const { prices, rate } = input, n = prices.length, mids = Array(n).fill(null);
      const top = (k) => prices.map((p, i) => [typeOf(p), `račun ${i + 1}`, i === k ? "active" : i < k ? "seen" : "idle"]);
      const f = [{ top: top(-1), mid: [...mids], note: ["Rsd(1) + Eur(1)   E0308: expected `Rsd`, found `Eur`", "compare"], hl: ["impl Add for Rsd"], say: `Znak ${code("+")} postoji samo za dva iznosa u dinarima. Pokušaj da se dodaju evri, kao u prvom rešenju, <b>ne prevodi se</b>.` }];
      prices.forEach((p, i) => {
        const eur = p[1] === "EUR";
        mids[i] = [`Rsd(${inRsd(p, rate)})`, eur ? `to_rsd(${rate})` : "isti iznos", "active"];
        f.push({ top: top(i), mid: mids.map((m, k) => (m && k < i ? [m[0], m[1], "seen"] : m)), note: [eur ? `${typeOf(p)}.to_rsd(${rate}) = Rsd(${inRsd(p, rate)})` : `${typeOf(p)} ostaje kakav jeste`, "active"], hl: eur ? ["Price::Eur(eur) => eur.to_rsd(rate)", "Rsd(self.0 * rate)"] : ["Price::Rsd(rsd) => rsd"],
          say: eur ? `Evri postaju dinari, a kurs ${code(rate)} se vidi na mestu poziva. Drugog puta do zbira nema.` : `Račun je već u dinarima i prolazi bez izmene.` });
      });
      const sum = prices.map((p) => inRsd(p, rate)).join(" + "), res = `${total(input)} RSD`;
      f.push({ top: top(n), mid: mids.map((m) => [m[0], m[1], "active"]), note: [`${sum} = ${total(input)}`, "active"], hl: ["in_rsd.sum()", "Rsd(self.0 + other.0)"], say: `Sve kutije u donjem redu imaju isti tip. ${code("sum()")} ih sabira, a ${code("+")} ovde znači baš ono što se od njega očekuje.` });
      f.push({ top: top(n), mid: mids.map((m) => [m[0], m[1], "found"]), note: [`Rsd(${total(input)})`, "found"], hl: ["in_rsd.sum()"], answer: res, say: `Zbir je ${code(res)}, i isti je za svaki redosled računa. Da kurs nedostaje, ne bi bio pogrešan zbir, nego program koji se ne prevodi.` });
      return f;
    },
    draw: (f) => [label("lt", 16, 24, "računi"), ...row("p", 34, f.top), ...(f.mid.some(Boolean) ? [label("lm", X(0, f.mid.length), 160, "Rsd")] : []), ...row("m", 170, f.mid), ...f.mid.flatMap((c, i) => (c ? wire(`d${i}`, at(i, f.mid.length, 34), at(i, f.mid.length, 170), { state: c[2] }) : [])), ...note(f)],
  };

  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: + samo za dinare",
    verdict: () => `<p>Prvo rešenje vraća zbir koji ništa ne znači, pa ispada. Druga dva nikad ne daju pogrešan broj, a razlika je u tome kada se greška vidi: <code>checked_add</code> je otkrije na prvom računu u evrima, a tipovi pre prvog pokretanja. Uz to je sabiranje dinara ostalo običan <code>+</code>.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad valuta nije poznata dok se program piše. Za spisak valuta iz baze uzmi <code>Money</code> sa <code>checked_add</code>.</li>
      <li><b>U količini koda.</b> Dva tipa, <code>enum</code>, <code>Add</code> i <code>Sum</code>, tamo gde bi prvom rešenju bila dovoljna jedna struktura. Za prodavnicu koja radi samo u dinarima dovoljan je i goli <code>i64</code>.</li>
      <li><b>Kod velikih iznosa.</b> <code>Rsd + Rsd</code> i dalje može da prekorači <code>i64</code>, a <code>checked_add</code> tada vraća <code>None</code>.</li>
      <li><b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Tri pitanja pre nego što se napiše impl Add", `
        <ul><li><b>Da li zamena mesta daje isto?</b> Ako ne daje, a čitalac to očekuje, treba ime koje kaže čija je reč poslednja.</li>
        <li><b>Da li svaki par ima odgovor?</b> Ako nema, treba metoda koja vraća <code>Option</code> ili <code>Result</code>.</li>
        <li><b>Da li je za odgovor dovoljno ono što je levo i desno?</b> Ako treba kurs, zona ili prednost, treba metoda sa tim argumentom.</li></ul>
        <p>Tri potvrdna odgovora znače da je <code>+</code> dobar izbor. Slika u tabu „Dublje“ prolazi kroz pet primera.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>+ za svaki novac</th><th>checked_add</th><th>+ samo za dinare</th></tr></thead><tbody>
        <tr><td>još jedna valuta, dolar</td><td>samo nova varijanta, i još jedan način da zbir bude pogrešan</td><td>samo nova varijanta</td><td>nov tip, varijanta i grana u <code>match</code>, koju prevodilac traži</td></tr>
        <tr><td>valute se dodaju u bazi</td><td>valuta postaje tekst, ostalo isto</td><td>valuta postaje tekst, ostalo isto</td><td>ne ide, treba prvi ili drugi oblik</td></tr>
        <tr><td>popust, dakle oduzimanje</td><td><code>Sub</code>, sa istom greškom</td><td><code>checked_sub</code></td><td><code>impl Sub for Rsd</code></td></tr>
        <tr><td>zbir u evrima</td><td>prevrne se redosled, pa se dobije „evro“ bez kursa</td><td>početna nula u evrima, a dinari tada ne prolaze</td><td><code>to_eur(rate)</code>, i odluka o zaokruživanju na jednom mestu</td></tr>
        <tr><td>iznos veći od <code>i64</code></td><td>panika ili premotan broj, prema izdanju</td><td><code>None</code>, već postoji</td><td>isto kao prvo; dodaje se <code>checked_add</code> i ovde</td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <ul><li><b><a href="https://doc.rust-lang.org/std/time/struct.Instant.html" target="_blank" rel="noopener"><code>Instant</code></a> i <code>Duration</code>.</b> Trenutak i trajanje daju trenutak, a razlika dva trenutka je trajanje. Zbir dva trenutka ne postoji: <code>Instant + Instant</code> je E0308.</li>
        <li><b><a href="https://doc.rust-lang.org/std/time/struct.Duration.html#method.checked_add" target="_blank" rel="noopener"><code>Duration</code></a></b> ima i <code>+</code> i <code>checked_add</code>. Znak je za običan slučaj i panikom javlja prekoračenje, a metoda je za onoga ko prekoračenje očekuje.</li>
        <li><b><code>String + &amp;str</code></b> postoji, a zamena mesta menja tekst. Tu je navika starija od pravila: nadovezivanje se u mnogim jezicima piše tako. Za podešavanja takve navike nema.</li></ul>
        <p>Dokumentacija modula <a href="https://doc.rust-lang.org/std/ops/index.html" target="_blank" rel="noopener"><code>std::ops</code></a> traži da operator ne iznenadi i da zadrži uobičajena svojstva, na primer asocijativnost kod množenja. Isto kaže i pravilo <a href="https://rust-lang.github.io/api-guidelines/predictability.html#operator-overloads-are-unsurprising-c-overload" target="_blank" rel="noopener">C-OVERLOAD</a> u smernicama za Rust biblioteke.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>impl Add</code> sa <code>type Output = Option&lt;Money&gt;</code>.</b> Prevodi se, ali <code>a + b + c</code> više ne radi, jer se na <code>Option</code> ne može dodati <code>Money</code>. Metoda kaže isto, a ne iznenadi.</li>
        <li><b>Jedan tip sa oznakom valute, <code>Money&lt;Rsd&gt;</code>.</b> Ista ideja kao treće rešenje, a isplati se od tri-četiri valute, jer se <code>Add</code> tada piše jednom.</li>
        <li><b>Zbir po valutama</b>, bez kursa: mapa od valute do iznosa. Dobar izveštaj, ali odgovor na drugo pitanje.</li>
        <li><b><code>AddAssign</code>.</b> Ko ima <code>+</code>, obično dobije i <code>+=</code>, po istom pravilu.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const OPS = [
    ["Rsd + Rsd", "isti zbir", "ništa", "+", "Dinari: svejedno je šta je levo, i ništa se ne prećuti. Znak je pravi izbor."],
    ["Money + Money", "druga valuta", "kurs", "checked_add", "Novac bilo koje valute: rezultat zavisi od reda, a kurs fali. Metoda sa <code>Option</code> to bar prizna."],
    ["Settings + Settings", "druga vrednost", "ko pobeđuje", "overridden_by", "Podešavanja: svaki par ima ishod, ali čitalac ne zna čija vrednost ostaje. Ime to mora da kaže."],
    ["Instant + Duration", "ne prevodi se", "ništa", "+", "Trenutak i trajanje nisu ista vrsta, a znak je ipak jasan: pet minuta posle podne. Obrnut red u standardnoj biblioteci ne postoji."],
    ["String + &str", "ne prevodi se", "ništa", "+", "Tekst: nadovezivanje nije sabiranje, ali se znak čita sleva nadesno, i navika je opšta. Izuzetak, a ne uzor za nove tipove."],
  ];
  const table = {
    label: "Pet operacija i tri pitanja", height: 282,
    frames: () => OPS.map(([, , , , say], i) => ({ i, say })),
    draw({ i }) {
      const COL = [["zamena mesta", 214, 170], ["šta + prećuti", 392, 150], ["oblik", 550, 194]];
      const m = [label("lo", 16, 28, "operacija"), ...COL.map(([t, x], k) => label(`c${k}`, x, 28, t))];
      OPS.forEach(([op, ...cells], r) => {
        const y = 40 + r * 47, bad = [cells[0].startsWith("drug"), cells[1] !== "ništa", false];
        m.push(mark.cell(`o${r}`, 16, y, 190, 38, op, { size: 14, state: r === i ? "active" : "idle" }));
        COL.forEach(([, x, w], k) => m.push(mark.cell(`x${r}_${k}`, x, y, w, 38, r <= i ? cells[k] : "", { size: 14, state: r > i ? "idle" : bad[k] ? "compare" : k === 2 ? "found" : "seen" })));
      });
      return m;
    },
  };
  const settings = {
    label: "+ za podešavanja, pa ime umesto znaka", height: 268,
    frames: () => [
      { step: 0, say: "Podrazumevana podešavanja imaju obe vrednosti. Fajl korisnika menja samo <code>timeout</code>." },
      { step: 1, say: "<code>defaults + file</code>: vrednost sa desne strane pobeđuje. Čekanje je 10, kako korisnik i želi." },
      { step: 2, say: "Neko zameni strane, jer je kod sabiranja svejedno. Prevodi se, a čekanje je opet 30. Korisnik u fajlu vidi 10 i ne razume zašto ne radi." },
      { step: 3, say: "Ista operacija sa imenom. Iz reda se pročita ko koga menja, pa se zamena strana vidi pri čitanju. Prevodilac je i dalje ne hvata: ime pomaže čoveku." },
    ],
    draw({ step }) {
      const m = [...box("def", { x: 16, y: 20, w: 230, h: 72 }, "defaults", { lines: ["timeout: 30", "retries: 3"], state: "seen" }), ...box("file", { x: 16, y: 128, w: 230, h: 72 }, "file", { lines: ["timeout: 10", "retries: nije navedeno"], state: "seen" })];
      const R = [["defaults + file", "timeout: 10, retries: 3", "seen"], ["file + defaults", "timeout: 30, retries: 3", "compare"], ["defaults.overridden_by(file)", "timeout: 10, retries: 3", "found"]];
      R.forEach(([t, l, s], k) => { if (step > k) m.push(...box(`r${k}`, { x: 400, y: 20 + k * 80, w: 344, h: 60 }, t, { lines: [l], state: step === k + 1 && s === "seen" ? "active" : s })); });
      return m;
    },
  };

  const parsePrice = (t) => {
    const parts = t.trim().match(/^(\d{1,5}) *(RSD|EUR)$/i);
    if (!parts) throw new Error(`„${t.trim()}“: račun je iznos do 99999 i valuta, na primer 15 EUR.`);
    return [Number(parts[1]), parts[2].toUpperCase()];
  };
  LC.start({
    title: "Operator traits only when obvious", group: "Traits and dispatch", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Znak + ima smisla kad su obe strane iste vrste i redosled ne menja ishod. Za sve ostalo treba metoda čije ime kaže šta se dešava.",
    input: {
      fields: [{ id: "prices", label: "računi", size: 36 }, { id: "rate", label: "kurs", size: 5 }],
      presets: [
        { label: "Evri na kraju", values: { prices: "1200 RSD; 800 RSD; 15 EUR", rate: "117" } },
        { label: "Evri prvi", values: { prices: "15 EUR; 1200 RSD; 800 RSD", rate: "117" } },
        { label: "Naizmenično", values: { prices: "300 RSD; 5 EUR; 450 RSD; 20 EUR", rate: "117" } },
        { label: "Samo dinari", values: { prices: "1200 RSD; 800 RSD", rate: "117" } },
        { label: "Samo evri", values: { prices: "15 EUR; 20 EUR", rate: "117" } },
      ],
      parse({ prices, rate }) {
        const all = prices.split(";").filter((p) => p.trim()).map(parsePrice);
        if (!all.length || all.length > 4) throw new Error("Za prikaz treba od 1 do 4 računa, odvojeno sa ;");
        if (!/^\d{1,3}$/.test(rate.trim()) || Number(rate) < 1) throw new Error("Kurs je ceo broj od 1 do 999.");
        return { prices: all, rate: Number(rate) };
      },
      random: (rnd) => ({ prices: Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => [Math.floor(rnd() * 3000), rnd() < 0.5 ? "RSD" : "EUR"]), rate: 1 + Math.floor(rnd() * 200) }),
      // Napisano bez scena: zbir po valutama, pa pravilo svakog rešenja.
      valid({ prices, rate }, answer, { id }) {
        const by = { RSD: 0, EUR: 0 };
        for (const [amount, cur] of prices) by[cur] += amount;
        if (id === "svaki") return answer === `${by.RSD + by.EUR} ${prices[0][1]}`;
        const foreign = prices.map((p) => p[1]).indexOf("EUR");
        if (id === "provera") return answer === (foreign < 0 ? `${by.RSD} RSD` : `Err(${foreign + 1})`);
        return answer === `${by.RSD + by.EUR * rate} RSD`;
      },
    },
    scenes: [task, any, checked, typed],
    compare,
    deep: {
      figures: { Struktura: table, Rešenje: settings },
      article: [
        ["Problem", `
          <p>Operator nema ime, pa ne može da objasni šta radi. Kad se <code>+</code> da tipu kod koga sabiranje nije očigledno, objašnjenje ostane u dokumentaciji koju niko ne otvara, jer svako misli da zna šta znači <code>+</code>. Greška je tada baš u onom redu koji izgleda najjednostavnije.</p>`],
        ["Rešenje", `
          <p>Operator se daje samo onde gde bi ga svako protumačio isto. Čim postoji pitanje „ko pobeđuje“, „po kom kursu“ ili „šta ako ne može“, pitanje ide u ime metode ili u njen tip. Slika pokazuje drugi čest slučaj, spajanje podešavanja. Test <code>plus_for_settings</code> potvrđuje i jedno i drugo: grupisanje ne menja ishod, a zamena strana menja.</p>`],
        ["Analogija", `
          <p>Saobraćajni znak naspram table sa tekstom. Znak radi samo ako ga svi čitaju isto, i zato ih je malo. Za obaveštenje koje važi samo u jednoj ulici stavlja se tabla na kojoj piše rečenica.</p>`],
        ["Struktura", `
          <p><code>+</code> je kraći zapis za poziv metode <code>add</code> iz trait-a <code>std::ops::Add</code>. Tip sa desne strane je parametar trait-a, a tip rezultata je <code>Output</code>. Zato <code>Instant + Duration</code> i može i ima smisla. Prevodilac ne proverava nijedno pravilo iz matematike, samo tipove.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Količine iste jedinice: novac jedne valute, dužine, trajanja, bodovi.</li>
          <li>Matematički tipovi: vektori, matrice, razlomci, kompleksni brojevi.</li>
          <li>Položaj i pomeraj, sa različitim tipovima levo i desno, kao trenutak i trajanje.</li>
          <li><b>Ne:</b> spajanje podešavanja, dodavanje stavke u korpu, povezivanje koraka u obradi. To su metode: <code>overridden_by</code>, <code>push</code>, <code>then</code>.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>Zapiši rečju šta <code>a + b</code> znači. Ako rečenica ima „osim kad“, stani.</li>
          <li>Suzi tip dok izuzetak ne nestane. Ovde je <code>Money</code> postao <code>Rsd</code>.</li>
          <li>Za male tipove dodaj <code>Copy</code>. Bez njega <code>a + b</code> potroši obe vrednosti.</li>
          <li>Uz <code>Add</code> razmisli o <code>Sum</code>, <code>AddAssign</code> i <code>Sub</code>. Dodaj samo ono što se koristi.</li>
          <li>Napiši test za zamenu mesta i za grupisanje.</li>
          <li>Kad rezultat može da ne postoji, dodaj i metodu <code>checked_</code>.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> formula u kodu liči na formulu iz ugovora, pa se lakše proverava.</li>
          <li><b>Za:</b> uz <code>Sum</code> dinari rade i u lancu iteratora, kao brojevi.</li>
          <li><b>Protiv:</b> operator ne može da primi treći argument ni da objasni zašto ga nema.</li>
          <li><b>Protiv:</b> kad jednom postoji, svako ga sme upotrebiti. Uklanjanje iz objavljene biblioteke lomi tuđ kod.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../newtype/index.html"><b>Newtype</b></a>: kako nastaje <code>Rsd</code>. Tamo se dva tipa razdvajaju da se ne zamene, a ovde se odlučuje koje operacije zaslužuju da ih dobiju nazad.</li>
          <li><a href="../explicit_overflow/index.html"><b>Explicit overflow</b></a>: šta radi običan <code>+</code> kad zbir ne staje.</li>
          <li><a href="../deref_polymorphism/index.html"><b>Composition instead of Deref</b></a>: isto pravilo za drugi operator. <code>Deref</code> takođe iznenadi kad se da tipu koji nije pokazivač.</li>
          <li><a href="../options_default/index.html"><b>Options struct with Default</b></a>: zapis <code>..base</code>, u kome se vidi šta se menja, a šta se preuzima.</li>
          <li><a href="../total_order/index.html"><b>Total order for floats</b></a>: operator <code>&lt;</code> i vrednost za koju nema odgovora.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/ops/trait.Add.html" target="_blank" rel="noopener"><code>std::ops::Add</code></a>, <a href="https://doc.rust-lang.org/std/iter/trait.Sum.html" target="_blank" rel="noopener"><code>std::iter::Sum</code></a>, <a href="https://doc.rust-lang.org/error_codes/E0308.html" target="_blank" rel="noopener">E0308</a> i <a href="https://doc.rust-lang.org/error_codes/E0369.html" target="_blank" rel="noopener">E0369</a>.</p>`],
      ],
    },
  });
})();
