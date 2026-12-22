// Single Number III: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const show = (v) => String(v).replace("-", "−");
  const tick = () => { const seen = new Set(); return (k) => !seen.has(k) && !!seen.add(k); };
  const MIN = -2147483648;

  // ---------- račun ----------
  /** Nezavisno od scena: dva broja koja se javljaju tačno jednom. */
  const loners = (nums) => nums.filter((x) => nums.filter((y) => y === x).length === 1);
  const pairsOf = (nums) => nums.flatMap((x, i) => { const j = nums.indexOf(x, i + 1); return j > i ? [[i, j]] : []; });
  const xor = (a) => a.reduce((s, x) => s ^ x, 0);
  const lowest = (v) => v & -v;
  const place = (bit) => 31 - Math.clz32(bit);

  // ---------- crtanje ----------
  /** Veliki brojevi traže šira polja i sva 32 bita; za brojeve od −99 do 99 je dovoljno osam. */
  const isWide = (nums) => nums.some((x) => Math.abs(x) > 99);
  const H = 40, BASE = 92, UP = 50, DOWN = 134;
  const step = (nums) => (isWide(nums) ? 92 : 62);
  const X = (i, nums) => (W - nums.length * step(nums)) / 2 + 4 + i * step(nums);
  const mid = (i, nums) => X(i, nums) + (step(nums) - 8) / 2;
  const row = (nums, state, y = () => BASE, at = (i) => i) => nums.map((v, i) => mark.cell("c" + i, X(at(i), nums), y(i), step(nums) - 8, H, show(v), { sub: String(at(i)), size: isWide(nums) ? 12 : 18, state: state(i) }));
  const label = (key, x, y, t, anchor = "start") => mark.text(key, x, y, t, { anchor, cls: "label", size: 14 });
  const formula = (y, t) => (t ? [mark.text("formula", W / 2, y, t, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const arcs = (nums, state) => pairsOf(nums).map(([a, b]) => mark.arc("p" + a, mid(a, nums), mid(b, nums), BASE - 4, { state }));
  const BY = 270, BSTEP = 58;
  /** Red bitova: najviši levo. `on` je mesto koje se ističe. */
  function bits(key, line, name, v, wide, state) {
    const n = wide ? 32 : 8, w = wide ? 20 : 48, x0 = (W - n * w) / 2, y = BY + line * BSTEP;
    return [label(key + "_", x0, y - 8, name), ...Array.from({ length: n }, (_, k) => { const p = n - 1 - k, b = (v >> p) & 1; return mark.cell(key + p, x0 + k * w, y, w - (wide ? 1 : 4), 28, String(b), { size: wide ? 12 : 16, state: state(p, b) }); })];
  }
  const plain = (_, b) => (b ? "seen" : "idle");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dva broja bez para", height: 250,
    lead: "Svaki broj u nizu <code>nums</code> se javlja tačno <b>dvaput</b>, osim <b>dva</b> koja se javljaju po jednom. Vrati ta dva, u bilo kom redosledu, u linearnom vremenu i sa stalnom dodatnom memorijom.",
    frames({ nums }) {
      const n = nums.length, pairs = pairsOf(nums).length, [a, b] = loners(nums), f = [], diff = xor(nums), bit = lowest(diff), p = place(bit);
      f.push({ say: `Niz ima ${n} ${plural(n, "broj", "broja", "brojeva")}: ${pairs ? `${pairs} ${plural(pairs, "par", "para", "parova")} i ` : ""}dva broja bez para. Dužina je zato uvek parna.` });
      if (pairs) f.push({ arcs: true, say: "Lukovi spajaju parove. Oni mogu da stoje bilo gde, pa poređenje sa susedom nije dovoljno." });
      f.push({ arcs: true, trap: true, text: `XOR svih = ${show(diff)}`, say: `U zadatku <a href="../leetcode_0136_single_number/index.html#xor">Single Number</a> je XOR svih brojeva bio odgovor. Ovde se parovi opet ponište, ali ostanu <b>dva</b> broja pomešana u jedan: ${show(a)} ^ ${show(b)} = ${show(diff)}. Iz njega se oni ne mogu direktno pročitati.` });
      f.push({ split: bit, text: `gore: bit ${p} je 1,  dole: bit ${p} je 0`, say: `Pomaže podela na dve strane, po jednom bitu u kom se ${show(a)} i ${show(b)} razlikuju. Ovde je to bit ${p}. ${pairs ? "Članovi para su jednaki, pa uvek odu na <b>istu</b> stranu." : ""} A dva tražena broja odu na <b>različite</b>.` });
      f.push({ split: bit, done: true, answer: [a, b], text: `odgovor: ${show(a)} i ${show(b)}`, say: `Svaka strana je sada običan Single Number: parovi i jedan broj bez para. Odgovor je [${show(a)}, ${show(b)}], a dobar je i obrnut redosled.` });
      return f;
    },
    draw(f, { nums }) {
      const one = loners(nums), alone = (i) => one.includes(nums[i]);
      return [...(f.arcs ? arcs(nums, f.trap ? "dim" : "seen") : []), ...row(nums, (i) => (f.trap ? (alone(i) ? "compare" : "dim") : f.done ? (alone(i) ? "found" : "dim") : f.split ? (alone(i) ? "active" : "seen") : f.arcs ? (alone(i) ? "idle" : "seen") : "idle"), (i) => (f.split ? (nums[i] & f.split ? UP : DOWN) : BASE)), ...formula(226, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>U kutiji su čarape u parovima i još dve bez para, međusobno različite. Treba naći obe, bez slaganja svih čarapa po stolu.</p>
        <pre>nums = [1,2,1,3,2,5]  ->  [3,5]    dobro je i [5,3]
nums = [-1,0]         ->  [-1,0]
nums = [0,1]          ->  [1,0]</pre>`],
      ["Ključno zapažanje", `
        <p>Dva tražena broja su različita, pa se negde razlikuju bar u jednom bitu. Taj bit deli <b>ceo niz</b> na dve strane. Par nikad ne bude razdvojen, jer jednaki brojevi imaju jednake bitove. Tražena dva uvek budu razdvojena. Od jednog težeg zadatka nastanu dva lakša, koja su već rešena.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Brojeva ima od 2 do 30.000.</b></li>
        <li><b>Vrednosti su ceo opseg <code>i32</code>.</b> Zato je moguć i najmanji broj, −2.147.483.648, a on pravi zamku u izabranom rešenju.</li>
        <li><b>Tačno dva broja se javljaju jednom</b>, a svi ostali tačno dvaput.</li>
        <li>Redosled dva broja u odgovoru nije važan.</li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Podela po parnosti ili znaku.</b> Radi samo kad se tražena dva baš u tome razlikuju. Bit mora da se izabere iz njihovog XOR-a.</li>
        <li><b>Poređenje <code>x &amp; bit == 1</code>.</b> Rezultat je 0 ili ceo <code>bit</code>, na primer 8, pa se poredi sa nulom.</li>
        <li><b><code>diff &amp; -diff</code></b> prekida program u probnoj verziji kad je <code>diff</code> jednako <code>i32::MIN</code>.</li></ul>`],
    ],
  };

  // ---------- 1. skup ----------
  const hashSet = {
    id: "skup", tab: "1. Skup", name: "Skup bez para", file: "hash_set", technique: ["Hash table"], title: "Prvi put dodaj, drugi put izbaci", height: 280,
    time: "O(n)", space: "O(n)",
    lead: "Skup čuva brojeve kojima još nije stigao par. Kad par stigne, broj se izbaci. Na kraju ostanu dva tražena.",
    pro: "Isti kod radi i za jedan, tri ili sto brojeva bez para", con: "Pamti do polovine niza, a heš se računa za svaki broj",
    why: [["Prednost", "Ne mora da se zna koliko brojeva nema par."], ["Mana", "Zadatak traži stalnu memoriju."]],
    frames({ nums }) {
      const f = [], first = tick(); let odd = [];
      f.push({ odd: [], hl: ["let mut odd = HashSet::with_capacity(nums.len() / 2 + 1);"], say: "Skup je prazan. U njemu će biti brojevi koji su dosad viđeni neparan broj puta, dakle jednom." });
      nums.forEach((x, i) => {
        const had = odd.includes(x);
        odd = had ? odd.filter((y) => y !== x) : [...odd, x];
        f.push({ i, odd: [...odd], x: had ? null : x, gone: had, hl: [had ? "odd.remove(&x);" : "if !odd.insert(x) {"], say: had ? (first("gone") ? `Broj ${show(x)} je već u skupu, pa ${code("insert")} vraća ${code("false")}. Stigao je njegov par, i broj se izbacuje.` : `Stigao je par za ${show(x)}; izbacuje se.`) : first("new") ? `Broj ${show(x)} nije u skupu, pa se dodaje i čeka par.` : `${show(x)} je nov i čeka par.` });
      });
      f.push({ odd, done: true, answer: odd, text: `odgovor: ${odd.map(show).join(" i ")}`, hl: ["odd.into_iter().collect()"], say: `Bez para su ostali ${odd.map(show).join(" i ")}. Redosled čitanja iz skupa nije određen, ali ovde ni ne mora da bude.` });
      return f;
    },
    draw(f, { nums }) {
      const w = isWide(nums) ? 100 : 62;
      return [...row(nums, (i) => (i === f.i ? (f.gone ? "compare" : "active") : f.done || i < f.i ? "dim" : "idle"), () => 24), label("so", 24, 136, `skup odd, brojeva: ${f.odd.length}`),
        ...f.odd.map((x, k) => mark.cell("s" + x, 24 + k * (w + 8), 150, w, H, show(x), { size: isWide(nums) ? 13 : 18, state: f.done ? "found" : x === f.x ? "active" : "seen" })), ...formula(250, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Isto rešenje kao za ${`<a href="../leetcode_0136_single_number/index.html">Single Number</a>`}, bez ijedne izmene osim završetka. ${concept("hashset", "HashSet")} se ponaša kao sto za sparivanje: broj leži na njemu dok mu ne stigne par.</p>`],
      ["Zašto je tačno", `
        <p>Broj je u skupu tačno kad je dosad viđen neparan broj puta. Na kraju su svi osim dva viđeni dvaput, pa ih u skupu nema.</p>`],
      ["Koliko se pamti", `
        <p>Najgore je kad prvo dođe po jedan član svakog para. Tada je u skupu n / 2 + 1 brojeva, za 30.000 brojeva 15.001. Zato se toliko mesta i zauzima unapred, da tabela ne bi rasla usput.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> u proseku. <b>Memorija, O(n)</b>, što zadatak ne dozvoljava. Heš u standardnoj biblioteci je namerno otporan na zlonamerne ulaze, i zato nije najbrži.</p>`],
      ["Kada vredi baš ovo", `
        <p>Kad brojeva bez para ima nepoznato mnogo, ili kad stavke nisu brojevi. Tada rešenje sa bitovima ne pomaže, a ovo radi bez izmene.</p>`],
    ],
  };

  // ---------- 2. sortiranje ----------
  const sorting = {
    id: "sortiranje", tab: "2. Sortiranje", name: "Sortiranje", file: "sorting", technique: ["Sorting"], title: "Uredi, pa preskači parove", height: 200,
    time: "O(n log n)", space: "O(1)",
    lead: "Posle uređivanja članovi para stoje jedan do drugog. Prolaz preskače po dva mesta, a gde sused nije jednak, tu je broj bez para.",
    pro: "Bez pomoćne memorije, i radi za bilo koliko brojeva bez para", con: "Uređivanje nije linearno",
    why: [["Prednost", "Kad je niz već uređen, ostaje samo jedan prolaz."], ["Mana", "O(n log n), a zadatak traži O(n)."]],
    frames({ nums }) {
      const n = nums.length, order = nums.map((_, i) => i).sort((a, b) => nums[a] - nums[b] || a - b), s = order.map((i) => nums[i]), f = [], first = tick(), out = [];
      f.push({ out: [], hl: ["pub fn single_number(mut nums: Vec<i32>) -> Vec<i32> {"], say: "Rešenje dobija niz u vlasništvo, pa sme da ga preuredi." });
      f.push({ pos: order, out: [], text: "uređen niz", hl: ["nums.sort_unstable();"], say: "Posle uređivanja su jednaki brojevi susedi." });
      for (let i = 0; i < n;) {
        if (i + 1 < n && s[i] === s[i + 1]) { f.push({ pos: order, i, pair: true, out: [...out], text: `${show(s[i])} = ${show(s[i + 1])}`, hl: ["i += 2;"], say: first("pair") ? `Na mestima ${i} i ${i + 1} je isti broj, ${show(s[i])}. To je par, i preskaču se oba.` : `Par ${show(s[i])}, preskače se.` }); i += 2; }
        else { out.push(s[i]); f.push({ pos: order, i, out: [...out], text: i + 1 < n ? `${show(s[i])} ≠ ${show(s[i + 1])}` : `${show(s[i])} je poslednji`, hl: ["singles.push(nums[i]);"], say: i + 1 < n ? `Sused broja ${show(s[i])} je ${show(s[i + 1])}. Pošto je niz uređen, par ne može da bude ni negde dalje. Pamti se, i ide se za <b>jedno</b> mesto.` : `Broj ${show(s[i])} je poslednji i nema suseda. ${code("get")} tu vraća ${code("None")}, pa se i on pamti.` }); i++; }
      }
      f.push({ pos: order, out, done: true, answer: out, text: `odgovor: ${out.map(show).join(" i ")}`, hl: ["let mut singles = Vec::with_capacity(2);"], say: `Bez para su ${out.map(show).join(" i ")}.` });
      return f;
    },
    draw(f, { nums }) {
      const at = (i) => (f.pos ? f.pos.indexOf(i) : i);
      return [...row(nums, (i) => { const p = at(i); return f.out.includes(nums[i]) ? "found" : f.done ? "dim" : f.i == null ? (f.pos ? "seen" : "idle") : f.pair && (p === f.i || p === f.i + 1) ? "active" : p < f.i ? "dim" : "idle"; }, () => 40, at), ...formula(150, f.text)];
    },
    article: [
      ["Ideja", `
        <p>${concept("sortiranje", "Sortiranje")} dovede članove svakog para na susedna mesta. Prolaz zatim gleda broj i njegovog suseda. Ako su jednaki, oba su gotova. Ako nisu, broj nema para.</p>`],
      ["Zašto je tačno", `
        <p>Prolaz uvek stoji na prvom broju koji još nije obrađen. Kad bi on imao para, par bi u uređenom nizu bio odmah iza. Jedno poređenje je zato dovoljno.</p>`],
      ["Zašto ne koračati uvek po dva", `
        <p>U zadatku Single Number je prvi par koji se ne slaže odmah davao odgovor. Ovde ih ima dva, a između njih su parovi pomereni za jedno mesto. Zato korak zavisi od poređenja: dva mesta posle para, jedno posle broja bez para.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> zbog uređivanja; sam prolaz je linearan. <b>Memorija, O(1)</b>, jer <code>sort_unstable</code> radi u mestu.</p>`],
      ["Detalji u Rustu", `
        <p><code>nums.get(i + 1) == Some(&amp;nums[i])</code> poredi dva <code>Option&lt;&amp;i32&gt;</code>. Kad suseda nema, ${concept("get", "get")} vraća <code>None</code>, i poređenje je netačno. Provera kraja niza zato ne mora da se piše posebno.</p>`],
    ],
  };

  // ---------- 3. XOR i podela ----------
  const split = {
    id: "podela", tab: "3. XOR i podela", name: "XOR i podela po bitu", file: "xor_split", best: true, technique: ["XOR"], title: "Nađi bit razlike, pa razdvoji niz", height: 430,
    time: "O(n)", space: "O(1)",
    lead: "Prvi prolaz da XOR dva tražena broja. Bilo koja njegova jedinica je mesto gde se oni razlikuju. Drugi prolaz računa XOR samo brojeva koji tu imaju jedinicu, i to je prvi traženi broj.",
    pro: "Dva prolaza, tri broja u memoriji, bez heša i sortiranja", con: "Radi samo kad su tačno dva broja bez para, a ostali se javljaju paran broj puta",
    why: [["Zašto je izabrano", "Jedino je i linearno i sa stalnom memorijom, a u merenju je najbrže."], ["Ključ", "Par ne može da bude razdvojen, a tražena dva broja moraju."]],
    frames({ nums }) {
      const f = [], first = tick(), diff = xor(nums), bit = lowest(diff), p = place(bit), odd = diff === MIN;
      const DIFF = "let diff = nums.iter().fold(0, |acc, &x| acc ^ x);", BIT = "let bit = diff & diff.wrapping_neg();";
      let acc = 0;
      f.push({ diff: 0, hl: [DIFF], say: "Prvi prolaz: XOR svih brojeva. Kreće se od nule, jer ona ništa ne menja." });
      nums.forEach((x, i) => {
        acc ^= x;
        f.push({ i, x, diff: acc, hl: [DIFF], say: i === 0 ? `Posle prvog broja je ${code("diff")} baš on, ${show(x)}.` : nums.indexOf(x) < i ? (first("pair") ? `Broj ${show(x)} stiže drugi put. Svaki bit koji je prvi put obrnuo sada vraća nazad, kao da ga nije ni bilo.` : `Drugi ${show(x)} poništava prvi.`) : first("x") ? `XOR sa ${show(x)} obrne bitove na kojima ${show(x)} ima jedinicu.` : `XOR sa ${show(x)}.` });
      });
      f.push({ stage: "diff", diff, text: `diff = a ^ b = ${show(diff)}`, hl: [DIFF], say: `Parovi su nestali, i ostao je XOR dva tražena broja. Koji su, još se ne zna. Ali zna se da se <b>razlikuju</b> tačno tamo gde je jedinica. ${odd ? "Ovde je jedinica samo jedna, i to na mestu znaka." : ""}` });
      f.push({ stage: "bit", diff, bit, text: `bit = ${odd ? "2³¹" : bit}, mesto ${p}`, hl: [BIT], say: odd ? `Zamka: ${code("diff")} je ${code("i32::MIN")}. Pozitivan 2.147.483.648 ne staje u ${code("i32")}, pa bi obično ${code("-diff")} u probnoj verziji prekinulo program. ${code("wrapping_neg")} vraća isti broj, i presek ostavi baš njegovu jedinu jedinicu.` : `Dovoljna je jedna razlika, a najniža se lako izdvaja. U broju −${code("diff")} su bitovi levo od nje obrnuti, a ona je ista, pa presek ostavi samo nju: mesto ${p}.` });
      let a = 0; const side = {};
      f.push({ stage: "split", side: {}, a: 0, bit, diff, text: `brojevi koji imaju jedinicu na mestu ${p}`, hl: ["let mut a = 0;"], say: `Drugi prolaz ide ispočetka. U ${code("a")} ulaze samo brojevi koji na mestu ${p} imaju jedinicu.` });
      nums.forEach((x, i) => {
        const on = (x & bit) !== 0; if (on) a ^= x; side[i] = on;
        f.push({ stage: "split", i, x, side: { ...side }, a, bit, diff, hl: [on ? "a ^= x;" : "if x & bit != 0 {"], say: on ? (first("on") ? `Broj ${show(x)} ima jedinicu na mestu ${p}, pa ide gore i ulazi u ${code("a")}.` : nums.indexOf(x) < i ? `Drugi ${show(x)} ide na istu stranu kao prvi, i tamo ga poništi.` : `${show(x)} ide gore, u ${code("a")}.`) : first("off") ? `Broj ${show(x)} tu ima nulu. Ide dole, i ${code("a")} se ne menja.` : nums.indexOf(x) < i ? `Drugi ${show(x)} je dole, kao i prvi.` : `${show(x)} ide dole.` });
      });
      f.push({ stage: "end", side, a, diff, b: diff ^ a, done: true, answer: [a, diff ^ a], text: `a = ${show(a)},  b = ${show(diff ^ a)}`, hl: ["vec![a, diff ^ a]"], say: `Gore je ostao samo ${show(a)}. Drugi broj ne traži još jedan prolaz: ${code("diff")} je a ^ b, pa XOR sa a ostavi b = ${show(diff ^ a)}.` });
      return f;
    },
    draw(f, { nums }) {
      const wide = isWide(nums), ans = f.answer ?? [];
      const m = row(nums, (i) => (f.done ? (ans.includes(nums[i]) ? "found" : "dim") : i === f.i ? "active" : f.side ? (i in f.side ? "seen" : "idle") : f.i != null && i < f.i ? "dim" : f.stage ? "dim" : "idle"), (i) => (f.side && i in f.side ? (f.side[i] ? UP : DOWN) : BASE));
      m.push(...formula(222, f.text));
      const at = f.bit ? place(f.bit) : -1;
      if (!f.stage) return [...m, ...(f.x == null ? [] : bits("x", 0, `x = ${show(f.x)}`, f.x, wide, (_, b) => (b ? "active" : "idle"))), ...bits("d", 1, `diff = ${show(f.diff)}`, f.diff, wide, plain)];
      if (f.stage === "diff") return [...m, ...bits("d", 1, `diff = ${show(f.diff)}`, f.diff, wide, (_, b) => (b ? "compare" : "idle"))];
      const pick = (p, b) => (p === at ? "found" : b ? "seen" : "idle");
      if (f.stage === "bit") return [...m, ...bits("d", 0, `diff = ${show(f.diff)}`, f.diff, wide, pick), ...bits("n", 1, `diff.wrapping_neg() = ${show(-f.diff | 0)}`, -f.diff, wide, pick), ...bits("b", 2, "bit = presek ta dva", f.bit, wide, pick)];
      if (f.stage === "split") return [...m, ...(f.x == null ? [] : bits("x", 0, `x = ${show(f.x)}`, f.x, wide, (p, b) => (p === at ? (b ? "found" : "compare") : b ? "seen" : "idle"))), ...bits("b", 1, `bit, mesto ${at}`, f.bit, wide, pick), ...bits("a", 2, `a = ${show(f.a)}`, f.a, wide, plain)];
      return [...m, ...bits("d", 0, `diff = ${show(f.diff)}`, f.diff, wide, plain), ...bits("a", 1, `a = ${show(f.a)}`, f.a, wide, (_, b) => (b ? "found" : "idle")), ...bits("e", 2, `b = diff ^ a = ${show(f.b)}`, f.b, wide, (_, b) => (b ? "found" : "idle"))];
    },
    article: [
      ["Ideja", `
        <p>Prvi prolaz je ceo zadatak <a href="../leetcode_0136_single_number/index.html#xor">Single Number</a>, samo što na kraju ne ostane broj nego razlika dva broja, <code>a ^ b</code>. Ta razlika nije odgovor, ali kaže kako da se niz podeli da bi isti postupak uspeo na svakoj polovini. Vidi ${concept("xor", "XOR")}.</p>`],
      ["Zašto je tačno", `
        <ul><li><b>Jedinica u <code>diff</code> postoji.</b> Tražena dva broja su različita, pa im XOR nije nula.</li>
        <li><b>Tražena dva su na različitim stranama.</b> Jedinica u XOR-u znači da na tom mestu jedan ima 1, a drugi 0.</li>
        <li><b>Nijedan par nije razdvojen.</b> Jednaki brojevi imaju isti bit na svakom mestu, pa se na svojoj strani ponište.</li></ul>
        <p>Na strani sa jedinicom zato ostane tačno jedan broj.</p>`],
      ["Kako se izdvaja najniža jedinica", `
        <p>Negativan broj se dobija tako što se svi bitovi obrnu i doda jedan. Nule desno od najniže jedinice posle obrtanja postanu jedinice, a dodavanje ih vrati u nule i prenos stane baš na njenom mestu. Levo od nje je sve obrnuto:</p>
        <pre> diff   0 0 0 0 1 0 1 0
-diff   1 1 1 1 0 1 1 0
presek  0 0 0 0 0 0 1 0</pre>
        <p>Može da se uzme bilo koja jedinica, i odgovor je isti. Najniža je izabrana jer se dobija u dve operacije, bez petlje.</p>`],
      ["Zamka: i32::MIN", `
        <p>Kad se dva broja razlikuju samo u znaku zapisa, na primer 0 i −2.147.483.648, <code>diff</code> je <code>i32::MIN</code>. On nema pozitivan par u istom tipu. Obično <code>-diff</code> zato u probnoj verziji prekida program, a u konačnoj daje isti broj. ${concept("wrapping-neg", "wrapping_neg")} to drugo ponašanje traži izričito, i ono je ovde tačno: jedina jedinica je na mestu 31, i presek je zadrži.</p>
        <p>Ni drugi poznat oblik nije bezbedan: <code>diff &amp; (diff - 1)</code> za isti broj takođe izlazi iz opsega.</p>`],
      ["Zašto drugi broj ne traži svoj zbir", `
        <p>Često se piše sa dva zbira, <code>a</code> za jednu stranu i <code>b</code> za drugu. Drugi je suvišan: <code>diff</code> je <code>a ^ b</code>, a XOR sa istim brojem ga uklanja, pa je <code>diff ^ a</code> jednako <code>b</code>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: dva prolaza, sa po nekoliko operacija po broju. Za 30.000 brojeva je to 60.000 kratkih koraka. <b>Memorija, O(1)</b>: tri broja, i rezultat od dva.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>x &amp; bit != 0</code> se u Rustu čita kao <code>(x &amp; bit) != 0</code>. U jeziku C bi se prvo poredilo, pa bi uslov bio pogrešan.</li>
        <li>${concept("fold", "fold")} sa nulom na početku radi i nad praznim nizom, mada zadatak takav ne daje.</li>
        <li>Operacije nad bitovima ne mare za znak, pa pretvaranje u <code>u32</code> nije potrebno.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 260, title: "Single Number III", difficulty: "Srednje", url: "https://leetcode.com/problems/single-number-iii/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: XOR trik važi samo kad su tačno dva broja bez para, a svi ostali tačno dvaput; za zapise bez para služi skup, sa kartice uparivanje-po-kljucu",
      summary: "Svaki broj se javlja dvaput osim dva; nađi ta dva bez dodatne memorije.",
      topics: ["Array", "Bit manipulation"],
      techniques: ["Hash table", "Sorting", "XOR"],
      structures: ["HashSet", "Vec"],
      rust: ["fold", "get", "with_capacity", "wrapping_neg"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 34 }],
      presets: [
        { label: "Razlikuju se tek od bita 1", values: { nums: "3, 6, -5, 8, 3, 12, 8, -5" } },
        { label: "LeetCode 1", values: { nums: "1, 2, 1, 3, 2, 5" } },
        { label: "LeetCode 2: samo dva broja", values: { nums: "-1, 0" } },
        { label: "Zamka: razlika je i32::MIN", values: { nums: "7, 5, 7, -2147483643" } },
        { label: "Jedan od dva je nula", values: { nums: "4, 0, 9, 4, 9, 16" } },
        { label: "Isti broj, suprotan znak", values: { nums: "1, 20, -20, 1" } },
      ],
      parse(q) {
        const nums = q.nums.replace(/−/g, "-").split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t)) throw new Error(`nums: „${t}“ nije ceo broj.`); return Number(t) || 0; });
        if (nums.some((x) => x < MIN || x > 2147483647)) throw new Error("nums: brojevi moraju da stanu u i32.");
        const most = isWide(nums) ? 8 : 10;
        if (nums.length < 2 || nums.length > most) throw new Error(`nums: za prikaz treba od 2 do ${most} brojeva${most === 8 ? ", kad su veći od 99" : ""}.`);
        const counts = nums.map((x) => nums.filter((y) => y === x).length);
        if (counts.some((c) => c > 2) || counts.filter((c) => c === 1).length !== 2) throw new Error("nums: svaki broj mora da se javi tačno dvaput, osim dva koja se javljaju po jednom.");
        return { nums };
      },
      random(rnd) {
        const wide = rnd() < 0.3, seen = new Set(), pick = () => { for (;;) { const x = wide ? Math.floor(rnd() * 4294967296) + MIN : Math.floor(rnd() * 199) - 99; if (!seen.has(x)) { seen.add(x); return x; } } };
        const nums = [pick()];
        if (wide && rnd() < 0.3) { nums.push(nums[0] ^ MIN); seen.add(nums[1]); } else nums.push(pick());
        for (let k = Math.floor(rnd() * (wide ? 4 : 5)); k > 0; k--) { const x = pick(); nums.push(x, x); }
        for (let i = nums.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [nums[i], nums[j]] = [nums[j], nums[i]]; }
        return { nums };
      },
      valid: ({ nums }, ans) => ans.length === 2 && ans[0] !== ans[1] && ans.every((x) => loners(nums).includes(x)),
    },
    scenes: [task, hashSet, sorting, split],
    compare: {
      nLabel: "broj brojeva",
      layouts: [["shuffled", "izmešani brojevi"], ["sorted", "već uređen niz"]],
      race: [10, 100, 1000, 10000],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz, sa vrednostima iz celog opsega <code>i32</code>. Pravljenje ulaza i oslobađanje memorije se ne mere.",
      verdictTitle: "Izabrano: XOR i podela po bitu",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const N = 30000, big = at("shuffled", N), tidy = at("sorted", N), names = { hash_set: "skup", sorting: "sortiranje" }, kinds = { shuffled: "izmešani", sorted: "uređen niz" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((s) => r[s] < r.xor_split * 0.97).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[s])} prema ${t(r.xor_split)}`)));
        const two = at("sorted", 2);
        return `<p>Jedino od tri rešenja ispunjava oba zahteva: linearno vreme i stalnu memoriju. Za ${num(N)} brojeva, najviše što zadatak dozvoljava, traje ${t(big.xor_split)}.</p>
        <ul><li><b>Zašto ne skup:</b> pamti do polovine niza, i za ${num(N)} izmešanih brojeva je ${x(big.hash_set, big.xor_split)} puta sporiji.</li>
        <li><b>Zašto ne sortiranje:</b> O(n log n), i na istom ulazu ${x(big.sorting, big.xor_split)} puta sporije. Kad je niz već uređen, ostaje samo provera redosleda i jedan prolaz, a razlika padne na ${x(tidy.sorting, tidy.xor_split)} puta.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : `u merenju nigde. Najbliže je za dva uređena broja, gde sortiranje traje ${t(two.sorting)}, a izabrano ${t(two.xor_split)}.`}</li></ul>`;
      },
      article: [
        ["Tri zadatka, jedna porodica", `
          <table><thead><tr><th>zadatak</th><th>ostali se javljaju</th><th>traži se</th><th>šta se pamti</th></tr></thead><tbody>
          <tr><td><a href="../leetcode_0136_single_number/index.html">Single Number</a></td><td>dvaput</td><td>jedan broj</td><td>XOR svih</td></tr>
          <tr><td><a href="../leetcode_0137_single_number_2/index.html">Single Number II</a></td><td>triput</td><td>jedan broj</td><td>ostatak pri deljenju sa 3, za svaki bit</td></tr>
          <tr><td>Single Number III</td><td>dvaput</td><td>dva broja</td><td>XOR svih, pa XOR jedne strane</td></tr></tbody></table>
          <p>Drugi zadatak menja broj ponavljanja, pa traži drugačiji brojač. Treći menja broj traženih, pa traži <b>podelu</b>. Brojač ostaje isti.</p>`],
        ["A tri broja bez para?", `
          <p>Ista podela više nije sigurna. XOR tri broja može da bude i nula, na primer 1, 2 i 3, pa ne pokaže nijedan bit razlike. Postoje načini i za to, ali tada je skup najčešće razumniji izbor: radi za bilo koliko brojeva bez para.</p>`],
        ["Zašto je razlika u vremenu tolika", `
          <p>Skup za svaki broj računa heš i menja tabelu. Sortiranje brojeve više puta poredi i premešta. Izabrano rešenje niz samo čita, redom, i radi nekoliko prostih operacija po broju. Uz to ne čuva ništa što raste sa nizom.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Gruba sila.</b> Za svaki broj se prebroji ceo niz. Prikazana je u zadatku Single Number, a ovde bi se razlikovala samo po tome što traži dva broja.</li>
          <li><b>Prebrojavanje u mapi.</b> Isto što i skup, uz brojač koji nije potreban.</li>
          <li><b>Sve u jednom prolazu.</b> Za svaki od 32 bita se vodi poseban XOR brojeva koji tu imaju jedinicu, a na kraju se uzme onaj za bit razlike. Ista zamisao, sa 32 puta više posla po broju. Ima smisla kad podaci stižu jednom i ne mogu ponovo da se pročitaju.</li>
          <li><b>Podela po najvišoj razlici</b>, preko <code>leading_zeros</code>. Menja se samo izbor bita, a odgovor je isti.</li></ul>`],
      ],
    },
  });
})();
