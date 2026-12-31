// Rc<str>, Box<str> and String: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FOUND = { state: "found" }, FREED = { freed: true }, GONE = { moved: true };
  const mem = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  // Crtež memorije i ispod njega traka bajtova; visina zavisi od broja redova u traci.
  const pic = (top, rows) => ({ height: top + 34 + rows * 52, draw: (f) => [...LC.memory(f, top), ...LC.byteRows(f.bytes, top)] });
  const START = "pub fn run(text: &str) -> String {", FROM = "let s = String::from(text);";
  const every = (n, state) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i, state]));
  const own = (name, len, cap, to, o) => v(name, `ptr, len ${len}, cap ${cap}`, { to, ...o });
  const fat = (name, len, to, o) => v(name, `ptr, len ${len}`, { to, ...o });
  const letters = (id, title, t, o = {}) => ({ id, title, cells: [...t], ...o });
  const counted = (id, strong, t, o = {}) => letters(id, `Rc<str>: jakih ${o.freed ? 0 : `${strong}, slabih 0`}`, t, o);
  const begin = (say, o = {}) => ({ stack: [run()], heap: [], count: [0, 0], hl: [START], say, ...o });

  const boxedStr = {
    id: "kutija", tab: "1. Box<str>", name: "String pa Box<str>", file: "boxed_str", title: "Bez viška, ali i bez dopisivanja", ...mem(290),
    lead: "<code>String</code> koji je rastao obično ima slobodnog mesta na kraju. Kad je tekst gotov, to mesto stoji uzalud, a <code>cap</code> više nikome ne treba. <code>into_boxed_str</code> odbaci i jedno i drugo.",
    pro: "16 bajtova na stack-u umesto 24, i na heap-u tačno koliko ima slova", con: "Tekst više ne može da raste",
    article: [
      ["Šta se dobija, a šta ne", `<p>Osam bajtova manje po tekstu, jer nema <code>cap</code>, i nijedan prazan bajt na kraju. Kopija je i dalje potpuna: <code>clone</code> prepisuje slova, kao i kod <code>String</code>-a. Za jednu promenljivu to ne znači ništa. Vidi se tek kad u memoriji stoji mnogo gotovih tekstova.</p>`],
      ["Kad viška nema", `<p>Tada <code>into_boxed_str</code> samo izostavi <code>cap</code>, a slova ostaju gde jesu. I nazad, <code>into_string</code> zadržava isto mesto. Oba smera proverava test <code>what_each_conversion_asks_for</code>.</p>`],
      ["Skraćivanje je nacrtano kao nov blok", `<p>Biblioteka traži od alokatora da smanji blok. On sme da ga skrati na mestu ili da da drugi. Slika i brojač ispod nje pokazuju drugi slučaj, isto kao kod rasta.</p>`],
      ["Isto za niz", `<p><code>Box&lt;[T]&gt;</code> je prema <code>Vec&lt;T&gt;</code> isto što i ovo; traka bajtova je na stranici <a href="../array_vec_slice/index.html">Array, Vec and boxed slice</a>.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, cap = Math.max(8, 2 * n), full = `${t}!`, extra = cap - n - 1, a = letters("a", "prvo mesto od s", t, FREED), big = (o) => letters("b", "slova od s", full, { cap, ...o }), s = (o) => own("s", n + 1, cap, "b", o), spare = (o) => v("spare", extra, o);
      return [
        begin("Prazan okvir."),
        { stack: [run(own("s", n, n, "a", ON))], heap: [letters("a", "slova od s", t)], count: [1, 0], hl: ["let mut s = String::from(text);"], say: `${code("String")} ima tri broja na stack-u: adresu, dužinu i kapacitet. Zasad je mesta tačno koliko i slova.` },
        { stack: [run(s(ON))], heap: [a, big({ on: { [n]: "active" } })], count: [2, 1], hl: ["s.push('!');"], say: `Za još jedan znak nema mesta, pa se slova sele na veće, od ${code(cap)} bajtova.` },
        { stack: [run(s(), spare(ON))], heap: [a, big({ on: Object.fromEntries(Array.from({ length: extra }, (_, i) => [n + 1 + i, "compare"])) })], count: [2, 1], hl: ["let spare = s.capacity() - s.len();"], say: `Praznih bajtova: ${code(extra)}. Korisni su dok se dopisuje, a posle su samo višak.` },
        { stack: [run(v("s", "", GONE), spare(), fat("b", n + 1, "c", ON))], heap: [a, letters("b", "drugo mesto od s", full, { cap, ...FREED }), letters("c", "slova od b", full)], count: [3, 2], hl: ["let b = s.into_boxed_str();"], say: `Ostalo je tačno onoliko mesta koliko ima slova. U ${code("b")} su adresa i dužina, a ${code("cap")} ne postoji, jer bi uvek bio jednak dužini.` },
        { stack: [], heap: [a, letters("b", "drugo mesto od s", full, FREED), letters("c", "slova od b", full, FREED)], count: [3, 3], answer: `${full} ${extra} 16`, hl: ['format!("{b} {spare} {}", size_of_val(&b))'], say: `${code("Box<str>")} je vlasnik kao i ${code("String")}: na kraju oslobađa svoja slova.` },
      ];
    },
  };

  const oneHop = {
    id: "skok", tab: "2. Rc<String> i Rc<str>", name: "Dva skoka ili jedan", file: "one_hop", title: "Gde stoje slova u odnosu na brojače", ...pic(275, 3),
    lead: "Oba oblika dozvoljavaju više vlasnika istog teksta. Razlika je šta stoji iza pokazivača: <code>String</code>, koji i sam pokazuje na slova, ili odmah slova.",
    pro: "Rc<str>: jedan blok i jedan skok do slova", con: "Rc<str> je na stack-u dvaput veći, jer dužina ide uz adresu",
    article: [
      ["Šta je u bloku iza Rc<str>", `<p>Prvo dva brojača, jaki i slabi, po 8 bajtova. Slova počinju od mesta 16, a blok se na kraju zaokruži na broj deljiv sa 8. Zato svaka reč od 1 do 8 slova traži isto, 24 bajta. Mesto slova i veličinu proverava test <code>counters_and_letters_in_one_block</code>. Dokumentacija ovaj raspored ne obećava.</p>`],
      ["Zašto je pokazivač širi", `<p><code>String</code> svoju dužinu nosi sa sobom, pa je za <code>Rc&lt;String&gt;</code> dovoljna adresa. <code>str</code> je samo niz bajtova bez zapisane dužine, pa ona mora da stoji uz pokazivač, isto kao kod <code>&amp;str</code>. To ima i dobru stranu: <code>one.len()</code> se pročita sa stack-a.</p>`],
      ["Kada je Rc<String> ipak bolji", `<ul><li><b>Tekst već postoji kao <code>String</code>.</b> <code>Rc::new(s)</code> ga samo premesti, a slova se ne diraju (peti program pokazuje suprotno).</li>
        <li><b>Tekst se još dopisuje</b>, na primer kroz <code>Rc::make_mut</code>. Iza <code>Rc&lt;str&gt;</code> ne može da se produži.</li>
        <li><b>Važna je veličina pokazivača</b>: 8 bajtova umesto 16, kad ima mnogo kopija, a malo različitih tekstova.</li></ul>`],
      ["Kako se piše", `<p><code>Rc::new(*text)</code> ne može, jer <code>str</code> nema veličinu poznatu unapred. Zato <code>Rc::from(text)</code>, ili <code>text.into()</code>. Tip mora da bude naveden, da bi se znalo koji <code>Rc</code> se pravi.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, pad = (8 - (n % 8)) % 8, part = (x, size, o = {}) => ({ t: x, size, ...o });
      const two = (o) => v("two", "adresa", { to: "rc", ...o }), one = (o) => fat("one", n, "one", o), equal = v("equal", "true", { size: 1, ...FOUND });
      const deep = (o = {}, s = {}) => [{ id: "rc", title: "Rc<String>: jakih 1, slabih 0", text: `String: ptr, len ${n}, cap ${n}`, to: "s", ...o }, letters("s", "slova od tog String-a", t, s)], flat = (o) => counted("one", 1, t, o);
      const rowTwo = { name: "two: Rc<String>", fields: [part("ptr", 8)] }, rowOne = { name: "one: Rc<str>", fields: [part("ptr", 8), part(`len ${n}`, 8)] }, rowBlock = (o) => ({ name: "blok iza one", fields: [part("jakih 1", 8), part("slabih 0", 8), part(t, n, o), ...(pad ? [{ pad }] : [])] });
      return [
        begin("Prazan okvir.", { bytes: [] }),
        { stack: [run(two(ON))], heap: deep(), count: [2, 0], bytes: [rowTwo], hl: ["let two = Rc::new(String::from(text));"], say: `Dva traženja memorije: jedno za slova, drugo za brojače i sam ${code("String")}. Na stack-u je samo adresa.` },
        { stack: [run(two(), one(ON))], heap: [...deep(), flat()], count: [3, 0], bytes: [rowTwo, rowOne, rowBlock()], hl: ["let one: Rc<str> = Rc::from(text);"], say: `Jedno traženje. U istom bloku su prvo brojači, pa odmah slova. Dužina je uz adresu, na stack-u.` },
        { stack: [run(two(ON), one())], heap: [...deep(ON, { on: every(n, "active") }), flat()], count: [3, 0], bytes: [rowTwo, rowOne, rowBlock()], hl: ["let equal = two.as_str() == &*one;"], say: `Da bi se uporedila, prvo treba doći do slova. Od ${code("two")} se ide u blok sa ${code("String")}-om, tu se pročita adresa, pa se ide dalje: <b>dva skoka</b>.` },
        { stack: [run(two(), one(ON), equal)], heap: [...deep(), flat({ on: every(n, "active") })], count: [3, 0], bytes: [rowTwo, rowOne, rowBlock(ON)], hl: ["let equal = two.as_str() == &*one;"], say: `Od ${code("one")} se stiže <b>jednim</b>. Slova su ista, pa je odgovor ${code("true")}: poredi se tekst, a ne adresa.` },
        { stack: [], heap: [...deep({ ...FREED, title: "Rc<String>: jakih 0" }, FREED), flat(FREED)], count: [3, 3], bytes: [], answer: "8 16 true", hl: ['format!("{} {} {equal}", size_of_val(&two), size_of_val(&one))'], say: `Na stack-u 8 i 16 bajtova, na heap-u dva bloka i jedan. Oba vlasnika su bila jedina, pa se sve oslobađa.` },
      ];
    },
  };

  const LIST = "let list = [word.clone(), word.clone(), word];", PLACE = "let same_place = list[0].as_ptr() == list[1].as_ptr();";
  const copies = {
    id: "kopije", tab: "3. Tri String-a", name: "Ista reč, tri String-a", file: "copies", title: "Svaka kopija nosi svoja slova", ...mem(300),
    lead: "U spisku se ista reč često ponavlja: naziv grada, oznaka, ime kolone. Ovde se ponavlja tri puta. Koliko puta su u memoriji ista slova?",
    pro: "Svaka kopija je nezavisna i može da se menja", con: "Ista slova se traže i prepisuju za svako ponavljanje",
    article: [
      ["Čemu niz na stack-u", `<p><code>list</code> je običan niz od tri elementa, da slika ne bi imala još jedan nivo. Sa <code>Vec</code>-om je sve isto, samo su i sami <code>String</code>-ovi na heap-u; to je nacrtano na stranici <a href="../vec_of_strings/index.html">Vec of Strings</a>.</p>`],
      ["Zašto poslednji nema clone", `<p><code>word</code> posle ovog reda ne treba, pa se premešta u niz. Kopije su zato dve, a ne tri. Razlika između ta dva je na stranici <a href="../moves/index.html">Move, clone and copy</a>.</p>`],
      ["Kada je ovo u redu", `<p>Uvek kad će se svaki tekst posebno menjati, i kad je ponavljanja malo. <code>String</code> je najjednostavniji oblik i ne traži nikakvo objašnjenje.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, item = (i, to, o) => own(`list[${i}]`, n, n, to, o), word = (o) => own("word", n, n, "w", o), gone = v("word", "", GONE);
      const w = (title = "slova od word", o) => letters("w", title, t, o), l0 = (o) => letters("l0", "slova od list[0]", t, o), l1 = (o) => letters("l1", "slova od list[1]", t, o), three = (o) => [w("slova od list[2]", o), l0(o), l1(o)], items = [item(0, "l0"), item(1, "l1"), item(2, "w")], place = v("same_place", "false", { size: 1 });
      return [
        begin("Prazan okvir."),
        { stack: [run(word(ON))], heap: [w()], count: [1, 0], hl: ["let word = String::from(text);"], say: `Reč i njen vlasnik.` },
        { stack: [run(word(), item(0, "l0", ON))], heap: [w(), l0({ on: every(n, "active") })], count: [2, 0], hl: [LIST], say: `Prvi ${code("clone")}: novo mesto, i slova se prepisuju.` },
        { stack: [run(word(), item(0, "l0"), item(1, "l1", ON))], heap: [w(), l0(), l1({ on: every(n, "active") })], count: [3, 0], hl: [LIST], say: `Drugi ${code("clone")}: opet sve isto, na trećem mestu.` },
        { stack: [run(gone, item(0, "l0"), item(1, "l1"), item(2, "w", ON))], heap: three(), count: [3, 0], hl: [LIST], say: `${code("word")} se premešta u poslednji element. Slova ostaju gde jesu.` },
        { stack: [run(gone, ...items, { ...place, ...BAD })], heap: three(), count: [3, 0], hl: [PLACE], say: `Tekst je isti, a mesto nije. Program ne zna da su to „iste“ reči; to se vidi tek kad se uporede slova.` },
        { stack: [run(gone, ...items, place, v("letters", 3 * n, ON))], heap: three({ on: every(n, "compare") }), count: [3, 0], hl: ["let letters: usize = list.iter().map(|w| w.len()).sum();"], say: `U memoriji je ${code(3 * n)} bajtova slova, a različitih je ${code(n)}.` },
        { stack: [], heap: three(FREED), count: [3, 3], answer: `${3 * n} false`, hl: ['format!("{letters} {same_place}")'], say: `Tri vlasnika, tri oslobađanja.` },
      ];
    },
  };

  const shared = {
    id: "deljeno", tab: "4. Tri Rc<str>", name: "Ista reč, tri Rc<str>", file: "shared", title: "Jedan tekst, tri vlasnika", ...mem(300),
    lead: "Isti program, samo je <code>word</code> sada <code>Rc&lt;str&gt;</code>. Red sa nizom je ostao isti do poslednjeg slova, a <code>clone</code> radi nešto sasvim drugo.",
    pro: "Kopija je dva broja na stack-u i jedan uvećan brojač, ma koliko tekst bio dug", con: "Tekst se više ne menja, a brojači zauzimaju 16 bajtova i kad je vlasnik jedan",
    article: [
      ["Isti zapis, drugi posao", `<p><code>word.clone()</code> ovde ne prepisuje slova. Mnogi zato pišu <code>Rc::clone(&amp;word)</code>, da se to vidi pri čitanju. Rezultat je isti.</p>`],
      ["Koliko se štedi, u bajtovima", `<p>Hiljadu puta reč od pet slova, u <code>Vec</code>-u:</p>
        <table><thead><tr><th>element</th><th>sve iste</th><th>sve različite</th></tr></thead><tbody>
        <tr><td><code>String</code></td><td>29.000</td><td>29.000</td></tr>
        <tr><td><code>Box&lt;str&gt;</code></td><td>21.000</td><td>21.000</td></tr>
        <tr><td><code>Rc&lt;str&gt;</code></td><td><b>16.024</b></td><td>40.000</td></tr></tbody></table>
        <p>Zbir je niz zajedno sa slovima, i brojači kod <code>Rc</code>-a. Poslednja kolona je razlog da se <code>Rc&lt;str&gt;</code> ne uzima napamet: ako se reči ne ponavljaju, brojači su čist gubitak. Brojeve proverava test <code>a_thousand_words</code>. U njih ne ulazi ono što alokator troši za sebe.</p>`],
      ["Neko mora da primeti da je reč ista", `<p>Deljenje ne nastaje samo. Ako se dvaput pozove <code>Rc::from("mapa")</code>, nastaju dva bloka. Zato se već viđene reči čuvaju u skupu:</p>
<pre><code>fn intern(seen: &amp;mut HashSet&lt;Rc&lt;str&gt;&gt;, word: &amp;str) -&gt; Rc&lt;str&gt; {
    if let Some(old) = seen.get(word) {
        return Rc::clone(old);
    }
    let new: Rc&lt;str&gt; = Rc::from(word);
    seen.insert(Rc::clone(&amp;new));
    new
}</code></pre>
        <p>Skup sa ključem <code>Rc&lt;str&gt;</code> sme da se pita običnim <code>&amp;str</code>, pa za već viđenu reč nema nove memorije. Test: <code>interning</code>. Pazi samo na to da je i skup vlasnik: reč ne nestaje dok je u njemu.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, item = (i, o) => fat(`list[${i}]`, n, "r", o), word = (o) => fat("word", n, "r", o), gone = v("word", "", GONE), r = (k, o) => [counted("r", k, t, o)], items = [item(0), item(1), item(2)], place = (o) => v("same_place", "true", { size: 1, ...o });
      return [
        begin("Prazan okvir."),
        { stack: [run(word(ON))], heap: r(1), count: [1, 0], hl: ["let word: Rc<str> = Rc::from(text);"], say: `Slova se prepisuju jednom, ovde, iza brojača.` },
        { stack: [run(word(), item(0, ON))], heap: r(2, ON), count: [1, 0], hl: [LIST], say: `Prvi ${code("clone")}: prepisuju se adresa i dužina, a brojač u bloku postaje 2. Memorija se ne traži.` },
        { stack: [run(word(), item(0), item(1, ON))], heap: r(3, ON), count: [1, 0], hl: [LIST], say: `Drugi ${code("clone")}: brojač je 3.` },
        { stack: [run(gone, item(0), item(1), item(2, ON))], heap: r(3), count: [1, 0], hl: [LIST], say: `${code("word")} se premešta. Vlasnik je drugi, a broj vlasnika isti, pa se brojač ne dira.` },
        { stack: [run(gone, ...items, place(FOUND))], heap: r(3), count: [1, 0], hl: [PLACE], say: `Sada je i mesto isto. Kad su adrese jednake, sigurno je isti i tekst; obrnuto ne mora da važi.` },
        { stack: [run(gone, ...items, place(), v("owners", 3, ON))], heap: r(3, { on: every(n, "found") }), count: [1, 0], hl: ["let owners = Rc::strong_count(&list[0]);"], say: `Tri vlasnika, a slova su u memoriji samo jednom: ${code(n)}, umesto ${code(3 * n)} kao u prethodnom programu.` },
        { stack: [], heap: r(0, FREED), count: [1, 1], answer: "3 true", hl: ['format!("{owners} {same_place}")'], say: `Elementi nestaju redom, i brojač pada 3, 2, 1, 0. Na nuli se blok oslobađa, jednom.` },
      ];
    },
  };

  const converting = {
    id: "prelaz", tab: "5. String u Rc<str>", name: "String u Rc<str>", file: "converting", title: "Predaja vlasništva koja ipak kopira", ...mem(230),
    lead: "<code>Rc::from(s)</code> uzima ceo <code>String</code>, pa bi se reklo da samo preuzme njegova slova. Program pamti gde su slova bila, i posle pogleda gde su sada.",
    pro: "Cena se plaća jednom; svaka sledeća kopija je samo brojač", con: "Nov blok i prepisivanje svih slova, iako je String predat",
    article: [
      ["Zašto ne može na istom mestu", `<p>Brojači stoje <b>ispred</b> slova, u istom bloku. U bloku koji je tražio <code>String</code> slova počinju od prvog bajta, i ispred njih nema ničega. Zato i dokumentacija kaže da se tekst kopira: <code>Allocates a reference-counted string slice and copies v into it</code>.</p>`],
      ["Ni Box<str> ne pomaže", `<p>I iza njega su samo slova, pa <code>Rc::from(b)</code> takođe traži nov blok. Test <code>what_each_conversion_asks_for</code> proverava sve prelaze:</p>
        <table><thead><tr><th>prelaz</th><th>nov blok</th><th>slova se prepisuju</th></tr></thead><tbody>
        <tr><td><code>String</code> → <code>Box&lt;str&gt;</code>, bez viška</td><td>ne</td><td>ne</td></tr>
        <tr><td><code>Box&lt;str&gt;</code> → <code>String</code></td><td>ne</td><td>ne</td></tr>
        <tr><td><code>String</code> → <code>Rc&lt;String&gt;</code></td><td>da, 40 bajtova</td><td>ne</td></tr>
        <tr><td><code>String</code> → <code>Rc&lt;str&gt;</code></td><td>da</td><td><b>da</b></td></tr>
        <tr><td><code>Box&lt;str&gt;</code> → <code>Rc&lt;str&gt;</code></td><td>da</td><td><b>da</b></td></tr></tbody></table>`],
      ["Šta iz ovoga sledi", `<p>Ako imaš <code>&amp;str</code>, pravi <code>Rc&lt;str&gt;</code> direktno iz njega. Zapis <code>Rc::from(text.to_string())</code> traži memoriju dvaput i slova prepisuje dvaput. A ako je tekst dug i već je <code>String</code>, <code>Rc::new(s)</code> ga ne kopira.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, s = (o) => own("s", n, n, "h", o), before = (o) => v("before", "zapamćena adresa", { size: 8, ...o }), h = (o) => letters("h", "slova od s", t, o), r = (o) => fat("r", n, "r", o), gone = v("s", "", GONE);
      const MAKE = "let r: Rc<str> = Rc::from(s);";
      return [
        begin("Prazan okvir."),
        { stack: [run(s(ON))], heap: [h()], count: [1, 0], hl: [FROM], say: `Gotov tekst u ${code("String")}-u.` },
        { stack: [run(s(), before(ON))], heap: [h({ on: { 0: "active" } })], count: [1, 0], hl: ["let before = s.as_ptr();"], say: `Pamti se adresa prvog slova. To je samo broj, a ne pozajmica, pa ${code("s")} i dalje sme da se preda.` },
        { stack: [run(s(), before(), r(ON))], heap: [h(), counted("r", 1, t, { on: every(n, "active") })], count: [2, 0], hl: [MAKE], say: `Traži se nov blok, sa mestom za brojače, i slova se prepisuju iza njih. Na trenutak postoje oba teksta.` },
        { stack: [run(gone, before(), r())], heap: [h(FREED), counted("r", 1, t)], count: [2, 1], hl: [MAKE], say: `Predati ${code("String")} više ne treba, pa se njegovo mesto oslobađa. Vlasništvo je preneto, ali slova nisu.` },
        { stack: [run(gone, before(), r(), v("same_place", "false", { size: 1, ...BAD }))], heap: [h(FREED), counted("r", 1, t, { on: { 0: "compare" } })], count: [2, 1], hl: ["let same_place = r.as_ptr() == before;"], say: `Prvo slovo je sada na drugoj adresi.` },
        { stack: [], heap: [h(FREED), counted("r", 0, t, FREED)], count: [2, 2], answer: `${t} false`, hl: ['format!("{r} {same_place}")'], say: `Dva traženja za jedan tekst. Isplati se tek ako će se ${code("r")} posle deliti.` },
      ];
    },
  };

  const MUT = "let letters = Rc::make_mut(&mut a);";
  const onWrite = {
    id: "make_mut", tab: "6. make_mut", name: "Rc::make_mut", file: "copy_on_write", title: "Kopija tek kad neko menja", ...mem(230),
    lead: "Dva vlasnika dele tekst, a jedan hoće velika slova. <code>Rc::make_mut</code> prvo pogleda brojač: ako je vlasnik jedini, menja na mestu, a ako nije, napravi mu njegovu kopiju.",
    pro: "Drugi vlasnik izmenu ne vidi, a kopija se pravi samo kad mora", con: "Menjaju se samo postojeća slova; dužina ostaje ista",
    article: [
      ["Šta make_mut vraća", `<p><code>&amp;mut str</code>, dakle postojeće bajtove za izmenu. Zato je na raspolaganju ono što dužinu ne menja, kao <code>make_ascii_uppercase</code>. <code>to_uppercase</code> pravi nov tekst, jer veliko slovo nekad ima drugačiji broj bajtova: od <code>ß</code> nastaje <code>SS</code>.</p>`],
      ["Kad je vlasnik jedan", `<p>Bez kopije i bez traženja memorije: slova se menjaju tamo gde su. Oba slučaja su u testu <code>make_mut_copies_only_when_shared</code>.</p>`],
      ["Slabe veze se prekidaju", `<p>Ako je vlasnik jedan, a postoji <code>Weak</code>, <code>make_mut</code> sadržaj preseli u nov blok. Slaba veza posle toga nalazi <code>None</code>, iako tekst i dalje postoji. I to je u istom testu.</p>`],
      ["Kad kopija ne sme da se desi", `<p><code>Rc::get_mut(&amp;mut a)</code> vraća <code>None</code> čim ima još neko. Tako sam odlučuješ šta dalje, umesto da se kopija napravi neprimetno.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, up = t.toUpperCase(), a = (to, o) => fat("a", n, to, o), b = (o) => fat("b", n, "r", o), view = (o) => fat("letters", n, "c", { borrow: true, ...o }), old = (k, o) => counted("r", k, t, o), fresh = (x, o) => counted("c", 1, x, o);
      return [
        begin("Prazan okvir."),
        { stack: [run(a("r", ON))], heap: [old(1)], count: [1, 0], hl: ["let mut a: Rc<str> = Rc::from(text);"], say: `Jedan tekst, jedan vlasnik.` },
        { stack: [run(a("r"), b(ON))], heap: [old(2)], count: [1, 0], hl: ["let b = Rc::clone(&a);"], say: `Drugi vlasnik istog bloka. Od sada izmena na mestu nije dozvoljena: videla bi se i preko ${code("b")}.` },
        { stack: [run(a("c", ON), b(), view(ON))], heap: [old(1), fresh(t, { on: every(n, "active") })], count: [2, 0], hl: [MUT], say: `Brojač je 2, pa ${code("make_mut")} pravi nov blok sa istim slovima i ${code("a")} prebacuje na njega. U starom bloku brojač pada na 1. ${code("letters")} je pogled za izmenu, i to samo na novi.` },
        { stack: [run(a("c"), b(), view())], heap: [old(1), fresh(up, { on: every(n, "active") })], count: [2, 0], hl: ["letters.make_ascii_uppercase();"], say: `Svaki bajt je zamenjen drugim na istom mestu. ${code("b")} i dalje gleda stara slova.` },
        { stack: [], heap: [old(0, FREED), fresh(up, FREED)], count: [2, 2], answer: `${up} ${t}`, hl: ['format!("{a} {b}")'], say: `Dva različita teksta, i zato dva oslobađanja. Da nije bilo ${code("b")}, bilo bi jedno.` },
      ];
    },
  };

  const ERR = "E0599: Rc<str> nema metodu push";
  const wrong = {
    id: "greska", tab: "7. E0599", name: "Dopisivanje na Rc<str>", file: "push_shared", fails: "E0599", title: "Iza slova nema mesta, a dužinu svako čuva za sebe", ...mem(230),
    lead: "Kod <code>Rc&lt;String&gt;</code> se <code>push</code> odbija jer je tekst deljen. Ovde ga nema uopšte: <code>str</code> je tekst čija je dužina konačna.",
    pro: "Tekst za koji svi znaju da se neće promeniti", con: "Za svako dopisivanje nastaje ceo nov tekst",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0599]: no method named \`push\` found for struct \`Rc&lt;str&gt;\` in the current scope</code>. Greška je drugačija od one za <code>Rc&lt;String&gt;</code>, gde metoda postoji, a zabranjena je izmena (E0596); taj program je na stranici <a href="../rc_counts/index.html#greska">Rc, cycles and Weak</a>.</p>`],
      ["Izmena slova je E0596", `<p><code>a.make_ascii_uppercase()</code> metodu nalazi, jer je <code>str</code> ima, ali kroz <code>Rc</code> ne sme da menja: <code>cannot borrow data in an \`Rc\` as mutable</code>. Tu pomaže <code>make_mut</code> iz prethodnog programa.</p>`],
      ["Kako se popravlja", `<ul><li>Nov tekst: <code>a = Rc::from(format!("{a}!"))</code>. <code>b</code> zadržava stari (test <code>a_longer_text_is_a_new_text</code>).</li>
        <li>Prvo dovrši tekst u <code>String</code>-u, pa ga tek onda pretvori. To je uobičajen redosled.</li>
        <li>Ako se tekst menja stalno, a svi treba da vide izmenu: <code>Rc&lt;RefCell&lt;String&gt;&gt;</code>.</li></ul>`],
    ],
    frames({ text: t }) {
      const n = t.length, a = (o, len = n) => fat("a", len, "r", o), b = (o) => fat("b", n, "r", o), r = (k, o) => counted("r", k, t, o), PUSH = "a.push('!');";
      return [
        begin("Prazan okvir."),
        { stack: [run(a(ON))], heap: [r(1)], count: [1, 0], hl: ["let mut a: Rc<str> = Rc::from(text);"], say: `Slova su upisana iza brojača. Dužina ${code(n)} stoji uz adresu, u samoj promenljivoj ${code("a")}.` },
        { stack: [run(a(), b(ON))], heap: [r(2)], count: [1, 0], hl: ["let b = Rc::clone(&a);"], say: `${code("b")} je prepisao i adresu i dužinu. Od sada postoje <b>dva zapisa iste dužine</b>, svaki kod svog vlasnika.` },
        { stack: [run(a(BAD), b())], heap: [r(2)], count: [1, 0], error: ERR, hl: [PUSH], say: `Prevodilac staje: od oblika sa ove stranice ${code("push")} ima samo ${code("String")}, jer on uz slova pamti i koliko mesta je ostalo. Ovde ${code("cap")} ne postoji.` },
        { stack: [run(a({ bad: true, ...BAD }, n + 1), b())], heap: [r(2, BAD)], count: [1, 0], error: ERR, hl: [PUSH], say: `Da se prevede, ${code("a")} bi tvrdio da slova ima ${code(n + 1)}, a mesto za taj znak niko nije tražio.` },
        { stack: [run(a({ bad: true, ...BAD }, n + 1), b(BAD))], heap: [r(2)], count: [1, 0], error: ERR, answer: "ne prevodi se: E0599", hl: ['format!("{a} {b}")'], say: `A ako bi se blok preselio na veće mesto, ${code("b")} bi i dalje imao staru adresu i dužinu ${code(n)}. Vlasnici se međusobno ne poznaju, pa ih nema ko obavestiti.` },
      ];
    },
  };

  LC.start({
    title: "Rc<str>, Box<str> and String", group: "Smart pointers", home: "memory/index.html", strict: true,
    summary: "Isti tekst u četiri oblika: šta je na stack-u, koliko je skokova do slova, šta radi clone, i koliko košta prelaz iz String u Rc<str>.",
    main: { param: "text", arg: ({ text }) => ({ name: "phrase", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst", size: 10 }],
      presets: [{ label: "Četiri slova", values: { text: "mapa" } }, { label: "Jedno slovo", values: { text: "x" } }, { label: "Šest slova", values: { text: "banana" } }],
      parse({ text }) {
        if (!/^[a-z]{1,6}$/.test(text.trim())) throw new Error("Od 1 do 6 malih slova bez kvačica; svako je tada tačno jedan bajt.");
        return { text: text.trim() };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("") }),
      valid: ({ text: t }, answer, { id }) => answer === { kutija: `${t}! ${Math.max(8, 2 * t.length) - t.length - 1} 16`, skok: "8 16 true", kopije: `${3 * t.length} false`, deljeno: "3 true", prelaz: `${t} false`, make_mut: `${t.toUpperCase()} ${t}`, greska: "ne prevodi se: E0599" }[id],
    },
    scenes: [boxedStr, oneHop, copies, shared, converting, onWrite, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Dopisuje li se, i koliko ima vlasnika",
      verdict: () => `<p>Počni od <code>String</code>-a. Ostali oblici imaju smisla tek kad je tekst gotov, a u memoriji ga ima mnogo ili ga drži više vlasnika.</p>
        <table><thead><tr><th>oblik</th><th>na stack-u</th><th>blokova</th><th>skokova do slova</th><th>clone</th><th>dopisivanje</th></tr></thead><tbody>
        <tr><td><code>String</code></td><td>24</td><td>1</td><td>1</td><td>kopira slova</td><td>da</td></tr>
        <tr><td><code>Box&lt;str&gt;</code></td><td>16</td><td>1</td><td>1</td><td>kopira slova</td><td>ne</td></tr>
        <tr><td><code>Rc&lt;String&gt;</code></td><td>8</td><td>2</td><td>2</td><td>uveća brojač</td><td>preko <code>make_mut</code></td></tr>
        <tr><td><code>Rc&lt;str&gt;</code></td><td>16</td><td>1</td><td>1</td><td>uveća brojač</td><td>ne</td></tr></tbody></table>
        <ul><li><b>Tekst se dopisuje</b>: <code>String</code>.</li>
        <li><b>Mnogo gotovih tekstova, svaki sa jednim vlasnikom</b>: <code>Box&lt;str&gt;</code>.</li>
        <li><b>Isti tekst na mnogo mesta</b>: <code>Rc&lt;str&gt;</code>, a između niti <code>Arc&lt;str&gt;</code>.</li>
        <li><b>Samo se gleda</b>: <code>&amp;str</code>, bez ijednog od ovih.</li></ul>`,
      article: [
        ["Kad Rc<str> gubi", `<ul><li><b>Reči se ne ponavljaju.</b> Svaka tada nosi dva brojača koja uvek pišu isto. Za hiljadu različitih reči od pet slova to je 40.000 bajtova, a sa <code>String</code>-om 29.000; tabela je u četvrtom programu.</li>
          <li><b>Tekst se često menja.</b> Svaka promena dužine je nov blok i prepisivanje svega.</li>
          <li><b>Dovoljna je pozajmica.</b> Ako jedan vlasnik sigurno živi duže od svih ostalih, <code>&amp;str</code> ne broji ništa.</li></ul>
          <p>Brzina ovih oblika ovde nije merena. Tabele govore o bajtovima i broju blokova.</p>`],
        ["Arc<str>", `<p>Brojači <code>Rc</code>-a su obični brojevi, pa <code>Rc&lt;str&gt;</code> ne sme u drugu nit (E0277). <code>Arc&lt;str&gt;</code> sme: raspored je isti, 16 bajtova na stack-u i 24 na heap-u za kratku reč, a brojači se menjaju atomski. Oba primera su u <code>lib.rs</code>.</p>`],
        ["Isto važi za nizove", `<p><code>Rc&lt;[T]&gt;</code> je prema <code>Rc&lt;Vec&lt;T&gt;&gt;</code> isto što i <code>Rc&lt;str&gt;</code> prema <code>Rc&lt;String&gt;</code>: jedan blok umesto dva, bez dodavanja elemenata.</p>`],
        ["Povezane stranice", `<ul><li><a href="../rc_counts/index.html"><b>Rc, cycles and Weak</b></a>: kako brojači rade, i kad vrednost nikad ne nestane.</li>
          <li><a href="../string_slices/index.html"><b>String, &amp;str and bytes</b></a>: pogled na tekst, i zašto je š dva bajta.</li>
          <li><a href="../array_vec_slice/index.html"><b>Array, Vec and boxed slice</b></a>: ista priča za nizove.</li>
          <li><a href="../vec_of_strings/index.html"><b>Vec of Strings</b></a>: niz u kome svaka reč ima svoj blok.</li>
          <li><a href="../../rust_patterns/cow/index.html"><b>Cow</b></a>: kad se tekst menja samo ponekad, a vlasnik je jedan.</li><li><a href="../rc_make_mut/index.html"><b>Rc::make_mut and copy on write</b></a>: isto nad nizom, sa <code>get_mut</code> i slabom vezom, korak po korak.</li><li><a href="../small_string/index.html"><b>Small string optimization</b></a>: treći način da kratak tekst košta manje.</li><li><a href="../dynamically_sized/index.html"><b>Dynamically sized types</b></a>: zašto pokazivač na <code>str</code> ima dva dela, ma koji vlasnik ga držao.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/rc/struct.Rc.html#method.make_mut" target="_blank" rel="noopener">Rc::make_mut</a>, <a href="https://doc.rust-lang.org/std/rc/struct.Rc.html#method.get_mut" target="_blank" rel="noopener">Rc::get_mut</a>, <a href="https://doc.rust-lang.org/std/string/struct.String.html#method.into_boxed_str" target="_blank" rel="noopener">String::into_boxed_str</a> i <a href="https://doc.rust-lang.org/error_codes/E0599.html" target="_blank" rel="noopener">E0599</a>.</p>`],
      ],
    },
  });
})();
