// Majority Element: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 48, GAP = 14;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const mid = (i, n) => left(i, n) + S / 2;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const times = (n) => `${n} ${plural(n, "put", "puta", "puta")}`;

  // ---------- zajedničko ----------
  /** Nezavisno od scena: vrednost koja se javlja više od n/2 puta, ili null. */
  const majorityOf = (nums) => { const c = new Map; nums.forEach((x) => c.set(x, (c.get(x) || 0) + 1)); for (const [x, k] of c) if (k > nums.length / 2) return x; return null; };
  const ROW = 96;
  const counter = (text, x = 24) => mark.text("count", x, 28, text, { cls: "label", size: 15 });
  const label = (key, y, text, x = 24) => mark.text(key, x, y, text, { cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const row = (nums, state, y = ROW, order = null) => nums.map((v, i) => { const at = order ? order.indexOf(i) : i; return mark.cell("c" + i, left(at, nums.length), y, S, S, v, { sub: at, size: v <= -100 ? 15 : 18, state: state(i, at) }); });
  const below = (key, i, n, y, text, state = "active") => mark.pointer(key, mid(i, n), y, text, { state });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 210,
    lead: "Jedna vrednost zauzima <b>više od pola</b> niza. Treba je vratiti.",
    frames({ nums }) {
      const n = nums.length, m = majorityOf(nums), k = nums.filter((x) => x === m).length, f = [];
      f.push({ say: `Niz ima ${n} ${plural(n, "mesto", "mesta", "mesta")}. Većina znači više od ${n}/2, dakle bar ${Math.floor(n / 2) + 1} ${plural(Math.floor(n / 2) + 1, "primerak", "primerka", "primeraka")} iste vrednosti.` });
      if (nums[0] !== m) f.push({ first: true, say: `Prvi element, ${nums[0]}, nije odgovor. Ni najčešći u prvoj polovini ne mora da bude: većina se vidi tek na celom nizu.` });
      f.push({ done: true, answer: m, text: `${m}: ${k} od ${n}`, say: `Vrednost ${m} se javlja ${times(k)}, a ${k} > ${n}/2. Takva vrednost može da bude samo jedna, jer dve ne mogu obe da zauzmu više od pola. Zadatak garantuje da postoji.` });
      return f;
    },
    draw(f, { nums }) {
      const m = majorityOf(nums);
      return [counter(`n = ${nums.length}, potrebno više od ${String(nums.length / 2).replace(".", ",")}`), ...row(nums, (i) => (f.done ? (nums[i] === m ? "found" : "dim") : f.first && i === 0 ? "compare" : "idle")), ...formula(196, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>U nizu od n brojeva jedan se javlja više od n/2 puta. To je većinski element, i treba ga vratiti. Ništa drugo se ne traži: ni koliko puta se javlja, ni gde.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Dužina od 1 do 50.000.</b></li>
        <li><b>Vrednosti od −10⁹ do 10⁹.</b> Ne mogu da posluže kao indeks u tabeli.</li>
        <li><b>Većinski element uvek postoji.</b> Zato nekim rešenjima ne treba provera na kraju.</li>
        <li><b>Dodatno pitanje:</b> može li u O(n) vremena i O(1) memorije?</li></ul>`],
      ["Više od pola, a ne najčešći", `
        <p>Najčešća vrednost postoji uvek, većinska ne mora. U nizu 1, 1, 2, 3 najčešća je 1, ali dva od četiri nije više od pola. Rešenja koja koriste „više od pola“ na takvom nizu vrate besmislen odgovor. Ovde se to ne dešava, jer je većina zagarantovana.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Poređenje sa n/2 kao realnim brojem.</b> U Rustu <code>n / 2</code> zaokružuje naniže, pa uslov mora da bude <code>count &gt; n / 2</code>, a ne <code>&gt;=</code>.</li>
        <li><b>Vraćanje prvog elementa koji je „vodio“.</b> Vodeći u jednom trenutku ne mora da bude većinski na kraju.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Prebroj svakog kandidata u celom nizu", height: 242,
    time: "O(n²)", space: "O(1)",
    lead: "Svaki element je kandidat. Za njega se prebroji ceo niz, i ako je primeraka više od pola, to je odgovor.",
    pro: "Ne treba nikakva memorija ni pretpostavka", con: "Isti niz se čita iznova za svakog kandidata",
    why: [["Prednost", "Očigledno tačno, i odmah daje i broj primeraka."], ["Mana", "Kad je većina na kraju niza, n/2 kandidata promaši, i svaki košta ceo prolaz."]],
    frames({ nums }) {
      const n = nums.length, half = Math.floor(n / 2), f = []; let cmp = 0, told = false;
      for (let c = 0; c < n; c++) {
        const x = nums[c], hits = nums.flatMap((v, j) => (v === x ? [j] : [])), k = hits.length; cmp += n;
        const again = nums.indexOf(x) < c;
        if (k > half) { f.push({ c, hits, cmp, done: true, answer: x, text: `${k} > ${half}  →  ${x}`, hl: ["return candidate;"], say: `Kandidat ${x} se javlja ${times(k)}, više od ${half}. To je odgovor, posle ${cmp} poređenja.${again ? " Ista vrednost je već bila kandidat, ali je tada prebrojana isto." : ""}` }); return f; }
        f.push({ c, hits, cmp, text: `${k} ≤ ${half}`, hl: ["let count = nums.iter().filter(|&&x| x == candidate).count();"], say: again ? `Kandidat ${x} je već proveren na mestu ${nums.indexOf(x)}, ali se ponovo broji ceo niz: ${k}, nedovoljno.` : `Kandidat ${x} sa mesta ${c}: ceo niz se pročita i nađe se ${times(k)}. To nije više od ${half}${told ? "" : `, polovine od ${n} zaokružene naniže`}. Sledeći.` });
        told = true;
      }
      return f;
    },
    draw(f, { nums }) {
      return [counter(`poređenja: ${f.cmp}`), ...row(nums, (i) => (i === f.c ? (f.done ? "found" : "active") : f.hits.includes(i) ? (f.done ? "found" : "compare") : "idle")), below("cand", f.c, nums.length, 166, "candidate", f.done ? "found" : "active"), ...formula(226, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Doslovno čitanje zadatka: za svaki element se izbroji koliko ima istih, i čim neko pređe polovinu, vrati se. Ništa se ne pamti između dva kandidata.</p>`],
      ["Zašto se sigurno nađe na vreme", `
        <p>Većinski element zauzima više od pola mesta, pa je jedan od prvih ⌊n/2⌋ + 1 elemenata sigurno on. Petlja zato nikad ne stigne do kraja bez odgovora, i <code>unreachable!</code> se ne izvršava.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Svaki kandidat košta n poređenja. Kad je većina na kraju niza, a prva polovina su sve različite vrednosti, kandidata koji promaše ima skoro n/2. Za 50.000 elemenata to je preko milijardu poređenja.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Gde je višak posla", `
        <p>Ista vrednost se broji onoliko puta koliko se javlja: u nizu 2, 2, 1, 1, 1 vrednost 1 bi se brojala tri puta, svaki put sa istim ishodom. Svako brojanje je ceo prolaz. Sledeće rešenje sve broji odjednom.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>filter(...).count()</code> broji bez pravljenja novog niza.</li>
        <li><code>for &amp;candidate in &amp;nums</code> pozajmljuje niz, pa unutar petlje može ponovo da se čita.</li></ul>`],
    ],
  };

  // ---------- 2. HashMap ----------
  const hash = {
    id: "hash", tab: "2. HashMap", name: "HashMap sa brojačima", file: "hash_count", title: "Jedan brojač za svaku vrednost", height: 300,
    time: "O(n)", space: "O(n)",
    lead: "U tabeli se za svaku vrednost broji koliko puta je viđena. Čim neki brojač pređe polovinu, odgovor je poznat.",
    pro: "Jedan prolaz, i staje čim većina pređe polovinu", con: "Za svaku različitu vrednost po jedan zapis",
    why: [["Prednost", "Radi i kad treba svaka vrednost sa brojem, ne samo većinska."], ["Mana", "Heširanje je mnogo skuplje od jednog poređenja."]],
    frames({ nums }) {
      const n = nums.length, half = Math.floor(n / 2), counts = new Map, f = [];
      f.push({ i: null, counts: [], say: `Tabela je prazna. Granica je ${half}: brojač koji je pređe pripada većinskom elementu.`, hl: ["let mut counts: HashMap<i32, usize> = HashMap::with_capacity(nums.len());"] });
      for (let i = 0; i < n; i++) {
        const x = nums[i], fresh = !counts.has(x); counts.set(x, (counts.get(x) || 0) + 1); const k = counts.get(x);
        if (k > half) { f.push({ i, x, counts: [...counts], done: true, answer: x, text: `${k} > ${half}  →  ${x}`, hl: ["return x;"], say: `Brojač za ${x} je sada ${k}, više od ${half}. To je odgovor.${i < n - 1 ? ` Ostatak niza, ${n - 1 - i} ${plural(n - 1 - i, "element", "elementa", "elemenata")}, se ne čita.` : ""}` }); return f; }
        f.push({ i, x, counts: [...counts], fresh, hl: ["let count = counts.entry(x).or_default();"], say: fresh ? `${x} je novo, pa ${code("entry")} upiše brojač 0, i odmah ga poveća na 1.` : `${x} je već u tabeli; brojač raste na ${k}. Nije više od ${half}.` });
      }
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [counter(`granica: više od ${Math.floor(n / 2)}`)];
      m.push(...row(nums, (i) => (i === f.i ? (f.done ? "found" : "active") : f.i != null && i < f.i ? "seen" : "idle")));
      m.push(label("lt", 186, "counts: vrednost → broj"));
      const kw = 62;
      f.counts.forEach(([v, k], j) => {
        const x = (W - (f.counts.length * (kw + 10) - 10)) / 2 + j * (kw + 10), st = v === f.x ? (f.done ? "found" : "active") : "seen";
        m.push(mark.cell("k" + v, x, 200, kw, 36, v, { size: 16, state: st }), mark.cell("n" + v, x, 238, kw, 30, k, { size: 15, state: st }));
      });
      return [...m, ...formula(290, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Umesto da se za svakog kandidata čita ceo niz, niz se čita jednom, a uz svaku vrednost se vodi brojač. To je <a href="../../concepts/prebrojavanje.html">prebrojavanje</a> sa <a href="../../concepts/hes-tabela.html">heš tabelom</a>, jer vrednosti do milijardu ne mogu da budu indeks niza.</p>`],
      ["Rani izlaz", `
        <p>Čim neki brojač pređe ⌊n/2⌋, to je sigurno većinski element: nijedna druga vrednost ne može da ima toliko. Ostatak niza se ne čita. Ako je većina gusto na početku, staje se posle malo više od pola niza.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> u proseku: po jedan heš i jedno traženje po elementu.</p>
        <p><b>Memorija, O(n).</b> Kad su sve ostale vrednosti različite, tabela dobije skoro n/2 zapisa. Za 50.000 elemenata to je oko 25.000 zapisa, pa <code>with_capacity</code> unapred rezerviše mesto.</p>`],
      ["Zašto ipak nije najbrže", `
        <p><code>HashMap</code> u Rustu podrazumevano koristi SipHash, otporan na napade, ali spor za jedan <code>i32</code>. Uz to, svako traženje skače na slučajno mesto u memoriji. Prolaz koji samo poredi brojeve je zato višestruko brži, iako je složenost ista.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/entry.html"><code>entry</code></a> sa <a href="../../concepts/or-default.html"><code>or_default</code></a> traži ključ jednom, i vraća <code>&amp;mut usize</code> bez obzira na to da li je zapis postojao.</li>
        <li><code>unreachable!</code> na kraju kaže prevodiocu, i čitaocu, da se do tog mesta ne stiže kad većina postoji.</li></ul>`],
    ],
  };

  // ---------- 3. sortiranje ----------
  const sorted = {
    id: "sortiranje", tab: "3. Sortiranje", name: "Sortiranje, pa sredina", file: "sort_middle", title: "Posle uređivanja je većina na sredini", height: 250,
    time: "O(n log n)", space: "O(log n)",
    lead: "Kad se niz uredi, isti brojevi stoje jedan do drugog. Blok duži od pola niza mora da prekrije srednje mesto.",
    pro: "Dva reda koda, bez ikakvog brojanja", con: "Uređuje ceo niz da bi pročitao jedan element",
    why: [["Prednost", "Najkraći kod, i dobar kad je niz ionako potrebno urediti."], ["Mana", "O(n log n), i menja ulaz."]],
    frames({ nums }) {
      const n = nums.length, order = nums.map((_, i) => i).sort((a, b) => nums[a] - nums[b] || a - b), half = Math.floor(n / 2), m = nums[order[half]];
      const lo = order.findIndex((i) => nums[i] === m), hi = order.findLastIndex((i) => nums[i] === m);
      return [
        { order: null, hl: ["nums.sort_unstable();"], say: "Niz pre uređivanja. Primerci većine su razbacani." },
        { order, hl: ["nums.sort_unstable();"], say: `Posle ${code("sort_unstable")} su iste vrednosti zajedno. Primerci vrednosti ${m} su na mestima ${lo} do ${hi}.` },
        { order, block: [lo, hi], say: `Blok ima ${hi - lo + 1} ${plural(hi - lo + 1, "mesto", "mesta", "mesta")}, više od pola od ${n}. Gde god da počne, mora da prekrije mesto ${half}: ako počinje na 0, ide bar do ${half}, a ako se završava na ${n - 1}, počinje najkasnije na ${n - 1 - half}.` },
        { order, block: [lo, hi], done: true, answer: m, text: `nums[${n} / 2] = nums[${half}] = ${m}`, hl: ["nums[nums.len() / 2]"], say: `Zato je odgovor element na mestu ${n} / 2 = ${half}: ${m}. Nije ništa brojano.` },
      ];
    },
    draw(f, { nums }) {
      const n = nums.length, half = Math.floor(n / 2);
      const m = [counter(f.order ? "uređen niz" : "ulaz"), ...row(nums, (i, at) => (f.done && at === half ? "found" : f.block && at >= f.block[0] && at <= f.block[1] ? (f.done ? "seen" : "found") : f.order ? "idle" : "idle"), ROW, f.order)];
      if (f.order) m.push(below("mid", half, n, 166, `sredina: ${half}`, f.done ? "found" : "active"));
      if (f.block) m.push(mark.link("span", left(f.block[0], n), 204, left(f.block[1], n) + S, 204, { state: "found" }));
      return [...m, ...formula(238, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Posle <a href="../../concepts/sortiranje.html">sortiranja</a> čine primerci svake vrednosti neprekidan blok. Blok većinskog elementa ima više od n/2 mesta, pa ne može da stane ni u levu ni u desnu polovinu bez srednjeg mesta.</p>`],
      ["Zašto baš n / 2", `
        <p>Neka blok ima k &gt; n/2 mesta i počinje na mestu s. Tada se završava na s + k − 1. Ako s &gt; ⌊n/2⌋, blok bi išao do iza kraja niza. Ako je s + k − 1 &lt; ⌊n/2⌋, onda je k ≤ ⌊n/2⌋. Oba slučaja su nemoguća, pa blok sadrži ⌊n/2⌋. Za neparno n to je tačna sredina, a za parno desno od nje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n).</b> Za 50.000 elemenata oko 800.000 poređenja, mnogo više od n.</p>
        <p><b>Memorija, O(log n).</b> <code>sort_unstable</code> uređuje u mestu, a troši samo stack za rekurziju.</p>`],
      ["Bez celog uređivanja", `
        <p>Uređen ceo niz nije potreban, nego samo element koji bi na mestu n/2 stajao posle uređivanja. To radi <code>select_nth_unstable(n / 2)</code>, <a href="../../concepts/izbor-k-tog-elementa.html">izbor k-tog elementa</a>, u proseku za O(n). Ovde je izostavljeno jer je ista ideja, a pominje se u poređenju.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>mut nums</code> u potpisu: funkcija dobija vlasništvo nad nizom, pa sme da ga menja bez kopije.</li>
        <li><code>sort_unstable</code> je brži od <code>sort</code> i ne zauzima pomoćni niz. Stabilnost ovde ne znači ništa, jer su isti brojevi nerazlučivi.</li></ul>`],
    ],
  };

  // ---------- 4. bitovi ----------
  const bitsOf = (nums) => { const top = Math.max(...nums.map((x) => Math.abs(x))); return Math.max(1, 32 - Math.clz32(top)); };
  const bits = {
    id: "bitovi", tab: "4. Bitovi", name: "Glasanje po bitovima", file: "bit_vote", title: "Svaki bit odgovora odlučuje većina", height: 318,
    time: "O(n)", space: "O(1)",
    lead: "Na svakom od 32 mesta u binarnom zapisu većinski element ima više od pola glasova. Zato je većinski bit na svakom mestu baš njegov bit.",
    pro: "Bez grananja i bez tabele", con: "Uvek 32 prolaza kroz ceo niz, bez ranog izlaza",
    why: [["Prednost", "O(1) memorije, i drugačiji pogled: niz se broji po bitovima, a ne po vrednostima."], ["Mana", "32 prolaza, i radi samo za tipove fiksne širine."]],
    frames({ nums }) {
      const n = nums.length, half = Math.floor(n / 2), H = bitsOf(nums), neg = nums.some((x) => x < 0), f = []; let ans = 0;
      f.push({ bit: null, ans, H, say: `Odgovor se gradi bit po bit, od nule. Za svaki bit se broji koliko brojeva tu ima jedinicu, i ako ih je više od ${half}, bit odgovora je 1.`, hl: ["let mut answer = 0u32;"] });
      for (let b = 0; b < H; b++) {
        const ones = nums.filter((x) => ((x >>> b) & 1) === 1).length, on = ones > half; if (on) ans |= 1 << b;
        f.push({ bit: b, ones, on, ans, H, text: `bit ${b}: ${ones} ${on ? ">" : "≤"} ${half}`, hl: [on ? "answer |= 1 << bit;" : "let ones = nums.iter().filter(|&&x| (x as u32 >> bit) & 1 == 1).count();"], say: `Bit ${b}: jedinicu ima ${ones} od ${n}. ${on ? `Više od ${half}, pa je bit ${b} odgovora 1.` : `Nije više od ${half}, pa je bit ${b} odgovora 0.`}${b === 0 ? " Većinski element daje više od pola glasova, pa njegov bit uvek pobeđuje." : ""}` });
      }
      const sign = nums.filter((x) => x < 0).length > half, res = majorityOf(nums);
      f.push({ bit: "rest", ans, H, done: true, answer: res, text: `${res}`, hl: ["answer as i32"], say: `Bitovi od ${H} do 31: ${neg ? `kod nenegativnih su 0, a kod negativnih 1. ${sign ? "Negativnih je više od pola, pa su ti bitovi odgovora 1, i broj je negativan" : "Negativnih nije više od pola, pa su ti bitovi 0"}` : "svi brojevi tu imaju nulu, pa je i odgovor ima"}. Petlja ih ipak sve broji. ${code("as i32")} vraća bitove kao broj sa znakom: ${res}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [counter(f.bit == null || f.bit === "rest" ? "bitovi" : `bit ${f.bit}: jedinica ${f.ones}`)], b = typeof f.bit === "number" ? f.bit : null;
      m.push(...row(nums, () => (f.done ? "seen" : "idle")));
      if (b != null) nums.forEach((x, i) => { const v = (x >>> b) & 1; m.push(mark.cell("b" + i, left(i, n), 166, S, 32, v, { size: 16, state: v ? (f.on ? "found" : "compare") : "dim" })); });
      else nums.forEach((_, i) => m.push(mark.cell("b" + i, left(i, n), 166, S, 32, "", { state: "ghost" })));
      m.push(label("la", 224, "answer, bit po bit (najniži desno):"));
      const shown = f.H, w = 34, x0 = (W - shown * (w + 4)) / 2;
      for (let k = 0; k < shown; k++) {
        const bit = shown - 1 - k, known = f.bit === "rest" || (b != null && bit <= b), v = (f.ans >>> bit) & 1;
        m.push(mark.cell("a" + bit, x0 + k * (w + 4), 234, w, 34, known ? v : "", { size: 15, sub: bit, state: !known ? "ghost" : bit === b ? (v ? "found" : "compare") : "seen" }));
      }
      return [...m, ...formula(306, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Pogledaj jedno mesto u binarnom zapisu, recimo bit 3. Više od pola brojeva su primerci većinskog elementa, i svi imaju isti bit 3. Ako je on 1, jedinica dobija više od pola glasova; ako je 0, nula dobija. Većinski bit na svakom mestu je zato bit odgovora. To je <a href="../../concepts/brojanje-bitova-po-mestu.html">brojanje bitova po mestu</a>, isto kao u zadatku 137.</p>`],
      ["Zašto ne treba provera", `
        <p>Bitovi se biraju nezavisno, pa bi na nizu bez većine nastao broj koji se u nizu možda uopšte ne javlja. Zadatak garantuje većinu, pa se to ne dešava.</p>`],
      ["Negativni brojevi", `
        <p>U <a href="../../concepts/operacije-nad-bitovima.html">komplementu dvojke</a> negativan broj ima bit 31 jednak 1, a i sve više bitove iznad svoje vrednosti. Glasanje radi i za njih bez izmene: <code>x as u32</code> čuva iste bitove, a <code>answer as i32</code> ih vraća kao broj sa znakom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(32 · n).</b> Za 50.000 elemenata 1,6 miliona provera bitova. Svaki prolaz je jednostavan i bez grananja, ali ih je 32, pa je u merenju ovo rešenje desetak puta sporije od Bojer-Mura.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li><code>x as u32 &gt;&gt; bit</code> je <a href="../../concepts/pomeranje-bitova.html">logičko pomeranje</a>: ulevo ulaze nule. Za <code>i32</code> bi pomeranje bilo aritmetičko, što ovde ne smeta, ali je <code>u32</code> jasnije.</li>
        <li><code>1 &lt;&lt; bit</code> sa <code>bit</code> do 31 staje u <code>u32</code>.</li></ul>`],
    ],
  };

  // ---------- 5. Bojer-Mur ----------
  const boyer = {
    id: "bojer_mur", tab: "5. Bojer-Mur", name: "Bojer-Murovo glasanje", file: "boyer_moore", best: true, technique: ["Boyer-Moore voting"], title: "Različiti se poništavaju u parovima", height: 250,
    time: "O(n)", space: "O(1)",
    lead: "Kandidat i broj glasova. Isti element dodaje glas, različit oduzima jedan. Kad glasova nema, sledeći element postaje kandidat.",
    pro: "Jedan prolaz, dva broja memorije, samo poređenja", con: "Bez garancije većine daje kandidata koga treba proveriti",
    why: [["Zašto je izabrano", "Najbolja složenost i u vremenu i u memoriji. U merenju je brža samo gruba sila kad je većina izmešana (do 3.000 elemenata), i sortiranje za 10 elemenata sa većinom od 90 %."], ["Ključ", "Par različitih vrednosti se može izbaciti, a većina ostaje većina."]],
    frames({ nums }) {
      const n = nums.length, f = []; let cand = nums[0], votes = 0, firstCancel = true, firstNew = true;
      const stack = [], pairs = [];
      const snap = (o) => f.push({ cand, votes, stack: [...stack], pairs: pairs.map((p) => [...p]), ...o });
      snap({ i: null, say: `Na početku nema glasova. Kandidat je ${nums[0]} samo zato što promenljiva mora da ima vrednost; prvi korak ga ionako postavlja.`, hl: ["let mut votes = 0u32;"] });
      for (let i = 0; i < n; i++) {
        const x = nums[i];
        if (votes === 0) {
          cand = x; stack.push(i); votes = 1;
          snap({ i, fresh: true, hl: ["candidate = x;"], say: firstNew ? `Glasova nema, pa ${x} postaje kandidat sa jednim glasom. Sve pre ovog mesta se poništilo u parovima i više ne utiče na ishod.` : `Glasovi su opet na nuli: novi kandidat je ${x}.` });
          firstNew = false;
        } else if (x === cand) {
          stack.push(i); votes++;
          snap({ i, hl: ["votes += 1;"], say: `${x} je isto što i kandidat: još jedan glas, ukupno ${votes}.` });
        } else {
          const j = stack.pop(); pairs.push([j, i]); votes--;
          snap({ i, pair: [j, i], hl: ["votes -= 1;"], say: firstCancel ? `${x} nije kandidat ${cand}. Poništava se sa jednim njegovim primerkom, sa mesta ${j}: par različitih vrednosti se izbacuje. Ostaje ${votes} ${plural(votes, "glas", "glasa", "glasova")}.` : `${x} poništava jedan glas za ${cand} (mesto ${j}). Ostaje ${votes}.` });
          firstCancel = false;
        }
      }
      snap({ i: null, done: true, answer: cand, text: `candidate = ${cand}`, hl: [], say: `Kraj niza. Kandidat ${cand} ima ${votes} ${plural(votes, "neponišten glas", "neponištena glasa", "neponištenih glasova")}. Svaki par lukom spojenih mesta je par različitih vrednosti; većina u njima izgubi najviše polovinu, pa je ono što preživi baš većinski element.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, gone = new Set(f.pairs.flat()), m = [counter(`votes: ${f.votes}`)];
      f.pairs.forEach(([a, b]) => m.push(mark.arc(`p${a}-${b}`, mid(a, n), mid(b, n), ROW - 6, { state: f.pair && f.pair[1] === b ? "compare" : "dim" })));
      m.push(...row(nums, (i) => (i === f.i ? (f.pair ? "compare" : "active") : f.stack.includes(i) ? (f.done ? "found" : "seen") : gone.has(i) ? "dim" : "idle")));
      const top = f.stack.at(-1);
      if (top != null) m.push(below("cand", top, n, 166, `candidate: ${f.cand}`, f.done ? "found" : "active"));
      return [...m, ...formula(232, f.text)];
    },
    article: [
      ["Ideja", `
        <p><a href="../../concepts/bojer-murovo-glasanje.html">Bojer-Murovo glasanje</a> čuva samo kandidata i broj glasova. Elementi se zamišljeno sparuju: svaki koji se razlikuje od kandidata „ubije“ jedan njegov primerak, i oba nestaju. Na sceni su takvi parovi spojeni lukom.</p>`],
      ["Zašto je tačno", `
        <p>Izbacivanje para <b>različitih</b> vrednosti čuva većinu: od n elemenata nestanu dva, a od većine najviše jedan. Ako je imala više od n/2, sada ima više od (n − 2)/2. Algoritam stalno izbacuje takve parove. Na kraju ostaje samo nekoliko primeraka iste vrednosti, kandidata, i oni moraju da budu većina onoga što je ostalo. A pošto je većina očuvana, kandidat je većinski element celog niza.</p>
        <p>Kad glasovi padnu na nulu, sve pre tog mesta je razbijeno na parove i niz „počinje ispočetka“ sa ostatkom, u kom je većina i dalje većina.</p>`],
      ["Kada treba druga provera", `
        <p>Bez garancije da većina postoji, kandidat je samo jedini <b>mogući</b> odgovor. U nizu 1, 2, 3 ostaje 3, a većine nema. Tada se prođe još jednom i prebroji kandidat. To je i dalje O(n) i O(1).</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Tačno jedan prolaz, bez ranog izlaza. Za 50.000 elemenata 50.000 poređenja.</p>
        <p><b>Memorija, O(1).</b> Dva broja. Niz se može čitati i kao tok, element po element, bez čuvanja.</p>`],
      ["Šta ograničava brzinu", `
        <p>Svaki korak čeka prethodni: da bi se znalo da li x dodaje ili oduzima glas, mora da se zna kandidat, a on zavisi od glasova iz prošlog koraka. Taj lanac zavisnosti se ne može rasporediti na više elemenata odjednom, pa petlja traje oko jednu nanosekundu po elementu, bez obzira na raspored. Probna verzija bez ijednog <code>if</code> (kandidat i glasovi računati izrazima) u probnom merenju, koje nije u tabeli, nije bila brža.</p>
        <p>Zato prolaz koji samo broji jednu vrednost, kao u grubom rešenju, ume da bude brži: tamo su koraci nezavisni, pa prevodilac obrađuje više elemenata odjednom.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>votes</code> je <code>u32</code>: ne može da padne ispod nule, jer se oduzima samo kad je bar 1.</li>
        <li><code>for x in nums</code> troši niz, pa se vrednosti dobijaju bez pozajmice.</li>
        <li><code>nums[0]</code> je samo početna vrednost; zadatak garantuje bar jedan element.</li></ul>`],
    ],
  };

  LC.start({
    number: 169, title: "Majority Element", difficulty: "Lako", url: "https://leetcode.com/problems/majority-element/",
    meta: {
      date: "2026-12-17",
      card: "grupisanje",
      summary: "Nađi vrednost koja zauzima više od pola niza.",
      topics: ["Hash table", "Array", "Bit manipulation", "Sorting"],
      techniques: ["Boyer-Moore voting", "Counting bits by position", "Brute force", "Counting", "Sorting"],
      structures: ["HashMap", "Vec"],
      rust: ["entry", "or_default", "Bit shifts", "with_capacity"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 30 }],
      presets: [
        { label: "Kandidat se menja", values: { nums: "5, 1, 5, 2, 2, 7, 2, 2, 2" } },
        { label: "LeetCode 1", values: { nums: "3, 2, 3" } },
        { label: "LeetCode 2", values: { nums: "2, 2, 1, 1, 1, 2, 2" } },
        { label: "Većina na kraju", values: { nums: "4, 6, 8, 9, 9, 9, 9, 9" } },
        { label: "Negativni brojevi", values: { nums: "-3, 4, -3, -3, 8" } },
        { label: "Jedan element", values: { nums: "7" } },
      ],
      parse(v) {
        const nums = v.nums.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t)) throw new Error(`nums: „${t}“ nije ceo broj.`); return +t; });
        if (!nums.length || nums.length > 12) throw new Error("nums: za prikaz treba od 1 do 12 brojeva.");
        if (nums.some((x) => Math.abs(x) > 999)) throw new Error("nums: za prikaz brojevi moraju biti od −999 do 999.");
        if (majorityOf(nums) == null) throw new Error("nums: nijedna vrednost ne zauzima više od pola niza, a zadatak to garantuje.");
        return { nums };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 12), major = Math.floor(rnd() * 21) - 10, k = Math.floor(n / 2) + 1 + Math.floor(rnd() * (n - Math.floor(n / 2)));
        const nums = Array.from({ length: n }, (_, i) => (i < k ? major : Math.floor(rnd() * 21) - 10));
        for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [nums[i], nums[j]] = [nums[j], nums[i]]; }
        return { nums };
      },
      valid: ({ nums }, ans) => ans === majorityOf(nums),
    },
    scenes: [task, brute, hash, sorted, bits, boyer],
    compare: {
      nLabel: "broj elemenata",
      layouts: [["scattered", "većina tačno n/2 + 1, izmešana"], ["heavy", "većina 90 %, izmešana"], ["late", "većina u bloku na kraju"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz sa slučajnim vrednostima do milijardu. Pravljenje i oslobađanje ulaza se ne mere. Gruba sila je merena do 3.000 elemenata.",
      verdictTitle: "Izabrano: Bojer-Murovo glasanje",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), us = (v) => num(Math.round(v / 100) / 10), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const s = at("scattered", 50000), h = at("heavy", 50000), l = at("late", 50000), lb = at("late", 3000), s3 = at("scattered", 3000);
        return `<p>Jedan prolaz, dva broja memorije i samo poređenja. Za 50.000 izmešanih elemenata traje ${us(s.boyer_moore)} µs.</p>
        <ul><li><b>Zašto ne bitovi:</b> ista memorija, ali 32 prolaza. Za 50.000 elemenata ${us(s.bit_vote)} µs, ${x(s.bit_vote / s.boyer_moore)} puta sporije.</li>
        <li><b>Zašto ne HashMap:</b> O(n) memorije i heširanje. Na izmešanom nizu ${x(s.hash_count / s.boyer_moore)} puta sporije. Kad je većina 90 % niza, rani izlaz pomaže, ali je i tada ${x(h.hash_count / h.boyer_moore)} puta sporije.</li>
        <li><b>Zašto ne sortiranje:</b> O(n log n), ${x(s.sort_middle / s.boyer_moore)} puta sporije na 50.000 izmešanih. Na bloku na kraju je niz skoro uređen, pa je razlika ${x(l.sort_middle / l.boyer_moore)} puta.</li>
        <li><b>Zašto ne gruba sila:</b> O(n²). Kad je većina na kraju, za 3.000 elemenata traje ${us(lb.brute_force)} µs, prema ${us(lb.boyer_moore)} µs.</li>
        <li><b>Gde izabrano gubi:</b> baš od grube sile, kad je većina izmešana. Prvi element je tada većinski sa verovatnoćom većom od pola, pa gruba sila obično završi posle jednog ili dva brza prolaza brojanja. Za 3.000 izmešanih elemenata ${us(s3.brute_force)} prema ${us(s3.boyer_moore)} µs, ${x(s3.boyer_moore / s3.brute_force)} puta brže od izabranog. To je sreća rasporeda, a ne granica: jedan nepovoljan niz je ${x(lb.brute_force / lb.boyer_moore)} puta sporiji.</li></ul>`;
      },
      article: [
        ["Od brojanja do poništavanja", `
          <p>Rešenja se razlikuju po tome šta pamte o nizu.</p>
          <ul><li><b>Gruba sila</b> ne pamti ništa, pa sve broji iznova.</li>
          <li><b>HashMap</b> pamti broj za svaku vrednost.</li>
          <li><b>Sortiranje</b> pamti ceo raspored, uređen.</li>
          <li><b>Bitovi</b> pamte 32 brojača, ali jedan po jedan.</li>
          <li><b>Bojer-Mur</b> pamti jednog kandidata i jedan broj.</li></ul>
          <p>Poslednja tri koriste isto: većina je više od pola. Ta činjenica dozvoljava da se ne zna koliko se puta javlja svaka druga vrednost.</p>`],
        ["Kako čitati raspored „na kraju“", `
          <p>Gruba sila tu ima najgori slučaj: prvih n/2 kandidata promaši. HashMap mora da pročita skoro ceo niz pre nego što brojač pređe polovinu. Bojer-Mur ne mari za raspored: uvek tačno n koraka, i skoro isto vreme u sva tri rasporeda.</p>`],
        ["Zašto je gruba sila na izmešanim nizovima tako brza", `
          <p>Na rasporedu sa izmešanom većinom gruba sila je do 3.000 elemenata brža od svih ostalih. Prvi kandidat je većinski u više od pola slučajeva, a brojanje jedne vrednosti je prost prolaz bez zavisnosti između koraka. To je dobar primer zašto se bira po najgorem slučaju: isti kod na nizu sa većinom na kraju, za 3.000 elemenata, traje nekoliko stotina puta duže.</p>`],
        ["Kada uzeti šta", `
          <ul><li><b>Većina nije zagarantovana:</b> Bojer-Mur pa drugi prolaz koji prebroji kandidata.</li>
          <li><b>Treba i broj za svaku vrednost:</b> HashMap.</li>
          <li><b>Vrednosti koje se javljaju više od n/k puta:</b> uopštenje Bojer-Mura sa k − 1 kandidata (Misra-Gris). Za k = 3 to je zadatak 229.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Izbor srednjeg elementa</b> (<code>select_nth_unstable</code>). Ista ideja kao sortiranje, ali u proseku O(n).</li>
          <li><b>Podeli pa vladaj.</b> Većinski element celog niza je većinski u bar jednoj polovini, pa se rekurzivno nađu kandidati polovina i prebroje. Isto O(n log n) kao sortiranje, uz rekurziju i ponovna prebrojavanja.</li>
          <li><b>Slučajan izbor.</b> Uzme se nasumičan element i prebroji; sa verovatnoćom većom od pola je pogodak. Očekivano O(n), ali najgori slučaj nije ograničen.</li></ul>`],
      ],
    },
  });
})();
