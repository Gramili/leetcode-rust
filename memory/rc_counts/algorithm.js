// Rc, cycles and Weak: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const H = 300, draw = (f) => LC.memory(f, H);
  const rc = (name, to, o = {}) => v(name, "adresa", { to, ...o });
  const START = "pub fn run(text: &str) -> String {";
  const sharing = {
    id: "deljenje", tab: "1. Rc", name: "Rc", file: "sharing", title: "Brojač vlasnika stoji uz vrednost", height: H,
    lead: "<code>Rc::clone</code> ne kopira vrednost, nego adresu, i poveća brojač. Vrednost nestaje kad brojač padne na nulu.",
    pro: "Više vlasnika iste vrednosti, bez kopije", con: "Vrednost je samo za čitanje, a brojač se menja pri svakoj kopiji",
    article: [
      ["Dva skoka do slova", `<p>Na heap-u su dva mesta: jedno drži brojače i sam <code>String</code>, a drugo slova. <code>Rc&lt;str&gt;</code> stavlja slova odmah uz brojače i štedi jedan skok.</p>`],
      ["Zašto se piše Rc::clone(&a)", `<p>Radi i <code>a.clone()</code>. Duži zapis kaže čitaocu da je ovo samo jeftino uvećanje brojača, a ne kopija teksta.</p>`],
      ["Za jednu nit", `<p>Brojač je običan broj, pa <code>Rc</code> ne sme u drugu nit. <code>Arc</code> je isto to sa brojačem koji se menja atomski.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, h = (strong, o = {}) => [{ id: "rc", title: "u Rc", text: `jakih ${strong}, slabih 0; ptr, len ${n}`, to: "s", ...o }, { id: "s", title: "slova", cells: [...t] }];
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Prazan okvir." },
        { stack: [run(rc("a", "rc", { state: "active" }))], heap: h(1), count: [2, 0], hl: ["let a = Rc::new(String::from(text));"], say: `Traže se dva mesta: za slova, i za ${code("String")} zajedno sa brojačima. Vlasnik je jedan.` },
        { stack: [run(rc("a", "rc"), rc("b", "rc", { state: "active" }))], heap: h(2, { state: "active" }), count: [2, 0], hl: ["let b = Rc::clone(&a);"], say: `Prepisana je adresa, a brojač je 2. Obe strelice su pune: ${code("a")} i ${code("b")} su ravnopravni vlasnici.` },
        { stack: [run(rc("a", "rc"), rc("b", "rc"), v("two", 2, { state: "active" }))], heap: h(2), count: [2, 0], hl: ["let two = Rc::strong_count(&a);"], say: `Brojač se može pročitati preko bilo kog od njih.` },
        { stack: [run(v("a", "", { moved: "pušteno" }), rc("b", "rc"), v("two", 2))], heap: h(1, { state: "active" }), count: [2, 0], hl: ["drop(a);"], say: `${code("a")} nestaje, i brojač pada na 1. Pošto nije nula, vrednost ostaje.` },
        { stack: [run(v("a", "", { moved: "pušteno" }), rc("b", "rc"), v("two", 2), v("one", 1, { state: "active" }))], heap: h(1), count: [2, 0], hl: ["let one = Rc::strong_count(&b);"], say: `Niko ne mora unapred da zna ko će biti poslednji vlasnik. To se vidi iz brojača.` },
        { stack: [], heap: [{ id: "rc", title: "u Rc", freed: true }, { id: "s", title: "slova", cells: [...t], freed: true }], count: [2, 2], answer: "2 1", hl: ['format!("{two} {one}")'], say: `Nestaje i ${code("b")}, brojač pada na 0, i tek tada se oslobađaju oba mesta.` },
      ];
    },
    draw,
  };
  const node = (id, name, strong, weak, rest, o = {}) => ({ id, title: `čvor „${name}“: jakih ${strong}, slabih ${weak}`, text: rest, ...o });
  const cycle = {
    id: "krug", tab: "2. Krug", name: "Krug od Rc", file: "cycle", title: "Dva čvora koja drže jedan drugog", height: H,
    lead: "Kad <code>a</code> drži <code>b</code>, a <code>b</code> drži <code>a</code>, nijedan brojač ne padne na nulu. Memorija ostaje zauzeta do kraja programa.",
    pro: "Prevodi se i radi; nema neispravnog pristupa", con: "Memorija se nikad ne oslobodi, i niko to ne prijavi",
    article: [
      ["Zašto ovo nije greška pri prevođenju", `<p>Curenje memorije u Rustu nije „nebezbedno“: ne može da izazove čitanje tuđih podataka. Rust obećava da nema visećih pokazivača, ali ne i da nema curenja. To je isti razlog zbog koga <code>mem::forget</code> nije <code>unsafe</code>.</p>`],
      ["Odakle RefCell", `<p>Krug ne može da se napravi odjednom: prvi čvor mora da postoji pre drugog, pa se veza dopisuje naknadno. Pošto <code>Rc</code> daje samo čitanje, za to treba <code>RefCell</code>. Imena čvorova su i sama tekst na heap-u, ali zbog preglednosti nisu nacrtana ni brojana.</p>`],
      ["Gde se stvarno javlja", `<p>Dete koje pamti roditelja, posmatrač koji pamti izvor, dvostruko povezana lista. Rešenje je da jedan smer ne bude vlasnik; to je sledeći program.</p>`],
    ],
    frames({ text: t }) {
      const a = (s, next, o) => node("a", t, s, 0, next ? "other: Some(adresa)" : "other: None", { ...(next ? { to: "b" } : {}), ...o }), b = (s, next, o) => node("b", "b", s, 0, next ? "other: Some(adresa)" : "other: None", { ...(next ? { to: "a" } : {}), ...o });
      const st = (o = {}) => [run(rc("a", "a", o.a), rc("b", "b", o.b))];
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Prazan okvir." },
        { stack: [run(rc("a", "a", { state: "active" }))], heap: [a(1)], count: [1, 0], hl: ["let a = node(text);"], say: `Prvi čvor, sa jednim vlasnikom na stack-u.` },
        { stack: st({ b: { state: "active" } }), heap: [a(1), b(1)], count: [2, 0], hl: ['let b = node("b");'], say: `Drugi čvor. Još se ne poznaju.` },
        { stack: st(), heap: [a(1, true, { state: "active" }), b(2)], count: [2, 0], hl: ["*a.other.borrow_mut() = Some(Rc::clone(&b));"], say: `Prvi čvor postaje suvlasnik drugog. Brojač kod ${code("b")} je 2.` },
        { stack: st(), heap: [a(2, true), b(2, true, { state: "active" })], count: [2, 0], hl: ["*b.other.borrow_mut() = Some(Rc::clone(&a));"], say: `I obrnuto. Sada svaki ima dva vlasnika: promenljivu sa stack-a i onog drugog.` },
        { stack: [], heap: [a(1, true, { state: "compare" }), b(1, true, { state: "compare" })], count: [2, 0, "izgubljeno 2"], answer: "2 2", hl: ['format!("{} {}", Rc::strong_count(&a), Rc::strong_count(&b))'], say: `Promenljive su nestale, i brojači su pali sa 2 na 1. Na nulu neće nikad, jer se čvorovi drže međusobno, a do njih više niko ne može da dođe.` },
      ];
    },
    draw,
  };
  const weak = {
    id: "slaba", tab: "3. Weak", name: "Weak", file: "weak", title: "Pogled nagore koji se ne broji", height: H,
    lead: "Roditelj je vlasnik deteta, a dete roditelja samo poznaje. <code>Weak</code> pamti adresu, ali ne drži vrednost u životu.",
    pro: "Veza u oba smera, a memorija se uredno oslobodi", con: "Pri svakom čitanju mora da se proveri da li vrednost još postoji",
    article: [
      ["upgrade", `<p><code>Weak</code> se ne čita direktno. <code>upgrade()</code> vraća <code>Option&lt;Rc&lt;Node&gt;&gt;</code>: ako vrednost još živi, na trenutak postaješ njen suvlasnik; ako ne, dobiješ <code>None</code>.</p>`],
      ["Šta ostaje kad jakih više nema", `<p>Vrednost se odmah uništi, i sve što je ona držala. Ali mesto sa brojačima ostaje dok postoji i jedna slaba veza, jer ona mora negde da pročita da je kasno. Test <code>weak_keeps_only_the_counters</code> proverava da je <code>upgrade</code> tada <code>None</code>.</p>`],
      ["Kako izabrati smer", `<p>Jaka veza ide od onoga ko drži ka onome koga drži: roditelj ka detetu, dokument ka delu. Nazad ide slaba. Ako ne umeš da kažeš ko koga drži, verovatno je bolji spisak sa indeksima, kao u <a href="../../rust_patterns/arena_indices/index.html">Arena indices</a>.</p>`],
    ],
    frames({ text: t }) {
      const a = (s, w, next, o) => node("a", t, s, w, next ? "child: Some, parent: prazan" : "child: None, parent: prazan", { ...(next ? { to: "b" } : {}), ...o }), b = (s, up, o) => node("b", "b", s, 0, up ? "child: None, parent: slab" : "child: None, parent: prazan", { ...(up ? { to: "a", weak: ["a"] } : {}), ...o });
      const both = (o = {}) => [rc("a", "a", o.a), rc("b", "b", o.b)], gone = v("a", "", { moved: "pušteno" });
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Prazan okvir." },
        { stack: [run(...both({ a: { state: "active" }, b: { state: "active" } }))], heap: [a(1, 0), b(1)], count: [2, 0], hl: ["let a = node(text);", 'let b = node("b");'], say: `Dva čvora, svaki sa svojim vlasnikom na stack-u.` },
        { stack: [run(...both())], heap: [a(1, 0, true, { state: "active" }), b(2)], count: [2, 0], hl: ["*a.child.borrow_mut() = Some(Rc::clone(&b));"], say: `Roditelj drži dete: jaka veza, brojač kod ${code("b")} je 2.` },
        { stack: [run(...both())], heap: [a(1, 1, true), b(2, true, { state: "active" })], count: [2, 0], hl: ["*b.parent.borrow_mut() = Rc::downgrade(&a);"], say: `Dete pamti roditelja, ali <b>slabo</b>: kod ${code("a")} raste drugi brojač, a broj vlasnika ostaje 1.` },
        { stack: [run(...both(), v("strong", 1, { state: "active" }))], heap: [a(1, 1, true), b(2, true)], count: [2, 0], hl: ["let strong = Rc::strong_count(&a);"], say: `Jedini vlasnik roditelja je promenljiva ${code("a")}. Krug od jakih veza ne postoji.` },
        { stack: [run(gone, rc("b", "b"), v("strong", 1))], heap: [node("a", t, 0, 1, "vrednost uništena, ostali brojači", { state: "ghost" }), b(1, true)], count: [2, 0], hl: ["drop(a);"], say: `Jakih je 0, pa se vrednost uništava, i sa njom njena veza ka detetu: kod ${code("b")} brojač pada na 1. Mesto sa brojačima čeka zbog slabe veze.` },
        { stack: [run(gone, rc("b", "b"), v("strong", 1), v("gone", "true", { state: "found" }))], heap: [node("a", t, 0, 1, "vrednost uništena, ostali brojači", { state: "ghost" }), b(1, true)], count: [2, 0], hl: ["let gone = b.parent.borrow().upgrade().is_none();"], say: `${code("upgrade")} pogleda brojač, vidi 0 i vrati ${code("None")}. Umesto visećeg pokazivača dobija se jasan odgovor.` },
        { stack: [], heap: [{ id: "a", title: `čvor „${t}“`, text: "", freed: true }, { id: "b", title: "čvor „b“", text: "", freed: true }], count: [2, 2], answer: "1 true", hl: ['format!("{strong} {gone}")'], say: `Nestaje ${code("b")}, sa njim i slaba veza, pa se vraćaju i brojači. Ništa nije izgubljeno.` },
      ];
    },
    draw,
  };
  const ERR = "E0596: kroz Rc se ne može menjati";
  const wrong = {
    id: "greska", tab: "4. E0596", name: "Izmena kroz Rc", file: "mutating", fails: "E0596", title: "Ko menja deljeno, menja svima", height: 310,
    lead: "<code>a</code> i <code>b</code> su vlasnici iste vrednosti. Kad bi <code>a</code> smeo da je menja, <code>b</code> bi ostao bez onoga na šta računa.",
    pro: "Deljena vrednost se ne menja iza leđa drugog vlasnika", con: "Za izmenu treba izričit izbor: RefCell ili kopija",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0596]: cannot borrow data in an \`Rc\` as mutable</code>. <code>Rc</code> daje samo <code>&amp;T</code>.</p>`],
      ["Kako se popravlja", `<ul><li><code>Rc::make_mut(&amp;mut a)</code>: ako je vlasnika više, prvo napravi kopiju, pa menja nju. <code>b</code> ostaje netaknut.</li><li><code>Rc&lt;RefCell&lt;String&gt;&gt;</code>: kad svi <i>treba</i> da vide izmenu.</li><li><code>Rc::get_mut(&amp;mut a)</code>: uspe samo ako je vlasnik jedan.</li></ul>`],
    ],
    frames({ text: t }) {
      const n = t.length, h = (o = {}, cells = [...t], len = n) => [{ id: "rc", title: "u Rc", text: `jakih 2, slabih 0; ptr, len ${len}`, to: "s", ...o }, { id: "s", title: "slova", cells }];
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Prazan okvir." },
        { stack: [run(rc("a", "rc", { state: "active" }))], heap: [{ ...h()[0], text: `jakih 1, slabih 0; ptr, len ${n}` }, h()[1]], count: [2, 0], hl: ["let mut a = Rc::new(String::from(text));"], say: `${code("mut")} važi za promenljivu: može da dobije <i>drugi</i> ${code("Rc")}. Na vrednost u njemu se ne odnosi.` },
        { stack: [run(rc("a", "rc"), rc("b", "rc", { state: "active" }))], heap: h(), count: [2, 0], hl: ["let b = Rc::clone(&a);"], say: `Drugi vlasnik iste vrednosti.` },
        { stack: [run(rc("a", "rc", { state: "compare" }), rc("b", "rc"))], heap: h(), count: [2, 0], error: ERR, hl: ["a.push('!');"], say: `${code("push")} traži isključivo pravo, a vlasnika ima dva. Prevodilac staje.` },
        { stack: [run(rc("a", "rc"), rc("b", "rc", { state: "compare" }))], heap: h({ state: "compare" }, [...t, "!"], n + 1), count: [3, 1], error: ERR, answer: "ne prevodi se: E0596", hl: ['format!("{a} {b}")'], say: `Da se prevede, i ${code("b")} bi odjednom imao znak više, iako ga niko preko ${code("b")} nije dirao.` },
      ];
    },
    draw: (f) => LC.memory(f, 310),
  };

  LC.start({
    title: "Rc, cycles and Weak", group: "Smart pointers", home: "memory/index.html", strict: true,
    summary: "Brojač vlasnika uživo: kada pada na nulu, zašto krug nikad ne padne, i kako to rešava slaba veza.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst", size: 10 }],
      presets: [{ label: "Četiri slova", values: { text: "mapa" } }, { label: "Jedno slovo", values: { text: "x" } }],
      parse({ text }) {
        if (!/^[a-zA-Z]{1,6}$/.test(text.trim())) throw new Error("Od 1 do 6 slova bez kvačica.");
        return { text: text.trim() };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("") }),
      valid: (input, answer, { id }) => answer === { deljenje: "2 1", krug: "2 2", slaba: "1 true", greska: "ne prevodi se: E0596" }[id],
    },
    scenes: [sharing, cycle, weak, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Vrednost živi dok ima jakih veza",
      verdict: () => `<p><code>Rc</code> je za slučaj kad se unapred ne zna ko će vrednost koristiti poslednji. Ako se zna, dovoljni su običan vlasnik i pozajmice.</p>
        <ul><li><b>Jaka veza</b> drži vrednost. Krug od jakih veza curi.</li>
        <li><b>Slaba veza</b> samo zna gde je bila, i mora da pita da li još postoji.</li>
        <li><b>Izmena</b> traži <code>RefCell</code>, ili kopiju kroz <code>make_mut</code>.</li></ul>`,
      article: [
        ["Pre nego što uzmeš Rc", `<p>Često je dovoljan jedan vlasnik i indeksi. <code>Rc&lt;RefCell&lt;T&gt;&gt;</code> pomera proveru pozajmica iz prevođenja u rad programa, gde se greška javlja kao panika; o tome je <a href="../../rust_patterns/interior_mutability/index.html">Interior mutability</a>.</p>`],
        ["Povezane stranice", `<ul><li><a href="../shared_strings/index.html"><b>Rc&lt;str&gt;, Box&lt;str&gt; and String</b></a>: kad su brojači i slova u istom bloku.</li><li><a href="../../data_structures/persistent_vector/index.html"><b>Persistent vector</b></a>: verzije niza koje dele iste delove preko <code>Rc</code>.</li><li><a href="../box_list/index.html"><b>Box and linked nodes</b></a>: kad je vlasnik uvek jedan.</li><li><a href="../../concepts/rc-i-refcell.html"><b>Rc i RefCell</b></a> i <a href="../../concepts/weak.html"><b>Weak</b></a>: kao pojmovi, sa zadacima.</li><li><a href="../memory_leaks/index.html"><b>Memory leaks</b></a>: curenje i bez kruga, kad se <code>drop</code> preskoči.</li><li><a href="../rc_make_mut/index.html"><b>Rc::make_mut and copy on write</b></a>: kada se vrednost menja na mestu, a kada se prvo kopira.</li><li><a href="../rc_try_unwrap/index.html"><b>Rc::try_unwrap</b></a>: kako vrednost izađe iz <code>Rc</code>-a kad ostane jedan vlasnik.</li><li><a href="../../rust_patterns/manual_clone/index.html"><b>Manual Clone instead of derive</b></a>: tip koji drži <code>Arc&lt;T&gt;</code> može da se kopira i kad <code>T</code> ne može.</li><li><a href="../../rust_patterns/cheap_clone_handle/index.html"><b>Cheap clone handle</b></a>: tip koji u sebi drži <code>Arc</code>, pa korisnici brojač vlasnika i ne vide.</li><li><a href="../use_after_free/index.html"><b>Use after free</b></a>: zašto mesto koje pamti <code>Weak</code> ne može da dobije niko drugi.</li><li><a href="../rc_new_cyclic/index.html"><b>Rc::new_cyclic</b></a>: slaba veza ka sebi, upisana pre nego što vrednost postoji, i brojači u svakom koraku.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/rc/index.html" target="_blank" rel="noopener">std::rc</a>, <a href="https://doc.rust-lang.org/book/ch15-06-reference-cycles.html" target="_blank" rel="noopener">Reference Cycles Can Leak Memory</a> i <a href="https://doc.rust-lang.org/std/rc/struct.Rc.html#method.make_mut" target="_blank" rel="noopener">Rc::make_mut</a>.</p>`],
      ],
    },
  });
})();
