// BTreeMap in memory: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const START = "pub fn run(n: i32) -> i32 {", NEW = "let mut map = BTreeMap::new();", FILL = "map.insert(key, key * 10);";
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const at = (stack, heap, count, hl, say, o = {}) => ({ stack, heap, count, hl: [hl].flat(), say, ...o });
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  const source = (file, t) => `<a href="https://github.com/rust-lang/rust/blob/1.91.1/library/alloc/src/collections/btree/${file}" target="_blank" rel="noopener">${t}</a>`;

  // ---------- čvorovi ----------
  // Raspored za ključeve 1..=n koji stižu uzlazno, 12 ≤ n ≤ 18: levi list 1–6, koren 7, desni list od 8. Čuva ga test.
  const keys = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const node = (id, name, bytes) => (list, { lit = [], look = "active", freed, ...o } = {}) => ({ id, title: freed ? `${name}, ${bytes}` : `${name}, ${bytes}, zauzeto ${list.length} od 11`, cells: list, cap: 11, on: Object.fromEntries(list.map((k, i) => [i, lit.includes(k) ? look : "seen"])), ...(freed ? FREED : {}), ...o });
  const left = node("l", "levi list", "104 bajta"), right = node("r", "desni list", "104 bajta"), only = node("l", "list", "104 bajta"), root = (list, o = {}) => node("k", "koren", "200 bajtova")(list, o.freed ? o : { to: ["l", "r"], ...o });
  const three = (n, { k, l, r } = {}) => [root([7], k), left(keys(1, 6), l), right(keys(8, n), r)];
  const map = (len, o = {}) => (len ? v("map", `ptr, visina ${len > 11 ? 1 : 0}, len ${len}`, { to: len > 11 ? "k" : "l", size: 24, ...o }) : v("map", "prazno, len 0", { size: 24, ...o }));

  // ---------- 1. dvanaesti ključ ----------
  const split = {
    id: "dvanaesti", tab: "1. Dvanaesti ključ", name: "Dvanaesti ključ", file: "splitting", title: "Jedanaest upisa bez alokacije, pa dve odjednom", ...pic(270),
    lead: "Mapa sa jedanaest ključeva je jedan blok na heap-u. Dvanaesti više ne staje, i od jednog bloka nastaju tri.",
    pro: "Jedna alokacija služi za više ključeva", con: "Mesta za jedanaest parova su zauzeta i kad je par samo jedan",
    article: [
      ["Šta je u jednom čvoru", `<p>Dva niza od po 11 mesta: prvo svi ključevi, pa sve vrednosti, ili obrnuto; redosled bira prevodilac. Uz njih stoje broj zauzetih i adresa roditelja. Za ${code("BTreeMap<i32, i32>")} je to 11 · 4 + 11 · 4 + 2 + 2 + 8 = 100, zaokruženo na 104 bajta. Čvor koji ima decu ima još 12 adresa, dakle 200 bajtova. Na slici su nacrtani samo ključevi.</p>`],
      ["Slobodna mesta nisu upisana", `<p>U biblioteci je tip niza ${code("[MaybeUninit<K>; 11]")}, a važi samo prvih ${code("len")} mesta. Zašto se to tako piše: <a href="../uninitialized_memory/index.html">Uninitialized memory</a>.</p>`],
      ["Kako se deli", `<p>Srednji ključ ide gore, manji od njega ostaju, veći prelaze u nov list. Zašto stablo zbog toga raste naviše i svi listovi ostaju na istoj dubini, korak po korak pokazuje <a href="../../data_structures/b_tree/index.html">B-tree</a>. Biblioteka pritom gleda i gde ide nov ključ, pa mesto podele malo pomeri: obe polovine moraju da imaju bar po pet ključeva.</p>`],
      ["Odakle brojevi", `<p>U kodu biblioteke uz Rust 1.91 stoji ${code("const B: usize = 6")} i kapacitet ${code("2 * B - 1")} (${source("node.rs", "node.rs")}). Dokumentacija broj 11 ne obećava, i sme da se promeni. Test ${code("the_twelfth_key_splits")} broji alokacije i iz adresa ključeva čita ko je sa kim u čvoru.</p>`],
    ],
    frames({ n }) {
      const L = (len, hl, say, lit, look) => at([run(map(len, len === 1 ? ON : {}))], [only(keys(1, len), { lit, look })], [1, 0], hl, say);
      const f = [
        at([run()], [], [0, 0], START, "Prazan okvir."),
        at([run(map(0, ON))], [], [0, 0], NEW, `Prazna mapa je 24 bajta na stack-u: adresa korena, visina i broj parova. Heap je prazan, jer još nema šta da se čuva.`),
        L(1, FILL, `Prvi ključ traži ceo čvor: 104 bajta, sa mestom za 11 ključeva i 11 vrednosti. Koren je ujedno i list.`, [1]),
        L(6, FILL, `Još pet upisa, i nijedna alokacija. Ključevi stoje jedan do drugog, uređeni.`, keys(2, 6)),
        L(11, FILL, `Jedanaest ključeva, a brojač i dalje pokazuje jedan. Mesta više nema.`, keys(7, 11)),
        at([run(map(12, ON))], three(12, { k: { lit: [7] }, r: { lit: keys(8, 12) } }), [3, 0], FILL, `Dvanaesti ključ. Nastao je nov list, i nov koren iznad oba. Ključ 7 je otišao gore, a desno je prešlo sve veće od njega. Dve alokacije u jednom upisu.`),
      ];
      if (n > 12) f.push(at([run(map(n))], three(n, { r: { lit: keys(13, n) } }), [3, 0], FILL, `Ostali ključevi idu u desni list, i opet bez alokacije. Levi list ostaje polupun, jer uzlazan red nikad ne donese ključ manji od 7.`));
      f.push(at([], three(n, { k: FREED, l: FREED, r: FREED }), [3, 3], "map[&n]", `Rezultat je ${code(10 * n)}. Mapa nestaje, i sa njom sva tri bloka. Da svaki ključ ima svoj čvor, blokova bi bilo ${n}.`, { answer: String(10 * n) }));
      return f;
    },
  };

  // ---------- 2. traženje ----------
  const find = {
    id: "trazenje", tab: "2. Traženje", name: "Traženje", file: "lookup", title: "Dva bloka do vrednosti, i pogled u sam čvor", ...pic(270),
    lead: "Od korena do lista se ide preko adrese, a unutar čvora se samo gleda sledeći broj u istom nizu. Prvo je skok na drugo mesto u memoriji, drugo nije.",
    pro: "Malo skokova, i kad je ključeva mnogo", con: "Vrednost je u čvoru, pa se seli kad se čvor menja",
    article: [
      ["Zašto se broje čvorovi, a ne poređenja", `<p>Sledeći ključ u istom čvoru je četiri bajta dalje, i verovatno je već stigao u keš sa prethodnim. Ključ u drugom čvoru je iza adrese koju tek treba pročitati. Šta procesor dovlači odjednom, pokazuje <a href="../cache_lines/index.html">Cache lines</a>.</p>`],
      ["Koliko skokova za milion ključeva", `<table><thead><tr><th>stablo</th><th>čvorova na putu</th></tr></thead><tbody>
        <tr><td>jedan ključ po čvoru, savršeno ravnomerno</td><td>do 20</td></tr>
        <tr><td>${code("BTreeMap")}, svi čvorovi puni</td><td>do 6</td></tr>
        <tr><td>${code("BTreeMap")}, čvorovi najređi što smeju</td><td>do 8</td></tr></tbody></table>
        <p>Računica polazi od 5 do 11 ključeva po čvoru, osim u korenu, i proverava je test ${code("levels_for_a_million")}. Izmerena vremena za stablo napravljeno od nule su na stranici <a href="../../data_structures/b_tree/index.html">B-tree</a>; na ovoj brzina nije merena.</p>`],
      ["Unutar čvora se ide redom", `<p>Dokumentacija kaže da se čvor pretražuje običnim prolazom od početka, a ne polovljenjem, i da je to dobro dok je čvor mali a poređenje jeftino. Kad je ključ ${code("String")}, svako poređenje ide i po slova na heap-u, pa skokova ima više nego na slici.</p>`],
      ["Dokle važi pogled", `<p>${code("found")} pokazuje u sam čvor. Sledeći ${code("insert")} bi mogao da pomeri vrednost ili podeli čvor, pa ga prevodilac ne dozvoljava dok se ${code("found")} još koristi. Ista greška, kod druge mape, nacrtana je na stranici <a href="../hash_map_layout/index.html">HashMap in memory</a>.</p>`],
    ],
    frames({ n }) {
      const M = map(n), C = [3, 0], GET = "let found: Option<&i32> = map.get(&9);", got = (o) => v("found", "Some(adresa)", { to: "r", borrow: true, ...o });
      return [
        at([run()], [], [0, 0], START, "Prazan okvir."),
        at([run(map(n, ON))], three(n), C, FILL, `Mapa sa ${code(n)} ključeva, napravljena kao u prvom programu: koren i dva lista.`),
        at([run(M)], three(n, { k: { lit: [7], look: "compare" } }), C, GET, `Traži se 9. Prvi blok je koren. U njemu je samo 7, a 9 je veće, pa se ide u dete desno od njega.`),
        at([run(M)], three(n, { r: { lit: [8], look: "compare" } }), C, GET, `Drugi blok. Poredi se redom od početka: 8 je manje od 9, ide se na sledeći broj u istom nizu.`),
        at([run(M, got(ON))], three(n, { r: { lit: [9], look: "found" } }), C, GET, `Nađeno. Pročitana su dva bloka, a poređenja su bila tri. ${code("found")} pokazuje na vrednost u tom čvoru, i ništa nije kopirano.`),
        at([], three(n, { k: FREED, l: FREED, r: FREED }), [3, 3], "found.copied().unwrap_or(0)", `Rezultat je ${code(90)}: broj je prepisan tek ovde. U levi list niko nije ni pogledao.`, { answer: "90" }),
      ];
    },
  };

  // ---------- 3. spajanje ----------
  const merge = {
    id: "spajanje", tab: "3. Spajanje", name: "Spajanje pri brisanju", file: "merging", title: "Od tri bloka opet jedan", ...pic(300),
    lead: "Vektor posle brisanja zadrži ceo blok. <code>BTreeMap</code> vraća memoriju usput: kad list ostane skoro prazan, spoji se sa susedom.",
    pro: "Zauzeto prati broj ključeva, bez poziva kao što je shrink_to_fit", con: "Poneko brisanje pomeri ceo čvor i dvaput oslobodi",
    article: [
      ["Pravilo", `<p>Svaki čvor osim korena ima bar 5 ključeva. Kad brisanje to pokvari, gleda se sused. Ako oba, zajedno sa ključem iznad njih, staju u 11 mesta, spajaju se u jedan. Ovde je 6 + 1 + 4 = 11, tačno koliko staje.</p>`],
      ["Kad sused ima viška", `<p>Tada se ne spaja, nego se pozajmi jedan ključ: iz suseda ide gore, a onaj odozgo silazi u prazan list. Test ${code("a_full_neighbour_lends_a_key")} to radi sa 18 ključeva: posle brisanja 1 i 2 u korenu je 8, a nijedan blok nije ni tražen ni oslobođen.</p>`],
      ["Zašto 5, a ne 0", `<p>Da list čeka da se isprazni do kraja, posle mnogo brisanja bi ostali čvorovi sa po jednim ključem, i put bi opet bio dug kao u običnom stablu. Granica na pet čuva da stablo ostane nisko.</p>`],
      ["Poređenje sa Vec i HashMap", `<p>${code("Vec::pop")} i ${code("HashMap::remove")} ne vraćaju ništa sistemu za memoriju: kapacitet ostaje dok se ne pozove ${code("shrink_to_fit")}. Kada je to baš ono što treba, piše na stranici <a href="../vec_reuse/index.html">Reusing a Vec</a>. ${code("BTreeMap")} tu mogućnost nema: ni ${code("with_capacity")} ne postoji, jer čvorovi nastaju po potrebi.</p>`],
    ],
    frames({ n }) {
      const POP = "gone += map.pop_last().map_or(0, |(_, value)| value);", g = (to, o) => v("gone", (10 * (n + to) * (n - to + 1)) / 2, o), end = (10 * (n + 12) * (n - 11)) / 2;
      const f = [
        at([run()], [], [0, 0], START, "Prazan okvir."),
        at([run(map(n, ON))], three(n), [3, 0], FILL, `Isti raspored kao u prvom programu. Ključeva je ${n}, a skidaće se dok ih ne ostane 11.`),
      ];
      if (n > 12) f.push(at([run(map(12), g(13, ON))], three(12, { r: { lit: [12] } }), [3, 0], POP, `Skinuti su svi veći od 12, uvek sa kraja desnog lista. Nijedan blok nije oslobođen: u listu ih je još pet.`));
      f.push(
        at([run(map(12), g(12, ON))], [root([7]), left(keys(1, 6)), right(keys(8, 11), { lit: keys(8, 11), look: "compare" })], [3, 0], POP, `Odlazi i 12. U desnom listu su ostala četiri ključa, manje od dozvoljenih pet. Ovo stanje traje samo unutar ${code("pop_last")}.`),
        at([run(map(11, ON), g(12))], [only(keys(1, 11), { lit: keys(7, 11) }), right([], { freed: true }), root([], { freed: true })], [3, 2], POP, `Ključ 7 je sišao iz korena, a za njim su prešla i preostala četiri. Desni list i koren su oslobođeni, i mapa je opet jedan blok.`),
        at([], [only(keys(1, 11), FREED), right([], { freed: true }), root([], { freed: true })], [3, 3], START, `Zbir skinutih vrednosti je ${code(end)}. Ostalo je bilo 11 ključeva, i samo još jedan blok da se pusti.`, { answer: String(end) }),
      );
      return f;
    },
  };

  // ---------- 4. velika vrednost ----------
  const big = {
    id: "velika", tab: "4. Velika vrednost", name: "Velika vrednost u čvoru", file: "big_values", number: true, title: "Jedan kilobajt upisan, jedanaest zauzeto", ...pic(270),
    lead: "Vrednosti stoje u čvoru, pa čvor unapred ima mesta za jedanaest njih. Kad je vrednost velika, jedan jedini par zauzme sve to.",
    pro: "Vrednost uz ključ ne traži svoj blok", con: "Prazna mesta su velika koliko i vrednost",
    article: [
      ["Račun", `<p>11 · 1024 za vrednosti, 11 · 4 za ključeve i 12 za ostalo: 11.320 bajtova u jednoj alokaciji. Sa ${code("Box")}-om je u čvoru po 8 bajtova za adresu, dakle 144 za ceo čvor, i 1024 za jednu stvarnu vrednost. Oba broja proverava test ${code("one_big_value_reserves_eleven")}.</p>`],
      ["Kada Box ne pomaže", `<p>Kad su čvorovi puni, prostora se zauzme otprilike isto, a ${code("Box")} doda alokaciju po vrednosti i još jedan skok pri čitanju. Isplati se kad je mapa mala ili retka, i kad se vrednosti često umeću u sredinu: tada se u čvoru pomeraju adrese, a ne kilobajti.</p>`],
      ["Šta je velika vrednost", `<p>${code("String")} i ${code("Vec")} nisu: u čvoru je njihovih 24 bajta, a sadržaj je već na heap-u. Velika je struktura sa mnogo polja ili niz stalne dužine u njoj.</p>`],
      ["Zauzeto nije isto što i dodirnuto", `<p>Prazna mesta biblioteka ne upisuje. Broj ispod slike je ono što je traženo od heap-a; koliko od toga zaista dobije RAM, druga je priča, i ona je na stranici <a href="../virtual_memory/index.html">Virtual memory and pages</a>.</p>`],
    ],
    frames({ n }) {
      const p = (o) => v("plain", "ptr, visina 0, len 1", { to: "p", size: 24, ...o }), b = (o) => v("boxed", "ptr, visina 0, len 1", { to: "b", size: 24, ...o });
      const cell = (id, title, o = {}) => ({ id, title, cells: [n], cap: 11, on: { 0: "active" }, ...o }), P = (o) => cell("p", "list, 11320 bajtova, zauzeto 1 od 11", o), B = (o) => cell("b", "list, 144 bajta, zauzeto 1 od 11", { to: "x", ...o }), X = (o) => ({ id: "x", title: "vrednost, 1024 bajta", text: "0, 0, 0, ... 0", ...o });
      return [
        at([run()], [], [0, 0], "pub fn run(n: i32) -> usize {", "Prazan okvir. Vrednost će u obe mape biti niz od 1024 bajta."),
        at([run(v("plain", "prazno, len 0", { size: 24, ...ON }))], [], [0, 0], "let mut plain = BTreeMap::new();", `Prva mapa čuva same nizove.`),
        at([run(p(ON))], [P()], [1, 0], "plain.insert(n, [0u8; 1024]);", `Jedan par, jedna alokacija, ali od 11.320 bajtova. Deset praznih mesta za vrednost ima po 1024 bajta, isto kao i ono zauzeto.`),
        at([run(p(), b(ON))], [P(), B(), X()], [3, 0], "boxed.insert(n, Box::new([0u8; 1024]));", `Druga mapa čuva adrese. Dva bloka umesto jednog, a zajedno 1.168 bajtova: prazno mesto je sada samo prostor za adresu.`),
        at([run(p(), b(), v("zbir", "1024 + 8", ON))], [P(), B(), X()], [3, 0], "size_of_val(&plain[&n]) + size_of_val(&boxed[&n])", `Toliko jedna vrednost zauzima u samom čvoru: ${code(1024)} naspram ${code(8)}. Pomnoženo sa 11, to je cena svakog čvora, ma koliko ključeva imao.`),
        at([], [P({ title: "list, 11320 bajtova", ...FREED }), B({ title: "list, 144 bajta", ...FREED }), X(FREED)], [3, 3], "pub fn run(n: i32) -> usize {", `Rezultat je ${code(1032)}. Sadržaj obe mape je bio isti, a zauzeće se razlikovalo skoro deset puta.`, { answer: "1032" }),
      ];
    },
  };

  // ---------- 5. E0594 ----------
  const ERR = "E0594: ključ je iza & i ne sme da se menja";
  const change = {
    id: "greska", tab: "5. E0594", name: "Izmena ključa", file: "change_key", fails: "E0594", title: "Mesto ključa zavisi od njegove vrednosti", ...pic(330),
    lead: "Prolaz kroz <code>iter_mut</code> daje vrednost za izmenu, a ključ samo za gledanje. Slika pokazuje šta bi se pokvarilo kad ne bi bilo tako.",
    pro: "Red u čvorovima ne može da se pokvari kroz običan kod", con: "Za nov ključ par mora da izađe iz mape i vrati se",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0594]: cannot assign to \`*key\`, which is behind a \`&amp;\` reference</code>, a uz ${code("map.iter_mut()")} piše <code>this iterator yields \`&amp;\` references</code>. Tip onoga što petlja dobija je ${code("(&K, &mut V)")}.</p>`],
      ["Zašto baš ključ", `<p>Traženje se oslanja na to da su ključevi uređeni, i u čvoru i između čvorova. Vrednost u tome ne učestvuje, pa sme da se menja u mestu.</p>`],
      ["Kako se ključ ipak menja", `<p>Par se izvadi i vrati pod drugim ključem: <code>if let Some(value) = map.remove(&amp;1) { map.insert(51, value); }</code>. Kad se menjaju svi, prostije je napraviti novu mapu: <code>map.into_iter().map(|(k, x)| (k + 50, x)).collect()</code>.</p>`],
      ["Rupa u pravilu", `<p>Ključ u kome je ${code("Cell")} može da se promeni i kroz ${code("&")}. Dokumentacija to zove logičkom greškom: mapa posle toga sme da vrati pogrešan odgovor, da padne ili da se zavrti, ali ne i da izazove nedefinisano ponašanje. Isto važi za poređenje koje nije dosledno; vidi <a href="../../rust_patterns/total_order/index.html">Total order for floats</a>.</p>`],
    ],
    frames({ n }) {
      const M = map(n), C = [3, 0], bad = left([51, 2, 3, 4, 5, 6], { lit: [51], look: "compare" }), broken = [root([7]), bad, right(keys(8, n))];
      return [
        at([run()], [], [0, 0], START, "Prazan okvir."),
        at([run(map(n, ON))], three(n), C, FILL, `Ista mapa kao ranije. Svi ključevi levo od 7 su manji, svi desno su veći.`),
        at([run(M, v("value", "adresa", { to: "l", borrow: true, ...ON }))], three(n, { l: { lit: [1] } }), C, "*value += 1;", `Prvi par je u levom listu. Vrednost sme da se promeni: ${code("value")} je ${code("&mut i32")}, i red ključeva od nje ne zavisi.`),
        at([run(M, v("key", "adresa", { to: "l", borrow: true, bad: true, ...BAD }))], broken, C, "*key += 50;", `Da ovo prođe, na prvom mestu bi pisalo 51, ispred 2. Prevodilac staje ovde, jer je ${code("key")} samo ${code("&i32")}.`, { error: ERR }),
        at([run(M, v("trazi se", "51", BAD))], [root([7], { lit: [7], look: "compare" }), bad, right(keys(8, n))], C, "map[&51]", `Traženje bi počelo od korena: 51 je veće od 7, pa se ide desno. Ključ je u levom listu, i ne bi bio nađen, iako je u mapi.`, { error: ERR, answer: "ne prevodi se: E0594" }),
      ];
    },
  };

  LC.start({
    title: "BTreeMap in memory", group: "Heap", home: "memory/index.html", strict: true,
    summary: "Do jedanaest ključeva u jednom bloku, podela na dvanaestom i spajanje pri brisanju; koliko se blokova pročita pri traženju, i šta radi velika vrednost.",
    main: { param: "n", number: true, arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "broj ključeva", size: 4 }],
      presets: [{ label: "Dvanaest: prvi koji ne staje", values: { n: "12" } }, { label: "Petnaest", values: { n: "15" } }, { label: "Osamnaest: desni list pun", values: { n: "18" } }],
      parse({ n }) {
        if (!/^\s*1[2-8]\s*$/.test(n)) throw new Error("Broj ključeva od 12 do 18.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 12 + Math.floor(rnd() * 7) }),
      valid({ n }, answer, { id }) {
        let gone = 0;
        for (let k = 12; k <= n; k++) gone += 10 * k;
        return answer === { dvanaesti: `${n}0`, trazenje: "90", spajanje: String(gone), velika: "1032", greska: "ne prevodi se: E0594" }[id];
      },
    },
    scenes: [split, find, merge, big, change],
    compare: {
      tab: "Pravila", verdictTitle: "Uređena mapa u komadima od pet do jedanaest ključeva",
      verdict: () => `<table><thead><tr><th></th><th>${code("BTreeMap")}</th><th>${code("HashMap")}</th><th>sortiran ${code("Vec")} parova</th></tr></thead><tbody>
        <tr><td>blokova na heap-u</td><td>po jedan na 5 do 11 ključeva</td><td>jedan</td><td>jedan</td></tr>
        <tr><td>blokova pročitanih pri traženju</td><td>visina stabla, 6 do 8 za milion</td><td>jedan</td><td>jedan, ali skokovima po njemu</td></tr>
        <tr><td>kad ponestane mesta</td><td>podeli se jedan čvor</td><td>sele se svi parovi</td><td>sele se svi parovi</td></tr>
        <tr><td>umetanje u sredinu</td><td>pomera najviše jedan čvor po nivou</td><td>nema sredine</td><td>pomera sve iza</td></tr>
        <tr><td>posle brisanja</td><td>blokovi se vraćaju</td><td>kapacitet ostaje</td><td>kapacitet ostaje</td></tr>
        <tr><td>redosled</td><td>po ključu</td><td>nikakav</td><td>po ključu</td></tr></tbody></table>
        <p>Uzmi ${code("BTreeMap")} kad treba red po ključu ili opseg (${code("range")}), a sadržaj se menja. Kad red ne treba, prvi izbor je ${code("HashMap")}. Kad se mapa napravi jednom i posle samo čita, dovoljan je sortiran ${code("Vec")}. Brzina ovde nije merena. Broj 11 je iz biblioteke uz Rust 1.91, a ne obećanje.</p>`,
      article: [
        ["Obilazak po redu", `<p>Ide se kroz ceo list, pa jedan ključ iz korena, pa sledeći list. Zato svaki čvor pamti i adresu roditelja. ${code("range(5..=9)")} radi isto, samo ne kreće od prvog lista nego od mesta gde je 5. Prolaz ne traži memoriju, i nema posebnog niza u koji se ključevi skupljaju.</p>`],
        ["Šta je sa BTreeSet", `<p>Isto stablo, sa vrednošću bez bajtova. ${code("BTreeSet<i32>")} zato u čvoru ima samo ključeve; kako prazan tip ne zauzima ništa, objašnjava <a href="../zero_sized/index.html">Zero-sized types</a>.</p>`],
        ["Kako su čvorovi pročitani", `<p>${code("BTreeMap")} spolja ne pokazuje svoje čvorove. Testovi zato uzimaju adrese ključeva: dva susedna ključa na razmaku od četiri bajta su u istom nizu, a svaki veći razmak znači nov čvor. Broj i veličinu blokova daje alokator koji broji pozive.</p>`],
        ["Šta je izostavljeno", `<p>Kako bi se stablo pravilo odjednom od već sortiranih podataka. ${code("collect")} i ${code("from")} rade tako: prvo sortiraju, pa pune čvor po čvor, a ne umeću jedan po jedan. Broj ključeva po listu je tada drugačiji nego na slici.</p>`],
        ["Povezane stranice", `<ul><li><a href="../../data_structures/b_tree/index.html"><b>B-tree</b></a>: ista ideja napravljena od nule, sa podelom korak po korak i merenjem.</li>
          <li><a href="../hash_map_layout/index.html"><b>HashMap in memory</b></a>: druga mapa, jedan veliki blok i nikakav redosled.</li>
          <li><a href="../cache_lines/index.html"><b>Cache lines</b></a>: zašto je sledeći ključ u istom čvoru blizu.</li>
          <li><a href="../uninitialized_memory/index.html"><b>Uninitialized memory</b></a>: kako čvor sme da ima mesta u kojima ništa nije upisano.</li>
          <li><a href="../binary_heap_layout/index.html"><b>BinaryHeap in memory</b></a>: stablo potpuno bez adresa, kad treba samo najveći.</li>
          <li><a href="../../concepts/btreemap.html"><b>BTreeMap</b></a>: kako se koristi, i zadaci u kojima se javlja.</li><li><a href="../index_links/index.html"><b>Indices instead of pointers</b></a>: drugi način da na jednu liniju dođe više korisnog: manji čvor.</li></ul>`],
        ["Dokumentacija", `<p>${doc("std/collections/struct.BTreeMap.html", "BTreeMap")}, ${doc("std/collections/index.html#when-should-you-use-which-collection", "When Should You Use Which Collection?")}, ${doc("error_codes/E0594.html", "E0594")}, i kod biblioteke: ${source("node.rs", "node.rs")} i ${source("map.rs", "map.rs")}.</p>`],
      ],
    },
  });
})();
