// Array of structs, struct of arrays: isti podaci u dva rasporeda. Crteže prave LC.memory i LC.byteRows iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  /** Broj i imenica koja se sa njim slaže: 1 bajt, 3 bajta, 12 bajtova. */
  const some = (n, noun = "bajt") => `${code(n)} ${noun}${/(^|[^1])1$/.test(n) ? "" : /(^|[^1])[234]$/.test(n) ? "a" : "ova"}`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FOUND = { state: "found" }, FREED = { freed: true };
  const pic = (top, rows) => ({ height: top + 34 + rows * 52, draw: (f) => [...LC.memory(f, top), ...LC.byteRows(f.bytes, top)] });
  const START = "pub fn run(n: u32)", upto = (n) => Array.from({ length: n }, (_, i) => i + 1), sum = (xs) => xs.reduce((a, b) => a + b, 0);
  const begin = (say) => ({ stack: [run()], heap: [], count: [0, 0], bytes: [], hl: [START], say });

  // ---------- po zapisima ----------
  /** Jedan zapis u traci bajtova; `o` daje stanje polja: { id, price, sold }. */
  const record = (i, id, o = {}) => ({ name: `items[${i}]`, fields: [{ t: `id: ${id}`, size: 4, ...o.id }, { t: `price: ${10 * id}`, size: 4, ...o.price }, { t: id === 1 ? "1" : "0", size: 1, ...o.sold }, { pad: 3 }] });
  const whole = (s) => ({ id: s, price: s, sold: s });
  const V = (len, n, o = {}) => v("items", `ptr, len ${len}, cap ${n}`, { to: "h", ...o });
  const block = (ids, n, o = {}) => ({ id: "h", title: `items: ${n} × 12 bajtova`, cells: ids.map((id) => `#${id}`), cap: n, ...o });
  const lit = (i, s = "active") => ({ on: { [i]: s } });
  const PUSH = "items.push(Item {", CAP = "let mut items = Vec::with_capacity(n as usize);";
  /** Zajednički početak programa sa nizom zapisa. */
  const filled = (n, say) => [begin(say),
    { stack: [run(V(0, n, ON))], heap: [block([], n)], count: [1, 0], bytes: [], hl: [CAP], say: `Jedan blok, sa mestom za zapise: ${code(n)}. Svaki zauzima 12 bajtova.` },
    { stack: [run(V(1, n, ON))], heap: [block([1], n, lit(0))], count: [1, 0], bytes: [record(0, 1, whole(ON))], hl: [PUSH], say: `Prvi zapis: ${code("id")} i ${code("price")} po četiri bajta, ${code("sold")} jedan, pa tri prazna. Bez njih bi sledeći ${code("id")} počeo na mestu 9, koje nije deljivo sa 4.` },
    { stack: [run(V(n, n, ON))], heap: [block(upto(n), n)], count: [1, 0], bytes: upto(n).map((id) => record(id - 1, id, id > 1 ? whole(ON) : {})), hl: [PUSH], say: `Ostali dolaze odmah iza. Redovi bajtova su u memoriji jedan za drugim: posle poslednjeg bajta u ${code("items[0]")} ide prvi u ${code("items[1]")}.` }];
  const records = {
    id: "zapisi", tab: "1. Niz zapisa", name: "Niz zapisa", file: "records", number: true, title: "Ceo zapis je na jednom mestu", ...pic(250, 4),
    lead: "<code>Vec&lt;Item&gt;</code> ređa cele zapise. Sve o jednom artiklu je zajedno, a cene različitih artikala su razdvojene ostalim poljima.",
    pro: "Jedan blok, i jedan zapis se čita, briše i premešta odjednom", con: "Zbir jednog polja prelazi i preko svih ostalih",
    article: [
      ["Koliko se pređe za zbir", `<p>Cena ima 4 bajta, a razmak između dve cene je 12. Od svega preko čega se pređe, trećina je potrebna. Procesor ne uzima pojedinačne bajtove, nego cele redove keša (na ovom računaru po 64 bajta), pa se i nepotrebna polja dovlače zajedno sa cenom.</p>`],
      ["Odakle prazni bajtovi", `<p>Zapis ima 9 bajtova podataka, a mora da bude deljiv sa 4. Pravilo je objašnjeno u <a href="../struct_layout/index.html">Struct layout and padding</a>. Raspored polja bez <code>repr(C)</code> nije obećan; ovaj je izmeren u testu <code>layout_on_the_picture</code>.</p>`],
      ["Ime", `<p>Ovaj raspored se u literaturi zove <i>array of structs</i>, skraćeno AoS. Drugi, po kolonama, je <i>struct of arrays</i>, SoA.</p>`],
    ],
    frames({ n }) {
      const all = upto(n), rows = (k) => all.map((id) => record(id - 1, id, id === k ? { price: ON } : id < k ? { price: FOUND } : {}));
      return [...filled(n, "Prazan okvir. Treba sabrati cene."),
        ...all.map((k) => ({ stack: [run(V(n, n), v("item", "adresa", { to: "h", off: 12 * (k - 1), borrow: true, ...ON }), v("total", sum(all.slice(0, k)) * 10, { size: 4, ...ON }))], heap: [block(all, n, lit(k - 1))], count: [1, 0], bytes: rows(k), hl: ["total += item.price;"],
          say: k === 1 ? `Prva cena je na mestu 4 prvog zapisa. Ostalih 8 bajtova zbir ne koristi.` : k === 2 ? `Do sledeće cene ima 12 bajtova: preskaču se ${code("sold")}, tri prazna bajta i sledeći ${code("id")}.` : `Opet 12 bajtova dalje. Zbir je ${code(sum(all.slice(0, k)) * 10)}.` })),
        { stack: [], heap: [block(all, n, FREED)], count: [1, 1], bytes: [], answer: String(10 * sum(all)), hl: ["pub fn run(n: u32) -> u32 {"], say: `Zbir je ${code(10 * sum(all))}. Niz ima ${some(12 * n)}, a cene u njemu ${code(4 * n)}.` },
      ];
    },
  };

  // ---------- po kolonama ----------
  const NAMES = ["id", "price", "sold"], WIDTH = { id: 4, price: 4, sold: 1 }, value = { id: (k) => k, price: (k) => 10 * k, sold: (k) => (k === 1 ? 1 : 0) };
  /** Tri Vec-a u jednoj strukturi; `ids` kaže čije vrednosti stoje u kojoj koloni. */
  const cols = (ids, n, o = {}) => NAMES.map((c) => v(`items.${c}`, `ptr, len ${ids[c].length}, cap ${n}`, { to: c, size: 24, ...o[c] }));
  const blocks = (ids, n, o = {}) => NAMES.map((c) => ({ id: c, title: `items.${c}: ${n} × ${WIDTH[c]} B`, cells: ids[c].map(value[c]), cap: n, ...o[c] }));
  const strips = (ids, o = {}) => NAMES.map((c) => ({ name: `items.${c}`, fields: ids[c].map((k, i) => ({ t: String(value[c](k)), size: WIDTH[c], ...o[c]?.[i] })) }));
  const same = (ids) => ({ id: ids, price: ids, sold: ids }), gone = (ids, n) => blocks(ids, n, { id: FREED, price: FREED, sold: FREED });
  /** Zajednički početak programa sa kolonama: tri bloka, jedan po jedan. */
  const built = (n, say) => {
    const ids = same(upto(n)), steps = [["id: (1..=n).collect(),", "Prva kolona: samo brojevi artikala, jedan do drugog."], ["price: (1..=n).map(|id| 10 * id).collect(),", "Druga kolona je poseban blok, u kome su samo cene."], ["sold: (1..=n).map(|id| id == 1).collect(),", `Treća ima po jedan bajt (1 je ${code("true")}). Praznih bajtova nema ni u jednoj: u svakoj su vrednosti iste veličine.`]];
    return [begin(say), ...steps.map(([hl, text], i) => ({ stack: [run(...cols(ids, n, { [NAMES[i]]: ON }).slice(0, i + 1))], heap: blocks(ids, n).slice(0, i + 1), count: [i + 1, 0], bytes: strips(ids, { [NAMES[i]]: upto(n).map(() => ON) }).slice(0, i + 1), hl: [hl], say: text }))];
  };
  const columns = {
    id: "kolone", tab: "2. Kolone", name: "Struktura nizova", file: "columns", number: true, title: "Sve cene su jedna do druge", ...pic(280, 3),
    lead: "Struktura drži tri <code>Vec</code>-a, po jedan za svako polje. Artikal više ne postoji kao celina u memoriji: čine ga vrednosti na istom mestu u sve tri kolone.",
    pro: "Ko sabira cene, čita samo cene; nema ni praznih bajtova", con: "Tri bloka umesto jednog, i tri mesta za svaku izmenu",
    article: [
      ["Koliko se pređe za zbir", `<p>Tačno onoliko koliko cene zauzimaju: 4 bajta po artiklu. Kolone <code>id</code> i <code>sold</code> se ne diraju, ma koliko polja zapis imao. Što je zapis širi, to je razlika veća.</p>`],
      ["Kuda su otišli prazni bajtovi", `<p>Popuna postoji zato što su u jednom zapisu polja različitih veličina. U koloni su sve iste, pa se nadovezuju bez rupa. Zato je po artiklu 9 bajtova umesto 12; test <code>nine_bytes_per_record</code>.</p>`],
      ["Kolona je običan isečak", `<p><code>&amp;items.price[..]</code> je <code>&amp;[u32]</code> i može da se preda svakoj funkciji koja prima niz brojeva. Kod niza zapisa takav pogled ne postoji; to je peti program.</p>`],
      ["Gde se ovako radi", `<p>Tamo gde se jedno polje čita za mnogo zapisa: tabele za analizu podataka, simulacije sa mnogo čestica, obrada slike po bojama.</p>`],
    ],
    frames({ n }) {
      const all = upto(n), ids = same(all), row = (k) => strips(ids, { price: all.map((id) => (id === k ? ON : id < k ? FOUND : {})) });
      return [...built(n, "Isti artikli i isti posao."),
        ...all.map((k) => ({ stack: [run(...cols(ids, n), v("price", "adresa", { to: "price", off: 4 * (k - 1), borrow: true, ...ON }), v("total", sum(all.slice(0, k)) * 10, { size: 4, ...ON }))], heap: blocks(ids, n, { price: lit(k - 1) }), count: [3, 0], bytes: row(k), hl: ["total += price;"],
          say: k === 1 ? `Prva cena je na samom početku svog bloka.` : k === 2 ? `Sledeća je odmah iza, 4 bajta dalje. Između njih nema ničega što zbiru ne treba.` : `I sledeća isto. Zbir je ${code(sum(all.slice(0, k)) * 10)}, a kolone ${code("id")} i ${code("sold")} niko nije pogledao.` })),
        { stack: [], heap: gone(ids, n), count: [3, 3], bytes: [], answer: String(10 * sum(all)), hl: ["pub fn run(n: u32) -> u32 {"], say: `Isti zbir, ${code(10 * sum(all))}. Pređeno je ${some(4 * n)}, a sve tri kolone zajedno imaju ${code(9 * n)}.` },
      ];
    },
  };

  // ---------- brisanje jednog zapisa ----------
  const take = {
    id: "ceo-zapis", tab: "3. Ceo zapis", name: "Brisanje iz niza zapisa", file: "take_record", title: "Jedan poziv odnese sva polja", ...pic(250, 4),
    lead: "Prvi artikal treba izbaciti. <code>swap_remove(0)</code> ga vrati celog, a na njegovo mesto premesti poslednji zapis.",
    pro: "Polja jednog zapisa ne mogu da se razdvoje", con: "Premeštaju se i polja koja se nikad ne čitaju",
    article: [
      ["Zašto swap_remove", `<p>Zato što premešta samo jedan zapis, bez obzira na dužinu niza. Cena je što se redosled promeni. Vidi <a href="../../concepts/swap-remove.html">swap_remove</a>.</p>`],
      ["Kad je ovo pravi raspored", `<p>Kad se zapis obrađuje ceo: pronađi artikal, prikaži ga, izmeni, pošalji dalje. Sve što treba je u 12 susednih bajtova, a kod kolona bi za to trebalo tri skoka.</p>`],
    ],
    frames({ n }) {
      const all = upto(n), left = [n, ...all.slice(1, -1)], G = (o) => v("gone", "id 1, price 10, sold", { size: 12, ...o }), rest = (o) => left.map((id, i) => record(i, id, i === 0 ? o : {}));
      return [...filled(n, `Prvi artikal je prodat (${code("sold")} je ${code("true")}), pa se izbacuje. Ostali nisu prodati.`),
        { stack: [run(V(n - 1, n, ON), G(ON))], heap: [block(left, n, lit(0))], count: [1, 0], bytes: rest(whole(ON)), hl: ["let gone = items.swap_remove(0);"], say: `${code("#1")} je sa svim poljima prešao na stack, a na mesto 0 je došao poslednji, ${code(`#${n}`)}. Premešteno je 12 bajtova, odjednom.` },
        { stack: [run(V(n - 1, n), G(), v("now", "adresa", { to: "h", borrow: true, ...ON }))], heap: [block(left, n, lit(0, "found"))], count: [1, 0], bytes: rest(whole(FOUND)), hl: ["let now = &items[0];"], say: `Na mestu 0 su broj, cena i oznaka <b>istog</b> artikla: ${code(n)}, ${code(10 * n)} i ${code("false")}.` },
        { stack: [], heap: [block(left, n, FREED)], count: [1, 1], bytes: [], answer: `1: ${n} ${10 * n} false`, hl: ["format!("], say: `Izašao je artikal 1, a prvi je sada ${code(n)}, neprodat. Tako i treba.` },
      ];
    },
  };

  const forgotten = {
    id: "zaboravljeno", tab: "4. Zaboravljena kolona", name: "Brisanje iz kolona", file: "forgotten", title: "Dve kolone kažu jedno, treća drugo", ...pic(280, 3),
    lead: "Isti posao, a podaci su u tri niza. Brisanje mora da se napiše tri puta. Ovde je jednom zaboravljeno, i program ipak radi do kraja.",
    pro: "Ispravno napisano, brisanje je isto tako kratko: po jedna vrednost u svakoj koloni", con: "Ništa u tipovima ne kaže da kolone idu zajedno",
    article: [
      ["Zašto nema greške", `<p>Za Rust su to tri nezavisna niza. Mesto 0 postoji u sva tri, pa nema ni panike. Razlika u dužini bi se primetila tek na poslednjem mestu, a <code>zip</code> je potpuno sakrije: stane kod najkraće kolone. Test: <code>zip_hides_the_extra_value</code>.</p>`],
      ["Kako se popravlja", `<p>Kolone neka budu privatne, a <code>push</code> i <code>swap_remove</code> po jedna metoda koja dira sve tri. Tada se zaboravljanje može desiti samo na jednom mestu, i jedan test ga hvata. Uzor je u testovima, <code>one_method_for_all_columns</code>.</p>`],
      ["Sortiranje traži još jedan niz", `<p><code>sort</code> po ceni bi uredio samo cene. Mora prvo da se izračuna redosled mesta, pa da se primeni na svaku kolonu; test <code>sorting_columns_needs_an_order</code>. Kod niza zapisa je to jedan <code>sort_by_key</code>.</p>`],
    ],
    frames({ n }) {
      const all = upto(n), left = [n, ...all.slice(1, -1)], a = { id: left, price: all, sold: all }, b = { id: left, price: left, sold: all };
      const one = v("gone", 1, { size: 4 }), first = { id: [ON], price: [ON], sold: [BAD] };
      return [...built(n, "Isti artikli, prodat je samo prvi, i on treba da izađe."),
        { stack: [run(...cols(a, n, { id: ON }), { ...one, ...ON })], heap: blocks(a, n, { id: lit(0) }), count: [3, 0], bytes: strips(a, { id: [ON] }), hl: ["let gone = items.id.swap_remove(0);"], say: `Iz prve kolone izlazi ${code(1)}, a na mesto 0 dolazi ${code(n)}. U ostale dve je još sve po starom.` },
        { stack: [run(...cols(b, n, { price: ON }), one)], heap: blocks(b, n, { price: lit(0) }), count: [3, 0], bytes: strips(b, { price: [ON] }), hl: ["items.price.swap_remove(0);"], say: `Isto i u drugoj. Dužine su sada ${code(n - 1)}, ${code(n - 1)} i ${code(n)}: jedna kolona je ostala duža.` },
        { stack: [run(...cols(b, n), one, v("id, price", `${n}, ${10 * n}`, { size: 8, ...ON }), v("sold", "true", { size: 1, ...BAD }))], heap: blocks(b, n, { id: lit(0), price: lit(0), sold: lit(0, "compare") }), count: [3, 0], bytes: strips(b, first), hl: ["let (id, price) = (items.id[0], items.price[0]);", "let sold = items.sold[0];"], say: `Mesto 0 u sve tri kolone. Broj i cena pripadaju artiklu ${code(n)}, a oznaka <b>artiklu 1</b>, koga više nema.` },
        { stack: [], heap: gone(b, n), count: [3, 3], bytes: [], answer: `1: ${n} ${10 * n} true`, hl: ["format!("], say: `Artikal ${code(n)} je proglašen prodatim, iako nije. Kod niza zapisa brisanje ne može da napravi ovakav artikal.` },
      ];
    },
  };

  // ---------- greška ----------
  const ERR = "E0609: niz zapisa nema polje price";
  const wrong = {
    id: "greska", tab: "5. E0609", name: "Samo cene iz zapisa", file: "one_column", fails: "E0609", title: "Od niza zapisa nema pogleda na jednu kolonu", ...pic(280, 4),
    lead: "Funkcija <code>total</code> prima <code>&amp;[u32]</code>. Cene postoje, ali nisu jedna do druge, pa od njih ne može da se napravi isečak.",
    pro: "Ne može da se dobije isečak koji umesto cena čita sve redom", con: "Za funkciju koja prima isečak cene moraju da se prepišu",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0609]: no field \`price\` on type \`[Item]\`</code>. Polje ima svaki zapis, a ne niz.</p>`],
      ["Zašto isečak ne može da preskače", `<p><code>&amp;[u32]</code> je adresa i dužina. U njemu nema mesta za podatak „sledeći je 12 bajtova dalje“, pa svako ko ga dobije čita susedna 4 bajta.</p>`],
      ["Kako se popravlja", `<ul><li>Neka <code>total</code> prima iterator: <code>items.iter().map(|x| x.price)</code>. Ništa se ne prepisuje.</li><li>Ako je potreban baš isečak, prepiši cene u nov <code>Vec&lt;u32&gt;</code>.</li><li>Ako se to radi stalno, podaci traže kolone.</li></ul>`],
    ],
    frames({ n }) {
      const all = upto(n), field = ["id", "price", "sold"], hit = (i) => Object.fromEntries(field.flatMap((name, j) => (3 * i + j < n ? [[name, BAD]] : []))), HL = ["total(&items[..].price)"];
      return [...filled(n, "Artikli su u nizu zapisa, a funkcija hoće samo cene."),
        { stack: [run(V(n, n))], heap: [block(all, n)], count: [1, 0], bytes: all.map((id) => record(id - 1, id, { price: ON })), error: ERR, hl: HL, say: `Prevodilac staje ovde. Tražene su označene cene, a između svake dve ima još 8 bajtova.` },
        { stack: [run(V(n, n)), { name: "total", vars: [v("prices", `ptr, len ${n}`, { to: "h", bad: true, ...BAD })] }], heap: [block(all, n)], count: [1, 0], bytes: all.map((id) => record(id - 1, id, hit(id - 1))), error: ERR, answer: "ne prevodi se: E0609", hl: ["fn total(prices: &[u32]) -> u32 {"], say: `Isečak dužine ${code(n)} bi obuhvatio prvih ${some(4 * n)} zaredom: ${n > 2 ? `${code("id")}, ${code("price")}, pa ${code("sold")} sa praznim bajtovima` : `${code("id")} i ${code("price")} prvog zapisa`}${n > 3 ? `, i ${code("id")} drugog zapisa` : ""}. Cena je među njima samo jedna.` },
      ];
    },
  };

  LC.start({
    title: "Array of structs, struct of arrays", group: "Layout", home: "memory/index.html", strict: true,
    summary: "Isti zapisi kao jedan Vec i kao Vec po polju: šta je u memoriji jedno do drugog, koliko bajtova se pređe za zbir i ko čuva zapis na okupu.",
    main: { param: "n", arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "broj artikala", size: 4 }],
      presets: [{ label: "Tri", values: { n: "3" } }, { label: "Dva", values: { n: "2" } }, { label: "Četiri", values: { n: "4" } }],
      parse({ n }) {
        if (!/^\s*[2-4]\s*$/.test(n)) throw new Error("Za prikaz: od 2 do 4 artikla.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 2 + Math.floor(rnd() * 3) }),
      valid: ({ n }, answer, { id }) => answer === { zapisi: String(5 * n * (n + 1)), kolone: String(5 * n * (n + 1)), "ceo-zapis": `1: ${n} ${n}0 false`, zaboravljeno: `1: ${n} ${n}0 true`, greska: "ne prevodi se: E0609" }[id],
    },
    scenes: [records, columns, take, forgotten, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Šta se čita zajedno, neka stoji zajedno",
      verdict: () => `<table><thead><tr><th>za 1000 artikala</th><th>niz zapisa</th><th>kolone</th></tr></thead><tbody>
        <tr><td>blokova na heap-u</td><td>1</td><td>3</td></tr>
        <tr><td>bajtova na heap-u</td><td>12.000</td><td>9.000</td></tr>
        <tr><td>raspon bajtova za zbir cena</td><td>oko 12.000</td><td>4.000</td></tr>
        <tr><td>redova keša od 64 bajta za zbir cena</td><td>188</td><td>63</td></tr>
        <tr><td>mesta koja se čitaju za jedan ceo artikal</td><td>1</td><td>3</td></tr>
        <tr><td>izmena pri brisanju artikla</td><td>1</td><td>3, i sve moraju da se slože</td></tr></tbody></table>
        <p>Kreni od <code>Vec&lt;Item&gt;</code>. Na kolone pređi kad se jedno ili dva polja stalno čitaju za sve zapise, zapis je širok, a merenje pokaže da je baš taj prolaz spor. Tada kolone sakrij iza metoda.</p>
        <p>Brojke su izračunate iz veličina, a ne iz vremena. Brzina nije merena.</p>`,
      article: [
        ["Odakle 188 i 63", `<p>Cene u nizu zapisa su na razmaku od 12 bajtova, pa nijedan red od 64 bajta ne može da se preskoči: 12.000 / 64, zaokruženo naviše, je 188. U koloni je 4.000 / 64, dakle 63. Računa se da niz počinje na granici reda; test <code>a_thousand_records</code>.</p>`],
        ["Srednji put", `<p>Zapis može da se podeli na dva: polja koja se čitaju stalno u jedan <code>Vec</code>, a ostala u drugi. Tada dva niza moraju da ostanu usklađena, umesto po jedan za svako polje, a najčešći prolaz ne prelazi preko polja koja mu ne trebaju.</p>`],
        ["Šta je ostavljeno po strani", `<p>Redosled polja, <code>repr(C)</code> i <code>packed</code> menjaju veličinu jednog zapisa, i o njima je <a href="../struct_layout/index.html">Struct layout and padding</a>. Ni jedan od njih ne približava cene različitih zapisa.</p>`],
        ["Povezane stranice", `<ul><li><a href="../struct_layout/index.html"><b>Struct layout and padding</b></a>: odakle tri prazna bajta.</li><li><a href="../nested_flat_vec/index.html"><b>Nested and flat Vec</b></a>: isto pitanje za tabelu brojeva.</li><li><a href="../array_vec_slice/index.html"><b>Array, Vec and boxed slice</b></a>: šta stoji u bloku, a šta na stack-u.</li><li><a href="../../rust_patterns/split_borrows/index.html"><b>Split borrows</b></a>: dve kolone iste strukture smeju da se menjaju istovremeno.</li><li><a href="../cache_lines/index.html"><b>Cache lines</b></a>: koliko vredi kad obilazak dodirne manje linija, sa merenjem.</li><li><a href="../cache_levels/index.html"><b>Cache levels</b></a>: šta se dobije kad u kešu ostanu samo polja koja petlja čita.</li><li><a href="../bit_flags/index.html"><b>Flags in one byte</b></a>: prava u jednom bajtu, koja se tek u sopstvenom nizu ne popunjavaju praznim mestom.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/reference/type-layout.html#the-rust-representation" target="_blank" rel="noopener">The Rust representation</a>, <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#method.swap_remove" target="_blank" rel="noopener">Vec::swap_remove</a> i <a href="https://doc.rust-lang.org/error_codes/E0609.html" target="_blank" rel="noopener">E0609</a>.</p>`],
      ],
    },
  });
})();
