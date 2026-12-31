// Constant promotion: stanja memorije red po red, uz traku trajanja kod programa sa greškom. Crteži su iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, OK = { state: "found" };
  const START = "pub fn run(n: i32) -> i32 {", MIN = "n.min(*limit)";
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  const view = (name, to, o) => v(name, "adresa", { to, borrow: true, ...o });
  const lost = (name, to) => v(name, "adresa", { to, bad: true, ...BAD });
  const place = (value, o) => [{ id: "k", static: true, title: "bez imena, u programu", cells: [value], ...o }];
  const LIT = { on: { 0: "active" } };
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const at = (stack, hl, say, o = {}) => ({ stack, heap: [], count: [0, 0], hl: [hl].flat(), say, ...o });
  /** Program sa greškom: ispod memorije je traka trajanja, a `at` je red programa na kome smo. */
  const withLife = (o, mem, life, steps) => ({
    ...o, height: mem + LC.lifeline.height(life.rows.length),
    frames: (input) => steps(input).map(({ line, ...f }) => ({ ...f, life: { ...life, at: line } })),
    draw: (f) => [...LC.memory(f, mem), ...LC.lifeline(f.life, mem)],
  });

  // ---------- 1. &5 ----------
  const promoted = {
    id: "petica", tab: "1. &5", name: "&5", file: "promoted", title: "Pogled na broj koji nema vlasnika", ...pic(210),
    lead: "Funkcija vraća pogled na peticu napisanu u njenom telu. Petica nije argument, nije <code>static</code> i nema ime, a pogled ipak sme da izađe.",
    pro: "Ništa se ne pravi i ne oslobađa, a pogled važi do kraja programa", con: "Iz izvora se ne vidi da je nastalo stalno mesto",
    article: [
      ["Šta prevodilac uradi", `<p>Vidi da je vrednost iza ${code("&")} poznata pri prevođenju, da niko ne može da je promeni i da nema šta da se oslobodi. Tada joj odvoji mesto u samom programu, pored tekstova iz navodnika, i svuda umesto privremene vrednosti koristi to mesto. Na engleskom se to zove <i>constant promotion</i>. Program se ponaša kao da piše:</p><pre><code>static FIVE: i32 = 5;
&FIVE</code></pre>`],
      ["Šta piše u asembleru", `<p>Cela funkcija ${code("limit")} je jedna naredba i povratak: upiši adresu u registar za rezultat. Tako je i bez <code>-O</code>; na stack-u petice nema ni na trenutak. Test: <code>the_five_is_in_the_program</code>. U kom delu fajla je to mesto, na stranici je <a href="../executable_sections/index.html">What is in the executable</a>.</p>`],
      ["Svaki poziv daje istu adresu", `<p>Mesto je jedno, pa ga ne prave pozivi. Test <code>every_call_gives_the_same_place</code> poredi adrese iz dva poziva i iz druge niti. Ipak se na to ne treba oslanjati: dva različita ${code("&5")} na dva mesta u kodu mogu a ne moraju da budu isto mesto.</p>`],
      ["Gde se to već koristi, a ne primeti se", `<ul><li>${code("&[1, 2, 3]")} kao ${code("&'static [i32]")}, na primer spisak dozvoljenih vrednosti.</li>
        <li>${code("map.get(k).unwrap_or(&0)")}: nula mora negde da postoji, i to duže od ovog izraza.</li>
        <li>${code("&None")} kad je potreban pogled na „nema ničega“.</li></ul>`],
    ],
    frames({ n }) {
      const out = Math.min(n, 5);
      return [
        at([run()], START, `Petica je u programu od njegovog početka. Nema ime, i niko je nije pravio.`, { heap: place(5) }),
        at([run(), { name: "limit", vars: [] }], "let limit = limit();", `Poziv pravi okvir za ${code("limit")}. U njemu nema nijedne promenljive.`, { heap: place(5) }),
        at([run(), { name: "limit", vars: [view("rezultat", "k", ON)] }], "&5", `Ovde se očekuje privremena vrednost na stack-u, i pogled na nju. Umesto toga se uzima adresa mesta koje je u programu.`, { heap: place(5, LIT) }),
        at([run(view("limit", "k", ON)), { name: "limit", vars: [], gone: true }], "pub fn limit() -> &'static i32 {", `Okvir nestaje, a strelica i dalje vodi na nešto što postoji. Petica u tom okviru nije ni bila.`, { heap: place(5) }),
        at([run(view("limit", "k"))], MIN, `Manji od ${code(n)} i 5 je ${code(out)}.`, { heap: place(5, LIT) }),
        at([], START, `Funkcija je gotova. Mesto ostaje, za svaki sledeći poziv.`, { heap: place(5), answer: String(out) }),
      ];
    },
  };

  // ---------- 2. E0515 ----------
  const E515 = "E0515: vraća se pogled u x, a x nestaje sa funkcijom";
  const variable = withLife({
    id: "ime", tab: "2. E0515", name: "Petica sa imenom", file: "variable", fails: "E0515", title: "Ista petica, samo je dobila ime",
    lead: "Jedina razlika prema prvom programu je <code>let x = 5;</code>. Vrednost je ista i jednako je poznata unapred, a program se više ne prevodi.",
    pro: "Život promenljive ne zavisi od toga šta je u njoj", con: "Izdvajanje broja u promenljivu ume da pokvari program koji je radio",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0515]: cannot return reference to local variable \`x\`</code>, sa objašnjenjem <code>returns a reference to data owned by the current function</code>.</p>`],
      ["Zašto ne pogleda da je unutra 5", `<p>Prenosi se samo <b>izraz</b> koji stoji iza ${code("&")}. U ${code("&5")} je to broj, a u ${code("&x")} promenljiva, koja je mesto u okviru funkcije. Prevodilac bi mogao da zaključi da se ${code("x")} nikad ne menja, ali bi tada program prestao da se prevodi čim neko doda ${code("mut")} ili računanje, i to sa greškom na sasvim drugom mestu. Pravilo zato gleda samo zapis.</p>`],
      ["Kako se popravlja", `<ul><li>Vrati broj: ${code("fn limit() -> i32 { 5 }")}. Za mali ${code("Copy")} tip je to skoro uvek pravo rešenje, i pogled nije ni trebao.</li>
        <li>Ako vrednosti treba ime, neka bude konstanta: ${code("const LIMIT: i32 = 5;")}, pa ${code("&LIMIT")}. Konstanta je vrednost, a ne mesto, pa se prenosi kao i sam broj.</li>
        <li>Ili ${code("static LIMIT: i32 = 5;")}, kad je bitno da mesto bude jedno.</li></ul>`],
      ["Kad je unutra tekst", `<p>Ista greška sa vrednošću koja je tek napravljena, i šta tada vratiti: <a href="../dangling_references/index.html">Dangling references</a>.</p>`],
    ],
  }, 290, { cols: ["poziv", "let x", "&x", "kraj limit()", "n.min(…)"], rows: [{ name: "x", from: 1, to: 3 }, { name: "limit", from: 2, to: 4, of: ["x"] }] }, ({ n }) => {
    const fn = (...vars) => ({ name: "limit", vars });
    return [
      { line: -1, ...at([run()], START, `U odnosu na prvi program, na desnoj strani nema ničega: ovde nije nastalo nikakvo mesto u programu. Crveno polje na traci je red u kome pogled treba, a ${code("x")} više ne postoji.`) },
      { line: 0, ...at([run(), fn()], "let limit = limit();", `Isti poziv, isti potpis.`) },
      { line: 1, ...at([run(), fn(v("x", 5, ON))], "let x = 5;", `Petica se upisuje u promenljivu. Od ovog reda je to mesto u okviru funkcije ${code("limit")}.`) },
      { line: 2, ...at([run(), fn(v("x", 5), view("rezultat", "limit.x", BAD))], "&x", `Pogled vodi u okvir koji upravo nestaje. Prevodilac ovde staje.`, { error: E515 }) },
      { line: 3, ...at([run(lost("limit", "limit.x")), { ...fn(v("x", 5)), gone: true }], "pub fn limit() -> &'static i32 {", `Da se prevede, u ${code("limit")} bi ostala adresa okvira kog više nema. Potpis obećava ${code("'static")}, a to nijedna lokalna promenljiva ne može da ispuni.`, { error: E515 }) },
      { line: 4, ...at([run(v("limit", "adresa ničega", BAD))], MIN, `Sledeći poziv sme na to mesto da upiše svoje. Umesto ${code(Math.min(n, 5))} bi izašlo bilo šta.`, { error: E515, answer: "ne prevodi se: E0515" }) },
    ];
  });

  // ---------- 3. E0597 ----------
  const E597 = "E0597: limit ne živi dovoljno dugo za drugu nit";
  const thread = withLife({
    id: "nit", tab: "3. E0597", name: "Pogled za drugu nit", file: "thread", fails: "E0597", title: "Neko traži pogled koji traje zauvek",
    lead: "Iz funkcije ovog puta ništa ne izlazi. Pogled ide u drugu nit, a <code>thread::spawn</code> prima samo ono što sme da traje do kraja programa.",
    pro: "Nit nikad ne čita stack funkcije koja se vratila", con: "Ne važi ni kad se odmah posle čeka kraj niti",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0597]: \`limit\` does not live long enough</code>, a kod ${code("spawn")} stoji i razlog: <code>argument requires that \`limit\` is borrowed for \`'static\`</code>. Dakle, prekratko u odnosu na zahtev, a ne u odnosu na neki red ovog programa.</p>`],
      ["Zašto join ne pomaže", `<p>${code("other.join()")} čeka nit, pa bi ovde sve prošlo dobro. Ali to piše u drugom redu, a potpis funkcije ${code("spawn")} o njemu ne zna ništa. Niko ne garantuje da će se do ${code("join")} stići.</p>`],
      ["Broj umesto promenljive", `<p>Kad se napiše ${code("let view = &5;")}, isti program se prevodi: vrednost je u programu, pa pogled zaista traje dovoljno. Primer je u ${code("lib.rs")}. Zato ova greška ume da se pojavi tek kad se broj iz koda zameni nečim što se učitava.</p>`],
      ["Kako se popravlja", `<ul><li>Predaj vrednost umesto pogleda: ${code("move || n.min(limit)")}. Broj se prepiše u zatvorenje.</li>
        <li>Koristi ${code("thread::scope")}, koji sam sačeka niti, pa prima i kratke poglede: <a href="../scoped_threads/index.html">Scoped threads</a>.</li>
        <li>Za veliku vrednost koju deli više niti uzmi ${code("Arc")}: <a href="../threads/index.html">Threads and Arc</a>.</li></ul>`],
    ],
  }, 390, { cols: ["let limit", "&limit", "spawn", "join", "kasnije"], rows: [{ name: "limit", from: 0, to: 3 }, { name: "view", from: 1, to: 4, of: ["limit"] }] }, ({ n }) => {
    const other = (...vars) => ({ name: "zatvorenje", thread: "other", vars: [v("n", n), ...vars] }), SPAWN = "std::thread::spawn(move || n.min(*view))";
    return [
      { line: -1, ...at([run()], START, `Ovog puta zahtev postavlja druga nit. Na traci ${code("view")} ide i preko kraja funkcije, jer se to od njega traži.`) },
      { line: 0, ...at([run(v("limit", 5, ON))], "let limit = 5;", `Obična lokalna promenljiva.`) },
      { line: 1, ...at([run(v("limit", 5), view("view", "run.limit", ON))], "let view = &limit;", `Pogled na nju. Dok se koristi samo ovde, u redu je.`) },
      { line: 2, ...at([run(v("limit", 5)), other(view("view", "run.limit", BAD))], SPAWN, `Nit ima svoj stack i svoj tok. Dobila bi adresu mesta na <b>tuđem</b> stack-u, i sme da je koristi kad god stigne. Prevodilac staje ovde.`, { error: E597 }) },
      { line: 3, ...at([run(v("limit", 5), v("other", "ručka niti", ON)), other(view("view", "run.limit", BAD))], "other.join().unwrap()", `U ovom programu ${code("run")} čeka, pa bi ${code("limit")} preživeo. Provera to ne uračunava: traži se ${code("'static")}, i tačka.`, { error: E597 }) },
      { line: 4, ...at([{ ...run(v("limit", 5)), gone: true }, other(lost("view", "run.limit"))], SPAWN, `Od ovoga pravilo čuva: bez ${code("join")} bi se ${code("run")} vratio, a nit bi čitala okvir kog više nema.`, { error: E597, answer: "ne prevodi se: E0597" }) },
    ];
  });

  // ---------- 4. E0716 ----------
  const E716 = "E0716: rezultat poziva nestaje na kraju reda", LET = "let limit: &'static i32 = &double(5);";
  const call = withLife({
    id: "poziv", tab: "4. E0716", name: "Rezultat funkcije", file: "call", fails: "E0716", title: "const fn u običnom kodu nije konstanta",
    lead: "Funkcija <code>double</code> je <code>const fn</code>, argument je broj, i prevodilac bi mogao da izračuna 10. Ipak ne prenosi rezultat u program.",
    pro: "Prevođenje ne zavisi od toga šta piše u telu tuđe funkcije", con: "Potrebna je još jedna reč, i to se ne vidi iz poruke",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0716]: temporary value dropped while borrowed</code>, a uz tip promenljive <code>type annotation requires that borrow lasts for \`'static\`</code>. Kad bi isti izraz bio rezultat funkcije, oznaka bi bila E0515, uz <code>cannot return reference to temporary value</code>. Uzrok je isti.</p>`],
      ["Zašto se poziv ne prenosi", `<p>Poziv može da padne, ili da se nikad ne završi. Da ga prevodilac sam izračuna, program bi mogao da se ne prevede zbog reda do kog se u radu nikad ne stigne. Zato <b>sam od sebe</b> prenosi samo ono što sigurno uspeva. ${code("const fn")} znači da funkcija <i>sme</i> da se pozove pri prevođenju, a ne da mora.</p>`],
      ["Izuzetak", `<p>Nekoliko sasvim jednostavnih funkcija iz standardne biblioteke je posebno označeno, pa ${code("&size_of::<u32>()")} prolazi. ${code("&String::new()")} i ${code('&"hvala".len()')} ne prolaze. Primeri su u ${code("lib.rs")}.</p>`],
      ["Bez 'static greške nema", `<p>${code("let limit = &double(5);")} je ispravno: privremena vrednost tada živi do kraja bloka, na stack-u. To je drugo pravilo, produžen život, i opisano je na stranici <a href="../temporaries/index.html#produzeno">Temporaries</a>. Razlika je u tome dokle pogled sme: do kraja bloka, ili do kraja programa.</p>`],
    ],
  }, 250, { cols: ["&double(5)", "kraj reda", "n.min(…)"], rows: [{ name: "bez imena", from: 0, to: 1 }, { name: "limit", from: 0, to: 2, of: ["bez imena"] }] }, ({ n }) => {
    const temp = (o) => v("bez imena", 10, o);
    return [
      { line: -1, ...at([run()], START, `Prostor programa je i ovde prazan. Traka kaže zašto: vrednost bez imena traje jedan red, a pogled treba i u sledećem.`) },
      { line: 0, ...at([run(), { name: "double", vars: [v("x", 5, ON)] }], "const fn double(x: i32) -> i32 {", `Običan poziv, dok program radi. Reč ${code("const")} ispred ${code("fn")} tu ništa ne menja.`) },
      { line: 0, ...at([run(temp(ON))], LET, `Rezultat 10 nema ime, pa dobija mesto na stack-u, kao i svaka privremena vrednost.`) },
      { line: 0, ...at([run(temp(), view("limit", "run.bez imena", BAD))], LET, `Pogled na nju treba da bude ${code("&'static")}. Mesto na stack-u to ne može da ispuni, i prevodilac staje ovde.`, { error: E716 }) },
      { line: 1, ...at([run(v("bez imena", "", { moved: "nestalo" }), v("limit", "adresa ničega", BAD))], LET, `Tačka i zarez: vrednost bez imena nestaje. Da se prevede, pogled bi ostao bez onoga u šta gleda.`, { error: E716 }) },
      { line: 2, ...at([run(v("limit", "adresa ničega", BAD))], MIN, `Trebalo bi porediti ${code(n)} i 10, a desetke više nema.`, { error: E716, answer: "ne prevodi se: E0716" }) },
    ];
  });

  // ---------- 5. const { } ----------
  const BLOCK = "let limit: &'static i32 = const { &double(5) };";
  const inline = {
    id: "blok", tab: "5. const { }", name: "Blok const", file: "inline_const", title: "Prenošenje na izričit zahtev", ...pic(210),
    lead: "Isti poziv, u bloku sa rečju <code>const</code>. Time je rečeno da vrednost <b>mora</b> da se izračuna pri prevođenju, i rezultat dobija mesto u programu.",
    pro: "Radi i za pozive, i vidi se u kodu", con: "Ne može da koristi promenljive, a greška u računu zaustavi prevođenje",
    article: [
      ["Šta se dobija", `<p>U prevedenom programu ${code("double")} niko ne poziva, čak ni bez <code>-O</code>. Test <code>the_const_block_calls_nothing</code> potraži to ime u asembleru: sa blokom ga nema, bez bloka ga ima.</p>`],
      ["Šta sme u blok", `<p>Sve što sme i u ${code("const")}: brojevi, druge konstante i ${code("const fn")}. Promenljiva ${code("n")} ne sme, jer se njena vrednost pri prevođenju ne zna. Ako račun padne, na primer zbog prekoračenja, program se ne prevodi. To je ovde poželjno, jer je blok tražen izričito.</p>`],
      ["Isto to sa imenom", `<p><code>const LIMIT: i32 = double(5);</code>, pa ${code("&LIMIT")}. Za broj je svejedno. Ime je bolje kad se vrednost koristi na više mesta ili kad objašnjava čemu služi.</p>`],
      ["Kad je bitno gde piše &", `<p>${code("const { &Vec::new() }")} radi, a ${code("const EMPTY: Vec<i32> = Vec::new();")} pa ${code("&EMPTY")} ne: E0716. U drugom slučaju se pogled pravi u običnom kodu, na svežoj kopiji konstante, a ta kopija ima šta da oslobodi. Kad je ${code("&")} već unutar konstante, kopira se samo pogled.</p>`],
      ["Šta ni blok ne može", `<p>Vrednost koja sme da se menja. ${code("const { &Cell::new(5) }")} daje E0492. Mesto u programu bi bilo zajedničko, a izmena kroz njega vidljiva svuda, što se od konstante ne očekuje. Za to postoji ${code("static")} sa tipom koji podnosi više niti, vidi <a href="../static_memory/index.html#brojac">Static memory</a>.</p>`],
    ],
    frames({ n }) {
      const out = Math.min(n, 10);
      return [
        at([run()], START, `Desetka je već tu. Izračunata je dok se program prevodio, i poziva u programu više nema.`, { heap: place(10) }),
        at([run()], "const fn double(x: i32) -> i32 {", `Ovu funkciju je pozvao prevodilac, jednom. Dok program radi, ne zove je niko.`, { heap: place(10, LIT) }),
        at([run(view("limit", "k", ON))], BLOCK, `Upisuje se samo adresa. Uporedi sa prethodnim programom: tamo je na ovom mestu bio okvir za ${code("double")}, pa vrednost bez imena na stack-u.`, { heap: place(10) }),
        at([run(view("limit", "k"))], MIN, `Manji od ${code(n)} i 10 je ${code(out)}.`, { heap: place(10, LIT) }),
        at([], START, `Kraj funkcije. Pogled je nestao sa okvirom, a vrednost ostaje u programu.`, { heap: place(10, OK), answer: String(out) }),
      ];
    },
  };

  LC.start({
    title: "Constant promotion", group: "Static", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "Zašto pogled na broj napisan u kodu sme da traje zauvek, a pogled na promenljivu sa istim brojem ne; šta prevodilac prenosi u program sam, a šta tek na zahtev.",
    main: { param: "n", number: true, arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "broj n", size: 4 }],
      presets: [{ label: "Sedam", values: { n: "7" } }, { label: "Tri: ispod obe granice", values: { n: "3" } }, { label: "Dvanaest: iznad obe", values: { n: "12" } }],
      parse({ n }) {
        if (!/^\s*([1-9]|1[0-2])\s*$/.test(n)) throw new Error("Broj od 1 do 12.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 12) }),
      valid: ({ n }, answer, { id }) => answer === { petica: String(Math.min(n, 5)), ime: "ne prevodi se: E0515", nit: "ne prevodi se: E0597", poziv: "ne prevodi se: E0716", blok: String(Math.min(n, 10)) }[id],
    },
    scenes: [promoted, variable, thread, call, inline],
    compare: {
      tab: "Pravila", verdictTitle: "Zauvek traje vrednost iz programa, a ne promenljiva",
      verdict: () => `<p>Izraz iza ${code("&")} dobija stalno mesto kad su ispunjena tri uslova: vrednost je poznata pri prevođenju i njeno računanje ne može da padne, niko ne može da je promeni, i nema šta da se oslobodi. U svakom drugom slučaju je to mesto na stack-u.</p>
        <table><thead><tr><th>izraz kao ${code("&'static")}</th><th>prolazi</th><th>zašto</th></tr></thead><tbody>
        <tr><td>${code("&5")}, ${code("&(2 + 3 * 4)")}, ${code("&[1, 2, 3]")}</td><td><b>da</b></td><td>sve je poznato</td></tr>
        <tr><td>${code("&Limits { low: 1, high: HIGH }")}</td><td><b>da</b></td><td>struktura od konstanti</td></tr>
        <tr><td>${code("&None")} za ${code("Option<String>")}</td><td><b>da</b></td><td>tip ume da oslobađa, a ova vrednost nema šta</td></tr>
        <tr><td>${code("&x")}, ${code("&(n + 1)")}</td><td>ne</td><td>promenljiva</td></tr>
        <tr><td>${code("&double(5)")}, ${code("&String::new()")}</td><td>ne</td><td>poziv; pomaže ${code("const { … }")}</td></tr>
        <tr><td>${code("&EMPTY")}, gde je ${code("EMPTY")} konstanta tipa ${code("Vec<i32>")}</td><td>ne</td><td>kopija ima ${code("Drop")}; pomaže ${code("const { … }")}</td></tr>
        <tr><td>${code("&mut 5")}, ${code("&Cell::new(5)")}</td><td>ne</td><td>sme da se menja; ne pomaže ništa od ovoga</td></tr></tbody></table>
        <p>Svaki red je ili program sa ove stranice ili primer u ${code("lib.rs")}, provereno izdanjem 1.91.1.</p>`,
      article: [
        ["Tri greške, jedan uzrok", `<table><thead><tr><th>oznaka</th><th>kad se javi</th></tr></thead><tbody>
          <tr><td>E0515</td><td>pogled izlazi kao rezultat funkcije</td></tr>
          <tr><td>E0597</td><td>gleda se u promenljivu, a neko traži duži pogled</td></tr>
          <tr><td>E0716</td><td>gleda se u vrednost bez imena, a neko traži duži pogled</td></tr></tbody></table>
          <p>Sve tri znače da pogled treba duže nego što vrednost postoji. Kad se pojavi neka od njih, prvo pitanje je da li je pogled uopšte potreban. Za broj skoro nikad nije.</p>`],
        ["Kada to treba", `<ul><li>Kad funkcija vraća ${code("&T")}, a u nekoj grani nema šta da vrati: ${code("unwrap_or(&0)")}, ${code("unwrap_or(&[])")}.</li>
          <li>Kad struktura čuva ${code("&'static [T]")}: spisak naredbi, tabela podešavanja, poruke.</li>
          <li>Kad nit ili zadatak traži ${code("'static")}, a predaje se nešto što se nikad ne menja.</li></ul>`],
        ["Kada vrednost nije poznata unapred", `<p>Ako se računa pri pokretanju, pa se više ne menja, koristi <a href="../../rust_patterns/lazy_lock/index.html">LazyLock</a> u ${code("static")}. ${code("Box::leak")} takođe daje ${code("&'static")}, ali blok ostaje na heap-u do kraja programa: <a href="../memory_leaks/index.html#leak">Memory leaks</a>. A ako više vlasnika deli vrednost samo neko vreme, dovoljan je ${code("Arc")}.</p>`],
        ["Ne mešati sa produženim životom", `<p>${code("let s = &String::from(text);")} takođe radi, ali iz drugog razloga: vrednost je na stack-u, i traje do kraja bloka. ${code("let r = &5;")} ispunjava oba pravila, pa se razlika vidi tek kad pogled treba da izađe iz bloka. O produženom životu govori <a href="../temporaries/index.html">Temporaries</a>.</p>`],
        ["Šta je izostavljeno", `<p>Pravila za ono što je već unutar ${code("const")} i ${code("static")}: tamo je ceo izraz konstanta, pa je i ${code("static LIMIT: &i32 = &double(5);")} ispravno. Zatim deljenje i indeksiranje, gde ishod zavisi od toga da li prevodilac vidi da ne mogu da padnu. Kad nije sigurno da li nešto prolazi, blok ${code("const")} daje jasan odgovor.</p>`],
        ["Povezane stranice", `<ul><li><a href="../static_memory/index.html"><b>Static memory</b></a>: isti prostor, sa imenom.</li>
          <li><a href="../executable_sections/index.html"><b>What is in the executable</b></a>: gde je to mesto u fajlu.</li>
          <li><a href="../temporaries/index.html"><b>Temporaries</b></a>: šta je sa vrednošću koja se ne prenese.</li>
          <li><a href="../dangling_references/index.html"><b>Dangling references</b></a>: šta vratiti umesto pogleda u svoje.</li>
          <li><a href="../lifetimes/index.html"><b>Lifetimes</b></a>: oznake i traka trajanja.</li>
          <li><a href="../../concepts/const.html"><b>const</b></a>: računanje pri prevođenju, kao pojam.</li><li><a href="../bit_flags/index.html"><b>Flags in one byte</b></a>: <code>flags[n]</code> nad bitovima, gde pogled na stalno <code>true</code> pomaže samo za čitanje.</li></ul>`],
        ["Dokumentacija", `<p>Rust Reference: ${doc("reference/destructors.html#constant-promotion", "Constant promotion")}, ${doc("reference/expressions/block-expr.html#const-blocks", "const blocks")} i ${doc("reference/const_eval.html", "Constant evaluation")}. Greške ${doc("error_codes/E0515.html", "E0515")}, ${doc("error_codes/E0597.html", "E0597")}, ${doc("error_codes/E0716.html", "E0716")} i ${doc("error_codes/E0492.html", "E0492")}. Zašto se pozivi ne prenose: <a href="https://rust-lang.github.io/rfcs/3027-infallible-promotion.html" target="_blank" rel="noopener">RFC 3027</a>.</p>`],
      ],
    },
  });
})();
