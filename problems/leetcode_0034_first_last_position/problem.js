// Find First and Last Position: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 58, GAP = 12, Y = 112;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const mid = (i, n) => left(i, n) + S / 2;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const places = (n) => `${n} ${plural(n, "mesto", "mesta", "mesta")}`;
  const solve = (nums, t) => [nums.indexOf(t), nums.lastIndexOf(t)];

  // ---------- zajedničko crtanje ----------
  const counter = (c, target) => [mark.text("count", 24, 32, `čitanja iz niza: ${c}`, { cls: "label", size: 15 }), mark.text("target", W - 24, 32, `traži se ${target}`, { anchor: "end", cls: "strong", size: 18 })];
  const row = (a, state) => a.map((v, i) => mark.cell("p" + i, left(i, a.length), Y, S, S, v, { sub: i, size: 22, state: state(i) }));
  const formula = (text, y = 290) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const above = (key, i, n, text = key) => mark.pointer(key, mid(i, n), Y - 8, text, { state: "active", down: true });
  const below = (key, i, n, text = key) => mark.pointer(key, mid(i, n), Y + 86, text, { state: "active" });
  /** Dva pokazivača ispod niza; kad su na istom mestu, dele natpis. */
  const pair = (a, i, b, j, n) => (i != null && i === j ? [below(a, i, n, `${a} = ${b}`)] : [...(i != null ? [below(a, i, n)] : []), ...(j != null ? [below(b, j, n)] : [])]);
  const answerText = (a) => `vraća se [${a.join(", ").replace(/-/g, "−")}]`;
  const inAnswer = (a, i) => a[0] >= 0 && i >= a[0] && i <= a[1];

  /** Redosled kojim partition_point gleda mesta u delu od `from`, dužine `size`. Vraća granicu. */
  function boundary(from, size, pred, step) {
    if (!size) return from;
    let base = from;
    while (size > 1) {
      const h = size >> 1, m = base + h, yes = pred(m);
      step({ lo: base, hi: base + size, m, yes, last: false });
      if (yes) base = m;
      size -= h;
    }
    const yes = pred(base);
    step({ lo: base, hi: base + 1, m: base, yes, last: true });
    return base + (yes ? 1 : 0);
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 310,
    lead: "U sortiranom nizu brojevi smeju da se ponavljaju. Nađi <b>prvo i poslednje mesto</b> broja <code>target</code>. Ako ga nema, vrati <code>[-1, -1]</code>. Vreme mora da bude <b>O(log n)</b>.",
    frames({ nums, target }) {
      const n = nums.length, a = solve(nums, target), f = [], count = a[0] < 0 ? 0 : a[1] - a[0] + 1;
      f.push({ nums, target, say: n ? `Niz ima ${numbers(n)}, poređanih od najmanjeg ka najvećem. Zato jednaki uvek stoje jedan do drugog, u grupi.` : "Niz je prazan. Zadatak to dozvoljava, pa rešenje ne sme da čita nijedno mesto pre nego što proveri dužinu." });
      if (count) f.push({ nums, target, hit: a, say: count > 1 ? `Broj ${target} se javlja ${count} ${plural(count, "put", "puta", "puta")}. Pošto grupa nema rupa, dovoljno je znati gde počinje i gde se završava.` : `Broj ${target} se javlja samo jednom. Grupa od jednog broja počinje i završava se na istom mestu.` });
      f.push({ nums, target, hit: a, ends: a, answer: a, say: count ? `Odgovor su dva mesta: prvo ${a[0]} i poslednje ${a[1]}.${count === 1 ? " Vraćaju se oba, iako su jednaka." : ""}` : `Broja ${target} nema, pa se vraća ${code("[-1, -1]")}. Ne vraća se mesto na kom bi stajao.` });
      return f;
    },
    draw(f) {
      const n = f.nums.length, m = [mark.text("target", W - 24, 32, `traži se ${f.target}`, { anchor: "end", cls: "strong", size: 18 }), ...row(f.nums, (i) => (f.hit && inAnswer(f.hit, i) ? "found" : "idle"))];
      if (!n) m.push(mark.text("empty", W / 2, 150, "prazan niz", { anchor: "middle", cls: "label", size: 18 }));
      if (f.ends && f.ends[0] >= 0) m.push(...pair("prvo", f.ends[0], "poslednje", f.ends[1], n));
      return [...m, ...formula(f.ends ? answerText(f.ends) : "", 280)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>U rečniku su sve reči na isto slovo jedna do druge. Pitanje je na kojoj strani to slovo počinje, a na kojoj se završava. Ne moraju da se prelistaju sve strane između.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>[5, 7, 7, 8, 8, 10], traži se 8  ->  [3, 4]
[5, 7, 7, 8, 8, 10], traži se 6  ->  [-1, -1]
[], traži se 0                   ->  [-1, -1]</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Niz nikad ne opada.</b> Jednaki su zato u jednom komadu.</li>
        <li><b>Niz ima od 0 do 100.000 brojeva.</b> Nula je dozvoljena, i to je prva zamka.</li>
        <li><b>Brojevi su između −10⁹ i 10⁹.</b></li></ul>`],
      ["Zašto nije dovoljno naći bilo koji", `
        <p>Obična binarna pretraga nađe <b>neko</b> mesto na kom je traženi broj. Koje će to biti zavisi od dužine niza i od rasporeda, ne od zadatka. Pravo pitanje je gde su ivice grupe, a za to treba drugačiji uslov u pretrazi.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Prazan niz.</b> Svako čitanje bez provere prekida program.</li>
        <li><b>Broj veći od svih.</b> Mesto na kom bi stajao je odmah iza niza, pa tamo ne sme da se čita.</li>
        <li><b>Kraj grupe za jedan dalje.</b> Pretraga obično daje mesto <b>iza</b> grupe, a traži se poslednje u njoj.</li>
        <li><b>Složenost.</b> Rešenje koje nađe jedan pa hoda do ivica je O(n) kad je grupa duga.</li></ul>`],
    ],
  };

  // ---------- 1. redom ----------
  const linear = {
    id: "redom", tab: "1. Redom", name: "Redom", file: "linear_scan", title: "Pređi ceo niz i pamti pogotke", height: 320,
    time: "O(n)", space: "O(1)",
    lead: "Čita se svaki broj. Prvi pogodak se zapamti jednom, a poslednji se pomera sa svakim novim.",
    pro: "Radi i kad niz nije sortiran, a prazan niz nije poseban slučaj", con: "Ne koristi to što je niz sortiran, i ne ispunjava O(log n)",
    why: [["Prednost", "Početne vrednosti −1 su već odgovor za slučaj kad broja nema."], ["Mana", "Čita sve, čak i kad je grupa na samom početku."]],
    frames({ nums, target }) {
      const f = [];
      let a = -1, b = -1;
      const snap = (o) => f.push({ nums, target, a, b, ...o });
      snap({ c: 0, hl: ["let (mut first, mut last) = (-1, -1);"], say: `Oba odgovora kreću od −1. Ako se broj nikad ne pojavi, baš to treba i da se vrati.` });
      nums.forEach((x, i) => {
        if (x === target) {
          const fresh = a < 0;
          if (fresh) a = i;
          b = i;
          snap({ c: i + 1, i, text: `${x} = ${target}`, hl: fresh ? ["first = i as i32;", "last = i as i32;"] : ["last = i as i32;"], say: fresh ? `Prvi pogodak, na mestu ${i}. Zasad je i prvi i poslednji, jer se ne zna da li ih ima još.` : `Još jedan. ${code("first")} ostaje gde je bio, a ${code("last")} prelazi na mesto ${i}.` });
        } else snap({ c: i + 1, i, text: `${x} ≠ ${target}`, hl: ["if x == target {"], say: i === 0 ? `Na mestu 0 je ${x}, što nije ${target}. Ništa se ne pamti.` : x > target ? `${x} je već veće od ${target}, pa u sortiranom nizu dalje ne može da ga bude. Ovo rešenje to ne koristi i nastavlja do kraja.` : `${x} nije traženi broj.` });
      });
      snap({ c: nums.length, done: true, answer: [a, b], hl: ["vec![first, last]"], say: nums.length ? `Niz je pređen do kraja, uz ${nums.length} ${plural(nums.length, "čitanje", "čitanja", "čitanja")}. ${a < 0 ? "Pogodaka nije bilo, pa su ostale početne vrednosti." : `Grupa je od ${a} do ${b}.`}` : "Niz je prazan, petlja se nije izvršila nijednom, i ostale su početne vrednosti." });
      return f;
    },
    draw(f) {
      const n = f.nums.length, m = [...counter(f.c, f.target), ...row(f.nums, (i) => (f.a >= 0 && i >= f.a && i <= f.b ? "found" : i === f.i ? "compare" : f.done || i < (f.i ?? 0) ? "seen" : "idle"))];
      if (f.i != null) m.push(above("i", f.i, n));
      if (f.a >= 0) m.push(...pair("first", f.a, "last", f.b, n));
      return [...m, ...formula(f.done ? answerText([f.a, f.b]) : f.text)];
    },
    article: [
      ["Ideja", "<p>Najjednostavniji mogući postupak: pogledaj sve i zapamti šta treba. Dva broja se pamte, a razlika između njih je samo u tome što se prvi upisuje jednom.</p>"],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Uvek se čita ceo niz, najviše 100.000 brojeva.</p>
        <p>Prolaz može da stane čim naiđe na veći broj. Time se ponekad uštedi polovina, ali broj na kraju niza i dalje traži sve. Složenost ostaje ista, a zadatak traži O(log n), pa ovo rešenje ne može da bude izabrano.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Čemu ipak služi", `
        <p>Toliko je jednostavno da je skoro sigurno tačno. Zato je dobra <b>provera</b> za složenija rešenja: puste se oba na hiljade slučajnih nizova i uporede. Testovi uz ovaj zadatak rade baš to, samo sa metodama <code>position</code> i <code>rposition</code>.</p>`],
      ["Detalji u Rustu", `
        <p><code>enumerate</code> uz svaki broj daje i njegovo mesto. Mesto je tipa <code>usize</code>, a zadatak traži <code>i32</code>, pa je potrebno <code>as i32</code>. Za najviše 100.000 brojeva ta pretvorba ne može da izgubi ništa.</p>`],
    ],
  };

  // ---------- 2. pogodi pa se širi ----------
  const expand = {
    id: "sirenje", tab: "2. Pogodi pa se širi", name: "Pogodi pa se širi", file: "expand", title: "Nađi jedan, pa hodaj do ivica", height: 320,
    time: "O(n)", space: "O(1)",
    lead: "Binarna pretraga nađe neki od jednakih brojeva. Odatle se ide korak po korak ulevo, pa udesno, dok su susedi isti.",
    pro: "Vrlo brzo kad su grupe kratke", con: "Kad je grupa duga, hoda kroz celu, pa je najgori slučaj O(n)",
    why: [["Prednost", "Samo jedno polovljenje, i lako se razume."], ["Zamka", "Izgleda kao O(log n), a nije: niz od istih brojeva se pređe ceo."]],
    frames({ nums, target }) {
      const n = nums.length, f = [];
      let c = 0;
      const snap = (o) => f.push({ nums, target, c, ...o });
      const HL = ["let Ok(found) = nums.binary_search(&target) else {"];
      if (!n) { snap({ done: true, answer: [-1, -1], hl: ["return vec![-1, -1];"], say: `Niz je prazan. ${code("binary_search")} na praznom nizu vraća ${code("Err(0)")}, pa se odmah vraća ${code("[-1, -1]")}.` }); return f; }
      snap({ lo: 0, hi: n, hl: HL, say: "Prvo se traži <b>bilo koje</b> mesto na kom je traženi broj. Koje će od jednakih biti nađeno, biblioteka ne obećava, a ovde to nije ni važno." });
      let base = 0, size = n;
      while (size > 1) {
        const h = size >> 1, m = base + h, v = nums[m]; c++;
        snap({ lo: base, hi: base + size, m, text: `${v} ${v === target ? "=" : v < target ? "<" : ">"} ${target}`, hl: HL, say: `Na sredini je ${v}. ${v === target ? "To jeste traženi broj, ali metoda ne staje, nego zadržava deo koji počinje njime." : v < target ? "Premalo, pa se ide udesno." : "Previše, pa se ide ulevo."}` });
        if (v <= target) base = m;
        size -= h;
      }
      c++;
      const ok = nums[base] === target;
      snap({ lo: base, hi: base + 1, m: base, ok, text: `${nums[base]} ${ok ? "=" : "≠"} ${target}`, hl: HL, say: ok ? `Ostalo je mesto ${base}, i na njemu je ${target}. Metoda vraća ${code(`Ok(${base})`)}. To je neko mesto u grupi, ne obavezno prvo.` : `Ostalo je mesto ${base}, a na njemu je ${nums[base]}. Broja nema nigde.` });
      if (!ok) { snap({ done: true, answer: [-1, -1], hl: ["return vec![-1, -1];"], say: "Metoda je vratila <code>Err</code>, pa nema ni grupe ni ivica." }); return f; }
      let a = base, b = base;
      snap({ a, b, hl: ["let mut first = found;"], say: `Od mesta ${base} se sada hoda ulevo, do početka grupe.` });
      while (a > 0) {
        c++;
        const same = nums[a - 1] === target;
        snap({ a, b, look: a - 1, text: `${nums[a - 1]} ${same ? "=" : "≠"} ${target}`, hl: ["while first > 0 && nums[first - 1] == target {"], say: same ? `Levi sused je takođe ${target}, pa se ivica pomera na ${a - 1}. Dobijeno je samo jedno mesto.` : `Levi sused je ${nums[a - 1]}. Grupa počinje na mestu ${a}.` });
        if (!same) break;
        a--;
      }
      if (a === 0) snap({ a, b, hl: ["while first > 0 && nums[first - 1] == target {"], say: "Levo više nema ničega, jer grupa počinje na samom početku niza. Zbog uslova <code>first > 0</code> se mesto ispred niza ne čita." });
      while (b + 1 < n) {
        c++;
        const same = nums[b + 1] === target;
        snap({ a, b, look: b + 1, text: `${nums[b + 1]} ${same ? "=" : "≠"} ${target}`, hl: ["while last + 1 < nums.len() && nums[last + 1] == target {"], say: same ? `Desni sused je isti, pa se desna ivica pomera na ${b + 1}.` : `Desni sused je ${nums[b + 1]}. Grupa se završava na mestu ${b}.` });
        if (!same) break;
        b++;
      }
      if (b === n - 1) snap({ a, b, hl: ["while last + 1 < nums.len() && nums[last + 1] == target {"], say: "Desno više nema ničega: grupa se završava poslednjim brojem niza." });
      snap({ a, b, done: true, answer: [a, b], hl: ["vec![first as i32, last as i32]"], say: `Grupa je od ${a} do ${b}, uz ${c} ${plural(c, "čitanje", "čitanja", "čitanja")}. Polovljenja je bilo malo, a ostalo je hodanje. Ono raste zajedno sa dužinom grupe.` });
      return f;
    },
    draw(f) {
      const n = f.nums.length, m = [...counter(f.c, f.target), ...row(f.nums, (i) => (f.a != null && i >= f.a && i <= f.b ? "found" : i === f.look ? "compare" : i === f.m ? (f.ok ? "found" : "compare") : f.lo != null ? (i >= f.lo && i < f.hi ? "active" : "dim") : "dim"))];
      if (f.m != null) m.push(above("sredina", f.m, n));
      if (f.a != null) m.push(...pair("first", f.a, "last", f.b, n));
      return [...m, ...formula(f.done ? answerText(f.answer) : f.text)];
    },
    article: [
      ["Ideja", "<p>Jednaki brojevi stoje zajedno. Kad se nađe jedan, ivice grupe ne mogu da budu daleko. Bar tako izgleda na prvi pogled.</p>"],
      ["Zašto je ovo zamka", `
        <p>Reč „binarna“ na početku rešenja navodi na zaključak da je sve O(log n). Ali posle nje dolaze dve obične petlje. Ako se u nizu od 100.000 brojeva ista vrednost ponavlja 100.000 puta, polovljenje napravi 17 koraka, a petlje još 100.000.</p>
        <p>Složenost je O(log n + g), gde je g dužina grupe. Pošto g može da bude n, najgori slučaj je <b>O(n)</b>. Rešenje zato ne ispunjava ono što zadatak traži.</p>`],
      ["Kada je dobro", `
        <p>Ako se zna da su grupe kratke, recimo najviše pet jednakih, hodanje je nekoliko koraka kroz memoriju koja je već u kešu. Na kartici poređenja se vidi koliko je tada brzo.</p>
        <p>To je dobar primer razlike između složenosti i brzine. Složenost govori šta se dešava u najgorem slučaju, a ne koliko traje uobičajen.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled uslova.</b> Prvo <code>first &gt; 0</code>, pa tek onda čitanje <code>nums[first - 1]</code>. Operator <code>&amp;&amp;</code> desnu stranu ne računa ako je leva netačna.</li>
        <li><b><code>last + 1 &lt; nums.len()</code>, a ne <code>last &lt; nums.len() - 1</code>.</b> Za prazan niz bi oduzimanje pošlo ispod nule. Ovde se do tog reda sa praznim nizom ne stiže, ali je prvi oblik bezbedan uvek.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>let Ok(found) = … else { … }</code> izdvaja vrednost iz uspešnog ishoda, a u suprotnom mora da izađe iz funkcije. Glavni tok posle toga ostaje bez dodatnog uvlačenja. Šta tačno vraća <code>binary_search</code> piše na <a href="../../concepts/binary-search.html">njegovoj stranici</a>.</p>`],
    ],
  };

  // Čitanje za proveru da li broj uopšte postoji; isto u poslednja dva rešenja.
  const FIRST = "let first = nums.partition_point(|&x| x < target);", CHECK = "if nums.get(first) != Some(&target) {", NONE = "return vec![-1, -1];";
  function findFirst(nums, target, st, snap) {
    const n = nums.length;
    if (!n) return 0;
    let k = 0;
    return boundary(0, n, (i) => nums[i] < target, ({ lo, hi, m, yes, last }) => {
      st.c++;
      snap({ lo, hi, m, text: `${nums[m]} < ${target} ?  ${yes ? "da" : "ne"}`, hl: [FIRST], say: `${k++ ? "" : `Pitanje nije „gde je ${target}“, nego „<b>koliko je brojeva manje od ${target}</b>“. `}${last ? "Ostalo je jedno mesto" : "Na sredini"}${last ? `, a na njemu je ${nums[m]}` : ` je ${nums[m]}`}. ${yes ? "Manji je, pa je granica desno od njega." : nums[m] === target ? "Nije manji, nego jednak. Pretraga tu ne staje, jer levo možda ima još jednakih." : "Nije manji, pa je granica tu ili levo."}` });
    });
  }

  // ---------- 3. skokovi ----------
  const gallop = {
    id: "skokovi", tab: "4. Skokovi", name: "Skokovi", file: "gallop", title: "Početak polovljenjem, kraj skokovima", height: 320, best: true, technique: ["Binary search", "Doubling"],
    time: "O(log n)", space: "O(1)",
    lead: "Početak grupe se nađe polovljenjem. Od njega se skače za 1, 2, 4, 8, i tako dok je broj isti. Kraj je između poslednja dva skoka.",
    pro: "Broj koraka za kraj zavisi od dužine grupe, a ne od dužine ostatka niza", con: "Više koda i tri granice koje moraju tačno da se uklope",
    why: [["Zašto je izabrano", "Najbolja složenost, a kraj kratke grupe se nađe u nekoliko koraka, ma koliko niz bio dug."], ["Zamka", "Poslednji skok može da izađe iz niza."]],
    frames({ nums, target }) {
      const n = nums.length, f = [], st = { c: 0 };
      const snap = (o) => f.push({ nums, target, c: st.c, ...o });
      const first = findFirst(nums, target, st, snap);
      if (first < n) st.c++;
      if (nums[first] !== target) { snap({ done: true, answer: [-1, -1], hl: [CHECK, NONE], say: !n ? "Niz je prazan, pa je granica 0. Na tom mestu nema ničega: <code>get</code> vraća <code>None</code>, i program se ne prekida." : first < n ? `Manjih brojeva ima ${first}, pa bi grupa morala da počne na mestu ${first}. Tamo je ${nums[first]}, dakle grupe nema.` : `Svih ${n} brojeva je manje od ${target}, pa je granica iza niza. ${code("get")} tada vraća ${code("None")}.` }); return f; }
      snap({ a: first, known: 1, hl: [CHECK], say: `Manjih brojeva ima ${first}, pa grupa počinje na mestu ${first}. Tamo zaista stoji ${target}. Sada treba naći kraj.` });
      const len = n - first;
      let step = 1;
      while (step < len) {
        st.c++;
        const same = nums[first + step] === target;
        snap({ a: first, known: same ? step + 1 : (step >> 1) + 1, jump: step, jumps: 1, ok: same, text: `skok za ${step}: ${nums[first + step]} ${same ? "=" : "≠"} ${target}`, hl: ["while step < rest.len() && rest[step] == target {"], say: same ? `Skok za ${step} od početka grupe. Broj je isti, pa je isto i sve između: niz je sortiran, i tu ne može da bude ničeg drugog. Sledeći skok je dvostruko duži.` : `Skok za ${step} je otišao predaleko, na ${nums[first + step]}. Kraj grupe je pre tog mesta.` });
        if (!same) break;
        step *= 2;
      }
      const from = step >> 1, to = Math.min(step, len);
      if (step >= len) snap({ a: first, known: from + 1, hl: ["let to = step.min(rest.len());"], say: `Skok za ${step} bi izašao iz niza, pa se ne čita. Kraj opsega je tada kraj niza.` });
      let k = 0;
      const end = boundary(first + from, to - from, (i) => nums[i] === target, ({ lo, hi, m, yes }) => {
        st.c++;
        snap({ a: first, lo, hi, m, text: `${nums[m]} = ${target} ?  ${yes ? "da" : "ne"}`, hl: ["let count = from + rest[from..to].partition_point(|&x| x == target);"], say: `${k++ ? "" : `Između poslednjeg dobrog i prvog lošeg skoka ${to - from === 1 ? "je 1 mesto" : `su ${places(to - from)}`}, i tu se polovi. `}Na mestu ${m} je ${nums[m]}${yes ? ", još uvek u grupi." : ", dakle izvan grupe."}` });
      });
      snap({ a: first, b: end - 1, done: true, answer: [first, end - 1], hl: ["vec![first as i32, (first + count - 1) as i32]"], say: `U grupi ${end - first === 1 ? "je 1 broj" : `ima ${numbers(end - first)}`}, pa je poslednji na mestu ${first} + ${end - first} − 1 = ${end - 1}. Ukupno ${st.c} ${plural(st.c, "čitanje", "čitanja", "čitanja")}.` });
      return f;
    },
    draw(f) {
      const n = f.nums.length, m = [...counter(f.c, f.target), ...row(f.nums, (i) => {
        if (f.done) return inAnswer(f.answer, i) ? "found" : "seen";
        if (f.jump != null && i === f.a + f.jump) return f.ok ? "found" : "compare";
        if (i === f.m) return "compare";
        if (f.lo != null && i >= f.lo && i < f.hi) return "active";
        if (f.a != null && (i === f.a || (f.known && i > f.a && i < f.a + f.known) || (f.lo != null && i > f.a && i < f.lo))) return "found";
        return f.known ? (i > f.a ? "idle" : "dim") : "dim";
      })];
      if (f.jump != null) m.push(mark.arc("skok", mid(f.a, n), mid(f.a + f.jump, n), Y - 6, { lift: 26 + 4 * f.jump, state: f.ok ? "found" : "compare" }));
      if (f.m != null) m.push(above("sredina", f.m, n));
      if (f.a != null) m.push(...pair("first", f.a, "last", f.b, n));
      return [...m, ...formula(f.done ? answerText(f.answer) : f.text)];
    },
    article: [
      ["Ideja", `
        <p>Drugo rešenje je do kraja grupe hodalo po jedan korak, a treće je kraj tražilo u celom ostatku niza. Ovo kreće od početka grupe i skače sve dalje: 1, 2, 4, 8. Kad skok promaši, kraj je između poslednja dva mesta, i tu se polovi.</p>
        <pre>grupa od 13 brojeva, mesta se broje od njenog početka
skok 1, 2, 4, 8  ->  isti broj
skok 16          ->  drugi broj
kraj je između 8 i 16, dakle najviše 4 koraka polovljenja</pre>`],
      ["Zašto je tačno", `
        <p>Niz je sortiran, pa ako su na dva mesta isti brojevi, isti su i svi između njih. Zato jedan uspešan skok potvrđuje sve što je preskočio.</p>
        <p>Posle petlje se zna da je na razdaljini <code>step / 2</code> broj iz grupe, a na razdaljini <code>step</code> više nije, ili tamo niz ne postoji. Kraj je u tom opsegu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n).</b> Početak traži O(log n). Za kraj treba O(log g) skokova i isto toliko polovljenja, gde je g dužina grupe.</p>
        <p>Dve granice za kraj troše O(log n) bez obzira na grupu. Na papiru je ovo bolje kad je g malo. Ukupna složenost je ipak ista, jer se početak u oba rešenja traži jednako.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Zamke", `
        <ul><li><b>Skok van niza.</b> Uslov <code>step &lt; rest.len()</code> mora da stoji pre čitanja.</li>
        <li><b>Kraj opsega.</b> Kad petlja stane zato što je niz prekratak, <code>step</code> je veći od dužine ostatka, pa se skraćuje sa <code>min</code>.</li>
        <li><b>Grupa od jednog broja.</b> Već prvi skok promaši. Tada je <code>step / 2</code> nula, i opseg ima samo početak grupe, što je ispravno.</li></ul>`],
      ["Gde se još koristi", `
        <p>Ovo je <a href="../../concepts/udvostrucavanje.html">udvostručavanje</a>. Najkorisnije je kad se <b>ne zna koliko je niz dugačak</b>, na primer kad podaci stižu redom, ili kad se očekuje da je odgovor blizu početka.</p>`],
    ],
  };

  // ---------- 4. dve granice ----------
  const two = {
    id: "dve_granice", tab: "3. Dve granice", name: "Dve granice", file: "two_boundaries", title: "Gde prestaju manji, a gde počinju veći", height: 320,
    time: "O(log n)", space: "O(1)",
    lead: "Dva puta se postavlja slično pitanje: koliko je brojeva <b>manje</b> od traženog, i koliko ih od tog mesta nije <b>veće</b>. Odgovori su ivice grupe.",
    pro: "Uvek O(log n), bez obzira na dužinu grupe, i najkraći kod", con: "Drugo polovljenje ide kroz ceo ostatak niza i kad je grupa kratka",
    why: [["Prednost", "Najbolja složenost i najjednostavnije granice. Ako pišeš napamet, uzmi ovo."], ["Ključ", "Razlika između &lt; i &lt;= pomera granicu sa početka grupe na njen kraj."]],
    frames({ nums, target }) {
      const n = nums.length, f = [], st = { c: 0 };
      const snap = (o) => f.push({ nums, target, c: st.c, ...o });
      const first = findFirst(nums, target, st, snap);
      if (first < n) st.c++;
      if (nums[first] !== target) { snap({ done: true, answer: [-1, -1], hl: [CHECK, NONE], say: !n ? "Niz je prazan, pa je granica 0. Na tom mestu nema ničega: <code>get</code> vraća <code>None</code>, i program se ne prekida." : first < n ? `Manjih brojeva ima ${first}, pa bi grupa morala da počne na mestu ${first}. Tamo je ${nums[first]}, dakle grupe nema. Druga pretraga nije ni potrebna.` : `Svih ${n} brojeva je manje od ${target}, pa je granica iza niza. ${code("get")} tada vraća ${code("None")}, umesto da prekine program.` }); return f; }
      snap({ a: first, hl: [CHECK], say: `Manjih brojeva ima ${first}. Mesta se broje od nule, pa je to istovremeno i mesto prvog koji nije manji. Na njemu je ${target}, dakle grupa počinje na ${first}.` });
      let k = 0;
      const end = boundary(first, n - first, (i) => nums[i] <= target, ({ lo, hi, m, yes, last }) => {
        st.c++;
        snap({ a: first, lo, hi, m, text: `${nums[m]} ≤ ${target} ?  ${yes ? "da" : "ne"}`, hl: ["let count = nums[first..].partition_point(|&x| x <= target);"], say: `${k++ ? "" : `Drugo pitanje: <b>koliko ih od mesta ${first} nije veće od ${target}</b>? Sve levo je već poznato, pa se tamo ne gleda. `}${last ? `Ostalo je mesto ${m}, sa brojem ${nums[m]}` : `Na sredini je ${nums[m]}`}. ${yes ? "Nije veći, pa je kraj grupe tu ili desno." : "Veći je, pa je kraj grupe levo od njega."}` });
      });
      const count = end - first;
      snap({ a: first, b: end - 1, done: true, answer: [first, end - 1], hl: ["vec![first as i32, (first + count - 1) as i32]"], say: `U grupi ${count === 1 ? "je 1 broj" : `ima ${numbers(count)}`}. Prvi je na mestu ${first}, pa je poslednji na ${first} + ${count} − 1 = ${end - 1}. Ukupno ${st.c} ${plural(st.c, "čitanje", "čitanja", "čitanja")}. Članovi grupe se ne obilaze jedan po jedan.` });
      return f;
    },
    draw: gallop.draw,
    article: [
      ["Ideja", `
        <p>Ivice grupe su mesta na kojima se menja odgovor na pitanje. Levo od grupe su manji brojevi, desno veći:</p>
        <pre>niz, traži se 8:     5    7    7    8    8    10
manji od 8?          da   da   da   ne   ne   ne     ->  3 puta „da“
najviše 8?           da   da   da   da   da   ne     ->  5 puta „da“</pre>
        <p>Prvi red prelazi sa „da“ na „ne“ na početku grupe, a drugi odmah iza nje. Obe granice se nalaze polovljenjem. Poslednje mesto u grupi je 5 − 1 = 4.</p>`],
      ["Zašto ne staje na pogotku", `
        <p>Kad je u sredini baš traženi broj, obična pretraga kaže „našao sam“. Ovde to nije odgovor, jer levo možda ima još istih. Zato pitanje i ne pominje jednakost: postoje samo „da“ i „ne“, i pretraga se uvek nastavlja do same granice.</p>`],
      ["Provera da broj postoji", `
        <p>Granica postoji uvek, i kad broja nema: tada je to mesto na kom bi stajao. Na njemu je veći broj, ili se tu niz završava.</p>
        <p><code>nums.get(first)</code> pokriva oba slučaja. Vraća <code>Some</code> sa brojem, ili <code>None</code> ako je mesto van niza. Poređenje sa <code>Some(&amp;target)</code> je zato jedna provera umesto dve, i radi i za prazan niz.</p>`],
      ["Zašto ne target + 1", `
        <p>Česta varijanta kraj grupe traži kao početak sledeće: koliko je brojeva manje od <code>target + 1</code>. Za cele brojeve je to isto, i na ovom zadatku radi. Ali za <code>i32::MAX</code> sabiranje prekorači opseg, a za decimalne brojeve ideja ne važi uopšte. Znak <code>&lt;=</code> radi uvek.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n).</b> Za 100.000 brojeva svaka pretraga pogleda najviše 18 mesta. I kad je svih 100.000 brojeva isto, to je oko 36 čitanja umesto 100.000.</p>
        <p><b>Memorija, O(1).</b> Vektor sa dva broja je sam odgovor.</p>`],
      ["Detalji u Rustu", `
        <p><a href="../../concepts/partition-point.html">partition_point</a> prima uslov i vraća broj elemenata za koje važi. <code>nums[first..]</code> je isečak od početka grupe do kraja niza. Mesta se u njemu broje iz početka, pa je rezultat druge pretrage <b>broj članova</b> grupe, a ne mesto u celom nizu.</p>`],
    ],
  };

  LC.start({
    number: 34, title: "Find First and Last Position of Element in Sorted Array", difficulty: "Srednje", url: "https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/",
    meta: {
      date: "2026-12-13",
      card: "opseg-u-uredjenom",
      summary: "Nađi prvo i poslednje mesto broja u sortiranom nizu sa ponavljanjima.",
      topics: ["Array"],
      techniques: ["Binary search", "Brute force", "Doubling"],
      structures: ["Vec"],
      rust: ["binary_search", "partition_point", "Slice", "enumerate", "let else"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 26 }, { id: "target", label: "target", size: 5 }],
      presets: [
        { label: "Grupa od pet", values: { nums: "2, 5, 8, 8, 8, 8, 8, 9, 12", target: "8" } },
        { label: "LeetCode 1", values: { nums: "5, 7, 7, 8, 8, 10", target: "8" } },
        { label: "LeetCode 2: nema ga", values: { nums: "5, 7, 7, 8, 8, 10", target: "6" } },
        { label: "Sve isto", values: { nums: "4, 4, 4, 4, 4, 4, 4, 4", target: "4" } },
        { label: "Veći od svih", values: { nums: "1, 2, 2, 3", target: "9" } },
        { label: "Prazan niz", values: { nums: "", target: "0" } },
      ],
      parse(v) {
        const int = (t, name) => { if (!/^-?\d+$/.test(t)) throw new Error(`${name}: „${t}“ nije ceo broj.`); if (Math.abs(+t) > 999) throw new Error(`${name}: za prikaz treba broj između −999 i 999.`); return +t + 0; };
        const nums = v.nums.split(/[\s,;[\]]+/).filter(Boolean).map((t) => int(t, "nums"));
        if (nums.length > 9) throw new Error("nums: za prikaz treba najviše 9 brojeva.");
        if (nums.some((x, i) => i && x < nums[i - 1])) throw new Error("nums: niz mora da bude sortiran, od najmanjeg ka najvećem.");
        return { nums, target: int(v.target.trim(), "target") };
      },
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n), range = 1 + r(8);
        return { nums: Array.from({ length: r(10) }, () => r(range) - 2).sort((a, b) => a - b), target: r(range + 2) - 3 };
      },
      valid: ({ nums, target }, ans) => ans.length === 2 && solve(nums, target).every((x, i) => x === ans[i]),
    },
    scenes: [task, linear, expand, two, gallop],
    compare: {
      nLabel: "broj elemenata",
      layouts: [["short", "grupe do pet"], ["long", "grupa od pola niza"], ["miss", "broja nema"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija svoj niz i svoj traženi broj, inače bi procesor grananja naučio napamet. Pravljenje i oslobađanje ulaznog niza se ne mere. Zauzimanje vektora sa odgovorom se meri, i isto je za sva rešenja.",
      verdictTitle: "Izabrano: skokovi",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const L = at("long", 100000), s = at("short", 1000), big = at("short", 100000);
        const pct = (a, b) => num(Math.round(Math.abs(a / b - 1) * 100));
        const rel = (a, b) => (Math.abs(a / b - 1) < 0.03 ? "praktično jednako brzi kao" : a < b ? `${pct(a, b)} % brži nego` : `${pct(a, b)} % sporiji nego`);
        const t = at("short", 10);
        return `<p>Najbolja složenost, i najmanje posla kad je grupa kratka. Za 100.000 brojeva i grupe do pet traje ${round(big.gallop)} ns, a dve granice ${round(big.two_boundaries)} ns. Kad je grupa duga pola niza, skokovi su ${rel(L.gallop, L.two_boundaries)} dve granice, pa se ni tada ne gubi.</p>
        <ul><li><b>Zašto ne redom:</b> O(n), a zadatak traži O(log n). Za 100.000 brojeva traje ${round(L.linear_scan / 1000)} µs.</li>
        <li><b>Zašto ne pogodi pa se širi:</b> kad je grupa duga, hoda kroz celu, pa je i ono O(n) u najgorem slučaju. Na grupi od pola niza, za 100.000 brojeva, sporije je ${round(L.expand / L.gallop)} puta.</li>
        <li><b>Zašto ne dve granice:</b> ista složenost i kraći kod, ali drugo polovljenje uvek ide kroz ceo ostatak niza. Na kratkim grupama su zato sporije ${pct(s.two_boundaries, s.gallop)} % za 1.000 brojeva i ${pct(big.two_boundaries, big.gallop)} % za 100.000. Na razgovoru za posao bi ipak bile prvi izbor, jer se teže pogreše.</li>
        <li><b>Gde izabrano gubi:</b> na nizu od desetak brojeva. Tada traje ${round(t.gallop)} ns, dve granice ${round(t.two_boundaries)} ns, a prolaz redom ${round(t.linear_scan)} ns.</li></ul>`;
      },
      article: [
        ["Kako čitati ova četiri rešenja", `
          <p>Prvo ne koristi da je niz sortiran. Ostala tri koriste, ali različito traže ivice grupe: korak po korak, skokovima koji se udvostručuju, ili polovljenjem.</p>
          <p>To su tri opšta načina da se stigne do nečega što je negde ispred. Hodanje je najbolje kad je blizu, polovljenje kad se ne zna ništa, a skokovi su između.</p>`],
        ["Isti kod, dva različita grafikona", `
          <p>Prebacuj raspored između „grupe do pet“ i „grupa od pola niza“. Linija rešenja „pogodi pa se širi“ u prvom ide zajedno sa najbržima, a u drugom raste kao i prolaz redom. Kod je isti, samo su podaci drugačiji.</p>
          <p>Zato nije dovoljno isprobati rešenje na jednoj vrsti ulaza. Da su merene samo kratke grupe, zaključak bi bio pogrešan.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Opšti slučaj:</b> dve granice, jer su dva poziva iz biblioteke i nema šta da se pogreši.</li>
          <li><b>Dug niz, kratke grupe, a brzina je bitna:</b> skokovi.</li>
          <li><b>Treba ti sam deo niza, a ne mesta:</b> <code>&amp;nums[first..first + count]</code> su svi jednaki brojevi, bez kopiranja.</li>
          <li><b>Treba ti samo koliko ih ima:</b> razlika dve granice je odgovor, i za broj kog nema ispadne nula, bez posebne provere.</li>
          <li><b>Mnogo pitanja po istom nizu:</b> tada se isplati jednom proći i za svaku vrednost zapamtiti početak i kraj.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Ručno napisane dve pretrage.</b> To je najčešći oblik ovog rešenja, sa petljom i zastavicom „traži levu“ ili „traži desnu“ ivicu. Isti postupak kao dve granice, samo duži.</li>
          <li><b>Jedna pretraga koja se deli na dve.</b> Polovi se dok se ne naiđe na pogodak, pa se odatle leva i desna ivica traže odvojeno. Ušteda je mala, jer se na početku i kod dve granice odbacuju isti delovi.</li>
          <li><b>Pretraga za <code>target</code> i za <code>target + 1</code>.</b> Objašnjena je uz <a href="#dve_granice">dve granice</a>, zajedno sa razlogom zašto je <code>&lt;=</code> bolje.</li>
          <li><b>Podeli pa vladaj.</b> Odgovor leve i desne polovine se spaja. Polovina čiji su krajevi jednaki se ne deli dalje, pa je i to O(log n), ali sa više koda i rekurzijom.</li></ul>`],
      ],
    },
  });
})();
