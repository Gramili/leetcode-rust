// Collect in place: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const START = "pub fn run(nums: &[u32]) -> ", MAKE = "let v = nums.to_vec();", BEFORE = "let before = v.as_ptr().addr();", SAME = "let same = out.as_ptr().addr() == before;", OUT = 'format!("{} {same}", out.capacity())';
  const list = (a) => `[${a.join(", ")}]`, all = (n, s) => Array(n).fill(s);
  const vec = (name, len, cap, to, o = {}) => v(name, `ptr, len ${len}, cap ${cap}`, { to, ...o });
  const block = (id, title, cells, cap, o = {}) => ({ id, title, cells, cap, ...o });
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const start = (say) => ({ stack: [run()], heap: [], count: [0, 0], hl: [START], say });
  const before = (o) => v("before", "adresa kao broj", { size: 8, ...o }), gone = v("v", "", { moved: true }), same = (x, o) => v("same", x, { size: 1, ...o });
  /** Okvir metode collect: lanac je sada vlasnik starog bloka. */
  const collect = (i, extra = []) => ({ name: "poziv collect", vars: [v("lanac", "vlasnik, ptr: adresa", { size: 32, to: "v", ...(i ? {} : ON) }), v("pročitano", i), ...extra] });

  const sameSize = {
    id: "isti_blok", tab: "1. Ista veličina", name: "u32 u f32", file: "same_size", title: "Novi niz, a nijedan nov blok", ...pic(290),
    lead: "Od niza <code>u32</code> pravi se niz <code>f32</code>. Tip je drugi, niz je drugi, a na kraju se proverava da li je i mesto na heap-u drugo.",
    pro: "Nema zahteva alokatoru, i nikad ne postoje dva bloka uporedo", con: "Stari niz više ne postoji, a u kodu se nigde ne vidi da je blok sačuvan",
    article: [
      ["Šta mora da se poklopi", `<p>Novi element ide na mesto starog, a na kraju blok menja vlasnika. Za to su bitne samo dve osobine tipa: <b>veličina</b> i <b>poravnanje</b>, to jest čime adresa mora da bude deljiva. <code>u32</code> i <code>f32</code> imaju 4 i 4. Šta bajtovi znače, za blok je svejedno.</p>`],
      ["Lanac mora da bude vlasnik", `<p>Bez <code>into_iter()</code> ovoga nema. Sa <code>v.iter()</code> niz i dalje pripada promenljivoj <code>v</code>, pa niko ne sme da piše preko njega. Test <code>steps_that_lose_it</code> to proverava, a uz to i <code>drain(..)</code>: on isprazni niz, ali mu blok ostavi.</p>`],
      ["Sa filterom se isti blok i ne popuni", `<p>Kad deo elemenata otpadne, upis zaostaje za čitanjem, a prazna mesta ostanu na kraju. Taj slučaj, broj po broj, pokazuje <a href="../iterator_chains/index.html#into_iter">Iterator chains</a>.</p>`],
      ["Kako je provereno", `<p>Test <code>the_four_chains</code> pušta sve lance sa ove stranice za dužine od 1 do 100, poredi adrese i broji zahteve. Isto daju i <code>debug</code> i <code>release</code> prevod, u izdanju 1.91.</p>`],
    ],
    frames({ nums: a }) {
      const n = a.length, cells = [...a], b = (c, o) => block("v", `blok: ${n} · 4 = ${4 * n} B`, c, n, o), C = "v.into_iter().map(|x| x as f32 / 2.0).collect();";
      const f = [
        start("Svaki broj treba podeliti sa dva, a rezultat čuvati kao decimalan."),
        { stack: [run(vec("v", n, n, "v", ON))], heap: [b(a)], count: [1, 0], hl: [MAKE], say: `Jedan blok, sa brojevima od po 4 bajta.` },
        { stack: [run(vec("v", n, n, "v"), before(ON))], heap: [b(a)], count: [1, 0], hl: [BEFORE], say: `Pamti se gde blok počinje. To je običan broj, a ne pogled, pa ${code("v")} posle ovoga sme da ode.` },
        { stack: [run(gone, before()), collect(0)], heap: [b(a)], count: [1, 0], hl: [C], say: `${code("into_iter")} je preuzeo niz. Iz tipova se već pri prevođenju zna: čita se ${code("u32")}, upisuje ${code("f32")}. Oba imaju 4 bajta i poravnanje 4, pa nov blok ne treba.` },
      ];
      a.forEach((x, i) => {
        cells[i] = x / 2;
        f.push({ stack: [run(gone, before()), collect(i + 1)], heap: [b([...cells], { on: { ...all(i, "found"), [i]: "active" } })], count: [1, 0], hl: [C], say: i === 0 ? `Pročitano je ${code(x)}, izračunato ${code(x / 2)}, i upisano na isto mesto. Stari broj više nikome ne treba.` : `${code(x)} postaje ${code(x / 2)}.${i === n - 1 ? " Blok je sada ceo preveden u drugi tip." : ""}` });
      });
      f.push({ stack: [run(gone, before(), vec("out", n, n, "v", ON))], heap: [b(cells)], count: [1, 0], hl: [C], say: `${code("out")} je nov ${code("Vec")} na stack-u, a blok na heap-u je onaj od ranije.` });
      f.push({ stack: [run(gone, before(), vec("out", n, n, "v"), same("true", ON))], heap: [b(cells)], count: [1, 0], hl: [SAME], say: `Adresa je ista.` });
      f.push({ stack: [], heap: [b(cells, FREED)], count: [1, 1], answer: `${n} true`, hl: [OUT], say: `Dva niza su postojala jedan za drugim, a memorija je tražena jednom.` });
      return f;
    },
  };

  const wider = {
    id: "veci_tip", tab: "2. Veći tip", name: "u32 u u64", file: "wider", title: "Upis bi prestigao čitanje", ...pic(300),
    lead: "Isti lanac, a rezultat je <code>u64</code>. Element je sada duplo veći od onog koji se čita, i to menja sve.",
    pro: "Ispravno je za svaki tip rezultata", con: "Jedan zahtev više, i oba bloka postoje dok se niz prevodi",
    article: [
      ["Koliko memorije treba odjednom", `<p>Dok lanac radi, tu su i stari i novi blok: 4 + 8 = 12 bajtova po broju, a posle ostaje 8. Test <code>the_new_block_comes_first</code> beleži broj zahteva pri svakom elementu i pokazuje da je novi blok tražen <b>pre</b> prvog. Za niz od nekoliko stotina megabajta to je razlika koju treba imati u vidu.</p>`],
      ["Šta bi upis preko pokvario", `<p>Broj ${code(10)} kao <code>u64</code> je osam bajtova, a na ovom računaru prvo ide donja polovina. U prvo staro mesto bi stigao broj, a u drugo nule. To proverava test <code>a_wide_write_covers_two</code>, na nizu bajtova, bez ijednog opasnog upisa.</p>`],
      ["Zašto ne od kraja ka početku", `<p>Kad bi blok bio dovoljno velik, moglo bi se pisati otpozadi. Ali stari blok ima mesta samo za pola novog niza, pa bi prvo morao da poraste. Osim toga, lanac se troši od početka, i zatvorenje u <code>map</code> sme da računa na taj redosled.</p>`],
      ["Kad veličina rezultata može da se bira", `<p>Ako vrednosti staju u manji tip, izbor <code>u32</code> umesto <code>u64</code> smanji i rezultat i najveće zauzeće. Ali tip se bira prema podacima, a ne prema ovoj osobini.</p>`],
    ],
    frames({ nums: a }) {
      const n = a.length, b = (c, o) => block("v", `stari blok: ${n} · 4 = ${4 * n} B`, c, n, o), nb = (c, o) => block("o", `novi blok: ${n} · 8 = ${8 * n} B`, c, n, o), C = "v.into_iter().map(|x| u64::from(x) * 10).collect();", done = a.map((x) => 10 * x);
      const f = [
        start("Svaki broj puta deset, u tip koji sigurno ne može da se prelije."),
        { stack: [run(vec("v", n, n, "v", ON))], heap: [b(a)], count: [1, 0], hl: [MAKE], say: `Isti polazni niz. Bajtova na heap-u: ${code(4 * n)}.` },
        { stack: [run(vec("v", n, n, "v"), before(ON))], heap: [b(a)], count: [1, 0], hl: [BEFORE], say: `Adresa se opet pamti kao broj.` },
        { stack: [run(gone, before()), collect(1)], heap: [b([10 * a[0], 0, ...a.slice(2)], { on: { 0: "compare", 1: "compare" }, ...BAD })], count: [1, 0], hl: [C], say: `Šta <b>bi</b> bilo da se piše preko: ${code(10 * a[0])} kao ${code("u64")} zauzima 8 bajtova, dakle dva stara mesta. Preko broja ${code(a[1])} bila bi upisana nula, a on još nije pročitan.` },
        { stack: [run(gone, before()), collect(0, [vec("rezultat", 0, n, "o", ON)])], heap: [b(a), nb([])], count: [2, 0], hl: [C], say: `Zato ${code("collect")} pre prvog broja traži nov blok, duplo veći. Lanac zna koliko brojeva ima, pa je mesta tačno ${code(n)}.` },
      ];
      a.forEach((x, i) => f.push({ stack: [run(gone, before()), collect(i + 1, [vec("rezultat", i + 1, n, "o")])], heap: [b(a, { on: { [i]: "active" } }), nb(done.slice(0, i + 1), { on: { [i]: "found" } })], count: [2, 0], hl: [C], say: i === 0 ? `Čita se iz jednog bloka, upisuje u drugi. Oba su zauzeta sve vreme.` : `${code(x)} postaje ${code(10 * x)}.` }));
      f.push({ stack: [run(gone, before(), vec("out", n, n, "o", ON))], heap: [b(a, FREED), nb(done)], count: [2, 1], hl: [C], say: `Lanac je potrošen, pa nestaje i vraća stari blok. Tek od ovog trenutka je zauzet samo jedan.` });
      f.push({ stack: [run(gone, before(), vec("out", n, n, "o"), same("false", ON))], heap: [b(a, FREED), nb(done)], count: [2, 1], hl: [SAME], say: `Adrese su različite.` });
      f.push({ stack: [], heap: [b(a, FREED), nb(done, FREED)], count: [2, 2], answer: `${n} false`, hl: [OUT], say: `Kod se od prethodnog razlikuje samo po tipu, a zahteva je dvaput više.` });
      return f;
    },
  };

  const narrower = {
    id: "manji_tip", tab: "3. Manji element", name: "Par u jedan broj", file: "narrower", title: "Blok je sačuvan, i to ceo", ...pic(290),
    lead: "Iz svakog para (cena, količina) ostaje jedan broj. Upis sada zaostaje za čitanjem, pa preko starog bloka sigurno sme. Pitanje je šta biva sa ostatkom.",
    pro: "Nijedan zahtev alokatoru", con: "Rezultat drži duplo više mesta nego što ima brojeva, dok god živi",
    article: [
      ["Odakle dupli kapacitet", `<p>Blok nije menjan, a kapacitet se broji u elementima. Isti bajtovi, podeljeni na upola manje elemente, daju dvaput više mesta. Niko ga nije tražio, a dok rezultat živi, niko ga ni neće vratiti bez izričitog poziva.</p>`],
      ["Od tekstova do dužina", `<p>Kod <code>names.into_iter().map(|s| s.len()).collect()</code> je odnos još gori: <code>String</code> ima 24 bajta, a <code>usize</code> 8. Slova se vrate, a tabela ostane, pa niz od 100 dužina ima kapacitet 300. Test: <code>lengths_keep_the_table</code>.</p>`],
      ["Kada to smeta", `<p>Kad je polazni niz velik i kratkog veka, a rezultat mali i ostaje. Dokumentacija opisuje baš to, na nizu od 1024 broja iz koga se zadrži jedanaest, i predlaže <code>shrink_to_fit</code> pre odlaganja. Šta taj poziv košta i kada ga preskočiti: <a href="../vec_shrink/index.html">Shrinking a Vec</a>.</p>`],
      ["Rezultat koji ne može da ima višak", `<p><code>collect::&lt;Box&lt;[u32]&gt;&gt;()</code> vraća oblik bez kapaciteta, pa višak otpada usput, uz jednu promenu veličine. Test: <code>a_boxed_slice_has_no_spare_room</code>.</p>`],
      ["Kad se bajtovi ne podele tačno", `<p>Tri elementa po 12 bajtova su 36, a u to staje četiri i po elementa od 8. Blok se tada na kraju skrati na 32 bajta, uz jedan zahtev. Test: <code>a_remainder_is_cut_off</code>.</p>`],
    ],
    frames({ nums: a }) {
      const n = a.length, flat = a.flatMap((x) => [x, 3]), cells = [...flat], b = (c, o) => block("v", `blok: ${n} · 8 = ${8 * n} B`, c, 2 * n, o), C = "v.into_iter().map(|[p, q]| p * q).collect();", done = a.map((x) => 3 * x);
      const f = [
        start(`Cene su ${code(a.join(", "))}, a od svake stvari se uzimaju po tri.`),
        { stack: [run(vec("v", n, n, "v", ON))], heap: [b(flat)], count: [1, 0], hl: ["nums.iter().map(|x| [*x, 3]).collect();"], say: `Elemenata je ${code(n)}, svaki od 8 bajtova. Na slici svaki zauzima dva polja: cena, pa količina.` },
        { stack: [run(vec("v", n, n, "v"), before(ON))], heap: [b(flat)], count: [1, 0], hl: [BEFORE], say: `Pamti se adresa.` },
      ];
      a.forEach((x, i) => {
        cells[i] = 3 * x;
        const on = {};
        for (let j = 0; j < 2 * i; j++) on[j] = j < i ? "found" : "dim";
        on[2 * i] = on[2 * i + 1] = "active"; on[i] = "found";
        f.push({ stack: [run(gone, before()), collect(i + 1)], heap: [b([...cells], { on })], count: [1, 0], hl: [C], say: i === 0 ? `Pročitan je prvi par, a ${code(`${x} · 3 = ${3 * x}`)} staje na mesto njegove cene. Poravnanje je isto, 4, a novi element je manji, pa upis ne može da prestigne čitanje.` : i === 1 ? `Drugi par je na poljima 2 i 3, a rezultat ide na polje 1. To polje je pročitano korak ranije.` : `Čita se par sa polja ${2 * i} i ${2 * i + 1}, upisuje na polje ${i}. Razmak je sve veći.` });
      });
      f.push({ stack: [run(gone, before(), vec("out", n, 2 * n, "v", ON))], heap: [b(done)], count: [1, 0], hl: [C], say: `Dužina je ${code(n)}, a kapacitet ${code(2 * n)}. Blok je isti, a element je upola manji, pa ih u njega staje dvaput više.` });
      f.push({ stack: [run(gone, before(), vec("out", n, 2 * n, "v"), same("true", ON))], heap: [b(done)], count: [1, 0], hl: [SAME], say: `Adresa se nije promenila.` });
      f.push({ stack: [], heap: [b(done, FREED)], count: [1, 1], answer: `${2 * n} true`, hl: [OUT], say: `Za ovako mali niz je svejedno. Kad rezultat ostaje da živi, a polazni niz je bio ogroman, polovina bloka stoji zauzeta ni zbog čega.` });
      return f;
    },
  };

  const alignment = {
    id: "poravnanje", tab: "4. Drugo poravnanje", name: "u32 u [u8; 4]", file: "alignment", title: "Isti broj bajtova, a blok ipak nov", ...pic(300),
    lead: "Element ima 4 bajta i pre i posle, a na ovom računaru i isti sadržaj. Ovde se blok ne zadržava zbog toga kako će jednog dana biti vraćen.",
    pro: "Svaki blok se vraća sa istim opisom sa kojim je i tražen", con: "Naizgled besplatno pretvaranje traži nov blok i prepisivanje",
    article: [
      ["Blok pamti i svoje poravnanje", `<p>Alokator dobija veličinu i poravnanje i kad se blok traži i kad se vraća. Dokumentacija za <code>GlobalAlloc::dealloc</code> traži da opis bude isti oba puta. <code>Vec&lt;[u8; 4]&gt;</code> bi blok vratio kao poravnat na 1, a tražen je kao poravnat na 4.</p>`],
      ["Važi u oba smera", `<p>Iz <code>[u8; 4]</code> u <code>u32</code> nije dovoljno ni to što je blok velik: njegova adresa ne mora ni da bude deljiva sa 4. Nov blok se dobija i kad se <code>u64</code> pretvara u <code>u32</code>, a <code>u32</code> u <code>u16</code>, iako je rezultat manji. Test: <code>another_alignment_is_another_block</code>.</p>`],
      ["Kad se bajtovi samo čitaju", `<p>Tada nov niz ne treba. <code>v.iter().flat_map(|x| x.to_le_bytes())</code> daje bajt po bajt bez ijednog zahteva alokatoru. Šta je poravnanje i ko ga određuje: <a href="../alignment/index.html">Alignment</a>.</p>`],
    ],
    frames({ nums: a }) {
      const n = a.length, b = (o) => block("v", `stari blok: ${4 * n} B${o?.freed ? "" : ", poravnanje 4"}`, a, n, o), nb = (c, o) => block("o", `novi blok: ${4 * n} B${o?.freed ? "" : ", poravnanje 1"}`, c, n, o), C = "v.into_iter().map(u32::to_le_bytes).collect();";
      return [
        start(`Brojevi treba da postanu bajtovi, na primer za slanje. ${code("to_le_bytes")} od jednog broja pravi niz od četiri bajta.`),
        { stack: [run(vec("v", n, n, "v", ON))], heap: [b()], count: [1, 0], hl: [MAKE], say: `Blok je tražen sa dva podatka: veličina ${code(4 * n)}, i adresa deljiva sa 4, jer tako traži ${code("u32")}.` },
        { stack: [run(vec("v", n, n, "v"), before(ON))], heap: [b()], count: [1, 0], hl: [BEFORE], say: `Pamti se adresa.` },
        { stack: [run(gone, before()), collect(0)], heap: [b()], count: [1, 0], hl: [C], say: `Veličina se slaže, 4 i 4. Poravnanje ne: ${code("[u8; 4]")} sme da stoji na svakoj adresi, pa je njegovo 1.` },
        { stack: [run(gone, before()), collect(0, [vec("rezultat", 0, n, "o", ON)])], heap: [b(), nb([])], count: [2, 0], hl: [C], say: `Blok mora da se vrati sa istim opisom sa kojim je tražen. Novi vlasnik bi rekao „poravnanje 1“, i to bi bilo pogrešno. Zato se traži nov blok.` },
        { stack: [run(gone, before()), collect(n, [vec("rezultat", n, n, "o")])], heap: [b(), nb(a, { on: all(n, "found") })], count: [2, 0], hl: [C], say: `Prepisuje se svih ${code(n)}. Na slici u svakom polju piše vrednost; u novom bloku je to po četiri zasebna bajta.` },
        { stack: [run(gone, before(), vec("out", n, n, "o", ON))], heap: [b(FREED), nb(a)], count: [2, 1], hl: [C], say: `Stari blok se vraća, sa starim opisom.` },
        { stack: [run(gone, before(), vec("out", n, n, "o"), same("false", ON))], heap: [b(FREED), nb(a)], count: [2, 1], hl: [SAME], say: `Sadržaj je isti, a adresa nije.` },
        { stack: [], heap: [b(FREED), nb(a, FREED)], count: [2, 2], answer: `${n} false`, hl: [OUT], say: `Uporedi sa prvim programom: i tamo je element imao 4 bajta. Presudilo je poravnanje.` },
      ];
    },
  };

  const ERR = "E0505: v se ne može predati dok ga first gleda";
  const wrong = {
    id: "greska", tab: "5. E0505", name: "Pogled na polazni niz", file: "view_of_the_source", fails: "E0505", title: "Pogled bi preživeo, a broj ne bi", ...pic(290),
    lead: "Pogled na prvi broj uzet je pre pretvaranja, a čita se posle. Pošto blok ostaje isti, adresa bi i dalje bila dobra. Baš zato bi greška bila nevidljiva.",
    pro: "Odbijeno je bez obzira na to da li bi blok bio sačuvan", con: "Vrednost koja treba posle mora da se prepiše pre into_iter",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0505]: cannot move out of \`v\` because it is borrowed</code>. Obeleženi su <code>&amp;v[0]</code>, zatim <code>v</code> ispred <code>into_iter</code>, i <code>*first</code>. Poruka ne pominje ni blok ni upis: dovoljno je da je vlasnik predat.</p>`],
      ["Dva kvara, jedno pravilo", `<p>Ovde bi pogled čitao pogrešan broj. Da je rezultat <code>u64</code>, stari blok bi bio oslobođen, i čitalo bi se mesto koje više nije naše. Koji od ta dva kvara bi se desio, zavisi od tipova i od izdanja Rusta. Pravilo o pozajmici ne zavisi ni od čega od toga.</p>`],
      ["Kako se popravlja", `<ul><li>Prepiši broj: <code>let first = v[0];</code>. To je drugi primer u <code>lib.rs</code>.</li><li>Ako treba ceo stari niz, koristi <code>v.iter()</code>. Tada rezultat dobija svoj blok, a <code>v</code> ostaje.</li></ul>`],
      ["Ista zamka u baferu", `<p>Tamo blok zadržava <code>clear</code>, a ne <code>collect</code>, pa je greška E0502: <a href="../vec_reuse/index.html#greska">Reusing a Vec</a>.</p>`],
    ],
    frames({ nums: a }) {
      const n = a.length, b = (c, o) => block("v", `blok: ${n} · 4 = ${4 * n} B`, c, n, o), ten = a.map((x) => 10 * x), first = (o) => v("first", "adresa", { to: "v", borrow: true, size: 8, ...o }), C = "v.into_iter().map(|x| x * 10).collect();";
      return [
        start("Prvi broj, stari i novi, treba sabrati na kraju."),
        { stack: [run(vec("v", n, n, "v", ON))], heap: [b(a)], count: [1, 0], hl: [MAKE], say: `Polazni niz.` },
        { stack: [run(vec("v", n, n, "v"), first(ON))], heap: [b(a, { on: { 0: "active" } })], count: [1, 0], hl: ["let first = &v[0];"], say: `${code("first")} pokazuje na ${code(a[0])}, pravo u blok.` },
        { stack: [run(vec("v", n, n, "v", BAD), first())], heap: [b(a)], count: [1, 0], error: ERR, hl: [C], say: `${code("into_iter")} preuzima ${code("v")}, a ${code("first")} se koristi i posle. Prevodilac staje ovde.` },
        { stack: [run(gone, first({ borrow: false, bad: true, ...BAD }), vec("out", n, n, "v", ON))], heap: [b(ten, { on: all(n, "found") })], count: [1, 0], error: ERR, hl: [C], say: `Da se prevede: tipovi su isti, pa bi novi brojevi bili upisani preko starih. ${code("first")} i dalje pokazuje na zauzeto mesto, sada tuđe.` },
        { stack: [run(gone, first({ borrow: false, bad: true, ...BAD }), vec("out", n, n, "v"))], heap: [b(ten, { on: { 0: "compare" } })], count: [1, 0], error: ERR, answer: "ne prevodi se: E0505", hl: ["*first + out[0]"], say: `Zbir bi bio ${code(20 * a[0])} umesto ${code(11 * a[0])}. Nema pada ni upozorenja, samo pogrešan broj.` },
      ];
    },
  };

  LC.start({
    title: "Collect in place", group: "Heap", home: "memory/index.html", strict: true,
    summary: "Kada into_iter().map().collect() zadrži isti blok na heap-u: odlučuju veličina i poravnanje elementa, a obećano nije ništa.",
    main: { param: "nums", arg: ({ nums }) => ({ name: "nums", kind: "slice", length: nums.length, lit: list(nums), shown: list(nums), value: list(nums) }) },
    input: {
      fields: [{ id: "nums", label: "brojevi", size: 16 }],
      presets: [{ label: "Četiri broja", values: { nums: "3, 8, 5, 9" } }, { label: "Dva broja", values: { nums: "7, 2" } }, { label: "Pet brojeva", values: { nums: "1, 6, 4, 9, 2" } }],
      parse({ nums }) {
        const a = nums.split(",").map((t) => t.trim()).filter(Boolean);
        if (a.length < 2 || a.length > 5 || !a.every((t) => /^[1-9]$/.test(t))) throw new Error("Od 2 do 5 jednocifrenih brojeva, od 1 do 9, odvojenih zarezom.");
        return { nums: a.map(Number) };
      },
      random: (rnd) => ({ nums: Array.from({ length: 2 + Math.floor(rnd() * 4) }, () => 1 + Math.floor(rnd() * 9)) }),
      valid: ({ nums: a }, answer, { id }) => answer === { isti_blok: `${a.length} true`, veci_tip: `${a.length} false`, manji_tip: `${2 * a.length} true`, poravnanje: `${a.length} false`, greska: "ne prevodi se: E0505" }[id],
    },
    scenes: [sameSize, wider, narrower, alignment, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Lep dobitak, ali ne i obećanje",
      verdict: () => `<p>Dokumentacija kaže da <code>collect</code> u <code>Vec</code> <b>sme</b> da upisuje preko polaznog bloka, i odmah dodaje da je to detalj izvedbe koji ne potpada pod obećanja o stabilnosti. Ovo je izmereno u izdanju 1.91:</p>
        <table><thead><tr><th>pretvaranje</th><th>veličina</th><th>poravnanje</th><th>blok</th><th>kapacitet, za n elemenata</th></tr></thead><tbody>
        <tr><td><code>u32</code> u <code>f32</code></td><td>4, 4</td><td>4, 4</td><td>isti</td><td>n</td></tr>
        <tr><td><code>[u32; 2]</code> u <code>u32</code></td><td>8, 4</td><td>4, 4</td><td>isti</td><td>2n</td></tr>
        <tr><td><code>String</code> u <code>usize</code></td><td>24, 8</td><td>8, 8</td><td>isti</td><td>3n</td></tr>
        <tr><td><code>u32</code> u <code>u64</code></td><td>4, 8</td><td>4, 8</td><td>nov</td><td>n</td></tr>
        <tr><td><code>u64</code> u <code>u32</code></td><td>8, 4</td><td>8, 4</td><td>nov</td><td>n</td></tr>
        <tr><td><code>u32</code> u <code>[u8; 4]</code></td><td>4, 4</td><td>4, 1</td><td>nov</td><td>n</td></tr></tbody></table>
        <ul><li><b>Piši lanac kako je najčitljivije.</b> Ako blok ostane, dobro; program mora da bude ispravan i kad ne ostane.</li>
        <li><b>Ako blok mora da ostane</b>, a tip se ne menja, koristi <code>for x in v.iter_mut()</code>. Tu nema novog niza, pa ni pitanja.</li>
        <li><b>Ako rezultat dugo živi</b>, pogledaj mu kapacitet i po potrebi pozovi <code>shrink_to_fit</code>.</li></ul>
        <p>Vreme nije mereno; proveravane su adrese, kapaciteti i broj zahteva.</p>`,
      article: [
        ["Koraci u lancu takođe odlučuju", `<p>Tip rezultata nije dovoljan. U istom izdanju, za <code>u32</code> u <code>u32</code>:</p>
          <table><thead><tr><th>blok ostaje</th><th>nov blok</th></tr></thead><tbody><tr>
          <td><code>map</code>, <code>filter</code>, <code>filter_map</code>, <code>enumerate</code> pa <code>map</code>, <code>zip</code> pa <code>map</code>, <code>skip</code>, <code>take</code>, i <code>collect</code> u <code>Result&lt;Vec&lt;_&gt;, _&gt;</code></td>
          <td><code>rev</code>, <code>chain</code>, <code>step_by</code>, <code>flat_map</code>, <code>Box&lt;dyn Iterator&gt;</code>, <code>drain(..)</code>, <code>iter()</code></td></tr></tbody></table>
          <p>Testovi: <code>steps_that_keep_it</code> i <code>steps_that_lose_it</code>. Spisak nije pravilo za pamćenje, nego pokazuje da mala izmena lanca može da promeni broj zahteva.</p>`],
        ["Lanac koji je već načet", `<p>Kad između <code>into_iter()</code> i <code>collect()</code> nema nijednog koraka, važi još jedan uslov. Od niza sa 8 brojeva potrošena su 4, pa <code>collect</code>: ostatak se pomeri na početak istog bloka, i kapacitet je 8. Potrošeno je 5: preostala tri dobiju nov blok, kapaciteta 4. Test: <code>a_started_iterator</code>.</p>`],
        ["Zašto test, a ne poverenje", `<p>Ako ti je zauzeće memorije zaista važno, napiši test koji broji zahteve ili poredi kapacitet, kao na ovoj stranici. Kad novo izdanje promeni ponašanje, test će to reći. Ispravnost programa na ovo nikad ne sme da se osloni.</p>`],
        ["Povezane stranice", `<ul><li><a href="../iterator_chains/index.html"><b>Iterator chains</b></a>: šta je lanac, i isti blok uz <code>filter</code>.</li>
          <li><a href="../vec_shrink/index.html"><b>Shrinking a Vec</b></a>: šta uraditi sa kapacitetom koji je ostao.</li>
          <li><a href="../vec_reuse/index.html"><b>Reusing a Vec</b></a>: isti blok kroz više krugova, ali namerno.</li>
          <li><a href="../alignment/index.html"><b>Alignment</b></a>: odakle poravnanje i zašto postoji.</li>
          <li><a href="../allocator/index.html"><b>What the allocator does</b></a>: kome se blok vraća.</li>
          <li><a href="../for_loop/index.html"><b>for loop: v, &amp;v and &amp;mut v</b></a>: <code>iter_mut</code> kao petlja.</li>
          <li><a href="../../rust_patterns/collect_result/index.html"><b>Collect into Result</b></a>: <code>collect</code> koji može da ne uspe.</li>
          <li><a href="../../concepts/into-iter.html"><b>into_iter</b></a>: kao pojam.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#allocation-behavior" target="_blank" rel="noopener">Allocation behavior</a> za <code>collect</code> u <code>Vec</code>, <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#method.shrink_to_fit" target="_blank" rel="noopener">shrink_to_fit</a>, <a href="https://doc.rust-lang.org/std/alloc/trait.GlobalAlloc.html#tymethod.dealloc" target="_blank" rel="noopener">GlobalAlloc::dealloc</a> i <a href="https://doc.rust-lang.org/error_codes/E0505.html" target="_blank" rel="noopener">E0505</a>.</p>`],
      ],
    },
  });
})();
