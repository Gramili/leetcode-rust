// RefCell at runtime: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const START = "pub fn run(text: &str) -> String {", NEW = "let cell = RefCell::new(String::from(text));", H = 330, draw = (f) => LC.memory(f, H);
  // Jedna promenljiva `cell` nacrtana u dva reda: brojač pozajmica i tekst koji on čuva.
  const cell = (flag, t, cap, to = "h", o = {}) => [v("cell.brojač", flag, { size: 8, ...o.flag }), v("cell.tekst", `ptr, len ${t.length}, cap ${cap}`, { to, ...o.text })];
  const guard = (name, o = {}) => v(name, "adresa", { to: "run.cell.tekst", borrow: true, size: 16, ...o });
  const block = (t, o = {}) => ({ id: "h", title: "slova", cells: [...t], ...o });
  const dropped = (name) => v(name, "", { moved: "pušteno" });
  const reading = {
    id: "citanje", tab: "1. borrow", name: "Dva čitaoca", file: "reading", title: "Brojač kaže koliko njih gleda", height: H,
    lead: "Uz vrednost stoji običan broj. <code>borrow()</code> ga poveća, a kad čuvar nestane, broj se smanji.",
    pro: "Više čitalaca istovremeno, kao sa &T", con: "Svaki borrow proverava i menja brojač dok program radi",
    article: [
      ["Šta borrow vraća", `<p>Ne <code>&amp;String</code>, nego <code>Ref&lt;String&gt;</code>: adresu vrednosti i adresu brojača, ukupno 16 bajtova. Koristi se kao pogled, a u svom <code>drop</code>-u smanji brojač. To je <a href="../../rust_patterns/raii_guard/index.html">čuvar</a>.</p>`],
      ["Gde stoji brojač", `<p>U samom <code>RefCell</code>-u, odmah uz vrednost. <code>RefCell&lt;String&gt;</code> zato ima 32 bajta umesto 24, što proverava test <code>the_counter_is_eight_bytes</code>. Na slici su to dva reda iste promenljive.</p>`],
      ["Zašto je drop napisan", `<p>Da bi se videlo kad broj pada. Bez toga bi <code>a</code> i <code>b</code> živeli do kraja funkcije, a <code>try_borrow_mut</code> bi vratio grešku.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, h = [block(t)];
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Prazan okvir." },
        { stack: [run(...cell(0, t, n, "h", { flag: ON, text: ON }))], heap: h, count: [1, 0], hl: [NEW], say: `${code("cell")} je na stack-u, a čine ga brojač pozajmica i sam ${code("String")}. Niko još ne gleda, pa je brojač 0.` },
        { stack: [run(...cell(1, t, n, "h", { flag: ON }), guard("a", ON))], heap: h, count: [1, 0], hl: ["let a = cell.borrow();"], say: `Prvi čitalac. Brojač je 1. To nije uradio prevodilac, nego naredba koja se izvršila.` },
        { stack: [run(...cell(2, t, n, "h", { flag: ON }), guard("a"), guard("b", ON))], heap: h, count: [1, 0], hl: ["let b = cell.borrow();"], say: `Drugi čitalac. Pozitivan broj znači „samo čitaju“, pa i on sme.` },
        { stack: [run(...cell(2, t, n), guard("a"), guard("b"), v("both", 2 * n, ON))], heap: h, count: [1, 0], hl: ["let both = a.len() + b.len();"], say: `Oba gledaju istu vrednost. Zbir dužina je ${code(2 * n)}.` },
        { stack: [run(...cell(1, t, n, "h", { flag: ON }), dropped("a"), guard("b"), v("both", 2 * n))], heap: h, count: [1, 0], hl: ["drop(a);"], say: `Čuvar ${code("a")} nestaje, i u svom ${code("drop")}-u smanji brojač.` },
        { stack: [run(...cell(0, t, n, "h", { flag: ON }), dropped("a"), dropped("b"), v("both", 2 * n))], heap: h, count: [1, 0], hl: ["drop(b);"], say: `Otišao je i drugi. Brojač je opet 0: niko ne gleda.` },
        { stack: [run(...cell(0, t, n), dropped("a"), dropped("b"), v("both", 2 * n), v("free", "true", { state: "found" }))], heap: h, count: [1, 0], hl: ["let free = cell.try_borrow_mut().is_ok();"], say: `Zato bi izmena sada bila dozvoljena. Privremeni čuvar je nestao već na kraju ovog reda, pa je brojač ostao 0.` },
        { stack: [], heap: [block(t, FREED)], count: [1, 1], answer: `${2 * n} true`, hl: ['format!("{both} {free}")'], say: `Nestaje ${code("cell")}, i sa njim tekst. Brojač nema posla sa oslobađanjem; vlasnik je sve vreme bio jedan.` },
      ];
    },
    draw,
  };
  const writing = {
    id: "izmena", tab: "2. borrow_mut", name: "Jedan koji menja", file: "writing", title: "Menja se i bez let mut", height: H,
    lead: "<code>cell</code> nije <code>mut</code>, a tekst u njemu se ipak menja. Brojač dok traje izmena ima vrednost −1, i ona znači „zauzeto“.",
    pro: "Izmena kroz deljeni pogled, na primer iz metode sa &self", con: "Iz potpisa funkcije se više ne vidi da nešto menja",
    article: [
      ["Zašto −1", `<p>Jedan broj opisuje sva tri stanja: 0 je slobodno, pozitivan broj je toliko čitalaca, a negativan je onaj ko menja. Zato je provera jedno poređenje.</p>`],
      ["Kome ovo treba", `<p>Kad vrednost ima više vlasnika, <code>Rc</code> daje samo <code>&amp;T</code>, pa je <code>Rc&lt;RefCell&lt;T&gt;&gt;</code> čest par; vidi <a href="../rc_counts/index.html#krug">čvorove koji se poznaju</a>. Drugi slučaj je keš u metodi koja spolja samo čita: <a href="../../rust_patterns/interior_mutability/index.html">Interior mutability</a>.</p>`],
      ["into_inner", `<p>Preuzima ceo <code>cell</code> i vraća vrednost iz njega, bez kopije slova. Brojač ne proverava, jer ko ima ceo <code>RefCell</code> sigurno je jedini.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, w = `${t}!`, cap = Math.max(8, 2 * n), old = block(t, FREED), now = { id: "h2", title: "slova, novo mesto", cells: [...w], cap };
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Prazan okvir." },
        { stack: [run(...cell(0, t, n, "h", { flag: ON, text: ON }))], heap: [block(t)], count: [1, 0], hl: [NEW], say: `Isti početak. Obrati pažnju da piše ${code("let cell")}, bez ${code("mut")}.` },
        { stack: [run(...cell(-1, t, n, "h", { flag: ON }), guard("w", ON))], heap: [block(t)], count: [1, 0], hl: ["let mut w = cell.borrow_mut();"], say: `Brojač je bio 0, pa je izmena dozvoljena. Sada je −1: niko drugi ne sme ni da čita. ${code("mut")} uz ${code("w")} se odnosi na čuvara.` },
        { stack: [run(...cell(-1, w, cap, "h2", { text: ON }), guard("w"))], heap: [old, { ...now, on: { [n]: "active" } }], count: [2, 1], hl: ["w.push('!');"], say: `Kopija nije imala slobodnog mesta, pa su se slova preselila. Upravo zato niko nije smeo da ih gleda.` },
        { stack: [run(...cell(0, w, cap, "h2", { flag: ON }), dropped("w"))], heap: [old, now], count: [2, 1], hl: ["drop(w);"], say: `Čuvar nestaje i vraća brojač na 0.` },
        { stack: [{ name: "pozivalac", vars: [v("rezultat", `ptr, len ${w.length}, cap ${cap}`, { to: "h2", state: "found" })] }], heap: [old, now], count: [2, 1], answer: w, hl: ["cell.into_inner()"], say: `${code("String")} izlazi iz ${code("cell")}-a i prelazi pozivaocu. Slova nisu prepisana, a brojača više nema.` },
      ];
    },
    draw,
  };
  const asking = {
    id: "pitanje", tab: "3. try_borrow_mut", name: "Pitanje umesto zahteva", file: "asking", title: "Može da se pita, bez opasnosti od pada", height: H,
    lead: "<code>try_borrow_mut</code> pogleda isti brojač, ali kad je zauzeto vrati <code>Err</code>. Program odlučuje šta dalje.",
    pro: "Zauzeto je običan odgovor, a ne pad programa", con: "Mora da postoji smislen odgovor na „sada ne može“",
    article: [
      ["Kada ga koristiti", `<p>Kad je zauzetost očekivana, na primer kad funkcija sme da bude pozvana iz same sebe. Ako po zamisli nikad ne sme da bude zauzeto, <code>borrow_mut</code> je bolji: panika pokaže grešku na mestu gde je nastala, umesto da se izmena tiho preskoči.</p>`],
      ["Ne čeka", `<p>Odgovor stiže odmah. Čekanje bi u jednoj niti trajalo zauvek, jer onaj ko drži pozajmicu ne može da nastavi dok mi čekamo. Sa više niti čekanje ima smisla, i to radi <code>Mutex</code>.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, h = [block(t)];
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Prazan okvir." },
        { stack: [run(...cell(0, t, n, "h", { flag: ON, text: ON }))], heap: h, count: [1, 0], hl: [NEW], say: "Brojač kreće od 0." },
        { stack: [run(...cell(1, t, n, "h", { flag: ON }), guard("look", ON))], heap: h, count: [1, 0], hl: ["let look = cell.borrow();"], say: `Neko čita, i brojač je 1.` },
        { stack: [run(...cell(1, t, n, "h", { flag: BAD }), guard("look"), v("busy", "true", ON))], heap: h, count: [1, 0], hl: ["let busy = cell.try_borrow_mut().is_err();"], say: `Za izmenu bi brojač morao da bude 0, a nije. Odgovor je ${code("Err")}, ništa nije promenjeno i program ide dalje.` },
        { stack: [run(...cell(0, t, n, "h", { flag: ON }), dropped("look"), v("busy", "true"))], heap: h, count: [1, 0], hl: ["drop(look);"], say: `Čitalac je gotov.` },
        { stack: [run(...cell(0, t, n), dropped("look"), v("busy", "true"), v("free", "true", { state: "found" }))], heap: h, count: [1, 0], hl: ["let free = cell.try_borrow_mut().is_ok();"], say: `Isto pitanje, drugi odgovor. Isti red koda nekad prođe, a nekad ne, i to prevodilac ne može da zna.` },
        { stack: [], heap: [block(t, FREED)], count: [1, 1], answer: "true true", hl: ['format!("{busy} {free}")'], say: `Kraj funkcije, i sve je oslobođeno.` },
      ];
    },
    draw,
  };
  const STOP = "panika: RefCell already borrowed";
  const panicking = {
    id: "panika", tab: "4. Panika", name: "Prekršeno pravilo", file: "panicking", crashes: "RefCell already borrowed", title: "Prevelo se, a pada kad stigne dovde", height: H,
    lead: "Neko čita, a mi tražimo izmenu. Sa običnim <code>String</code>-om to bi bila greška E0502 pri prevođenju. Ovde program padne dok radi.",
    pro: "Pravilo je i dalje zaštićeno: niko ne vidi pola izmene", con: "Greška se vidi tek ako se taj put u programu stvarno izvrši",
    article: [
      ["Ista greška, dva trenutka", `<p>Zameni <code>RefCell</code> običnim <code>let mut s</code>, i prevodilac će odbiti isti raspored sa E0502, kao na stranici <a href="../vec_growth/index.html#greska">Vec growth</a>. <code>RefCell</code> ne ukida pravilo, nego ga pomera iz prevođenja u rad programa.</p>`],
      ["Najčešći uzrok", `<p>Čuvar koji živi duže nego što izgleda. <code>let look = cell.borrow()</code> traje do kraja bloka, a <code>cell.borrow().len()</code> samo do kraja naredbe. Zato uzmi šta treba u jednom redu i ne čuvaj čuvara.</p>`],
      ["Šta biva posle panike", `<p>Panika, za razliku od prepunjenog stack-a, uredno zatvara okvire: promenljive nestaju, čuvar vrati brojač, a tekst se oslobodi. Test <code>a_panic_gives_the_borrow_back</code> to proverava.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, h = [block(t)];
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Prazan okvir." },
        { stack: [run(...cell(0, t, n, "h", { flag: ON, text: ON }))], heap: h, count: [1, 0], hl: [NEW], say: "Brojač kreće od 0." },
        { stack: [run(...cell(1, t, n, "h", { flag: ON }), guard("look", ON))], heap: h, count: [1, 0], hl: ["let look = cell.borrow();"], say: `Čitalac dobija ime, ${code("look")}, pa živi do kraja funkcije.` },
        { stack: [run(...cell(1, t, n, "h", { flag: BAD }), guard("look", BAD))], heap: h, count: [1, 0], error: STOP, crash: "RefCell already borrowed", hl: ["cell.borrow_mut().push('!');"], say: `${code("borrow_mut")} pogleda brojač i nađe 1. Da dozvoli, ${code("push")} bi mogao da preseli slova koja ${code("look")} gleda. Zato umesto toga izaziva paniku.` },
        { stack: [run(...cell(0, t, n, "h", { flag: ON }), dropped("look"))], heap: h, count: [1, 0], error: STOP, crash: "RefCell already borrowed", hl: ["cell.borrow_mut().push('!');"], say: `Panika zatvara okvir unazad. Prvo nestaje ${code("look")}, i brojač pada na 0.` },
        { stack: [], heap: [block(t, FREED)], count: [1, 1], error: STOP, crash: "RefCell already borrowed", answer: "pada: already borrowed", hl: ["cell.borrow_mut().push('!');"], say: `Zatim ${code("cell")}, pa se i tekst oslobodi. Isto se dalje dešava u ${code("main")}-u, i program se gasi. Do ${code("format!")} se nije stiglo.` },
      ];
    },
    draw,
  };
  const ERR = "E0277: RefCell<String> ne sme da se deli između niti";
  const threads = {
    id: "greska", tab: "5. E0277", name: "RefCell i dve niti", file: "two_threads", fails: "E0277", title: "Brojač nije napravljen za dve niti", height: 350,
    lead: "Provera i izmena brojača su dva koraka. Dve niti bi između njih mogle da uđu obe. Zato prevodilac ne pušta <code>RefCell</code> u drugu nit.",
    pro: "Trka oko brojača nije moguća", con: "Za niti treba drugi tip: Mutex ili RwLock",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0277]: \`RefCell&lt;String&gt;\` cannot be shared between threads safely</code>, i odmah predloži <code>std::sync::RwLock</code>.</p>`],
      ["Šta menja Mutex", `<p>Isto pitanje, „da li je slobodno“, ali sa naredbom procesora koja proverava i zauzima u jednom koraku. I umesto panike, ko zatekne zauzeto, sačeka. Pogledaj <a href="../shared_state/index.html#brava">Arc&lt;Mutex&gt;</a>.</p>`],
      ["Pravilo iza poruke", `<p>Oznaka <code>Sync</code> znači da dve niti smeju istovremeno da drže <code>&amp;T</code>. <code>RefCell</code> je nema, jer kroz <code>&amp;T</code> menja brojač bez zaštite. Nije zabranjeno predati ceo <code>RefCell</code> jednoj drugoj niti, pod uslovom da je to i njegova vrednost dozvoljena.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, h = [block(t)], CALL = "scope.spawn(|| cell.borrow_mut().push('!'));", nit = (...vars) => ({ name: "nit", thread: "scope.spawn", vars });
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Prazan okvir." },
        { stack: [run(...cell(0, t, n, "h", { flag: ON, text: ON }))], heap: h, count: [1, 0], hl: [NEW], say: "Jedan RefCell, za koji će znati dve niti." },
        { stack: [run(...cell(0, t, n, "h", { flag: BAD }))], heap: h, count: [1, 0], error: ERR, hl: [CALL], say: `Nit bi dobila pogled na ${code("cell")}. Prevodilac staje ovde. Sledeće slike pokazuju šta bi moglo da se desi.` },
        { stack: [run(...cell(0, t, n), v("pročitano", 0, ON)), nit(v("pročitano", 0, ON))], heap: h, count: [1, 0], error: ERR, hl: ["cell.borrow_mut().push('?');"], say: `Obe niti pročitaju brojač u istom trenutku. Obe vide 0, dakle slobodno.` },
        { stack: [run(...cell(-1, t, n, "h", { flag: BAD }), v("čuvar", "postoji", BAD)), nit(v("čuvar", "postoji", BAD))], heap: [block(t, BAD)], count: [1, 0], error: ERR, answer: "ne prevodi se: E0277", hl: ["cell.borrow_mut().push('?');"], say: `Obe upišu −1, i obe misle da su jedine. Dva ${code("push")}-a bi istovremeno pisala po istim slovima.` },
      ];
    },
    draw: (f) => LC.memory(f, 350),
  };

  LC.start({
    title: "RefCell at runtime", group: "Borrowing", home: "memory/index.html", strict: true,
    summary: "Brojač pozajmica koji se menja dok program radi: dva čitaoca, jedan koji menja, i panika kad se pravilo prekrši.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst", size: 10 }],
      presets: [{ label: "Četiri slova", values: { text: "mapa" } }, { label: "Jedno slovo", values: { text: "x" } }],
      parse({ text }) {
        if (!/^[a-zA-Z]{1,6}$/.test(text.trim())) throw new Error("Od 1 do 6 slova bez kvačica.");
        return { text: text.trim() };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("") }),
      valid: ({ text }, answer, { id }) => answer === { citanje: `${2 * text.length} true`, izmena: `${text}!`, pitanje: "true true", panika: "pada: already borrowed", greska: "ne prevodi se: E0277" }[id],
    },
    scenes: [reading, writing, asking, panicking, threads],
    compare: {
      tab: "Pravila", verdictTitle: "Isto pravilo, drugi čuvar",
      verdict: () => `<table><thead><tr><th></th><th>ko proverava</th><th>kad je prekršeno</th><th>cena</th></tr></thead><tbody>
        <tr><td><code>&amp;T</code> i <code>&amp;mut T</code></td><td>prevodilac</td><td>ne prevodi se</td><td>nema je</td></tr>
        <tr><td><code>RefCell&lt;T&gt;</code></td><td>brojač, dok program radi</td><td>panika</td><td>brojač, i provera pri svakoj pozajmici</td></tr>
        <tr><td><code>Mutex&lt;T&gt;</code></td><td>brava, za više niti</td><td>nit čeka</td><td>brava, i čekanje</td></tr></tbody></table>
        <p>Uzimaj ih ovim redom. <code>RefCell</code> dolazi na red tek kad znaš da je raspored ispravan, a prevodilac to ne može da vidi.</p>`,
      article: [
        ["Kad je dovoljno manje", `<p>Za male vrednosti koje se cele prepisuju (brojač, zastavica) dovoljan je <code>Cell</code>: nema brojača, jer ne daje pogled na unutrašnjost. Za vrednost koja se upiše jednom tu je <code>OnceCell</code>.</p>`],
        ["Povezane stranice", `<ul><li><a href="../temporaries/index.html"><b>Temporaries</b></a>: zašto čuvar bez imena ume da potraje duže nego što izgleda.</li><li><a href="../borrowing/index.html"><b>Shared and exclusive borrows</b></a>: pravilo koje proverava prevodilac.</li><li><a href="../../rust_patterns/interior_mutability/index.html"><b>Interior mutability</b></a>: kako se koristi u stvarnom kodu.</li><li><a href="../../concepts/rc-i-refcell.html"><b>Rc i RefCell</b></a>: kao pojam, sa zadacima.</li><li><a href="../cell_types/index.html"><b>Cell and OnceCell</b></a>: izmena kroz pogled bez brojača pozajmica.</li><li><a href="../panic_unwind/index.html"><b>Panic and unwinding</b></a>: šta se desi sa vlasnicima posle panike.</li><li><a href="../shadowing/index.html"><b>Shadowing</b></a>: čuvar kome je ime sakriveno i dalje drži pozajmicu.</li><li><a href="../rwlock_poison/index.html"><b>RwLock and lock poisoning</b></a>: isto pravilo između niti: čeka se umesto panike.</li><li><a href="../two_phase_borrows/index.html"><b>Two-phase borrows</b></a>: zašto kroz čuvara ne prolazi ni <code>v.push(v.len())</code>.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/cell/struct.RefCell.html" target="_blank" rel="noopener">RefCell</a>, <a href="https://doc.rust-lang.org/std/cell/index.html" target="_blank" rel="noopener">std::cell</a> i <a href="https://doc.rust-lang.org/book/ch15-05-interior-mutability.html" target="_blank" rel="noopener">RefCell&lt;T&gt; and the Interior Mutability Pattern</a>.</p>`],
      ],
    },
  });
})();
