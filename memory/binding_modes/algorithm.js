// Pattern binding modes: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true }, GONE = { moved: true }, OVER = { moved: "više ne treba" };
  const START = "pub fn run(text: &str) -> String {", MAKE = "Some((String::from(text), 2));", ARM = "Some((name, count)) =>";
  // Vrednost iza Some je torka od teksta i broja; crta se kao dve promenljive, order.0 i order.1.
  const str = (name, t, o = {}, cap = t.length, to = "h") => (o.moved ? v(name, "", o) : v(name, `ptr, len ${t.length}, cap ${cap}`, { to, ...o }));
  const T = (t, o, cap, to) => str("order.0", t, o, cap, to), C = (n, o) => v("order.1", n, o), look = (name, to, o) => v(name, "adresa", { to: `run.${to}`, borrow: true, ...o });
  const block = (t, o = {}) => ({ id: "h", title: "slova", cells: [...t], ...o });
  const begin = (say) => ({ stack: [run()], heap: [], count: [0, 0], hl: [START], say });
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const debug = (t, n) => `Some(("${t}", ${n}))`;

  const byValue = {
    id: "vrednost", tab: "1. match order", name: "Obrazac nad vrednošću", file: "by_value", title: "Imena uzimaju ono što nađu", ...pic(290),
    lead: "Porudžbina je tekst i broj, upakovani u <code>Some</code>. Obrazac <code>Some((name, count))</code> pravi dve nove promenljive. Pošto se gleda sama vrednost, tekst prelazi u jednu, a broj se prepiše u drugu.",
    pro: "Tekst se dobija u vlasništvo, bez kopije slova", con: "Cela porudžbina posle toga više ne važi",
    article: [
      ["Obrazac je niz dodela", `<p>Kad se oblik poklopi, <code>name</code> i <code>count</code> nastaju kao da piše <code>let name = …; let count = …;</code>. Zato važi isto što i za <code>let b = a</code> na stranici <a href="../moves/index.html">Move, clone and copy</a>: <code>String</code> se premešta, a <code>u32</code> prepisuje.</p>`],
      ["Da li match uvek uzme vrednost", `<p>Ne. Samo <code>match order</code> još ništa ne odnosi; odnosi ga tek ime u grani. Obrazac <code>Some((_, count))</code> uzme samo broj, i <code>order</code> ostaje ceo. Test: <code>copying_only_the_number_keeps_the_whole</code>.</p>`],
      ["Uslov uz granu samo gleda", `<p>U <code>Some((name, _)) if name.len() &gt; 10 =&gt; …</code> tekst odlazi u <code>name</code> tek kad uslov prođe. Dok se uslov računa, do njega se dolazi kao kroz pogled. Da nije tako, posle neuspelog uslova sledeća grana ne bi imala šta da pogleda. Test: <code>a_failed_guard_takes_nothing</code>.</p>`],
      ["Šta posle toga ostaje", `<p>U <code>order</code> je ostao samo broj. Do njega se više ne može jednostavno doći, jer <code>order</code> kao celina ne važi (E0382). Ko pušta ono što je ostalo, i zašto se ništa ne oslobodi dvaput, crta stranica <a href="../partial_moves/index.html">Partial moves</a>.</p>`],
      ["Šta nije nacrtano", `<p>Oznaka po kojoj se zna da je unutra <code>Some</code>, a ne <code>None</code>. Kako se ona smešta, vidi se na stranici <a href="../enum_size/index.html">Option and enum size</a>. Nije nacrtan ni tekst koji pravi <code>format!</code>.</p>`],
    ],
    frames({ text: t }) {
      return [
        begin("Prazan okvir. Isti obrazac će se na ovoj stranici pojaviti više puta, a menjaće se samo ono što stoji iza reči <code>match</code>."),
        { stack: [run(T(t, ON), C(2, ON))], heap: [block(t)], count: [1, 0], hl: [MAKE], say: `${code("order")} je na stack-u: tekst pa broj. Na slici su to ${code("order.0")} i ${code("order.1")}, a slova su na heap-u.` },
        { stack: [run(T(t, GONE), C(2), str("name", t, ON), v("count", 2, ON))], heap: [block(t)], count: [1, 0], hl: ["match order {", ARM], say: `Oblik se poklopio, pa nastaju dve promenljive. Tekst je <b>premešten</b> u ${code("name")}: ista slova, nov vlasnik. Broj je <b>prepisan</b> u ${code("count")}.` },
        { stack: [run(T(t, GONE), C(2), str("name", t, ON), v("count", 2, ON))], heap: [block(t, ON)], count: [1, 0], hl: ['format!("{name} x{count}")'], say: `${code("name")} je običan ${code("String")}, a ${code("count")} običan ${code("u32")}. Nema nijedne strelice ka ${code("order")}.` },
        { stack: [run(T(t, GONE), C(2))], heap: [block(t, FREED)], count: [1, 1], hl: ['format!("{name} x{count}")'], say: `Kraj grane. ${code("name")} važi samo u njoj, pa nestaje ovde i pušta slova. ${code("order")} je i dalje na stack-u, ali bez teksta.` },
        { stack: [], heap: [block(t, FREED)], count: [1, 1], answer: `${t} x2`, hl: [START], say: `Kraj funkcije. Za tekst u ${code("order")} nema posla, jer je odnet, a broj nema šta da oslobodi.` },
      ];
    },
  };

  const SIZE = "name.len() + *count as usize";
  const byShared = {
    id: "deljeno", tab: "2. match &order", name: "Obrazac nad &", file: "by_shared", title: "Isti obrazac, a imena su pogledi", ...pic(330),
    lead: "Dodat je jedan znak, <code>&amp;</code> iza reči <code>match</code>. Obrazac je ostao isti slovo po slovo, a <code>name</code> i <code>count</code> su sada adrese.",
    pro: "Vrednost ostaje cela i posle match-a", con: "I broj postaje pogled, pa mu treba zvezdica",
    article: [
      ["Šta prevodilac dopiše", `<p>Vrednost je pogled, <code>&amp;Option&lt;…&gt;</code>, a obrazac počinje sa <code>Some</code> i pogled ne pominje. Prevodilac tada prođe kroz pogled i zapamti: od sada svako ime vezuj kao pogled. To pamćenje se zove <i>default binding mode</i>. Kreće od <code>move</code>, a prolazak kroz <code>&amp;</code> ga menja u <code>ref</code>.</p><p>Isto to potpuno ispisano: <code>match &amp;order { &amp;Some((ref name, ref count)) =&gt; … }</code>.</p>`],
      ["Zašto i broj postaje pogled", `<p>Pravilo ne gleda tip. Čim je režim <code>ref</code>, svako ime je pogled, i ono za tekst i ono za <code>u32</code>. Zato piše <code>*count as usize</code>. Test <code>one_pattern_three_types</code> ispisuje tip svakog imena za sva tri oblika.</p>`],
      ["Kako do broja bez zvezdice", `<p>Zapis <code>Some((name, &amp;count))</code> izgleda kao rešenje, ali se ne prevodi: <code>expected \`u32\`, found \`&amp;_\`</code>, E0308. Na tom mestu u vrednosti stoji broj, a ne pogled na broj. Rade <code>*count</code> tamo gde se koristi, ili <code>let count = *count;</code> na početku grane. Treći način je potpuno ispisan obrazac iz četvrtog programa.</p>`],
      ["Isto važi svuda gde stoji obrazac", `<p>U <code>if let</code>, <code>let … else</code>, u petlji <code>for (name, count) in &amp;pairs</code> i u parametru zatvorenja: <code>.map(|(name, n)| …)</code> nad <code>iter()</code>. Petlja sa <code>&amp;v</code> je zasebna stranica: <a href="../for_loop/index.html">for loop</a>.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, both = [T(t), C(2)], total = n + 2;
      return [
        begin("Isti početak. Ovog puta je porudžbina potrebna i posle obrasca."),
        { stack: [run(T(t, ON), C(2, ON))], heap: [block(t)], count: [1, 0], hl: [MAKE], say: `Tekst i broj, kao i pre.` },
        { stack: [run(...both, look("name", "order.0", ON), look("count", "order.1", ON))], heap: [block(t)], count: [1, 0], hl: ["match &order {", ARM], say: `Obe nove promenljive su <b>adrese</b>, i vode u ${code("order")} na stack-u. Ništa nije odneto ni prepisano, ni broj.` },
        { stack: [run(...both, look("name", "order.0"), look("count", "order.1"), v("size", total, ON))], heap: [block(t)], count: [1, 0], hl: [SIZE], say: `${code("name.len()")} sam prođe kroz pogled i da ${code(n)}. Za broj se piše zvezdica: ${code("*count")} je ${code(2)}. Zbir je ${code(total)}.` },
        { stack: [run(T(t, ON), C(2, ON), v("name", "", OVER), v("count", "", OVER), v("size", total))], heap: [block(t)], count: [1, 0], hl: ['format!("{size} {order:?}")'], say: `Grana je gotova, a sa njom i pogledi. ${code("order")} je ceo, pa može i da se ispiše. U prvom programu bi ovaj red bio greška E0382.` },
        { stack: [], heap: [block(t, FREED)], count: [1, 1], answer: `${total} ${debug(t, 2)}`, hl: ['format!("{size} {order:?}")'], say: `Slova pušta ${code("order")}, jer je sve vreme bio jedini vlasnik.` },
      ];
    },
  };

  const PUSH = "name.push('!');", INC = "*count += 1;";
  const byMut = {
    id: "izmena", tab: "3. if let &mut", name: "Obrazac nad &mut", file: "by_mut", title: "Dva prava pisanja iz jednog obrasca", ...pic(350),
    lead: "Iza znaka jednakosti stoji <code>&amp;mut order</code>. Oba imena su sada <code>&amp;mut</code>, i oba važe u isto vreme.",
    pro: "Menja se deo vrednosti na mestu, bez vađenja i vraćanja", con: "Dok imena traju, order ne sme ni da se pročita",
    article: [
      ["Zašto dva &mut smeju odjednom", `<p>Tekst i broj su dva različita polja, a obrazac svako polje pomene najviše jednom. Zato prevodilac zna da se <code>name</code> i <code>count</code> ne preklapaju. To je isto praćenje po poljima kao na stranici <a href="../../rust_patterns/split_borrows/index.html">Split borrows</a>. Za elemente niza po indeksu to ne radi; tamo su <a href="../mutable_slices/index.html">Mutable sub-slices</a>.</p>`],
      ["Zvezdica kod broja, a kod teksta ne", `<p><code>name.push('!')</code> je poziv metode, i on sam prođe kroz pogled. Kod <code>+=</code> nema te pomoći. Bez zvezdice bi se povećavala adresa, a prevodilac to odbija: <code>E0368, binary assignment operation \`+=\` cannot be applied to type \`&amp;mut u32\`</code>.</p>`],
      ["Kad se sretnu & i &mut", `<p>Ako se usput prođe i kroz <code>&amp;</code> i kroz <code>&amp;mut</code>, ostaje <code>ref</code>, dakle samo gledanje. Kroz deljeni pogled se ne sme pisati, ma šta bilo iza njega. Test: <code>shared_wins_over_mutable</code>.</p>`],
      ["as_mut", `<p><code>if let Some((name, count)) = order.as_mut()</code> radi isto: <code>as_mut</code> od <code>&amp;mut Option&lt;T&gt;</code> napravi <code>Option&lt;&amp;mut T&gt;</code>. Koristi se kad posle toga ide <code>map</code> ili <code>?</code>, a ne obrazac. Više: <a href="../../concepts/as-mut-i-as-ref.html">as_mut i as_ref</a>.</p>`],
    ],
    frames({ text: t }) {
      const w = `${t}!`, cap = Math.max(8, 2 * t.length), names = (a, b) => [look("name", "order.0", a), look("count", "order.1", b)];
      const heap = (o = {}, f = {}) => [block(t, FREED), { id: "h2", title: "slova, novo mesto", cells: [...w], cap, ...o, ...f }];
      return [
        begin("Ista porudžbina, ali uz <code>let mut</code>, jer će se menjati."),
        { stack: [run(T(t, ON), C(2, ON))], heap: [block(t)], count: [1, 0], hl: [MAKE], say: `Tekst i broj su u ${code("order")}.` },
        { stack: [run(T(t), C(2), ...names(ON, ON))], heap: [block(t)], count: [1, 0], hl: ["= &mut order {"], say: `Slika je ista kao za ${code("&order")}: dve adrese ka dva polja. Razlika je u pravu. Kroz ove adrese sme i da se piše.` },
        { stack: [run(T(w, ON, cap, "h2"), C(2), ...names(ON, {}))], heap: heap({ on: { [t.length]: "active" } }), count: [2, 1], hl: [PUSH], say: `Mesta za još jedno slovo nije bilo, pa su se slova preselila. Nova adresa, dužina i kapacitet upisani su u ${code("order.0")}, tamo kuda ${code("name")} pokazuje.` },
        { stack: [run(T(w, {}, cap, "h2"), C(3, ON), ...names({}, ON))], heap: heap(), count: [2, 1], hl: [INC], say: `Zvezdica vodi do samog broja u ${code("order.1")}. Bio je ${code(2)}, a sada je ${code(3)}.` },
        { stack: [run(T(w, ON, cap, "h2"), C(3, ON), v("name", "", OVER), v("count", "", OVER))], heap: heap(), count: [2, 1], hl: ['format!("{order:?}")'], say: `Posle bloka pogleda nema, i ${code("order")} se opet čita ceo. Obe izmene su u njemu.` },
        { stack: [], heap: heap({}, FREED), count: [2, 2], answer: debug(w, 3), hl: ['format!("{order:?}")'], say: `Kraj funkcije: ${code("order")} pušta slova sa novog mesta. Staro je pušteno još pri selidbi.` },
      ];
    },
  };

  const DEREF = "match *look {", REFS = "Some((ref name, mut count)) => {";
  const written = {
    id: "ispisano", tab: "4. ref i mut", name: "Potpuno ispisan obrazac", file: "written_out", title: "Svako ime kaže svoje", ...pic(360),
    lead: "Kad se do vrednosti dođe zvezdicom, prevodilac ništa ne dopisuje. Tada u istom obrascu jedno ime može da gleda, a drugo da dobije kopiju.",
    pro: "Tekst se samo gleda, a broj je odmah običan broj", con: "Duže je, i ref se lako zaboravi",
    article: [
      ["Šta znači *look", `<p>To je sama porudžbina, a ne njena kopija. Izraz iza <code>match</code> je <b>mesto</b> u memoriji, i dok ga nijedno ime ne odnese, ništa se ne pomera. Zato <code>match *look</code> prolazi i za vrednost koja nije <code>Copy</code>, pod uslovom da svako ime kaže <code>ref</code> ili da mu tip jeste <code>Copy</code>.</p>`],
      ["ref i & nisu isto", `<p><code>ref name</code> u obrascu <b>pravi</b> pogled na ono što tu stoji. <code>&amp;x</code> u obrascu <b>traži</b> da tu već stoji pogled, i prolazi kroz njega. Isti zapis bez zvezdice je zato <code>match look { &amp;Some((ref name, mut count)) =&gt; … }</code>.</p>`],
      ["Zamka: count je kopija", `<p><code>mut count</code> ne znači „smem da menjam broj u porudžbini“, nego „ova nova promenljiva sme da se menja“. Izmena se izgubi na kraju grane. Ako treba da ostane, uzima se treći program.</p>`],
      ["Zašto je izdanje 2024 strože", `<p>U izdanju 2021 sme i <code>match &amp;order { Some((name, mut count)) =&gt; … }</code>. Reč <code>mut</code> tada tiho ukine pogled za to jedno ime, pa <code>count</code> nije <code>&amp;mut u32</code>, nego kopija. Program se prevede, a broj u porudžbini ostane isti.</p><p>U izdanju 2024 to se ne prevodi: <code>binding modifiers may only be written when the default binding mode is \`move\`</code>. Poruka nema broj E0XXX, a predlog u njoj je baš ispisan obrazac. Oba ponašanja proveravaju primeri u dokumentaciji ovog paketa, svaki pod svojim izdanjem.</p>`],
    ],
    frames({ text: t }) {
      const all = (o = {}) => [T(t, o), C(2, o)], L = (o) => look("look", "order.0", o), N = (o) => look("name", "order.0", o);
      return [
        begin("Ista porudžbina, a do nje se dolazi preko pogleda."),
        { stack: [run(...all(ON))], heap: [block(t)], count: [1, 0], hl: [MAKE], say: `Vlasnik je ${code("order")}.` },
        { stack: [run(...all(), L(ON))], heap: [block(t)], count: [1, 0], hl: ["let look = &order;"], say: `${code("look")} je adresa početka porudžbine. Tako bi izgledao i parametar funkcije.` },
        { stack: [run(...all(), L(), N(ON), v("count", 2, ON))], heap: [block(t)], count: [1, 0], hl: [DEREF, REFS], say: `${code("*look")} je sama porudžbina, pa važi ono što piše uz svako ime. ${code("ref name")} je adresa teksta. ${code("count")} je bez reči ${code("ref")}, pa je broj prepisan.` },
        { stack: [run(...all(), L(), N(), v("count", 3, ON))], heap: [block(t)], count: [1, 0], hl: ["count += 1;"], say: `Bez zvezdice, jer je ${code("count")} običan broj. Uporedi sa ${code("order.1")}: tamo i dalje stoji ${code(2)}.` },
        { stack: [run(...all(ON), L(ON), N(ON), v("count", 3))], heap: [block(t)], count: [1, 0], hl: ['format!("{name} x{count}, {look:?}")'], say: `Čitaju se oba pogleda i kopija. Ispis pokazuje razliku: kopija je ${code(3)}, a porudžbina i dalje kaže ${code(2)}.` },
        { stack: [], heap: [block(t, FREED)], count: [1, 1], answer: `${t} x3, ${debug(t, 2)}`, hl: ['format!("{name} x{count}, {look:?}")'], say: `Kopija i pogledi nestaju bez posla, a slova pušta ${code("order")}.` },
      ];
    },
  };

  const E507 = "E0507: tekst se ne može izneti kroz pogled", TAKE = 'Some((name, count)) => format!("{name} x{count}"),';
  const stolen = {
    id: "greska", tab: "5. E0507", name: "Premeštanje kroz pogled", file: "stolen", fails: "E0507", title: "Ista zvezdica, bez reči ref", ...pic(400),
    lead: "Obrazac je isti kao u prvom programu, a vrednost je iza pogleda. Bez reči <code>ref</code> ime <code>name</code> traži vlasništvo, a <code>label</code> ga nema odakle uzeti.",
    pro: "Funkcija koja samo gleda ne može ništa da odnese", con: "Poruka pokazuje na zvezdicu, a uzrok je ime u obrascu",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0507]: cannot move out of \`order.0\` as enum variant \`Some\` which is behind a shared reference</code>. Crta je ispod <code>*order</code>, a ispod imena <code>name</code> piše <code>data moved here</code> i <code>move occurs because \`name\` has type \`String\`, which does not implement the \`Copy\` trait</code>. Broj se ne pominje, jer njemu kopija ne smeta.</p>`],
      ["Kako se popravlja", `<ul><li>Skini zvezdicu: <code>match order</code>. To je i predlog prevodioca (<code>consider removing the dereference here</code>). Oba imena postaju pogledi, kao u drugom programu.</li>
        <li>Dodaj reč: <code>Some((ref name, count))</code>, kao u četvrtom.</li>
        <li>Ako tekst zaista treba da ode, promeni parametar u <code>order: Option&lt;(String, u32)&gt;</code>, pa pozivalac odlučuje da li ga daje.</li>
        <li>Iza <code>&amp;mut</code> može i <code>order.take()</code>: izađe cela vrednost, a na mestu ostane <code>None</code>. Vidi <a href="../take_replace_swap/index.html">Take, replace and swap</a>.</li></ul>`],
      ["Kad se ista greška vidi bez zvezdice", `<p>Kod <code>&amp;Some((name, count))</code> u obrascu. Znak <code>&amp;</code> prođe kroz pogled isto kao zvezdica, pa imena opet traže vlasništvo. Česta varijanta je <code>.map(|&amp;(name, n)| …)</code> nad parovima u kojima je tekst <code>String</code>.</p>`],
    ],
    frames({ text: t }) {
      const all = (o = {}) => [T(t, o), C(2, o)], label = (o, ...vars) => ({ name: "label", vars: [look("order", "order.0", o), ...vars] });
      return [
        begin("Porudžbina pripada funkciji <code>run</code>, a natpis pravi druga funkcija."),
        { stack: [run(...all(ON))], heap: [block(t)], count: [1, 0], hl: ["let order = Some((String::from(text), 2));"], say: `Vlasnik slova je ${code("order")} u okviru ${code("run")}.` },
        { stack: [run(...all()), label(ON)], heap: [block(t)], count: [1, 0], hl: ["label(&order)"], say: `${code("label")} dobija samo adresu. Obećanje u potpisu glasi: pogledaću i vratiću nedirnuto.` },
        { stack: [run(T(t, BAD), C(2)), label(BAD)], heap: [block(t)], count: [1, 0], error: E507, hl: ["match *order {", TAKE], say: `Zvezdica stiže do same porudžbine, a ${code("name")} bez reči ${code("ref")} hoće tekst za sebe. Prevodilac staje ovde.` },
        { stack: [run(T(t, { bad: true, ...BAD }), C(2)), label({}, str("name", t, ON), v("count", 2, ON))], heap: [block(t)], count: [1, 0], error: E507, hl: [TAKE], say: `Da se prevede, ista slova bi imala dva vlasnika. ${code("run")} pri tome ne zna da mu je tekst odnet, jer se to iz poziva ne vidi.` },
        { stack: [run(T(t, { bad: true, ...BAD }), C(2))], heap: [block(t, FREED)], count: [1, 1], error: E507, hl: ["{order:?}"], say: `Na kraju grane bi ${code("name")} pustio slova. Zatim ${code("run")} ispisuje porudžbinu, i čita mesto koje više nije njeno.` },
        { stack: [], heap: [block(t, { freed: "oslobođeno dvaput", ...BAD })], count: [1, 2], error: E507, answer: "ne prevodi se: E0507", hl: ["{order:?}"], say: `A na kraju funkcije ${code("order")} bi ista slova oslobodio još jednom.` },
      ];
    },
  };

  LC.start({
    title: "Pattern binding modes", group: "Borrowing", home: "memory/index.html", strict: true,
    summary: "Isti obrazac Some((name, count)) nad vrednošću, nad & i nad &mut: kad ime preuzme tekst, kad ga samo gleda, i kad je broj kopija.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "šta je poručeno", size: 10 }],
      presets: [{ label: "Pet slova", values: { text: "hvala" } }, { label: "Jedno slovo", values: { text: "a" } }, { label: "Osam slova", values: { text: "lubenica" } }],
      parse({ text }) {
        if (!/^[a-zA-Z]{1,8}$/.test(text.trim())) throw new Error("Od 1 do 8 slova bez kvačica; svako je tada tačno jedan bajt.");
        return { text: text.trim() };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("") }),
      valid: ({ text: t }, answer, { id }) => answer === { vrednost: `${t} x2`, deljeno: `${t.length + 2} Some(("${t}", 2))`, izmena: `Some(("${t}!", 3))`, ispisano: `${t} x3, Some(("${t}", 2))`, greska: "ne prevodi se: E0507" }[id],
    },
    scenes: [byValue, byShared, byMut, written, stolen],
    compare: {
      tab: "Pravila", verdictTitle: "Odlučuje ono iza match, a ne obrazac",
      verdict: () => `<p>Za obrazac <code>Some((name, count))</code>, gde je unutra <code>(String, u32)</code>:</p>
        <table><thead><tr><th>iza <code>match</code></th><th><code>name</code></th><th><code>count</code></th><th><code>order</code> posle toga</th></tr></thead><tbody>
        <tr><td><code>order</code></td><td><code>String</code>, premešten</td><td><code>u32</code>, kopija</td><td>ne važi kao celina</td></tr>
        <tr><td><code>&amp;order</code></td><td><code>&amp;String</code></td><td><code>&amp;u32</code></td><td>važi, nepromenjen</td></tr>
        <tr><td><code>&amp;mut order</code></td><td><code>&amp;mut String</code></td><td><code>&amp;mut u32</code></td><td>važi, možda izmenjen</td></tr>
        <tr><td><code>*look</code></td><td>E0507, osim uz <code>ref</code></td><td><code>u32</code>, kopija</td><td>važi, nepromenjen</td></tr></tbody></table>
        <ul><li><b>Počni od <code>&amp;order</code></b>, i skini znak samo ako tekst zaista treba da ode.</li>
        <li><b>Zvezdica uz broj</b> je cena toga što su sva imena pogledi.</li>
        <li><b><code>ref</code></b> treba samo kad u istom obrascu jedno ime gleda, a drugo uzima ili kopira.</li></ul>`,
      article: [
        ["Šta se menja sa izdanjem 2024", `<p>Dok je obrazac prošao kroz pogled koji nije napisan, izdanje 2024 ne dozvoljava <code>mut</code>, <code>ref</code> ni <code>&amp;</code> unutar njega. Provereno prevođenjem istog programa u oba izdanja:</p>
          <table><thead><tr><th>red</th><th>2021</th><th>2024</th></tr></thead><tbody>
          <tr><td><code>Some((name, mut count)) = &amp;order</code></td><td>prolazi, <code>count</code> je kopija</td><td>greška</td></tr>
          <tr><td><code>Some((ref name, _)) = &amp;order</code></td><td>prolazi, <code>ref</code> je suvišan</td><td>greška</td></tr>
          <tr><td><code>Some(&amp;count) = &amp;Some(&amp;two)</code></td><td>prolazi, <code>count</code> je broj</td><td>greška</td></tr>
          <tr><td><code>&amp;Some((ref name, mut count)) = &amp;order</code></td><td>prolazi</td><td>prolazi</td></tr></tbody></table>
          <p>Postojeći kod prebacuje <code>cargo fix --edition</code>, i to u potpuno ispisan oblik, koji važi u oba.</p>`],
        ["Kako pročitati tuđi obrazac", `<p>Kreni spolja ka unutra. Ako naiđeš na pogled, a obrazac ga ne pominje, sva imena dalje su pogledi. Ako u obrascu piše <code>&amp;</code>, pogled je „potrošen“ i imena opet uzimaju vrednost. Kad nisi siguran, namerno pogrešan red <code>let () = name;</code> u grani natera prevodioca da ispiše tip.</p>`],
        ["Povezane stranice", `<ul><li><a href="../partial_moves/index.html"><b>Partial moves</b></a>: šta ostaje kad obrazac odnese samo jedno polje, i <code>ref</code> u <code>let</code>.</li>
          <li><a href="../for_loop/index.html"><b>for loop</b></a>: isti izbor između vrednosti, <code>&amp;</code> i <code>&amp;mut</code>, za ceo niz.</li>
          <li><a href="../reborrowing/index.html"><b>Reborrowing</b></a>: kraće pozajmice polja kroz <code>&amp;mut</code>.</li>
          <li><a href="../../concepts/match.html"><b>match</b></a> i <a href="../../concepts/if-let.html"><b>if let</b></a>: kao delovi jezika, sa zadacima.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/reference/patterns.html#binding-modes" target="_blank" rel="noopener">Binding modes</a>, <a href="https://doc.rust-lang.org/edition-guide/rust-2024/match-ergonomics.html" target="_blank" rel="noopener">Match ergonomics reservations</a> i <a href="https://doc.rust-lang.org/error_codes/E0507.html" target="_blank" rel="noopener">E0507</a>.</p>`],
      ],
    },
  });
})();
