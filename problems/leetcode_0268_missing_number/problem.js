// Missing Number: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const onceOf = () => { const told = new Set(); return (k, long, short) => { const t = told.has(k) ? short : long; told.add(k); return t; }; };
  const MAX_N = 9;

  // ---------- račun ----------
  const missing = (nums) => range(nums.length + 1).find((v) => !nums.includes(v));
  const total = (a) => a.reduce((s, x) => s + x, 0);

  // ---------- crtanje ----------
  const S = 52, STEP = 62;
  /** Svi redovi iste scene kreću od iste leve ivice, kao da imaju `wide` polja, pa isto mesto stoji u istoj koloni. */
  const left = (i, wide) => (W - (wide * STEP - 10)) / 2 + i * STEP;
  const mid = (i, wide) => left(i, wide) + S / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 15, ...o });
  const center = (key, y, t, size = 18) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  /** Red polja; null je prazno polje. `key(i)` čuva identitet broja kad se premešta. */
  const row = (vals, y, wide, look, { key = (i) => "c" + i, sub, h = S } = {}) => vals.map((v, i) => mark.cell(key(i), left(i, wide), y, S, h, v == null ? "" : String(v), { size: 20, state: look(i, v) ?? "idle", ...(sub ? { sub: String(sub(i)) } : {}) }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Jedno mesto više nego brojeva", height: 300,
    lead: "Niz ima n <b>različitih</b> brojeva iz opsega od 0 do n. Takvih brojeva je n + 1, dakle za jedan više nego mesta, pa tačno jedan nedostaje. Treba ga vratiti.",
    frames({ nums }) {
      const n = nums.length, ans = missing(nums), f = [], once = onceOf();
      f.push({ put: 0, cap: `n = ${n}`, say: `Niz ima ${n} ${plural(n, "broj", "broja", "brojeva")}. Najveći koji sme da se pojavi je baš ${n}, a najmanji je 0. Oba kraja su dozvoljena.` });
      f.push({ put: 0, line: true, cap: `mogućih brojeva: ${n + 1}, mesta u nizu: ${n}`, say: `Ispod su svi mogući brojevi, od 0 do ${n}. Ima ih ${n + 1}. Niz ima ${n} ${plural(n, "mesto", "mesta", "mesta")}, pa jedan sigurno ostaje bez svog para.` });
      nums.forEach((x, i) => f.push({ put: i + 1, line: true, at: i, cap: `broj ${x} je tu`, say: once("first", `Broj ${x} postoji, pa se njegovo polje popuni. Nijedan se ne ponavlja, i zato svaki popuni <b>novo</b> polje.`, `Broj ${x} popuni polje ${x}.`) }));
      f.push({ put: n, line: true, done: true, answer: ans, cap: `nedostaje ${ans}`, say: `Prazno je samo polje ${ans}, i to je odgovor. ${ans === n ? "Nedostaje najveći broj, pa se rupa u nizu i ne vidi. To je slučaj koji se najlakše zaboravi." : ans === 0 ? "Nedostaje baš nula, pa odgovor 0 ne sme da znači „nije nađeno“." : `Lako se vidi okom, ali funkcija čita broj po broj, a niz ne mora da bude uređen.`}` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, got = new Set(nums.slice(0, f.put));
      return [label("la", left(0, n + 1), 34, "nums"), ...row(nums, 46, n + 1, (i) => (i === f.at ? "active" : i < f.put ? "seen" : "idle")),
        ...(f.line ? [label("lb", left(0, n + 1), 144, `svi brojevi od 0 do ${n}`), ...row(range(n + 1), 156, n + 1, (v) => (f.done && !got.has(v) ? "found" : v === nums[f.at] ? "active" : got.has(v) ? "seen" : "ghost"), { key: (v) => "v" + v })] : []),
        center("cap", 264, f.cap)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Učenici su dobili redne brojeve od 0 do n, i jedan nije došao. Prisutni stoje bilo kojim redom. Koji broj nedostaje?</p>
        <pre>nums = [3,0,1]              ->  2
nums = [0,1]                ->  2
nums = [9,6,4,2,3,5,7,0,1]  ->  8</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Brojeva ima od 1 do 10.000</b>, i to je n.</li>
        <li><b>Svaki je od 0 do n</b>, uključujući oba kraja.</li>
        <li><b>Svi su različiti.</b> Zato nedostaje tačno jedan, ni manje ni više. Na tome počivaju poslednja dva rešenja.</li>
        <li>Dodatno pitanje traži O(n) vremena i O(1) dodatne memorije.</li></ul>`],
      ["Ključno zapažanje", `
        <p>Unapred se zna <b>ceo</b> skup koji bi trebalo da postoji. Zato broj koji nedostaje ne mora da se traži: dovoljno je uporediti nešto što se izračuna iz svih mogućih brojeva sa istim tim iz niza. Zbir je jedan takav podatak, a XOR drugi.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Nedostaje n.</b> U nizu ${code("[0, 1]")} su svi na svom mestu, a odgovor je 2. Petlja koja traži prvo pogrešno mesto ga ne nađe, pa taj slučaj mora posebno da se vrati.</li>
        <li><b>Nedostaje 0.</b> U nizu ${code("[1]")} odgovor je 0, i ne sme da se pomeša sa „nema ga“.</li>
        <li><b>Tabela od n polja.</b> Mogućih vrednosti je n + 1, pa broj n ispadne iz nje.</li></ul>`],
      ["Pet puteva do odgovora", `
        <ol><li>uredi niz, pa nađi prvo mesto koje se ne slaže;</li>
        <li>štikliraj viđene u tabeli;</li>
        <li>dovedi svaki broj na njegovo mesto, u istom nizu;</li>
        <li>poništi parove preko XOR;</li>
        <li>oduzmi zbir niza od zbira koji bi trebalo da bude.</li></ol>`],
    ],
  };

  // ---------- 1. sortiranje ----------
  const sorting = {
    id: "sortiranje", tab: "1. Sortiranje", name: "Sortiranje", file: "sorting", technique: ["Sorting"], title: "U uređenom nizu broj mora da bude jednak mestu", height: 250,
    time: "O(n log n)", space: "O(1)",
    lead: "Kad se niz uredi, na mestu 0 treba da stoji 0, na mestu 1 broj 1, i tako dalje. Prvo mesto koje se ne slaže je odgovor.",
    pro: "Bez dodatne memorije, i lako se proverava okom; na već uređenom nizu brže od tabele", con: "Na izmešanom nizu daleko najsporije, a zadatak traži linearno vreme",
    why: [["Prednost", "Ne zavisi od toga da nedostaje tačno jedan: prva rupa se nađe i kad ih ima više."], ["Mana", "Uređuje ceo niz da bi našao jedan broj."]],
    frames({ nums }) {
      const n = nums.length, order = range(n).sort((a, b) => nums[a] - nums[b]), s = order.map((i) => nums[i]), start = range(n), f = [], gap = s.findIndex((x, i) => x !== i), ans = missing(nums);
      const POS = "position(|(&x, i)| x != i);", END = "gap.unwrap_or(nums.len()) as i32";
      f.push({ pos: start, hl: ["pub fn missing_number(mut nums: Vec<i32>) -> i32 {"], cap: "ulaz", say: "Niz stiže bilo kojim redom. Funkcija ga poseduje, pa sme da ga preuredi." });
      f.push({ pos: order, hl: ["nums.sort_unstable();"], cap: "uređen niz", say: "Posle uređivanja broj ispod polja, dakle mesto, treba da bude jednak broju u polju. Svi su različiti, pa ništa ne može da se ponovi i pokvari poklapanje." });
      for (let i = 0; i < (gap < 0 ? n : gap); i++) f.push({ pos: order, at: i, hl: [POS], cap: `${s[i]} = ${i}`, say: i === 0 ? "Na mestu 0 je 0. Poklapa se, ide se dalje." : `Na mestu ${i} je ${i}.` });
      f.push(gap < 0 ? { pos: order, at: n, done: true, answer: ans, hl: [END], cap: `svi se slažu, dakle ${ans}`, say: `Nijedno mesto nije pogrešno. Tu su svi od 0 do ${n - 1}, pa nedostaje ${n}. ${code("position")} vraća ${code("None")}, a ${code("unwrap_or")} to pretvori u dužinu niza.` }
        : { pos: order, at: gap, done: true, answer: ans, hl: [POS], cap: `${s[gap]} ≠ ${gap}, dakle ${ans}`, say: `Na mestu ${gap} je ${s[gap]}. Broj ${gap} bi stajao baš tu, a dalje su samo veći, pa ga nema. Odgovor je ${ans}.${gap + 1 < n ? " Ostatak niza se ne gleda." : ""}` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, bad = f.done && f.at < n;
      return [label("la", left(0, n), 34, f.cap === "ulaz" ? "nums" : "nums, uređen"), ...f.pos.map((id, p) => mark.cell("n" + id, left(p, n), 50, S, S, nums[id], { size: 20, sub: String(p), state: f.at == null ? "idle" : p < f.at ? "seen" : p === f.at ? (bad ? "compare" : "active") : "idle" })),
        label("li", left(0, n), 148, "ispod polja je njegovo mesto"), center("cap", 206, f.cap)];
    },
    article: [
      ["Ideja", `
        <p>${concept("sortiranje", "Uređivanje")} pretvori pitanje „koji nedostaje“ u pitanje „gde se broj i mesto prvi put razlikuju“. To može da se pita za svako mesto posebno.</p>`],
      ["Zašto je tačno", `
        <p>Neka nedostaje m. Brojevi 0, 1, ..., m − 1 su svi tu, pa zauzimaju prvih m mesta, svaki svoje. Na mestu m je sledeći postojeći, m + 1, i od njega nadalje je svaki broj za jedan veći od mesta. Prvo neslaganje je zato tačno na mestu m.</p>`],
      ["Slučaj bez neslaganja", `
        <p>Kad nedostaje n, svih n mesta se slaže i petlja ne nađe ništa. Tada je odgovor dužina niza. Bez toga bi rešenje prošlo skoro sve primere, a palo na ${code("[0, 1]")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>, zbog uređivanja. Prolaz posle toga je O(n). <b>Memorija, O(1)</b>, jer <code>sort_unstable</code> radi u mestu.</p>
        <p>Kad je ulaz već uređen, <code>sort_unstable</code> to primeti u jednom prolazu, pa je celo rešenje tada linearno. U merenju je zato na uređenim nizovima brže od tabele.</p>`],
      ["Binarna pretraga posle uređivanja", `
        <p>Levo od rupe se broj i mesto slažu, desno se ne slažu. To je tačno oblik za ${concept("binarna-pretraga", "binarnu pretragu")}: prva granica u O(log n). Ako je niz <b>unapred</b> uređen, to je najbrži način. Ako nije, uređivanje je već potrošilo više nego što pretraga uštedi.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>zip(0..)</code> uz svaki broj stavi njegovo mesto. Za razliku od ${concept("enumerate", "enumerate")}, brojač ovde dobije tip <code>i32</code>, jer se poredi sa <code>x</code>, pa pretvaranje nije potrebno. Vidi ${concept("zip", "zip")}.</li>
        <li>${concept("position", "position")} vraća redni broj prvog para koji ispunjava uslov, ili <code>None</code>.</li></ul>`],
    ],
  };

  // ---------- 2. tabela ----------
  const table = {
    id: "tabela", tab: "2. Tabela viđenih", name: "Tabela viđenih", file: "seen_table", technique: ["Direct addressing"], title: "Štikliraj, pa nađi prazno polje", height: 330,
    time: "O(n)", space: "O(n)",
    lead: "Napravi se n + 1 praznih polja, po jedno za svaki mogući broj. Svaki broj iz niza štiklira svoje. Na kraju je prazno samo jedno.",
    pro: "Linearno, i radi i kad nedostaje više brojeva ili se neki ponavljaju", con: "Još jedan niz, a zadatak u dodatnom pitanju traži stalnu memoriju",
    why: [["Prednost", "Ulaz ostaje netaknut, i ne koristi se nijedna posebna osobina brojeva."], ["Mana", "Dva prolaza i upis u memoriju, umesto jednog broja."]],
    frames({ nums }) {
      const n = nums.length, ans = missing(nums), f = [], once = onceOf(), SET = "seen[x as usize] = true;", POS = "let gap = seen.iter().position(|&s| !s);";
      f.push({ put: 0, hl: ["let mut seen = vec![false; nums.len() + 1];"], cap: `polja: ${n + 1}`, say: `Tabela ima ${n + 1} ${plural(n + 1, "polje", "polja", "polja")}, a ne ${n}. Broj ${n} je dozvoljen, i njegovo polje mora da postoji.` });
      nums.forEach((x, i) => f.push({ put: i + 1, at: i, hl: [SET], cap: `seen[${x}] = true`, say: once("a", `Broj ${x} je ujedno i mesto u tabeli. Nema traženja: polje ${x} se odmah štiklira.`, `Štiklira se polje ${x}.`) }));
      for (let v = 0; v < ans; v++) f.push({ put: n, look: v, hl: [POS], cap: `polje ${v}: viđen`, say: v === 0 ? "Drugi prolaz ide kroz tabelu, od polja 0, i staje na prvom praznom." : `Polje ${v} je puno.` });
      f.push({ put: n, look: ans, done: true, answer: ans, hl: [POS], cap: `prazno je polje ${ans}`, say: `Polje ${ans} je prazno, pa ${ans} nije bio u nizu. Prazno polje uvek postoji: ${n} ${plural(n, "broj ne može", "broja ne mogu", "brojeva ne može")} da popuni ${n + 1} ${plural(n + 1, "polje", "polja", "polja")}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, w = n + 1, seen = new Set(nums.slice(0, f.put));
      return [label("la", left(0, w), 34, "nums"), ...row(nums, 46, w, (i) => (i === f.at ? "active" : i < f.put ? "dim" : "idle")),
        label("lb", left(0, w), 146, "seen: ispod polja je broj kom pripada"), ...row(range(w).map((v) => (seen.has(v) ? "✓" : null)), 158, w, (v) => (f.look != null ? (v === f.look ? (f.done ? "found" : "active") : seen.has(v) ? "seen" : "ghost") : v === nums[f.at] ? "active" : seen.has(v) ? "seen" : "ghost"), { key: (v) => "s" + v, sub: (v) => v }),
        center("cap", 286, f.cap)];
    },
    article: [
      ["Ideja", `
        <p>Ovo je ${concept("direktno-adresiranje", "direktno adresiranje")}: vrednost je mali ceo broj, pa može sama da bude mesto u tabeli. Isto bi radio i <code>HashSet</code>, ali bi za svaki broj računao heš, a opseg je ovde poznat i mali.</p>`],
      ["Zašto je tačno", `
        <p>Polje v je štiklirano ako i samo ako je v u nizu. Brojeva je n, polja n + 1, pa bar jedno ostaje prazno. Pošto su brojevi različiti, prazno je tačno jedno.</p>`],
      ["Kad je baš ovo pravi izbor", `
        <p>Kad se ne zna da nedostaje tačno jedan. Ako se brojevi ponavljaju ili ih nedostaje više, zbir i XOR daju broj koji ne znači ništa, i to bez upozorenja. Tabela i tada tačno kaže koji su viđeni, i iz nje se pročitaju svi koji nedostaju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: jedan prolaz kroz niz i jedan kroz tabelu. <b>Memorija, O(n)</b>: jedan bajt po mogućem broju, dakle oko 10 KB za najduži niz.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>x as usize</code> je ovde bezbedno, jer zadatak garantuje da nema negativnih. Negativan bi postao ogroman broj i program bi stao na proveri granice.</li>
        <li><code>expect</code> kaže zašto <code>None</code> nije moguć. To je bolje od <code>unwrap</code>, koji čitaocu ne objašnjava ništa.</li></ul>`],
    ],
  };

  // ---------- 3. svoje mesto ----------
  const place = {
    id: "svoje_mesto", tab: "3. Svoje mesto", name: "Svaki na svoje mesto", file: "own_place", technique: ["Cyclic sort", "In-place modification"], title: "Broj v ide na mesto v", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Ista zamisao kao tabela, samo bez tabele: niz se zamenama preuredi tako da svaki broj stoji na mestu jednakom sebi. Broj n nema gde, pa ostane tamo gde nedostaje onaj pravi.",
    pro: "Linearno i bez dodatne memorije; posle prolaza se vidi i ko je na pogrešnom mestu", con: "Zamene čekaju jedna drugu, pa je na dužem izmešanom nizu više puta sporije od tabele",
    why: [["Prednost", "Isti postupak radi i kad nedostaje više brojeva, pa čak i kad se neki ponavljaju, uz još jedan uslov."], ["Mana", "Menja ulaz, a za ovaj zadatak radi mnogo više nego što treba."]],
    frames({ nums }) {
      const a = [...nums], n = a.length, ids = range(n), f = [], once = onceOf(), ans = missing(nums);
      const WH = "while nums[i] as usize != i && (nums[i] as usize) < n {", SW = "nums.swap(i, home);";
      let swaps = 0;
      const snap = (o) => f.push({ a: [...a], ids: [...ids], swaps, ...o });
      snap({ hl: ["for i in 0..n {"], cap: "ispod polja je njegovo mesto", say: `Broj treba da stoji na mestu jednakom sebi. Mesta su od 0 do ${n - 1}, pa svako od njih ima svoj broj, a jedino ${n} nema svoje mesto.` });
      for (let i = 0; i < n; i++) {
        let moved = false;
        while (a[i] !== i && a[i] < n) {
          const home = a[i], other = a[home];
          [a[i], a[home]] = [a[home], a[i]]; [ids[i], ids[home]] = [ids[home], ids[i]]; swaps++; moved = true;
          snap({ i, home, hl: [SW], cap: `${home} ide na mesto ${home}`, say: `${once("swap", `Broj ${home} pripada na mesto ${home}. Menja se sa brojem ${other}, koji je tamo stajao. Od sada je ${home} na konačnom mestu.`, `Broj ${home} ide na svoje mesto, a ovamo stiže ${other}.`)} ${other === i ? `A ${other} je baš broj za mesto ${i}, pa je i ono gotovo.` : other === n ? `Broju ${n} mesta nema, pa se ovde staje.` : once("while", `I ${other} se odmah gleda. Zato stoji ${code("while")}, a ne ${code("if")}.`, `Gleda se i ${other}.`)}` });
        }
        if (!moved) snap({ i, still: true, hl: [WH], cap: a[i] === i ? `${i} je na svom mestu` : `${n} nema svoje mesto`, say: a[i] === i ? `Na mestu ${i} je ${i}. Nema posla.` : `Na mestu ${i} je ${n}, a mesto ${n} ne postoji. Ostaje tu dok ga neka zamena ne pomeri.` });
      }
      const gap = a.findIndex((x, i) => x !== i);
      snap({ gap: gap < 0 ? n : gap, done: true, answer: ans, hl: [gap < 0 ? "gap.unwrap_or(n) as i32" : "position(|(&x, i)| x != i);"], cap: gap < 0 ? `svi se slažu, dakle ${ans}` : `na mestu ${gap} je ${a[gap]}, dakle ${ans}`, say: gap < 0 ? `Svako mesto ima svoj broj, pa ${n} nije ni bio u nizu. Odgovor je ${ans}, posle ${swaps} ${plural(swaps, "zamene", "zamene", "zamena")}.` : `Samo mesto ${gap} nema svoj broj. Na njemu je ${n}, jedini koji nema gde. Odgovor je ${ans}, posle ${swaps} ${plural(swaps, "zamene", "zamene", "zamena")}.` });
      return f;
    },
    draw(f) {
      const n = f.a.length;
      return [label("la", left(0, n), 28, `zamena: ${f.swaps}`), ...f.a.map((v, p) => mark.cell("n" + f.ids[p], left(p, n), 90, S, S, v, { size: 20, sub: String(p), state: f.done ? (p === f.gap ? "compare" : "seen") : p === f.home ? "found" : p === f.i ? "active" : v === p ? "seen" : "idle" })),
        ...(f.home != null ? [mark.arc("sw", mid(f.i, n), mid(f.home, n), 84, { state: "found" })] : []), center("cap", 226, f.cap)];
    },
    article: [
      ["Ideja", `
        <p>${concept("ciklicna-zamena", "Ciklična zamena")} radi kad vrednost sama kaže gde joj je mesto. Ovde je to najjednostavniji mogući oblik: broj v ide na mesto v, bez oduzimanja jedinice.</p>`],
      ["Zašto je tačno", `
        <p>Petlja na mestu i staje samo u dva slučaja: na njemu je i, ili je na njemu n. Zamena nikad ne pomera broj koji je već na svom mestu, jer bi na to mesto morao da ide isti takav, a svi su različiti. Na kraju zato svako mesto ima svoj broj, osim najviše jednog, gde je n. To je mesto broja koji nedostaje. Ako n nije u nizu, nedostaje baš on.</p>`],
      ["Zašto je O(n), iako ima petlju u petlji", `
        <p>Svaka zamena dovede jedan broj na konačno mesto. Mesta ima n, pa je i zamena najviše n za sve krugove zajedno. Unutrašnja petlja ume za jedno mesto da uradi mnogo zamena, ali tada za ostala nema posla.</p>`],
      ["Razlika prema zadatku 41", `
        <p>U ${problem("0041_first_missing_positive", "zadatku 41")} su dozvoljeni i negativni, i preveliki, i ponovljeni brojevi. Tamo petlja mora da proveri i da li na ciljnom mestu već stoji isti broj, inače se vrti zauvek. Ovde su svi različiti, pa ta provera nije potrebna. Kad ulaz nije proveren, bezbednije je da ipak bude tu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, <b>memorija, O(1)</b>. Ipak je u merenju, od 30 brojeva naviše, sporije od tabele, iako ona zauzima novu memoriju. Sledeći korak zavisi od broja koji je upravo stigao, pa procesor mora da ga sačeka, a kraj unutrašnje petlje se teško predviđa.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(nums[i] as usize) &lt; n</code> mora da ima zagrade. Bez njih Rust znak <code>&lt;</code> iza <code>usize</code> čita kao početak spiska tipova i prijavi grešku.</li>
        <li><code>home</code> se izračuna pre zamene, da se niz ne bi čitao dok se menja.</li></ul>`],
    ],
  };

  // ---------- 4. XOR ----------
  const bits = (v) => [3, 2, 1, 0].map((k) => (v >> k) & 1);
  const xor = {
    id: "xor", tab: "4. XOR", name: "XOR mesta i brojeva", file: "xor", technique: ["XOR"], title: "Svaki broj poništi svoje mesto", height: 370,
    time: "O(n)", space: "O(1)",
    lead: "Mesta i brojevi zajedno daju niz u kom se svaka vrednost javlja dvaput, osim one koja nedostaje. XOR poništi parove, i ostane ona.",
    pro: "Ne može da se prelije, ma koliki n bio; jedan broj u memoriji", con: "Nešto sporije od zbira na dužim nizovima, i manje očigledno",
    why: [["Prednost", "Međurezultat nikad nema više bitova od najvećeg broja, pa tip nije tema za razmišljanje."], ["Mana", "Radi samo dok nedostaje tačno jedan."]],
    frames({ nums }) {
      const n = nums.length, ans = missing(nums), f = [], once = onceOf(), LINE = "nums.iter().zip(0..).fold(n, |acc, (&x, i)| acc ^ i ^ x)", left2 = new Map();
      const flip = (v) => { if (left2.has(v)) left2.delete(v); else left2.set(v, true); };
      flip(n);
      let acc = n;
      f.push({ acc, prev: 0, open: [n], hl: ["let n = nums.len() as i32;"], cap: `acc = ${n}`, say: `Mesta u nizu su od 0 do ${n - 1}, a mogući brojevi od 0 do ${n}. Broju ${n} fali mesto sa kojim bi se poništio, pa se dodaje ručno: ${code("acc")} kreće od ${n}.` });
      nums.forEach((x, i) => {
        const prev = acc, pair = x === i; acc = acc ^ i ^ x; flip(i); flip(x);
        f.push({ i, x, prev, acc, open: [...left2.keys()].sort((a, b) => a - b), hl: [LINE], cap: `${prev} ^ ${i} ^ ${x} = ${acc}`, say: pair ? `Mesto ${i} i broj ${x} su isti, pa se odmah ponište. ${code("acc")} ostaje ${acc}.` : once("a", `U ${code("acc")} ulaze i mesto ${i} i broj ${x}. Svaka vrednost obrne bitove na kojima ima jedinicu. Kad ista stigne drugi put, obrne ih nazad.`, `Ulaze mesto ${i} i broj ${x}.`) + (left2.size ? ` Bez para ${left2.size === 1 ? "je" : "su"} za sada ${[...left2.keys()].sort((p, q) => p - q).join(", ")}.` : " Trenutno svi imaju par, pa je XOR 0.") });
      });
      f.push({ acc, prev: acc, open: [ans], done: true, answer: ans, hl: [LINE], cap: `acc = ${ans}`, say: `Svaka vrednost od 0 do ${n} je ušla dvaput, jednom kao mesto i jednom kao broj, osim ${ans}, koja je ušla samo kao mesto${ans === n ? " (dodato na početku)" : ""}. Ostala je ona: ${ans}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, BX = 300, changed = (k) => bits(f.prev)[k] !== bits(f.acc)[k];
      return [label("la", left(0, n), 28, "gore broj, dole mesto"), ...row(nums, 40, n, (i) => (i === f.i ? "active" : f.done || i < (f.i ?? 0) ? "dim" : "idle")), ...row(range(n), 96, n, (i) => (i === f.i ? "compare" : f.done || i < (f.i ?? 0) ? "dim" : "idle"), { key: (i) => "p" + i, h: 36 }),
        label("lb", BX - 14, 192, `acc = ${f.acc}`, { anchor: "end" }), ...bits(f.acc).map((b, k) => mark.cell("b" + k, BX + k * 44, 168, 40, 36, String(b), { size: 17, state: f.done ? (b ? "found" : "idle") : changed(k) ? "compare" : b ? "seen" : "idle" })),
        label("lo", BX - 14, 250, "bez para", { anchor: "end" }), ...f.open.map((v, k) => mark.cell("o" + v, BX + k * 44, 226, 40, 36, String(v), { size: 17, state: f.done ? "found" : "seen" })),
        center("cap", 320, f.cap)];
    },
    article: [
      ["Ideja", `
        <p>U ${problem("0136_single_number", "zadatku 136")} svaki broj ima par osim jednog, i ${concept("xor", "XOR")} svih brojeva je baš on. Ovde parova nema, ali mogu da se naprave: uz n brojeva iz niza dodaj i svih n + 1 mogućih. Oni koji postoje se tada javljaju dvaput, a onaj koji nedostaje jednom.</p>`],
      ["Zašto kreće od n", `
        <p>Mogući brojevi se ne prave posebno, jer su to mesta u nizu: 0, 1, ..., n − 1. Nedostaje im samo n. Zato je on početna vrednost. Ako se krene od nule, rezultat bude pogrešan za svaki niz: umesto odgovora m izađe m ^ n.</p>`],
      ["Zašto je tačno", `
        <p>Redosled i grupisanje kod XOR nisu bitni, pa se u mislima svaki broj stavi uz svoje mesto. Svaki takav par daje 0. Bez para ostaje samo m, a 0 ^ m = m.</p>`],
      ["Šta se vidi na slici", `
        <p>Red „bez para“ ne postoji u programu. On pokazuje koje su vrednosti do tada ušle neparan broj puta. Program pamti samo njihov XOR, iz kog se usput ne može pročitati koje su. Tek na kraju, kad ostane jedna, taj broj <b>jeste</b> ona.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, dve operacije po broju. <b>Memorija, O(1)</b>. Prevodilac petlju pretvara u rad sa po nekoliko brojeva odjednom, kao i kod zbira, samo što ovde mora da pravi i mesta.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>zip(0..)</code> daje mesta kao <code>i32</code>, pa nema pretvaranja iz <code>usize</code> u svakom koraku.</li>
        <li>${concept("fold", "fold")} kreće od <code>n</code>, i to je jedino mesto gde se poslednji mogući broj pominje.</li></ul>`],
    ],
  };

  // ---------- 5. zbir ----------
  const sum = {
    id: "zbir", tab: "5. Gausov zbir", name: "Gausov zbir", file: "gauss_sum", best: true, technique: ["Arithmetic series"], title: "Koliko fali do punog zbira", height: 340,
    time: "O(n)", space: "O(1)",
    lead: "Zbir svih brojeva od 0 do n se zna i bez sabiranja: n · (n + 1) / 2. Od njega se oduzme zbir niza, i razlika je broj koji nije sabran.",
    pro: "Jedno sabiranje po broju, najbrže od pet na nizovima od 100 brojeva naviše", con: "Za velik n zbir ne staje u tip, pa o tome treba misliti; ne primećuje neispravan ulaz",
    why: [["Zašto je izabrano", "Najbolja složenost po vremenu i memoriji, i najbrže u merenju."], ["Ključ", "Ne traži se broj, nego se izračuna koliko nedostaje."]],
    frames({ nums }) {
      const n = nums.length, ans = missing(nums), full = (n * (n + 1)) / 2, f = [], once = onceOf(), EXP = "let expected = n * (n + 1) / 2;", SUM = "expected - nums.iter().sum::<i32>()", half = (n + 1) >> 1;
      f.push({ all: true, hl: ["let n = nums.len() as i32;"], cap: `n = ${n}`, say: `Gore je niz, a dole svi brojevi od 0 do ${n}. Donji red ne postoji u memoriji; njegov zbir se računa formulom.` });
      f.push({ all: true, pairs: true, hl: [EXP], cap: `${n} · ${n + 1} / 2 = ${full}`, say: `Prvi i poslednji zajedno daju ${n}${half > 1 ? `, drugi i pretposlednji opet ${n}, i tako do sredine` : ""}. Brojeva je ${n + 1}, pa je zbir ${n} · ${n + 1} / 2 = ${full}. Za to nije potrebna petlja.` });
      let s = 0;
      nums.forEach((x, i) => { s += x; f.push({ put: i + 1, at: i, sum: s, full, hl: [SUM], cap: `zbir niza: ${s}`, say: once("a", `Sada se sabira niz. Posle prvog broja zbir je ${s}.`, x === 0 ? `Nula ne menja zbir, ${s}.` : `Plus ${x}, i zbir je ${s}.`) }); });
      f.push({ put: n, sum: s, full, done: true, answer: ans, hl: [SUM], cap: `${full} − ${s} = ${ans}`, say: `Trebalo bi ${full}, a ima ${s}. Razlika je ${ans}, i to je broj koji nedostaje. ${ans === 0 ? "Zbirovi su jednaki baš zato što nedostaje nula: ona zbir ne menja." : ans === n ? "Nedostaje najveći, i to ovde nije poseban slučaj." : "Redosled brojeva nije bio važan, i niz nije menjan."}` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, w = n + 1, got = new Set(nums.slice(0, f.put ?? 0)), m = [label("la", left(0, w), 28, "nums"), ...row(nums, 40, w, (i) => (i === f.at ? "active" : i < (f.put ?? 0) ? "seen" : "idle"))];
      if (f.pairs) for (let i = 0; i < w - 1 - i; i++) m.push(mark.arc("ar" + i, mid(i, w), mid(n - i, w), 170, { state: "active", lift: 14 + 6 * (n - 2 * i) * 0.7 }));
      m.push(...row(range(w), 176, w, (v) => (f.done && !got.has(v) ? "found" : got.has(v) ? "seen" : "ghost"), { key: (v) => "v" + v, h: 40 }));
      if (f.full != null) m.push(label("lf", 200, 258, `treba: ${f.full}`), label("ls", 380, 258, `ima: ${f.sum}`));
      m.push(center("cap", 304, f.cap));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Skup koji bi trebalo da postoji je potpuno poznat, pa je poznat i njegov zbir. Kad se od njega oduzme ono što je stvarno u nizu, svi postojeći se skrate i ostane jedan. Formula je na stranici ${concept("gausov-zbir", "Gausov zbir")}.</p>`],
      ["Zašto je tačno", `
        <p>Neka nedostaje m. Niz sadrži sve od 0 do n osim njega, i svaki tačno jednom, pa mu je zbir (0 + 1 + ... + n) − m. Punom zbiru zato fali tačno m. Ovo važi i za m = 0, kad su zbirovi jednaki, i za m = n, bez posebne grane.</p>`],
      ["Zašto je proizvod uvek paran", `
        <p>Od dva uzastopna broja, n i n + 1, jedan je paran. Zato <code>n * (n + 1)</code> uvek može da se podeli sa 2 bez ostatka, i celobrojno deljenje ništa ne odseca. Redosled je važan: <code>n / 2 * (n + 1)</code> bi za neparno n dalo pogrešan zbir.</p>`],
      ["Zamka: prelivanje", `
        <p>Za najveći dozvoljen n, 10.000, proizvod je 100.010.000 i staje u <code>i32</code>, do oko 2,1 milijarde. Prelivanje počinje od n = 46.341. Tada postoje tri izlaza:</p>
        <ul><li>računaj u <code>i64</code>; dovoljno je za svaki n koji staje u <code>i32</code>;</li>
        <li>oduzimaj usput, <code>acc += i - x</code>; to pomaže na uobičajenim nizovima, ali kad su svi veliki brojevi na početku, i ta razlika naraste;</li>
        <li>uzmi XOR, koji se ne preliva ni za jedan n.</li></ul>
        <p>Sabiranje sme i da se prelije uz <code>${concept("wrapping-add", "wrapping_add")}</code>, jer je razlika ipak tačna. Ali <code>n * (n + 1) / 2</code> ne sme: deljenje posle prelivanja daje pogrešan broj.</p>`],
      ["Šta ne primećuje", `
        <p>Rezultat je tačan samo ako ulaz ispunjava obećanje. Za ${code("[1, 1, 3]")} izlazi 1, iako je 1 u nizu, a nedostaju 0 i 2. Funkcija ne može da zna da je dobila pogrešan niz. Ako podaci nisu provereni, uzmi tabelu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svaki broj se sabere jednom. Brže od toga ne može, jer svaki broj koji se ne pročita može da utiče na odgovor. <b>Memorija, O(1)</b>: dva broja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>sum::&lt;i32&gt;()</code> kaže u kom tipu se sabira; bez toga prevodilac ne zna šta da vrati. Vidi ${concept("sum-i-product", "sum")}.</li>
        <li>Sabiranje celih brojeva sme da se preuredi, pa prevodilac sabira po nekoliko brojeva odjednom. Za <code>f64</code> to ne bi smeo, jer tamo redosled menja rezultat.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 268, title: "Missing Number", difficulty: "Lako", url: "https://leetcode.com/problems/missing-number/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: zbir i XOR važe samo kad iz potpuno poznatog opsega nedostaje tačno jedan, bez ponavljanja; u stvarnim podacima se traže sve rupe, a to je na kartici spajanje-opsega",
      summary: "U nizu su različiti brojevi od 0 do n, bez jednog; nađi koji nedostaje.",
      topics: ["Array", "Bit manipulation", "Math"],
      techniques: ["Arithmetic series", "Cyclic sort", "Direct addressing", "In-place modification", "Sorting", "XOR"],
      structures: ["Vec"],
      rust: ["fold", "position", "sum and product", "zip"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 26 }],
      presets: [
        { label: "Izmešan, sa najvećim brojem", values: { nums: "3, 0, 5, 1, 6, 2" } },
        { label: "LeetCode 1", values: { nums: "3, 0, 1" } },
        { label: "LeetCode 2: nedostaje najveći", values: { nums: "0, 1" } },
        { label: "LeetCode 3", values: { nums: "9, 6, 4, 2, 3, 5, 7, 0, 1" } },
        { label: "Nedostaje nula", values: { nums: "1, 2, 3, 4, 5" } },
        { label: "Jedan broj", values: { nums: "1" } },
      ],
      parse(v) {
        const nums = v.nums.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t)) throw new Error(`nums: „${t}“ nije ceo broj od 0 naviše.`); return +t; });
        if (!nums.length || nums.length > MAX_N) throw new Error(`nums: za prikaz treba od 1 do ${MAX_N} brojeva.`);
        if (nums.some((x) => x > nums.length)) throw new Error(`nums: niz ima ${nums.length} ${plural(nums.length, "broj", "broja", "brojeva")}, pa je najveći dozvoljen ${nums.length}.`);
        if (new Set(nums).size < nums.length) throw new Error("nums: svi brojevi moraju da budu različiti.");
        return { nums };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), all = range(n + 1);
        for (let i = n; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
        return { nums: all.slice(0, n) };
      },
      /** Nezavisno od scena: broj je u opsegu, nema ga u nizu, a svih ostalih ima. */
      valid: ({ nums }, ans) => Number.isInteger(ans) && ans >= 0 && ans <= nums.length && !nums.includes(ans) && [...nums, ans].sort((a, b) => a - b).every((x, i) => x === i),
    },
    scenes: [task, sorting, table, place, xor, sum],
    compare: {
      nLabel: "dužina niza",
      layouts: [["shuffled", "izmešan"], ["sorted", "uređen, slučajna rupa"], ["shifted", "uređen, nedostaje 0"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz. Pravljenje ulaza i oslobađanje memorije se ne mere, jer kod kratkih nizova traju duže od samih rešenja.",
      verdictTitle: "Izabrano: Gausov zbir",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(v < 100 ? Math.round(v * 10) / 10 : Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const N = 10000, b = at("shuffled", N), s = at("sorted", N), z = at("shifted", N), k = at("shuffled", 1000), names = { sorting: "sortiranje", seen_table: "tabela", own_place: "svoje mesto", xor: "XOR" }, kinds = { shuffled: "izmešan", sorted: "uređen", shifted: "bez nule" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((q) => r[q] < r.gauss_sum * 0.97).map((q) => `${names[q]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[q])} prema ${t(r.gauss_sum)}`)));
        return `<p>O(n) vremena i O(1) memorije, i samo jedno sabiranje po broju. Za ${num(N)} brojeva, najviše što zadatak dozvoljava, traje ${t(b.gauss_sum)}.</p>
        <ul><li><b>Zašto ne XOR:</b> ista složenost, ${x(b.xor, b.gauss_sum)} puta sporije za ${num(N)} brojeva i ${x(k.xor, k.gauss_sum)} puta za 1.000. Prednost bi mu bila to što se ne preliva, ali zbir ovde uvek staje.</li>
        <li><b>Zašto ne svaki na svoje mesto:</b> ista složenost, a ${x(b.own_place, b.gauss_sum)} puta sporije, i menja niz.</li>
        <li><b>Zašto ne tabela:</b> ${x(b.seen_table, b.gauss_sum)} puta sporije i traži još jedan niz. Kad ulaz nije proveren, ipak je bolja od zbira.</li>
        <li><b>Zašto ne sortiranje:</b> na izmešanom nizu ${x(b.sorting, b.gauss_sum)} puta sporije, ${t(b.sorting)}. Na uređenom je razlika manja, ${x(s.sorting, s.gauss_sum)} puta.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "od rešenja sa stranice ni na jednoj merenoj veličini, ako se razlika do 3 % ne računa."} Za 10 brojeva su zbir i XOR praktično izjednačeni, ${t(at("shuffled", 10).gauss_sum)} i ${t(at("shuffled", 10).xor)}. Ako se zna da je niz <b>uređen</b>, binarna pretraga nađe rupu za ${t(s.half)}, ${x(s.gauss_sum, s.half)} puta brže od zbira, a kad nedostaje nula za ${t(z.half)}.</li></ul>`;
      },
      article: [
        ["Šta se o skupu pamti", `
          <table><thead><tr><th>rešenje</th><th>šta pamti</th><th>nedostaje više brojeva</th><th>ponovljeni brojevi</th><th>menja ulaz</th></tr></thead><tbody>
          <tr><td>sortiranje</td><td>ceo skup, uređen</td><td>nađe najmanji</td><td>pogrešno bez izbacivanja</td><td>da</td></tr>
          <tr><td>tabela</td><td>ceo skup</td><td>nađe sve</td><td>radi</td><td>ne</td></tr>
          <tr><td>svoje mesto</td><td>ceo skup, u nizu</td><td>nađe sve</td><td>vrti se zauvek bez provere</td><td>da</td></tr>
          <tr><td>XOR</td><td>jedan broj</td><td>pogrešno</td><td>pogrešno</td><td>ne</td></tr>
          <tr><td>Gausov zbir</td><td>jedan broj</td><td>pogrešno</td><td>pogrešno</td><td>ne</td></tr></tbody></table>
          <p>Prva tri znaju tačno koji su brojevi viđeni. Poslednja dva pamte samo jedan broj o celom skupu, i to je dovoljno jedino zato što se traži jedna nepoznata.</p>`],
        ["Kad nedostaju dva", `
          <p>Jedan zbir daje jednu jednačinu, a nepoznate su dve. Dodaj i zbir kvadrata, pa se iz a + b i a² + b² izračunaju oba. Drugi put je XOR: on daje a ^ b, a po bilo kom bitu u kom se razlikuju svi brojevi se podele na dve grupe, kao u ${problem("0260_single_number_3", "zadatku 260")}. U svakoj tada nedostaje po jedan.</p>`],
        ["Isto u stvarnom svetu", `
          <p>Računi se izdaju sa rednim brojevima, i pita se koji nedostaje. Zbir je tu loš izbor: ne zna se unapred da nedostaje baš jedan, a ponekad je neki upisan dvaput. Tada se brojevi urede, pa se u jednom prolazu ispišu sve rupe, kao u ${problem("0163_missing_ranges", "zadatku 163")}. Ideja „jedan sažetak umesto celog skupa“ ipak živi drugde: RAID 5 čuva XOR svih diskova, pa kad jedan otkaže, njegov sadržaj se izračuna iz ostalih. I tamo važi isto ograničenje, najviše jedan.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Gruba sila.</b> Za svaki broj od 0 do n pretraži ceo niz, O(n²). Služi u testovima kao merilo, a na stranici ne bi pokazala ništa novo.</li>
          <li><b><code>HashSet</code>.</b> Ista ideja kao tabela, uz računanje heša za svaki broj.</li>
          <li><b>Binarna pretraga po vrednosti.</b> Prebroj koliko je brojeva manjih od sredine; ako ih je manje nego što treba, rupa je levo. O(n log n) bez dodatne memorije i bez izmene niza, dakle sporije od zbira. Izmerena je samo binarna pretraga za uređen niz.</li>
          <li><b>Oduzimanje usput</b>, <code>acc += i - x</code>. Isto što i zbir, samo je međurezultat obično manji.</li></ul>`],
      ],
    },
  });
})();
