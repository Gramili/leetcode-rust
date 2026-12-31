// Cache lines: stanja memorije čitanje po čitanje, i ispod njih traka po keš linijama (LC.lifeline, red sa `parts`).
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const ON = { state: "active" }, FREED = { freed: true };
  const upto = (n) => Array.from({ length: n }, (_, i) => i + 1), add = (xs) => xs.reduce((a, b) => a + b, 0);
  const W = 4, ROOM = 2, value = (r, c) => W * (r - 1) + c, START = "pub fn run(rows: usize) -> u128 {", MADE = "let table = build(rows);";
  const NOTE = "Na slici u keš staju samo dve linije, a kad je pun, izlazi ona koja najduže nije čitana.";

  /** Čitanja redom, uz stanje keša posle svakog: { r, c, hit, out, cache }. Isti model ima test `waits_on_the_picture`. */
  const simulate = (reads) => {
    let cache = [];
    return reads.map(([r, c]) => {
      const hit = cache.includes(r), out = !hit && cache.length === ROOM ? cache[0] : null;
      cache = [...cache.filter((x) => x !== r && x !== out), r];
      return { r, c, hit, out, cache };
    });
  };
  const waits = (steps) => steps.filter((s) => !s.hit).length;
  const table = (n, o = {}) => v("table", `ptr, len ${n}, cap ${n}`, { to: "h", ...o });
  const block = (n, s, o = {}) => ({ id: "h", title: `linija po 64 bajta: ${n}`, cells: upto(n).flatMap((r) => upto(W).map((c) => value(r, c))),
    on: Object.fromEntries(upto(n).flatMap((r) => upto(W).map((c) => [(r - 1) * W + c - 1, s && s.r === r && s.c === c ? "active" : s?.cache.includes(r) ? "found" : "seen"]))), ...o });

  /**
   * Scena: `reads(n)` je red čitanja, `inner` ime druge funkcije, a `vars(done, step)` njene promenljive posle tih čitanja.
   * Traka ispod crteža ima red za svaku keš liniju i kolonu za svako čitanje.
   */
  const scene = ({ mem, reads, inner, vars, hl, tell, begin, after, result, ...o }) => ({
    ...o, number: true, height: mem + LC.lifeline.height(4),
    frames({ rows: n }) {
      const steps = simulate(reads(n)), life = (at) => ({ life: { title: "po linijama", legend: "čeka: stiže iz RAM-a; keš: već je blizu; broj je redni broj čitanja", cols: steps.map((_, i) => String(i + 1)), at,
        rows: upto(n).map((r) => ({ name: `linija ${r}`, parts: steps.map((s) => (s.r !== r ? null : s.hit ? "keš" : "čeka")) })) } });
      const look = (o = {}) => v("table", `ptr, len ${n}`, { to: "h", borrow: true, ...o }), stack = (...inside) => [{ name: "run", vars: [table(n)] }, { name: inner, vars: [look(), ...inside] }];
      return [
        { stack: [{ name: "run", vars: [] }], heap: [], count: [0, 0], ...life(-1), hl: [START], say: begin(n) },
        { stack: [{ name: "run", vars: [table(n, ON)] }], heap: [block(n)], count: [1, 0], ...life(-1), hl: [MADE], say: `Tabela je jedan blok, veličine 64 · ${n} = ${code(64 * n)}. Red ima četiri broja po 16 bajtova, dakle tačno 64, i počinje na adresi deljivoj sa 64. Zato je svaki red jedna <b>keš linija</b>. ${NOTE}` },
        ...steps.map((s, i) => ({ stack: stack(...vars(steps.slice(0, i + 1), s, n)), heap: [block(n, s)], count: [1, 0], ...life(i), hl, say: tell(s, i, steps, n) })),
        { stack: stack(...vars(steps, null, n)), heap: [block(n, { cache: steps.at(-1).cache })], count: [1, 0], ...life(steps.length), hl, say: after(steps, n) },
        { stack: [], heap: [block(n, null, { on: undefined, ...FREED })], count: [1, 1], ...life(steps.length), answer: String(result(n)), hl: [START], say: `Rezultat je ${code(result(n))}. Blok se oslobađa.` },
      ];
    },
    draw: (f) => [...LC.memory(f, mem), ...LC.lifeline(f.life, mem)],
  });
  const total = (done, s, o = {}) => v("total", add(done.map((x) => value(x.r, x.c))), { size: 16, ...(s ? ON : {}), ...o });
  const byRow = (n) => upto(n).flatMap((r) => upto(W).map((c) => [r, c])), byColumn = (n) => upto(W).flatMap((c) => upto(n).map((r) => [r, c]));
  const kicked = (s) => (s.out ? ` Da bi stala, iz keša izlazi linija ${s.out}.` : "");

  const rows = scene({
    id: "po_redovima", tab: "1. Po redovima", name: "Po redovima", file: "by_rows", title: "Jedno čekanje, pa tri broja bez čekanja", mem: 280,
    lead: "Program traži jedan broj, a iz RAM-a stigne cela linija od 64 bajta. Ko čita redom, sledeće brojeve zatekne u kešu.",
    pro: "Iz svake linije koja stigne pročitaju se svi brojevi", con: "Važi samo dok je redosled petlji isti kao redosled u memoriji",
    article: [
      ["Šta je keš linija", `<p>Između procesora i RAM-a stoji keš: mala i brza memorija koja čuva kopije onoga što je nedavno čitano. Ne puni se bajt po bajt, nego komadima stalne veličine. Taj komad je keš linija. Na ovom računaru ima 64 bajta (<code>getconf LEVEL1_DCACHE_LINESIZE</code>), i linija uvek počinje na adresi deljivoj sa 64.</p><p>Drugi procesori mogu da imaju drugačiju liniju, pa broj 64 nije deo Rusta.</p>`],
      ["Šta na slici nije kao u procesoru", `<ul><li>Keš na slici prima dve linije. Najmanji pravi, L1, na ovom računaru ima 32 KiB, dakle 512 linija. Iza njega su još dva, veća i sporija.</li><li>Na slici uvek izlazi linija koja najduže nije čitana. Pravi procesor bira samo među linijama koje dele isto mesto, i to približno.</li><li>Kad se adrese čitaju redom, pravi procesor sledeće linije traži unapred, pa je i prvo čekanje često kraće nego što crtež nagoveštava.</li><li>I promenljive sa stack-a prolaze kroz keš. Ovde se ne broje.</li></ul>`],
      ["Zašto align(64)", `<p><code>u128</code> traži samo adresu deljivu sa 16. Običan <code>Vec&lt;[u128; 4]&gt;</code> bi zato smeo da počne usred linije, i svaki red bi ležao preko dve. <code>repr(align(64))</code> na redu to sprečava. Testovi: <code>a_row_is_one_line</code> i <code>an_unaligned_row_touches_two_lines</code>.</p><p>U običnom programu ovo ne treba. Kad se čita redom, linija više na početku ne menja ništa bitno.</p>`],
      ["Zašto baš u128", `<p>Samo zbog crteža: četiri broja popune liniju. Broja tipa <code>u32</code> bi u nju stalo šesnaest, i na jedno čekanje bi došlo petnaest čitanja iz keša.</p>`],
    ],
    reads: byRow, inner: "sum", hl: ["total += cell;"], vars: (done, s) => [total(done, s)], result: (n) => 2 * n * (4 * n + 1),
    begin: (n) => `Treba sabrati sve brojeve u tabeli od ${code(n)} × 4. Pitanje nije koliko ima sabiranja, nego koliko puta se čeka na RAM.`,
    tell: (s) => (s.hit ? (s.c === 2 ? `Broj ${code(value(s.r, 2))} je 16 bajtova dalje, u istoj liniji. Već je u kešu.` : s.c === 3 ? `I ${code(value(s.r, 3))} je tu.` : `${code(value(s.r, 4))} je poslednji iz ove linije. Sledeći broj počinje tačno 64 bajta posle prvog, dakle u novoj.`)
      : s.r === 1 ? `Broj ${code(1)} nije u kešu, pa procesor čeka. Iz RAM-a ne stiže 16 bajtova, nego <b>cela linija</b>: obojena su sva četiri broja.` : `Nova linija, novo čekanje.${kicked(s)}${s.out ? " To ne smeta: iz nje je sve već pročitano." : ""}`),
    after: (steps, n) => `Čitanja: ${code(steps.length)}, čekanja: ${code(waits(steps))}. Po jedno za svaku liniju, a manje od toga ne može, jer se čita cela tabela.`,
  });

  const columns = scene({
    id: "po_kolonama", tab: "2. Po kolonama", name: "Po kolonama", file: "by_columns", title: "Isti brojevi, a linija ode pre nego što zatreba", mem: 280,
    lead: "Zamenjene su samo dve petlje. Sabiranja je isto toliko i rezultat je isti, ali se iz svake linije uzme jedan broj, pa se pređe na drugu.",
    pro: "Ne smeta kad cela tabela staje u keš", con: "Kad ne staje, ista linija se dovlači iznova za svaku kolonu",
    article: [
      ["Koliko je to skoka", `<p>Od <code>row.0[col]</code> do istog mesta u sledećem redu ima 64 bajta. To je uvek druga linija. Kod šire tabele je skok još veći, a posledica ista.</p>`],
      ["Presudno je šta staje u keš", `<p>Kada se obilazak vrati na prvi red, linija tog reda je ili još u kešu ili nije. Na slici prelom nastaje između dva i tri reda; probaj oba ulaza. Isti model sa 512 linija daje 512 čekanja za tabelu od 512 redova, a 2052 za tabelu sa samo jednim redom više. Test: <code>waits_with_a_real_size</code>.</p><p>Kod pravog procesora prelaz nije tako oštar, jer keš ima tri nivoa i pravila izbacivanja su drugačija. Izmereno je u tabu „Pravila“.</p>`],
      ["Prevodilac ovo ne popravlja sam", `<p>Program preveden kao <code>release</code> i dalje čita kolonu po kolonu: razlika u merenju je tu upravo zato što petlje nisu zamenjene. Redosled obilaska je odluka onoga ko piše kod.</p>`],
      ["Gde se ovo desi neprimetno", `<p>U tabeli kojoj je prvi indeks kolona, u množenju matrica napisanom pravo iz definicije, i kad se slika obilazi po <code>x</code> pa po <code>y</code>, a u memoriji stoji red po red.</p>`],
    ],
    reads: byColumn, inner: "sum", hl: ["total += row.0[col];"], vars: (done, s) => [v("col", (s ?? done.at(-1)).c - 1, { size: 8, ...(s && s.r === 1 ? ON : {}) }), total(done, s)], result: (n) => 2 * n * (4 * n + 1),
    begin: () => `Ista tabela i isti zbir. Spoljna petlja sada ide po kolonama.`,
    tell: (s, i, steps, n) => {
      if (s.c === 1) return s.r === 1 ? `Prvi broj je isti kao malopre: čeka se, i stiže cela linija.` : `Sledeći red iste kolone je 64 bajta dalje, u drugoj liniji. Opet se čeka.${kicked(s)}${s.out ? ` Iz nje je pročitan samo jedan broj, a tri su stigla uzalud.` : ""}`;
      if (s.hit) return s.c === 2 && s.r === 1 ? `Povratak na prvi red. Tabela ima samo dve linije, i <b>obe su još u kešu</b>, pa se ne čeka. Ovako mala tabela ne pravi razliku.` : `${code(value(s.r, s.c))} je u kešu.`;
      return s.c === 2 && s.r === 1 ? `Povratak na prvi red, po broj ${code(2)}. Linija 1 je već jednom stigla, ali je u međuvremenu <b>izbačena</b>. Dovlači se ponovo.${kicked(s)}` : `${code(value(s.r, s.c))}: linija ${s.r} opet nije tu.${kicked(s)}`;
    },
    after: (steps, n) => (n === 2 ? `Čitanja: 8, čekanja: 2, isto kao po redovima. Sa tri reda u ovaj keš više ne staje sve; probaj taj ulaz.` : `Čitanja: ${code(steps.length)}, čekanja: ${code(waits(steps))}. Po redovima ih je bilo ${code(n)}. Svaka linija je dovučena četiri puta, po jednom za svaki svoj broj.`),
  });

  const first = scene({
    id: "jedna_kolona", tab: "3. Samo jedna kolona", name: "Samo jedna kolona", file: "first_column", title: "Četvrtina brojeva, a čekanja isto", mem: 280,
    lead: "Zbir samo prve kolone čita četiri puta manje brojeva. RAM to ne primećuje: svaka linija ipak mora da stigne cela.",
    pro: "Manje čitanja i sabiranja", con: "Ista količina memorije prolazi kroz keš kao za celu tabelu",
    article: [
      ["Plaća se po liniji", `<p>Iz 64 bajta koristi se 16, a ostalih 48 je dovučeno uzalud. Zato „čitam samo jedno polje“ ne znači „čitam manje memorije“. Računaj koliko linija dodiruješ, a ne koliko vrednosti.</p>`],
      ["Kako da stvarno bude manje", `<p>Vrednosti koje se čitaju zajedno treba da budu jedna do druge. Kad se jedna kolona čita stalno, dobija svoj niz, i tada je svaka linija puna korisnih brojeva. Taj raspored, i šta se njime gubi, je na stranici <a href="../struct_of_arrays/index.html">Array of structs, struct of arrays</a>.</p>`],
      ["Isto važi za skokove kroz pokazivače", `<p>Kad se prati niz adresa, svaka može da vodi u drugu liniju, pa se na svaki korak može čekati. Kod liste to još i ne može unapred da se predvidi, jer se sledeća adresa sazna tek kad stigne trenutni čvor. Kako takva lista izgleda: <a href="../box_list/index.html">Box and linked list</a>.</p>`],
    ],
    reads: (n) => upto(n).map((r) => [r, 1]), inner: "sum", hl: ["total += row.0[0];"], vars: (done, s) => [total(done, s)], result: (n) => n * (2 * n - 1),
    begin: (n) => `Od ${code(4 * n)} brojeva sada trebaju samo ${code(n)}, prvi iz svakog reda.`,
    tell: (s) => (s.r === 1 ? `Treba 16 bajtova, a stiže 64. Ostala tri broja iz linije niko neće pročitati.` : `Sledeći potreban broj je tačno u sledećoj liniji, pa se opet čeka.${kicked(s)}`),
    after: (steps, n) => `Čitanja: ${code(n)}, čekanja: ${code(n)}. Za zbir cele tabele, po redovima, čeka se isto toliko puta, a čitanja je ${code(4 * n)}.`,
  });

  const sums = (done) => upto(W).map((c) => add(done.filter((s) => s.c === c).map((s) => value(s.r, s.c))));
  const totals = scene({
    id: "zbir_kolona", tab: "4. Zbir po kolonama", name: "Zbir po kolonama", file: "column_totals", title: "Pitanje je po kolonama, a čitanje po redovima", mem: 280,
    lead: "Traži se najveći zbir kolone. To ne obavezuje program da kolone i obilazi: četiri zbira mogu da rastu uporedo.",
    pro: "Isti broj čekanja kao najbolji obilazak, bez izmene tabele", con: "Traži mesto za međuzbirove, po jedan za svaku kolonu",
    article: [
      ["U čemu je trik", `<p>Sabiranje ne mora da završi jednu kolonu pre nego što počne drugu. Umesto jednog zbira čuva se niz od četiri, i svaki broj ide u svoj. Tabela se čita redom kojim stoji.</p>`],
      ["Kada međuzbirovi postanu problem", `<p>Ovde <code>totals</code> ima 64 bajta. Za tabelu sa milion kolona bi imao milion mesta i više ne bi stao u najmanji keš. Tada se tabela obrađuje u trakama od po nekoliko stotina kolona. To ovde nije mereno.</p>`],
      ["Kada ne može ovako", `<p>Kad posao za kolonu mora da ide od početka do kraja pre sledeće, na primer kad se staje kod prvog broja koji ne valja. Tada pomaže da se tabela jednom prepiše tako da kolona postane red, ako se čita više puta.</p>`],
      ["Zašto zip", `<p><code>totals.iter_mut().zip(&amp;row.0)</code> daje parove „zbir, broj“ i nema nijednog indeksa. Zbirovi su dužine 4 i red je dužine 4, i to stoji u tipu.</p>`],
    ],
    reads: byRow, inner: "largest", hl: ["*total += cell;"], vars: (done, s) => [v("totals", `[${sums(done).join(", ")}]`, { size: 64, ...(s ? ON : {}) })], result: (n) => 2 * n * (n + 1),
    begin: () => `Koja kolona ima najveći zbir? Prvo pada na pamet da se saberu jedna po jedna, kao u drugom programu.`,
    tell: (s) => (s.hit ? `${code(value(s.r, s.c))} ide u zbir kolone ${s.c}. Broj je već u kešu.` : s.r === 1 ? `Prvi broj ide u prvi zbir. Linija stiže cela, kao i uvek.` : `Red ${s.r}: jedno čekanje, i sve četiri kolone dobijaju svoj sabirak.${kicked(s)}`),
    after: (steps, n) => `Čitanja: ${code(steps.length)}, čekanja: ${code(waits(steps))}. Odgovor je po kolonama, a cena kao po redovima. Ostaje da se nađe najveći od četiri zbira.`,
  });

  const at = (rows, n) => rows.find((r) => r.n === n);
  LC.start({
    title: "Cache lines", group: "Layout", home: "memory/index.html", strict: true,
    summary: "Procesor memoriju dovlači po 64 bajta: ista tabela pročitana po redovima i po kolonama, broj čekanja na slici i izmereno vreme.",
    main: { param: "rows", number: true, arg: ({ rows: n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "rows", label: "broj redova", size: 4 }],
      presets: [{ label: "Tri reda", values: { rows: "3" } }, { label: "Dva reda: sve staje u keš", values: { rows: "2" } }, { label: "Četiri reda", values: { rows: "4" } }],
      parse({ rows: n }) {
        if (!/^\s*[2-4]\s*$/.test(n)) throw new Error("Za prikaz: od 2 do 4 reda. Kolona je uvek 4.");
        return { rows: Number(n) };
      },
      random: (rnd) => ({ rows: 2 + Math.floor(rnd() * 3) }),
      valid: ({ rows: n }, answer, { id }) => {
        const all = upto(n).map((r) => upto(W).map((c) => 4 * r - 4 + c));
        return answer === String({ po_redovima: add(all.flat()), po_kolonama: add(all.flat()), jedna_kolona: add(all.map((r) => r[0])), zbir_kolona: Math.max(...upto(W).map((c) => add(all.map((r) => r[c - 1])))) }[id]);
      },
    },
    scenes: [rows, columns, first, totals],
    compare: {
      tab: "Pravila", nLabel: "broj redova od 64 bajta", layouts: [["redovi", "redovi od 64 bajta"]], race: [100, 10000, 1000000],
      benchNote: "Meri se samo prolaz kroz gotovu tabelu, ne i njeno pravljenje. Medijana 15 krugova od po najmanje 20 ms, <code>cargo run --release</code>, mereno dvaput. Milion redova je 64 MB. Procesor ima 32 KiB najbližeg keša po jezgru i 12 MiB zajedničkog. Nanosekunde važe za ovaj računar; bitni su odnosi.",
      verdictTitle: "Čitaj redom kojim stoji u memoriji",
      verdict(bench, num) {
        const T = bench.redovi, big = at(T, 1000000), r = (x) => num(Math.round(x * 10) / 10), ms = (x) => `${r(x / 1e6)} ms`;
        const line = (n, size) => { const x = at(T, n); return `<tr><td>${num(n)}</td><td>${size}</td><td>${r(x.by_columns / x.by_rows)} ×</td><td>${Math.round((100 * x.first_column) / x.by_rows)} %</td></tr>`; };
        return `<table><thead><tr><th>redova</th><th>tabela</th><th>po kolonama prema po redovima</th><th>samo jedna kolona prema celoj tabeli</th></tr></thead><tbody>
          ${line(100, "6,4 KB")}${line(1000, "64 KB")}${line(10000, "640 KB")}${line(100000, "6,4 MB")}${line(1000000, "64 MB")}</tbody></table>
          <ul><li><b>Mala tabela:</b> dok sve staje u najbliži keš, redosled ne menja ništa, a četvrtina brojeva traje četvrtinu vremena.</li>
          <li><b>Velika tabela:</b> za milion redova po redovima ${ms(big.by_rows)}, po kolonama ${ms(big.by_columns)}. Zbir jedne jedine kolone tada traje ${ms(big.first_column)}, skoro kao zbir cele tabele.</li>
          <li><b>Pravilo:</b> unutrašnja petlja ide po poslednjem indeksu. Ako je pitanje po kolonama, čuvaj međuzbirove i opet čitaj po redovima.</li></ul>
          <p>Isto važi za široku tabelu. Kvadratna, sa istim brojem bajtova, u jednom <code>Vec&lt;u128&gt;</code>:</p>
          <table><thead><tr><th>tabela</th><th>po kolonama prema po redovima</th></tr></thead><tbody>${T.filter((x) => x.wide_rows).map((x) => `<tr><td>${num(Math.sqrt(4 * x.n))} × ${num(Math.sqrt(4 * x.n))}</td><td>${r(x.wide_columns / x.wide_rows)} ×</td></tr>`).join("")}</tbody></table>
          <p>Najmanja od njih cela staje u najbliži keš, pa njena razlika nije od čekanja na RAM. Unutrašnja petlja je tu kratka, i za svaki broj se proverava granica reda.</p>`;
      },
      article: [
        ["Šta slika kaže, a šta merenje", `<p>Model sa slike za velike tabele predviđa četiri puta više čekanja po kolonama. Izmereno vreme prati isti smer, ali nije srazmerno broju čekanja: deo vremena je i samo sabiranje, a procesor linije na jednakom razmaku ume da traži unapred.</p>`],
        ["Kada je svejedno", `<p>Kad tabela ima nekoliko hiljada bajtova, kad se čita jednom, ili kad posao nad svakim brojem traje mnogo duže od čitanja. Tada biraj redosled koji je čitljiviji.</p>`],
        ["Šta ovde nije pokazano", `<p>Keš linija je bitna i kad dve niti pišu u različite promenljive koje su slučajno u istoj liniji. To nije isto što i redosled čitanja, i na ovoj stranici nije mereno.</p>`],
        ["Povezane stranice", `<ul><li><a href="../nested_flat_vec/index.html"><b>Nested and flat Vec</b></a>: zašto su redovi u jednom bloku jedan do drugog, a u nizu nizova ne moraju da budu.</li><li><a href="../struct_of_arrays/index.html"><b>Array of structs, struct of arrays</b></a>: kako da linija nosi samo ono što se čita.</li><li><a href="../struct_layout/index.html"><b>Struct layout and padding</b></a>: poravnanje, od koga zavisi gde red počinje.</li><li><a href="../virtual_memory/index.html"><b>Virtual memory and pages</b></a>: isto dovlačenje u komadima, samo komad ima 4096 bajtova i dodeljuje ga sistem.</li><li><a href="../../concepts/matrica.html"><b>Matrix</b></a>: tabela kao pojam.</li><li><a href="../linked_list_layout/index.html"><b>LinkedList in memory</b></a>: šta se desi sa obilaskom kad svaki član ima svoj blok.</li><li><a href="../btree_map_layout/index.html"><b>BTreeMap in memory</b></a>: više ključeva u jednom čvoru, pa manje skokova.</li><li><a href="../false_sharing/index.html"><b>False sharing</b></a>: dve niti pišu u istu liniju, svaka u svoj broj.</li><li><a href="../cache_levels/index.html"><b>Cache levels</b></a>: šta košta čekanje, prema tome da li podaci staju u L1, L2, L3 ili samo u RAM.</li><li><a href="../index_links/index.html"><b>Indices instead of pointers</b></a>: koliko čvorova stabla staje u jednu liniju, kad je veza adresa a kad broj od 4 bajta.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/reference/type-layout.html#the-alignment-modifiers" target="_blank" rel="noopener">repr(align)</a> u Rust Reference i <a href="https://doc.rust-lang.org/std/primitive.slice.html#method.chunks_exact" target="_blank" rel="noopener">chunks_exact</a>.</p>`],
      ],
    },
  });
})();
