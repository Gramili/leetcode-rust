// 3Sum Closest: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 58, GAP = 12;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const mid = (i, n) => left(i, n) + S / 2;
  const par = (x) => (x < 0 ? `(${x})` : x);
  const plus = (d) => d.map((x, i) => (i ? par(x) : x)).join(" + ");
  const total = (d) => d.reduce((a, b) => a + b, 0);
  const eq = (d) => `${plus(d)} = ${total(d)}`;
  const code = (t) => `<code>${t}</code>`;
  const dist = (a, b) => Math.abs(a - b);
  const sorted = (nums) => nums.map((v, id) => ({ v, id })).sort((a, b) => a.v - b.v || a.id - b.id);
  /** Nezavisno od scena: svi zbirovi podskupova od tačno tri elementa, preko bitova. */
  const allSums = (nums) => {
    const out = [];
    for (let bits = 0; bits < 1 << nums.length; bits++) { const t = nums.filter((_, i) => (bits >> i) & 1); if (t.length === 3) out.push(total(t)); }
    return out;
  };

  // ---------- zajedničko crtanje ----------
  const cells = (d, y, state) => d.map((e, i) => mark.cell("a" + e.id, left(i, d.length), y, S, S, e.v, { sub: i, size: 22, state: state(i) }));
  const head = (text, best, target) => [mark.text("count", 24, 32, text, { cls: "label", size: 15 }),
    mark.text("best", W - 24, 32, best == null ? `target = ${target}` : `target = ${target} · najbliži: ${best}`, { anchor: "end", cls: "strong", size: 16 })];
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 19 })] : []);
  /** Brojevna prava sa svim mogućim zbirovima: cilj iznad, zbir ispod, a debela linija je rastojanje najboljeg. */
  function axis(y, { nums, target }, best, cur, state) {
    const s = allSums(nums), lo = Math.min(target, ...s), hi = Math.max(target, ...s), span = Math.max(1, hi - lo);
    const x = (v) => 70 + ((v - lo) / span) * (W - 140), m = [mark.link("axis", 50, y, W - 50, y)];
    if (best != null && best !== target) m.push(mark.link("gap", x(best), y, x(target), y, { state: "found" }));
    m.push(mark.pointer("target", x(target), y - 5, "cilj", { down: true, state: "active" }));
    if (cur != null) m.push(mark.pointer("sum", x(cur), y + 5, `zbir ${cur}`, { state: state || "compare" }));
    return m;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 350,
    lead: "Dat je niz <code>nums</code> i broj <code>target</code>. Od svih zbirova tri broja sa različitih mesta vrati onaj koji je <b>najbliži</b> broju <code>target</code>.",
    frames(input) {
      const { nums, target } = input, d = nums.map((v, id) => ({ v, id })), n = nums.length, f = [];
      const sums = allSums(nums), all = [];
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) all.push({ t: [i, j, k], s: nums[i] + nums[j] + nums[k] });
      const win = all.reduce((a, b) => (dist(b.s, target) < dist(a.s, target) ? b : a)), vals = (e) => e.t.map((i) => nums[i]);
      f.push({ d, say: `Ulaz je niz od ${n} brojeva i <code>target = ${target}</code>. Bira se tri različita mesta i brojevi na njima se saberu. Na brojevnoj pravoj su cilj i zbir koji se trenutno gleda.` });
      f.push({ d, hit: all[0].t, st: "compare", cur: all[0].s, text: eq(vals(all[0])), say: `Prva tri mesta daju zbir ${all[0].s}. Od cilja je udaljen ${dist(all[0].s, target)}. Važno je samo <b>rastojanje</b>, a ne sa koje je strane.` });
      const other = all.filter((e) => dist(e.s, target) > dist(win.s, target) && (e.s - target) * (win.s - target) < 0).sort((a, b) => dist(a.s, target) - dist(b.s, target))[0];
      if (other) f.push({ d, hit: other.t, st: "compare", cur: other.s, text: eq(vals(other)), say: `Sa ${other.s > target ? "veće" : "manje"} strane je najbliži zbir ${other.s}, udaljen ${dist(other.s, target)}. Obe strane moraju da se proveravaju: ko traži samo najveći zbir koji ne prelazi cilj, ili samo najmanji koji ga prelazi, greši.` });
      f.push({ d, hit: win.t, st: "found", cur: win.s, best: win.s, text: eq(vals(win)), answer: [win.s], say: win.s === target ? `Zbir može da bude tačno ${target}. Rastojanje je nula, i to je odgovor.` : `Najbliži je zbir ${win.s}, udaljen ${dist(win.s, target)}. Tačan zbir ${target} ne postoji. Vraća se <b>sam zbir</b>, a ne rastojanje i ne tri broja. Izbora je bilo ${sums.length}.` });
      return f;
    },
    draw: (f, input) => [...head(`brojeva: ${f.d.length}`, f.best, input.target), ...cells(f.d, 64, (i) => (f.hit?.includes(i) ? f.st : "idle")), ...formula(184, f.text), ...axis(268, input, f.best, f.cur, f.st)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Imaš vaučer na određeni iznos i treba da izabereš tačno tri stvari. Zbir cena sme da bude i manji i veći, ali što bliži iznosu vaučera. Koliki je taj zbir?</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>nums = [-1, 2, 1, -4], target = 1   ->  2    (-1 + 2 + 1)
nums = [0, 0, 0],      target = 1   ->  0</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Niz ima od 3 do 500 brojeva.</b> Bar jedan zbir zato uvek postoji.</li>
        <li><b>Brojevi su između −1.000 i 1.000, a cilj između −10<sup>4</sup> i 10<sup>4</sup>.</b> Cilj može da bude i van domašaja: tri broja daju najviše 3.000.</li>
        <li><b>Odgovor je jedinstven.</b> Ne dešava se da dva različita zbira budu jednako daleko, jedan ispod, a drugi iznad cilja.</li></ul>`],
      ["U čemu je razlika od 3Sum", `
        <p>U zadatku <a href="../leetcode_0015_three_sum/index.html">3Sum</a> se tražio tačan zbir i sve trojke. Ovde je dovoljan jedan broj, ali pogodak možda ne postoji. Zato otpada jedna briga, a dolazi druga:</p>
        <ul><li>Duplikati ne smetaju. Ista trojka daje isti zbir, i ništa se ne kvari ako se pogleda dvaput.</li>
        <li>Pitanje „da li treći broj postoji?“ više ne pomaže. Heš skup odgovara samo sa da ili ne, a ovde treba znati ko je <b>u blizini</b>. Za to je potreban uređen niz.</li></ul>`],
      ["Rastojanje", `
        <p>Rastojanje zbira od cilja je <code>|zbir − target|</code>. Uz najbolji zbir se to rastojanje ne mora posebno pamtiti, jer se uvek može izračunati. Rešenja ga računaju metodom <a href="../../concepts/abs-diff.html">abs_diff</a>.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Početna vrednost najboljeg.</b> Nula ili <code>i32::MAX</code> izgledaju bezazleno. Ali nula možda uopšte nije mogući zbir, a računanje rastojanja od <code>i32::MAX</code> može da prekorači opseg. Najsigurnije je krenuti od zbira prva tri broja.</li>
        <li><b>Vraćeno rastojanje umesto zbira.</b></li>
        <li><b>Pamćenje samo poslednjeg zbira.</b> Pokazivači prođu pored najboljeg i nastave dalje. Zato se najbolji pamti usput.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Saberi svaku trojku i pamti najbliži zbir", height: 350,
    time: "O(n³)", space: "O(1)",
    lead: "Tri petlje prolaze kroz sve izbore tri mesta. Pamti se samo jedan broj: najbolji zbir do sada.",
    pro: "Kratko, bez sortiranja, i očigledno tačno", con: "Ništa ne zaključuje iz prethodnih zbirova",
    why: [["Prednost", "Niz se samo čita, i njegov redosled nije bitan."], ["Mana", "I kad je zbir već previše veliki, isprobavaju se i veći brojevi."]],
    frames(input) {
      const { nums, target } = input, d = nums.map((v, id) => ({ v, id })), n = nums.length, f = [];
      let best = nums[0] + nums[1] + nums[2], tries = 0;
      f.push({ d, best, cur: best, hit: [0, 1, 2], st: "active", tries, text: eq(nums.slice(0, 3)), hl: ["let mut best = nums[0] + nums[1] + nums[2]"], say: `Za početak je najbolji zbir prva tri broja, ${best}. To je pravi zbir, a ne izmišljena vrednost, pa ne može greškom da završi u rezultatu.` });
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const t = [nums[i], nums[j], nums[k]], s = total(t), better = dist(s, target) < dist(best, target), old = best;
        tries++;
        if (better) best = s;
        if (tries === 1) continue;
        f.push({ d, best, cur: s, hit: [i, j, k], st: better ? "found" : "compare", tries, text: eq(t), hl: better ? ["best = sum;"] : ["if sum.abs_diff(target) < best.abs_diff(target)"],
          say: better ? `Zbir ${s} je od cilja udaljen ${dist(s, target)}, a dosadašnji ${old} je ${dist(old, target)}. Pamti se novi.` : `Zbir ${s} je udaljen ${dist(s, target)}${s === best ? ", isto kao najbolji, jer je to isti zbir" : `, a najbolji ${dist(best, target)}. Ništa se ne menja`}.` });
      }
      f.push({ d, best, tries, answer: [best], text: `najbliži zbir = ${best}`, hl: ["let sum = nums[i] + nums[j] + nums[k]"], say: `Isprobano je svih ${tries} izbora. Najbliži zbir je ${best}. Petlje idu do kraja čak i kad se tačan zbir nađe odmah.` });
      return f;
    },
    draw: (f, input) => [...head(`isprobano trojki: ${f.tries}`, f.best, input.target), ...cells(f.d, 64, (i) => (f.hit?.includes(i) ? f.st : f.answer ? "dim" : "idle")), ...formula(184, f.text), ...axis(268, input, f.best, f.cur ?? f.best, f.answer ? "found" : f.st)],
    article: [
      ["Ideja", `
        <p>Saberi svaka tri broja sa različitih mesta i zapamti zbir koji je najbliži cilju. Uslov <code>i &lt; j &lt; k</code> obezbeđuje da se svaki izbor pogleda tačno jednom.</p>`],
      ["Zašto je jednostavnije nego kod 3Sum", `
        <p>Nema skupa i nema sortiranja. Dve jednake trojke ne smetaju, jer drugi put zbir nije bolji od zapamćenog. Zato je gruba sila ovde zaista bez dodatne memorije i niz se ni ne menja.</p>`],
      ["Početna vrednost", `
        <p><code>best</code> kreće od zbira prva tri broja. Zadatak garantuje da ih ima bar tri, pa je pristup bezbedan. Da toga nema, pošteno bi bilo koristiti <code>Option</code>, sa <code>None</code> kao početkom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n³).</b> Za 500 brojeva, koliko zadatak najviše dozvoljava, izbora je oko 20,7 miliona. To je mnogo, ali nije nemoguće: traje delić sekunde. Za nekoliko hiljada brojeva bi već bilo neupotrebljivo.</p>
        <p><b>Memorija, O(1).</b> Pamti se samo jedan broj.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>sum.abs_diff(target)</code> vraća rastojanje kao <code>u32</code>. Oblik <code>(sum - target).abs()</code> ovde bi radio, ali kod velikih brojeva oduzimanje može da prekorači opseg.</li>
        <li>Znak <code>&lt;</code> umesto <code>&lt;=</code> zadržava prvi od jednako dobrih zbirova. Rezultat je isti, a manje se upisuje.</li></ul>`],
    ],
  };

  // ---------- 2. binarna pretraga ----------
  const binary = {
    id: "binarna_pretraga", tab: "2. Binarna pretraga", name: "Binarna pretraga trećeg", file: "binary_search", title: "Za svaki par nađi najbolji treći broj", height: 380,
    time: "O(n² log n)", space: "O(1)",
    lead: "Kad su dva broja izabrana, zna se koliki bi treći trebalo da bude. U sortiranom nizu se mesto tog broja nalazi polovljenjem, a kandidati su samo dva suseda.",
    pro: "Treća petlja je zamenjena sa nekoliko poređenja", con: "Svaka pretraga kreće iz početka i ne pamti gde je prethodna stala",
    why: [["Prednost", "Svaki par se rešava nezavisno, pa je tačnost lako proveriti."], ["Mana", "Za susedne parove su odgovori blizu jedan drugog, a to se ne koristi."]],
    frames(input) {
      const { nums, target } = input, raw = nums.map((v, id) => ({ v, id })), d = sorted(nums), v = d.map((e) => e.v), n = d.length, f = [];
      f.push({ d: raw, pairs: 0, hl: ["let mut nums = nums"], say: "Za polovljenje je potreban uređen niz. Vraća se samo zbir, pa polazna mesta nisu bitna." });
      let best = v[0] + v[1] + v[2], pairs = 0, emptySaid = false, edgeSaid = false;
      f.push({ d, pairs, best, cur: best, hit: [0, 1, 2], st: "active", text: eq(v.slice(0, 3)), hl: ["nums.sort_unstable()", "let mut best = nums[0] + nums[1] + nums[2]"], say: `Niz je sortiran. Početni kandidat je zbir prva tri broja, ${best}. To je ujedno i najmanji mogući zbir.` });
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        if (j === n - 1) { if (!emptySaid) f.push({ d, pairs, best, i, j, text: "ostatak je prazan", hl: ["let rest = &nums[j + 1..]"], say: `Drugi broj je ${v[j]}, poslednji u nizu. Desno od njega nema ničega, pa je isečak <code>rest</code> prazan i taj par nema treći broj. Poseban uslov nije potreban.` }); emptySaid = true; continue; }
        const need = target - v[i] - v[j], rest = v.slice(j + 1), at = rest.filter((x) => x < need).length;
        const near = [at - 1, at].filter((k) => k >= 0 && k < rest.length), old = best;
        for (const k of near) if (dist(v[i] + v[j] + rest[k], target) < dist(best, target)) best = v[i] + v[j] + rest[k];
        pairs++;
        const first = pairs === 1;
        if (first) f.push({ d, pairs, best: old, i, j, text: `${target} − ${par(v[i])} − ${par(v[j])} = ${need}`, hl: ["let need = target - nums[i] - nums[j]"], say: `Prvi par je ${v[i]} i ${v[j]}. Da bi zbir bio tačno ${target}, treći broj bi morao da bude ${need}. Traži se samo desno od drugog, pa se nijedno mesto ne uzima dvaput.` });
        const pick = near.slice().sort((a, b) => dist(rest[a], need) - dist(rest[b], need))[0];
        const sum = v[i] + v[j] + rest[pick], edge = near.length === 1;
        f.push({ d, pairs, best, i, j, near: near.map((k) => j + 1 + k), pick: j + 1 + pick, cur: sum, st: best !== old ? "found" : "compare", text: `treba ${need}:  ${eq([v[i], v[j], rest[pick]])}`, hl: best !== old ? ["best = sum;"] : ["rest.partition_point(|&x| x < need)"],
          say: `${first ? "" : `Par ${v[i]} i ${v[j]} traži treći broj ${need}. `}${edge ? (at === 0 ? `Svi preostali su veći ili jednaki, pa je kandidat samo najmanji, ${rest[0]}.` : `Svi preostali su manji, pa je kandidat samo najveći, ${rest.at(-1)}.`) + (edgeSaid ? "" : " Na ivici postoji samo jedan sused.") : `${first ? "Polovljenjem se nađe gde bi on stajao. Najbliži je jedan od dva suseda tog mesta" : "Susedi su"}: ${rest[at - 1]} i ${rest[at]}.`} ${best !== old ? `Zbir ${best} je bliži od ${old} i pamti se.` : sum === best ? `Zbir je opet ${sum}.` : `Najbolji zbir ovog para je ${sum}, ali to nije bolje od ${best}.`}` });
        if (edge) edgeSaid = true;
      }
      f.push({ d, pairs, best, answer: [best], text: `najbliži zbir = ${best}`, hl: ["for j in i + 1..nums.len()"], say: `Pregledani su svi parovi koji imaju treći broj, njih ${pairs}. Najbliži zbir je ${best}.` });
      return f;
    },
    draw(f, input) {
      const n = f.d.length;
      const st = (k) => (f.answer ? "dim" : f.hit ? (f.hit.includes(k) ? f.st : "idle") : f.i == null ? "idle" : k === f.i || k === f.j ? "active" : k === f.pick ? f.st : f.near?.includes(k) ? "compare" : k < f.j ? "dim" : "idle");
      const m = [...head(`parova: ${f.pairs}`, f.best, input.target), ...cells(f.d, 64, st)];
      if (f.i != null) m.push(mark.pointer("i", mid(f.i, n), 148, "i", { state: "active" }), mark.pointer("j", mid(f.j, n), 148, "j", { state: "active" }));
      return [...m, ...formula(222, f.text), ...axis(300, input, f.best, f.answer ? f.best : f.cur, f.answer ? "found" : f.st)];
    },
    article: [
      ["Ideja", `
        <p>Gruba sila za svaki par isprobava sve preostale brojeve. A kad je par izabran, potreban treći broj je poznat: <code>need = target − nums[i] − nums[j]</code>. Ako postoji, rastojanje je nula. Ako ne postoji, najbolji je onaj koji mu je najbliži.</p>
        <p>U sortiranom nizu se mesto broja <code>need</code> nalazi <a href="../../concepts/binarna-pretraga.html">binarnom pretragom</a>, i kad njega samog u nizu nema.</p>`],
      ["Zašto su dovoljna dva suseda", `
        <p>Pretraga deli ostatak niza na dva dela: levo su brojevi manji od <code>need</code>, desno oni koji nisu. Od manjih je najbliži poslednji, jer je najveći među njima. Od ostalih je najbliži prvi. Svi drugi su dalji od bar jednog od ta dva.</p>
        <p>Na ivici jedan od suseda ne postoji. Tada je isečak sa kandidatima kraći, pa petlja ima samo jedan krug. Ako je ostatak prazan, nema nijedan.</p>`],
      ["Zašto heš skup ovde ne pomaže", `
        <p>U zadatku 3Sum je heš skup bio dobar, jer se pitalo da li tačno određen broj postoji. Heš namerno razbaca bliske vrednosti na razna mesta, pa iz njega ne može da se sazna ko je <b>najbliži</b>. Binarna pretraga to ume, jer se oslanja na redosled.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n² log n).</b> Parova ima n · (n − 1) / 2, i za svaki jedna pretraga. Za 500 brojeva to je 124.750 parova, sa najviše devet do deset poređenja po pretrazi. Gruba sila ih ima 20,7 miliona.</p>
        <p><b>Memorija, O(1)</b>: sortira se u mestu.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/partition-point.html">partition_point</a> vraća broj elemenata za koje uslov važi. Pošto su oni na početku, to je i mesto prvog za koji ne važi. Broj koji ne postoji nije poseban slučaj.</li>
        <li><code>rest[from..to]</code> je isečak od najviše dva broja oko tog mesta. <code>saturating_sub</code> ne da početku ispod nule, a <code>min</code> ne da kraju preko dužine. Obe granice su osigurane, pa pristup van niza nije moguć.</li>
        <li><code>binary_search</code> bi vratio <code>Ok</code> ili <code>Err</code>, oba sa mestom. Ovde ta razlika nije važna, pa je <code>partition_point</code> jednostavniji.</li></ul>`],
    ],
  };

  // ---------- 3. dva pokazivača ----------
  const pointers = {
    id: "dva_pokazivaca", tab: "3. Dva pokazivača", name: "Sortiranje i dva pokazivača", file: "two_pointers", best: true, technique: ["Sorting", "Two pointers"], title: "Približavaj se cilju sa obe strane", height: 390,
    time: "O(n²)", space: "O(1)",
    lead: "Isti postupak kao za 3Sum, uz jednu izmenu: svaki zbir na koji se naiđe se uporedi sa najboljim. Pogodak ne mora da postoji.",
    pro: "Svaki zbir govori i koliko je dobar i kuda dalje", con: "Traži obrazloženje zašto se najbolji zbir ne preskoči",
    why: [["Prednost", "Umesto pretrage iz početka, za sledeći korak se koristi ono što je prethodni pokazao."], ["Na šta paziti", "Najbolji zbir se poredi pre pomeranja pokazivača, u svakom krugu."]],
    frames(input) {
      const { nums, target } = input, raw = nums.map((v, id) => ({ v, id })), d = sorted(nums), v = d.map((e) => e.v), n = d.length, f = [];
      f.push({ d: raw, steps: 0, hl: ["let mut nums = nums"], say: "Da bi zbir govorio na koju stranu treba ići, niz mora da bude uređen." });
      let best = v[0] + v[1] + v[2], steps = 0, less = false, more = false;
      f.push({ d, steps, best, cur: best, hit: [0, 1, 2], st: "active", text: eq(v.slice(0, 3)), hl: ["nums.sort_unstable()", "let mut best = nums[0] + nums[1] + nums[2]"], say: `Posle sortiranja je početni kandidat zbir tri najmanja broja, ${best}.` });
      for (let i = 0; i < n - 2; i++) {
        let l = i + 1, r = n - 1;
        f.push({ d, steps, best, i, l, r, hl: ["let (mut l, mut r)"], text: `${v[i]} + L + R`, say: `Prvi broj je ${v[i]}. ${i ? "Pokazivači opet kreću sa krajeva ostatka." : "L kreće od najmanjeg preostalog, a R od najvećeg. Za razliku od 3Sum, jednaki prvi brojevi se ne moraju preskakati: ponovljen zbir ne kvari rezultat."}` });
        while (l < r) {
          const t = [v[i], v[l], v[r]], s = total(t), old = best, better = dist(s, target) < dist(best, target);
          steps++;
          if (better) best = s;
          const rate = better ? `Zbir ${s} je udaljen ${dist(s, target)}, bolje od dosadašnjeg ${old}, pa se pamti.` : s === best ? `Zbir je opet ${s}.` : `Zbir ${s} je udaljen ${dist(s, target)}, a najbolji je ${dist(best, target)}.`;
          if (s === target) { f.push({ d, steps, best, cur: s, i, l, r, st: "found", answer: [s], text: eq(t), hl: ["Ordering::Equal => return sum"], say: `Zbir je tačno ${target}. Rastojanje je nula, a bliže od toga ne postoji, pa se odmah vraća. Poređenja je bilo ${steps}.` }); return f; }
          if (s < target) { f.push({ d, steps, best, cur: s, i, l, r, st: better ? "found" : "compare", text: eq(t), hl: [...(better ? ["best = sum;"] : []), "Ordering::Less => l += 1"], say: `${rate} ${less ? "Manji je od cilja, pa L ide udesno." : `Manji je od cilja. Sa ${v[l]} i manjim desnim brojem zbir bi bio još manji, dakle dalji. Broj ${v[l]} je zato dao najbolje što može, i L ide udesno.`}` }); l++; less = true; }
          else { f.push({ d, steps, best, cur: s, i, l, r, st: better ? "found" : "compare", text: eq(t), hl: [...(better ? ["best = sum;"] : []), "Ordering::Greater => r -= 1"], say: `${rate} ${more ? "Veći je od cilja, pa R ide ulevo." : `Veći je od cilja. Sa ${v[r]} i većim levim brojem zbir bi bio još veći, dakle dalji, pa R ide ulevo.`}` }); r--; more = true; }
        }
      }
      f.push({ d, steps, best, answer: [best], text: `najbliži zbir = ${best}`, hl: ["for i in 0..nums.len() - 2"], say: `Isprobani su svi prvi brojevi posle kojih ostaju još bar dva. Najbliži zbir je ${best}. Poređenja je bilo ${steps}, a izbora tri mesta ima ${n * (n - 1) * (n - 2) / 6}.` });
      return f;
    },
    draw(f, input) {
      const n = f.d.length;
      const st = (k) => (f.hit ? (f.hit.includes(k) ? f.st : "idle") : f.i == null ? (f.answer ? "dim" : "idle") : k === f.i ? (f.st === "found" ? "found" : "active") : k === f.l || k === f.r ? f.st || "active" : k < f.l || k > f.r ? "dim" : "idle");
      const m = [...head(`poređenja: ${f.steps}`, f.best, input.target), ...cells(f.d, 64, st)];
      if (f.i != null) m.push(mark.pointer("i", mid(f.i, n), 148, "i", { state: "active" }), mark.pointer("l", mid(f.l, n), 148, "L", { state: "active" }), mark.pointer("r", mid(f.r, n), 148, "R", { state: "active" }));
      return [...m, ...formula(224, f.text), ...axis(304, input, f.best, f.cur ?? (f.answer ? f.best : null), f.answer ? "found" : f.st)];
    },
    article: [
      ["Ideja", `
        <p>Prvi broj bira petlja, a za ostala dva se koriste <a href="../../concepts/dva-pokazivaca.html">dva pokazivača</a>, kao u zadatku <a href="../leetcode_0015_three_sum/index.html#dva_pokazivaca">3Sum</a>. Kad je zbir manji od cilja, levi ide udesno. Kad je veći, desni ide ulevo. Usput se pamti najbolji zbir.</p>
        <p>Na brojevnoj pravoj se to vidi kao skakanje oko cilja: čim zbir pređe na jednu stranu, sledeći korak ga vraća ka drugoj.</p>`],
      ["Zašto se najbolji zbir ne preskoči", `
        <p>Ovde nije dovoljno reći „odbačeni broj ne može da da tačan zbir“, jer tačan zbir možda ne postoji. Potrebna je jača tvrdnja: odbačeni broj ne može da da ni <b>bolji</b> zbir od već zapamćenog.</p>
        <p>Neka je zbir manji od cilja. Levi broj je uparen sa desnim <code>R</code>, najvećim preostalim. Svi njegovi drugi parovi imaju manji desni broj, pa i manji zbir, dakle još dalji od cilja. Najbolji par levog broja je baš ovaj, a on je upravo upoređen. Zato sme da se odbaci. Za desni broj važi isto u ogledalu.</p>`],
      ["Zašto se duplikati ne preskaču", `
        <p>U zadatku 3Sum su ponovljene trojke kvarile rezultat. Ovde ponovljen zbir samo ne pobedi zapamćeni. Preskakanje jednakih prvih brojeva bi uštedelo nešto posla, ali nije potrebno za tačnost, pa je izostavljeno da bi kod ostao kratak.</p>`],
      ["Rani izlaz", `
        <p>Ako je zbir jednak cilju, rastojanje je nula i dalje nema šta da se traži. Kad su brojevi mali, a niz dugačak, to se desi vrlo rano. Koliko to znači vidi se na grafikonu, u rasporedu sa nasumičnim brojevima.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Za svaki prvi broj pokazivači zajedno naprave najviše n koraka. Za 500 brojeva to je najviše oko 124.000 poređenja, koliko i parova, ali bez pretrage za svaki od njih.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li><code>0..nums.len() - 2</code>: poslednja dva broja ne mogu da budu prvi. Oduzimanje je bezbedno, jer zadatak garantuje bar tri broja.</li>
        <li><code>match sum.cmp(&target)</code> ima granu <code>return sum</code> među granama koje menjaju pokazivač. To je dozvoljeno, jer <code>return</code> napušta funkciju i ne mora da ima vrednost istog tipa.</li></ul>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Kad se umesto tačnog traži najbliže, isti postupak često i dalje radi, ali treba ponovo proveriti obrazloženje: da li odbačene mogućnosti sigurno nisu <b>bolje</b>, a ne samo da li nisu tačne.</p>
        <p>Sledeći korak u istom nizu je zadatak <a href="../leetcode_0018_four_sum/index.html">18 (4Sum)</a>, sa još jednim brojem.</p>`],
    ],
  };

  LC.start({
    number: 16, title: "3Sum Closest", difficulty: "Srednje", url: "https://leetcode.com/problems/3sum-closest/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: trojke sa najbližim zbirom se retko traže",
      summary: "Nađi zbir tri broja koji je najbliži zadatom cilju.",
      topics: ["Array"],
      techniques: ["Brute force", "Sorting", "Binary search", "Two pointers"],
      structures: ["Vec"],
      rust: ["abs_diff", "Slice", "Ordering", "partition_point"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 24 }, { id: "target", label: "target", size: 6 }],
      presets: [
        { label: "Tačan zbir ne postoji", values: { nums: "5, -3, 9, 1, -7, 0", target: "8" } },
        { label: "LeetCode 1", values: { nums: "-1, 2, 1, -4", target: "1" } },
        { label: "LeetCode 2: sve nule", values: { nums: "0, 0, 0", target: "1" } },
        { label: "Tačan zbir postoji", values: { nums: "4, -1, 7, 2, -6, 3", target: "5" } },
        { label: "Cilj je prevelik", values: { nums: "1, 4, 2, 8, 3", target: "40" } },
        { label: "Cilj je premali", values: { nums: "1, 4, 2, 8, 3", target: "-9" } },
      ],
      parse(v) {
        const int = (name, t) => { if (!/^-?\d+$/.test(t)) throw new Error(`${name}: „${t}“ nije ceo broj.`); return +t + 0; };
        const nums = v.nums.split(/[\s,;[\]]+/).filter(Boolean).map((t) => int("nums", t)), target = int("target", v.target.trim());
        if (nums.length < 3 || nums.length > 7) throw new Error("nums: za prikaz treba od 3 do 7 brojeva.");
        if (nums.some((x) => Math.abs(x) > 99)) throw new Error("nums: za prikaz brojevi treba da budu između −99 i 99.");
        if (Math.abs(target) > 400) throw new Error("target: za prikaz treba da bude između −400 i 400.");
        const d = Math.min(...allSums(nums).map((s) => dist(s, target))), near = new Set(allSums(nums).filter((s) => dist(s, target) === d));
        if (near.size > 1) throw new Error(`Zbirovi ${[...near].join(" i ")} su jednako daleko od cilja. Zadatak garantuje da je odgovor jedan, pa promeni target.`);
        return { nums, target };
      },
      random(rnd) {
        for (;;) {
          const n = 3 + Math.floor(rnd() * 5), range = 1 + Math.floor(rnd() * 20);
          const nums = Array.from({ length: n }, () => Math.floor(rnd() * (2 * range + 1)) - range), target = Math.floor(rnd() * (8 * range + 1)) - 4 * range;
          const d = Math.min(...allSums(nums).map((s) => dist(s, target)));
          if (new Set(allSums(nums).filter((s) => dist(s, target) === d)).size === 1) return { nums, target };
        }
      },
      valid: ({ nums, target }, [ans]) => { const s = allSums(nums); return s.includes(ans) && s.every((x) => dist(x, target) >= dist(ans, target)); },
    },
    scenes: [task, brute, binary, pointers],
    compare: {
      nLabel: "broj elemenata",
      layouts: [["miss", "tačan zbir ne postoji"], ["random", "nasumični brojevi"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. U prvom rasporedu su svi brojevi deljivi sa 10, a cilj nije, pa se mora ići do kraja. U drugom su brojevi nasumični, između −1.000 i 1.000. Zadatak dozvoljava najviše 500 brojeva; 1.000 je tu da se vidi kako vreme raste.",
      verdictTitle: "Izabrano: sortiranje i dva pokazivača",
      verdict(bench, num) {
        const x = (layout, n, f) => { const r = bench[layout].find((q) => q.n === n), v = r[f] / r.two_pointers; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        return `<p>Ima najbolju složenost i najjednostavniji korak. Kad tačan zbir ne postoji, pa mora da se ide do kraja, za 300 brojeva je ${x("miss", 300, "binary_search")} puta brže od binarne pretrage i ${x("miss", 300, "brute_force")} puta brže od grube sile. Za 1.000 brojeva razlike su ${x("miss", 1000, "binary_search")} i ${x("miss", 1000, "brute_force")} puta.</p>
        <ul><li><b>Zašto ne gruba sila:</b> za svaki par isprobava sve treće brojeve, iako je poznato koliki bi trebalo da bude.</li>
        <li><b>Zašto ne binarna pretraga:</b> dobar međukorak, ali svaka pretraga kreće iz početka. Pokazivači nastave tamo gde su stali.</li>
        <li><b>Šta još ide u prilog izabranom:</b> staje čim naiđe na tačan zbir. Sa 1.000 nasumičnih brojeva je zato ${x("random", 1000, "binary_search")} puta brže od binarne pretrage. Ta ušteda zavisi od ulaza, pa na nju ne treba računati.</li></ul>`;
      },
      article: [
        ["Kako čitati ova tri rešenja", `
          <p>Sva tri moraju da odgovore na isto pitanje: koji je treći broj najbolji uz izabrana dva? Gruba sila pita sve. Binarna pretraga pita nekoliko, jer je niz uređen. Dva pokazivača ne pitaju za svaki par posebno, nego jednim poređenjem odbace sve preostale parove jednog broja.</p>`],
        ["Koliko vredi faktor log n", `
          <p>Između O(n² log n) i O(n²) je na papiru mala razlika: za 500 brojeva najviše deset puta. U merenju se ona uglavnom i vidi, jer je i jedan korak pokazivača prostiji od jednog koraka pretrage. Na grafikonu linije idu skoro uporedo, a razmak se širi vrlo polako.</p>
          <p>Na nizu od deset brojeva binarna pretraga je sporija i od grube sile. Desno od para je tada tek nekoliko brojeva, i brže je pogledati ih sve nego ih poloviti.</p>`],
        ["Zašto se raspored toliko oseća", `
          <p>U rasporedu „nasumični brojevi“ zbirovi pokriju skoro sve vrednosti oko cilja, pa pokazivači tačan zbir nađu već kod prvih nekoliko početnih brojeva i stanu. Druga dva rešenja nemaju taj izlaz. Mogao bi da im se doda istim uslovom, i tada bi i ona na takvom ulazu bila mnogo brža.</p>
          <p>Zato se pošteno poređenje gleda u prvom rasporedu, gde prečice nema ni za koga.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Najbliži zbir dva ili tri broja:</b> sortiranje i dva pokazivača.</li>
          <li><b>Niz je već sortiran, a pita se za mnogo zasebnih vrednosti:</b> binarna pretraga, jer tada ne postoji redosled koji bi pokazivači iskoristili.</li>
          <li><b>Potrebna je provera u testovima:</b> gruba sila. Ona nema pretpostavki koje bi mogle da budu pogrešne.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Heš skup.</b> Zna samo da li broj postoji, a ne i ko mu je najbliži, pa ovde nije upotrebljiv.</li>
          <li><b>Odsecanje po najmanjem i najvećem mogućem zbiru</b> za dati prvi broj. To je dodatak izabranom rešenju, a ne nov pristup. Prikazano je u zadatku <a href="../leetcode_0018_four_sum/index.html#dva_pokazivaca">4Sum</a>, gde mnogo više znači.</li>
          <li><b>Tabela mogućih zbirova.</b> Pošto su brojevi mali, mogu da se obeleže svi zbirovi dva, pa tri broja. Vreme tada zavisi od opsega vrednosti, a ne samo od dužine niza.</li></ul>`],
      ],
    },
  });
})();
