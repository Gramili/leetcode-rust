// Generics and monomorphization: memorija i bajtovi, red po red. Crteže prave LC.memory i LC.byteRows iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const call = (name, ...vars) => ({ name, vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  // Crtež memorije i ispod njega traka bajtova; visina zavisi od broja redova u traci.
  const pic = (top, rows) => ({ height: top + 34 + rows * 52, draw: (f) => [...LC.memory(f, top), ...LC.byteRows(f.bytes, top)] });
  const START = "pub fn run(n: u64) -> u64 {";
  const row = (name, ...fields) => ({ name, fields }), tag = (t, size, o = {}) => ({ t: String(t), size, ...o });

  const versions = {
    id: "verzije", tab: "1. Dve verzije", name: "Jedna funkcija, dva okvira", file: "versions", title: "Jedan zapis, dve funkcije u programu", ...pic(270, 1),
    lead: "Koliko mesta na stack-u treba za <code>[x, x]</code>? Iz samog zapisa se to ne vidi, jer <code>T</code> može da bude bilo šta. Zato prevodilac za svaki tip pravi posebnu funkciju, sa posebnim okvirom.",
    pro: "Svaka verzija unapred zna sve veličine, kao da je napisana rukom", con: "U programu je onoliko funkcija koliko i tipova",
    article: [
      ["Kako se to zove", `<p>Monomorfizacija: od jednog zapisa sa <code>T</code> nastaju zapisi bez njega. Za ovaj program kao da je napisano <code>fn pair_size_u8(x: u8)</code> i <code>fn pair_size_u64(x: u64)</code>. Dok program radi, <code>T</code> više ne postoji.</p>`],
      ["Šta prevodilac zaista napravi", `<p>U prevedenom fajlu, bez optimizacije, stoje dva imena: <code>pair_size::&lt;u8&gt;</code> i <code>pair_size::&lt;u64&gt;</code>. Prva na početku zauzme 8 bajtova stack-a, a druga 24. U oba okvira ima i popune, zbog poravnanja. Test <code>one_function_two_versions_two_frames</code> pusti <code>rustc</code> i to pročita iz njegovog izlaza.</p>
        <p>Isto može i ručno: <code>rustc -C symbol-mangling-version=v0 --emit obj</code>, pa <code>nm -C</code> nad dobijenim fajlom.</p>`],
      ["Broji se tip, a ne poziv", `<p>Sto poziva sa <code>u64</code> deli jednu verziju. Generička funkcija koju niko ne pozove nema nijednu, pa je u prevedenom fajlu ni nema. Oba proverava test <code>versions_follow_types_and_equal_ones_can_merge</code>.</p>`],
      ["Šta optimizacija promeni", `<p>Male verzije se najčešće ugrade na mesto poziva, pa im se ni okvir više ne vidi. Dve verzije sa istim mašinskim kodom, na primer za <code>u64</code> i <code>i64</code>, prevodilac sme da spoji u jednu. To su uštede posle pravljenja verzija; pravila jezika ostaju ista.</p>`],
    ],
    frames({ n }) {
      const S = "pub fn run(n: u64) -> usize {", a = v("a", 2), row8 = row("[u8; 2]", tag(n, 1, ON), tag(n, 1, ON)), row64 = row("[u64; 2]", tag(n, 8, ON), tag(n, 8, ON));
      const small = (...more) => call("pair_size::<u8>", v("x", n), ...more), large = (...more) => call("pair_size::<u64>", v("x", n), ...more);
      return [
        { stack: [run()], heap: [], count: [0, 0], bytes: [], hl: [S], say: `Prazan okvir. U zapisu postoji jedna funkcija ${code("pair_size")}, a u prevedenom programu dve.` },
        { stack: [run(), call("pair_size::<u8>", v("x", n, ON))], heap: [], count: [0, 0], bytes: [], hl: ["let a = pair_size(n as u8);"], say: `Argument je ${code("u8")}, pa je ${code("T")} ovde ${code("u8")}. Poziva se verzija napravljena baš za taj tip.` },
        { stack: [run(), small(v("pair", `[${n}, ${n}]`, { size: 8, ...ON }))], heap: [], count: [0, 0], bytes: [row8], hl: ["let pair = [x, x];"], say: `U ovoj verziji je ${code("pair")} niz od dva ${code("u8")}: dva bajta. Toliko je mesta za njega i ostavljeno u okviru.` },
        { stack: [run({ ...a, ...ON })], heap: [], count: [0, 0], bytes: [], hl: ["size_of_val(&pair)"], say: `Rezultat je ${code(2)}. Broj nije računat dok program radi: u ovoj verziji je veličina poznata unapred.` },
        { stack: [run(a), call("pair_size::<u64>", v("x", n, ON))], heap: [], count: [0, 0], bytes: [], hl: ["let b = pair_size(n);"], say: `Drugi poziv, sa ${code("u64")}. Ime u zapisu je isto, ali se ide u drugu funkciju. Ništa se pri tome ne bira: adresa je upisana pri prevođenju.` },
        { stack: [run(a), large(v("pair", `[${n}, ${n}]`, { size: 16, ...ON }))], heap: [], count: [0, 0], bytes: [row64], hl: ["let pair = [x, x];"], say: `Isti red, a sada 16 bajtova. Jedan okvir ne može da odgovara i ovome i prethodnom, i zato su verzije dve.` },
        { stack: [run(a, v("b", 16, ON))], heap: [], count: [0, 0], bytes: [], hl: ["size_of_val(&pair)"], say: `Ova verzija uvek vraća ${code(16)}.` },
        { stack: [], heap: [], count: [0, 0], bytes: [], answer: "18", hl: ["a + b"], say: `2 + 16 = 18, za bilo koje ${code("n")}: rezultat zavisi od tipova, a ne od vrednosti.` },
      ];
    },
  };

  const tagged = {
    id: "raspored", tab: "2. Tagged<T>", name: "Struktura sa T", file: "tagged", title: "Isto polje, dva mesta", ...pic(290, 2),
    lead: "I <code>Tagged&lt;T&gt;</code> je samo kalup. <code>Tagged&lt;u8&gt;</code> i <code>Tagged&lt;u64&gt;</code> su dva tipa, različite veličine, i polje <code>value</code> im nije na istom mestu.",
    pro: "Svaki tip dobije raspored po svojoj meri, bez pokazivača", con: "Dva oblika nisu isti tip, pa ne mogu u isti niz",
    article: [
      ["Zašto jedna verzija funkcije nije dovoljna", `<p><code>t.value</code> znači „pročitaj sa mesta gde je <code>value</code>“. Za <code>u8</code> je to jedan bajt na mestu 1, a za <code>u64</code> osam bajtova od mesta 8. U prevedenom programu to su dve različite naredbe: <code>movb 1(%rdi)</code> i <code>movq 8(%rdi)</code>. Test <code>the_same_field_is_read_from_two_places</code> traži baš njih u izlazu prevodioca.</p>`],
      ["Odakle sedam praznih bajtova", `<p>Broj od osam bajtova mora na mesto deljivo sa 8. Kako se to računa, i zašto <code>repr(C)</code> zadržava redosled, piše na stranici <a href="../struct_layout/index.html">Struct layout and padding</a>. Ovde je <code>repr(C)</code> samo da bi mesta bila propisana; bez njega prevodilac za svaki <code>T</code> sam bira redosled.</p>`],
      ["Option je isto to", `<p><code>Option&lt;u8&gt;</code> ima 2 bajta, a <code>Option&lt;u64&gt;</code> 16, iz istog razloga. Kod nekih tipova oznaka ne zauzima ništa; vidi <a href="../enum_size/index.html">Option and enum size</a>.</p>`],
    ],
    frames({ n }) {
      const small = (o = {}) => v("small", `on, value: ${n}`, { size: 8, ...o }), large = (o = {}) => v("large", `on, value: ${n}`, { size: 16, ...o });
      const r8 = (o = {}) => row("Tagged<u8>", tag(1, 1), tag(n, 1, o)), r64 = (o = {}) => row("Tagged<u64>", tag(1, 1), { pad: 7 }, tag(`value: ${n}`, 8, o));
      const look = (type, to) => call(`value_of::<${type}>`, v("t", "adresa", { to, borrow: true, ...ON }));
      return [
        { stack: [run()], heap: [], count: [0, 0], bytes: [], hl: [START], say: "Prazan okvir." },
        { stack: [run(small(ON))], heap: [], count: [0, 0], bytes: [r8()], hl: ["value: n as u8,"], say: `${code("T")} je ${code("u8")}. Oba polja imaju po jedan bajt i stoje jedno do drugog: ukupno 2.` },
        { stack: [run(small(), large(ON))], heap: [], count: [0, 0], bytes: [r8(), r64()], hl: ["value: n };"], say: `${code("T")} je ${code("u64")}. Polje ${code("value")} sada mora na mesto deljivo sa 8, pa se sedam bajtova preskače. Ukupno 16, od istog zapisa.` },
        { stack: [run(small(), large()), look("u8", "run.small")], heap: [], count: [0, 0], bytes: [r8(ON), r64()], hl: ["t.value"], say: `Verzija za ${code("u8")} čita jedan bajt, sa mesta 1. To mesto je upisano u samu naredbu.` },
        { stack: [run(small(), large()), look("u64", "run.large")], heap: [], count: [0, 0], bytes: [r8(), r64(ON)], hl: ["t.value"], say: `Verzija za ${code("u64")} čita osam bajtova, od mesta 8. Da je ovde pozvana ona prva, pročitala bi prazan bajt.` },
        { stack: [run(small(), large(), v("sum", 2 * n, ON))], heap: [], count: [0, 0], bytes: [r8(), r64()], hl: ["let sum = "], say: `Zbir dve pročitane vrednosti: ${n} + ${n} = ${2 * n}.` },
        { stack: [], heap: [], count: [0, 0], bytes: [], answer: String(2 * n + 18), hl: ["sum + (size_of_val"], say: `Na zbir se dodaju i obe veličine: ${2 * n} + 2 + 16 = ${2 * n + 18}.` },
      ];
    },
  };

  const headers = {
    id: "zaglavlje", tab: "3. Vec<T>", name: "Isto zaglavlje, drugi blok", file: "headers", title: "Vec je 24 bajta za svako T", ...pic(270, 3),
    lead: "<code>Tagged&lt;T&gt;</code> drži <code>T</code> u sebi, pa raste sa njim. <code>Vec&lt;T&gt;</code> drži samo adresu, kapacitet i dužinu. Ti brojevi su isti za svako <code>T</code>, a razlika je na heap-u.",
    pro: "Vec se premešta jednako jeftino, ma koliki bio element", con: "Iz zaglavlja se ne vidi kolika je vrednost; to zna samo kod",
    article: [
      ["Ko onda zna veličinu elementa", `<p>Prevedena verzija. U <code>last_at::&lt;u8&gt;</code> piše „puta 1“, a u <code>last_at::&lt;u64&gt;</code> „puta 8“. Isto važi za <code>v[i]</code>: adresa elementa je početak bloka plus <code>i</code> puta veličina, a veličina dolazi iz tipa.</p>
        <p>Zato dva zaglavlja sa istim bajtovima nisu zamenljiva. Kad bi se blok sa <code>u8</code> čitao kao <code>Vec&lt;u64&gt;</code>, drugi element bi se tražio osam bajtova dalje, a ne jedan.</p>`],
      ["Šta je obećano", `<p>Dokumentacija obećava da je <code>Vec</code> uvek trojka: adresa, kapacitet i dužina. Redosled te tri ne obećava. Onaj na slici je izmeren testom <code>header_order_chosen_by_this_compiler</code>, sa prevodiocem na ovom računaru. Da su veličine iste i za element od 800 bajtova, proverava <code>the_vec_header_does_not_depend_on_t</code>.</p>`],
      ["Kako std štedi na verzijama", `<p>Deo koji traži memoriju ne mora da zna <code>T</code>, dovoljna mu je veličina kao običan broj. Zato je u standardnoj biblioteci izdvojen u <code>RawVecInner</code>, koji nije generički po <code>T</code>, i u prevedenom programu ima jednu verziju za oba niza. Funkcija <code>from_elem</code>, koja pravi elemente za <code>vec![7; n]</code>, ima dve. To proverava test <code>vec_shares_the_part_without_t</code>.</p>`],
      ["Isto važi i za Box", `<p><code>Box&lt;u8&gt;</code> i <code>Box&lt;[u64; 100]&gt;</code> su po 8 bajtova. Pokazivač na tip poznate veličine je jedna adresa, bez obzira na to šta je iza njega.</p>`],
    ],
    frames({ n }) {
      const vec = (name, to, o = {}) => v(name, `ptr, len ${n}, cap ${n}`, { to, ...o }), small = (o) => vec("small", "h1", o), large = (o) => vec("large", "h2", o), a = v("a", n - 1), b = v("b", 8 * (n - 1));
      const block = (id, size, o = {}) => ({ id, title: `${n} × ${size === 1 ? "1 bajt" : "8 bajtova"} = ${n * size}`, cells: Array(n).fill("7"), ...o }), h1 = (o) => block("h1", 1, o), h2 = (o) => block("h2", 8, o), last = { on: { [n - 1]: "active" } };
      const head = (t, o = {}) => row(`Vec<${t}>`, tag(`cap ${n}`, 8, o), tag("ptr", 8, o), tag(`len ${n}`, 8, o)), H8 = head("u8"), H64 = head("u64");
      const look = (type, to) => call(`last_at::<${type}>`, v("v", `ptr, len ${n}`, { to, borrow: true, ...ON }));
      return [
        { stack: [run()], heap: [], count: [0, 0], bytes: [], hl: ["pub fn run(n: usize) -> usize {"], say: "Prazan okvir." },
        { stack: [run(small(ON))], heap: [h1()], count: [1, 0], bytes: [head("u8", ON)], hl: ["let small = vec![7u8; n];"], say: `Elemenata ima ${code(n)}, po jedan bajt. Na stack-u je zaglavlje od 24 bajta, a na heap-u blok od ${code(n)}.` },
        { stack: [run(small(), large(ON))], heap: [h1(), h2()], count: [2, 0], bytes: [H8, head("u64", ON)], hl: ["let large = vec![7u64; n];"], say: `Isti broj elemenata, po osam bajtova. Zaglavlje je opet 24 bajta, a blok ima ${code(8 * n)}. O veličini elementa u zaglavlju ne piše ništa.` },
        { stack: [run(small(), large()), look("u8", "h1")], heap: [h1(last), h2()], count: [2, 0], bytes: [H8, H64, row("element u8", tag(7, 1, ON))], hl: ["(v.len() - 1) * size_of::<T>()"], say: `Gde počinje poslednji element? U ovoj verziji je ${code("size_of::<T>()")} broj 1, pa je ${n - 1} · 1 = ${n - 1}.` },
        { stack: [run(small(), large(), { ...a, ...ON })], heap: [h1(), h2()], count: [2, 0], bytes: [H8, H64], hl: ["let a = last_at(&small);"], say: `Od početka bloka do poslednjeg elementa: ${code(n - 1)}.` },
        { stack: [run(small(), large(), a), look("u64", "h2")], heap: [h1(), h2(last)], count: [2, 0], bytes: [H8, H64, row("element u64", tag(7, 8, ON))], hl: ["(v.len() - 1) * size_of::<T>()"], say: `Funkcija dobija istu vrstu podatka, adresu i dužinu ${code(n)}. Razlika je u verziji: ovde je ugrađeno 8, pa je ${n - 1} · 8 = ${8 * (n - 1)}.` },
        { stack: [run(small(), large(), a, { ...b, ...ON })], heap: [h1(), h2()], count: [2, 0], bytes: [H8, H64], hl: ["let b = last_at(&large);"], say: `Od početka bloka do poslednjeg elementa: ${code(8 * (n - 1))}.` },
        { stack: [], heap: [h1(FREED), h2(FREED)], count: [2, 2], bytes: [], answer: String(9 * (n - 1)), hl: ["a + b"], say: `Zbir je ${code(9 * (n - 1))}. Oba bloka se oslobađaju, svaki preko svoje verzije koda, koja zna koliko bajtova da vrati.` },
      ];
    },
  };

  const VT8 = (o = {}) => ({ id: "vt8", static: true, title: "tabela metoda za u8", text: "veličina 1, cost za u8", ...o }), VT64 = (o = {}) => ({ id: "vt64", static: true, title: "tabela metoda za u64", text: "veličina 8, cost za u64", ...o });
  const calls = {
    id: "poziv", tab: "4. Poziv i dyn", name: "Običan poziv ili tabela", file: "calls", title: "Dve verzije, ili jedna sa tabelom", height: 300,
    lead: "Isti posao na dva načina. <code>direct&lt;T&gt;</code> ima posebnu verziju za svaki tip. <code>through</code> ima samo jednu, pa tip mora da stigne uz podatak.",
    pro: "Kod generičke funkcije nema tabele ni drugog dela pokazivača", con: "Tip mora da bude poznat pri prevođenju, i svaki dodaje još jednu verziju",
    article: [
      ["Poziv u prevedenom programu", `<p>Unutar <code>direct::&lt;u8&gt;</code> stoji poziv funkcije po imenu, <code>cost</code> za <code>u8</code>. Unutar <code>through</code> stoji <code>callq *24(%rsi)</code>: uzmi adresu iz tabele, sa mesta 24, pa skoči tamo. Obe tvrdnje proverava test <code>a_direct_call_and_a_call_through_the_table</code>, na izlazu bez optimizacije.</p>`],
      ["Šta običan poziv omogućava", `<p>Kad je poznato koja se funkcija zove, njeno telo može da se ugradi na mesto poziva. Sa optimizacijom od <code>direct</code> ovde ne ostane ništa; to proverava test <code>small_versions_are_inlined</code>.. Koliko je koji poziv brz, ovde nije mereno.</p>`],
      ["Ista reč, impl", `<p><code>fn direct(item: &amp;impl Cost)</code> je kraći zapis za istu generičku funkciju, i ima isto toliko verzija.</p>`],
      ["Šta je u tabeli", `<p>Građa pokazivača od dva dela je na stranici <a href="../trait_objects/index.html">Box&lt;dyn Trait&gt;</a>, a kada izabrati <code>enum</code>, <code>dyn</code> ili generički kod na stranici <a href="../../rust_patterns/dispatch/index.html">Enum, dyn and generics</a>.</p>`],
    ],
    frames({ n }) {
      const S = v("small", n), L = v("large", n), a = v("a", 11 * n), T = [VT8(), VT64()];
      const thin = (type, to) => call(`direct::<${type}>`, v("item", "adresa", { to, borrow: true, ...ON })), fat = (to, vt) => call("through", v("any", "adresa, metode", { to, vt, size: 16, borrow: true, ...ON }));
      return [
        { stack: [run()], heap: T, count: [0, 0], hl: [START], say: `Prazan okvir. Tabele postoje samo zbog funkcije ${code("through")}; za ${code("direct")} nisu potrebne.` },
        { stack: [run({ ...S, ...ON }, { ...L, ...ON })], heap: T, count: [0, 0], hl: ["let small = n as u8;", "let large = n;"], say: `Ista vrednost u dva tipa: ${code("u8")} i ${code("u64")}. Oba imaju metodu ${code("cost")}, svaki svoju.` },
        { stack: [run(S, L), thin("u8", "run.small")], heap: T, count: [0, 0], hl: ["item.cost()"], say: `Verzija za ${code("u8")}. Dobija samo adresu, 8 bajtova. Koju metodu zove, upisano je u njoj: rezultat je ${n}.` },
        { stack: [run(S, L), thin("u64", "run.large")], heap: T, count: [0, 0], hl: ["item.cost()"], say: `Druga verzija, sa pozivom druge metode: ${n} · 10 = ${10 * n}. Tabele niko nije pogledao.` },
        { stack: [run(S, L, { ...a, ...ON })], heap: T, count: [0, 0], hl: ["let a = direct(&small) + direct(&large);"], say: `${n} + ${10 * n} = ${11 * n}.` },
        { stack: [run(S, L, a), fat("run.small", "vt8")], heap: [VT8(ON), VT64()], count: [0, 0], hl: ["any.cost()"], say: `${code("through")} nije generička i postoji jednom. Zato dobija 16 bajtova: gde je podatak, i gde piše šta sa njim da radi.` },
        { stack: [run(S, L, a), fat("run.large", "vt64")], heap: [VT8(), VT64(ON)], count: [0, 0], hl: ["any.cost()"], say: `Ista funkcija, isti red, druga tabela. Izbor koji je kod ${code("direct")} pao pri prevođenju, ovde pada dok program radi.` },
        { stack: [run(S, L, a, v("b", 11 * n, ON))], heap: T, count: [0, 0], hl: ["let b = through(&small) + through(&large);"], say: `Rezultat je isti, ${code(11 * n)}.` },
        { stack: [], heap: T, count: [0, 0], answer: String(22 * n), hl: ["a + b"], say: `Dva puta ${11 * n} je ${code(22 * n)}. Plaćeno je različito: tamo dve verzije u programu, ovde širi pokazivač i čitanje tabele.` },
      ];
    },
    draw: (f) => LC.memory(f, 300),
  };

  const ERR1 = "E0308: T je već u64, a stigao je u8";
  const oneType = {
    id: "jedan_tip", tab: "5. E0308", name: "Dva tipa za jedno T", file: "one_type", fails: "E0308", title: "Za koju verziju je ovaj poziv?", ...pic(290, 3),
    lead: "Generička funkcija prima razne tipove, ali ne razne u istom pozivu. Oba parametra su <code>T</code>, a jedna verzija ima samo jedno <code>T</code>.",
    pro: "Greška je na mestu poziva, gde se i popravlja", con: "Brojevi se ne proširuju sami, ni kad bi to bilo bezopasno",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0308]: mismatched types</code>, pa <code>expected \`u64\`, found \`u8\`</code>. Uz funkciju dodaje <code>\`b\` needs to match the \`u64\` type of this parameter</code>: prvi argument je odredio <code>T</code>.</p>`],
      ["Kako se popravlja", `<ul><li>Dovedi vrednosti na isti tip: <code>bigger(n, limit.into())</code>. To predlaže i sam prevodilac, a <code>into</code> iz <code>u8</code> u <code>u64</code> ne može da izgubi podatak.</li>
        <li>Ako tipovi zaista smeju da budu različiti, uvedi dva imena: <code>fn f&lt;A, B&gt;(a: A, b: B)</code>. Tada verzija nastaje za svaki par koji se koristi. Za poređenje to nije dovoljno, jer i samo <code>&gt;</code> mora da zna da uporedi ta dva tipa.</li></ul>`],
      ["Ista greška u nizu", `<p><code>[n, limit]</code> daje isto E0308. Element niza je jedan tip, a time i jedna veličina.</p>`],
    ],
    frames({ n }) {
      const limit = v("limit", 5), A = row("a: u64", tag(n, 8)), B = (o = {}) => row("b: u64", tag("traži 8 bajtova", 8, o)), L = (o = {}) => row("limit: u8", tag(5, 1, o)), HL = "bigger(n, limit)";
      const fn = (b) => call("bigger::<u64>", v("a", n), ...(b ? [b] : []));
      return [
        { stack: [run()], heap: [], count: [0, 0], bytes: [], hl: [START], say: "Prazan okvir." },
        { stack: [run({ ...limit, ...ON })], heap: [], count: [0, 0], bytes: [L()], hl: ["let limit = 5u8;"], say: `Granica je ${code("u8")}, jedan bajt.` },
        { stack: [run(limit), call("bigger::<u64>", v("a", n, ON))], heap: [], count: [0, 0], bytes: [L(), A], hl: [HL], say: `Prvi argument je ${code("u64")}. Time je ${code("T")} određeno: poziv ide u verziju ${code("bigger::<u64>")}.` },
        { stack: [run(limit), fn(v("b", "8 bajtova", ON))], heap: [], count: [0, 0], bytes: [L(), A, B()], hl: ["a: T, b: T"], say: `I ${code("b")} je ${code("T")}, dakle ${code("u64")}. U okviru ga čeka osam bajtova.` },
        { stack: [run({ ...limit, ...BAD }), fn(v("b", "stiže 1 bajt", BAD))], heap: [], count: [0, 0], bytes: [L(BAD), A, B(BAD)], error: ERR1, hl: [HL], say: `A ${code("limit")} ima jedan bajt. Rust ga ne proširuje sam, pa prevodilac staje ovde.` },
        { stack: [run({ ...limit, ...BAD }), fn(v("b", "7 bajtova niotkuda", BAD))], heap: [], count: [0, 0], bytes: [L(BAD), A, B(BAD)], error: ERR1, answer: "ne prevodi se: E0308", hl: [HL], say: `Verzija za ${code("u8")} ne pomaže, jer bi tada ${code("n")}, sa svojih osam bajtova, bio prevelik. Verzija sa dva različita ${code("T")} ne postoji. Popravka je ${code("limit.into()")}.` },
      ];
    },
  };

  const ERR2 = "E0369: operator > ne postoji za svako T";
  const noBound = {
    id: "ogranicenje", tab: "6. E0369", name: "Bez ograničenja", file: "no_bound", fails: "E0369", title: "Zapis se proverava pre verzija", height: 310,
    lead: "Funkcija se poziva samo sa <code>u64</code>, a <code>u64</code> ume da se poredi. Program se ipak ne prevodi: zapis mora da važi za svako <code>T</code> koje dopušta, a ne samo za ono koje je danas pozvano.",
    pro: "Greška je u funkciji koja je pogrešna, a ne kod onoga ko je pozove", con: "Sve što T treba da ume mora unapred da se napiše",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0369]: binary operation \`&gt;\` cannot be applied to type \`T\`</code>, uz predlog <code>consider restricting type parameter \`T\` with trait \`PartialOrd\`</code>.</p>`],
      ["Kako se popravlja", `<p><code>fn bigger&lt;T: PartialOrd&gt;(a: T, b: T) -&gt; T</code>. Ograničenje je ugovor u dva smera: funkcija sme da poredi, a poziv sa tipom koji to ne ume daje E0277 na mestu poziva.</p>`],
      ["Zašto nije dovoljno proveriti verziju", `<p>Tako rade obični šabloni u jeziku C++: provera tela čeka konkretan tip. Biblioteka tada može da bude objavljena sa greškom koju otkrije tek onaj ko je pozove sa novim tipom. Rust telo proveri jednom, a posle toga verzije više ne mogu da padnu na proveri tipova.</p>`],
      ["Ograničenje i veličina", `<p>Jedno ograničenje se podrazumeva: <code>T: Sized</code>, tip poznate veličine. Bez njega okvir funkcije ne bi mogao da se napravi. Ukida se sa <code>T: ?Sized</code>, a tada vrednost mora da bude iza pokazivača. Šta se desi kad veličine nema, vidi se u programu „E0277“ na stranici <a href="../trait_objects/index.html#greska">Box&lt;dyn Trait&gt;</a>.</p>`],
    ],
    frames({ n }) {
      const limit = v("limit", 5), HL = "if a > b { a } else { b }", big = Math.max(n, 5);
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Prazan okvir." },
        { stack: [run({ ...limit, ...ON })], heap: [], count: [0, 0], hl: ["let limit = 5u64;"], say: `Ovog puta je i granica ${code("u64")}, pa su oba argumenta istog tipa.` },
        { stack: [run(limit), call("bigger::<u64>", v("a", n, ON), v("b", 5, ON))], heap: [], count: [0, 0], hl: ["bigger(n, limit)"], say: `Verzija za ${code("u64")} bi radila bez problema: dva broja po osam bajtova, i veći je ${code(big)}.` },
        { stack: [run(limit), call("bigger::<T>", v("a", "? bajtova", BAD), v("b", "? bajtova", BAD))], heap: [], count: [0, 0], error: ERR2, hl: ["fn bigger<T>(a: T, b: T) -> T {"], say: `Ali do verzije se i ne stiže. Prvo se proverava sam zapis, dok je ${code("T")} još nepoznato. U njemu ne piše da ${code("T")} ume bilo šta.` },
        { stack: [run(limit), call("bigger::<T>", v("a", "da li ima >?", BAD), v("b", "da li ima >?", BAD))], heap: [], count: [0, 0], error: ERR2, answer: "ne prevodi se: E0369", hl: [HL], say: `Neko ${code("T")} ne može da se poredi, pa je ovaj red pogrešan za ceo spisak mogućih tipova. Popravka je ${code("T: PartialOrd")}.` },
      ];
    },
    draw: (f) => LC.memory(f, 310),
  };

  const ANSWER = { verzije: () => "18", raspored: (n) => String(n + n + 2 + 16), zaglavlje: (n) => String((n - 1) * (1 + 8)), poziv: (n) => String(2 * (n + 10 * n)), jedan_tip: () => "ne prevodi se: E0308", ogranicenje: () => "ne prevodi se: E0369" };
  LC.start({
    title: "Generics and monomorphization", group: "Layout", home: "memory/index.html", strict: true,
    summary: "Od jednog zapisa sa T prevodilac pravi po jednu verziju za svaki tip: drugi okvir, drugi raspored i običan poziv, bez tabele.",
    main: { param: "n", number: true, arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "broj n", size: 4 }],
      presets: [{ label: "Tri", values: { n: "3" } }, { label: "Jedan", values: { n: "1" } }, { label: "Osam", values: { n: "8" } }],
      parse({ n }) {
        if (!/^[1-8]$/.test(n.trim())) throw new Error("Broj od 1 do 8.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 8) }),
      valid: ({ n }, answer, { id }) => answer === ANSWER[id](n),
    },
    scenes: [versions, tagged, headers, calls, oneType, noBound],
    compare: {
      tab: "Pravila", verdictTitle: "Šta se menja sa T, a šta ne",
      verdict: () => `<table><thead><tr><th>šta</th><th>za <code>u8</code></th><th>za <code>u64</code></th><th>zašto</th></tr></thead><tbody>
        <tr><td><code>[T; 2]</code></td><td>2</td><td>16</td><td>T je unutra</td></tr>
        <tr><td><code>Tagged&lt;T&gt;</code></td><td>2</td><td>16</td><td>T je unutra, i traži poravnanje</td></tr>
        <tr><td><code>Option&lt;T&gt;</code></td><td>2</td><td>16</td><td>T i oznaka</td></tr>
        <tr><td><code>Vec&lt;T&gt;</code></td><td>24</td><td>24</td><td>T je na heap-u</td></tr>
        <tr><td><code>&amp;T</code>, <code>Box&lt;T&gt;</code></td><td>8</td><td>8</td><td>samo adresa</td></tr>
        <tr><td><code>&amp;dyn Cost</code></td><td>16</td><td>16</td><td>adresa i tabela metoda</td></tr></tbody></table>
        <p>Brojevi su bajtovi na 64-bitnom računaru. Tip koji <code>T</code> drži u sebi menja veličinu; tip koji drži samo adresu ne menja je. Prevedeni kod je u oba slučaja poseban za svako <code>T</code>.</p>
        <p>Generički kod je dobar podrazumevani izbor kad je tip poznat pri prevođenju. Gubi kad je funkcija velika, a tipova mnogo, i kad se tip bira dok program radi: tada je <code>dyn</code> ili <code>enum</code> prostiji.</p>`,
      article: [
        ["Kako da smanjiš broj verzija", `<p>Izdvoj deo koji ne zavisi od <code>T</code> u običnu funkciju, a generički neka ostane samo tanak omotač. Tako je u biblioteci napravljen i <code>Vec</code>, što se vidi u trećem programu. Radi to tek kad je veličina programa ili vreme prevođenja stvarna smetnja; ni jedno ni drugo ovde nije mereno.</p>`],
        ["Povezane stranice", `<ul><li><a href="../struct_layout/index.html"><b>Struct layout and padding</b></a>: kako se računa mesto polja.</li>
          <li><a href="../enum_size/index.html"><b>Option and enum size</b></a>: kada <code>Option&lt;T&gt;</code> nije veći od <code>T</code>.</li>
          <li><a href="../trait_objects/index.html"><b>Box&lt;dyn Trait&gt;</b></a>: druga strana, jedna verzija i tabela.</li>
          <li><a href="../../rust_patterns/dispatch/index.html"><b>Enum, dyn and generics</b></a>: šta izabrati u stvarnom kodu.</li><li><a href="../dynamically_sized/index.html"><b>Dynamically sized types</b></a>: skriveni uslov <code>Sized</code> na svakom <code>T</code>, i kako se povlači.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/book/ch10-01-syntax.html#performance-of-code-using-generics" target="_blank" rel="noopener">Performance of Code Using Generics</a> u knjizi, <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#guarantees" target="_blank" rel="noopener">Vec, Guarantees</a>, <a href="https://doc.rust-lang.org/error_codes/E0308.html" target="_blank" rel="noopener">E0308</a> i <a href="https://doc.rust-lang.org/error_codes/E0369.html" target="_blank" rel="noopener">E0369</a>.</p>`],
      ],
    },
  });
})();
