// Fn, FnMut and FnOnce: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const call = (name, ...vars) => ({ name: `poziv ${name}`, vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FOUND = { state: "found" }, FREED = { freed: true }, GONE = { moved: true };
  const FROM = "let s = String::from(text);", GIVE = "let give = move || s;";
  const str = (name, t, o = {}) => (o.moved ? v(name, "", o) : v(name, `ptr, len ${t.length}, cap ${t.length}`, { to: "h", ...o }));
  // Closure koji pamti String: cela trojka je u njemu, a crta se samo pokazivač.
  const keeps = (name, o = {}) => (o.moved ? v(name, "", o) : v(name, "zatvorenje, s: ptr", { to: "h", ...o }));
  const block = (t, o = {}) => ({ id: "h", title: "slova", cells: [...t], ...o });
  const lit = (t) => ({ on: Array(t.length).fill("active") });
  const begin = (start, say) => ({ stack: [run()], heap: [], count: [0, 0], hl: [start], say });
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const TEXT = "pub fn run(text: &str) -> String {", NUMBER = "pub fn run(text: &str) -> usize {";

  const byRef = {
    id: "cita", tab: "1. Fn: &self", name: "Fn: poziv samo gleda", file: "by_ref", title: "Poziv dobija adresu closure-a", ...pic(294),
    lead: "<code>|n| s.len() + n</code> je <b>closure</b> (na srpskom zatvorenje): funkcija bez imena koja pamti nešto iz okoline, ovde <code>s</code>. Kad ga pozoveš, telo mora nekako da dođe do zapamćenog. Ovde je dovoljno da ga pogleda.",
    pro: "Može da se pozove koliko god puta, i ništa se ne menja", con: "Telo ne sme ni da menja ni da preda ono što pamti",
    article: [
      ["Kako se čita zapis", `<p>Između uspravnih crta su <b>parametri</b>, isto kao u zagradama obične funkcije. Iza njih je <b>telo</b>. Bez parametara se pišu dve crte zaredom, <code>||</code>. Kad telo ima više redova, ide u vitičaste zagrade.</p>
        <pre><code>|n: usize| s.len() + n     // jedan parametar
|| s.len()                 // bez parametara
move || { s.pop(); }       // više naredbi, i preuzima s</code></pre>
        <p>Strelica <code>=&gt;</code> ne pripada closure-u. Ona stoji u <code>match</code>-u, između obrasca i onoga što se tada radi.</p>`],
      ["Šta je n, a šta s", `<p><code>n</code> stiže pri svakom pozivu, i svaki put može da bude drugo. <code>s</code> je <b>uhvaćeno</b>: ušlo je u closure jednom, kad je napravljen, i tu čeka. U telu izgledaju isto, a u memoriji su na dva mesta: <code>n</code> u okviru poziva, <code>s</code> u samom closure-u.</p>`],
      ["Isto to, napisano rukom", `<p>Prevodilac od ovog reda napravi strukturu i jednu metodu, otprilike ovako:</p>
        <pre><code>struct Add {
    s: String,
}

impl Add {
    fn call(&amp;self, n: usize) -&gt; usize {
        self.s.len() + n
    }
}</code></pre>
        <p><code>add(10)</code> je onda <code>add.call(10)</code>. Test <code>a_closure_is_a_struct_with_one_method</code> poredi oba oblika: isti rezultati, ista veličina. Ostaje jedno pitanje, i cela stranica je o njemu: da li metoda prima <code>&amp;self</code>, <code>&amp;mut self</code> ili <code>self</code>.</p>`],
      ["Ko to bira", `<p>Prevodilac, prema telu, i uvek najblaže što je dovoljno. Dužina se dobija gledanjem, pa je ovo <code>&amp;self</code>, a takav closure ima trait <code>Fn</code>. Šta closure pamti i kad treba <code>move</code> je na stranici <a href="../closures/index.html">Closures</a>.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, s = str("s", t, GONE), a = v("a", n + 1), h = { heap: [block(t)], count: [1, 0] }, me = v("&self", "adresa", { to: "run.add", borrow: true, ...ON });
      return [begin(TEXT, "Prazan okvir."),
        { stack: [run(str("s", t, ON))], ...h, hl: [FROM], say: `${code("s")} je vlasnik slova.` },
        { stack: [run(s, keeps("add", ON))], ...h, hl: ["let add = move |n: usize| s.len() + n;"], say: `Nastaje closure. Zbog ${code("move")} je ceo ${code("s")} sada <b>u njemu</b>, kao polje u strukturi. Telo se nije izvršilo, i ${code("n")} još ne postoji.` },
        { stack: [run(s, keeps("add")), call("add", me, v("n", 1, ON))], ...h, hl: ["let a = add(1);"], say: `Poziv je običan poziv funkcije, sa jednim parametrom više nego što piše: ${code("&self")}, adresom samog closure-a. Preko nje telo dolazi do ${code("s")}.` },
        { stack: [run(s, keeps("add"), v("a", n + 1, FOUND))], ...h, hl: ["let a = add(1);"], say: `${n} + 1 = ${code(n + 1)}. Okvir poziva je nestao, a u njemu je bila samo adresa. Closure je isti kao pre.` },
        { stack: [run(s, keeps("add"), a), call("add", me, v("n", 10, ON))], ...h, hl: ["let b = add(10);"], say: `Zato može ponovo. Isti closure, drugo ${code("n")}.` },
        { stack: [run(s, keeps("add"), a, v("b", n + 10, FOUND))], ...h, hl: ["let b = add(10);"], say: `${n} + 10 = ${code(n + 10)}. Posle bilo kog broja poziva slika bi bila ista. To je ${code("Fn")}.` },
        { stack: [], heap: [block(t, FREED)], count: [1, 1], answer: `${n + 1} ${n + 10}`, hl: ['format!("{a} {b}")'], say: `Nestaje ${code("add")}, i kao vlasnik oslobađa slova. Primeti: closure je napravljen sa ${code("move")}, a ipak je ${code("Fn")}. ${code("move")} odlučuje kako vrednost <b>uđe</b>, a ne šta poziv radi sa njom.` },
      ];
    },
  };

  const byMut = {
    id: "menja", tab: "2. FnMut: &mut self", name: "FnMut: poziv menja", file: "by_mut", title: "Closure posle poziva nije isti", ...pic(262),
    lead: "Isti <code>s</code>, isto <code>move</code>, ali telo skida poslednje slovo. Za to pogled nije dovoljan, pa poziv dobija <code>&amp;mut self</code>.",
    pro: "Pamti stanje između dva poziva", con: "Traži let mut, i ne može da se zove sa dva mesta istovremeno",
    article: [
      ["Zašto let mut cut", `<p>Promenljiva se nigde ne dodeljuje ponovo, pa reč <code>mut</code> izgleda suvišno. Nije: svaki poziv uzima <code>&amp;mut cut</code>, a to sme samo na promenljivu koja je <code>mut</code>. Bez nje: <code>error[E0596]: cannot borrow \`cut\` as mutable, as it is not declared as mutable</code>, uz objašnjenje <code>calling \`cut\` requires mutable binding due to possible mutation of \`s\`</code>.</p>`],
      ["Kad se menja nešto napolju", `<p>Bez <code>move</code> bi closure pamtio <code>&amp;mut s</code>, i menjao promenljivu iz <code>run</code>. I to je <code>FnMut</code>. Taj slučaj je nacrtan na stranici <a href="../closures/index.html#menja">Closures</a>.</p>`],
      ["Zamka: move i broj", `<p>Broj je <code>Copy</code>, pa ga <code>move</code> prepiše umesto da ga preuzme. Closure tada menja svoj primerak, a spolja se ne vidi ništa:</p>
        <pre><code>let mut count = 0;
let mut next = move || { count += 1; count };
next(); next();     // 1, pa 2
// count je i dalje 0</code></pre>
        <p>Potvrđuje test <code>a_moved_number_is_a_copy</code>. Ako treba spoljni broj, izostavi <code>move</code>.</p>`],
      ["Gde se sreće", `<p>Skoro svuda u iteratorima: <code>map</code>, <code>filter</code> i <code>retain</code> traže <code>FnMut</code>, da bi closure smeo usput nešto da broji.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, s = str("s", t, GONE), at = (k) => t.slice(0, Math.max(0, n - k)), left = (k) => at(k).length;
      const h = (k, o = {}) => ({ heap: [block(at(k), { cap: n, ...o })], count: [1, 0] }), me = v("&mut self", "adresa", { to: "run.cut", borrow: true, ...ON });
      return [begin(TEXT, "Prazan okvir."),
        { stack: [run(str("s", t, ON))], ...h(0), hl: ["let mut s = String::from(text);"], say: `Vlasnik slova, ovog puta ${code("mut")}, jer će telo closure-a da ga menja.` },
        { stack: [run(s, keeps("cut", ON))], ...h(0), hl: ["let mut cut = move || {"], say: `U memoriji je ovo ista struktura kao malopre: jedno polje, ${code("s")}. Razlika je samo u telu.` },
        { stack: [run(s, keeps("cut")), call("cut", me)], ...h(0), hl: ["let a = cut();"], say: `Poziv opet dobija adresu closure-a, ali sada sa pravom izmene: ${code("&mut self")}. Dok poziv traje, ${code("cut")} niko drugi ne sme ni da pogleda.` },
        { stack: [run(s, keeps("cut")), call("cut", me)], ...h(1, { on: { [n - 1]: "compare" } }), hl: ["s.pop();"], say: `Skinuto je poslednje slovo, ${code(t[n - 1])}. Mesto ostaje, kapacitet je i dalje ${code(n)}, ali dužina zapisana u closure-u je sada ${code(left(1))}.` },
        { stack: [run(s, keeps("cut"), v("a", left(1), FOUND))], ...h(1), hl: ["let a = cut();"], say: `Rezultat je ${code(left(1))}. Okvir poziva je nestao, a izmena je ostala, jer je u closure-u.` },
        { stack: [run(s, keeps("cut"), v("a", left(1))), call("cut", me)], ...h(2), hl: ["let b = cut();"], say: n > 1 ? `Isti poziv, bez ijednog parametra, zatiče drugačije stanje i skida još jedno slovo.` : `Drugi poziv zatiče prazan tekst. ${code("pop")} tada ne skida ništa.` },
        { stack: [run(s, keeps("cut"), v("a", left(1)), v("b", left(2), FOUND))], ...h(2), hl: ["let b = cut();"], say: n > 1 ? `Sada je ${code(left(2))}. Dva ista poziva, dva različita odgovora: po tome se ${code("FnMut")} razlikuje od ${code("Fn")}.` : `Opet ${code(0)}. Za ${code("FnMut")} je važno da <b>sme</b> da menja, a ne da svaki put nešto promeni.` },
        { stack: [], heap: [block(at(2), { cap: n, ...FREED })], count: [1, 1], answer: `${left(1)} ${left(2)}`, hl: ['format!("{a} {b}")'], say: `Kraj: ${code("cut")} nestaje i oslobađa ceo blok, i mesta koja su ostala prazna.` },
      ];
    },
  };

  const byValue = {
    id: "trosi", tab: "3. FnOnce: self", name: "FnOnce: poziv troši", file: "by_value", title: "Poziv preuzima ceo closure", ...pic(262),
    lead: "Telo sada <b>vraća</b> <code>s</code>. Ko primi rezultat postaje vlasnik slova, pa closure posle toga nema šta da čuva. Zato ga poziv preuzme celog, kao <code>self</code>.",
    pro: "Uhvaćena vrednost izlazi napolje bez kopije", con: "Poziv je jedan jedini",
    article: [
      ["Čime telo troši", `<p>Svime što traži vlasništvo nad uhvaćenim: vraćanjem, kao ovde, pozivom <code>drop(s)</code>, stavljanjem u drugu strukturu, metodom koja prima <code>self</code>, na primer <code>s.into_bytes()</code>. Čitanje i izmena ne troše.</p>`],
      ["Nije do reči move", `<p>U sva tri programa piše <code>move</code>, a dobili smo <code>Fn</code>, <code>FnMut</code> i <code>FnOnce</code>. Reč <code>move</code> kaže kako <code>s</code> ulazi u closure, a telo kako izlazi. Ovde bi bilo isto i bez nje: kad telo troši <code>s</code>, prevodilac ga i sam preuzme.</p>`],
      ["Kad isto telo ne troši", `<p>Da je <code>s</code> broj ili <code>&amp;str</code>, <code>move || s</code> bi bio <code>Fn</code>. Takve vrednosti su <code>Copy</code>, pa poziv vrati prepis, a original ostane. Test: <code>giving_away_a_copy_is_still_fn</code>.</p>`],
      ["Zašto je to korisno", `<p>Kad funkcija traži <code>FnOnce</code>, obećava da će tvoj closure pozvati najviše jednom. Zato mu dozvoljava sve. Tako rade <code>thread::spawn</code>, <code>unwrap_or_else</code> i <code>Option::map</code>.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, s = str("s", t, GONE), h = { heap: [block(t)], count: [1, 0] }, spent = v("give", "", { moved: "potrošeno" });
      return [begin(TEXT, "Prazan okvir."),
        { stack: [run(str("s", t, ON))], ...h, hl: [FROM], say: `${code("s")} je vlasnik slova.` },
        { stack: [run(s, keeps("give", ON))], ...h, hl: [GIVE], say: `I treći closure je u memoriji isti kao prva dva: 24 bajta, sa poljem ${code("s")}.` },
        { stack: [run(s, spent), call("give", keeps("self", ON))], ...h, hl: ["let given = give();"], say: `Razlika nastaje pri pozivu. Ne predaje se adresa, nego <b>ceo closure</b>: premešten je u okvir poziva, kao ${code("self")}. U ${code("run")} ga više nema.` },
        { stack: [run(s, spent), call("give", keeps("self", GONE), str("rezultat", t, ON))], ...h, hl: [GIVE], say: `Telo iznosi ${code("s")} iz closure-a i vraća ga. To sme samo zato što je closure sada njegov: iz pozajmljenog se ne može odneti.` },
        { stack: [run(s, spent, str("given", t, FOUND))], ...h, hl: ["let given = give();"], say: `Slova imaju četvrtog vlasnika, ${code("given")}, a nisu se pomerila nijednom.` },
        { stack: [run(s, spent, str("given", t), v("n", n, ON))], ...h, hl: ["let n = given.len();"], say: `${code("given")} je običan ${code("String")}, bez ikakve veze sa closure-om iz koga je izašao.` },
        { stack: [], heap: [block(t, FREED)], count: [1, 1], answer: `${t} ${n}`, hl: ['format!("{given} {n}")'], say: `Slova oslobađa ${code("given")}. ${code("give")} je potrošen pozivom, pa se za njega ne radi ništa.` },
      ];
    },
  };

  const E382 = "E0382: give je potrošen u prvom pozivu";
  const second = {
    id: "drugi_put", tab: "4. E0382", name: "Drugi poziv", file: "second_call", fails: "E0382", title: "Isti closure, pozvan dvaput", ...pic(272),
    lead: "Prvi program je zvao svoj closure dvaput i sve je bilo u redu. Ovde to ne može, jer prvi poziv odnese closure.",
    pro: "Poruka kaže i koja je promenljiva izneta i na kom mestu", con: "Greška je na drugom pozivu, a uzrok je u telu closure-a",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0382]: use of moved value: \`give\`</code>, a ispod i razlog: <code>closure cannot be invoked more than once because it moves the variable \`s\` out of its environment</code>. To je obična greška premeštanja, ista kao na stranici <a href="../moves/index.html">Move, clone and copy</a>, samo je premeštanje sakriveno u zagradama poziva.</p>`],
      ["Kako se popravlja", `<ul><li><code>let give = move || s.clone();</code>, kad ti zaista treba više primeraka. Telo sada samo gleda <code>s</code>, pa je closure <code>Fn</code>.</li>
        <li><code>let look = || s.as_str();</code>, bez <code>move</code>, kad je dovoljan pogled. Vlasnik ostaje <code>s</code> u <code>run</code>.</li>
        <li><code>let mut left = Some(s);</code> pa <code>move || left.take()</code>, kad sme da se zove više puta, a vrednost da izađe samo prvi put. To je <code>FnMut</code>; drugi poziv vrati <code>None</code>.</li></ul><p>Sva tri proverava test <code>fixes</code>.</p>`],
    ],
    frames({ text: t }) {
      const s = str("s", t, GONE), h = { heap: [block(t)], count: [1, 0] }, spent = (o) => v("give", "", { moved: "potrošeno", ...o });
      return [begin(TEXT, "Prazan okvir."),
        { stack: [run(str("s", t, ON))], ...h, hl: [FROM], say: `${code("s")} je vlasnik slova.` },
        { stack: [run(s, keeps("give", ON))], ...h, hl: [GIVE], say: `Closure kao u trećem programu: telo vraća ${code("s")}.` },
        { stack: [run(s, spent(), str("a", t, FOUND))], ...h, hl: ["let a = give();"], say: `Prvi poziv je ispravan. Preuzeo je ${code("give")}, a slova su sada kod ${code("a")}.` },
        { stack: [run(s, spent(BAD), str("a", t))], ...h, error: E382, hl: ["let b = give();"], say: `Drugi poziv traži ceo ${code("give")}, a on je premešten u prethodnom redu. Prevodilac staje ovde.` },
        { stack: [run(s, spent(), str("a", t), str("b", t, { bad: true, ...BAD }))], ...h, error: E382, hl: ["let b = give();"], say: `Da se prevede, u praznom closure-u bi ostali stari bajtovi. Iz njih bi izašao još jedan ${code("String")}, sa istom adresom: dva vlasnika istih slova.` },
        { stack: [], heap: [block(t, { freed: "oslobođeno dvaput", ...BAD })], count: [1, 2], error: E382, answer: "ne prevodi se: E0382", hl: ['format!("{a} {b}")'], say: `Na kraju bi svaki od njih oslobodio isti blok. Zato poziv koji troši sme da postoji samo jedan.` },
      ];
    },
  };

  const E525 = "E0525: traži se Fn, a ovaj closure je samo FnOnce";
  const bound = {
    id: "granica", tab: "5. E0525", name: "Pogrešna vrsta", file: "wrong_bound", fails: "E0525", title: "Funkcija obećava da će zvati više puta", ...pic(340),
    lead: "Closure se često ne zove na licu mesta, nego se preda funkciji. Tada ona u potpisu kaže šta joj treba: <code>impl Fn</code>, <code>impl FnMut</code> ili <code>impl FnOnce</code>.",
    pro: "Nesporazum se vidi iz potpisa, bez čitanja tela funkcije", con: "Poruka pokazuje na closure, iako je nekad pogrešan potpis",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0525]: expected a closure that implements the \`Fn\` trait, but this closure only implements \`FnOnce\`</code>, i zatim: <code>closure is \`FnOnce\` because it moves the variable \`s\` out of its environment</code>.</p>`],
      ["Kako se popravlja", `<ul><li>Ako funkcija closure zove <b>jednom</b>, greška je u njenom potpisu. Napiši <code>impl FnOnce() -&gt; String</code>.</li><li>Ako ga zove više puta, menja se closure: <code>move || s.clone()</code>.</li></ul>`],
      ["Isto to, a druga greška", `<p>Kad je closure napisan u samom pozivu, <code>twice(move || s)</code>, prevodilac već zna da se traži <code>Fn</code>. Tada proverava telo prema tome i kaže E0507: <code>cannot move out of \`s\`, a captured variable in an \`Fn\` closure</code>. Uzrok i popravka su isti.</p>`],
      ["Koji da staviš u svoj potpis", `<p>Onaj koji pozivaocu dozvoljava najviše, a tebi je dovoljan. Zoveš jednom: <code>FnOnce</code>. Zoveš više puta: <code>FnMut</code>. <code>Fn</code> tek kad ga zoveš sa više mesta odjednom, na primer iz više niti ili iz same sebe. Primeri sa rekurzijom su kod pojma <a href="../../concepts/impl-fn.html">impl Fn</a>.</p>`],
    ],
    frames({ text: t }) {
      const s = str("s", t, GONE), h = { heap: [block(t)], count: [1, 0] }, gave = v("give", "", GONE), twice = (...vars) => ({ name: "twice", vars });
      return [begin(NUMBER, "Prazan okvir. Funkcija <code>twice</code> traži <code>impl Fn</code>: closure koji može da zove koliko god puta hoće."),
        { stack: [run(str("s", t, ON))], ...h, hl: [FROM], say: `${code("s")} je vlasnik slova.` },
        { stack: [run(s, keeps("give", ON))], ...h, hl: [GIVE], say: `Telo vraća ${code("s")}, dakle troši ga. Zato ovaj closure ima samo trait ${code("FnOnce")}.` },
        { stack: [run(s, keeps("give", BAD))], ...h, error: E525, hl: ["twice(give)"], say: `Poziv se ni ne razmatra dalje: ${code("give")} može jednom, a potpis traži onoga ko može uvek. Prevodilac staje ovde, i ne mora da gleda šta ${code("twice")} radi.` },
        { stack: [run(s, gave), twice(keeps("make"), str("a", t, ON))], ...h, error: E525, hl: ["let a = make();"], say: `Da se prevede, ${code("twice")} bi zvala preko adrese, jer ${code("Fn")} znači ${code("&self")}. Iz pozajmljenog closure-a bi izašao vlasnik, a on bi i dalje mislio da ima svoja slova.` },
        { stack: [run(s, gave), twice(keeps("make", { bad: true, ...BAD }), str("a", t), str("b", t, { bad: true, ...BAD }))], ...h, error: E525, hl: ["let b = make();"], say: `Posle drugog poziva isti blok ima tri vlasnika.` },
        { stack: [], heap: [block(t, { freed: "oslobođeno triput", ...BAD })], count: [1, 3], error: E525, answer: "ne prevodi se: E0525", hl: ["a.len() + b.len()"], say: `Traženo jednom, oslobođeno triput. Reč ${code("Fn")} u potpisu sprečava baš ovo, i to pre nego što je iko pozvao funkciju.` },
      ];
    },
  };

  const boxed = {
    id: "box", tab: "6. Box<dyn Fn>", name: "Closure na heap-u", file: "boxed", number: true, title: "Funkcija vraća jedan od dva closure-a", ...pic(312),
    lead: "Zavisno od dužine teksta vraća se closure koji sabira ili onaj koji množi. To su dva različita tipa, a funkcija sme da vrati samo jedan. <code>Box&lt;dyn Fn&gt;</code> ih izjednači.",
    pro: "Koji closure se dobija, bira se dok program radi", con: "Closure ide na heap, a poziv kroz tabelu",
    article: [
      ["Kad je dovoljno impl Fn", `<p>Kad je closure uvek isti, piši <code>-&gt; impl Fn(usize) -&gt; usize</code>. Tada ceo closure, 24 bajta, pređe u okvir pozivaoca, bez alokacije i bez tabele. Tako radi <code>make</code> na stranici <a href="../closures/index.html#poseduje">Closures</a>. <code>impl Fn</code> znači „jedan određen tip, čije ime ne pišem“, a ne „bilo koji closure“.</p>`],
      ["Šta se desi sa impl Fn ovde", `<p><code>error[E0308]: \`if\` and \`else\` have incompatible types</code>. Svaki closure dobija svoju strukturu, pa čak ni dva sa istim telom nemaju isti tip.</p>`],
      ["Od čega se sastoji Box", `<p>16 bajtova: adresa closure-a i adresa tabele. Veličine proverava test <code>sizes</code>. Građa je ista kao kod svakog <code>Box&lt;dyn Trait&gt;</code>, a tabela je tamo nacrtana detaljnije: <a href="../trait_objects/index.html">Box&lt;dyn Trait&gt;</a>.</p>`],
      ["Gde se sreće", `<p>U spiskovima postupaka koji se izvršavaju kasnije: <code>Vec&lt;Box&lt;dyn Fn()&gt;&gt;</code>. Kratak oblik obrasca <a href="../../patterns/observer/index.html">Observer</a> čuva slušaoce tako, samo sa <code>FnMut</code>. Ako se svaki izvršava tačno jednom, tip je <code>Box&lt;dyn FnOnce()&gt;</code>; i on se zove običnim zagradama.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, plus = n > 3, answer = plus ? n + 10 : n * 10, id = plus ? "t_add" : "t_mul", body = plus ? "s.len() + n" : "s.len() * n";
      const tables = (o = {}) => [{ id: "t_add", static: true, title: "tabela za prvi closure", text: "veličina 24, s.len() + n", ...(plus ? o : {}) }, { id: "t_mul", static: true, title: "tabela za drugi closure", text: "veličina 24, s.len() * n", ...(plus ? {} : o) }];
      const made = (o = {}) => ({ id: "c", title: "closure, 24 bajta", text: `s: ptr, len ${n}, cap ${n}`, to: "h", ...o }), fat = (name, o) => v(name, "adresa, metode", { to: "c", vt: id, size: 16, ...o }), pick = (...vars) => ({ name: "pick", vars });
      return [
        { stack: [run()], heap: tables(), count: [0, 0], hl: [NUMBER], say: "Prazan okvir. Za svaki od dva closure-a prevodilac je napravio tabelu; ona je deo programa." },
        { stack: [run(), pick(str("s", t, ON))], heap: [...tables(), block(t)], count: [1, 0], hl: [FROM], say: `U okviru ${code("pick")} nastaje ${code("s")}.` },
        { stack: [run(), pick(str("s", t, GONE), v("rezultat", "adresa", { to: "c", ...ON }))], heap: [...tables(), made(ON), block(t)], count: [2, 0], hl: [`Box::new(move |n| ${body})`], say: `Dužina je ${n}, ${plus ? "više od 3" : "a nije veća od 3"}, pa se pravi ${plus ? "prvi" : "drugi"} closure. ${code("Box::new")} ga stavlja na heap. ${code("s")} je u njemu, pa sad jedan blok pokazuje na drugi.` },
        { stack: [run(), pick(str("s", t, GONE), fat("rezultat", ON))], heap: [...tables(ON), made(), block(t)], count: [2, 0], hl: ["fn pick(text: &str) -> Box<dyn Fn(usize) -> usize> {"], say: `Traženi tip je ${code("Box<dyn Fn(usize) -> usize>")}. Uz adresu closure-a ide i adresa njegove tabele, jer iz ovakvog tipa više ne može da se vidi koji je od dva.` },
        { stack: [run(fat("f", ON))], heap: [...tables(), made(), block(t)], count: [2, 0], hl: ["let f = pick(text);"], say: `Pozivalac dobija 16 bajtova, bez obzira na to koji je closure izabran.` },
        { stack: [run(fat("f")), call("f", v("&self", "adresa", { to: "c", borrow: true, ...ON }), v("n", 10, ON))], heap: [...tables(ON), made(), block(t, lit(t))], count: [2, 0], hl: ["    f(10)"], say: `Poziv iz tabele pročita koje telo da izvrši, ${code(body)}, i preda mu adresu closure-a sa heap-a. Od tog trenutka je sve kao u prvom programu.` },
        { stack: [], heap: [...tables(), made(FREED), block(t, FREED)], count: [2, 2], answer: String(answer), hl: ["    f(10)"], say: `Rezultat je ${code(answer)}. ${code("f")} nestaje, sa njim closure, a sa closure-om i slova: dve alokacije, dva oslobađanja.` },
      ];
    },
  };

  const pointer = {
    id: "pokazivac", tab: "7. fn", name: "Pokazivač na funkciju", file: "pointer", number: true, title: "Kad nema šta da se pamti", ...pic(262),
    lead: "Closure koji ništa ne hvata je samo kod. Zato sme da se pretvori u <code>fn(usize) -&gt; usize</code>, adresu funkcije, i da stane u niz pored obične funkcije.",
    pro: "8 bajtova, bez heap-a i bez generičkog tipa u potpisu", con: "Closure koji nešto pamti ovde ne prolazi",
    article: [
      ["fn i Fn nisu isto", `<p>Malo slovo je <b>tip</b>: adresa koda, uvek 8 bajtova. Veliko slovo je <b>trait</b>: osobina koju imaju i closure-i i funkcije. Svaka obična funkcija ima sva tri, <code>Fn</code>, <code>FnMut</code> i <code>FnOnce</code>, pa sme svuda gde se traži closure: <code>.map(double)</code>.</p>`],
      ["Closure koji pamti ne prolazi", `<p>U adresu ne može da stane i zapamćena vrednost. Sa <code>|n| n + k</code> greška je E0308, <code>expected fn pointer, found closure</code>, uz objašnjenje <code>closures can only be coerced to \`fn\` types if they do not capture any variables</code>.</p>`],
      ["Koliko zauzima bez pretvaranja", `<p>Sam closure <code>|n| n + 1</code> ima 0 bajtova: struktura bez polja. Tek pretvaranjem u <code>fn</code> dobija adresu.</p>`],
      ["Kada ga uzeti", `<p>Za tabelu postupaka poznatu unapred, i za funkcije koje se predaju kodu na jeziku C. U parametru je <code>impl Fn</code> obično bolji, jer prima i jedno i drugo.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, codes = (k) => [["c_double", "kod funkcije double", "n * 2"], ["c_plus", "kod closure-a", "n + 1"]].map(([id, title, text], i) => ({ id, static: true, title, text, ...(i === k ? ON : {}) }));
      const to = (i, name, o = {}) => v(name, "adresa", { to: i ? "c_plus" : "c_double", borrow: true, ...o }), steps = [to(0, "steps[0]"), to(1, "steps[1]")], size = (k, o) => v("size", k, o);
      const h = (k) => ({ heap: codes(k), count: [0, 0] });
      return [
        { stack: [run()], ...h(), hl: [NUMBER], say: "Prazan okvir. Kod obe funkcije je deo programa, kao i svaki drugi kod. Heap u ovom programu ne treba." },
        { stack: [run(to(0, "steps[0]", ON), to(1, "steps[1]", ON))], ...h(), hl: ["let steps: [fn(usize) -> usize; 2] = [double, |n| n + 1];"], say: `Dva elementa, svaki po 8 bajtova: jedan vodi do obične funkcije, drugi do tela closure-a. Isti su tip, jer nijedan ne nosi podatke.` },
        { stack: [run(...steps, size(n, ON))], ...h(), hl: ["let mut size = text.len();"], say: `Počinje se od dužine teksta, ${code(n)}.` },
        { stack: [run(...steps, size(n)), call("step", v("n", n, ON))], ...h(0), hl: ["size = step(size);", "n * 2"], say: `Prvi krug. U okviru poziva je samo ${code("n")}. Nema ${code("self")}, jer nema ni zapamćenih podataka.` },
        { stack: [run(...steps, size(2 * n, ON))], ...h(), hl: ["size = step(size);"], say: `${n} · 2 = ${code(2 * n)}.` },
        { stack: [run(...steps, size(2 * n)), call("step", v("n", 2 * n, ON))], ...h(1), hl: ["size = step(size);"], say: `Drugi krug, isti red koda, a druga adresa: sada se izvršava telo closure-a.` },
        { stack: [run(...steps, size(2 * n + 1, FOUND))], ...h(), hl: ["size = step(size);"], say: `${2 * n} + 1 = ${code(2 * n + 1)}.` },
        { stack: [], ...h(), answer: String(2 * n + 1), hl: [NUMBER], say: `Okvir nestaje. Kod ostaje gde je i bio, i nema šta da se oslobodi.` },
      ];
    },
  };

  LC.start({
    title: "Fn, FnMut and FnOnce", group: "Ownership", home: "memory/index.html", strict: true,
    summary: "Šta poziv radi sa closure-om (zatvorenjem): gleda ga, menja ili potroši. Zašto neki closure sme da se zove samo jednom, i kad ide na heap.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst", size: 10 }],
      presets: [{ label: "Pet slova", values: { text: "hvala" } }, { label: "Dva slova", values: { text: "ok" } }, { label: "Osam slova", values: { text: "memorija" } }],
      parse({ text }) {
        if (!/^[a-zA-Z]{1,8}$/.test(text.trim())) throw new Error("Od 1 do 8 slova bez kvačica; svako je tada tačno jedan bajt.");
        return { text: text.trim() };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("") }),
      valid: ({ text: { length: n }, text }, answer, { id }) => answer === { cita: `${n + 1} ${n + 10}`, menja: `${n - 1} ${Math.max(0, n - 2)}`, trosi: `${text} ${n}`, drugi_put: "ne prevodi se: E0382", granica: "ne prevodi se: E0525", box: String(n > 3 ? n + 10 : n * 10), pokazivac: String(2 * n + 1) }[id],
    },
    scenes: [byRef, byMut, byValue, second, bound, boxed, pointer],
    compare: {
      tab: "Pravila", verdictTitle: "Pitanje je šta telo radi sa zapamćenim",
      verdict: () => `<p>Closure je struktura, a poziv je njena metoda. Tri traita su tri načina da ta metoda primi strukturu.</p>
        <table><thead><tr><th>trait</th><th>poziv dobija</th><th>telo zapamćeno</th><th>koliko puta</th><th>ko ga traži</th></tr></thead><tbody>
        <tr><td><code>Fn</code></td><td><code>&amp;self</code></td><td>samo čita</td><td>koliko god treba, i sa više mesta</td><td><code>panic::set_hook</code></td></tr>
        <tr><td><code>FnMut</code></td><td><code>&amp;mut self</code></td><td>menja</td><td>koliko god treba, jedan po jedan</td><td><code>map</code>, <code>filter</code>, <code>retain</code>, <code>sort_by_key</code></td></tr>
        <tr><td><code>FnOnce</code></td><td><code>self</code></td><td>predaje dalje</td><td>jednom</td><td><code>thread::spawn</code>, <code>Option::map</code>, <code>unwrap_or_else</code></td></tr></tbody></table>
        <ul><li><b>Bira prevodilac</b>, prema telu. Reč <code>move</code> u tome ne učestvuje.</li>
        <li><b>Ko može više, može i manje.</b> <code>Fn</code> prolazi i gde se traži <code>FnMut</code> i gde se traži <code>FnOnce</code>. Obrnuto ne.</li>
        <li><b>U svom potpisu</b> traži najmanje: <code>FnOnce</code> ako zoveš jednom, inače <code>FnMut</code>, pa tek onda <code>Fn</code>.</li></ul>`,
      article: [
        ["Zašto Fn prolazi svuda", `<p>Ko closure samo gleda, neće smetati ni nekome ko ga predaje za izmenu, ni nekome ko će ga pozvati jednom i baciti. Zato je u biblioteci svaki <code>Fn</code> ujedno i <code>FnMut</code>, a svaki <code>FnMut</code> ujedno i <code>FnOnce</code>. Test <code>who_fits_where</code> prolazi sve dozvoljene kombinacije.</p>`],
        ["Kako se closure čuva ili vraća", `<table><thead><tr><th>zapis</th><th>gde je closure</th><th>na stack-u</th><th>kada</th></tr></thead><tbody>
          <tr><td><code>impl Fn(usize) -&gt; usize</code></td><td>na stack-u, ceo</td><td>koliko i zapamćeno, ovde 24</td><td>uvek isti closure</td></tr>
          <tr><td><code>Box&lt;dyn Fn(usize) -&gt; usize&gt;</code></td><td>na heap-u</td><td>16</td><td>više različitih, na istom mestu</td></tr>
          <tr><td><code>fn(usize) -&gt; usize</code></td><td>nema ga, samo kod</td><td>8</td><td>ništa se ne pamti</td></tr></tbody></table>
          <p>Bajtovi su za 64-bitni računar, i proverava ih test <code>sizes</code>.</p>`],
        ["Kad vidiš grešku", `<ul><li><b>E0382</b>, <i>use of moved value</i>, na closure-u: zvan je dvaput, a troši ono što pamti.</li><li><b>E0525</b> ili <b>E0507</b>: funkcija traži <code>Fn</code> ili <code>FnMut</code>, a telo nešto iznosi. Pomaže <code>clone</code> u telu ili <code>FnOnce</code> u potpisu.</li><li><b>E0596</b>: closure menja, a promenljiva u kojoj stoji nije <code>mut</code>.</li><li><b>E0373</b>: closure je nadživeo ono u šta gleda. Pomaže <code>move</code>; nacrtano je na stranici <a href="../closures/index.html#greska">Closures</a>.</li></ul>`],
        ["Povezane stranice", `<ul><li><a href="../closures/index.html"><b>Closures</b></a>: šta closure pamti. Ako je ovo prvi susret, počni od nje.</li><li><a href="../trait_objects/index.html"><b>Box&lt;dyn Trait&gt;</b></a>: pokazivač od dva dela i tabela metoda.</li><li><a href="../partial_moves/index.html"><b>Partial moves</b></a>: ista računica, ko je šta odneo, za polja strukture.</li><li><a href="../threads/index.html"><b>Threads and Arc</b></a>: zašto <code>spawn</code> preuzima ceo closure.</li><li><a href="../../rust_patterns/dispatch/index.html"><b>Enum, dyn or generics</b></a>: kada <code>impl</code>, a kada <code>dyn</code>.</li><li><a href="../../concepts/impl-fn.html"><b>impl Fn</b></a>: kao pojam, sa zadacima.</li><li><a href="../../rust_patterns/closure_bounds/index.html"><b>Least demanding closure bound</b></a>: koji od tri trait-a tražiti u svojoj funkciji, i ko dobija grešku kad se pogreši.</li><li><a href="../closure_captures/index.html"><b>Closures capture fields</b></a>: šta je u closure-u kad telo pominje samo jedno polje.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/book/ch13-01-closures.html" target="_blank" rel="noopener">Closures</a> u knjizi, <a href="https://doc.rust-lang.org/reference/types/closure.html" target="_blank" rel="noopener">Closure types</a>, traitovi <a href="https://doc.rust-lang.org/std/ops/trait.Fn.html" target="_blank" rel="noopener">Fn</a>, <a href="https://doc.rust-lang.org/std/ops/trait.FnMut.html" target="_blank" rel="noopener">FnMut</a> i <a href="https://doc.rust-lang.org/std/ops/trait.FnOnce.html" target="_blank" rel="noopener">FnOnce</a>, tip <a href="https://doc.rust-lang.org/std/primitive.fn.html" target="_blank" rel="noopener">fn</a>, i <a href="https://doc.rust-lang.org/error_codes/E0525.html" target="_blank" rel="noopener">E0525</a>.</p>`],
      ],
    },
  });
})();
