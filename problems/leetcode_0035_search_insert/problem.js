// Search Insert Position: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 58, GAP = 12, Y = 112;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const mid = (i, n) => left(i, n) + S / 2;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const places = (n) => `${n} ${plural(n, "mesto", "mesta", "mesta")}`;
  const solve = (nums, t) => nums.filter((x) => x < t).length;

  // ---------- zajedničko crtanje ----------
  const header = (c, target) => [mark.text("count", 24, 32, `pogledano mesta: ${c}`, { cls: "label", size: 15 }), mark.text("target", W - 24, 32, `traži se ${target}`, { anchor: "end", cls: "strong", size: 18 })];
  const row = (a, state) => a.map((v, i) => mark.cell("p" + i, left(i, a.length), Y, S, S, v, { sub: i, size: 22, state: state(i) }));
  const formula = (text) => (text ? [mark.text("formula", W / 2, 290, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const above = (key, i, n, text = key) => mark.pointer(key, mid(i, n), Y - 8, text, { state: "active", down: true });
  const below = (key, i, n, text = key) => mark.pointer(key, mid(i, n), Y + 86, text, { state: "active" });
  /** Kraj: pokazivač na mesto odgovora, i kad je ono iza poslednjeg broja. */
  const finish = (f) => [...row(f.nums, (i) => (i === f.answer ? (f.nums[i] === f.target ? "found" : "compare") : "seen")), below("mesto", f.answer, f.nums.length), ...formula(`vraća se ${f.answer}`)];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 310,
    lead: "Niz različitih brojeva je rastući. Ako je <code>target</code> u njemu, vrati njegovo mesto. Ako nije, vrati <b>mesto na kom bi stajao</b> da niz ostane uređen. Vreme mora da bude <b>O(log n)</b>.",
    frames({ nums, target }) {
      const n = nums.length, at = solve(nums, target), has = nums[at] === target, f = [];
      f.push({ nums, target, say: `Niz ima ${numbers(n)}, od najmanjeg ka najvećem, bez ponavljanja. Pitanje je gde je mesto broja ${target}.` });
      f.push({ nums, target, split: at, say: at === 0 ? `Nijedan broj nije manji od ${target}.` : at === n ? `Svi brojevi su manji od ${target}.` : `Levo su brojevi manji od ${target}, a ima ih ${at}. Desno su oni koji nisu manji.` });
      f.push({ nums, target, split: at, done: true, answer: at, say: has ? `${target} postoji i stoji na mestu ${at}. Ispred njega je ${at === 0 ? "nula brojeva" : `baš ${numbers(at)}`}, pa je mesto isto što i broj manjih.` : `Broja ${target} nema. Da se ubaci, ispred njega bi bilo ${at === 0 ? "nula brojeva" : numbers(at)}, pa bi dobio mesto ${at}${at === n ? ", odmah iza poslednjeg" : ""}. Niz se pri tome ne menja, vraća se samo mesto.` });
      return f;
    },
    draw(f) {
      const n = f.nums.length;
      return [mark.text("target", W - 24, 32, `traži se ${f.target}`, { anchor: "end", cls: "strong", size: 18 }),
        ...row(f.nums, (i) => (f.done && i === f.split && f.nums[i] === f.target ? "found" : f.split != null ? (i < f.split ? "active" : "compare") : "idle")),
        ...(f.done ? [below("mesto", f.split, n), ...formula(`vraća se ${f.split}`)] : [])];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Knjige na polici su poređane po broju. Dobiješ broj i treba da pokažeš prstom: ili na knjigu sa tim brojem, ili na mesto na koje bi je gurnuo.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>[1, 3, 5, 6], traži se 5  ->  2
[1, 3, 5, 6], traži se 2  ->  1
[1, 3, 5, 6], traži se 7  ->  4</pre>`],
      ["Dva pitanja su zapravo jedno", `
        <p>Zadatak zvuči kao da ima dva slučaja: broj postoji, ili ne postoji. Ali oba imaju isti odgovor: <b>koliko je brojeva manje od traženog</b>.</p>
        <p>Ako broj postoji, ispred njega su tačno svi manji, pa je njihov broj njegovo mesto. Ako ne postoji, isti ti brojevi bi stajali ispred njega. Kad se to primeti, poseban slučaj nestaje.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Niz ima od 1 do 10.000 brojeva.</b> Nikad nije prazan.</li>
        <li><b>Brojevi su različiti i rastu.</b> Zato je odgovor jednoznačan.</li>
        <li><b>Brojevi su između −10.000 i 10.000.</b></li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Broj veći od svih.</b> Odgovor je dužina niza, a to nije ispravan indeks. Sme da se vrati, ali ne sme da se čita.</li>
        <li><b>Broj manji od svih.</b> Odgovor je 0. Ako se granica pomera sa <code>high = middle - 1</code> nad tipom <code>usize</code>, ovde se ide ispod nule.</li>
        <li><b>Odgovor za jedan pored.</b> Kad petlja stane, treba znati da li granica pokazuje na poslednji manji ili na prvi veći.</li></ul>`],
    ],
  };

  // ---------- 1. redom ----------
  const linear = {
    id: "redom", tab: "1. Redom", name: "Redom", file: "linear_scan", title: "Stani kod prvog koji nije manji", height: 320,
    time: "O(n)", space: "O(1)",
    lead: "Ide se od početka dok su brojevi manji od traženog. Prvi koji je jednak ili veći stoji baš na mestu koje se traži.",
    pro: "Najkraći kod, i najbrže na kratkim nizovima", con: "Ne ispunjava traženo O(log n)",
    why: [["Prednost", "Oba slučaja, „postoji“ i „ne postoji“, pokriva jedan uslov."], ["Mana", "Kad je mesto na kraju, pogleda se ceo niz."]],
    frames({ nums, target }) {
      const n = nums.length, at = solve(nums, target), f = [];
      f.push({ nums, target, c: 0, hl: ["nums.iter()"], say: "Kreće se od najmanjeg broja." });
      for (let i = 0; i < n; i++) {
        const stop = nums[i] >= target;
        f.push({ nums, target, c: i + 1, i, text: `${nums[i]} ≥ ${target} ?  ${stop ? "da" : "ne"}`, hl: [".position(|&x| x >= target)"], say: stop ? `${nums[i]} ${nums[i] === target ? "je traženi broj" : `je veće od ${target}, a svi pre njega su manji. ${target} bi stao baš ovde, a ${nums[i]} bi se pomerio udesno`}. Dalje ne treba gledati.` : i ? `I ${nums[i]} je manje, pa je mesto još desnije.` : `${nums[i]} je manje od ${target}, pa mesto mora da bude desno od njega.` });
        if (stop) break;
      }
      f.push({ nums, target, c: Math.min(at + 1, n), answer: at, hl: at === n ? [".unwrap_or(nums.len())"] : [".position(|&x| x >= target)"], say: at === n ? `Nijedan broj nije zaustavio pretragu. ${code("position")} vraća ${code("None")}, a tada je mesto na kraju: ${n}.` : `Vraća se ${at}. Pogledano je ${places(at + 1)} od ${n}.` });
      return f;
    },
    draw(f) {
      if (f.answer != null) return [...header(f.c, f.target), ...finish(f)];
      return [...header(f.c, f.target), ...row(f.nums, (i) => (i === f.i ? "compare" : i < (f.i ?? 0) ? "seen" : "idle")), ...(f.i != null ? [above("i", f.i, f.nums.length)] : []), ...formula(f.text)];
    },
    article: [
      ["Ideja", "<p>Pošto brojevi rastu, prvi koji nije manji od traženog deli niz na „pre“ i „posle“. Njegovo mesto je odgovor, bilo da je jednak ili veći.</p>"],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Najviše 10.000 poređenja, u proseku oko polovine. Zadatak izričito traži O(log n), pa ovo rešenje ne može da bude izabrano.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Zašto je brzo na kratkim nizovima", `
        <p>Brojevi se čitaju redom, pa ih procesor unapred donosi u keš. Ishod poređenja je svaki put isti, sve do poslednjeg, pa ga procesor i pogađa. Korak zato košta manje od nanosekunde. Korak binarne pretrage je skuplji, ali ih je mnogo manje.</p>
        <p>Na kartici poređenja se vidi gde se linije seku. Zato biblioteke za sortiranje i pretragu male delove često obrađuju redom.</p>`],
      ["Detalji u Rustu", `
        <p><code>position</code> vraća <code>Option</code>. <code>None</code> ovde nije greška, nego poruka da su svi brojevi manji. <code>unwrap_or(nums.len())</code> tu poruku pretvara u ispravan odgovor.</p>`],
    ],
  };

  // ---------- 2. tri ishoda ----------
  const classic = {
    id: "tri_ishoda", tab: "2. Tri ishoda", name: "Tri ishoda", file: "classic", title: "Polovljenje koje staje na pogotku", height: 320,
    time: "O(log n)", space: "O(1)",
    lead: "Pogleda se sredina. Ako je to traženi broj, gotovo je. Ako je premali, otpada leva polovina, a ako je prevelik, desna.",
    pro: "Poznat i čitljiv oblik; može da stane ranije", con: "Procesor u svakom krugu mora da pogađa na koju stranu se ide",
    why: [["Ključ", "Kad broja nema, low na kraju stoji baš na mestu umetanja."], ["Mana", "Ishod poređenja je nepredvidiv, pa se često pogreši i gubi vreme."]],
    frames({ nums, target }) {
      const n = nums.length, f = [];
      let low = 0, high = n, c = 0, k = 0;
      const snap = (o) => f.push({ nums, target, c, low, high, ...o });
      snap({ hl: ["let (mut low, mut high) = (0, nums.len());"], say: `${code("low")} i ${code("high")} ograđuju deo o kom se još ništa ne zna. Levo od ${code("low")} će uvek biti samo manji brojevi, a od ${code("high")} nadesno samo veći.` });
      while (low < high) {
        const m = low + ((high - low) >> 1), v = nums[m]; c++;
        snap({ m, text: `${v} ${v === target ? "=" : v < target ? "<" : ">"} ${target}`, hl: ["match nums[middle].cmp(&target) {"], say: `Sredina je mesto ${m}, sa brojem ${v}. ${k++ ? "" : "Jedno poređenje daje jedan od tri ishoda: manje, veće ili jednako. "}${v === target ? "Jednako je." : v < target ? "Premalo." : "Previše."}` });
        if (v === target) { f.push({ nums, target, c, answer: m, hl: ["Ordering::Equal => return middle as i32,"], say: `Broj je nađen, pa se odmah vraća ${m}. Pogledano je ${places(c)}.` }); return f; }
        if (v < target) { low = m + 1; snap({ hl: ["Ordering::Less => low = middle + 1,"], say: `${v} i sve levo od njega je manje od ${target}. Zato ${code("low")} prelazi <b>iza</b> sredine, na ${low}.` }); }
        else { high = m; snap({ hl: ["Ordering::Greater => high = middle,"], say: `${v} i sve desno od njega je veće od ${target}. ${code("high")} dolazi na ${high}. Samo mesto ${high} više nije kandidat za pogodak, ali može da bude mesto umetanja.` }); }
      }
      f.push({ nums, target, c, answer: low, hl: ["low as i32"], say: `Granice su se srele na mestu ${low}. Levo je sve manje, od njega nadesno sve veće, pa bi ${target} stao baš tu. Pogledano je ${places(c)}.` });
      return f;
    },
    draw(f) {
      const n = f.nums.length;
      if (f.answer != null) return [...header(f.c, f.target), ...finish(f)];
      const m = [...header(f.c, f.target), ...row(f.nums, (i) => (i === f.m ? "compare" : i >= f.low && i < f.high ? "active" : "dim"))];
      if (f.m != null) m.push(above("middle", f.m, n));
      if (f.low === f.high) m.push(below("low", f.low, n, "low = high")); else m.push(below("low", f.low, n), below("high", f.high, n));
      return [...m, ...formula(f.text)];
    },
    article: [
      ["Ideja", "<p>Ovo je binarna pretraga kakva se prva uči. Sredina se poredi sa traženim brojem, i polovina niza otpada. Jedina razlika je na kraju: umesto „nema ga“ vraća se mesto na kom bi stajao.</p>"],
      ["Zašto je low baš pravo mesto", `
        <p>Tokom cele petlje važe dve rečenice:</p>
        <ul><li>sve levo od <code>low</code> je manje od traženog;</li>
        <li>sve od <code>high</code> nadesno je veće od traženog.</li></ul>
        <p>Na početku važe jer tih delova nema. Svaki krug ih čuva, jer se granica pomera samo preko brojeva za koje je to dokazano. Kad se <code>low</code> i <code>high</code> sretnu, između nema ničega, pa je to jedino mesto na kom niz ostaje uređen.</p>`],
      ["Zamke", `
        <ul><li><b><code>low = middle</code> umesto <code>middle + 1</code>.</b> Kad ostane jedan broj, sredina je isto što i <code>low</code>, pa se opseg više ne smanjuje i petlja se nikad ne završi.</li>
        <li><b>Mešanje dva oblika.</b> Ako <code>high</code> nije uključen, petlja ide dok je <code>low &lt; high</code>, i piše se <code>high = middle</code>. Oblik u kom jeste uključen ima <code>&lt;=</code> i <code>middle - 1</code>. Svaki je ispravan za sebe, a mešavina nije.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(log n).</b> Za 10.000 brojeva najviše 14 krugova.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Da li se isplati stati ranije", `
        <p>Manje nego što izgleda. U poslednjem krugu se nalazi oko polovina svih brojeva, a u pretposlednjem četvrtina. Rano zaustavljanje zato u proseku uštedi samo oko jedan krug. A kad broja nema, ne uštedi ništa.</p>
        <p>Za to se plaća grananje koje procesor ne ume da pogodi. Više o tome je uz <a href="#bez_grananja">izabrano rešenje</a>.</p>`],
    ],
  };

  // ---------- 3. procena mesta ----------
  const inter = {
    id: "procena", tab: "3. Procena mesta", name: "Procena mesta", file: "interpolation", title: "Proceni mesto iz same vrednosti", height: 320,
    time: "O(n)", space: "O(1)",
    lead: "U imeniku se prezime na slovo V ne traži od sredine, nego pri kraju. I ovde se iz vrednosti broja proceni gde bi trebalo da stoji.",
    pro: "Na ravnomerno raspoređenim brojevima stigne do cilja u nekoliko koraka", con: "Jedan broj koji odskače od ostalih kvari procenu, pa je najgori slučaj O(n)",
    why: [["Prednost", "Koristi vrednosti brojeva, a ne samo njihov redosled."], ["Zamka", "Za loše raspoređene brojeve se pretvara u prolaz redom."]],
    frames({ nums, target }) {
      const n = nums.length, f = [];
      let low = 0, high = n - 1, c = 1, k = 0;
      const snap = (o) => f.push({ nums, target, c, low, high, ...o });
      snap({ text: `${target} ≤ ${nums[0]} ?  ${target <= nums[0] ? "da" : "ne"}`, hl: ["if target <= nums[low] {"], say: `Prvo se proverava da li je broj uopšte unutar opsega. Najmanji broj u nizu je ${nums[0]}.` });
      if (target <= nums[0]) { f.push({ nums, target, c, answer: 0, hl: ["return 0;"], say: `${target} nije veće od najmanjeg, pa je mesto 0.` }); return f; }
      c = 2;
      snap({ text: `${target} > ${nums[high]} ?  ${target > nums[high] ? "da" : "ne"}`, hl: ["if target > nums[high] {"], say: `Najveći broj je ${nums[high]}. ${target > nums[high] ? "Traženi je veći od njega." : `Traženi je dakle negde između krajeva. Od sada uvek važi: broj na ${code("low")} je manji od njega, a broj na ${code("high")} nije.`}` });
      if (target > nums[high]) { f.push({ nums, target, c, answer: n, hl: ["return nums.len() as i32;"], say: `Svi su manji, pa je mesto iza poslednjeg, ${n}.` }); return f; }
      while (high - low > 1) {
        const a = nums[low], b = nums[high], part = Math.floor(((target - a) * (high - low)) / (b - a)), g = Math.min(Math.max(low + part, low + 1), high - 1);
        c++;
        snap({ g, text: `(${target} − ${a}) · ${high - low} / (${b} − ${a}) = ${part}`.replace(/− -/g, "− −"), hl: ["let part = (i64::from(target) - a) * (high - low) as i64 / (b - a);"], say: `${k++ ? "" : `Vrednosti između krajeva rastu za ${b - a}, a ${target} je od početka udaljen ${target - a}. Toliki deo puta se pređe i po mestima. `}Procena je ${low} + ${part} = ${low + part}. ${g !== low + part ? `To je sam kraj opsega, koji je već poznat, pa se uzima prvo mesto unutra, ${g}.` : `Gleda se mesto ${g}.`}` });
        const less = nums[g] < target, old = high - low;
        if (less) low = g; else high = g;
        snap({ text: `${nums[g]} < ${target} ?  ${less ? "da" : "ne"}`, hl: [less ? "low = guess;" : "high = guess;"], say: `Na mestu ${g} je ${nums[g]}, ${less ? `manje od ${target}, pa se ${code("low")} pomera tu` : `a to nije manje od ${target}, pa se ${code("high")} pomera tu`}. ${old > 3 && old - (high - low) === 1 ? "Opseg se smanjio za samo jedno mesto: brojevi su neravnomerni, i procena ne pomaže." : `Između granica ${high - low - 1 === 0 ? "nema više nijednog mesta" : `${plural(high - low - 1, "je ostalo", "su ostala", "je ostalo")} ${places(high - low - 1)}`}.`}` });
      }
      f.push({ nums, target, c, answer: high, hl: ["high as i32"], say: `Granice su susedne: na ${low} je manji broj, a na ${high} nije. Zato je mesto ${high}. Pogledano je ${places(c)}.` });
      return f;
    },
    draw(f) {
      const n = f.nums.length;
      if (f.answer != null) return [...header(f.c, f.target), ...finish(f)];
      const m = [...header(f.c, f.target), ...row(f.nums, (i) => (i === f.g ? "compare" : i >= f.low && i <= f.high ? "active" : "dim"))];
      if (f.g != null) m.push(above("guess", f.g, n));
      if (f.low === f.high) m.push(below("low", f.low, n, "low = high")); else m.push(below("low", f.low, n), below("high", f.high, n));
      return [...m, ...formula(f.text)];
    },
    article: [
      ["Ideja", `
        <p>Binarna pretraga pita samo „manje ili veće“. Koliko je manje, ne koristi. A to često mnogo govori: ako brojevi idu od 0 do 1.000, a traži se 950, vredi pogledati pri kraju, a ne na sredini.</p>
        <p>Pretpostavi se da vrednosti rastu ravnomerno, kao po pravoj liniji. Tada se mesto dobija iz srazmere:</p>
        <pre>pređeni deo vrednosti      pređeni deo mesta
(target - a) / (b - a)  =  (guess - low) / (high - low)</pre>`],
      ["Zašto je tačno i kad procena promaši", `
        <p>Procena ne utiče na ispravnost, samo na brzinu. Posle svakog pogleda se opseg suzi prema istom pravilu kao i kod polovljenja: na <code>low</code> je uvek manji broj, a na <code>high</code> nije.</p>
        <p>Treba samo obezbediti da se opseg svaki put smanji. Zato se procena ograničava na mesta strogo između granica. Bez toga bi procena jednaka <code>low</code> vrtela petlju u krug.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n) u najgorem slučaju.</b> Za ravnomerno nasumične brojeve očekivano je O(log log n), što je za 10.000 brojeva svega nekoliko koraka. Ali jedan broj koji odskače pokvari sve. U nizu <code>[1, 2, 3, …, 1000000]</code> je srazmera stalno skoro nula, pa se ide mesto po mesto.</p>
        <p>Zadatak traži O(log n) bez uslova o rasporedu. Zato ovo rešenje ne može da bude izabrano, iako je na dobrim podacima vrlo brzo.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Zamke", `
        <ul><li><b>Prekoračenje.</b> Proizvod razlike vrednosti i broja mesta lako pređe <code>i32</code>, pa se računa u <code>i64</code>.</li>
        <li><b>Deljenje nulom.</b> Desilo bi se da su krajevi jednaki. Ovde ne mogu da budu, jer je na <code>low</code> broj manji od traženog, a na <code>high</code> nije.</li></ul>`],
      ["Kada se koristi", `
        <p>Kad su vrednosti ravnomerne, a jedno čitanje skupo, na primer sa diska. Tada se više isplati računati nego čitati. Više je na stranici <a href="../../concepts/interpolaciona-pretraga.html">Interpolaciona pretraga</a>.</p>`],
    ],
  };

  // ---------- 4. bez grananja ----------
  const flat = {
    id: "bez_grananja", tab: "4. Bez grananja", name: "Bez grananja", file: "branchless", title: "Polovi uvek isto, ma šta ispalo", height: 320, best: true, technique: ["Binary search", "Branchless search"],
    time: "O(log n)", space: "O(1)",
    lead: "Broj krugova zavisi samo od dužine niza. Ishod poređenja ne odlučuje kojim putem kod ide, nego samo koliko se sabira: pola dužine ili nula.",
    pro: "Procesor nema šta da pogađa, pa su krugovi jeftiniji", con: "Ne staje ranije ni kad naiđe na broj; zapis je manje uobičajen",
    why: [["Zašto je izabrano", "Najbolja složenost, i ukupno najbrže među rešenjima koja je ispunjavaju."], ["Ključ", "Pitanje je koliko je brojeva manje, pa jednakost nije poseban slučaj."]],
    frames({ nums, target }) {
      const n = nums.length, f = [];
      let start = 0, size = n, c = 0, k = 0;
      const snap = (o) => f.push({ nums, target, c, start, size, ...o });
      snap({ hl: ["let mut start = 0;", "let mut size = nums.len();"], say: `Pamti se gde deo počinje i koliko je dugačak, umesto leve i desne granice. Na početku je to ceo niz, ${numbers(n)}.` });
      while (size > 1) {
        const h = size >> 1, m = start + h - 1, yes = nums[m] < target; c++;
        snap({ m, half: h, text: `(${nums[m]} < ${target}) · ${h} = ${yes ? h : 0}`, hl: ["start += usize::from(nums[start + half - 1] < target) * half;"], say: `Polovina od ${size} je ${h}. Gleda se <b>poslednji</b> broj prve polovine, ${nums[m]}. ${yes ? `Manji je od ${target}, pa su manji i svi pre njega. Uslov vredi 1, i ${code("start")} se pomera za ${h}.` : `Nije manji od ${target}, pa mesto sigurno nije desno od njega. Uslov vredi 0, i ${code("start")} ostaje gde je.`}${k++ ? "" : " U oba slučaja se izvrše iste naredbe: poređenje, množenje i sabiranje."}` });
        start += yes ? h : 0; size -= h;
        snap({ hl: ["size -= half;"], say: `Dužina se smanjuje za ${h}, na ${size}, kako god poređenje da je ispalo.${k === 1 && !yes && n % 2 ? " Kad je dužina neparna, ostane i jedno mesto viška. To ne smeta, samo se proveri još jednom." : ""}` });
      }
      c++;
      const yes = nums[start] < target, at = start + (yes ? 1 : 0);
      snap({ m: start, text: `${start} + (${nums[start]} < ${target}) = ${at}`, hl: ["(start + usize::from(nums[start] < target)) as i32"], say: `Ostao je jedan broj, ${nums[start]}. ${yes ? "Manji je, pa je mesto odmah iza njega." : "Nije manji, pa je mesto baš ovde."} I ovo je sabiranje, a ne grananje.` });
      f.push({ nums, target, c, answer: at, hl: ["(start + usize::from(nums[start] < target)) as i32"], say: `Vraća se ${at}. Pogledano je ${places(c)}. Za svaki niz od ${numbers(n)} bi ih bilo isto toliko, bez obzira na to šta se traži.` });
      return f;
    },
    draw(f) {
      const n = f.nums.length;
      if (f.answer != null) return [...header(f.c, f.target), ...finish(f)];
      const end = f.start + f.size;
      const m = [...header(f.c, f.target), ...row(f.nums, (i) => (i === f.m ? "compare" : i >= f.start && i < end ? (f.half && i >= f.start + f.half ? "idle" : "active") : "dim")), below("start", f.start, n), mark.text("size", 24, 58, `size: ${f.size}`, { cls: "label", size: 15 })];
      if (f.m != null) m.push(above("gleda se", f.m, n));
      return [...m, ...formula(f.text)];
    },
    article: [
      ["Ideja", `
        <p>Procesor ne čeka ishod uslova. Pogodi ga i nastavi da radi unapred, a ako je pogrešio, baci urađeno i vrati se. To košta petnaestak taktova.</p>
        <p>U binarnoj pretrazi je ishod „levo ili desno“ kao bacanje novčića, pa se greši otprilike svaki drugi put. Ovo rešenje uklanja pitanje: ishod poređenja postaje broj, 0 ili 1, i njime se računa. Put kroz kod je uvek isti.</p>`],
      ["Zašto je tačno", `
        <p>U svakom krugu važi: <b>sve pre <code>start</code> je manje od traženog, a odgovor je između <code>start</code> i <code>start + size</code></b>, uključujući oba kraja.</p>
        <p>Ako je poslednji broj prve polovine manji, cela ta polovina je manja i sme da se preskoči. Ako nije, odgovor je najviše na njegovom mestu, pa je skraćivanje sa desne strane bezbedno.</p>
        <p>Kad ostane jedan broj, odgovor je njegovo mesto ili prvo iza njega. To odluči poslednje poređenje.</p>`],
      ["Zašto se oduzima half, a ne ostavlja half", `
        <p>Za neparnu dužinu polovine nisu jednake. Dužina 5 se deli na 2 i 3. Posle kruga ostaje <code>size - half</code>, dakle veći deo, 3. Ako je prva polovina otpala, to je baš ono što je ostalo. Ako nije, zadržano je jedno mesto više nego što mora. Time se ništa ne kvari, a dužina ostaje nezavisna od ishoda.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n).</b> Za 10.000 brojeva uvek tačno 15 pogleda, ni više ni manje. Prethodna rešenja ponekad stanu ranije, ali im je svaki krug skuplji.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <p><code>usize::from(uslov)</code> pretvara <code>true</code> u 1, a <code>false</code> u 0. Rust to ne radi sam od sebe, pa se vidi da je namerno.</p>
        <p>Prevodilac ovo obično prevede u naredbu uslovnog prenosa, bez pravog množenja. Nije obavezan na to: i od <code>if</code> sme da napravi isti kod, i obrnuto. Zato se ovakva tvrdnja proverava merenjem.</p>
        <p>U stvarnom programu se piše <code>nums.partition_point(|&amp;x| x &lt; target)</code>. Današnja verzija biblioteke unutra radi skoro isto ovo. Više je na stranici <a href="../../concepts/pretraga-bez-grananja.html">Pretraga bez grananja</a>.</p>`],
    ],
  };

  LC.start({
    number: 35, title: "Search Insert Position", difficulty: "Lako", url: "https://leetcode.com/problems/search-insert-position/",
    meta: {
      date: "2026-12-13",
      card: "opseg-u-uredjenom",
      summary: "Nađi mesto broja u rastućem nizu, ili mesto na kom bi stajao.",
      topics: ["Array"],
      techniques: ["Binary search", "Branchless search", "Interpolation search", "Brute force"],
      structures: ["Vec"],
      rust: ["Ordering", "match"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 26 }, { id: "target", label: "target", size: 5 }],
      presets: [
        { label: "Jedan broj odskače", values: { nums: "2, 4, 5, 7, 8, 10, 11, 90", target: "9" } },
        { label: "LeetCode 1: postoji", values: { nums: "1, 3, 5, 6", target: "5" } },
        { label: "LeetCode 2: ne postoji", values: { nums: "1, 3, 5, 6", target: "2" } },
        { label: "LeetCode 3: veći od svih", values: { nums: "1, 3, 5, 6", target: "7" } },
        { label: "Ravnomerni brojevi", values: { nums: "10, 20, 30, 40, 50, 60, 70, 80, 90", target: "80" } },
        { label: "Jedan broj", values: { nums: "4", target: "3" } },
      ],
      parse(v) {
        const int = (t, name) => { if (!/^-?\d+$/.test(t)) throw new Error(`${name}: „${t}“ nije ceo broj.`); if (Math.abs(+t) > 999) throw new Error(`${name}: za prikaz treba broj između −999 i 999.`); return +t + 0; };
        const nums = v.nums.split(/[\s,;[\]]+/).filter(Boolean).map((t) => int(t, "nums"));
        if (!nums.length || nums.length > 9) throw new Error("nums: za prikaz treba od 1 do 9 brojeva.");
        if (nums.some((x, i) => i && x <= nums[i - 1])) throw new Error("nums: brojevi moraju da budu različiti i da rastu.");
        return { nums, target: int(v.target.trim(), "target") };
      },
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n), n = 1 + r(9), s = new Set();
        while (s.size < n) s.add(r(4) ? r(20) - 5 : r(200));
        const nums = [...s].sort((a, b) => a - b);
        return { nums, target: r(2) ? nums[r(n)] : r(30) - 8 };
      },
      valid: ({ nums, target }, ans) => ans === solve(nums, target),
    },
    scenes: [task, linear, classic, inter, flat],
    compare: {
      nLabel: "broj elemenata",
      layouts: [["even", "ravnomerni brojevi"], ["uneven", "neravnomerni brojevi"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija svoj niz i svoj traženi broj, koji postoji otprilike svaki drugi put. Pravljenje i oslobađanje niza se ne mere, jer traju duže od same pretrage. Zadatak dozvoljava najviše 10.000 brojeva, između −10.000 i 10.000. Duži nizovi i veće vrednosti su tu da se vidi kako se rešenja ponašaju.",
      verdictTitle: "Izabrano: bez grananja",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const e = at("even", 1000), u = at("uneven", 10000), s = at("even", 10), E1 = at("even", 10000), big = at("even", 100000);
        return `<p>Najbolja složenost i jednak broj koraka za svaki ulaz. Za 1.000 brojeva traje ${round(e.branchless)} ns, a polovljenje sa tri ishoda ${round(e.classic)} ns. Razlika nije u broju koraka, nego u tome što procesor nema šta da pogađa.</p>
        <ul><li><b>Zašto ne redom:</b> O(n), a zadatak traži O(log n). Za 10.000 brojeva je sporije ${round(E1.linear_scan / E1.branchless)} puta.</li>
        <li><b>Zašto ne tri ishoda:</b> ista složenost, ali svaki krug ima nepredvidivo grananje. Za 100.000 brojeva ${round(big.classic)} prema ${round(big.branchless)} ns.</li>
        <li><b>Zašto ne procena mesta:</b> u najgorem slučaju je O(n). Kad su brojevi neravnomerni, za 10.000 brojeva traje ${round(u.interpolation)} ns, a izabrano rešenje ${round(u.branchless)} ns.</li>
        <li><b>Gde izabrano gubi:</b> na kratkim nizovima je prolaz redom brži: za 10 brojeva ${round(s.linear_scan)} prema ${round(s.branchless)} ns. Na ravnomernim brojevima ume da bude brža procena mesta: za 10.000 brojeva ${round(E1.interpolation)} prema ${round(E1.branchless)} ns, a za 100.000 ${round(big.interpolation)} prema ${round(big.branchless)} ns. Nijedno od ta dva ne ispunjava O(log n).</li></ul>`;
      },
      article: [
        ["Kako čitati ova četiri rešenja", `
          <p>Sva četiri traže isto mesto: granicu između manjih i onih koji nisu manji. Razlikuju se po tome gde gledaju. Prvo gleda redom, drugo i četvrto u sredinu, a treće tamo gde misli da je broj.</p>
          <p>Drugo i četvrto gledaju skoro ista mesta. Ipak se razlikuju u vremenu, i to je najzanimljiviji deo ovog zadatka: isti broj koraka ne znači isti posao za procesor.</p>`],
        ["Kada pametnija procena postaje gora", `
          <p>Prebaci raspored na „neravnomerni brojevi“. Linija procene mesta ode iznad svih, pa i iznad prolaza redom. Ista funkcija je na ravnomernim brojevima među najbržima.</p>
          <p>Rešenje koje nešto pretpostavlja o podacima brže je dok je pretpostavka tačna. Ako zadatak tu pretpostavku ne garantuje, najgori slučaj mora da se računa.</p>`],
        ["Zašto je merenje ovde osetljivo", `
          <p>Cela pretraga traje kraće od jednog zauzimanja i oslobađanja velikog niza. Da se to meri zajedno, razlika među rešenjima se ne bi videla. Zato se oslobađanje odlaže do kraja merenja.</p>
          <p>Važno je i da se svaki put traži drugi broj u drugom nizu. Kad se ponavlja isto pitanje, procesor nauči niz ishoda, i rešenje sa grananjem izgleda brže nego što jeste.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Stvaran program:</b> <code>partition_point</code>. Isti postupak, već isproban, u jednom redu.</li>
          <li><b>Treba i da znaš da li broj postoji:</b> <code>binary_search</code>. <code>Ok</code> je mesto broja, a <code>Err</code> mesto za umetanje.</li>
          <li><b>Učiš ili si na razgovoru za posao:</b> tri ishoda. Najlakše se objasni.</li>
          <li><b>Često se i umeće:</b> mesto se nađe brzo, ali umetanje u <code>Vec</code> pomera sve iza njega. Tada je bolje uređeno stablo.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b><code>partition_point</code> i <code>binary_search</code> kao posebna rešenja.</b> Iznutra rade isto što i izabrano rešenje. Ovde je postupak napisan ručno da bi se video.</li>
          <li><b>Polovljenje sa dva ishoda i sa <code>if</code>.</b> Na pola puta između drugog i četvrtog: pitanje je kao u četvrtom, a zapis kao u drugom. Prevodilac od njega nekad napravi kod bez grananja, a nekad ne.</li>
          <li><b>Skokovi pa polovljenje.</b> Korisno kad je odgovor blizu početka ili kad se dužina ne zna. Prikazano je u zadatku 34.</li>
          <li><b>Rekurzivno polovljenje.</b> Isti postupak, uz memoriju za pozive.</li></ul>`],
      ],
    },
  });
})();
