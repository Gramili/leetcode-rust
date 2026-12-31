// Cell and OnceCell: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const START = "pub fn run(text: &str) -> String {", NEW = "let cell = Cell::new(String::from(text));";
  // Tekst na stack-u; prazan String nema blok na heap-u, pa nema ni strelice.
  const str = (name, t, cap, to, o) => (t ? v(name, `ptr, len ${t.length}, cap ${cap}`, { to, ...o }) : v(name, "len 0, cap 0", o));
  const look = (name, to, o) => v(name, "adresa", { to: `run.${to}`, borrow: true, ...o });
  const block = (id, t, o) => ({ id, title: "slova", cells: [...t], ...o });
  const grown = (n) => Math.max(8, 2 * n), GONE = { moved: true };
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const empty = (say, hl = START) => ({ stack: [run()], heap: [], count: [0, 0], hl: [hl], say });

  const number = {
    id: "broj", tab: "1. get i set", name: "Cell sa brojem", file: "number", title: "Dva obična pogleda, i oba menjaju", ...pic(240),
    lead: "<code>a</code> i <code>b</code> su obični deljeni pogledi, <code>&amp;Cell</code>. Kroz obične poglede se inače samo čita, a ovde broj menjaju oba. Nema ni brojača pozajmica ni provere.",
    pro: "Izmena kroz deljeni pogled, bez brojača i bez mogućnosti panike", con: "Vrednost se uvek čita i upisuje cela",
    article: [
      ["Zašto to nije prekršeno pravilo", `<p>Deljeni pogled zabranjuje izmenu da niko ne bi gledao u nešto što se pod njim promeni. <code>Cell</code> to rešava sa druge strane: ne dozvoljava da neko uopšte gleda unutra. <code>get</code> vrati <b>kopiju</b> broja, a <code>set</code> upiše ceo nov broj. Kad niko nema adresu samog broja, nema ni koga da izmena iznenadi.</p>`],
      ["Razlika prema RefCell", `<p><a href="../refcell_runtime/index.html">RefCell</a> daje pogled na unutrašnjost, pa mora da broji ko gleda. <code>Cell</code> pogled ne daje, pa nema šta da broji: <code>Cell&lt;usize&gt;</code> ima 8 bajtova kao i <code>usize</code>, a <code>Cell&lt;String&gt;</code> 24 kao i <code>String</code>. <code>RefCell&lt;String&gt;</code> ima 32. Test: <code>no_counter_next_to_the_value</code>.</p>`],
      ["get radi samo za Copy", `<p>Kopija koju vraća <code>get</code> nastaje prepisivanjem bajtova. Za <code>String</code> bi to dalo dva vlasnika istih slova, pa <code>cell.get()</code> tu daje E0599: <code>the method \`get\` exists for struct \`Cell&lt;String&gt;\`, but its trait bounds were not satisfied</code>, i ispod toga <code>\`String: Copy\`</code>. Kako se menja tekst, pokazuje sledeći program.</p>`],
      ["Kraći zapis", `<p><code>a.set(a.get() + 1)</code> može i kao <code>a.update(|x| x + 1)</code>, od Rusta 1.88.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, m = n + 1, s = (x, o, ...rest) => [run(v("len", x, o), ...rest)], a = (o) => look("a", "len", o), b = (o) => look("b", "len", o);
      const f = (stack, hl, say, o) => ({ stack, heap: [], count: [0, 0], hl: [hl], say, ...o });
      return [
        empty("Prazan okvir."),
        f(s(n, ON), "let len = Cell::new(text.len());", `Broj ${code(n)} stoji na stack-u, u samoj promenljivoj. ${code("Cell")} oko njega ne dodaje nijedan bajt. Obrati pažnju da nigde ne piše ${code("let mut")}.`),
        f(s(n, {}, a(ON), b(ON)), "let b = &len;", `Dva pogleda na istu ćeliju. Oba su ${code("&")}, a ne ${code("&mut")}, pa smeju da postoje istovremeno.`),
        f(s(m, ON, a(ON), b()), "a.set(a.get() + 1);", `${code("get")} vrati kopiju, ${code(n)}. Kopija se uveća, i ${code("set")} upiše ceo nov broj, ${code(m)}. Između ta dva poziva niko ne drži adresu samog broja.`),
        f(s(2 * m, ON, a(), b(ON)), "b.set(b.get() * 2);", `Sada isto radi ${code("b")}. Čita ono što je ostavio ${code("a")}, dakle ${code(m)}, i upisuje ${code(2 * m)}. Ovo je u jednoj niti, pa se dva koraka ne mogu ispreplesti sa tuđim.`),
        f(s(2 * m, { state: "found" }, a(), b()), 'format!("{} {}", a.get(), b.get())', `Oba pogleda čitaju isto mesto, pa oba daju ${code(2 * m)}.`),
        f([], 'format!("{} {}", a.get(), b.get())', `Kraj funkcije: okvir nestaje. Dva kopiranja broja po izmeni su sve što se desilo.`, { answer: `${2 * m} ${2 * m}` }),
      ];
    },
  };

  const moving = {
    id: "tekst", tab: "2. take i set", name: "Cell sa tekstom", file: "moving", title: "Tekst izađe, promeni se i vrati", ...pic(300),
    lead: "<code>String</code> ne može da se pročita kroz <code>get</code>, ali može da se <b>premesti</b>. <code>take</code> ga iznese i ostavi prazan, a <code>set</code> ga vrati.",
    pro: "Radi za svaki tip, i ne prepisuje slova", con: "Dok je tekst napolju, u ćeliji je prazan",
    article: [
      ["Šta tačno rade", `<ul><li><code>take()</code>: iznese vrednost, a ostavi <code>Default::default()</code>. Za tekst je to prazan <code>String</code>, koji ne traži memoriju.</li>
        <li><code>replace(nova)</code>: upiše novu, a staru vrati. Koristi se kad tip nema <code>Default</code>.</li>
        <li><code>set(nova)</code>: upiše novu, a staru pusti.</li>
        <li><code>into_inner()</code>: potroši ćeliju i vrati ono što je u njoj.</li></ul>
        <p>Isti potezi postoje i za obično <code>&amp;mut</code>, na stranici <a href="../take_replace_swap/index.html">Take, replace and swap</a>. Ovde im je dovoljno <code>&amp;</code>.</p>`],
      ["Šta se u memoriji pomera", `<p>Adresa, dužina i kapacitet, 24 bajta. Slova ostaju gde jesu; test <code>take_and_set_keep_the_address</code> proverava da je adresa ista posle izlaska i povratka. Na slici se blok menja zbog <code>push</code>, a ne zbog ćelije.</p>`],
      ["Zašto ne može samo da se dopiše", `<p><code>cell.push('!')</code> ne postoji. Za to bi trebao pogled na tekst unutra, a baš njega <code>Cell</code> ne daje. Šta bi pošlo naopako da ga daje, pokazuje peti program.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, w = `${t}!`, cap = grown(n), old = block("h", t, FREED), now = block("h2", w, { title: "slova, novo mesto", cap }), hollow = (o) => str("cell", "", 0, "", o), L = (o) => look("look", "cell", o);
      return [
        empty("Prazan okvir."),
        { stack: [run(str("cell", t, n, "h", ON), L(ON))], heap: [block("h", t)], count: [1, 0], hl: ["let look = &cell;"], say: `Ćelija drži tekst, a ${code("look")} je običan deljeni pogled na nju. Slova su na heap-u, kao kod svakog ${code("String")}-a.` },
        { stack: [run(hollow(ON), L(), str("s", t, n, "h", ON))], heap: [block("h", t)], count: [1, 0], hl: ["let mut s = look.take();"], say: `Tekst je premešten u ${code("s")}, a u ćeliji je ostao prazan ${code("String")}. Vlasnik slova je i dalje samo jedan, pa ništa nije moralo da se proverava.` },
        { stack: [run(hollow(), L(), str("s", w, cap, "h2", ON))], heap: [old, { ...now, on: { [n]: "active" } }], count: [2, 1], hl: ["s.push('!');"], say: `${code("s")} je obična promenljiva, pa se menja kao i svaki tekst. Slobodnog mesta nije bilo, i slova su se preselila. Ćelija o tome ne zna ništa.` },
        { stack: [run(str("cell", w, cap, "h2", ON), L(), v("s", "", GONE))], heap: [old, now], count: [2, 1], hl: ["look.set(s);"], say: `Tekst se vraća. ${code("set")} pri tome pusti ono što je zatekao, a to je bio prazan ${code("String")}, bez mesta na heap-u.` },
        { stack: [{ name: "pozivalac", vars: [str("rezultat", w, cap, "h2", { state: "found" })] }], heap: [old, now], count: [2, 1], answer: w, hl: ["cell.into_inner()"], say: `Ćelija se troši i predaje tekst pozivaocu. Brojač ispod slike je isti kao da ${code("Cell")}-a nije ni bilo.` },
      ];
    },
  };

  const lost = {
    id: "gubitak", tab: "3. Izgubljena izmena", name: "Dva take u isto vreme", file: "lost", title: "Neko zatekne praznu ćeliju", ...pic(410),
    lead: "Dok je tekst kod <code>a</code>, isto zatraži i <code>b</code>. Dobije prazan. Nema greške, nema panike, a znak pitanja na kraju nestane.",
    pro: "Memorija je ispravna: ništa nije pušteno dvaput", con: "Izmena se izgubi, i to se ne vidi ni u jednoj poruci",
    article: [
      ["Kako do ovoga dođe u stvarnom kodu", `<p>Retko u dva susedna reda. Obično metoda iznese vrednost, pa pozove drugu metodu istog objekta, a i ona radi <code>take</code>. Ili se funkcija vrati pre <code>set</code>, zbog znaka <code>?</code>, pa ćelija ostane prazna.</p>`],
      ["Isto to sa RefCell", `<p>Drugi <code>borrow_mut</code> bi izazvao paniku, na mestu gde je greška. Test <code>ref_cell_would_panic_instead</code> to pokazuje. Zato je <code>Cell</code> dobar za vrednosti koje se menjaju u jednom potezu, a <code>RefCell</code> za one koje se menjaju dok ih držiš.</p>`],
      ["Kako se čuva", `<ul><li>Između <code>take</code> i <code>set</code> ne zovi tuđi kod i ne izlazi iz funkcije.</li>
        <li>Neka u ćeliji bude <code>Option&lt;T&gt;</code>. Tada <code>take</code> ostavlja <code>None</code>, pa se „neko je već uzeo“ razlikuje od „prazan je“.</li></ul>`],
      ["Pravilo je sačuvano", `<p>Rust garantuje da nema dva vlasnika i nema pogleda na pušteno mesto. To ovde važi. Da će se izmene sabrati, to niko nije obećao.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, w = `${t}!`, cap = grown(n), old = block("h", t, { ...FREED, title: "prvo mesto od first" }), A = (o) => block("a", w, { title: "slova od first", cap, ...o }), B = (o) => block("b", "?", { title: "slova od second", cap: 8, ...o });
      const la = (o) => look("a", "cell", o), lb = (o) => look("b", "cell", o), hollow = (o) => str("cell", "", 0, "", o), F = (o) => str("first", w, cap, "a", o), S = (o) => str("second", "?", 8, "b", o);
      return [
        empty("Prazan okvir."),
        { stack: [run(str("cell", t, n, "h", ON), la(ON), lb(ON))], heap: [block("h", t)], count: [1, 0], hl: ["let (a, b) = (&cell, &cell);"], say: `Dva pogleda na istu ćeliju. Svaki želi da na kraj doda svoj znak.` },
        { stack: [run(hollow(ON), la(ON), lb(), F(ON))], heap: [old, A({ on: { [n]: "active" } })], count: [2, 1], hl: ["let mut first = a.take();", "first.push('!');"], say: `${code("a")} iznosi tekst i dopisuje ${code("!")}. Ćelija je sada prazna, ali tekst još nije vraćen.` },
        { stack: [run(hollow(BAD), la(), lb(ON), F(), str("second", "", 0, "", BAD))], heap: [old, A()], count: [2, 1], hl: ["let mut second = b.take();"], say: `${code("b")} radi isto i dobije <b>prazan</b> tekst. To je za ${code("take")} ispravan ishod, pa niko ništa ne prijavljuje.` },
        { stack: [run(hollow(), la(), lb(), F(), S(ON))], heap: [old, A(), B({ on: { 0: "active" } })], count: [3, 1], hl: ["second.push('?');"], say: `Znak ${code("?")} se dopisuje na prazno. Prvi ${code("push")} u prazan tekst traži mesto za osam bajtova.` },
        { stack: [run(str("cell", "?", 8, "b", ON), la(), lb(ON), F(), v("second", "", GONE))], heap: [old, A(), B({ title: "slova od cell" })], count: [3, 1], hl: ["b.set(second);"], say: `${code("b")} vraća svoje. U ćeliji je sada samo ${code("?")}.` },
        { stack: [run(str("cell", w, cap, "a", ON), la(ON), lb(), v("first", "", GONE), v("second", "", GONE))], heap: [old, A({ title: "slova od cell" }), B({ ...FREED, ...BAD, title: "izmena od b" })], count: [3, 2], hl: ["a.set(first);"], say: `${code("a")} vraća svoje, a ${code("set")} pušta ono što je zatekao. To je bila izmena od ${code("b")}.` },
        { stack: [{ name: "pozivalac", vars: [str("rezultat", w, cap, "a", { state: "found" })] }], heap: [old, A({ title: "slova od cell" }), B({ ...FREED, title: "izmena od b" })], count: [3, 2], answer: w, hl: ["cell.into_inner()"], say: `Rezultat je ${code(w)}, a očekivano je bilo ${code(`${w}?`)}. Memorija je u savršenom redu, samo je jedan znak nestao.` },
      ];
    },
  };

  const LATE = 'let late = cell.set(String::from("kasno")).is_err();';
  const once = {
    id: "jednom", tab: "4. OnceCell", name: "OnceCell", file: "once", title: "Upiše se jednom, pa se gleda koliko hoćeš", ...pic(300),
    lead: "<code>OnceCell</code> kreće prazan. Prvi upis ga popuni, i posle toga kroz <code>&amp;</code> više ne može da se promeni. Zato sme da da ono što <code>Cell</code> ne sme: običan pogled.",
    pro: "Vraća pravo &T, bez čuvara i bez brojača pozajmica", con: "Popunjena ćelija se kroz deljeni pogled ne može ni zameniti ni isprazniti",
    article: [
      ["Zašto je ovde pogled dozvoljen", `<p>Opasnost je uvek ista: neko gleda, a vrednost se promeni ili nestane. Kod <code>OnceCell</code>-a pogled može da se dobije tek kad je vrednost upisana, a upisana se više ne menja. Oba uslova se dakle ne mogu sresti, pa brojač nije potreban.</p>`],
      ["Šta se plaća", `<p>Pri svakom <code>get_or_init</code> se pogleda da li je popunjeno. Oznaka „prazno“ kod <code>String</code>-a ne traži dodatno mesto: <code>OnceCell&lt;String&gt;</code> ima 24 bajta. <code>OnceCell&lt;usize&gt;</code> ima 16, jer broj nema nijednu neiskorišćenu vrednost koja bi značila „prazno“. To je isto pravilo kao na stranici <a href="../enum_size/index.html">Option and enum size</a>.</p>`],
      ["Pražnjenje traži &mut", `<p><code>take</code> postoji, ali prima <code>&amp;mut self</code>. Prevodilac tada sam proverava da niko ne gleda, i dok <code>a</code> živi, javlja E0502.</p>`],
      ["Zamka: ćelija koja puni samu sebe", `<p>Ako zatvorenje za <code>get_or_init</code> opet pita istu ćeliju, dokumentacija kaže da je to greška i da vodi u paniku. Test: <code>filling_itself_panics</code>.</p>`],
      ["Srodni tipovi", `<p><code>LazyCell</code> je <code>OnceCell</code> koji zatvorenje nosi u sebi, pa ga ne pišeš na svakom mestu. Za više niti su <code>OnceLock</code> i <code>LazyLock</code>. Kako se ovim pamti izračunata vrednost u metodi sa <code>&amp;self</code>, pokazuje <a href="../../rust_patterns/interior_mutability/index.html#jednom">Interior mutability</a>.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, h = [block("h", t)], cell = (o) => str("cell", t, n, "h", o), a = (o) => look("a", "cell", o), b = (o) => look("b", "cell", o), late = (o) => v("late", "true", o), k = { id: "k", title: "slova koja su zakasnila", cells: [..."kasno"] };
      return [
        empty("Prazan okvir."),
        { stack: [run(v("cell", "prazno", ON))], heap: [], count: [0, 0], hl: ["let cell = OnceCell::new();"], say: `Ćelija postoji, ali u njoj još nema teksta. Na heap-u ništa nije traženo.` },
        { stack: [run(cell(ON), a(ON))], heap: h, count: [1, 0], hl: ["cell.get_or_init(|| String::from(text));"], say: `Prazna je, pa se zatvorenje pozove i tekst se upiše u ćeliju. ${code("a")} je običan pogled na njega, tipa ${code("&String")}.` },
        { stack: [run(cell(), a(), b(ON))], heap: h, count: [1, 0], hl: ['let b = cell.get_or_init(|| String::from("drugi"));'], say: `Puna je, pa se zatvorenje <b>ne poziva</b>: tekst ${code("drugi")} nije ni napravljen, i brojač je ostao na 1. ${code("b")} gleda na isto mesto kao ${code("a")}.` },
        { stack: [run(cell(), a(), b()), { name: "set", vars: [v("value", "ptr, len 5, cap 5", { to: "k", ...BAD })] }], heap: [...h, k], count: [2, 0], hl: [LATE], say: `${code("set")} prima već napravljen tekst. Ćelija je puna, a dva pogleda važe, pa upis ne sme da prođe.` },
        { stack: [run(cell(), a(), b(), late(ON))], heap: [...h, { ...k, ...FREED }], count: [2, 1], hl: [LATE], say: `Tekst se vraća kao ${code("Err")}. Ovde ga niko ne zadrži, pa nestaje na kraju reda. ${code("a")} i ${code("b")} nisu ni primetili.` },
        { stack: [], heap: [{ ...h[0], ...FREED }, { ...k, ...FREED }], count: [2, 2], answer: `${t} ${t} true`, hl: ['format!("{a} {b} {late}")'], say: `Kraj funkcije. Nestaje ćelija, i sa njom tekst. Pogledi ne oslobađaju ništa.` },
      ];
    },
  };

  const ERR = "E0596: kroz look, koji je &, ne može do &mut unutra";
  const wrong = {
    id: "greska", tab: "5. E0596", name: "Pogled unutra", file: "view_inside", fails: "E0596", title: "Zašto Cell ne daje pogled na vrednost", ...pic(320),
    lead: "Ovaj program traži pogled na sam tekst u ćeliji. Prevodilac ga odbija, a slika pokazuje šta bi <code>set</code> uradio onome ko gleda.",
    pro: "Greška se vidi pri prevođenju, bez ikakvog brojača", con: "I bezazlena potreba, da se pročita jedno slovo, mora preko take i set",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0596]: cannot borrow \`*look\` as mutable, as it is behind a \`&amp;\` reference</code>. <code>get_mut</code> postoji, ali prima <code>&amp;mut self</code>. Ko ima <code>&amp;mut</code> na celu ćeliju, sigurno je jedini, pa tada pogled nikome ne smeta (test <code>exclusive_access_needs_no_cell</code>).</p>`],
      ["Kako se popravlja", `<ul><li>Iznesi, pogledaj i vrati: <code>take</code>, pa <code>set</code>, kao u drugom programu.</li>
        <li>Ako se vrednost često gleda, a menja ponekad: <code>RefCell</code>.</li>
        <li>Ako se upiše jednom: <code>OnceCell</code>.</li>
        <li>Ako se menja samo mali deo, stavi u <code>Cell</code> samo njega, na primer brojač, a ne celu strukturu.</li></ul>`],
      ["Druga granica: niti", `<p><code>set</code> nije zaštićen od istovremenog upisa, pa pogled na <code>Cell</code> ne sme u drugu nit: <code>error[E0277]: \`Cell&lt;i32&gt;\` cannot be shared between threads safely</code>. Kako se tako izgubi izmena, nacrtano je na stranici <a href="../static_memory/index.html#greska">Static memory</a>. Za brojeve tada služi atomski tip. Ceo <code>Cell</code> sme da se preda jednoj drugoj niti; oba slučaja su primeri u <code>lib.rs</code>.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, h = block("h", t), cell = (o) => str("cell", t, n, "h", o), L = (o) => look("look", "cell", o), IN = "let inside: &mut String = look.get_mut();";
      return [
        empty("Prazan okvir.", "pub fn run(text: &str) -> usize {"),
        { stack: [run(cell(ON), L(ON))], heap: [h], count: [1, 0], hl: [NEW], say: `Isti početak kao u drugom programu: ćelija sa tekstom i deljeni pogled na nju.` },
        { stack: [run(cell(), L(BAD))], heap: [h], count: [1, 0], error: ERR, hl: [IN], say: `${code("look")} je pogled na ćeliju. Ovaj red kroz njega traži pogled na tekst <b>u</b> njoj. Prevodilac staje ovde.` },
        { stack: [run(cell(), L(), look("inside", "cell", ON))], heap: [h], count: [1, 0], error: ERR, hl: [IN], say: `Da se prevede, ${code("inside")} bi držao adresu samog teksta. Dovde bi još sve bilo u redu.` },
        { stack: [run(str("cell", "", 0, "", BAD), L(), look("inside", "cell"))], heap: [{ ...h, ...FREED }], count: [1, 1], error: ERR, hl: ["cell.set(String::new());"], say: `Ali ${code("set")} je dozvoljen svakome ko ima ${code("&cell")}. On upiše nov tekst, a stari pusti, i ne pita da li ga neko gleda.` },
        { stack: [run(str("cell", "", 0, "", {}), L(), look("inside", "cell", { bad: true, borrow: false, ...BAD }))], heap: [{ ...h, ...FREED, ...BAD }], count: [1, 1], error: ERR, answer: "ne prevodi se: E0596", hl: ["inside.len()"], say: `${code("inside")} bi zatekao drugu vrednost od one koju je dobio. A da je pre toga uzeo i adresu nekog slova, ona bi vodila u oslobođeno mesto. Zato važi podela: ili ${code("set")} bez pitanja, ili pogled unutra.` },
      ];
    },
  };

  LC.start({
    title: "Cell and OnceCell", group: "Borrowing", home: "memory/index.html", strict: true,
    summary: "Izmena kroz deljeni pogled bez brojača pozajmica: Cell premešta vrednost i ne daje pogled, a OnceCell se popuni jednom pa daje pogled.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst", size: 10 }],
      presets: [{ label: "Četiri slova", values: { text: "mapa" } }, { label: "Jedno slovo", values: { text: "x" } }],
      parse({ text }) {
        if (!/^[a-zA-Z]{1,6}$/.test(text.trim())) throw new Error("Od 1 do 6 slova bez kvačica.");
        return { text: text.trim() };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("") }),
      valid: ({ text: t }, answer, { id }) => answer === { broj: `${2 * t.length + 2} ${2 * t.length + 2}`, tekst: `${t}!`, gubitak: `${t}!`, jednom: `${t} ${t} true`, greska: "ne prevodi se: E0596" }[id],
    },
    scenes: [number, moving, lost, once, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Ili izmena bez pitanja, ili pogled unutra",
      verdict: () => `<p>Svaki od ova tri tipa dozvoljava izmenu kroz <code>&amp;</code>, i svaki se nečega odrekne da bi to bilo bezbedno.</p>
        <table><thead><tr><th></th><th>čega se odriče</th><th>kad je pogrešno upotrebljen</th><th>za šta je</th></tr></thead><tbody>
        <tr><td><code>Cell&lt;T&gt;</code></td><td>pogleda na vrednost</td><td>izmena se tiho izgubi</td><td>brojač, zastavica, vrednost koja se menja cela</td></tr>
        <tr><td><code>OnceCell&lt;T&gt;</code></td><td>drugog upisa</td><td><code>set</code> vrati <code>Err</code></td><td>vrednost koja se izračuna jednom</td></tr>
        <tr><td><code>RefCell&lt;T&gt;</code></td><td>provere pri prevođenju</td><td>panika</td><td>veća vrednost koja se menja na mestu</td></tr></tbody></table>
        <p>Pre sva tri probaj običan <code>&amp;mut</code>: tada pravilo proverava prevodilac, i ništa od ovoga ne treba.</p>`,
      article: [
        ["Kako da izabereš", `<ol><li>Može li ko menja da dobije <code>&amp;mut</code>? Onda ćelija ne treba.</li>
          <li>Da li se vrednost upiše samo jednom? <code>OnceCell</code>.</li>
          <li>Da li je mala i menja se cela? <code>Cell</code>.</li>
          <li>U ostalim slučajevima <code>RefCell</code>, ili <code>Mutex</code> kad ima više niti.</li></ol>`],
        ["Povezane stranice", `<ul><li><a href="../refcell_runtime/index.html"><b>RefCell at runtime</b></a>: brojač pozajmica koji ovde nedostaje.</li>
          <li><a href="../../rust_patterns/interior_mutability/index.html"><b>Interior mutability</b></a>: izbor između ovih tipova na primeru tabele sa formulama.</li>
          <li><a href="../take_replace_swap/index.html"><b>Take, replace and swap</b></a>: isto premeštanje kroz <code>&amp;mut</code>.</li>
          <li><a href="../thread_local_storage/index.html"><b>Thread-local storage</b></a>: gde je <code>Cell</code> dovoljan i kad ima više niti.</li>
          <li><a href="../../concepts/rc-i-refcell.html"><b>Rc i RefCell</b></a>: kao pojam, sa zadacima.</li><li><a href="../variance/index.html"><b>PhantomData and variance</b></a>: zašto se kroz <code>Cell</code> životni vek ne skraćuje.</li><li><a href="../aliasing_rules/index.html"><b>Aliasing rules</b></a>: zašto se kroz <code>&Cell</code> broj svaki put čita ponovo, a kroz <code>&mut</code> ne.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/cell/index.html" target="_blank" rel="noopener">std::cell</a>, <a href="https://doc.rust-lang.org/std/cell/struct.Cell.html" target="_blank" rel="noopener">Cell</a>, <a href="https://doc.rust-lang.org/std/cell/struct.OnceCell.html" target="_blank" rel="noopener">OnceCell</a> i <a href="https://doc.rust-lang.org/error_codes/E0596.html" target="_blank" rel="noopener">E0596</a>.</p>`],
      ],
    },
  });
})();
