// House Robber: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const times = (n) => `${n} ${plural(n, "put", "puta", "puta")}`;
  const list = (items) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} i ${items.at(-1)}`);

  // ---------- račun ----------
  const total = (nums, plan) => plan.reduce((s, i) => s + nums[i], 0);
  const spell = (nums, plan) => (plan.length ? `${plan.map((i) => nums[i]).join(" + ")}${plan.length > 1 ? ` = ${total(nums, plan)}` : ""}` : "0");
  /** plans[i] je najbolji plan za prvih i kuća; kad je svejedno, kuća se preskače. */
  function prefixPlans(nums) {
    const plans = [[]];
    nums.forEach((v, i) => { const skip = plans[i], take = [...(plans[i - 1] ?? []), i]; plans.push(total(nums, take) > total(nums, skip) ? take : skip); });
    return plans;
  }
  /** Najbolje od kuće i do kraja; dva mesta iza kraja su nule. */
  function suffixSums(nums) {
    const s = [...nums.map(() => 0), 0, 0];
    for (let i = nums.length - 1; i >= 0; i--) s[i] = Math.max(s[i + 1], nums[i] + s[i + 2]);
    return s;
  }
  const largestFirst = (nums) => {
    const plan = [];
    for (const i of nums.map((_, i) => i).sort((a, b) => nums[b] - nums[a] || a - b)) if (!plan.some((j) => Math.abs(i - j) <= 1)) plan.push(i);
    return plan.sort((a, b) => a - b);
  };

  // ---------- zajedničko crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const X = (i) => 170 + i * 62, CW = 54, MID = CW / 2;
  const indices = (nums, y) => nums.map((_, i) => mark.text("i" + i, X(i) + MID, y, i, { anchor: "middle", cls: "label", size: 13 }));
  /** Red kuća: natpis levo, polja, i zbir desno. state(i) daje stanje polja. */
  const street = (key, y, name, nums, state, sum) => [
    label(key + "l", 20, y + 25, name), ...nums.map((v, i) => mark.cell(key + i, X(i), y, CW, 38, v, { size: 18, state: state(i) })),
    ...(sum != null ? [mark.text(key + "s", 672, y + 26, `= ${sum}`, { size: 18, cls: "strong" })] : [])];
  const planState = (plan, on = "found") => (i) => (plan.includes(i) ? on : "dim");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najveći zbir bez suseda", height: 330,
    lead: "U ulici je u svakoj kući poznat iznos. Dve susedne kuće ne smeju da se uzmu iste noći, jer se tada uključi alarm. Koliki je najveći ukupan iznos?",
    article: [
      ["Zadatak svojim rečima", `
        <p>Iz niza brojeva izaberi neke, tako da nijedna dva izabrana ne stoje jedan pored drugog, a da zbir bude najveći. Traži se samo zbir, ne i koje su kuće izabrane. Za 1, 2, 3, 1 odgovor je 4 (prva i treća), a za 2, 7, 9, 3, 1 je 12.</p>`],
      ["Prečice koje ne rade", `
        <ul><li><b>Svaka druga kuća.</b> Poredi se zbir parnih i zbir neparnih mesta. Pravilo zabranjuje susede, ali ne traži da se uzme svaka druga. Ponekad se isplati da se preskoče dve zaredom i da se tako pređe sa parnih mesta na neparna, ili obrnuto. Najmanji primer je 2, 1, 1, 2: uzmu se prva i poslednja, zbir je 4, a obe prečice daju 3.</li>
        <li><b>Najveća kuća prva.</b> Ona zabrani oba suseda, a oni zajedno mogu da vrede više. Za 4, 5, 4 najveća daje 5, a susedi 8.</li></ul>
        <p>Obe su ${concept("pohlepni-izbor", "pohlepni izbor")}: odluče odmah, bez pogleda na ono što odluka povlači.</p>`],
      ["Ključno zapažanje", `
        <p>Pogledaj samo <b>poslednju</b> kuću. Svaki plan je jedne od dve vrste:</p>
        <ul><li><b>ne uzima je</b>, pa je to plan za ulicu bez nje;</li>
        <li><b>uzima je</b>, pa sigurno ne uzima pretposlednju. Ostatak plana je plan za ulicu bez poslednje dve.</li></ul>
        <p>U drugom slučaju ostatak mora da bude <b>najbolji</b> za tu kraću ulicu. Da nije, zamenio bi se boljim, poslednja kuća bi i dalje smela da se uzme, i ceo zbir bi porastao. Zato je dovoljno znati odgovore za dve kraće ulice:</p>
        <p><code>best(n) = max(best(n − 1), best(n − 2) + poslednja)</code></p>`],
      ["Dokle se sme skakati", `
        <p>U najboljem planu se nikad ne preskaču tri kuće zaredom, jer bi srednja mogla da se doda bez štete. Razmak između izabranih je zato jedna ili dve kuće. Svi planovi sa takvim razmacima ipak su previše brojni da bi se isprobali.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Od 1 do 100 kuća.</li><li>Iznosi od 0 do 400. Pošto nema negativnih, uzeti kuću nikad samo po sebi ne šteti.</li>
        <li>Zbir je najviše 50 · 400 = 20.000, pa <code>i32</code> ima mesta napretek.</li></ul>
        <p>Nula je dozvoljena, i cela ulica može da bude od nula. To je važno kod pamćenja: zbir nula je pravi odgovor, a ne znak da ništa nije izračunato.</p>`],
    ],
    frames({ nums }) {
      const n = nums.length, plans = prefixPlans(nums), best = plans[n], ans = total(nums, best), f = [];
      const even = nums.map((_, i) => i).filter((i) => i % 2 === 0), odd = nums.map((_, i) => i).filter((i) => i % 2), big = largestFirst(nums);
      f.push({ rows: [], say: `${n} ${plural(n, "kuća", "kuće", "kuća")}, sa iznosom u svakoj. Uzima se koliko god njih, samo da nijedne dve nisu jedna do druge.` });
      const alt = Math.max(total(nums, even), total(nums, odd));
      if (n > 1) f.push({ rows: [["parna mesta", even, "compare"], ["neparna mesta", odd, "compare"]], say: `Prva pomisao: svaka druga kuća. Parna mesta daju ${total(nums, even)}, a neparna ${total(nums, odd)}. ${alt < ans ? "Oba zbira su manja od najvećeg mogućeg." : "Ovde je to slučajno i najbolje, ali ne mora da bude."}` });
      if (n > 2) f.push({ rows: [["najveća prva", big, "compare"]], say: `Druga pomisao: uzmi najveću, izbaci njene susede, pa ponovi. ${total(nums, big) < ans ? `Dobije se ${total(nums, big)}, i to je premalo: velika kuća je zabranila dva suseda koji zajedno vrede više od onoga što je ostalo.` : `Ovde daje ${total(nums, big)}, i pogodi. Za 4, 5, 4 bi pogrešila.`}`.replace("velika kuća je zabranila dva suseda koji zajedno vrede više od onoga što je ostalo", "svaka uzeta kuća zabrani susede, a šta se time gubi nije ni pogledano") });
      const gap = best.find((v, k) => k && v - best[k - 1] === 3);
      f.push({ rows: [["najbolji plan", best, "found"]], say: `Najbolji plan je ${spell(nums, best)}. ${gap != null ? `Između mesta ${gap - 3} i ${gap} su preskočene <b>dve</b> kuće zaredom. Tako se sa jedne vrste mesta prelazi na drugu, a „svaka druga“ to ne ume.` : n > 1 ? "Kako se do njega dolazi bez isprobavanja svega?" : "Kuća je samo jedna, pa nema šta da se bira."}` });
      if (n > 1) {
        const without = plans[n - 1], rest = plans[n - 2], take = [...rest, n - 1], a = total(nums, without), b = total(nums, take);
        f.push({ split: 1, rows: [["bez poslednje", without, "seen"]], cut: [n - 1], say: `Ključno zapažanje: gledaj samo poslednju kuću. Ako je plan <b>ne uzima</b>, to je plan za ulicu kraću za jednu kuću, i najbolji takav daje ${a}.` });
        f.push({ split: 2, rows: [["bez poslednje", without, "seen"], ["sa poslednjom", take, "seen"]], cut: [n - 1, n - 2], say: `Ako je <b>uzima</b>, pretposlednja otpada. ${n > 2 ? `Na ostatak poslednja kuća više ne utiče, pa on mora da bude najbolji za ${n - 2 === 1 ? "jedinu preostalu kuću" : `prvih ${n - 2} ${plural(n - 2, "kuću", "kuće", "kuća")}`}: ${total(nums, rest)} + ${nums[n - 1]} = ${b}. Da postoji bolji ostatak, i ceo plan bi bio bolji.` : `Ostaje samo njen iznos, ${b}.`}` });
        f.push({ split: 2, rows: [["bez poslednje", without, a >= b ? "found" : "seen"], ["sa poslednjom", take, b > a ? "found" : "seen"]], cut: [n - 1, n - 2], done: true, answer: ans, say: `Treće vrste plana nema, pa je odgovor veći od ta dva: <b>${ans}</b>. Pitanje za ${n} ${plural(n, "kuću", "kuće", "kuća")} se svelo na ista pitanja za ${n - 1} i ${n - 2}.` });
      } else f.push({ rows: [["najbolji plan", best, "found"]], done: true, answer: ans, say: `Odgovor je <b>${ans}</b>.` });
      return f;
    },
    draw(f, { nums }) {
      const m = [...indices(nums, 30), ...street("h", 40, "iznosi", nums, () => "idle")];
      f.rows.forEach(([name, plan, on], r) => {
        const y = 120 + r * 72;
        m.push(...street("r" + r + "_", y, name, nums, (i) => (f.split && i === f.cut[0] && r === 0 ? "ghost" : f.split && r === 1 && i === f.cut[1] ? "ghost" : plan.includes(i) ? on : "dim"), total(nums, plan)));
      });
      if (f.split) m.push(label("cut", X(0), 112, "isprekidano: otpada zbog odluke o poslednjoj kući"));
      if (f.done) m.push(center("c", 300, `odgovor: ${f.answer}`, 20));
      return m;
    },
  };

  // ---------- 1. svaki plan ----------
  /** Stablo poziva: čvor je { i, depth, x, skip, take }. Listovi su ulice od jedne ili nijedne kuće. */
  function callTree(n) {
    const all = [];
    let leaves = 0;
    const make = (i, depth) => {
      const node = { id: all.length, i, depth };
      all.push(node);
      if (i >= n - 1) { node.x = leaves++; return node; }
      node.skip = make(i + 1, depth + 1);
      node.take = make(i + 2, depth + 1);
      node.x = (node.skip.x + node.take.x) / 2;
      return node;
    };
    make(0, 0);
    return { all, leaves };
  }
  const inside = (node, out = new Set()) => { if (node) { out.add(node.id); inside(node.skip, out); inside(node.take, out); } return out; };
  const every = {
    id: "svi_planovi", tab: "1. Svaki plan", name: "Svaki plan", file: "every_plan", technique: ["Brute force"], title: "Preskoči ili uzmi, pa isto pitanje opet", height: 390,
    time: "O(1,6ⁿ)", space: "O(n)",
    lead: "Za prvu kuću postoje dve odluke. Svaka ostavi kraću ulicu, i za nju se postavi isto pitanje. Pravilo je tačno, ali se ista pitanja ponavljaju bez kraja.",
    pro: "Pravilo prepisano u kod; najlakše se proveri da je tačno", con: "Za 30 kuća traje milisekunde, a za dozvoljenih 100 ne bi završilo nikad",
    why: [["Prednost", "Polazna tačka: naredno rešenje je isti ovaj kod i jedna tabela."], ["Mana", "Ne poštuje ograničenja zadatka, jer se ne može pustiti za 100 kuća."]],
    article: [
      ["Ideja", `
        <p>Ovo je zapažanje iz scene „Zadatak“, samo gledano od prve kuće umesto od poslednje. Svejedno je: pravilo o susedima je isto u oba smera. Ako se prva kuća preskoči, ostaje ulica od druge. Ako se uzme, druga otpada i ostaje ulica od treće.</p>`],
      ["Zašto je tačno", `
        <p>Svaki dozvoljen plan odgovara tačno jednom nizu odluka, pa nijedan ne može da promakne. Od dve odluke se uvek zadržava bolja, a ostatak ulice ne zna ništa o onome što je bilo pre, osim da sme da krene od svoje prve kuće.</p>`],
      ["Koliko poziva", `
        <p>Pozivi se množe kao ${concept("fibonacijevi-brojevi", "Fibonačijevi brojevi")}: za n kuća ih je onoliko koliko za n − 1 i n − 2 zajedno, i još jedan. Svaka dodatna kuća ih umnoži oko 1,6 puta.</p>
        <table><thead><tr><th>kuća</th><th>poziva</th></tr></thead><tbody>
        <tr><td>10</td><td>177</td></tr><tr><td>20</td><td>21.891</td></tr><tr><td>30</td><td>2.692.537</td></tr><tr><td>100</td><td>oko 1,1 · 10<sup>21</sup></td></tr></tbody></table>
        <p>Sa milijardu poziva u sekundi bi poslednji red trajao preko 30.000 godina. A različitih pitanja je samo 100.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1,6ⁿ)</b>, tačnije zlatni presek na n. <b>Memorija, O(n)</b>, jer je rekurzija duboka najviše n poziva.</p>`],
      ["Zamke", `
        <ul><li><b>Ulica od jedne kuće.</b> Bez posebnog slučaja bi <code>next[1..]</code> za prazan <code>next</code> prekinuo program, jer mesto 1 ne postoji.</li>
        <li><b>Uzeti uvek kad se može.</b> Poziv za preskok mora da postoji i kad je iznos veliki. Baš to razlikuje rešenje od prečica.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("sabloni-isecaka", "Šabloni isečaka")} razdvajaju tri slučaja: prazno, jedna kuća, i prva kuća sa ostatkom <code>next @ ..</code>.</li>
        <li>Svaki poziv dobija ${concept("isecak", "isečak")}, dakle pogled na isti niz, bez kopiranja.</li></ul>`],
    ],
    frames({ nums }) {
      const n = nums.length, s = suffixSums(nums), { all } = callTree(n), f = [];
      const spine = all.filter((c) => c.depth === c.i && (c.i === 0 || all.some((p) => p.skip === c && p.depth === p.i)));
      const root = all[0];
      const from = (i) => (i >= n ? "iza poslednje kuće" : `od kuće ${i}`);
      f.push({ shown: [0], active: [0], at: 0, hl: ["best(&nums)"], say: `Krug je jedno pitanje: koliko najviše može od te kuće do kraja. Počinje se od kuće 0.${n > 1 ? " Iz svakog kruga izlaze dva: levo je preskok, a desno uzimanje." : ""}` });
      if (n > 1) {
        const path = spine.map((c) => c.id), last = spine.at(-1);
        f.push({ shown: path, active: path, at: n - 1, hl: ["let skip = best(next);"], say: `Prvo se uvek proba preskok, pa pozivi idu do poslednje kuće. Ona je sama, i vredi ${nums[n - 1]}.` });
        const shown = new Set(path);
        for (let i = n - 2; i >= 0; i--) {
          const node = spine[i], right = inside(node.take), again = right.size > 1 || node.take.i < n;
          right.forEach((id) => shown.add(id));
          const value = nums[i] + s[i + 2];
          f.push({ shown: [...shown], active: [node.id], fresh: [...right], at: i, hl: i === n - 2 ? ["let take = value + best(&next[1..]);", "skip.max(take)"] : ["let take = value + best(&next[1..]);"], say: i === n - 2 ? `Kuća ${i}: preskok daje ${s[i + 1]}. Ako se uzme, ostaje prazna ulica, pa je ${nums[i]} + 0. Veće je ${s[i]}.`
            : `Kuća ${i}: preskok daje ${s[i + 1]}, a uzimanje ${nums[i]} + ${s[i + 2]} = ${value}. Veće je ${s[i]}. ${i === n - 3 ? `Za desnu granu je ponovo postavljeno pitanje ${from(i + 2)}, iako je odgovor već jednom izračunat levo.` : `Desna grana je ponovila ${right.size} ${plural(right.size, "poziv", "poziva", "poziva")}, a nijedno pitanje u njoj nije novo.`}` });
        }
      }
      const most = n > 2 ? n - 1 : 0, rep = all.filter((c) => c.i === most).length;
      f.push({ shown: all.map((c) => c.id), repeat: most, done: true, answer: s[0], at: 0, hl: ["best(&nums)"], say: `Odgovor je <b>${s[0]}</b>, posle ${all.length} ${plural(all.length, "poziva", "poziva", "poziva")}. ${n > 2 ? `Istaknuta su sva pitanja „od kuće ${most}“: isto je postavljeno ${times(rep)}. A različitih pitanja ima samo ${n + 1}, računajući i praznu ulicu.` : "Za ovako kratku ulicu se pitanja ne ponavljaju."}` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, { all, leaves } = callTree(n), size = leaves > 26 ? 19 : 24, stepX = Math.min(62, (W - 24 - size) / Math.max(1, leaves - 1)), stepY = leaves > 26 ? 34 : 38;
      const cx = (c) => W / 2 + (c.x - (leaves - 1) / 2) * stepX, cy = (c) => 108 + c.depth * stepY, on = new Set(f.shown), m = [], edges = [];
      m.push(...indices(nums, 18), ...street("h", 26, "iznosi", nums, (i) => (i === f.at ? (f.done ? "found" : "active") : i < f.at ? "dim" : "idle")));
      for (const c of all) {
        if (!on.has(c.id)) continue;
        const state = f.repeat && c.i === f.repeat ? "compare" : c.id === 0 && f.done ? "found" : f.active?.includes(c.id) ? "active" : f.fresh?.includes(c.id) ? "compare" : "seen";
        m.push(mark.cell("c" + c.id, cx(c) - size / 2, cy(c) - size / 2, size, size, c.i < n ? c.i : "–", { round: true, size: 12, state }));
        for (const child of [c.skip, c.take]) if (child && on.has(child.id)) {
          const a = Math.atan2(cy(child) - cy(c), cx(child) - cx(c)), r = size / 2 + 1;
          edges.push(mark.link("e" + child.id, cx(c) + r * Math.cos(a), cy(c) + r * Math.sin(a), cx(child) - r * Math.cos(a), cy(child) - r * Math.sin(a), { state: f.fresh?.includes(child.id) ? "compare" : "idle" }));
        }
      }
      m.push(label("n", 20, 108, `poziva: ${f.shown.length}`));
      return [...edges, ...m];
    },
  };

  // ---------- 2. pamćenje ----------
  const memo = {
    id: "memo", tab: "2. Pamćenje", name: "Rekurzija sa pamćenjem", file: "memo", technique: ["Memoization", "Backward DP"], title: "Odgovor za svaku kuću samo jednom", height: 320,
    time: "O(n)", space: "O(n)",
    lead: "Pitanje zavisi samo od kuće od koje se nastavlja, pa ih je koliko i kuća. Kad se odgovor jednom izračuna, zapiše se, i drugi put se samo pročita.",
    pro: "Skoro isti kod kao prethodni, a linearan; iz tabele se lako pročita i koje su kuće izabrane", con: "Tabela i po dva poziva za svaku kuću; najsporije od tri linearna rešenja",
    why: [["Prednost", "Najkraći put od tačnog pravila do upotrebljivog programa."], ["Mana", "Pamti sve odgovore, iako uvek gleda samo dva."]],
    article: [
      ["Ideja", `
        <p>U prethodnoj sceni isto pitanje stigne iz više grana. Odgovor ne zavisi od toga kojom granom se došlo, jer se gleda samo ono što je <b>ispred</b>. Zato može da se zapiše i ponovo upotrebi. To je ${concept("memoizacija", "memoizacija")}.</p>`],
      ["Šta tačno piše u tabeli", `
        <p><code>known[i]</code> je najveći zbir koji može da se uzme od kuće i do kraja. Tabela se puni od kraja ka početku, iako pozivi kreću od kuće 0: prvi poziv se završi tek kad se završe svi iza njega. Takav račun se zove ${concept("dp-unazad", "DP unazad")}.</p>`],
      ["Zašto je vreme linearno", `
        <p>Telo funkcije ispod provere se za svaku kuću izvrši jednom, i svaki put postavi dva pitanja. Ukupno je zato najviše 2n + 1 poziva. Za 100 kuća to je 201 poziv, umesto oko 10<sup>21</sup>.</p>`],
      ["Kako se iz tabele pročita plan", `
        <p>Kreni od kuće 0. Ako je <code>known[i]</code> isto što i <code>known[i + 1]</code>, kuća nije potrebna i ide se na sledeću. Ako nije, uzmi je i skoči za dve. Jedan prolaz, bez ikakvog dodatnog pamćenja. To je dobar razlog da se tabela zadrži kad zadatak traži i spisak, a ne samo zbir.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n). Memorija, O(n):</b> tabela, i rekurzija duboka najviše n + 1 poziva. Za 100 kuća je to zanemarljivo. Za milion bi stek mogao da se prepuni, pa bi tada bila potrebna petlja.</p>`],
      ["Zamke", `
        <ul><li><b>Nula kao znak „nije računato“.</b> Iznosi smeju da budu 0. U ulici od samih nula bi se svaki odgovor smatrao nepoznatim, pa bi se računalo iznova, kao da pamćenja nema. Zato je tip <code>Option</code>.</li>
        <li><b>Zaboravljen upis.</b> Bez <code>known[i] = Some(sum)</code> je rezultat tačan, ali je program opet eksponencijalan. Testovi sa kratkom ulicom to ne primete.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Unutrašnja <code>fn</code> ne vidi promenljive spoljašnje, pa joj se i niz i tabela prosleđuju.</li>
        <li>${concept("if-let", "if let")} u jednom potezu proveri da li zapis postoji i izvuče ga. <code>Option&lt;i32&gt;</code> sme da se pročita iz tabele jer se kopira.</li>
        <li>Poziv za preskok se završi pre poziva za uzimanje, pa tabela u svakom trenutku ima samo jednog ko je menja, i prevodilac to prihvata.</li></ul>`],
    ],
    frames({ nums }) {
      const n = nums.length, s = suffixSums(nums), f = [];
      f.push({ done: n, wait: [0], hl: ["let mut known = vec![None; nums.len()];", "best(&nums, 0, &mut known)"], say: "Ispod svake kuće je mesto za odgovor: koliko najviše može odatle do kraja. Na početku nijedan nije poznat. Prvo pitanje je za kuću 0." });
      if (n > 1) f.push({ done: n, wait: nums.map((_, i) => i), hl: ["let skip = best(nums, i + 1, known);"], say: `Da bi se odgovorilo za kuću 0, treba odgovor za kuću 1, a za nju za kuću 2, i tako do kraja. ${n} ${plural(n, "poziv čeka", "poziva čekaju", "poziva čeka")}, i još ništa nije izračunato.` });
      for (let i = n - 1; i >= 0; i--) {
        const take = nums[i] + s[i + 2], wait = nums.map((_, k) => k).filter((k) => k < i);
        f.push({ done: i, at: i, wait, hl: i >= n - 2 ? ["let sum = skip.max(take);", "known[i] = Some(sum);"] : ["if let Some(sum) = known[i] {", "known[i] = Some(sum);"], calc: [s[i + 1], nums[i], s[i + 2]], say: i === n - 1 ? `Iza poslednje kuće nema ničega, pa obe odluke nastavljaju sa 0. Bolje je uzeti: ${s[i]}. To je prvi upisan odgovor.`
          : `Kuća ${i}: preskok daje ${s[i + 1]}, a uzimanje ${nums[i]} + ${s[i + 2]} = ${take}. Upisuje se ${s[i]}.${i === n - 3 ? ` Drugo pitanje, od kuće ${i + 2}, stiglo je ponovo. Ovog puta je odgovor već u tabeli, i cela desna grana stabla iz prethodne scene nestaje.` : i === n - 2 ? " Iza kraja ulice je 0." : ""}` });
      }
      const plan = [];
      for (let i = 0; i < n;) { if (s[i] === s[i + 1]) i++; else { plan.push(i); i += 2; } }
      f.push({ done: 0, plan, wait: [], answer: s[0], hl: ["best(&nums, 0, &mut known)"], say: `Odgovor je <b>${s[0]}</b>. Iz tabele se može pročitati i plan: gde se broj pri prelasku na sledeću kuću promeni, kuća je uzeta i preskače se jedna. ${plan.length ? `Izabrano je ${spell(nums, plan)}.` : "Ovde su svi iznosi nula, pa nije uzeta nijedna."}` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, s = suffixSums(nums), end = [n, n + 1].filter((i) => i <= 9), m = [];
      const state = (i) => (f.plan ? (f.plan.includes(i) ? "found" : "dim") : i === f.at ? "active" : f.wait.includes(i) ? "compare" : i > f.at ? "seen" : "idle");
      m.push(...indices(nums, 30), ...street("h", 40, "iznosi", nums, state), label("kl", 20, 165, "known"));
      nums.forEach((_, i) => m.push(mark.cell("k" + i, X(i), 140, CW, 38, i >= f.done ? s[i] : "", { size: 18, state: f.plan ? (f.plan.includes(i) ? "found" : "idle") : i < f.done ? "ghost" : i === f.at ? "active" : i === f.at + 1 || i === f.at + 2 ? "compare" : "seen" })));
      if (f.at != null) {
        const [skip, value, rest] = f.calc;
        m.push(mark.text("a", 170, 224, `preskoči: ${skip}`, { size: 17, cls: skip >= value + rest ? "strong" : "" }), mark.text("b", 170, 254, `uzmi: ${value} + ${rest} = ${value + rest}`, { size: 17, cls: value + rest > skip ? "strong" : "" }));
      }
      if (!f.plan && f.wait.length) m.push(label("w", 170, 108, `čeka odgovor: ${f.wait.length === 1 ? `kuća ${f.wait[0]}` : `kuće ${f.wait[0]}–${f.wait.at(-1)}`}`));
      if (f.plan) m.push(center("c", 240, `odgovor: ${f.answer}`, 20));
      return m;
    },
  };

  // ---------- 3. polovine ----------
  const halvesOf = (nums) => {
    const all = [];
    const solve = (from, to) => {
      const node = { id: `${from}_${to}`, from, to };
      if (to - from === 1) { node.t = [[0, 0], [0, nums[from]]]; node.h = 0; } else {
        const mid = from + Math.floor((to - from) / 2);
        node.a = solve(from, mid); node.b = solve(mid, to); node.h = Math.max(node.a.h, node.b.h) + 1;
        const join = (f, l) => Math.max(node.a.t[f][1] + node.b.t[0][l], node.a.t[f][0] + node.b.t[1][l]);
        node.t = [[join(0, 0), join(0, 1)], [join(1, 0), join(1, 1)]];
      }
      all.push(node);
      return node;
    };
    solve(0, nums.length);
    return all;
  };
  const halves = {
    id: "polovine", tab: "3. Polovine", name: "Polovine", file: "halves", technique: ["Divide and conquer"], title: "Dve polovine smetaju jedna drugoj samo na šavu", height: 460,
    time: "O(n)", space: "O(log n)",
    lead: "Ulica se preseče na pola, i svaka polovina se reši za sebe. Jedino što jedna mora da zna o drugoj je da li je ivična kuća uzeta, pa se za svaki deo čuvaju četiri zbira.",
    pro: "Delovi su nezavisni: mogu da se računaju istovremeno, a izmena jedne kuće dira samo log n delova", con: "Četiri zbira tamo gde je dovoljan jedan; oko deset puta sporije od izabranog za najdužu ulicu",
    why: [["Prednost", "Jedino od ovih rešenja koje ne mora da ide redom."], ["Mana", "Za jedan odgovor nad jednom ulicom radi višestruko više posla."]],
    article: [
      ["Ideja", `
        <p>Najbolji plan leve polovine i najbolji plan desne ne smeju uvek da se saberu: možda oba uzimaju kuću na šavu, a to su susedi. Ali to je i jedini sukob. Zato nije dovoljan jedan najbolji zbir po polovini, nego zbir za svaki slučaj na ivicama. Vidi ${concept("podeli-pa-vladaj", "Podeli pa vladaj")}.</p>`],
      ["Četiri zbira", `
        <p>Za svaki deo ulice postoji tabela 2 × 2. Red kaže da li sme da se uzme njegova <b>prva</b> kuća, a kolona da li sme <b>poslednja</b>:</p>
        <table><thead><tr><th></th><th>poslednja ne sme</th><th>poslednja sme</th></tr></thead><tbody>
        <tr><td>prva ne sme</td><td><code>sums[0][0]</code></td><td><code>sums[0][1]</code></td></tr>
        <tr><td>prva sme</td><td><code>sums[1][0]</code></td><td><code>sums[1][1]</code></td></tr></tbody></table>
        <p>„Sme“ ne znači „mora“. Zato je donji desni broj uvek najveći, i za celu ulicu je baš on odgovor.</p>`],
      ["Spajanje", `
        <p>Na šavu stoje poslednja kuća levog i prva kuća desnog dela. Od njih sme najviše jedna, pa se probaju dve mogućnosti: pravo na šav ima leva, ili ga ima desna. Treća, da ga nema nijedna, već je sadržana u obe. Spoljašnje ivice se samo prenesu dalje.</p>`],
      ["Zašto je tačno", `
        <p>Svaki dozvoljen plan za spojeni deo se rastavi na plan leve i plan desne polovine, a na šavu ne uzima obe kuće. Zato spada pod bar jednu od dve mogućnosti. Obrnuto, bilo koja dva plana uzeta pod istom mogućnošću zajedno ne krše pravilo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Za n kuća ima n − 1 spajanja, i svako je po osam sabiranja i četiri poređenja. <b>Memorija, O(log n):</b> za 100 kuća je rekurzija duboka najviše osam poziva.</p>`],
      ["Čemu onda služi", `
        <p>Kad se tabele svih delova sačuvaju, izmena jednog iznosa traži samo novo spajanje na putu od te kuće do vrha. Za milion kuća je to dvadeset spajanja, umesto novog prolaza kroz ceo niz. Struktura koja to radi zove se segmentno stablo. Isto tako, delovi mogu da se podele na više jezgara procesora. Nijedno od toga ovaj zadatak ne traži.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("split-at", "split_at")} daje dva isečka bez kopiranja.</li>
        <li><code>match</code> sa <code>return</code> u granama odmah rešava najmanje slučajeve, a grana <code>_ =&gt; {}</code> pušta dalje. Prazan deo mora da bude naveden: polovljenjem prazne ulice bi se opet dobila prazna, i rekurzija ne bi stala.</li>
        <li>Zatvorena funkcija <code>join</code> vidi obe tabele, pa se pravilo za šav piše samo jednom.</li></ul>`],
    ],
    frames({ nums }) {
      const n = nums.length, all = halvesOf(nums), leaves = all.filter((c) => !c.h), joins = all.filter((c) => c.h), f = [];
      const part = (c) => (c.to - c.from === 1 ? `kuća ${c.from}` : `kuće ${c.from}–${c.to - 1}`);
      f.push({ shown: [leaves[0].id], active: leaves[0].id, hl: ["[value] => return [[0, 0], [0, *value]],"], say: `Kuća 0, kao najmanji deo. Red kaže sme li prva kuća dela, a kolona sme li poslednja. Ovde je to ista kuća, pa joj trebaju obe dozvole: ${nums[0]} stoji samo dole desno.` });
      if (n > 1) f.push({ shown: leaves.map((c) => c.id), hl: ["left, right) = part.split_at(part.len() / 2);"], say: "Tako za svaku kuću. Rekurzija ih rešava jednu po jednu, a ovde su prikazane odjednom, jer ne zavise jedna od druge." });
      const shown = leaves.map((c) => c.id);
      joins.forEach((c, i) => {
        shown.push(c.id);
        const { a, b } = c, l = a.t[1][1] + b.t[0][1], r = a.t[1][0] + b.t[1][1];
        f.push({ shown: [...shown], active: c.id, from: [a.id, b.id], calc: [a.t[1][1], b.t[0][1], a.t[1][0], b.t[1][1]], hl: ["let left_may = a[f][1] + b[0][l];", "let right_may = a[f][0] + b[1][l];"], say: i === 0 ? `Spajaju se ${part(a)} i ${part(b)}. Na šavu sme ili leva ili desna kuća. Za donje desno polje: ako sme leva, ${a.t[1][1]} + ${b.t[0][1]} = ${l}; ako sme desna, ${a.t[1][0]} + ${b.t[1][1]} = ${r}. Upisuje se ${Math.max(l, r)}. Ostala tri polja idu isto, samo sa drugim dozvolama na spoljnim ivicama.`
          : `Delovi ${part(a)} i ${part(b)}: ako na šavu sme leva, ${a.t[1][1]} + ${b.t[0][1]} = ${l}, a ako sme desna, ${a.t[1][0]} + ${b.t[1][1]} = ${r}. ${a.t[1][1] + b.t[1][1] > Math.max(l, r) ? `Prost zbir najboljih, ${a.t[1][1]} + ${b.t[1][1]}, bio bi pogrešan, jer bi uzeo obe kuće na šavu.` : "Ovde se najbolji planovi dva dela na šavu ne sudaraju."}` });
      });
      const root = all.at(-1);
      f.push({ shown, done: true, root: root.id, answer: root.t[1][1], hl: ["solve(&nums)[1][1]"], say: `Za celu ulicu smeju i prva i poslednja kuća, pa je odgovor dole desno: <b>${root.t[1][1]}</b>. ${n > 1 ? `Spajanja je bilo ${n - 1}, a redosled nije bio važan.` : "Spajanja nije ni bilo."}` });
      return f;
    },
    draw(f, { nums }) {
      const all = halvesOf(nums), n = nums.length, w = 34, h = 27, m = [], edges = [];
      const lx = (i) => W / 2 + (i - (n - 1) / 2) * 92, cx = (c) => lx((c.from + c.to - 1) / 2), cy = (c) => 66 + c.h * 100, on = new Set(f.shown);
      m.push(...nums.map((v, i) => mark.text("v" + i, lx(i), 24, `kuća ${i}: ${v}`, { anchor: "middle", cls: "label", size: 13 })));
      for (const c of all) {
        if (!on.has(c.id)) continue;
        for (const r of [0, 1]) for (const l of [0, 1]) m.push(mark.cell(`t${c.id}_${r}${l}`, cx(c) + (l - 1) * (w + 1), cy(c) + (r - 1) * (h + 1), w, h, c.t[r][l], { size: 14, state: f.active === c.id ? (r && l ? "active" : "seen") : f.from?.includes(c.id) ? "compare" : f.done && c.id === f.root ? (r && l ? "found" : "idle") : f.done ? "dim" : "idle" }));
        for (const k of [c.a, c.b]) if (k) edges.push(mark.link("e" + k.id, cx(k), cy(k) + h + 3, cx(c) + (k === c.a ? -18 : 18), cy(c) - h - 4, { state: f.active === c.id ? "active" : "idle" }));
      }
      if (f.calc) { const [a, b, c, d] = f.calc; m.push(center("c", 430, `max(${a} + ${b}, ${c} + ${d}) = ${Math.max(a + b, c + d)}`)); }
      if (f.done) m.push(center("c", 430, `odgovor: ${f.answer}`, 20));
      if (!f.calc && !f.done) m.push(label("lg", W / 2, 430, "redovi: prva kuća ne sme, sme; kolone: poslednja ne sme, sme", { anchor: "middle" }));
      return [...edges, ...m];
    },
  };

  // ---------- 4. dve promenljive ----------
  const two = {
    id: "dva_zbira", tab: "4. Dva zbira", name: "Dva zbira", file: "two_sums", best: true, technique: ["DP over prefixes"], title: "Kuća po kuća, uz samo dva zapamćena zbira", height: 390,
    time: "O(n)", space: "O(1)",
    lead: "Ulica se gradi sleva nadesno. Za odluku o novoj kući trebaju samo dva broja: najbolji zbir do prethodne i najbolji zbir do one pre nje.",
    pro: "Jedan prolaz, dva broja i jedno poređenje po kući; najbrže u merenju na svakoj veličini", con: "Daje samo zbir; za spisak izabranih kuća treba zadržati i odluke",
    why: [["Zašto je izabrano", "Manje od jednog pogleda na svaku kuću ne može, a više ne treba."], ["Kada ne", "Kad se iznosi često menjaju, ili kad treba i spisak kuća."]],
    article: [
      ["Ideja", `
        <p>Zapažanje iz scene „Zadatak“ daje odgovor za n kuća iz odgovora za n − 1 i n − 2. Ako se krene od prazne ulice i dodaje kuća po kuća, oba su uvek već poznata. Stanje je dužina početka niza, pa je ovo ${concept("dp-nad-prefiksima", "DP nad prefiksima")}.</p>
        <p>Stariji odgovori od ta dva se više nikad ne gledaju. Zato umesto tabele ostaju dve promenljive, isto kao kod <a href="../leetcode_0070_climbing_stairs/index.html#dve">penjanja uz stepenice</a>. Razlika je što se tamo dva broja sabiraju, a ovde se bira veći.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog kruga važi: <code>best</code> je najveći zbir iz svih dosadašnjih kuća, a <code>before</code> iz svih osim poslednje. Nova kuća se ili preskoči, pa ostaje <code>best</code>, ili uzme. Tada njen sused ne sme, a <code>before</code> je baš najbolji zbir koji ga ne koristi. Treće mogućnosti nema, pa je veći od ta dva novi <code>best</code>. Stari <code>best</code> postaje novi <code>before</code>.</p>
        <p>Na početku su oba 0, jer iz prazne ulice nema šta da se uzme.</p>`],
      ["Gde se sakrilo preskakanje dve kuće", `
        <p>Nigde u kodu ne piše da razmak sme da bude veći od jedne kuće. Nije ni potrebno: <code>before</code> je najbolji zbir do te kuće, a ne zbir plana koji je baš na njoj. Ako je najbolji plan do tada ranije stao, razmak sam ispadne veći. U početnom primeru se to desi kod kuće 4: uzima se uz plan koji sadrži samo kuću 1.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n):</b> jedno sabiranje i jedno poređenje po kući, za 100 kuća sto krugova. Brže ne može, jer svaki iznos može da promeni odgovor. <b>Memorija, O(1):</b> dva broja, bez obzira na dužinu.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled upisa.</b> Ako se napiše <code>before = best; best = best.max(before + value);</code>, u drugoj naredbi je <code>before</code> već novi. Tada se kuća uzima uz zbir koji možda sadrži njenog suseda, i rezultat je zbir svih iznosa. Dodela para to sprečava.</li>
        <li><b>Poseban slučaj za jednu kuću.</b> Česta verzija počinje sa <code>nums[0]</code> i <code>max(nums[0], nums[1])</code>, i pukne za ulicu od jedne kuće. Kad se počne sa dve nule, nijedan poseban slučaj ne treba.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>(before, best) = (…)</code> izračuna celu desnu stranu pre nego što išta upiše. Nije potrebna pomoćna promenljiva.</li>
        <li><code>for value in nums</code> troši vektor i daje vrednosti, a ne reference, pa nema ni zvezdica ni indeksa. Zato nema ni provere granica.</li></ul>`],
    ],
    frames({ nums }) {
      const n = nums.length, plans = prefixPlans(nums), f = [];
      f.push({ i: 0, before: [], best: [], hl: ["let (mut before, mut best) = (0, 0);"], say: "Pre prve kuće su oba zbira nula. U svakom redu je plan koji taj zbir daje. Program pamti samo brojeve desno, a planovi su nacrtani da se vidi odakle oni potiču." });
      let told = false;
      for (let i = 0; i < n; i++) {
        const before = plans[i - 1] ?? [], best = plans[i], take = [...before, i], a = total(nums, best), b = total(nums, take), wide = b > a && before.length && i - before.at(-1) === 3;
        f.push({ i, before, best, take, win: b > a ? "take" : "skip", hl: ["(before, best) = (best, best.max(before + value));"], say: `Kuća ${i}, iznos ${nums[i]}. ${i === 0 ? `Preskok daje 0, a uzimanje 0 + ${nums[i]}.` : `Preskok ostavlja ${a}. Uzimanje ide uz <code>before</code>${i === 1 ? ", koji ne dira njenog suseda" : ""}: ${total(nums, before)} + ${nums[i]} = ${b}.`} ${b > a ? (best.length && !before.includes(best.at(-1)) ? `Bolje je uzeti, iako time otpada kuća ${best.at(-1)}.` : "Bolje je uzeti.") : a === b ? "Isto je, pa ostaje stari plan." : "Bolje je preskočiti."}${wide && !told ? ` Plan uz koji ide stao je kod kuće ${before.at(-1)}, pa su dve kuće preskočene same od sebe.` : ""}` });
        if (wide) told = true;
        if (i < n - 1) f.push({ i: i + 1, before: best, best: plans[i + 1], moved: true, hl: ["for value in nums {"], say: i === 0 ? "Zbirovi se pomere: dosadašnji <code>best</code> postaje <code>before</code>, a veći od dva postaje novi <code>best</code>. Stari <code>before</code> više nikom ne treba." : `Pomeranje: <code>before</code> je ${total(nums, best)}, <code>best</code> je ${total(nums, plans[i + 1])}.` });
      }
      const plan = plans[n];
      f.push({ i: n, before: plans[n - 1], best: plan, done: true, answer: total(nums, plan), hl: ["pub fn rob(nums: Vec<i32>) -> i32 {"], say: `Posle poslednje kuće je <code>best</code> odgovor: <b>${total(nums, plan)}</b>. ${plan.length > 1 ? `Plan je ${spell(nums, plan)}. ` : ""}Nijedna kuća nije pogledana dvaput.` });
      return f;
    },
    draw(f, { nums }) {
      const m = [...indices(nums, 24), ...street("h", 32, "iznosi", nums, (i) => (f.done ? "idle" : i === f.i ? "active" : i < f.i ? "seen" : "idle"))];
      const bar = (key, y, name, plan, upto, on) => street(key, y, name, nums, (i) => (i >= upto ? "ghost" : plan.includes(i) ? on : "dim"), total(nums, plan));
      m.push(...bar("b", 100, "before", f.before, Math.max(0, f.i - 1), "compare"), ...bar("c", 152, "best", f.best, f.i, f.done ? "found" : "seen"));
      if (f.take) m.push(label("t", 20, 222, `odluka o kući ${f.i}`), ...bar("s", 234, "preskoči", f.best, f.i, f.win === "skip" ? "found" : "seen"), ...bar("u", 286, "uzmi", f.take, f.i + 1, f.win === "take" ? "found" : "seen"), label("w", 170, 356, f.win === "take" ? "veće je: uzmi" : "ostaje: preskoči", { size: 16 }));
      if (f.done) m.push(center("a", 290, `odgovor: ${f.answer}`, 20));
      return m;
    },
  };

  LC.start({
    strict: true,
    number: 198, title: "House Robber", difficulty: "Srednje", url: "https://leetcode.com/problems/house-robber/",
    meta: {
      date: "2026-12-20",
      card: "samo vežba: u programima se sukobljavaju termini različitog trajanja, a ne susedna mesta u nizu, i za njih treba sortiranje i pretraga kojih ovde nema",
      summary: "Najveći zbir brojeva iz niza, a da nijedna dva izabrana nisu susedna.",
      topics: ["Dynamic programming", "Array"],
      techniques: ["DP over prefixes", "Backward DP", "Brute force", "Memoization", "Divide and conquer"],
      structures: ["Vec"],
      rust: ["if let", "Slice", "match", "split_at", "Slice patterns"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 28 }],
      presets: [
        { label: "Obe prečice greše", values: { nums: "2 11 6 3 8 10 9" } },
        { label: "LeetCode 1", values: { nums: "1 2 3 1" } },
        { label: "LeetCode 2", values: { nums: "2 7 9 3 1" } },
        { label: "Najmanji primer sa dve preskočene", values: { nums: "2 1 1 2" } },
        { label: "Najveća je zamka", values: { nums: "4 5 4" } },
        { label: "Osam jednakih", values: { nums: "5 5 5 5 5 5 5 5" } },
        { label: "Same nule", values: { nums: "0 0 0 0" } },
        { label: "Jedna kuća", values: { nums: "7" } },
      ],
      parse(v) {
        const nums = v.nums.replace(/[[\]]/g, "").split(/[\s,]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t) || +t > 400) throw new Error(`nums: „${t}“ nije ceo broj od 0 do 400.`); return +t; });
        if (!nums.length || nums.length > 8) throw new Error("nums: za prikaz treba od 1 do 8 kuća.");
        return { nums };
      },
      random(rnd) { const r = (k) => Math.floor(rnd() * k), top = [3, 13, 401][r(3)]; return { nums: Array.from({ length: 1 + r(8) }, () => r(top)) }; },
      /** Nezavisno od scena: svi podskupovi bez susednih, kao bitovi broja. */
      valid({ nums }, ans) {
        let most = 0;
        for (let set = 0; set < 1 << nums.length; set++) if (!(set & (set << 1))) most = Math.max(most, nums.reduce((s, v, i) => s + ((set >> i) & 1) * v, 0));
        return ans === most;
      },
    },
    scenes: [task, every, memo, halves, two],
    compare: {
      nLabel: "broj kuća",
      race: [5, 10, 20, 30],
      layouts: [["random", "slučajni iznosi od 0 do 400"], ["zigzag", "naizmenično veliki i mali"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačije iznose. Pravljenje ulaza i oslobađanje memorije se ne mere. Svaki plan je meren do 30 kuća, a ostala do 100, koliko zadatak dozvoljava.",
      verdictTitle: "Izabrano: dva zbira",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const r = at("random", 100), s = at("random", 30), names = { every_plan: "svaki plan", memo: "pamćenje", halves: "polovine" }, kinds = { random: "slučajni iznosi", zigzag: "naizmenični iznosi" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((k) => b[k] != null && b[k] < b.two_sums).map((k) => `${names[k]}, ${kinds[l]}, n = ${b.n}: ${t(b[k])} prema ${t(b.two_sums)}`)));
        return `<p>Jedan prolaz i dva broja. Najdužu ulicu, 100 kuća, reši za ${t(r.two_sums)}.</p>
        <ul><li><b>Zašto ne svaki plan:</b> za 30 kuća mu treba ${t(s.every_plan)}, a izabranom ${t(s.two_sums)}. Za 100 kuća ne bi završio.</li>
        <li><b>Zašto ne pamćenje:</b> isti broj odluka, ali uz dva poziva funkcije i upis u tabelu za svaku. Za 100 kuća traje ${t(r.memo)}, ${x(r.memo, r.two_sums)} puta više.</li>
        <li><b>Zašto ne polovine:</b> za svaki spoj računaju četiri zbira umesto jednog. Za 100 kuća traju ${t(r.halves)}, ${x(r.halves, r.two_sums)} puta više.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini. Ipak ne daje spisak izabranih kuća, za koji treba dodati pamćenje odluka."}</li></ul>`;
      },
      article: [
        ["Isto pravilo, četiri računa", `
          <table><thead><tr><th>rešenje</th><th>šta je jedno pitanje</th><th>koliko se puta računa</th><th>šta pamti</th></tr></thead><tbody>
          <tr><td>svaki plan</td><td>od kuće i do kraja</td><td>svaki put kad zatreba</td><td>ništa</td></tr>
          <tr><td>pamćenje</td><td>od kuće i do kraja</td><td>jednom</td><td>sve odgovore</td></tr>
          <tr><td>polovine</td><td>deo ulice, uz dozvole na ivicama</td><td>jednom</td><td>odgovore na putu do vrha</td></tr>
          <tr><td>dva zbira</td><td>prvih i kuća</td><td>jednom</td><td>poslednja dva</td></tr></tbody></table>
          <p>Prva dva i poslednje koriste isto zapažanje, samo sa suprotnih krajeva ulice. Ovde je smer svejedan. Primer gde nije je na stranici ${concept("dp-unazad", "DP unazad")}.</p>`],
        ["Kako se do rešenja dolazi", `
          <p>Redosled scena je i dobar redosled rada na nepoznatom zadatku. Prvo napiši tačno pravilo, makar i sporo. Zatim pogledaj od čega odgovor zavisi i zapamti ga. Na kraju vidi koji se zapisi stvarno čitaju, i ostale izbaci. Svaki korak se može proveriti prethodnim.</p>`],
        ["Kad treba i spisak kuća", `
          <p>Dva zbira zaborave kako su nastali. Dovoljno je da se uz svaku kuću zapiše jedan bit: uzeta ili preskočena u trenutku odluke. Posle prolaza se kreće od poslednje: ako je uzeta, zapiši je i skoči za dve unazad, inače za jednu. Vreme ostaje O(n), a memorija je n bitova.</p>`],
        ["Gde se ovakav izbor sreće", `
          <p>U stvarnim programima retko smetaju baš susedna mesta u nizu. Češće su to rezervacije ili oglasi sa početkom, krajem i zaradom, gde dva izabrana ne smeju da se preklope. Pravilo je isto, „preskoči ili uzmi“, samo što se uz uzeti termin ne vraća za dva mesta, nego na poslednji koji se završio pre njegovog početka. Termini se zato sortiraju po kraju, a to mesto se traži ${concept("binarna-pretraga", "binarnom pretragom")}. Vreme je tada O(n log n).</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Cela tabela petljom.</b> <code>dp[i] = max(dp[i − 1], dp[i − 2] + nums[i])</code>. Isti račun kao izabrano rešenje, uz niz od n brojeva od kojih se čitaju samo dva. Vredi kad treba i spisak kuća.</li>
          <li><b>Dva stanja, „uzeta“ i „nije uzeta“ poslednja kuća.</b> Takođe dva broja i jedan prolaz (${concept("dp-sa-stanjima", "DP sa stanjima")}). Nijedno nije bolje; ovaj oblik se lakše proširi na pravila kao što je „najviše dve zaredom“.</li>
          <li><b>Pohlepne prečice.</b> Svaka druga, i najveća prva. Obe greše na početnom primeru.</li>
          <li><b>Svi podskupovi kao bitovi broja.</b> Služi u testovima kao uzor. Za 100 kuća je još gore od rekurzije, jer prolazi i kroz nedozvoljene.</li></ul>`],
      ],
    },
  });
})();
