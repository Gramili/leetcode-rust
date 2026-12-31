// Dangling references: stanja memorije red po red, uz traku trajanja kod programa sa greškom. Crteži su iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const START = "pub fn run(text: &str) -> String {";
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  const own = (name, len, cap, to, o) => v(name, `ptr, len ${len}, cap ${cap}`, { to, ...o });
  const view = (name, len, to, o) => v(name, `ptr, len ${len}`, { to, borrow: true, ...o });
  const lost = (name, len, to) => view(name, len, to, { borrow: false, bad: true, ...BAD });
  const cells = (t) => [...t].map((c) => (c === " " ? "␣" : c));
  const block = (id, title, t, o = {}) => ({ id, title, cells: cells(t), ...o });
  const span = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i, "active"]));
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  // `life(input)` daje traku; `rows` je najveći broj redova u njoj, da visina scene bude ista za svaki ulaz.
  const withLife = (o, mem, rows, life, steps) => ({
    ...o, height: mem + LC.lifeline.height(rows),
    frames: (input) => steps(input).map(({ at, ...f }) => ({ ...f, life: { ...life(input), at } })),
    draw: (f) => [...LC.memory(f, mem), ...LC.lifeline(f.life, mem)],
  });
  const short3 = (t) => t.toUpperCase().slice(0, 3);
  const given = v("text", "pogled u tuđ tekst", { size: 16 });

  // ---------- 1. E0515 ----------
  const E515 = "E0515: vraća se pogled u s, a s nestaje sa funkcijom", CODE = "&s[..s.len().min(3)]";
  const returned = withLife({
    id: "vracen", tab: "1. E0515", name: "Pogled u svoj tekst", file: "returned", fails: "E0515", title: "Potpis je ispravan, a telo ga ne poštuje",
    lead: "Funkcija treba da vrati oznaku od tri velika slova. Ulaz je pogled, pa se čini prirodnim da i izlaz bude pogled. Ali velika slova u ulazu ne postoje: napravljena su u funkciji, i nestaju sa njom.",
    pro: "Greška je u funkciji koja je kriva, a ne kod pozivaoca", con: "Ista poruka stiže i kad je do rezultata došlo preko više koraka",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0515]: cannot return value referencing local variable \`s\`</code>, sa objašnjenjem <code>returns a value referencing data owned by the current function</code>. Podvučen je ceo izraz, a unutar njega ${code("s")}, jer pozajmica polazi odatle.</p>`],
      ["Šta potpis obećava", `<p>${code("fn code_of(text: &str) -> &str")} znači: rezultat je deo teksta koji je stigao. Kako se to čita kad oznaka nije napisana, pokazuje <a href="../lifetimes/index.html#bez">Lifetimes</a>. Telo vraća deo nečeg drugog, i zato je greška u telu.</p>`],
      ["Kako da prepoznaš slučaj", `<p>Pitaj: <b>postoje li ova slova već negde kod pozivaoca?</b> ${code("trim")}, ${code("split")} i isecanje biraju deo onoga što postoji, pa mogu da vrate pogled. ${code("to_uppercase")}, ${code("replace")} i ${code("format!")} prave nova, i neko mora da ih poseduje.</p>`],
      ["Oznaka ne pomaže", `<p>Nijedna oznaka životnog veka ne može da zadrži ${code("s")} posle kraja funkcije. Oznake opisuju ko u koga gleda, a ne odlučuju koliko ko živi. Popravke su programi 4, 5 i 6.</p>`],
      ["A sa sirovim pokazivačem", `<p>Prevelo bi se, uz upozorenje. Zato je baš to mesto gde greška iz drugih jezika može da se ponovi: <a href="../raw_pointers/index.html">Raw pointers</a>.</p>`],
    ],
  }, 300, 2, () => ({ cols: ["poziv", "let s", "&s[..]", "kraj code_of", "format!"], rows: [{ name: "s", from: 1, to: 3 }, { name: "short", from: 2, to: 4, of: ["s"] }] }), ({ text: t }) => {
    const n = t.length, w = t.toUpperCase(), k = Math.min(3, n), h = (o) => [block("h", "slova od s", w, o)], fn = (...vars) => ({ name: "code_of", vars: [given, ...vars] }), s = (o) => own("s", n, n, "h", o);
    return [
      { at: -1, stack: [run()], heap: [], count: [0, 0], hl: [START], say: `Prazan okvir. Crveno polje na traci je red u kome ${code("short")} još treba, a ${code("s")} više ne postoji.` },
      { at: 0, stack: [run(), fn()], heap: [], count: [0, 0], hl: ["let short = code_of(text);"], say: `Funkcija dobija pogled u tekst koji pripada nekom iznad. Taj tekst će nadživeti poziv.` },
      { at: 1, stack: [run(), fn(s(ON))], heap: h(), count: [1, 0], hl: ["let s = text.to_uppercase();"], say: `Velika slova su <b>nov</b> tekst, sa svojim blokom na heap-u. Vlasnik je ${code("s")}, u okviru ${code("code_of")}.` },
      { at: 2, stack: [run(), fn(s(), view("rezultat", k, "h", BAD))], heap: h({ on: span(k) }), count: [1, 0], error: E515, hl: [CODE], say: `Rezultat bi bio pogled u prva slova tog bloka: ${code(k)}. Prevodilac vidi da izlazi iz funkcije, a vlasnik ne izlazi. Ovde staje.` },
      { at: 3, stack: [run(lost("short", k, "h")), { name: "code_of", gone: true, vars: [v("s", "pušteno")] }], heap: h({ ...FREED, ...BAD }), count: [1, 1], error: E515, hl: ["fn code_of(text: &str) -> &str {"], say: `Da se prevede: ${code("s")} nestaje i oslobađa blok, a ${code("short")} i dalje ima njegovu adresu.` },
      { at: 4, stack: [run(lost("short", k, "x"))], heap: [{ id: "x", title: "isto mesto, sada tuđe", cells: Array(n).fill("?"), ...BAD }], count: [2, 1], error: E515, answer: "ne prevodi se: E0515", hl: ['format!("{short}!")'], say: `Alokator sme isti blok da dâ sledećem ko traži. ${code("short")} bi tada čitao tuđe bajtove, i ne bi imao kako da to primeti.` },
    ];
  });

  // ---------- 2. E0597 u petlji ----------
  const E597 = "E0597: s nestaje na kraju prolaza, a pogled ostaje u all";
  const loop = withLife({
    id: "petlja", tab: "2. E0597", name: "Pogledi iz petlje", file: "in_loop", fails: "E0597", title: "Zbirka traje duže od onoga što skuplja",
    lead: "Ovde ništa ne izlazi iz funkcije, a greška je ista. Dovoljno je da pogled izađe iz <b>bloka</b>: iz jednog prolaza petlje u niz napravljen pre nje.",
    pro: "Greška se vidi i kad petlja ima samo jedan prolaz", con: "Traži promenu tipa zbirke, a ne samo jednog reda",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0597]: \`s\` does not live long enough</code>. Uz to pokaže kraj petlje, <code>\`s\` dropped here while still borrowed</code>, i red sa ${code("push")} kao mesto gde pozajmica opet treba, jer se izvršava i u sledećem prolazu.</p>`],
      ["Zašto E0597, a ne E0515", `<p>Druga oznaka za isti uzrok. E0515 se javi kad pogled izlazi kao rezultat funkcije ili zatvorenja. E0597 kad ostaje u istoj funkciji, ali u promenljivoj koja traje duže od vlasnika.</p>`],
      ["Kako se popravlja", `<ul><li>Neka zbirka bude vlasnik: ${code("Vec<String>")} i ${code("all.push(s)")}. Slova se ne prepisuju, a u niz ide 24 bajta umesto 16.</li>
        <li>Prvo napravi sve tekstove u jednom nizu, pa skupljaj poglede u njega. Primer je u <code>lib.rs</code>.</li>
        <li>Ako obrada nije ni potrebna, skupljaj ${code("word")}: on gleda u ${code("text")}, a taj traje dovoljno dugo.</li></ul>`],
      ["Niz pogleda nije vlasnik", `<p>${code("Vec<&str>")} jeste vlasnik svog bloka, ali u bloku su samo adrese i dužine. Kad nestane, slova ne dira; kad slova nestanu, on to ne zna. Slike oba niza su na stranici <a href="../vec_of_strings/index.html">Vec of Strings</a>.</p>`],
    ],
  }, 400, 4, ({ text }) => {
    const k = text.split(" ").length, name = (i) => `s, ${i + 1}. prolaz`;
    return { cols: ["let all", ...Array.from({ length: k }, () => ["let s", "push", "}"]).flat(), "join"], rows: [...Array.from({ length: k }, (_, i) => ({ name: name(i), from: 1 + 3 * i, to: 3 + 3 * i })), { name: "pogledi u all", from: 2, to: 3 * k + 1, of: Array.from({ length: k }, (_, i) => name(i)) }] };
  }, ({ text: t }) => {
    const words = t.split(" ").map((w) => w.toUpperCase()), k = words.length;
    const all = (i, o) => own("all", i, i ? 4 : 0, i ? "v" : undefined, o), slot = (i, o) => ({ id: "v", title: `mesto za 4 pogleda, upisano ${i}`, text: words.slice(0, i).map((w, j) => `${j + 1}: len ${w.length}`).join(", "), to: words.slice(0, i).map((_, j) => `w${j}`), weak: words.map((_, j) => `w${j}`), ...o });
    const word = (i, o) => block(`w${i}`, `slova, ${i + 1}. prolaz`, words[i], o), dead = (i) => Array.from({ length: i }, (_, j) => word(j, FREED));
    const f = [
      { at: -1, stack: [run()], heap: [], count: [0, 0], hl: [START], say: `Reči za obradu: ${code(k)}. Na traci svaki prolaz ima svoje ${code("s")}, a pogledi se protežu preko svih.` },
      { at: 0, stack: [run(all(0, ON))], heap: [], count: [0, 0], hl: ["let mut all: Vec<&str> = Vec::new();"], say: `Niz <b>pogleda</b>, napravljen pre petlje. Živeće do kraja funkcije.` },
    ];
    words.forEach((w, i) => {
      const first = i === 0, s = (o) => own("s", w.length, w.length, `w${i}`, o), before = i ? [slot(i, i ? BAD : {})] : [], bad = first ? {} : { error: E597 };
      f.push({ at: 1 + 3 * i, stack: [run(all(i), s(ON))], heap: [...before, ...dead(i), word(i)], count: [first ? 1 : i + 2, i], ...bad, hl: ["let s = word.to_uppercase();"], say: first ? `Prvi prolaz. ${code(w)} je nov tekst, a vlasnik ${code("s")} postoji samo u telu petlje.` : `Sledeći prolaz ima nov ${code("s")}. Sa prethodnim nema veze ničim osim imenom.` });
      f.push({ at: 2 + 3 * i, stack: [run(all(i + 1, ON), s())], heap: [slot(i + 1, ON), ...dead(i), word(i)], count: [i + 2, i], error: E597, hl: ["all.push(&s);"], say: first ? `U niz ulazi adresa slova i dužina. Vlasnik slova je i dalje ${code("s")}. Prevodilac pokazuje na ovaj red.` : `I pogled broj ${i + 1} ulazi u niz. Pre njega su već oni kojima vlasnika nema.` });
      f.push({ at: 3 + 3 * i, stack: [run(all(i + 1), v("s", "", { moved: "pušteno", ...BAD }))], heap: [slot(i + 1, BAD), ...dead(i), word(i, { ...FREED, ...BAD })], count: [i + 2, i + 1], error: E597, hl: ["} // s nestaje na kraju svakog prolaza"], say: first ? `Kraj prolaza: ${code("s")} nestaje i oslobađa slova. U ${code("all")} ostaje njihova adresa.` : `Opet isto. Pogleda bez vlasnika u nizu: ${code(i + 1)}.` });
    });
    f.push({ at: 3 * k + 1, stack: [run(all(k, BAD))], heap: [slot(k, BAD), ...dead(k)], count: [k + 1, k], error: E597, answer: "ne prevodi se: E0597", hl: ['all.join("-")'], say: `Tek ovde bi se slova čitala, a njih više nema. Blokova sa slovima je bilo ${code(k)}, i svi su već vraćeni.` });
    return f;
  });

  // ---------- 3. E0106 ----------
  const HI = "zdravo", E106 = "E0106: rezultat je pogled, a nema u šta da gleda";
  const source = {
    id: "bez_ulaza", tab: "3. E0106", name: "Pogled bez izvora", file: "no_source", fails: "E0106", title: "Nema ulaza, pa nema ni čiji bi bio", ...pic(270),
    lead: "Isti kvar, ali se vidi već u potpisu. Funkcija ne prima ništa, a obećava pogled. Prevodilac tada i ne stigne do tela.",
    pro: "Poruka tačno kaže zašto je potpis nemoguć", con: "Prvi predlog u poruci lako odvede na pogrešnu stranu",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0106]: missing lifetime specifier</code>, uz <code>this function's return type contains a borrowed value, but there is no value for it to be borrowed from</code>. E0106 zbog <b>dva</b> ulaza je drugi slučaj: tamo izvor postoji, ali se ne zna koji je. Njega pokazuje <a href="../lifetimes/index.html#nedostaje">Lifetimes</a>.</p>`],
      ["Dva predloga u istoj poruci", `<ol><li>${code("&'static str")}, uz ogradu da je to neuobičajeno, osim kad se vraća nešto iz ${code("const")} ili ${code("static")}.</li>
        <li>${code("String")}, uz reči <code>you are more likely to want to return an owned value</code>.</li></ol>
        <p>Ko ovde uzme prvi, dobije sledeću grešku, E0515, jer je ${code("s")} i dalje lokalna promenljiva. To proverava primer u <code>lib.rs</code>.</p>`],
      ["Kada je prvi predlog tačan", `<p>Kad je telo samo tekst u navodnicima. ${code('fn greeting() -> &str { "zdravo" }')} daje istu grešku, a tekst zaista traje koliko i program. Tada treba dopisati ${code("'static")}; vidi šesti program.</p>`],
    ],
    frames({ text: t }) {
      const n = HI.length, h = (o) => [block("h", "slova od s", HI, o)], fn = (o, ...vars) => ({ name: "greeting", vars, ...o });
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: `Uz ulaz ${code(t)} treba dodati pozdrav.` },
        { stack: [run(), fn({}, v("ulaz", "nema ga", BAD))], heap: [], count: [0, 0], error: E106, hl: ["fn greeting() -> &str {"], say: `Prevodilac čita samo potpis. Rezultat je pogled, znači deo nečega što već postoji. A funkcija nije dobila ništa.` },
        { stack: [run(), fn({}, own("s", n, n, "h", ON))], heap: h(), count: [1, 0], error: E106, hl: ['let s = String::from("zdravo");'], say: `U telu se vidi šta je bila namera: tekst nastaje ovde, i vlasnik mu je ${code("s")}.` },
        { stack: [run(lost("label", n, "h")), fn({ gone: true }, v("s", "pušteno"))], heap: h({ ...FREED, ...BAD }), count: [1, 1], error: E106, hl: ["    &s"], say: `Da se prevede, završilo bi se kao prvi program: vlasnik je nestao, a adresa je ostala.` },
        { stack: [run(own("label", n, n, "h", ON))], heap: h(), count: [1, 0], error: E106, answer: "ne prevodi se: E0106", hl: ["let label = greeting();"], say: `Ovako bi izgledalo sa ${code("-> String")}: slova su na istom mestu, a vlasnik je izašao iz funkcije.` },
      ];
    },
  };

  // ---------- 4. vlasnik ----------
  const owned = {
    id: "vlasnik", tab: "4. Vlasnik", name: "Vrati vlasnika", file: "owned", title: "-> String: slova ostaju, vlasnik izlazi", ...pic(240),
    lead: "Prvi program sa jednom promenom u potpisu. Kad funkcija napravi nešto novo, neka to i preda.",
    pro: "Pozivalac može da radi sa rezultatom šta hoće, i koliko dugo hoće", con: "Jedno traženje memorije po pozivu",
    article: [
      ["Da li je to skuplje od pogleda", `<p>Od pogleda koji ne može da postoji ne može ni da bude skuplje. Memorija se traži u ${code("to_uppercase")}, dakle i u programu sa greškom. Povratak dodaje samo premeštanje 24 bajta; slova ostaju gde su, što proverava test <code>the_letters_stay_when_the_owner_leaves</code>.</p>`],
      ["Pozivalac opet dobije pogled ako hoće", `<p>${code("let short = code_of(text);")}, pa ${code("&short")} svuda gde treba ${code("&str")}. Pogled sada gleda u promenljivu pozivaoca, koja traje dovoljno.</p>`],
      ["Zašto truncate, a ne isecanje", `<p>${code("&s[..3]")} bi opet bio pogled. ${code("truncate")} skrati samog vlasnika: promeni se ${code("len")}, a blok ostane iste veličine. Pada ako rez dođe usred znaka od više bajtova, kao i isecanje; ovde su ulaz samo slova bez kvačica.</p>`],
      ["Kad je novo potrebno samo ponekad", `<p>Ako je ulaz često već u traženom obliku, ${code("Cow<str>")} vrati pogled kad može, a vlasnika kad mora: <a href="../cow_memory/index.html">Cow in memory</a>.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, w = t.toUpperCase(), k = Math.min(3, n), h = (s, o) => [block("h", "slova", s, { cap: n, ...o })], fn = (...vars) => ({ name: "code_of", vars: [given, ...vars] });
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: `Isti posao, isti ulaz.` },
        { stack: [run(), fn(own("s", n, n, "h", ON))], heap: h(w), count: [1, 0], hl: ["let mut s = text.to_uppercase();"], say: `Nov tekst nastaje kao i ranije, u okviru funkcije.` },
        { stack: [run(), fn(own("s", k, n, "h", ON))], heap: h(w.slice(0, k), { on: span(k) }), count: [1, 0], hl: ["s.truncate(3);"], say: n > 3 ? `Dužina je sada ${code(k)}. Blok je ostao iste veličine, ${code(n)}, samo mu ostatak više ne pripada tekstu.` : `Tekst nema više od tri slova, pa nema šta da se odseče.` },
        { stack: [run(own("short", k, n, "h", ON)), { name: "code_of", gone: true, vars: [given, v("s", "", { moved: true })] }], heap: h(w.slice(0, k)), count: [1, 0], hl: ["let short = code_of(text);"], say: `Vlasnik izlazi pre nego što okvir nestane. ${code("s")} je predato, pa na kraju funkcije nema šta da se oslobodi.` },
        { stack: [run(own("short", k, n, "h", ON))], heap: h(w.slice(0, k), { state: "found" }), count: [1, 0], hl: ['format!("{short}!")'], say: `Čita se ono što postoji, i vlasnik je tu, u istom okviru.` },
        { stack: [], heap: h("", FREED), count: [1, 1], answer: `${short3(t)}!`, hl: ['format!("{short}!")'], say: `${code("short")} nestaje sa funkcijom ${code("run")}, i oslobađa slova.` },
      ];
    },
  };

  // ---------- 5. mesto pozivaoca ----------
  const buffer = {
    id: "mesto", tab: "5. Mesto pozivaoca", name: "Mesto pozivaoca", file: "buffer", title: "Pogled sme napolje ako mesto nije naše", ...pic(290),
    lead: "Funkcija i dalje pravi nov tekst i vraća pogled. Razlika je u tome čije je mesto: pozivalac preda svoj <code>String</code>, funkcija ga popuni i vrati pogled u njega.",
    pro: "Isti blok služi za mnogo poziva", con: "Dva argumenta umesto jednog, i jedan rezultat u isto vreme",
    article: [
      ["Kako se čita potpis", `<p>${code("fn code_of<'a>(text: &str, buf: &'a mut String) -> &'a str")}: rezultat gleda u ${code("buf")}. Oznaka mora da se napiše, jer su ulaza dva. ${code("text")} je nema, pa sme da nestane pre rezultata.</p>`],
      ["Kada vredi", `<p>U petlji koja mnogo puta radi isto. Tada se memorija traži jednom, a svaki sledeći poziv piše preko starog. Test <code>the_buffer_is_used_again</code> proverava da je posle dva poziva blok isti. Istu zamisao ima ${code("read_line")} iz standardne biblioteke. Za jedan poziv je prethodni program jednostavniji. Brzina nije merena.</p>`],
      ["Cena", `<p>Dok ${code("short")} treba, ${code("buf")} je zauzet, i drugi poziv daje E0499. Dva rezultata odjednom zato ne mogu da žive u istom mestu; tada opet treba ${code("String")}.</p>`],
      ["Zašto clear na početku", `<p>Bez njega bi drugi poziv dopisao svoj tekst iza prvog. ${code("clear")} vrati dužinu na nulu, a blok zadrži. O ponovnoj upotrebi bloka je i <a href="../vec_reuse/index.html">Reusing a Vec</a>.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, w = t.toUpperCase(), k = Math.min(3, n), h = (s, o) => [block("h", "slova od buf", s, { cap: 12, ...o })], buf = (len, o) => own("buf", len, 12, "h", o), ref = (o) => v("buf", "adresa", { to: "run.buf", borrow: true, ...o }), fn = (o) => ({ name: "code_of", vars: [given, ref(o)] });
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: `Ovog puta prvo mesto, pa tek onda poziv.` },
        { stack: [run(buf(0, ON))], heap: h(""), count: [1, 0], hl: ["let mut buf = String::with_capacity(12);"], say: `Vlasnik je u okviru ${code("run")}. Blok ima 12 mesta, i sva su prazna.` },
        { stack: [run(buf(0)), fn(ON)], heap: h(""), count: [1, 0], hl: ["let short = code_of(text, &mut buf);"], say: `Funkcija dobija adresu tog vlasnika, sa pravom izmene. Sama ne poseduje ništa.` },
        { stack: [run(buf(n, ON)), fn()], heap: h(t), count: [1, 0], hl: ["buf.push_str(text);"], say: `Tekst se prepisuje u tuđ blok. Bajtova: ${code(n)}, i staju bez novog traženja.` },
        { stack: [run(buf(n)), fn()], heap: h(w, { on: span(n) }), count: [1, 0], hl: ["buf.make_ascii_uppercase();"], say: `Velika slova na istom mestu.` },
        { stack: [run(buf(n), view("short", k, "h", ON)), { name: "code_of", gone: true, vars: [given] }], heap: h(w, { on: span(k) }), count: [1, 0], hl: ["&buf[..buf.len().min(3)]"], say: `Okvir nestaje, a pogled ostaje ispravan: gleda u blok čiji je vlasnik <b>iznad</b>. U prvom programu je vlasnik bio u okviru koji nestaje.` },
        { stack: [run(buf(n), view("short", k, "h", ON))], heap: h(w), count: [1, 0], hl: ['format!("{short}!")'], say: `Dok se ${code("short")} koristi, ${code("buf")} ne sme da se menja. Posle ovog reda opet sme.` },
        { stack: [], heap: h("", FREED), count: [1, 1], answer: `${short3(t)}!`, hl: ['format!("{short}!")'], say: `Isti rezultat kao u prethodnom programu, i opet jedno traženje memorije. Razlika bi se videla tek sa više poziva.` },
      ];
    },
  };

  // ---------- 6. 'static ----------
  const literal = {
    id: "literal", tab: "6. 'static", name: "Tekst iz programa", file: "literal", title: "Pogled u ono što nikad ne nestaje", ...pic(250),
    lead: "Kad je rezultat jedan od nekoliko stalnih tekstova, nije potreban ni vlasnik ni ulaz. Slova su deo prevedenog programa, i tu su dok program radi.",
    pro: "Bez heap-a i bez vezivanja za pozivaoca", con: "Samo za tekst koji se zna pri prevođenju",
    article: [
      ["Šta znači 'static", `<p>Pogled sme da se koristi do kraja programa. Ne znači da je promenljiva ${code("label")} večna: ona nestaje sa okvirom, kao i svaka druga. Gde ti tekstovi stoje: <a href="../static_memory/index.html">Static memory</a>.</p>`],
      ["Zašto rezultat ne zavisi od ulaza", `<p>Ulaz je broj, pa nema ni od čega da se pozajmi. Zato ${code("'static")} mora da se napiše. Da je ulaz ${code("&str")}, a piše samo ${code("-> &str")}, program bi se preveo, ali bi pozivalac bio vezan za taj ulaz bez potrebe.</p>`],
      ["Ne koristi ga kao lek za grešku", `<p>${code("'static")} ne produžava život ničemu. Ako tekst nastaje u funkciji, prevodilac će i dalje odbiti. Takav tekst postaje ${code("&'static str")} tek uz ${code("String::leak")}, a memorija se tada nikad ne vraća, vidi <a href="../memory_leaks/index.html">Memory leaks</a>.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, long = n > 4, word = long ? "dugo" : "kratko", id = long ? "a" : "b";
      const fixed = (on = {}) => [{ ...block("a", "tekst u programu", "dugo"), static: true, ...on.a }, { ...block("b", "tekst u programu", "kratko"), static: true, ...on.b }], look = (o) => view("label", word.length, id, o);
      return [
        { stack: [run()], heap: fixed(), count: [0, 0], hl: [START], say: `Još nijedan red nije izvršen, a oba teksta već postoje: učitani su zajedno sa programom.` },
        { stack: [run(), { name: "kind", vars: [v("size", n, ON)] }], heap: fixed(), count: [0, 0], hl: ["let label = kind(text.len());"], say: `Funkcija dobija samo broj, ${code(n)}.` },
        { stack: [run(), { name: "kind", vars: [v("size", n), view("rezultat", word.length, id, ON)] }], heap: fixed({ [id]: ON }), count: [0, 0], hl: ['if size > 4 { "dugo" } else { "kratko" }'], say: `${code(n)} ${long ? "je veće od 4" : "nije veće od 4"}, pa je rezultat adresa teksta ${code(word)}. Ništa se ne pravi i ne prepisuje.` },
        { stack: [run(look(ON)), { name: "kind", gone: true, vars: [v("size", n)] }], heap: fixed(), count: [0, 0], hl: ["fn kind(size: usize) -> &'static str {"], say: `Okvir nestaje. U njemu nije bilo slova, pa pogled ne gubi ništa.` },
        { stack: [run(look(ON))], heap: fixed({ [id]: { state: "found" } }), count: [0, 0], hl: ['format!("{label}: {text}")'], say: `Pogled važi ovde, a važio bi i da ga ${code("run")} vrati dalje.` },
        { stack: [], heap: fixed(), count: [0, 0], answer: `${word}: ${t}`, hl: ['format!("{label}: {text}")'], say: `Kraj. Stack je prazan, a oba teksta su i dalje na svom mestu.` },
      ];
    },
  };

  LC.start({
    title: "Dangling references", group: "Borrowing", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "Zašto pogled na nešto napravljeno u funkciji ili petlji ne sme napolje, tri greške kojima prevodilac to kaže, i tri ispravna oblika umesto njih.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst, jedna do tri reči", size: 14 }],
      presets: [{ label: "Dve reči", values: { text: "hvala lepo" } }, { label: "Jedna kratka", values: { text: "ne" } }, { label: "Tri reči", values: { text: "sto za dva" } }],
      parse({ text }) {
        const t = text.trim();
        if (!/^[a-zA-Z]+( [a-zA-Z]+){0,2}$/.test(t) || t.length > 12) throw new Error("Od jedne do tri reči, sa po jednim razmakom između, ukupno do 12 znakova, slova bez kvačica.");
        return { text: t };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 3) }, () => Array.from({ length: 1 + Math.floor(rnd() * 3) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("")).join(" ") }),
      valid: ({ text: t }, answer, { id }) => answer === { vracen: "ne prevodi se: E0515", petlja: "ne prevodi se: E0597", bez_ulaza: "ne prevodi se: E0106", vlasnik: `${short3(t)}!`, mesto: `${short3(t)}!`, literal: `${t.length > 4 ? "dugo" : "kratko"}: ${t}` }[id],
    },
    scenes: [returned, loop, source, owned, buffer, literal],
    compare: {
      tab: "Pravila", verdictTitle: "Pogled sme samo tamo gde vlasnik još traje",
      verdict: () => `<p>Pre nego što u rezultat napišeš ${code("&")}, odgovori čija su to slova.</p>
        <table><thead><tr><th>slova su</th><th>rezultat</th></tr></thead><tbody>
        <tr><td>deo ulaza</td><td>${code("&str")}, pogled u ulaz</td></tr>
        <tr><td>napravljena u funkciji</td><td>${code("String")}</td></tr>
        <tr><td>nekad jedno, nekad drugo</td><td>${code("Cow<str>")}</td></tr>
        <tr><td>upisana u mesto koje je dao pozivalac</td><td>${code("&'a str")}, vezan za to mesto</td></tr>
        <tr><td>napisana u samom programu</td><td>${code("&'static str")}</td></tr></tbody></table>
        <p>Podrazumevaj ${code("String")} za sve što funkcija napravi. Mesto pozivaoca i ${code("Cow")} uzmi tek kad za to postoji razlog.</p>`,
      article: [
        ["Tri greške, isti uzrok", `<table><thead><tr><th>oznaka</th><th>kuda je pogled krenuo</th></tr></thead><tbody>
          <tr><td>E0515</td><td>iz funkcije, kao rezultat</td></tr>
          <tr><td>E0597</td><td>iz bloka, u promenljivu koja traje duže</td></tr>
          <tr><td>E0106</td><td>nigde: potpis ne kaže u šta gleda</td></tr></tbody></table><p>Kad vlasnik nema ime, stiže i E0716; to je na stranici <a href="../temporaries/index.html">Temporaries</a>.</p>`],
        ["Šta bi se desilo bez provere", `<p>Najgori slučaj nije pad. U oslobođenom bloku mogu još neko vreme da stoje stara slova, pa program na probi radi. Pokvari se kad isto mesto dobije neko drugi, obično daleko od uzroka.</p>`],
        ["Šta je izostavljeno", `<p>Pogled na celu lokalnu promenljivu, gde se adresa odnosi na sam stack: <a href="../borrowing/index.html#lokalna">Shared and exclusive borrows</a>. Zatvorenje koje iznese pogled: <a href="../closures/index.html#greska">Closures</a>. Struktura koja čuva i tekst i pogled u njega: <a href="../self_reference/index.html">Self-referential struct</a>.</p>`],
        ["Povezane stranice", `<ul><li><a href="../lifetimes/index.html"><b>Lifetimes</b></a>: kako potpis kaže u šta rezultat gleda.</li>
          <li><a href="../return_values/index.html"><b>Returning large values</b></a>: gde nastane vrednost koju funkcija vraća, i kad se kopira.</li>
          <li><a href="../stack_frames/index.html"><b>Function calls and stack frames</b></a>: šta tačno nestaje na povratku.</li>
          <li><a href="../allocator/index.html"><b>What the allocator does</b></a>: kako oslobođen blok dobije novog vlasnika.</li>
          <li><a href="../../rust_patterns/flexible_params/index.html"><b>Flexible parameters</b></a>: ista odluka, ali za ulaz.</li><li><a href="../variance/index.html"><b>PhantomData and variance</b></a>: kako bi pogled koji traje prekratko ušao u tuđu promenljivu kroz <code>&amp;mut</code>.</li><li><a href="../scoped_threads/index.html"><b>Scoped threads</b></a>: pogled na tuđ stack, iz druge niti.</li><li><a href="../use_after_free/index.html"><b>Use after free</b></a>: šta bi pogled čitao da ga prevodilac pusti: tuđu vrednost, sa ostatkom stare.</li><li><a href="../constant_promotion/index.html"><b>Constant promotion</b></a>: zašto <code>&amp;5</code> sme da izađe iz funkcije, a <code>&amp;x</code> ne.</li></ul>`],
        ["Dokumentacija", `<p>${doc("book/ch04-02-references-and-borrowing.html#dangling-references", "Dangling References")}, ${doc("error_codes/E0515.html", "E0515")}, ${doc("error_codes/E0597.html", "E0597")} i ${doc("error_codes/E0106.html", "E0106")}.</p>`],
      ],
    },
  });
})();
