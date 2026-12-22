// 3Sum: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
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
  const trip = (t) => code(`[${t.join(", ")}]`);
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const triples = (n) => `${n} ${plural(n, "trojka", "trojke", "trojki")}`;

  /** Brojevi u sortiranom redu; `id` pamti polazno mesto, da se vidi ko se gde premestio. */
  const sorted = (nums) => nums.map((v, id) => ({ v, id })).sort((a, b) => a.v - b.v || a.id - b.id);
  /** Nezavisno od scena: kroz moguće vrednosti a <= b <= c, sa proverom koliko ih u nizu ima. */
  function solve(nums) {
    const count = (x) => nums.filter((y) => y === x).length, vals = [...new Set(nums)].sort((a, b) => a - b), out = [];
    for (const a of vals) for (const b of vals) {
      const t = [a, b, -a - b];
      if (a <= b && b <= t[2] && t.every((x) => count(x) >= t.filter((y) => y === x).length)) out.push(t.map((x) => x + 0));
    }
    return out;
  }

  // ---------- zajedničko crtanje ----------
  const counter = (text) => mark.text("count", 24, 32, text, { cls: "label", size: 15 });
  const cells = (d, y, state) => d.map((e, i) => mark.cell("a" + e.id, left(i, d.length), y, S, S, e.v, { sub: i, size: 22, state: state(i) }));
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 19 })] : []);
  /** Spisak nađenih trojki; `hot` je ona o kojoj kadar govori. */
  const found = (y, list, hot) => [
    mark.text("fl", 24, y + 23, "nađeno", { cls: "label", size: 15 }),
    ...(list.length ? [] : [mark.text("fnone", 100, y + 23, "još ništa", { cls: "label", size: 15 })]),
    ...list.map((t, k) => mark.cell("f" + t, 100 + (k % 5) * 128, y + Math.floor(k / 5) * 44, 118, 36, t.join(", "), { size: 16, state: String(t) === hot ? "found" : "seen" })),
  ];
  const at = (key, i, n, y, text, state = "active") => mark.pointer(key, mid(i, n), y, text, { state });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 330,
    lead: "Dat je niz <code>nums</code>. Vrati <b>sve različite</b> trojke brojeva sa tri različita mesta čiji je zbir 0.",
    frames({ nums }) {
      const d = nums.map((v, id) => ({ v, id })), all = solve(nums), f = [];
      const places = (t) => { const used = []; for (const x of t) used.push(nums.findIndex((v, i) => v === x && !used.includes(i))); return used; };
      f.push({ d, list: [], say: `Ulaz je niz od ${nums.length} brojeva. Biraju se <b>tri različita mesta</b>, i zbir brojeva na njima treba da bude nula. Za razliku od zadatka Two Sum, ovde se ne traži jedno rešenje, nego sva, i ne vraćaju se indeksi, nego vrednosti.` });
      const bad = [0, 1, 2];
      if (total(bad.map((i) => nums[i])) !== 0) f.push({ d, list: [], hit: bad, st: "compare", text: eq(bad.map((i) => nums[i])), say: `Na primer, prva tri mesta daju ${code(eq(bad.map((i) => nums[i])))}. To nije nula, pa trojka otpada.` });
      all.forEach((t, k) => f.push({ d, list: all.slice(0, k + 1), hot: String(t), hit: places(t), st: "found", text: eq(t), say: `${trip(t)} ima zbir nula, pa pripada rezultatu.${k ? "" : " Brojevi ne moraju da budu susedni, a redosled u trojci nije bitan."}` }));
      // Ista trojka sa drugih mesta: glavna zamka zadatka.
      for (const t of all) {
        const p = places(t), q = p.slice();
        const swap = p.findIndex((i, k) => nums.some((v, j) => v === nums[i] && !p.includes(j) && (q[k] = j, true)));
        if (swap >= 0) {
          q.forEach((_, k) => { if (k !== swap) q[k] = p[k]; });
          f.push({ d, list: all, hot: String(t), hit: q, st: "compare", text: "ista trojka, druga mesta", say: `Zamka: i ova tri mesta daju ${trip(t)}, ali sa drugim primerkom broja ${nums[p[swap]]}. Vrednosti su iste, pa se trojka <b>ne navodi ponovo</b>. Izbegavanje takvih ponavljanja je teži deo zadatka.` });
          break;
        }
      }
      f.push({ d, list: all, answer: all, say: all.length ? `Rezultat: ${triples(all.length)}. Redosled trojki i redosled brojeva u njima su slobodni.` : "Nijedna trojka nema zbir nula, pa se vraća prazan niz. To je dozvoljen ishod." });
      return f;
    },
    draw(f) {
      return [counter(`brojeva: ${f.d.length}`), ...cells(f.d, 70, (i) => (f.hit?.includes(i) ? f.st : "idle")), ...formula(196, f.text), ...found(232, f.list, f.hot)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Na računu su uplate i isplate, zapisane kao pozitivni i negativni brojevi. Koje se tri stavke međusobno potiru? Treba navesti sve takve trojke, ali svaku kombinaciju iznosa samo jednom.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>[-1, 0, 1, 2, -1, -4]  ->  [[-1, -1, 2], [-1, 0, 1]]
[0, 1, 1]              ->  []
[0, 0, 0]              ->  [[0, 0, 0]]</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Niz ima od 3 do 3.000 brojeva.</b> Trojki je tada oko 4,5 milijardi, pa isprobavanje svih ne dolazi u obzir.</li>
        <li><b>Vrednosti su između −10<sup>5</sup> i 10<sup>5</sup>.</b> Zbir tri broja staje u <code>i32</code>.</li>
        <li><b>Rešenja može da bude nula, jedno ili mnogo.</b> Ne sme se stati na prvom.</li></ul>`],
      ["Mesta su različita, vrednosti ne moraju da budu", `
        <p>Trojka <code>[-1, -1, 2]</code> je ispravna samo ako se −1 u nizu pojavljuje bar dvaput. Isti primerak ne sme da se uzme dva puta. Sa druge strane, ako se −1 pojavljuje tri puta, postoje tri načina da se izaberu dva od njih, ali je rezultat i dalje jedna trojka.</p>
        <p>To su dva različita pravila. Prvo se odnosi na <b>mesta</b>, a drugo na <b>vrednosti</b>. Rešenja koja ih pomešaju ili propuste neku trojku ili vrate istu više puta.</p>`],
      ["Veza sa zadatkom Two Sum", `
        <p>Ako se prvi broj izabere, ostaje pitanje: koja dva od preostalih daju njegovu suprotnu vrednost? To je <a href="../leetcode_0001_two_sum/index.html">Two Sum</a>, sa ciljem <code>−nums[i]</code>. Oba brža rešenja na ovoj stranici su baš to: Two Sum ponovljen za svaki prvi broj.</p>
        <p>Razlika je u tome što se tamo tražilo jedno rešenje i njegovi indeksi. Ovde se traže sva rešenja i vrednosti. Zato sortiranje, koje je tamo kvarilo indekse, ovde ne smeta ničemu, a uz to rešava i ponavljanja.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Duplikati u rezultatu.</b> LeetCode odbija odgovor u kom je ista trojka navedena dvaput.</li>
        <li><b>Previše revnosno preskakanje.</b> Ko iz niza prvo izbaci sve ponovljene brojeve, izgubi <code>[-1, -1, 2]</code> i <code>[0, 0, 0]</code>.</li>
        <li><b>Stajanje na prvom rešenju za dati prvi broj.</b> Uz isti prvi broj može da postoji više parova.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Isprobaj sve trojke mesta", height: 340,
    time: "O(n³)", space: "O(1)",
    lead: "Tri petlje nabroje svaki izbor tri mesta. Niz je prethodno sortiran, pa ponovljene trojke izgledaju isto i skup ih sam odbaci.",
    pro: "Nema šta da se previdi; dobra provera za ostala rešenja", con: "Za 3.000 brojeva ima 4,5 milijardi trojki",
    why: [["Prednost", "Sva pitanja o mestima rešava uslov i &lt; j &lt; k, a sva pitanja o vrednostima skup."], ["Mana", "Treći broj se traži redom, iako je posle prva dva tačno poznato koliki mora da bude."]],
    frames({ nums }) {
      const raw = nums.map((v, id) => ({ v, id })), d = sorted(nums), n = d.length, list = [], f = [];
      let tries = 0, dup = false;
      f.push({ d: raw, list: [], tries, say: `Brojevi su u redosledu u kom su stigli. Iste tri vrednosti bi se tada nalazile u raznom redosledu, pa bi ih bilo teško prepoznati kao istu trojku.`, hl: ["let mut nums = nums"] });
      f.push({ d, list: [], tries, hl: ["nums.sort_unstable()"], say: "Posle sortiranja svaka trojka sa i &lt; j &lt; k sama izlazi rastuće poređana. Iste vrednosti zato uvek daju isti zapis, i skup može da ih uporedi." });
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const t = [d[i].v, d[j].v, d[k].v], ok = total(t) === 0, again = ok && list.some((q) => String(q) === String(t));
        tries++;
        if (ok && !again) list.push(t);
        f.push({ d, hit: [i, j, k], st: ok ? "found" : "compare", tries, list: [...list], hot: ok ? String(t) : null, text: eq(t), hl: ok ? ["found.insert("] : ["nums[i] + nums[j] + nums[k] == 0"],
          say: again ? `Opet ${trip(t)}, sa drugih mesta. ${dup ? "Skup je ne prima ponovo." : "Skup već ima takvu trojku, pa <code>insert</code> ne menja ništa. Bez skupa bi u rezultatu bila dvaput."}` : ok ? `${code(eq(t))}. Trojka ulazi u skup.` : tries === 1 ? `Prva trojka: ${code(eq(t))}. Nije nula, pa se menja samo treće mesto, i tako redom.` : `${code(eq(t))}, nije nula.` });
        if (again) dup = true;
      }
      f.push({ d, list: [...list], tries, answer: [...list], hl: ["found.into_iter()"], say: `Isprobano je svih ${tries} izbora od tri mesta. ${list.length ? `U skupu: ${triples(list.length)}.` : "Skup je ostao prazan."} Sa dvostruko dužim nizom izbora bi bilo oko osam puta više.` });
      return f;
    },
    draw: (f) => [counter(`isprobano trojki: ${f.tries}`), ...cells(f.d, 70, (i) => (f.hit?.includes(i) ? f.st : f.answer ? "dim" : "idle")), ...formula(200, f.text), ...found(242, f.list, f.hot)],
    article: [
      ["Ideja", `
        <p>Uzmi svaka tri različita mesta i saberi. Uslov <code>i &lt; j &lt; k</code> obezbeđuje da se svaki izbor mesta pojavi tačno jednom, a ne u svih šest redosleda.</p>
        <p>Ostaje drugo pravilo zadatka: iste vrednosti sa različitih mesta. O njemu brine skup, koji svaki element čuva samo jednom.</p>`],
      ["Zašto se niz sortira", `
        <p>Skup poredi nizove broj po broj, pa su mu <code>[-1, 0, 1]</code> i <code>[0, -1, 1]</code> različiti. Trojke zato moraju da imaju dogovoren redosled. Moglo bi da se sortira svaka nađena trojka posebno. Jednostavnije je jednom sortirati ceo niz: pošto je i &lt; j &lt; k, i vrednosti su tada rastuće.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n³).</b> Izbora ima n · (n − 1) · (n − 2) / 6. Za 100 brojeva to je 161.700, za 1.000 oko 166 miliona, a za najvećih 3.000 oko 4,5 milijardi. Sortiranje je uz to zanemarljivo.</p>
        <p><b>Memorija, O(1)</b>, ako se ne računa rezultat. Skup sadrži samo trojke koje se i vraćaju.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>[nums[i], nums[j], nums[k]]</code> je niz stalne dužine, <code>[i32; 3]</code>. Živi na steku i ume da se poredi, pa može pravo u skup. <code>Vec</code> bi za svaku trojku tražio memoriju na heap-u.</li>
        <li><code>BTreeSet</code> čuva elemente uređene, pa je rezultat uvek istim redom. <code>HashSet</code> bi ih vraćao nasumično.</li>
        <li><code>.map(Vec::from)</code> svaku trojku pretvara u <code>Vec</code> tek na kraju, jer to traži potpis funkcije.</li></ul>`],
      ["Gde je višak posla", `
        <p>Treća petlja za dati par redom isprobava sve preostale brojeve, iako valja samo jedan: <code>−(nums[i] + nums[j])</code>. Da li taj broj postoji je pitanje na koje heš skup odgovara odmah, a sortiran niz skoro odmah. Odatle kreću sledeća dva rešenja.</p>`],
    ],
  };

  // ---------- 2. heš skup ----------
  const hash = {
    id: "hes_skup", tab: "2. Heš skup", name: "Heš skup", file: "hash_set", title: "Two Sum za svaki prvi broj", height: 400,
    time: "O(n²)", space: "O(n)",
    lead: "Prvi broj se fiksira. Dok se prolazi kroz ostatak niza, skup pamti šta je viđeno, pa se za svaki drugi broj odmah zna da li potreban treći postoji.",
    pro: "Kvadratno vreme bez sortiranja niza", con: "Svaka provera prolazi kroz heš funkciju; duplikati se odbacuju tek na kraju",
    why: [["Prednost", "Niz ostaje u polaznom redosledu, a ideja je poznata iz zadatka Two Sum."], ["Mana", "Za svaki prvi broj se pravi nov skup, a ista trojka se često nađe više puta."]],
    frames({ nums }) {
      const d = nums.map((v, id) => ({ v, id })), n = d.length, list = [], f = [];
      let checks = 0, dup = false, miss = false, hitSaid = false;
      f.push({ d, list: [], seen: [], checks, hl: ["let mut found = HashSet::new()"], say: "Niz se ne sortira. Biće dva skupa: jedan za rezultat, a drugi za brojeve koji su viđeni dok je prvi broj isti." });
      for (let i = 0; i < n; i++) {
        const a = d[i].v;
        if (i < n - 1) f.push({ d, i, list: [...list], seen: [], checks, hl: ["let mut seen = HashSet::new()"], say: `Prvi broj je sada ${a}, sa mesta ${i}. ${i ? "Skup viđenih se prazni." : `Od preostalih se traže dva čiji je zbir ${code(String(-a + 0))}. Skup viđenih kreće prazan i puniće se samo brojevima desno od mesta ${i}, pa se nijedno mesto ne može uzeti dvaput.`}` });
        if (i >= n - 1) break;
        for (let j = i + 1; j < n; j++) {
          const b = d[j].v, need = -a - b + 0, seen = d.slice(i + 1, j), hit = seen.findIndex((e) => e.v === need);
          checks++;
          const base = { d, i, j, need, checks, text: `${plus([a, b])} + x = 0   →   x = ${need}` };
          if (hit >= 0) {
            const t = [a, need, b].sort((x, y) => x - y), again = list.some((q) => String(q) === String(t));
            if (!again) list.push(t);
            f.push({ ...base, seen: d.slice(i + 1, j + 1), hit: i + 1 + hit, list: [...list], hot: String(t), hl: ["if seen.contains(&need)", "found.insert(triple)"], say: `Uz ${a} i ${b} potreban je ${need}, i on je u skupu. ${again ? `Trojka ${trip(t)} je već nađena${dup ? "." : ", sa drugih mesta ili drugim redom. Skup rezultata je ne prima ponovo."}` : `Trojka se uredi u ${trip(t)} i upiše.${hitSaid ? "" : " Uređivanje je potrebno jer niz nije sortiran: bez njega bi ista trojka mogla da uđe u više redosleda."}`}` });
            if (again) dup = true;
            hitSaid = true;
          } else {
            f.push({ ...base, seen: d.slice(i + 1, j + 1), list: [...list], hl: ["let need = -a - b", "seen.insert(b)"], say: `Uz ${a} i ${b} potreban je ${need}. ${miss ? "Nema ga u skupu" : "U skupu ga nema, ali to ne znači da ne postoji: možda je desno. Tada će on kasnije naći ovaj broj"}, pa se ${b} samo dodaje među viđene.` });
            miss = true;
          }
        }
      }
      f.push({ d, list: [...list], seen: [], checks, answer: [...list], hl: ["found.into_iter()"], say: `Kraj. Provera je bilo ${checks}, po jedna za svaki par, umesto ${n * (n - 1) * (n - 2) / 6} trojki. ${list.length ? `Rezultat: ${triples(list.length)}.` : "Nijedna trojka nema zbir nula."}` });
      return f;
    },
    draw(f) {
      const n = f.d.length;
      const m = [counter(`provera u skupu: ${f.checks}`), ...cells(f.d, 64, (k) => (f.answer ? "dim" : k === f.i ? (f.hit != null ? "found" : "active") : k === f.j || k === f.hit ? (f.hit != null ? "found" : "compare") : k < f.i ? "dim" : "idle"))];
      if (!f.answer) {
        m.push(mark.text("sl", 24, 226, "viđeno", { cls: "label", size: 15 }));
        if (!f.seen.length) m.push(mark.text("snone", 100, 226, "prazno", { cls: "label", size: 15 }));
        f.seen.forEach((e, k) => m.push(mark.cell("s" + e.id, 100 + k * 64, 202, 54, 36, e.v, { size: 17, state: e.id === f.hit ? "found" : e.id === f.j ? "compare" : "seen" })));
      }
      return [...m, ...formula(282, f.text), ...found(312, f.list, f.hot)];
    },
    article: [
      ["Ideja", `
        <p>Za fiksiran prvi broj <code>a</code>, zadatak je Two Sum sa ciljem <code>−a</code>. Jedan prolaz kroz ostatak niza je dovoljan: za svaki broj <code>b</code> se pita da li je <code>−a − b</code> već viđen. To je isto <a href="../../concepts/trazenje-dopune.html">traženje dopune</a> kao u prvom zadatku, samo ponovljeno n puta.</p>
        <p>Dovoljan je skup umesto mape, jer se indeksi ne vraćaju.</p>`],
      ["Zašto nijedno mesto nije upotrebljeno dvaput", `
        <p>Skup viđenih se pravi iznova za svaki prvi broj i puni se samo onim što je između <code>i</code> i trenutnog mesta. Broj <code>b</code> se u njega dodaje tek <b>posle</b> provere. Za <code>[0, 1, 1]</code> i <code>a = 0</code> zato <code>1</code> ne može da nađe samog sebe.</p>`],
      ["Zašto skup i za rezultat", `
        <p>Ovde su duplikati neizbežni. Ako se prvi broj ponavlja, ponavljaju se i njegove trojke. A i za isti prvi broj par može da se sretne više puta. Pošto niz nije sortiran, ponovljeni broj može da bude bilo gde, pa ga nije lako unapred preskočiti.</p>
        <p>Rešenje je da se duplikati puste, a da ih skup odbaci. Prvo se trojka uredi, da bi isti brojevi imali isti zapis.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²) u proseku.</b> Parova ima n · (n − 1) / 2: za 3.000 brojeva oko 4,5 miliona, umesto 4,5 milijardi trojki. „U proseku“ stoji zbog heš tabele.</p>
        <p><b>Memorija, O(n)</b> za skup viđenih. Skup rezultata je deo odgovora.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>for &b in &nums[i + 1..]</code> ide kroz ostatak niza bez indeksa. Kad je <code>i</code> poslednje mesto, isečak je prazan, i to nije greška.</li>
        <li><code>let mut triple = [a, need, b]; triple.sort_unstable();</code> sortira niz od tri broja na steku, bez zauzimanja memorije.</li>
        <li>Kad bi se <code>seen</code> napravio jednom, a pre svakog kruga ispraznio sa <code>clear()</code>, zadržala bi se zauzeta memorija. Ovde je ostavljen kraći oblik.</li></ul>`],
    ],
  };

  // ---------- 3. dva pokazivača ----------
  const pointers = {
    id: "dva_pokazivaca", tab: "3. Dva pokazivača", name: "Sortiranje i dva pokazivača", file: "two_pointers", best: true, technique: ["Sorting", "Two pointers", "Skipping duplicates"], title: "Sortiraj, pa za svaki prvi broj stegni ostatak", height: 400,
    time: "O(n²)", space: "O(1)",
    lead: "U sortiranom nizu se par sa traženim zbirom nalazi dvama pokazivačima, bez ikakve tabele. Jednaki brojevi stoje jedan do drugog, pa se i ponavljanja lako preskaču.",
    pro: "Kvadratno, bez dodatne memorije i bez skupa za duplikate", con: "Preskakanje duplikata mora da stoji na tačno pravim mestima",
    why: [["Prednost", "Jedno sortiranje rešava i traženje para i ponovljene trojke."], ["Zamka", "Prvi broj se poredi sa prethodnim, a ne sa sledećim, inače se gubi [-1, -1, 2]."]],
    frames({ nums }) {
      const raw = nums.map((v, id) => ({ v, id })), d = sorted(nums), n = d.length, v = d.map((e) => e.v), list = [], f = [];
      let steps = 0, less = false, more = false, dupSaid = false, stopped = false;
      const snap = (o) => f.push({ d, steps, list: [...list], ...o });
      f.push({ d: raw, steps, list: [], hl: ["let mut nums = nums"], say: "Vraćaju se vrednosti, a ne indeksi. Zato polazni redosled nije bitan, i niz sme da se sortira u mestu." });
      snap({ hl: ["nums.sort_unstable()"], say: "Sortiranje donosi dve stvari. Pokazivači sada znaju na koju stranu zbir raste, a jednaki brojevi stoje jedan do drugog." });
      for (let i = 0; i < n; i++) {
        if (v[i] > 0) { snap({ i, end: true, hl: ["if nums[i] > 0", "break;"], say: `Prvi broj je ${v[i]}, dakle pozitivan. On je najmanji od tri, pa su i druga dva pozitivna i zbir ne može da bude nula. Ceo posao je gotov.` }); stopped = true; break; }
        if (i && v[i] === v[i - 1]) { snap({ i, skip: true, hl: ["if i > 0 && nums[i] == nums[i - 1]", "continue;"], say: `${v[i]} je isti kao prethodni prvi broj. Sve trojke koje počinju sa ${v[i]} su već nađene, i to sa većim izborom preostalih, pa se preskače.` }); continue; }
        let l = i + 1, r = n - 1;
        if (l < r) snap({ i, l, r, hl: ["let (mut l, mut r)"], text: `traži se zbir ${-v[i] + 0}`, say: `Prvi broj je ${v[i]}. Od ostalih se traže dva sa zbirom ${-v[i] + 0}. ${i ? "Pokazivači opet kreću sa krajeva preostalog dela." : "L kreće od prvog iza njega, dakle od najmanjeg, a R od najvećeg."}` });
        else snap({ i, hl: ["while l < r {"], say: `Iza broja ${v[i]} nema više dva broja, pa unutrašnja petlja nema nijedan krug.` });
        while (l < r) {
          const t = [v[i], v[l], v[r]], s = total(t);
          steps++;
          if (s < 0) {
            snap({ i, l, r, st: "compare", text: eq(t), hl: ["Ordering::Less => l += 1"], say: `${code(eq(t))}, premalo. ${less ? "L ide udesno." : `${v[l]} je probao sa najvećim preostalim brojem i opet je premalo. Sa manjim bi bilo još gore, pa se odbacuje i L ide udesno.`}` });
            l++; less = true;
          } else if (s > 0) {
            snap({ i, l, r, st: "compare", text: eq(t), hl: ["Ordering::Greater => r -= 1"], say: `${code(eq(t))}, previše. ${more ? "R ide ulevo." : `${v[r]} je probao sa najmanjim preostalim brojem i opet je previše, pa se odbacuje i R ide ulevo.`}` });
            r--; more = true;
          } else {
            list.push(t);
            snap({ i, l, r, st: "found", hot: String(t), text: eq(t), hl: ["result.push("], say: `Zbir je nula, pa se ${trip(t)} upisuje. Ne staje se: uz isti prvi broj može da postoji još parova.` });
            l++;
            const from = l;
            while (l < r && v[l] === v[l - 1]) l++;
            if (l > from) { snap({ i, l, r, hot: String(t), hl: ["while l < r && nums[l] == nums[l - 1]"], say: `Sledeći levi broj je opet ${v[from]}, i dao bi istu trojku. L preskače sve jednake. ${dupSaid ? "" : "R ne mora posebno da se pomera: uz veći levi broj stari desni daje previše, pa će ga pomeriti obično pravilo."}` }); dupSaid = true; }
          }
        }
      }
      snap({ answer: [...list], hl: ["let mut result = Vec::new()"], say: `${stopped ? "Preostali brojevi se ni ne gledaju. " : ""}${list.length ? `Rezultat: ${triples(list.length)}.` : "Nijedna trojka nema zbir nula."} Poređenja zbira je bilo ${steps}, a svaka trojka je nađena tačno jednom, pa skup nije ni bio potreban.` });
      return f;
    },
    draw(f) {
      const n = f.d.length;
      const st = (k) => (f.answer ? "dim" : k === f.i ? (f.end || f.skip ? "compare" : f.st === "found" ? "found" : "active") : k === f.l || k === f.r ? f.st || "active" : f.i != null && (k < f.i || (f.l != null && (k < f.l || k > f.r))) ? "dim" : "idle");
      const m = [counter(`poređenja zbira: ${f.steps}`), ...cells(f.d, 70, st)];
      if (f.i != null) m.push(at("i", f.i, n, 156, "i"));
      if (f.l != null) {
        const same = f.l === f.r;
        m.push(mark.pointer("l", mid(f.l, n) - (same ? 14 : 0), 156, "L", { state: "active" }), mark.pointer("r", mid(f.r, n) + (same ? 14 : 0), 156, "R", { state: "active" }));
      }
      return [...m, ...formula(242, f.text), ...found(292, f.list, f.hot)];
    },
    article: [
      ["Ideja", `
        <p>Prvi broj bira spoljna petlja. Za ostatak sortiranog niza se primenjuju <a href="../../concepts/dva-pokazivaca.html">dva pokazivača</a>, isti kao u <a href="../leetcode_0001_two_sum/index.html#dva_pokazivaca">jednom od rešenja za Two Sum</a>. Svako poređenje odbacuje jedan broj, pa je za svaki prvi broj potreban samo jedan prolaz.</p>
        <p>Kod Two Suma je sortiranje bilo skuplje od ostatka posla i još je kvarilo indekse. Ovde je posao kvadratan i bez njega, pa je jedno sortiranje praktično besplatno.</p>`],
      ["Zašto se nijedna trojka ne propušta", `
        <p>Kad je zbir premali, levi broj je uparen sa najvećim preostalim i ni tada nije dovoljan. Nijedan njegov par ne može da bude rešenje. Isto, sa druge strane, važi za desni broj kad je zbir prevelik. Odbacuje se dakle samo ono što sigurno ne valja.</p>
        <p>Posle pogotka se uz isti prvi i isti levi broj ne može naći ništa novo, jer je treći time potpuno određen. Zato i tada sme da se ide dalje.</p>`],
      ["Duplikati, na dva mesta", `
        <p>Ista trojka može da se ponovi samo ako se ponovi prvi broj, ili ako se uz isti prvi ponovi levi. Zato su dovoljna dva preskakanja:</p>
        <ul><li><b>Prvi broj</b> se preskače ako je jednak <b>prethodnom</b>: <code>nums[i] == nums[i - 1]</code>.</li>
        <li><b>Levi broj</b> se posle pogotka pomera preko svih jednakih.</li></ul>
        <p>Poređenje sa <i>sledećim</i> brojem, <code>nums[i + 1]</code>, deluje isto, ali nije. Za <code>[-1, -1, 2]</code> bi prvo −1 bilo preskočeno, a uz drugo više nema sa čim da se upari. Opšte pravilo je na stranici <a href="../../concepts/preskakanje-duplikata.html">Preskakanje duplikata</a>.</p>`],
      ["Rani kraj", `
        <p>Čim je prvi broj pozitivan, zbir tri broja ne može da bude nula, jer su ostala dva bar toliko velika. <code>break</code> tada prekida celu petlju, a ne samo jedan krug. Kod ravnomerno raspoređenih brojeva to uštedi polovinu prvih brojeva, mada su njihovi ostaci ionako kraći.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Sortiranje je O(n log n). Za svaki od n prvih brojeva pokazivači zajedno naprave najviše n koraka. Za 3.000 brojeva to je najviše oko 4,5 miliona jednostavnih koraka.</p>
        <p>Bolje od toga se u opštem slučaju praktično ne može: različitih trojki može da bude reda veličine n², pa je toliko vremena potrebno i samo da se ispišu.</p>
        <p><b>Memorija, O(1)</b> bez rezultata. Funkcija dobija niz u vlasništvo, pa ga sortira u mestu.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>let mut nums = nums;</code> ne kopira niz. Parametar u potpisu nije promenljiv, pa dobija novo ime koje jeste.</li>
        <li><code>nums.len() - 1</code> je bezbedno, jer se izvršava samo unutar petlje kroz niz, dakle kad niz nije prazan.</li>
        <li><code>match sum.cmp(&0)</code> obrađuje sva tri ishoda. Kad bi neki nedostajao, program se ne bi preveo. Više o tome: <a href="../../concepts/ordering.html">Ordering</a>.</li></ul>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Zadatak sa k nepoznatih se često svodi na k − 1: jednu izaberi petljom, a ostatak prepusti rešenju koje već imaš. Isti korak se ponavlja u zadacima <a href="../leetcode_0016_three_sum_closest/index.html">16 (3Sum Closest)</a> i <a href="../leetcode_0018_four_sum/index.html">18 (4Sum)</a>.</p>`],
    ],
  };

  LC.start({
    number: 15, title: "3Sum", difficulty: "Srednje", url: "https://leetcode.com/problems/3sum/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: trojke sa tačnim zbirom se retko traže; parove pokriva uparivanje",
      summary: "Nađi sve različite trojke brojeva čiji je zbir nula.",
      topics: ["Array", "Hash table"],
      techniques: ["Brute force", "Complement lookup", "Sorting", "Two pointers", "Skipping duplicates"],
      structures: ["Vec", "HashSet"],
      rust: ["enumerate", "Slice", "Ordering"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 28 }],
      presets: [
        { label: "LeetCode 1: ponovljen broj", values: { nums: "-1, 0, 1, 2, -1, -4" } },
        { label: "LeetCode 2: nema rešenja", values: { nums: "0, 1, 1" } },
        { label: "LeetCode 3: sve nule", values: { nums: "0, 0, 0" } },
        { label: "Više parova uz isti prvi broj", values: { nums: "-4, 1, 3, 2, 2, 0, 4" } },
        { label: "Mnogo jednakih", values: { nums: "-2, 0, 2, 0, 2, -2, 0" } },
        { label: "Samo pozitivni", values: { nums: "3, 1, 2, 5" } },
      ],
      parse(v) {
        const nums = v.nums.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t)) throw new Error(`nums: „${t}“ nije ceo broj.`); return +t + 0; });
        if (nums.length < 3 || nums.length > 8) throw new Error("nums: za prikaz treba od 3 do 8 brojeva.");
        if (nums.some((x) => Math.abs(x) > 99)) throw new Error("nums: za prikaz brojevi treba da budu između −99 i 99.");
        return { nums };
      },
      random(rnd) {
        const n = 3 + Math.floor(rnd() * 6), range = 1 + Math.floor(rnd() * 7);
        return { nums: Array.from({ length: n }, () => Math.floor(rnd() * (2 * range + 1)) - range) };
      },
      valid({ nums }, ans) {
        const key = (list) => list.map((t) => String([...t].sort((a, b) => a - b))).sort().join(";");
        return key(ans) === key(solve(nums));
      },
    },
    scenes: [task, brute, hash, pointers],
    compare: {
      nLabel: "broj elemenata",
      layouts: [["random", "nasumični brojevi"], ["repeat", "mnogo ponavljanja"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Nasumični brojevi su iz celog dozvoljenog opsega, a u rasporedu „mnogo ponavljanja“ su između −20 i 20. Gruba sila nije merena za 3.000 brojeva, koliko zadatak najviše dozvoljava, jer bi trajala predugo.",
      verdictTitle: "Izabrano: sortiranje i dva pokazivača",
      verdict(bench, num) {
        const x = (layout, n, f) => { const r = bench[layout].find((q) => q.n === n), v = r[f] / r.two_pointers; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const ms = (layout, n, f) => num(Math.round(bench[layout].find((q) => q.n === n)[f] / 1e5) / 10);
        return `<p>Ima istu složenost kao heš skup, ali bez dodatne memorije i sa mnogo jeftinijim korakom. Za 3.000 nasumičnih brojeva, što je granica zadatka, traje ${ms("random", 3000, "two_pointers")} ms, i ${x("random", 3000, "hash_set")} puta je brže od heš skupa. Za 1.000 brojeva je ${x("random", 1000, "brute_force")} puta brže od grube sile.</p>
        <ul><li><b>Zašto ne gruba sila:</b> posao raste sa trećim stepenom. Deset puta duži niz traži oko hiljadu puta više vremena.</li>
        <li><b>Zašto ne heš skup:</b> za svaki par računa heš, a ponovljene trojke nalazi iznova, pa ih tek onda odbacuje. Kad ima mnogo ponavljanja, razlika je još veća: za 3.000 brojeva ${x("repeat", 3000, "hash_set")} puta.</li>
        <li><b>Kada bi heš skup imao smisla:</b> za cele brojeve teško da postoji takav slučaj. I kad ulazni niz ne sme da se menja, njegova kopija zauzima manje memorije od skupa.</li></ul>`;
      },
      article: [
        ["Kako čitati ova tri rešenja", `
          <p>Sva tri biraju prvi broj petljom. Razlikuju se po tome kako nalaze druga dva. Gruba sila isprobava sve parove. Heš skup za svaki drugi broj odmah proveri treći. Dva pokazivača iz jednog zbira zaključe koji broj može da se odbaci.</p>
          <p>Druga dva rade oko n² / 2 koraka, pa su im linije na grafikonu uporedne u rasporedu sa nasumičnim brojevima. Rastojanje između njih je cena jednog koraka: heš i pristup tabeli, naspram jednog sabiranja i poređenja.</p>`],
        ["Šta donosi sortiranje", `
          <p>Izaberi raspored „mnogo ponavljanja“. Tu postoji samo 41 različita vrednost, pa se skoro svi prvi brojevi preskoče u jednom poređenju. Linija dva pokazivača tada raste skoro linearno, jer preostaje uglavnom sortiranje i preskakanje.</p>
          <p>Heš skup tu priliku ne vidi. Ponovljeni brojevi su mu razbacani po nizu, pa sve trojke nalazi ponovo i prepušta skupu da ih odbaci.</p>`],
        ["Kada je heš skup sporiji i od grube sile", `
          <p>Na kratkim nizovima. Skup mora da zauzme memoriju i da za svaki broj izračuna heš, a gruba sila samo sabira. Bolja složenost se isplati tek kad broj koraka preraste tu razliku u ceni. Na grafikonu je to mesto gde se linije ukrštaju.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Trebaju vrednosti:</b> sortiranje i dva pokazivača.</li>
          <li><b>Trebaju indeksi:</b> sortiraj parove (vrednost, indeks), pa primeni isto.</li>
          <li><b>Dovoljno je znati da li bar jedna trojka postoji:</b> isti kod, samo stani na prvom pogotku.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Binarna pretraga trećeg broja</b> za svaki par, O(n² log n). Ovde je slabija od dva pokazivača u svemu, ali je prikazana u zadatku <a href="../leetcode_0016_three_sum_closest/index.html#binarna_pretraga">3Sum Closest</a>, gde je prirodnija.</li>
          <li><b>Podela na negativne, nule i pozitivne</b>, uz dva skupa. Smanjuje broj parova, ali složenost ostaje ista, a posebnih slučajeva je više.</li>
          <li><b>Brojanje po vrednosti.</b> Radi se sa različitim vrednostima i brojem njihovih pojavljivanja. Korisno kad je opseg mali, a isto to ovde postiže preskakanje jednakih.</li></ul>`],
      ],
    },
  });
})();
