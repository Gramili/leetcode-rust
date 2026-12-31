// Lifetimes: stanja memorije red po red, i ispod njih traka trajanja (LC.lifeline iz shared/lc.js).
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const own = (name, t, o) => v(name, `ptr, len ${t.length}, cap ${t.length}`, { to: name, ...o });
  // Pogled na deo teksta: `off` je prvo slovo, a prazan pogled ne vodi nikud.
  const view = (name, to, len, o) => (len ? v(name, `ptr, len ${len}`, { to, borrow: true, ...o }) : v(name, "ptr, len 0", o));
  const block = (name, t, o = {}) => ({ id: name, title: `slova od ${name}`, cells: [...t], ...o });
  const span = (from, n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [from + i, "active"]));
  const START = "pub fn run(text: &str) -> String {", OTHER = "jutro";
  const scene = (o, mem, life, steps) => ({
    ...o, height: mem + LC.lifeline.height(life.rows.length),
    frames: (input) => steps(input).map(({ at, ...f }) => ({ ...f, life: { ...life, at } })),
    draw: (f) => [...LC.memory(f, mem), ...LC.lifeline(f.life, mem)],
  });
  const begin = { at: -1, stack: [run()], heap: [], count: [0, 0], hl: [START], say: `Prazan okvir. Ispod slike je <b>traka trajanja</b>: za svako ime, od kog do kog reda važi. Prevodilac je zna pre nego što program krene, pa je cela nacrtana odmah.` };

  const elided = scene({
    id: "bez", tab: "1. Bez oznake", name: "Prevodilac dopiše sam", file: "elided", title: "Kad je ulaz jedan, zna se odakle je rezultat",
    lead: "Funkcija vraća pogled, a prima samo jedan. Rezultat tada može da gleda samo u njega, i oznaka ne mora da se piše.",
    pro: "Potpis ostaje kratak", con: "Veza postoji iako se ne vidi",
    article: [
      ["Šta prevodilac pročita", `<p><code>fn first_word(x: &amp;str) -&gt; &amp;str</code> je kraći zapis za <code>fn first_word&lt;'a&gt;(x: &amp;'a str) -&gt; &amp;'a str</code>. Čita se: rezultat gleda u isto u šta i <code>x</code>, pa ne sme da ga nadživi.</p>`],
      ["Šta je na traci", `<p>Siva traka je vlasnik, od reda gde nastaje do reda gde nestaje. Zelena je pogled, do njegove <b>poslednje upotrebe</b>, a ne do kraja bloka. Program je ispravan kad je svaka zelena traka iznad sive svog vlasnika, celom dužinom.</p>`],
      ["Šta bi ovde smetalo", `<p>Dok <code>first</code> još treba, <code>s</code> sme da se čita, kao u redu sa <code>s.len()</code>. Ne sme da se menja ni da nestane: <code>s.push('!')</code> na istom mestu bi dao grešku E0502.</p>`],
    ],
  }, 250, { cols: ["let s", "first_word(&s)", "s.len()", "format!", "}"], rows: [{ name: "s", from: 0, to: 4 }, { name: "first", from: 1, to: 3, of: ["s"] }] }, ({ text: t }) => {
    const k = t.split(" ")[0].length, n = t.length, first = (o) => view("first", "s", k, o);
    return [begin,
      { at: 0, stack: [run(own("s", t, ON))], heap: [block("s", t)], count: [1, 0], hl: ["let s = String::from(text);"], say: `${code("s")} je vlasnik slova. Njegova traka ide do kraja funkcije, jer tada nestaje.` },
      { at: 1, stack: [run(own("s", t)), { name: "first_word", vars: [view("x", "s", n, ON)] }], heap: [block("s", t)], count: [1, 0], hl: ["let first = first_word(&s);"], say: `Funkcija dobija pogled na ceo tekst. Jedini je, pa rezultat mora da potiče iz njega.` },
      { at: 1, stack: [run(own("s", t), first(ON))], heap: [block("s", t, { on: span(0, k) })], count: [1, 0], hl: ["fn first_word(x: &str) -> &str {"], say: `Vraćen je pogled na prvu reč, ${code(t.slice(0, k))}. Okvir funkcije je nestao, ali pogled ne vodi u njega, nego u slova od ${code("s")}. Zato i dalje važi.` },
      { at: 2, stack: [run(own("s", t), first(), v("n", n, ON))], heap: [block("s", t)], count: [1, 0], hl: ["let n = s.len();"], say: `${code("s")} sme da se čita i dok ga ${code("first")} gleda. Dva čitanja ne smetaju jedno drugom.` },
      { at: 3, stack: [run(own("s", t), first(ON), v("n", n))], heap: [block("s", t)], count: [1, 0], hl: ['format!("{first} {n}")'], say: `Poslednja upotreba pogleda. Ovde se njegova traka završava, a ${code("s")} traje još malo.` },
      { at: 4, stack: [], heap: [block("s", t, FREED)], count: [1, 1], answer: `${t.slice(0, k)} ${n}`, hl: ['format!("{first} {n}")'], say: `${code("s")} nestaje i oslobađa slova. Niko ih više ne gleda, pa je sve u redu.` },
    ];
  });

  const bestOf = (t) => (t.length >= OTHER.length ? ["a", t] : ["b", OTHER]);
  const two = (t, o = {}) => [block("a", t, o.a), block("b", OTHER, o.b)];
  const LONGER = "fn longer<'a>(x: &'a str, y: &'a str) -> &'a str {";
  const both = scene({
    id: "oba", tab: "2. 'a", name: "Rezultat iz jednog od dva", file: "both", title: "Jedna oznaka povezuje rezultat sa oba ulaza",
    lead: "Koji će tekst biti duži zna se tek dok program radi. Zato potpis kaže: rezultat gleda u <code>x</code> ili u <code>y</code>, pa moraju da važe oba.",
    pro: "Funkcija sme da vrati bilo koji od dva", con: "Pozivalac mora da sačuva oba dok rezultat treba",
    article: [
      ["Kako se čita potpis", `<p><code>&lt;'a&gt;</code> uvodi ime, kao što <code>&lt;T&gt;</code> uvodi tip. <code>x: &amp;'a str</code> i <code>y: &amp;'a str</code> kažu da oba pogleda važe bar tokom dela programa <code>'a</code>. <code>-&gt; &amp;'a str</code> kaže da tokom istog dela sme da se koristi i rezultat.</p>`],
      ["'a ne podešava koliko nešto živi", `<p>To određuju vlasnik i kraj bloka. Oznaka samo opisuje vezu, da bi prevodilac mogao da je proveri. U gotovom programu je nema: pogled je i sa njom i bez nje adresa i dužina, 16 bajtova. Test <code>a_lifetime_takes_no_space</code> to proverava.</p>`],
      ["Ko bira šta je 'a", `<p>Pozivalac, odnosno prevodilac na mestu poziva. Ovde je to deo od poziva <code>longer</code> do poslednje upotrebe <code>best</code>. Ne moraju <code>a</code> i <code>b</code> da traju jednako; dovoljno je da oba pokriju taj deo.</p>`],
    ],
  }, 300, { cols: ["let a", "let b", "longer(…)", "format!", "}"], rows: [{ name: "a", from: 0, to: 4 }, { name: "b", from: 1, to: 4 }, { name: "best, 'a", from: 2, to: 3, of: ["a", "b"] }] }, ({ text: t }) => {
    const [w, word] = bestOf(t), best = (o) => view("best", w, word.length, o);
    return [begin,
      { at: 0, stack: [run(own("a", t, ON))], heap: [block("a", t)], count: [1, 0], hl: ["let a = String::from(text);"], say: `Prvi vlasnik.` },
      { at: 1, stack: [run(own("a", t), own("b", OTHER, ON))], heap: two(t), count: [2, 0], hl: ['let b = String::from("jutro");'], say: `Drugi vlasnik, sa svojim slovima.` },
      { at: 2, stack: [run(own("a", t), own("b", OTHER)), { name: "longer", vars: [view("x", "a", t.length, ON), view("y", "b", OTHER.length, ON)] }], heap: two(t), count: [2, 0], hl: [LONGER], say: `Dva pogleda ulaze sa istom oznakom. Pozivalac ne gleda telo funkcije, nego samo ovaj red: rezultat može da bude bilo koji od njih.` },
      { at: 2, stack: [run(own("a", t), own("b", OTHER), best(ON))], heap: two(t, { [w]: { on: span(0, word.length) } }), count: [2, 0], hl: ["if x.len() >= y.len() { x } else { y }"], say: `Ovog puta je to ${code(w)}, dužine ${code(word.length)}. Ali prevodilac to ne zna, pa na traci ${code("best")} zavisi od <b>oba</b>.` },
      { at: 3, stack: [run(own("a", t), own("b", OTHER), best())], heap: two(t, { [w]: { state: "found" } }), count: [2, 0], hl: ['format!("{best}!")'], say: `Poslednja upotreba. Obe sive trake pokrivaju celu zelenu, i zato se program prevodi.` },
      { at: 4, stack: [], heap: two(t, { a: FREED, b: FREED }), count: [2, 2], answer: `${word}!`, hl: ['format!("{best}!")'], say: `Nestaje ${code("b")}, pa ${code("a")}: obrnuto od redosleda pravljenja. Pogleda tada više nema.` },
    ];
  });

  const DAN = "dan", CUT = "fn cut<'a, 'b>(x: &'a str, y: &'b str) -> &'a str {";
  const separate = scene({
    id: "odvojeno", tab: "3. 'a i 'b", name: "Dve nezavisne oznake", file: "separate", title: "Rezultat zavisi samo od prvog ulaza",
    lead: "Od drugog teksta se uzme samo dužina. Posebna oznaka to kaže u potpisu, pa drugi tekst sme ranije da nestane.",
    pro: "Pozivalac nije vezan za ono što rezultat ne koristi", con: "Potpis je duži",
    article: [
      ["Šta bi bilo sa jednom oznakom", `<p>Da i <code>y</code> nosi <code>'a</code>, funkcija bi i dalje radila isto, ali se <code>run</code> ne bi preveo: po potpisu bi <code>part</code> mogao da gleda u <code>b</code>. Baš to je šesti program.</p>`],
      ["'b sme da se izostavi", `<p>Oznaka koja se pominje samo jednom ništa ne povezuje, pa se obično piše <code>fn cut&lt;'a&gt;(x: &amp;'a str, y: &amp;str) -&gt; &amp;'a str</code>. Clippy to i predlaže. Ovde je napisana da se vidi da su oznake dve.</p>`],
      ["Telo mora da se slaže", `<p>Prevodilac proverava i drugu stranu. Da telo negde vrati <code>y</code>, greška bi bila u samoj funkciji <code>cut</code>, a ne kod pozivaoca.</p>`],
    ],
  }, 300, { cols: ["let a", "let b", "cut(&a, &b)", "} za b", "format!", "}"], rows: [{ name: "a", from: 0, to: 5 }, { name: "b", from: 1, to: 3 }, { name: "part, 'a", from: 2, to: 4, of: ["a"] }] }, ({ text: t }) => {
    const n = Math.min(t.length, DAN.length), part = (o) => view("part", "a", n, o), gone = v("b", "", { moved: "nestalo" }), heap = (o = {}) => [block("a", t, o.a), block("b", DAN, o.b)];
    return [begin,
      { at: 0, stack: [run(own("a", t, ON))], heap: [block("a", t)], count: [1, 0], hl: ["let a = String::from(text);"], say: `${code("a")} živi do kraja funkcije.` },
      { at: 1, stack: [run(own("a", t), own("b", DAN, ON))], heap: heap(), count: [2, 0], hl: ["let part;", 'let b = String::from("dan");'], say: `${code("part")} je samo najavljen i još nema vrednost, pa nije nacrtan. ${code("b")} je u unutrašnjem bloku, i njegova traka je kraća.` },
      { at: 2, stack: [run(own("a", t), own("b", DAN)), { name: "cut", vars: [view("x", "a", t.length, ON), view("y", "b", DAN.length, ON)] }], heap: heap(), count: [2, 0], hl: [CUT], say: `Rezultat nosi oznaku ${code("'a")}, istu kao ${code("x")}. ${code("y")} ima svoju, ${code("'b")}, i u rezultatu se ne pominje.` },
      { at: 2, stack: [run(own("a", t), own("b", DAN), part(ON))], heap: heap({ a: { on: span(0, n) } }), count: [2, 0], hl: ["&x[..x.len().min(y.len())]"], say: `${code("part")} gleda u prvih ${code(n)} ${n === 1 ? "slovo" : "slova"} od ${code("a")}. Od ${code("b")} je uzet samo broj.` },
      { at: 3, stack: [run(own("a", t), gone, part())], heap: heap({ b: FREED }), count: [2, 1], hl: ["} // b nestaje ovde"], say: `Blok se završava i ${code("b")} nestaje. Zelena traka ide dalje, ali je njen vlasnik ${code("a")}, pa to ne smeta.` },
      { at: 4, stack: [run(own("a", t), part(ON))], heap: heap({ b: FREED }), count: [2, 1], hl: ['format!("{part}!")'], say: `Pogled se koristi i posle kraja bloka.` },
      { at: 5, stack: [], heap: heap({ a: FREED, b: FREED }), count: [2, 2], answer: `${t.slice(0, n)}!`, hl: ['format!("{part}!")'], say: `Na kraju nestaje i ${code("a")}.` },
    ];
  });

  const holder = scene({
    id: "struktura", tab: "4. Struktura", name: "struct Parser<'a>", file: "holder", title: "Struktura koja čuva pogled",
    lead: "Kad polje strukture gleda u tuđ tekst, oznaka stoji i u njenom imenu. Struktura tada ne sme da nadživi tekst.",
    pro: "Tekst se deli na reči bez ijedne kopije", con: "Oznaka prati strukturu svuda gde se pomene",
    article: [
      ["Kako se čita", `<p><code>struct Parser&lt;'a&gt; { text: &amp;'a str }</code>: parser gleda u tekst koji važi bar tokom <code>'a</code>. <code>impl&lt;'a&gt; Parser&lt;'a&gt;</code> prvo uvodi ime, pa ga upotrebi.</p>`],
      ["Zašto metoda vraća &'a str", `<p>Rezultat je deo <b>teksta</b>, a ne parsera. Da piše samo <code>-&gt; &amp;str</code>, prevodilac bi ga vezao za <code>&amp;mut self</code>. Dok bi <code>first</code> bio u upotrebi, parser bi bio zaključan, i drugi poziv <code>word()</code> bi dao grešku E0499. Ovako parser sme i da nestane, a reči ostaju.</p>`],
      ["Kad je bolje bez oznake", `<p>Ako struktura treba da živi dugo, da se čuva u mapi ili šalje u nit, neka bude vlasnik: <code>text: String</code>. Pogled u strukturi je dobar za kratak posao nad tekstom koji već postoji. O tom izboru je i <a href="../../rust_patterns/cow/index.html">Cow</a>.</p>`],
    ],
  }, 290, { cols: ["let s", "Parser { }", "let first", "let second", "format!", "}"], rows: [{ name: "s", from: 0, to: 5 }, { name: "parser", from: 1, to: 3, of: ["s"] }, { name: "first", from: 2, to: 4, of: ["s"] }, { name: "second", from: 3, to: 4, of: ["s"] }] }, ({ text: t }) => {
    const [one, next = ""] = t.split(" "), k = one.length, m = next.length, field = (off, n, o) => view("parser.text", "s", n, { off, ...o }), first = (o) => view("first", "s", k, o), second = (o) => view("second", "s", m, { off: k + 1, ...o });
    return [begin,
      { at: 0, stack: [run(own("s", t, ON))], heap: [block("s", t)], count: [1, 0], hl: ["let s = String::from(text);"], say: `Vlasnik teksta. Sve što sledi samo gleda u ova slova.` },
      { at: 1, stack: [run(own("s", t), field(0, t.length, ON))], heap: [block("s", t)], count: [1, 0], hl: ["let mut parser = Parser { text: &s };"], say: `Struktura ima jedno polje, pa na stack-u zauzima tačno koliko i taj pogled: adresu i dužinu.` },
      { at: 2, stack: [run(own("s", t), field(0, t.length, { state: "dim" })), { name: "word", vars: [v("self", "adresa", { to: "run.parser.text", borrow: true, ...ON })] }], heap: [block("s", t)], count: [1, 0], hl: ["let first = parser.word();"], say: `Metoda dobija parser sa pravom izmene. To važi samo dok traje poziv.` },
      { at: 2, stack: [run(own("s", t), field(k + 1, m, ON), first(ON))], heap: [block("s", t, { on: span(0, k) })], count: [1, 0], hl: ["self.text = rest;", "let first = parser.word();"], say: `${code("first")} gleda u ${code(one)}, a parser je ${m ? `pomeren na ostatak, ${code(next)}` : "ostao sa praznim tekstom"}. Obe strelice vode u slova od ${code("s")}${m ? "" : ", osim prazne, koja nema šta da gleda"}.` },
      { at: 3, stack: [run(own("s", t), field(0, 0), first(), second(ON))], heap: [block("s", t, { on: span(m ? k + 1 : 0, m) })], count: [1, 0], hl: ["let second = parser.word();"], say: `Drugi poziv je dozvoljen iako se ${code("first")} još koristi, jer ${code("first")} ne zavisi od parsera. ${m ? `Druga reč je ${code(next)}.` : "Druge reči nema, pa je pogled prazan."}` },
      { at: 4, stack: [run(own("s", t), first(ON), second(ON))], heap: [block("s", t)], count: [1, 0], hl: ['format!("{first}|{second}")'], say: `Parser više nikom ne treba, pa je njegova traka gotova. Reči i dalje važe.` },
      { at: 5, stack: [], heap: [block("s", t, FREED)], count: [1, 1], answer: `${one}|${next}`, hl: ['format!("{first}|{second}")'], say: `Ceo posao je tražio memoriju jednom, za ${code("s")}. Rezultat se pravi posebno, na samom kraju.` },
    ];
  });

  const E106 = "E0106: ne piše da li rezultat gleda u x ili u y";
  const missing = scene({
    id: "nedostaje", tab: "5. E0106", name: "Oznaka nedostaje", file: "missing", fails: "E0106", title: "Dva ulaza, a ne zna se koji je",
    lead: "Isti program kao drugi, samo bez oznaka. Pravilo „jedini ulaz“ ovde ne pomaže, jer su ulaza dva.",
    pro: "Greška je u potpisu, na pravom mestu", con: "Oznaku mora da napiše čovek",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0106]: missing lifetime specifier</code>, uz objašnjenje da potpis ne kaže da li je rezultat pozajmljen iz <code>x</code> ili iz <code>y</code>. Odmah predloži i <code>&lt;'a&gt;</code>.</p>`],
      ["Zašto ne pogleda telo funkcije", `<p>Namerno. Potpis je dogovor: pozivalac sme da se osloni samo na njega. Kad bi se veza čitala iz tela, izmena jednog reda unutar funkcije bi pokvarila programe koji je zovu.</p>`],
      ["Kako se popravlja", `<p>Kaži od čega rezultat zavisi. Ako može biti bilo koji: ista oznaka na oba, kao u drugom programu. Ako je uvek prvi: oznaka samo na njemu, kao u trećem. Ako nije nijedan, nego je napravljen u funkciji, vrati <code>String</code>.</p>`],
    ],
  }, 340, { cols: ["let a", "let b", "longer(…)", "format!", "}"], rows: [{ name: "a", from: 0, to: 4 }, { name: "b", from: 1, to: 4 }, { name: "best, čiji?", from: 2, to: 3, of: [], unknown: true }] }, ({ text: t }) => {
    const best = (w, n) => view("best", w, n, { bad: true, ...BAD });
    return [begin,
      { at: 0, stack: [run(own("a", t, ON))], heap: [block("a", t)], count: [1, 0], hl: ["let a = String::from(text);"], say: `Prvi vlasnik.` },
      { at: 1, stack: [run(own("a", t), own("b", OTHER, ON))], heap: two(t), count: [2, 0], hl: ['let b = String::from("jutro");'], say: `Drugi vlasnik.` },
      { at: 2, stack: [run(own("a", t), own("b", OTHER)), { name: "longer", vars: [view("x", "a", t.length, ON), view("y", "b", OTHER.length, ON)] }], heap: two(t), count: [2, 0], error: E106, hl: ["fn longer(x: &str, y: &str) -> &str {"], say: `Prevodilac staje već na potpisu. Rezultat je pogled, ulazi su dva, a veza nije napisana.` },
      { at: 2, stack: [run(own("a", t), own("b", OTHER), best("a", t.length))], heap: two(t), count: [2, 0], error: E106, hl: ["let best = longer(&a, &b);"], say: `Ako rezultat gleda u ${code("a")}, treba paziti da ${code("a")} ne nestane.` },
      { at: 2, stack: [run(own("a", t), own("b", OTHER), best("b", OTHER.length))], heap: two(t), count: [2, 0], error: E106, hl: ["let best = longer(&a, &b);"], say: `Ako gleda u ${code("b")}, isto važi za ${code("b")}. Pozivalac bez oznake ne zna koju od dve trake da proveri, i zato je ${code("best")} na traci crven.` },
      { at: 3, stack: [run(own("a", t), own("b", OTHER), v("best", "?", BAD))], heap: two(t), count: [2, 0], error: E106, answer: "ne prevodi se: E0106", hl: ['format!("{best}!")'], say: `U ovom programu bi oba slučaja bila bezbedna. Prevodilac ipak traži odgovor, jer funkciju može da pozove i neko drugi, na drugačiji način.` },
    ];
  });

  const E597 = "E0597: b nestaje, a rezultat longer se još koristi";
  const short = scene({
    id: "kratko", tab: "6. E0597", name: "Vlasnik nestane prerano", file: "too_short", fails: "E0597", title: "Crveni deo trake: pogled bez vlasnika",
    lead: "Oznake su ispravne, ali <code>b</code> nestaje na kraju unutrašnjeg bloka, a rezultat treba i posle njega.",
    pro: "Greška se vidi pri prevođenju, i kad bi program slučajno radio", con: "Vrednost mora da se premesti, a ne oznaka",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0597]: \`b\` does not live long enough</code>. Uz to pokaže tri mesta: gde je <code>b</code> pozajmljen, gde nestaje i gde se pozajmica posle toga koristi. To su iste tri tačke sa trake.</p>`],
      ["Zašto još jedna oznaka ne pomaže", `<p>Nijedna oznaka ne može da produži život promenljivoj <code>b</code>. Menja se program, a ne potpis.</p>`],
      ["Kako se popravlja", `<ul><li>Napravi <code>b</code> pre bloka, pored <code>a</code>.</li><li>Upotrebi rezultat unutar bloka, dok <code>b</code> još postoji.</li><li>Sačuvaj kopiju: <code>part = longer(&amp;a, &amp;b).to_string();</code>.</li><li>Ako funkcija u stvari nikad ne vraća <code>y</code>, daj mu posebnu oznaku, kao u trećem programu.</li></ul>`],
    ],
  }, 340, { cols: ["let a", "let b", "longer(…)", "} za b", "format!", "}"], rows: [{ name: "a", from: 0, to: 5 }, { name: "b", from: 1, to: 3 }, { name: "part, 'a", from: 2, to: 4, of: ["a", "b"] }] }, ({ text: t }) => {
    const [w, word] = bestOf(t), lost = w === "b", part = (o) => view("part", w, word.length, o), gone = v("b", "", { moved: "nestalo" });
    return [begin,
      { at: 0, stack: [run(own("a", t, ON))], heap: [block("a", t)], count: [1, 0], hl: ["let a = String::from(text);"], say: `${code("a")} živi do kraja funkcije. Na traci se već vidi crveno polje; tamo idemo.` },
      { at: 1, stack: [run(own("a", t), own("b", OTHER, ON))], heap: two(t), count: [2, 0], hl: ["let part;", 'let b = String::from("jutro");'], say: `${code("b")} je u unutrašnjem bloku, i živi samo do njegovog kraja.` },
      { at: 2, stack: [run(own("a", t), own("b", OTHER)), { name: "longer", vars: [view("x", "a", t.length, ON), view("y", "b", OTHER.length, ON)] }], heap: two(t), count: [2, 0], hl: [LONGER], say: `Potpis kaže da rezultat može da gleda u oba. Zato oba moraju da traju dok se on koristi.` },
      { at: 2, stack: [run(own("a", t), own("b", OTHER), part(ON))], heap: two(t), count: [2, 0], hl: ["part = longer(&a, &b);"], say: `Rezultat gleda u ${code(w)}. Do ovog reda je sve u redu.` },
      { at: 3, stack: [run(own("a", t), gone, part(lost ? { bad: true, ...BAD } : {}))], heap: two(t, { b: { ...FREED, ...BAD } }), count: [2, 1], error: E597, hl: ["} // b nestaje ovde"], say: `${code("b")} nestaje, a ${code("part")} će još trebati. Prevodilac ovde staje. ${lost ? "Da se prevede, pogled bi vodio u oslobođenu memoriju." : `Ovog puta bi pogled slučajno vodio u ${code("a")}, ali prevodilac ne računa dužine: po potpisu je mogao biti i ${code("b")}.`}` },
      { at: 4, stack: [run(own("a", t), part({ bad: lost, ...BAD }))], heap: two(t, { b: FREED }), count: [2, 1], error: E597, answer: "ne prevodi se: E0597", hl: ['format!("{part}!")'], say: lost ? `Ovo je crveno polje na traci: čita se ono čega više nema. Možda bi se ispisalo „jutro“, a možda nešto sasvim drugo.` : `Ovo je crveno polje na traci. Sa kraćim tekstom, na primer ${code("ok")}, isti red bi čitao oslobođenu memoriju.` },
    ];
  });

  LC.start({
    title: "Lifetimes", group: "Borrowing", home: "memory/index.html", strict: true,
    summary: "Šta znači 'a u potpisu, i zašto pogled ne sme da nadživi vlasnika. Uz crtež stoji i traka trajanja.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst", size: 12 }],
      presets: [{ label: "Dve reči", values: { text: "dobar dan" } }, { label: "Kraći od „jutro“", values: { text: "ok" } }, { label: "Iste dužine", values: { text: "hvala" } }],
      parse({ text }) {
        const t = text.trim();
        if (!/^[a-zA-Z]+( [a-zA-Z]+)?$/.test(t) || t.length > 9) throw new Error("Jedna ili dve reči, ukupno do 9 znakova, bez kvačica.");
        return { text: t };
      },
      random: (rnd) => { const word = (n) => Array.from({ length: 1 + Math.floor(rnd() * n) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join(""); return { text: rnd() < 0.5 ? word(9) : `${word(4)} ${word(4)}` }; },
      valid: ({ text: t }, answer, { id }) => answer === { bez: `${t.split(" ")[0]} ${t.length}`, oba: `${t.length >= 5 ? t : "jutro"}!`, odvojeno: `${t.slice(0, 3)}!`, struktura: `${t.split(" ")[0]}|${t.split(" ")[1] ?? ""}`, nedostaje: "ne prevodi se: E0106", kratko: "ne prevodi se: E0597" }[id],
    },
    scenes: [elided, both, separate, holder, missing, short],
    compare: {
      tab: "Pravila", verdictTitle: "Oznaka opisuje vezu, a ne trajanje",
      verdict: () => `<p>Koliko vrednost živi određuje njen vlasnik. <code>'a</code> samo kaže prevodiocu koji pogledi zavise od istog podatka, da bi mogao da proveri da nijedan ne traje predugo.</p>
        <table><thead><tr><th>u potpisu</th><th>rezultat gleda u</th><th>pozivalac čuva</th></tr></thead><tbody>
        <tr><td><code>(x: &amp;str) -&gt; &amp;str</code></td><td>x</td><td>x</td></tr>
        <tr><td><code>(x: &amp;'a str, y: &amp;'a str) -&gt; &amp;'a str</code></td><td>x ili y</td><td>oba</td></tr>
        <tr><td><code>(x: &amp;'a str, y: &amp;str) -&gt; &amp;'a str</code></td><td>x</td><td>x</td></tr>
        <tr><td><code>(&amp;self, y: &amp;str) -&gt; &amp;str</code></td><td>self</td><td>self</td></tr>
        <tr><td><code>(x: &amp;str) -&gt; &amp;'static str</code></td><td>tekst u programu</td><td>ništa</td></tr>
        <tr><td><code>(x: &amp;str) -&gt; String</code></td><td>ništa, vlasnik je</td><td>ništa</td></tr></tbody></table>`,
      article: [
        ["Kada oznaka ne mora da se piše", `<ul><li>Svaki ulaz koji je pogled dobije svoju oznaku.</li><li>Ako je takav ulaz samo jedan, i rezultat dobije nju.</li><li>Ako je među ulazima <code>&amp;self</code> ili <code>&amp;mut self</code>, rezultat se veže za njega.</li></ul><p>Ako ni jedno ne odgovara, prevodilac traži da napišeš. Ako odgovara, ali nije tačno, kao kod parsera, oznaku pišeš da bi ga ispravio.</p>`],
        ["Kako se popravlja greška", `<p>Prvo pitaj ko je vlasnik i dokle živi. Dodavanje oznaka „dok ne prođe“ retko pomaže. Najčešće rešenje je da vlasnik nastane ranije, da pogled prestane ranije, ili da se vrati <code>String</code>.</p>`],
        ["'static", `<p>Pogled koji važi do kraja programa, najčešće na tekst napisan između navodnika. Kako to izgleda u memoriji je na stranici <a href="../static_memory/index.html">Static memory</a>. Kad poruka traži <code>'static</code> kod niti, obično treba <code>move</code> ili <code>Arc</code>, a ne <code>static</code>; vidi <a href="../threads/index.html">Threads and Arc</a>.</p>`],
        ["Povezane stranice", `<ul><li><a href="../borrowing/index.html"><b>Shared and exclusive borrows</b></a>: pravila za poglede unutar jedne funkcije.</li><li><a href="../string_slices/index.html"><b>String, &amp;str and bytes</b></a>: pogled na deo teksta.</li><li><a href="../../concepts/zivotni-vek.html"><b>Životni vek</b></a>: kao pojam, sa zadacima u kojima se javlja.</li><li><a href="../dangling_references/index.html"><b>Dangling references</b></a>: šta napisati kad nijedna oznaka ne pomaže.</li><li><a href="../variance/index.html"><b>PhantomData and variance</b></a>: kada duži vek sme na mesto kraćeg, i zašto kroz <code>&amp;mut</code> ne sme.</li><li><a href="../../rust_patterns/owned_struct/index.html"><b>Owned struct instead of a lifetime parameter</b></a>: kada oznaka u strukturi počne da smeta, i zašto polje tada treba da bude vlasnik.</li><li><a href="../borrow_end/index.html"><b>Where a borrow ends</b></a>: gde se zelena traka završava: poslednja upotreba, ili <code>drop</code>.</li><li><a href="../constant_promotion/index.html"><b>Constant promotion</b></a>: odakle dolazi pogled koji je <code>'static</code>, a nigde ne piše <code>static</code>.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html" target="_blank" rel="noopener">Validating References with Lifetimes</a>, <a href="https://doc.rust-lang.org/reference/lifetime-elision.html" target="_blank" rel="noopener">Lifetime elision</a>, <a href="https://doc.rust-lang.org/error_codes/E0106.html" target="_blank" rel="noopener">E0106</a> i <a href="https://doc.rust-lang.org/error_codes/E0597.html" target="_blank" rel="noopener">E0597</a>.</p>`],
      ],
    },
  });
})();
