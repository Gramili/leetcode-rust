// Median of Two Sorted Arrays: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CW = 46, STEP = 52;
  const sl = (x) => String(x).replace(".", ",");
  const list = (d) => `<code>[${d.join(", ")}]</code>`;
  const par = (x) => (x < 0 ? `(${x})` : x);
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const elems = (n) => `${n} ${plural(n, "element", "elementa", "elemenata")}`;

  /** Svi elementi u zajedničkom redosledu; `id` pamti odakle je koji (a0, b3...). */
  const merged = ({ a, b }) => [...a.map((v, i) => ({ v, id: "a" + i, from: 0, i })), ...b.map((v, i) => ({ v, id: "b" + i, from: 1, i }))]
    .sort((p, q) => p.v - q.v || p.from - q.from || p.i - q.i);
  const median = (input) => { const all = merged(input), h = all.length >> 1; return all.length % 2 ? all[h].v : (all[h - 1].v + all[h].v) / 2; };
  const mean = (x, y) => `(${x} + ${par(y)}) / 2 = ${sl((x + y) / 2)}`;
  const middles = (n) => (n % 2 ? [n >> 1] : [(n >> 1) - 1, n >> 1]);

  // ---------- zajedničko crtanje ----------
  const counter = (text) => mark.text("count", 24, 30, text, { cls: "label", size: 15 });
  const name = (key, y, text) => mark.text(key, 24, y, text, { cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 19 })] : []);
  const cell = (id, x, y, v, o = {}) => mark.cell(id, x, y, CW, 44, v, { size: 18, ...o });
  const X0 = 104;
  const rowOf = (id, d, y, state, sub = (i) => i) => (d.length ? d.map((v, i) => cell(id + i, X0 + i * STEP, y, v, { state: state(i), sub: sub(i) })) : [mark.text(id + "none", X0, y + 28, "prazan", { cls: "label", size: 15 })]);
  /** Spojeni red može da ima do 14 polja, pa je razmak manji kad ih je mnogo. */
  const longX = (n) => { const step = Math.min(STEP, (W - 40) / n), from = (W - (n * step - (step - CW))) / 2; return (k) => from + k * step; };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 330,
    lead: "Data su dva sortirana niza, <code>nums1</code> i <code>nums2</code>. Vrati <b>medijanu</b> svih njihovih brojeva zajedno.",
    frames(input) {
      const { a, b } = input, all = merged(input), n = all.length, mid = middles(n), med = median(input), v = mid.map((k) => all[k].v);
      const f = [{ say: `Ulaz su dva niza, svaki već sortiran: ${list(a)} i ${list(b)}. Zajedno imaju ${elems(n)}. Dužine ne moraju da budu iste, a jedan niz sme da bude i prazan.` }];
      f.push({ all: true, say: `Medijana je srednja vrednost po položaju, a ne prosek. Zato zamišljamo sve brojeve u jednom uređenom redu. Boja pokazuje iz kog je niza koji broj: nizovi su <b>isprepletani</b>, pa se iz jednog samog ne vidi gde je sredina.` });
      f.push({ all: true, mid, text: n % 2 ? `medijana = ${v[0]}` : mean(...v), say: n % 2 ? `Brojeva ima neparno, ${n}, pa je srednji tačno jedan: ${v[0]}. Ispred njega ih je ${mid[0]}, i iza njega isto toliko.` : `Brojeva ima parno, ${n}, pa u sredini stoje dva: ${v[0]} i ${v[1]}. Medijana je tada njihov prosek, ${sl(med)}. Rezultat ne mora da bude ceo broj, pa funkcija vraća <code>f64</code>.` });
      f.push({ all: true, mid, cut: true, answer: med, text: n % 2 ? `medijana = ${v[0]}` : mean(...v), say: "Za odgovor nije važno kako su uređeni ostali brojevi. Bitna je samo <b>granica</b> između manje i veće polovine, i brojevi koji je dodiruju. Najbrže rešenje traži baš tu granicu, bez spajanja nizova." });
      return f;
    },
    draw(f, input) {
      const { a, b } = input, all = merged(input), n = all.length, x = longX(n), pos = new Map(all.map((e, k) => [e.id, k]));
      const m = [];
      if (!f.all) return [name("na", 92, "nums1"), name("nb", 182, "nums2"), ...rowOf("a", a, 64, () => "active"), ...rowOf("b", b, 154, () => "compare")];
      m.push(name("na", 92, "svi zajedno"));
      for (const [id, d, s] of [["a", a, "active"], ["b", b, "compare"]]) d.forEach((v, i) => {
        const k = pos.get(id + i);
        m.push(cell(id + i, x(k), 124, v, { sub: k, state: f.mid ? (f.mid.includes(k) ? "found" : "idle") : s }));
      });
      if (f.cut) {
        const h = (n + 1) >> 1, at = h < n ? (x(h - 1) + CW + x(h)) / 2 : x(h - 1) + CW + 4;
        m.push(mark.link("cut", at, 104, at, 204, { state: "active" }), mark.text("lh", at - 14, 224, `manja polovina: ${h}`, { anchor: "end", cls: "label", size: 15 }), mark.text("rh", at + 14, 224, `veća: ${n - h}`, { cls: "label", size: 15 }));
      }
      return [...m, ...formula(290, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Dva odeljenja su poređana po visini, svako za sebe. Kolika je visina osobe koja bi stajala tačno u sredini kad bi se oba odeljenja spojila u jedan red? To je medijana.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>nums1 = [1, 3]   nums2 = [2]      ->  2.0
nums1 = [1, 2]   nums2 = [3, 4]   ->  2.5</pre>
        <p>U drugom primeru brojeva ima paran broj, pa se uzima prosek dva srednja: (2 + 3) / 2.</p>`],
      ["Medijana nije prosek", `
        <p>Za brojeve 1, 2 i 300 prosek je 101, a medijana 2. Medijana gleda samo <b>redosled</b>, pa je jedan ogroman broj ne pomera. Zbog toga u zadatku nije bitno koliko su brojevi veliki, nego koliko ih ima ispred i iza.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Oba niza su sortirana rastuće.</b> To je najvredniji podatak u zadatku. Jednaki brojevi su dozvoljeni.</li>
        <li><b>Svaki niz ima od 0 do 1.000 elemenata, a zajedno bar jedan.</b> Jedan niz dakle može da bude prazan, i to je slučaj na kom se rešenja često sruše.</li>
        <li><b>Vrednosti su između −10<sup>6</sup> i 10<sup>6</sup>.</b> Zbir dva takva broja staje u <code>i32</code>.</li>
        <li><b>Traži se vreme O(log(m + n))</b>, gde su m i n dužine nizova. To je razlog što je zadatak označen kao težak.</li></ul>`],
      ["Zašto je logaritamsko vreme iznenađujuće", `
        <p>Da bi se oba niza samo <b>pročitala</b>, potrebno je m + n koraka. Logaritamsko vreme znači da se većina brojeva nikad ne pogleda. Za 2.000 brojeva to je desetak koraka.</p>
        <p>To je moguće samo zato što su nizovi uređeni. Kad se pogleda jedan element, zna se i nešto o svima levo i desno od njega. Isto na tome počiva i obična binarna pretraga.</p>`],
      ["Od spajanja do granice", `
        <p>Rešenja sve manje rade na onome što nije traženo:</p>
        <ol><li>Prvo spoji nizove i sve sortira, pa pročita sredinu.</li>
        <li>Drugo spaja redom, ali ništa ne čuva i staje na sredini.</li>
        <li>Treće ne čita redom, nego odbacuje cele grupe brojeva koji su sigurno pre sredine.</li>
        <li>Četvrto traži samu granicu: koliko elemenata iz kraćeg niza spada u manju polovinu.</li></ol>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Neparan i paran broj elemenata.</b> Kod parnog su potrebna dva srednja broja, i oni mogu da budu iz istog ili iz različitih nizova.</li>
        <li><b>Celobrojno deljenje.</b> U Rustu je <code>5 / 2</code> jednako 2. Pre deljenja se mora preći na <code>f64</code>.</li>
        <li><b>Prazan niz i kraj niza.</b> Čitanje suseda koji ne postoji prekida program.</li></ul>`],
    ],
  };

  // ---------- 1. spoji i sortiraj ----------
  const mergeSort = {
    id: "spajanje", tab: "1. Spoji i sortiraj", name: "Spoji i sortiraj", file: "merge_sort", title: "Stavi sve u jedan niz, sortiraj, uzmi sredinu", height: 400,
    time: "O((m + n) log(m + n))", space: "O(m + n)",
    lead: "Medijana sortiranog niza se čita direktno iz sredine. Zato se od dva niza prvo napravi jedan sortiran.",
    pro: "Nekoliko redova, i svaki je očigledan", con: "Uređuje sve brojeve da bi pročitao jedan ili dva",
    why: [["Prednost", "Posebni slučajevi skoro da ne postoje: prazan niz ne menja ništa u kodu."], ["Mana", "Nizovi su već sortirani, a ručno se ta osobina nigde ne koristi."]],
    frames(input) {
      const { a, b } = input, all = merged(input), n = all.length, half = n >> 1, med = median(input), f = [];
      f.push({ stage: 0, hl: ["let mut all = nums1"], say: `Funkcija je dobila oba niza u vlasništvo, pa prvi može odmah da se iskoristi za rezultat. Ništa se ne kopira: <code>nums1</code> samo dobija novo ime, <code>all</code>.` });
      f.push({ stage: 1, hl: ["all.extend(nums2)"], say: `Elementi drugog niza se dodaju na kraj prvog. ${a.length && b.length ? `Svaki deo je za sebe uređen, ali celina ne mora da bude: granica je između indeksa ${a.length - 1} i ${a.length}.` : "Jedan niz je prazan, pa je spojeni niz isti kao onaj drugi."}` });
      f.push({ stage: 2, hl: ["all.sort();"], say: `Posle sortiranja su svi brojevi u jednom redu: ${list(all.map((e) => e.v))}. Metoda <code>sort</code> prepoznaje delove koji su već uređeni, a ovde su to baš dva polazna niza.` });
      f.push({ stage: 2, at: [half], text: `half = ${n} / 2 = ${half}`, hl: ["let half = all.len() / 2"], say: `Ukupno ima ${elems(n)}, pa je <code>half = ${half}</code>. ${n % 2 ? "Kod neparnog broja je to baš indeks srednjeg elementa: isto ih je levo i desno." : "Kod parnog broja je to indeks prvog elementa iz veće polovine."}` });
      if (n % 2) f.push({ stage: 2, done: [half], answer: med, text: `medijana = ${med}`, hl: ["        f64::from(all[half])"], say: `Broj elemenata je neparan, pa je medijana sam <code>all[${half}]</code>, odnosno ${med}. Pretvara se u <code>f64</code>, jer je to povratni tip.` });
      else f.push({ stage: 2, done: [half - 1, half], answer: med, text: mean(all[half - 1].v, all[half].v), hl: ["(f64::from(all[half - 1])"], say: `Broj elemenata je paran, pa se uzimaju oba srednja, sa indeksa ${half - 1} i ${half}. Njihov prosek je ${sl(med)}. Sa celobrojnim deljenjem bi se izgubila polovina kad je zbir neparan.` });
      return f;
    },
    draw(f, input) {
      const { a, b } = input, all = merged(input), n = all.length, x = longX(n), pos = new Map(all.map((e, k) => [e.id, k]));
      const m = [counter(["1. preuzmi prvi niz", "2. dodaj drugi", f.done ? "4. pročitaj sredinu" : f.at ? "4. nađi sredinu" : "3. sortiraj"][f.stage])];
      m.push(name("na", 84, "nums1"), name("nb", 154, "nums2"), name("nc", 226, "all"));
      const ghost = (id, d, y) => d.forEach((v, i) => m.push(cell("g" + id + i, X0 + i * STEP, y, v, { state: "dim" })));
      if (!a.length) m.push(mark.text("anone", X0, 84, "prazan", { cls: "label", size: 15 }));
      if (!b.length) m.push(mark.text("bnone", X0, 154, "prazan", { cls: "label", size: 15 }));
      ghost("a", a, 56);
      if (f.stage > 0) ghost("b", b, 126);
      const put = (id, d, offset, s) => d.forEach((v, i) => {
        const k = f.stage === 2 ? pos.get(id + i) : offset + i;
        m.push(cell(id + i, x(k), 246, v, { sub: k, state: f.done ? (f.done.includes(k) ? "found" : "dim") : f.at ? (f.at.includes(k) ? "found" : "idle") : s }));
      });
      put("a", a, 0, "active");
      if (f.stage > 0) put("b", b, a.length, "compare");
      else b.forEach((v, i) => m.push(cell("b" + i, X0 + i * STEP, 126, v, { state: "compare" })));
      return [...m, ...formula(364, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Definicija medijane kaže: poređaj sve brojeve i pogledaj sredinu. Ovo rešenje radi tačno to. Dva niza postaju jedan, on se sortira, a odgovor je na poznatom mestu.</p>
        <p>Dobro je kao polazište, jer se u njemu ne može mnogo pogrešiti. U testovima služi i kao provera za brža rešenja.</p>`],
      ["Gde je sredina", `
        <p>Za n elemenata se računa <code>half = n / 2</code>, celobrojno:</p>
        <ul><li>za n = 5 je <code>half = 2</code>, a indeksi su 0 do 4, pa je srednji baš na mestu 2;</li>
        <li>za n = 6 je <code>half = 3</code>, a srednja dva su na mestima 2 i 3, dakle <code>half − 1</code> i <code>half</code>.</li></ul>
        <p>Za n = 0 bi <code>half − 1</code> bilo negativno, ali zadatak garantuje bar jedan element, a grana za paran broj se izvršava tek od dva.</p>`],
      ["Šta se ovde baca", `
        <p>Sortiranje dobija niz koji je skoro gotov: dva uređena dela. Zatim uređuje i brojeve na samom početku i na samom kraju, iako njihov međusobni redosled ne utiče na medijanu. Ostala rešenja uklanjaju upravo ta dva viška.</p>`],
      ["Zašto sort, a ne sort_unstable", `
        <p>Za obične brojeve se najčešće preporučuje <code>sort_unstable</code>, jer ne zauzima dodatnu memoriju i obično je brži. Dokumentacija ipak navodi izuzetak: delimično uređeni nizovi. <code>sort</code> u njima prepoznaje uređene delove i samo ih spoji.</p>
        <p>Ovde su takva dva dela baš ceo ulaz, pa je <code>sort</code> bolji izbor. To je osobina sadašnje implementacije, a ne obećanje jezika: zagarantovana je samo granica O(n log n).</p>`],
      ["Složenost", `
        <p><b>Vreme, O((m + n) log(m + n)).</b> Toliko košta sortiranje u opštem slučaju, a spajanje i čitanje sredine su jeftiniji od toga. Zadatak traži O(log(m + n)), pa ovo rešenje formalno ne ispunjava uslov.</p>
        <p><b>Memorija, O(m + n).</b> Prvi niz mora da poraste da bi primio drugi, a i sortiranje koristi pomoćni prostor.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>let mut all = nums1;</code> ne kopira niz. Vlasništvo prelazi na novu promenljivu, koja je uz to i promenljiva, iako parametar nije bio.</li>
        <li><code>extend(nums2)</code> prima bilo šta kroz šta može da se prođe. Ovde preuzima ceo drugi niz.</li>
        <li><code>f64::from(x)</code> postoji samo za pretvaranja koja ništa ne gube. Svaki <code>i32</code> može tačno da se zapiše kao <code>f64</code>.</li></ul>`],
    ],
  };

  // ---------- 2. dva pokazivača ----------
  const twoPointers = {
    id: "dva_pokazivaca", tab: "2. Dva pokazivača", name: "Dva pokazivača", file: "two_pointers", title: "Čitaj oba niza redom i stani na sredini", height: 400,
    time: "O(m + n)", space: "O(1)",
    lead: "Najmanji nepročitan broj je uvek na početku jednog od dva niza. Zato brojevi mogu da se čitaju po veličini, bez sortiranja i bez pravljenja novog niza.",
    pro: "Linearno, bez dodatne memorije, i dalje jednostavno", con: "Mora da prođe sve brojeve do sredine",
    why: [["Prednost", "Pamte se samo dva indeksa i poslednja dva pročitana broja."], ["Mana", "Broj koraka raste zajedno sa nizovima, iako se traži samo jedno mesto."]],
    frames(input) {
      const { a, b } = input, n = a.length + b.length, med = median(input), f = [];
      let i = 0, j = 0, prev = null, cur = null;
      const read = [];
      f.push({ i, j, prev, cur, read: [], hl: ["let (mut i, mut j)"], say: `<code>i</code> i <code>j</code> pokazuju na prve nepročitane brojeve. Ukupno ih je ${n}, pa je dovoljno pročitati ${(n >> 1) + 1}: srednji je na mestu ${n >> 1} u zajedničkom redu, a brojanje kreće od nule. Sve posle toga nije bitno.` });
      for (let k = 0; k <= n >> 1; k++) {
        const takeA = i < a.length && (j === b.length || a[i] <= b[j]);
        const x = a[i], y = b[j];
        prev = cur; cur = takeA ? x : y;
        read.push(takeA ? "a" + i : "b" + j);
        const why = x === undefined ? `Prvi niz je potrošen, pa se uzima iz drugog: ${y}.` : y === undefined ? `Drugi niz je potrošen, pa se uzima iz prvog: ${x}.`
          : x === y ? `Brojevi su jednaki, ${x} i ${y}. Svejedno je koji ide prvi; kod uzima iz prvog niza.` : `Porede se ${x} i ${y}. Manji je ${cur}, pa je on sledeći po veličini.`;
        f.push({ i, j, prev, cur, took: takeA ? "a" : "b", read: [...read], hl: [takeA ? "current = nums1[i]" : "current = nums2[j]"],
          say: `${why}${k === 0 ? " Nijedan drugi broj ne može da bude manji, jer su oba niza uređena, a ovo su njihovi počeci." : k === 1 ? ` Prethodni, ${prev}, se pamti u <code>previous</code>, za slučaj da je broj elemenata paran.` : ""} Pročitano: ${k + 1} od ${(n >> 1) + 1}.` });
        if (takeA) i++; else j++;
      }
      f.push({ i, j, prev, cur, read: [...read], end: true, answer: med, text: n % 2 ? `medijana = ${cur}` : mean(prev, cur), hl: [n % 2 ? "        f64::from(current)" : "(f64::from(previous)"],
        say: `${n % 2 ? `Broj elemenata je neparan, pa je medijana poslednji pročitan broj, ${cur}.` : `Broj elemenata je paran. Dva srednja broja su baš poslednja dva pročitana, ${prev} i ${cur}, i njihov prosek je ${sl(med)}.`} ${n - read.length ? `Nepročitano je ostalo: ${n - read.length}.` : ""}` });
      return f;
    },
    draw(f, input) {
      const { a, b } = input, n = a.length + b.length;
      const st = (id, i, at) => (f.end ? (f.read.slice(n % 2 ? -1 : -2).includes(id + i) ? "found" : f.read.includes(id + i) ? "dim" : "idle") : f.read.at(-1) === id + i ? "found" : f.read.includes(id + i) ? "dim" : i === at ? (f.took ? "compare" : "active") : "idle");
      const m = [counter(`pročitano: ${f.read.length} od ${(n >> 1) + 1}`), name("na", 96, "nums1"), name("nb", 206, "nums2")];
      m.push(...rowOf("a", a, 68, (i) => st("a", i, f.i), () => ""), ...rowOf("b", b, 178, (i) => st("b", i, f.j), () => ""));
      if (!f.end) m.push(mark.pointer("i", X0 + f.i * STEP + CW / 2, 118, "i", { state: "active" }), mark.pointer("j", X0 + f.j * STEP + CW / 2, 228, "j", { state: "active" }));
      const box = (key, x, v, label) => [mark.text("l" + key, x - 10, 312, label, { anchor: "end", cls: "label", size: 15 }), cell(key, x, 284, v ?? "", { state: v == null ? "ghost" : f.end && (key === "cur" || n % 2 === 0) ? "found" : key === "cur" ? "found" : "seen" })];
      m.push(...box("prev", 290, f.prev, "previous"), ...box("cur", 460, f.cur, "current"));
      return [...m, ...formula(374, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Kad su dva niza uređena, najmanji broj od svih je na početku jednog od njih. Uzmi ga, pomeri taj pokazivač, i ista tvrdnja opet važi za ostatak. Tako brojevi stižu po veličini, kao da je sve već spojeno.</p>
        <p>To je postupak spajanja iz sortiranja spajanjem (engleski: <i>merge sort</i>), uz dve izmene: rezultat se nigde ne upisuje, i staje se na pola puta.</p>`],
      ["Zašto je dovoljno pamtiti dva broja", `
        <p>Medijana zavisi samo od sredine. Sve što je pročitano ranije sigurno je manje ili jednako, i više nikad neće zatrebati. Zato nije potreban niz:</p>
        <ul><li><code>current</code> je poslednji pročitan broj, dakle onaj na mestu <code>total / 2</code>;</li>
        <li><code>previous</code> je onaj neposredno pre njega, i potreban je samo kad ih je ukupno paran broj.</li></ul>`],
      ["Uslov za uzimanje iz prvog niza", `
        <pre>i < nums1.len() && (j == nums2.len() || nums1[i] <= nums2[j])</pre>
        <p>Redosled provera je ovde bitan. <code>&&</code> i <code>||</code> staju čim je ishod poznat. Ako je prvi niz potrošen, <code>nums1[i]</code> se uopšte ne čita. Ako je potrošen drugi, ne čita se <code>nums2[j]</code>. Kad bi poređenje stajalo prvo, program bi na kraju niza prekinuo rad.</p>
        <p>Grana <code>else</code> onda sigurno ima šta da pročita. Petlja uzima samo do sredine, pa se nikad ne dešava da su oba niza potrošena.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n).</b> Tačno <code>total / 2 + 1</code> koraka, bez obzira na vrednosti. Za najviših 2.000 brojeva to je 1.001 korak, svaki sa jednim ili dva poređenja.</p>
        <p><b>Memorija, O(1).</b> Nekoliko promenljivih, bez pomoćnog niza.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>for _ in 0..=total / 2</code>: donja crta znači da broj kruga nije potreban, a <code>..=</code> da je i gornja granica uključena.</li>
        <li>Početne nule u <code>previous</code> i <code>current</code> nikad ne stignu u rezultat. Kod parnog broja petlja ima bar dva kruga, pa su obe vrednosti do tada prepisane.</li>
        <li>Nizovi se samo čitaju. Da potpis nije zadat, bolji parametri bi bili <code>&[i32]</code>.</li></ul>`],
      ["Kada je ovo pravi izbor", `
        <p>Ako podaci ne staju u memoriju ili stižu redom, na primer iz dve uređene datoteke, do sredine se ne može skočiti. Tada je čitanje redom jedina mogućnost, i ovo rešenje radi bez izmene.</p>`],
    ],
  };

  // ---------- 3. k-ti element ----------
  const kth = {
    id: "k_ti", tab: "3. Odbacivanje", name: "Odbacivanje do k-tog", file: "kth_element", title: "Odbaci odjednom sve što je sigurno pre sredine", height: 340,
    time: "O(log(m + n))", space: "O(1)",
    lead: "Zna se koliko brojeva stoji ispred sredine. Umesto da se čitaju jedan po jedan, u svakom koraku se obično odbaci polovina onih koje još treba preskočiti.",
    pro: "Logaritamsko, i bez zamišljenih vrednosti na ivicama", con: "Pretražuje po zbiru dužina, pa ima nešto više koraka nego podela",
    why: [["Prednost", "Polazi od dva pokazivača i samo skače u većim koracima, pa je lakše za pamćenje."], ["Cena", "Treba dokazati da se odbačeni deo zaista nalazi ispred sredine."]],
    frames({ a, b }) {
      const n = a.length + b.length, med = median({ a, b }), f = [];
      let i = 0, j = 0, skip = (n - 1) >> 1, step = 0;
      const snap = (o) => f.push({ i, j, skip, ...o });
      snap({ hl: ["let mut skip = (total - 1) / 2"], text: `skip = (${n} − 1) / 2 = ${skip}`, say: `Ukupno ima ${elems(n)}. ${n % 2 ? "Srednji je jedan" : "Srednja su dva"}, a ispred ${n % 2 ? "njega" : "prvog od njih"} ih je ${skip}. ${skip ? "Kad se tih najmanjih odbaci, sredina će doći na početak. Ne zna se koji su to brojevi, ali je poznato koliko ih je." : "Ništa ne treba odbaciti, jer je sredina već na početku."}` });
      while (skip > 0) {
        const half = (skip + 1) >> 1, fa = Math.min(half, a.length - i), fb = Math.min(half, b.length - j);
        if (!fa || !fb) {
          const which = fb ? "b" : "a", k = skip;
          snap({ pa: which === "a" ? k : 0, pb: which === "b" ? k : 0, only: which, hl: [which === "a" ? "a = &a[skip..]" : "b = &b[skip..]"], text: `odbacuje se ${k}`, say: `${which === "a" ? "Drugi" : "Prvi"} niz je potrošen, pa nema šta da se poredi. Preostali niz je sortiran, i njegovih prvih ${k} su baš oni koje treba preskočiti.` });
          if (which === "a") i += k; else j += k;
          skip = 0;
        } else {
          const x = a[i + fa - 1], y = b[j + fb - 1], dropA = x <= y;
          snap({ pa: fa, pb: fb, hl: ["let half = skip.div_ceil(2)"], text: `half = ${half}`, say: `Treba odbaciti još ${skip}, pa se iz svakog niza posmatra polovina toga, zaokružena naviše: ${half}.${fa < half || fb < half ? ` U jednom nizu ih nema toliko, pa se uzima koliko ima.` : ""} Od svake grupe je dovoljno pogledati poslednji broj, jer je on u njoj najveći: ${x} i ${y}.` });
          snap({ pa: fa, pb: fb, drop: dropA ? "a" : "b", hl: ["if a[from_a - 1] <= b[from_b - 1]", dropA ? "a = &a[from_a..]" : "b = &b[from_b..]"], text: `${x} ${dropA ? "≤" : ">"} ${y}`,
            say: `${dropA ? `${x} nije veće od ${y}` : `${y} je manje od ${x}`}, pa se odbacuje grupa iz <code>${dropA ? "nums1" : "nums2"}</code>, odjednom ${dropA ? fa : fb}. ${step ? "Svi oni su sigurno pre sredine." : `Zašto sme: ispred njenog poslednjeg broja može da bude samo ostatak te grupe i deo druge grupe bez njenog poslednjeg. To je najviše ${fa + fb - 2}, a treba preskočiti ${skip}. Cela grupa je zato među najmanjih ${skip}.`} Ostaje da se odbaci ${skip - (dropA ? fa : fb)}.` });
          if (dropA) { i += fa; skip -= fa; } else { j += fb; skip -= fb; }
        }
        step++;
      }
      const take = () => { const fromA = i < a.length && (j === b.length || a[i] <= b[j]); return fromA ? { id: "a" + i, v: a[i++] } : { id: "b" + j, v: b[j++] }; };
      const at = { i, j }, one = take();
      f.push({ ...at, skip: 0, pick: [one.id], hl: ["let middle = f64::from"], ...(n % 2 ? { answer: med } : {}), text: n % 2 ? `medijana = ${one.v}` : `prvi srednji = ${one.v}`, say: `Ispred sredine više nema ničega. Najmanji preostali broj je na početku jednog od nizova: ${one.v}. ${n % 2 ? `Broj elemenata je neparan, pa je to medijana. Krugova je bilo ${step}.` : "Broj elemenata je paran, pa treba i sledeći po veličini."}` });
      if (n % 2 === 0) { const two = take(); f.push({ ...at, skip: 0, pick: [one.id, two.id], hl: ["(middle + f64::from"], answer: med, text: mean(one.v, two.v), say: `Sledeći najmanji je ${two.v}. Prosek ta dva broja je ${sl(med)}. Krugova je bilo ${step}, a dva pokazivača bi pročitala ${(n >> 1) + 1} brojeva, jedan po jedan.` }); }
      return f;
    },
    draw(f, { a, b }) {
      const st = (id, k, from, len) => f.pick?.includes(id + k) ? "found" : k < from ? "dim" : k < from + (len || 0) ? (f.drop === id || f.only === id ? "compare" : k === from + len - 1 ? "active" : "seen") : "idle";
      return [counter(f.pick ? "sredina je na početku" : `treba odbaciti još: ${f.skip}`), name("na", 96, "nums1"), name("nb", 206, "nums2"),
        ...rowOf("a", a, 68, (k) => st("a", k, f.i, f.pa)), ...rowOf("b", b, 178, (k) => st("b", k, f.j, f.pb)), ...formula(306, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Prethodno rešenje preskače brojeve ispred sredine jedan po jedan. Ovde se preskaču u grupama. Ako ih treba odbaciti <code>skip</code>, iz svakog niza se pogleda grupa od <code>skip / 2</code> prvih brojeva i uporede se samo njihovi <b>poslednji</b> članovi. Grupa sa manjim poslednjim članom se odbaci cela.</p>
        <p>Isti postupak nalazi bilo koji k-ti broj po veličini, a medijana je samo poseban slučaj. O tome više piše na stranici <a href="../../concepts/izbor-k-tog-elementa.html">Izbor k-tog elementa</a>.</p>`],
      ["Zašto se ne odbaci previše", `
        <p>Neka su grupe veličine p i q, i neka je poslednji broj prve manji ili jednak poslednjem broju druge. Koliko brojeva može da stoji ispred poslednjeg iz prve grupe? Najviše p − 1 iz njegove grupe i najviše q − 1 iz druge, jer njen poslednji nije manji od njega.</p>
        <p>To je p + q − 2. Pošto su obe grupe najviše polovina od <code>skip</code>, zaokružena naviše, p + q je najviše <code>skip + 1</code>. Cela prva grupa je zato među najmanjih <code>skip</code> brojeva, i nijedan od njih ne može da bude sredina.</p>
        <p>O drugoj grupi se ništa ne zaključuje. Ona ostaje za sledeći krug.</p>`],
      ["Kad jedan niz ostane prazan", `
        <p>Tada nema poređenja. Preostali niz je sortiran, pa se odmah preskoči tačno onoliko koliko treba. Isti red rešava i slučaj kad je niz prazan od početka. Zamišljene vrednosti <code>MIN</code> i <code>MAX</code> ovde nisu potrebne.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log(m + n)).</b> Svaki krug smanji <code>skip</code> bar za pola, osim kad je neki niz kraći od grupe. Ako se tada odbaci kraći niz, sledeći krug je poslednji, a ako se odbaci druga grupa, <code>skip</code> se opet prepolovi. Za 2.000 brojeva <code>skip</code> je na početku 999, pa je dovoljno desetak krugova.</p>
        <p><b>Memorija, O(1).</b> Nizovi se ne menjaju. Pomeraju se samo isečci, dakle početak i dužina.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>a = &a[from_a..]</code> ne briše i ne kopira ništa. <a href="../../concepts/isecak.html">Isečak</a> je pogled na deo niza, pa „odbaci prvih deset“ znači samo da pogled počinje deset mesta kasnije.</li>
        <li>Parametar <code>&mut &'a [i32]</code> je promenljiva referenca na pogled. Funkcija tako može da pomeri pogled koji pripada pozivaocu.</li>
        <li>Oznaka <code>'a</code> je <a href="../../concepts/zivotni-vek.html">životni vek</a>. Bez nje kompajler odbija red <code>let source = if from_a { a } else { b };</code>, jer ne zna da oba pogleda smeju da stanu u istu promenljivu.</li></ul>`],
      ["Kada je ovo bolji izbor od podele", `
        <p>Kad se ne traži sredina, nego k-ti element, i kad je kod potrebno napisati napamet. Logika „odbaci manju grupu“ se lakše ponovo izvede nego granice podele. U složenosti i u merenju podela je nešto bolja, jer pretražuje samo kraći niz.</p>`],
    ],
  };

  // ---------- 4. podela ----------
  const CX = W / 2 + 10, PS = 50;
  const partition = {
    id: "podela", tab: "4. Podela na pola", name: "Binarna pretraga podele", file: "partition", best: true, technique: ["Binary search"], title: "Nađi granicu između manje i veće polovine", height: 420,
    time: "O(log min(m, n))", space: "O(1)",
    lead: "Svi brojevi se dele na levu i desnu polovinu. Ako se zna koliko ih levo ide iz kraćeg niza, zna se i koliko ide iz dužeg. Traži se dakle samo jedan broj, a njega nalazi binarna pretraga.",
    pro: "Pogleda samo nekoliko elemenata, koliko god nizovi bili dugi", con: "Najteže za smišljanje: lako se pogreši za jedan",
    why: [["Prednost", "Svaki korak odbaci pola preostalih mogućnosti, i to u kraćem nizu."], ["Cena", "Mora da se razume zašto su dovoljna samo dva poređenja."]],
    frames(input) {
      const swap = input.a.length > input.b.length, [a, b] = swap ? [input.b, input.a] : [input.a, input.b];
      const total = a.length + b.length, half = Math.ceil(total / 2), med = median(input), f = [];
      const show = (x, none) => (x === undefined ? none : x);
      f.push({ raw: true, say: `Dužine su ${input.a.length} i ${input.b.length}. ${swap ? "Prvi niz je duži, pa se nizovi zamene: <code>a</code> treba da bude kraći." : "Prvi niz nije duži, pa zamena nije potrebna."} Pretražuje se po kraćem, jer ima manje mogućnosti. Osim toga, time je sigurno da duži niz uvek može da popuni ostatak leve polovine.`, hl: [swap ? "std::mem::swap" : "if a.len() > b.len()"] });
      let low = 0, high = a.length, step = 0;
      f.push({ low, high, i: null, hl: ["let half = total.div_ceil(2)"], text: `half = ${half}`, say: `Ukupno ima ${elems(total)}, pa leva polovina mora da ih ima tačno ${half}${total % 2 ? ", jedan više od desne" : ""}. Ako iz <code>a</code> dođe <code>i</code> brojeva, iz <code>b</code> mora <code>${half} − i</code>. Nepoznata je samo vrednost <code>i</code>, od 0 do ${a.length}.` });
      for (;;) {
        const i = (low + high) >> 1, j = half - i;
        const al = a[i - 1], ar = a[i], bl = b[j - 1], br = b[j];
        const base = { low, high, i, j };
        const miss = [al === undefined && "a_left", ar === undefined && "a_right", bl === undefined && "b_left", br === undefined && "b_right"].filter(Boolean);
        f.push({ ...base, hl: ["let i = (low + high) / 2", "let j = half - i"], text: `i = ${i}, j = ${half} − ${i} = ${j}`, say: `${!step ? `Kreće se od sredine opsega: <code>i = ${i}</code>.` : low === high ? `Ostala je samo jedna mogućnost, <code>i = ${i}</code>.` : `Opseg je sada od ${low} do ${high}, pa je sledeći pokušaj <code>i = ${i}</code>.`} Levo idu ${i} iz <code>a</code> i ${j} iz <code>b</code>. Svaki niz je presečen na jednom mestu, a preseci su ovde poravnati.${miss.length ? ` Sa neke strane preseka nema ničega, pa kao sused služi granična vrednost: ${miss.map((q) => `<code>${q} = i32::${q.endsWith("left") ? "MIN" : "MAX"}</code>`).join(", ")}.` : ""}` });
        const bad1 = al !== undefined && br !== undefined && al > br, bad2 = !bad1 && bl !== undefined && ar !== undefined && bl > ar;
        if (bad1) {
          f.push({ ...base, bad: "ab", hl: ["high = i - 1"], text: `${al} > ${br}`, say: `<code>a_left = ${al}</code> je u levoj polovini, a veći je od <code>b_right = ${br}</code> u desnoj. ${step ? "" : "Sve levo mora da bude manje ili jednako od svega desno, pa podela ne valja. "}Iz <code>a</code> je uzeto previše, i svako veće <code>i</code> bi bilo još gore. Ostaje opseg od ${low} do ${i - 1}.` });
          high = i - 1;
        } else if (bad2) {
          f.push({ ...base, bad: "ba", hl: ["low = i + 1"], text: `${bl} > ${ar}`, say: `<code>b_left = ${bl}</code> je u levoj polovini, a veći je od <code>a_right = ${ar}</code> u desnoj. ${step ? "" : "Sve levo mora da bude manje ili jednako od svega desno, pa podela ne valja. "}Iz <code>a</code> je uzeto premalo: ${ar} mora da pređe levo. Svako manje <code>i</code> bi bilo još gore, pa ostaje opseg od ${i + 1} do ${high}.` });
          low = i + 1;
        } else {
          f.push({ ...base, good: true, hl: ["if a_left > b_right", "else if b_left > a_right"], text: `${show(al, "MIN")} ≤ ${show(br, "MAX")}   ${show(bl, "MIN")} ≤ ${show(ar, "MAX")}`, say: "Oba poređenja su ispunjena, pa je podela ispravna. Unutar svakog niza red je već zagarantovan, zato je dovoljno proveriti samo ova dva unakrsna para. Sve levo je manje ili jednako od svega desno." });
          const lv = Math.max(al ?? -Infinity, bl ?? -Infinity), rv = Math.min(ar ?? Infinity, br ?? Infinity);
          f.push({ ...base, good: true, end: true, answer: med, pick: total % 2 ? [lv] : [lv, rv], hl: total % 2 ? ["return left;"] : ["return (left + right) / 2.0"], text: total % 2 ? `medijana = max(${show(al, "MIN")}, ${show(bl, "MIN")}) = ${lv}` : mean(lv, rv),
            say: total % 2 ? `Leva polovina ima jedan broj više, pa je medijana najveći broj u njoj. To je veći od dva suseda preseka, ${lv}. Pokušaja: ${step + 1}.` : `Srednja dva broja su najveći levo, ${lv}, i najmanji desno, ${rv}. Njihov prosek je ${sl(med)}. Pokušaja: ${step + 1}, a nizovi nisu ni spojeni ni pročitani do kraja.` });
          return f;
        }
        step++;
      }
    },
    draw(f, input) {
      const swap = input.a.length > input.b.length, [a, b] = swap ? [input.b, input.a] : [input.a, input.b], ida = swap ? "b" : "a", idb = swap ? "a" : "b";
      const YA = 92, YB = 212;
      if (f.raw) {
        // Originalan redosled, da se u sledećem kadru vidi zamena.
        return [counter("priprema"), name("na", YA + 28, "nums1"), name("nb", YB + 28, "nums2"), ...rowOf("a", input.a, YA, () => (swap ? "compare" : "active")), ...rowOf("b", input.b, YB, () => (swap ? "active" : "compare"))];
      }
      const m = [counter(f.i == null ? "priprema" : f.good ? "podela je nađena" : `low = ${f.low}, high = ${f.high}`), name("na", YA - 12, "a (kraći)"), name("nb", YB - 12, "b (duži)")];
      if (f.i == null) {
        const row = (id, d, y, s) => rowOf(id, d, y, () => s);
        return [...m, ...row(ida, a, YA, "active"), ...row(idb, b, YB, "compare"), ...formula(392, f.text)];
      }
      const xs = (k, cut) => CX + (k < cut ? -14 - (cut - k) * PS + (PS - CW) : 14 + (k - cut) * PS);
      const used = new Set();
      const pickFrom = (v) => f.pick?.includes(v) && !used.has(v) && used.add(v);
      const edge = (id, side) => {
        // Koji par se poredi: a_left sa b_right, ili b_left sa a_right.
        const pair = (id === "a") === (side === "l") ? "ab" : "ba";
        return f.bad ? (f.bad === pair ? "compare" : "seen") : f.good ? "found" : "active";
      };
      const draw = (id, key, d, y, cut) => {
        const l = cut - 1, r = cut;
        const st = (k) => {
          const side = k === l ? "l" : k === r ? "r" : null;
          if (f.end) return side && pickFrom(d[k]) ? "found" : "dim";
          return side ? edge(id, side) : "idle";
        };
        // Leva strana se obilazi od preseka, da izabrani broj bude baš sused.
        const order = [...d.keys()].sort((p, q) => Math.abs(p - cut + 0.5) - Math.abs(q - cut + 0.5));
        const state = new Map(order.map((k) => [k, st(k)]));
        d.forEach((v, k) => m.push(cell(key + k, xs(k, cut), y, v, { state: state.get(k), sub: k })));
        if (l < 0) m.push(mark.cell(id + "min", xs(-1, 0), y, CW, 44, "MIN", { size: 15, state: "ghost" }));
        if (r >= d.length) m.push(mark.cell(id + "max", xs(d.length, d.length), y, CW, 44, "MAX", { size: 15, state: "ghost" }));
      };
      m.push(mark.link("cut", CX, 62, CX, 290, { state: f.good ? "found" : "active" }));
      m.push(mark.text("lh", CX - 16, 54, `leva: ${f.i + f.j}`, { anchor: "end", cls: "label", size: 15 }), mark.text("rh", CX + 16, 54, `desna: ${a.length + b.length - f.i - f.j}`, { cls: "label", size: 15 }));
      if (!f.end) {
        const s = (p) => (f.bad === p ? "compare" : f.good ? "found" : "idle");
        const L = CX - 14 - CW / 2, R = CX + 14 + CW / 2;
        if (!f.bad || f.bad === "ab") m.push(mark.link("x1", L + 8, YA + 46, R - 8, YB - 2, { state: s("ab") }));
        if (!f.bad || f.bad === "ba") m.push(mark.link("x2", L + 8, YB - 2, R - 8, YA + 46, { state: s("ba") }));
      }
      draw("a", ida, a, YA, f.i); draw("b", idb, b, YB, f.j);
      // Mogući položaji preseka u kraćem nizu; odbačeni su prigušeni.
      const n = a.length + 1, x0 = 130;
      m.push(name("ni", 343, "mogući i"));
      for (let k = 0; k < n; k++) m.push(mark.cell("i" + k, x0 + k * 38, 322, 32, 32, k, { size: 15, state: k === f.i ? (f.good ? "found" : "active") : k < f.low || k > f.high ? "dim" : "seen" }));
      return [...m, ...formula(398, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Zamisli da su svi brojevi spojeni i presečeni na pola. U levoj polovini su manji, u desnoj veći. Pošto su nizovi uređeni, leva polovina se sastoji od <b>početka</b> jednog i <b>početka</b> drugog niza. Podela je zato potpuno opisana sa dva broja: koliko elemenata dolazi iz prvog niza i koliko iz drugog.</p>
        <p>Ti brojevi nisu nezavisni. Njihov zbir mora da bude veličina leve polovine. Kad se izabere <code>i</code>, sledi <code>j = half − i</code>, i ostaje samo jedna nepoznata.</p>`],
      ["Kada je podela ispravna", `
        <p>Uslov je da nijedan broj levo ne bude veći od nekog broja desno. Dovoljno je gledati ivice preseka: najveći levi i najmanji desni u svakom nizu. Unutar istog niza je red već zagarantovan, pa ostaju dva unakrsna poređenja:</p>
        <pre>a_left <= b_right
b_left <= a_right</pre>
        <p>Ako su oba ispunjena, sve levo je manje ili jednako od svega desno, i granica je nađena. Pogledana su samo četiri broja.</p>`],
      ["Zašto sme binarna pretraga", `
        <p>Recimo da je <code>a_left > b_right</code>. Iz <code>a</code> je u levu polovinu ušao prevelik broj. Ako se <code>i</code> poveća, <code>a_left</code> može samo da poraste, a <code>b_right</code> samo da opadne, jer je <code>j</code> tada manje. Problem se pogoršava, pa se sva veća <code>i</code> odbacuju.</p>
        <p>U drugom slučaju, <code>b_left > a_right</code>, isto zaključivanje odbacuje sva manja <code>i</code>. Oba slučaja ne mogu da važe istovremeno. Svaki neuspešan pokušaj zato odbacuje i polovinu preostalih mogućnosti, a ispravna podela uvek postoji, pa petlja sigurno stiže do nje.</p>`],
      ["Zašto po kraćem nizu", `
        <p>Prvi razlog je broj koraka: pretražuje se <code>0..=a.len()</code>, pa je manji niz jeftiniji. Drugi je ispravnost. Kad je <code>a</code> kraći, on ima najviše <code>half</code> elemenata. Zato <code>j = half − i</code> nikad nije negativno, a pošto je <code>j</code> najviše <code>half</code>, ne može da pređe ni dužinu niza <code>b</code>.</p>
        <p>Bez zamene bi <code>half − i</code> sa tipom <code>usize</code> moglo da prekine program.</p>`],
      ["Presek na samoj ivici", `
        <p>Ponekad cela leva polovina dolazi iz jednog niza. Tada drugi sa te strane preseka nema nijedan broj. Umesto četiri posebna slučaja, na to mesto se stavlja zamišljena vrednost: <code>i32::MIN</code> levo, a <code>i32::MAX</code> desno. Ona nikad ne kvari poređenje, jer ništa nije manje od <code>MIN</code> ni veće od <code>MAX</code>.</p>
        <p>Ni u rezultat ne može da uđe greškom. Najveći broj levo se bira između dva suseda, a bar jedan od njih je stvaran, jer leva polovina ima bar jedan element. Isto važi i desno kad je ukupan broj paran.</p>
        <p>Isti potez rešava i prazan niz: <code>i</code> je tada uvek 0, a podela se nalazi iz prvog pokušaja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log min(m, n)).</b> Kraći niz od 1.000 elemenata ima 1.001 moguću podelu, pa je dovoljno najviše 10 pokušaja. Kad je kraći niz vrlo mali, posao je gotov posle jednog ili dva pokušaja, koliko god drugi bio dug.</p>
        <p><b>Memorija, O(1).</b> Nizovi se samo zamene, a to ne kopira njihov sadržaj.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>std::mem::swap(&mut a, &mut b)</code> zameni dva niza tako što zameni njihove pokazivače, dužine i kapacitete.</li>
        <li><code>total.div_ceil(2)</code> je deljenje zaokruženo naviše. Isto što i <code>(total + 1) / 2</code>, ali se namera odmah vidi.</li>
        <li><code>loop</code> bez uslova je ovde iskren zapis: petlja se napušta samo sa <code>return</code>, kad se podela nađe. Kompajler zato ne traži povratnu vrednost iza petlje.</li>
        <li><code>high = i - 1</code> ne može da ode ispod nule. Ta grana se izvršava samo kad je <code>a_left</code> stvaran broj, dakle kad je <code>i</code> bar 1.</li></ul>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Binarna pretraga ne mora da traži vrednost u nizu. Može da traži <b>odgovor</b>, ako se za svaki pokušaj zna u kom smeru treba ići. Isto tako se rešavaju zadaci 69, 875 i 1011.</p>
        <p>Drugi obrazac je stražar: zamišljena vrednost na ivici, zbog koje ivica prestaje da bude poseban slučaj.</p>`],
    ],
  };

  LC.start({
    number: 4, title: "Median of Two Sorted Arrays", difficulty: "Teško", url: "https://leetcode.com/problems/median-of-two-sorted-arrays/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: za medijanu je u praksi dovoljan select_nth_unstable ili spajanje",
      summary: "Nađi medijanu svih brojeva iz dva sortirana niza.",
      topics: ["Array"],
      techniques: ["Sorting", "Two pointers", "Quickselect", "Binary search"],
      structures: ["Vec"],
      rust: ["mem::swap", "i32::MIN and i32::MAX", "Slice", "Lifetimes"],
    },
    input: {
      fields: [{ id: "a", label: "nums1", size: 16 }, { id: "b", label: "nums2", size: 16 }],
      presets: [
        { label: "Zamena i ivica", values: { a: "2, 9, 10, 12, 15", b: "1, 6, 8" } },
        { label: "LeetCode 1", values: { a: "1, 3", b: "2" } },
        { label: "LeetCode 2", values: { a: "1, 2", b: "3, 4" } },
        { label: "Neparan zbir dužina", values: { a: "1, 3, 8, 9, 15", b: "7, 11, 18, 19, 21, 25" } },
        { label: "Granica ide ulevo", values: { a: "10, 12, 20", b: "1, 2, 3, 4, 5" } },
        { label: "Prazan niz", values: { a: "", b: "4, 7, 9, 13" } },
        { label: "Jednaki brojevi", values: { a: "2, 2, 5", b: "2, 2, 2, 5" } },
      ],
      parse(v) {
        const nums = (label, s) => {
          const d = s.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t)) throw new Error(`${label}: „${t}“ nije ceo broj.`); return +t; });
          if (d.length > 7) throw new Error(`${label}: za prikaz je dozvoljeno najviše 7 brojeva.`);
          if (d.some((x) => x < -99 || x > 999)) throw new Error(`${label}: za prikaz brojevi treba da budu između −99 i 999.`);
          if (d.some((x, i) => i && x < d[i - 1])) throw new Error(`${label}: niz mora da bude sortiran rastuće.`);
          return d;
        };
        const a = nums("nums1", v.a), b = nums("nums2", v.b);
        if (!a.length && !b.length) throw new Error("Bar jedan niz mora da ima bar jedan broj.");
        return { a, b };
      },
      random(rnd) {
        const range = 3 + Math.floor(rnd() * 30), shift = Math.floor(rnd() * 20) - 10;
        const nums = (min) => Array.from({ length: min + Math.floor(rnd() * (8 - min)) }, () => Math.floor(rnd() * range) + shift).sort((p, q) => p - q);
        const a = nums(0), b = nums(a.length ? 0 : 1);
        return { a, b };
      },
      /** Nezavisno od scena: medijana je jedini izbor za koji je levo i desno isti broj elemenata. */
      valid({ a, b }, [ans]) {
        const all = [...a, ...b], n = all.length;
        const kth = (k) => all.find((x) => { const less = all.filter((y) => y < x).length, same = all.filter((y) => y === x).length; return less <= k && k < less + same; });
        return ans === (kth((n - 1) >> 1) + kth(n >> 1)) / 2;
      },
    },
    // Provera u build.mjs traži da odgovor bude „istinit“, a 0 nije, pa se broj umotava u niz.
    scenes: [task, mergeSort, twoPointers, kth, partition].map((s) => ({ ...s, frames: (input) => s.frames(input).map((f) => (f.answer == null ? f : { ...f, answer: [f.answer] })) })),
    compare: {
      nLabel: "ukupan broj elemenata",
      layouts: [["equal", "nizovi iste dužine"], ["one_short", "prvi ima 1 element"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Meri se i oslobađanje ulaznih nizova, a njihovo pravljenje ne. Zadatak dozvoljava najviše 2.000 brojeva ukupno; veći ulazi su tu da se vidi kako vreme raste.",
      verdictTitle: "Izabrano: binarna pretraga podele",
      verdict(bench, num) {
        const x = (layout, n, f) => { const r = bench[layout].find((q) => q.n === n), v = r[f] / r.partition; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        return `<p>Ima najmanju složenost: zavisi samo od kraćeg niza. Traženu granicu O(log(m + n)) ispunjava i odbacivanje, ali sa više koraka. Za 1.000 brojeva u dva jednaka niza izmereno je ${x("equal", 1000, "two_pointers")} puta brže od dva pokazivača i ${x("equal", 1000, "merge_sort")} puta brže od spajanja i sortiranja. Za 10.000 brojeva su to već ${x("equal", 10000, "two_pointers")} i ${x("equal", 10000, "merge_sort")} puta.</p>
        <ul><li><b>Zašto ne spajanje i sortiranje:</b> zauzima memoriju i uređuje sve brojeve, a traži se samo sredina. Kao prva verzija i kao provera je odlično.</li>
        <li><b>Zašto ne dva pokazivača:</b> vrlo dobro rešenje, ali čita polovinu svih brojeva.</li>
        <li><b>Zašto ne odbacivanje:</b> vrlo je blizu. U merenju je za 1.000 brojeva ${x("equal", 1000, "kth_element")} puta sporije, a kad je jedan niz vrlo kratak ${x("one_short", 1000, "kth_element")} puta.</li>
        <li><b>Gde izbor nije očigledan:</b> za desetak brojeva razlika prema dva pokazivača je mala, samo ${x("equal", 10, "two_pointers")} puta. Ako su nizovi uvek kratki, jednostavniji kod je razuman izbor.</li></ul>`;
      },
      article: [
        ["Kako čitati ova četiri rešenja", `
          <p>Svako sledeće rešenje manje radi na onome što se ne traži. Prvo uredi sve brojeve. Drugo ih samo pročita po redu, i to do sredine. Treće odbacuje cele grupe, pa u svakom krugu pogleda samo dva broja. Četvrto pogleda četiri broja po pokušaju, a pokušaja ima samo onoliko koliko se puta kraći niz može prepoloviti.</p>
          <p>Uz to opada i količina memorije: prvo pravi veći niz, a ostala ne prave ništa.</p>`],
        ["Kako izgleda logaritam na grafikonu", `
          <p>Linije prva dva rešenja rastu zajedno sa brojem elemenata. Linije druga dva rastu mnogo sporije: hiljadu puta veći ulaz dodaje samo desetak pokušaja. Razlika između rešenja zato nema stalnu vrednost, nego raste sa ulazom.</p>
          <p>Te dve linije ipak nisu vodoravne, a na velikim ulazima rastu i brže nego broj pokušaja. Izmereno vreme nije samo pretraga: funkcija dobija nizove u vlasništvo, pa u merenje ulazi i njihovo oslobađanje.</p>`],
        ["Kad je jedan niz vrlo kratak", `
          <p>Izaberi raspored „prvi ima 1 element“. Binarna pretraga tada ima samo dve mogućnosti, pa završava posle najviše dva pokušaja. Dva pokazivača i dalje čitaju polovinu dužeg niza. Odbacivanje i dalje polovi ceo zbir dužina, pa mu treba više krugova. To je razlika između O(log min(m, n)), O(log(m + n)) i O(m + n).</p>`],
        ["Zašto prvo rešenje nije toliko loše", `
          <p>Metoda <code>sort</code> prepoznaje dva uređena dela i praktično ih samo spaja. Zato u stvarnosti radi manje nego što njena opšta granica O(n log n) dozvoljava. Ipak mora da premesti sve brojeve, pa ostaje najsporije.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Dva uređena niza u memoriji:</b> binarna pretraga podele.</li>
          <li><b>Traži se k-ti element, a ne sredina:</b> odbacivanje.</li>
          <li><b>Uređeni podaci koji stižu redom:</b> dva pokazivača, jer se u toku podataka ne može skočiti na sredinu.</li>
          <li><b>Nizovi nisu uređeni:</b> nijedno od ova tri ne važi. Spoji ih i upotrebi <code>select_nth_unstable</code>, koji k-ti element nalazi bez potpunog sortiranja.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dva hipa.</b> Drže manju i veću polovinu i dobri su kad brojevi stižu jedan po jedan (zadatak 295). Ovde su nizovi već uređeni, pa bi hip taj red samo ponovo pravio, u O((m + n) log(m + n)).</li>
          <li><b>Binarna pretraga po vrednosti.</b> Pogađa se sam broj, pa se prebroji koliko ih je manjih. Broj koraka tada zavisi i od raspona vrednosti, a ne samo od dužina nizova.</li></ul>`],
      ],
    },
  });
})();
