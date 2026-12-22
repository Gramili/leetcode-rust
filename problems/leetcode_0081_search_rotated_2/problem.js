// Search in Rotated Sorted Array II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 58, GAP = 12, Y = 112;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const mid = (i, n) => left(i, n) + S / 2;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const breakAt = (nums) => nums.findIndex((x, i) => i && x < nums[i - 1]);

  // ---------- zajedničko crtanje ----------
  const header = (c, target) => [mark.text("count", 24, 32, c == null ? "" : `pogledano mesta: ${c}`, { cls: "label", size: 15 }), mark.text("target", W - 24, 32, `traži se ${target}`, { anchor: "end", cls: "strong", size: 18 })];
  const row = (a, y, state) => a.map((v, i) => mark.cell("p" + i, left(i, a.length), y, S, S, v, { sub: i, size: 22, state: state(i) }));
  const note = (y, text) => (text ? [mark.text("note", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const above = (key, i, n, text = key) => mark.pointer(key, mid(i, n), Y - 8, text, { state: "active", down: true });
  const below = (key, i, n, y = Y + 86, text = key) => mark.pointer(key, mid(i, n), y, text, { state: "active" });
  const verdictText = (b) => (b ? "broj postoji" : "broja nema");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 270,
    lead: "Uređen niz je presečen na jednom mestu i delovi su zamenili mesta. Brojevi smeju da se <b>ponavljaju</b>. Reci da li u njemu postoji <code>target</code>.",
    frames({ nums, target }) {
      const n = nums.length, k = breakAt(nums), f = [], yes = nums.includes(target), same = nums.map((x, i) => (x === nums[0] ? i : -1)).filter((i) => i >= 0);
      f.push({ say: `Niz ima ${numbers(n)}. Nekada je bio uređen, pa je zarotiran: početak je premešten na kraj. Ne zna se za koliko mesta.` });
      f.push({ cut: k, say: k < 0 ? `Ovde prekida nema: niz je ostao uređen. I to je dozvoljeno, jer rotacija može da bude za nula mesta.` : `Prekid je između ${nums[k - 1]} i ${nums[k]}. Levo i desno od njega niz raste, a samo na tom mestu opada.` });
      if (same.length > 1) f.push({ cut: k, same, say: `Broj ${nums[0]} se ponavlja. ${nums[0] === nums[n - 1] && k > 0 ? "Stoji i na početku i na kraju, dakle sa <b>obe strane prekida</b>. Zbog toga po samoj vrednosti više ne može da se kaže sa koje je strane neko mesto." : "Ovde su svi sa iste strane, pa ne smetaju. Kad bi isti broj bio i na kraju, smetao bi."}` });
      f.push({ cut: k, hit: target, answer: yes, say: yes ? `${target} postoji, pa je odgovor ${code("true")}. Ne traži se <b>gde</b> je, samo da li ga ima. Jednakih može da bude i više.` : `${target} ne postoji, pa je odgovor ${code("false")}.` });
      return f;
    },
    draw(f, { nums, target }) {
      const n = nums.length, m = [...header(null, target), ...row(nums, Y, (i) => (f.hit != null ? (nums[i] === f.hit ? "found" : "idle") : f.same?.includes(i) ? "compare" : "idle"))];
      if (f.cut > 0) m.push(mark.pointer("cut", left(f.cut, n) - GAP / 2, Y - 8, "prekid", { state: "active", down: true }));
      return [...m, ...note(244, f.hit != null ? verdictText(nums.includes(target)) : "")];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Ovo je nastavak zadatka <a href="../leetcode_0033_search_rotated/index.html">Search in Rotated Sorted Array</a>, sa jednom izmenom: brojevi više ne moraju da budu različiti. Zato se i pita samo da li broj postoji, jer ih jednakih može biti više.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>nums = [2,5,6,0,0,1,2], target = 0  ->  true
nums = [2,5,6,0,0,1,2], target = 3  ->  false</pre>`],
      ["Šta duplikati kvare", `
        <p>Kad su svi brojevi različiti, broj manji od prvog je sigurno iza prekida, a veći sigurno ispred. Sa duplikatima postoji i treći slučaj: broj <b>jednak</b> prvom. On može da bude sa obe strane.</p>
        <p>Ako su isti i prvi, i srednji, i poslednji, polovljenje ne zna kuda da krene. U <code>[2, 5, 0, 1, 2, 2, 2, 2]</code> je prekid levo, a u <code>[2, 2, 2, 2, 2, 5, 0, 2]</code> desno. Sa tri pogledana mesta ta dva niza izgledaju isto.</p>`],
      ["Zašto O(log n) više nije moguće", `
        <p>Zadatak pita i da li duplikati utiču na složenost. Utiču. Uzmi niz od n jedinica i na bilo koje mesto, osim prvog i poslednjeg, stavi jednu dvojku. Dobija se ispravno zarotiran niz, gde god da je dvojka.</p>
        <p>Dok se ne pogleda baš to mesto, vide se same jedinice. One ne govore ništa o tome gde bi dvojka mogla da bude. Program koji preskoči makar jedno mesto može da pogreši. U najgorem slučaju mora da pogleda <b>sva</b> mesta, pa je O(n) granica koju nijedno rešenje ne može da popravi.</p>
        <p>To ne znači da je svejedno šta se radi. Većina nizova nije takva, i na njima polovljenje i dalje vredi.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>niz ima između 1 i 5.000 brojeva, pa prvi uvek postoji;</li>
        <li>brojevi i <code>target</code> su između −10.000 i 10.000;</li>
        <li>niz je zaista zarotiran uređen niz. Prekid je najviše jedan.</li></ul>`],
      ["Četiri načina", `
        <ol><li>redom: pogledaj sve;</li>
        <li>sortirana polovina: polovi, a kad se ne zna strana, skrati niz sa oba kraja;</li>
        <li>obe polovine: kad se ne zna strana, pogledaj obe;</li>
        <li>bez kraja: prvo ukloni duplikate koji smetaju, pa polovi bez ikakvih izuzetaka.</li></ol>
        <p>O samom obliku niza piše na stranici ${concept("rotiran-niz", "Rotiran niz")}.</p>`],
    ],
  };

  // ---------- 1. redom ----------
  const linear = {
    id: "redom", tab: "1. Redom", name: "Redom", file: "linear_scan", title: "Pogledaj sve brojeve redom", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Ide se od prvog do poslednjeg i staje čim se broj nađe. Uređenost se ne koristi.",
    pro: "Jedan red koda, a u najgorem slučaju bolje složenosti ionako nema", con: "Uvek je O(n), i kad duplikati ne smetaju",
    why: [["Prednost", "Ne može da pogreši, i ne zavisi od toga kako su duplikati raspoređeni."], ["Mana", "Na dugačkom nizu bez nezgodnih duplikata radi mnogo više nego što treba."]],
    frames({ nums, target }) {
      const HL = "nums.contains(&target)", f = [{ at: -1, c: 0, hl: [HL], say: `Traži se ${target}. Metoda ${code("contains")} poredi redom svaki broj sa njim.` }];
      for (let i = 0; i < nums.length; i++) {
        const hit = nums[i] === target;
        f.push({ at: i, c: i + 1, hit, hl: [HL], ...(hit ? { answer: true } : {}), say: hit ? `${nums[i]} je traženi broj. Odgovor je ${code("true")}, a ostatak niza ne treba ni gledati.` : `${nums[i]} nije ${target}.${i ? "" : " Prelazi se na sledeći. O ostalima se iz ovoga ništa ne zaključuje."}` });
        if (hit) return f;
      }
      f.push({ at: nums.length, c: nums.length, end: true, answer: false, hl: [HL], say: `Pogledani su svi, i nijedan nije ${target}. Odgovor je ${code("false")}.` });
      return f;
    },
    draw: (f, { nums, target }) => [...header(f.c, target), ...row(nums, Y, (i) => (i === f.at ? (f.hit ? "found" : "active") : i < f.at ? "dim" : "idle")), ...(f.at >= 0 && f.at < nums.length ? [below("i", f.at, nums.length)] : []), ...note(268, f.hit || f.end ? verdictText(!!f.hit) : "")],
    article: [
      ["Ideja", `
        <p>Pitanje je „da li broj postoji“, a za to je dovoljno pogledati svaki. Nikakvo svojstvo niza nije potrebno, pa ništa ne može ni da ga pokvari.</p>`],
      ["Zašto ovde nije loš izbor", `
        <p>U zadatku sa različitim brojevima je ovo rešenje odbačeno odmah, jer se tražilo O(log n). Ovde je drugačije: u najgorem slučaju O(n) je granica za <b>svako</b> rešenje. Po složenosti najgoreg slučaja sva četiri su jednaka.</p>
        <p>Prolaz uz to ima najjednostavniji korak. Kad niz mora da se pregleda ceo, nijedno drugo ne može da ga prestigne.</p>`],
      ["Kako radi u praksi", `
        <p>Za brojeve <code>i32</code> metoda <code>contains</code> ne poredi jedan po jedan, nego po nekoliko u jednom potezu. Posle svake grupe proveri da li je nešto nađeno. Zato je za kratke nizove brža od polovljenja, koje posle svakog poređenja skoči na drugo mesto i često pogrešno pogodi kuda.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Za 5.000 brojeva, ako traženog nema, 5.000 poređenja. Polovljenje bi ih, kad duplikati ne smetaju, imalo oko 13.</p>
        <p><b>Dodatna memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <p><code>contains</code> prima pozajmicu, pa se piše <code>&amp;target</code>. Vraća <code>bool</code>, baš ono što zadatak traži. Kad treba i mesto, koristi se <code>iter().position(…)</code>, o kom piše na stranici ${concept("position", "position")}.</p>
        <p>Dva slična imena: <code>contains</code> na isečku traži element, a na opsegu, kao u <code>(1..5).contains(&amp;x)</code>, poredi samo sa krajevima.</p>`],
    ],
  };

  // ---------- 2. sortirana polovina ----------
  const half = {
    id: "sortirana_polovina", tab: "2. Sortirana polovina", name: "Sortirana polovina", file: "sorted_half", title: "Polovi, a kad se ne zna strana, skrati sa oba kraja", height: 310,
    time: "O(n)", space: "O(1)",
    lead: "Bar jedna polovina je uvek uređena, i po njenim krajevima se zna da li broj može da bude u njoj. Kad su oba kraja i sredina isti, ne zna se koja je to, pa otpadaju samo krajevi.",
    pro: "Najpoznatije rešenje; jedan krug odbaci pola niza kad god može", con: "Na dugom nizu jednakih brojeva svaki krug odbaci samo dva mesta",
    why: [["Prednost", "Od rešenja bez duplikata se razlikuje samo za jedan uslov."], ["Zamka", "Bez tog uslova program nekad odbaci polovinu u kojoj je broj."]],
    frames({ nums, target }) {
      let low = 0, high = nums.length, c = 0, stuck = 0;
      const f = [{ low, high, c, hl: ["let (mut low, mut high) = (0, nums.len());"], say: `Traži se ${target}. Ako postoji, on je između ${code("low")} i ${code("high")}. Na početku je to ceo niz.` }];
      while (low < high) {
        const m = low + ((high - low) >> 1), v = nums[m], a = nums[low], z = nums[high - 1];
        c++;
        if (v === target) { f.push({ low, high, m, c, hit: true, answer: true, text: `${v} = ${target}`, hl: ["if nums[middle] == target {"], say: `Na sredini, na mestu ${m}, stoji baš ${target}. Odgovor je ${code("true")}.` }); return f; }
        f.push({ low, high, m, c, text: `${v} ≠ ${target}`, hl: ["if nums[middle] == target {"], say: `Sredina je mesto ${m}, a tamo je ${v}. To nije ${target}.` });
        if (a === v && v === z) {
          const one = high - low === 1;
          f.push({ low, high, m, c, ends: true, text: `${a} = ${v} = ${z}`, hl: ["if nums[low] == nums[middle] && nums[middle] == nums[high - 1] {"], say: one ? `Ostalo je samo jedno mesto, i ono nije traženo. Time je deo prazan.` : `Oba kraja i sredina su ${v}. ${stuck++ ? "Opet se ne zna gde je prekid, pa otpadaju samo krajevi." : "Prekid može da bude i levo i desno, i odavde se to ne vidi. Pošto sredina nije traženi broj, nisu ni krajevi. Zato otpadaju samo oni."}` });
          low++; high = Math.max(low, high - 1);
        } else if (a <= v) {
          const inside = a <= target && target < v;
          f.push({ low, high, m, c, sorted: [low, m], text: inside ? `${a} ≤ ${target} < ${v}` : `${target} nije između ${a} i ${v}`, hl: ["if nums[low] <= target && target < nums[middle] {"], say: `${a} nije veće od ${v}, a nisu ni sva tri ista, pa je <b>leva</b> strana uređena. ${inside ? `${target} bi bio baš u njoj, pa desna otpada.` : `${target} nije između ${a} i ${v}, pa leva otpada.`}` });
          if (inside) high = m; else low = m + 1;
        } else {
          const inside = v < target && target <= z;
          f.push({ low, high, m, c, sorted: [m, high - 1], text: inside ? `${v} < ${target} ≤ ${z}` : `${target} nije između ${v} i ${z}`, hl: ["if nums[middle] < target && target <= nums[high - 1] {"], say: `${a} je veće od ${v}, pa je prekid levo. <b>Desna</b> strana je zato uređena. ${inside ? `${target} bi bio baš u njoj, pa leva otpada.` : `${target} nije između ${v} i ${z}, pa desna otpada.`}` });
          if (inside) low = m + 1; else high = m;
        }
      }
      f.push({ low, high, c, end: true, answer: false, text: verdictText(false), hl: ["while low < high {"], say: `Nije ostalo nijedno mesto na kom bi ${target} mogao da bude. Odgovor je ${code("false")}.` });
      return f;
    },
    draw(f, { nums, target }) {
      const n = nums.length, live = (i) => i >= f.low && i < f.high;
      const m = [...header(f.c, target), ...row(nums, Y, (i) => (f.hit && i === f.m ? "found" : !live(i) ? "dim" : f.ends ? (i === f.m || i === f.low || i === f.high - 1 ? "compare" : "idle") : i === f.m ? "active" : f.sorted && i >= f.sorted[0] && i <= f.sorted[1] ? "seen" : "idle"))];
      if (f.low < f.high) m.push(...(f.low === f.high - 1 ? [below("low", f.low, n, Y + 86, "low, high − 1")] : [below("low", f.low, n), below("high", f.high - 1, n, Y + 86, "high − 1")]));
      if (f.m != null) m.push(above("middle", f.m, n));
      return [...m, ...note(288, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Prekid je najviše jedan. Kad se niz podeli na sredini, prekid je u jednoj polovini, pa je druga uređena. Za uređenu polovinu krajevi govore sve: broj može da bude u njoj samo ako je između njih.</p>
        <p>Uređena polovina se prepoznaje poređenjem početka i sredine. To je isto rešenje kao u zadatku sa različitim brojevima, u sceni <a href="../leetcode_0033_search_rotated/index.html#sortirana_polovina">Sortirana polovina</a>.</p>`],
      ["Gde duplikati smetaju", `
        <p>Ako je početak <b>manji</b> od sredine, leva polovina je uređena. Ako je <b>veći</b>, prekid je levo. A ako su jednaki? Tada su moguća dva slučaja: levo su svi isti, ili je levo prekid, a vrednost se vratila na staro.</p>
        <p>Pomaže i kraj. Iza prekida nijedan broj nije veći od prvog. Ako je poslednji broj manji od sredine, prekid je desno, pa je levo sve isto. Samo kad je i poslednji jednak, ne zna se ništa.</p>`],
      ["Zašto smeju da otpadnu krajevi", `
        <p>Provera se radi posle pitanja da li je sredina traženi broj. Ako nije, a krajevi su joj jednaki, ni oni nisu. Izbacivanjem krajeva se zato ništa ne gubi, a ostatak je i dalje zarotiran uređen niz.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n) u najgorem slučaju.</b> Kod niza od samih jednakih brojeva svaki krug odbaci dva mesta, pa krugova ima oko n / 2. Za 5.000 brojeva to je 2.500 krugova, umesto 13.</p>
        <p>Čim se naiđe na krug u kom se tri broja razlikuju, opet otpada polovina. Zato je na običnim nizovima O(log n).</p>
        <p><b>Dodatna memorija, O(1).</b></p>`],
      ["Zamke", `
        <ul><li><b>Pomeranje samo početka.</b> Često se sreće i <code>if nums[low] == nums[middle] { low += 1 }</code>. Tačno je, ali skraćuje i kad ne mora: dovoljno je da su početak i sredina isti, bez kraja.</li>
        <li><b>Znak jednakosti.</b> <code>nums[low] &lt;= nums[middle]</code> mora da ima i jednako. Kad su ostala dva mesta, sredina je veće od njih, a kad je ostalo jedno, početak i sredina su isto mesto.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>high -= 1</code> ne može da padne ispod nule: u petlji je <code>low &lt; high</code>, pa je <code>high</code> bar 1. Kad ostane samo jedno mesto, posle oba pomeranja je <code>low</code> za jedan veće od <code>high</code>, i petlja staje. Zato u uslovu piše <code>&lt;</code>, a ne <code>!=</code>.</p>
        <p>Deo se zapisuje kao [low, high), bez krajnjeg mesta. Isto tako rade i opsezi u Rustu, pa se dužina dobija oduzimanjem.</p>`],
    ],
  };

  // ---------- 3. obe polovine ----------
  const CS = 42, RY = 52, DY = 58;
  const both = {
    id: "obe_polovine", tab: "3. Obe polovine", name: "Obe polovine", file: "both_halves", title: "Ako se ne zna strana, pogledaj obe", height: 376,
    time: "O(n)", space: "O(log n)",
    lead: "Ako je prvi broj dela manji od poslednjeg, deo je uređen i rešava se binarnom pretragom. Inače se podeli na dva, i isto pitanje se postavi za svaku polovinu.",
    pro: "Nema zaključivanja o tome gde je prekid, pa je lako proveriti da je tačno", con: "Na nizu jednakih brojeva deli do pojedinačnih elemenata, uz poziv za svaki",
    why: [["Prednost", "Jednostavno pravilo: uređeno reši, ostalo podeli."], ["Mana", "Ako svi izgledaju isto, pozvaće se oko 2n puta."]],
    frames({ nums, target }) {
      const f = [], parts = []; // { d, a, z, s }
      let calls = 0;
      const snap = (o) => f.push({ parts: parts.map((p) => ({ ...p })), calls, ...o });
      const go = (a, z, d) => {
        const p = { d, a, z, s: "active" }, first = nums[a], last = nums[z - 1];
        parts.push(p); calls++;
        const what = z - a === 1 ? `Deo ima samo broj ${first}` : `Deo počinje sa ${first}, a završava se sa ${last}`;
        if (first < last) {
          const at = nums.slice(a, z).includes(target);
          p.s = at ? "found" : "dim"; p.hit = at;
          snap({ text: `${first} < ${last}: uređeno`, hl: ["return part.binary_search(&target).is_ok();"], say: `${what}. Poslednji je veći, pa prekida ovde nema i deo je uređen. Binarna pretraga ${at ? `nalazi ${target}` : `ne nalazi ${target}`}.` });
          return at;
        }
        if (last < target && target < first) {
          p.s = "dim";
          snap({ text: `${last} < ${target} < ${first}: nema ga`, hl: ["if last < target && target < first {"], say: `${what}. Ispred prekida su svi bar ${first}, a iza njega najviše ${last}. ${target} je između, u rupi, pa ga ovde nema.` });
          return false;
        }
        if (z - a === 1) {
          const at = first === target;
          p.s = at ? "found" : "dim"; p.hit = at;
          snap({ text: `${first} ${at ? "=" : "≠"} ${target}`, hl: ["return first == target;"], say: `${what}, a on ${at ? "je" : "nije"} ${target}.` });
          return at;
        }
        snap({ text: `${first} ${first === last ? "=" : ">"} ${last}: ${first === last ? "ne zna se" : "ima prekid"}`, hl: ["let (left, right) = part.split_at(part.len() / 2);"], say: `${what}. ${d ? (first === last ? "Isti su, pa nije sigurno da je uređen. Deli se." : "Prekid je negde unutra, pa se deli.") : `${first === last ? "Isti su, pa iz toga ne sledi ništa." : "Prekid je negde unutra."} Deo se podeli na dva, i gleda se prvo levi.`}` });
        p.s = "seen";
        const m = a + ((z - a) >> 1);
        return go(a, m, d + 1) || go(m, z, d + 1);
      };
      const ans = go(0, nums.length, 0);
      snap({ text: verdictText(ans), answer: ans, hl: ["inside(left, target) || inside(right, target)"], say: ans ? `Čim je broj nađen, ${code("||")} vraća ${code("true")} kroz sve pozive, a preostali delovi se ne gledaju. Poziva je bilo ${calls}.` : `Nijedan deo nema ${target}, pa je odgovor ${code("false")}. Poziva je bilo ${calls}.` });
      return f;
    },
    draw(f, { nums, target }) {
      const n = nums.length, x = (i) => (W - n * 52 + 10) / 2 + i * 52, m = [mark.text("count", 24, 32, `poziva: ${f.calls}`, { cls: "label", size: 15 }), mark.text("target", W - 24, 32, `traži se ${target}`, { anchor: "end", cls: "strong", size: 18 })];
      for (const p of f.parts) for (let i = p.a; i < p.z; i++) m.push(mark.cell(`d${p.d}_${i}`, x(i), RY + p.d * DY, CS, CS, nums[i], { size: 18, state: p.hit ? (nums[i] === target ? "found" : "idle") : p.s }));
      return [...m, ...note(360, f.text)];
    },
    article: [
      ["Ideja", `
        <p>${concept("podeli-pa-vladaj", "Podeli pa vladaj")}: deo koji ume da se reši odmah, reši se, a ostali se dele. Rešiv je svaki uređen deo. Pošto je prekid najviše jedan, posle svake podele bar jedna polovina nema prekid.</p>`],
      ["Kako se uređen deo prepoznaje", `
        <p>Iza prekida nijedan broj nije veći ni od jednog ispred njega. Kad bi u delu postojao prekid, poslednji broj ne bi mogao da bude veći od prvog. Dakle, ako je <code>first &lt; last</code>, prekida sigurno nema.</p>
        <p>Obrnuto ne važi: deo od samih jedinica je uređen, a prvi i poslednji su jednaki. Taj slučaj se ne prepozna, pa se deli bez potrebe. Odgovor ostaje tačan, samo se radi više.</p>`],
      ["Drugo pravilo, rupa", `
        <p>Ako deo ima prekid, svi brojevi ispred njega su bar <code>first</code>, a svi iza najviše <code>last</code>. Ono što je strogo između te dve vrednosti ne postoji. Isto važi i kad su <code>first</code> i <code>last</code> jednaki: tada je rupa prazna i uslov nikad nije ispunjen.</p>`],
      ["Složenost", `
        <p><b>Vreme, obično O(log² n).</b> Na svakom nivou se jedna polovina reši binarnom pretragom, a druga deli dalje. To je oko log n pretraga, svaka od najviše log n koraka.</p>
        <p><b>U najgorem slučaju O(n).</b> Kad su skoro svi brojevi isti, svaki deo izgleda sumnjivo i deli se do pojedinačnih elemenata. Poziva tada ima oko 2n, pa je ovo tada osetno najsporije rešenje.</p>
        <p><b>Memorija, O(log n)</b>, za pozive koji čekaju. Deo se svaki put prepolovi, pa za 5.000 brojeva dubina nije veća od 14.</p>`],
      ["Zamke", `
        <ul><li><b>Poređenje sa <code>&lt;=</code>.</b> Kad bi i <code>first == last</code> značilo „uređeno“, niz <code>[2, 5, 0, 1, 2]</code> bi otišao u binarnu pretragu, a ona na neuređenom nizu može da vrati bilo šta.</li>
        <li><b>Deo sa jednim brojem.</b> Mora da ima svoj odgovor. Polovina od jednog je nula, pa bi se deljenjem dobio isti taj deo, i pozivima ne bi bilo kraja.</li></ul>`],
      ["Detalji u Rustu", `
        <p>${concept("let-else", "let else")} na početku vadi oba kraja odjednom, a prazan deo odmah vraća <code>false</code>. Posle toga su <code>first</code> i <code>last</code> obični brojevi.</p>
        <p>Delovi su ${concept("isecak", "isečci")}, pa podela ne kopira nijedan broj. Operator <code>||</code> drugu stranu ne računa ako je prva <code>true</code>, i to je ovde prekid pretrage.</p>`],
    ],
  };

  // ---------- 4. bez kraja ----------
  /** Redosled kojim binary_search iz biblioteke gleda mesta. `goRight(i)`: odgovor nije levo od i. */
  function halve(n, goRight, step) {
    let base = 0, size = n;
    while (size > 1) {
      const h = size >> 1, m = base + h, right = goRight(m);
      step({ base, size, m, right });
      if (right) base = m;
      size -= h;
    }
    return base;
  }
  const trim = {
    id: "bez_kraja", tab: "4. Bez kraja", name: "Bez kraja", file: "trimmed_tail", title: "Skini kraj koji smeta, pa polovi", height: 330, best: true, technique: ["Binary search"],
    time: "O(n)", space: "O(1)",
    lead: "Smetaju samo brojevi jednaki prvom koji stoje <b>iza</b> prekida, a oni su uvek na samom kraju. Kad se skinu, ostatak se polovi kao da duplikata nema.",
    pro: "Duplikati se reše jednom, na početku, pa polovljenje nema izuzetaka", con: "Dug kraj jednak prvom mora da se prođe",
    why: [["Zašto je izabrano", "U najgorem slučaju O(n), kao i svako drugo, a čim dug kraj ne smeta, jedno čisto polovljenje."], ["Ključ", "Skinuti brojevi su jednaki prvom, a prvi ostaje u nizu. Ništa nije izgubljeno."]],
    frames({ nums, target }) {
      const n = nums.length, first = nums[0], f = [];
      let end = n, c = 1;
      f.push({ end, c, at: 0, hl: ["let first = nums[0];"], say: `Prvi broj je ${first}. Sve manje od njega je iza prekida, a sve veće ispred. Nejasno je samo za brojeve koji su mu <b>jednaki</b>.` });
      f.push({ end, c, at: 0, hl: ["for tail in nums.rchunks_exact(16) {"], say: `Dug kraj se skida po 16 brojeva odjednom. Ovaj niz ima ${numbers(n)}, pa nema nijedne cele grupe, i petlja se ne izvrši. Ostaje skidanje jednog po jednog.` });
      while (end > 0 && nums[end - 1] === first) {
        end--; c++;
        f.push({ end, c, cut: end, text: `${first} = ${first}: otpada`, hl: [".rposition(|&x| x != first)"], say: end === 0 ? `I poslednji preostali je ${first}, dakle svi su isti.` : `Poslednji je ${first}, isti kao prvi. ${end === n - 1 ? `Može da se skine: ako se traži baš ${first}, naći će se na mestu 0.` : "I on otpada."}` });
      }
      if (end === 0) { end = 1; f.push({ end, c, hl: [".map_or(1, |i| i + 1);"], say: `Nijedan se ne razlikuje od prvog, pa ${code("rposition")} vraća ${code("None")}. Zadrži se samo prvi broj, jer on predstavlja sve ostale.` }); }
      else { c++; f.push({ end, c, at: end - 1, text: `${nums[end - 1]} ≠ ${first}: ostaje`, hl: [".rposition(|&x| x != first)"], say: `${nums[end - 1]} se razlikuje od ${first}, pa se tu staje. ${end === n ? "Ništa nije ni skinuto." : `Skinuto je ${n - end}, a ostalo ${end}.`} ${nums[end - 1] < first ? `Iza prekida su sada samo brojevi <b>manji</b> od ${first}.` : "Prekida u ostatku nema, pa je ceo uređen."}` }); }
      const after = (x) => x < first, text = (x) => `(${after(x) ? "iza" : "ispred"}, ${x})`, le = (x) => (after(x) === after(target) ? x <= target : !after(x));
      f.push({ end, c, keys: true, text: `traži se ključ ${text(target)}`, hl: ["let key = |x: i32| (x < first, x);"], say: `Svaki broj dobija ključ: da li je iza prekida, pa vrednost. „Ispred“ je ${code("false")} i dolazi pre „iza“. Po tom ključu ostatak <b>raste</b> od početka do kraja. Za ${target} je ključ ${text(target)}.` });
      const BS = ".binary_search_by_key(&key(target), |&x| key(x))";
      const base = halve(end, (m) => le(nums[m]), ({ base, size, m, right }) => {
        c++;
        f.push({ end, c, keys: true, lo: base, hi: base + size, m, text: `${text(nums[m])} ${nums[m] === target ? "=" : right ? "<" : ">"} ${text(target)}`, hl: [BS], say: `Na sredini je ${nums[m]}, sa ključem ${text(nums[m])}. ${nums[m] === target ? "To je traženi ključ. Pretraga ga zadržava i skraćuje deo do kraja." : right ? "Manji je od traženog, pa sve levo otpada." : "Veći je od traženog, pa otpada zajedno sa svim desno."}` });
      });
      c++;
      const yes = nums[base] === target;
      f.push({ end, c, keys: true, lo: base, hi: base + 1, m: base, hit: yes, answer: yes, text: verdictText(yes), hl: [".is_ok()"], say: `Ostalo je samo mesto ${base}, a tamo je ${nums[base]}. ${yes ? `To je ${target}, pa je odgovor ${code("true")}.` : `To nije ${target}, a drugde ne može da bude. Odgovor je ${code("false")}.`}` });
      return f;
    },
    draw(f, { nums, target }) {
      const n = nums.length, first = nums[0];
      const m = [...header(f.c, target), ...row(nums, Y, (i) => (i === f.cut ? "compare" : i >= f.end ? "ghost" : f.hit && i === f.m ? "found" : f.lo != null && (i < f.lo || i >= f.hi) ? "dim" : i === f.m || i === f.at ? "active" : "idle"))];
      if (f.keys) for (let i = 0; i < f.end; i++) m.push(mark.text("k" + i, mid(i, n), Y + 106, nums[i] < first ? "iza" : "ispred", { anchor: "middle", cls: "label", size: 14 }), mark.text("v" + i, mid(i, n), Y + 124, nums[i], { anchor: "middle", cls: "label", size: 14 }));
      if (f.m != null) m.push(above("middle", f.m, n, "sredina"));
      if (f.end < n) m.push(mark.pointer("end", mid(f.end, n), Y - 8, "end", { state: "active", down: true }));
      return [...m, ...note(296, f.text)];
    },
    article: [
      ["Ideja", `
        <p>U zadatku sa različitim brojevima je izabrano rešenje davalo svakom broju <a href="../leetcode_0033_search_rotated/index.html#redosled">dopunjen ključ</a>: da li je iza prekida, pa vrednost. Po tom ključu je zarotiran niz uređen, i dovoljna je obična binarna pretraga.</p>
        <p>Da li je broj iza prekida se vidi iz poređenja sa prvim: manji od prvog je iza. Sa duplikatima to pogreši samo za brojeve jednake prvom koji su iza prekida. Zato ih treba skinuti pre pretrage.</p>`],
      ["Zašto su baš na kraju", `
        <p>Iza prekida niz raste, i nijedan broj tamo nije veći od prvog. Ako je neki jednak prvom, onda su jednaki i svi posle njega. Dakle, jednaki prvom iza prekida čine <b>neprekidan kraj</b> niza, i nigde drugde ih nema.</p>
        <p>Brojevi jednaki prvom <b>ispred</b> prekida ne smetaju: za njih ključ kaže „ispred“, i to je tačno.</p>`],
      ["Zašto se ništa ne gubi", `
        <p>Svaki skinut broj je jednak prvom, a prvi ostaje. Ako se traži baš ta vrednost, pretraga će je naći na početku. Zadatak ne pita gde je broj, pa je to dovoljno.</p>
        <p>Ako niz nije ni zarotiran, skidanje je takođe bezopasno. Na kraju uređenog niza broj jednak prvom stoji samo ako su svi isti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k + log n)</b>, gde je k dužina kraja koji se skida. Ako kraj nije jednak početku, k je nula i ostaje samo polovljenje: za 5.000 brojeva oko 13 koraka.</p>
        <p><b>U najgorem slučaju je k skoro n</b>, pa je to O(n). Ali to je onda jedan prolaz redom kroz memoriju, najbrži oblik O(n) koji postoji. Kod sortirane polovine isti posao radi petlja sa grananjem, a kod obe polovine pozivi funkcije.</p>
        <p><b>Dodatna memorija, O(1).</b></p>`],
      ["Zašto po 16 brojeva", `
        <p>Običan <code>rposition</code> bi sam bio dovoljan i tačan. Ali on posle svakog broja pita da li da stane, pa prevodilac ne može da obradi više njih odjednom. U grupi od 16 se ne pita ništa: XOR svakog broja sa prvim je nula samo ako su jednaki, a OR skupi sve razlike u jedan broj. Tek na kraju grupe sledi jedno pitanje.</p>
        <p>U probi je to na dugom kraju bilo oko tri puta brže. Pomaže samo u najgorem slučaju. Na običnom nizu prva grupa odmah prekine petlju.</p>`],
      ["Zamke", `
        <ul><li><b>Svi brojevi isti.</b> Tada se skine sve, i zato <code>map_or(1, …)</code> zadrži bar prvi. Sa nulom bi pretraga dobila prazan niz i odgovorila da broja nema.</li>
        <li><b>Skidanje sa početka umesto sa kraja.</b> I to radi, ali se onda prvi broj menja, pa ključ mora da se računa posle skidanja.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Par <code>(bool, i32)</code> se poredi član po član, a <code>false</code> je manje od <code>true</code>. Više o tome je na stranici ${concept("leksikografski-poredak", "Leksikografski poredak")}.</p>
        <p>${concept("rposition", "rposition")} traži od kraja, ali vraća mesto brojano od početka. Zato se na njega samo doda jedan da bi se dobila dužina ostatka.</p>
        <p><code>binary_search_by_key</code> vraća <code>Ok(mesto)</code> ili <code>Err(gde bi stajao)</code>. Kad jednakih ima više, mesto može da bude bilo koje od njih, pa je ovde dobro što je potreban samo <code>is_ok()</code>.</p>`],
    ],
  };

  LC.start({
    number: 81, title: "Search in Rotated Sorted Array II", difficulty: "Srednje", url: "https://leetcode.com/problems/search-in-rotated-sorted-array-ii/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: kružni niz je VecDeque, a on već ima binary_search",
      summary: "Da li broj postoji u uređenom, pa zarotiranom nizu u kom brojevi smeju da se ponavljaju",
      topics: ["Binary search", "Array", "Rotated array"],
      techniques: ["Binary search", "Divide and conquer", "Recursion"],
      structures: ["Vec"],
      rust: ["binary_search", "chunks_exact", "fold", "Slice", "let else", "rposition"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 26 }, { id: "target", label: "target", size: 5 }],
      presets: [
        { label: "Krajevi i sredina isti", values: { nums: "2, 5, 0, 1, 2, 2, 2, 2", target: "1" } },
        { label: "LeetCode 1", values: { nums: "2, 5, 6, 0, 0, 1, 2", target: "0" } },
        { label: "LeetCode 2: broja nema", values: { nums: "2, 5, 6, 0, 0, 1, 2", target: "3" } },
        { label: "Jedan različit, najgori slučaj", values: { nums: "1, 1, 1, 1, 1, 1, 2, 1, 1", target: "3" } },
        { label: "Svi isti", values: { nums: "4, 4, 4, 4, 4", target: "4" } },
        { label: "Bez rotacije", values: { nums: "1, 3, 3, 5, 8, 9", target: "8" } },
      ],
      parse(v) {
        const int = (t) => { if (!/^-?\d+$/.test(t)) throw new Error(`„${t}“ nije ceo broj.`); if (Math.abs(+t) > 999) throw new Error("Za prikaz treba broj između −999 i 999."); return +t || 0; };
        const nums = v.nums.split(/[\s,;[\]]+/).filter(Boolean).map(int), target = int(v.target.trim());
        if (nums.length < 1 || nums.length > 10) throw new Error("Za prikaz treba od 1 do 10 brojeva.");
        const drops = nums.filter((x, i) => x < nums.at(i - 1)).length;
        if (drops > 1) throw new Error("Ovo nije zarotiran uređen niz: opada na više od jednog mesta.");
        return { nums, target };
      },
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n), n = 1 + r(10), span = 1 + r(7);
        const a = Array.from({ length: n }, () => r(span) + 1).sort((x, y) => x - y), k = r(n);
        return { nums: [...a.slice(k), ...a.slice(0, k)], target: r(span + 2) };
      },
      valid: ({ nums, target }, ans) => ans === nums.some((x) => x === target),
    },
    scenes: [task, linear, half, both, trim],
    compare: {
      nLabel: "broj elemenata",
      race: [10, 100, 1000, 3000, 10000],
      layouts: [["hit", "broj postoji"], ["miss", "broja nema"], ["flat", "svi isti osim jednog"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija svoj niz i svoj traženi broj, inače bi procesor grananja naučio napamet. Pravljenje i oslobađanje niza se ne mere. U trećem rasporedu je niz od istih brojeva, sa jednim različitim na slučajnom mestu, a traženog nema: to je najgori slučaj. Zadatak dozvoljava najviše 5.000 brojeva.",
      verdictTitle: "Izabrano: bez kraja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), ns = (v) => (v < 1e4 ? `${round(v)} ns` : `${num(Math.round(v / 100) / 10)} µs`), x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const m = at("miss", 3000), f = at("flat", 3000), s = at("miss", 10), c = at("miss", 100);
        const rel = (v) => (v > 1.03 ? `${num(Math.round((v - 1) * 100))} % duže` : v < 0.97 ? `${num(Math.round((1 - v) * 100))} % kraće` : "praktično isto");
        const names = { hit: "broj postoji", miss: "broja nema", flat: "svi isti osim jednog" };
        const short = Object.keys(names).map((l) => { const lost = bench[l].filter((r) => r.n <= 5000 && r.trimmed_tail > r.linear_scan * 1.03).map((r) => r.n); return lost.length ? `${names[l]}: do ${num(Math.max(...lost))}` : `${names[l]}: nigde`; }).join("; ");
        return `<p>U najgorem slučaju su sva četiri rešenja O(n), i bolje ne može, pa odlučuje merenje. Na dugim nizovima u kojima duplikati ne smetaju ovo je jedno čisto polovljenje: za 3.000 brojeva, kad traženog nema, ${ns(m.trimmed_tail)}, a prolaz redom ${ns(m.linear_scan)}, dakle ${x(m.linear_scan, m.trimmed_tail)} puta duže.</p>
        <ul><li><b>Zašto ne redom:</b> nikad ne koristi uređenost. Razlika u njegovu korist je najviše ${num(Math.round(Math.max(...Object.values(bench).flat().filter((r) => r.n <= 5000).map((r) => r.trimmed_tail - r.linear_scan))))} ns po pozivu za dozvoljene dužine, a na njegovu štetu raste sa dužinom niza. Ipak je sasvim razuman izbor ako su nizovi kratki.</li>
        <li><b>Zašto ne sortirana polovina:</b> na običnom nizu traje ${rel(m.sorted_half / m.trimmed_tail)}, a kad su svi isti ${x(f.sorted_half, f.trimmed_tail)} puta toliko (${ns(f.sorted_half)} prema ${ns(f.trimmed_tail)}).</li>
        <li><b>Zašto ne obe polovine:</b> na običnom nizu ${rel(m.both_halves / m.trimmed_tail)}, a u najgorem slučaju ${x(f.both_halves, f.trimmed_tail)} puta toliko, ${ns(f.both_halves)}.</li>
        <li><b>Gde izabrano gubi:</b> od prolaza redom na kratkim nizovima: za 10 brojeva ${ns(s.trimmed_tail)} prema ${ns(s.linear_scan)}, a za 100 brojeva ${ns(c.trimmed_tail)} prema ${ns(c.linear_scan)}. Najveća merena dužina na kojoj prolaz vodi: ${short}. Za 3.000 brojeva, kad su svi isti osim jednog, odnos je ${ns(f.trimmed_tail)} prema ${ns(f.linear_scan)}.</li></ul>`;
      },
      article: [
        ["Isti najgori slučaj, različito ponašanje", `
          <p>Sva četiri rešenja imaju istu oznaku O(n), a ipak se ne ponašaju isto. Oznaka govori samo o najgorem ulazu:</p>
          <table><thead><tr><th>Rešenje</th><th>Duplikati ne smetaju</th><th>Svi isti osim jednog</th></tr></thead><tbody>
          <tr><td>Redom</td><td>O(n)</td><td>O(n)</td></tr>
          <tr><td>Sortirana polovina</td><td>O(log n)</td><td>O(n), petlja sa grananjem</td></tr>
          <tr><td>Obe polovine</td><td>O(log² n)</td><td>O(n), poziv po elementu</td></tr>
          <tr><td>Bez kraja</td><td>O(log n)</td><td>O(n), prolaz po 16</td></tr></tbody></table>
          <p>Izabrano rešenje ima dobru levu kolonu, a u desnoj je tik uz prolaz redom.</p>`],
        ["Da li se bolje može", `
          <p>Ne u najgorem slučaju. Niz od samih jedinica sa jednom dvojkom može da je sakrije na bilo koje unutrašnje mesto, a da niz ostane ispravno zarotiran. Dok se to mesto ne pogleda, ništa ne odaje gde je.</p>
          <p>Uslov „svi brojevi su različiti“ iz <a href="../leetcode_0033_search_rotated/index.html">zadatka 33</a> nije dakle sitnica, nego ono što polovljenje uopšte čini mogućim.</p>`],
        ["Duplikate reši jednom ili u svakom krugu", `
          <p>Sortirana polovina pita u <b>svakom</b> krugu da li su tri broja ista. Bez kraja pita samo na početku, i posle toga zna da se smetnja više ne pojavljuje. Kad god izuzetak može da se ukloni pre glavne petlje, kod postane kraći, a petlja brža.</p>`],
        ["Kako čitati grafikon", `
          <p>Kad broj postoji ili ga nema, tri linije rastu polako, a linija prolaza kreće niže, ali se penje strmije i preseca ih tek između nekoliko stotina i hiljadu brojeva. U trećem rasporedu rastu sve četiri, i tada je važno samo koliko košta jedan korak.</p>
          <p>Na dugim nizovima i prve tri malo ubrzaju rast. Tu polovljenje skače po memoriji, i svaki skok na mesto koje nije skoro čitano traje duže.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Kratki nizovi, do nekoliko stotina brojeva:</b> redom.</li>
          <li><b>Dugi nizovi:</b> bez kraja.</li>
          <li><b>Na razgovoru za posao:</b> sortirana polovina se očekuje, uz objašnjenje zašto se u najgorem slučaju pretvara u O(n).</li>
          <li><b>Više pretraga po istom nizu:</b> jednom nađi prekid, pa svaku sledeću radi u O(log n).</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Skidanje na oba kraja pre polovljenja.</b> Dok su prvi i poslednji isti, skini oba, pa primeni rešenje iz zadatka sa različitim brojevima. Ista ideja kao četvrto rešenje, uz jedno skidanje viška.</li>
          <li><b>Prekid, pa binarna pretraga.</b> Sa duplikatima i za prekid prvo mora da se skine kraj. Posle toga se polovi dvaput, umesto jednom.</li>
          <li><b>Skup ili sortiranje.</b> Pre prve pretrage moraju da pročitaju ceo niz, pa su sporiji od prolaza redom, uz dodatnu memoriju. Skup se isplati tek za mnogo pretraga.</li>
          <li><b>Pogađanje po slučajnom mestu.</b> Kad su krajevi isti, može da se pogleda nasumično mesto. U proseku pomaže kad je različitih brojeva mnogo, a u najgorem slučaju ništa ne menja.</li></ul>`],
      ],
    },
  });
})();
