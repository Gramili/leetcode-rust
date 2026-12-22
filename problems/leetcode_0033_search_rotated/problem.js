// Search in Rotated Sorted Array: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 58, GAP = 12, Y = 112;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const mid = (i, n) => left(i, n) + S / 2;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const places = (n) => `${n} ${plural(n, "mesto", "mesta", "mesta")}`;
  const breakAt = (nums) => { const i = nums.findIndex((x) => x < nums[0]); return i < 0 ? nums.length : i; };

  // ---------- zajedničko crtanje ----------
  const counter = (c, target) => [mark.text("count", 24, 32, `pogledano mesta: ${c}`, { cls: "label", size: 15 }), mark.text("target", W - 24, 32, `traži se ${target}`, { anchor: "end", cls: "strong", size: 18 })];
  const row = (a, y, state) => a.map((v, i) => mark.cell("p" + i, left(i, a.length), y, S, S, v, { sub: i, size: 22, state: state(i) }));
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const above = (key, i, n, y = Y - 8, text = key) => mark.pointer(key, mid(i, n), y, text, { state: "active", down: true });
  const below = (key, i, n, y = Y + 86, text = key) => mark.pointer(key, mid(i, n), y, text, { state: "active" });
  const answerText = (i) => (i < 0 ? "vraća se −1" : `vraća se ${i}`);

  /** Redosled kojim metode iz biblioteke gledaju mesta. `goRight(i)`: da li odgovor nije levo od i. */
  function halve(n, goRight, step) {
    let base = 0, size = n;
    while (size > 1) {
      const half = size >> 1, m = base + half, right = goRight(m);
      step({ base, size, m, right, half });
      if (right) base = m;
      size -= half;
    }
    return base;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 300,
    lead: "Niz različitih brojeva je bio rastući, a onda je možda zarotiran: deo sa početka je prebačen na kraj. Nađi mesto broja <code>target</code>, ili vrati −1 ako ga nema. Vreme mora da bude <b>O(log n)</b>.",
    frames({ nums, target }) {
      const n = nums.length, p = breakAt(nums), at = nums.indexOf(target), f = [];
      const sorted = [...nums].sort((a, b) => a - b);
      f.push({ nums: sorted, target, say: `Ovako je niz izgledao na početku: ${numbers(n)}, od najmanjeg ka najvećem. U takvom nizu bi obična binarna pretraga odmah radila.` });
      if (p < n) {
        f.push({ nums: sorted, target, cut: n - p, say: `Zatim je prvih ${n - p} prebačeno na kraj. To je rotacija. Koliko ih je prebačeno, zadatak ne kaže.` });
        f.push({ nums, target, parts: p, say: `Funkcija dobija ovaj niz. Sastoji se od <b>dva rastuća dela</b>: ${numbers(p)} pre prekida i ${numbers(n - p)} posle njega. Svaki broj u levom delu je veći od svakog u desnom.` });
      } else f.push({ nums, target, parts: p, say: "Ovaj niz nije zarotiran, pa prekida nema. Zadatak i to dozvoljava, i rešenje ne sme da se oslanja na to da prekid postoji." });
      f.push({ nums, target, hit: at, answer: at, say: at >= 0 ? `Broj ${target} je na mestu ${at}. Broje se mesta u zarotiranom nizu, ne u početnom.` : `Broja ${target} nema nigde, pa je odgovor −1.` });
      return f;
    },
    draw(f) {
      const n = f.nums.length;
      const m = [mark.text("target", W - 24, 32, `traži se ${f.target}`, { anchor: "end", cls: "strong", size: 18 }),
        ...f.nums.map((v, i) => mark.cell("v" + v, left(i, n), Y, S, S, v, { sub: i, size: 22, state: f.hit != null ? (i === f.hit ? "found" : "idle") : f.cut != null ? (i < f.cut ? "compare" : "idle") : f.parts != null ? (i < f.parts ? "active" : "compare") : "idle" }))];
      if (f.parts != null && f.parts < n) m.push(below("prekid", f.parts, n));
      return [...m, ...formula(266, f.hit != null ? answerText(f.hit) : "")];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli red ljudi poređan po visini. Prvih nekoliko izađe i stane na kraj, ne menjajući međusobni redosled. Red više nije uređen od početka do kraja, ali se sastoji od dva uređena komada.</p>
        <p>U takvom nizu treba naći jedan broj. Primeri sa LeetCode-a:</p>
        <pre>[4, 5, 6, 7, 0, 1, 2], traži se 0  ->  4
[4, 5, 6, 7, 0, 1, 2], traži se 3  ->  -1
[1], traži se 0                    ->  -1</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Svi brojevi su različiti.</b> Bez toga O(log n) uopšte ne bi bilo moguće. Vidi poslednji odeljak na kartici poređenja.</li>
        <li><b>Niz ima od 1 do 5.000 brojeva.</b> Nikad nije prazan, pa <code>nums[0]</code> sigurno postoji.</li>
        <li><b>Brojevi su između −10.000 i 10.000.</b></li>
        <li><b>Rotacija možda i ne postoji.</b> Kaže se „možda zarotiran“.</li></ul>`],
      ["Zašto obična binarna pretraga ne radi", `
        <p>Binarna pretraga pogleda sredinu i zaključi: traženi je manji, dakle levo je. U nizu <code>[4, 5, 6, 7, 0, 1, 2]</code> je u sredini 7. Traži se 0, koja je manja, pa bi se otišlo levo. A ona je desno.</p>
        <p>Zaključak „manji je levo“ važi samo u uređenom nizu. Sva rešenja sa O(log n) zato moraju da odgovore na isto pitanje: sa koje strane prekida se nalazimo?</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Niz bez rotacije.</b> Prekida nema, pa „mesto prekida“ ispadne van niza.</li>
        <li><b>Dva broja.</b> U <code>[3, 1]</code> je svaki deo dug po jedan, i tu se vidi svako pogrešno <code>&lt;</code> umesto <code>&lt;=</code>.</li>
        <li><b>Traži se baš prvi ili poslednji broj.</b> Oni su na ivicama oba uslova.</li></ul>`],
    ],
  };

  // ---------- 1. redom ----------
  const linear = {
    id: "redom", tab: "1. Redom", name: "Redom", file: "linear_scan", title: "Pregledaj sve redom", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Gleda se mesto po mesto, dok se broj ne nađe ili dok se niz ne završi. To što je niz skoro uređen se ne koristi.",
    pro: "Jedan red koda, radi za svaki niz, i najbrže je dok je niz kratak", con: "Ne ispunjava traženo O(log n)",
    why: [["Prednost", "Nema šta da se pogreši: prekid uopšte nije važan."], ["Mana", "Ako broja nema, mora da se pogleda svako mesto."]],
    frames({ nums, target }) {
      const f = [], n = nums.length;
      f.push({ nums, target, c: 0, hl: ["nums.iter()"], say: `Kreće se od početka. Nijedno pravilo o rasporedu nije potrebno, pa ni prekid ne smeta.` });
      for (let i = 0; i < n; i++) {
        const ok = nums[i] === target;
        f.push({ nums, target, c: i + 1, i, ok, text: `${nums[i]} ${ok ? "=" : "≠"} ${target}`, hl: [".position(|&x| x == target)"], say: ok ? `Na mestu ${i} je ${target}. Brojevi su različiti, pa drugog nema i dalje ne treba gledati.` : i === 0 ? `Na mestu 0 je ${nums[0]}, a traži se ${target}. Odbačen je samo <b>jedan</b> broj. Toliko se u ovom rešenju dobija svakim korakom.` : `Ni ${nums[i]} nije traženi broj. Ide se dalje.` });
        if (ok) break;
      }
      const at = nums.indexOf(target);
      f.push({ nums, target, c: at < 0 ? n : at + 1, done: true, at, answer: at, hl: [".map_or(-1, |i| i as i32)"], say: at < 0 ? `Pogledana su sva mesta, a broja nema. ${code("position")} tada daje ${code("None")}, a zadatak traži −1.` : `Vraća se ${at}. Pogledano je ${places(at + 1)} od ${n}.` });
      return f;
    },
    draw: (f) => [...counter(f.c, f.target), ...row(f.nums, Y, (i) => (f.done ? (i === f.at ? "found" : "seen") : i === f.i ? (f.ok ? "found" : "compare") : i < (f.i ?? 0) ? "seen" : "idle")), ...(f.i != null ? [below("i", f.i, f.nums.length)] : []), ...formula(268, f.done ? answerText(f.at) : f.text)],
    article: [
      ["Ideja", "<p>Broj je negde u nizu ili ga nema. Kad se pogleda svako mesto, odgovor je sigurno poznat. Ovo rešenje ne koristi ništa od onoga što zadatak garantuje.</p>"],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Kad broja nema, pregleda se ceo niz, najviše 5.000 mesta. Kad ga ima, u proseku polovina.</p>
        <p><b>Memorija, O(1).</b> Pamti se samo mesto do kog se stiglo.</p>
        <p>LeetCode ovo rešenje verovatno ne bi odbio, jer ne može da izmeri složenost, a 5.000 poređenja je malo posla. Ipak, zadatak izričito traži O(log n), pa rešenje sa O(n) ne ispunjava uslov i ne može da bude izabrano.</p>`],
      ["Zašto je ipak brzo na kratkom nizu", `
        <p>Brojevi se čitaju redom, a to procesor radi najbolje: sledeći podatak je već u kešu. Ishod poređenja je skoro uvek isti („nije“), pa ga i pogađa unapred. Zato jedan korak ovde košta mnogo manje od jednog koraka binarne pretrage. Na kartici poređenja se vidi od koje dužine to prestaje da bude važno.</p>`],
      ["Detalji u Rustu", `
        <p><code>position</code> vraća <code>Option&lt;usize&gt;</code>: mesto prvog elementa za koji uslov važi, ili <code>None</code>. <code>map_or(-1, …)</code> spaja oba slučaja u jedan broj: prvi argument je odgovor za <code>None</code>, a funkcija se primenjuje na nađeno mesto.</p>`],
    ],
  };

  // ---------- 2. prekid pa pretraga ----------
  const pivot = {
    id: "prekid", tab: "2. Prekid pa pretraga", name: "Prekid pa pretraga", file: "find_pivot", title: "Nađi prekid, pa traži u jednom delu", height: 330,
    time: "O(log n)", space: "O(1)",
    lead: "Prvim polovljenjem se nađe gde počinje drugi uređen deo. Zatim se zna u kom delu je broj, pa se u njemu pusti obična binarna pretraga.",
    pro: "Dva poznata koraka, svaki iz biblioteke i lak za proveru", con: "Polovi se dvaput, iako je jednom dovoljno",
    why: [["Ključ", "Pre prekida su svi brojevi ≥ prvog, a posle njega svi manji."], ["Zamka", "Bez rotacije je prekid jednak dužini niza, što nije ispravan indeks."]],
    frames({ nums, target }) {
      const n = nums.length, first = nums[0], f = [];
      let c = 0;
      const snap = (o) => f.push({ nums, target, c, ...o });
      snap({ lo: 0, hi: n, hl: ["let first = nums[0];"], say: `Pamti se prvi broj, ${first}. Sa njim se poredi svaki drugi: ko je veći ili jednak, stoji pre prekida, a ko je manji, stoji posle njega.` });
      let k = 0;
      const ge = (i) => nums[i] >= first;
      const base = halve(n, ge, ({ base, size, m, right }) => {
        c++;
        snap({ lo: base, hi: base + size, m, text: `${nums[m]} ${right ? "≥" : "<"} ${first}`, hl: ["let pivot = nums.partition_point(|&x| x >= first);"], say: `${k++ ? "" : "Prva pretraga traži <b>granicu</b>, a ne broj. "}Na sredini je ${nums[m]}. ${right ? `Nije manji od ${first}, pa je pre prekida. Prekid je desno od njega.` : `Manji je od ${first}, pa je posle prekida. Prekid je tu ili levo.`}` });
      });
      c++;
      const p = base + (ge(base) ? 1 : 0);
      snap({ p, hl: ["let pivot = nums.partition_point(|&x| x >= first);"], say: p < n ? `Ostalo je jedno mesto, i posle njega je granica poznata: drugi deo počinje na mestu ${p}. Sada postoje dva uređena niza, sa ${numbers(p)} i ${numbers(n - p)}.` : `Granica je ${p}, dakle iza poslednjeg broja. Niz nije zarotiran, pa je levi deo ceo niz, a desni je prazan.` });
      const inLeft = target >= first, from = inLeft ? 0 : p, len = inLeft ? p : n - p;
      snap({ p, lo: from, hi: from + len, text: `${target} ${inLeft ? "≥" : "<"} ${first}`, hl: ["let (start, part) = if target >= first {"], say: `Traženi broj ide kroz isto pitanje kao i svi ostali. ${target} ${inLeft ? `nije manji od ${first}, pa može da bude samo u levom delu` : `je manji od ${first}, pa može da bude samo u desnom delu`}.${len ? " Drugi deo se više ne gleda." : " A taj deo je prazan."}` });
      let at = -1;
      if (len) {
        k = 0;
        const b = halve(len, (i) => nums[from + i] <= target, ({ base, size, m, right }) => {
          c++;
          const v = nums[from + m];
          snap({ p, lo: from + base, hi: from + base + size, m: from + m, text: `${v} ${v === target ? "=" : right ? "<" : ">"} ${target}`, hl: ["match part.binary_search(&target)"], say: `${k++ ? "" : "Deo je uređen, pa ovde radi obična binarna pretraga. "}Na sredini je ${v}. ${v === target ? "To je traženi broj, ali metoda ne staje odmah, nego samo suzi opseg tako da on ostane prvi u njemu." : right ? "Premalo je, pa se ide udesno." : "Previše je, pa se ide ulevo."}` });
        });
        c++;
        at = nums[from + b] === target ? from + b : -1;
        snap({ p, lo: from + b, hi: from + b + 1, m: from + b, text: `${nums[from + b]} ${at >= 0 ? "=" : "≠"} ${target}`, hl: ["match part.binary_search(&target)"], say: `Ostalo je samo mesto ${from + b}. ${at >= 0 ? `Na njemu je ${target}.` : `Na njemu je ${nums[from + b]}, a ne ${target}. Broja nema.`}` });
      }
      snap({ p, done: true, at, answer: at, hl: [at >= 0 ? "Ok(i) => (start + i) as i32" : "Err(_) => -1"], say: at >= 0 ? `Metoda je vratila mesto <b>unutar dela</b>, ${at - from}. Deo počinje na mestu ${from}, pa je pravo mesto ${from} + ${at - from} = ${at}. Pogledano je ukupno ${places(c)}.` : `Metoda je vratila ${code("Err")}, pa je odgovor −1. Pogledano je ukupno ${places(c)}.` });
      return f;
    },
    draw(f) {
      const n = f.nums.length;
      const m = [...counter(f.c, f.target), ...row(f.nums, Y, (i) => (f.done ? (i === f.at ? "found" : "seen") : i === f.m ? "compare" : f.lo != null ? (i >= f.lo && i < f.hi ? "active" : "dim") : i < f.p ? "active" : "compare"))];
      if (f.m != null) m.push(above("sredina", f.m, n));
      if (f.p != null) m.push(below("prekid", f.p, n));
      return [...m, ...formula(290, f.done ? answerText(f.at) : f.text)];
    },
    article: [
      ["Ideja", `
        <p>Težak zadatak se svodi na dva laka. Kad bi se znalo gde je prekid, ostala bi dva obična uređena niza, a u njima se broj nalazi binarnom pretragom.</p>
        <p>I sam prekid može da se nađe polovljenjem. Za to niz ne mora da bude uređen. Dovoljno je da postoji pitanje na koje je odgovor prvo „da“, pa od nekog mesta „ne“. Ovde je to: <b>da li je broj veći ili jednak prvom?</b></p>`],
      ["Zašto je pitanje ispravno", `
        <p>Levi deo raste i počinje prvim brojem, pa su svi u njemu veći ili jednaki njemu. Desni deo čine brojevi koji su u početnom nizu stajali <b>ispred</b> prvog, pa su svi manji. Između nema izuzetka.</p>
        <p>Isto pitanje važi i za traženi broj. Ako je veći ili jednak prvom, u desnom delu ga sigurno nema.</p>`],
      ["Zamke", `
        <ul><li><b>Nema rotacije.</b> Granica je tada jednaka dužini niza. Kao indeks bi to prekinulo program, ali kao kraj isečka je ispravno: <code>&amp;nums[n..]</code> je prazan isečak.</li>
        <li><b>Zaboravljen početak dela.</b> Metoda vraća mesto unutar isečka. Na njega treba dodati gde isečak počinje.</li>
        <li><b>Poređenje sa poslednjim umesto sa prvim.</b> I to može, ali se menjaju i uslov i granice. Mešanje dva oblika je najčešća greška.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(log n).</b> Dva polovljenja jedno za drugim. Za 5.000 brojeva prvo pogleda najviše 14 mesta, a drugo isto toliko ili manje. Zbir je i dalje srazmeran logaritmu.</p>
        <p><b>Memorija, O(1).</b> Isečci su samo pogled na postojeći niz, ništa se ne kopira.</p>`],
      ["Detalji u Rustu", `
        <p><a href="../../concepts/partition-point.html">partition_point</a> traži granicu, a <a href="../../concepts/binary-search.html">binary_search</a> broj. U animaciji se vidi redosled kojim ove metode zaista gledaju mesta u današnjoj verziji biblioteke. Zanimljivo je da <code>binary_search</code> ne staje čim naiđe na broj: uvek napravi isti broj koraka, pa tek na kraju proveri jednakost.</p>`],
    ],
  };

  // ---------- 3. sortirana polovina ----------
  const half = {
    id: "sortirana_polovina", tab: "3. Sortirana polovina", name: "Sortirana polovina", file: "sorted_half", title: "Bar jedna polovina je uređena", height: 330,
    time: "O(log n)", space: "O(1)",
    lead: "Gde god da se niz preseče, prekid je samo u jednoj polovini. Druga je uređena, pa se iz njenih krajeva odmah vidi da li je broj u njoj.",
    pro: "Jedan prolaz, bez prethodnog traženja prekida; staje čim naiđe na broj", con: "Četiri grane sa šest poređenja, u kojima se lako pogreši",
    why: [["Ključ", "Za uređen deo dva poređenja sa krajevima daju siguran odgovor."], ["Zamka", "U poređenju nums[low] &lt;= nums[middle] mora da stoji i jednakost."]],
    frames({ nums, target }) {
      const n = nums.length, f = [];
      let low = 0, high = n, c = 0, at = -1, said = {};
      const snap = (o) => f.push({ nums, target, c, low, high, ...o });
      snap({ hl: ["let (mut low, mut high) = (0, nums.len());"], say: `Na početku je kandidat svako mesto. ${code("high")} pokazuje <b>iza</b> poslednjeg kandidata.` });
      while (low < high) {
        const m = low + ((high - low) >> 1); c++;
        if (nums[m] === target) { at = m; snap({ m, ok: true, text: `${nums[m]} = ${target}`, hl: ["if nums[middle] == target {"], say: `Na sredini, na mestu ${m}, je baš ${target}. Ne mora dalje da se polovi.` }); break; }
        snap({ m, text: `${nums[m]} ≠ ${target}`, hl: ["if nums[middle] == target {"], say: `Sredina je mesto ${m}, a na njemu je ${nums[m]}. Nije traženi broj. Iz samog poređenja se još ne zna na koju stranu treba ići.` });
        if (nums[low] <= nums[m]) {
          const inside = nums[low] <= target && target < nums[m];
          snap({ m, a: low, b: m, text: `${nums[low]} ≤ ${nums[m]}`, hl: ["if nums[low] <= nums[middle] {"], say: `Broj na početku opsega, ${nums[low]}, nije veći od sredine, pa između njih nema prekida. <b>Leva polovina je uređena.</b> ${said.l ? "" : "Zato svi njeni brojevi leže između ta dva."}` });
          said.l = 1;
          if (inside) high = m; else low = m + 1;
          snap({ text: inside ? `${nums[f.at(-1).low]} ≤ ${target} < ${nums[m]}` : `${target} nije između ${nums[f.at(-1).low]} i ${nums[m]}`, hl: ["if nums[low] <= target && target < nums[middle] {"], say: inside ? `${target} je između krajeva uređenog dela, pa može da bude samo tu. Desna polovina otpada.` : `${target} je izvan uređenog dela, pa u njemu sigurno nije. Cela leva polovina otpada, zajedno sa sredinom.` });
        } else {
          const last = nums[high - 1], inside = nums[m] < target && target <= last;
          snap({ m, a: m, b: high - 1, text: `${nums[low]} > ${nums[m]}`, hl: ["if nums[low] <= nums[middle] {"], say: `Broj na početku opsega, ${nums[low]}, veći je od sredine, pa je prekid negde između njih. Pošto je prekid samo jedan, <b>desna polovina je uređena</b>.` });
          if (inside) low = m + 1; else high = m;
          snap({ text: inside ? `${nums[m]} < ${target} ≤ ${last}` : `${target} nije između ${nums[m]} i ${last}`, hl: ["if nums[middle] < target && target <= nums[high - 1] {"], say: inside ? `${target} je između sredine i kraja uređenog dela, pa je desno. Leva polovina otpada, iako se ne zna gde je u njoj prekid.` : `${target} nije u uređenoj desnoj polovini, pa ostaje samo leva, ona sa prekidom.` });
        }
      }
      snap({ done: true, at, answer: at, hl: [at >= 0 ? "return middle as i32;" : "-1"], say: at >= 0 ? `Vraća se ${at}. Pogledano je ${places(c)}.` : `Kandidata više nema, jer su se ${code("low")} i ${code("high")} sreli. Broja ${target} nema, pa se vraća −1.` });
      return f;
    },
    draw(f) {
      const n = f.nums.length;
      const m = [...counter(f.c, f.target), ...row(f.nums, Y, (i) => (f.done ? (i === f.at ? "found" : "seen") : i === f.m && f.ok ? "found" : f.a != null && i >= f.a && i <= f.b ? (i === f.m ? "compare" : "active") : i === f.m ? "compare" : i >= f.low && i < f.high ? "idle" : "dim"))];
      if (!f.done) {
        if (f.m != null) m.push(above("middle", f.m, n));
        if (f.low === f.high) m.push(below("low", f.low, n, Y + 86, "low = high"));
        else m.push(below("low", f.low, n), below("high", f.high, n));
      }
      return [...m, ...formula(290, f.done ? answerText(f.at) : f.text)];
    },
    article: [
      ["Ideja", `
        <p>Uzmi bilo koju sredinu. Prekid je jedan, pa je ili levo ili desno od nje. U polovini bez prekida brojevi rastu od prvog do poslednjeg, i za nju se iz dva poređenja sigurno zna da li sadrži traženi broj.</p>
        <p>Za polovinu sa prekidom to ne može da se zaključi direktno. Ali i ne mora: ako broj nije u uređenoj, može da bude samo u drugoj.</p>`],
      ["Zašto je tačno", `
        <p>U svakom krugu važi: <b>ako broj postoji, on je između <code>low</code> i <code>high</code></b>, gde <code>high</code> nije uključen. Odbacuje se samo polovina za koju je dokazano da ga nema: ili uređena, jer je broj izvan njenih krajeva, ili druga, jer je broj unutar krajeva uređene.</p>
        <p>I deo koji ostaje je opet zarotiran niz ili potpuno uređen, pa isto zaključivanje važi i u sledećem krugu.</p>`],
      ["Zamke", `
        <ul><li><b>Jednakost u <code>nums[low] &lt;= nums[middle]</code>.</b> Kad su ostala dva broja ili jedan, sredina može da bude isto mesto kao početak, ili odmah do njega. Deo od jednog broja je uređen, i bez znaka jednakosti bi bio proglašen za deo sa prekidom.</li>
        <li><b>Jednakost na krajevima.</b> Početak i kraj opsega mogu baš da budu traženi broj, pa na njima stoji <code>&lt;=</code>. Sredina je već proverena, pa na njoj stoji <code>&lt;</code>.</li>
        <li><b><code>nums[high - 1]</code>, a ne <code>nums[high]</code>.</b> Pošto <code>high</code> nije uključen, na početku pokazuje van niza.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(log n).</b> Svaki krug prepolovi opseg, pa ih je za 5.000 brojeva najviše 13. U svakom se čita do tri mesta: sredina i krajevi.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Najpoznatije rešenje", `
        <p>Ovo je rešenje koje se za ovaj zadatak najčešće objašnjava, i vredi ga razumeti. Izabrano rešenje radi isti posao, takođe jednim polovljenjem, ali zaključivanje o polovinama zameni jednim poređenjem.</p>`],
    ],
  };

  // ---------- 4. redosled po ključu ----------
  const K = 30, KY = 84;
  const order = {
    id: "redosled", tab: "4. Dopunjen ključ", name: "Dopunjen ključ", file: "rotated_order", title: "Dodaj broju to da li je iza prekida", height: 350, best: true, technique: ["Binary search"],
    time: "O(log n)", space: "O(1)",
    lead: "Niz nije uređen po vrednosti. Ali jeste uređen po paru <b>(da li je iza prekida, vrednost)</b>. Sa takvim ključem radi obična binarna pretraga iz biblioteke.",
    pro: "Jedno polovljenje, jedno pravilo i nijedan poseban slučaj", con: "Za svako pogledano mesto se pravi ključ, što je malo više posla od običnog poređenja",
    why: [["Zašto je izabrano", "Najbolja složenost, a na dozvoljenim dužinama nije sporije od ručno pisanog."], ["Ključ", "false je manje od true, pa ceo levi deo dolazi pre desnog."]],
    frames({ nums, target }) {
      const n = nums.length, first = nums[0], f = [];
      let c = 0;
      const key = (x) => [x < first ? 1 : 0, x], show = (x) => `(${x < first ? "da" : "ne"}, ${x})`;
      const cmp = (x, y) => (key(x)[0] - key(y)[0]) || x - y;
      const p = breakAt(nums);
      const snap = (o) => f.push({ nums, target, c, first, ...o });
      snap({ plain: true, lo: 0, hi: n, hl: ["let first = nums[0];"], say: `Pamti se prvi broj, ${first}. Samo poređenjem sa njim se za svaki broj zna da li stoji iza prekida.` });
      snap({ lo: 0, hi: n, hl: ["let key = |x: i32| (x < first, x);"], say: `Svaki broj u mislima dobija <b>dodatak</b> ispred sebe: „ne“ ako je pre prekida, „da“ ako je iza. ${p < n ? `Niz skoči sa ${nums[p - 1]} na ${nums[p]}, ali se dodatak tada promeni sa „ne“ na „da“. Pošto „ne“ dolazi pre „da“, parovi rastu od početka do kraja.` : "Niz nije zarotiran, pa svi dobijaju „ne“ i redosled ostaje isti."} Ti parovi se ne upisuju nigde. Računaju se samo za mesta koja se pogledaju.` });
      snap({ lo: 0, hi: n, text: `${target} → ${show(target)}`, hl: ["match nums.binary_search_by_key(&key(target), |&x| key(x))"], say: `Isti dodatak dobija i traženi broj: ${target} ${target < first ? `je manji od ${first}, pa bi mogao da stoji samo iza prekida` : `nije manji od ${first}, pa bi mogao da stoji samo pre prekida`}. Sada se traži par ${code(show(target))}.` });
      let k = 0;
      const b = halve(n, (i) => cmp(nums[i], target) <= 0, ({ base, size, m, right }) => {
        c++;
        const v = nums[m], d = cmp(v, target), side = (v < first) !== (target < first);
        snap({ lo: base, hi: base + size, m, text: `${show(v)} ${d === 0 ? "=" : d < 0 ? "<" : ">"} ${show(target)}`, hl: ["match nums.binary_search_by_key(&key(target), |&x| key(x))"], say: `Na sredini je ${v}, dakle par ${code(show(v))}. ${d === 0 ? "To je traženi par. Metoda ipak ne staje odmah, nego suzi opseg tako da on ostane prvi u njemu." : side ? `Odlučio je već dodatak: ${v} je ${v < first ? "iza" : "pre"} prekida, a ${target} bi bio ${target < first ? "iza" : "pre"} njega. Ide se ${right ? "udesno" : "ulevo"}${(v < target) === right ? "." : `, iako bi poređenje samih brojeva reklo suprotno.`}` : `Sa iste su strane prekida, pa odlučuje vrednost. ${v} je ${right ? "manje, pa se ide udesno" : "veće, pa se ide ulevo"}.`}${k++ ? "" : " Druga polovina otpada cela."}` });
      });
      c++;
      const at = nums[b] === target ? b : -1;
      snap({ lo: b, hi: b + 1, m: b, text: `${show(nums[b])} ${at >= 0 ? "=" : "≠"} ${show(target)}`, hl: ["match nums.binary_search_by_key(&key(target), |&x| key(x))"], say: `Ostalo je samo mesto ${b}. Tek se sada proverava jednakost: ${at >= 0 ? "parovi su isti." : `tu je ${nums[b]}, pa broja ${target} nema nigde.`}` });
      snap({ done: true, at, answer: at, hl: [at >= 0 ? "Ok(i) => i as i32" : "Err(_) => -1"], say: at >= 0 ? `Metoda je pretraživala ceo niz, pa je njeno mesto odmah i odgovor: ${at}. Pogledano je ${places(c)}, jednim polovljenjem.` : `Metoda vraća ${code("Err")} sa mestom na koje bi par mogao da se umetne. To mesto ovde ne treba, pa je odgovor −1. Pogledano je ${places(c)}.` });
      return f;
    },
    draw(f) {
      const n = f.nums.length;
      const st = (i) => (f.done ? (i === f.at ? "found" : "seen") : i === f.m ? "compare" : i >= f.lo && i < f.hi ? "active" : "dim");
      const m = [...counter(f.c, f.target), ...row(f.nums, Y + 22, (i) => (f.plain ? (i ? "idle" : "active") : st(i)))];
      if (!f.plain) m.push(...f.nums.map((v, i) => mark.cell("k" + i, left(i, n), Y - 10, S, K, v < f.first ? "da" : "ne", { size: 15, state: st(i) })));
      if (f.m != null) m.push(above("sredina", f.m, n, Y - 18));
      m.push(mark.text("legend", 24, 256, f.plain ? "" : "gore: da li je iza prekida", { cls: "label", size: 15 }));
      return [...m, ...formula(310, f.done ? answerText(f.at) : f.text)];
    },
    article: [
      ["Ideja", `
        <p>Binarnoj pretrazi ne treba niz uređen po vrednosti. Treba joj niz uređen po <b>nekom</b> pravilu, i da se po istom pravilu poredi i traženi broj.</p>
        <p>Zarotiran niz ima takvo pravilo: prvo dolaze svi pre prekida, pa svi posle njega, a unutar svakog dela odlučuje vrednost. Par <code>(x &lt; first, x)</code> kaže baš to.</p>
        <pre>niz:      4        5        6        7        0        1        2
par:  (ne, 4)  (ne, 5)  (ne, 6)  (ne, 7)  (da, 0)  (da, 1)  (da, 2)</pre>
        <p>Donji red raste od početka do kraja. Prekid je nestao.</p>`],
      ["Zašto je tačno", `
        <p>Parovi se porede tako da prvo odlučuje prvi član, a drugi samo kad su prvi jednaki. <code>false</code> je manje od <code>true</code>. Treba proveriti tri slučaja susednih mesta:</p>
        <ul><li><b>Oba pre prekida:</b> prvi član im je isti, a vrednosti rastu.</li>
        <li><b>Oba posle prekida:</b> isto.</li>
        <li><b>Na samom prekidu:</b> vrednost padne, ali prvi član poraste sa <code>false</code> na <code>true</code>, a on je važniji.</li></ul>
        <p>Dakle, ceo niz je rastući po ključu, i uslov za binarnu pretragu je ispunjen. Ako rotacije nema, svi imaju <code>false</code> i ostaje običan redosled.</p>`],
      ["Šta ako broja nema", `
        <p>I broj kog nema dobija ključ. On bi po tom ključu imao tačno jedno mesto, samo što na njemu stoji neko drugi. Pretraga stigne do tog mesta, vidi da ključevi nisu jednaki i vrati <code>Err</code>.</p>
        <p>Ključ je jednak samo ako je i vrednost jednaka, jer je ona njegov drugi član. Zato <code>Ok</code> nikad ne može da bude lažan pogodak.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n).</b> Jedno polovljenje. Za 5.000 brojeva se pogleda najviše 14 mesta, i za svako se napravi jedan par.</p>
        <p><b>Memorija, O(1).</b> Ključevi se ne čuvaju. Da se prvo napravi niz ključeva, rešenje bi bilo O(n) i po vremenu i po memoriji, i izgubilo bi smisao.</p>`],
      ["Detalji u Rustu", `
        <p><code>binary_search_by_key(&amp;b, f)</code> traži mesto na kom je <code>f(x)</code> jednako <code>b</code>. Obećanje koje mu se daje je da je niz uređen po <code>f</code>. Biblioteka to ne proverava.</p>
        <p>Torke se u Rustu porede same od sebe, član po član, kao reči u rečniku. Zato za ovaj redosled nije potreban nijedan <code>if</code>. Više o tome je na stranicama <a href="../../concepts/binary-search.html">binary_search</a> i <a href="../../concepts/rotiran-niz.html">Rotiran niz</a>.</p>`],
    ],
  };

  LC.start({
    number: 33, title: "Search in Rotated Sorted Array", difficulty: "Srednje", url: "https://leetcode.com/problems/search-in-rotated-sorted-array/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: kružni niz je VecDeque, a on već ima binary_search",
      summary: "Nađi mesto broja u rastućem nizu čiji je početak prebačen na kraj.",
      topics: ["Array", "Rotated array"],
      techniques: ["Binary search", "Brute force"],
      structures: ["Vec"],
      rust: ["binary_search", "partition_point", "Slice", "match"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 26 }, { id: "target", label: "target", size: 5 }],
      presets: [
        { label: "Manji broj je desno", values: { nums: "12, 15, 18, 21, 24, 2, 5, 8", target: "5" } },
        { label: "LeetCode 1", values: { nums: "4, 5, 6, 7, 0, 1, 2", target: "0" } },
        { label: "LeetCode 2: nema ga", values: { nums: "4, 5, 6, 7, 0, 1, 2", target: "3" } },
        { label: "Bez rotacije", values: { nums: "1, 3, 5, 7, 9", target: "7" } },
        { label: "Dva broja", values: { nums: "3, 1", target: "1" } },
        { label: "Jedan broj", values: { nums: "1", target: "0" } },
      ],
      parse(v) {
        const int = (t, name) => { if (!/^-?\d+$/.test(t)) throw new Error(`${name}: „${t}“ nije ceo broj.`); if (Math.abs(+t) > 999) throw new Error(`${name}: za prikaz treba broj između −999 i 999.`); return +t + 0; };
        const nums = v.nums.split(/[\s,;[\]]+/).filter(Boolean).map((t) => int(t, "nums"));
        if (!nums.length || nums.length > 9) throw new Error("nums: za prikaz treba od 1 do 9 brojeva.");
        if (new Set(nums).size < nums.length) throw new Error("nums: brojevi moraju da budu različiti.");
        if (nums.filter((x, i) => x > nums[(i + 1) % nums.length]).length > 1) throw new Error("nums: niz mora da bude rastući, uz najviše jedan prekid.");
        return { nums, target: int(v.target.trim(), "target") };
      },
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n), n = 1 + r(9), s = new Set();
        while (s.size < n) s.add(r(25) - 6);
        const a = [...s].sort((x, y) => x - y), k = r(n);
        return { nums: [...a.slice(k), ...a.slice(0, k)], target: r(3) ? a[r(n)] : r(27) - 7 };
      },
      valid: ({ nums, target }, ans) => ans === nums.indexOf(target),
    },
    scenes: [task, linear, pivot, half, order],
    compare: {
      nLabel: "broj elemenata",
      layouts: [["hit", "broj postoji"], ["miss", "broja nema"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija svoj niz, svoju rotaciju i svoj traženi broj, inače bi procesor grananja naučio napamet. Pravljenje i oslobađanje niza se ne mere, jer traju duže od same pretrage. Zadatak dozvoljava najviše 5.000 brojeva; veći ulazi su tu da se vidi kako vreme raste.",
      verdictTitle: "Izabrano: dopunjen ključ",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const h = at("hit", 1000), m = at("miss", 3000), s = at("hit", 10), big = at("hit", 100000);
        const pct = (a, b) => num(Math.round(Math.abs(a / b - 1) * 100));
        const rel = (a, b) => (Math.abs(a / b - 1) < 0.03 ? "praktično isto" : a < b ? `${pct(a, b)} % manje` : `${pct(a, b)} % više`);
        return `<p>Jedno polovljenje, jedno pravilo za poređenje i nijedan poseban slučaj. Za 1.000 brojeva traje ${round(h.rotated_order)} ns. Za 3.000 brojeva, kad traženog nema, ${round(m.rotated_order)} ns, a prolaz redom ${round(m.linear_scan)} ns, dakle ${round(m.linear_scan / m.rotated_order)} puta duže.</p>
        <ul><li><b>Zašto ne redom:</b> zadatak traži O(log n), a prolaz je O(n). Time je isključen bez obzira na merenje.</li>
        <li><b>Zašto ne prekid pa pretraga:</b> ista složenost, ali se polovi dvaput. Za 1.000 brojeva traje ${round(h.find_pivot)} ns.</li>
        <li><b>Zašto ne sortirana polovina:</b> takođe jedno polovljenje. Izabrano rešenje za 1.000 brojeva traje ${rel(h.rotated_order, h.sorted_half)}, a za 10 brojeva ${rel(s.rotated_order, s.sorted_half)}. Uz to ima jedno poređenje umesto četiri grane, pa ima i manje mesta za grešku.</li>
        <li><b>Gde izabrano gubi:</b> na sasvim kratkim nizovima je prolaz redom brži: za 10 brojeva ${round(s.linear_scan)} prema ${round(s.rotated_order)} ns. Na nizovima mnogo dužim od dozvoljenih se sortirana polovina izjednači ili malo povede: za 100.000 brojeva ${round(big.sorted_half)} prema ${round(big.rotated_order)} ns.</li></ul>`;
      },
      article: [
        ["Kako čitati ova četiri rešenja", `
          <p>Svako na svoj način odgovara na pitanje gde je prekid. Prvo ga ne postavlja. Drugo prekid nađe, pa ga zaobiđe. Treće ga ne traži, nego u svakom krugu utvrdi u kojoj polovini <b>nije</b>. Četvrto ga ukloni: promeni pravilo poređenja tako da prekid više ne postoji.</p>
          <p>Poslednja ideja je opštija od ovog zadatka. Kad niz nije uređen kako treba, vredi pitati po čemu <b>jeste</b> uređen.</p>`],
        ["Zašto su tri rešenja tako blizu", `
          <p>Sva tri polove niz, pa rade mali broj koraka: za 1.000 brojeva desetak. Razlika je samo u tome koliko posla ima u jednom koraku i koliko često procesor pogrešno pogodi na koju stranu se ide.</p>
          <p>Sortirana polovina može da stane ranije, čim naiđe na broj. To zvuči kao velika ušteda, ali nije: polovina svih brojeva se u binarnoj pretrazi nalazi tek u poslednjem krugu, a četvrtina u pretposlednjem. U proseku se uštedi oko jedan krug, a plati se dodatna provera u svakom.</p>`],
        ["Šta kad bi brojevi smeli da se ponavljaju", `
          <p>Tada O(log n) u najgorem slučaju nije moguće. Uzmi niz od samih jedinica u kom je negde jedna dvojka, na primer <code>[1, 1, 1, 2, 1]</code>. To je ispravno zarotiran niz. Dok se ne pogleda baš mesto sa dvojkom, sva ostala izgledaju isto i ništa ne govore o tome gde je ona. Mora da se pregleda sve.</p>
          <p>Zato je uslov da su brojevi različiti najvažniji deo zadatka.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Na razgovoru za posao:</b> sortirana polovina se najčešće očekuje. Dopunjen ključ je kraći i lakše se brani, ako umeš da objasniš zašto je niz po njemu uređen.</li>
          <li><b>Više pretraga po istom nizu:</b> prekid nađi jednom i zapamti ga.</li>
          <li><b>Niz od desetak brojeva:</b> prolaz redom. Kraći je i brži.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pretraga preko pomerenog mesta.</b> Nađe se prekid, pa se polovi po mestima u zamišljenom uređenom nizu, a pravo mesto se računa kao <code>(i + prekid) % n</code>. Ista ideja kao drugo rešenje, samo sa drugačijim računanjem.</li>
          <li><b>Zamena brojeva beskonačnošću.</b> Broj sa pogrešne strane prekida se u mislima zameni sa −∞ ili +∞. To je isto što i dopunjen ključ, samo drugim rečima.</li>
          <li><b>Rekurzivni oblik sortirane polovine.</b> Isti postupak, sa nepotrebnom memorijom za pozive.</li>
          <li><b>Sortiranje ili heš mapa.</b> Već samo čitanje celog niza je O(n), pa ne mogu da budu bolji od prolaza redom.</li></ul>`],
      ],
    },
  });
})();
