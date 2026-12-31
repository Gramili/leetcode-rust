// Large arrays and the stack: stanja memorije red po red (LC.memory), a ispod njih koliko mesta okvir traži (LC.lifeline, red sa `parts`).
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const START = "pub fn run(color: u8) -> u32 {", SIZE = 4096 * 4096, SIDE = 4096, FULL = "pada: stack overflow";
  const slice = (name, o) => v(name, "ptr, len 4096²", { to: "h", ...o });
  const block = (c, on = {}, o = {}) => ({ id: "h", title: "platno: 16 MiB", cells: [c, c, c, "…", c, c], on: { 3: "ghost", ...on }, ...o }), ENDS = { 0: "active", 5: "active" }, ALL = { 0: "active", 1: "active", 2: "active", 4: "active", 5: "active" };
  const plain = (H) => ({ height: H, draw: (f) => LC.memory(f, H) });
  /** Traka ispod crteža: jedno polje je `step` MiB. Svi delovi se vide odmah, pa `at` stoji iza poslednje kolone. */
  const gauge = (cols, step, legend) => (parts) => ({ life: { title: "mesto na stack-u, u MiB", legend, cols: Array.from({ length: cols }, (_, i) => String((i + 1) * step)), at: cols,
    rows: [{ name: "granica: 8 MiB", parts: Array.from({ length: cols }, (_, i) => ((i + 1) * step <= 8 ? "ima" : null)) }, { name: "okvir od run", parts: Array.from({ length: cols }, (_, i) => parts[i] ?? null) }] } });
  const gauged = (H) => ({ height: H + LC.lifeline.height(2), draw: (f) => [...LC.memory(f, H), ...LC.lifeline(f.life, H)] });
  const three = (...names) => names.flatMap((n) => [n, n, n]);

  const direct = {
    id: "box", tab: "1. Box::new([..])", name: "Box::new nad nizom", file: "boxed_array", crashes: "has overflowed its stack", title: "Cilj je heap, a put vodi preko stack-a", ...gauged(210),
    lead: "Platno od 16 MiB ne staje na stack, pa je stavljeno u <code>Box</code>. Program ipak pada, jer niz mora da postoji pre nego što ga <code>Box::new</code> dobije.",
    pro: "Radi dok je niz mali", con: "Bez optimizacije niz prvo zauzme stack, celom dužinom",
    article: [
      ["Box::new je obična funkcija", `<p><code>Box::new(x)</code> prima vrednost, traži mesto na heap-u i vrednost tamo prepiše. Kao i kod svake funkcije, argument se računa <b>pre</b> poziva. Izraz <code>[color; SIZE]</code> je zato privremena vrednost u okviru onoga ko poziva, a taj okvir je na stack-u.</p>`],
      ["Zašto pad dolazi pre prvog reda", `<p>Mesto za privremene vrednosti se ne dodaje usput. Okvir se odvaja jednom, na ulazu u funkciju, za sve što će u njoj zatrebati. Zato se program prekine već na ulazu u <code>run</code>: ispis stavljen kao prvi red te funkcije se ne pojavi. Šta je sve u okviru, pokazuje <a href="../stack_frames/index.html">Function calls and stack frames</a>.</p>`],
      ["Sa optimizacijom prolazi", `<p>Isti program preveden sa <code>rustc -O</code> na ovom računaru (rustc 1.91.1, x86-64) ne padne: prevodilac izbaci međukorak i niz ne zauzme stack. To je optimizacija, a ne pravilo jezika. Program koji radi samo kao <code>release</code> pada pri razvoju i u testovima, a sme da padne i sa drugim izdanjem prevodioca.</p>`],
      ["Isto važi za strukturu", `<p><code>Box::new(Image { width: 4096, dots: [0; SIZE] })</code> ima isti problem, samo se teže vidi: niz je polje, pa se u pozivu ne ističe. Neka takvo polje bude <code>Box&lt;[u8]&gt;</code>. Struktura tada na stack-u ima 24 bajta (širina, adresa i dužina), a niz se pravi kao u drugom programu.</p>`],
      ["Nije kriva funkcija", `<p>Kad se isti kod pusti u niti sa stack-om od 24 MiB, izračuna tačan zbir. Test: <code>a_bigger_stack_is_enough</code>. Veći stack ovde ipak nije pravo rešenje, jer drugi program traži manje od jednog KiB.</p>`],
    ],
    frames({ color: c }) {
      const g = gauge(8, 2, "jedno polje: 2 MiB"), NEW = "let canvas = Box::new([color; SIZE]);", half = Array(4).fill("niz"), whole = Array(8).fill("niz");
      const temp = (o) => v("[color; SIZE]", "16 MiB", o), later = (o) => v("canvas", "adresa, tek dolazi", o);
      return [
        { stack: [run()], heap: [], count: [0, 0], ...g([]), hl: [START], say: `Treba platno od 4096 × 4096 tačaka, svaka boje ${code(c)}. Glavna nit ovde ima stack od 8 MiB. Pre nego što ${code("run")} krene, treba joj odvojiti okvir, pa se sabira šta sve u njemu mora da stoji.` },
        { stack: [run(later(ON))], heap: [], count: [0, 0], ...g([]), hl: [NEW], say: `${code("canvas")} je samo adresa, osam bajtova. Da je to sve, okvir bi bio mali.` },
        { stack: [run(later(), temp(ON))], heap: [], count: [0, 0], ...g(half), hl: [NEW], say: `Ali u zagradi stoji ${code("[color; SIZE]")}. ${code("Box::new")} prima gotovu vrednost, pa niz mora da postoji <b>pre poziva</b>, u okviru od ${code("run")}. Prvih 8 MiB niza već stiže do granice.` },
        { stack: [run(later(), temp(BAD))], heap: [], count: [0, 0], ...g(whole), hl: [NEW], say: `Ceo niz ima 4096 · 4096 = ${code(SIZE)} bajtova, dakle 16 MiB. To je dvaput više nego što ceo stack ima. Na heap-u bi mesta bilo, ali dotle se ne stiže.` },
        { stack: [run(later(), temp(BAD))], heap: [], count: [0, 0], ...g(whole), error: "stack overflow: okvir traži 16 MiB, a granica je 8", crash: "stack overflow", answer: FULL, hl: [START], say: `Program se prekida na ulazu u ${code("run")}, pre njenog prvog reda. ${code("Box::new")} nije ni pozvan: na heap-u nije zatražen nijedan bajt.` },
      ];
    },
  };

  const vec = {
    id: "vec", tab: "2. vec![..]", name: "vec! i into_boxed_slice", file: "from_vec", title: "Mesto prvo, pa tek onda sadržaj", ...plain(250),
    lead: "<code>vec![color; SIZE]</code> dobija jednu tačku i broj ponavljanja. Prvo traži mesto na heap-u, pa ga tamo popuni. Niz na stack-u nikad ne postoji.",
    pro: "Isto radi sa optimizacijom i bez nje; dužina sme da se sazna i dok program radi", con: "Dužina više nije u tipu, pa pogrešna dužina ne smeta prevodiocu",
    article: [
      ["Liči na niz, a nije", `<p>Zapis <code>[color; SIZE]</code> znači „vrednost od SIZE bajtova“. Zapis <code>vec![color; SIZE]</code> liči na njega, ali ga ne sadrži: makro funkciji preda <code>color</code> i <code>SIZE</code>, dakle jedan bajt i jedan broj. Zato na stack-u nema šta da se nagomila.</p>`],
      ["Koliko stack-a troši", `<p>Test <code>frame_sizes</code> meri rastojanje na stack-u u neoptimizovanom programu. Sa <code>Box::new([..])</code> je 16 MiB, a ovako manje od 1 KiB. Zato isti program radi i u niti sa manjim stack-om.</p>`],
      ["Čemu into_boxed_slice", `<p><code>Vec</code> sme da raste, a platno ne treba. <code>into_boxed_slice</code> odbacuje kapacitet, pa ostaju adresa i dužina, i iz tipa se vidi da broj tačaka ostaje isti. Kad je kapacitet jednak dužini, kao ovde, tačke se ne pomeraju (test <code>conversions_keep_the_block</code>). Ako ti višak ne smeta, slobodno zadrži <code>Vec</code>. Razlika je opisana na stranici <a href="../array_vec_slice/index.html">Array, Vec and boxed slice</a>.</p>`],
      ["Dužina iz podataka", `<p>U <code>[u8; n]</code> dužina <code>n</code> mora da se zna pri prevođenju. U <code>vec![0; n]</code> sme da stigne iz zaglavlja slike. Tada je proveri pre poziva: ko pošalje ogroman broj, traži od programa isto toliko memorije.</p>`],
    ],
    frames({ color: c }) {
      const MADE = "let canvas = vec![color; SIZE].into_boxed_slice();";
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: `Isto platno, a okvir je mali: u njemu će biti samo adresa i dužina. Ulaz u funkciju prolazi.` },
        { stack: [run(v("canvas", "tek dolazi"))], heap: [{ ...block(c), cells: ["", "", "", "…", "", ""], on: { 0: "ghost", 1: "ghost", 2: "ghost", 3: "ghost", 4: "ghost", 5: "ghost" } }], count: [1, 0], hl: [MADE], say: `Prvo se na heap-u traži mesto za ${code(SIZE)} bajtova. Sadržaja još nema nigde, ni ovde ni na stack-u.` },
        { stack: [run(slice("canvas", ON))], heap: [block(c, ALL)], count: [1, 0], hl: [MADE], say: `Boja ${code(c)} se upisuje pravo na heap, tačku po tačku. Zatim ${code("into_boxed_slice")} odbacuje kapacitet, pa u ${code("canvas")} ostaju adresa i dužina, 16 bajtova. Dužina 4096² je onih ${SIZE}.` },
        { stack: [run(slice("canvas")), { name: "corners", vars: [slice("canvas", { borrow: true, ...ON }), v("last", SIZE - 1, ON)] }], heap: [block(c, ENDS)], count: [1, 0], hl: ["let last = canvas.len() - 1;", "u32::from(canvas[0]) + u32::from(canvas[last])"], say: `${code("corners")} dobija pogled na isto platno i čita prvu i poslednju tačku: ${c} + ${c} = ${code(2 * c)}.` },
        { stack: [], heap: [block(c, undefined, FREED)], count: [1, 1], answer: String(2 * c), hl: [START], say: `Rezultat je ${code(2 * c)}. Platno se oslobađa odjednom, jer je to jedan blok.` },
      ];
    },
  };

  const array = {
    id: "nazad_u_niz", tab: "3. Box<[u8; N]>", name: "Nazad u niz", file: "back_to_array", title: "Dužina se vraća u tip, a bajtovi miruju", ...plain(290),
    lead: "Ponekad treba baš niz, jer tada dužinu proverava prevodilac. <code>try_into</code> od isečka u <code>Box</code>-u napravi niz u <code>Box</code>-u, bez prepisivanja.",
    pro: "Dužina je opet u tipu, a stack ostaje prazan", con: "Prelaz može da ne uspe, pa ta mogućnost mora da se obradi",
    article: [
      ["Šta se u stvari menja", `<p>Adresa bloka ostaje ista. Iz promenljive nestaje dužina, jer je sada u tipu, pa pokazivač sa 16 padne na 8 bajtova. Oboje proverava test <code>conversions_keep_the_block</code>.</p>`],
      ["Kada try_into ne uspe", `<p>Kad dužina nije tačno <code>SIZE</code>. Tada <code>Err</code> nosi isti isečak nazad, pa ništa nije izgubljeno (test <code>a_wrong_length_is_an_error</code>). Ovde je <code>expect</code> u redu, jer je dužina napisana red iznad. Kad dužina stiže iz fajla, grešku vrati pozivaocu.</p>`],
      ["Kada je niz u Box-u bolji od isečka", `<p>Kad je dužina osobina programa, a ne podataka: tabela od tačno 65 536 mesta, stranica od 4096 bajtova. Funkcija koja traži <code>&amp;[u8; SIZE]</code> ne može da dobije kraće platno. Prevodilac tada odbija i stalan indeks van granica.</p>`],
      ["Kad ga izvadiš, opet je na stack-u", `<p><code>let a = *canvas;</code> prepisuje svih 16 MiB u okvir funkcije, i problem se vraća. Sa nizom u <code>Box</code>-u radi se kroz pogled: <code>&amp;canvas</code> ili <code>&amp;mut canvas</code>.</p>`],
      ["Šta je sa Box::new_uninit", `<p><code>Box::&lt;[u8; SIZE]&gt;::new_uninit()</code> traži mesto bez upisivanja. Ali ako se zatim pozove <code>b.write([color; SIZE])</code>, niz opet nastaje kao argument, i na ovom računaru program bez optimizacije padne isto kao prvi. Mora da se puni deo po deo, a to traži <code>unsafe</code>; vidi <a href="../uninitialized_memory/index.html">Uninitialized memory</a>.</p>`],
    ],
    frames({ color: c }) {
      const gone = v("slice", "", { moved: true }), fixed = (o) => v("canvas", "adresa", { to: "h", ...o }), TRY = "slice.try_into()";
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: `Cilj je tip ${code("Box<[u8; SIZE]>")}, onaj isti koji je u prvom programu srušio sve. Samo se do njega ide drugim putem.` },
        { stack: [run(slice("slice", ON))], heap: [block(c, ALL)], count: [1, 0], hl: ["let slice = vec![color; SIZE].into_boxed_slice();"], say: `Platno nastaje na heap-u, kao malopre. Uz adresu stoji dužina, jer tip ${code("[u8]")} ne kaže koliko je tačaka.` },
        { stack: [run(slice("slice", ON))], heap: [block(c, { 0: "seen" }, { text: "dužina odgovara: 16777216" })], count: [1, 0], hl: [TRY], say: `${code("try_into")} poredi jedan jedini broj: dužinu iz ${code("slice")} sa ${code("SIZE")} iz tipa. Tačke ne gleda.` },
        { stack: [run(gone, fixed(ON))], heap: [block(c)], count: [1, 0], hl: [TRY], say: `Isti je, pa ${code("canvas")} preuzima blok. Dužina je sada u tipu, i na stack-u ostaje samo adresa: 8 bajtova umesto 16. Na heap-u se ništa nije pomerilo.` },
        { stack: [run(gone, fixed()), { name: "corners", vars: [fixed({ borrow: true, ...ON })] }], heap: [block(c, ENDS)], count: [1, 0], hl: ["u32::from(canvas[0]) + u32::from(canvas[SIZE - 1])"], say: `Pogled ${code("&[u8; SIZE]")} je takođe samo adresa. Poslednji indeks se zna pri prevođenju, i ne čita se iz promenljive.` },
        { stack: [], heap: [block(c, undefined, FREED)], count: [1, 1], answer: String(2 * c), hl: [START], say: `Rezultat je ${code(2 * c)}, a blok se oslobađa.` },
      ];
    },
  };

  const rows = {
    id: "redovi", tab: "4. Red po red", name: "Vec redova", file: "by_rows", title: "Uzorak od 4 KiB, prepisan 4096 puta", ...plain(290),
    lead: "Kad je zgodnije pisati <code>canvas[y][x]</code>, niz može da bude jedan red. Na stack-u tada nastaje samo taj red, a ne celo platno.",
    pro: "Dva indeksa, jedan blok, i mali okvir", con: "Širina reda mora da se zna pri prevođenju",
    article: [
      ["Gde je granica", `<p>I ovde argument nastaje na stack-u, isto kao u prvom programu. Razlika je u veličini: 4096 bajtova umesto ${SIZE}. Pitanje dakle nije „da li je niz na stack-u“, nego <b>koliki</b> je.</p>`],
      ["Jedan blok, a ne 4096", `<p>Elementi <code>Vec</code>-a su sami redovi, a ne adrese redova. Zato leže jedan do drugog, i razmak između početaka dva reda je tačno 4096 bajtova (test <code>rows_are_one_block</code>). <code>canvas.as_flattened()</code> daje isto platno kao jedan niz tačaka, bez kopije. <code>Vec&lt;Vec&lt;u8&gt;&gt;</code> bi imao poseban blok za svaki red; vidi <a href="../nested_flat_vec/index.html">Nested and flat Vec</a>.</p>`],
      ["Kada ne može ovako", `<p>Kad širina stiže iz podataka. Tada jedan <code>Vec&lt;u8&gt;</code> i račun <code>y * width + x</code>.</p>`],
      ["Zamka: spoljašnji niz", `<p><code>Box::new([[color; SIDE]; SIDE])</code> izgleda skoro isto, ali je spoljašnji niz opet cela vrednost od 16 MiB. Mali okvir daje samo <code>vec!</code> spolja.</p>`],
    ],
    frames({ color: c }) {
      const MADE = "let canvas = vec![[color; SIDE]; SIDE];", row = (o) => v("[color; SIDE]", "4 KiB", o), own = (o) => v("canvas", `ptr, len ${SIDE}, cap ${SIDE}`, { to: "h", ...o });
      const table = (n, o = {}) => ({ id: "h", title: "4096 redova po 4 KiB", cells: ["red", "red", "red", "…", "red", "red"], on: Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => [i, i === 3 ? "ghost" : i < n ? "active" : "ghost"])), ...o });
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: `Isto platno od 16 MiB, ali složeno od redova: ${SIDE} redova po ${SIDE} tačaka.` },
        { stack: [run(row(ON))], heap: [], count: [0, 0], hl: [MADE], say: `Unutrašnji niz je uzorak, i on <b>jeste</b> na stack-u. Ima ${SIDE} bajtova, dakle 4 KiB, što je oko dvehiljaditog dela stack-a od 8 MiB.` },
        { stack: [run(row(ON))], heap: [table(1)], count: [1, 0], hl: [MADE], say: `Na heap-u se odjednom traži mesto za sve redove, i uzorak se prepiše u prvi.` },
        { stack: [run(own(ON))], heap: [table(6)], count: [1, 0], hl: [MADE], say: `Isto i za ostale. Uzorak više ne treba. ${code("len")} je ${SIDE}, jer su elementi redovi, a ne tačke.` },
        { stack: [run(own()), { name: "corners", vars: [v("canvas", `ptr, len ${SIDE}`, { to: "h", borrow: true, ...ON }), v("last", SIDE - 1, ON)] }], heap: [table(0, { on: { 0: "active", 1: "seen", 2: "seen", 3: "ghost", 4: "seen", 5: "active" } })], count: [1, 0], hl: ["u32::from(canvas[0][0]) + u32::from(canvas[last][SIDE - 1])"], say: `Prva tačka prvog reda i poslednja tačka poslednjeg: ${c} + ${c} = ${code(2 * c)}. Dva indeksa, a nijedan skok kroz dodatnu adresu.` },
        { stack: [], heap: [table(0, { on: undefined, ...FREED })], count: [1, 1], answer: String(2 * c), hl: [START], say: `Rezultat je ${code(2 * c)}. Oslobađa se jedan blok, ma koliko redova bilo.` },
      ];
    },
  };

  const copies = {
    id: "kopije", tab: "5. Kopije", name: "Niz po vrednosti", file: "copies", crashes: "has overflowed its stack", title: "Jedan staje, a četiri ne", ...gauged(320),
    lead: "Platno od 3 MiB staje na stack od 8 MiB. Program ipak pada: niz se funkcijama predaje po vrednosti, pa ih u istom okviru bude četiri.",
    pro: "Jedan niz od 3 MiB sam za sebe prolazi", con: "Svako predavanje po vrednosti dodaje još jedan primerak",
    article: [
      ["Odakle četiri primerka", `<p>Dva imaju ime: <code>canvas</code> i <code>framed</code>. Preostala dva su argumenti. <code>[u8; SIZE]</code> je <code>Copy</code>, pa poziv dobija sopstveni primerak, da original ostane netaknut. Bez optimizacije prevodilac za svaki od njih odvoji mesto u okviru od <code>run</code>, i to unapred.</p>`],
      ["Izmereno, a ne pretpostavljeno", `<p>Test <code>frame_sizes</code> pušta isti oblik u niti sa stack-om od 24 MiB i meri koliko je daleko sledeći okvir: 12 MiB. Sa pogledima umesto vrednosti je 3 MiB. Tačan broj primeraka zavisi od izdanja prevodioca. Sa <code>-O</code> program na ovom računaru prođe, jer se suvišni primerci izbace.</p>`],
      ["Popravka bez heap-a", `<p>Predaj pogled: <code>fn with_frame(canvas: &amp;mut [u8; SIZE])</code> i <code>fn corners(canvas: &amp;[u8; SIZE])</code>. Tada postoji jedan primerak, i svaki poziv dobija osam bajtova.</p>`],
      ["Popravka za svaku veličinu", `<p>I 3 MiB je previše za nit čiji je stack 2 MiB, a toliko niti iz <code>std</code> dobijaju ako se ne traži drugačije. Ista funkcija tada pada čim se pozove iz niti ili iz testa. Granice po nitima su na stranici <a href="../thread_stacks/index.html">Thread stacks</a>. Za velike nizove zato <code>Vec</code> ili <code>Box&lt;[T]&gt;</code>: vlasništvo se premešta, a tačke miruju.</p>`],
      ["Kad se vrednost vraća", `<p>Vraćanje ne mora da pravi nov primerak, jer funkcija sme da piše pravo u mesto pozivaoca. Kada to uspe, a kada ne, pokazuje <a href="../return_values/index.html">Returning large values</a>.</p>`],
    ],
    frames({ color: c }) {
      const g = gauge(12, 1, "po 3 MiB za svaki primerak"), mib = (name, o) => v(name, "3 MiB", o), CALL = "let framed = with_frame(canvas);", LAST = "corners(framed)";
      const names = ["canvas", "kopija", "framed", "kopija"], parts = (n) => three(...names.slice(0, n)), A = (o) => mib("canvas", o), B = (o) => mib("argument za with_frame", o), C = (o) => mib("framed", o), D = (o) => mib("argument za corners", o);
      return [
        { stack: [run()], heap: [], count: [0, 0], ...g([]), hl: [START], say: `Platno je sada manje: 2048 × 1536 tačaka boje ${code(c)}, tačno 3 MiB. Granica je i dalje 8 MiB. Opet se sabira šta sve mora u okvir od ${code("run")}.` },
        { stack: [run(A(ON))], heap: [], count: [0, 0], ...g(parts(1)), hl: ["let canvas = [color; SIZE];"], say: `Prvi primerak je ${code("canvas")}. Da je samo on, program bi radio.` },
        { stack: [run(A(), B(ON))], heap: [], count: [0, 0], ...g(parts(2)), hl: [CALL], say: `Funkcija traži niz po vrednosti, a niz je ${code("Copy")}. Za argument zato nastaje <b>drugi primerak</b>. Zauzeto je 6 MiB.` },
        { stack: [run(A(), B(), C({ ...ON, ...BAD }))], heap: [], count: [0, 0], ...g(parts(3)), hl: [CALL], say: `I rezultat ima svoje ime i svoje mesto. Sa ${code("framed")} je 9 MiB, i granica je već pređena.` },
        { stack: [run(A(), B(), C(BAD), D(BAD))], heap: [], count: [0, 0], ...g(parts(4)), hl: [LAST], say: `Poslednji poziv traži još jedan primerak. Ukupno je 4 · 3 = 12 MiB za platno koje samo ima 3.` },
        { stack: [run(A(), B(), C(BAD), D(BAD))], heap: [], count: [0, 0], ...g(parts(4)), error: "stack overflow: okvir traži 12 MiB, a granica je 8", crash: "stack overflow", answer: FULL, hl: [START], say: `Ceo okvir se odvaja na ulazu, pa program pada pre prve obojene tačke. Nijedan pojedinačni red ne izgleda opasno; opasan je njihov zbir.` },
      ];
    },
  };

  LC.start({
    title: "Large arrays and the stack", group: "Stack", home: "memory/index.html", strict: true,
    summary: "Zašto Box::new([0; N]) ume da sruši program iako je cilj heap, i kako se veliki niz napravi tako da stack ostane prazan.",
    main: { param: "color", number: true, arg: ({ color: c }) => ({ name: "count", kind: "copy", lit: String(c), shown: String(c), value: c }) },
    input: {
      fields: [{ id: "color", label: "boja tačke", size: 4 }],
      presets: [{ label: "Boja 3", values: { color: "3" } }, { label: "Boja 1", values: { color: "1" } }, { label: "Boja 9", values: { color: "9" } }],
      parse({ color }) {
        if (!/^\s*[1-9]\s*$/.test(color)) throw new Error("Boja je broj od 1 do 9. Veličina platna je u kodu.");
        return { color: Number(color) };
      },
      random: (rnd) => ({ color: 1 + Math.floor(rnd() * 9) }),
      valid: ({ color: c }, answer, { id }) => answer === (["box", "kopije"].includes(id) ? FULL : String(c + c)),
    },
    scenes: [direct, vec, array, rows, copies],
    compare: {
      tab: "Pravila", verdictTitle: "Velik niz neka na heap-u i nastane",
      verdict: () => `<table><thead><tr><th>oblik</th><th>najviše na stack-u</th><th>bez optimizacije, 16 MiB</th><th>dužina</th></tr></thead><tbody>
        <tr><td><code>Box::new([x; N])</code></td><td>ceo niz</td><td>pada</td><td>u tipu</td></tr>
        <tr><td><code>vec![x; n].into_boxed_slice()</code></td><td>adresa i dužina, a usput i kapacitet</td><td>radi</td><td>zna se tek dok radi</td></tr>
        <tr><td>isto, pa <code>try_into()</code></td><td>adresa i dužina</td><td>radi</td><td>u tipu</td></tr>
        <tr><td><code>vec![[x; W]; H]</code></td><td>jedan red</td><td>radi</td><td>širina u tipu, visina ne</td></tr>
        <tr><td>niz po vrednosti kroz funkcije</td><td>po primerak za svaki poziv i ime</td><td>pada</td><td>u tipu</td></tr></tbody></table>
        <ul><li><b>Podrazumevano:</b> <code>vec![x; n]</code>, a <code>into_boxed_slice()</code> kad se dužina više neće menjati.</li>
        <li><b>Treba baš niz:</b> na to dodaj <code>try_into()</code>.</li>
        <li><b>Niz od nekoliko stotina bajtova:</b> ostavi ga na stack-u. Tu nema šta da se popravlja.</li></ul>
        <p>Brzina ovde nije merena.</p>`,
      article: [
        ["Kako da se ovo primeti ranije", `<p>Clippy ima pravilo <code>large_stack_arrays</code>, u grupi <code>pedantic</code>, pa se uključuje posebno. Za prvi program kaže:</p><pre>warning: allocating a local array larger than 16384 bytes
  = help: consider allocating on the heap with
          \`vec![color; N].into_boxed_slice()\`</pre><p>Pravilo <code>large_stack_frames</code> (grupa <code>nursery</code>) sabira ceo okvir funkcije. Pouzdano pomaže i jedan test koji funkciju pusti bez optimizacije: test ionako radi u niti čiji je stack 2 MiB.</p>`],
        ["Zašto ne samo povećati stack", `<p>Može, i za duboku rekurziju to ume da bude pravi izbor. Za veliki niz nije: granica se tada bira po najvećem nizu, a glavnoj niti je zadaje sistem, a ne program.</p>`],
        ["Kada je niz na stack-u bolji", `<p>Kad je mali i kratko živi: bafer od nekoliko KiB, matrica 4 × 4, brojač za 26 slova. Tada nema ni traženja ni oslobađanja memorije. Gornja granica ne postoji kao broj; pitaj koliko takvih okvira može da čeka u isto vreme, jer rekurzija svaki množi dubinom.</p>`],
        ["Povezane stranice", `<ul><li><a href="../array_vec_slice/index.html"><b>Array, Vec and boxed slice</b></a>: od čega se sastoji svaki od ova tri tipa.</li><li><a href="../recursion/index.html"><b>Recursion and stack overflow</b></a>: drugi put do istog pada, mnogo malih okvira umesto jednog velikog.</li><li><a href="../thread_stacks/index.html"><b>Thread stacks</b></a>: koliko stack-a ima glavna nit, a koliko ostale.</li><li><a href="../return_values/index.html"><b>Returning large values</b></a>: gde nastaje velika vrednost koju funkcija vraća.</li><li><a href="../virtual_memory/index.html"><b>Virtual memory and pages</b></a>: zašto zatraženih 16 MiB ne zauzme odmah i toliko RAM-a.</li><li><a href="../zeroed_allocation/index.html"><b>Zeroed allocation</b></a>: zašto veliki niz nula stigne odmah, i kada se to plati.</li><li><a href="../executable_sections/index.html"><b>What is in the executable</b></a>: isti niz kao <code>static</code>: kada poveća fajl, a kada ne.</li><li><a href="../future_size/index.html"><b>Future size</b></a>: veliki niz koji umesto na stack-u ostane u vrednosti koja čeka.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/boxed/struct.Box.html#method.new" target="_blank" rel="noopener">Box::new</a>, <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#method.into_boxed_slice" target="_blank" rel="noopener">Vec::into_boxed_slice</a> i <a href="https://doc.rust-lang.org/std/macro.vec.html" target="_blank" rel="noopener">vec!</a>.</p>`],
      ],
    },
  });
})();
