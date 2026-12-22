// 4Sum: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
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
  const four = (t) => code(`[${t.join(", ")}]`);
  const fours = (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "četvorka" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? "četvorke" : "četvorki"}`;
  const sorted = (nums) => nums.map((v, id) => ({ v, id })).sort((a, b) => a.v - b.v || a.id - b.id);
  /** Nezavisno od scena: svi podskupovi od četiri mesta preko bitova, pa različite vrednosti. */
  function solve({ nums, target }) {
    const out = new Map();
    for (let bits = 0; bits < 1 << nums.length; bits++) {
      const t = nums.filter((_, i) => (bits >> i) & 1).sort((a, b) => a - b);
      if (t.length === 4 && total(t) === target) out.set(String(t), t);
    }
    return [...out.values()];
  }

  // ---------- zajedničko crtanje ----------
  const cells = (d, y, state) => d.map((e, i) => mark.cell("a" + e.id, left(i, d.length), y, S, S, e.v, { sub: i, size: 22, state: state(i) }));
  const head = (text, target) => [mark.text("count", 24, 32, text, { cls: "label", size: 15 }), mark.text("target", W - 24, 32, `target = ${target}`, { anchor: "end", cls: "strong", size: 17 })];
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 19 })] : []);
  const found = (y, list, hot) => [
    mark.text("fl", 24, y + 23, "nađeno", { cls: "label", size: 15 }),
    ...(list.length ? [] : [mark.text("fnone", 100, y + 23, "još ništa", { cls: "label", size: 15 })]),
    ...list.map((t, k) => mark.cell("f" + t, 100 + (k % 4) * 160, y + Math.floor(k / 4) * 44, 150, 36, t.join(", "), { size: 16, state: String(t) === hot ? "found" : "seen" })),
  ];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 360,
    lead: "Dat je niz <code>nums</code> i broj <code>target</code>. Vrati <b>sve različite</b> četvorke brojeva sa četiri različita mesta čiji je zbir <code>target</code>.",
    frames(input) {
      const { nums, target } = input, d = nums.map((v, id) => ({ v, id })), all = solve(input), f = [];
      const places = (t) => { const used = []; for (const x of t) used.push(nums.findIndex((v, i) => v === x && !used.includes(i))); return used; };
      f.push({ d, list: [], say: nums.length < 4 ? `Niz ima samo ${nums.length} ${nums.length === 1 ? "broj" : "broja"}. Četiri različita mesta ne postoje, pa je rezultat sigurno prazan. Zadatak takve nizove dozvoljava.` : `Ulaz je niz od ${nums.length} brojeva i <code>target = ${target}</code>. Pravila su ista kao kod 3Sum, ali se biraju četiri mesta, a cilj više nije uvek nula.` });
      if (nums.length >= 4 && total(nums.slice(0, 4)) !== target) f.push({ d, list: [], hit: [0, 1, 2, 3], st: "compare", text: eq(nums.slice(0, 4)), say: `Prva četiri mesta daju ${total(nums.slice(0, 4))}, a treba ${target}. Ova četvorka otpada.` });
      all.forEach((t, k) => f.push({ d, list: all.slice(0, k + 1), hot: String(t), hit: places(t), st: "found", text: eq(t), say: `${four(t)} ima zbir ${target}.${k ? "" : " Redosled brojeva i redosled četvorki u rezultatu nisu bitni."}${new Set(t).size < 4 ? " Ista vrednost sme da se ponovi ako u nizu stoji na više mesta." : ""}` }));
      f.push({ d, list: all, answer: all, say: all.length ? `Rezultat: ${fours(all.length)}. Svaka se navodi jednom, i kad može da se sastavi od različitih mesta.` : "Nijedna četvorka nema traženi zbir, pa se vraća prazan niz." });
      return f;
    },
    draw: (f, { target }) => [...head(`brojeva: ${f.d.length}`, target), ...cells(f.d, 64, (i) => (f.hit?.includes(i) ? f.st : "idle")), ...formula(188, f.text), ...found(226, f.list, f.hot)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Isto pitanje kao u zadatku <a href="../leetcode_0015_three_sum/index.html">3Sum</a>, samo sa jednim brojem više i sa ciljem po izboru.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>nums = [1, 0, -1, 0, -2, 2], target = 0
  ->  [[-2, -1, 1, 2], [-2, 0, 0, 2], [-1, 0, 0, 1]]
nums = [2, 2, 2, 2, 2], target = 8
  ->  [[2, 2, 2, 2]]</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Niz ima od 1 do 200 brojeva.</b> Dakle može da ih ima i manje od četiri. Tada je rezultat prazan, a kod koji računa <code>len() - 3</code> bez provere prekida rad.</li>
        <li><b>Brojevi i cilj su između −10<sup>9</sup> i 10<sup>9</sup>.</b> To je glavna zamka zadatka, objašnjena ispod.</li></ul>`],
      ["Zbir koji ne staje u i32", `
        <p>Najveći <code>i32</code> je 2.147.483.647. Već tri broja od po milijardu daju više od toga, a četiri daju četiri milijarde. Pravi test sa LeetCode-a je upravo takav: četiri puta 1.000.000.000 i cilj −294.967.296.</p>
        <p>Taj cilj nije slučajan. Kad se četiri milijarde preliju u 32 bita, dobije se baš −294.967.296, pa bi pogrešan program prijavio rešenje koje ne postoji. U Rustu bi se u razvojnoj verziji program prekinuo, a u optimizovanoj bi se broj prelio bez upozorenja.</p>
        <p>Zato sva rešenja sabiraju u <code>i64</code>. Važno je da se brojevi prošire <b>pre</b> sabiranja. Ako se proširi tek gotov zbir, već je kasno. Više na stranici <a href="../../concepts/i64-from.html">i64::from</a>.</p>`],
      ["Odsecanje koje važi i za negativne", `
        <p>U zadatku 3Sum je posao prestajao kad prvi broj postane pozitivan. Primamljivo je da se ovde prepiše „prekini kad je prvi broj veći od cilja“. To je pogrešno: za <code>[-5, -4, -3, -2]</code> i cilj −14, prvi broj −5 je veći od −14, a rešenje ipak postoji. Dodavanje negativnih brojeva smanjuje zbir.</p>
        <p>Ispravno je da se sa ciljem uporedi najmanji <b>zbir od četiri broja</b> koji je još moguć.</p>`],
      ["Koliko mogućnosti ima", `
        <p>Od 200 brojeva četvorka može da se izabere na 64.684.950 načina. Granica od 200, umesto 3.000 kao kod 3Sum, pokazuje da se očekuje rešenje sa trećim stepenom.</p>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Isprobaj sve četvorke mesta", height: 360,
    time: "O(n⁴)", space: "O(1)",
    lead: "Četiri petlje, jedna u drugoj. Niz je sortiran, pa iste vrednosti uvek daju isti zapis, a ponavljanja odbacuje skup.",
    pro: "Direktan prevod zadatka u kod", con: "Još jedan broj u zadatku znači još jednu petlju i n puta više posla",
    why: [["Prednost", "Jedino o čemu treba misliti je širi tip za zbir."], ["Mana", "Dvostruko duži niz traži oko šesnaest puta više vremena."]],
    frames(input) {
      const { nums, target } = input, d = sorted(nums), v = d.map((e) => e.v), n = d.length, list = [], f = [];
      let tries = 0, dup = false;
      f.push({ d, list: [], tries, hl: ["nums.sort_unstable()"], say: `Niz je sortiran. Uz a &lt; b &lt; c &lt; d i vrednosti u četvorci su rastuće, pa skup prepoznaje ponovljene. ${n < 4 ? "Brojeva ima manje od četiri, pa najdublja petlja nema nijedan krug." : ""}` });
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) for (let e = c + 1; e < n; e++) {
        const t = [v[a], v[b], v[c], v[e]], s = total(t), ok = s === target, again = ok && list.some((q) => String(q) === String(t));
        tries++;
        if (ok && !again) list.push(t);
        f.push({ d, hit: [a, b, c, e], st: ok ? "found" : "compare", tries, list: [...list], hot: ok ? String(t) : null, text: eq(t), hl: ok ? ["found.insert(four)"] : ["four.map(i64::from).iter().sum::<i64>() == target"],
          say: again ? `${four(t)} je opet tu, sa drugih mesta. ${dup ? "Skup je odbacuje." : "Skup je već ima, pa se ništa ne menja."}` : ok ? `Zbir je ${target}, pa četvorka ulazi u skup.` : tries === 1 ? `Prva četvorka daje ${s}. Svaki broj se pre sabiranja proširi na <code>i64</code>, jer zbir četiri velika broja ne staje u <code>i32</code>.` : `Zbir je ${s}, a treba ${target}.` });
        if (again) dup = true;
      }
      f.push({ d, list: [...list], tries, answer: [...list], hl: ["found.into_iter()"], say: `Isprobano četvorki: ${tries}. ${list.length ? `U skupu: ${fours(list.length)}.` : "Skup je prazan."} Za 200 brojeva bi ih bilo skoro 65 miliona.` });
      return f;
    },
    draw: (f, { target }) => [...head(`isprobano četvorki: ${f.tries}`, target), ...cells(f.d, 64, (i) => (f.hit?.includes(i) ? f.st : f.answer ? "dim" : "idle")), ...formula(188, f.text), ...found(226, f.list, f.hot)],
    article: [
      ["Ideja", `
        <p>Isto kao gruba sila za 3Sum, sa još jednom petljom. Svaki izbor četiri mesta se pogleda jednom, a skup čuva različite vrednosti.</p>`],
      ["Šta se menja dodavanjem jednog broja", `
        <p>Svaka petlja množi posao sa n. Dve petlje su za 200 brojeva 19.900 parova, tri 1,3 miliona trojki, a četiri 64,7 miliona četvorki. Zato se isplati svaka petlja koja može da se izbegne.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n⁴).</b> Tačno n · (n − 1) · (n − 2) · (n − 3) / 24 provera.</p>
        <p><b>Memorija, O(1)</b>, ako se ne računa rezultat.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>four.map(i64::from)</code> primeni funkciju na svaki element niza i vrati nov niz iste dužine, <code>[i64; 4]</code>, na steku. Metoda <code>map</code> postoji i za obične nizove, ne samo za iteratore.</li>
        <li><code>sum::&lt;i64&gt;()</code> mora da navede tip rezultata, jer bi inače poređenje moglo da znači i nešto drugo.</li>
        <li>U skup ulazi <code>[i32; 4]</code>. Niz stalne dužine ne traži memoriju na heap-u, a poredi se broj po broj.</li></ul>`],
      ["Čemu ipak služi", `
        <p>U testovima. Brža rešenja ovde imaju četiri mesta gde se preskaču jednaki ili odsecaju nemogući brojevi. Svako od njih lako može da preskoči previše, a poređenje sa grubom silom to odmah otkrije.</p>`],
    ],
  };

  // ---------- 2. zbirovi parova ----------
  const pairSums = {
    id: "zbirovi_parova", tab: "2. Zbirovi parova", name: "Zbirovi parova", file: "pair_sums", title: "Četvorka je par i još jedan par", height: 470,
    time: "O(n³)", space: "O(n²)",
    lead: "Zbirovi parova se čuvaju u heš mapi. Za svaki novi par se pita da li postoji raniji par koji ga dopunjuje do cilja. To je Two Sum, samo nad parovima.",
    pro: "Kad je rešenja malo, vreme je praktično kvadratno", con: "Mapa drži oko n² / 2 parova, i svaki se hešira",
    why: [["Prednost", "Najsporije raste kad su brojevi raznovrsni, jer za većinu parova dopuna ne postoji."], ["Mana", "Na dužinama iz zadatka priprema mape pojede celu prednost, pa su najviše izjednačeni sa dva pokazivača."]],
    frames(input) {
      const { nums, target } = input, d = sorted(nums), v = d.map((e) => e.v), n = d.length, list = [], pairs = [], f = [];
      let asks = 0, missSaid = false, hitSaid = false, dup = false, sameSaid = false;
      f.push({ d, list: [], pairs: [], asks, hl: ["let mut pairs: HashMap"], say: "Mapa čuva parove po zbiru: ključ je zbir, a vrednost spisak parova koji ga daju. Na početku je prazna. Niz je sortiran da bi četvorke izlazile uređene." });
      for (let c = 0; c < n; c++) {
        for (let e = c + 1; e < n; e++) {
          if (!pairs.length) {
            asks++;
            if (!c && e === n - 1 && n > 3) f.push({ d, c, e, asks, pairs: [], list: [], hl: ["for d in c + 1..nums.len()"], say: `Dok je treći broj na mestu 0 ili 1, levo od njega nema celog para. Mapa je prazna, pa sva ta pitanja ostaju bez odgovora. Poseban uslov za početak nije potreban.` });
            continue;
          }
          const need = target - v[c] - v[e], hits = pairs.filter((p) => p.s === need);
          asks++;
          const base = { d, c, e, asks, pairs: [...pairs], need, text: `${target} − ${par(v[c])} − ${par(v[e])} = ${need}` };
          if (!hits.length) {
            f.push({ ...base, list: [...list], hl: ["let need = target"], say: `Par ${v[c]} i ${v[e]} traži raniji par sa zbirom ${need}. ${missSaid ? "U mapi ga nema." : "U mapi takvog ključa nema, pa je pitanje rešeno jednim pogledom, bez prolaska kroz niz."}` });
            missSaid = true;
          } else {
            const fresh = [], old = [];
            for (const p of hits) { const t = [...p.t, v[c], v[e]]; if (list.some((q) => String(q) === String(t))) old.push(t); else { list.push(t); fresh.push(t); } }
            f.push({ ...base, hits: hits.map((p) => p.key), list: [...list], hot: fresh.length ? String(fresh[0]) : String(old[0]), hl: ["if let Some(lower) = pairs.get(&need)", "found.insert("], say: `Za ${v[c]} i ${v[e]} treba ${need}, a u mapi ${hits.length === 1 ? "postoji par" : "postoje parovi"} ${hits.map((p) => four(p.t)).join(", ")}. ${fresh.length ? `Nova četvorka: ${fresh.map(four).join(", ")}.` : ""}${old.length ? ` ${dup ? "Ponovljenu" : "Već viđenu"} četvorku skup ne prima ponovo.` : ""}${hitSaid ? "" : " Svi parovi u mapi su levo od trenutnog, pa su četiri mesta sigurno različita."}` });
            hitSaid = true; if (old.length) dup = true;
          }
        }
        const added = [];
        let same = 0;
        for (let a = 0; a < c; a++) {
          const t = [v[a], v[c]], s = total(t), prev = pairs.filter((p) => p.s === s).at(-1);
          if (prev && String(prev.t) === String(t)) { same++; continue; }
          const p = { t, s, key: `${a}_${c}` };
          pairs.push(p); added.push(p.key);
        }
        if (c && c < n - 2) {
          f.push({ d, c, asks, upto: c, added, pairs: [...pairs], list: [...list], hl: ["let pair = (nums[a], nums[c])", "same_sum.push(pair)"], say: `Broj ${v[c]} je završen kao treći, pa sada ulazi u mapu kao drugi broj u paru sa svima levo. Novih parova: ${added.length}.${same && !sameSaid ? ` Neki su izostavljeni, jer isti par vrednosti već postoji. Pošto je niz sortiran, dovoljno je pogledati poslednji u spisku za taj zbir.` : ""}` });
          if (same) sameSaid = true;
        }
      }
      f.push({ d, asks, pairs: [...pairs], list: [...list], answer: [...list], hl: ["found.into_iter()"], say: n < 4 ? "Brojeva ima manje od četiri, pa dva odvojena para ne postoje. Rezultat je prazan." : `Kraj. Pitanja upućenih mapi: ${asks}, po jedno za svaki par mesta. ${list.length ? `Rezultat: ${fours(list.length)}.` : "Nijedna četvorka nema traženi zbir."}` });
      return f;
    },
    draw(f, { target }) {
      const n = f.d.length;
      const st = (k) => (f.answer ? "dim" : k === f.c || k === f.e ? (f.hits ? "found" : f.e == null ? "active" : "compare") : f.upto != null ? (k < f.upto ? "seen" : "dim") : f.c != null && k < f.c ? "seen" : "idle");
      const m = [...head(`pitanja mapi: ${f.asks}`, target), ...cells(f.d, 60, st), ...formula(178, f.text), mark.text("pl", 24, 216, "mapa: par i njegov zbir", { cls: "label", size: 15 })];
      if (!f.pairs.length) m.push(mark.text("pnone", 24, 248, "prazna", { cls: "label", size: 15 }));
      f.pairs.forEach((p, k) => m.push(mark.cell("p" + p.key, 24 + (k % 9) * 79, 228 + Math.floor(k / 9) * 56, 72, 32, p.t.join(", "), { size: 14, sub: `zbir ${p.s}`, state: f.hits?.includes(p.key) ? "found" : f.added?.includes(p.key) ? "active" : "seen" })));
      return [...m, ...found(396, f.list.slice(0, 4), f.hot), ...(f.list.length > 4 ? [mark.text("more", 100, 456, `i još ${f.list.length - 4}`, { cls: "label", size: 15 })] : [])];
    },
    article: [
      ["Ideja", `
        <p>Zbir četiri broja je zbir dva para. Ako se zna zbir jednog para, zna se i koliki mora da bude zbir drugog. To je isto <a href="../../concepts/trazenje-dopune.html">traženje dopune</a> kao u zadatku <a href="../leetcode_0001_two_sum/index.html">Two Sum</a>, samo što su „brojevi“ sada parovi.</p>
        <p>Mapa za svaki zbir čuva spisak parova koji ga daju, jer ih može biti više.</p>`],
      ["Kako se obezbeđuju četiri različita mesta", `
        <p>Da se u mapu odmah stave svi parovi, par na mestima (0, 2) bi mogao da se spoji sa parom (2, 5), i mesto 2 bi bilo upotrebljeno dvaput. Zato se mapa puni postepeno. Dok je <code>c</code> treći broj, u njoj su samo parovi <b>levo</b> od njega. Tek kad se sa tim <code>c</code> završi, dodaju se parovi u kojima je on drugi.</p>
        <p>Tako se svaka četvorka mesta a &lt; b &lt; c &lt; d razmatra samo u jednoj podeli: prva dva levo, druga dva desno. Isti red „prvo pitaj, pa upiši“ postoji i u Two Sum sa jednim prolazom.</p>`],
      ["Duplikati", `
        <p>Javljaju se na dva mesta. Isti par vrednosti može da nastane sa raznih mesta, pa bi spiskovi u mapi rasli bez potrebe. Pošto je niz sortiran, jednaki parovi stižu jedan za drugim, i dovoljno je pogledati poslednji upisan.</p>
        <p>Ostaje još ponavljanje trećeg i četvrtog broja. Za to služi skup rezultata.</p>`],
      ["Složenost", `
        <p><b>Vreme, najviše O(n³) u proseku.</b> Parova ima oko n² / 2, i za svaki se mapa pita jednom. To bi bilo O(n²), ali za jedan zbir može da postoji više parova. Za dati zbir prvi broj određuje drugi, pa ih je najviše oko n. Otuda najviše n² · n.</p>
        <p>Kad su brojevi raznovrsni, spiskovi su uglavnom prazni i vreme je blizu O(n²). „U proseku“ stoji zbog heš tabele.</p>
        <p><b>Memorija, O(n²).</b> Za 200 brojeva do 19.900 parova. Za nekoliko hiljada brojeva to su već milioni.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>pairs.entry(sum).or_default()</code> vraća spisak za taj zbir, a ako ga nema, prvo upiše prazan. Više o <code>entry</code> je na stranici <a href="../../concepts/hashmap.html">HashMap</a>.</li>
        <li><code>same_sum.last() != Some(&pair)</code> je tačno i kad je spisak prazan, jer je <code>last()</code> tada <code>None</code>.</li>
        <li>Ključ je <code>i64</code>. Zbir dva broja iz zadatka još staje u <code>i32</code>, ali dopuna <code>target − c − d</code> ne mora.</li></ul>`],
      ["Kada je ovo pravi izbor", `
        <p>Kad je niz dugačak, brojevi raznovrsni, a memorije ima. Isti postupak je i standardno rešenje zadatka 454 (4Sum II), gde su četiri odvojena niza i traži se samo broj rešenja. Tamo nema ni duplikata ni spiskova, pa je zaista O(n²).</p>`],
    ],
  };

  // ---------- 3. dva pokazivača ----------
  const pointers = {
    id: "dva_pokazivaca", tab: "3. Dva pokazivača", name: "Dva pokazivača sa odsecanjem", file: "two_pointers", best: true, technique: ["Sorting", "Two pointers", "Skipping duplicates"], title: "Dve petlje, dva pokazivača i rano odsecanje", height: 400,
    time: "O(n³)", space: "O(1)",
    lead: "Prva dva broja biraju petlje, a druga dva pokazivači. Pre svakog prolaza se proverava da li je cilj uopšte moguć, pa se prolazi koji ne mogu da uspeju preskoče.",
    pro: "Bez dodatne memorije; nemoguć prolaz se odbaci jednim poređenjem", con: "Četiri preskakanja i odsecanja, i svako mora da bude tačno",
    why: [["Prednost", "Svaki korak je jedno sabiranje i poređenje, bez heširanja."], ["Na šta paziti", "Odsecanje poredi najmanji i najveći mogući zbir, a ne sam broj sa ciljem."]],
    frames(input) {
      const { nums, target } = input, raw = nums.map((v, id) => ({ v, id })), d = sorted(nums), v = d.map((e) => e.v), n = d.length, list = [], f = [];
      let steps = 0;
      const said = {}, once = (k, long, short) => (said[k] ? short : ((said[k] = true), long));
      const snap = (o) => f.push({ d, steps, list: [...list], ...o });
      f.push({ d: raw, steps, list: [], hl: ["nums.into_iter().map(i64::from)"], say: "Brojevi se odmah prepisuju u <code>i64</code>, da nijedan kasniji zbir ne mora posebno da se čuva od prekoračenja." });
      snap({ hl: ["nums.sort_unstable()"], say: n < 4 ? "Brojeva ima manje od četiri. <code>saturating_sub</code> daje nulu umesto negativnog broja, pa spoljna petlja nema nijedan krug." : "Posle sortiranja je lako reći koji je najmanji, a koji najveći zbir još moguć. To će biti osnov za odsecanje." });
      outer: for (let i = 0; i < n - 3; i++) {
        if (i && v[i] === v[i - 1]) { snap({ i, cut: [i], hl: ["if i > 0 && nums[i] == nums[i - 1]"], say: `Prvi broj ${v[i]} je isti kao prethodni, pa bi dao iste četvorke. Preskače se.` }); continue; }
        const low = v.slice(i, i + 4), high = [v[i], ...v.slice(n - 3)];
        if (total(low) > target) { snap({ i, cut: [i, i + 1, i + 2, i + 3], text: `${eq(low)} > ${target}`, hl: ["nums[i..i + 4].iter()"], say: `Najmanji zbir koji počinje sa ${v[i]} je ${total(low)}, a to je već više od ${target}. Svi sledeći prvi brojevi su bar toliki, pa je ceo posao gotov.` }); break outer; }
        if (total(high) < target) { snap({ i, cut: [i, n - 3, n - 2, n - 1], text: `${eq(high)} < ${target}`, hl: ["nums[n - 3..].iter()"], say: `${once("hi", `Čak i sa tri najveća broja, ${v[i]} daje samo ${total(high)}. Cilj ${target} sa ovim prvim brojem nije moguć, ali sa većim možda jeste. Zato ovde stoji <code>continue</code>, a ne <code>break</code>.`, `Ni sa tri najveća broja ${v[i]} ne stiže do ${target}. Sledeći prvi broj.`)}` }); continue; }
        for (let j = i + 1; j < n - 2; j++) {
          if (j > i + 1 && v[j] === v[j - 1]) { snap({ i, j, cut: [j], hl: ["if j > i + 1 && nums[j] == nums[j - 1]"], say: `Drugi broj ${v[j]} je isti kao prethodni drugi, uz isti prvi. ${once("dupj", "Uslov je <code>j &gt; i + 1</code>, a ne <code>j &gt; 0</code>: drugi broj sme da bude jednak <b>prvom</b>, jer su to dva različita mesta.", "Preskače se.")}` }); continue; }
          const two = v[i] + v[j], lo = two + v[j + 1] + v[j + 2], hi = two + v[n - 2] + v[n - 1];
          if (lo > target) { snap({ i, j, cut: [j, j + 1, j + 2], text: `najmanje ${lo} > ${target}`, hl: ["two + nums[j + 1] + nums[j + 2] > target"], say: `Uz ${v[i]} i ${v[j]} najmanji zbir je ${lo}, više od ${target}. ${once("loj", `Sa većim drugim brojem bi bio još veći, pa se za prvi broj ${v[i]} dalje ne gleda.`, "Prelazi se na sledeći prvi broj.")}` }); break; }
          if (hi < target) { snap({ i, j, cut: [j, n - 2, n - 1], text: `najviše ${hi} < ${target}`, hl: ["two + nums[n - 2] + nums[n - 1] < target"], say: `Uz ${v[i]} i ${v[j]} najveći zbir je ${hi}, manje od ${target}. ${once("hij", "Ceo prolaz pokazivača je time preskočen po ceni jednog poređenja.", "Prolaz se preskače.")}` }); continue; }
          let l = j + 1, r = n - 1;
          snap({ i, j, l, r, text: `${plus([v[i], v[j]])} = ${two},  treba još ${target - two}`, hl: ["let (mut l, mut r)"], say: `Prva dva broja su ${v[i]} i ${v[j]}, pa druga dva treba da daju ${target - two}. ${once("start", "Odavde je sve kao u zadatku 3Sum: L sa početka ostatka, R sa kraja.", "Pokazivači kreću sa krajeva ostatka.")}` });
          while (l < r) {
            const t = [v[i], v[j], v[l], v[r]], s = total(t);
            steps++;
            if (s < target) { snap({ i, j, l, r, st: "compare", text: eq(t), hl: ["Ordering::Less => l += 1"], say: `Zbir ${s} je manji od ${target}, pa L ide udesno.` }); l++; }
            else if (s > target) { snap({ i, j, l, r, st: "compare", text: eq(t), hl: ["Ordering::Greater => r -= 1"], say: `Zbir ${s} je veći od ${target}, pa R ide ulevo.` }); r--; }
            else {
              list.push(t);
              snap({ i, j, l, r, st: "found", hot: String(t), text: eq(t), hl: ["result.push("], say: `Zbir je tačno ${target}. ${four(t)} se upisuje, i traži se dalje.` });
              const from = ++l;
              while (l < r && v[l] === v[l - 1]) l++;
              if (l > from) snap({ i, j, l, r, hot: String(t), hl: ["while l < r && nums[l] == nums[l - 1]"], say: `Sledeći levi broj je opet ${v[from]}, pa L preskače sve jednake.` });
            }
          }
        }
      }
      snap({ answer: [...list], hl: ["let mut result = Vec::new()"], say: `${list.length ? `Rezultat: ${fours(list.length)}.` : "Nijedna četvorka nema traženi zbir."} Poređenja sa pokazivačima je bilo ${steps}${n > 3 ? `, a izbora četiri mesta ima ${n * (n - 1) * (n - 2) * (n - 3) / 24}` : ""}.` });
      return f;
    },
    draw(f, { target }) {
      const n = f.d.length;
      const st = (k) => (f.answer ? "dim" : f.cut?.includes(k) ? "compare" : k === f.i || k === f.j ? (f.st === "found" ? "found" : "active") : k === f.l || k === f.r ? f.st || "active" : f.i != null && (k < f.i || (f.l != null && (k < f.l || k > f.r))) ? "dim" : "idle");
      const m = [...head(`poređenja: ${f.steps}`, target), ...cells(f.d, 64, st)];
      for (const [key, name] of [["i", "i"], ["j", "j"], ["l", "L"], ["r", "R"]]) if (f[key] != null) m.push(mark.pointer(key, mid(f[key], n) + (f.l === f.r && key === "l" ? -14 : f.l === f.r && key === "r" ? 14 : 0), 148, name, { state: "active" }));
      return [...m, ...formula(232, f.text), ...found(276, f.list, f.hot)];
    },
    article: [
      ["Ideja", `
        <p>Zadatak <a href="../leetcode_0015_three_sum/index.html#dva_pokazivaca">3Sum</a> je rešen tako što je jedan broj izabran petljom, a ostatak prepušten Two Sumu. Ovde se petljom biraju dva broja. Sve ostalo je isto: sortiranje, dva pokazivača i preskakanje jednakih.</p>`],
      ["Preskakanje duplikata na svakom nivou", `
        <p>Ista četvorka se ponavlja samo ako se na nekom nivou ponovi ista vrednost, dok su prethodne nepromenjene. Zato svaki nivo ima svoje preskakanje:</p>
        <pre>i > 0      &amp;&amp;  nums[i] == nums[i - 1]
j > i + 1  &amp;&amp;  nums[j] == nums[j - 1]
posle pogotka: while nums[l] == nums[l - 1]</pre>
        <p>Granica je uvek početak <b>tog</b> nivoa. Za niz <code>[2, 2, 2, 2]</code> drugi broj sme da bude jednak prvom, i zato nije napisano <code>j > 0</code>. Više o tome je na stranici <a href="../../concepts/preskakanje-duplikata.html">Preskakanje duplikata</a>.</p>`],
      ["Rano odsecanje", `
        <p>U sortiranom nizu se granice zbira znaju unapred:</p>
        <ul><li><b>Najmanji mogući zbir</b> su uzastopni brojevi od trenutnog mesta. Ako je on veći od cilja, veći početni broj ne može da pomogne: <code>break</code>.</li>
        <li><b>Najveći mogući zbir</b> je trenutni broj i najveći sa kraja niza. Ako je on manji od cilja, ovaj početni broj ne valja, ali sledeći možda hoće: <code>continue</code>.</li></ul>
        <p>Zamena ta dva izraza je tiha greška: program radi, ali izgubi neka rešenja. Složenost u najgorem slučaju ostaje ista, a koliko se prolaza preskoči zavisi od brojeva i cilja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n³).</b> Parova (i, j) ima oko n² / 2, a za svaki pokazivači naprave najviše n koraka. Za 200 brojeva to je najviše oko 1,3 miliona koraka, naspram 64,7 miliona kod grube sile.</p>
        <p><b>Memorija, O(1)</b> bez rezultata. Prepisivanje u <code>i64</code> formalno pravi nov niz od n brojeva. Može i bez njega, ako se brojevi proširuju pri svakom sabiranju, ali bi kod bio manje pregledan. U pitanju je 1.600 bajtova za najveći ulaz.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>0..n.saturating_sub(3)</code> je za kraći niz prazan opseg. Obično <code>n - 3</code> bi za <code>n = 1</code> prekinulo program, jer <code>usize</code> nema negativne vrednosti.</li>
        <li><code>nums[i..i + 4].iter().sum::&lt;i64&gt;()</code> sabira <a href="../../concepts/isecak.html">isečak</a> od četiri broja.</li>
        <li><code>four.map(|x| x as i32)</code> vraća brojeve u početni tip. Ovde je <code>as</code> bezbedno, jer su brojevi i stigli kao <code>i32</code>.</li></ul>`],
      ["Uopštenje: k brojeva", `
        <p>Pošto svaki nivo radi isto, petlje mogu da se zamene <a href="../../concepts/rekurzija.html">rekurzijom</a>: za k brojeva izaberi prvi, pa traži k − 1 u ostatku, a za dva upotrebi pokazivače. U skraćenom obliku:</p>
        <pre>k_sum(niz, cilj, k):
    ako je k = 2: dva pokazivača
    inače za svaki različit prvi broj x:
        k_sum(ostatak iza x, cilj − x, k − 1)</pre>
        <p>Vreme je O(n<sup>k − 1</sup>). Za četiri broja to je isti algoritam i isti broj koraka, pa ovde nema posebnu scenu. Vredi ga napisati kad k nije unapred poznato.</p>`],
    ],
  };

  LC.start({
    number: 18, title: "4Sum", difficulty: "Srednje", url: "https://leetcode.com/problems/4sum/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: četvorke sa tačnim zbirom se retko traže",
      summary: "Nađi sve različite četvorke brojeva čiji je zbir target.",
      topics: ["Array", "Hash table"],
      techniques: ["Brute force", "Complement lookup", "Sorting", "Two pointers", "Skipping duplicates"],
      structures: ["Vec", "HashMap", "HashSet"],
      rust: ["i64::from", "if let", "Slice", "Ordering"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 24 }, { id: "target", label: "target", size: 6 }],
      presets: [
        { label: "LeetCode 1", values: { nums: "1, 0, -1, 0, -2, 2", target: "0" } },
        { label: "LeetCode 2: sve isto", values: { nums: "2, 2, 2, 2, 2", target: "8" } },
        { label: "Negativan cilj", values: { nums: "-5, 1, -4, -3, 2, -2", target: "-14" } },
        { label: "Odsecanje sa obe strane", values: { nums: "-9, 1, 2, 3, 4, 5, 9", target: "14" } },
        { label: "Mnogo jednakih", values: { nums: "1, 2, 1, 2, 1, 2", target: "6" } },
        { label: "Premalo brojeva", values: { nums: "3, 5, 1", target: "9" } },
      ],
      parse(v) {
        const int = (name, t) => { if (!/^-?\d+$/.test(t)) throw new Error(`${name}: „${t}“ nije ceo broj.`); return +t + 0; };
        const nums = v.nums.split(/[\s,;[\]]+/).filter(Boolean).map((t) => int("nums", t)), target = int("target", v.target.trim());
        if (!nums.length || nums.length > 7) throw new Error("nums: za prikaz treba od 1 do 7 brojeva.");
        if (nums.some((x) => Math.abs(x) > 99) || Math.abs(target) > 999) throw new Error("Za prikaz brojevi treba da budu između −99 i 99, a target između −999 i 999.");
        return { nums, target };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 7), range = 1 + Math.floor(rnd() * 5), one = () => Math.floor(rnd() * (2 * range + 1)) - range;
        return { nums: Array.from({ length: n }, one), target: one() + one() };
      },
      valid(input, ans) {
        const key = (list) => list.map((t) => String([...t].sort((a, b) => a - b))).sort().join(";");
        return key(ans) === key(solve(input));
      },
    },
    scenes: [task, brute, pairSums, pointers],
    compare: {
      nLabel: "broj elemenata",
      layouts: [["random", "nasumični brojevi"], ["repeat", "mnogo ponavljanja"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Cilj je nula. Nasumični brojevi su iz celog dozvoljenog opsega, a u rasporedu „mnogo ponavljanja“ su između −10 i 10. Zadatak dozvoljava najviše 200 brojeva; veći ulazi su tu da se vidi kako vreme raste, a gruba sila na njima nije merena.",
      verdictTitle: "Izabrano: dva pokazivača sa odsecanjem",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((q) => q.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const x = (layout, n, f) => round(at(layout, n)[f] / at(layout, n).two_pointers);
        const big = at("random", 1000), r = big.two_pointers / big.pair_sums;
        return `<p>Ima istu granicu u najgorem slučaju kao zbirovi parova, ali ne traži dodatnu memoriju. Za 100 nasumičnih brojeva je ${x("random", 100, "pair_sums")} puta brže od njih, a ${x("random", 100, "brute_force")} puta brže od grube sile. Kad ima mnogo ponavljanja, za 200 brojeva je ${x("repeat", 200, "pair_sums")} puta brže od zbirova parova.</p>
        <ul><li><b>Zašto ne gruba sila:</b> za 200 brojeva, što je granica zadatka, traje ${round(at("random", 200).brute_force / 1e6)} ms, a izabrano rešenje ${round(at("random", 200).two_pointers / 1e6)} ms.</li>
        <li><b>Zašto ne zbirovi parova:</b> prednost se sa dužinom smanjuje, pa za 200 nasumičnih brojeva oba traju skoro isto: ${round(at("random", 200).pair_sums / 1e6)} i ${round(at("random", 200).two_pointers / 1e6)} ms. Presudilo je to što mapa traži O(n²) memorije, a kod mnogo ponavljanja ostaje daleko iza.</li>
        <li><b>Gde izbor nije očigledan:</b> na dužim nizovima raznovrsnih brojeva, koje zadatak ne dozvoljava. ${r > 1 ? `Za 1.000 brojeva su zbirovi parova ${round(r)} puta brži, jer njihovo vreme tada raste skoro kao n², a ne kao n³.` : "Tada vreme zbirova parova raste skoro kao n², a ne kao n³."}</li></ul>`;
      },
      article: [
        ["Dva načina da se uštedi petlja", `
          <p>Gruba sila ima četiri petlje. Oba brža rešenja se oslobađaju jedne, ali na različit način.</p>
          <p>Dva pokazivača koriste <b>redosled</b>: zbir kaže na koju stranu treba ići. Zbirovi parova koriste <b>memoriju</b>: ono što je jednom sabrano pamti se i kasnije samo pronađe. To je ista razmena kao u zadatku Two Sum, samo za stepen više.</p>`],
        ["Ista oznaka, različit rast", `
          <p>Oba imaju O(n³), ali ta granica se dostiže na različitim ulazima. Pokazivači na nasumičnim brojevima zaista prave oko n³ koraka, umanjeno za ono što odsecanje preskoči. Zbirovi parova bi ih napravili samo kad bi skoro svaki zbir imao mnogo parova.</p>
          <p>U rasporedu „nasumični brojevi“ zato linija zbirova parova ima manji nagib. Kreće mnogo više, jer svaki korak sa mapom košta, a linije se sretnu oko 200 brojeva, dakle na samoj granici zadatka. Iza nje zbirovi parova preuzimaju vođstvo.</p>`],
        ["Kad ima mnogo ponavljanja", `
          <p>U drugom rasporedu postoji samo 21 različita vrednost. Preskakanje jednakih tada svodi i prvu i drugu petlju na najviše 21 krug, pa duži niz skoro ne menja broj prolaza. Mapa i dalje mora da prođe kroz sve parove mesta, i tek onda zaključi da ih je već videla.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Nekoliko stotina brojeva:</b> sortiranje i dva pokazivača.</li>
          <li><b>Hiljade raznovrsnih brojeva, a memorije ima:</b> zbirovi parova.</li>
          <li><b>Četiri odvojena niza ili samo broj rešenja:</b> zbirovi parova, jer tada nema ni spiskova ni duplikata.</li>
          <li><b>Broj sabiraka nije unapred poznat:</b> rekurzija koja se spušta do dva pokazivača.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Opšti k-zbir rekurzijom.</b> Za četiri broja radi isto što i izabrano rešenje, samo drugačije zapisano. Opisan je uz <a href="#dva_pokazivaca">dva pokazivača</a>.</li>
          <li><b>Tri petlje i heš skup za četvrti broj.</b> Isto je O(n³), uz heširanje u svakom koraku i uz skup za duplikate. To je rešenje sa skupom iz zadatka <a href="../leetcode_0015_three_sum/index.html#hes_skup">3Sum</a> sa još jednom petljom.</li>
          <li><b>Binarna pretraga četvrtog broja</b>, O(n³ log n). Slabija je od pokazivača, iz istih razloga kao u zadatku <a href="../leetcode_0016_three_sum_closest/index.html#poredjenje">3Sum Closest</a>.</li></ul>`],
      ],
    },
  });
})();
