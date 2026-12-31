// Move, clone and copy: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const str = (name, t, cap, to, o) => v(name, `ptr, len ${t.length}, cap ${cap}`, { to, ...o });
  const block = (id, t, cap, o) => ({ id, title: "slova", cells: [...t], cap, ...o });
  const H = 270, draw = (f) => LC.memory(f, H), START = "pub fn run(text: &str) -> String {";
  const begin = (say) => ({ stack: [run()], heap: [], count: [0, 0], hl: [START], say });

  const moving = {
    id: "premestanje", tab: "1. Premeštanje", name: "Premeštanje", file: "moving", title: "let b = a: slova ostaju gde jesu", height: H,
    lead: "<code>String</code> je na stack-u samo adresa, dužina i kapacitet. Slova su na heap-u. Dodela prepiše ta tri broja, a staro ime prestane da važi.",
    pro: "Ne zavisi od dužine teksta: prepišu se tri broja", con: "Staro ime više ne može da se koristi",
    article: [
      ["Šta se zaista prepisuje", `
        <p>Na 64-bitnom računaru <code>String</code> na stack-u zauzima 24 bajta, ma koliko tekst bio dug. Premeštanje prepiše samo njih. Test <code>a_move_keeps_the_address</code> proverava da je adresa slova pre i posle ista.</p>`],
      ["Zašto a prestaje da važi", `
        <p>Ko poseduje tekst, taj ga i oslobađa. Da su <code>a</code> i <code>b</code> oba vlasnici, ista memorija bi se na kraju oslobodila dvaput. Rust to rešava tako što posle dodele postoji samo jedan vlasnik. Prevodilac to prati sam, pa dok program radi nema nikakve oznake „premešteno“ u ovako jednostavnom slučaju.</p>`],
      ["Isto važi za poziv funkcije", `
        <p><code>f(a)</code> je isto što i dodela parametru. Posle poziva vlasnik je funkcija, i tekst nestaje na njenom kraju, osim ako ga vrati.</p>`],
      ["Šta nije nacrtano", `
        <p>Ulaz <code>text</code>, koji pripada pozivaocu, i tekst koji <code>format!</code> napravi za rezultat. Brojač ispod slike zato broji samo ono što se vidi.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length;
      return [
        begin("Poziv funkcije pravi okvir na stack-u. Promenljivih još nema, a na heap-u ništa nije traženo."),
        { stack: [run(str("a", t, n, "h", { state: "active" }))], heap: [block("h", t, n)], count: [1, 0], hl: ["let a = String::from(text);"], say: `Traži se mesto za ${code(n)} bajtova i tamo se upisuju slova. Na stack-u ostaju adresa, dužina i kapacitet.` },
        { stack: [run(v("a", "", { moved: true }), str("b", t, n, "h", { state: "active" }))], heap: [block("h", t, n)], count: [1, 0], hl: ["let b = a;"], say: `Tri broja su prepisana u ${code("b")}. Strelica vodi na <b>isto mesto</b>, a ${code("a")} više nije vlasnik.` },
        { stack: [run(v("a", "", { moved: true }), str("b", t, n, "h", { state: "active" }))], heap: [block("h", t, n, { on: Array(n).fill("active") })], count: [1, 0], hl: ['format!("{b}!")'], say: `Čita se preko ${code("b")}. Ovde bi ${code("a")} bila greška pri prevođenju; to je četvrti program.` },
        { stack: [], heap: [block("h", t, n, { freed: true })], count: [1, 1], answer: `${t}!`, hl: ['format!("{b}!")'], say: `Kraj funkcije. ${code("b")} je jedini vlasnik, pa se slova oslobađaju tačno jednom. Za ${code("a")} nema šta da se uradi.` },
      ];
    },
    draw,
  };
  const cloning = {
    id: "kopija", tab: "2. clone", name: "clone", file: "cloning", title: "a.clone(): dva teksta, dva vlasnika", height: 300,
    lead: "<code>clone</code> traži novu memoriju i prepisuje slova. Posle toga su to dva nezavisna teksta, i izmena jednog ne dira drugi.",
    pro: "Oba imena važe, i svako menja svoj tekst", con: "Nova memorija i prepisivanje svih slova",
    article: [
      ["Zašto je clone uvek vidljiv", `
        <p>Rust nikad sam ne pravi ovakvu kopiju. Svako prepisivanje heap-a piše u kodu kao poziv, pa se trošak vidi pri čitanju. O tome kada je suvišan govori <a href="../../rust_patterns/borrow_not_clone/index.html">Borrow instead of clone</a>.</p>`],
      ["Zašto push seli tekst", `
        <p>Kopija dobije kapacitet jednak dužini, bez slobodnog mesta. Prvi <code>push</code> zato traži veće mesto, prepiše slova i pusti staro. Novi kapacitet je dvostruki, a najmanje 8. Te brojke proverava test <code>push_after_clone</code>; dokumentacija ih ne obećava.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, cap = Math.max(8, 2 * n), a = str("a", t, n, "h1"), h1 = block("h1", t, n, { title: "slova od a" });
      return [
        begin("Počinje isto: prazan okvir na stack-u."),
        { stack: [run({ ...a, state: "active" })], heap: [h1], count: [1, 0], hl: ["let a = String::from(text);"], say: `${code("a")} je vlasnik svojih slova.` },
        { stack: [run(a, str("b", t, n, "h2", { state: "active" }))], heap: [h1, block("h2", t, n, { title: "slova od b", on: Array(n).fill("active") })], count: [2, 0], hl: ["let mut b = a.clone();"], say: `Traži se <b>novo</b> mesto i prepisuje se slova: ${code(n)}. Dve strelice vode na dva mesta, i ${code("a")} i dalje važi.` },
        { stack: [run(a, str("b", `${t}?`, cap, "h3", { state: "active" }))], heap: [h1, block("h2", t, n, { title: "staro mesto od b", freed: true }), block("h3", `${t}?`, cap, { title: "slova od b", on: { [n]: "active" } })], count: [3, 1], hl: ["b.push('?');"], say: `U kopiji nema slobodnog mesta, pa se seli na veće, od ${code(cap)} bajtova. ${code("a")} to ne primećuje.` },
        { stack: [run({ ...a, state: "active" }, str("b", `${t}?`, cap, "h3", { state: "active" }))], heap: [h1, block("h2", t, n, { title: "staro mesto od b", freed: true }), block("h3", `${t}?`, cap, { title: "slova od b" })], count: [3, 1], hl: ['format!("{a} {b}")'], say: `Čitaju se oba teksta, i različiti su.` },
        { stack: [], heap: [block("h1", t, n, { title: "slova od a", freed: true }), block("h2", t, n, { title: "staro mesto od b", freed: true }), block("h3", "", cap, { title: "slova od b", freed: true })], count: [3, 3], answer: `${t} ${t}?`, hl: ['format!("{a} {b}")'], say: `Dva vlasnika, dva oslobađanja. Nijedno mesto nije ostalo, niti je pušteno dvaput.` },
      ];
    },
    draw: (f) => LC.memory(f, 300),
  };
  const copying = {
    id: "copy", tab: "3. Copy", name: "Copy", file: "copying", title: "Broj nema heap, pa nema ni vlasnika", height: H,
    lead: "Isti zapis, <code>let b = a</code>, kod broja ne gasi <code>a</code>. Ceo broj je na stack-u, pa je prepisivanje potpuna kopija.",
    pro: "Nema heap-a, pa su oba imena potpuna i nezavisna", con: "Moguće samo za tipove koji ništa ne oslobađaju",
    article: [
      ["Šta čini tip Copy", `
        <p>Prepisivanje bajtova mora da da potpunu, nezavisnu vrednost. To važi za brojeve, <code>bool</code>, <code>char</code>, pozajmice <code>&amp;T</code> i strukture sastavljene od njih. <code>String</code> ne može: prepisana adresa bi dala dva vlasnika istih slova.</p>`],
      ["Copy i Drop se isključuju", `
        <p>Tip koji nešto radi pri nestajanju ne može da bude <code>Copy</code>; prevodilac to odbija sa E0184. Inače bi se posao iz <code>drop</code> izvršio za svaku kopiju.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length;
      return [
        begin("Isti početak. Ovog puta se u promenljivu stavlja broj, dužina teksta."),
        { stack: [run(v("a", n, { state: "active" }))], heap: [], count: [0, 0], hl: ["let a = text.len();"], say: `Broj ${code(n)} stoji na stack-u, u samoj promenljivoj. Strelice nema, jer nema ni heap-a.` },
        { stack: [run(v("a", n), v("b", n, { state: "active" }))], heap: [], count: [0, 0], hl: ["let mut b = a;"], say: `Prepisuje se ceo broj. ${code("a")} i dalje važi, jer nema ničega što bi dva imena delila.` },
        { stack: [run(v("a", n), v("b", n + 1, { state: "active" }))], heap: [], count: [0, 0], hl: ["b += 1;"], say: `Menja se samo ${code("b")}. ${code("a")} je ostalo ${code(n)}.` },
        { stack: [], heap: [], count: [0, 0], answer: `${n} ${n + 1}`, hl: ['format!("{a} {b}")'], say: `Kraj funkcije: okvir nestaje, i to je sve. Heap nije ni dodirnut.` },
      ];
    },
    draw,
  };
  const ERR = "E0382: a je premešteno, pa ne može da se čita";
  const wrong = {
    id: "greska", tab: "4. E0382", name: "Upotreba posle premeštanja", file: "use_after_move", fails: "E0382", title: "Dva vlasnika istih slova", height: 300,
    lead: "Ovaj program se ne prevodi. Slika pokazuje šta bi se desilo da se prevede: ista memorija bi se oslobodila dvaput.",
    pro: "Greška se vidi pri prevođenju", con: "Program ne postoji dok se ne popravi",
    article: [
      ["Šta prevodilac kaže", `
        <p><code>error[E0382]: borrow of moved value: \`a\`</code>. Pokaže i red u kome je vrednost premeštena i red u kome se opet čita.</p>`],
      ["Zašto nije dovoljno samo čitati", `
        <p>Samo čitanje bi ovde i prošlo, jer slova još postoje. Ali pravilo mora da važi uvek, i kad je između ta dva reda <code>b</code> već nestalo ili se preselilo. Prevodilac zato ne procenjuje da li bi <i>ovog puta</i> bilo bezbedno.</p>`],
      ["Kako se popravlja", `
        <ul><li>Ako je dovoljno gledati: <code>let b = &amp;a;</code>. Nema kopije ni novog vlasnika.</li>
        <li>Ako trebaju dva nezavisna teksta: <code>let b = a.clone();</code>.</li>
        <li>Ako staro ime više ne treba: čitaj preko <code>b</code>.</li></ul>`],
    ],
    frames({ text: t }) {
      const n = t.length, b = str("b", t, n, "h"), h = block("h", t, n);
      return [
        begin("Počinje kao prvi program. Razlika je samo u poslednjem redu."),
        { stack: [run(str("a", t, n, "h", { state: "active" }))], heap: [h], count: [1, 0], hl: ["let a = String::from(text);"], say: `${code("a")} je vlasnik slova.` },
        { stack: [run(v("a", "", { moved: true }), { ...b, state: "active" })], heap: [h], count: [1, 0], hl: ["let b = a;"], say: `Vlasništvo prelazi na ${code("b")}.` },
        { stack: [run(v("a", "", { moved: true, state: "compare" }), b)], heap: [h], count: [1, 0], error: ERR, hl: ['format!("{a} {b}")'], say: `Ovaj red čita i ${code("a")}. Prevodilac zna da je premešteno tri reda ranije, i tu staje.` },
        { stack: [run(str("a", t, n, "h", { bad: true, state: "compare" }), b)], heap: [h], count: [1, 0], error: ERR, hl: ['format!("{a} {b}")'], say: `Da je dozvoljeno, oba bi imala istu adresu i oba bi mislila da su vlasnici.` },
        { stack: [], heap: [block("h", t, n, { freed: "oslobođeno dvaput", state: "compare" })], count: [1, 2], error: ERR, answer: "ne prevodi se: E0382", hl: ['format!("{a} {b}")'], say: `Na kraju bi svako oslobodio svoje, a mesto je jedno. Drugo oslobađanje kvari spisak slobodne memorije, i program puca negde sasvim drugde.` },
      ];
    },
    draw: (f) => LC.memory(f, 300),
  };

  LC.start({
    title: "Move, clone and copy", group: "Ownership", home: "memory/index.html", strict: true,
    summary: "Šta se prepiše kod let b = a, kod clone i kod broja, i zašto premeštena vrednost više ne važi.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst", size: 10 }],
      presets: [{ label: "Pet slova", values: { text: "hvala" } }, { label: "Jedno slovo", values: { text: "a" } }, { label: "Osam slova", values: { text: "memorija" } }],
      parse({ text }) {
        if (!/^[a-zA-Z]{1,8}$/.test(text.trim())) throw new Error("Od 1 do 8 slova bez kvačica; svako je tada tačno jedan bajt.");
        return { text: text.trim() };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("") }),
      valid: ({ text }, answer, { id }) => answer === { premestanje: `${text}!`, kopija: `${text} ${text}?`, copy: `${text.length} ${text.length + 1}`, greska: "ne prevodi se: E0382" }[id],
    },
    scenes: [moving, cloning, copying, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Jedna vrednost, jedan vlasnik",
      verdict: () => `<p>Isti zapis <code>let b = a;</code> uvek prepiše samo ono što je na stack-u. Da li <code>a</code> posle toga važi, zavisi od toga poseduje li vrednost nešto van stack-a.</p>
        <ul><li><b>Premeštanje</b> je podrazumevano, i jeftino bez obzira na veličinu teksta.</li>
        <li><b><code>clone</code></b> se piše izričito i košta koliko i tekst.</li>
        <li><b><code>Copy</code></b> važi za vrednosti koje su cele na stack-u.</li></ul>`,
      article: [
        ["Pre nego što napišeš clone", `<p>Pitaj šta ti zaista treba: da vrednost <i>predaš</i> (premesti), da je neko samo <i>pogleda</i> (pozajmi), ili da postoje <i>dve</i> (kopiraj). Prva dva su mnogo češća. Uporedi programe 1 i 2 u tabu „Uporedo“: razlika je jedno traženje memorije i sva prepisana slova.</p>`],
        ["Povezane stranice", `<ul><li><a href="../borrowing/index.html"><b>Shared and exclusive borrows</b></a>: treća mogućnost, bez novog vlasnika.</li>
          <li><a href="../drop_order/index.html"><b>Drop order</b></a>: kada vlasnik oslobađa.</li>
          <li><a href="../../rust_patterns/take_replace/index.html"><b>Take and replace</b></a>: kako se vrednost iznese iz pozajmljene strukture.</li>
          <li><a href="../../concepts/clone.html"><b>clone</b></a>: objašnjenje kao pojam.</li><li><a href="../channels_memory/index.html"><b>Channels in memory</b></a>: isto premeštanje, u drugu nit.</li><li><a href="../string_building/index.html"><b>String building</b></a>: plus preuzima levi tekst zajedno sa blokom.</li><li><a href="../return_values/index.html"><b>Returning large values</b></a>: kad se ni ono sa stack-a ne prepiše, a kad se prepiše svih 256 bajtova.</li><li><a href="../../rust_patterns/conversion_names/index.html"><b>as_, to_ and into_ conversions</b></a>: gde se premeštanje vidi iz imena: <code>into_</code> preda isti tekst, na istoj adresi.</li><li><a href="../register_arguments/index.html"><b>Arguments in registers</b></a>: šta se zaista prenese kad se vrednost preda funkciji.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html" target="_blank" rel="noopener">What Is Ownership?</a>, <a href="https://doc.rust-lang.org/std/marker/trait.Copy.html" target="_blank" rel="noopener">Copy</a> i <a href="https://doc.rust-lang.org/error_codes/E0382.html" target="_blank" rel="noopener">E0382</a>.</p>`],
      ],
    },
  });
})();
