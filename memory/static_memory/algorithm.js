// Static memory: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const str = (name, t, cap, to, o) => v(name, `ptr, len ${t.length}, cap ${cap}`, { to, ...o });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const WORD = "glasno", START = "pub fn run(n: usize) -> ", LET = 'let word = "glasno";';
  const lit = (o = {}) => ({ id: "lit", static: true, title: "tekst u programu", cells: [...WORD], ...o });
  const look = (name, n, o) => v(name, `ptr, len ${n}`, { to: "lit", borrow: true, ...o });
  const span = (n, s = "active") => Object.fromEntries(Array.from({ length: n }, (_, i) => [i, s]));
  const H = 300, draw = (f) => LC.memory(f, H);
  const literal = {
    id: "tekst", tab: "1. Tekst u navodnicima", name: "&'static str", file: "literal", title: "Slova su već tu kad program počne", height: 250,
    lead: "Tekst napisan u kodu je deo samog programa. <code>word</code> je samo pogled na njega, pa na heap-u nema ničega.",
    pro: "Bez traženja memorije i bez oslobađanja", con: "Tekst ne može da se menja",
    article: [
      ["Odakle slova u memoriji", `<p>Prevodilac ih upiše u izvršni fajl. Kad se program pokrene, sistem taj deo fajla učita u memoriju i dozvoli samo čitanje. Zato postoje pre prve naredbe u <code>main</code>.</p>`],
      ["Šta znači 'static", `<p>Da pogled važi do kraja programa. Zato sme da se vrati iz funkcije, iako je <code>word</code> lokalna promenljiva: nestaje pogled, a ne tekst. Uporedi sa <a href="../borrowing/index.html#lokalna">vraćanjem pogleda na lokalni String</a>, gde nestaje i tekst.</p>`],
      ["Šta nije nacrtano", `<p>U prikazu „Sa main“ i <code>main</code> ima svoje tekstove, na primer <code>"Ana"</code> i šablone za <code>println!</code>. I oni su u ovom prostoru, ali nisu nacrtani, da slika ostane pregledna.</p>`],
    ],
    frames: ({ n }) => [
      { stack: [run()], heap: [lit()], count: [0, 0], hl: [START], say: `Funkcija je tek počela, a tekst je već u memoriji. Stoji u trećem prostoru, koji nije ni stack ni heap.` },
      { stack: [run(look("word", 6, ON))], heap: [lit()], count: [0, 0], hl: [LET], say: `${code("word")} je adresa i dužina. Ništa se ne traži i ništa se ne prepisuje; brojač ispod slike ostaje na nuli.` },
      { stack: [run(look("word", 6), look("same", 6, ON))], heap: [lit()], count: [0, 0], hl: ["let same = word;"], say: `Pogled je ${code("Copy")}, pa ${code("word")} i dalje važi. Oba vode na isto mesto.` },
      { stack: [run(look("word", 6), look("same", 6))], heap: [lit({ on: span(n) })], count: [0, 0], hl: ["&same[..n]"], say: `Isečak od ${code(n)} ${n === 1 ? "bajta" : "bajtova"} je nov pogled na isti tekst: ista adresa, manja dužina.` },
      { stack: [{ name: "pozivalac", vars: [look("rezultat", n, { state: "found" })] }], heap: [lit({ on: span(n) })], count: [0, 0], answer: WORD.slice(0, n), hl: ["&same[..n]"], say: `Okvir funkcije je nestao, a pogled i dalje važi, jer tekst ne pripada nijednom okviru.` },
    ],
    draw: (f) => LC.memory(f, 250),
  };
  const copied = {
    id: "kopija", tab: "2. Kopija na heap-u", name: "to_string", file: "copied", title: "Da bi se menjao, tekst mora na heap", height: H,
    lead: "<code>to_string</code> prepiše slova iz programa na heap. Tek ta kopija ima vlasnika, i sme da raste.",
    pro: "Tekst sme da se menja i da raste", con: "Traženje memorije i prepisivanje slova",
    article: [
      ["Razlika između &str i String na jednom mestu", `<p><code>word</code> i <code>s</code> izgledaju slično: adresa i dužina. Ali <code>s</code> ima i kapacitet, i vlasnik je onoga na šta pokazuje. Zato jedan sme da raste i mora da se oslobodi, a drugi ni jedno ni drugo.</p>`],
      ["Kada ne praviti kopiju", `<p>Ako je tekst uvek jedan od nekoliko unapred poznatih, vraćaj <code>&amp;'static str</code>. Ako se menja samo ponekad, koristi <code>Cow</code>; o tome je <a href="../../rust_patterns/cow/index.html">Cow</a>.</p>`],
    ],
    frames({ n }) {
      const t = WORD.slice(0, n), w = `${t}!`, cap = Math.max(8, 2 * n), old = { id: "h", title: "prvo mesto od s", cells: [...t] }, now = { id: "h2", title: "slova od s", cells: [...w], cap };
      return [
        { stack: [run()], heap: [lit()], count: [0, 0], hl: [START], say: "Isti početak: tekst je u programu, a heap je prazan." },
        { stack: [run(look("word", 6, ON))], heap: [lit()], count: [0, 0], hl: [LET], say: `Pogled na tekst u programu.` },
        { stack: [run(look("word", 6), str("s", t, n, "h", ON))], heap: [lit({ on: span(n) }), old], count: [1, 0], hl: ["let mut s = word[..n].to_string();"], say: `Traži se mesto na heap-u i prepisuje se ${code(t)}. Sada postoje dva primerka istih slova: jedan samo za čitanje, i jedan čiji je vlasnik ${code("s")}.` },
        { stack: [run(look("word", 6), str("s", w, cap, "h2", ON))], heap: [lit(), { ...old, ...FREED }, { ...now, on: { [n]: "active" } }], count: [2, 1], hl: ["s.push('!');"], say: `Kopija nije imala slobodnog mesta, pa se seli na veće. Tekst u programu se nije promenio.` },
        { stack: [{ name: "pozivalac", vars: [str("rezultat", w, cap, "h2", { state: "found" })] }], heap: [lit(), { ...old, ...FREED }, now], count: [2, 1], answer: w, hl: ["s.push('!');"], say: `${code("s")} se vraća pozivaocu, koji sada mora i da ga oslobodi. Tekst u programu ne oslobađa niko.` },
      ];
    },
    draw,
  };
  const calls = (k, o = {}) => ({ id: "calls", static: true, title: "CALLS", text: `AtomicUsize: ${k}`, ...o });
  const counter = {
    id: "brojac", tab: "3. static", name: "static brojač", file: "counter", number: true, title: "Jedno mesto za ceo program", height: 270,
    lead: "<code>static</code> promenljiva nije ni u čijem okviru. Svaki poziv svake funkcije vidi isto mesto.",
    pro: "Stanje preživi poziv, bez prosleđivanja", con: "Skrivena veza između funkcija; teže se testira",
    article: [
      ["Zašto AtomicUsize, a ne usize", `<p><code>static</code> vide sve niti. Rust zato dozvoljava izmenu samo kroz tip koji to podnosi: atomski broj, <code>Mutex</code>, ili <code>OnceLock</code> za vrednost koja se postavi jednom. Običan broj je četvrti program.</p>`],
      ["Razlika između static i const", `<p><code>static</code> je jedno mesto u memoriji, sa adresom. <code>const</code> nije mesto, nego vrednost koja se upiše svuda gde je pomenuta. Za brojeve i kratke tekstove koji se ne menjaju uzmi <a href="../../concepts/const.html"><code>const</code></a>.</p>`],
      ["Zašto se pamti before", `<p>Brojač se ne vraća na nulu između poziva. Da se <code>run</code> pozove još jednom, počeo bi od broja na kome je stao. Zato se vraća razlika.</p>`],
    ],
    frames({ n }) {
      const f = [{ stack: [run()], heap: [calls(0)], count: [0, 0], hl: ["static CALLS: AtomicUsize = AtomicUsize::new(0);"], say: `Brojač postoji od početka programa, i počinje od 0. Nijedna funkcija ga nije napravila.` },
        { stack: [run(v("before", 0, ON))], heap: [calls(0)], count: [0, 0], hl: ["let before = CALLS.load(Ordering::Relaxed);"], say: `Pamti se vrednost sa početka.` }];
      for (let i = 1; i <= n; i++) f.push({ stack: [run(v("before", 0)), { name: "call", vars: [] }], heap: [calls(i, ON)], count: [0, 0], hl: ["CALLS.fetch_add(1, Ordering::Relaxed);"], say: i === 1 ? `${code("call")} nema nijednu promenljivu i ne prima ništa, a ipak menja stanje. Okvir će nestati, a broj ostaje.` : `Poziv broj ${i}. Nov okvir, a isto mesto u memoriji.` });
      f.push({ stack: [], heap: [calls(n, { state: "found" })], count: [0, 0], answer: String(n), hl: ["CALLS.load(Ordering::Relaxed) - before"], say: `Vraća se razlika, ${code(n)}. Funkcija je gotova, a brojač ostaje na ${code(n)} za sledećeg.` });
      return f;
    },
    draw: (f) => LC.memory(f, 270),
  };
  const ERR = "E0594: static bez posebnog tipa ne može da se menja";
  const plain = (k, o = {}) => ({ id: "calls", static: true, title: "CALLS", text: `usize: ${k}`, ...o });
  const wrong = {
    id: "greska", tab: "4. E0594", name: "Izmena običnog static", file: "plain_static", fails: "E0594", title: "Svi ga vide, pa ga niko ne sme menjati", height: 320,
    lead: "Običan broj u <code>static</code> je samo za čitanje. Slika pokazuje šta bi bilo kad bi ga dve niti menjale.",
    pro: "Izgubljene izmene nisu moguće", con: "Za izmenu mora da se izabere tip koji to podnosi",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0594]: cannot assign to immutable static item \`CALLS\`</code>.</p>`],
      ["Šta je sa static mut", `<p>Postoji, ali svaki pristup traži <code>unsafe</code>, jer prevodilac više ne čuva od istovremenih izmena. Skoro uvek je bolji <code>AtomicUsize</code>, <code>Mutex</code> ili <code>OnceLock</code>.</p>`],
    ],
    frames({ n }) {
      const read = v("pročitano", 0), other = (...vars) => ({ name: "nit", thread: "isti poziv run", vars });
      return [
        { stack: [run()], heap: [plain(0)], count: [0, 0], hl: ["static CALLS: usize = 0;"], say: `Ovog puta je u ${code("static")} običan broj.` },
        { stack: [run()], heap: [plain(0, BAD)], count: [0, 0], error: ERR, hl: ["CALLS += n;"], say: `Ovaj red bi menjao mesto koje vidi ceo program. Prevodilac tu staje, čak i kad program ima samo jednu nit.` },
        { stack: [run({ ...read, ...ON }), other({ ...read, ...ON })], heap: [plain(0)], count: [0, 0], error: ERR, hl: ["CALLS += n;"], say: `Da se prevede, i da istu funkciju pozovu dve niti: obe prvo pročitaju 0.` },
        { stack: [run(read, v("upisuje", n, ON)), other(read)], heap: [plain(n)], count: [0, 0], error: ERR, hl: ["CALLS += n;"], say: `Prva doda svoje i upiše ${code(n)}.` },
        { stack: [run(read, v("upisuje", n)), other(read, v("upisuje", n, BAD))], heap: [plain(n, BAD)], count: [0, 0], error: ERR, answer: "ne prevodi se: E0594", hl: ["CALLS += n;"], say: `Druga je računala od stare nule, pa i ona upiše ${code(n)}. Trebalo je ${code(2 * n)}; jedna izmena je izgubljena, i niko to ne prijavi.` },
      ];
    },
    draw: (f) => LC.memory(f, 320),
  };

  LC.start({
    title: "Static memory", group: "Static", home: "memory/index.html", strict: true,
    summary: "Treći prostor, pored stack-a i heap-a: tekst između navodnika i promenljive static, koji postoje od početka do kraja programa.",
    main: { param: "n", arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "broj n", size: 4 }],
      presets: [{ label: "Tri", values: { n: "3" } }, { label: "Šest: ceo tekst", values: { n: "6" } }, { label: "Jedan", values: { n: "1" } }],
      parse({ n }) {
        if (!/^[1-6]$/.test(n.trim())) throw new Error("Broj od 1 do 6.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 6) }),
      valid: ({ n }, answer, { id }) => answer === { tekst: "glasno".slice(0, n), kopija: `${"glasno".slice(0, n)}!`, brojac: String(n), greska: "ne prevodi se: E0594" }[id],
    },
    scenes: [literal, copied, counter, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Tri prostora, tri životna veka",
      verdict: () => `<table><thead><tr><th>prostor</th><th>nastaje</th><th>nestaje</th><th>primer</th></tr></thead><tbody>
        <tr><td>stack</td><td>pozivom funkcije</td><td>povratkom iz nje</td><td><code>let n = 5;</code></td></tr>
        <tr><td>heap</td><td>kad ga neko zatraži</td><td>kad nestane vlasnik</td><td><code>String::from("a")</code></td></tr>
        <tr><td>static</td><td>sa programom</td><td>sa programom</td><td><code>"a"</code>, <code>static</code></td></tr></tbody></table>
        <p>Tekst koji se ne menja ostavi u programu i prosleđuj kao <code>&amp;str</code>. Promenljivo <code>static</code> stanje izbegavaj dok možeš vrednost da proslediš kao argument.</p>`,
      article: [
        ["Zašto String::from traži kopiju", `<p><code>String</code> mora da bude vlasnik svojih slova, da bi smeo da ih menja i oslobodi. Slova u programu nemaju vlasnika. Zato <code>String::from("hvala")</code>, koji se vidi na skoro svakoj stranici ove celine, uvek počinje prepisivanjem iz ovog prostora na heap.</p>`],
        ["Povezane stranice", `<ul><li><a href="../string_slices/index.html"><b>String, &amp;str and bytes</b></a>: isečci iznutra.</li><li><a href="../threads/index.html"><b>Threads and Arc</b></a>: zašto je deljeno stanje opasno.</li><li><a href="../../concepts/const.html"><b>const</b></a>: kao pojam.</li><li><a href="../memory_leaks/index.html"><b>Memory leaks</b></a>: <code>Box::leak</code> daje pogled koji važi do kraja programa, a vrednost je na heap-u.</li><li><a href="../thread_local_storage/index.html"><b>Thread-local storage</b></a>: ista deklaracija, a svaka nit ima svoju vrednost.</li><li><a href="../../rust_patterns/atomic_updates/index.html"><b>Atomic update instead of load and store</b></a>: kako dve niti menjaju isti brojač bez gubitka.</li><li><a href="../atomics_ordering/index.html"><b>Atomics and ordering</b></a>: kada je Relaxed dovoljan za brojač.</li><li><a href="../dangling_references/index.html"><b>Dangling references</b></a>: kada je <code>&amp;'static str</code> pravi rezultat, a kada samo promeni grešku.</li><li><a href="../../rust_patterns/lazy_lock/index.html"><b>LazyLock instead of static mut</b></a>: <code>static</code> čija vrednost ne može da nastane pri prevođenju.</li><li><a href="../c_strings/index.html"><b>CString and foreign code</b></a>: <code>c"..."</code>: tekst u programu kome je nula već dodata.</li><li><a href="../executable_sections/index.html"><b>What is in the executable</b></a>: koji deo od ovoga je u fajlu, a koji se pojavi tek pri pokretanju.</li><li><a href="../constant_promotion/index.html"><b>Constant promotion</b></a>: kad i vrednost bez imena, kao <code>&amp;5</code>, dobije mesto u ovom prostoru.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/reference/items/static-items.html" target="_blank" rel="noopener">static items</a>, <a href="https://doc.rust-lang.org/std/sync/atomic/type.AtomicUsize.html" target="_blank" rel="noopener">AtomicUsize</a>, <a href="https://doc.rust-lang.org/error_codes/E0594.html" target="_blank" rel="noopener">E0594</a>.</p>`],
      ],
    },
  });
})();
