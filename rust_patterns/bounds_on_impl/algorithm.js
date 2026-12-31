// Bounds on impl, not on struct: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const BOUND = "Hash + Eq", FREE = "bez uslova", H = 350;

  const priceOf = (name) => 40 + 15 * [...name].length;
  /** Dan na kasi: za svako traženje cena i da li je već zapamćena. */
  const facts = ({ number, requests }) => {
    const asks = requests.map((name, i) => ({ name, price: priceOf(name), hit: requests.indexOf(name) < i }));
    const hits = asks.filter((a) => a.hit).length, total = asks.reduce((s, a) => s + a.price, 0);
    return { asks, hits, total, names: [...new Set(requests)], report: `kasa ${number}: iz pamćenja ${hits} od ${asks.length}` };
  };
  const answer = (input) => `${facts(input).total} din; ${facts(input).report}`;

  // ---------- zajednički crtež ----------
  /** Traženja redom; prvih `done` je obrađeno, a `on` je trenutno. */
  const strip = (input, y, done, on) => facts(input).asks.map((a, i) => box(`r${i}`, { x: 16 + i * 91, y, w: 86, h: 44 }, a.name, { size: 13, lines: [i < done ? (a.hit ? "pogodak" : "centrala") : "čeka"], state: i === on ? "active" : i >= done ? "idle" : a.hit ? "found" : "seen" })).flat();

  // ---------- 0. zadatak ----------
  const JOBS = [["nađi cenu u mapi", "heš i poređenje"], ["uvećaj brojače", "ništa"], ["napiši izveštaj", "ništa"]];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ko od ključa zaista nešto traži", height: 356,
    lead: "Kasa cenu pita centralu, pa je zapamti u mapi. Na kraju dana piše izveštaj: koliko je puta pamćenje pomoglo. Tip je opšti: na kasi je ključ naziv, a drugde može da bude šifra.",
    article: [
      ["Šta se tačno traži", `
        <p>Za spisak traženja izračunaj ukupan iznos i napiši izveštaj, recimo „kasa 2: iz pamćenja 2 od 5“. Cena zavisi samo od naziva (40 din i još 15 po slovu), da bi svaki prolaz dao isto.</p>`],
      ["Šta mapa traži od ključa", `
        <p><code>HashMap</code> smešta vrednost po hešu ključa, a kad se dva ključa nađu na istom mestu, poredi ih. Zato metode koje traže ili upisuju imaju uslov <code>K: Hash + Eq</code>. Metode koje ključ ne diraju, recimo <code>new</code> i <code>len</code>, taj uslov nemaju.</p>`],
      ["Zašto je mesto uslova važno", `
        <p>U opštem kodu se uslov ne podrazumeva. Funkcija koja u potpisu pomene tip sa uslovom mora taj uslov da ponovi, i kad joj ne treba. Gde ga jednom napišeš, odatle se širi na sve koji taj tip pominju.</p>`],
    ],
    frames(input) {
      const { asks, names } = facts(input);
      const f = [{ done: 0, say: `Traženja danas: ${code(asks.length)}, a različitih artikala: ${code(names.length)}. Desno se broji koliko je puta koji posao morao nešto da pita <b>ključ</b>.` }];
      asks.forEach((a, i) => f.push({ done: i + 1, on: i, row: 0, say: a.hit ? `${code(a.name)} je već u mapi: heš vodi do mesta, a poređenje potvrdi da je to isti ključ. Cena je ${code(a.price)}, bez pitanja centrali.` : `${code(a.name)} nije u mapi. ${i ? "" : `Da bi se to uopšte znalo, ključ mora da ume da se hešira i poredi. `}Centrala javlja ${code(a.price)}, i cena se pamti.` }));
      f.push({ done: asks.length, row: 2, report: true, say: `Izveštaj čita dva broja i broj kase. Ključ ne pominje: isto bi se napisao i da su u mapi šifre, datumi ili bilo šta drugo.` });
      f.push({ done: asks.length, end: true, report: true, answer: answer(input), say: `Uslov ${code("K: Hash + Eq")} treba jednom od tri posla. Pitanje je na kom mestu u kodu da stoji, da ga ostala dva ne bi vukla za sobom.` });
      return f;
    },
    draw(f, input) {
      const { asks, names, report } = facts(input), m = [label("l0", 16, 24, "traženja redom"), ...strip(input, 32, f.done, f.on)];
      m.push(label("h0", 20, 106, "posao"), label("h1", 296, 106, "šta traži od ključa"), label("h2", 556, 106, "koliko puta je pitao"));
      JOBS.forEach(([job, needs], i) => {
        const y = 116 + i * 48, state = f.end ? (i ? "seen" : "found") : f.row === i ? "active" : "idle";
        m.push(mark.cell(`j${i}`, 16, y, 262, 40, job, { size: 14, state }), mark.cell(`n${i}`, 292, y, 246, 40, needs, { size: 14, state }), mark.cell(`c${i}`, 552, y, 192, 40, i ? 0 : f.done, { size: 16, state }));
      });
      const known = names.filter((n) => input.requests.indexOf(n) < f.done);
      m.push(label("l1", 16, 280, known.length ? "zapamćeno u mapi" : "mapa je prazna"));
      known.forEach((n, i) => m.push(mark.cell(`k${i}`, 16 + i * 91, 288, 86, 28, `${n} ${priceOf(n)}`, { size: 11, state: f.on != null && asks[f.on].name === n ? "active" : "seen" })));
      if (f.report) m.push(mark.cell("rep", 16, 322, 728, 30, report, { size: 14, state: f.end ? "found" : "active" }));
      return m;
    },
  };

  // ---------- zajednički crtež za tri rešenja ----------
  // Levo su tipovi jedan u drugom, kako se i drže; desno impl blokovi. Uz svakoga stoji uslov iz njegovog potpisa.
  const NEST = [["report", "fn report<K, V>", 16, 30, 400, 196], ["till", "struct Till<K, V>", 28, 64, 376, 152], ["cache", "struct Cache<K, V>", 40, 98, 352, 108], ["map", "HashMap<K, V>", 52, 132, 328, 64]];
  const scenery = (blocks) => (f, input) => {
    const { names, report } = facts(input), m = [label("l0", 16, 20, "ko koga sadrži ili prima"), label("l1", 432, 20, "metode")];
    const pill = (key, x, y) => { const t = f.tags[key]; if (t) m.push(mark.cell(`t_${key}`, x, y, 104, 24, t[0], { size: 12, round: true, state: t[1] })); };
    for (const [key, title, x, y, w, h] of NEST) {
      if (!f.tags[key]) continue;
      m.push(mark.cell(key, x, y, w, h, "", { state: f.on === key ? "active" : "idle" }), mark.text(`${key}_t`, x + 10, y + 22, title, { size: 13 }));
      pill(key, x + w - 110, y + 5);
    }
    blocks.forEach(([key, title, methods], i) => {
      if (!f.tags[key]) return;
      const y = 30 + i * 50;
      m.push(mark.cell(key, 432, y, 312, 46, "", { state: f.on === key ? "active" : "idle" }), mark.text(`${key}_t`, 442, y + 19, title, { size: 13 }), mark.text(`${key}_m`, 442, y + 37, methods, { size: 12 }));
      pill(key, 634, y + 11);
    });
    const known = names.filter((n) => input.requests.indexOf(n) < f.done);
    if (known.length) m.push(mark.text("keys", 62, 182, `ključeva u mapi: ${known.length}`, { size: 12 }));
    m.push(label("l2", 16, 248, "traženja redom"), ...strip(input, 256, f.done, f.done && !f.end ? f.done - 1 : -1));
    const [text, state] = f.end ? [report, "found"] : f.note;
    m.push(mark.cell("note", 16, 310, 728, 32, text, { size: 13, state }));
    return m;
  };
  /** Prođe dan na kasi: prvo traženje posebno, ostala odjednom, pa kraj sa prebrojanim uslovima. */
  const day = (f, input, tags, last, say) => {
    const { asks, hits } = facts(input), [first] = asks, n = asks.length;
    const hl = ["match self.entries.entry(key) {"];
    f.push({ tags, done: 1, on: "map", note: [`${first.name}: heš i poređenje, pa pitanje centrali`, "active"], hl, say: `Kasa radi. Prvo traženje, ${code(first.name)}, prolazi kroz ${code("price")} i ${code("get_or_ask")}, i tek ovde mapa pita ključ za heš. Cena je ${code(first.price)}.` });
    if (n > 1) f.push({ tags, done: n, on: "map", note: [`obrađeno: ${n}, iz pamćenja: ${hits}`, "active"], hl, say: `Ostala traženja idu istim putem. Od ${code(n)} ukupno, iz mape je odgovoreno ${code(hits)}.` });
    f.push({ tags: last, done: n, end: true, answer: answer(input), hl: ['format!("kasa {}: iz pamćenja {hits} od {asked}", till.number)'], say });
    return f;
  };
  const T = (state) => [BOUND, state], F = [FREE, "seen"];

  // ---------- 1. uslov na strukturi ----------
  const onStruct = {
    id: "struktura", tab: "1. Na strukturi", name: "Uslov na strukturi", file: "on_struct", title: "Uslov ide za tipom, kud god on krene", height: H,
    lead: "Mapa unutra traži <code>Hash + Eq</code>, pa deluje uredno da to piše već na strukturi. Odatle mora da se prepiše u svaki potpis koji strukturu pominje.",
    pro: "Pogrešan ključ se odbije već u tipu polja, pre prve metode", con: "Pet potpisa nosi uslov, a koriste ga dva; svaki novi opšti tip ili funkcija ga dobija takođe",
    article: [
      ["Zašto se ovako počinje", `
        <p>Rečenica „pamćenje radi samo sa ključem koji može da se hešira“ je tačna, i prirodno je napisati je na vrhu. U mnogim jezicima bi to bilo i jedino mesto gde treba da stoji. U Rustu uslov sa strukture nije podatak koji se dalje podrazumeva, nego <b>obaveza</b>: ko god napiše <code>Cache&lt;K, V&gt;</code>, mora da dokaže da <code>K</code> ispunjava uslov.</p>`],
      ["Šta kaže prevodilac", `
        <p>Kad se uslov izostavi iz <code>struct Till&lt;K, V&gt;</code>:</p>
        <pre><code>error[E0277]: the trait bound \`K: Hash\` is not satisfied
   |     cache: Cache&lt;K, V&gt;,
   |            ^^^^^^^^^^^ the trait \`Hash\` is not implemented for \`K\`
note: required by a bound in \`Cache\`
help: consider restricting type parameter \`K\` with trait \`Hash\`</code></pre>
        <p>Ista poruka stigne još jednom za <code>Eq</code>. Savet je ispravan za taj red, i zato se uslov tako lako razmnoži: svaki put se prepiše tamo gde poruka pokaže, a niko ne pita da li je potreban na početku.</p>`],
      ["Ko od njih ključ stvarno koristi", `
        <p>Od pet mesta dva su blokovi u kojima ključ zaista stigne do mape. Dve strukture ga samo drže, a <code>report</code> ga i ne vidi. Čitalac potpisa <code>report&lt;K: Hash + Eq, V&gt;</code> to ne zna: potpis mu kaže da se ključevi negde heširaju.</p>`],
      ["Uslov na strukturi ništa ne štedi", `
        <p>Ni metode ne postaju kraće: <code>impl</code> blok mora da ponovi isti uslov. Napisati ga na strukturi znači napisati ga <b>još</b> jednom, a ne jednom umesto više puta.</p>`],
    ],
    frames(input) {
      const f = [], t = { map: F }, step = (key, state, note, hl, say) => { t[key] = T(state); f.push({ tags: { ...t }, done: 0, on: key, note, hl, say }); };
      step("cache", "active", ["HashMap je bez uslova, a Cache ga dodaje", "active"], ["pub struct Cache<K: Hash + Eq, V> {"], `Polje je ${code("HashMap<K, V>")}, a traženje u mapi hoće ${code("Hash + Eq")}. Uslov je zato napisan na strukturi. Sama ${code("HashMap")} ga na svojoj strukturi nema.`);
      step("ic", "active", ["impl mora da ponovi ono što piše na strukturi", "active"], ["impl<K: Hash + Eq, V> Cache<K, V> {"], `Blok sa metodama pominje ${code("Cache<K, V>")}, pa ponavlja uslov. Traženju on i treba, a ${code("empty")} i ${code("counts")} su samo u istom bloku.`);
      step("till", "compare", ["bez uslova: E0277, the trait bound `K: Hash` is not satisfied", "compare"], ["pub struct Till<K: Hash + Eq, V> {"], `Kasa samo <b>drži</b> pamćenje u polju. I to je dovoljno: bez uslova se struktura ne prevodi.`);
      step("it", "active", ["treći i četvrti put isti red", "active"], ["impl<K: Hash + Eq, V> Till<K, V> {"], `Metode kase, opet isto. ${code("price")} prosleđuje ključ mapi, pa njoj uslov ima smisla. ${code("new")} pravi praznu kasu i ključ nema ni u ruci.`);
      step("report", "compare", ["report čita dva broja, a potpis traži heš", "compare"], ["pub fn report<K: Hash + Eq, V>(till: &Till<K, V>) -> String {"], `Izveštaj čita ${code("hits")} i ${code("asked")}. Uslov stoji samo zato što potpis pominje ${code("Till<K, V>")}.`);
      return day(f, input, { ...t }, { ...t, ic: T("found"), it: T("found"), cache: T("compare") }, `Ishod je tačan. Potpisa sa uslovom ima ${code(5)}, a ključ do mape nose dva, zeleno. Ostala tri ga samo prepisuju, i to će raditi i svaki sledeći.`);
    },
    draw: scenery([["ic", "impl Cache", "empty counts get_or_ask"], ["it", "impl Till", "new price"]]),
  };

  // ---------- 2. jedan impl blok ----------
  const oneImpl = {
    id: "blok", tab: "2. Jedan impl", name: "Jedan impl sa uslovom", file: "one_impl", title: "Tip je slobodan, a metode još nisu", height: H,
    lead: "Sa struktura je uslov skinut. Metode su ostale u jednom bloku, a uslov bloka važi za svaku od njih, pa i za onu koja samo čita dva broja.",
    pro: "Strukture koje drže Cache ne nose uslov, a metode su na jednom mestu", con: "Metoda kojoj uslov ne treba ipak ga traži, pa se vrati u potpis opšte funkcije",
    article: [
      ["Šta je dobijeno", `
        <p><code>struct Till&lt;K, V&gt;</code> se sada prevodi bez uslova. Tako bi prošao i svaki drugi tip koji kasu drži u polju. Od pet mesta su ostala tri.</p>`],
      ["Gde se uslov vraća", `
        <p><code>report</code> bez uslova sada prođe proveru potpisa, ali ne i poziv:</p>
        <pre><code>error[E0599]: the method \`counts\` exists for struct \`Cache&lt;K, V&gt;\`,
              but its trait bounds were not satisfied
note: the following trait bounds were not satisfied:
      \`K: Eq\`
      \`K: Hash\`</code></pre>
        <p>Ovo je druga greška od prethodne. Tamo je smetao <b>tip</b>, a ovde <b>blok</b> u kome je metoda. Popravka u potpisu <code>report</code> uspe, ali uzrok je kod <code>counts</code>.</p>`],
      ["I pravljenje traži isto", `
        <p><code>Till::new</code> zove <code>Cache::empty</code>, a ona je u bloku sa uslovom. Zato ni <code>new</code> ne može napolje dok se <code>empty</code> ne pomeri. Uslov se čisti od dna ka vrhu: prvo <code>Cache</code>, pa <code>Till</code>.</p>`],
      ["Kada je ovo sasvim dovoljno", `
        <p>Kad se tip nigde ne koristi u opštem kodu. Ako je svuda <code>Till&lt;&amp;str, u32&gt;</code>, ključ uslov ispunjava, i niko razliku ne vidi. Drugi blok ne donosi ništa dok ga neka opšta funkcija ne zatraži, a dodaje se bez izmene kod pozivalaca.</p>`],
    ],
    frames(input) {
      const t = { map: F, cache: F, till: F }, f = [];
      f.push({ tags: { map: F, cache: F }, done: 0, on: "cache", note: ["struct Cache<K, V>: polja ključ ni za šta ne pitaju", "active"], hl: ["pub struct Cache<K, V> {"], say: `Sa strukture je uslov skinut, i ona se prevodi. Imati polje ${code("HashMap<K, V>")} nije isto što i tražiti u njemu.` });
      f.push({ tags: { ...t }, done: 0, on: "till", note: ["struct Till<K, V>: ni ovde ništa ne mora da se ponovi", "active"], hl: ["pub struct Till<K, V> {"], say: `Kasa drži pamćenje, i ni ona više ne nosi uslov.` });
      t.ic = T("active"); f.push({ tags: { ...t }, done: 0, on: "ic", note: ["jedan blok, pa uslov važi za sve tri metode", "active"], hl: ["impl<K: Hash + Eq, V> Cache<K, V> {"], say: `Metode su u jednom bloku. ${code("get_or_ask")} uslov zaista koristi, a ${code("empty")} i ${code("counts")} su ga dobile usput.` });
      t.it = T("active"); f.push({ tags: { ...t }, done: 0, on: "it", note: ["new zove Cache::empty, a empty je u bloku sa uslovom", "active"], hl: ["impl<K: Hash + Eq, V> Till<K, V> {", "let cache = Cache::empty();"], say: `Isto je i kod kase. Ovde ${code("new")} ne može ni da se izdvoji, jer zove ${code("Cache::empty")}.` });
      f.push({ tags: { ...t, report: [FREE, "compare"] }, done: 0, on: "report", note: ["E0599: method `counts` exists, but its trait bounds were not satisfied", "compare"], hl: ["let (hits, asked) = till.cache.counts();"], say: `Izveštaj se proba bez uslova. Potpis sada prolazi, ali poziv ${code("counts()")} ne: metoda postoji samo za ključeve koji se heširaju.` });
      t.report = T("compare"); f.push({ tags: { ...t }, done: 0, on: "report", note: ["uslov se vratio u potpis kome ne treba", "compare"], hl: ["pub fn report<K: Hash + Eq, V>(till: &Till<K, V>) -> String {"], say: `Prevodilac predloži uslov u potpisu, i tako se prevede. Razlog je mesto na kome ${code("counts")} stoji, a ne ono što radi.` });
      return day(f, input, { ...t }, { ...t, ic: T("found"), it: T("found") }, `Ishod je isti. Potpisa sa uslovom ima ${code(3)}: dva ga koriste, a ${code("report")} ga nosi zbog tuđeg bloka.`);
    },
    draw: scenery([["ic", "impl Cache", "empty counts get_or_ask"], ["it", "impl Till", "new price"]]),
  };

  // ---------- 3. uslov na metodama ----------
  const onMethods = {
    id: "metode", tab: "3. Gde treba", name: "Uslov samo gde se koristi", file: "on_methods", title: "Dva bloka: ono što traži ključ, i sve ostalo", height: H, best: true,
    lead: "Svaki tip ima dva <code>impl</code> bloka. U prvom su metode koje ključ ne diraju, bez uslova. U drugom je traženje, sa uslovom. Potpis tada kaže tačno ono što telo radi.",
    pro: "Izveštaj, pravljenje i strukture rade za svaki ključ; uslov nose samo dva bloka koji ga koriste", con: "Greška za pogrešan ključ stiže kasnije, tek na pozivu koji traži",
    article: [
      ["Ideja", `
        <p>Uslov je pitanje „šta ovo telo mora da ume sa <code>K</code>“. Struktura nema telo, pa nema ni odgovor. <code>counts</code> vraća dva broja, i odgovor je „ništa“. <code>get_or_ask</code> ključ predaje mapi, i odgovor je <code>Hash + Eq</code>. Kad se uslov piše tamo gde pitanje ima odgovor, nijedan potpis ne traži više nego što koristi.</p>`],
      ["Zašto se ništa ne gubi", `
        <p>Pogrešan ključ i dalje ne može do mape: <code>get_or_ask</code> za njega ne postoji. Može da se napravi prazna kasa sa ključem <code>f64</code> i da se za nju napiše izveštaj. To je beskorisno, ali nije netačno.</p>`],
      ["Uslov se i dalje prenosi, ali sa razlogom", `
        <p><code>Till::price</code> zove <code>get_or_ask</code>, pa ponavlja njen uslov. To se ne može izbeći, i ne treba: ko poziva traženje, zaista zavisi od heša. Nestalo je samo prenošenje kroz <b>držanje</b>.</p>`],
      ["Kako se deli", `
        <ul><li><b>Dva bloka</b>, kao ovde, kad više metoda ima isti uslov. Naslov bloka je onda i naslov grupe.</li>
        <li><b><code>where</code> uz jednu metodu</b>, kad je izuzetak samo ona: <code>fn sorted(&amp;self) -&gt; Vec&lt;&amp;K&gt; where K: Ord</code>, u bloku bez uslova.</li></ul>`],
      ["Zamke", `
        <ul><li><b><code>derive</code> dodaje svoje uslove.</b> <code>#[derive(Default)]</code> na <code>Cache&lt;K, V&gt;</code> traži <code>K: Default</code> i <code>V: Default</code>, iako su mapa i brojači prazni i bez toga. Zato je ovde ručno pisan <code>empty</code>. Celu priču ima <a href="../manual_clone/index.html">Manual Clone instead of derive</a>.</li>
        <li><b><code>Drop</code>.</b> Njegov <code>impl</code> ne sme da traži više od strukture. Ako pri gašenju treba nešto uraditi sa ključem, uslov mora na strukturu; vidi tab „Dublje“.</li></ul>`],
    ],
    frames(input) {
      const t = { map: F, cache: F, till: F }, f = [];
      f.push({ tags: { ...t }, done: 0, on: "cache", note: ["strukture samo kažu šta je unutra", "active"], hl: ["pub struct Cache<K, V> {", "pub struct Till<K, V> {"], say: `Obe strukture su bez uslova, kao u prethodnom rešenju. Razlika je u metodama.` });
      t.c1 = F; f.push({ tags: { ...t }, done: 0, on: "c1", note: ["empty i counts rade za svaki K", "active"], hl: ["impl<K, V> Cache<K, V> {", "pub fn counts(&self) -> (u32, u32) {"], say: `Prvi blok je bez uslova. Praznu mapu je moguće napraviti, a brojače pročitati, šta god da je ključ.` });
      t.c2 = T("active"); f.push({ tags: { ...t }, done: 0, on: "c2", note: ["get_or_ask ključ predaje mapi", "active"], hl: ["impl<K: Hash + Eq, V> Cache<K, V> {", "match self.entries.entry(key) {"], say: `Drugi blok ima uslov, a u njemu samo traženje. Ovde ${code("entry(key)")} zaista računa heš i poredi.` });
      t.t1 = F; t.t2 = T("active"); f.push({ tags: { ...t }, done: 0, on: "t2", note: ["price zove get_or_ask, pa ponavlja njen uslov", "active"], hl: ["impl<K, V> Till<K, V> {", "impl<K: Hash + Eq, V> Till<K, V> {", "self.cache.get_or_ask(key, ask)"], say: `Kasa je podeljena isto. ${code("new")} je slobodan, a ${code("price")} ponavlja uslov jer zove traženje. To je pravi razlog, a ne samo to što ima polje.` });
      t.report = F; f.push({ tags: { ...t }, done: 0, on: "report", note: ["report<K, V>: prevodi se bez uslova", "found"], hl: ["pub fn report<K, V>(till: &Till<K, V>) -> String {", "let (hits, asked) = till.cache.counts();"], say: `Izveštaj se prevodi bez uslova. Iz potpisa se sada vidi da od ključa ne koristi ništa.` });
      return day(f, input, { ...t }, { ...t, c2: T("found"), t2: T("found") }, `Ishod je isti, a potpisa sa uslovom ima ${code(2)}. Baš ta dva nose ključ do mape.`);
    },
    draw: scenery([["c1", "impl Cache", "empty counts"], ["c2", "impl Cache", "get_or_ask"], ["t1", "impl Till", "new"], ["t2", "impl Till", "price"]]),
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: uslov samo gde se koristi",
    verdict: () => `<p>Sva tri rešenja rade isto i daju isti izveštaj. Razlikuju se po tome koliko potpisa nosi <code>K: Hash + Eq</code>: 5, 3 i 2. Samo u trećem svaki od njih taj uslov i koristi.</p>
      <ul><li><b>Gde izabrano gubi:</b> kod pogrešnog ključa. <code>Cache&lt;f64, u32&gt;</code> kao polje se prevede, a greška izađe tek kod prvog traženja. Uz uslov na strukturi stoji odmah kod polja.</li>
      <li><b>Dva bloka umesto jednog.</b> Ako se tip nikad ne koristi u opštem kodu, podela ne donosi ništa. Tada je jedan <code>impl</code> pregledniji.</li>
      <li><b>Ponekad uslov mora na strukturu:</b> uz <code>Drop</code> koji ga koristi, uz polje sa pridruženim tipom, i za <code>?Sized</code>.</li>
      <li><b>Brzina nije merena.</b> Uslovi se proveravaju pri prevođenju, a telo metoda je u sva tri rešenja isto.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>na strukturi</th><th>jedan impl</th><th>gde treba</th></tr></thead><tbody>
        <tr><td>umesto <code>HashMap</code> ide <code>BTreeMap</code>, pa treba <code>K: Ord</code></td><td>5 potpisa</td><td>3 potpisa</td><td>2 potpisa</td></tr>
        <tr><td>nov opšti tip, <code>Shop&lt;K, V&gt;</code> sa spiskom kasa</td><td>uslov na strukturi i na svakom <code>impl</code></td><td>bez uslova na strukturi</td><td>bez uslova na strukturi</td></tr>
        <tr><td>opšta funkcija koja sabira <code>counts()</code> svih kasa</td><td>nosi uslov</td><td>nosi uslov</td><td>bez uslova</td></tr>
        <tr><td>opšta funkcija koja unapred traži cene</td><td>nosi uslov</td><td>nosi uslov</td><td>nosi uslov, jer traži</td></tr>
        <tr><td>pri gašenju ispisati ključ, u <code>Drop</code></td><td><code>Display</code> se dodaje na svih 5 mesta</td><td>uslov se vraća na strukturu</td><td>uslov se vraća na strukturu, i podela više ne vredi</td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <ul><li><b><a href="https://doc.rust-lang.org/std/collections/struct.HashMap.html" target="_blank" rel="noopener"><code>HashMap&lt;K, V&gt;</code></a></b> i <code>BTreeMap&lt;K, V&gt;</code> su bez uslova na strukturi. <code>new</code> i <code>len</code> rade za svaki ključ, a <code>insert</code> i <code>get</code> imaju uslov. Doktest pravi obe mape sa ključem <code>f64</code>.</li>
        <li><b><a href="https://doc.rust-lang.org/std/iter/struct.Peekable.html" target="_blank" rel="noopener"><code>Peekable&lt;I&gt;</code></a></b> ima <code>I: Iterator</code> na strukturi, jer pamti sledeći <code>I::Item</code>.</li>
        <li><b><a href="https://doc.rust-lang.org/std/io/struct.BufWriter.html" target="_blank" rel="noopener"><code>BufWriter&lt;W&gt;</code></a></b> ima <code>W: Write</code> na strukturi, jer u <code>Drop</code> upisuje ostatak.</li></ul>
        <p>Isto savetuju <a href="https://rust-lang.github.io/api-guidelines/future-proofing.html#data-structures-do-not-duplicate-derived-trait-bounds-c-struct-bounds" target="_blank" rel="noopener">Rust API Guidelines</a>, sa ta tri izuzetka: pridruženi tip, <code>?Sized</code> i <code>Drop</code>.</p>`],
      ["Kod javne biblioteke", `
        <p>Dodati uslov na postojeću strukturu je izmena koja lomi tuđi kod: svaki opšti potpis kod korisnika prestane da se prevodi. Ukloniti ga nije. Tako ih svrstava i <a href="https://doc.rust-lang.org/cargo/reference/semver.html#generic-bounds-tighten" target="_blank" rel="noopener">Cargo</a>. Ako nisi siguran, kreni bez uslova.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Bez opšteg tipa.</b> <code>Cache</code> sa ključem <code>String</code> nema ni parametar ni uslov. Dok postoji samo jedna vrsta ključa, to je najkraće.</li>
        <li><b>Trait koji skuplja uslove.</b> <code>trait Key: Hash + Eq {}</code> skrati zapis, ali broj potpisa ostaje isti. Vredi kad su uslova četiri ili pet.</li>
        <li><b><code>where</code> umesto dvotačke.</b> Isti uslov, samo ispisan ispod potpisa.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const PLACES = [
    ["entries: HashMap<K, V>", "ne treba", "mapa ga ni sama nema", "Polje koje samo stoji. Uslov ide na metode koje u mapi traže."],
    ["next: Option<I::Item>", "mora", "inače E0220", "Tip polja se zove preko trait-a. Bez <code>I: Iterator</code> prevodilac ne zna šta je <code>I::Item</code>, pa ni koliko je polje veliko."],
    ["Drop koji ispisuje ključ", "mora", "inače E0367", "Vrednost može da nestane bilo gde, pa <code>Drop</code> mora da važi za svaku. Zato ne sme da traži ništa što ne piše na strukturi."],
    ["Arc<T>, a T je dyn Fn()", "mora ?Sized", "inače E0277", "Ovo je obrnut slučaj. Svaki parametar već ima skriven uslov <code>Sized</code>, i <code>?Sized</code> ga <b>uklanja</b>. To može samo tamo gde je parametar uveden."],
  ];
  const places = {
    label: "Šta je u strukturi, i da li uslov mora na nju", height: 236,
    frames: () => PLACES.map(([, , , say], i) => ({ i, say })),
    draw({ i }) {
      const X = [16, 314, 494], W = [284, 166, 250], m = ["u strukturi je", "uslov na njoj", "zašto"].map((t, k) => label(`h${k}`, X[k] + 4, 26, t));
      PLACES.forEach((row, r) => row.slice(0, 3).forEach((v, k) => m.push(mark.cell(`p${r}_${k}`, X[k], 38 + r * 48, W[k], 40, k && r > i ? "" : v, { size: 14, state: r > i ? "idle" : r === i ? (r ? "compare" : "found") : "seen" }))));
      return m;
    },
  };
  const STEPS = ["polje tipa Cache<f64, u32>", "Cache::empty()", "cache.counts()", "get_or_ask(1.5, ...)"];
  const wrong = {
    label: "Ključ koji ne ume da se hešira: dokle se stigne", height: 262,
    frames: () => [
      { n: 0, say: "Neko za ključ uzme težinu, <code>f64</code>. Taj tip nema ni <code>Hash</code> ni <code>Eq</code>. Pitanje je na kom redu će to saznati." },
      { n: 1, say: "Uz uslov na strukturi odmah: već tip polja se ne prevodi, i poruka stoji baš kod pogrešnog izbora. Bez uslova polje prolazi." },
      { n: 3, say: "Prolaze i pravljenje i brojači, jer ključ ne diraju. Ako neko danas napiše samo ovoliko, misliće da je sve u redu." },
      { n: 4, say: "Prvo traženje ne prolazi. Do mape se ni ovde ne stigne, ali greška je daleko od polja. To je cena izabranog rešenja." },
    ],
    draw({ n }) {
      const m = [label("h0", 20, 26, "red u programu"), label("h1", 300, 26, "uslov na strukturi"), label("h2", 526, 26, "uslov na metodama")];
      STEPS.forEach((t, r) => {
        const y = 38 + r * 54, seen = r < n, bad = r === 3;
        m.push(mark.cell(`s${r}`, 16, y, 270, 44, t, { size: 14, state: r === n - 1 ? "active" : seen ? "seen" : "idle" }));
        m.push(mark.cell(`a${r}`, 296, y, 214, 44, n ? (r ? "ne stiže se dovde" : "E0277") : "", { size: 14, state: !n ? "idle" : r ? "ghost" : "compare" }));
        m.push(mark.cell(`b${r}`, 522, y, 222, 44, seen ? (bad ? "E0599" : "prevodi se") : "", { size: 14, state: !seen ? "idle" : bad ? "compare" : "seen" }));
      });
      return m;
    },
  };

  LC.start({
    title: "Bounds on impl, not on struct", group: "Traits and dispatch", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Uslov na strukturi mora da se ponovi u svakom potpisu koji je pominje; na metodama stoji samo gde se koristi.",
    input: {
      fields: [{ id: "number", label: "kasa broj", size: 4 }, { id: "requests", label: "traži cene", size: 40 }],
      presets: [
        { label: "Hleb tri puta", values: { number: "2", requests: "hleb mleko hleb so hleb" } },
        { label: "Sve različito", values: { number: "1", requests: "hleb mleko so ulje" } },
        { label: "Samo jedan artikal", values: { number: "5", requests: "voda voda voda voda voda voda" } },
        { label: "Jedno traženje", values: { number: "3", requests: "kafa" } },
      ],
      parse({ number, requests }) {
        if (!/^\d{1,3}$/.test(number.trim())) throw new Error("Broj kase je ceo broj od 0 do 999.");
        const list = requests.trim().split(/[\s,]+/).filter(Boolean);
        if (!list.length || list.length > 8) throw new Error("Upiši od jednog do osam traženja.");
        for (const n of list) if (!/^\p{L}{1,7}$/u.test(n)) throw new Error(`„${n}“: naziv ima od jednog do sedam slova.`);
        return { number: Number(number), requests: list };
      },
      random(rnd) {
        const names = ["hleb", "mleko", "so", "ulje", "kafa", "šećer"];
        return { number: Math.floor(rnd() * 100), requests: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => names[Math.floor(rnd() * names.length)]) };
      },
      // Napisano bez scena: pogodaka je onoliko koliko ima ponavljanja.
      valid({ number, requests }, answer) {
        const letters = [...requests.join("")].length, n = requests.length;
        return answer === `${40 * n + 15 * letters} din; kasa ${number}: iz pamćenja ${n - new Set(requests).size} od ${n}`;
      },
    },
    scenes: [task, onStruct, oneImpl, onMethods],
    compare,
    deep: {
      figures: { Struktura: places, Rešenje: wrong },
      article: [
        ["Problem", `
          <p>Uslov na strukturi izgleda kao opis: „ovakav je naš ključ“. Za prevodioca je to zahtev prema svakome ko strukturu pomene. Pošto se strukture stavljaju jedna u drugu, zahtev putuje kroz sve slojeve, i stigne do funkcija koje sa ključem nemaju ništa.</p>`],
        ["Rešenje", `
          <p>Struktura bez uslova, a uslov na bloku sa metodama koje ga koriste. Ispod je ono što se time <b>izgubi</b>: kod pogrešnog ključa greška se pomeri sa polja na prvo traženje.</p>`],
        ["Analogija", `
          <p>Vozačka dozvola se traži od onoga ko vozi auto, a ne od svakoga ko sedi u njemu, drži ključeve ili piše koliko je kilometara prešao. Uslov na strukturi je pravilo da dozvolu mora da pokaže i knjigovođa.</p>`],
        ["Struktura", `
          <p>Četiri slučaja redom: jedan u kome uslov na strukturi ne treba, i tri u kojima bez njega ne ide. Sva četiri su provereni doktestovi.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Opšti tip drži mapu, skup ili uređen niz, a deo metoda ih samo broji ili prazni.</li>
          <li>Tip se nalazi u poljima drugih opštih tipova.</li>
          <li>Tip je javan u biblioteci. Uslov se kasnije lako ukloni, a teško doda.</li>
          <li><b>Ne:</b> kad uslov mora na strukturu, zbog <code>Drop</code>-a, pridruženog tipa ili <code>?Sized</code>.</li>
          <li><b>Ne:</b> kad tip nema parametar. Tada nema ni šta da se uslovi.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>Ukloni uslov sa strukture na dnu, one koja ne sadrži nijednu tvoju opštu strukturu.</li>
          <li>Za svaku metodu pitaj šta njeno telo radi sa <code>K</code>. One koje ne rade ništa idu u <code>impl&lt;K, V&gt;</code>.</li>
          <li>Ponovi za strukturu koja prvu drži, pa dalje naviše.</li>
          <li>Uslove u opštim funkcijama briši jedan po jedan. Prevodilac sam kaže koji je potreban.</li>
          <li>Napiši test sa ključem koji ne ume ništa, recimo <code>struct Weight;</code>. Pašće čim neko uslov vrati na strukturu.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> potpis <code>report&lt;K, V&gt;</code> govori istinu, da izveštaj ključ ne koristi.</li>
          <li><b>Za:</b> prelazak na <code>BTreeMap</code> menja dva potpisa umesto pet.</li>
          <li><b>Protiv:</b> dva bloka po tipu; metodu treba staviti u pravi.</li>
          <li><b>Protiv:</b> tip sa pogrešnim ključem može da se napravi, i greška stiže tek kad se traži.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../manual_clone/index.html"><b>Manual Clone instead of derive</b></a>: tamo suvišan uslov doda <code>derive</code>, a ovde ga pišemo sami.</li>
          <li><a href="../blanket_impl/index.html"><b>Blanket implementation</b></a>: uslov na <code>impl</code> bloku kao alat, da trait dobiju svi koji ga ispunjavaju.</li>
          <li><a href="../associated_types/index.html"><b>Associated types</b></a>: šta je <code>I::Item</code>, zbog koga uslov ponekad mora na strukturu.</li>
          <li><a href="../closure_bounds/index.html"><b>Least demanding closure bound</b></a>: isto pitanje, koliko najmanje tražiti, za zatvorenja.</li>
          <li><a href="../sealed_trait/index.html"><b>Sealed trait</b></a>: kad skup dozvoljenih tipova treba zaista ograničiti.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/reference/trait-bounds.html" target="_blank" rel="noopener">Trait and lifetime bounds</a>, <a href="https://doc.rust-lang.org/error_codes/E0277.html" target="_blank" rel="noopener">E0277</a> i <a href="https://doc.rust-lang.org/error_codes/E0367.html" target="_blank" rel="noopener">E0367</a>.</p>`],
      ],
    },
  });
})();
