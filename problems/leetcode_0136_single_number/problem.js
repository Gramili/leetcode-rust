// Single Number: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 52, GAP = 10;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const mid = (i, n) => left(i, n) + S / 2;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const tick = () => { const seen = new Set(); return (k) => !seen.has(k) && !!seen.add(k); };

  // ---------- zajedničko ----------
  /** Nezavisno od scena: jedini broj koji se javlja tačno jednom. */
  const loner = (nums) => nums.find((x) => nums.filter((y) => y === x).length === 1);
  /** Parovi mesta sa istim brojem, redom kojim se prvi član javlja. */
  const pairsOf = (nums) => nums.flatMap((x, i) => { const j = nums.indexOf(x, i + 1); return j > i && nums.indexOf(x) === i ? [[i, j]] : []; });
  /** Osam najnižih bitova; za brojeve od −128 do 127 to je ceo dvojni komplement. */
  const bits8 = (v) => Array.from({ length: 8 }, (_, k) => (v >> (7 - k)) & 1);
  const b8 = (v) => bits8(v).join("");
  const ROW = 70;
  const counter = (text) => mark.text("count", W / 2, 28, text, { anchor: "middle", cls: "label", size: 15 });
  const label = (key, x, y, text, anchor = "start") => mark.text(key, x, y, text, { anchor, cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const row = (nums, state, y = ROW, key = (i) => "c" + i, at = (i) => i) => nums.map((v, i) => mark.cell(key(i), left(at(i), nums.length), y, S, S, v, { sub: at(i), size: 19, state: state(i) }));
  const arc = (key, a, b, n, state) => mark.arc(key, mid(a, n), mid(b, n), ROW - 6, { state });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 230,
    lead: "Svaki broj u nizu <code>nums</code> se javlja tačno dvaput, osim jednog, koji se javlja jednom. Vrati taj broj. Rešenje treba da bude linearno i da koristi stalnu dodatnu memoriju.",
    frames({ nums }) {
      const n = nums.length, pairs = pairsOf(nums), one = loner(nums), at = nums.indexOf(one), f = [];
      f.push({ say: `Niz ima ${n} ${plural(n, "broj", "broja", "brojeva")}. ${n === 1 ? "Jedini broj je ujedno i usamljen." : `To je ${pairs.length} ${plural(pairs.length, "par", "para", "parova")} i još jedan broj: dužina je uvek neparna.`}` });
      if (pairs.length) {
        const far = pairs.find(([a, b]) => b - a > 1);
        f.push({ pairs, say: `Lukovi spajaju jednake brojeve. ${far ? `Članovi para ne moraju da budu susedi: ${nums[far[0]]} stoji na mestima ${far[0]} i ${far[1]}. Zato se ne može samo porediti svaki broj sa sledećim.` : "Ovde su parovi susedi, ali zadatak to ne garantuje."}` });
        if (one === 0 || pairs.some(([a]) => nums[a] === 0)) f.push({ pairs, zero: true, say: `U nizu je i nula. Ona je običan broj kao i ostali, ali je i početna vrednost mnogih zbirova, pa je dobra zamka za proveru.` });
      }
      f.push({ pairs, at, done: true, answer: one, text: `odgovor: ${one}`, say: `Broj ${one} na mestu ${at} nema para, pa je on odgovor. Vraća se sam broj, a ne njegovo mesto. Pitanje je samo kako ga naći bez petlje u petlji i bez pomoćne tabele.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length;
      return [counter(`brojeva: ${n}`), ...(f.pairs || []).map(([a, b]) => arc(`p${a}`, a, b, n, f.done ? "dim" : "seen")),
        ...row(nums, (i) => (i === f.at ? "found" : f.zero && nums[i] === 0 ? "compare" : f.pairs?.some(([a, b]) => a === i || b === i) ? (f.done ? "dim" : "seen") : "idle")), ...formula(200, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>U kutiji su čarape u parovima, i jedna čarapa bez para. Treba naći nju. Čarape su izmešane, pa par ne mora da stoji zajedno.</p>
        <pre>nums = [2,2,1]      ->  1
nums = [4,1,2,1,2]  ->  4
nums = [1]          ->  1</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Brojeva ima od 1 do 30.000.</b> Dužina je uvek neparna.</li>
        <li><b>Vrednosti su od −30.000 do 30.000.</b> Mogu da budu negativne i nula.</li>
        <li><b>Svaki broj se javlja tačno dvaput, osim jednog.</b> Nema broja koji se javlja triput ili četiri puta. Na tome počiva najkraće rešenje.</li></ul>`],
      ["Šta se dodatno traži", `
        <p>Zadatak traži <b>linearno vreme</b> i <b>stalnu dodatnu memoriju</b>. Prebrojavanje u mapi je linearno, ali pamti polovinu niza. Uređivanje ne traži memoriju, ali nije linearno. Tek jedna osobina operacije ${concept("xor", "XOR")} daje oba odjednom.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Poređenje sa susedom bez uređivanja.</b> Parovi ne stoje zajedno.</li>
        <li><b>Nula kao znak „nije nađeno“.</b> Tražen broj može da bude baš 0.</li>
        <li><b>Zbir.</b> Zbir svih brojeva ne kaže ništa dok se ne zna koji su parovi; tek „dvaput zbir različitih minus zbir svih“ radi, a za to treba skup.</li></ul>`],
      ["Četiri puta do odgovora", `
        <ol><li>za svaki broj prebroj koliko ih ima u celom nizu;</li>
        <li>uredi niz, pa čitaj u parovima;</li>
        <li>pamti skup brojeva viđenih neparan broj puta;</li>
        <li>XOR svih brojeva, jer se par poništi.</li></ol>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Za svaki broj prebroj ceo niz", height: 230,
    time: "O(n²)", space: "O(1)",
    lead: "Uzme se broj, pa se prođe ceo niz i prebroje jednaki. Ako ga ima samo jednom, to je odgovor.",
    pro: "Doslovno prati tekst zadatka, bez ikakve dodatne memorije", con: "Za svaki broj čita ceo niz, pa je kvadratno",
    why: [["Prednost", "Lako se proveri, pa služi kao merilo za ostala rešenja."], ["Mana", "Za 30.000 brojeva do 900 miliona poređenja."]],
    frames({ nums }) {
      const n = nums.length, f = [], first = tick(); let reads = 0;
      f.push({ reads, hl: ["pub fn single_number(nums: Vec<i32>) -> i32 {"], say: "Uzima se broj po broj sleva, i za svaki se broji koliko puta se javlja u <b>celom</b> nizu." });
      for (let i = 0; i < n; i++) {
        const x = nums[i], same = nums.flatMap((y, j) => (y === x ? [j] : [])); reads += n;
        if (same.length === 1) { f.push({ i, same, reads, done: true, answer: x, text: `broj ${x}: jednom  →  ${x}`, hl: ["return x;"], say: `Broj ${x} se javlja samo jednom. To je odgovor. Pročitano je ${reads} ${plural(reads, "broj", "broja", "brojeva")}, iako ih niz ima ${n}.` }); return f; }
        f.push({ i, same, reads, text: `broj ${x}: ${same.length} puta`, hl: ["let count = nums.iter().filter(|&&y| y == x).count();"], say: first("pair") ? `Broj ${x} sa mesta ${i} ima par na mestu ${same.find((j) => j !== i)}. Da bi se to znalo, pročitan je ceo niz, svih ${n} brojeva.` : first("again") && same[0] < i ? `Broj ${x} je već proveren kad je bio na mestu ${same[0]}, ali rešenje to ne pamti, pa ponovo čita ceo niz.` : `Broj ${x} se javlja dvaput. Dalje.` });
      }
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length;
      return [counter(`pročitano: ${f.reads}`), ...row(nums, (i) => (i === f.i ? (f.done ? "found" : "active") : f.same?.includes(i) ? "compare" : f.i != null && i < f.i ? "dim" : "idle")), ...formula(200, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Pitanje „javlja li se ovaj broj jednom?“ ima direktan odgovor: prebroj. Uradi se to za svaki broj redom dok se ne nađe onaj sa brojem jedan. Ovo je ${concept("gruba-sila", "gruba sila")} u najčistijem obliku.</p>`],
      ["Zašto je tačno", `
        <p>Usamljen broj sigurno postoji, i brojanje ga ne može promašiti: za njega je rezultat 1, a za sve ostale 2. Petlja zato uvek završi sa ${code("return")}, a ${code("unreachable!")} na kraju služi samo prevodiocu, koji to ne zna.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Svako brojanje čita svih n brojeva. Ako je usamljen broj na kraju, brojanja ima n. Za 30.000 brojeva to je do 900 miliona poređenja.</p>
        <p><b>Memorija, O(1).</b> Samo brojač.</p>`],
      ["Šta se radi uzalud", `
        <p>Svaki par se proverava dvaput, jednom sa svakog svog člana. A posle prve provere je već poznato da broj ima par. Ko bi to pamtio, trebala bi mu tabela, i stiže se do trećeg rešenja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>for &amp;x in &amp;nums</code> pozajmljuje niz, pa je u petlji moguće ponovo ga čitati iteratorom.</li>
        <li><code>filter(|&amp;&amp;y| y == x)</code>: iterator daje <code>&amp;i32</code>, a <code>filter</code> dobija referencu na to, pa su potrebna dva <code>&amp;</code> da se dođe do broja.</li></ul>`],
    ],
  };

  // ---------- 2. sortiranje ----------
  const sorting = {
    id: "sortiranje", tab: "2. Sortiranje", name: "Sortiranje", file: "sorting", title: "Uredi, pa čitaj u parovima", height: 230,
    time: "O(n log n)", space: "O(1)",
    lead: "Posle uređivanja jednaki brojevi stoje jedan do drugog. Parovi su tada na mestima 0 i 1, 2 i 3, ..., sve dok usamljen broj ne pomeri raspored.",
    pro: "Bez dodatne memorije, i jednostavna provera posle uređivanja", con: "Uređivanje je O(n log n), a zadatak traži linearno",
    why: [["Prednost", "Menja samo niz koji je ionako naš."], ["Mana", "Uređuje ceo niz da bi našao jedan broj."]],
    frames({ nums }) {
      const n = nums.length, order = nums.map((_, i) => i).sort((a, b) => nums[a] - nums[b] || a - b), s = order.map((i) => nums[i]), f = [], first = tick();
      f.push({ pos: null, hl: ["pub fn single_number(mut nums: Vec<i32>) -> i32 {"], say: "Niz stiže izmešan. Rešenje ga dobija u vlasništvo, pa sme da ga menja." });
      f.push({ pos: order, hl: ["nums.sort_unstable();"], say: "Posle uređivanja su jednaki brojevi susedni. Svaki je ostao isti, samo su se pomerili." });
      for (let k = 0; k + 1 < n; k += 2) {
        if (s[k] !== s[k + 1]) { f.push({ pos: order, k, bad: true, done: true, answer: s[k], text: `${s[k]} ≠ ${s[k + 1]}  →  ${s[k]}`, hl: ["return pair[0];"], say: `Na mestima ${k} i ${k + 1} su ${s[k]} i ${s[k + 1]}: različiti. Svi parovi levo su bili ispravni, pa je ${s[k]} broj koji je pokvario raspored. Odgovor je ${s[k]}.` }); return f; }
        f.push({ pos: order, k, text: `${s[k]} = ${s[k + 1]}`, hl: ["if pair[0] != pair[1] {"], say: first("ok") ? `${code("chunks_exact(2)")} daje komade od po dva broja: mesta ${k} i ${k + 1}. Jednaki su, pa je to pravi par i usamljen broj nije levo od mesta ${k + 2}.` : `Mesta ${k} i ${k + 1}: ${s[k]} i ${s[k + 1]}, par je ispravan.` });
      }
      f.push({ pos: order, k: n - 1, last: true, done: true, answer: s[n - 1], text: `poslednji: ${s[n - 1]}`, hl: ["nums[nums.len() - 1]"], say: n === 1 ? `Niz ima jedan broj, pa komada od po dva nema. Odgovor je ${s[0]}.` : `Svi parovi su ispravni, a ${code("chunks_exact")} je izostavio poslednji broj, koji nema para. To je odgovor, ${s[n - 1]}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, at = (i) => (f.pos ? f.pos.indexOf(i) : i);
      return [counter(f.pos ? "uređen niz" : "ulaz"), ...row(nums, (i) => { const p = at(i); return f.k == null ? "idle" : f.last ? (p === n - 1 ? "found" : "dim") : p === f.k ? (f.bad ? "found" : "active") : p === f.k + 1 ? (f.bad ? "compare" : "active") : p < f.k ? "dim" : "idle"; }, ROW, (i) => "c" + i, at), ...formula(200, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Posle ${concept("sortiranje", "uređivanja")} jednaki brojevi stoje zajedno. Levo od usamljenog broja svaki par počinje na parnom mestu. Desno od njega su parovi pomereni za jedno mesto. Dovoljno je naći prvi par na parnom mestu koji to nije.</p>
        <pre>uređen   1 1 3 3 4 5 5
mesta    0 1 2 3 4 5 6
parovi  (0 1)(2 3)(4 5)   4 ≠ 5, odgovor 4</pre>`],
      ["Zašto je tačno", `
        <p>Pre usamljenog broja svaki broj zauzima tačno dva susedna mesta, pa parovi počinju na 0, 2, 4, ... Prvi komad koji počinje usamljenim brojem ima različite članove. Ako je usamljen broj najveći, sve do pretposlednjeg mesta su parovi, i on ostaje poslednji.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> zbog uređivanja. Sam prolaz je linearan i staje kod usamljenog broja.</p>
        <p><b>Memorija, O(1).</b> ${code("sort_unstable")} uređuje na mestu, bez pomoćnog niza. Stabilno ${code("sort")} bi zauzelo još pola niza.</p>`],
      ["Gde se greši", `
        <ul><li><b>Komad od tri broja, ili prozor od dva koji klizi za jedan.</b> Sa ${code("windows(2)")} se poredi i preko granice para, pa se usamljen broj ne prepoznaje tako lako.</li>
        <li><b>Zaboravljen poslednji broj.</b> Kad je usamljen broj najveći, nijedan komad ga ne sadrži.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("chunks_exact(2)")} daje komade od tačno dva elementa, a višak na kraju izostavlja. Kod neparne dužine to je tačno poslednji broj.</li>
        <li>Potpis traži <code>Vec&lt;i32&gt;</code> po vrednosti, pa je dovoljno napisati <code>mut nums</code>. Pozivalac taj niz više ne vidi.</li></ul>`],
    ],
  };

  // ---------- 3. skup ----------
  const SET_Y = 180;
  const hashSet = {
    id: "skup", tab: "3. Skup", name: "Skup bez para", file: "hash_set", title: "Pamti brojeve kojima par još nije stigao", height: 300,
    time: "O(n)", space: "O(n)",
    lead: "Broj koji stigne prvi put ulazi u skup. Kad stigne njegov par, izlazi. Na kraju je u skupu samo usamljen broj.",
    pro: "Jedan prolaz, a ideja važi i kad brojevi nisu celi", con: "Skup u najgorem slučaju drži polovinu niza, a heširanje je sporo",
    why: [["Prednost", "Radi za bilo šta što se može heširati, ne samo za brojeve."], ["Mana", "Zadatak traži stalnu memoriju, a ovo je O(n)."]],
    frames({ nums }) {
      const n = nums.length, f = [], set = [], first = tick(); let most = 0;
      f.push({ set: [], most, hl: ["let mut odd = HashSet::with_capacity(nums.len() / 2 + 1);"], say: "Skup na početku je prazan. Mesto se zauzme unapred, za najviše pola niza, da ne bi moralo da se širi." });
      nums.forEach((x, i) => {
        const had = set.includes(x);
        if (had) set.splice(set.indexOf(x), 1); else set.push(x);
        most = Math.max(most, set.length);
        f.push({ i, x, out: had, set: [...set], most, hl: [had ? "odd.remove(&x);" : "if !odd.insert(x) {"], say: had ? (first("out") ? `Broj ${x} je već u skupu, pa ${code("insert")} vraća ${code("false")}. Ovo je njegov par: oba člana su viđena, i broj izlazi iz skupa.` : `${x} je bio u skupu; par je potpun, izlazi.`) : first("in") ? `Broj ${x} se vidi prvi put. ${code("insert")} ga dodaje i vraća ${code("true")}, pa se ništa više ne radi.` : `${x} je nov, ulazi u skup.` });
      });
      f.push({ set: [...set], most, done: true, answer: set[0], text: `u skupu: ${set[0]}`, hl: ['odd.into_iter().next().expect("usamljen broj postoji")'], say: `Ostao je samo broj ${set[0]}, i on je odgovor. Skup je u jednom trenutku imao ${most} ${plural(most, "broj", "broja", "brojeva")}; u najgorem slučaju to je pola niza.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [counter(`u skupu: ${f.set.length}, najviše: ${f.most}`), ...row(nums, (i) => (i === f.i ? (f.out ? "compare" : "active") : f.i != null && i < f.i ? "dim" : "idle"))];
      const sx = left(0, n);
      m.push(label("ls", sx, SET_Y - 14, "odd: brojevi bez para"));
      f.set.forEach((v, k) => m.push(mark.cell("s" + v, sx + k * 62, SET_Y, S, 44, v, { size: 18, state: f.done ? "found" : v === f.x ? "active" : "seen" })));
      if (f.out) m.push(mark.cell("s" + f.x, sx + f.set.length * 62, SET_Y, S, 44, f.x, { size: 18, state: "ghost" }));
      return [...m, ...formula(270, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Umesto da se broji, pamti se samo da li je broj viđen <b>neparan</b> broj puta. Prvi put jeste, drugi put nije. ${concept("hashset", "HashSet")} to radi dodavanjem i brisanjem: na kraju u njemu ostaje samo broj bez para.</p>`],
      ["Zašto je tačno", `
        <p>Posle bilo kog broja koraka, u skupu su tačno brojevi koji su do tada viđeni jednom. Svaki par uđe pa izađe. Usamljen broj uđe i nikad ne izađe. Na kraju je zato skup tačno <code>{usamljen}</code>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> u proseku. Svaki broj je jedno dodavanje ili jedno dodavanje i jedno brisanje.</p>
        <p><b>Memorija, O(n).</b> Kad prvo stigne po jedan član svakog para, skup naraste do n / 2 + 1 broja. Za 30.000 brojeva to je oko 15.000 mesta u tabeli.</p>`],
      ["Zašto je sporije nego što izgleda", `
        <p>Podrazumevani heš u Rustu je namerno otporan na zlonamerne ulaze, pa računa dosta za svaki broj. Uz to, tabela je rasuta po memoriji, pa skoro svaki pristup ide mimo keša. Merenje ispod to pokazuje: isti linearni red veličine, a višestruko sporije od prolaza bez tabele.</p>`],
      ["Kada vredi baš ovo", `
        <p>Ako stavke nisu brojevi nego tekstovi ili zapisi, XOR nije moguć, a skup radi bez izmene. Isto važi ako se neki zapis javlja triput: skup tada pamti one koji su viđeni neparan broj puta, a usamljenih može biti više.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("insert")} vraća <code>bool</code>: da li je vrednost bila nova. Zato jedan poziv i proverava i dodaje.</li>
        <li>${code("with_capacity")} zauzme mesto unapred, pa tabela ne mora da se premešta dok raste.</li>
        <li>${code("into_iter().next()")} uzima jedini preostali član. Redosled u skupu je nasumičan, ali ovde ima samo jedan.</li></ul>`],
    ],
  };

  // ---------- 4. XOR ----------
  const BX = 250, BS = 40, BG = 6;
  const bitRow = (key, y, v, state) => bits8(v).map((b, k) => mark.cell(key + k, BX + k * (BS + BG), y, BS, 36, b, { size: 17, state: state(k, b) }));
  const xor = {
    id: "xor", tab: "4. XOR", name: "XOR svih brojeva", file: "xor", best: true, technique: ["XOR"], title: "Par se sam poništi", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Isključivo ili (XOR) ima dve osobine: <code>x ^ x = 0</code> i <code>x ^ 0 = x</code>, a redosled nije bitan. Kad se svi brojevi spoje sa XOR, parovi nestanu i ostane usamljen broj.",
    pro: "Jedan prolaz, jedan broj u memoriji, bez ijednog grananja", con: "Radi samo kad se svaki drugi broj javlja paran broj puta",
    why: [["Zašto je izabrano", "Jedino ispunjava oba uslova zadatka: linearno vreme i stalnu memoriju."], ["Ključ", "Ne traži se par, nego se pusti da se sam poništi."]],
    frames({ nums }) {
      const n = nums.length, f = [], first = tick(); let acc = 0;
      f.push({ acc, prev: 0, hl: ["pub fn single_number(nums: Vec<i32>) -> i32 {"], say: "Zbirni broj <code>acc</code> kreće od nule, jer XOR sa nulom ne menja ništa. Ispod su njegovi bitovi; za ove brojeve je dovoljno osam najnižih." });
      nums.forEach((x, i) => {
        const prev = acc; acc ^= x;
        const flipped = bits8(x).filter(Boolean).length, cancels = nums.indexOf(x) < i;
        f.push({ i, x, prev, acc, text: `${prev} ^ ${x} = ${acc}`, hl: ["nums.iter().fold(0, |acc, &x| acc ^ x)"], say: first("one") ? `Prvi broj je ${x}. XOR obrne svaki bit u <code>acc</code> na mestu gde ${x} ima jedinicu, a ostale ne dira. Pošto je <code>acc</code> bio 0, sada je jednak ${x}.` : cancels && first("cancel") ? `Stigao je drugi član para, ${x}. On obrne <b>iste</b> bitove kao prvi, pa ih vrati kako su bili pre njega. Uticaj broja ${x} je nestao, ma šta se desilo između.` : cancels ? `${x} je drugi član para: njegovi bitovi se vraćaju.` : first("mix") ? `Broj ${x} obrne ${flipped} ${plural(flipped, "bit", "bita", "bitova")}. Zbir ne mora da liči ni na jedan broj iz niza: u njemu su izmešani svi do sada viđeni bez para.` : `${x} obrne svoje bitove.` });
      });
      f.push({ acc, prev: acc, done: true, answer: acc, text: `acc = ${acc}`, hl: ["nums.iter().fold(0, |acc, &x| acc ^ x)"], say: `Svi parovi su se poništili, pa je ostao samo usamljen broj, ${acc}. Ni tabela, ni uređivanje: jedan broj i jedan prolaz.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [counter(`acc = ${f.acc}`), ...row(nums, (i) => (i === f.i ? "active" : f.i != null && i < f.i ? "dim" : f.done ? "dim" : "idle"))];
      const changed = (k) => bits8(f.prev)[k] !== bits8(f.acc)[k];
      m.push(label("lx", BX - 16, 182, f.x != null ? `x = ${f.x}` : "x", "end"), ...bitRow("x", 158, f.x ?? 0, (k, b) => (f.x == null ? "ghost" : b ? "active" : "idle")));
      m.push(label("la", BX - 16, 232, `acc = ${f.acc}`, "end"), ...bitRow("a", 208, f.acc, (k, b) => (f.done ? (b ? "found" : "idle") : f.x != null && changed(k) ? "compare" : b ? "seen" : "idle")));
      m.push(label("lb", BX + 8 * (BS + BG) - BG, 262, "bitovi 7 … 0", "end"));
      return [...m, ...formula(296, f.text)];
    },
    article: [
      ["Ideja", `
        <p>${concept("xor", "XOR")} (isključivo ili) poredi brojeve bit po bit: bit rezultata je 1 kad su bitovi različiti. Iz toga slede tri osobine:</p>
        <ul><li><code>x ^ x = 0</code>: broj sam sa sobom se poništi;</li>
        <li><code>x ^ 0 = x</code>: nula ne menja ništa;</li>
        <li>redosled i grupisanje nisu bitni.</li></ul>
        <p>Zato XOR celog niza može da se preuredi tako da članovi svakog para stoje zajedno. Svaki par daje nulu, i ostaje <code>0 ^ usamljen = usamljen</code>.</p>`],
      ["Zašto je tačno, bit po bit", `
        <p>Pogledaj jedno mesto, na primer bit 2. Bit 2 rezultata je 1 tačno kad je broj jedinica na tom mestu, u celom nizu, neparan. Svaki par donosi 0 ili 2 jedinice, dakle paran broj. Neparnost na tom mestu zato zavisi samo od usamljenog broja. To važi za svako mesto, pa je rezultat bit po bit jednak njemu.</p>
        <p>Isto razmišljanje, samo po modulu 3 umesto 2, rešava zadatak <a href="../leetcode_0137_single_number_2/index.html">Single Number II</a>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedna operacija po broju, bez grananja. Prevodilac takvu petlju sam pretvara u rad sa više brojeva odjednom.</p>
        <p><b>Memorija, O(1).</b> Jedan broj.</p>`],
      ["Negativni brojevi i nula", `
        <p>XOR radi nad bitovima i ne zna za znak. Negativan broj je u dvojnom komplementu samo drugačiji raspored bitova, a par se poništi isto kao kod pozitivnih. Ako je usamljen broj 0, zbir na kraju je 0, i to je tačan odgovor; nula se ovde nigde ne koristi kao „nije nađeno“.</p>`],
      ["Kada ne radi", `
        <ul><li>Ako se neki broj javlja <b>triput</b>, ostaje i on: neparan broj puta ne poništava se.</li>
        <li>Ako ima <b>dva</b> usamljena broja, rezultat je njihov XOR, a ne jedan od njih. Zadatak 260 to rešava deljenjem niza po jednom bitu u kom se razlikuju.</li>
        <li>Ako stavke nisu brojevi, XOR nema smisla; tada je skup pravi izbor.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("fold(0, |acc, &amp;x| acc ^ x)")} je cela petlja u jednom izrazu: početna vrednost i korak. Vidi ${concept("fold", "fold")}.</li>
        <li>Isto bi dalo i <code>nums.into_iter().reduce(|a, b| a ^ b).unwrap()</code>, ali niz nikad nije prazan, pa je početna nula jednostavnija.</li>
        <li>U Rustu se XOR piše <code>^</code>, a ne <code>xor</code>. Za <code>bool</code> isto <code>^</code> znači „različiti“.</li></ul>`],
    ],
  };

  LC.start({
    number: 136, title: "Single Number", difficulty: "Lako", url: "https://leetcode.com/problems/single-number/",
    meta: {
      date: "2026-12-17",
      card: "samo vežba: XOR trik važi samo kad se svi ostali javljaju tačno dvaput",
      summary: "Svaki broj se javlja dvaput osim jednog; nađi njega bez dodatne memorije.",
      topics: ["Array", "Bit manipulation"],
      techniques: ["Brute force", "Sorting", "XOR"],
      structures: ["HashSet", "Vec"],
      rust: ["chunks_exact", "fold", "with_capacity"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 26 }],
      presets: [
        { label: "Par razdvojen, nula u nizu", values: { nums: "5, 0, -3, 5, 7, -3, 0" } },
        { label: "LeetCode 1", values: { nums: "2, 2, 1" } },
        { label: "LeetCode 2", values: { nums: "4, 1, 2, 1, 2" } },
        { label: "LeetCode 3: jedan broj", values: { nums: "1" } },
        { label: "Usamljen je nula", values: { nums: "6, 0, 6" } },
        { label: "Usamljen je najveći", values: { nums: "3, 1, 2, 9, 1, 2, 3" } },
      ],
      parse(v) {
        const nums = v.nums.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t)) throw new Error(`nums: „${t}“ nije ceo broj.`); return +t; });
        if (!nums.length || nums.length > 11) throw new Error("nums: za prikaz treba od 1 do 11 brojeva.");
        if (nums.some((x) => x < -99 || x > 99)) throw new Error("nums: za prikaz brojevi moraju da budu od −99 do 99.");
        const counts = nums.map((x) => nums.filter((y) => y === x).length);
        if (counts.some((c) => c > 2) || counts.filter((c) => c === 1).length !== 1) throw new Error("nums: svaki broj mora da se javi tačno dvaput, osim jednog koji se javlja jednom.");
        return { nums };
      },
      random(rnd) {
        const k = Math.floor(rnd() * 6), pool = Array.from({ length: 41 }, (_, i) => i - 20);
        const pick = () => pool.splice(Math.floor(rnd() * pool.length), 1)[0], nums = [pick()];
        for (let i = 0; i < k; i++) { const x = pick(); nums.push(x, x); }
        for (let i = nums.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [nums[i], nums[j]] = [nums[j], nums[i]]; }
        return { nums };
      },
      valid: ({ nums }, ans) => ans === loner(nums),
    },
    scenes: [task, brute, sorting, hashSet, xor],
    compare: {
      nLabel: "broj brojeva",
      layouts: [["shuffled", "izmešani parovi"], ["adjacent", "parovi jedan do drugog"]],
      race: [11, 101, 1001, 3001],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz. Pravljenje i oslobađanje ulaza se ne mere. Gruba sila je merena do 3.001 broja, jer je kvadratna.",
      verdictTitle: "Izabrano: XOR svih brojeva",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), us = (v) => num(Math.round(v / 100) / 10);
        const big = at("shuffled", 30001), mid3 = at("shuffled", 3001), adj = at("adjacent", 30001);
        return `<p>Jedino rešenje koje je i linearno i bez dodatne memorije. Za 30.001 broj, najviše što zadatak dozvoljava, traje ${us(big.xor)} µs.</p>
        <ul><li><b>Zašto ne skup:</b> isti red veličine, ali za 30.001 izmešan broj ${x(big.hash_set / big.xor)} puta sporije (${us(big.hash_set)} µs), i pamti do 15.000 brojeva.</li>
        <li><b>Zašto ne uređivanje:</b> za 30.001 izmešan broj ${x(big.sorting / big.xor)} puta sporije. Kad parovi već stoje zajedno, uređivanje ima manje posla, ali i tada je ${x(adj.sorting / adj.xor)} puta sporije.</li>
        <li><b>Zašto ne gruba sila:</b> već za 3.001 broj traje ${us(mid3.brute_force)} µs, ${x(mid3.brute_force / mid3.xor)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> nigde u merenju. Gubi samo u opštosti: radi tek kad se svaki drugi broj javlja paran broj puta.</li></ul>`;
      },
      article: [
        ["Od tabele do jednog broja", `
          <p>Svako rešenje pamti manje od prethodnog:</p>
          <ul><li><b>Gruba sila</b> ne pamti ništa, pa sve ponovo broji.</li>
          <li><b>Uređivanje</b> pamti ništa novo, ali premesti ceo niz da bi parovi stajali zajedno.</li>
          <li><b>Skup</b> pamti brojeve bez para.</li>
          <li><b>XOR</b> pamti samo neparnost broja jedinica na svakom od 32 mesta, a to je jedan broj.</li></ul>
          <p>Prelaz sa skupa na XOR je ista ideja zapisana drugačije: skup kaže „ovaj broj je viđen neparan broj puta“, a XOR kaže „ovaj bit je viđen neparan broj puta“.</p>`],
        ["Zašto je skup toliko sporiji", `
          <p>Oba rešenja su linearna. Razliku pravi cena jednog koraka: XOR je jedna naredba procesora, a skup računa heš, traži mesto u tabeli i često čita memoriju van keša. Na grafikonu se to vidi kao stalan razmak između dve skoro paralelne linije.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dvaput zbir različitih minus zbir svih.</b> Za različite brojeve treba skup, pa je to varijanta trećeg rešenja, uz rizik prekoračenja kod većih vrednosti.</li>
          <li><b>Prebrojavanje u mapi.</b> Isto što i skup, samo pamti i broj pojavljivanja, koji ovde nije potreban. Prikazano je u <a href="../leetcode_0137_single_number_2/index.html#mapa">Single Number II</a>, gde jeste.</li>
          <li><b>Niz kao tabela po vrednosti.</b> Vrednosti su od −30.000 do 30.000, pa bi tabela od 60.001 mesta radila bez heša. Ipak je to O(opseg) memorije, a zadatak traži stalnu.</li></ul>`],
      ],
    },
  });
})();
