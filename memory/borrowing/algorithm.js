// Shared and exclusive borrows: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const s = (t, cap, o = {}) => v("s", `ptr, len ${t.length}, cap ${cap}`, { to: "h", ...o });
  const block = (t, cap, o) => ({ id: "h", title: "slova", cells: [...t], cap, ...o });
  const ref = (name, o = {}) => v(name, "adresa", { borrow: true, to: "run.s", ...o });
  const H = 300, draw = (f) => LC.memory(f, H), FROM = "let s = String::from(text);", START = "pub fn run(text: &str) -> String {";
  const shared = {
    id: "deljena", tab: "1. &s", name: "Deljena pozajmica", file: "shared", title: "Više pogleda na istu vrednost", height: H,
    lead: "<code>&amp;s</code> je adresa promenljive. Ko je ima, može da čita, ali ništa ne poseduje i ništa ne oslobađa.",
    pro: "Nema kopije, a pogleda može biti koliko god", con: "Dok iko gleda, niko ne može da menja",
    article: [
      ["Pogled pokazuje na stack", `
        <p><code>&amp;String</code> vodi do promenljive <code>s</code>, a tek ona do slova. To su dva skoka. Zbog toga se u potpisima obično piše <code>&amp;str</code>, koji pokazuje pravo na slova; ovde je <code>&amp;String</code> da bi se videla razlika. O isečcima je stranica <a href="../string_slices/index.html">String, &amp;str and bytes</a>.</p>`],
      ["Zašto kraj funkcije count ništa ne oslobađa", `
        <p>Parametar <code>words</code> nestaje zajedno sa svojim okvirom, ali je to samo adresa. Vlasnik je i dalje <code>s</code>. Da je potpis bio <code>count(words: String)</code>, tekst bi nestao na kraju funkcije <code>count</code>.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, h = block(t, n), all = Array(n).fill("active");
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Prazan okvir funkcije <code>run</code>." },
        { stack: [run(s(t, n, { state: "active" }))], heap: [h], count: [1, 0], hl: [FROM], say: `${code("s")} je vlasnik slova.` },
        { stack: [run(s(t, n), ref("first", { state: "active" }))], heap: [h], count: [1, 0], hl: ["let first = &s;"], say: `${code("first")} je adresa promenljive ${code("s")}. Isprekidana strelica je pogled: ništa se ne prepisuje i niko ne menja vlasnika.` },
        { stack: [run(s(t, n), ref("first")), { name: "count", vars: [ref("words", { state: "active" })] }], heap: [h], count: [1, 0], hl: ["let n = count(&s);"], say: `Poziv pravi nov okvir. I ${code("words")} gleda istu promenljivu; dva pogleda u isto vreme ne smetaju jedan drugom.` },
        { stack: [run(s(t, n), ref("first"), v("n", n, { state: "active" }))], heap: [h], count: [1, 0], hl: ["words.len()"], say: `Okvir funkcije ${code("count")} je nestao, i sa njim njen pogled. Slova su na mestu, jer ona nije bila vlasnik.` },
        { stack: [run(s(t, n), ref("first", { state: "active" }), v("n", n))], heap: [block(t, n, { on: all })], count: [1, 0], hl: ['format!("{first} {n}")'], say: `Čitanje preko pogleda: od ${code("first")} do ${code("s")}, pa do slova.` },
        { stack: [], heap: [block(t, n, { freed: true })], count: [1, 1], answer: `${t} ${n}`, hl: ['format!("{first} {n}")'], say: `Kraj: oslobađa samo vlasnik, ${code("s")}. Pogled je mogao da nestane pre ili posle, svejedno.` },
      ];
    },
    draw,
  };
  const exclusive = {
    id: "jedinstvena", tab: "2. &mut s", name: "Pozajmica za izmenu", file: "exclusive", title: "Jedan pogled, sa pravom izmene", height: H,
    lead: "<code>&amp;mut s</code> daje pravo da se vrednost menja, ali dok traje, niko drugi ne sme ni da je čita.",
    pro: "Izmena na mestu, bez predaje vlasništva", con: "Dok traje, ni vlasnik ne može da priđe",
    article: [
      ["Zašto samo jedan", `
        <p><code>push</code> sme da preseli slova na drugo mesto. Da je neko u tom trenutku držao pogled na njih, ostao bi sa adresom mesta koje više nije naše. Pravilo „ili mnogo čitalaca, ili jedan koji menja“ to isključuje. Kako preseljenje izgleda, vidi se na stranici <a href="../vec_growth/index.html">Vec growth</a>.</p>`],
      ["Dokle traje pozajmica", `
        <p>Do poslednje upotrebe, a ne do kraja bloka. Posle poziva <code>add(&amp;mut s)</code> pozajmice više nema, pa <code>s</code> sme da se čita, menja i vrati.</p>`],
      ["Rezultat se ne oslobađa", `
        <p><code>s</code> je povratna vrednost. Vlasništvo prelazi na pozivaoca, pa kraj funkcije ovde ne oslobađa ništa. To je isto premeštanje kao <code>let b = a</code>, samo između dva okvira.</p>`],
    ],
    frames({ text: t }) {
      const cap = t.length + 1, w = `${t}!`, on = { [t.length]: "active" };
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Prazan okvir." },
        { stack: [run(s("", cap, { state: "active" }))], heap: [block("", cap)], count: [1, 0], hl: ["let mut s = String::with_capacity(text.len() + 1);"], say: `Traži se mesto za ${code(cap)} bajtova. Dužina je 0: mesto postoji, ali u njemu još nema teksta.` },
        { stack: [run(s(t, cap, { state: "active" }))], heap: [block(t, cap)], count: [1, 0], hl: ["s.push_str(text);"], say: `Slova se upisuju u već traženo mesto. Ostaje jedno prazno.` },
        { stack: [run(s(t, cap, { state: "dim" })), { name: "add", vars: [ref("words", { state: "active" })] }], heap: [block(t, cap)], count: [1, 0], hl: ["add(&mut s);"], say: `${code("words")} sme da menja. Dok traje, ${code("s")} je zaključano i za svog vlasnika.` },
        { stack: [run(s(w, cap, { state: "dim" })), { name: "add", vars: [ref("words", { state: "active" })] }], heap: [block(w, cap, { on })], count: [1, 0], hl: ["words.push('!');"], say: `Upisan je znak, a menja se i dužina <b>u promenljivoj ${code("s")}</b>, na tuđem okviru. Zato pogled mora da vodi do nje, a ne samo do slova.` },
        { stack: [run(s(w, cap, { state: "active" }))], heap: [block(w, cap)], count: [1, 0], hl: ["add(&mut s);"], say: `Okvir ${code("add")} je nestao, i pozajmica sa njim. ${code("s")} opet važi.` },
        { stack: [{ name: "pozivalac", vars: [v("rezultat", `ptr, len ${cap}, cap ${cap}`, { to: "h", state: "found" })] }], heap: [block(w, cap)], count: [1, 0], answer: w, hl: [START], say: `${code("s")} se vraća. Vlasnik je sada pozivalac, pa se ne oslobađa ništa, i slova nisu prepisana.` },
      ];
    },
    draw,
  };
  const E505 = "E0505: s se ne može predati dok ga first gleda", E515 = "E0515: ne može se vratiti pogled na lokalnu promenljivu";
  const dropped = {
    id: "pusteno", tab: "3. E0505", name: "Pogled nadživi vrednost", file: "dropped", fails: "E0505", title: "Adresa mesta koje više nije naše", height: 310,
    lead: "Vrednost nestaje dok na nju neko još gleda. Program se ne prevodi, a slika pokazuje šta je time sprečeno.",
    pro: "Viseći pokazivač je nemoguć u običnom Rustu", con: "Redosled redova mora da se promeni",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0505]: cannot move out of \`s\` because it is borrowed</code>. <code>drop(s)</code> je predaja vlasništva, a predati se ne može nešto što je pozajmljeno.</p>`],
      ["Kako se popravlja", `
        <ul><li>Pomeri <code>drop(s)</code> ispod poslednje upotrebe pogleda, ili ga izbaci: <code>s</code> ionako nestaje na kraju.</li>
        <li>Ako tekst mora da nestane ranije, sačuvaj ono što treba: <code>let first = s.clone();</code>.</li></ul>
        <p>Ako se pogled posle <code>drop</code> više ne koristi, program se prevodi. Pozajmica traje do poslednje upotrebe.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length;
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Prazan okvir." },
        { stack: [run(s(t, n, { state: "active" }))], heap: [block(t, n)], count: [1, 0], hl: [FROM], say: `${code("s")} je vlasnik.` },
        { stack: [run(s(t, n), ref("first", { state: "active" }))], heap: [block(t, n)], count: [1, 0], hl: ["let first = &s;"], say: `${code("first")} gleda ${code("s")}. Poslednji put se koristi tek u zadnjem redu, pa pozajmica traje dotle.` },
        { stack: [run(s(t, n, { state: "compare" }), ref("first"))], heap: [block(t, n)], count: [1, 0], error: E505, hl: ["drop(s);"], say: `${code("drop(s)")} bi uništio vrednost usred pozajmice. Prevodilac staje ovde.` },
        { stack: [run(v("s", "", { moved: "pušteno" }), ref("first", { bad: true, state: "compare" }))], heap: [block(t, n, { freed: true })], count: [1, 1], error: E505, answer: "ne prevodi se: E0505", hl: ['format!("{first}!")'], say: `Da se prevede, ${code("first")} bi vodio do puštene promenljive, a ona do memorije koju je možda već dobio neko drugi. To je <b>viseći pokazivač</b>.` },
      ];
    },
    draw: (f) => LC.memory(f, 310),
  };
  const local = {
    id: "lokalna", tab: "4. E0515", name: "Pogled na lokalnu", file: "local", fails: "E0515", title: "Pogled na okvir koji je nestao", height: 310,
    lead: "Funkcija napravi vrednost i vrati samo pogled na nju. Vrednost nestaje zajedno sa okvirom, pa pogled nema na šta da pokazuje.",
    pro: "Greška se nalazi u samoj funkciji, bez pozivaoca", con: "Potpis mora da se promeni",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0515]: cannot return reference to local variable \`s\`</code>.</p>`],
      ["Kako se popravlja", `<p>Vrati vrednost, a ne pogled: <code>fn make(text: &amp;str) -&gt; String</code>. Vraćanje prepiše samo tri broja, pa se ništa ne štedi pogledom. Pogled ima smisla kad pokazuje na ono što je pozivalac dao: <code>fn first_word(text: &amp;str) -&gt; &amp;str</code>.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, make = (o = {}, var_ = {}) => ({ name: "make", vars: [v("s", `ptr, len ${n}, cap ${n}`, { to: "h", ...var_ })], ...o });
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: `${code("run")} će pozvati ${code("make")} i od nje očekuje pogled.` },
        { stack: [run(), make({}, { state: "active" })], heap: [block(t, n)], count: [1, 0], hl: [FROM], say: `U okviru funkcije ${code("make")} nastaje ${code("s")}. Vlasnik je ona, i samo dok radi.` },
        { stack: [run(v("first", "adresa", { borrow: true, to: "make.s", state: "active" })), make()], heap: [block(t, n)], count: [1, 0], error: E515, hl: ["let first = make(text);"], say: `Vraća se adresa promenljive ${code("s")}. Ali povratak znači i kraj okvira u kome je ona.` },
        { stack: [run(v("first", "adresa", { to: "make.s", bad: true, state: "compare" })), { name: "make", gone: true, vars: [v("s", "pušteno")] }], heap: [block(t, n, { freed: true })], count: [1, 1], error: E515, hl: ["fn make<'a>(text: &str) -> &'a String {"], say: `Da se prevede, okvir funkcije ${code("make")} bi nestao, a ${code("first")} bi i dalje pokazivao u njega. I slova su oslobođena.` },
        { stack: [run(v("first", "adresa", { to: "format.deo", bad: true, state: "compare" })), { name: "format", vars: [v("deo", "nešto drugo", { state: "active" })] }], heap: [block(t, n, { freed: true })], count: [1, 1], error: E515, answer: "ne prevodi se: E0515", hl: ['format!("{first}!")'], say: `Sledeći poziv koristi isti deo stack-a i upisuje svoje podatke. ${code("first")} bi ih čitao kao da su ${code("String")}.` },
      ];
    },
    draw: (f) => LC.memory(f, 310),
  };

  LC.start({
    title: "Shared and exclusive borrows", group: "Borrowing", home: "memory/index.html", strict: true,
    summary: "Na šta pokazuju &s i &mut s, dokle važe, i dve greške koje sprečavaju viseći pokazivač.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst", size: 10 }],
      presets: [{ label: "Pet slova", values: { text: "hvala" } }, { label: "Dva slova", values: { text: "ok" } }],
      parse({ text }) {
        if (!/^[a-zA-Z]{1,8}$/.test(text.trim())) throw new Error("Od 1 do 8 slova bez kvačica; svako je tada tačno jedan bajt.");
        return { text: text.trim() };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("") }),
      valid: ({ text }, answer, { id }) => answer === { deljena: `${text} ${text.length}`, jedinstvena: `${text}!`, pusteno: "ne prevodi se: E0505", lokalna: "ne prevodi se: E0515" }[id],
    },
    scenes: [shared, exclusive, dropped, local],
    compare: {
      tab: "Pravila", verdictTitle: "Mnogo čitalaca ili jedan koji menja",
      verdict: () => `<p>Pozajmica je adresa bez vlasništva. Prevodilac za svaku zna dve stvari: da li sme da menja, i do kog reda traje.</p>
        <ul><li><b><code>&amp;T</code></b>: bilo koliko njih u isto vreme, i niko ne menja.</li>
        <li><b><code>&amp;mut T</code></b>: tačno jedna, i dok traje vrednost ne dira niko drugi.</li>
        <li><b>Obe</b> moraju da se završe pre nego što vlasnik nestane ili se preseli.</li></ul>`,
      article: [
        ["Šta ovo košta", `<p>Ništa dok program radi. Pravila se proveravaju pri prevođenju, a u programu ostaje obična adresa od 8 bajtova. Kad se pravila ne mogu proveriti unapred, postoje tipovi koji ih proveravaju u toku rada: <a href="../../rust_patterns/interior_mutability/index.html">Interior mutability</a>.</p>`],
        ["Povezane stranice", `<ul><li><a href="../raw_pointers/index.html"><b>Raw pointers</b></a>: ista adresa, bez ijednog od ovih pravila.</li><li><a href="../reborrowing/index.html"><b>Reborrowing</b></a>: zašto se <code>&amp;mut</code> posle poziva i dalje sme koristiti, iako nije <code>Copy</code>.</li>
          <li><a href="../moves/index.html"><b>Move, clone and copy</b></a>: kad vlasništvo zaista prelazi.</li>
          <li><a href="../lifetimes/index.html"><b>Lifetimes</b></a>: kako se trajanje pozajmice piše u potpisu, i šta znači <code>'a</code>.</li>
          <li><a href="../../rust_patterns/split_borrows/index.html"><b>Split borrows</b></a>: kad dve pozajmice smetaju jedna drugoj, a ne bi morale.</li>
          <li><a href="../../concepts/zivotni-vek.html"><b>Životni vek</b></a>: kao pojam, sa zadacima.</li><li><a href="../mutable_slices/index.html"><b>Mutable sub-slices</b></a>: dva <code>&amp;mut</code> u isti blok, kad se delovi ne preklapaju.</li><li><a href="../stack_frames/index.html"><b>Function calls and stack frames</b></a>: adresa sme u dublji poziv, ali ne i napolje iz svog okvira.</li><li><a href="../dangling_references/index.html"><b>Dangling references</b></a>: isti kvar na heap-u i u petlji, i tri ispravna oblika.</li><li><a href="../borrow_end/index.html"><b>Where a borrow ends</b></a>: dokle tačno traje pogled, i šta ga produži do kraja bloka.</li><li><a href="../two_phase_borrows/index.html"><b>Two-phase borrows</b></a>: zašto <code>v.push(v.len())</code> prolazi, iako su u istom redu dva pogleda.</li><li><a href="../use_after_free/index.html"><b>Use after free</b></a>: kvar koji ova pravila sprečavaju, odigran u modelu.</li><li><a href="../aliasing_rules/index.html"><b>Aliasing rules</b></a>: šta prevodilac dobija od pravila „samo jedan <code>&mut</code>“: dva čitanja postanu jedno.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html" target="_blank" rel="noopener">References and Borrowing</a>, <a href="https://doc.rust-lang.org/error_codes/E0505.html" target="_blank" rel="noopener">E0505</a> i <a href="https://doc.rust-lang.org/error_codes/E0515.html" target="_blank" rel="noopener">E0515</a>.</p>`],
      ],
    },
  });
})();
