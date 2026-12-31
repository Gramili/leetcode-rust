// Function calls and stack frames: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const START = "pub fn run(n: i32) -> i32 {";
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  /** Kadar bez heap-a: samo okviri. */
  const at = (stack, hl, say, o = {}) => ({ stack, heap: [], count: [0, 0], hl: [hl].flat(), say, ...o });
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;

  // ---------- 1. izgubljen rezultat ----------
  const lost = {
    id: "izgubljen", tab: "1. Izgubljen rezultat", name: "Izgubljen rezultat", file: "lost", title: "Popust je izračunat, a cena ista", ...pic(210),
    lead: "Funkcija smanji <code>price</code> za 5, a pozivalac i dalje ima staru cenu. Program se prevodi bez upozorenja. U njemu postoje dve promenljive sa istim imenom, svaka u svom okviru.",
    pro: "Pozvana funkcija ne može slučajno da promeni broj pozivaoca", con: "Rezultat koji se ne sačuva nestaje bez traga",
    article: [
      ["Šta je okvir", `<p>Deo stack-a koji pripada jednom pozivu. U njemu su parametri i lokalne promenljive te funkcije. Nastaje kad se funkcija pozove, a nestaje kad se vrati. Ne pravi se po funkciji, nego po <b>pozivu</b>: zato ista funkcija može da ima više okvira u isto vreme, što je tema stranice <a href="../recursion/index.html">Recursion and stack overflow</a>.</p>`],
      ["Argument je kopija", `<p>U ${code("discount(price)")} se vrednost broja prepiše u parametar. Ime parametra nema veze sa imenom kod pozivaoca; ovde su ista samo zato što su ista napisana. Reč ${code("mut")} u potpisu dozvoljava izmenu te kopije, i ništa ne govori o originalu.</p>`],
      ["Kako se popravlja", `<ul><li>Sačuvaj rezultat: <code>let price = discount(price);</code>.</li>
        <li>Ili predaj adresu, pa neka funkcija piše u tuđ okvir. To je treći program.</li></ul><p>Prvo je bolje kad god je dovoljno: iz reda se vidi da se cena menja.</p>`],
      ["Kako da prevodilac to primeti", `<p>Atribut ${code("#[must_use]")} iznad funkcije. Tada isti poziv daje upozorenje <code>unused return value of \`discount\` that must be used</code>. Bez njega ${code("rustc")} ćuti, jer funkcija može da se zove i zbog nečega što uradi usput.</p>`],
    ],
    frames({ n }) {
      const low = n - 5, out = Math.max(0, low);
      return [
        at([run()], START, `Poziv pravi okvir za ${code("run")}. Promenljivih još nema.`),
        at([run(v("price", n, ON))], "let price = n;", `Cena je ${code(n)}, i stoji u okviru funkcije ${code("run")}.`),
        at([run(v("price", n)), { name: "discount", vars: [v("price", n, ON)] }], "discount(price);", `Nov poziv, nov okvir. Broj ${code(n)} je <b>prepisan</b> u parametar. Sada postoje dva mesta sa imenom ${code("price")}.`),
        at([run(v("price", n)), { name: "discount", vars: [v("price", low, ON)] }], "price -= 5;", `Oduzima se 5, ali na donjem mestu. ${code("discount")} ne zna ni da gornje postoji: dobila je broj, a ne put do njega.`),
        at([run(v("price", n)), { name: "discount", gone: true, vars: [v("price", low)] }], "price.max(0)", `Funkcija vraća ${code(out)} i njen okvir nestaje. Vraćeni broj niko nije upisao, pa je izgubljen.`),
        at([run(v("price", n, BAD))], "discount(price);", `U okviru ${code("run")} se za sve to vreme nije promenilo ništa. Cena je i dalje ${code(n)}.`),
        at([], START, `Vraća se ${code(n)}, umesto ${code(out)}. Nijedan red sam za sebe nije pogrešan, i zato se ovakva greška teško vidi.`, { answer: String(n) }),
      ];
    },
  };

  // ---------- 2. dva poziva ----------
  const twice = {
    id: "dva-poziva", tab: "2. Dva poziva", name: "Dva poziva", file: "two_calls", title: "Drugi okvir na mestu prvog", ...pic(300),
    lead: "Rezultat prelazi pozivaocu, a okvir se odbaci. Sledeći poziv počinje od istog mesta i piše preko onoga što je ostalo.",
    pro: "Mesto se koristi ponovo, i ništa ne mora posebno da se oslobađa", con: "Sve iz okvira traje najduže do povratka",
    article: [
      ["Kako stack zna gde je slobodno", `<p>Pamti se samo dokle je zauzet. Poziv tu granicu pomeri za veličinu okvira, a povratak je vrati. Nema traženja mesta i nema spiska slobodnih delova; heap to mora da ima, i zato je na stranici <a href="../allocator/index.html">What the allocator does</a> priča drugačija. Uslov je da se okviri napuštaju obrnutim redom od onog kojim su nastali, a pozivi funkcija ga sami ispunjavaju.</p>`],
      ["Zaista isto mesto", `<p>Test <code>the_same_place_twice</code> uzme adresu lokalne promenljive iz dva poziva zaredom: ista je. Poziv iz poziva dobije nižu adresu, jer na ovom računaru stack raste ka manjim brojevima. Jezik ne obećava ni jedno ni drugo.</p>`],
      ["Šta je ostalo od prvog poziva", `<p>Povratak ne briše bajtove. U drugom pozivu na mestu za ${code("sum")} zato može da stoji stari broj, dok se ne upiše nov. Rust to ne da da se vidi: promenljiva se ne sme čitati pre prvog upisa (E0381, primer je u <code>lib.rs</code>).</p>`],
      ["Šta slika pojednostavljuje", `<p>Preveden bez optimizacije, ovaj program na našem x86-64 računaru argumente predaje kroz registre ${code("edi")} i ${code("esi")}, a rezultat vraća kroz ${code("eax")}. U okvir stignu tek kad ih funkcija tamo prepiše. U okviru je i adresa na koju se vraća, koja nije nacrtana.</p>
        <p>Sa <code>rustc -O</code> od svega ostane množenje broja <code>n</code> sa 20: nema ni poziva ni okvira za ${code("cost")}. Slika zato govori šta program <b>znači</b>, a prevodilac bira kako će do istog rezultata.</p>`],
    ],
    frames({ n }) {
      const a = 10 * n, b = 30 * n, small = (o) => v("small", a + 5, o), frame = (price, ...rest) => ({ name: "cost", vars: [v("count", n), v("price", price), ...rest] });
      return [
        at([run()], START, `Dva puta će se pitati koliko košta isti broj komada, ${code(n)}: jednom po 10, jednom po 30.`),
        at([run(), { name: "cost", vars: [v("count", n, ON), v("price", 10, ON)] }], "let small = cost(n, 10);", `Parametri su prve promenljive novog okvira, i odmah imaju vrednost. Imena im daje potpis funkcije.`),
        at([run(), frame(10, v("sum", a, ON))], "let sum = count * price;", `Lokalna promenljiva ide u isti okvir. Za ovaj poziv je to sve što treba.`),
        at([run(small(ON)), { ...frame(10, v("sum", a)), gone: true }], "sum + 5", `Rezultat ${code(a + 5)} je prešao u ${code("small")}, kod pozivaoca. Okvir više ne važi, ali brojeve u njemu niko nije obrisao.`),
        at([run(small()), { name: "cost", vars: [v("count", n, ON), v("price", 30, ON)] }], "let large = cost(n, 30);", `Drugi poziv iste funkcije. Okvir počinje na <b>istom mestu</b>, i novi argumenti su upisani preko starih brojeva.`),
        at([run(small()), frame(30, v("sum", b, ON))], "let sum = count * price;", `Ovo ${code("sum")} nema veze sa prethodnim, iako je na istom mestu. Zato funkcija ne pamti ništa od poziva do poziva.`),
        at([run(small(), v("large", b + 5, ON))], "fn cost(count: i32, price: i32) -> i32 {", `I drugi rezultat je kod pozivaoca. Okvira za ${code("cost")} više nema.`),
        at([], "large - small", `Razlika je ${code(20 * n)}. Poziva funkcije ${code("cost")} je bilo dva, a okvir za nju u svakom trenutku najviše jedan.`, { answer: String(20 * n) }),
      ];
    },
  };

  // ---------- 3. adresa nadole ----------
  const down = {
    id: "adresa", tab: "3. Adresa nadole", name: "Adresa kroz dva poziva", file: "passed_down", title: "Pisanje dva okvira iznad", ...pic(330),
    lead: "Kad funkcija treba da promeni broj pozivaoca, dobije njegovu adresu. Adresa sme da se preda i dalje, u sve dublje pozive, jer okvir u koji pokazuje traje duže od svih njih.",
    pro: "Izmena stiže pravo na mesto, bez vraćanja kroz svaki poziv", con: "Iz tela funkcije se ne vidi čiji je broj promenjen",
    article: [
      ["Zašto je nadole uvek bezbedno", `<p>Dok radi ${code("add")}, i ${code("checkout")} i ${code("run")} čekaju. Njihovi okviri ne mogu da nestanu pre njenog. Ko god je dublje, sme da gleda u ono što je iznad.</p>`],
      ["Zašto nagore nije", `<p>Obrnuto bi bila adresa promenljive čiji okvir upravo nestaje. Na to mesto će sledeći poziv upisati svoje brojeve, kao u drugom programu. Prevodilac to odbija sa E0515; primer je na stranici <a href="../borrowing/index.html">Shared and exclusive borrows</a>.</p>`],
      ["Šta je prepisano", `<p>Adresa, i u ${code("checkout")} i u ${code("add")}. Broj ${code("sum")} je sve vreme jedan. Kako ista ${code("&mut")} može da se preda dalje, a da posle poziva opet važi, objašnjava <a href="../reborrowing/index.html">Reborrowing</a>.</p>`],
      ["Rezultat ili &mut", `<p>Za jedan broj je čitljivije vratiti ga: <code>sum = checkout(sum)</code>. Adresa se isplati kad je vrednost velika, kad se menja samo njen deo, ili kad funkcija već vraća nešto drugo. Tako radi ${code("read_line")}: tekst upisuje u tuđ ${code("String")}, a vraća broj pročitanih bajtova.</p>`],
    ],
    frames({ n }) {
      const s = 10 * n, sum = (x, o) => v("sum", x, o), ref = (name, o) => v(name, "adresa", { to: "run.sum", borrow: true, ...o }), out = (...more) => ({ name: "checkout", vars: [ref("total"), ...more] });
      return [
        at([run()], START, `Na račun treba dodati dostavu, i to iz funkcije koju zove druga funkcija.`),
        at([run(sum(s, ON))], "let mut sum = n * 10;", `Iznos je ${code(s)}. Ovo je jedino mesto na kome će stajati.`),
        at([run(sum(s)), { name: "checkout", vars: [ref("total", ON)] }], "checkout(&mut sum);", `U nov okvir ne ide ${code(s)}, nego <b>adresa</b> mesta na kome je. Strelica zato vodi u gornji okvir.`),
        at([run(sum(s)), out(v("fee", 5, ON))], "let fee = 5;", `${code("fee")} je lokalna promenljiva, i nestaće kad i ovaj okvir.`),
        at([run(sum(s)), out(v("fee", 5)), { name: "add", vars: [ref("target", ON), v("amount", 5, ON)] }], "add(total, fee);", `Treći okvir. Iznos dostave je prepisan kao broj, a iznos računa opet kao adresa. Obe strelice vode na isto mesto.`),
        at([run(sum(s + 5, ON)), out(v("fee", 5)), { name: "add", vars: [ref("target"), v("amount", 5)] }], "*target += amount;", `Upis kroz adresu preskače okvir u sredini i menja ${code("sum")}: sada je ${code(s + 5)}.`),
        at([run(sum(s + 5)), { name: "checkout", vars: [ref("total"), v("fee", 5)], gone: true }], "fn checkout(total: &mut i32) {", `Oba dublja okvira su gotova. Sa njima nestaju adrese i ${code("fee")}, a izmena ostaje, jer nije ni bila kod njih.`),
        at([], START, `Vraća se ${code(s + 5)}. Uporedi sa prvim programom: tamo je u nov okvir otišao broj, pa izmena nije mogla da se vrati.`, { answer: String(s + 5) }),
      ];
    },
  };

  // ---------- 4. vlasnik putuje ----------
  const owner = {
    id: "vlasnik", tab: "4. Vlasnik kroz okvir", name: "Vlasnik kroz okvir", file: "handed_over", title: "Niz ode u funkciju i vrati se", ...pic(260),
    lead: "Okvir nestaje, a niz napravljen u njemu ili predat njemu ne mora. Dovoljno je da vlasnik pre toga izađe iz okvira.",
    pro: "Elementi se ne prepisuju ni u odlasku ni u povratku", con: "Dok traje poziv, pozivalac niz nema",
    article: [
      ["Šta nestaje sa okvirom", `<p>Sve što okvir u tom trenutku još poseduje. Da ${code("doubled")} ne vrati ${code("items")}, blok na heap-u bi se oslobodio na njenom kraju. Pošto ga vrati, vlasnik je već kod pozivaoca, i nema šta da se pusti. Redosled puštanja kad je vrednosti više: <a href="../drop_order/index.html">Drop order</a>.</p>`],
      ["Koliko putuje", `<p>Adresa, dužina i kapacitet, ukupno 24 bajta, ma koliko brojeva bilo. Test <code>the_block_stays_when_the_owner_travels</code> poredi adresu bloka pre poziva, u funkciji i posle povratka: ista je.</p>`],
      ["Tri načina da funkcija dobije niz", `<table><thead><tr><th>parametar</th><th>u okvir stiže</th><th>posle poziva</th></tr></thead><tbody>
        <tr><td>${code("Vec<i32>")}</td><td>ceo vlasnik</td><td>pozivalac ga nema, osim ako mu se vrati</td></tr>
        <tr><td>${code("&mut [i32]")}</td><td>adresa i dužina</td><td>pozivalac vidi izmene</td></tr>
        <tr><td>${code("&[i32]")}</td><td>adresa i dužina</td><td>ništa se nije promenilo</td></tr></tbody></table>
        <p>Za posao iz ovog programa bi običan izbor bio ${code("&mut [i32]")}. Vlasnik se predaje kad ga funkcija zadržava ili od njega pravi nešto drugo; vidi <a href="../../rust_patterns/flexible_params/index.html">Flexible parameters</a>.</p>`],
    ],
    frames({ n }) {
      const one = Array.from({ length: n }, (_, i) => i + 1), two = one.map((x) => 2 * x), V = (name, o) => v(name, `ptr, len ${n}, cap ${n}`, { to: "h", ...o });
      const block = (cells, o = {}) => [{ id: "h", title: "brojevi", cells, cap: n, ...o }], lit = Object.fromEntries(one.map((_, i) => [i, "active"])), heap = (cells, o) => ({ heap: block(cells, o), count: [1, 0] }), away = v("list", "", { moved: true });
      return [
        at([run()], START, `Ovog puta se predaje nešto što ima i deo na heap-u.`),
        at([run(V("list", ON))], "let list: Vec<i32> = (1..=n).collect();", `Vlasnik je u okviru ${code("run")}, a brojevi su na heap-u.`, heap(one)),
        at([run(away), { name: "doubled", vars: [V("items", ON)] }], "let back = doubled(list);", `U nov okvir su prepisana tri broja: adresa, dužina i kapacitet. Vlasnik je sada ${code("items")}, a pozivalac niz više nema.`, heap(one)),
        at([run(away), { name: "doubled", vars: [V("items")] }], "*x *= 2;", `Funkcija menja brojeve tamo gde jesu. Heap ne zna u kom okviru je vlasnik.`, heap(two, { on: lit })),
        at([run(away, V("back", ON)), { name: "doubled", vars: [v("items", "", { moved: true })], gone: true }], "fn doubled(mut items: Vec<i32>) -> Vec<i32> {", `Vlasnik je prešao u ${code("back")}, pa tek onda okvir nestaje. U njemu nije ostalo ništa što bi trebalo osloboditi, i brojač ispod slike se nije pomerio.`, heap(two)),
        at([run(away, V("back"))], "back.iter().sum()", `Isti blok, isto mesto. Brojevi su sabrani: ${code(n * (n + 1))}.`, heap(two, { on: lit })),
        at([], START, `Nestaje i okvir ${code("run")}. On jeste imao vlasnika, pa se blok sada oslobađa, jednom.`, { heap: block([], FREED), count: [1, 1], answer: String(n * (n + 1)) }),
      ];
    },
  };

  // ---------- 5. E0434 ----------
  const ERR = "E0434: fn ne vidi promenljive funkcije oko sebe";
  const wrong = {
    id: "greska", tab: "5. E0434", name: "Tuđ okvir", file: "other_frame", fails: "E0434", title: "Napisana unutra, a ipak napolju", ...pic(260),
    lead: "Funkcija <code>cost</code> je napisana u telu funkcije <code>run</code>, odmah ispod promenljive koja joj treba. Ali okviri zavise od poziva, a ne od toga gde je šta napisano.",
    pro: "Sve što funkcija koristi vidi se u njenom potpisu", con: "Promenljiva mora da se preda, i kad je red iznad",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0434]: can't capture dynamic environment in a fn item</code>, uz savet <code>use the \`|| { ... }\` closure form instead</code>. „Dynamic environment“ su lokalne promenljive: njihovo mesto nastaje tek kad se ${code("run")} pozove.</p>`],
      ["Šta fn unutar funkcije ipak menja", `<p>Samo vidljivost imena: ${code("cost")} može da se pozove jedino iz ${code("run")}. ${code("const")} i ${code("static")} iz okolne funkcije sme da koristi, jer njihova vrednost ne zavisi od nekog poziva.</p>`],
      ["Kako se popravlja", `<ul><li>Dodaj parametar: <code>fn cost(count: i32, price: i32)</code>.</li>
        <li>Napiši zatvorenje: <code>let cost = |count: i32| count * price;</code>. Ono uz sebe nosi pogled na ${code("price")}, ili njegovu vrednost. Kako to izgleda u memoriji: <a href="../closures/index.html">Closures</a>.</li>
        <li>Ako se cena ne menja: <code>const PRICE: i32 = 30;</code>.</li></ul>`],
      ["Šta bi trebalo da postoji", `<p>Da bi ovo radilo, u okvir ${code("cost")} bi neko morao da upiše gde je ${code("price")}. Obična funkcija za to nema mesta, jer dobija samo ono što piše u potpisu. Zatvorenje je upravo to: funkcija i podaci koji idu uz nju.</p>`],
    ],
    frames({ n }) {
      const price = (o) => v("price", 30, o), cost = (...more) => ({ name: "cost", vars: [v("count", n), ...more] });
      return [
        at([run()], START, `Isti račun kao u drugom programu, sa cenom koja stoji u promenljivoj.`),
        at([run(price(ON))], "let price = 30;", `${code("price")} je u okviru ${code("run")}.`),
        at([run(price()), { name: "cost", vars: [v("count", n, ON)] }], "cost(n)", `Da se program prevede, poziv bi napravio okvir kao i svaki drugi. U njemu je samo ono što piše u potpisu: ${code("count")}.`),
        at([run(price()), cost(v("price", "nije ovde", BAD))], "count * price", `Računu treba ${code("price")}, a u ovom okviru je nema. Prevodilac staje ovde.`, { error: ERR }),
        at([run(price(BAD)), cost(v("price", "u tuđem okviru", BAD))], "fn cost(count: i32) -> i32 {", `Postoji okvir iznad, ali ${code("cost")} ne zna gde je: adresu nije dobila, jer je u potpisu nema. Zato treba ili parametar ili zatvorenje.`, { error: ERR, answer: "ne prevodi se: E0434" }),
      ];
    },
  };

  LC.start({
    title: "Function calls and stack frames", group: "Stack", home: "memory/index.html", strict: true,
    summary: "Gde stoje argumenti, lokalne promenljive i rezultat; okvir nastaje pri pozivu, nestaje pri povratku, a sledeći poziv koristi isto mesto.",
    main: { param: "n", number: true, arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "broj n", size: 4 }],
      presets: [{ label: "Osam", values: { n: "8" } }, { label: "Tri: popust veći od cene", values: { n: "3" } }, { label: "Jedan", values: { n: "1" } }],
      parse({ n }) {
        if (!/^\s*[1-9]\s*$/.test(n)) throw new Error("Broj od 1 do 9.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 9) }),
      valid: ({ n }, answer, { id }) => answer === { izgubljen: String(n), "dva-poziva": String(20 * n), adresa: String(10 * n + 5), vlasnik: String(n * (n + 1)), greska: "ne prevodi se: E0434" }[id],
    },
    scenes: [lost, twice, down, owner, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Šta uđe u okvir, i šta iz njega izađe",
      verdict: () => `<table><thead><tr><th>u potpisu</th><th>u nov okvir stiže</th><th>izmena se vidi kod pozivaoca</th></tr></thead><tbody>
        <tr><td>${code("x: i32")}</td><td>kopija broja</td><td>ne</td></tr>
        <tr><td>${code("x: &mut i32")}</td><td>adresa</td><td>da, odmah</td></tr>
        <tr><td>${code("x: Vec<i32>")}</td><td>vlasnik; blok na heap-u stoji</td><td>samo ako se vrati</td></tr>
        <tr><td>${code("-> T")}</td><td></td><td>da, ako se rezultat sačuva</td></tr></tbody></table>
        <p>Podrazumevaj prvi red i rezultat: funkcija uzme vrednosti i vrati novu. ${code("&mut")} uzmi kad bi vraćanje bilo nezgrapno, a vlasnika predaj kad ga funkcija zadržava. Brzina nije merena.</p>`,
      article: [
        ["Tri pitanja za svaki poziv", `<ol><li>Šta je prepisano u nov okvir: vrednost, adresa ili vlasnik?</li><li>Šta od toga funkcija menja: svoje ili tuđe?</li><li>Šta ostaje kad okvir nestane?</li></ol><p>Prvi program padne na trećem: ostao je samo rezultat, a njega niko nije uzeo.</p>`],
        ["Šta je izostavljeno", `<p>Kako prevodilac predaje i vraća velike strukture, i koliko je okvir tačno velik. To zavisi od računara i od optimizacije, i iz programa se ne vidi.</p>`],
        ["Povezane stranice", `<ul><li><a href="../recursion/index.html"><b>Recursion and stack overflow</b></a>: mnogo okvira iste funkcije, i šta biva kad za sledeći nema mesta.</li>
          <li><a href="../moves/index.html"><b>Move, clone and copy</b></a>: zašto broj ostaje i kod pozivaoca, a niz ne.</li>
          <li><a href="../borrowing/index.html"><b>Shared and exclusive borrows</b></a>: pravila za adrese koje idu u funkciju.</li>
          <li><a href="../threads/index.html"><b>Threads</b></a>: svaka nit ima svoj stack.</li>
          <li><a href="../panic_unwind/index.html"><b>Panic and unwinding</b></a>: okviri nestaju i kad funkcija ne stigne do kraja.</li><li><a href="../uninitialized_memory/index.html"><b>Uninitialized memory</b></a>: šta sme sa mestom u koje još ništa nije upisano.</li><li><a href="../return_values/index.html"><b>Returning large values</b></a>: gde nastane rezultat koji je prevelik za registar.</li><li><a href="../thread_stacks/index.html"><b>Thread stacks</b></a>: koliko mesta za okvire ima svaka nit.</li><li><a href="../register_arguments/index.html"><b>Arguments in registers</b></a>: isti pozivi u optimizovanom programu, gde okvir često ostane prazan.</li></ul>`],
        ["Dokumentacija", `<p>${doc("book/ch04-01-what-is-ownership.html", "What Is Ownership?")} (odeljak o stack-u i heap-u), ${doc("book/ch03-03-how-functions-work.html", "Functions")}, ${doc("reference/attributes/diagnostics.html#the-must_use-attribute", "must_use")} i ${doc("error_codes/E0434.html", "E0434")}.</p>`],
      ],
    },
  });
})();
