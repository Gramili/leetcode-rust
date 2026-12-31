// Associated types vs generic parameters: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 330;
  /** Sve vrednosti iz računa, redom kojim nastaju. */
  const values = ({ length, count, width, price }) => {
    const strip = length * count, floor = strip * width;
    return { length, count, width, price, strip, floor, money: floor * price, ares: Math.floor(floor / 100) };
  };
  const V = (type, n) => ({ type, n });

  // ---------- zajednički crtež: jedno množenje gore, spisak impl-ova dole ----------
  const COL = [[16, 150], [182, 160], [358, 160]], TX = 536;
  /**
   * `f.calc` je [levo, desno, rezultat]; svako je { type, n } ili tekst. `f.rows` je spisak { c: [tip, desno, rezultat], s }:
   * `s` je stanje po koloni, ili jedno za sve. `f.box` je [naslov, redovi, stanje], desno od spiska.
   */
  const board = (heads) => (f) => {
    const m = [];
    [["l", 16, 200], ["r", 264, 190], ["o", 508, 236]].forEach(([k, x, w], i) => {
      const v = f.calc?.[i];
      if (v == null) return;
      const known = typeof v === "object";
      m.push(...box(k, { x, y: 24, w, h: 56 }, known ? String(v.n) : v, { lines: [known ? v.type : i === 2 ? "tip nije određen" : "nije dozvoljeno"], size: 18, state: known ? (i === 2 ? "found" : "active") : "compare" }));
      if (i) m.push(mark.text(`s${i}`, x - 24, 58, i === 1 ? "×" : "=", { anchor: "middle", size: 20 }));
    });
    if (!f.rows?.length) return m;
    heads.forEach((h, i) => m.push(label(`h${i}`, COL[i][0], 118, h)));
    f.rows.forEach((r, i) => r.c.forEach((t, k) => {
      const state = Array.isArray(r.s) ? r.s[k] : r.s ?? "idle";
      m.push(mark.cell(`${r.key ?? r.c.join("-")}_${k}`, COL[k][0], 130 + i * 46, COL[k][1], 36, t, { size: 14, state }));
    }));
    if (f.box) m.push(...box("bx", { x: TX, y: 130, w: 208, h: 30 + 20 * f.box[1].length }, f.box[0], { lines: f.box[1], size: 15, state: f.box[2] }));
    return m;
  };
  const KNOWN = ["active", "active", "found"];

  // ---------- 0. zadatak ----------
  const FACTS = [["Meters", "u32", "Meters"], ["Meters", "Meters", "Area"], ["Area", "Price", "Money"]];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Množenje u kome svaki korak daje drugi tip", height: H,
    lead: "Veštačka trava se kupuje u trakama. Dužina trake puta broj traka je dužina, dužina puta širina je površina, a površina puta cena je iznos. Jedna operacija, tri različita rezultata.",
    article: [
      ["Šta se tačno traži", `
        <p>Dati su dužina jedne trake u metrima, broj traka, širina trake u metrima i cena kvadratnog metra. Traži se iznos u dinarima, tako da svaka veličina ima svoj tip i da se pogrešno množenje ne prevede.</p>
        <p>Zašto uopšte posebni tipovi, objašnjava <a href="../newtype/index.html">Newtype</a>. Ovde je pitanje kako da se napiše <b>trait</b> koji ih množi.</p>`],
      ["Dva tipa koja trait mora da pomene", `
        <p>Trait za množenje, pored levog tipa, ima još dva: šta stoji desno i šta izlazi. Oba mogu da se napišu na dva načina:</p>
        <ul><li><b>kao parametar</b>, <code>trait Times&lt;Rhs&gt;</code>. Isti tip može da ima više <code>impl</code>-ova, po jedan za svako <code>Rhs</code>.</li>
        <li><b>kao pridruženi tip</b>, <code>type Output;</code> unutra. Svaki <code>impl</code> ga odredi jednom, i pozivalac ga ne bira.</li></ul>`],
    ],
    frames(input) {
      const v = values(input), row = (k, s) => FACTS.slice(0, k).map((c, i) => ({ c, s: s?.(i) ?? "idle" })), f = [];
      f.push({ calc: [V("Meters", v.length)], say: `Jedna traka je duga ${code(v.length)} m. Tip joj je ${code("Meters")}, a ne go broj.` });
      f.push({ calc: [V("Meters", v.length), V("u32", v.count), V("Meters", v.strip)], rows: row(1, () => KNOWN), say: `Broj traka je ${code(v.count)}. Dužina puta <b>broj</b> ostaje dužina: ${code(v.strip)} m.` });
      f.push({ calc: [V("Meters", v.strip), V("Meters", v.width), V("Area", v.floor)], rows: row(2, (i) => (i === 1 ? KNOWN : "seen")), say: `Traka je široka ${code(v.width)} m. Levo je opet ${code("Meters")}, ali sada je i desno dužina, pa izlazi površina: ${code(v.floor)} m².` });
      f.push({ calc: [V("Area", v.floor), V("Price", v.price), V("Money", v.money)], rows: row(3, (i) => (i === 2 ? KNOWN : "seen")), say: `Površina puta cena daje iznos: ${code(v.money)} din. Tri reda opisuju sva dozvoljena množenja.` });
      f.push({ calc: [V("Money", v.money)], rows: row(3, (i) => (i < 2 ? ["active", "compare", "idle"] : "idle")), box: ["šta stoji desno?", ["dva odgovora"], "compare"], say: `Prvo pitanje: ako se zna samo da je levo ${code("Meters")}, šta sme da stoji desno? <b>Dva odgovora.</b> Bira onaj ko piše račun.` });
      f.push({ calc: [V("Money", v.money)], rows: row(3, (i) => (i === 1 ? KNOWN : "idle")), box: ["šta izlazi?", ["jedan odgovor"], "found"], say: `Drugo pitanje: ako se znaju i levo i desno, šta izlazi? <b>Jedan odgovor</b>, i u računu nema ko da ga bira.` });
      f.push({ calc: [V("Money", v.money)], rows: row(3, () => ["active", "compare", "found"]), box: ["trait", ["desno: ?", "rezultat: ?"], "active"], answer: v.money, say: `Iznos je ${code(v.money)} din. Ostaje da se obe uloge zapišu u trait. Zapis kao parametar i zapis kao pridruženi tip izgledaju kao stvar ukusa, dok neko ne doda još jedan ${code("impl")}.` });
      return f;
    },
    draw: board(["levo", "desno", "rezultat"]),
  };

  // ---------- 1. sve parametri ----------
  const ARES = ["Meters", "Meters", "Ares"];
  const params = {
    id: "parametri", tab: "1. Sve parametri", name: "Times<Rhs, Out>", file: "all_params", title: "I rezultat je parametar, pa mora neko da ga izabere", height: H,
    time: "O(1)", space: "O(1)",
    lead: "Oba tipa stoje u uglastim zagradama. Najslobodniji oblik: svaka kombinacija sme da ima svoj <code>impl</code>. Upravo ta sloboda kasnije zasmeta.",
    pro: "Jedini oblik u kome isti par sme da ima više rezultata, kad pozivalac to zaista bira", con: "Drugi impl za isti par obara pozive koji ga ne pominju, a rezultat se vuče kroz svaki opšti potpis",
    article: [
      ["Zašto ovo dugo izgleda ispravno", `
        <p>Dok za <code>Meters</code> puta <code>Meters</code> postoji samo jedan <code>impl</code>, prevodilac ga nađe i iz njega pročita rezultat. Nijedan tip ne mora da se napiše, i kod izgleda isto kao sa pridruženim tipom. Test <code>single_impl_hides_the_problem</code> to pokazuje.</p>`],
      ["Šta se desi kad stigne drugi impl", `
        <p>Neko za dvorišta doda množenje koje daje are. Njegov kod je ispravan i prevodi se. Padne poziv u drugom fajlu, koji niko nije dirao:</p>
        <pre><code>error[E0283]: type annotations needed
   let floor = strip.times(width);
       ^^^^^         ----- type must be known at this point
note: multiple \`impl\`s satisfying
      \`Meters: Times&lt;Meters, _&gt;\` found</code></pre>
        <p>Greška je kod pozivaoca, a uzrok kod onoga ko je dodao <code>impl</code>. Za biblioteku to znači da dodavanje jednog <code>impl</code>-a kvari tuđe programe.</p>`],
      ["U lancu je još gore", `
        <p>Povratni tip poslednjeg koraka ne pomaže međurezultatu. <code>a.times(b).times(price)</code> daje E0282 i kad piše da je kraj <code>Money</code>: nad nepoznatim tipom se ne može ni potražiti metoda. Ostaje da se lanac prekine, kao u <code>cost</code>, ili da se piše <code>Times::&lt;_, Area&gt;::times(a, b)</code>.</p>`],
      ["Kada je parametar za rezultat ipak ispravan", `
        <p>Kad pozivalac zaista bira. <code>"7".parse::&lt;u8&gt;()</code>, <code>collect::&lt;Vec&lt;_&gt;&gt;()</code> i <code>into()</code> su baš to: isti ulaz, više smislenih rezultata, i u svim tim pozivima tip negde mora da piše. Cena je ista, ali se ovde plaća za nešto.</p>`],
      ["Složenost", `
        <p>Sve tri varijante rade ista tri množenja. O tipovima se odlučuje pri prevođenju, pa u programu koji radi od njih ne ostaje nikakav trag.</p>`],
    ],
    frames(input) {
      const v = values(input), f = [];
      const rows = (more, s) => [FACTS[0], FACTS[1], ...(more ? [ARES] : []), FACTS[2]].map((c, i) => ({ c, s: s?.(i) ?? "idle" }));
      f.push({ calc: [V("Meters", v.length)], rows: rows(false), hl: ["pub trait Times<Rhs, Out> {"], say: `Tri ${code("impl")}-a za tri množenja. U traitu su i desna strana i rezultat parametri, dakle nešto što pozivalac može da izabere.` });
      f.push({ calc: [V("Meters", v.length), V("u32", v.count), V("Meters", v.strip)], rows: rows(false, (i) => (i === 0 ? KNOWN : "idle")), hl: ["let strip = length.times(n);", "impl Times<u32, Meters> for Meters {"], say: `Levo je ${code("Meters")}, desno ${code("u32")}. Odgovara samo jedan red, pa prevodilac iz njega pročita i rezultat.` });
      f.push({ calc: [V("Meters", v.strip), V("Meters", v.width), V("Area", v.floor)], rows: rows(false, (i) => (i === 1 ? KNOWN : "idle")), hl: ["impl Times<Meters, Area> for Meters {"], say: `I za dve dužine odgovara samo jedan red. Za sada bi i ${code("let floor = strip.times(width);")} radilo, bez napisanog tipa.` });
      f.push({ calc: [V("Meters", v.strip), V("Meters", v.width), "?"], rows: rows(true, (i) => (i === 1 || i === 2 ? ["active", "active", "compare"] : "idle")), box: ["E0283", ["type annotations needed"], "compare"], hl: ["impl Times<Meters, Ares> for Meters {"], say: `Neko za veća dvorišta doda rezultat u arima. Isti poziv sada odgovara <b>dvama</b> redovima: ${code(`Area(${v.floor})`)} ili ${code(`Ares(${v.ares})`)}. Prevodilac neće da pogađa.` });
      f.push({ calc: [V("Meters", v.strip), V("Meters", v.width), V("Area", v.floor)], rows: rows(true, (i) => (i === 1 ? KNOWN : i === 2 ? "dim" : "idle")), box: ["let floor: Area", ["bira pozivalac"], "active"], hl: ["let floor: Area = strip.times(width);"], say: `Popravka je kod pozivaoca: napiše se ${code(": Area")}. Isto mora svuda gde se množe dve dužine, a rezultat nije određen nečim drugim.` });
      f.push({ calc: [V("Area", v.floor), V("Price", v.price), V("Money", v.money)], rows: rows(true, (i) => (i === 3 ? KNOWN : "idle")), hl: ["impl Times<Price, Money> for Area {", "floor.times(price)"], say: `Pošto je ${code("floor")} sada sigurno ${code("Area")}, i poslednji korak je jednoznačan.` });
      f.push({ calc: [V("Money", v.money)], rows: rows(true, (i) => (i === 2 ? "compare" : "seen")), box: ["uzrok i greška", ["nisu u istom fajlu"], "compare"], answer: v.money, hl: ["pub trait Times<Rhs, Out> {"], say: `Iznos je tačan, ${code(v.money)} din. Ali red koji je sve pokvario preveo se bez reči, a greška je izašla kod nekog drugog.` });
      return f;
    },
    draw: board(["impl za", "Rhs", "Out"]),
  };

  // ---------- 2. sve pridruženo ----------
  const associated = {
    id: "pridruzeni", tab: "2. Sve pridruženo", name: "type Rhs i type Output", file: "all_associated", title: "I desna strana je pridružena, pa sme da bude samo jedna", height: H,
    time: "O(1)", space: "O(1)",
    lead: "Suprotna krajnost: u uglastim zagradama nema ničega. Svaki tip jednom kaže sa čim se množi i šta dobija, i posle se tipovi nigde ne pišu.",
    pro: "Pozivalac nikad ne piše tip; opšti kod nosi samo jedan parametar", con: "Tip ima jedan jedini impl, pa se Meters množi ili brojem ili dužinom, a nikako i jednim i drugim",
    article: [
      ["Zašto sme samo jedan impl", `
        <p>Trait bez parametara je jedno pitanje: „da li se <code>Meters</code> množi“. Odgovor može da bude samo jedan. Pridruženi tipovi su deo odgovora, a ne deo pitanja, pa drugačiji <code>type Rhs</code> ne pravi drugi trait:</p>
        <pre><code>error[E0119]: conflicting implementations of
              trait \`Times\` for type \`Meters\`</code></pre>
        <p>Kod parametara je obrnuto: <code>Times&lt;u32&gt;</code> i <code>Times&lt;Meters&gt;</code> su dva različita pitanja.</p>`],
      ["Šta se onda radi", `
        <p>Za množenje brojem mora da se smisli drugi trait, ovde <code>Scale</code>, sa drugim imenom metode. Radi, i nije strašno za dva slučaja. Za treći (dužina puta sila, na primer) treba i treći trait, a funkcija koja prima „bilo šta što se množi sa T“ više ne može da se napiše.</p>`],
      ["Kada je baš ovo ispravno", `
        <p>Kad tip zaista ima samo jedan odgovor. <code>Iterator</code> je takav: iterator slova daje slova. Zato <code>for</code> ne mora da pita šta izlazi, a <code>fn f&lt;I: Iterator&gt;</code> ima jedan parametar umesto dva.</p>`],
      ["Složenost", `
        <p>Ista tri množenja kao i kod ostalih. Razlika je samo u tome šta sme da se napiše.</p>`],
    ],
    frames(input) {
      const v = values(input), f = [], base = [FACTS[1], FACTS[2]], extra = { c: FACTS[0], key: "scale" };
      const rows = (s, more) => [...base.map((c, i) => ({ c, s: s?.(i) ?? "idle" })), ...(more ? [{ ...extra, s: more }] : [])];
      f.push({ calc: [V("Meters", v.length)], rows: rows(), hl: ["pub trait Times {"], say: `Trait nema parametara. ${code("Meters")} je već rekao: množim se sa ${code("Meters")} i dajem ${code("Area")}.` });
      f.push({ calc: [V("Meters", v.length), String(v.count)], rows: rows((i) => (i === 0 ? ["active", "compare", "idle"] : "idle")), box: ["E0308", ["očekivan Meters", "stigao u32"], "compare"], hl: ["type Rhs = Meters;"], say: `Prvi korak je već problem: ${code(`length.times(${v.count})`)}. Desna strana je zauvek ${code("Meters")}, a ${code(v.count)} je broj traka.` });
      f.push({ calc: [V("Meters", v.length), String(v.count)], rows: rows((i) => (i === 0 ? ["compare", "idle", "idle"] : "idle"), ["compare", "idle", "idle"]), box: ["E0119", ["conflicting", "implementations"], "compare"], hl: ["impl Times for Meters {"], say: `Probamo još jedan ${code("impl Times for Meters")}, sa ${code("type Rhs = u32")}. Ne može: za jedan tip trait bez parametara ima jedan odgovor.` });
      f.push({ calc: [V("Meters", v.length), V("u32", v.count), V("Meters", v.strip)], rows: rows(null, KNOWN), box: ["trait Scale", ["metoda scale"], "active"], hl: ["impl Scale for Meters {"], say: `Zaobilazak je drugi trait, ${code("Scale")}. Sada ide ${code(`length.scale(${v.count})`)}, i dužina je ${code(v.strip)} m.` });
      f.push({ calc: [V("Meters", v.strip), V("Meters", v.width), V("Area", v.floor)], rows: rows((i) => (i === 0 ? KNOWN : "idle"), "seen"), box: ["trait Times", ["metoda times"], "active"], hl: ["type Output = Area;"], say: `Dve dužine: ${code("Output")} piše u ${code("impl")}-u, i niko ne pita koji je tip. Ovaj deo radi bolje nego sa parametrima.` });
      f.push({ calc: [V("Area", v.floor), V("Price", v.price), V("Money", v.money)], rows: rows((i) => (i === 1 ? KNOWN : "idle"), "seen"), box: ["trait Times", ["metoda times"], "active"], hl: ["impl Times for Area {"], say: `I površina ima jedan odgovor: puta cena, daje iznos. Ko bi hteo površinu puta broj stanova, opet bi morao kroz ${code("Scale")}.` });
      f.push({ calc: [V("Money", v.money)], rows: rows(() => "seen", "seen"), box: ["jedno množenje", ["dva traita", "dva imena"], "compare"], answer: v.money, hl: ["length.scale(n).times(width).times(price)"], say: `Iznos je ${code(v.money)} din, bez ijednog napisanog tipa. Cena je što ista operacija ima dva imena, jer desna strana ima više odgovora, a zapis dozvoljava jedan.` });
      return f;
    },
    draw: board(["impl za", "Rhs", "Output"]),
  };

  // ---------- 3. podeljeno ----------
  const split = {
    id: "podeljeno", tab: "3. Podeljeno", name: "Mul<Rhs> sa type Output", file: "split", title: "Desno bira pozivalac, rezultat bira impl", height: H, best: true,
    time: "O(1)", space: "O(1)",
    lead: "Desna strana ima više odgovora, pa je parametar. Rezultat za dati par ima jedan, pa je pridružen. Baš tako je napisan <code>std::ops::Mul</code>, i zato ga ovde samo koristimo.",
    pro: "Koliko god desnih strana treba, a kad su levo i desno poznati, zna se i rezultat", con: "Drugi rezultat za isti par ne može, a drugi celobrojni Rhs obara pozive sa golim brojem",
    article: [
      ["Ideja", `
        <pre><code>pub trait Mul&lt;Rhs = Self&gt; {
    type Output;
    fn mul(self, rhs: Rhs) -&gt; Self::Output;
}</code></pre>
        <p>Parametar je deo pitanja: „da li se <code>Meters</code> množi <i>sa <code>u32</code></i>“. Pridruženi tip je deo odgovora: „da, i dobija se <code>Meters</code>“. Pravilo iz toga je kratko: <b>ono što se zna pre poziva je parametar, a ono što iz toga sledi je pridruženo.</b></p>`],
      ["Zašto se međurezultat uvek zna", `
        <p>Levi tip je poznat, desni piše u računu, a za taj par sme da postoji samo jedan <code>impl</code>. Dakle, i <code>Output</code> je određen, i postaje levi tip sledećeg koraka. Isto važi za ceo lanac, ma koliko bio dugačak.</p>`],
      ["Kad neko doda drugi rezultat", `
        <p>Drugi <code>impl Mul&lt;Meters&gt; for Meters</code>, sa <code>type Output = Ares</code>, dobije E0119 odmah, na redu gde je napisan. Isti zahtev je u prvom rešenju prošao, a pukao kod pozivaoca. Ovde grešku vidi onaj ko može da je ispravi: ari dobiju svoju metodu, na primer <code>floor.to_ares()</code>.</p>`],
      ["Zamke", `
        <ul><li><b>Zamena mesta je drugi par.</b> <code>3 * length</code> traži <code>impl Mul&lt;Meters&gt; for u32</code>. Dozvoljen je, jer je <code>Meters</code> naš tip, ali mora da se napiše.</li>
        <li><b><code>Rhs = Self</code> je podrazumevano.</b> <code>T: Mul</code> znači „množi se sa samim sobom“, a ne „množi se sa bilo čim“.</li>
        <li><b><code>T: Mul</code> ne kaže da izlazi <code>T</code>.</b> Za to se piše <code>T: Mul&lt;Output = T&gt;</code>.</li>
        <li><b>Goli broj desno.</b> Dok postoji samo <code>Mul&lt;u32&gt;</code>, <code>length * 3</code> radi. Kad se doda i <code>Mul&lt;u8&gt;</code>, broj <code>3</code> više nema iz čega da dobije tip, uzme se <code>i32</code>, i poziv daje E0277. Dakle, i parametar <code>Rhs</code> ima istu slabost, samo ređe, jer desna strana obično ima svoj tip.</li>
        <li><b>Dva otvorena mesta u istom izrazu.</b> <code>total % n.into()</code> daje E0284: <code>into</code> ne zna šta da napravi, jer <code>u64</code> desno prima više tipova. Ovde pomaže <code>u64::from(n)</code>.</li></ul>`],
      ["Složenost", `
        <p>Tri množenja. Tipovi <code>Meters</code>, <code>Area</code> i <code>Money</code> su omotači oko jednog <code>u32</code>.</p>`],
    ],
    frames(input) {
      const v = values(input), f = [];
      const rows = (s, more) => [...FACTS.map((c, i) => ({ c, s: s?.(i) ?? "idle" })), ...(more ? [{ c: ARES, s: more }] : [])];
      f.push({ calc: [V("Meters", v.length)], rows: rows(), hl: ["use std::ops::Mul;"], say: `${code("Mul<Rhs>")} iz biblioteke: ${code("Rhs")} je parametar, ${code("Output")} pridružen. ${code("Meters")} ima dva ${code("impl")}-a, i to je dozvoljeno, jer se ${code("Rhs")} razlikuje.` });
      f.push({ calc: [V("Meters", v.length), V("u32", v.count)], rows: rows((i) => (i < 2 ? ["active", i ? "dim" : "active", "idle"] : "idle")), box: ["Mul<u32>", ["bira račun"], "active"], hl: ["impl Mul<u32> for Meters {"], say: `${code("length * n")}: levo je ${code("Meters")}, a desna strana bira red. Desno je ${code("u32")}, pa ostaje prvi.` });
      f.push({ calc: [V("Meters", v.length), V("u32", v.count), V("Meters", v.strip)], rows: rows((i) => (i === 0 ? KNOWN : "idle")), box: ["Output", ["bira impl"], "found"], hl: ["type Output = Meters;"], say: `U tom redu piše i rezultat: ${code("Meters")}, ${code(v.strip)} m. Pozivalac ga nije birao.` });
      f.push({ calc: [V("Meters", v.strip), V("Meters", v.width), V("Area", v.floor)], rows: rows((i) => (i === 1 ? KNOWN : "idle")), box: ["Mul<Meters>", ["isti levi tip", "drugi red"], "active"], hl: ["impl Mul<Meters> for Meters {"], say: `Isti znak i isti levi tip, ali je desno dužina. Zato drugi red i drugi rezultat, ${code(v.floor)} m².` });
      f.push({ calc: [V("Area", v.floor), V("Price", v.price), V("Money", v.money)], rows: rows((i) => (i === 2 ? KNOWN : "idle")), box: ["Mul<Price>", ["levo je Area"], "active"], hl: ["impl Mul<Price> for Area {"], say: `${code("Area")} je stigla iz prethodnog koraka, pa ni ovde ništa ne mora da se napiše.` });
      f.push({ calc: [V("Money", v.money)], rows: rows((i) => (i === 1 ? ["compare", "compare", "idle"] : "seen"), "compare"), box: ["E0119", ["conflicting", "implementations"], "compare"], answer: v.money, hl: ["length * n * width * price"], say: `Kad neko pokuša da za isti par doda i are, prevodilac odbija <b>njegov</b> red. Račun ${code("length * n * width * price")} ostaje ispravan.` });
      f.push({ calc: [V("Money", v.money)], rows: rows(() => ["active", "active", "found"]), box: ["levo i desno znaju", ["rezultat sledi"], "found"], answer: v.money, hl: ["length * n * width * price"], say: `Iznos je ${code(v.money)} din, bez ijednog napisanog tipa i sa jednim imenom za množenje.` });
      return f;
    },
    draw: board(["impl za", "Rhs", "Output"]),
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: parametar za desnu stranu, pridružen rezultat",
    verdict: () => `<p>Sva tri računaju isti iznos. Razlikuju se po tome šta se desi kad stigne još jedan <code>impl</code>. Sa svim parametrima greška izađe kod pozivaoca koji ništa nije menjao. Sa svim pridruženim tipovima dužina ne može da se množi i brojem i dužinom. Podela prati stvarno stanje: desnih strana ima više, a rezultat za dati par je jedan.</p>
      <ul><li><b>Pitanje za svaki tip u traitu:</b> kad se zna sve ostalo, može li da postoji više od jednog odgovora? Ako može, parametar. Ako ne može, pridruženi tip.</li>
      <li><b>Gde izabrano gubi:</b> kad isti par zaista ima dva ravnopravna rezultata, a pozivalac bira. Tada pridruženi tip smeta i treba <code>From&lt;T&gt;</code> ili trait sa parametrom, kao kod <code>collect</code>.</li>
      <li><b>I <code>Rhs</code> može da zatreba dopisan tip:</b> posle drugog celobrojnog <code>impl</code>-a <code>length * 3</code> prestane da se prevodi. Pridruživanje rezultata štiti rezultat, a ne i desnu stranu.</li>
      <li><b>Kad trait uopšte ne treba:</b> ako se množenje dešava na jednom mestu, obična metoda <code>Meters::area(self, width: Meters) -&gt; Area</code> je kraća od svega ovoga.</li>
      <li><b>Brzina nije merena.</b> Razlika postoji samo pri prevođenju.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>sve parametri</th><th>sve pridruženo</th><th>podeljeno</th></tr></thead><tbody>
        <tr><td>dužina puta novi tip, npr. sila</td><td>nov <code>impl</code></td><td>nov trait</td><td>nov <code>impl</code></td></tr>
        <tr><td>drugi rezultat za isti par</td><td>nov <code>impl</code>, i dopisan tip kod pozivalaca</td><td>E0119</td><td>E0119, pa metoda sa imenom</td></tr>
        <tr><td>opšta funkcija „kvadrat od T“</td><td><code>&lt;T: Times&lt;T, O&gt; + Copy, O&gt;</code></td><td>samo ako je <code>Rhs = T</code></td><td><code>&lt;T: Mul + Copy&gt; -&gt; T::Output</code></td></tr>
        <tr><td>lanac od deset množenja</td><td>tip kod svakog neodređenog para</td><td>bez tipova</td><td>bez tipova</td></tr>
        <tr><td>znak <code>*</code> umesto metode</td><td>ne može</td><td>ne može</td><td>već radi</td></tr></tbody></table>`],
      ["Kako je u standardnoj biblioteci", `
        <ul><li><b>Samo pridružen:</b> <code>Iterator::Item</code>, <code>Deref::Target</code>, <code>FromStr::Err</code>.</li>
        <li><b>Samo parametar:</b> <code>From&lt;T&gt;</code>, <code>AsRef&lt;T&gt;</code>, <code>FromIterator&lt;A&gt;</code>, <code>PartialEq&lt;Rhs&gt;</code>.</li>
        <li><b>Oba:</b> <code>Mul&lt;Rhs&gt;</code> i <code>Index&lt;Idx&gt;</code> sa <code>Output</code>, <code>TryFrom&lt;T&gt;</code> sa <code>Error</code>.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Opšta metoda umesto opšteg traita.</b> <code>fn read&lt;R&gt;(&amp;self) -&gt; R</code> obećava da radi za <i>svako</i> <code>R</code>, a to je mnogo više od „za nekoliko“.</li>
        <li><b>Pridružen tip sa parametrom,</b> <code>type Item&lt;'a&gt;</code>. Potreban je kad rezultat pozajmljuje iz samog objekta. Posebna tema.</li>
        <li><b>Pridružene konstante.</b> Isto pravilo, samo za vrednost: <code>u8::MAX</code> bira onaj ko piše tip.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const CALL = { x: 16, y: 40, w: 170, h: 60 }, IMPL = { x: 574, y: 40, w: 170, h: 60 }, RHS = { x: 290, y: 24, w: 180, h: 40 }, OUT = { x: 290, y: 130, w: 180, h: 40 };
  const who = {
    label: "Ko popunjava koje mesto", height: 200,
    frames: () => [
      { on: 0, say: "Trait <code>Mul</code> ima dva prazna mesta: <code>Rhs</code> i <code>Output</code>. Pitanje je ko ih popunjava." },
      { on: 1, say: "<b>Pozivalac</b> popuni <code>Rhs</code> samim tim što je desno napisao <code>width</code>. Može i nešto drugo, i tada se bira drugi <code>impl</code>." },
      { on: 2, say: "Par <code>Meters</code>, <code>Meters</code> vodi do tačno jednog <code>impl</code>-a." },
      { on: 3, say: "<b>Onaj ko piše <code>impl</code></b> popunio je <code>Output</code>, jednom, davno pre poziva." },
      { on: 4, say: "Rezultat se vrati pozivaocu kao gotova činjenica. Da je i <code>Output</code> parametar, ova strelica bi išla obrnuto: pozivalac bi morao da kaže šta očekuje." },
    ],
    draw(f) {
      const link = (k, a, b, n) => (f.on >= n ? wire(k, a, b, { state: f.on === n ? "active" : "seen" }) : []);
      return [
        ...box("c", CALL, "pozivalac", { lines: ["length * width"], state: f.on === 1 || f.on === 4 ? "active" : "idle" }),
        ...box("i", IMPL, "impl", { lines: ["za Meters"], state: f.on === 2 || f.on === 3 ? "active" : "idle" }),
        mark.cell("r", RHS.x, RHS.y, RHS.w, RHS.h, f.on ? "Rhs = Meters" : "Rhs = ?", { size: 14, state: f.on === 1 ? "active" : f.on ? "seen" : "ghost" }),
        mark.cell("o", OUT.x, OUT.y, OUT.w, OUT.h, f.on > 2 ? "Output = Area" : "Output = ?", { size: 14, state: f.on > 2 ? "found" : "ghost" }),
        ...link("w1", CALL, RHS, 1), ...link("w2", RHS, IMPL, 2), ...link("w3", IMPL, OUT, 3), ...link("w4", OUT, CALL, 4),
      ];
    },
  };
  const table = (f, heads, rows, xs, ws, state) => {
    const m = heads.map((h, i) => label(`h${i}`, xs[i], 24, h));
    rows.slice(0, f.at + 1).forEach((r, i) => r.forEach((t, k) => m.push(mark.cell(`c${i}${k}`, xs[k], 36 + i * 46, ws[k], 36, t, { size: 13, state: i === f.at ? state(r, k) : "seen" }))));
    return m;
  };
  const STD = [["Iterator", "nema", "Item"], ["From<T>", "T", "nema"], ["Mul<Rhs>", "Rhs", "Output"], ["TryFrom<T>", "T", "Error"], ["FromIterator<A>", "A", "nema"]];
  const known = {
    label: "Isto pitanje na poznatim traitima", height: 270,
    frames: () => [
      { at: 0, say: "<code>Chars</code> daje slova, i ništa drugo. Jedan odgovor, pa je <code>Item</code> pridružen. Da je parametar, petlja <code>for</code> ne bi znala šta je <code>x</code> čim neko doda drugi <code>impl</code>." },
      { at: 1, say: "<code>u64</code> može da nastane iz <code>u8</code>, iz <code>u32</code>, iz <code>bool</code>. Više odgovora, i bira onaj ko ima vrednost u ruci. Zato je <code>T</code> parametar." },
      { at: 2, say: "Desnih strana ima više, a rezultat po paru jedan. Oba načina u istom traitu." },
      { at: 3, say: "Isto kao <code>From</code>, ali može da ne uspe. Vrsta greške sledi iz para, pa je pridružena." },
      { at: 4, say: "<code>Vec&lt;char&gt;</code> i <code>String</code> se oba skupljaju iz slova, a <code>String</code> i iz <code>char</code> i iz <code>&amp;str</code>. Zato je <code>A</code> parametar, a kod <code>collect</code> ciljni tip mora negde da piše." },
    ],
    draw: (f) => table(f, ["trait", "parametar", "pridružen tip"], STD, [16, 270, 510], [236, 222, 222], (r, k) => (k === 0 ? "active" : r[k] === "nema" ? "idle" : "found")),
  };
  const DRAG = [["fn last<S: Source>(s: &S) -> S::Reading", "fn last<S: Source<R>, R>(s: &S) -> R"], ["struct Log<S> { source: S }", "struct Log<S, R>: E0392"], ["impl<S: Source> Log<S>", "impl<S: Source<R>, R> Log<S>: E0207"]];
  const drag = {
    label: "Kako se suvišan parametar vuče kroz program", height: 190,
    frames: () => [
      { at: 0, say: "Trait <code>Source</code> čita senzor, i svaki senzor ima jednu vrstu očitavanja. Ako je ona ipak parametar, svaka opšta funkcija dobija <code>R</code> koje niko ne bira." },
      { at: 1, say: "Struktura koja drži senzor nema polje tipa <code>R</code>, pa prevodilac javlja <i>type parameter `R` is never used</i>. Izlaz je polje <code>PhantomData&lt;R&gt;</code>, koje postoji samo zbog zapisa." },
      { at: 2, say: "A bez <code>R</code> u strukturi ne može ni <code>impl</code>: <i>the type parameter `R` is not constrained</i>. Parametar mora da se nosi svuda, od traita do poslednjeg korisnika." },
    ],
    draw: (f) => table(f, ["type Reading u traitu", "Source<R>"], DRAG, [10, 382], [360, 368], (r, k) => (k === 0 ? "found" : "compare")),
  };

  const one = (text, name, hi) => {
    if (!/^\s*\d{1,4}\s*$/.test(text) || +text > hi) throw new Error(`${name}: ceo broj od 0 do ${hi}.`);
    return +text;
  };
  LC.start({
    title: "Associated types vs generic parameters", group: "Traits and dispatch", home: "rust_patterns/index.html", strict: true,
    summary: "Tip koji bira pozivalac je parametar traita, a tip koji iz toga sledi je pridružen; zamenjene uloge daju E0283 ili E0119.",
    input: {
      fields: [{ id: "length", label: "dužina trake (m)", size: 4 }, { id: "count", label: "broj traka", size: 4 }, { id: "width", label: "širina (m)", size: 4 }, { id: "price", label: "din/m²", size: 6 }],
      presets: [
        { label: "Četiri trake", values: { length: "25", count: "4", width: "2", price: "900" } },
        { label: "Jedna traka", values: { length: "6", count: "1", width: "4", price: "750" } },
        { label: "Celo dvorište", values: { length: "40", count: "15", width: "2", price: "300" } },
        { label: "Nijedna traka", values: { length: "4", count: "0", width: "2", price: "900" } },
      ],
      parse: (v) => ({ length: one(v.length, "Dužina", 50), count: one(v.count, "Broj traka", 20), width: one(v.width, "Širina", 10), price: one(v.price, "Cena", 5000) }),
      random(rnd) {
        const int = (n) => Math.floor(rnd() * (n + 1));
        return { length: int(50), count: int(20), width: int(10), price: int(5000) };
      },
      valid: ({ length, count, width, price }, answer) => answer === [length, count, width, price].reduce((a, b) => a * b),
    },
    scenes: [task, params, associated, split],
    compare,
    deep: {
      title: "Associated types vs generic parameters, dublje",
      figures: { "Struktura": who, "Rešenje": known, "Prednosti i mane": drag },
      article: [
        ["Problem", `
          <p>Trait često mora da pomene još neki tip: šta izlazi, šta ulazi, kakva je greška. Rust za to ima dva zapisa koji na prvom primeru rade isto. Razlika se vidi tek kasnije: ili kad neko doda drugi <code>impl</code>, ili kad opšti kod počne da nosi parametre koje niko ne bira.</p>`],
        ["Rešenje", `
          <p>Za svaki takav tip postavi pitanje: <b>kad se zna sve ostalo, koliko odgovora može da postoji?</b> Jedan: pridruženi tip, bira ga onaj ko piše <code>impl</code>. Više: parametar, bira ga pozivalac.</p>
          <p>Prevodiocu to govori isto što i čitaocu. Kod pridruženog tipa on sme da ga <i>pročita</i> čim zna ostale, a kod parametra mora da čeka da ga neko odredi.</p>`],
        ["Analogija", `
          <p>Menjačnica i lična karta. Datum rođenja u ličnoj karti je pridružen: jedan je, upisan jednom, i niko na šalteru ne pita koji želiš. Valuta u menjačnici je parametar: za iste dinare može da se dobije više toga, pa službenik ne može da nastavi dok ne kažeš šta hoćeš.</p>`],
        ["Struktura", `
          <ul><li><b>Parametar traita</b>, <code>trait Mul&lt;Rhs&gt;</code>: deo imena traita. <code>Mul&lt;u32&gt;</code> i <code>Mul&lt;Meters&gt;</code> su dva traita, pa tip sme da ima oba.</li>
          <li><b>Pridruženi tip</b>, <code>type Output;</code>: polje koje <code>impl</code> popuni. Čita se kao <code>T::Output</code>, a zahteva se kao <code>T: Mul&lt;Output = T&gt;</code>.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li><b>Pridružen:</b> element kolekcije, vrsta greške, rezultat operacije, tip očitavanja jednog senzora.</li>
          <li><b>Parametar:</b> iz čega se pravi, sa čim se poredi, čime se indeksira.</li></ul>
          <p>Ako se ne zna, kreni od pridruženog tipa. Kad je pogrešan, prevodilac to kaže odmah, sa E0119, kod onoga ko piše drugi <code>impl</code>. Pogrešan parametar ćuti dok ne pukne kod nekog drugog.</p>`],
        ["Kako se implementira", `
          <ol><li>Napiši dva stvarna <code>impl</code>-a za isti tip. Ako drugi nema smisla, tip je pridružen.</li>
          <li>Napiši jedan lanac poziva bez ijednog tipa. Ako se ne prevodi, neki rezultat je parametar, a ne bi trebalo da bude.</li>
          <li>Napiši jednu opštu funkciju. Parametar koji stoji u potpisu, a pozivalac ga nikad svesno ne bira, treba da bude pridružen.</li>
          <li>Iza <code>dyn</code> pridruženi tip mora da se navede: <code>Box&lt;dyn Iterator&lt;Item = u32&gt;&gt;</code>. Bez toga je E0191.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Pridružen, za:</b> opšti kod ima jedan parametar manje, i tip međurezultata se uvek zna.</li>
          <li><b>Pridružen, protiv:</b> drugi odgovor za isti tip ne može nikako, sem kroz omotač ili drugi trait.</li>
          <li><b>Parametar, za:</b> koliko god <code>impl</code>-ova, i to i za tipove koje će tek neko drugi napisati.</li>
          <li><b>Parametar, protiv:</b> gde nema iz čega da se zaključi, tip se piše rukom, i svaki opšti potpis ga nosi.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../newtype/index.html"><b>Newtype</b></a>: zašto <code>Meters</code> uopšte nije <code>u32</code>.</li>
          <li><a href="../dispatch/index.html"><b>Enum, dyn or generics for dispatch</b></a>: kada trait uopšte treba da bude opšti, a kada <code>dyn</code>.</li>
          <li><a href="../custom_iterator/index.html"><b>Custom iterator instead of returning a Vec</b></a>: <code>type Item</code> u sopstvenom iteratoru.</li>
          <li><a href="../../patterns/abstract_factory/index.html"><b>Abstract Factory</b></a>: porodica delova vezana pridruženim tipovima.</li>
          <li><a href="../../memory/generics/index.html"><b>Generics</b></a>: šta od opšteg koda ostane u gotovom programu.</li><li><a href="../blanket_impl/index.html"><b>Blanket implementation</b></a>: kad se dva opšta <code>impl</code>-a sudare.</li><li><a href="../bounds_on_impl/index.html"><b>Bounds on impl, not on struct</b></a>: polje tipa <code>I::Item</code> je jedan od slučajeva kad uslov mora na samu strukturu</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/book/ch20-02-advanced-traits.html" target="_blank" rel="noopener">Advanced Traits</a>, <a href="https://doc.rust-lang.org/reference/items/associated-items.html#associated-types" target="_blank" rel="noopener">Associated types</a>, <a href="https://doc.rust-lang.org/std/ops/trait.Mul.html" target="_blank" rel="noopener">std::ops::Mul</a>, <a href="https://doc.rust-lang.org/error_codes/E0283.html" target="_blank" rel="noopener">E0283</a> i <a href="https://doc.rust-lang.org/error_codes/E0119.html" target="_blank" rel="noopener">E0119</a>.</p>`],
      ],
    },
  });
})();
