// Temporaries: stanja memorije red po red, i ispod njih traka trajanja (LC.lifeline iz shared/lc.js).
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FOUND = { state: "found" }, FREED = { freed: true };
  const START = "pub fn run(text: &str) -> String {", NUMBER = "pub fn run(text: &str) -> usize {", ANA = "Ana", NONAME = "bez imena";
  const own = (name, t, to, o) => v(name, `ptr, len ${t.length}, cap ${t.length}`, { to, ...o });
  const view = (name, t, to, o) => v(name, `ptr, len ${t.length}`, { to, borrow: true, ...o });
  const block = (id, title, t, o = {}) => ({ id, title, cells: [...t], ...o });
  const gone = (name) => v(name, "", { moved: "nestalo" });
  // RefCell je jedna promenljiva u dva reda: brojač pozajmica i vrednost koju čuva.
  const flag = (n, o) => v("cell.brojač", n, { size: 8, ...o });
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  // Scena sa trakom trajanja: `at` je red programa na kome smo.
  const timed = (o, mem, life, steps) => ({
    ...o, height: mem + LC.lifeline.height(life.rows.length),
    frames: (input) => steps(input).map(({ at, ...f }) => ({ ...f, life: { ...life, at } })),
    draw: (f) => [...LC.memory(f, mem), ...LC.lifeline(f.life, mem)],
  });

  const oneLine = timed({
    id: "red", tab: "1. Do kraja reda", name: "Međurezultat", file: "one_line", title: "Neko mora da čuva međurezultat",
    lead: "Da li se tekst završava slovom A, velikim ili malim? <code>to_uppercase()</code> pravi nov <code>String</code>, a <code>ends_with</code> ga pogleda. Taj <code>String</code> nema ime. Gde je, i ko ga oslobađa?",
    pro: "Čišćenje je automatsko, i za ono što nikad nije dobilo ime", con: "Iz koda se ne vidi da je na heap-u nešto traženo i odmah vraćeno",
    article: [
      ["Šta je privremena vrednost", `<p>Kad je vrednost potrebna samo unutar izraza, prevodilac joj sam odredi mesto na stack-u. Takva vrednost je <b>privremena</b> (engleski: <i>temporary</i>). Od obične promenljive se razlikuje po dve stvari: nema ime, pa ne možeš ponovo da je pomeneš, i kraće živi.</p>`],
      ["Do kada živi", `<p>Do kraja <b>naredbe</b> u kojoj je nastala, najčešće do tačke i zareza. Ne do kraja bloka, i ne odmah pošto je poslednji put upotrebljena. Kad ima <code>drop</code>, on se tada izvrši.</p>`],
      ["Zašto rezultat preživi", `<p><code>ends_with</code> vraća <code>bool</code>. On je prepisan u <code>ends</code> i ne vodi nikud. Problem nastaje tek kad rezultat <i>gleda</i> u privremenu vrednost; to je četvrti program.</p>`],
      ["Koliko to košta", `<p>Jednu alokaciju po pozivu. Kapacitet je za ova slova tačno koliko i dužina, što proverava test <code>uppercase_asks_for_exactly_enough</code>. U petlji nad mnogo reči bi se isto ponavljalo za svaku; za obična slova postoji <code>eq_ignore_ascii_case</code>, koji poredi bez novog teksta.</p>`],
    ],
  }, 195, { cols: ["let ends", "format!", "}"], rows: [{ name: NONAME, from: 0, to: 0 }, { name: "ends", from: 0, to: 2 }] }, ({ text: t }) => {
    const up = t.toUpperCase(), ends = up.endsWith("A"), h = (o) => [block("t", "slova bez imena", up, o)], LET = "let ends = text.to_uppercase().ends_with('A');";
    return [
      { at: -1, stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Prazan okvir. Na traci ispod slike se vidi koliko ko traje: vrednost bez imena jedan red, a <code>ends</code> do kraja." },
      { at: 0, stack: [run(own(NONAME, up, "t", ON))], heap: h(), count: [1, 0], hl: [LET], say: `Prvo ${code("to_uppercase()")}. Vraća nov ${code("String")}, a on mora negde da stoji. Prevodilac mu odvoji mesto na stack-u, kao za promenljivu, samo bez imena.` },
      { at: 0, stack: [run(own(NONAME, up, "t")), { name: "ends_with", vars: [view("self", up, "t", ON)] }], heap: h({ on: { [t.length - 1]: "active" } }), count: [1, 0], hl: [LET], say: `Metoda dobija pogled na ta slova i gleda poslednje, ${code(up.at(-1))}. Dok ona radi, vrednost bez imena mora da postoji.` },
      { at: 0, stack: [run(own(NONAME, up, "t"), v("ends", ends, FOUND))], heap: h(), count: [1, 0], hl: [LET], say: `Odgovor je ${code(ends)}. To je običan ${code("bool")}, ceo na stack-u. Tekst iz koga je izračunat još postoji, ali više nikome ne treba.` },
      { at: 0, stack: [run(gone(NONAME), v("ends", ends))], heap: h(FREED), count: [1, 1], hl: [LET], say: `Tačka i zarez: <b>kraj naredbe</b>. Vrednost bez imena nestaje i oslobađa slova, usred funkcije.` },
      { at: 1, stack: [run(v("ends", ends, ON))], heap: h(FREED), count: [1, 1], hl: ['format!("{text} {ends}")'], say: `Ostalo je samo ono što ima ime.` },
      { at: 2, stack: [], heap: h(FREED), count: [1, 1], answer: `${t} ${ends}`, hl: ['format!("{text} {ends}")'], say: `Kraj funkcije, i nema šta da se oslobodi. Sve je već vraćeno na kraju prvog reda.` },
    ];
  });

  const CALL = "let n = total(&String::from(text), &String::from(\"Ana\"));", A = "bez imena 1", B = "bez imena 2";
  const args = timed({
    id: "argumenti", tab: "2. Argumenti", name: "Pogled na bezimeno", file: "arguments", title: "Dve vrednosti žive dok traje poziv",
    lead: "Funkciji se često predaje <code>&amp;</code> ispred nečega što je upravo napravljeno. To je ispravno, i dobro je znati zašto: naredba se ne završava kad se poziv vrati, nego tek na tački i zarezu.",
    pro: "Ne mora da se izmišlja ime za nešto što treba samo jednom", con: "Sve što je nastalo u redu živi do njegovog kraja, i ono što je potrošeno na početku",
    article: [
      ["Šta je sa & ispred", `<p><code>&amp;String::from(text)</code> traži pogled na nešto što nema mesto. Zato ga prevodilac prvo smesti u privremenu vrednost, pa uzme njenu adresu. Isto se desi kad metoda prima <code>&amp;self</code>, samo se tada <code>&amp;</code> ne piše. Tako je bilo i u prvom programu.</p>`],
      ["Kojim redom nestaju", `<p>Unazad, kao i promenljive na kraju bloka: poslednja napravljena nestaje prva. Test <code>nameless_values_drop_backwards_at_the_semicolon</code> to proverava. Red nestajanja promenljivih je na stranici <a href="../drop_order/index.html">Drop order</a>.</p>`],
      ["Bez znaka & nije isto", `<p>U <code>take(String::from(text))</code> vrednost se <b>premešta</b> u parametar. Vlasnik je tada funkcija, i tekst nestaje na njenom kraju, a ne na kraju reda.</p>`],
      ["Kad je kraj reda prekasno", `<p>Slova ne smetaju nikome. Ali ako je privremena vrednost čuvar brave, brava je zaključana do kraja naredbe, a <code>match</code> je sa svim granama jedna naredba. O tome je <a href="../../rust_patterns/lock_scope/index.html#cuvar">Short lock scope</a>.</p>`],
    ],
  }, 260, { cols: ["bez imena 1", "bez imena 2", "total(…)", ";", "format!"], rows: [{ name: A, from: 0, to: 3 }, { name: B, from: 1, to: 3 }, { name: "n", from: 2, to: 4 }] }, ({ text: t }) => {
    const n = t.length, h = (a, b) => [block("a", "slova, 1", t, a), ...(b === null ? [] : [block("b", "slova, 2", ANA, b)])];
    return [
      { at: -1, stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Prazan okvir. Prve četiri kolone na traci su delovi <b>jednog istog</b> reda." },
      { at: 0, stack: [run(own(A, t, "a", ON))], heap: h({}, null), count: [1, 0], hl: [CALL], say: `Argumenti se računaju sleva nadesno. Prvi tekst dobija mesto na stack-u, da bi njegova adresa imala kuda da vodi.` },
      { at: 1, stack: [run(own(A, t, "a"), own(B, ANA, "b", ON))], heap: h(), count: [2, 0], hl: [CALL], say: `Zatim drugi. Poziv još nije ni počeo.` },
      { at: 2, stack: [run(own(A, t, "a"), own(B, ANA, "b")), { name: "total", vars: [view("a", t, "a", ON), view("b", ANA, "b", ON)] }], heap: h(), count: [2, 0], hl: ["fn total(a: &str, b: &str) -> usize {", "a.len() + b.len()"], say: `Funkcija dobija dva pogleda. Ne zna, a i ne mora da zna, da ono u šta gleda nema ime.` },
      { at: 2, stack: [run(own(A, t, "a"), own(B, ANA, "b"), v("n", n + 3, FOUND))], heap: h(), count: [2, 0], hl: [CALL], say: `${n} + 3 = ${code(n + 3)}. Poziv je gotov, ali naredba nije: oba teksta su i dalje tu.` },
      { at: 3, stack: [run(own(A, t, "a"), gone(B), v("n", n + 3))], heap: h({}, FREED), count: [2, 1], hl: [CALL], say: `Tačka i zarez. Prvo nestaje ono što je napravljeno poslednje.` },
      { at: 3, stack: [run(gone(A), gone(B), v("n", n + 3))], heap: h(FREED, FREED), count: [2, 2], hl: [CALL], say: `Zatim i prvo. Tek sada je red završen.` },
      { at: 4, stack: [], heap: h(FREED, FREED), count: [2, 2], answer: `${t} ${n + 3}`, hl: ['format!("{text} {n}")'], say: `Od celog reda je ostao jedan broj, i on ulazi u rezultat.` },
    ];
  });

  const KEEP = "let s = &String::from(text);";
  const extended = timed({
    id: "produzeno", tab: "3. let &", name: "Produžen život", file: "extended", title: "let s = &… : bezimeno živi koliko i s",
    lead: "Po dosadašnjem pravilu bi ovaj red ostavio pogled na nešto čega više nema. Ipak radi: kad <code>&amp;</code> stoji odmah iza <code>let s =</code>, prevodilac vrednosti <b>produži život</b> do kraja bloka.",
    pro: "Pogled na upravo napravljenu vrednost, bez posebnog imena za nju", con: "Pravilo gleda oblik izraza, pa mala izmena reda može da ga isključi",
    article: [
      ["Šta je razlika u memoriji", `<p>Nema je, osim jedne adrese više. Ovo je isto kao:</p><pre><code>let bez_imena = String::from(text);
let s = &amp;bez_imena;</code></pre><p>I nestaje istim redom kao da ime postoji: test <code>let_and_extends_to_the_end_of_the_block</code>. Kad možeš, piši prosto <code>let s = String::from(text);</code>.</p>`],
      ["Kada važi", `<p>Kad se iz samog zapisa vidi da pogled ulazi u promenljivu:</p>
        <ul><li><code>let s = &amp;make();</code></li><li><code>let view = View { s: &amp;make() };</code>, i isto tako u torci</li><li><code>let s = if x { &amp;make() } else { &amp;other() };</code></li></ul><p>Test: <code>where_else_it_extends</code>.</p>`],
      ["Kada ne važi", `<p>Čim između <code>&amp;</code> i promenljive stoji poziv, <code>same(&amp;make())</code> ili <code>make().as_str()</code>. Ne važi ni za naknadnu dodelu: <code>let s; s = &amp;make();</code>. Sva tri slučaja su E0716.</p>`],
      ["Konstanta nije privremena", `<p><code>&amp;7</code> sme čak i da se vrati iz funkcije, kao <code>&amp;'static u32</code>. Vrednost poznatu pri prevođenju prevodilac upiše u sam program. Test: <code>a_constant_lives_forever</code>, a taj prostor je na stranici <a href="../static_memory/index.html">Static memory</a>.</p>`],
    ],
  }, 195, { cols: ["let s", "let n", "format!", "}"], rows: [{ name: NONAME, from: 0, to: 3 }, { name: "s", from: 0, to: 2, of: [NONAME] }] }, ({ text: t }) => {
    const n = t.length, h = [block("t", "slova bez imena", t)], me = (o) => own(NONAME, t, "t", o), s = (o) => v("s", "adresa", { to: `run.${NONAME}`, borrow: true, ...o });
    return [
      { at: -1, stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Prazan okvir. Na traci je sada i vrednost bez imena duga, do kraja funkcije." },
      { at: 0, stack: [run(me(ON))], heap: h, count: [1, 0], hl: [KEEP], say: `Tekst nastaje, i kao i ranije dobija mesto bez imena.` },
      { at: 0, stack: [run(me(), s(ON))], heap: h, count: [1, 0], hl: [KEEP], say: `${code("s")} je njegova adresa. Red je završen, a tekst <b>nije</b> nestao: prevodilac je video ${code("let")} i ${code("&")}, pa ga je zadržao.` },
      { at: 1, stack: [run(me(), s(), v("n", n, ON))], heap: h, count: [1, 0], hl: ["let n = s.len();"], say: `Zato pogled sme da se koristi i u sledećem redu: ${code(n)}.` },
      { at: 2, stack: [run(me(), s(ON), v("n", n))], heap: h, count: [1, 0], hl: ['format!("{s} {n}")'], say: `I u onom posle njega. Ovo je poslednja upotreba pogleda, pa se zelena traka tu završava.` },
      { at: 3, stack: [], heap: [block("t", "slova bez imena", t, FREED)], count: [1, 1], answer: `${t} ${n}`, hl: ['format!("{s} {n}")'], say: `Kraj bloka. Vrednost bez imena nestaje kao i svaka promenljiva, i oslobađa slova.` },
    ];
  });

  const E716 = "E0716: tekst bez imena nestaje, a s ga još gleda", AS = "let s = String::from(text).as_str();";
  const late = timed({
    id: "prekratko", tab: "4. E0716", name: "Pogled na nestalo", file: "too_late", fails: "E0716", title: "Isto izgleda, a jedan poziv sve menja",
    lead: "Sada je na redu <code>.as_str()</code> umesto <code>&amp;</code>. Rezultat je opet pogled, ali ga vraća metoda, a za to se život ne produžava.",
    pro: "Prevodilac pokaže i gde vrednost nastaje i gde nestaje", con: "Najčešća greška kod nadovezanih poziva: trim, as_str, iter",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0716]: temporary value dropped while borrowed</code>. Ispod su tri mesta: <code>creates a temporary value which is freed while still in use</code>, zatim, kod tačke i zareza, <code>temporary value is freed at the end of this statement</code>, i u sledećem redu <code>borrow later used here</code>.</p>`],
      ["Kako se popravlja", `<p>Daj vrednosti ime. To predlaže i prevodilac:</p><pre><code>let binding = String::from(text);
let s = binding.as_str();</code></pre><p>Ako pogled treba samo jednom, dovoljno je i da sve ostane u istom redu: <code>let n = String::from(text).as_str().len();</code>.</p>`],
      ["Zašto se život i ovde ne produži", `<p>Prevodilac bi morao da zna da rezultat metode gleda baš u tu vrednost. Pravilo namerno gleda samo zapis, a ne potpise funkcija, pa trenutak nestajanja ne zavisi od tuđeg koda.</p>`],
      ["Kad prevodilac ne staje", `<p>Sa sirovim pokazivačem, <code>String::from("a").as_ptr()</code>, nema pozajmice, pa nema ni greške. Dobija se samo upozorenje: <code>a dangling pointer will be produced because the temporary \`String\` will be dropped</code>. Čitanje preko te adrese bilo bi nedefinisano ponašanje.</p>`],
      ["Razlika prema E0597", `<p>Uzrok je isti, pogled nadživi vlasnika. E0597 se javi kad vlasnik ima ime, a E0716 kad ga nema. Primer sa imenom je na stranici <a href="../lifetimes/index.html#kratko">Lifetimes</a>.</p>`],
    ],
  }, 205, { cols: ["String::from", "as_str", ";", "s.len()"], rows: [{ name: NONAME, from: 0, to: 2 }, { name: "s", from: 1, to: 3, of: [NONAME] }] }, ({ text: t }) => {
    const h = (o) => [block("t", "slova bez imena", t, o)], me = (o) => own(NONAME, t, "t", o), s = (o) => view("s", t, "t", o);
    return [
      { at: -1, stack: [run()], heap: [], count: [0, 0], hl: [NUMBER], say: "Prazan okvir. Crveno polje na traci je red u kome <code>s</code> još treba, a vlasnika više nema." },
      { at: 0, stack: [run(me(ON))], heap: h(), count: [1, 0], hl: [AS], say: `Nastaje tekst bez imena, kao u prethodnom programu.` },
      { at: 1, stack: [run(me(), s(ON))], heap: h(), count: [1, 0], hl: [AS], say: `${code("as_str()")} vrati pogled na njegova slova. Do ovog trenutka je sve ispravno.` },
      { at: 2, stack: [run(gone(NONAME), s({ bad: true, ...BAD }))], heap: h(FREED), count: [1, 1], error: E716, hl: [AS], say: `Tačka i zarez: tekst nestaje i oslobađa slova. ${code("s")} ostaje sa adresom na kojoj više nema ničega.` },
      { at: 3, stack: [run(s({ bad: true, ...BAD }))], heap: h({ freed: "čita se prekasno", ...BAD }), count: [1, 1], error: E716, answer: "ne prevodi se: E0716", hl: ["    s.len()"], say: `Zbog ovog reda se program odbija. Da njega nema, prethodni bi prošao: pogled koji niko ne koristi ne smeta.` },
    ];
  });

  const PANIC = "panika: RefCell already borrowed", CRASH = "RefCell already borrowed", COND = "let n = if let Some(old) = cell.borrow().as_ref() {", PUT = "*cell.borrow_mut() = Some(String::from(text));";
  const ifLet = {
    id: "if_let", tab: "5. if let, 2021", name: "Čuvar iz uslova", file: "if_let", crashes: CRASH, title: "Izdanje 2021: uslov traje i u grani else", ...pic(272),
    lead: "Uobičajen keš: ako je vrednost već upisana, pročitaj je, a ako nije, upiši. Slika prikazuje <b>izdanje 2021</b>, u kome ovaj program padne. U <b>izdanju 2024</b> isti kod radi.",
    pro: "Od izdanja 2024 radi onako kako se čita", con: "U 2021 se prevede bez reči, a padne tek kad vrednosti nema",
    article: [
      ["Koje izdanje važi kod tebe", `<p>Piše u <code>Cargo.toml</code>, u redu <code>edition</code>. <code>cargo new</code> danas upisuje 2024. Izdanje je osobina projekta, a ne prevodioca: ista verzija prevodioca prevodi oba, i svaki paket po svom pravilu. Ova stranica je proverena sa <code>rustc 1.91.1</code>.</p>`],
      ["Šta je tačno promenjeno", `<p>Do izdanja 2021 vrednost bez imena iz uslova <code>if let</code> živi do kraja celog izraza, zajedno sa granom <code>else</code>. Od 2024 nestaje <b>pre</b> ulaska u <code>else</code>. Unutar prve grane i dalje živi, u oba izdanja, jer <code>old</code> gleda u nju.</p>`],
      ["match se nije promenio", `<p>Kod <code>match cell.borrow().as_ref()</code> čuvar živi kroz sve grane i u izdanju 2024. Ko <code>if let</code> prepiše u <code>match</code>, vrati staru grešku. Uslov običnog <code>if</code> i <code>while</code> se u svim izdanjima završi pre tela. Primeri za oba izdanja su u <code>lib.rs</code>, i svaki se izvršava kao test.</p>`],
      ["Popravka koja ne zavisi od izdanja", `<p>Iznesi vrednost u svoj <code>let</code>. Naredba se tu završi, i čuvar sa njom:</p>
        <pre><code>let found = cell.borrow().as_ref().map(String::len);
if let Some(n) = found { … } else { … }</code></pre>
        <p>Test: <code>name_the_value_then_branch</code>. Isti kvar sa bravom, gde program ne padne nego stane, opisan je na stranici <a href="../../rust_patterns/raii_guard/index.html">RAII guard</a>.</p>`],
      ["Šta je na slici", `<p><code>RefCell</code> je jedna promenljiva, a nacrtana su dva reda: brojač pozajmica i vrednost. Kako brojač radi, na stranici je <a href="../refcell_runtime/index.html">RefCell at runtime</a>.</p>`],
    ],
    frames({ text: t }) {
      const val = (o) => v("cell.vrednost", "None", o), guard = (o) => v("čuvar bez imena", "adresa", { to: "run.cell.vrednost", borrow: true, size: 16, ...o }), h = (o) => [block("t", "nova slova", t, o)], fresh = (o) => own("nova vrednost", t, "t", o);
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Prazan okvir. Sve što sledi je po pravilima izdanja 2021." },
        { stack: [run(flag(0, ON), val(ON))], heap: [], count: [0, 0], hl: ["RefCell::new(None);"], say: `Keš je prazan: ${code("None")}. Niko ga ne gleda, pa je brojač pozajmica 0.` },
        { stack: [run(flag(1, ON), val(), guard(ON))], heap: [], count: [0, 0], hl: [COND], say: `${code("cell.borrow()")} vraća čuvara. On nema ime, ali postoji: brojač je 1, neko čita.` },
        { stack: [run(flag(1), val(BAD), guard())], heap: [], count: [0, 0], hl: ["} else {"], say: `Unutra je ${code("None")}, pa se ide u ${code("else")}. Čuvar je obavio svoje, ali naredba još traje, <b>pa traje i on</b>. U izdanju 2024 bi nestao tačno ovde, i brojač bi pao na 0.` },
        { stack: [run(flag(1), val(), guard(), fresh(ON))], heap: h(), count: [1, 0], hl: [PUT], say: `Prvo se računa desna strana, novi tekst. I on je za sada bez imena.` },
        { stack: [run(flag(1, BAD), val(), guard(BAD), fresh())], heap: h(), count: [1, 0], error: PANIC, crash: CRASH, hl: [PUT], say: `${code("borrow_mut()")} traži da niko ne gleda, a brojač je 1. Program pada, a jedini koji gleda je čuvar iz uslova koji je već odgovorio „nema“.` },
        { stack: [run(flag(0, ON), val())], heap: h(FREED), count: [1, 1], error: PANIC, crash: CRASH, hl: [PUT], say: `Panika uredno zatvara okvir: nestaju nov tekst i čuvar, i brojač se vraća na 0.` },
        { stack: [], heap: h(FREED), count: [1, 1], error: PANIC, crash: CRASH, answer: "pada: already borrowed", hl: [PUT], say: `Da je izdanje 2024, upis bi prošao i rezultat bi bio ${code(`${t} ${t.length}`)}. To proverava test ${code("page_example")}, jer je ovaj paket u izdanju 2024.` },
      ];
    },
  };

  const E597 = "E0597, izdanje 2021: cell nestaje pre čuvara koji ga gleda", TAIL = "cell.borrow().len()", GUARD = "čuvar bez imena";
  const tail = timed({
    id: "poslednji", tab: "6. E0597, 2021", name: "Poslednji izraz", file: "last_line", fails: "E0597", title: "Izdanje 2021: poslednji red nadživi funkciju",
    lead: "Poslednji izraz nema tačku i zarez. Kada onda nestaje ono što je u njemu bez imena? U <b>izdanju 2021</b> tek <b>posle</b> promenljivih, i zato se ovaj program ne prevodi. U <b>izdanju 2024</b> se prevodi i vraća dužinu.",
    pro: "Izdanje 2024 je uklonilo ovu grešku, bez izmene koda", con: "Stariji projekti je i dalje imaju, a poruka zbunjuje jer je kod smislen",
    article: [
      ["Šta prevodilac kaže", `<p>U izdanju 2021: <code>error[E0597]: \`cell\` does not live long enough</code>. Uz to objasni i uzrok: <code>the temporary is part of an expression at the end of a block</code>.</p>`],
      ["Zašto uopšte smeta", `<p>Dužina je već izračunata, i čuvar nikome ne treba. Ali <code>Ref</code> ima <code>drop</code>: pri nestajanju smanjuje brojač u <code>cell</code>. Ako <code>cell</code> više ne postoji, piše u tuđe mesto. Običan <code>&amp;</code> nema <code>drop</code>, pa sa njim ovog problema nema.</p>`],
      ["Šta radi izdanje 2024", `<p>Obrne red: prvo nestaju vrednosti bez imena iz poslednjeg izraza, pa onda promenljive. Oba izdanja su u <code>lib.rs</code>, jedno kao primer koji se ne prevodi, drugo kao primer koji vraća 5.</p>`],
      ["Popravka za 2021", `<p>Rezultat u svoj <code>let</code>, kako predlaže i prevodilac: <code>let x = cell.borrow().len(); x</code>. U izdanju 2024 to više ne treba.</p>`],
      ["Obrnut slučaj", `<p>Isto pravilo je u izdanju 2024 zabranilo nešto što je ranije prolazilo: <code>let n = { &amp;String::from("hvala") }.len();</code>. Tekst je sada u poslednjem izrazu unutrašnjeg bloka, pa nestaje na njegovom kraju, a <code>.len()</code> dolazi posle: E0716. Lek je izostaviti blok ili dati tekstu ime.</p>`],
    ],
  }, 272, { cols: ["let cell", ".borrow()", ".len()", "nestaje cell", "nestaje čuvar"], rows: [{ name: "cell", from: 0, to: 3 }, { name: GUARD, from: 1, to: 4, of: ["cell"] }] }, ({ text: t }) => {
    const n = t.length, h = (o) => [block("t", "slova", t, o)], val = (o) => own("cell.vrednost", t, "t", o), guard = (o) => v(GUARD, "adresa", { to: "run.cell.vrednost", borrow: true, size: 16, ...o }), res = (o) => v("rezultat", n, o);
    return [
      { at: -1, stack: [run()], heap: [], count: [0, 0], hl: [NUMBER], say: "Prazan okvir. Poslednje dve kolone na traci su kraj funkcije, redom kojim ga izvodi izdanje 2021." },
      { at: 0, stack: [run(flag(0, ON), val(ON))], heap: h(), count: [1, 0], hl: ["let cell = RefCell::new(String::from(text));"], say: `${code("cell")} je obična promenljiva, i nestaje na kraju funkcije.` },
      { at: 1, stack: [run(flag(1, ON), val(), guard(ON))], heap: h(), count: [1, 0], hl: [TAIL], say: `Poslednji izraz. ${code("borrow()")} opet pravi čuvara bez imena, i brojač je 1.` },
      { at: 2, stack: [run(flag(1), val(), guard(), res(FOUND))], heap: h(), count: [1, 0], hl: [TAIL], say: `Rezultat je spreman: ${code(n)}. Ostaje samo da se počisti. U izdanju 2024 bi sada nestao čuvar, pa ${code("cell")}, i sve bi bilo u redu.` },
      { at: 3, stack: [run(v("cell.brojač", "", { moved: "nestalo", size: 8 }), v("cell.vrednost", "", { moved: "nestalo" }), guard({ bad: true, ...BAD }), res())], heap: h(FREED), count: [1, 1], error: E597, hl: [TAIL], say: `U izdanju 2021 promenljive nestaju prve. Čuvar je još tu, i gleda u ${code("cell")} kojeg više nema. Prevodilac to vidi unapred i staje.` },
      { at: 4, stack: [run(flag("−1?", BAD), v("cell.vrednost", "", { moved: "nestalo" }), res())], heap: h(FREED), count: [1, 1], error: E597, answer: "ne prevodi se: E0597", hl: [TAIL], say: `Da se prevede, čuvar bi pri nestajanju smanjio brojač na mestu koje više ne pripada nikome.` },
    ];
  });

  LC.start({
    title: "Temporaries", group: "Stack", home: "memory/index.html", strict: true,
    summary: "Vrednost bez imena: gde stoji, kada nestaje, kad joj let & produži život, i šta je promenilo izdanje 2024.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst", size: 10 }],
      presets: [{ label: "Završava se na a", values: { text: "hvala" } }, { label: "Dva slova", values: { text: "ok" } }, { label: "Osam slova", values: { text: "memorija" } }],
      parse({ text }) {
        if (!/^[a-zA-Z]{1,8}$/.test(text.trim())) throw new Error("Od 1 do 8 slova bez kvačica; svako je tada tačno jedan bajt.");
        return { text: text.trim() };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("") }),
      valid: ({ text: t }, answer, { id }) => answer === { red: `${t} ${/a$/i.test(t)}`, argumenti: `${t} ${t.length + 3}`, produzeno: `${t} ${t.length}`, prekratko: "ne prevodi se: E0716", if_let: "pada: already borrowed", poslednji: "ne prevodi se: E0597" }[id],
    },
    scenes: [oneLine, args, extended, late, ifLet, tail],
    compare: {
      tab: "Pravila", verdictTitle: "Bez imena živi do kraja naredbe",
      verdict: () => `<p>Od toga postoji jedno produženje i nekoliko mesta gde je kraj drugačiji nego što se očekuje. Izdanja se razlikuju samo u poslednja dva reda tabele.</p>
        <table><thead><tr><th>gde je vrednost bez imena</th><th>nestaje, izdanje 2021</th><th>nestaje, izdanje 2024</th></tr></thead><tbody>
        <tr><td><code>let n = make().len();</code></td><td>na <code>;</code></td><td>isto</td></tr>
        <tr><td><code>let s = &amp;make();</code></td><td>na kraju bloka, kao <code>s</code></td><td>isto</td></tr>
        <tr><td><code>let _ = make();</code></td><td>na <code>;</code></td><td>isto</td></tr>
        <tr><td><code>if make().ok() { … }</code> i <code>while</code></td><td>pre tela</td><td>isto</td></tr>
        <tr><td><code>match make().x() { … }</code></td><td>posle svih grana</td><td>isto</td></tr>
        <tr><td><code>if let … = make().x() { … } else { … }</code></td><td>posle grane <code>else</code></td><td><b>pre grane <code>else</code></b></td></tr>
        <tr><td>poslednji izraz bloka, <code>make().len()</code></td><td>posle promenljivih iz bloka</td><td><b>pre promenljivih iz bloka</b></td></tr></tbody></table>
        <ul><li><b>Pogled ne sme da je nadživi.</b> Ako mora, daj joj ime.</li>
        <li><b>Ako ima <code>drop</code> koji nešto radi</b> (brava, čuvar), pitaj se gde je kraj naredbe. Kad nije očigledno, i tu pomaže ime.</li></ul>`,
      article: [
        ["Donja crta i ime sa donjom crtom", `<p><code>let _ = make();</code> ne pravi promenljivu, pa vrednost nestaje na kraju reda. <code>let _x = make();</code> pravi, i ona živi do kraja bloka. Kod čuvara je to razlika između otključanog i zaključanog. Test: <code>underscore_is_not_a_name</code>.</p>`],
        ["Kako da saznaš za svoj projekat", `<p>Pogledaj <code>edition</code> u <code>Cargo.toml</code>. Kad stariji projekat prelazi na 2024, prevodilac ima posebna upozorenja za oba slučaja, <code>if_let_rescope</code> i <code>tail_expr_drop_order</code>. Ne hvataju sve: za peti program sa ove stranice, sa <code>RefCell</code>-om, <code>if_let_rescope</code> u <code>rustc 1.91.1</code> ćuti. Zato mesta sa <code>borrow()</code> i <code>lock()</code> u uslovu vredi potražiti i ručno.</p>`],
        ["Povezane stranice", `<ul><li><a href="../drop_order/index.html"><b>Drop order</b></a>: kada nestaju vrednosti koje imaju ime.</li><li><a href="../lifetimes/index.html"><b>Lifetimes</b></a>: traka trajanja i pogledi kroz funkcije.</li><li><a href="../refcell_runtime/index.html"><b>RefCell at runtime</b></a>: brojač iz petog i šestog programa.</li><li><a href="../../rust_patterns/lock_scope/index.html"><b>Short lock scope</b></a>: bezimeni čuvar brave, i zašto druge niti čekaju.</li><li><a href="../../rust_patterns/raii_guard/index.html"><b>RAII guard</b></a>: posao koji se obavi pri nestajanju.</li><li><a href="../string_building/index.html"><b>String building</b></a>: međutekst iz <code>format!</code> i njegov blok.</li><li><a href="../shadowing/index.html"><b>Shadowing</b></a>: suprotan slučaj: vrednost bez dostupnog imena koja živi do kraja bloka.</li><li><a href="../borrow_end/index.html"><b>Where a borrow ends</b></a>: isto pitanje za čuvara koji ima ime.</li><li><a href="../c_strings/index.html"><b>CString and foreign code</b></a>: <code>CString</code> bez imena: adresa preživi red, a tekst ne.</li><li><a href="../constant_promotion/index.html"><b>Constant promotion</b></a>: koje vrednosti bez imena uopšte nisu privremene, i zašto poziv funkcije nije među njima.</li></ul>`],
        ["Dokumentacija", `<p>Rust Reference: <a href="https://doc.rust-lang.org/reference/destructors.html#temporary-scopes" target="_blank" rel="noopener">Temporary scopes</a> i <a href="https://doc.rust-lang.org/reference/destructors.html#temporary-lifetime-extension" target="_blank" rel="noopener">Temporary lifetime extension</a>. Vodič za izdanja: <a href="https://doc.rust-lang.org/edition-guide/rust-2024/temporary-if-let-scope.html" target="_blank" rel="noopener">if let temporary scope</a> i <a href="https://doc.rust-lang.org/edition-guide/rust-2024/temporary-tail-expr-scope.html" target="_blank" rel="noopener">Tail expression temporary scope</a>. Greška <a href="https://doc.rust-lang.org/error_codes/E0716.html" target="_blank" rel="noopener">E0716</a>.</p>`],
      ],
    },
  });
})();
