// Look up by &str: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const size = (t) => encodeURIComponent(t).replace(/%../g, "x").length;
  const bytes = (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "bajt" : n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14) ? "bajta" : "bajtova"}`;
  const answerOf = ({ prices, names }) => {
    const found = names.map((n) => prices.find((p) => p.name === n));
    return `${found.reduce((s, p) => s + (p?.price ?? 0), 0)}, nepoznato ${found.filter((p) => !p).length}`;
  };

  // ---------- zajednički crtež ----------
  const ox = (i) => 16 + i * 123, px = (i) => 16 + i * 148, OW = 116, PW = 140, PY = 206;
  const ASK = { x: 16, y: 108, w: 210, h: 50 }, HEAP = { x: 330, y: 108, w: 230, h: 50 };
  /** Gore porudžbina, dole cenovnik. `at` je naziv na redu, `hit` polje cenovnika koje je nađeno. */
  const board = (f, { prices, names }, { key = (n) => n, title = "cenovnik, svaki ključ ima svoja slova" } = {}) => [
    label("lo", 16, 22, "porudžbina, jedan tekst"),
    ...names.map((n, i) => mark.cell(`o${i}`, ox(i), 32, OW, 36, n, { size: 14, state: i === f.at ? "active" : i < f.done ? "seen" : "idle" })),
    ...prices.flatMap((p, i) => box(`p${i}`, { x: px(i), y: PY, w: PW, h: 46 }, key(p.name), { lines: [String(p.price)], size: 13, state: f.hit === i ? "found" : f.at != null && f.miss ? "compare" : "idle" })),
    label("lp", 16, 272, title),
  ];
  const counters = (pairs) => pairs.map(([t, v], i) => mark.text(`n${i}`, 16 + i * 250, 306, `${t}: ${v}`, { size: 14, cls: "strong" }));
  /** Zbir i broj nepoznatih posle prvih `n` naziva. */
  const sums = ({ prices, names }, n) => {
    const found = names.slice(0, n).map((x) => prices.find((p) => p.name === x));
    return { sum: found.reduce((s, p) => s + (p?.price ?? 0), 0), unknown: found.filter((p) => !p).length };
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Porudžbina je tekst, a cenovnik mapa", height: 320,
    lead: "Kupac pošalje spisak naziva u jednom tekstu. Cenovnik je mapa u kojoj je ključ <code>String</code>. Za svaki naziv treba pitati mapu za cenu. Čime se pita?",
    article: [
      ["Šta se tačno traži", `
        <p>Iz porudžbine kao <code>mleko, hleb, sir</code> treba dobiti dva broja: zbir cena, i koliko naziva u cenovniku nema. Velika i mala slova se razlikuju, a razmak oko zareza se ne računa.</p>`],
      ["Zašto je ključ String", `
        <p>Cenovnik živi duže od teksta iz kog je učitan. Zato mapa mora da bude <b>vlasnik</b> slova u svojim ključevima, a to je <code>String</code>. Za pitanje to ne važi: ono traje jedan poziv, a slova već stoje u porudžbini.</p>`],
      ["Odakle zabuna", `
        <p>Tip mape je <code>HashMap&lt;String, u32&gt;</code>, pa deluje da i <code>get</code> traži <code>String</code>. A pri ruci je <code>&amp;str</code>. Prvo što padne na pamet je da se jedno pretvori u drugo.</p>`],
    ],
    frames(input) {
      const { prices, names } = input, f = [{ n: 0, say: `Porudžbina je jedan tekst. Naziva u njoj: ${code(names.length)}, i svaki je samo deo tog teksta.` }];
      names.forEach((n, i) => {
        const hit = prices.findIndex((p) => p.name === n), s = sums(input, i + 1);
        f.push({ at: i, done: i, n: i + 1, hit, miss: hit < 0, say: hit < 0 ? `Za ${code(n)} nema cene. Broji se kao nepoznato.` : `${code(n)} košta ${code(prices[hit].price)}. Zbir je sada ${code(s.sum)}.` });
      });
      f.push({ done: names.length, n: names.length, own: true, say: `U cenovniku svaki ključ ima svoja slova, jer mapa ostaje i kad porudžbine više nema. Pitanje traje samo jedan poziv.` });
      f.push({ done: names.length, n: names.length, own: true, ask: true, answer: answerOf(input), say: `Slova svakog naziva već postoje u porudžbini. Da li ${code(names.length)} pitanja zaista traži i ${code(names.length)} novih kopija?` });
      return f;
    },
    draw(f, input) {
      const s = sums(input, f.n), m = board(f, input);
      if (f.own) m.push(...box("k", ASK, "HashMap<String, u32>", { lines: ["ključ mora da traje"], size: 14, state: "seen" }));
      if (f.ask) m.push(...box("q", HEAP, "get( ? )", { lines: ["pitanje traje jedan poziv"], state: "active" }));
      return [...m, ...counters([["zbir", s.sum], ["nepoznato", s.unknown]])];
    },
  };

  // ---------- 1. nov String ----------
  const byString = {
    id: "string", tab: "1. Nov String", name: "Nov String za svako traženje", file: "by_string", title: "Kopija slova koja živi jedan poziv", height: 320,
    lead: "Naziv je <code>&amp;str</code>, a ključ mape <code>String</code>, pa se napravi <code>String</code>. Odgovor je tačan, a svaka kopija služi jednom i odmah nestane.",
    pro: "Prevodi se odmah, i ne traži da se zna šta je Borrow", con: "Za svako pitanje nov blok na heap-u, i kad naziva u mapi uopšte nema",
    article: [
      ["Šta se plaća", `
        <p><code>to_string</code> traži blok na heap-u, prepiše slova i napravi vlasnika. <code>get</code> ga samo pogleda. Na kraju kruga blok se vraća. Ništa od toga ne utiče na odgovor. Test <code>requests_on_the_picture</code> broji zahteve: tačno po jedan za svaki naziv.</p>`],
      ["Zašto se ovo piše", `
        <p>Obično ga donese poruka prevodioca. Dovoljno je napisati <code>&amp;</code> viška, na primer <code>get(&amp;name)</code> kad je <code>name</code> već <code>&amp;str</code>:</p>
<pre><code>error[E0277]: the trait bound \`String: Borrow&lt;&amp;str&gt;\` is not satisfied
  = help: for that trait implementation, expected \`str\`, found \`&amp;str\`</code></pre>
        <p>Poruka kaže da je pogled jedan previše: trebalo je <code>str</code>, a dobijen je <code>&amp;str</code>. Popravka je <code>get(name)</code>. Sa <code>name.to_string()</code> greška isto nestane, pa kopija ostane u kodu.</p>`],
      ["Niko neće upozoriti", `
        <p>Probano sa clippy 1.91, u podrazumevanim podešavanjima: ni za <code>get(&amp;name.to_string())</code> ni za oblik sa posebnom promenljivom nema primedbe. Ovo se nalazi samo čitanjem.</p>`],
      ["Kada kopija ipak treba", `
        <p>Kad naziv posle pitanja treba i <b>upisati</b> u mapu. Tada vlasnik mora da nastane, samo ne pre nego što se zna da je potreban. O tome je strana <a href="../entry_api/index.html">Entry API instead of double lookup</a>.</p>`],
    ],
    frames(input) {
      const { prices, names } = input, f = [{ n: 0, made: 0, hl: ["pub fn total(prices: &HashMap<String, u32>, order: &str) -> (u32, usize) {"], say: `Cenovnik ima ključeve tipa ${code("String")}. Porudžbina stiže kao ${code("&str")}.` }];
      names.forEach((n, i) => {
        const hit = prices.findIndex((p) => p.name === n);
        f.push({ at: i, done: i, n: i, made: i + 1, key: n, hl: ["let key = name.to_string();"], say: i ? `${code(n)}: opet nov blok i ista slova još jednom.` : `Od ${code(n)} se pravi ${code("String")}: traži se blok na heap-u i u njega se prepiše ${code(bytes(size(n)))}. Ista slova već stoje u porudžbini.` });
        f.push({ at: i, done: i, n: i + 1, made: i + 1, key: n, asked: true, hit, miss: hit < 0, hl: ["match prices.get(&key) {", hit < 0 ? "None => unknown += 1," : "Some(price) => sum += price,"], say: hit < 0 ? `Ovakvog ključa nema, pa je kopija napravljena da bi se dobilo ${code("None")}.` : i ? `Nađeno: ${code(prices[hit].price)}. Kopija je odslužila.` : `${code("get")} je kopiju samo pogledao i našao ${code(prices[hit].price)}. Na kraju kruga ${code("key")} nestaje, i blok sa njim.` });
      });
      f.push({ done: names.length, n: names.length, made: names.length, end: true, answer: answerOf(input), hl: ["(sum, unknown)"], say: `Odgovor je tačan: ${code(answerOf(input))}. Napravljeno je kopija: ${code(names.length)}, a nijedna nije ostala.` });
      return f;
    },
    draw(f, input) {
      const s = sums(input, f.n), m = board(f, input);
      if (f.key) {
        m.push(...box("a", ASK, "key: String", { lines: ["na stack-u"], state: f.asked ? "seen" : "active" }), ...box("h", HEAP, `"${f.key}"`, { lines: [`nov blok, ${bytes(size(f.key))}`], state: f.asked ? "seen" : "compare" }), ...wire("w", ASK, HEAP, { state: "active" }));
        if (f.asked && f.hit >= 0) m.push(mark.link("g", 121, 161, px(f.hit) + PW / 2, PY - 3, { arrow: true, state: "found" }));
      } else if (f.end) m.push(...box("h", HEAP, "sve kopije su puštene", { lines: [`bilo ih je: ${f.made}`], size: 13, state: "ghost" }));
      return [...m, ...counters([["zbir", s.sum], ["nepoznato", s.unknown], ["zahteva za memoriju", f.made]])];
    },
  };

  // ---------- 2. get(&str) ----------
  const VIEW = { x: 16, y: 108, w: 210, h: 50 };
  const byStr = {
    id: "str", tab: "2. get(&str)", name: "get(&str)", file: "by_str", title: "Pita se slovima koja već postoje", height: 320, best: true,
    lead: "<code>get</code> ne traži tip ključa, nego bilo šta što se iz ključa može <b>pozajmiti</b>. Iz <code>String</code>-a se pozajmljuje <code>str</code>, pa se pita pogledom na porudžbinu.",
    pro: "Nijedan zahtev za memoriju, a kod je kraći od onog sa kopijom", con: "Radi samo kad se traženi oblik zaista nalazi u ključu; za par tekstova ne",
    article: [
      ["Šta piše u potpisu", `
<pre><code>pub fn get&lt;Q: ?Sized&gt;(&amp;self, k: &amp;Q) -&gt; Option&lt;&amp;V&gt;
where
    K: Borrow&lt;Q&gt;,
    Q: Hash + Eq,</code></pre>
        <p><code>K</code> je <code>String</code>, a <code>Q</code> bira pozivalac. Ovde je <code>Q = str</code>. Uslov <code>String: Borrow&lt;str&gt;</code> ispunjava standardna biblioteka. Zato <code>get(&amp;tekst)</code> i <code>get("sir")</code> rade nad istom mapom.</p>`],
      ["Zašto je to tačno", `
        <p>Mapa je ključ smestila po hešu <code>String</code>-a, a traži ga po hešu <code>str</code>-a. To sme samo zato što su ta dva broja za ista slova uvek ista. <code>Borrow</code> je obećanje da je tako: heš, jednakost i poredak pozajmljenog oblika isti su kao kod vlasnika.</p>`],
      ["Gde sve važi", `
        <p>Isti uslov imaju <code>contains_key</code>, <code>get_mut</code>, <code>remove</code> i čitanje sa <code>map["sir"]</code>, a tako je i kod <code>HashSet</code> i <code>BTreeMap</code>. Upis nema taj uslov: <code>insert("hleb", 90)</code> je E0308, jer mapa tada stvarno mora da postane vlasnik.</p>`],
      ["Drugi parovi", `
        <table><thead><tr><th>ključ</th><th>pita se sa</th></tr></thead><tbody>
        <tr><td><code>PathBuf</code></td><td><code>&amp;Path</code></td></tr>
        <tr><td><code>Vec&lt;u8&gt;</code></td><td><code>&amp;[u8]</code></td></tr>
        <tr><td><code>Rc&lt;str&gt;</code></td><td><code>&amp;str</code></td></tr>
        <tr><td><code>&amp;str</code></td><td><code>&amp;str</code></td></tr></tbody></table>
        <p>Svaki red je proveren u testu <code>other_pairs_from_std</code>.</p>`],
      ["Zamke", `
        <ul><li><b>Pogled viška.</b> U petlji <code>for name in &amp;names</code> nad nizom <code>&amp;str</code> promenljiva je <code>&amp;&amp;str</code>. <code>get(name)</code> tada prolazi samo sa <code>get(*name)</code>.</li>
        <li><b><code>Vec</code> nema ovo.</b> <code>names.contains("hleb")</code> nad <code>Vec&lt;String&gt;</code> je E0308, jer <code>contains</code> traži baš <code>&amp;String</code>. Umesto kopije: <code>names.iter().any(|n| n == "hleb")</code>.</li></ul>`],
    ],
    frames(input) {
      const { prices, names } = input, f = [{ n: 0, hl: ["for name in order.split(',').map(str::trim) {"], say: `Ista mapa i ista porudžbina. ${code("split")} ne pravi tekstove: svaki ${code("name")} je adresa i dužina unutar porudžbine.` }];
      names.forEach((n, i) => {
        const hit = prices.findIndex((p) => p.name === n);
        if (!i) f.push({ at: i, done: i, n: i, key: n, hl: ["match prices.get(name) {"], say: `${code("get")} dobija pogled na ${code(n)}. Heš se računa od tih slova, i isti je kao heš ${code("String")}-a sa istim slovima.` });
        f.push({ at: i, done: i, n: i + 1, key: n, hit, miss: hit < 0, asked: true, hl: ["match prices.get(name) {", hit < 0 ? "None => unknown += 1," : "Some(price) => sum += price,"], say: hit < 0 ? `${code(n)}: ključa nema. Ni za taj odgovor nije ništa napravljeno.` : i ? `${code(n)}: ${code(prices[hit].price)}. Pogled se pomerio na drugi deo porudžbine.` : `Ključ iz mape pozajmi svoja slova kao ${code("&str")}, pa se porede dva pogleda. Jednaki su: ${code(prices[hit].price)}.` });
      });
      f.push({ done: names.length, n: names.length, end: true, answer: answerOf(input), hl: ["(sum, unknown)"], say: `Isti odgovor, ${code(answerOf(input))}, i nijedan zahtev za memoriju, koliko god naziva bilo.` });
      return f;
    },
    draw(f, input) {
      const s = sums(input, f.n), m = board(f, input);
      if (f.key) {
        m.push(...box("v", VIEW, "name: &str", { lines: [`adresa i dužina ${size(f.key)}`], state: "active" }), mark.link("u", VIEW.x + 60 + f.at * 22, VIEW.y - 3, ox(f.at) + OW / 2, 71, { arrow: true, state: "active" }));
        if (f.asked && f.hit >= 0) m.push(mark.link("g", 121, 161, px(f.hit) + PW / 2, PY - 3, { arrow: true, state: "found" }));
      } else if (f.end) m.push(...box("v", VIEW, "heap: netaknut", { lines: ["nijedna kopija"], state: "found" }));
      return [...m, ...counters([["zbir", s.sum], ["nepoznato", s.unknown], ["zahteva za memoriju", 0]])];
    },
  };

  // ---------- 3. svoj ključ ----------
  const PROMISE = { x: 470, y: 108, w: 274, h: 50 };
  const own = {
    id: "svoj", tab: "3. Svoj tip ključa", name: "Svoj ključ i impl Borrow<str>", file: "own_key", title: "Isto obećanje, ali ga daješ ti", height: 320,
    lead: "Kad je ključ <code>Item</code> umesto golog teksta, pita se isto kao malopre, ali tek pošto se napiše <code>impl Borrow&lt;str&gt;</code>. Prevodilac proveri samo potpis. Obećanje iza njega ne proverava niko.",
    pro: "Ključ ima svoj tip, a za traženje i dalje ništa ne nastaje", con: "Jedno polje više u ključu tiho pokvari traženje; i svaki tekst sme da pita, proveren ili ne",
    article: [
      ["Zašto bez impl-a ne radi", `
        <p><code>Item</code> je nov tip, i o njemu mapa zna samo ono što piše. Bez <code>Borrow&lt;str&gt;</code> poziv <code>prices.get("hleb")</code> je E0308: <i>expected &amp;Item, found &amp;str</i>. Ostalo bi da se napravi <code>Item</code> sa svojim <code>String</code>-om, dakle opet kopija.</p>`],
      ["Šta se obećava", `
        <p>U dokumentaciji piše da <code>Eq</code>, <code>Ord</code> i <code>Hash</code> moraju da budu isti za vlasnika i za pozajmljeno. Kod <code>Item</code>-a jesu: izveden <code>Hash</code> strukture sa jednim poljem prosledi samo to polje. Test <code>key_and_text_hash_alike</code> to proverava na nekoliko tekstova.</p>`],
      ["Kako se pokvari", `
        <p>Neko doda drugo polje, na primer <code>pieces: u32</code>, a <code>derive</code> ostane. Sada u heš ključa ulaze i slova i broj komada, a u heš pitanja samo slova. Sve se prevodi, a <code>get("sir")</code> vraća <code>None</code> i kad sir postoji. Test <code>second_field_breaks_the_promise</code> to ponavlja nad 2.000 mapa. Pogodi se tek poneka, slučajno, i to je gore nego da ne radi nikad.</p>`],
      ["Kada ne pisati Borrow", `
        <ul><li><b>Kad jednakost nije jednakost teksta.</b> Ključ koji ne razlikuje velika i mala slova ne sme da se pozajmi kao <code>str</code>. Zašto, nacrtano je na strani <a href="../hash_eq_contract/index.html">Hash and Eq that agree</a>.</li>
        <li><b>Kad tip postoji da bi zabranio neproveren tekst.</b> Uz <code>Borrow&lt;str&gt;</code> mapu sme da pita bilo ko, bilo čim. Slovo viška u nazivu tada nije greška, nego „nema ga“.</li></ul>`],
      ["Zašto ne AsRef", `
        <p><code>AsRef&lt;str&gt;</code> takođe daje <code>&amp;str</code>, ali ne obećava ništa o hešu i jednakosti. Zato mapa traži baš <code>Borrow</code>. Tip sme da ima oba, a koji se piše zavisi od toga da li obećanje važi.</p>`],
    ],
    frames(input) {
      const { prices, names } = input, f = [];
      f.push({ n: 0, ask: true, hl: ["pub struct Item(pub String);"], say: `Ključ je sada ${code("Item")}. Mapa ne zna da je unutra tekst, pa bi ${code("get(name)")} bio E0308.` });
      f.push({ n: 0, ask: true, promise: true, hl: ["impl Borrow<str> for Item {", "&self.0"], say: `${code("impl Borrow<str>")} pokazuje mapi slova iznutra. Time se tvrdi i da je njihov heš isti kao heš celog ključa.` });
      names.forEach((n, i) => {
        const hit = prices.findIndex((p) => p.name === n);
        f.push({ at: i, done: i, n: i + 1, key: n, hit, miss: hit < 0, promise: true, hl: ["match prices.get(name) {", hit < 0 ? "None => unknown += 1," : "Some(price) => sum += price,"], say: hit < 0 ? `${code(n)}: ključa nema, i ništa nije napravljeno.` : i ? `${code(n)}: ${code(prices[hit].price)}, opet samo pogledom.` : `Heš od slova ${code(n)} vodi pravo do ključa ${code(`Item("${n}")`)}. ${code("Item")} za pitanje nije nastao.` });
      });
      f.push({ n: names.length, done: names.length, trap: true, hl: ["#[derive(Debug, PartialEq, Eq, Hash)]"], say: `Zamka: doda se drugo polje, a ${code("derive")} ga sam uključi u heš. Ključ i tekst tada daju različite brojeve, i traženje skoro uvek promaši. Bez ijedne greške pri prevođenju.` });
      f.push({ n: names.length, done: names.length, promise: true, end: true, answer: answerOf(input), hl: ["(sum, unknown)"], say: `Dok je polje jedno, obećanje važi: ${code(answerOf(input))}, bez zahteva za memoriju. Test koji poredi dva heša ga čuva.` });
      return f;
    },
    draw(f, input) {
      const s = sums(input, f.n), m = board(f, input, { key: (n) => `Item("${n}")`, title: "cenovnik, ključ je Item" });
      if (f.trap) m.push(...box("v", { ...VIEW, w: 330 }, "Item { name, pieces }", { lines: ["derive(Hash) hešira oba polja"], state: "compare" }), ...box("b", PROMISE, "heš(Item) ≠ heš(str)", { lines: ["obećanje ne važi"], state: "compare" }));
      else {
        m.push(...box("v", VIEW, "name: &str", { lines: [f.key ? `adresa i dužina ${size(f.key)}` : "deo porudžbine"], state: f.key || f.ask ? "active" : "seen" }));
        m.push(...box("b", PROMISE, f.promise ? "heš(Item) = heš(str)" : "Item: Borrow<str>?", { lines: [f.promise ? "obećava impl Borrow<str>" : "nije napisano, E0308"], state: f.end ? "found" : f.promise ? (f.key ? "seen" : "active") : "compare" }));
        if (f.key) m.push(mark.link("u", VIEW.x + 60 + f.at * 22, VIEW.y - 3, ox(f.at) + OW / 2, 71, { arrow: true, state: "active" }));
        if (f.key && f.hit >= 0) m.push(mark.link("g", 121, 161, px(f.hit) + PW / 2, PY - 3, { arrow: true, state: "found" }));
      }
      return [...m, ...counters([["zbir", s.sum], ["nepoznato", s.unknown], ["zahteva za memoriju", 0]])];
    },
  };

  const compare = {
    verdictTitle: "Izabrano: get(&str)",
    verdict: () => `<p>Sva tri rešenja daju isti odgovor. Prvo za svako pitanje traži nov blok na heap-u, a druga dva nijedan; to broji test. Pošto je <code>get(name)</code> i kraće od pravljenja kopije, za ključ tipa <code>String</code> nema šta da se bira.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad je ključ sastavljen od dva teksta. <code>HashMap&lt;(String, String), u32&gt;</code> se ne može pitati parom <code>(&amp;str, &amp;str)</code> (E0308). Izlaz je mapa u mapi; slika je u tabu „Dublje“.</li>
      <li><b>I gde još:</b> kad se naziv koji ne postoji odmah i upisuje. <code>get</code> pa <code>insert</code> traže isto mesto dvaput, a <code>entry</code> jednom.</li>
      <li><b>Goli tekst je i slabiji tip.</b> Mapu sa ključem <code>String</code> sme da pita svaki tekst, i pogrešno otkucan je samo „nema ga“. Ako to smeta, ključ treba da bude svoj tip, sa trećim rešenjem ili bez njega.</li>
      <li><b>Brzina ovde nije merena.</b> Srodno merenje, brojač sa ključem <code>String</code>, stoji na strani <a href="../entry_api/index.html">Entry API instead of double lookup</a>.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>nov String</th><th>get(&amp;str)</th><th>svoj ključ</th></tr></thead><tbody>
        <tr><td>cena po gradu i nazivu</td><td>dve kopije po pitanju</td><td>mapa u mapi</td><td>mapa u mapi</td></tr>
        <tr><td>velika i mala slova isto</td><td>kopija sa malim slovima</td><td>pitanje mora prvo da se sredi</td><td>ključ sređen pri pravljenju</td></tr>
        <tr><td>nepoznat naziv se upisuje</td><td>kopija se preda mapi</td><td><code>get_mut</code>, pa <code>insert</code> kad ga nema</td><td>isto</td></tr>
        <tr><td>ključ dobija drugo polje</td><td>promena tipa, javi prevodilac</td><td>promena tipa, javi prevodilac</td><td><b>tiho promašuje</b> dok se <code>Borrow</code> ne ukloni</td></tr>
        <tr><td><code>BTreeMap</code> umesto <code>HashMap</code></td><td>isto</td><td>isto</td><td>i <code>Ord</code> mora da se slaže</td></tr></tbody></table>`],
      ["Odakle ideja", `
        <p>Primer u dokumentaciji traita <code>Borrow</code> je baš <code>HashMap</code>: ključ koji se čuva kao <code>String</code>, a traži se sa <code>&amp;str</code>. Tu je i protivprimer, ključ koji ne razlikuje velika i mala slova, sa zaključkom da takav tip ne sme da ima <code>Borrow&lt;str&gt;</code>.</p>
        <p>Paket <code>hashbrown</code> za isto pitanje ima trait <code>Equivalent</code>: poredi se pitanje sa ključem, a da ključ ne mora ništa da pozajmi. Zato tamo može i sopstveni tip od dva <code>&amp;str</code>, uz uslov da heš bude isti. To ovde nije probano.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>HashMap&lt;&amp;str, u32&gt;</code>.</b> Ni ključevi nisu kopije, ali mapa tada ne sme da nadživi tekst iz kog su. Dobro za račun unutar jedne funkcije.</li>
        <li><b>Jedan ključ <code>"Niš/hleb"</code> za par.</b> Radi, ali se za svako pitanje sklapa nov tekst, i razdvojni znak ne sme da se pojavi u nazivu.</li>
        <li><b><code>Cow&lt;str&gt;</code> kao ključ.</b> I on se pita sa <code>&amp;str</code>, a koristan je kad su samo neki ključevi kopije.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const steps = {
    label: "Šta get uradi sa pitanjem", height: 250,
    frames: () => [
      { k: 0, say: "Pitanje je <code>&amp;Q</code>, ovde <code>&amp;str</code>. Ključevi u mapi su <code>K</code>, ovde <code>String</code>. To su dva različita tipa." },
      { k: 1, say: "Prvi korak: heš se računa od <b>pitanja</b>. Zato <code>Q: Hash</code>. Mesto u mapi je nekad izračunato od <code>String</code>-a, pa oba broja moraju da budu ista." },
      { k: 2, say: "Drugi korak: ključ na tom mestu se <b>pozajmi</b> kao <code>&amp;str</code>. To je <code>K: Borrow&lt;Q&gt;</code>, i ništa se ne kopira." },
      { k: 3, say: "Treći korak: dva <code>&amp;str</code> se porede, <code>Q: Eq</code>. Slova su ista, i vraća se cena." },
    ],
    draw({ k }) {
      const Q = { x: 16, y: 30, w: 200, h: 54 }, H = { x: 280, y: 30, w: 200, h: 54 }, K = { x: 544, y: 30, w: 200, h: 54 }, B = { x: 544, y: 160, w: 200, h: 54 }, E = { x: 280, y: 160, w: 200, h: 54 };
      const m = [...box("q", Q, '"sir"', { lines: ["pitanje, &str"], state: k === 0 ? "active" : "seen" }), ...box("k", K, 'String("sir")', { lines: ["ključ u mapi"], state: k === 0 ? "active" : k === 1 ? "found" : "seen" }), ...box("h", H, "heš od slova", { lines: ["vodi do mesta"], state: k === 1 ? "active" : k > 1 ? "seen" : "ghost" }), ...box("b", B, "key.borrow()", { lines: ["&str na ista slova"], state: k === 2 ? "active" : k > 2 ? "seen" : "ghost" }), ...box("e", E, '"sir" == "sir"', { lines: ["dva pogleda"], state: k === 3 ? "found" : "ghost" })];
      if (k >= 1) m.push(...wire("w1", Q, H, { state: k === 1 ? "active" : "idle" }), ...wire("w2", H, K, { state: k === 1 ? "active" : "idle" }));
      if (k >= 2) m.push(...wire("w3", K, B, { state: k === 2 ? "active" : "idle" }));
      if (k >= 3) m.push(...wire("w4", B, E, { state: "active" }), ...wire("w5", Q, E, { state: "active" }));
      return m;
    },
  };
  const pair = {
    label: "Ključ od dva teksta", height: 260,
    frames: () => [
      { k: 0, say: "Cena zavisi od grada i naziva, pa je ključ par. U njemu su dva <code>String</code>-a, svaki sa adresom, dužinom i kapacitetom." },
      { k: 1, say: "Pri ruci su dva <code>&amp;str</code>. <code>Borrow</code> mora da vrati pogled na nešto <b>što u ključu već stoji</b>, a par <code>(&amp;str, &amp;str)</code> tamo ne postoji. Zato <code>get(&amp;(\"Niš\", \"hleb\"))</code> daje E0308." },
      { k: 2, say: "Mapa u mapi: prvo pitanje je samo grad. <code>String</code> pozajmi <code>str</code>, kao i do sada." },
      { k: 3, say: "Drugo pitanje je naziv, u mapi tog grada. Dva traženja umesto jednog, i nijedna kopija. Cena: svaki grad ima svoju tabelu u memoriji." },
    ],
    draw({ k }) {
      const P = { x: 16, y: 44, w: 330, h: 54 }, Q = { x: 414, y: 44, w: 330, h: 54 }, O = { x: 16, y: 176, w: 200, h: 54 }, I = { x: 290, y: 176, w: 200, h: 54 }, R = { x: 564, y: 176, w: 180, h: 54 };
      const m = [label("l1", 16, 30, "ključ je par"), ...box("p", P, "(String, String)", { lines: ["adresa, dužina, kapacitet, dvaput"], state: k === 0 ? "active" : k === 1 ? "compare" : "dim" })];
      if (k >= 1) m.push(...box("q", Q, '("Niš", "hleb")', { lines: ["(&str, &str): adresa i dužina, dvaput"], state: k === 1 ? "compare" : "dim" }));
      if (k >= 2) m.push(label("l2", 16, 160, "mapa u mapi"), ...box("o", O, 'get("Niš")', { lines: ["mapa po gradu"], state: k === 2 ? "active" : "seen" }), ...box("i", I, 'get("hleb")', { lines: ["mapa po nazivu"], state: k === 3 ? "active" : "idle" }), ...wire("w1", O, I, { state: "active" }));
      if (k >= 3) m.push(...box("r", R, "90", { lines: ["cena"], state: "found" }), ...wire("w2", I, R, { state: "found" }));
      return m;
    },
  };

  LC.start({
    title: "Look up by &str", group: "Ownership and borrowing", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Mapa sa ključem String pita se pogledom na tekst: get(name) umesto get(&name.to_string()), a Borrow kaže kada to sme.",
    input: {
      fields: [{ id: "prices", label: "cenovnik", size: 30 }, { id: "order", label: "porudžbina", size: 34 }],
      presets: [
        { label: "Jedan naziv nepoznat", values: { prices: "hleb=90, mleko=140, sir=620", order: "mleko, hleb, sir, kafa, hleb" } },
        { label: "Veliko slovo", values: { prices: "Sir=620, jaja=240", order: "sir, Sir, jaja" } },
        { label: "Pet artikala", values: { prices: "so=60, ulje=210, brašno=95, čaj=180, med=900", order: "čaj, med, so, čaj, ulje, med" } },
        { label: "Ništa nije nađeno", values: { prices: "hleb=90", order: "burek, jogurt" } },
      ],
      parse({ prices, order }) {
        const okName = (n) => /^[A-Za-zČĆŽŠĐčćžšđ]{1,8}$/.test(n);
        const list = prices.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const got = /^(\S+?)\s*=\s*(\d{1,5})$/.exec(t);
          if (!got || !okName(got[1])) throw new Error(`„${t}“: piši naziv=cena, naziv do osam slova, cena do pet cifara.`);
          return { name: got[1], price: Number(got[2]) };
        });
        if (!list.length || list.length > 5) throw new Error("Za prikaz: od jednog do pet artikala u cenovniku.");
        if (new Set(list.map((p) => p.name)).size < list.length) throw new Error("Isti naziv je dvaput u cenovniku.");
        const names = order.split(",").map((t) => t.trim()).filter(Boolean), bad = names.find((n) => !okName(n));
        if (bad) throw new Error(`„${bad}“: naziv ima najviše osam slova.`);
        if (!names.length || names.length > 6) throw new Error("Za prikaz: od jednog do šest naziva u porudžbini.");
        return { prices: list, names };
      },
      random(rnd) {
        const all = ["hleb", "mleko", "sir", "Sir", "čaj", "so", "paprika", "ulje"], int = (n) => Math.floor(rnd() * n), pool = [...all];
        const prices = Array.from({ length: 1 + int(5) }, () => ({ name: pool.splice(int(pool.length), 1)[0], price: int(2000) }));
        return { prices, names: Array.from({ length: 1 + int(6) }, () => all[int(all.length)]) };
      },
      valid({ prices, names }, answer) {
        const map = new Map(prices.map((p) => [p.name, p.price]));
        let sum = 0, unknown = 0;
        for (const n of names) if (map.has(n)) sum += map.get(n); else unknown++;
        return answer === `${sum}, nepoznato ${unknown}`;
      },
    },
    scenes: [task, byString, byStr, own],
    compare,
    deep: {
      title: "Look up by &str, dublje",
      figures: { "Struktura": steps, "Rešenje": pair },
      article: [
        ["Problem", `
          <p>Mapa mora da poseduje svoje ključeve, a onaj ko pita ne poseduje ništa: ima deo zahteva, red iz fajla ili stalan tekst iz programa. Kad bi <code>get</code> tražio tačno tip ključa, svako pitanje bi moralo da napravi vlasnika samo da bi ga odmah bacilo.</p>`],
        ["Rešenje", `
          <p><code>get</code> je generički i po pitanju. Prima svaki tip koji se iz ključa može pozajmiti, uz obećanje da su heš i jednakost isti. Za <code>String</code> je to <code>str</code>. Slika pokazuje i granicu: pozajmiti se može samo ono što u ključu zaista postoji.</p>`],
        ["Analogija", `
          <p>Knjiga se u biblioteci traži po naslovu. Dovoljno je da naslov pročitaš sa papirića, pa i preko tuđeg ramena. Ne moraš prvo da odštampaš primerak knjige da bi pitao da li je imaju. Ali na papiriću mora da piše <b>isto</b> ono po čemu su je složili na policu.</p>`],
        ["Struktura", `
          <ul><li><b><code>K</code></b>: tip ključa, vlasnik. <code>String</code> ili <code>Item</code>.</li>
          <li><b><code>Q</code></b>: oblik u kome se pita. <code>str</code>.</li>
          <li><b><code>K: Borrow&lt;Q&gt;</code></b>: ključ ume da pokaže <code>Q</code> u sebi.</li>
          <li><b>Obećanje</b>: isti heš, ista jednakost, isti poredak. Prevodilac ga ne proverava, pa ga proverava test.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Kod svakog čitanja mape ili skupa čiji je ključ vlasnik: <code>String</code>, <code>PathBuf</code>, <code>Vec&lt;u8&gt;</code>.</li>
          <li>Kod brisanja i izmene postojećeg zapisa.</li>
          <li>Kod sopstvenog ključa sa jednim poljem, kad je dozvoljeno pitati običnim tekstom.</li></ul>
          <p>Ne primenjuje se pri upisu, ni kad pitanje treba prvo proveriti ili srediti.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Potraži <code>get(&amp;</code>, <code>contains_key(&amp;</code> i <code>remove(&amp;</code> uz koje stoji <code>to_string</code>, <code>to_owned</code>, <code>String::from</code> ili <code>clone</code>.</li>
          <li>Izbaci kopiju. Ako prevodilac javi <code>Borrow&lt;&amp;str&gt;</code>, imaš jedan <code>&amp;</code> previše.</li>
          <li>Ako funkcija prima <code>&amp;String</code> samo zbog mape, neka prima <code>&amp;str</code>.</li>
          <li>Za svoj tip napiši <code>impl Borrow&lt;str&gt;</code> samo ako su <code>Eq</code> i <code>Hash</code> izvedeni iz tog jednog polja, i uz njega test koji poredi dva heša.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> pitanje ne traži memoriju, ni kad je odgovor „nema ga“.</li>
          <li><b>Za:</b> funkcija oko mape može da primi <code>&amp;str</code>, pa ni njen pozivalac ne pravi kopiju.</li>
          <li><b>Protiv:</b> poruka prevodioca o <code>Borrow</code> se teško čita prvi put.</li>
          <li><b>Protiv:</b> kod svog tipa obećanje čuva samo pažnja i test.</li>
          <li><b>Protiv:</b> par, trojka i struktura od više tekstova ne mogu ovako.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../entry_api/index.html"><b>Entry API instead of double lookup</b></a>: kad se posle pitanja i upisuje.</li>
          <li><a href="../hash_eq_contract/index.html"><b>Hash and Eq that agree</b></a>: isto obećanje, između heša i jednakosti jednog ključa.</li>
          <li><a href="../borrow_not_clone/index.html"><b>Borrow instead of clone</b></a>: isto pravilo za argumente funkcija.</li>
          <li><a href="../flexible_params/index.html"><b>Flexible parameters</b></a>: <code>AsRef</code> i <code>Into</code>, kad funkcija prima više oblika.</li>
          <li><a href="../newtype/index.html"><b>Newtype</b></a>: zašto bi ključ uopšte imao svoj tip.</li>
          <li><a href="../../memory/string_slices/index.html"><b>String slices</b></a>: šta je <code>&amp;str</code> u memoriji.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/borrow/trait.Borrow.html" target="_blank" rel="noopener">Borrow</a>, <a href="https://doc.rust-lang.org/std/collections/struct.HashMap.html#method.get" target="_blank" rel="noopener">HashMap::get</a>, <a href="https://doc.rust-lang.org/std/convert/trait.AsRef.html" target="_blank" rel="noopener">AsRef</a> i <a href="https://docs.rs/hashbrown/latest/hashbrown/trait.Equivalent.html" target="_blank" rel="noopener">hashbrown::Equivalent</a>.</p>`],
      ],
    },
  });
})();
