// Find Minimum in Rotated Sorted Array: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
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
  const smallest = (nums) => Math.min(...nums);

  // ---------- zajedničko crtanje ----------
  const header = (c, right = "") => [mark.text("count", 24, 32, c == null ? "" : `pogledano mesta: ${c}`, { cls: "label", size: 15 }), mark.text("target", W - 24, 32, right, { anchor: "end", cls: "strong", size: 18 })];
  const row = (a, y, state) => a.map((v, i) => mark.cell("p" + i, left(i, a.length), y, S, S, v, { sub: i, size: 22, state: state(i) }));
  const note = (y, text) => (text ? [mark.text("note", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const above = (key, i, n, text = key) => mark.pointer(key, mid(i, n), Y - 8, text, { state: "active", down: true });
  const below = (key, i, n, y = Y + 86, text = key) => mark.pointer(key, mid(i, n), y, text, { state: "active" });
  const cutMark = (k, n) => mark.pointer("cut", left(k, n) - GAP / 2, Y - 8, "prekid", { state: "compare", down: true });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 270,
    lead: "Rastući niz <b>različitih</b> brojeva je presečen na jednom mestu i delovi su zamenili mesta. Nađi najmanji broj, u vremenu O(log n).",
    frames({ nums }) {
      const n = nums.length, k = breakAt(nums), f = [], low = smallest(nums);
      f.push({ say: `Niz ima ${numbers(n)}. Nekada je bio rastući, pa je zarotiran: nekoliko brojeva sa početka je premešteno na kraj, istim redom. Ne zna se koliko.` });
      f.push({ cut: k, say: k < 0 ? "Ovde prekida nema: niz je ostao rastući. I to je dozvoljeno, jer rotacija može da bude za ceo niz, pa se sve vrati na staro." : `Prekid je između ${nums[k - 1]} i ${nums[k]}. Levo i desno od njega niz raste, a samo na tom mestu opada.` });
      f.push({ cut: k, hit: low, answer: low, say: `Najmanji broj stoji ${k < 0 ? "na početku, jer prekida nema" : "odmah iza prekida, jer tu počinje deo koji je nekada bio početak"}. Odgovor je ${code(low)}. Pitanje je kako ga naći bez gledanja svih brojeva.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [...header(null), ...row(nums, Y, (i) => (f.hit != null ? (nums[i] === f.hit ? "found" : "idle") : "idle"))];
      if (f.cut > 0) m.push(cutMark(f.cut, n));
      return [...m, ...note(244, f.hit != null ? `najmanji: ${f.hit}` : "")];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Uređen niz je „pomeren u krug“: ono što je bilo na početku sada je na kraju. Traži se najmanji broj, a to je isto što i pitanje gde je bio početak pre rotacije.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>nums = [3, 4, 5, 1, 2]           ->  1
nums = [4, 5, 6, 7, 0, 1, 2]     ->  0
nums = [11, 13, 15, 17]          ->  11  (rotiran za ceo niz)</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li>niz ima između 1 i 5.000 brojeva;</li>
        <li>brojevi su između −5.000 i 5.000, i <b>svi su različiti</b>;</li>
        <li>niz je zaista zarotiran rastući niz, rotiran od 1 do n puta;</li>
        <li>traži se rešenje u vremenu O(log n).</li></ul>`],
      ["Na čemu sve počiva", `
        <p>Svaki broj ispred prekida je veći od svakog broja iza njega. Zato važi:</p>
        <ul><li>broj veći ili jednak prvom je <b>ispred</b> prekida, a manji od prvog je <b>iza</b>;</li>
        <li>broj veći od poslednjeg je ispred prekida, a manji ili jednak poslednjem je iza.</li></ul>
        <p>Odgovor „ispred ili iza“ se menja samo jednom, na prekidu. Takvo pitanje polovljenje nalazi u log n koraka, iako niz nije uređen. Više o tom obliku je na stranici ${concept("rotiran-niz", "Rotiran niz")}.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Niz koji nije rotiran.</b> Prekida nema, pa najmanji nije „iza prekida“, nego na početku.</li>
        <li><b>Poređenje sredine sa prvim, pa pomeranje kao kod poređenja sa poslednjim.</b> Dva pravila liče, ali imaju suprotan smer i drugačiji kraj.</li>
        <li><b>Niz od jednog ili dva broja.</b> Na njima se najbrže vidi pogrešna granica petlje.</li></ul>`],
      ["Četiri načina", `
        <ol><li>redom: pogledaj sve, O(n);</li>
        <li>polovine: uređen deo odmah daje svoj najmanji, ostali se dele;</li>
        <li>poslednji: polovljenje uz poređenje sredine sa krajem dela;</li>
        <li>granica: polovljenje iz biblioteke, uz poređenje sa prvim.</li></ol>`],
    ],
  };

  // ---------- 1. redom ----------
  const linear = {
    id: "redom", tab: "1. Redom", name: "Redom", file: "linear_scan", title: "Pogledaj sve brojeve redom", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Ide se od prvog do poslednjeg i pamti se najmanji. Uređenost se ne koristi.",
    pro: "Jedan red koda; na kratkim nizovima najbrže", con: "O(n), a zadatak traži O(log n)",
    why: [["Prednost", "Ne može da pogreši, i radi za bilo kakav niz."], ["Mana", "Na 5.000 brojeva pogleda svih 5.000, a dovoljno bi bilo 13."]],
    frames({ nums }) {
      const HL = "nums.into_iter().min().unwrap()", n = nums.length, f = [];
      let best = nums[0], at = 0;
      f.push({ at: 0, best, bestAt: 0, c: 1, hl: [HL], say: `Prvi broj je ${nums[0]}. To je za sada najmanji. Metoda ${code("min")} prolazi kroz ceo niz i poredi.` });
      for (let i = 1; i < n; i++) {
        const up = nums[i] < best; if (up) { best = nums[i]; at = i; }
        f.push({ at: i, best, bestAt: at, c: i + 1, up, hl: [HL], say: up ? `${nums[i]} je manje od dosadašnjeg najmanjeg, pa je sada on najmanji.${i === breakAt(nums) ? " Ovo je baš mesto prekida, ali petlja to ne zna, pa gleda dalje." : ""}` : `${nums[i]} nije manje od ${best}.` });
      }
      f.push({ at: null, best, bestAt: at, c: n, done: true, answer: best, hl: [HL], say: `Pogledani su svi brojevi, njih ${n}. Najmanji je ${code(best)}. Niz je prazan samo ako zadatak ne važi, pa ${code("unwrap")} ovde ne može da padne.` });
      return f;
    },
    draw: (f, { nums }) => [...header(f.c, `najmanji: ${f.best}`), ...row(nums, Y, (i) => (i === f.bestAt ? (f.done || f.up ? "found" : "compare") : i === f.at ? "active" : f.at != null && i < f.at ? "dim" : f.done ? "dim" : "idle")), ...(f.at != null ? [below("i", f.at, nums.length)] : []), ...note(268, f.done ? `odgovor: ${f.best}` : "")],
    article: [
      ["Ideja", `
        <p>Najmanji broj niza se nalazi tako što se pogledaju svi. Nikakvo svojstvo niza nije potrebno, pa ovo radi i kad niz uopšte nije zarotiran uređen.</p>`],
      ["Zašto ne zadovoljava zadatak", `
        <p>Zadatak traži O(log n). Za 5.000 brojeva to je 13 pogledanih mesta, a ovde se pogleda svih 5.000. Ovo rešenje je ovde kao merilo: koliko se dobija kad se uređenost iskoristi.</p>`],
      ["Kako radi u praksi", `
        <p>Petlja nema grananje koje zavisi od podataka: <code>min</code> za brojeve se prevodi kao poređenje i izbor, više brojeva odjednom. Zato je na kratkim nizovima brža od polovljenja, koje posle svakog koraka skače na drugo mesto.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Tačno n − 1 poređenja.</p>
        <p><b>Dodatna memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <p><code>into_iter</code> troši vektor, pa <code>min</code> vraća sam broj, a ne referencu. <code>min</code> vraća <code>Option</code>, jer prazan niz nema najmanji. <code>unwrap</code> je ovde bezbedan, jer niz ima bar jedan broj.</p>`],
    ],
  };

  // ---------- 2. polovine ----------
  const CS = 42, RY = 52, DY = 58;
  const halves = {
    id: "polovine", tab: "2. Polovine", name: "Polovine", file: "halves", title: "Uređen deo odmah daje najmanji, ostali se dele", height: 380,
    time: "O(log n)", space: "O(log n)",
    lead: "Ako prvi broj dela nije veći od poslednjeg, deo je uređen i najmanji je prvi. Inače se deo podeli na dva, i manji od dva odgovora je odgovor.",
    pro: "Nema zaključivanja o smeru: pravilo je samo „uređeno reši, ostalo podeli“", con: "Rekurzija i dva poziva po nivou",
    why: [["Prednost", "Lako se proveri da je tačno."], ["Ključ", "Prekid je samo jedan, pa je posle podele bar jedna polovina uređena i reši se odmah."]],
    frames({ nums }) {
      const f = [], parts = [];
      let calls = 0;
      const snap = (o) => f.push({ parts: parts.map((p) => ({ ...p })), calls, ...o });
      const go = (a, z, d) => {
        const p = { d, a, z, s: "active" }, first = nums[a], last = nums[z - 1];
        parts.push(p); calls++;
        const what = z - a === 1 ? `Deo ima samo broj ${first}` : `Deo počinje sa ${first}, a završava se sa ${last}`;
        if (first <= last) {
          p.s = "seen"; p.hit = a;
          snap({ text: z - a === 1 ? `jedan broj: ${first}` : `${first} < ${last}: uređeno`, hl: ["if first <= last {"], say: `${what}. ${z - a === 1 ? "Jedan broj je sam svoj najmanji." : `Poslednji je veći, pa prekida ovde nema: deo je rastući, i najmanji je prvi, ${first}.`}` });
          return first;
        }
        const m = a + ((z - a) >> 1);
        snap({ text: `${first} > ${last}: ima prekid`, hl: ["let (left, right) = part.split_at(part.len() / 2);"], say: `${what}. Prvi je veći od poslednjeg, pa je prekid negde unutra. Deo se deli na mestu ${m}.${d ? "" : " Bar jedna polovina neće imati prekid."}` });
        p.s = "dim";
        const l = go(a, m, d + 1), r = go(m, z, d + 1), v = Math.min(l, r);
        p.s = "seen"; p.hit = nums.indexOf(v);
        snap({ text: `min(${l}, ${r}) = ${v}`, hl: ["smallest(left).min(smallest(right))"], say: `Leva polovina je vratila ${l}, desna ${r}. Manji od ta dva je najmanji u celom delu.` });
        return v;
      };
      const ans = go(0, nums.length, 0);
      snap({ text: `odgovor: ${ans}`, answer: ans, done: true, hl: ["smallest(&nums)"], say: `Najmanji broj je ${code(ans)}. Poziva je bilo ${calls}: na svakom nivou se jedna polovina reši odmah, a deli se samo ona sa prekidom.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, x = (i) => (W - n * 52 + 10) / 2 + i * 52, m = [mark.text("count", 24, 32, `poziva: ${f.calls}`, { cls: "label", size: 15 })];
      for (const p of f.parts) for (let i = p.a; i < p.z; i++) m.push(mark.cell(`d${p.d}_${i}`, x(i), RY + p.d * DY, CS, CS, nums[i], { size: 18, state: p.hit != null ? (i === p.hit ? "found" : "seen") : p.s }));
      return [...m, ...note(362, f.text)];
    },
    article: [
      ["Ideja", `
        <p>${concept("podeli-pa-vladaj", "Podeli pa vladaj")}: deo koji ume da se reši odmah, reši se, a ostali se dele. Odmah se rešava uređen deo, jer je u njemu najmanji prvi broj. Uređenost se prepoznaje poređenjem prvog i poslednjeg.</p>`],
      ["Zašto je to dovoljno", `
        <p>Kad bi u delu postojao prekid, poslednji broj bi bio iza njega, a prvi ispred, pa bi poslednji bio manji. Dakle, ako prvi nije veći od poslednjeg, prekida nema. Kod brojeva koji se ne ponavljaju važi i obrnuto.</p>
        <p>Prekid je u celom nizu najviše jedan. Kad se deo sa prekidom podeli, prekid ode u jednu polovinu, a druga je uređena i reši se jednim poređenjem.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n).</b> Na svakom nivou dva poziva: jedan se završi odmah, drugi deli dalje. Za 5.000 brojeva je to oko 13 nivoa i 26 poziva.</p>
        <p><b>Memorija, O(log n)</b>, za pozive koji čekaju.</p>`],
      ["Šta ovde ne radi", `
        <p>Uslov <code>first &lt;= last</code> je tačan samo kad su brojevi različiti. U zadatku sa ponavljanjima, <a href="../leetcode_0154_find_min_rotated_2/index.html#polovine">Find Minimum in Rotated Sorted Array II</a>, deo <code>[1, 0, 1]</code> ima isti prvi i poslednji broj, a ipak ima prekid. Tamo mora <code>&lt;</code>, i deli se i kad su isti.</p>`],
      ["Detalji u Rustu", `
        <p>Pomoćna funkcija je unutar glavne, pa se rešenje može nalepiti na sajt bez izmena. Delovi su ${concept("isecak", "isečci")}, a ${concept("split-at", "split_at")} ih deli bez kopiranja. Deo nikad nije prazan: polovina dela od dva broja ima jedan broj.</p>`],
    ],
  };

  // ---------- 3. poslednji ----------
  const last = {
    id: "poslednji", tab: "3. Poređenje sa poslednjim", name: "Poređenje sa poslednjim", file: "compare_last", title: "Sredina veća od kraja znači da je prekid desno", height: 310,
    time: "O(log n)", space: "O(1)",
    lead: "Ako je sredina veća od poslednjeg broja dela, prekid je desno od nje, i najmanji je tamo. Inače je od sredine do kraja sve rastuće, pa najmanji nije desno od sredine.",
    pro: "Najpoznatije rešenje, bez posebnog slučaja za niz koji nije rotiran", con: "Ručna petlja, u kojoj se lako pogreši za jedan",
    why: [["Prednost", "Sredina se poredi sa krajem samog dela, pa se ništa ne pamti sa strane."], ["Zamka", "Kad sredina ostaje u delu, petlja mora da ide dok je low < high, ne low <= high."]],
    frames({ nums }) {
      const n = nums.length, f = [];
      let low = 0, high = n - 1, c = 0;
      f.push({ low, high, c, hl: ["let (mut low, mut high) = (0, nums.len() - 1);"], say: "Najmanji broj je negde između low i high, sa oba kraja. Na početku je to ceo niz." });
      while (low < high) {
        const m = low + ((high - low) >> 1), v = nums[m], z = nums[high];
        c += 2;
        if (v > z) {
          f.push({ low, high, m, c, text: `${v} > ${z}`, drop: [low, m], hl: ["if nums[middle] > nums[high] {", "low = middle + 1;"], say: `Sredina je ${v}, a kraj dela ${z}. Sredina je veća, pa od nje do kraja niz negde opada: tamo je prekid. Sredina i sve levo od nje su ispred prekida i otpadaju.` });
          low = m + 1;
        } else {
          f.push({ low, high, m, c, text: `${v} < ${z}`, drop: [m + 1, high], hl: ["high = middle;"], say: `Sredina je ${v}, a kraj dela ${z}. Sredina je manja, pa od nje do kraja niz raste, i ona je tu najmanja. Sve desno od nje otpada, a ona ostaje.` });
          high = m;
        }
      }
      f.push({ low, high, c, done: true, answer: nums[low], text: `odgovor: ${nums[low]}`, hl: ["nums[low]"], say: `Ostalo je samo mesto ${low}. Najmanji broj je ${code(nums[low])}. Pogledano je ${c} mesta, od ${n}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, live = (i) => i >= f.low && i <= f.high;
      const m = [...header(f.c, f.done ? `najmanji: ${f.answer}` : ""), ...row(nums, Y, (i) => (f.done && i === f.low ? "found" : !live(i) ? "dim" : f.drop && i >= f.drop[0] && i <= f.drop[1] && i !== f.m ? "ghost" : i === f.m ? "active" : i === f.high && f.m != null ? "compare" : "idle"))];
      if (!f.done) m.push(...(f.low === f.high ? [below("low", f.low, n, Y + 86, "low, high")] : [below("low", f.low, n), below("high", f.high, n)]));
      if (f.m != null) m.push(above("middle", f.m, n));
      return [...m, ...note(288, f.text)];
    },
    article: [
      ["Ideja", `
        <p>${concept("binarna-pretraga", "Binarna pretraga")} ne traži zadatu vrednost, nego mesto gde se odgovor na pitanje menja. Pitanje je „da li je broj veći od poslednjeg?“. Ispred prekida jeste, iza nije. Najmanji je prvi za koji je odgovor „ne“.</p>`],
      ["Zašto se poredi sa krajem dela, a ne celog niza", `
        <p>Kraj dela je uvek iza prekida ili je deo bez prekida, jer se <code>high</code> pomera samo na mesto koje nije veće od kraja. Poređenje sa njim zato daje isti odgovor kao poređenje sa poslednjim brojem niza, a lakše je za proveru.</p>`],
      ["Zašto ne sa prvim", `
        <p>Poređenje sa prvim brojem dela ima nezgodu: ako deo nije rotiran, sredina je veća od prvog, a ipak je najmanji levo. Zato rešenje sa poređenjem sa prvim mora posebno da proveri da li je deo već uređen. Poređenje sa poslednjim tu nezgodu nema. Četvrto rešenje poredi sa prvim brojem <b>celog niza</b>, i za njega takva provera nije potrebna.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n).</b> Deo se svaki put skrati na pola. Za 5.000 brojeva je to 13 krugova, sa po dva čitanja.</p>
        <p><b>Dodatna memorija, O(1).</b></p>`],
      ["Zamke", `
        <ul><li><b>Granica petlje.</b> <code>high = middle</code> ne skraćuje deo od dva broja ako bi petlja išla do <code>low &lt;= high</code>, pa se vrti večno.</li>
        <li><b>Sredina.</b> <code>low + (high - low) / 2</code> se zaokružuje nadole, pa je sredina uvek manja od <code>high</code>. Da se zaokružuje nagore, <code>high = middle</code> ne bi ništa skratilo.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Indeksi su <code>usize</code>, pa <code>nums.len() - 1</code> za prazan niz pada. Zadatak garantuje bar jedan broj. Kod koji to ne zna bi počeo sa <code>let Some(..) = ... else</code>.</p>`],
    ],
  };

  // ---------- 4. granica ----------
  /** Redosled kojim partition_point iz biblioteke gleda mesta. `goRight(i)`: uslov važi na i. */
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
  const border = {
    id: "granica", tab: "4. Granica", name: "Granica", file: "first_break", best: true, technique: ["Binary search"], title: "Gde prestaju brojevi koji nisu manji od prvog", height: 330,
    time: "O(log n)", space: "O(1)",
    lead: "Ispred prekida nijedan broj nije manji od prvog, a iza su svi manji. Granicu nalazi <code>partition_point</code>. Na njoj je najmanji, a ako je granica iza kraja, najmanji je prvi.",
    pro: "Polovljenje iz biblioteke, bez grananja u petlji", con: "Treba se setiti da niz bez rotacije ima granicu iza kraja",
    why: [["Zašto je izabrano", "Ista složenost kao poređenje sa poslednjim, a u merenju brže od njega na svakoj merenoj dužini."], ["Ključ", "Pitanje „x ≥ prvi?“ ima odgovor „da“ pa „ne“, i menja se samo jednom."]],
    frames({ nums }) {
      const n = nums.length, first = nums[0], f = [];
      let c = 1;
      f.push({ c, at: 0, hl: ["let first = nums[0];"], say: `Prvi broj je ${first}. Svaki broj ispred prekida je bar toliki, a svaki iza prekida je manji. Ispod svakog broja piše odgovor na pitanje „da li je bar ${first}?“.` });
      const base = halve(n, (m) => nums[m] >= first, ({ base, size, m, right }) => {
        c++;
        f.push({ c, lo: base, hi: base + size, m, yes: true, text: `${nums[m]} ${right ? "≥" : "<"} ${first}`, hl: ["let pivot = nums.partition_point(|&x| x >= first);"], say: `Deo koji se još gleda je od ${base} do ${base + size - 1}. Na sredini, na mestu ${m}, je ${nums[m]}. ${right ? `To nije manje od ${first}, pa je granica na ${m} ili desno, i levo otpada.` : `To je manje od ${first}, pa je mesto ${m} već iza prekida. Sve desno od njega otpada.`}` });
      });
      c++;
      const pivot = base + (nums[base] >= first ? 1 : 0);
      f.push({ c, lo: base, hi: base + 1, m: base, yes: true, pivot, text: `granica: ${pivot}`, hl: ["let pivot = nums.partition_point(|&x| x >= first);"], say: `Ostalo je samo mesto ${base}, a tamo je ${nums[base]}. ${nums[base] >= first ? `Ono je bar ${first}, pa je granica odmah iza njega, na mestu ${pivot}.` : `Ono je manje od ${first}, pa je granica baš na njemu.`}` });
      const out = pivot < n ? nums[pivot] : first;
      f.push({ c, pivot, yes: true, done: true, answer: out, text: `odgovor: ${out}`, hl: ["nums.get(pivot).copied().unwrap_or(first)"], say: pivot < n ? `Na granici, na mestu ${pivot}, je ${nums[pivot]}: prvi broj iza prekida, dakle najmanji. Odgovor je ${code(out)}.` : `Granica je ${n}, iza kraja niza: svi brojevi su bar ${first}, pa prekida nema. ${code("get")} vraća ${code("None")}, i odgovor je prvi broj, ${code(first)}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, first = nums[0];
      const m = [...header(f.c, f.done ? `najmanji: ${f.answer}` : ""), ...row(nums, Y, (i) => (f.done ? (nums[i] === f.answer ? "found" : "dim") : f.lo != null && (i < f.lo || i >= f.hi) ? "dim" : i === f.m ? "active" : i === 0 && f.m == null ? "compare" : "idle"))];
      if (f.yes) for (let i = 0; i < n; i++) m.push(mark.text("k" + i, mid(i, n), Y + 106, nums[i] >= first ? "da" : "ne", { anchor: "middle", cls: "label", size: 15 }));
      if (f.m != null && !f.done) m.push(above("middle", f.m, n, "sredina"));
      if (f.pivot != null) m.push(mark.pointer("pivot", f.pivot < n ? mid(f.pivot, n) : left(n - 1, n) + S + GAP, Y + 120, "pivot", { state: "compare" }));
      return [...m, ...note(306, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Pitanje „da li je broj bar koliki prvi?“ ima odgovor „da“ za sve brojeve ispred prekida i „ne“ za sve iza njega. Niz je po tom pitanju podeljen na dva dela, i granicu između njih nalazi ${concept("partition-point", "partition_point")}. Na granici je prvi broj iza prekida, a to je najmanji.</p>`],
      ["Niz bez rotacije", `
        <p>Ako je niz ostao rastući, svi brojevi su bar koliki prvi, i granica je <code>n</code>, iza kraja. Tada je najmanji prvi broj. <code>get(pivot)</code> vraća <code>None</code> baš u tom slučaju, pa <code>unwrap_or(first)</code> pokriva oba slučaja bez posebnog <code>if</code>. Isto se može i sa ostatkom pri deljenju: <code>nums[pivot % n]</code>.</p>`],
      ["Zašto sa prvim brojem celog niza", `
        <p>Prvi broj se ne menja tokom pretrage. Zato ovde ne postoji nezgoda iz trećeg rešenja: nije važno da li je deo koji se gleda uređen, važno je samo da li je broj ispred ili iza prekida u celom nizu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n).</b> Za 5.000 brojeva 13 koraka polovljenja i jedno poređenje na kraju.</p>
        <p><b>Dodatna memorija, O(1).</b></p>`],
      ["Zašto je brže od ručne petlje", `
        <p>Petlja u biblioteci ne pita „levo ili desno?“ granom, nego izborom: novi početak je ili stari, ili sredina, a veličina se uvek smanji za istu količinu. Procesor zato nema šta da pogađa. Ručna petlja trećeg rešenja ima skok koji zavisi od podataka, i on se pogađa kao bacanje novčića. Više o tome je na stranici ${concept("pretraga-bez-grananja", "Pretraga bez grananja")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>partition_point</code> traži da uslov bude „da“ pa „ne“, bez mešanja. Ako nije tako, vraća neko mesto, ali ne nužno pravo.</li>
        <li><code>get</code> vraća <code>Option&lt;&amp;i32&gt;</code>, a <code>copied</code> ga pretvori u <code>Option&lt;i32&gt;</code>. Više je na stranici ${concept("get", "get")}.</li></ul>`],
    ],
  };

  LC.start({
    number: 153, title: "Find Minimum in Rotated Sorted Array", difficulty: "Srednje", url: "https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/",
    meta: {
      date: "2026-12-17",
      card: "opseg-u-uredjenom",
      summary: "Nađi najmanji broj u rastućem nizu različitih brojeva koji je zarotiran, u vremenu O(log n).",
      topics: ["Binary search", "Array", "Rotated array"],
      techniques: ["Binary search", "Divide and conquer", "Recursion"],
      structures: ["Vec"],
      rust: ["get", "Slice", "partition_point", "split_at"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 30 }],
      presets: [
        { label: "Prekid desno", values: { nums: "4, 5, 6, 7, 8, 9, 0, 1, 2" } },
        { label: "LeetCode 1", values: { nums: "3, 4, 5, 1, 2" } },
        { label: "LeetCode 2", values: { nums: "4, 5, 6, 7, 0, 1, 2" } },
        { label: "LeetCode 3: bez rotacije", values: { nums: "11, 13, 15, 17" } },
        { label: "Dva broja", values: { nums: "2, 1" } },
        { label: "Prekid odmah", values: { nums: "9, 1, 2, 3, 4, 5, 6, 7" } },
      ],
      parse(v) {
        const int = (t) => { if (!/^-?\d+$/.test(t)) throw new Error(`„${t}“ nije ceo broj.`); if (Math.abs(+t) > 999) throw new Error("Za prikaz treba broj između −999 i 999."); return +t || 0; };
        const nums = v.nums.replaceAll("−", "-").split(/[\s,;[\]]+/).filter(Boolean).map(int);
        if (nums.length < 1 || nums.length > 10) throw new Error("Za prikaz treba od 1 do 10 brojeva.");
        if (new Set(nums).size !== nums.length) throw new Error("Brojevi moraju da budu različiti. Ponavljanja su u zadatku 154.");
        const drops = nums.filter((x, i) => x < nums.at(i - 1)).length;
        if (drops > 1) throw new Error("Ovo nije zarotiran rastući niz: opada na više od jednog mesta.");
        return { nums };
      },
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n), n = 1 + r(10);
        let x = r(10) - 5;
        const a = Array.from({ length: n }, () => (x += 1 + r(4))), k = r(n);
        return { nums: [...a.slice(k), ...a.slice(0, k)] };
      },
      valid: ({ nums }, ans) => ans === smallest(nums),
    },
    scenes: [task, linear, halves, last, border],
    compare: {
      nLabel: "broj elemenata",
      race: [10, 100, 1000, 5000],
      layouts: [["rotated", "nasumična rotacija"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija svoj niz različitih brojeva, sa svojom rotacijom, inače bi procesor grananja naučio napamet. Pravljenje i oslobađanje niza se ne mere. Zadatak dozvoljava najviše 5.000 brojeva.",
      verdictTitle: "Izabrano: granica",
      verdict(bench, num) {
        const rows = bench.rotated, at = (n) => rows.find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), ns = (v) => `${round(v)} ns`, x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const big = at(5000), small = at(10);
        const lostLast = rows.filter((r) => r.first_break > r.compare_last * 1.03).map((r) => num(r.n));
        const lostLin = rows.filter((r) => r.first_break > r.linear_scan * 1.03).map((r) => `${num(r.n)} (${ns(r.first_break)} prema ${ns(r.linear_scan)})`);
        return `<p>Tri rešenja imaju traženu složenost O(log n), pa odlučuje merenje. Za 5.000 brojeva granica traje ${ns(big.first_break)}, poređenje sa poslednjim ${ns(big.compare_last)}, a polovine ${ns(big.halves)}.</p>
        <ul><li><b>Zašto ne poređenje sa poslednjim:</b> ista složenost i memorija, ali ${x(big.compare_last, big.first_break)} puta duže za 5.000 brojeva, i ${x(at(100).compare_last, at(100).first_break)} puta za 100. Petlja iz biblioteke nema skok koji zavisi od podataka.${lostLast.length ? ` Ipak je granica sporija za: ${lostLast.join(", ")} brojeva.` : ""}</li>
        <li><b>Zašto ne polovine:</b> ${x(big.halves, big.first_break)} puta duže za 5.000 brojeva, uz rekurziju i O(log n) memorije.</li>
        <li><b>Zašto ne redom:</b> O(n), a zadatak traži O(log n). Za 5.000 brojeva traje ${ns(big.linear_scan)}, ${x(big.linear_scan, big.first_break)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${lostLin.length ? `od prolaza redom, na kratkim nizovima, za broj elemenata: ${lostLin.join("; ")}.` : "nigde u ovom merenju."} Za 10 brojeva je razlika ${ns(small.first_break - small.linear_scan)}.</li></ul>`;
      },
      article: [
        ["Tri polovljenja, tri brzine", `
          <p>Sva tri brza rešenja gledaju oko log n mesta, a ipak se razlikuju po vremenu. Polovine plaćaju pozive funkcije. Poređenje sa poslednjim ima u svakom krugu skok koji procesor ne može da pogodi, jer zavisi od toga gde je prekid. Granica iz biblioteke krug završava izborom, bez skoka.</p>`],
        ["Kad je redom bolje", `
          <p>Na nizovima od desetak brojeva prolaz redom je praktično jednako brz ili brži: nema skokova, a brojeva je malo. Kod polovljenja se na kratkom nizu više plaća priprema nego sam posao. Zadatak ipak traži O(log n), pa prolaz ne dolazi u obzir kao izbor.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>U programu:</b> granica, jedan red sa <code>partition_point</code>.</li>
          <li><b>Na razgovoru za posao:</b> poređenje sa poslednjim se očekuje, uz objašnjenje zašto ne sa prvim.</li>
          <li><b>Kad se brojevi ponavljaju:</b> nijedno od ovih ne radi bez izmene; vidi zadatak 154.</li>
          <li><b>Kad posle treba i pretraga:</b> granica je baš mesto prekida, pa se dalje pretražuje u jednom od dva uređena dela, kao u zadatku 33.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Poređenje sa prvim brojem dela u ručnoj petlji.</b> Isto što i granica, samo ručno i uz poseban slučaj za uređen deo.</li>
          <li><b>Traženje prvog pada redom</b>, na primer kroz <code>windows(2)</code>. I dalje O(n), samo staje ranije od prolaza redom.</li>
          <li><b>Sortiranje.</b> O(n log n), sporije od svega ovde.</li></ul>`],
      ],
    },
  });
})();
