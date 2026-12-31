// Reusing a Vec: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const START = "pub fn run(n: usize) -> usize {";
  const upto = (n, from = 1) => Array.from({ length: n }, (_, i) => from + i), total = (n) => (n * (n + 1)) / 2, all = (n, s) => Array(n).fill(s);
  const vec = (len, cap, to, o, name = "v") => (cap ? v(name, `ptr, len ${len}, cap ${cap}`, { to, ...o }) : v(name, "len 0, cap 0", o));
  const block = (id, title, cells, cap, o) => ({ id, title, cells, cap, ...o });
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const empty = (say) => ({ stack: [run()], heap: [], count: [0, 0], hl: [START], say });
  const rounds = (n) => [n, 1, n], NTH = ["Prvi", "Drugi", "Treći"], ROUND = "for len in [n, 1, n] {", SUM = "sum += v.iter().sum::<usize>();";

  const fresh = {
    id: "nov", tab: "1. Nov u svakom krugu", name: "Nov Vec u svakom krugu", file: "fresh", title: "Tri kruga, tri bloka", ...pic(290),
    lead: "U svakom krugu se napravi niz, sabere i baci. Radi se tačno, ali se u svakom krugu traži memorija koja je krug ranije oslobođena.",
    pro: "Krugovi su potpuno nezavisni, i svaki niz sme da se preda dalje", con: "Jedno traženje i jedno oslobađanje memorije po krugu",
    article: [
      ["Kad je ovo sasvim u redu", `<p>Kad niz iz kruga ide negde dalje: u spisak rezultata, drugoj niti, pozivaocu. Tada svaki krug i treba svoj blok. Isto važi kad je krugova malo. Koliko se dobija ponovnom upotrebom, ovde nije mereno; broje se samo pozivi dodeljivaču memorije.</p>`],
      ["Zašto kapacitet baš odgovara", `<p>Opseg <code>1..=len</code> tačno zna koliko će brojeva dati, pa <code>collect</code> odjednom traži toliko mesta. Da se ovde radi <code>push</code> u prazan <code>Vec</code>, traženja bi bilo više; to je stranica <a href="../vec_growth/index.html">Vec growth</a>.</p>`],
      ["Kako je potvrđeno", `<p>Test <code>three_blocks_or_one</code> broji traženja i oslobađanja za oba programa: ovde 3 i 3, u sledećem 1 i 1.</p>`],
    ],
    frames({ n }) {
      const f = [empty(`Tri kruga, sa po ${code(n)}, 1 i ${code(n)} brojeva.`)], old = [];
      let sum = 0;
      rounds(n).forEach((len, i) => {
        const id = `h${i}`, b = (o) => block(id, `${i + 1}. krug`, upto(len), len, o), vars = (s, x) => [v("sum", sum, s), v("len", len), vec(len, len, id, x)];
        f.push({ stack: [run(...vars({}, ON))], heap: [...old, b({ on: all(len, "active") })], count: [i + 1, i], hl: ["(1..=len).collect();"], say: i ? `${NTH[i]} krug: nov ${code("v")}, i opet se traži mesto, za ${code(len)}. ${i === 1 ? "Stari blok je već vraćen, pa ne pomaže." : "Isto toliko mesta je već bilo naše u prvom krugu."}` : `Prvi krug. Traži se mesto za ${code(len)} i upisuju se brojevi.` });
        sum += total(len);
        old.push(b(FREED));
        f.push({ stack: [run(v("sum", sum, ON), v("len", len, { moved: "kraj kruga" }), v("v", "", { moved: "kraj kruga" }))], heap: [...old], count: [i + 1, i + 1], hl: [SUM], say: `Zbir je sada ${code(sum)}. ${code("v")} je napravljen u telu petlje, pa na kraju kruga nestaje, i blok sa njim.` });
      });
      f.push({ stack: [], heap: [...old], count: [3, 3], answer: String(sum), hl: [START], say: `Rezultat je ${code(sum)}. Tri puta je traženo i tri puta vraćeno, a nijednog trenutka nisu trebala dva niza.` });
      return f;
    },
  };

  const cleared = {
    id: "isti", tab: "2. clear", name: "Isti Vec, clear", file: "cleared", title: "Jedan blok za sve krugove", ...pic(220),
    lead: "Niz se napravi pre petlje, a u svakom krugu se samo isprazni. <code>clear</code> spusti dužinu na nulu, a blok ostavi.",
    pro: "Memorija se traži jednom, pa se samo upisuje preko starog", con: "Blok ostaje velik i kad više ne treba, a niz ne sme da se zadrži do sledećeg kruga",
    article: [
      ["Šta clear radi, a šta ne", `<p>Pusti sve elemente i upiše dužinu 0. Blok, adresa i kapacitet se ne menjaju; dokumentacija izričito kaže da <code>clear</code> ne utiče na kapacitet, i da pražnjenje pa punjenje do iste dužine ne poziva dodeljivač. Test: <code>clear_keeps_the_block</code>.</p>`],
      ["Kad su elementi tekstovi", `<p>Ostaje samo blok samog niza. Svaki <code>String</code> u njemu se pusti, i njegova slova se oslobode (test <code>clear_drops_the_elements</code>). Ako skupo zauzimanje memorije dolazi od tekstova, <code>clear</code> na spoljnom nizu to ne rešava. Tada se isti <code>String</code> prazni i puni, kao <code>line.clear()</code> pre <code>read_line</code>.</p>`],
      ["Zašto je ovde mesto za najmanje četiri", `<p><code>extend</code> na praznom nizu ide istim putem kao <code>push</code>, pa se za brojeve ovog tipa traži mesto za bar četiri. <code>collect</code> iz prvog programa traži tačno. To važi za ovu verziju Rusta i proverava ga test <code>capacities</code>; dokumentacija ne obećava pravilo rasta.</p>`],
      ["Zaboravljen clear", `<p>Bez tog reda drugi krug bi sabirao i brojeve iz prvog. Program se prevodi, a zbir je prevelik. Zato <code>clear</code> stavi na <b>početak</b> kruga: tada važi i posle <code>continue</code>.</p>`],
      ["Rukovanje iz druge funkcije", `<p>Funkcija koja često pravi privremeni niz može da ga primi kao <code>buf: &amp;mut Vec&lt;T&gt;</code>. Pozivalac tada odlučuje koliko dugo blok živi. Tako rade i <code>read_line</code> i <code>read_to_end</code>: dopisuju u ono što dobiju, i ne prazne ga same.</p>`],
    ],
    frames({ n }) {
      const cap = Math.max(4, n), f = [empty("Isti posao, sa istim brojevima.")];
      f.push({ stack: [run(v("sum", 0), vec(0, 0, "", ON))], heap: [], count: [0, 0], hl: ["Vec::new();"], say: `Ovog puta ${code("v")} nastaje <b>pre</b> petlje. Prazan niz ne traži memoriju.` });
      let sum = 0;
      rounds(n).forEach((len, i) => {
        const b = (k, o) => [block("h", "jedini blok", upto(k), cap, o)];
        if (i) f.push({ stack: [run(v("sum", sum), vec(0, cap, "h", ON), v("len", len, ON))], heap: b(0), count: [1, 0], hl: ["v.clear();"], say: i === 1 ? `Drugi krug. Dužina pada na 0, a strelica i kapacitet ostaju. Brojevi iz prvog kruga su nedostupni, iako bajtove niko nije brisao.` : `Treći krug, isto pražnjenje.` });
        f.push({ stack: [run(v("sum", sum), vec(len, cap, "h", ON), v("len", len, i ? {} : ON))], heap: b(len, { on: all(len, "active") }), count: [1, 0], hl: ["v.extend(1..=len);"], say: i === 0 ? `Prvi krug. ${code("clear")} na praznom nizu ne radi ništa, a ${code("extend")} traži mesto: za ${code(cap)}. Ovo je jedino traženje u celom programu.` : i === 1 ? `Potrebno je samo jedno mesto. Blok je veći, i ostaje takav.` : `Opet ${code(len)} brojeva. Mesto već postoji, pa se samo upisuje. Brojač ispod slike stoji na 1.` });
        sum += total(len);
        f.push({ stack: [run(v("sum", sum, ON), vec(len, cap, "h"), v("len", len))], heap: b(len), count: [1, 0], hl: [SUM], say: `Zbir je ${code(sum)}. Krug se završava, a ${code("v")} ne nestaje, jer nije napravljen u njemu.` });
      });
      f.push({ stack: [], heap: [block("h", "jedini blok", [], cap, FREED)], count: [1, 1], answer: String(sum), hl: [START], say: `Isti rezultat, ${code(sum)}, sa jednim traženjem i jednim oslobađanjem.` });
      return f;
    },
  };

  const shrunk = {
    id: "smanjen", tab: "3. shrink_to_fit", name: "shrink_to_fit", file: "shrunk", title: "Jedan broj u velikom bloku", ...pic(250),
    lead: "Cena ponovne upotrebe: jedan veliki krug ostavi veliki blok. Niz se sam ne smanjuje, čak ni prazan. Mesto vraća tek izričit poziv.",
    pro: "Višak se vraća, a elementi ostaju", con: "Novo traženje i prepisivanje, pa ne sme u svaki krug",
    article: [
      ["Kad je ovo problem", `<p>Program dugo radi, a niz je jednom primio neuobičajeno veliku poruku. Od tada drži mesto za nju, iako su sve ostale male. To nije curenje, jer vlasnik postoji i blok će jednom biti pušten, ali memorija do tada nikome ne koristi. O pravom curenju je <a href="../memory_leaks/index.html">Memory leaks</a>.</p>`],
      ["Šta je na slici pojednostavljeno", `<p>Smanjivanje je jedan poziv dodeljivaču. Dokumentacija kaže da on sme da skrati blok na mestu ili da ga preseli, i da i posle toga može da ostane neki višak. Na slici je preseljenje. U ovom Rustu posle poziva kapacitet je tačno jednak dužini; test <code>shrinking</code>.</p>`],
      ["Kad ga ne zvati", `<p>Posle svakog kruga. Sledeći krug bi opet tražio memoriju, pa od ponovne upotrebe ne bi ostalo ništa. Bolje je ostaviti razuman višak: <code>v.shrink_to(1024)</code> smanji samo ono što je iznad te granice.</p>`],
      ["Gde se još sreće", `<p><code>into_boxed_slice</code> takođe odbacuje višak, i vraća oblik koji više ne može da raste. To je <code>Box&lt;[T]&gt;</code> sa stranice <a href="../array_vec_slice/index.html#boxed">Array, Vec and slice</a>.</p>`],
    ],
    frames({ n }) {
      const old = (o, cells = []) => block("h", "veliki blok", cells, n, o), now = (o) => block("h2", "mesto za 1", [7], 1, o), S = "v.shrink_to_fit();";
      return [
        empty("Prazan okvir."),
        { stack: [run(vec(n, n, "h", ON))], heap: [old({}, upto(n))], count: [1, 0], hl: ["(1..=n).collect();"], say: `Veliki krug: ${code(n)} brojeva, i mesto za toliko.` },
        { stack: [run(vec(0, n, "h", ON))], heap: [old()], count: [1, 0], hl: ["v.clear();"], say: `Niz je prazan, a mesto za ${code(n)} i dalje drži.` },
        { stack: [run(vec(1, n, "h", ON))], heap: [old({ on: { 0: "active" } }, [7])], count: [1, 0], hl: ["v.push(7);"], say: `Od sada stiže samo po jedan broj. Iskorišćeno je jedno mesto od ${code(n)}.` },
        { stack: [run(vec(1, n, "h"), v("before", n, ON))], heap: [old({}, [7])], count: [1, 0], hl: ["let before = v.capacity();"], say: `Kapacitet se pamti, radi poređenja.` },
        { stack: [run(vec(1, 1, "h2", ON), v("before", n))], heap: [old(FREED), now({ on: { 0: "active" } })], count: [2, 1], hl: [S], say: `Traži se mesto za tačno jedan broj, broj se prepiše, i veliki blok se vraća. Isti posao kao kad niz raste, samo u drugom smeru.` },
        { stack: [], heap: [old(FREED), now(FREED)], count: [2, 2], answer: String(n - 1), hl: ["before - v.capacity()"], say: `Vraćeno je mesta: ${code(n - 1)}. Sledeći ${code("push")} bi odmah opet tražio veći blok.` },
      ];
    },
  };

  const taken = {
    id: "predat", tab: "4. mem::take", name: "mem::take", file: "taken", title: "Ko preda niz, predao je i blok", ...pic(260),
    lead: "Kad rezultat kruga mora dalje, <code>mem::take</code> ga iznese bez prepisivanja. Ali blok ode sa njim, pa u <code>v</code> nema šta ponovo da se upotrebi.",
    pro: "Rezultat se preda bez kopije, a v ostaje upotrebljiv", con: "Sledeći krug počinje od kapaciteta 0",
    article: [
      ["Dva izbora, dve cene", `<ul><li><b><code>mem::take(&amp;mut v)</code></b>: rezultat dobija blok, a <code>v</code> traži nov. Jedno traženje po krugu, bez prepisivanja.</li>
        <li><b><code>v.clone()</code>, pa <code>v.clear()</code></b>: rezultat dobija nov, tačno velik blok, a <code>v</code> zadržava svoj. Takođe jedno traženje, uz prepisivanje.</li></ul>
        <p>Dobitka od ponovne upotrebe nema ni u jednom, jer svaki rezultat mora negde da stoji. Kopija ima smisla kad je u <code>v</code> mnogo više mesta nego brojeva.</p>`],
      ["Da sledeći krug ne kreće od nule", `<p><code>mem::replace(&amp;mut v, Vec::with_capacity(n))</code> odmah ostavi niz sa mestom. Isplati se kad se veličina sledećeg kruga zna. O sve tri funkcije je <a href="../take_replace_swap/index.html">Take, replace and swap</a>.</p>`],
      ["Zašto ne samo all.push(v)", `<p>U petlji bi to bila greška E0382, sa napomenom <code>value moved here, in previous iteration of loop</code>: u drugom krugu <code>v</code> više nema. Oba oblika su primeri u <code>lib.rs</code>.</p>`],
      ["Obrnut smer: clone_from", `<p>Kad se u isti niz stalno prepisuje drugi, <code>v = other.clone()</code> svaki put traži nov blok, a <code>v.clone_from(&amp;other)</code> upisuje u postojeći ako staje. Test: <code>clone_from_uses_the_old_block</code>.</p>`],
    ],
    frames({ n }) {
      const A = (o, on) => block("h", "prvi blok", on ?? upto(n), n, o), B = (o) => block("h2", "drugi blok", [7], 4, o), done = (o) => vec(n, n, "h", o, "done"), left = (o) => v("left", 0, o);
      return [
        empty("Prazan okvir."),
        { stack: [run(vec(n, n, "h", ON))], heap: [A()], count: [1, 0], hl: ["(1..=n).collect();"], say: `Prvi krug je gotov, i rezultat je u ${code("v")}.` },
        { stack: [run(vec(0, 0, "", ON), done(ON))], heap: [A()], count: [1, 0], hl: ["let done = mem::take(&mut v);"], say: `Adresa, dužina i kapacitet prelaze u ${code("done")}. U ${code("v")} je upisan nov prazan niz. Nijedan broj nije prepisan.` },
        { stack: [run(vec(0, 0, ""), done(), left(ON))], heap: [A()], count: [1, 0], hl: ["let left = v.capacity();"], say: `Uporedi sa ${code("clear")}: i tamo je dužina bila 0, ali je kapacitet ostao. Ovde je i on 0.` },
        { stack: [run(vec(1, 4, "h2", ON), done(), left())], heap: [A(), B({ on: { 0: "active" } })], count: [2, 0], hl: ["v.push(7);"], say: `Zato već prvi ${code("push")} sledećeg kruga traži nov blok. Sada postoje dva niza, i svaki ima svoj.` },
        { stack: [run(vec(1, 4, "h2"), done({ state: "found" }), left())], heap: [A(), B()], count: [2, 0], hl: ["done.len() + left"], say: `Rezultat prvog kruga je netaknut: ${code(n)} brojeva, plus kapacitet 0 koji je ostao u ${code("v")}.` },
        { stack: [], heap: [A(FREED, []), B(FREED)], count: [2, 2], answer: String(n), hl: ["done.len() + left"], say: `Dva vlasnika, dva bloka, dva oslobađanja. To je tačna cena toga da rezultat nadživi krug.` },
      ];
    },
  };

  const ERR = "E0502: v se ne može isprazniti dok ga first gleda";
  const wrong = {
    id: "greska", tab: "5. E0502", name: "Pogled iz prethodnog kruga", file: "view_from_last_round", fails: "E0502", title: "Adresa ista, a brojevi drugi", ...pic(300),
    lead: "Rezultat prvog kruga se pamti kao pogled na bafer, a bafer se u drugom krugu puni iznova. Ovde ništa ne bi pokazivalo na oslobođeno mesto. Bilo bi gore: brojevi bi izgledali ispravno.",
    pro: "Tiha zamena podataka se pretvara u grešku pri prevođenju", con: "Rezultat koji treba duže mora da se prepiše ili preda",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0502]: cannot borrow \`v\` as mutable because it is also borrowed as immutable</code>, dvaput: za <code>v.clear()</code> i za <code>v.extend(...)</code>. Greška pokazuje na <b>početak</b> petlje, a uzrok je na njenom kraju, jer pogled iz jednog kruga prelazi u sledeći.</p>`],
      ["Zašto je ovo gore od visećeg pogleda", `<p>Blok se ne seli i ne oslobađa, pa program ne bi pao. <code>first</code> bi pročitao dovoljno brojeva, samo iz pogrešnog kruga. U jezicima gde se bafer deli po adresi, to je poznata zamka: svi sačuvani redovi na kraju pokazuju poslednji.</p>`],
      ["Kako se popravlja", `<ul><li>Zapamti ono što ti treba, a ne pogled: zbir, najveći, dužinu.</li>
        <li>Prepiši: <code>first = v.clone()</code> ili <code>v.to_vec()</code>.</li>
        <li>Predaj ceo niz: <code>mem::take(&amp;mut v)</code>, kao u četvrtom programu.</li></ul>`],
    ],
    frames({ n }) {
      const cap = Math.max(4, n), B = (from, o) => [block("h", "jedini blok", from ? upto(n, from) : [], cap, o)], first = (o) => v("first", `ptr, len ${n}`, { to: "h", borrow: true, ...o }), from = (x, o) => v("from", x, o);
      return [
        empty("Ovog puta oba kruga imaju isti broj brojeva, a kreću od 1 i od 50."),
        { stack: [run(vec(0, 0, "", ON), v("first", "len 0", ON))], heap: [], count: [0, 0], hl: ["let mut first: &[usize] = &[];"], say: `${code("first")} je na početku prazan pogled.` },
        { stack: [run(vec(n, cap, "h", ON), v("first", "len 0"), from(1))], heap: B(1), count: [1, 0], hl: ["v.extend(from..from + n);"], say: `Prvi krug puni bafer.` },
        { stack: [run(vec(n, cap, "h"), first(ON), from(1))], heap: B(1), count: [1, 0], hl: ["first = &v;"], say: `Pamti se pogled na brojeve prvog kruga. Zbir bi trebalo da bude ${code(total(n))}.` },
        { stack: [run(vec(n, cap, "h", BAD), first(), from(50, ON))], heap: B(1), count: [1, 0], error: ERR, hl: ["v.clear();"], say: `Drugi krug počinje pražnjenjem, a ${code("first")} se još koristi. Prevodilac staje ovde.` },
        { stack: [run(vec(n, cap, "h", ON), first({ bad: true, borrow: false, ...BAD }), from(50))], heap: B(50, { on: all(n, "compare") }), count: [1, 0], error: ERR, answer: "ne prevodi se: E0502", hl: ["first.iter().sum()"], say: `Da se prevede: isti blok, ista adresa, ista dužina, a drugi brojevi. ${code("first")} bi dao ${code(total(n) + 49 * n)} umesto ${code(total(n))}, bez ikakvog znaka da nešto nije u redu.` },
      ];
    },
  };

  LC.start({
    title: "Reusing a Vec", group: "Heap", home: "memory/index.html", strict: true,
    summary: "clear ostavlja kapacitet, pa jedan bafer služi celoj petlji; shrink_to_fit vraća višak, a mem::take odnese blok sa rezultatom.",
    main: { param: "n", number: true, arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "brojeva u velikom krugu", size: 4 }],
      presets: [{ label: "Pet", values: { n: "5" } }, { label: "Osam", values: { n: "8" } }, { label: "Dva: manje od najmanjeg bloka", values: { n: "2" } }],
      parse({ n }) {
        if (!/^\s*[2-8]\s*$/.test(n)) throw new Error("Za prikaz: od 2 do 8 brojeva.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 2 + Math.floor(rnd() * 7) }),
      valid: ({ n }, answer, { id }) => answer === { nov: String(n * (n + 1) + 1), isti: String(n * (n + 1) + 1), smanjen: String(n - 1), predat: String(n), greska: "ne prevodi se: E0502" }[id],
    },
    scenes: [fresh, cleared, shrunk, taken, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Dužina i blok se troše odvojeno",
      verdict: () => `<table><thead><tr><th>poziv</th><th>elementi</th><th>kapacitet u <code>v</code></th><th>blok</th></tr></thead><tbody>
        <tr><td><code>v.clear()</code></td><td>pušteni</td><td>isti</td><td>ostaje</td></tr>
        <tr><td><code>v.truncate(k)</code></td><td>ostaje prvih <code>k</code></td><td>isti</td><td>ostaje</td></tr>
        <tr><td><code>v.shrink_to_fit()</code></td><td>svi ostaju</td><td>spušten ka dužini</td><td>manji</td></tr>
        <tr><td><code>mem::take(&amp;mut v)</code></td><td>kod novog vlasnika</td><td>0</td><td>kod novog vlasnika</td></tr>
        <tr><td><code>v = Vec::new()</code></td><td>pušteni</td><td>0</td><td>vraćen</td></tr></tbody></table>
        <p>Ako niz služi samo dok traje krug, napravi ga pre petlje i na početku kruga ga isprazni. Ako rezultat treba posle kruga, predaj ga, i nemoj da štediš na bloku. Brzina nije merena; na slikama i u testovima se broje samo traženja memorije.</p>`,
      article: [
        ["Kad ponovna upotreba nije vredna truda", `<p>Kad je krugova malo, kad je niz u svakom krugu prazan ili sitan, ili kad bi bafer morao da se provlači kroz pet funkcija. Nov niz u telu petlje ne može da ponese podatke iz prošlog kruga, i to je prednost koja se vidi tek kad neko zaboravi <code>clear</code>.</p>`],
        ["Isto važi za druge kolekcije", `<p><code>String</code>, <code>HashMap</code>, <code>HashSet</code> i <code>VecDeque</code> imaju <code>clear</code> koji zadržava mesto, i <code>shrink_to_fit</code> koji ga vraća.</p>`],
        ["Povezane stranice", `<ul><li><a href="../vec_growth/index.html"><b>Vec growth and reallocation</b></a>: odakle kapacitet i zašto se blok seli.</li>
          <li><a href="../take_replace_swap/index.html"><b>Take, replace and swap</b></a>: iznošenje vrednosti iza <code>&amp;mut</code>.</li>
          <li><a href="../iterator_chains/index.html"><b>Iterator chains</b></a>: kad <code>collect</code> sam upotrebi stari blok.</li>
          <li><a href="../../rust_patterns/string_capacity/index.html"><b>Reserve String capacity</b></a>: izmerena cena rasta kod teksta.</li>
          <li><a href="../../concepts/with-capacity.html"><b>with_capacity</b></a> i <a href="../../concepts/mem-take.html"><b>mem::take</b></a>: kao pojmovi.</li><li><a href="../../rust_patterns/retain_drain/index.html"><b>Retain and drain instead of removing in a loop</b></a>: izbacivanje dela niza, a mesto ostaje.</li><li><a href="../allocator/index.html"><b>What the allocator does</b></a>: šta se desi sa vraćenim blokom.</li><li><a href="../virtual_memory/index.html"><b>Virtual memory and pages</b></a>: <code>clear</code> zadržava i stranice koje su već u RAM-u.</li><li><a href="../bump_allocation/index.html"><b>Bump allocation</b></a>: jedan blok za mnogo različitih delova, krug po krug.</li><li><a href="../../rust_patterns/buffer_reuse/index.html"><b>Reuse the read buffer</b></a>: isti potez pri čitanju redova, sa merenjem.</li><li><a href="../vec_shrink/index.html"><b>Shrinking a Vec</b></a>: kada višak vratiti, koliko ostaviti i šta poništi prvi sledeći <code>push</code>.</li><li><a href="../collect_in_place/index.html"><b>Collect in place</b></a>: stari blok koji <code>collect</code> sam upotrebi za rezultat.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#method.clear" target="_blank" rel="noopener">Vec::clear</a>, <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#method.shrink_to_fit" target="_blank" rel="noopener">shrink_to_fit</a>, <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#guarantees" target="_blank" rel="noopener">Guarantees</a>, <a href="https://doc.rust-lang.org/std/mem/fn.take.html" target="_blank" rel="noopener">mem::take</a> i <a href="https://doc.rust-lang.org/error_codes/E0502.html" target="_blank" rel="noopener">E0502</a>.</p>`],
      ],
    },
  });
})();
