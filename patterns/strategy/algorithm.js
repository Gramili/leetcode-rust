// Strategy (GoF): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire, token } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  // Iste tarife kao u src/strategy.rs. `old` je formula koja je ostala u predlogu u src/branches.rs.
  const T = {
    pošta: { type: "Post", price: (k) => 200 + 60 * k, text: "200 + 60 · kg", words: "200 dinara i još 60 po kilogramu", fn: "|kilos| 200 + 60 * kilos" },
    kurir: { type: "Courier", price: (k) => 380 + 30 * Math.max(0, k - 2), old: () => 380, text: "380 + 30 · kg preko 2", words: "380 dinara i još 30 za svaki kilogram preko dva", fn: "|kilos| 380 + 30 * kilos.saturating_sub(2)" },
    paketomat: { type: "Locker", price: (k) => (k > 3 ? 500 : 300), text: "300, preko 3 kg 500", words: "300 dinara, a preko tri kilograma 500", fn: "|kilos| if kilos > 3 { 500 } else { 300 }" },
  };
  const ALL = Object.keys(T), KG = Array.from({ length: 10 }, (_, i) => i + 1);
  const stale = (n, k) => (T[n].old ?? T[n].price)(k);
  const pick = (offered, k, price = (n) => T[n].price(k)) => offered.reduce((best, n) => (best == null || price(n) < price(best) ? n : best), null);
  const kilos = (grams) => Math.ceil(grams / 1000);
  const answer = (n, promised, charged) => `${n}: obećano ${promised}, naplaćeno ${charged}`;
  const naive = ({ offered, grams }) => { const k = kilos(grams), n = pick(offered, k, (x) => stale(x, k)); return { n, promised: stale(n, k), charged: T[n].price(k) }; };

  // ---------- 0. zadatak ----------
  const gx = (c) => 148 + c * 59, gy = (r) => 92 + r * 46;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najpovoljnija dostava za dati paket", height: 340,
    lead: "Svaki način dostave računa cenu po svom pravilu. Za dati paket treba predložiti najpovoljniji, i naplatiti tačno onoliko koliko je obećano.",
    article: [
      ["Šta se tačno traži", `
        <p>Ulaz su ponuđeni načini i masa u gramima. Svaki započeti kilogram se računa kao ceo, pa 6400 g staje u račun kao 7 kg. Pošta naplaćuje 200 dinara i još 60 po kilogramu. Kurir naplaćuje 380, a preko dva kilograma još 30 za svaki. Paketomat ima dva pretinca: 300 do tri kilograma, 500 preko toga.</p>
        <p>Izlaz je izabrani način, cena obećana u korpi i cena naplaćena na kraju: <code>paketomat: obećano 500, naplaćeno 500</code>. Kad su dve cene iste, uzima se način naveden ranije.</p>`],
      ["Zašto nema jednog pobednika", `
        <p>Tri pravila nisu tri broja, nego tri različita oblika: prava linija, linija koja kreće kasnije, i stepenik. Zato se pobednik menja sa masom: pošta za jedan kilogram, paketomat za dva i tri, pa opet pošta, kurir, i na kraju paketomat. Izbor mora da <b>izračuna</b> sve tri cene; ne može da se napiše kao „do pet kilograma pošta“, jer bi to prestalo da važi pri prvoj promeni cene.</p>`],
      ["Gde je teškoća", `
        <p>Ista pravila trebaju na dva mesta: kad se predlaže i kad se naplaćuje. Tu su i procena u aplikaciji za telefon, račun i povraćaj. Ako svako mesto ima svoj prepis, dovoljno je da jedno zaostane.</p>`],
    ],
    frames({ offered, grams }) {
      const k = kilos(grams), n = pick(offered, k), f = [{ rows: 0, say: `Paket ima ${code(grams + " g")}. Započeti kilogram se računa kao ceo, pa se gleda kolona ${code(k + " kg")}.` }];
      const SHAPE = { pošta: "Cena raste sa svakim kilogramom.", kurir: "Do dva kilograma je ista, a onda raste sporije od pošte.", paketomat: "Ima samo dve vrednosti, sa skokom posle trećeg kilograma." };
      offered.forEach((o, i) => f.push({ rows: i + 1, fresh: i, say: `${code(o)}: ${T[o].words}. ${SHAPE[o]} Za ovaj paket: ${code(T[o].price(k))}.` }));
      f.push({ rows: offered.length, best: true, say: offered.length > 1 ? `U koloni ${code(k + " kg")} najmanja cena je ${code(T[n].price(k))}, pa je predlog ${code(n)}.` : `Ponuđen je samo jedan način, pa je predlog ${code(n)}.` });
      const winners = [...new Set(KG.map((c) => pick(offered, c)))];
      f.push({ rows: offered.length, best: true, all: true, say: winners.length > 1 ? `U svakoj koloni je označen pobednik. Za različite mase pobeđuju različiti načini: ${winners.map(code).join(", ")}. Zato se pravilo ne može izostaviti ni pojednostaviti.` : `Kroz sve mase pobeđuje ${code(winners[0])}. Sa više ponuđenih načina to ne bi bilo tako.` });
      f.push({ rows: offered.length, best: true, use: true, answer: answer(n, T[n].price(k), T[n].price(k)), say: `Iste formule trebaju na dva mesta: korpa <b>obećava</b> cenu, a kasa je <b>naplaćuje</b>. Tražimo oblik u kome svaka formula postoji jednom, a način može da se bira tokom rada.` });
      return f;
    },
    draw(f, { offered, grams }) {
      const k = kilos(grams), m = [mark.text("g", 24, 34, `paket: ${grams} g, računa se ${k} kg`, { cls: "label", size: 15 })];
      KG.forEach((c) => m.push(mark.text(`h${c}`, gx(c - 1) + 27, 82, `${c} kg`, { anchor: "middle", size: 13, cls: c === k ? "strong" : "" })));
      offered.slice(0, f.rows).forEach((o, r) => {
        m.push(mark.text(`n${o}`, 24, gy(r) + 25, o, { size: 15, cls: "strong" }));
        KG.forEach((c) => { const win = f.best && (f.all ? true : c === k) && pick(offered, c) === o; m.push(mark.cell(`c${o}${c}`, gx(c - 1), gy(r), 54, 38, T[o].price(c), { size: 14, state: win ? "found" : c === k ? "active" : f.fresh === r ? "seen" : "idle" })); });
      });
      if (f.use) {
        const n = pick(offered, k), b = { x: 300, y: 262, w: 160, h: 54 }, l = { x: 24, y: 262, w: 190, h: 54 }, r = { x: 546, y: 262, w: 190, h: 54 };
        m.push(...box("f", b, n, { lines: [`${k} kg → ${T[n].price(k)}`], state: "found" }), ...box("p", l, "korpa", { lines: ["obećava cenu"], state: "active" }), ...box("q", r, "kasa", { lines: ["naplaćuje cenu"], state: "active" }), ...wire("pw", l, b, { state: "active" }), ...wire("qw", r, b, { state: "active" }));
      }
      return m;
    },
  };

  // ---------- 1. grananje ----------
  const rowBox = (x, i) => ({ x, y: 100 + i * 66, w: 296, h: 54 });
  const branches = {
    id: "grananje", tab: "1. Bez obrasca", name: "Grananje na dva mesta", file: "branches", title: "Isti match u predlogu i u naplati", height: 340,
    time: "O(t)", space: "O(1)",
    lead: "Cena je <code>match</code> po nazivu. Naplata ima svoj, a predlog u korpi svoj, jer je pisan ranije i radi nešto malo drugačije.",
    pro: "Sve formule su na jednom ekranu; za jedno mesto upotrebe je ovo najkraći oblik", con: "Formula postoji onoliko puta koliko ima mesta koja je koriste, i prepisi se razilaze",
    article: [
      ["Zašto se ovako dešava", `
        <p>Niko ne odluči da istu formulu napiše dvaput. Predlog u korpi je napisan prvi. Za naplatu je posle neko drugi napisao <code>charge</code>, sa istim grananjem. U januaru je kurir poskupeo, zahtev je glasio „promeni cenu na računu“, i promenjeno je tačno to.</p>`],
      ["Šta je posledica", `
        <p>Za paket od 7 kg korpa računa kurira po 380 i predloži ga kao najpovoljnijeg. Kasa naplati 530. Kupac je dobio dve greške: naplaćeno je više od obećanog, a paketomat bi bio jeftiniji i od toga, 500. Druga greška se ne vidi ni iz računa.</p>`],
      ["Šta bi bila popravka", `
        <p>Predlog treba da zove <code>charge</code>, umesto da računa sam. To je prava popravka i ovde bi bila dovoljna. Grananje bi ostalo jedno, a svaka nova tarifa bi bila nova grana u njemu.</p>
        <p>Obrazac donosi nešto više od toga: spisak tarifa više ne mora da bude poznat funkciji koja bira.</p>`],
      ["Tiha grana", `
        <p>Naziv je običan tekst, pa <code>match</code> mora da ima granu <code>_</code>. U <code>charge</code> ona vraća 0. Ako se doda nov način, a ova funkcija zaboravi, paket putuje besplatno. <code>enum</code> umesto teksta bi bar to prijavio.</p>`],
      ["Složenost", `
        <p>Za t ponuđenih načina jedan prolaz i još jedan račun pri naplati.</p>`],
    ],
    frames(input) {
      const { offered, grams } = input, k = kilos(grams), r = naive(input), good = pick(offered, k), f = [];
      f.push({ done: 0, hl: ["let price = match kind {"], say: `Dve funkcije, dva spiska formula. Levo je predlog, desno naplata. Račun je za ${code(k + " kg")}.` });
      let best = null;
      offered.forEach((o, i) => {
        const p = stale(o, k), win = best == null || p < stale(best, k);
        if (win) best = o;
        f.push({ done: i + 1, at: i, best, hl: o === "kurir" ? ['"kurir" => 380,'] : win ? ["best = (kind, price);"] : ["if price < best.1 {"], say: `Predlog računa ${code(o)}: ${code(p)}.${o === "kurir" ? (k > 2 ? " U ovom prepisu nema doplate preko dva kilograma." : " Do dva kilograma oba prepisa daju isto.") : ""} ${win ? "To je najmanje do sada." : `Ostaje ${code(best)} sa ${code(stale(best, k))}.`}` });
      });
      f.push({ done: offered.length, best, charge: true, hl: r.n === "kurir" ? ['"kurir" => 380 + 30 * kilos.saturating_sub(2),'] : ["let charged = charge(kind, kilos);"], say: `Kasa dobija samo naziv, ${code(r.n)}, i računa sama, po svom spisku: ${code(r.charged)}.` });
      const ok = r.promised === r.charged && r.n === good;
      f.push({ done: offered.length, best, charge: true, end: true, good, ok, answer: answer(r.n, r.promised, r.charged), hl: ["let (kind, promised) = cheapest(offered, kilos);"], say: ok
        ? `Obećano i naplaćeno se ovde slažu. Formule za kurira se ipak razlikuju, samo ih ovaj paket ne dodiruje. Probaj ${code("6400 g")}.`
        : `Obećano je ${code(r.promised)}, naplaćeno ${code(r.charged)}.${good !== r.n ? ` Uz to je ${code(good)} sa ${code(T[good].price(k))} bio povoljniji, pa je i sam predlog pogrešan.` : ""} Promenjen je jedan prepis od dva.` });
      return f;
    },
    draw(f, input) {
      const { offered, grams } = input, k = kilos(grams), L = { x: 24, y: 48, w: 328, h: 254 }, R = { x: 408, y: 48, w: 328, h: 254 }, m = [];
      m.push(mark.cell("L", L.x, L.y, L.w, L.h, "", {}), mark.cell("R", R.x, R.y, R.w, R.h, "", {}), mark.text("g", 24, 32, `${grams} g, računa se ${k} kg`, { cls: "label", size: 14 }), mark.text("Lt", 40, 78, "cheapest: predlog", { size: 15, cls: "strong" }), mark.text("Rt", 424, 78, "charge: naplata", { size: 15, cls: "strong" }));
      offered.forEach((o, i) => {
        const won = f.best === o && f.done > i, hit = f.charge && f.best === o, bad = f.end && !f.ok && hit;
        m.push(...box(`l${i}`, rowBox(40, i), f.done > i ? `${o}: ${stale(o, k)}` : o, { lines: [o === "kurir" ? "380" : T[o].text], state: bad ? "compare" : won ? "active" : f.done > i ? "seen" : "idle" }),
          ...box(`r${i}`, rowBox(424, i), hit ? `${o}: ${T[o].price(k)}` : o, { lines: [T[o].text], state: bad ? "compare" : hit ? "active" : "idle" }));
        if (hit) m.push(...wire("go", rowBox(40, i), rowBox(424, i), { state: bad ? "compare" : "active" }));
      });
      if (f.end) m.push(mark.text("w", 24, 328, f.ok ? "ista cena u korpi i na kasi" : `treba: ${f.good}, ${T[f.good].price(k)} i u korpi i na kasi`, { size: 14, cls: "strong" }));
      return m;
    },
  };

  // ---------- 2. Strategy ----------
  const HOME = (i) => ({ x: 490, y: 64 + i * 86, w: 246, h: 70 }), C = { x: 24, y: 64, w: 400, h: 242 }, SLOT = { x: 44, y: 104, w: 360, h: 90 }, IN = { x: 101, y: 114, w: 246, h: 70 };
  const PRICE = { pošta: "self.start + self.per_kilo * kilos", kurir: "self.start + self.extra * kilos.saturating_sub(self.included)", paketomat: "if kilos > 3 {" };
  const strategy = {
    id: "tarife", tab: "2. Strategy", name: "Tarife iza trait-a", file: "strategy", title: "Kasa ima mesto za tarifu, a ne formulu", height: 340,
    time: "O(t)", space: "O(t)",
    lead: "Svaka tarifa je svoj tip sa metodom <code>price</code>. Kasa prođe kroz ponuđene, pita svaku, i najpovoljniju vrati kao objekat. Taj isti objekat kasnije i naplaćuje.",
    pro: "Formula postoji jednom; tarifa nosi svoje podatke i može da stigne iz drugog paketa", con: "Trait, tip i impl za svaku formulu, iako većina staje u jedan red",
    article: [
      ["Ideja", `
        <p><code>trait Tariff</code> je <i>Strategy</i>: kaže šta tarifa ume, a ne kako. <code>Post</code>, <code>Courier</code> i <code>Locker</code> su <i>ConcreteStrategy</i>. <code>Checkout</code> je <i>Context</i>: zna šta da uradi sa cenom (uporedi, predloži, naplati), a ne zna kako nastaje.</p>`],
      ["Zašto obećano mora da bude i naplaćeno", `
        <p><code>cheapest</code> ne vraća naziv, nego <b>samu tarifu</b>. Naplata zato ne mora ponovo da traži formulu po nazivu; pita objekat koji je dobila. Dve cene ne mogu da se raziđu jer su dva poziva iste metode na istom objektu.</p>`],
      ["Podaci uz formulu", `
        <p><code>Courier { start, included, extra }</code> je jedna formula i tri broja. Dva kurira sa različitim cenama su dve vrednosti istog tipa, bez novog koda. To je ono što trait ovde daje preko običnog pokazivača na funkciju.</p>`],
      ["Ko bira", `
        <p>Mesto koje prevodi naziv u tarifu i dalje postoji, funkcija <code>tariff</code>. Grananje nije nestalo iz programa, nego je ostalo na <b>jednom</b> mestu, kod klijenta. Tu se i vidi spisak svega što program nudi.</p>`],
      ["Detalji u Rustu", `
        <p><code>Vec&lt;Box&lt;dyn Tariff&gt;&gt;</code> je potreban jer su tarife različitih tipova u istom spisku, a biraju se tokom rada. Da kasa uvek ima jednu, poznatu pri pisanju, bila bi <code>struct Checkout&lt;T: Tariff&gt;</code>, bez <code>Box</code>-a i bez posrednog poziva.</p>
        <p><code>cheapest</code> vraća <code>Option</code>, jer spisak ponuđenih može da bude prazan. <code>min_by_key</code> za iste cene vraća prvu, pa redosled ponude nešto znači.</p>`],
      ["Složenost", `
        <p>Za t tarifa t poziva kroz <code>dyn</code> i t objekata na gomili. <code>Locker</code> nema polja, pa njegov <code>Box</code> ne zauzima ništa.</p>`],
    ],
    frames(input) {
      const { offered, grams } = input, k = kilos(grams), n = pick(offered, k), f = [];
      f.push({ hl: ["pub offered: Vec<Box<dyn Tariff>>,"], say: "Kasa ima prazno mesto oblika <code>dyn Tariff</code>. U njega staje bilo koja tarifa, a formule u kasi nema." });
      let best = null;
      offered.forEach((o, i) => {
        f.push({ slot: i, best, hl: i ? ["tariffs.min_by_key(|tariff| tariff.price(kilos))"] : ["let tariffs = self.offered.iter().map(|tariff| tariff.as_ref());"], say: `${code(T[o].type)} dolazi na red. Kasa postavlja isto pitanje kao i svakoj drugoj: ${code(`price(${k})`)}.` });
        const p = T[o].price(k), win = best == null || p < T[best].price(k);
        if (win) best = o;
        f.push({ slot: i, best, got: p, hl: [PRICE[o]], say: `Formula je u samoj tarifi i daje ${code(p)}. ${win ? "To je najmanje do sada." : `Nije manje od ${code(T[best].price(k))}, pa ostaje ${code(best)}.`}` });
      });
      const at = offered.indexOf(n), p = T[n].price(k), bad = naive(input);
      f.push({ slot: at, best: n, charge: p, hl: ["let (promised, charged) = (best.price(kilos), best.price(kilos));"], say: `Izabrana tarifa se vraća kao objekat i ponovo dolazi na isto mesto. Kasa naplaćuje pitanjem istom objektu: ${code(p)}.` });
      f.push({ slot: at, best: n, charge: p, end: true, answer: answer(n, p, p), hl: ["let Some(best) = checkout.cheapest(kilos) else {"], say: `Obećano ${code(p)}, naplaćeno ${code(p)}.${bad.n !== n || bad.promised !== bad.charged ? ` Dva prepisa su za isti paket dala ${code(answer(bad.n, bad.promised, bad.charged))}.` : ""} Kad kurir poskupi, menjaju se samo brojevi uz ${code("Courier")}, i to na jednom mestu.` });
      return f;
    },
    draw(f, { offered, grams }) {
      const k = kilos(grams), m = [mark.text("g", 24, 36, `${grams} g, računa se ${k} kg`, { cls: "label", size: 14 }), mark.cell("C", C.x, C.y, C.w, C.h, "", {}), mark.text("Ct", 44, 90, "Checkout", { size: 15, cls: "strong" }), mark.cell("S", SLOT.x, SLOT.y, SLOT.w, SLOT.h, "", { state: "ghost" })];
      if (f.slot == null) m.push(mark.text("Se", SLOT.x + SLOT.w / 2, SLOT.y + 50, "mesto za dyn Tariff", { anchor: "middle", size: 14 }));
      offered.forEach((o, i) => {
        const on = f.slot === i, b = on ? IN : HOME(i);
        if (on) m.push(mark.cell(`h${i}`, HOME(i).x, HOME(i).y, HOME(i).w, HOME(i).h, "", { state: "ghost" }));
        m.push(...box(`t${i}`, b, T[o].type, { size: 15, lines: [T[o].text], state: on ? (f.charge != null || f.got != null ? "found" : "active") : "idle" }));
      });
      const q = f.charge ?? f.got;
      m.push(mark.text("q", 44, 224, f.slot == null ? "price(kilos)" : `price(${k})${q == null ? "" : ` = ${q}`}`, { size: 15, cls: q == null ? "" : "strong" }), mark.text("b", 44, 254, `najbolje do sada: ${f.best ? `${f.best}, ${T[f.best].price(k)}` : "nema"}`, { size: 14 }));
      if (f.charge != null) m.push(mark.text("ch", 44, 284, `naplaćeno: ${f.charge}`, { size: 14, cls: f.end ? "strong" : "" }));
      return m;
    },
  };

  // ---------- 3. funkcije ----------
  const LY = (i) => 62 + i * 66, NB = (i) => ({ x: 24, y: LY(i), w: 120, h: 50 }), FB = (i) => ({ x: 196, y: LY(i), w: 360, h: 50 }), PB = (i) => ({ x: 616, y: LY(i), w: 120, h: 50 });
  const functions = {
    id: "funkcije", tab: "3. Funkcije", name: "Funkcija kao podatak", file: "functions", title: "Tarifa je naziv i funkcija", height: 340,
    time: "O(t)", space: "O(t)", best: true,
    lead: "Trait sa jednom jedinom metodom koja računa je opis funkcije. U Rustu funkcija može da stoji u polju, pa se cela strategija piše u jednom redu.",
    pro: "Nova tarifa je jedan unos u spisku; naziv i formula stoje jedan uz drugi", con: "Pokazivač fn ne nosi podatke; čim tarifa ima više od jedne radnje, trait je pregledniji",
    article: [
      ["Ideja", `
        <p>Klasičan obrazac uvodi tip za svaku formulu jer u starijim jezicima funkcija nije mogla da se stavi u polje. Ovde može: <code>price: fn(u32) -&gt; u32</code>. Zatvorenje koje ništa ne hvata, kao <code>|kilos| 200 + 60 * kilos</code>, samo se pretvara u takav pokazivač.</p>
        <p>Sve uloge su i dalje tu. Strategija je potpis funkcije, konkretne strategije su unosi u <code>TARIFFS</code>, a kontekst je <code>cheapest</code>.</p>`],
      ["Zašto i ovde nema dve istine", `
        <p>Predlog vraća ceo <code>Tariff</code>, sa funkcijom u njemu, i naplata zove baš nju. Formula kurira postoji u jednom redu programa.</p>`],
      ["Kada fn nije dovoljan", `
        <p>Ako cene stižu iz baze, formula mora da zapamti brojeve. Zatvorenje koje ih uhvati nije više <code>fn</code>, pa polje postaje <code>Box&lt;dyn Fn(u32) -&gt; u32&gt;</code>, a <code>Tariff</code> prestaje da bude <code>Copy</code>. Ostatak koda izgleda isto. Razlike su na slici u tabu „Dublje“.</p>`],
      ["Detalji u Rustu", `
        <p>Poziv kroz polje traži zagrade: <code>(t.price)(kilos)</code>. Bez njih prevodilac traži metodu <code>price</code> i javlja grešku <code>E0599</code>, uz predlog da se zagrade dodaju.</p>
        <p><code>TARIFFS</code> je <code>const</code>, pa spisak postoji već pri prevođenju i nema nijedne alokacije po tarifi. Spisak ponuđenih je <code>Vec</code>, jer zavisi od unosa.</p>`],
      ["Složenost", `
        <p>Za t tarifa t poziva kroz pokazivač. Ponuđene se traže po nazivu kroz mali spisak; za tri tarife je to brže napisati i pročitati nego mapu.</p>`],
    ],
    frames(input) {
      const { offered, grams } = input, k = kilos(grams), n = pick(offered, k), p = T[n].price(k), f = [];
      f.push({ done: 0, hl: ["pub price: fn(u32) -> u32,"], say: "Red je tarifa: levo naziv, u sredini funkcija. Funkcija je ovde podatak, kao i naziv." });
      offered.forEach((o, i) => f.push({ done: i + 1, at: i, hl: o === "pošta" ? ["price: |kilos| 200 + 60 * kilos,"] : o === "kurir" ? ["price: |kilos| 380 + 30 * kilos.saturating_sub(2),"] : ["price: |kilos| if kilos > 3 { 500 } else { 300 },"], say: `${code(k)} ulazi u funkciju uz naziv ${code(o)}, a izlazi ${code(T[o].price(k))}.` }));
      f.push({ done: offered.length, best: n, hl: ["let best = offered.iter().min_by_key(|t| (t.price)(kilos));"], say: `${code("min_by_key")} uzima red sa najmanjom cenom. Vraća se ceo red, pa i funkcija sa njim.` });
      f.push({ done: offered.length, best: n, end: true, hl: ["let (promised, charged) = ((best.price)(kilos), (best.price)(kilos));"], answer: answer(n, p, p), say: `Ista funkcija daje i obećanu i naplaćenu cenu, ${code(p)}. Nema ni trait-a ni tri tipa, a ishod je isti.` });
      const w = 250 + 20 * k;
      f.push({ done: offered.length, best: n, end: true, extra: w, hl: ["pub fn cheapest(offered: &[Tariff], kilos: u32) -> Option<Tariff> {"], answer: answer(n, p, p), say: `Nova tarifa je nov red u spisku, i može da stigne iz drugog paketa. Za ovaj paket bi tražila ${code(w)}${w < p ? ", pa bi odmah postala predlog" : ", pa predlog ne bi promenila"}. Funkcija ${code("cheapest")} se ne menja.` });
      return f;
    },
    draw(f, { offered, grams }) {
      const k = kilos(grams), m = [mark.text("g", 24, 36, `${grams} g, računa se ${k} kg`, { cls: "label", size: 14 })];
      const lane = (i, n, fn, p, st, o = {}) => {
        m.push(mark.cell(`n${i}`, NB(i).x, NB(i).y, NB(i).w, NB(i).h, n, { size: 14, state: st }), mark.cell(`f${i}`, FB(i).x, FB(i).y, FB(i).w, FB(i).h, fn, { size: 13, state: st }), ...wire(`a${i}`, FB(i), PB(i), { state: o.hot ? "active" : "idle" }));
        if (p != null) m.push(mark.cell(`p${i}`, PB(i).x, PB(i).y, PB(i).w, PB(i).h, p, { size: 17, state: st }));
        if (o.hot) m.push(token("k", 170, LY(i) + 25, k, { state: "active", size: 13 }));
      };
      offered.forEach((o, i) => lane(i, o, T[o].fn, f.done > i ? T[o].price(k) : null, f.at === i ? "active" : f.best === o ? "found" : f.done > i ? "seen" : "idle", { hot: f.at === i }));
      if (f.end) m.push(mark.text("e", 736, 332, answer(f.best, T[f.best].price(k), T[f.best].price(k)), { anchor: "end", size: 14, cls: "strong" }));
      if (f.extra != null) lane(offered.length, "vikend", "|kilos| 250 + 20 * kilos", f.extra, "active");
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [], verdictTitle: "Izabrano: funkcija kao podatak",
    verdict: () => `<p>Grananje na dva mesta otpada jer naplaćuje drugu cenu od obećane. Trait i funkcija su oba tačni, i oba drže formulu na jednom mestu. Izabrana je funkcija: strategija ovde ima tačno jednu radnju, pa trait, tri tipa i tri <code>impl</code>-a ne nose nikakvu dodatnu informaciju.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad tarifa ume više stvari (cena, rok, najveća masa) ili nosi podatke iz baze. Tada su trait i strukture pregledniji od nekoliko funkcija u polju.</li>
      <li><b>Kad ne treba ni jedno:</b> tri tarife koje se nikad ne biraju iz spiska. Jedna funkcija sa jednim <code>match</code> nad <code>enum</code>-om, koju svi zovu, sasvim je dobra.</li>
      <li><b>Brzina nije merena.</b> Sva tri računaju cenu jednom po načinu.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>grananje</th><th>trait</th><th>funkcija</th></tr></thead><tbody>
        <tr><td>kurir poskupljuje</td><td>grana u <code>charge</code> i grana u <code>cheapest</code></td><td>brojevi u <code>tariff</code></td><td>jedan red u <code>TARIFFS</code></td></tr>
        <tr><td>nov način dostave</td><td>grana na oba mesta; zaboravljena naplaćuje 0</td><td>tip, <code>impl</code> i grana u <code>tariff</code></td><td>jedan unos u <code>TARIFFS</code></td></tr>
        <tr><td>treće mesto koje računa cenu</td><td>još jedno grananje, ili poziv <code>charge</code></td><td>poziv <code>price</code></td><td>poziv <code>price</code></td></tr>
        <tr><td>cene iz baze</td><td>dodatni argumenti kroz obe funkcije</td><td>ništa, polja već postoje</td><td><code>fn</code> postaje <code>Box&lt;dyn Fn&gt;</code></td></tr>
        <tr><td>uz cenu i rok isporuke</td><td>još jedno grananje</td><td>metoda u trait-u; prevodilac traži sve tri</td><td>još jedno polje; prevodilac traži sva tri unosa</td></tr>
        <tr><td>tarifa iz drugog paketa</td><td>ne može</td><td>može</td><td>može</td></tr></tbody></table>`],
      ["Kako to izgleda u standardnoj biblioteci", `
        <p><code>sort_by_key</code>, <code>min_by_key</code> i <code>sort_by</code> su ovaj obrazac: algoritam je gotov, a način poređenja daje pozivalac kao zatvorenje. Ni jedan od njih ne traži da se napravi tip „poredilac“.</p>
        <p>Oblik sa trait-om se vidi kod mape: <code>HashMap&lt;K, V, S&gt;</code> kao treći parametar ima <code>S: BuildHasher</code>, način računanja heša. Tu jedna funkcija nije dovoljna, jer način heširanja ima svoje stanje, i zato je trait.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Enum sa metodom <code>price</code>.</b> Jedno grananje umesto dva, i prevodilac proverava da nijedna vrsta ne nedostaje. Za zatvoren spisak je ravnopravan izbor; razlika je što tarifu spolja ne prima.</li>
        <li><b>Generički parametar,</b> <code>fn cheapest&lt;F: Fn(u32) -&gt; u32&gt;(…)</code>. Odličan kad se strategija zna pri pozivu, kao kod <code>sort_by_key</code>. Ovde nije moguć jer su u istom spisku različite formule.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const S = { client: { x: 20, y: 176, w: 180, h: 60 }, ctx: { x: 20, y: 24, w: 180, h: 60 }, st: { x: 400, y: 24, w: 230, h: 60 }, a: { x: 270, y: 176, w: 140, h: 60 }, b: { x: 430, y: 176, w: 140, h: 60 }, c: { x: 590, y: 176, w: 140, h: 60 } };
  const structure = {
    label: "Uloge u obrascu Strategy i njihovo mesto u Rustu", height: 260,
    frames: () => [
      { on: ["ctx"], say: "<b>Context</b>, ovde <code>Checkout</code>: ima posao koji treba završiti, a jedan korak prepušta drugome." },
      { on: ["ctx", "st"], w: "h", say: "<b>Strategy</b>, ovde <code>trait Tariff</code>: oblik tog koraka. Kad ima samo jednu metodu, to je isto što i <code>fn(u32) -&gt; u32</code>." },
      { on: ["a", "b", "c", "st"], w: "i", say: "<b>ConcreteStrategy</b>: tri načina da se isti korak uradi. Ne znaju jedan za drugog." },
      { on: ["client", "ctx"], w: "c", say: "<b>Klijent</b> bira tarife i predaje ih kasi. Kod obrasca State bi sledeće stanje biralo samo stanje." },
    ],
    draw(f) {
      const st = (k) => (f.on.includes(k) ? "active" : "idle"), w = (k, rest = "idle") => (f.w === k ? "active" : rest);
      return [...box("client", S.client, "run", { lines: ["klijent"], state: st("client") }), ...box("ctx", S.ctx, "Checkout", { lines: ["cheapest()"], state: st("ctx") }), ...box("st", S.st, "trait Tariff", { lines: ["price(kilos)"], state: st("st") }),
        ...box("a", S.a, "Post", { state: st("a") }), ...box("b", S.b, "Courier", { state: st("b") }), ...box("c", S.c, "Locker", { state: st("c") }),
        ...wire("h", S.ctx, S.st, { state: w("h") }), ...["a", "b", "c"].flatMap((k) => wire(`i${k}`, S[k], S.st, { state: w("i", "ghost") })), ...wire("c", S.client, S.ctx, { state: w("c") })];
    },
  };
  const K = [["fn(u32) -> u32", "8 bajtova"], ["impl Fn(u32) -> u32", "koliko i podaci"], ["Box<dyn Fn(u32) -> u32>", "16 + podaci"], ["Box<dyn Tariff>", "16 + podaci"]];
  const Q = [["bira se u radu", [1, 0, 1, 1]], ["pamti brojeve", [0, 1, 1, 1]], ["više metoda", [0, 0, 0, 1]]];
  const holders = {
    label: "Četiri načina da se strategija drži u polju", height: 290,
    frames: () => [
      { at: 0, say: "<code>fn</code> je samo adresa koda. Različite formule mogu u isti spisak, ali nijedna ne može da zapamti cenu iz baze." },
      { at: 1, say: "<code>impl Fn</code> kao parametar: prevodilac za svaku formulu pravi poseban kod. Pamti brojeve i ništa ne alocira, ali različite formule ne mogu u isti spisak." },
      { at: 2, say: "<code>Box&lt;dyn Fn&gt;</code> može i jedno i drugo. Cena su dva pokazivača u polju i podaci na gomili." },
      { at: 3, say: "Sopstveni trait radi sve što i prethodni, a jedini ima <b>više metoda</b>. To je znak da je vreme za obrazac iz knjige." },
    ],
    draw(f) {
      const m = [mark.text("h", 24, 34, "oblik (veličine na 64 bita)", { cls: "label", size: 14 })];
      Q.forEach(([t], j) => m.push(mark.text(`q${j}`, 449 + j * 116, 34, t, { anchor: "middle", size: 13, cls: "strong" })));
      K.forEach(([t, size], i) => {
        const y = 50 + i * 58, on = i === f.at;
        m.push(...box(`k${i}`, { x: 24, y, w: 350, h: 50 }, t, { lines: [size], state: on ? "active" : i < f.at ? "seen" : "idle" }));
        Q.forEach(([, v], j) => m.push(mark.cell(`v${i}${j}`, 394 + j * 116, y, 110, 50, i <= f.at ? (v[i] ? "da" : "ne") : "", { size: 14, state: i <= f.at ? (v[i] ? "found" : "ghost") : "idle" })));
      });
      return m;
    },
  };

  LC.start({
    title: "Strategy", group: "Behavioral", home: "patterns/index.html", strict: true,
    summary: "Jedan korak posla je zamenljiv: način računanja se predaje spolja, a onaj ko ga koristi ne zna koji je.",
    input: {
      fields: [{ id: "offered", label: "ponuđeni načini", size: 28 }, { id: "grams", label: "masa u gramima", size: 7 }],
      presets: [
        { label: "Paket od 6,4 kg", values: { offered: "pošta, kurir, paketomat", grams: "6400" } },
        { label: "Lak paket", values: { offered: "pošta, kurir, paketomat", grams: "800" } },
        { label: "Dve iste cene", values: { offered: "kurir, pošta", grams: "3700" } },
        { label: "Kurir zaista pobeđuje", values: { offered: "pošta, kurir, paketomat", grams: "5000" } },
        { label: "Jedan način", values: { offered: "kurir", grams: "9100" } },
      ],
      parse({ offered, grams }) {
        const list = offered.trim().split(/[\s,]+/).filter(Boolean).map((n) => (n === "posta" ? "pošta" : n));
        const bad = list.find((n) => !T[n]);
        if (bad) throw new Error(`„${bad}“ nije način dostave: ${ALL.join(", ")}.`);
        if (!list.length) throw new Error("Navedi bar jedan način dostave.");
        if (new Set(list).size < list.length) throw new Error("Isti način je naveden dva puta.");
        if (!/^\d{1,5}$/.test(grams.trim()) || Number(grams) < 1 || Number(grams) > 10000) throw new Error("Masa je ceo broj od 1 do 10000 grama.");
        return { offered: list, grams: Number(grams) };
      },
      random(rnd) {
        const order = [...ALL].sort(() => rnd() - 0.5);
        return { offered: order.slice(0, 1 + Math.floor(rnd() * 3)), grams: 1 + Math.floor(rnd() * 10000) };
      },
      // Grananje na dva mesta po opisu bira sa starom cenom kurira (380), a naplaćuje novu.
      valid({ offered, grams }, got, scene) {
        const k = Math.ceil(grams / 1000), now = { pošta: 200 + 60 * k, kurir: k > 2 ? 320 + 30 * k : 380, paketomat: k > 3 ? 500 : 300 }, seen = scene.id === "grananje" ? { ...now, kurir: 380 } : now;
        const low = Math.min(...offered.map((n) => seen[n])), n = offered.find((x) => seen[x] === low);
        return got === `${n}: obećano ${low}, naplaćeno ${now[n]}`;
      },
    },
    scenes: [task, branches, strategy, functions],
    compare,
    deep: {
      title: "Strategy, dublje",
      figures: { "Struktura": structure, "Rešenje": holders },
      article: [
        ["Problem", `
          <p>Posao je uvek isti, osim jednog koraka: uredi spisak, ali po čemu; sačuvaj sliku, ali kojim sažimanjem; naplati dostavu, ali po kojoj tarifi. Taj jedan korak ima više oblika i bira se tokom rada.</p>
          <p>Ako se oblici napišu unutar posla, posao raste sa svakim novim. A ako isti korak treba još negde, oblici se prepišu i tamo.</p>`],
        ["Rešenje", `
          <p>Izdvoj korak, daj mu ulaz i izlaz, i neka ga posao <b>primi</b> umesto da ga sadrži. Posao tada ima prazno mesto određenog oblika, a ko god ga poziva, popunjava to mesto.</p>
          <p>U Rustu to mesto može da bude popunjeno na više načina. Slika ih poredi po onome što umeju.</p>`],
        ["Analogija", `
          <p>Bušilica i burgije. Bušilica zna da okreće i koliko snažno, a ne zna za beton i drvo. Glava prima svaku burgiju sa odgovarajućom drškom. Za nov materijal se kupuje burgija, a ne nova bušilica, i burgija ne mora da zna za ostale u kutiji.</p>`],
        ["Struktura", `
          <ul><li><b>Strategy</b>: <code>trait Tariff</code>, ili samo potpis funkcije.</li>
          <li><b>ConcreteStrategy</b>: <code>Post</code>, <code>Courier</code>, <code>Locker</code>, ili unosi u <code>TARIFFS</code>.</li>
          <li><b>Context</b>: <code>Checkout</code>, odnosno funkcija <code>cheapest</code>.</li>
          <li><b>Klijent</b>: <code>run</code>. On prevodi izbor korisnika u strategiju.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Isti <code>match</code> po vrsti se pojavljuje na više mesta.</li>
          <li>Treba isprobati <b>sve</b> načine i uporediti ih. Spisak strategija se prolazi petljom, a grane u <code>match</code> ne mogu.</li>
          <li>Način bira korisnik ili podešavanje, ili ga daje drugi paket.</li></ul>
          <p>Ne primenjuje se kad su razlike samo u brojevima. Dve pošte sa različitom cenom po kilogramu su dve vrednosti jedne strukture, a ne dve strategije.</p>`],
        ["Kako se implementira", `
          <ol><li>Nađi korak koji se razlikuje i napiši mu potpis. Ulaz neka bude što manji: ovde samo kilogrami, a ne cela porudžbina.</li>
          <li>Ako je to jedna radnja bez podataka, uzmi <code>fn</code>. Ako pamti nešto, <code>Box&lt;dyn Fn&gt;</code>. Ako ima više radnji, trait.</li>
          <li>Kontekst neka vrati <b>izabranu strategiju</b>, a ne njen naziv, da se formula kasnije ne traži ponovo.</li>
          <li>Prevod naziva u strategiju drži na jednom mestu, i neka nepoznat naziv bude <code>None</code>, a ne cena 0.</li>
          <li>Testiraj svaku strategiju zasebno, na granicama: 2 i 3 kilograma za kurira, 3 i 4 za paketomat.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> cena kurira postoji na jednom mestu, pa korpa i kasa ne mogu da se raziđu.</li>
          <li><b>Za:</b> formula se testira bez kase, a kasa sa izmišljenom tarifom koja uvek vraća 99.</li>
          <li><b>Protiv:</b> iz <code>cheapest</code> se ne vidi koje sve tarife postoje. Treba naći mesto gde se spisak sastavlja.</li>
          <li><b>Protiv:</b> svima je isti potpis. Ako jednoj tarifi zatreba i adresa, argument dobijaju sve, i one koje ga ne koriste.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../state/index.html"><b>State</b></a> ima isti crtež, ali stanja znaju jedno za drugo i sama prelaze. Tarifa nikad ne odluči da se zameni drugom.</li>
          <li><a href="../template_method/index.html"><b>Template Method</b></a> rešava isti problem drugačije: kostur je u trait-u, a korak popunjava tip. Strategija se bira tokom rada, a kostur pri pisanju tipa.</li>
          <li><a href="../decorator/index.html"><b>Decorator</b></a> dodaje nešto oko postojećeg računa, a strategija ceo račun zamenjuje. Popust na bilo koju tarifu bio bi dekorator.</li>
          <li><a href="../factory_method/index.html"><b>Factory Method</b></a>: funkcija <code>tariff</code>, koja od naziva pravi objekat, rešava pitanje odakle strategija dolazi.</li><li><a href="../../architecture/microkernel/index.html"><b>Microkernel and plugins</b></a>: više zamenljivih delova odjednom, koje jezgro ne poznaje unapred.</li><li><a href="../../rust_patterns/inject_clock/index.html"><b>Inject the clock</b></a>: sat kao strategija sa jednom metodom, i zašto je često dovoljno proslediti samo <code>now</code>.</li></ul>`],
        ["Više na refactoring.guru", `
          <p>Isti obrazac sa ilustracijama i primerima u drugim jezicima: <a href="https://refactoring.guru/design-patterns/strategy" target="_blank" rel="noopener">Strategy</a>.</p>`],
      ],
    },
  });
})();
