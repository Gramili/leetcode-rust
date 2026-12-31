// Drop order: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const H = 310, draw = (f) => LC.memory(f, H), DROP = "self.log.borrow_mut().push(self.name.clone());", EMPTY = "let log = RefCell::new(Vec::new());";
  const item = (name, i, o = {}) => v(name, "Item, name: ptr", { to: `h${i}`, ...o });
  const letters = (names, i, o = {}) => ({ id: `h${i}`, title: `ime „${names[i]}“`, cells: [...names[i]], ...o });
  const FREED = { freed: true };
  const note = (asked, log) => [asked, log.length, log.length ? `nestalo: ${log.join(" ")}` : ""];
  const bind = (name, i) => `let ${name} = Item::new(names[${i}], &log);`;
  const locals = {
    id: "lokalne", tab: "1. Kraj bloka", name: "Kraj bloka", file: "locals", title: "Poslednji napravljen nestaje prvi", height: H,
    lead: "Na kraju bloka promenljive nestaju obrnutim redom od onog kojim su napravljene.",
    pro: "Red je uvek isti i vidi se iz koda", con: "Zamena mesta dva reda menja ponašanje",
    article: [
      ["Zašto unazad", `<p>Kasnija promenljiva sme da gleda u raniju, a ranija u kasniju ne može. Ako nestaju unazad, nijedna ne ostane sa pogledom na nešto što je već nestalo.</p>`],
      ["Polja strukture idu unapred", `<p>Za polja važi suprotno: nestaju redom kojim su navedena u deklaraciji. Elementi niza isto tako, od prvog. Obe slike jedna pored druge su na stranici <a href="../../rust_patterns/raii_guard/index.html#dublje">RAII guard</a>.</p>`],
      ["Šta je Item", `<p>Tip čiji <code>drop</code> upiše svoje ime u <code>log</code>, pa se red nestajanja vidi i u rezultatu. <code>log</code> je izvan bloka i nije nacrtan, kao ni tekstovi u njemu.</p>`],
    ],
    frames({ names: a }) {
      const N = ["_a", "_b", "_c"], f = [{ stack: [run()], heap: [], count: note(0, []), hl: [EMPTY], say: "Blok počinje. U njemu će nastati tri vrednosti." }];
      N.forEach((x, i) => f.push({ stack: [run(...N.slice(0, i + 1).map((y, k) => item(y, k, k === i ? { state: "active" } : {})))], heap: a.slice(0, i + 1).map((_, k) => letters(a, k)), count: note(i + 1, []), hl: [bind(x, i)], say: i ? `Zatim ${code(x)}, sa imenom ${code(a[i])}.` : `Prva je ${code(x)}. Donja crta samo utišava upozorenje; promenljiva živi do kraja bloka.` }));
      const log = [];
      for (let i = 2; i >= 0; i--) { log.push(a[i]); f.push({ stack: i ? [run(...N.slice(0, i).map((y, k) => item(y, k)))] : [], heap: a.map((_, k) => letters(a, k, k >= i ? FREED : {})), count: note(3, log), hl: [DROP], ...(i ? {} : { answer: log.join(" ") }), say: i === 2 ? `Kraj bloka. Prva nestaje <b>poslednja napravljena</b>, ${code(N[i])}.` : i ? `Zatim ${code(N[i])}.` : `I na kraju ${code(N[i])}. Red u ${code("log")}: ${code(log.join(" "))}.` }); }
      return f;
    },
    draw,
  };
  const early = {
    id: "ranije", tab: "2. drop(a)", name: "Funkcija drop", file: "early", title: "Nestajanje pre kraja bloka", height: H,
    lead: "<code>drop(a)</code> nije posebna naredba, nego obična prazna funkcija. Vrednost joj se preda, pa nestane na njenom kraju.",
    pro: "Brava, fajl ili velika memorija se puste čim više ne trebaju", con: "Mora da se napiše, i da bude na pravom mestu",
    article: [
      ["Cela funkcija drop", `<pre><code>pub fn drop&lt;T&gt;(_x: T) {}</code></pre><p>Telo je prazno. Sve uradi premeštanje: <code>_x</code> postaje vlasnik i nestaje na kraju funkcije. Metoda <code>a.drop()</code> se ne može zvati rukom (E0040), jer bi vrednost posle nje nestala još jednom.</p>`],
      ["Kada treba", `<p>Najčešće za čuvare: otključaj pre sporog posla, vrati vezu pre sledećeg upita. Umesto <code>drop</code> može i unutrašnji blok u vitičastim zagradama.</p>`],
    ],
    frames({ names: a }) {
      const ra = v("a", "", { moved: "pušteno" }), done = [a[0]], end1 = [a[0], a[2]], end2 = [a[0], a[2], a[1]];
      return [
        { stack: [run()], heap: [], count: note(0, []), hl: [EMPTY], say: "Isti tip, isti blok." },
        { stack: [run(item("a", 0, { state: "active" }))], heap: [letters(a, 0)], count: note(1, []), hl: [bind("a", 0)], say: `Nastaje ${code("a")}.` },
        { stack: [run(item("a", 0), item("_b", 1, { state: "active" }))], heap: [letters(a, 0), letters(a, 1)], count: note(2, []), hl: [bind("_b", 1)], say: `Nastaje ${code("_b")}.` },
        { stack: [run(ra, item("_b", 1))], heap: [letters(a, 0, FREED), letters(a, 1)], count: note(2, done), hl: ["drop(a);"], say: `${code("a")} se predaje funkciji i nestaje odmah, usred bloka. Od sada se ne može koristiti.` },
        { stack: [run(ra, item("_b", 1), item("_c", 2, { state: "active" }))], heap: [letters(a, 0, FREED), letters(a, 1), letters(a, 2)], count: note(3, done), hl: [bind("_c", 2)], say: `Tek sada nastaje ${code("_c")}. Nikad nisu postojale sve tri odjednom.` },
        { stack: [run(ra, item("_b", 1))], heap: [letters(a, 0, FREED), letters(a, 1), letters(a, 2, FREED)], count: note(3, end1), hl: [DROP], say: `Kraj bloka, unazad: prvo ${code("_c")}.` },
        { stack: [], heap: a.map((_, k) => letters(a, k, FREED)), count: note(3, end2), answer: end2.join(" "), hl: [DROP], say: `Zatim ${code("_b")}. Za ${code("a")} se ne radi ništa, jer je predato. Red: ${code(end2.join(" "))}.` },
      ];
    },
    draw,
  };
  const moved = {
    id: "predato", tab: "3. Predato u Vec", name: "Predato u Vec", file: "moved", title: "Nestaje kad nestane nov vlasnik", height: 350,
    lead: "Vrednost stavljena u <code>Vec</code> više ne prati promenljivu iz koje je došla. Nestaje zajedno sa nizom.",
    pro: "Životni vek prati vlasnika, pa vrednost može da nadživi svoj blok", con: "Red nestajanja se više ne vidi samo iz reda pravljenja",
    article: [
      ["Dva pravila odjednom", `<p>Promenljive idu unazad: prvo <code>_b</code>, pa <code>all</code>. Unutar niza elementi idu unapred, od prvog. Zato je ishod <code>b a c</code>, iako je <code>a</code> napravljeno pre <code>_b</code>.</p>`],
      ["Kako prevodilac zna", `<p>Za svaku promenljivu zna da li je na kraju bloka još puna. Ako to zavisi od grane koja je izvršena, dodaje skrivenu oznaku koja se proveri dok program radi. Ovde nije potrebna, jer se <code>a</code> uvek premesti.</p>`],
    ],
    frames({ names: a }) {
      const all = (n, o) => v("all", `ptr, len ${n}, cap ${n ? 4 : 0}`, { ...(n ? { to: "v" } : {}), ...o }), buf = (n, o) => ({ id: "v", title: `mesto za 4 Item-a, upisano ${n}`, text: a.filter((_, k) => k !== 1).slice(0, n).map((x) => `„${x}“`).join(", "), to: [0, 2].slice(0, n).map((k) => `h${k}`), ...o }), ra = v("a", "", { moved: true });
      const gone = (id, title) => ({ id, title, text: "", freed: true });
      return [
        { stack: [run(all(0, { state: "active" }))], heap: [], count: note(0, []), hl: ["let mut all = Vec::new();"], say: `Prazan niz je napravljen <b>prvi</b>, pa će nestati poslednji.` },
        { stack: [run(all(0), item("a", 0, { state: "active" }))], heap: [letters(a, 0)], count: note(1, []), hl: [bind("a", 0)], say: `Nastaje ${code("a")}.` },
        { stack: [run(all(0), item("a", 0), item("_b", 1, { state: "active" }))], heap: [letters(a, 0), letters(a, 1)], count: note(2, []), hl: [bind("_b", 1)], say: `Nastaje ${code("_b")}.` },
        { stack: [run(all(1, { state: "active" }), ra, item("_b", 1))], heap: [letters(a, 0), letters(a, 1), buf(1, { state: "active" })], count: [3, 0, ""], hl: ["all.push(a);"], say: `${code("a")} se premešta u niz, a niz za to traži svoje mesto na heap-u. Slova se nisu pomerila; strelica ka njima sada polazi iz niza.` },
        { stack: [run(all(2), ra, item("_b", 1))], heap: [letters(a, 0), letters(a, 1), buf(2, { state: "active" }), letters(a, 2)], count: [4, 0, ""], hl: ["all.push(Item::new(names[2], &log));"], say: `Treća vrednost ide pravo u niz, bez svoje promenljive.` },
        { stack: [run(all(2), ra)], heap: [letters(a, 0), letters(a, 1, FREED), buf(2), letters(a, 2)], count: [4, 1, `nestalo: ${a[1]}`], hl: [DROP], say: `Kraj bloka, unazad: ${code("_b")} nestaje prvo. ${code("a")} se preskače, jer je prazno.` },
        { stack: [], heap: [letters(a, 0, FREED), letters(a, 1, FREED), gone("v", "mesto za Item-e"), letters(a, 2, FREED)], count: [4, 4, `nestalo: ${a[1]} ${a[0]} ${a[2]}`], answer: `${a[1]} ${a[0]} ${a[2]}`, hl: [DROP], say: `Zatim niz: prvo elementi od početka, ${code(a[0])} pa ${code(a[2])}, i na kraju mesto u kome su bili.` },
      ];
    },
    draw: (f) => LC.memory(f, 350),
  };
  const ERR = "E0382: a je već predato funkciji drop";
  const twice = {
    id: "greska", tab: "4. E0382", name: "Dvaput pušteno", file: "twice", fails: "E0382", title: "Dvostruko oslobađanje ne postoji", height: 290,
    lead: "U jezicima sa ručnim oslobađanjem ovo je česta greška. Ovde je to obična upotreba posle premeštanja.",
    pro: "Nije potrebno posebno pravilo: dovoljno je premeštanje", con: "Program ne postoji dok se ne popravi",
    article: [
      ["Zašto je dvostruko oslobađanje opasno", `<p>Posle prvog oslobađanja isto mesto može da dobije neko drugi. Drugo oslobađanje mu ga oduzme, a da on to ne zna. Greška se javi kasnije, u delu programa koji je ispravan.</p>`],
      ["Šta prevodilac kaže", `<p><code>error[E0382]: use of moved value: \`a\`</code>. Ista greška kao na stranici <a href="../moves/index.html">Move, clone and copy</a>.</p>`],
    ],
    frames({ names: a }) {
      const t = a[0], block = (o) => ({ id: "h", title: "slova", cells: [...t], ...o }), own = (o) => v("a", `ptr, len ${t.length}, cap ${t.length}`, { to: "h", ...o });
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: ["pub fn run(names: [&str; 3]) -> String {"], say: "Ovog puta je dovoljan običan <code>String</code>." },
        { stack: [run(own({ state: "active" }))], heap: [block()], count: [1, 0], hl: ["let a = String::from(names[0]);"], say: `${code("a")} je vlasnik.` },
        { stack: [run(v("a", "", { moved: "pušteno" }))], heap: [block(FREED)], count: [1, 1], hl: ["drop(a); // prvi put"], say: `Prvi ${code("drop(a)")}: vrednost je predata i memorija je oslobođena.` },
        { stack: [run(v("a", "", { moved: "pušteno", state: "compare" }))], heap: [block(FREED)], count: [1, 1], error: ERR, hl: ["drop(a); // prvi put"], say: `Sledeći red opet pominje ${code("a")}. Prevodilac pamti da je predato u ovom redu i tu staje.` },
        { stack: [run(own({ bad: true, state: "compare" }))], heap: [block({ freed: "već oslobođeno", state: "compare" })], count: [1, 2], error: ERR, answer: "ne prevodi se: E0382", hl: ["// Ista memorija bi se oslobodila dvaput."], say: `Drugi bi oslobodio isto mesto još jednom. Prevodilac samo vidi da je ${code("a")} već predato, i to je dovoljno.` },
      ];
    },
    draw: (f) => LC.memory(f, 290),
  };

  LC.start({
    title: "Drop order", group: "Ownership", home: "memory/index.html", strict: true,
    summary: "Kojim redom vrednosti nestaju: na kraju bloka, preko drop, i kad ih je preuzeo Vec.",
    main: { param: "names", arg: ({ names }) => ({ name: "items", kind: "copy", lit: `["${names.join('", "')}"]`, shown: `["${names.join('", "')}"]`, value: names.join(", ") }) },
    input: {
      fields: [{ id: "names", label: "tri imena", size: 14 }],
      presets: [{ label: "Slova a, b, c", values: { names: "a, b, c" } }, { label: "Duža imena", values: { names: "fajl, brava, veza" } }],
      parse({ names }) {
        const a = names.split(",").map((t) => t.trim()).filter(Boolean);
        if (a.length !== 3 || !a.every((t) => /^[a-z]{1,6}$/.test(t))) throw new Error("Tačno tri imena, do 6 malih slova bez kvačica, odvojena zarezom.");
        return { names: a };
      },
      random: (rnd) => ({ names: Array.from({ length: 3 }, () => Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("")) }),
      valid: ({ names: [a, b, c] }, answer, { id }) => answer === { lokalne: `${c} ${b} ${a}`, ranije: `${a} ${c} ${b}`, predato: `${b} ${a} ${c}`, greska: "ne prevodi se: E0382" }[id],
    },
    scenes: [locals, early, moved, twice],
    compare: {
      tab: "Pravila", verdictTitle: "Nestaje kad nestane vlasnik",
      verdict: () => `<p>Trenutak oslobađanja se u Rustu zna iz koda, bez sakupljača smeća i bez ručnog oslobađanja.</p>
        <ul><li><b>Promenljive</b> na kraju bloka: unazad od reda pravljenja.</li>
        <li><b>Polja i elementi</b>: redom, od prvog.</li>
        <li><b>Predata vrednost</b>: sa novim vlasnikom, a ne sa promenljivom iz koje je došla.</li>
        <li><b><code>let _ = vrednost()</code></b>: odmah, na kraju tog reda, jer <code>_</code> nije promenljiva.</li></ul>`,
      article: [
        ["Zašto je to važno van memorije", `<p>Isto pravilo zatvara fajlove, otključava brave i vraća veze. O tome je <a href="../../rust_patterns/raii_guard/index.html">RAII guard</a>.</p>`],
        ["Povezane stranice", `<ul><li><a href="../temporaries/index.html"><b>Temporaries</b></a>: kad nestaje vrednost kojoj nisi dao ime.</li><li><a href="../box_list/index.html"><b>Box and linked nodes</b></a>: kad nestajanje jednog povuče ceo lanac.</li><li><a href="../rc_counts/index.html"><b>Rc, cycles and Weak</b></a>: kad vlasnika ima više.</li><li><a href="../../concepts/drop.html"><b>Drop</b></a>: kao pojam.</li><li><a href="../panic_unwind/index.html"><b>Panic and unwinding</b></a>: isti red nestajanja kad funkciju prekine panika.</li><li><a href="../shadowing/index.html"><b>Shadowing</b></a>: vrednost kojoj je ime sakriveno i dalje čeka kraj bloka.</li><li><a href="../../rust_patterns/explicit_close/index.html"><b>Explicit close instead of Drop</b></a>: šta znači to što <code>drop</code> dolazi posle izbora povratne vrednosti.</li><li><a href="../../rust_patterns/exit_code/index.html"><b>ExitCode instead of process::exit</b></a>: bafer pa katanac, pušteni tek kad se funkcija vrati, a ne kad se zove <code>process::exit</code>.</li><li><a href="../borrow_end/index.html"><b>Where a borrow ends</b></a>: nestajanje na kraju bloka je upotreba, pa pogled mora da traje dotle.</li><li><a href="../peak_memory/index.html"><b>Peak memory</b></a>: rani <code>drop</code> kao način da se blokovi ne preklope.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/reference/destructors.html" target="_blank" rel="noopener">Destructors</a>, <a href="https://doc.rust-lang.org/std/mem/fn.drop.html" target="_blank" rel="noopener">std::mem::drop</a> i <a href="https://doc.rust-lang.org/error_codes/E0040.html" target="_blank" rel="noopener">E0040</a>.</p>`],
      ],
    },
  });
})();
