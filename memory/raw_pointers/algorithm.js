// Raw pointers: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, START = "pub fn run(n: i32) -> i32 {";
  /** Sirov pokazivač: isprekidana strelica, jer ne poseduje ono na šta pokazuje. */
  const raw = (name, to, o = {}) => v(name, "adresa", { borrow: true, to, ...o });
  const box = (name, o = {}) => v(name, "adresa", { to: "h", ...o });
  const block = (n, o = {}) => ({ id: "h", title: "broj, 4 bajta", cells: [n], ...o });
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;

  // ---------- 1. dve adrese ----------
  const two = {
    id: "adresa", tab: "1. Dve adrese", name: "Dve adrese istog mesta", file: "two_addresses", number: true, title: "*mut i32: dva puta za izmenu, i niko se ne buni", ...pic(230),
    lead: "Dve pozajmice <code>&amp;mut</code> iste vrednosti prevodilac odbija. Dve adrese iste vrednosti propušta. Razlika nije u memoriji, nego u tome ko odgovara za ispravnost.",
    pro: "Ista vrednost može da se menja sa više mesta", con: "Da je to u redu, zna samo onaj ko piše, i to mora da obrazloži",
    article: [
      ["Dva tipa", `<p>${code("*const T")} je adresa kroz koju se čita, a ${code("*mut T")} ona kroz koju se i piše. Zvezdica je deo imena tipa. Na slici je strelica isprekidana, kao kod pozajmice, jer ni pokazivač ne poseduje vrednost. U memoriji su oba ista kao ${code("&")}: osam bajtova sa brojem mesta.</p>`],
      ["Šta radi &raw mut", `<p>Pravi adresu pravo od promenljive, bez pozajmice između. Stariji zapis je ${code("&mut value as *mut i32")}: tu prvo nastane ${code("&mut")}, pa se pretvori. Rezultat je isti broj, ali za pozajmicu važe stroža pravila, makar trajala jedan red: na primer, ne sme da pokazuje na mesto koje nije poravnato.</p>`],
      ["Šta unsafe menja, a šta ne", `<p>Ne isključuje proveru pozajmica. Dozvoljava nekoliko radnji koje prevodilac ne ume da proveri, a čitanje i pisanje kroz sirov pokazivač je jedna od njih. Komentar ${code("// SAFETY:")} je dogovor, a ne deo jezika: tu piše zašto je radnja ispravna.</p>`],
      ["Adresa promenljive ne sme napolje", `<p>Funkcija koja vrati ${code("&raw mut value")} se prevede. Ovdašnji ${code("rustc")} 1.91 uz to javi upozorenje <code>a dangling pointer will be produced because the local variable \`value\` will be dropped</code>. Isto to sa ${code("&value")} je greška E0515. Upozorenje pomaže, ali prati samo jednu funkciju: adresu sačuvanu u strukturi ili predatu dalje ne prati niko.</p>`],
      ["Pravilo koje i dalje važi", `<p>Pokazivač ne ukida pravila za pozajmice koje postoje oko njega. Dok neka ${code("&mut")} još treba, kroz adresu koja nije nastala od nje ne sme ni da se čita ni da se piše; za ${code("&")} se ne sme pisati. Prevodilac to ne prijavi, a pri optimizaciji računa da je ispunjeno. Zato ovde pozajmica nema: i ${code("p")} i ${code("q")} dolaze pravo od ${code("value")}. Tačna granica pravila još nije konačno zapisana, i to piše i u ${doc("reference/behavior-considered-undefined.html", "Rust Reference")}.</p>`],
    ],
    frames({ n }) {
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Prazan okvir. U ovom programu je sve na stack-u, pa heap ostaje prazan." },
        { stack: [run(v("value", n, ON))], heap: [], count: [0, 0], hl: ["let mut value = n;"], say: `Obična promenljiva sa brojem ${code(n)}.` },
        { stack: [run(v("value", n), raw("p", "run.value", ON))], heap: [], count: [0, 0], hl: ["let p: *mut i32 = &raw mut value;"], say: `${code("p")} je adresa te promenljive. Za ovo ne treba ${code("unsafe")}: broj mesta sam po sebi ne može da pokvari ništa. Od ovog reda prevodilac više ne prati ko gleda u ${code("value")}.` },
        { stack: [run(v("value", n), raw("p", "run.value"), raw("q", "run.value", ON))], heap: [], count: [0, 0], hl: ["let q = p;"], say: `Adresa je ${code("Copy")}, pa sada postoje dve. Da je ${code("p")} pozajmica ${code("&mut")}, isti red bi je premestio, i ${code("p")} više ne bi važio. Druga ${code("&mut")} pored nje je greška E0499.` },
        { stack: [run(v("value", n + 1, ON), raw("p", "run.value"), raw("q", "run.value"))], heap: [], count: [0, 0], hl: ["*p += 1;"], say: `Tek kad se kroz adresu ide do vrednosti, treba ${code("unsafe")}. Tu se tvrdi: vrednost postoji, poravnata je, i niko drugi je sada ne dira.` },
        { stack: [run(v("value", (n + 1) * 2, ON), raw("p", "run.value"), raw("q", "run.value"))], heap: [], count: [0, 0], hl: ["*q *= 2;"], say: `Isto mesto, druga adresa. Izmena kroz ${code("q")} vidi ono što je upisao ${code("p")}. Ovde je ispravno, jer idu jedna za drugom, u istoj niti.` },
        { stack: [], heap: [], count: [0, 0], answer: String((n + 1) * 2), hl: ["*q *= 2;"], say: `Rezultat je ${code((n + 1) * 2)}. Okvir nestaje, i obe adrese sa njim. Da funkcija vrati adresu, ona bi pokazivala na okvir kojeg više nema. Uz pozajmicu je to greška, a ovde samo upozorenje, i to u najočiglednijim slučajevima.` },
      ];
    },
  };

  // ---------- 2. E0133 ----------
  const ERR = "E0133: čitanje kroz *const i32 traži unsafe";
  const without = {
    id: "bez_unsafe", tab: "2. E0133", name: "Čitanje bez unsafe", file: "no_unsafe", fails: "E0133", title: "Adresa može da se napravi, ali ne i da se koristi", ...pic(270),
    lead: "Ovaj program bi radio tačno. Prevodilac ga ipak odbija, jer iz tipa ne može da razlikuje ispravnu adresu od pokvarene.",
    pro: "Mesto na kome se nešto tvrdi bez provere uvek je obeleženo", con: "Odbijen je i kod koji je ispravan",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0133]: dereference of raw pointer is unsafe and requires unsafe function or block</code>. Napomena ispod nabraja razloge: <code>raw pointers may be null, dangling or unaligned; they can violate aliasing rules and cause data races</code>. Adresa, dakle, može da bude nula, da vodi u oslobođeno mesto ili da ne bude poravnata.</p>`],
      ["Zašto ga ne ubedi to što je value tu", `<p>Prevodilac proverava po tipovima. ${code("&i32")} u sebi nosi obećanje da vrednost postoji, a ${code("*const i32")} ne nosi ništa. Iz istog razloga ne pomaže ni to što je adresa napravljena dva reda iznad: pravilo je isto i kad stigne iz druge funkcije ili iz biblioteke pisane u jeziku C.</p>`],
      ["Šta sme bez unsafe", `<ul><li>Napraviti adresu i kopirati je.</li><li>Uporediti dve, pitati ${code("is_null()")}, ispisati je.</li><li>Pretvoriti pozajmicu u pokazivač.</li><li>Pretvoriti jedan pokazivač u drugi: ${code("cast()")}, ${code("cast_const()")}.</li></ul><p>Nazad, od pokazivača do vrednosti ili pozajmice, vodi samo ${code("unsafe")}.</p>`],
      ["Kako se popravlja", `<p>Najčešće tako što se ${code("*const i32")} zameni sa ${code("&i32")}. Ako pokazivač stvarno treba, čitanje se stavi u mali ${code("unsafe")} blok sa obrazloženjem, a on u funkciju koja spolja ne može da se zloupotrebi. Kako se to radi: ${`<a href="../../rust_patterns/safe_unsafe/index.html">Safe wrapper around unsafe</a>`}.</p>`],
    ],
    frames({ n }) {
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Prazan okvir. Ovoga puta ništa neće biti menjano, samo pročitano." },
        { stack: [run(v("value", n, ON))], heap: [], count: [0, 0], hl: ["let value = n;"], say: `Broj na stack-u, kao malopre.` },
        { stack: [run(v("value", n), raw("p", "run.value", ON))], heap: [], count: [0, 0], hl: ["let p: *const i32 = &raw const value;"], say: `Adresa za čitanje. Red je ispravan i u bezbednom kodu.` },
        { stack: [run(v("value", n), raw("p", "run.value", BAD))], heap: [], count: [0, 0], error: ERR, hl: ["let seen = *p;"], say: `Ovde prevodilac staje. Vrednost je tu i adresa je dobra, ali to vidimo mi, a ne on: tip ${code("*const i32")} to ne govori.` },
        { stack: [run(v("value", n), raw("p", "run.value"), v("seen", n, BAD))], heap: [], count: [0, 0], error: ERR, answer: "ne prevodi se: E0133", hl: ["seen + 1"], say: `Da se prevede, pročitao bi ${code(n)} i sve bi bilo u redu. Sledeći program ima istu takvu adresu, od istog tipa, a čitanje kroz nju bi bilo greška. Prevodilac ih ne razlikuje, pa za oba traži da neko preuzme odgovornost.` },
      ];
    },
  };

  // ---------- 3. posle kraja ----------
  const after = {
    id: "posle_kraja", tab: "3. Vrednost ode", name: "Adresa preživi vrednost", file: "after_drop", title: "Pokazivač ne drži vrednost u životu", ...pic(270),
    lead: "Vrednost je oslobođena, a adresa i dalje stoji u promenljivoj, neizmenjena. Program se prevodi, i ništa u njoj ne govori da je zastarela.",
    pro: "Sama adresa je bezopasna dok se kroz nju ne čita", con: "Ne može da se proveri da li još važi",
    article: [
      ["Sa pozajmicom se ne bi prevelo", `<p>Kad je ${code("p")} tipa ${code("&i32")} i kasnije se još čita, ${code("drop(boxed)")} je greška E0505: <code>cannot move out of \`boxed\` because it is borrowed</code>. To je program sa stranice <a href="../borrowing/index.html">Shared and exclusive borrows</a>. Sirov pokazivač tu vezu nema, pa nema ni greške.</p>`],
      ["Zašto is_null ne pomaže", `<p>Proverava samo da li je broj nula. Oslobađanje ne prolazi kroz pokazivače koji negde postoje i ne upisuje nulu u njih; ko bi i znao gde su sve? Zato ${code("null: false")} znači samo „nije nula“, a nikako „ispravan je“. Isto važi i za ${code("as_ref()")}, koji od nule napravi ${code("None")}, a od stare adrese pokvarenu pozajmicu.</p>`],
      ["Šta bi se desilo pri čitanju", `<p>Nedefinisano ponašanje: jezik ne propisuje ništa. Na istom mestu možda još stoji stari broj, možda nečiji tuđi, a prevodilac sme i da ceo taj deo programa sredi kao da se nikad ne izvršava. Zato takvog reda u programu nema, i stranica ga ne pokreće: šta god da ispiše, ne bi dokazao ništa.</p>`],
      ["Ko bi to našao", `<p>Miri, alat koji izvršava program i prati svaki pristup memoriji. On prijavi čitanje oslobođenog mesta čak i kad bi običan program slučajno ispisao tačan broj. Traži posebno izdanje prevodioca (nightly), i na ovom računaru nije instaliran, pa programi sa ove stranice njime nisu provereni.</p>`],
    ],
    frames({ n }) {
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: ["pub fn run(n: i32) -> String {"], say: "Prazan okvir. Broj će sada biti na heap-u, da može da nestane pre kraja funkcije." },
        { stack: [run(box("boxed", ON))], heap: [block(n)], count: [1, 0], hl: ["let boxed = Box::new(n);"], say: `Vlasnik je ${code("boxed")}: puna strelica.` },
        { stack: [run(box("boxed"), raw("p", "h", ON))], heap: [block(n)], count: [1, 0], hl: ["let p: *const i32 = &raw const *boxed;"], say: `U ${code("p")} je ista adresa, ali bez vlasništva. ${code("boxed")} za nju ne zna.` },
        { stack: [run(box("boxed"), raw("p", "h"), v("before", n, ON))], heap: [block(n)], count: [1, 0], hl: ["let before = unsafe { *p };"], say: `Dok vlasnik postoji, čitanje je ispravno, i komentar ${code("// SAFETY:")} to tvrdi za <b>ovaj</b> red. Za neki kasniji red ne bi važio.` },
        { stack: [run(v("boxed", "", { moved: "pušteno" }), raw("p", "h", { bad: true, ...BAD }), v("before", n))], heap: [block(n, { freed: true })], count: [1, 1], hl: ["drop(boxed);"], say: `Vlasnik odlazi i mesto je oslobođeno. U ${code("p")} se nije promenio nijedan bit, a pokazuje na nešto što više nije naše. To je viseći pokazivač.` },
        { stack: [run(v("boxed", "", { moved: "pušteno" }), raw("p", "h", { bad: true }), v("before", n), v("null", "false", BAD))], heap: [block(n, { freed: true })], count: [1, 1], hl: ["let null = p.is_null();"], say: `Pitanje „da li je nula“ je dozvoljeno i posle toga, jer se kroz adresu ne ide. Odgovor je ${code("false")}. Za pitanje „da li još važi“ funkcija ne postoji.` },
        { stack: [], heap: [block(n, { freed: true })], count: [1, 1], answer: `${n}, null: false`, hl: ['format!("{before}, null: {null}")'], say: `Program je ispravan samo zato što posle ${code("drop")} niko ne čita kroz ${code("p")}. Da to neko sutra dopiše, prevodilac bi ćutao.` },
      ];
    },
  };

  // ---------- 4. predaja ----------
  const RUN = "let p = open(n);";
  const handover = {
    id: "predaja", tab: "4. Predaja", name: "into_raw i from_raw", file: "handover", number: true, title: "Vlasnik ode, vrednost ostane, pa se vlasnik vrati", ...pic(300),
    lead: "<code>Box::into_raw</code> skine vlasnika sa vrednosti, a <code>Box::from_raw</code> ga vrati. Između je vrednost na heap-u bez ijednog vlasnika, i svako za nju zna samo po adresi.",
    pro: "Vrednost može da prođe kroz kod koji ne zna za Box", con: "Vraćanje mora da se desi tačno jednom, a to niko ne broji",
    article: [
      ["Čemu služi", `<p>Biblioteci u jeziku C se preda adresa, a ona je kasnije vrati, na primer kao argument funkcije koju poziva kad posao bude gotov. C ne zna šta je ${code("Box")}, pa se predaja razlaže na dva poteza. Par funkcija kao ${code("open")} i ${code("close")} je uobičajen oblik takve biblioteke.</p>`],
      ["Šta se u memoriji pomeri", `<p>Ništa. ${code("into_raw")} vrati istu adresu koju je ${code("Box")} držao, samo se pri nestanku ${code("Box")}-a više ne zove oslobađanje. ${code("from_raw")} od te adrese opet napravi vlasnika. Test ${code("the_handover_moves_nothing")} proverava da je adresa ista pre, između i posle.</p>`],
      ["Tri načina da se pogreši", `<ul><li><b>Dva puta</b> ${code("from_raw")} iste adrese: dva vlasnika, i isto mesto oslobođeno dvaput. Dokumentacija baš to navodi kao primer.</li>
        <li><b>Nijednom:</b> memorija ostaje zauzeta. To je sledeći program.</li>
        <li><b>Tuđa adresa:</b> ${code("from_raw")} sme samo na mesto koje je zauzeto onako kako to radi ${code("Box")}. Adresa promenljive sa stack-a, ili ona koju je dao ${code("malloc")} iz jezika C, ne sme.</li></ul>
        <p>Prva i treća su nedefinisano ponašanje. Druga nije.</p>`],
      ["Zašto je close unsafe fn, a open nije", `<p>${code("open")} ne može da se pozove pogrešno. ${code("close")} može, sa bilo kojom adresom, pa uslov piše pod ${code("# Safety")}, a pozivalac ga potvrđuje u svom ${code("unsafe")} bloku. Druge vrste vlasnika imaju isti par: ${code("Rc::into_raw")}, ${code("Arc::into_raw")}, ${code("CString::into_raw")}, i svaki se vraća svojim ${code("from_raw")}.</p>`],
    ],
    frames({ n }) {
      const p = (o) => raw("p", "h", o), m = n + 1;
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Prazan okvir." },
        { stack: [run(), { name: "open", vars: [box("boxed", ON)] }], heap: [block(n)], count: [1, 0], hl: [RUN, "let boxed = Box::new(n);"], say: `${code("open")} pravi vrednost na heap-u, sa običnim vlasnikom. Da se funkcija ovde završi, vrednost bi nestala sa njim.` },
        { stack: [run(p(ON)), { name: "open", vars: [v("boxed", "", { moved: "predato" })] }], heap: [block(n)], count: [1, 0], hl: ["Box::into_raw(boxed)"], say: `${code("Box")} je potrošen, ali vrednost nije oslobođena. Napolje izlazi samo adresa. Puna strelica je nestala: ovaj blok sada <b>nema vlasnika</b>.` },
        { stack: [run(p())], heap: [block(m, { on: ["active"] })], count: [1, 0], hl: ["unsafe { *p += 1 };"], say: `Vrednost i dalje postoji, pa se kroz adresu menja: ${code(m)}. Umesto ovog reda bi u stvarnom programu radila tuđa biblioteka.` },
        { stack: [run(p()), { name: "close", vars: [raw("p", "h", ON)] }], heap: [block(m)], count: [1, 0], hl: ["let last = unsafe { close(p) };", "unsafe fn close(p: *mut i32) -> i32 {"], say: `Adresa se predaje funkciji ${code("close")}. Kopirana je, pa i ${code("run")} i dalje ima svoju. Zato „samo jednom“ ne može da čuva prevodilac.` },
        { stack: [run(p()), { name: "close", vars: [raw("p", "h"), box("back", ON)] }], heap: [block(m)], count: [1, 0], hl: ["let back = unsafe { Box::from_raw(p) };"], say: `Vlasnik je opet tu, i puna strelica sa njim. Od ovog reda se o oslobađanju brine Rust, kao da pokazivača nije ni bilo.` },
        { stack: [run(raw("p", "h", { bad: true, ...BAD }), v("last", m, ON))], heap: [block(m, { freed: true })], count: [1, 1], hl: ["*back"], say: `Broj je prepisan kao rezultat, ${code("back")} je nestao, i mesto je oslobođeno. Adresa ${code("p")} u ${code("run")} je sada zastarela, i sme samo da se zaboravi.` },
        { stack: [], heap: [block(m, { freed: true })], count: [1, 1], answer: String(m * 2), hl: ["last * 2"], say: `Rezultat je ${code(m * 2)}. Jedno traženje, jedno oslobađanje: svakom ${code("into_raw")} odgovara tačno jedan ${code("from_raw")}.` },
      ];
    },
  };

  // ---------- 5. curenje ----------
  const leak = {
    id: "curenje", tab: "5. Curenje", name: "from_raw koji nedostaje", file: "leak", number: true, title: "Adresa nestane, a vrednost ostane zauzeta", ...pic(270),
    lead: "Isti početak, a niko ne vrati vlasnika. Program se prevodi bez upozorenja, radi tačno, i na heap-u ostavi vrednost do koje više ne vodi nijedna adresa.",
    pro: "Ispravno, bez ikakve opasnosti po druge podatke", con: "Zauzeto mesto ostaje do kraja programa, a to se ne vidi ni u jednoj poruci",
    article: [
      ["Zašto to nije nedefinisano ponašanje", `<p>Niko ne čita ono što ne sme. Memorije ima manje, i to je sve. Zbog toga ${code("into_raw")} nije ${code("unsafe")}: sam po sebi može samo da izazove curenje, a Rust to ne računa u povrede bezbednosti. Do istog se stiže i potpuno bez pokazivača, krugom od ${code("Rc")}-ova, na stranici <a href="../rc_counts/index.html#krug">Rc, cycles and Weak</a>.</p>`],
      ["Kada upozorenje ipak stigne", `<p>Ako se rezultat ${code("into_raw")} uopšte ne sačuva, prevodilac javi <code>unused return value of \`Box::&lt;T&gt;::into_raw\` that must be used</code>, sa napomenom <code>losing the pointer will leak memory</code>. Čim se adresa stavi u promenljivu, smatra se da neko zna šta radi.</p>`],
      ["Kad je curenje namerno", `<p>Podešavanje koje se učita jednom i treba do kraja programa. Za to postoji ${code("Box::leak")}: vraća ${code("&'static mut T")}, pa posle nema ni pokazivača ni ${code("unsafe")}. O tome je <a href="../static_memory/index.html">Static memory</a>.</p>`],
      ["Kako da se ne zaboravi", `<p>Adresa se odmah stavi u strukturu čiji ${code("drop")} zove ${code("from_raw")}. Tada je opet svejedno kojim putem se iz funkcije izađe. To je <a href="../../rust_patterns/raii_guard/index.html">RAII guard</a>.</p>`],
    ],
    frames({ n }) {
      const gone = v("boxed", "", { moved: "predato" });
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Prazan okvir." },
        { stack: [run(box("boxed", ON))], heap: [block(n)], count: [1, 0], hl: ["let boxed = Box::new(n);"], say: `Vrednost na heap-u, sa vlasnikom.` },
        { stack: [run(gone, raw("p", "h", ON))], heap: [block(n)], count: [1, 0], hl: ["let p = Box::into_raw(boxed);"], say: `Vlasnika više nema. Od ovog reda na heap-u stoji nešto što neko mora da vrati rukom.` },
        { stack: [run(gone, raw("p", "h"), v("seen", n, ON))], heap: [block(n)], count: [1, 0], hl: ["let seen = unsafe { *p };"], say: `Broj je pročitan, i posao je obavljen. Ovde se lako pomisli da je to sve.` },
        { stack: [run(gone, raw("p", "h", BAD), v("seen", n))], heap: [block(n)], count: [1, 0], hl: ["seen + 1"], say: `Poslednji red. ${code("p")} je običan broj na stack-u, pa sa krajem funkcije nestaje bez ikakvog posla. Nema ${code("drop")}-a koji bi išta oslobodio.` },
        { stack: [], heap: [block(n, BAD)], count: [1, 0, "izgubljeno 1"], answer: String(n + 1), hl: ["seen + 1"], say: `Rezultat je tačan, ${code(n + 1)}, a brojač kaže: traženo 1, oslobođeno 0. Do bloka više ne vodi nijedna strelica, pa ga niko i ne može vratiti. U petlji bi se ovo skupljalo sa svakim pozivom.` },
      ];
    },
  };

  // ---------- 6. NonNull ----------
  const H = 270, wide = { name: "plain: 16 bajtova", fields: [{ t: "ima ga", size: 8 }, { t: "adresa", size: 8 }] }, full = { name: "full: 8 bajtova", fields: [{ t: "adresa", size: 8 }] }, none = { name: "none: 8 bajtova", fields: [{ t: "0", size: 8 }] };
  const hot = (r) => ({ ...r, fields: r.fields.map((x) => ({ ...x, ...ON })) });
  const nonNull = {
    id: "nonnull", tab: "6. NonNull", name: "NonNull", file: "non_null", title: "Kad adresa nije nula, nula može da znači None", height: H + 34 + 3 * 52,
    lead: "Sirov pokazivač sme da bude nula, i ništa te ne tera da to proveriš. <code>NonNull&lt;T&gt;</code> obećava da nije, pa slobodna nula dobija novo značenje: <code>None</code>.",
    pro: "„Nema ga“ se vidi u tipu, a ne košta nijedan bajt", con: "Obećava samo da adresa nije nula, a ne i da važi",
    article: [
      ["Odakle ušteda", `<p>${code("*mut T")} dozvoljava svaki broj, i nulu. Zato ${code("Option")} oko njega mora da doda oznaku, a zbog poravnanja ona zauzme svih osam bajtova. Kod ${code("NonNull")} nula ne može da se pojavi, pa prevodilac njom zapiše ${code("None")}. Isti potez radi i kod ${code("Box")} i ${code("&")}, i nacrtan je na stranici <a href="../enum_size/index.html">Option and enum size</a>. Sve veličine proverava test ${code("sizes")}.</p>`],
      ["NonNull::new i new_unchecked", `<p>${code("new")} proveri nulu i vrati ${code("Option")}. Od tada to više niko ne mora da proverava, jer se zna iz tipa. ${code("new_unchecked")} preskače proveru, i zato je ${code("unsafe")}.</p>`],
      ["Šta NonNull ne obećava", `<p>Da na adresi nečega ima. Program iz tabu 3 bi i sa ${code("NonNull")} imao viseći pokazivač. Zato i ${code("*p.as_ptr()")} i dalje traži ${code("unsafe")}.</p>`],
      ["Gde se sreće", `<p>Dokumentacija kaže da na njemu stoje ${code("Box")}, ${code("Rc")}, ${code("Arc")}, ${code("Vec")} i ${code("LinkedList")}. Kaže i ovo: ako nisi siguran da ti treba ${code("NonNull")}, uzmi ${code("*mut T")}. Razlog je što ${code("NonNull")} dopušta i neke zamene životnih vekova koje ${code("*mut T")} ne dopušta (kovarijantan je), pa kod tipova koji menjaju sadržaj treba dodatna pažnja.</p>`],
    ],
    frames({ n }) {
      const p = (o) => v("plain", "Some(adresa)", { borrow: true, to: "run.value", ...o }), f = (o) => v("full", "Some(adresa)", { borrow: true, to: "run.value", ...o }), z = (o) => v("none", "None", o), val = (k, o) => v("value", k, o);
      return [
        { stack: [run()], heap: [], count: [0, 0], bytes: [], hl: ["pub fn run(n: i32) -> String {"], say: "Prazan okvir. Ispod crteža se prate bajtovi tri vrednosti." },
        { stack: [run(val(n, ON))], heap: [], count: [0, 0], bytes: [], hl: ["let mut value = n;"], say: `Broj na koji će sve adrese pokazivati.` },
        { stack: [run(val(n), p(ON))], heap: [], count: [0, 0], bytes: [hot(wide)], hl: ["let plain: Option<*mut i32> = Some(&raw mut value);"], say: `${code("Option")} oko običnog pokazivača. Nula je dozvoljena adresa, pa „nema ga“ mora da se zapiše posebno. Vrednost je dvostruko šira.` },
        { stack: [run(val(n), p(), f(ON))], heap: [], count: [0, 0], bytes: [wide, hot(full)], hl: ["let full: Option<NonNull<i32>> = NonNull::new(&raw mut value);"], say: `${code("NonNull::new")} pogleda da li je nula. Nije, pa dobijamo ${code("Some")}. U memoriji je to samo adresa, bez oznake.` },
        { stack: [run(val(n), p(), f(), z(ON))], heap: [], count: [0, 0], bytes: [wide, full, hot(none)], hl: ["let none: Option<NonNull<i32>> = NonNull::new(null_mut());"], say: `Za adresu nula ${code("new")} vraća ${code("None")}, a zapisuje se baš tom nulom. Provera je obavljena jednom, a tip je pamti.` },
        { stack: [run(val(n + 1, ON), p(), f(), z())], heap: [], count: [0, 0], bytes: [wide, full, none], hl: ["unsafe { *p.as_ptr() += 1 };"], say: `Do adrese se dolazi tek pošto se ${code("Option")} raspakuje, pa nula ne može da promakne. Da vrednost postoji, i dalje tvrdi ${code("unsafe")}.` },
        { stack: [], heap: [], count: [0, 0], bytes: [], answer: `${n + 1}, 16 i 8`, hl: ["let sizes = (size_of_val(&plain), size_of_val(&none));", 'format!("{value}, {} i {}", sizes.0, sizes.1)'], say: `Prevodilac potvrđuje veličine: 16 bajtova sa običnim pokazivačem, 8 sa ${code("NonNull")}. U lancu čvorova je ta razlika u svakom čvoru.` },
      ];
    },
    draw: (f) => [...LC.memory(f, H), ...LC.byteRows(f.bytes, H)],
  };

  LC.start({
    title: "Raw pointers", group: "Borrowing", home: "memory/index.html", strict: true,
    summary: "Adresa bez pravila koja važe za pozajmice: ko sme da je napravi, ko da čita kroz nju, i ko oslobađa vrednost kad vlasnika nema.",
    main: { param: "n", number: false, arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "broj", size: 4 }],
      presets: [{ label: "Sedam", values: { n: "7" } }, { label: "Nula", values: { n: "0" } }, { label: "Četrdeset dva", values: { n: "42" } }],
      parse({ n }) {
        if (!/^\d{1,2}$/.test(n.trim())) throw new Error("Ceo broj od 0 do 99.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: Math.floor(rnd() * 100) }),
      valid: ({ n }, answer, { id }) => answer === { adresa: `${2 * n + 2}`, bez_unsafe: "ne prevodi se: E0133", posle_kraja: `${n}, null: false`, predaja: `${2 * n + 2}`, curenje: `${n + 1}`, nonnull: `${n + 1}, 16 i 8` }[id],
    },
    scenes: [two, without, after, handover, leak, nonNull],
    compare: {
      tab: "Pravila", verdictTitle: "Adresa ništa ne obećava, pa obećava onaj ko piše",
      verdict: () => `<p>U memoriji su ${code("&T")}, ${code("*const T")} i ${code("Box<T>")} isti: osam bajtova sa adresom. Razlikuju se po tome šta tip tvrdi, i šta se zato sme bez ${code("unsafe")}.</p>
        <table><thead><tr><th></th><th><code>&amp;T</code>, <code>&amp;mut T</code></th><th><code>*const T</code>, <code>*mut T</code></th><th><code>NonNull&lt;T&gt;</code></th><th><code>Box&lt;T&gt;</code></th></tr></thead><tbody>
        <tr><td>vrednost sigurno postoji</td><td>da</td><td>ne</td><td>ne</td><td>da</td></tr>
        <tr><td>može da bude nula</td><td>ne</td><td>da</td><td>ne</td><td>ne</td></tr>
        <tr><td>dva puta za izmenu odjednom</td><td>ne</td><td>da, uz obrazloženje</td><td>da, uz obrazloženje</td><td>ne</td></tr>
        <tr><td>oslobađa vrednost</td><td>ne</td><td>ne</td><td>ne</td><td>da</td></tr>
        <tr><td>čitanje bez <code>unsafe</code></td><td>da</td><td>ne</td><td>ne</td><td>da</td></tr>
        <tr><td><code>Copy</code></td><td><code>&amp;T</code> da, <code>&amp;mut T</code> ne</td><td>da</td><td>da</td><td>ne</td></tr></tbody></table>
        <ul><li><b>Pravljenje</b> adrese je bezbedno, <b>čitanje i pisanje</b> kroz nju traži ${code("unsafe")} (E0133).</li>
        <li><b>Pre svakog</b> ${code("*p")} neko mora da zna četiri stvari: vrednost postoji, u njoj je ispravan podatak, adresa je poravnata, i nijedna pozajmica tu ne tvrdi suprotno.</li>
        <li><b>Svakom</b> ${code("into_raw")} pripada tačno jedan ${code("from_raw")}. Nijedan je curenje, a dva su nedefinisano ponašanje.</li></ul>`,
      article: [
        ["Kad ti stvarno treba", `<ul><li><b>Granica sa drugim jezikom.</b> Funkcije iz jezika C primaju i vraćaju pokazivače.</li>
          <li><b>Struktura u kojoj dva mesta znaju za isti čvor</b>, na primer pokazivač na poslednji čvor lanca čiji je vlasnik prethodni čvor. I tu prvo probaj <a href="../../rust_patterns/arena_indices/index.html">Arena indices</a>: indeks umesto adrese ne traži ${code("unsafe")}.</li>
          <li><b>Sopstveni</b> ${code("Vec")} <b>ili</b> ${code("Rc")}, gde se memorija traži i oslobađa rukom.</li></ul>
          <p>Za običan program je odgovor skoro uvek pozajmica, ${code("Box")}, ${code("Rc")} ili indeks. Ako je razlog samo „prevodilac ne da“, pokazivač neće ispraviti grešku, nego će je sakriti.</p>`],
        ["Adresa i nit", `<p>Pokazivač ne sme sam u drugu nit: <code>\`*mut i32\` cannot be sent between threads safely</code>, E0277. Prevodilac ne zna ko ga još ima. Tip koji ga čuva i ume da garantuje ispravnost to izjavi sa ${code("unsafe impl Send")}, i preuzima odgovornost.</p>`],
        ["Računanje sa adresama", `<p>${code("p.add(2)")} pomera za dva <b>elementa</b>, dakle osam bajtova kod ${code("i32")} (test ${code("add_steps_over_whole_elements")}). I sam taj račun traži ${code("unsafe")}: rezultat mora da ostane unutar istog bloka ili odmah iza njegovog kraja. ${code("wrapping_add")} ne traži, ali ni on ne daje pravo da se kroz rezultat čita.</p>`],
        ["Povezane stranice", `<ul><li><a href="../temporaries/index.html"><b>Temporaries</b></a>: zašto adresa uzeta od vrednosti bez imena prestane da važi na kraju reda.</li><li><a href="../borrowing/index.html"><b>Shared and exclusive borrows</b></a>: pravila koja ovde ne čuva niko.</li>
          <li><a href="../../rust_patterns/safe_unsafe/index.html"><b>Safe wrapper around unsafe</b></a>: gde stoji dokaz, i kako da spolja ne može da se pokvari.</li>
          <li><a href="../box_list/index.html"><b>Box and linked nodes</b></a>: lanac u kome je svaka adresa i vlasnik.</li>
          <li><a href="../self_reference/index.html"><b>Self-referential struct</b></a>: jedan od slučajeva zbog kojih se pokazivač poželi, i zašto ni on ne pomaže kad se struktura preseli.</li>
          <li><a href="../enum_size/index.html"><b>Option and enum size</b></a>: slobodna vrednost umesto oznake.</li><li><a href="../memory_leaks/index.html"><b>Memory leaks</b></a>: šta ostane na heap-u kad vlasništvo niko ne preuzme nazad.</li><li><a href="../uninitialized_memory/index.html"><b>Uninitialized memory</b></a>: druga tvrdnja koju čuva onaj ko piše: da je vrednost već upisana.</li><li><a href="../variance/index.html"><b>PhantomData and variance</b></a>: kako tip sa pokazivačem vrati provere koje je adresa izgubila.</li><li><a href="../alignment/index.html"><b>Alignment</b></a>: adresa može da bude naša i upisana, a da se sa nje ipak ne sme čitati.</li><li><a href="../packed_transparent/index.html"><b>repr(packed) and repr(transparent)</b></a>: adresa polja koje nije poravnato, preko <code>&amp;raw</code> i <code>read_unaligned</code>.</li><li><a href="../use_after_free/index.html"><b>Use after free</b></a>: zašto je stara adresa najopasnija baš kad na njoj opet nešto stoji.</li><li><a href="../c_strings/index.html"><b>CString and foreign code</b></a>: adresa koja se predaje jeziku C, i vlasnik koji mora da je nadživi.</li><li><a href="../aliasing_rules/index.html"><b>Aliasing rules</b></a>: zašto dve sirove adrese istog mesta smeju, a dva <code>&mut</code> napravljena od njih ne smeju.</li></ul>`],
        ["Dokumentacija", `<p>${doc("book/ch20-01-unsafe-rust.html", "Unsafe Rust")}, ${doc("std/primitive.pointer.html", "Primitive pointer")}, ${doc("std/ptr/index.html", "std::ptr")}, ${doc("std/ptr/struct.NonNull.html", "NonNull")}, ${doc("std/boxed/struct.Box.html#method.into_raw", "Box::into_raw")}, ${doc("reference/behavior-considered-undefined.html", "Behavior considered undefined")} i ${doc("error_codes/E0133.html", "E0133")}.</p>`],
      ],
    },
  });
})();
