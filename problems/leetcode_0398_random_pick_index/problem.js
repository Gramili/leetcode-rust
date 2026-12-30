// Random Pick Index: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX = 9, MAX_PICKS = 3;
  const show = (v) => String(v).replace("-", "−");
  const times = (n) => `${n} ${plural(n, "put", "puta", "puta")}`;
  const never = (told, key, t) => (told[key] ? "" : ((told[key] = true), t));
  const placesOf = (nums, v) => range(nums.length).filter((i) => nums[i] === v);

  // ---------- generator: isti postupak kao `below` u src/*.rs ----------
  const MASK = (1n << 64n) - 1n;
  function generator(seed) {
    let state = BigInt(seed);
    return (n) => {
      const big = BigInt(n);
      for (;;) {
        state = (state + 0x9E3779B97F4A7C15n) & MASK;
        let z = state;
        z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & MASK;
        z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & MASK;
        z ^= z >> 31n;
        const wide = z * big, low = wide & MASK;
        if (low >= big || low >= (1n << 64n) % big) return Number(wide >> 64n);
      }
    };
  }

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 16, ...o });
  const CW = 54, STEP = 62, X = (i, n) => 110 + (i + (MAX - n) / 2) * STEP;
  /** Niz sa mestima ispod; look(i) daje stanje. */
  const array = (nums, y, look, under = (i) => String(i)) => [label("nl", 16, y + 25, "nums"), ...nums.map((v, i) => mark.cell("n" + i, X(i, nums.length), y, CW, 38, show(v), { size: 16, sub: under(i), state: look(i) }))];
  /** Izvučena mesta, po pozivima. */
  const drawn = (f, y, targets) => [label("ol", 16, y + 21, "vraćeno"), ...targets.map((t, i) => mark.cell("o" + i, 110 + i * 150, y, 130, 32, i < f.out.length ? `pick(${show(t)}) = ${f.out[i]}` : `pick(${show(t)})`, { size: 13, state: i < f.out.length ? "found" : i === f.call ? "active" : "ghost" }))];
  /** Zajednički tok: svaki poziv daje kadrove, a na kraju stoji odgovor. */
  const session = (seed) => ({ below: generator(seed), out: [], told: {} });

  // ---------- 0. zadatak ----------
  /** Koliko puta koje mesto izađe kad se krene od svakog mesta i uzme prvo sledeće sa traženim brojem. */
  const unfair = (nums, t) => { const n = nums.length, c = Array(n).fill(0); for (const s of range(n)) c[range(n).map((k) => (s + k) % n).find((i) => nums[i] === t)]++; return c; };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Slučajno mesto, ali samo među jednakim brojevima", height: 250,
    lead: "Dat je niz u kome se brojevi ponavljaju. Poziv <b>pick(target)</b> vraća jedno od mesta na kojima stoji target, i sva ta mesta moraju da imaju <b>istu šansu</b>.",
    frames(input) {
      const { nums, targets } = input, s = session(input.seed), f = [{ out: [], say: `Niz ima ${nums.length} ${plural(nums.length, "broj", "broja", "brojeva")}. Ispod svakog je njegovo mesto, od nule.` }];
      targets.forEach((t, d) => {
        const all = placesOf(nums, t);
        f.push({ out: [...s.out], call: d, all, say: `pick(${show(t)}): broj ${show(t)} stoji na ${all.length === 1 ? "jednom mestu" : `${all.length} mesta`}, ${all.join(", ")}. ${all.length === 1 ? "Izbora nema, i odgovor je uvek isti." : `Svako treba da ima šansu ${code(`1/${all.length}`)}.`}` });
        const place = all[s.below(all.length)]; s.out.push(place);
        if (d === 0) f.push({ out: [...s.out], call: d, all, hit: place, say: `Izvučeno je mesto <b>${place}</b>. Vraća se mesto, a ne broj: broj se već zna.` });
      });
      const t = targets[0], c = unfair(nums, t), all = placesOf(nums, t), same = all.every((i) => c[i] === c[all[0]]);
      f.push({ out: [...s.out], all, share: c, t, say: `<b>Zamka:</b> skoči na slučajno mesto, pa idi udesno do prvog broja ${show(t)}, u krug. Ispod je od koliko početaka se stiže na koje mesto. ${same ? "Ovde je slučajno ispalo ravnomerno, ali kod drugačijeg rasporeda ne bi." : "Mesto iza duže rupe izlazi češće, pa to <b>nije</b> pošten izbor."}` });
      f.push({ out: [...s.out], answer: [...s.out], done: true, say: `Traži se, dakle, jednaka šansa među pojavljivanjima, za svaki poziv posebno. Rešenja se razlikuju po tome kad traže ta mesta: pri svakom pozivu, ili jednom unapred.` });
      return f;
    },
    draw(f, { nums, targets }) {
      return [center("t", 30, f.done ? "ista šansa za svako pojavljivanje" : f.share ? `nepošteno: prvi ${show(f.t)} udesno od slučajnog mesta` : f.call == null ? "niz i mesta u njemu" : `pick(${show(targets[f.call])})`),
        ...array(nums, 60, (i) => (i === f.hit ? "found" : f.all?.includes(i) ? (f.share ? "compare" : "active") : "idle"), (i) => (f.share ? (f.share[i] ? `${f.share[i]}/${nums.length}` : "") : String(i))), ...drawn(f, 180, targets)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Klasa ${code("Solution")} pri pravljenju dobije niz celih brojeva. Posle toga se više puta zove ${code("pick(target)")}. Vraća mesto u nizu na kome je target, a ako ih ima više, bira jedno nasumice i pošteno.</p>
        <pre>nums = [1, 2, 3, 3, 3]
pick(3)  -> 2, 3 ili 4, svako u trećini slučajeva
pick(1)  -> 0</pre>
        <p>Brojeva je od 1 do 20.000, bilo koji ${code("i32")}. Target sigurno postoji u nizu, a poziva je najviše 10.000.</p>`],
      ["Šta se traži jednako", `<p>Jednaku šansu imaju mesta sa <b>istim</b> brojem. Koliko drugih brojeva ima i gde su, ne sme da utiče. Baš to prvo pokvari zamka iz animacije: dužina rupe ispred nekog mesta postane njegova šansa.</p>`],
      ["Odluka koju treba doneti", `<p>Mesta mogu da se traže pri svakom pozivu, i tada se ne čuva ništa, ili jednom, pri pravljenju, i tada se čuva mnogo. Prva dva rešenja su na jednoj strani, a druga dva na drugoj. Šta je bolje zavisi od broja poziva, pa se u poređenju pravljenje i izvlačenje mere odvojeno.</p>`],
      ["Odakle slučajni brojevi", `<p>LeetCode u Rustu dozvoljava paket ${code("rand")}, a ovde je mali sopstveni ${concept("slucajni-brojevi", "generator")}, isti kao u zadacima ${problem("0380", "insert_delete_getrandom_o1", "zadatak", "Insert Delete GetRandom O(1)")} i ${problem("0382", "linked_list_random_node", "zadatak", "Linked List Random Node")}. Sa stalnim semenom daje iste brojeve, pa animacija i testovi mogu da se ponove.</p>`],
    ],
  };

  // ---------- 1. rezervoar ----------
  const pool = {
    id: "rezervoar", tab: "1. Reservoir sampling", name: "Reservoir sampling", file: "reservoir", technique: ["Reservoir sampling"], title: "Jedan prolaz, a i-to pojavljivanje ulazi sa šansom 1/i", height: 270,
    time: "O(n)", space: "O(1)",
    lead: "Ide se kroz niz i čuva se <b>jedno</b> mesto. Kad se target pojavi i-ti put, novo mesto zameni sačuvano sa šansom <b>1/i</b>. Drugi brojevi se samo preskaču.",
    pro: "Jedan prolaz i ništa se ne pamti; radi i kad niz stiže deo po deo", con: "Čita ceo niz u svakom pozivu, i baca slučajan broj za svako pojavljivanje",
    why: [["Prednost", "Jedino od rešenja koje niz ne mora da ima u memoriji."], ["Mana", "Kad se broj često javlja, bacanja su skuplja od samog čitanja."]],
    frames({ nums, targets, seed }) {
      const s = session(seed), { told, out } = s, f = [{ out: [], hl: ["    nums: Vec<i32>,"], line: "samo niz", say: "Pri pravljenju se samo sačuva niz. Sav posao je u pozivu." }]; let throws = 0;
      targets.forEach((t, d) => {
        let kept = null, seen = 0;
        nums.forEach((v, i) => {
          if (v !== t) {
            // Preskočena mesta idu u isti kadar sa sledećim pogotkom.
            return;
          }
          seen++; throws++;
          const got = s.below(seen), took = got === 0, before = kept;
          if (took) kept = i;
          f.push({ out: [...out], call: d, at: i, kept, took, seen, hl: took ? ["if self.below(seen) == 0 {", "kept = i;"] : ["seen += 1;", "if self.below(seen) == 0 {"], line: `pick(${show(t)}): pojavljivanje ${seen}, šansa 1/${seen}`,
            say: `Mesto ${i}: ${seen}. put se vidi ${show(t)}. ${seen === 1 ? `Prvo se uvek čuva, jer je broj od 0 do 0 uvek nula.${never(told, "skip", " Mesta sa drugim brojevima se samo preskaču.")}` : `Bačeno je ${got} od mogućih 0 do ${seen - 1}. ${took ? `Nula znači zamenu: umesto ${before} čuva se <b>${i}</b>.` : `Nije nula, ostaje ${kept}.`}`}` });
        });
        out.push(kept);
        f.push({ out: [...out], call: d, kept, end: true, hl: ["kept as i32"], line: `pick(${show(t)}) = ${kept}`, say: `Kraj niza. Vraća se sačuvano mesto, <b>${kept}</b>.${seen > 1 ? never(told, "fair", ` Svako od ${seen} je imalo šansu ${code(`1/${seen}`)}, iako se do kraja nije znalo koliko ih je.`) : ""}` });
      });
      f.push({ out: [...out], answer: [...out], done: true, hl: ["let mut seen = 0;"], line: `pročitano brojeva: ${nums.length * targets.length}`, say: `Poziva je bilo ${targets.length}, pročitanih brojeva ${nums.length * targets.length}, a bacanja ${throws}. Sledeći poziv bi opet krenuo od početka.` });
      return f;
    },
    draw(f, { nums, targets }) {
      const m = [center("t", 30, f.line), ...array(nums, 56, (i) => (f.done || f.call == null ? "idle" : f.end ? (i === f.kept ? "found" : "dim") : i === f.at ? (f.took ? "found" : "active") : i === f.kept ? "seen" : i < f.at ? "dim" : "idle"))];
      return [...m, label("kl", 16, 163, "sačuvano"), mark.cell("kept", 110, 141, CW, 34, f.kept ?? "", { size: 16, state: f.kept == null ? "ghost" : f.took || f.end ? "found" : "seen" }), label("kn", 176, 163, "mesto, a ne broj"), ...drawn(f, 210, targets)];
    },
    article: [
      ["Ideja", `<p>${concept("rezervoarsko-uzorkovanje", "Reservoir sampling")} sa jednim mestom, samo što se u rezervoar ne prijavljuju svi, nego samo mesta sa brojem target. Isti postupak bez tog uslova je u zadatku ${problem("0382", "linked_list_random_node", "rezervoar", "Linked List Random Node")}.</p>`],
      ["Zašto je pošteno", `<p>Posle i pojavljivanja svako treba da ima šansu 1/i. Novo ulazi baš sa 1/i. Staro je imalo 1/(i − 1), i ostaje ako novo ne uđe: ${code("1/(i − 1) · (i − 1)/i = 1/i")}. Pošto važi posle svakog pojavljivanja, važi i posle poslednjeg. Isto to sa stupcima, korak po korak, je u kartici ${problem("0382", "linked_list_random_node", "ista_sansa", "Ista šansa")}.</p>`],
      ["Zamka: brojač svih mesta", `<p>U šansi 1/i broji se koliko je puta viđen <b>target</b>, a ne koliko je mesta pređeno. Sa rednim brojem mesta kasnija pojavljivanja bi ulazila preretko, a ako prvo pojavljivanje nije na početku niza, moglo bi i da se ne sačuva ništa.</p>`],
      ["Kad je ovo pravi izbor", `<p>Kad se čita fajl ili tok koji se ne čuva: slučajan red dnevnika sa zadatom greškom, slučajan zahtev jednog korisnika. Prvobitni oblik zadatka je i tražio da se ne troši dodatna memorija. Kad je niz već u memoriji i izvlači se više puta, to preimućstvo ne vredi ništa.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b> po pozivu. Za 20.000 brojeva i 10.000 poziva to je 200 miliona čitanja. <b>Memorija, O(1)</b> pored niza.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("pick")} dobija ${code("&self")}, a generator mora da promeni stanje, pa je ono u ${code("Cell")}.</li><li>${concept("enumerate", "enumerate")} daje mesto i broj zajedno, bez indeksiranja i provere granica.</li><li>Na LeetCode-u se vraća ${code("i32")}, pa se mesto pretvara tek na kraju.</li></ul>`],
    ],
  };

  // ---------- 2. brojanje pa drugi prolaz ----------
  const scan = {
    id: "prebroj", tab: "2. Prebroj, pa traži", name: "Prebroj, pa drugi prolaz", file: "count_then_scan", technique: ["Counting"], title: "Prvo koliko ih je, zatim jedno bacanje, pa do izabranog", height: 270,
    time: "O(n)", space: "O(1)",
    lead: "Prvi prolaz samo <b>prebroji</b> target. Tada se zna iz koliko se bira, pa je dovoljan <b>jedan</b> slučajan broj. Drugi prolaz ide do izabranog pojavljivanja i tu staje.",
    pro: "Bez dodatne memorije, i samo jedno bacanje po pozivu", con: "Niz se čita jednom i po u proseku, u svakom pozivu iznova",
    why: [["Prednost", "Kad se poziva retko, nema šta da se priprema."], ["Mana", "Niz mora da ostane u memoriji, jer se čita dvaput."]],
    frames({ nums, targets, seed }) {
      const s = session(seed), { told, out } = s, f = [{ out: [], hl: ["    nums: Vec<i32>,"], line: "samo niz", say: "I ovde se pri pravljenju samo sačuva niz." }]; let read = 0;
      targets.forEach((t, d) => {
        const all = placesOf(nums, t), k = s.below(all.length);
        read += nums.length;
        f.push({ out: [...out], call: d, all, hl: ["let count = self.nums.iter().filter(|&&v| v == target).count();"], line: `pick(${show(t)}): pojavljivanja ${all.length}`, say: `Prvi prolaz: ${show(t)} se javlja ${times(all.length)}.${never(told, "count", " Mesta se ne pamte, samo broj.")}` });
        f.push({ out: [...out], call: d, all, skip: k, hl: ["let mut skip = self.below(count);"], line: `pick(${show(t)}): preskoči ${k}`, say: `Slučajan broj od 0 do ${all.length - 1} je ${k}. ${k ? `Toliko pojavljivanja treba preskočiti.` : "Ne preskače se nijedno, uzima se prvo."}` });
        for (let j = 0; j <= k; j++) f.push({ out: j === k ? [...out, all[k]] : [...out], call: d, all, at: all[j], skip: k - j, hit: j === k, hl: j === k ? ["return i as i32;"] : ["skip -= 1;"], line: j === k ? `pick(${show(t)}) = ${all[k]}` : `pick(${show(t)}): preskoči ${k - j}`, say: j === k ? `Drugi prolaz: na mestu ${all[k]} više nema šta da se preskoči, pa se vraća <b>${all[k]}</b>.${all[k] < nums.length - 1 ? never(told, "stop", " Ostatak niza se ne čita.") : ""}` : `Drugi prolaz: mesto ${all[j]} se preskače, ostaje još ${k - j - 1}.` });
        read += all[k] + 1; out.push(all[k]);
      });
      f.push({ out: [...out], answer: [...out], done: true, hl: ["if skip == 0 {"], line: `pročitano brojeva: ${read}`, say: `Pročitanih brojeva je ${read}, a bacanja ${targets.length}: po jedno za svaki poziv.` });
      return f;
    },
    draw: (f, { nums, targets }) => [center("t", 30, f.line), ...array(nums, 56, (i) => (f.done || f.call == null ? "idle" : i === f.at ? (f.hit ? "found" : "active") : f.at != null ? (f.all.includes(i) ? (i < f.at ? "seen" : "compare") : "dim") : f.all.includes(i) ? "compare" : "dim")),
      label("sl", 16, 163, "preskoči"), mark.cell("skip", 110, 141, CW, 34, f.done ? "" : f.skip ?? "", { size: 16, state: f.skip == null || f.done ? "ghost" : f.hit ? "found" : "active" }), ...drawn(f, 210, targets)],
    article: [
      ["Ideja", `<p>Rezervoar baca za svako pojavljivanje, jer ne zna koliko ih je. Ovde se to prvo sazna. Posle ${concept("prebrojavanje", "prebrojavanja")} je izbor običan: redni broj od 0 do count − 1, i hod do njega.</p>`],
      ["Zašto je pošteno", `<p>Broj ${code("skip")} je ravnomeran, a svakoj vrednosti odgovara tačno jedno pojavljivanje. Od istog semena ovo rešenje izabere isto mesto kao dva rešenja koja slede, i test to proverava na 2.000 slučajnih nizova.</p>`],
      ["Dva prolaza, a ipak ne sporije", `<p>Prvi prolaz samo sabira, bez bacanja. Drugi u proseku stane negde na sredini. Kad se broj javlja samo jednom, razlika prema rezervoaru je mala, jer i on baca samo jednom. Kad se javlja često, ovo rešenje je osetno brže; brojke su u poređenju.</p>`],
      ["Kad je ovo pravi izbor", `<p>Kad se zove jednom ili nekoliko puta. Svako rešenje sa pripremom mora prvo da obradi ceo niz, i to skuplje od jednog čitanja.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b> po pozivu, u najgorem slučaju dva cela prolaza. <b>Memorija, O(1)</b> pored niza.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("filter(|&&v| v == target)")}: iterator daje ${code("&i32")}, a ${code("filter")} još jednu pozajmicu. Dva znaka ${code("&")} u šablonu skidaju obe.</li><li>Posle petlje stoji ${code("unreachable!")}. Prevodilac ne zna da target postoji, pa traži vrednost i za taj slučaj. Sa brojem koji ne postoji bi program stao već u ${code("below(0)")}.</li></ul>`],
    ],
  };

  // ---------- 3. uređena mesta ----------
  const sorted = {
    id: "uredjena_mesta", tab: "3. Uređena mesta", name: "Uređena mesta i binarna pretraga", file: "sorted_places", technique: ["Sorting", "Binary search"], title: "Mesta uređena po vrednosti: jednaki su jedan do drugog", height: 340,
    time: "O(log n)", space: "O(n)",
    lead: "Niz ostaje kakav jeste, a uredi se <b>spisak mesta</b>, po broju koji je na njima. Mesta istog broja su tada zajedno. Početak i kraj tog dela nađu dve binarne pretrage, a mesto u njemu bira jedan slučajan broj.",
    pro: "Samo četiri bajta dodatne memorije po broju, bez heširanja i bez posebnih spiskova", con: "Pretraga skače po dva niza, pa je poziv sporiji od čitanja iz mape",
    why: [["Prednost", "Kad je memorija važnija od brzine poziva, najbolji odnos."], ["Mana", "Pravljenje uređuje, O(n log n), a poziv je O(log n)."]],
    frames({ nums, targets, seed }) {
      const s = session(seed), { told, out } = s, order = range(nums.length).sort((a, b) => nums[a] - nums[b] || a - b);
      const f = [{ out: [], order: range(nums.length), hl: ["let mut places: Vec<i32> = (0..nums.len() as i32).collect();"], line: "places pre uređivanja", say: "Pravi se spisak svih mesta, za početak redom. Gornji red pokazuje koji je broj na svakom od njih." },
        { out: [], order, hl: ["places.sort_unstable_by_key(|&i| (nums[i as usize], i));"], line: "places posle uređivanja", say: "Spisak se uredi po broju, a ne po mestu. Sam niz <b>nije</b> promenjen: traže se mesta iz njega, i ona moraju da ostanu tačna." }];
      targets.forEach((t, d) => {
        const vals = order.map((i) => nums[i]), a = vals.filter((v) => v < t).length, b = vals.filter((v) => v <= t).length, k = s.below(b - a);
        f.push({ out: [...out], order, call: d, a, hl: ["let start = self.places.partition_point(|i| value(i) < target);"], line: `pick(${show(t)}): start = ${a}`, say: `Prva pretraga: koliko je brojeva manjih od ${show(t)}? Njih ${a}, pa deo počinje od ${a}.${never(told, "half", " Polovljenjem se gleda samo nekoliko mesta, a ne svi.")}` });
        f.push({ out: [...out], order, call: d, a, b, hl: ["let end = self.places.partition_point(|i| value(i) <= target);"], line: `pick(${show(t)}): od ${a} do ${b}`, say: `Druga pretraga: koliko ih nije veće od ${show(t)}? Njih ${b}. Deo od ${a} do ${b}, bez kraja, ima ${b - a} ${plural(b - a, "mesto", "mesta", "mesta")}.` });
        out.push(order[a + k]);
        f.push({ out: [...out], order, call: d, a, b, hit: a + k, hl: ["self.places[start + self.below(end - start)]"], line: `pick(${show(t)}) = ${order[a + k]}`, say: `Slučajan broj od 0 do ${b - a - 1} je ${k}. Na ${a} + ${k} stoji <b>${order[a + k]}</b>, i to se vraća.` });
      });
      f.push({ out: [...out], order, answer: [...out], done: true, hl: ["    places: Vec<i32>,"], line: "kraj", say: "Uređivano je jednom, a svaki poziv je dve kratke pretrage. Za 20.000 brojeva to je oko petnaest koraka po pretrazi." });
      return f;
    },
    draw(f, { nums, targets }) {
      const n = nums.length, look = (j) => (j === f.hit ? "found" : f.a == null ? "idle" : j < f.a ? "dim" : f.b == null ? "active" : j < f.b ? "active" : "dim");
      return [center("t", 30, f.line), ...array(nums, 46, (i) => (f.hit != null && f.order[f.hit] === i ? "found" : "idle")),
        label("vl", 16, 153, "broj"), ...f.order.map((i, j) => mark.cell("v" + i, X(j, n), 130, CW, 32, show(nums[i]), { size: 15, state: look(j) })),
        label("pl", 16, 193, "places"), ...f.order.map((i, j) => mark.cell("p" + i, X(j, n), 172, CW, 32, i, { size: 15, state: look(j) })), ...drawn(f, 270, targets), label("nt", 110, 236, "places čuva mesta, a red iznad je broj na tom mestu")];
    },
    article: [
      ["Ideja", `<p>Kad bi niz bio uređen, jednaki brojevi bi stajali zajedno. Ali uređen niz bi izgubio ono što se traži, polazna mesta. Zato se uređuje spisak mesta, sa brojem na njima kao ključem.</p>`],
      ["Dve granice", `<p>${concept("partition-point", "partition_point")} vraća prvo mesto gde uslov prestaje da važi. Sa uslovom „manji od target“ to je početak dela, a sa „nije veći od target“ prvo mesto posle njega. Isti par granica se traži u zadatku ${problem("0034", "first_last_position", "dve_granice", "Find First and Last Position")}.</p>`],
      ["Zašto je pošteno", `<p>U delu od start do end je svako mesto sa brojem target tačno jednom. Ravnomeran izbor iz tog dela je zato ravnomeran izbor pojavljivanja.</p>`],
      ["Memorija", `<p>Za 20.000 brojeva klasa drži niz i isto toliki spisak, zajedno 160 KB, bez obzira na to koliko se brojevi ponavljaju. Mapa za isto toliko <b>različitih</b> brojeva drži oko 1,4 MB. Kad je različitih samo deset, mapa drži manje, oko 82 KB, jer joj niz ne treba. Sve je prebrojano u testu.</p>`],
      ["Složenost", `<p><b>Vreme:</b> pravljenje O(n log n), poziv O(log n). <b>Memorija, O(n).</b></p>`],
      ["Detalji u Rustu", `<ul><li>Ključ je par ${code("(nums[i], i)")}. Parovi se porede redom, pa kod istog broja ranije mesto ide prvo. Bez toga bi redosled jednakih zavisio od postupka uređivanja; izbor bi i dalje bio pošten, ali se testovi ne bi mogli porediti.</li><li>Mesta su ${code("i32")}, a ne ${code("usize")}, pa spisak zauzima upola manje, a ${code("pick")} ga vraća bez pretvaranja.</li></ul>`],
    ],
  };

  // ---------- 4. mapa ----------
  const map = {
    id: "mapa", tab: "4. Mapa mesta", name: "Mapa iz broja u mesta", file: "map_of_places", best: true, technique: ["Hash table", "Inverted index"], title: "Za svaki broj spisak mesta, napravljen jednom", height: 340,
    time: "O(1)", space: "O(n)",
    lead: "Pri pravljenju se niz pročita jednom, i svako mesto ide u spisak svog broja. Poziv nađe spisak u mapi i uzme <b>slučajan član</b>. Ne zavisi ni od dužine niza, ni od toga koliko se broj ponavlja.",
    pro: "Poziv je jedno traženje u mapi i jedno čitanje", con: "Kad su svi brojevi različiti, svaki dobija svoj spisak: spora priprema i mnogo memorije",
    why: [["Zašto je izabrano", "Poziva može da bude 10.000, a priprema se plati jednom."], ["Cena", "Za jedan ili dva poziva ostaje bolje obično čitanje niza."]],
    frames({ nums, targets, seed }) {
      const s = session(seed), { told, out } = s, keys = [...new Set(nums)], f = [{ out: [], upto: 0, hl: ["let mut places: HashMap<i32, Vec<i32>> = HashMap::new();"], line: "prazna mapa", say: "Kreće se od prazne mape. Ključ je broj, a vrednost spisak mesta na kojima stoji." }];
      nums.forEach((v, i) => { const first = nums.indexOf(v) === i; f.push({ out: [], upto: i + 1, at: i, hl: ["places.entry(value).or_default().push(i as i32);"], line: `mesto ${i}`, say: first ? `Broj ${show(v)} se vidi prvi put. Dobija nov spisak, i u njega ide ${i}.${never(told, "new", ` ${code("or_default")} pravi prazan spisak samo ako ga nema.`)}` : `Broj ${show(v)} već ima spisak, pa se na kraj dodaje ${i}.${never(told, "old", " Spiskovi su zato sami od sebe uređeni.")}` }); });
      targets.forEach((t, d) => {
        const all = placesOf(nums, t), k = s.below(all.length);
        f.push({ out: [...out], upto: nums.length, call: d, key: t, hl: ["let list = &self.places[&target];"], line: `pick(${show(t)}): spisak od ${all.length}`, say: `Mapa odmah daje spisak za ${show(t)}: ${all.join(", ")}.${never(told, "one", " Niz se više ne čita, a u klasi ga i nema.")}` });
        out.push(all[k]);
        f.push({ out: [...out], upto: nums.length, call: d, key: t, hit: all[k], hl: ["list[self.below(list.len())]"], line: `pick(${show(t)}) = ${all[k]}`, say: `Slučajan broj od 0 do ${all.length - 1} je ${k}, i na tom mestu u spisku je <b>${all[k]}</b>.` });
      });
      f.push({ out: [...out], upto: nums.length, answer: [...out], done: true, hl: ["    places: HashMap<i32, Vec<i32>>,"], line: "kraj", say: `Niz je pročitan jednom, za ${keys.length} ${plural(keys.length, "različit broj", "različita broja", "različitih brojeva")}. Svaki dalji poziv je isti mali posao.` });
      return f;
    },
    draw(f, { nums, targets }) {
      const m = [center("t", 30, f.line), ...array(nums, 46, (i) => (i === f.at ? "active" : f.upto > i ? "ghost" : "idle"))];
      let x = 110, y = 138;
      m.push(label("ml", 16, 160, "places"));
      for (const v of [...new Set(nums)]) {
        const all = placesOf(nums, v), width = 60 + all.length * 38;
        if (x + width > 750) { x = 110; y += 52; }
        const on = f.key === v || (f.at != null && nums[f.at] === v), there = all[0] < f.upto;
        m.push(mark.cell("k" + v, x, y, 50, 34, show(v), { size: 14, state: !there ? "ghost" : on ? "active" : "idle" }));
        all.forEach((i, j) => m.push(mark.cell("m" + i, x + 56 + j * 38, y, 34, 34, i < f.upto ? i : "", { size: 14, state: i >= f.upto ? "ghost" : i === f.hit ? "found" : on ? "compare" : "seen" })));
        x += width + 20;
      }
      return [...m, ...drawn(f, 290, targets)];
    },
    article: [
      ["Ideja", `<p>Sva mesta jednog broja su potrebna u svakom pozivu za njega, pa se nađu jednom i zapišu. Mapa iz vrednosti u mesta na kojima se javlja zove se ${concept("invertovani-indeks", "invertovani indeks")}, i isto tako rade pretraživači: reč, pa spisak stranica.</p>`],
      ["Zašto je pošteno", `<p>Svako mesto ode u tačno jedan spisak, onaj svog broja. Izbor ravnomernog rednog broja u spisku je zato izbor ravnomernog pojavljivanja. Test izvuče 80.000 puta jedan od osam ishoda i proveri odstupanje hi-kvadratom, za svako rešenje, sa stalnim semenom.</p>`],
      ["Priprema nije besplatna", `<p>Za svaki broj se računa heš, a za svaki <b>različit</b> broj se zauzima poseban komad memorije, bar za četiri mesta. Kad se brojevi mnogo ponavljaju, spiskova je malo, pa je na dugačkom nizu priprema jeftinija od uređivanja; do hiljadak brojeva nije. Kad su svi različiti, skuplja je.</p>`],
      ["Jedan niz umesto mnogo spiskova", `<p>Pošto se spiskovi posle pravljenja ne menjaju, mogu da stoje jedan za drugim u istom nizu, a mapa da čuva samo gde koji počinje. Za 20.000 različitih brojeva memorija se tako smanji sa oko 1,4 MB na oko 0,8 MB. Pravljenje i 10.000 poziva zajedno su u merenju slični, a koda je osetno više, pa je na stranici jednostavniji oblik.</p>`],
      ["Složenost", `<p><b>Vreme:</b> pravljenje O(n), poziv O(1), oba u proseku, jer zavise od ${concept("hes-tabela", "heš tabele")}. <b>Memorija, O(n).</b></p>`],
      ["Detalji u Rustu", `<ul><li>${concept("entry", "entry")} sa ${concept("or-default", "or_default")} traži ključ jednom, i za slučaj da postoji i za slučaj da ne postoji.</li><li>${code("nums.into_iter()")} troši niz, pa se njegova memorija oslobodi čim se mapa napravi.</li><li>${code("self.places[&target]")} prekida program ako ključa nema. Zadatak garantuje da postoji; u stvarnom programu ide ${code("get")}, a rezultat je ${code("Option")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 398, title: "Random Pick Index", difficulty: "Srednje", url: "https://leetcode.com/problems/random-pick-index/",
    meta: {
      date: "2026-12-30",
      card: "slucajan-clan",
      summary: "Slučajno mesto zadatog broja u nizu sa ponavljanjima, svako pojavljivanje sa istom šansom.",
      topics: ["Array", "Hash table", "Math", "Random numbers"],
      techniques: ["Binary search", "Counting", "Hash table", "Inverted index", "Reservoir sampling", "Sorting"],
      structures: ["HashMap", "Vec"],
      rust: ["entry", "enumerate", "impl and methods", "or_default", "partition_point", "sort_unstable_by_key", "wrapping_add", "wrapping_neg"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 26 }, { id: "targets", label: "pick", size: 8 }, { id: "seed", label: "seme", size: 6 }],
      presets: [
        { label: "Četiri pojavljivanja, dva i jedno", values: { nums: "4, 7, 7, 2, 7, 4, 9, 7", targets: "7, 4, 9", seed: "3" } },
        { label: "LeetCode primer", values: { nums: "1, 2, 3, 3, 3", targets: "3, 1, 3", seed: "1" } },
        { label: "Jedan broj", values: { nums: "5", targets: "5", seed: "1" } },
        { label: "Svi isti", values: { nums: "6, 6, 6, 6, 6, 6", targets: "6, 6", seed: "4" } },
        { label: "Svi različiti", values: { nums: "8, -3, 0, 12, 5, -7, 1, 9, 4", targets: "-7, 8", seed: "2" } },
      ],
      parse(q) {
        const read = (text, name, most) => {
          const parts = text.replace(/[[\]]/g, "").split(/[,\s]+/).filter(Boolean);
          if (!parts.length || parts.length > most) throw new Error(`${name}: od 1 do ${most} brojeva, razdvojenih zarezom.`);
          return parts.map((t) => {
            if (!/^-?\d+$/.test(t)) throw new Error(`${name}: „${LC.esc(t)}“ nije ceo broj.`);
            const v = Number(t) || 0;
            if (Math.abs(v) > 99) throw new Error(`${name}: za prikaz su brojevi od −99 do 99.`);
            return v;
          });
        };
        const nums = read(q.nums, "nums", MAX), targets = read(q.targets, "pick", MAX_PICKS), seed = Number(q.seed);
        for (const t of targets) if (!nums.includes(t)) throw new Error(`pick: broj ${show(t)} ne postoji u nizu, a zadatak garantuje da postoji.`);
        if (!/^\d{1,6}$/.test(q.seed.trim())) throw new Error("seme: ceo broj od 0 do 999999.");
        return { nums, targets, seed };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), kinds = [1, 2, 4, 40][r(4)], nums = range(1 + r(MAX)).map(() => r(kinds * 2) - kinds);
        return { nums, targets: range(1 + r(MAX_PICKS)).map(() => nums[r(nums.length)]), seed: r(1000) };
      },
      /** Nezavisno od scena: po jedno mesto za svaki poziv, i na njemu je traženi broj. */
      valid: ({ nums, targets }, got) => got.length === targets.length && got.every((i, d) => nums[i] === targets[d]),
    },
    scenes: [task, pool, scan, sorted, map],
    compare: {
      nLabel: "dužina niza",
      layouts: [["rare", "pick, broj se javlja jednom"], ["many", "pick, broj se javlja u desetini niza"], ["build_rare", "pravljenje, svi različiti"], ["build_many", "pravljenje, deset različitih"], ["session", "pravljenje i 10.000 poziva"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako rešenje u novom procesu. U prva dva rasporeda se meri samo <code>pick</code>, u sledeća dva samo <code>new</code>. U poslednjem oboje zajedno, sa različitim brojevima, što je za mapu najgori slučaj. Traženi broj je u svakom pozivu drugi, slučajno izabran iz niza.",
      verdictTitle: "Izabrano: mapa iz broja u mesta",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(v < 20 ? Math.round(v * 10) / 10 : Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 20000, r = at("rare", N), m = at("many", N), br = at("build_rare", N), bm = at("build_many", N), s = at("session", N);
        const names = { reservoir: "rezervoar", count_then_scan: "dva prolaza", sorted_places: "uređena mesta" }, kinds = { rare: "pick, retko", many: "pick, često", session: "pravljenje i 10.000 poziva" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((row) => Object.keys(names).filter((k) => row[k] < row.map_of_places * 0.95).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(row.n)}: ${t(row[k])} prema ${t(row.map_of_places)}`)));
        const pay = (b, p) => Math.ceil((b.map_of_places - b.count_then_scan) / (p.count_then_scan - p.map_of_places));
        const gap = s.sorted_places / s.map_of_places;
        return `<p>Jedino ima poziv O(1), bez obzira na dužinu niza i na broj ponavljanja. Za 20.000 brojeva jedan ${code("pick")} traje ${t(r.map_of_places)}, prema ${t(r.sorted_places)} za uređena mesta i ${t(r.count_then_scan)} za dva prolaza.</p>
        <ul><li><b>Zašto ne rezervoar:</b> sa pravljenjem i 10.000 poziva ukupno ${t(s.reservoir)}, prema ${t(s.map_of_places)}. Kad se broj javlja često, jedan poziv traje ${t(m.reservoir)}, ${x(m.reservoir, m.count_then_scan)} puta duže od dva prolaza, zbog bacanja za svako pojavljivanje.</li>
        <li><b>Zašto ne dva prolaza:</b> ukupno ${t(s.count_then_scan)}. Ali priprema mape za 20.000 različitih brojeva košta ${t(br.map_of_places)}, pa se isplati tek posle oko ${num(pay(br, r))} poziva. Kad je različitih deset, dovoljno je oko ${num(pay(bm, m))}. Ispod toga je bolje obično čitanje.</li>
        <li><b>Zašto ne uređena mesta:</b> za različite brojeve im je priprema brža (${t(br.sorted_places)}), a poziv sporiji. Na najvećem dozvoljenom ulazu, sa 20.000 različitih brojeva i 10.000 poziva, ukupno je ${t(s.sorted_places)} prema ${t(s.map_of_places)}${Math.abs(gap - 1) < 0.1 ? ", dakle praktično isto" : ""}. Kad se brojevi ponavljaju, mapa je brža i u pripremi (${t(bm.map_of_places)} prema ${t(bm.sorted_places)}) i u pozivu.</li>
        <li><b>Gde izabrano gubi za više od 5 %, van same pripreme:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom ulazu"}. U samoj pripremi gubi od prva dva rešenja uvek, jer ona ne rade ništa.</li></ul>`;
      },
      article: [
        ["Četiri rešenja, dve strategije", `
          <table><thead><tr><th>rešenje</th><th>pravljenje</th><th>poziv</th><th>bacanja po pozivu</th><th>memorija za 20.000 različitih</th></tr></thead><tbody>
          <tr><td>rezervoar</td><td>O(1)</td><td>O(n)</td><td>po jedno za svako pojavljivanje</td><td>80 KB, sam niz</td></tr>
          <tr><td>dva prolaza</td><td>O(1)</td><td>O(n)</td><td>1</td><td>80 KB, sam niz</td></tr>
          <tr><td>uređena mesta</td><td>O(n log n)</td><td>O(log n)</td><td>1</td><td>160 KB</td></tr>
          <tr><td>mapa mesta</td><td>O(n)</td><td>O(1)</td><td>1</td><td>oko 1,4 MB</td></tr></tbody></table>`],
        ["Kako izabrati u stvarnom programu", `<p>Koliko će poziva biti posle jedne pripreme? Za jedan ili nekoliko, dva prolaza. Za mnogo, mapa. Ako memorija boli, a brojevi se malo ponavljaju, uređena mesta. Ako podaci ne staju u memoriju ili stižu kao tok, ostaje samo rezervoar.</p>`],
        ["Ako se niz menja", `<p>Dodavanje na kraj je lako: nov broj ide u svoj spisak. Brisanje pomera mesta svih brojeva iza njega, pa nijedna priprema ne preživi. Ako mesta nisu važna, nego samo članovi, pogodna je struktura iz zadatka ${problem("0380", "insert_delete_getrandom_o1", "niz_i_mapa", "Insert Delete GetRandom O(1)")}, a za ponovljene brojeve iz zadatka 381.</p>`],
        ["Gde se ovo sreće", `<p>Slučajan server iz tražene oblasti, slučajno pitanje iz izabrane teme, slučajan proizvod iz kategorije. Uvek isto: grupa po ključu, pa pošten izbor u njoj. Grupisanje i izbor su dva odvojena posla, i svaki ima svoju zamku.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Mapa sa jednim zajedničkim nizom</b> umesto posebnih spiskova. Ista zamisao kao izabrano rešenje, sa manje memorije i više koda. Izmerena je i opisana kod mape.</li>
          <li><b>Mapa brojača</b>, da se kod dva prolaza preskoči prvi. Drugi prolaz ostaje, pa i O(n).</li>
          <li><b>Pogađanje</b>: slučajno mesto, i ponovo dok se ne pogodi target. Izbor je pošten, ali za broj koji se javlja jednom treba u proseku n pokušaja, a gornje granice nema.</li></ul>`],
      ],
    },
  });
})();
