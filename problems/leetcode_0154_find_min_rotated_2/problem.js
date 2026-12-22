// Find Minimum in Rotated Sorted Array II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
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
    lead: "Neopadajući niz je presečen na jednom mestu i delovi su zamenili mesta. Brojevi smeju da se <b>ponavljaju</b>. Nađi najmanji broj.",
    frames({ nums }) {
      const n = nums.length, k = breakAt(nums), f = [], low = smallest(nums), same = nums.map((x, i) => (x === nums[0] ? i : -1)).filter((i) => i >= 0);
      f.push({ say: `Niz ima ${numbers(n)}. Nekada je bio neopadajući, pa je zarotiran: nekoliko brojeva sa početka je premešteno na kraj. Ne zna se koliko.` });
      f.push({ cut: k, say: k < 0 ? "Ovde prekida nema: niz je ostao neopadajući. I to je dozvoljeno." : `Prekid je između ${nums[k - 1]} i ${nums[k]}. To je jedino mesto gde niz opada.` });
      if (same.length > 1) f.push({ cut: k, same, say: `Broj ${nums[0]} se ponavlja. ${nums[0] === nums[n - 1] && k > 0 ? "Stoji i na početku i na kraju, dakle sa <b>obe strane prekida</b>. Ko pogleda samo prvi, srednji i poslednji broj, ne može da zna na kojoj je strani prekid." : "Ovde su svi ispred prekida, pa ne smetaju. Smetali bi da isti broj stoji i na kraju."}` });
      f.push({ cut: k, hit: low, answer: low, say: `Najmanji broj je ${code(low)}${k < 0 ? ", na početku" : ", odmah iza prekida"}. Jednakih najmanjih može da bude više; vraća se samo vrednost.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [...header(null), ...row(nums, Y, (i) => (f.hit != null ? (nums[i] === f.hit ? "found" : "idle") : f.same?.includes(i) ? "compare" : "idle"))];
      if (f.cut > 0) m.push(cutMark(f.cut, n));
      return [...m, ...note(244, f.hit != null ? `najmanji: ${f.hit}` : "")];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Ovo je nastavak zadatka <a href="../leetcode_0153_find_min_rotated/index.html">Find Minimum in Rotated Sorted Array</a>, sa jednom izmenom: brojevi ne moraju da budu različiti. Zadatak pita i da li to utiče na složenost. Utiče, i to u najgorem slučaju do kraja.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>nums = [1, 3, 5]          ->  1
nums = [2, 2, 2, 0, 1]    ->  0</pre>`],
      ["Šta duplikati kvare", `
        <p>Kad su brojevi različiti, broj manji od prvog je sigurno iza prekida, a veći ili jednak ispred. Sa duplikatima broj <b>jednak</b> prvom može da bude sa obe strane:</p>
        <pre>[3, 3, 1, 3]    prekid levo od sredine
[3, 1, 3, 3, 3] prekid takođe levo, a sredina i krajevi su isti</pre>
        <p>Kad su prvi, srednji i poslednji jednaki, polovljenje ne zna kuda dalje.</p>`],
      ["Zašto bolje od O(n) ne može", `
        <p>Uzmi n jedinica i na bilo koje mesto stavi jednu nulu. Gde god da je, niz je ispravno zarotiran neopadajući niz: <code>[1, 1, 0, 1, 1]</code> je <code>[0, 1, 1, 1, 1]</code> rotiran za tri mesta. Odgovor je 0 samo ako se nula vidi.</p>
        <p>Zamisli program koji pogleda manje od n mesta. Ako na svim pogledanim mestima nađe jedinicu, ne zna da li je nula na nekom nepogledanom, jer su oba niza dozvoljena. Mora da pogodi, i za neki od ta dva niza pogreši. Zato svaki ispravan program u najgorem slučaju gleda <b>sva</b> mesta: O(n) je donja granica, ne slabost nekog rešenja.</p>
        <p>To ne znači da je svejedno šta se radi. Na nizovima sa malo ponavljanja polovljenje i dalje vredi, a i u najgorem slučaju neki prolazi koštaju manje po broju od drugih.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>niz ima između 1 i 5.000 brojeva;</li>
        <li>brojevi su između −5.000 i 5.000 i smeju da se ponavljaju;</li>
        <li>niz je zaista zarotiran neopadajući niz, pa prekid postoji najviše jedan.</li></ul>`],
      ["Četiri načina", `
        <ol><li>redom: pogledaj sve;</li>
        <li>polovine: uređen deo odmah daje svoj najmanji, ostali se dele;</li>
        <li>poslednji: polovljenje, a kad su sredina i kraj isti, otpada kraj;</li>
        <li>bez kraja: skini kraj jednak prvom, pa jedno polovljenje bez izuzetaka.</li></ol>
        <p>O samom obliku niza piše na stranici ${concept("rotiran-niz", "Rotiran niz")}.</p>`],
    ],
  };

  // ---------- 1. redom ----------
  const linear = {
    id: "redom", tab: "1. Redom", name: "Redom", file: "linear_scan", title: "Pogledaj sve brojeve redom", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Ide se od prvog do poslednjeg i pamti se najmanji. Uređenost se ne koristi.",
    pro: "Jedan red koda, a u najgorem slučaju bolje ionako ne može", con: "Uvek O(n), i kad ponavljanja ne smetaju",
    why: [["Prednost", "Ne zavisi od toga kako su duplikati raspoređeni."], ["Mana", "Na dugom nizu sa malo ponavljanja radi mnogo više nego što treba."]],
    frames({ nums }) {
      const HL = "nums.into_iter().min().unwrap()", n = nums.length, f = [];
      let best = nums[0], at = 0;
      f.push({ at: 0, best, bestAt: 0, c: 1, hl: [HL], say: `Prvi broj je ${nums[0]}, i on je za sada najmanji. ${code("min")} prolazi kroz ceo niz.` });
      for (let i = 1; i < n; i++) {
        const up = nums[i] < best; if (up) { best = nums[i]; at = i; }
        f.push({ at: i, best, bestAt: at, c: i + 1, up, hl: [HL], say: up ? `${nums[i]} je manje od dosadašnjeg najmanjeg, pa je sada on najmanji.` : nums[i] === best ? `${nums[i]} je jednako najmanjem. Ništa se ne menja.` : `${nums[i]} nije manje od ${best}.` });
      }
      f.push({ at: null, best, bestAt: at, c: n, done: true, answer: best, hl: [HL], say: `Pogledani su svi brojevi, njih ${n}. Najmanji je ${code(best)}.` });
      return f;
    },
    draw: (f, { nums }) => [...header(f.c, `najmanji: ${f.best}`), ...row(nums, Y, (i) => (i === f.bestAt ? (f.done || f.up ? "found" : "compare") : i === f.at ? "active" : f.at != null && i < f.at ? "dim" : f.done ? "dim" : "idle")), ...(f.at != null ? [below("i", f.at, nums.length)] : []), ...note(268, f.done ? `odgovor: ${f.best}` : "")],
    article: [
      ["Ideja", `
        <p>Najmanji broj se nalazi tako što se pogledaju svi. Nikakvo svojstvo niza nije potrebno, pa ni duplikati nemaju šta da pokvare.</p>`],
      ["Zašto ovde nije loš izbor", `
        <p>U zadatku sa različitim brojevima ovo rešenje nije zadovoljavalo, jer se tražilo O(log n). Ovde je u najgorem slučaju O(n) granica za <b>svako</b> rešenje. Po složenosti najgoreg slučaja sva četiri su jednaka.</p>`],
      ["Kako radi u praksi", `
        <p>Petlja nema grananje koje zavisi od podataka, a <code>min</code> za brojeve prevodilac obradi po nekoliko odjednom. Zato je na kratkim nizovima najbrže od svega. Na dugim nizovima sa malo ponavljanja polovljenje ga ipak prestigne.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Tačno n − 1 poređenja, kakav god da je niz.</p>
        <p><b>Dodatna memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <p><code>into_iter</code> troši vektor, pa <code>min</code> vraća sam broj. Vraća ga u <code>Option</code>, jer prazan niz nema najmanji, a <code>unwrap</code> je bezbedan jer niz ima bar jedan broj.</p>`],
    ],
  };

  // ---------- 2. polovine ----------
  const CS = 42, RY = 52, DY = 58;
  const halves = {
    id: "polovine", tab: "2. Polovine", name: "Polovine", file: "halves", title: "Ako se ne zna, pogledaj obe polovine", height: 380,
    time: "O(n)", space: "O(log n)",
    lead: "Ako je prvi broj dela <b>manji</b> od poslednjeg, deo je uređen i najmanji je prvi. Inače, pa i kad su jednaki, deo se podeli na dva, i manji od dva odgovora je odgovor.",
    pro: "Jednostavno pravilo, lako se proveri da je tačno", con: "Kad su skoro svi isti, deli se do pojedinačnih brojeva, uz poziv za svaki",
    why: [["Prednost", "Isto pravilo kao bez duplikata, samo sa strogim poređenjem."], ["Mana", "Na nizu od istih brojeva oko 2n poziva."]],
    frames({ nums }) {
      const f = [], parts = [];
      let calls = 0, flat = 0;
      const snap = (o) => f.push({ parts: parts.map((p) => ({ ...p })), calls, ...o });
      const go = (a, z, d) => {
        const p = { d, a, z, s: "active" }, first = nums[a], last = nums[z - 1];
        parts.push(p); calls++;
        const what = z - a === 1 ? `Deo ima samo broj ${first}` : `Deo počinje sa ${first}, a završava se sa ${last}`;
        if (first < last || z - a === 1) {
          p.s = "seen"; p.hit = a;
          snap({ text: z - a === 1 ? `jedan broj: ${first}` : `${first} < ${last}: uređeno`, hl: ["if first < last || part.len() == 1 {"], say: `${what}. ${z - a === 1 ? "Jedan broj je sam svoj najmanji." : `Poslednji je veći, pa prekida nema i najmanji je prvi, ${first}.`}` });
          return first;
        }
        const m = a + ((z - a) >> 1);
        snap({ text: `${first} ${first === last ? "=" : ">"} ${last}: ${first === last ? "ne zna se" : "ima prekid"}`, hl: ["let (left, right) = part.split_at(part.len() / 2);"], say: `${what}. ${first === last ? (flat++ ? "Opet isti, pa se deli." : "Isti su, a to ne govori ništa: deo može da bude uređen, a može da ima prekid i da se vrati na istu vrednost. Zato se deli.") : "Prvi je veći, pa je prekid unutra. Deli se."}` });
        p.s = "dim";
        const l = go(a, m, d + 1), r = go(m, z, d + 1), v = Math.min(l, r);
        p.s = "seen"; p.hit = a + nums.slice(a, z).indexOf(v);
        snap({ text: `min(${l}, ${r}) = ${v}`, hl: ["smallest(left).min(smallest(right))"], say: `Leva polovina je vratila ${l}, desna ${r}. Manji od ta dva je najmanji u ovom delu.` });
        return v;
      };
      const ans = go(0, nums.length, 0);
      snap({ text: `odgovor: ${ans}`, answer: ans, done: true, hl: ["smallest(&nums)"], say: `Najmanji broj je ${code(ans)}. Poziva je bilo ${calls}, za ${numbers(nums.length)}.${flat ? " Svaki deo sa istim krajevima je morao da se podeli." : ""}` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, x = (i) => (W - n * 52 + 10) / 2 + i * 52, m = [mark.text("count", 24, 32, `poziva: ${f.calls}`, { cls: "label", size: 15 })];
      for (const p of f.parts) for (let i = p.a; i < p.z; i++) m.push(mark.cell(`d${p.d}_${i}`, x(i), RY + p.d * DY, CS, CS, nums[i], { size: 18, state: p.hit != null ? (i === p.hit ? "found" : "seen") : p.s }));
      return [...m, ...note(362, f.text)];
    },
    article: [
      ["Ideja", `
        <p>${concept("podeli-pa-vladaj", "Podeli pa vladaj")}, kao u <a href="../leetcode_0153_find_min_rotated/index.html#polovine">zadatku bez ponavljanja</a>: uređen deo se reši odmah, ostali se dele. Razlika je samo u tome kako se uređen deo prepoznaje.</p>`],
      ["Zašto strogo manje", `
        <p>Ako je prvi broj dela manji od poslednjeg, prekida nema: iza prekida nijedan broj nije veći od prvog. Ali ako su jednaki, može i ovako i onako: <code>[1, 1, 1]</code> je uređen, a <code>[1, 0, 1]</code> nije. Zato jednakost mora da vodi u deljenje.</p>`],
      ["Kad se gubi brzina", `
        <p>Kad su skoro svi brojevi isti, skoro svaki deo ima jednake krajeve, pa se deli do pojedinačnih brojeva. Poziva je tada oko 2n. Na nizu sa malo ponavljanja, posle podele je bar jedna polovina prepoznata kao uređena, i ostaje O(log n).</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n) u najgorem slučaju</b>, obično O(log n).</p>
        <p><b>Memorija, O(log n)</b>, za pozive koji čekaju. Deo se svaki put prepolovi, pa za 5.000 brojeva dubina nije veća od 14.</p>`],
      ["Detalji u Rustu", `
        <p>Uslov <code>part.len() == 1</code> je neophodan: deo od jednog broja ima jednake krajeve, a polovina od njega je prazan deo. Bez tog uslova bi se pozivi nastavili, ili bi <code>part[0]</code> pao na praznom delu. ${concept("split-at", "split_at")} deli ${concept("isecak", "isečak")} bez kopiranja.</p>`],
    ],
  };

  // ---------- 3. poslednji ----------
  const last = {
    id: "poslednji", tab: "3. Poređenje sa poslednjim", name: "Poređenje sa poslednjim", file: "compare_last", title: "Kad su sredina i kraj isti, otpada kraj", height: 310,
    time: "O(n)", space: "O(1)",
    lead: "Sredina veća od kraja: prekid je desno. Manja: najmanji nije desno od sredine. Jednaka: ne zna se, ali kraj sme da otpadne, jer ista vrednost ostaje na sredini.",
    pro: "Najpoznatije rešenje; od verzije bez ponavljanja se razlikuje za jedan red", con: "Na dugom nizu istih brojeva svaki krug odbaci samo jedno mesto",
    why: [["Prednost", "Jednostavno, i bez dodatne memorije."], ["Mana", "U najgorem slučaju n krugova, svaki sa skokom koji procesor ne može da pogodi."]],
    frames({ nums }) {
      const n = nums.length, f = [];
      let low = 0, high = n - 1, c = 0, eq = 0;
      f.push({ low, high, c, hl: ["let (mut low, mut high) = (0, nums.len() - 1);"], say: "Najmanji broj je negde između low i high, sa oba kraja. Na početku je to ceo niz." });
      while (low < high) {
        const m = low + ((high - low) >> 1), v = nums[m], z = nums[high];
        c += 2;
        if (v > z) {
          f.push({ low, high, m, c, text: `${v} > ${z}`, drop: [low, m], hl: ["Ordering::Greater => low = middle + 1,"], say: `Sredina je ${v}, kraj dela ${z}. Sredina je veća, pa je prekid desno od nje. Sredina i sve levo otpadaju.` });
          low = m + 1;
        } else if (v < z) {
          f.push({ low, high, m, c, text: `${v} < ${z}`, drop: [m + 1, high], hl: ["Ordering::Less => high = middle,"], say: `Sredina je ${v}, kraj dela ${z}. Sredina je manja, pa od nje do kraja niz ne opada. Sve desno od nje otpada, a ona ostaje.` });
          high = m;
        } else {
          f.push({ low, high, m, c, text: `${v} = ${z}`, drop: [high, high], hl: ["Ordering::Equal => high -= 1,"], say: eq++ ? `Opet su sredina i kraj isti, ${v}. Otpada samo kraj.` : `Sredina i kraj su isti, ${v}. Prekid može da bude i levo i desno od sredine, i odavde se to ne vidi. Sigurno je samo jedno: ako je ${v} najmanji, ostaje na sredini. Zato sme da otpadne kraj, i to je sve što se iz ovog kruga saznalo.` });
          high -= 1;
        }
      }
      f.push({ low, high, c, done: true, answer: nums[low], text: `odgovor: ${nums[low]}`, hl: ["nums[low]"], say: `Ostalo je samo mesto ${low}. Najmanji broj je ${code(nums[low])}. Pogledano je ${c} mesta${eq ? `, a ${eq} ${plural(eq, "krug je", "kruga su", "krugova je")} skratio deo samo za jedan` : ""}.` });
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
        <p>Isto polovljenje kao u <a href="../leetcode_0153_find_min_rotated/index.html#poslednji">zadatku bez ponavljanja</a>, sa trećim slučajem za jednakost. Poređenje daje ${concept("ordering", "Ordering")}, pa <code>match</code> ima tačno tri grane.</p>`],
      ["Zašto sme da otpadne kraj", `
        <p>Kraj ima istu vrednost kao sredina, a sredina ostaje u delu. Ako je ta vrednost najmanja, ona se i dalje nalazi u delu. Ako nije, kraj ionako nije bio potreban. Odgovor je vrednost, a ne mesto, pa nije važno koja se od dve jednake zadrži.</p>`],
      ["Zašto ne low += 1", `
        <p>Početak ne sme da otpadne na isti način. U nizu <code>[0, 1, 1]</code> su sredina i kraj 1, a pomeranje početka bi izbacilo baš nulu. Sredina je jednaka kraju, a ne početku, pa samo kraj ima u delu zamenu iste vrednosti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n) u najgorem slučaju.</b> Kod niza od samih jednakih brojeva svaki krug odbaci jedno mesto, pa krugova ima n − 1. Za 5.000 brojeva to je oko 5.000 krugova, umesto 13.</p>
        <p>Čim se naiđe na krug u kom se sredina i kraj razlikuju, opet otpada polovina. Zato je na nizovima sa malo ponavljanja O(log n).</p>
        <p><b>Dodatna memorija, O(1).</b></p>`],
      ["Zamke", `
        <ul><li><b>Poređenje sa prvim umesto sa poslednjim.</b> Sa duplikatima je još nezgodnije: prvi broj može da bude jednak sredini i kad je prekid desno i kad je levo, a ni niz bez rotacije se ne razlikuje.</li>
        <li><b><code>high -= 1</code> ne pada ispod nule.</b> U petlji je <code>low &lt; high</code>, pa je <code>high</code> bar 1.</li></ul>`],
    ],
  };

  // ---------- 4. bez kraja ----------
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
  const trim = {
    id: "bez_kraja", tab: "4. Bez kraja", name: "Bez kraja", file: "trimmed_tail", best: true, technique: ["Binary search"], title: "Skini kraj jednak prvom, pa nađi granicu", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Smetaju samo brojevi jednaki prvom koji stoje <b>iza</b> prekida, a oni su uvek na samom kraju. Kad se skinu, granicu nalazi polovljenje kao da ponavljanja nema.",
    pro: "Duplikati se reše jednom, na početku; dug kraj se skida po 16 brojeva", con: "Dug kraj jednak prvom ipak mora da se prođe",
    why: [["Zašto je izabrano", "U najgorem slučaju O(n), kao i svako drugo, a u merenju najbrže u sva tri rasporeda na svim dužinama od 300 brojeva naviše."], ["Ključ", "Skinuti brojevi su jednaki prvom, a prvi ostaje. Najmanja vrednost se ne gubi."]],
    frames({ nums }) {
      const n = nums.length, first = nums[0], f = [];
      let end = n, c = 1;
      f.push({ end, c, at: 0, hl: ["let first = nums[0];"], say: `Prvi broj je ${first}. Broj manji od njega je iza prekida, a veći ispred. Nejasno je samo za brojeve koji su mu <b>jednaki</b>.` });
      f.push({ end, c, at: 0, hl: ["for tail in nums.rchunks_exact(16) {"], say: `Dug kraj se skida po 16 brojeva odjednom. Ovaj niz ima ${numbers(n)}, pa nema nijedne cele grupe i petlja se ne izvrši. Ostaje skidanje jednog po jednog.` });
      while (end > 0 && nums[end - 1] === first) {
        end--; c++;
        f.push({ end, c, cut: end, text: `${first} = ${first}: otpada`, hl: [".rposition(|&x| x != first)"], say: end === 0 ? `I poslednji preostali je ${first}: svi su isti.` : `Poslednji je ${first}, isti kao prvi. ${end === n - 1 ? "Sme da otpadne: ako je to najmanja vrednost, ostaje na mestu 0." : "I on otpada."}` });
      }
      if (end === 0) { end = 1; f.push({ end, c, hl: [".map_or(1, |i| i + 1);"], say: `Nijedan se ne razlikuje od prvog, pa ${code("rposition")} vraća ${code("None")}. Ostaje samo prvi broj.` }); }
      else { c++; f.push({ end, c, at: end - 1, text: `${nums[end - 1]} ≠ ${first}: ostaje`, hl: [".rposition(|&x| x != first)"], say: `${nums[end - 1]} se razlikuje od ${first}, pa se tu staje. ${end === n ? "Ništa nije ni skinuto." : `Skinuto je ${n - end}, a ostalo ${end}.`} Sada su iza prekida samo brojevi <b>manji</b> od ${first}.` }); }
      const rest = nums.slice(0, end);
      f.push({ end, c, yes: true, hl: ["let rest = &nums[..end];"], say: `Ispod svakog preostalog broja je odgovor na pitanje „da li je bar ${first}?“. Ispred prekida piše „da“, iza „ne“, i to se menja samo jednom.` });
      const base = halve(end, (m) => rest[m] >= first, ({ base, size, m, right }) => {
        c++;
        f.push({ end, c, yes: true, lo: base, hi: base + size, m, text: `${rest[m]} ${right ? "≥" : "<"} ${first}`, hl: ["let pivot = rest.partition_point(|&x| x >= first);"], say: `Na sredini, na mestu ${m}, je ${rest[m]}. ${right ? `To nije manje od ${first}, pa levo otpada.` : `To je manje od ${first}, pa je već iza prekida. Desno otpada.`}` });
      });
      c++;
      const pivot = base + (rest[base] >= first ? 1 : 0), out = pivot < end ? rest[pivot] : first;
      f.push({ end, c, yes: true, pivot, done: true, answer: out, text: `odgovor: ${out}`, hl: ["rest.get(pivot).copied().unwrap_or(first)"], say: pivot < end ? `Granica je na mestu ${pivot}, a tamo je ${rest[pivot]}: prvi broj iza prekida, dakle najmanji. Odgovor je ${code(out)}.` : `Granica je ${end}, iza kraja preostalog dela: prekida nema. Najmanji je prvi broj, ${code(first)}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, first = nums[0];
      const m = [...header(f.c, f.done ? `najmanji: ${f.answer}` : ""), ...row(nums, Y, (i) => (i === f.cut ? "compare" : i >= f.end ? "ghost" : f.done ? (nums[i] === f.answer && (f.pivot < f.end ? i === f.pivot : i === 0) ? "found" : "dim") : f.lo != null && (i < f.lo || i >= f.hi) ? "dim" : i === f.m || i === f.at ? "active" : "idle"))];
      if (f.yes) for (let i = 0; i < f.end; i++) m.push(mark.text("k" + i, mid(i, n), Y + 106, nums[i] >= first ? "da" : "ne", { anchor: "middle", cls: "label", size: 15 }));
      if (f.m != null && !f.done) m.push(above("middle", f.m, n, "sredina"));
      if (f.end < n && !f.done) m.push(mark.pointer("end", mid(f.end, n), Y + 86, "end", { state: "compare" }));
      if (f.pivot != null) m.push(mark.pointer("pivot", f.pivot < n ? mid(f.pivot, n) : left(n - 1, n) + S + GAP, Y + 120, "pivot", { state: "compare" }));
      return [...m, ...note(306, f.text)];
    },
    article: [
      ["Ideja", `
        <p>U zadatku bez ponavljanja je izabrano rešenje tražilo <a href="../leetcode_0153_find_min_rotated/index.html#granica">granicu</a> između brojeva koji nisu manji od prvog i onih koji jesu. Sa ponavljanjima to pogreši samo za brojeve jednake prvom koji stoje iza prekida. Njih treba skinuti pre pretrage.</p>`],
      ["Zašto su baš na kraju", `
        <p>Iza prekida niz ne opada, i nijedan broj tamo nije veći od prvog. Ako je neki jednak prvom, jednaki su i svi posle njega. Dakle, jednaki prvom iza prekida čine <b>neprekidan kraj</b> niza. Brojevi jednaki prvom ispred prekida ne smetaju: za njih „da li je bar koliki prvi?“ kaže „da“, i to je tačno.</p>`],
      ["Zašto se ništa ne gubi", `
        <p>Svaki skinut broj je jednak prvom, a prvi ostaje. Ako je baš ta vrednost najmanja, rešenje je vraća preko <code>unwrap_or(first)</code>. Ako su svi isti, ostaje samo prvi, i on je odgovor.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k + log n)</b>, gde je k dužina kraja jednakog prvom. Ako kraj nije jednak početku, k je nula i ostaje samo polovljenje: za 5.000 brojeva oko 13 koraka.</p>
        <p><b>U najgorem slučaju je k skoro n</b>, pa je to O(n), kao kod svakog rešenja. Ali to je onda prolaz redom kroz memoriju, po 16 brojeva, bez skoka u svakom koraku.</p>
        <p><b>Dodatna memorija, O(1).</b></p>`],
      ["Zašto po 16 brojeva", `
        <p>Sam ${concept("rposition", "rposition")} bi bio dovoljan i tačan. Ali on posle svakog broja pita da li da stane, pa prevodilac ne može da obradi više njih odjednom. U grupi od 16 se ne pita ništa: XOR svakog broja sa prvim je nula samo ako su jednaki, a OR skupi sve razlike. Tek na kraju grupe sledi jedno pitanje. Isti trik je korišćen u <a href="../leetcode_0081_search_rotated_2/index.html#bez_kraja">zadatku 81</a>.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>rchunks_exact(16)</code> deli niz na grupe od 16, <b>od kraja</b>. Višak na početku, kraći od 16, preskače. Vidi ${concept("chunks-exact", "chunks_exact")}.</li>
        <li><code>map_or(1, |i| i + 1)</code>: ako nijedan broj nije različit od prvog, ostavi jedan; inače ostavi sve do poslednjeg različitog.</li>
        <li><code>get(pivot)</code> vraća <code>None</code> kad je granica iza kraja, i tada <code>unwrap_or(first)</code> daje prvi broj. Vidi ${concept("get", "get")}.</li></ul>`],
    ],
  };

  LC.start({
    number: 154, title: "Find Minimum in Rotated Sorted Array II", difficulty: "Teško", url: "https://leetcode.com/problems/find-minimum-in-rotated-sorted-array-ii/",
    meta: {
      date: "2026-12-17",
      card: "opseg-u-uredjenom",
      summary: "Nađi najmanji broj u zarotiranom neopadajućem nizu u kom brojevi smeju da se ponavljaju.",
      topics: ["Binary search", "Array", "Rotated array"],
      techniques: ["Binary search", "Divide and conquer", "Recursion"],
      structures: ["Vec"],
      rust: ["chunks_exact", "fold", "get", "Slice", "Ordering", "partition_point", "rposition", "split_at"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 30 }],
      presets: [
        { label: "Krajevi i sredina isti", values: { nums: "3, 1, 3, 3, 3, 3, 3" } },
        { label: "LeetCode 1", values: { nums: "1, 3, 5" } },
        { label: "LeetCode 2", values: { nums: "2, 2, 2, 0, 1" } },
        { label: "Jedan manji, najgori slučaj", values: { nums: "4, 4, 4, 4, 4, 4, 1, 4, 4, 4" } },
        { label: "Svi isti", values: { nums: "5, 5, 5, 5" } },
        { label: "Prekid desno", values: { nums: "2, 2, 3, 4, 5, 6, 0, 1, 2" } },
      ],
      parse(v) {
        const int = (t) => { if (!/^-?\d+$/.test(t)) throw new Error(`„${t}“ nije ceo broj.`); if (Math.abs(+t) > 999) throw new Error("Za prikaz treba broj između −999 i 999."); return +t || 0; };
        const nums = v.nums.replaceAll("−", "-").split(/[\s,;[\]]+/).filter(Boolean).map(int);
        if (nums.length < 1 || nums.length > 10) throw new Error("Za prikaz treba od 1 do 10 brojeva.");
        const drops = nums.filter((x, i) => x < nums.at(i - 1)).length;
        if (drops > 1) throw new Error("Ovo nije zarotiran neopadajući niz: opada na više od jednog mesta.");
        return { nums };
      },
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n), n = 1 + r(10), span = 1 + r(6);
        const a = Array.from({ length: n }, () => r(span)).sort((x, y) => x - y), k = r(n);
        return { nums: [...a.slice(k), ...a.slice(0, k)] };
      },
      valid: ({ nums }, ans) => ans === smallest(nums),
    },
    scenes: [task, linear, halves, last, trim],
    compare: {
      nLabel: "broj elemenata",
      race: [10, 100, 1000, 5000],
      layouts: [["random", "malo ponavljanja"], ["few", "pet vrednosti"], ["flat", "svi isti osim jednog"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija svoj niz sa svojom rotacijom, inače bi procesor grananja naučio napamet. U trećem rasporedu je niz od istih brojeva sa jednim manjim na slučajnom mestu: to je najgori slučaj. Pravljenje i oslobađanje niza se ne mere. Zadatak dozvoljava najviše 5.000 brojeva.",
      verdictTitle: "Izabrano: bez kraja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), ns = (v) => `${round(v)} ns`, x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const r = at("random", 5000), w = at("flat", 5000), fw = at("few", 5000);
        const names = { random: "malo ponavljanja", few: "pet vrednosti", flat: "svi isti osim jednog" };
        const lost = Object.keys(names).map((l) => { const q = bench[l].filter((row) => row.trimmed_tail > row.linear_scan * 1.03).map((row) => row.n); return q.length ? `${names[l]}: do ${num(Math.max(...q))} brojeva` : `${names[l]}: nigde`; }).join("; ");
        const s = at("random", 10);
        return `<p>U najgorem slučaju su sva četiri rešenja O(n), i bolje ne može, pa odlučuje merenje. Bez kraja je na dugim nizovima najbrže u sva tri rasporeda: za 5.000 brojeva ${ns(r.trimmed_tail)} kad ponavljanja ima malo, i ${ns(w.trimmed_tail)} u najgorem slučaju.</p>
        <ul><li><b>Zašto ne redom:</b> nikad ne koristi uređenost. Za 5.000 brojeva traje ${ns(r.linear_scan)} kad ponavljanja ima malo (${x(r.linear_scan, r.trimmed_tail)} puta duže), a ${ns(w.linear_scan)} u najgorem slučaju (${x(w.linear_scan, w.trimmed_tail)} puta). U najgorem slučaju bez kraja prođe samo kraj iza najmanjeg, a redom ceo niz.</li>
        <li><b>Zašto ne poređenje sa poslednjim:</b> na nizu sa malo ponavljanja ${x(r.compare_last, r.trimmed_tail)} puta duže, a u najgorem slučaju ${x(w.compare_last, w.trimmed_tail)} puta (${ns(w.compare_last)}): krug po krug, sa skokom koji se ne može pogoditi.</li>
        <li><b>Zašto ne polovine:</b> u najgorem slučaju ${x(w.halves, w.trimmed_tail)} puta duže, ${ns(w.halves)}, zbog poziva za svaki broj. Sa pet vrednosti ${x(fw.halves, fw.trimmed_tail)} puta.</li>
        <li><b>Gde izabrano gubi:</b> od prolaza redom na kratkim nizovima. Najveća merena dužina na kojoj prolaz vodi: ${lost}. Za 10 brojeva sa malo ponavljanja to je ${ns(s.trimmed_tail)} prema ${ns(s.linear_scan)}.</li></ul>`;
      },
      article: [
        ["Isti najgori slučaj, različito ponašanje", `
          <p>Sva četiri rešenja imaju istu oznaku O(n), a ipak se ne ponašaju isto:</p>
          <table><thead><tr><th>Rešenje</th><th>Ponavljanja ne smetaju</th><th>Svi isti osim jednog</th></tr></thead><tbody>
          <tr><td>Redom</td><td>O(n)</td><td>O(n), ceo niz</td></tr>
          <tr><td>Polovine</td><td>O(log n)</td><td>O(n), poziv po broju</td></tr>
          <tr><td>Poređenje sa poslednjim</td><td>O(log n)</td><td>O(n), krug sa skokom po broju</td></tr>
          <tr><td>Bez kraja</td><td>O(log n)</td><td>O(n), samo kraj, po 16</td></tr></tbody></table>`],
        ["Zašto se najgori slučaj ne može izbeći", `
          <p>Niz od samih istih brojeva sa jednim manjim može da sakrije taj broj na bilo koje mesto, a da niz ostane ispravno zarotiran. Dok se to mesto ne pogleda, ništa ne odaje gde je. Svaki program koji pogleda manje od n mesta može da se prevari, pa je O(n) donja granica.</p>
          <p>Uslov „svi brojevi su različiti“ iz <a href="../leetcode_0153_find_min_rotated/index.html">zadatka 153</a> zato nije sitnica: baš on polovljenje čini mogućim.</p>`],
        ["Duplikate reši jednom ili u svakom krugu", `
          <p>Poređenje sa poslednjim proverava jednakost u <b>svakom</b> krugu. Bez kraja je reši jednom, pre petlje, i posle toga zna da se smetnja više ne javlja. Kad izuzetak može da se ukloni pre glavne petlje, kod je kraći, a petlja brža. Isto je bilo u zadatku 81.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Kratki nizovi, do stotinak brojeva:</b> redom.</li>
          <li><b>Dugi nizovi:</b> bez kraja.</li>
          <li><b>Na razgovoru za posao:</b> poređenje sa poslednjim, uz objašnjenje zašto u najgorem slučaju postaje O(n) i zašto bolje ne može.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Skidanje na oba kraja.</b> Dok su prvi i poslednji isti, skini poslednji, pa reši kao bez ponavljanja. Ista ideja kao četvrto rešenje.</li>
          <li><b>Poređenje sa prvim u ručnoj petlji.</b> Mora posebno da hvata i niz bez rotacije i jednakost sa prvim, pa je duže, bez koristi.</li>
          <li><b>Pogađanje po slučajnom mestu</b> kad su krajevi isti. U proseku nekad pomaže, a u najgorem slučaju ništa ne menja.</li></ul>`],
      ],
    },
  });
})();
