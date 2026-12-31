// CString and foreign code: stanja memorije red po red, i bajtovi niza koji puni C. Crteži su iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FOUND = { state: "found" }, FREED = { freed: true }, NUL = "\\0";
  const START = "pub fn run(text: &str) -> String {", STOP = "kraj";
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  const link = (page, t) => `<a href="../${page}">${t}</a>`;
  const span = (at, len, state) => Object.fromEntries(Array.from({ length: len }, (_, i) => [at + i, state]));
  /** CString: adresa i dužina zajedno sa nulom, bez kapaciteta. */
  const cstr = (name, n, to, o) => v(name, `ptr, len ${n + 1}`, { to, size: 16, ...o });
  const ptr = (name, to, o) => v(name, "adresa", { to, borrow: true, ...o });
  const block = (id, title, cells, o = {}) => ({ id, title, cells: [...cells], ...o });
  const z = (t) => [...t, NUL];
  const frame = (stack, heap, count, hl, say, o = {}) => ({ stack, heap, count, hl: [hl].flat(), say, ...o });
  const NAME = 'let owned = CString::new(text)';

  // ---------- 1. nula na kraju ----------
  const zeroEnd = {
    id: "nula", tab: "1. Nula na kraju", name: "CString::new", file: "zero_end", title: "Dužina koja nigde ne piše", ...pic(260),
    lead: "Tekst u Rustu zna svoju dužinu. Funkcija iz jezika C dobija samo adresu, i čita dok ne naiđe na bajt nula. <code>CString</code> je tekst kome je ta nula dodata, i koji pamti da je tu.",
    pro: "Svaka funkcija iz jezika C ga razume", con: "Nov blok i prepisana slova, a dužinu C svaki put broji od početka",
    article: [
      ["Dva načina da se kaže gde je kraj", `<table><thead><tr><th></th><th>${code("String")}, ${code("&str")}</th><th>tekst u jeziku C</th></tr></thead><tbody>
        <tr><td>kraj</td><td>broj pored adrese</td><td>bajt nula iza poslednjeg slova</td></tr>
        <tr><td>dužina</td><td>pročita se</td><td>prebroji se</td></tr>
        <tr><td>nula u sredini</td><td>znak kao svaki drugi</td><td>kraj teksta</td></tr></tbody></table>
        <p>Pogled sa brojem je nacrtan na stranici ${link("string_slices/index.html", "String slices")}.</p>`],
      ["Šta radi CString::new", `<p>Prepiše slova u nov blok i doda nulu. Od ${code("&str")} odmah traži mesto i za nju: za 5 slova 6 bajtova, jednim traženjem (test <code>one_block_with_room_for_the_zero</code>). Prima i ${code("String")} i ${code("Vec<u8>")}; tada preuzme njihov blok i po potrebi ga produži.</p>`],
      ["Zašto nema kapacitet", `<p>${code("CString")} se posle pravljenja ne dopisuje, pa višak nema čemu da služi. Zato je 16 bajtova, a ne 24 kao ${code("String")} (test <code>sizes</code>).</p>`],
      ["Kako se poziva tuđa funkcija", `<p>Blok ${code('unsafe extern "C"')} navodi potpis, i autor bloka tvrdi da je tačan. Prevodilac ne može da proveri ni potpis ni šta funkcija radi, pa je i poziv u ${code("unsafe")}. ${code("strlen")} je iz standardne biblioteke jezika C, sa kojom je Rust program na ovom sistemu ionako povezan.</p>`],
      ["Šta tačno tvrdi SAFETY", `<p>Tri stvari: na adresi je tekst, na kraju mu je nula, i vlasnik će postojati dok funkcija radi. Prve dve garantuje tip ${code("CString")}. Treću ne garantuje niko, i o njoj je četvrti program.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, h = (o) => [block("h", "slova i nula", z(t), o)], name = (o) => cstr("owned", n, "h", o), P = "let p = owned.as_ptr();", CALL = "let n = unsafe { strlen(p) };";
      return [
        frame([run()], [], [0, 0], START, `Funkcija ${code("strlen")} iz jezika C prima samo adresu, bez dužine. Treba joj predati tekst koji ume da pročita.`),
        frame([run(name(ON))], h({ on: { [n]: "active" } }), [1, 0], NAME, `Slova su prepisana u nov blok, a iza njih je dodata nula, ovde ${code(NUL)}. U ${code("len")} je ubrojana i ona: ${code(n + 1)}.`),
        frame([run(name(), ptr("p", "h", ON))], h(), [1, 0], P, `Za jezik C ostaje samo adresa. Dužina iz ${code("owned")} ovim putem ne ide.`),
        frame([run(name(), ptr("p", "h")), { name: "strlen", vars: [ptr("s", "h", ON), v("prebrojano", 0)] }], h({ on: { 0: "active" } }), [1, 0], CALL, `Tuđa funkcija kreće od prvog slova. Koliko ih ima, ne zna.`),
        frame([run(name(), ptr("p", "h")), { name: "strlen", vars: [ptr("s", "h"), v("prebrojano", n, FOUND)] }], h({ on: { ...span(0, n, "active"), [n]: "found" } }), [1, 0], CALL, `Ide bajt po bajt, i staje na nuli. Prebrojano je ${code(n)}. Da nule nema, nastavila bi dalje, preko kraja bloka.`),
        frame([run(name(), ptr("p", "h"), v("n", n), v("all", n + 1, ON))], h({ on: span(0, n + 1, "active") }), [1, 0], "let all = owned.as_bytes_with_nul().len();", `Rust dužinu ne broji, nego je pročita, i kod njega je nula uračunata. Otuda razlika od jednog bajta.`),
        frame([], h(FREED), [1, 1], 'format!("slova {n}, bajtova {all}")', `${code("owned")} nestaje na kraju funkcije, i tek tada adresa ${code("p")} prestaje da važi. Poziv je bio pre toga.`, { answer: `slova ${n}, bajtova ${n + 1}` }),
      ];
    },
  };

  // ---------- 2. E0308 ----------
  const E308 = "E0308: traži se *const i8, a ovo je *const u8";
  const plain = {
    id: "bez_nule", tab: "2. E0308", name: "Adresa običnog teksta", file: "plain_str", fails: "E0308", title: "Tip se slučajno ne slaže, a razlog je dublji", ...pic(300),
    lead: "Zašto ne predati pravo <code>owned.as_ptr()</code> od <code>String</code>-a? Prevodilac to odbije zbog tipa. Poruka lako navede na pogrešnu popravku, pa slika pokazuje šta bi se desilo posle nje.",
    pro: "Greška se vidi pre nego što C pročita ijedan bajt", con: "Poruka govori o znaku broja, a ne o nuli koja nedostaje",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0308]: mismatched types</code>, i uz to <code>expected raw pointer \`*const i8\`, found raw pointer \`*const u8\`</code>. O nuli ne piše ništa.</p>`],
      ["Pogrešna popravka", `<p>${code("p.cast()")} umiri prevodioca i napravi stvarnu grešku. ${code("strlen")} bi čitao preko kraja bloka, a to je nedefinisano ponašanje. U <code>lib.rs</code> takvog primera nema, i ova stranica ga ne pokreće.</p>`],
      ["Na nekim računarima se prevede", `<p>${doc("std/ffi/type.c_char.html", "c_char")} je na jednim platformama ${code("i8")}, a na drugima ${code("u8")}. Tamo gde je ${code("u8")}, tipovi se slučajno poklope, i ovaj program prođe bez ijedne poruke. Zato tip nije zaštita na koju treba računati.</p>`],
      ["Prava popravka", `<p>${code("CString::new(text)")}, kao u prvom programu. Ako je tekst poznat unapred, ${code('c"hvala"')}, kao u šestom.</p>`],
      ["Kad nula uopšte ne treba", `<p>Neke funkcije iz jezika C uz adresu primaju i dužinu, na primer ${code("write")}. Njima se predaju ${code("text.as_ptr()")} i ${code("text.len()")}, bez kopije i bez nule. Zato prvo pogledaj potpis funkcije.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, name = (o) => v("owned", `ptr, len ${n}, cap ${n}`, { to: "h", ...o }), wide = [...t, "?", "?", "?"];
      const h = (o = {}) => [block("h", "slova, i ono što je slučajno iza njih", wide, { ...o, on: { ...span(n, 3, "ghost"), ...o.on } })], P = "let p = owned.as_ptr();", CALL = "unsafe { strlen(p) }";
      const s = (count, o) => ({ name: "strlen", vars: [ptr("s", "h", { borrow: false, bad: true }), v("prebrojano", count, o)] });
      return [
        frame([run()], [], [0, 0], "pub fn run(text: &str) -> usize {", `Isti posao, bez ${code("CString")}.`),
        frame([run(name(ON))], h(), [1, 0], "let owned = String::from(text);", `Bajtova u bloku je tačno ${code(n)}. Upitnici iza njih nisu naši: tu može da stoji bilo šta.`),
        frame([run(name(), ptr("p", "h", ON))], h(), [1, 0], P, `Adresa prvog slova, tipa ${code("*const u8")}. Dužina je ostala u ${code("owned")}.`),
        frame([run(name(), ptr("p", "h", BAD))], h(), [1, 0], CALL, `Prevodilac staje ovde: ${code("strlen")} traži ${code("*const c_char")}, a to je na ovom računaru ${code("*const i8")}.`, { error: E308 }),
        frame([run(name(), ptr("p", "h")), s(n, ON)], h({ on: span(0, n, "active") }), [1, 0], CALL, `Da je dodato samo ${code("cast()")}: slova su pročitana, njih ${code(n)}, i do tu je sve u redu. Ali nula koja bi rekla „dosta“ ne dolazi.`, { error: E308 }),
        frame([run(name(), ptr("p", "h")), s("?", BAD)], h({ on: span(n, 3, "compare") }), [1, 0], CALL, `Čitanje se nastavlja po tuđim bajtovima, do prve nule na koju naiđe. Može odmah, može mnogo kasnije, a može i da padne ceo program.`, { error: E308, answer: "ne prevodi se: E0308" }),
      ];
    },
  };

  // ---------- 3. nula u sredini ----------
  const inner = {
    id: "u_sredini", tab: "3. Nula u sredini", name: "Tekst sa nulom u sebi", file: "inner_zero", title: "Dva jezika vide dva različita imena", ...pic(260),
    lead: "Ime datoteke stiže spolja, i u njemu je nula. Provera da li se završava sa <code>.png</code> prolazi. Jezik C bi isto ime pročitao kraće, bez nastavka. <code>CString::new</code> zato odbija.",
    pro: "Ono što je provereno i ono što C vidi ne mogu da se razlikuju", con: "Pravljenje može da ne uspe, pa svaki poziv mora da odluči šta tada",
    article: [
      ["Šta bi se desilo bez provere", `<p>Program dozvoli samo slike, pa proveri kraj imena. Provera gleda ceo tekst i zadovoljna je. Funkcija za otvaranje datoteke u jeziku C stane na nuli i otvori nešto sasvim drugo. Provera i upotreba su gledale <b>dva različita imena</b>.</p>`],
      ["Šta je u grešci", `<p>${code("NulError")} nosi mesto nule i sve bajtove. ${code("into_vec")} ih vrati, i to u istom bloku, bez kopije: test <code>the_error_gives_the_bytes_back</code> poredi adresu.</p>`],
      ["Zašto se ne seče na nuli", `<p>Moglo bi tiho da se uzme prvi deo, ali bi se tada dobilo baš ono kraće ime. Ako je sečenje stvarno namera, to se napiše: ${code("CStr::from_bytes_until_nul")}, u petom programu.</p>`],
      ["Standardna biblioteka radi isto", `<p>${code('File::open("hvala\\0.png")')} ne stigne do sistema. Vrati grešku vrste ${code("InvalidInput")}, što proverava test <code>std_refuses_a_zero_in_a_path</code>. Za datoteke zato ${code("CString")} i ne treba.</p>`],
      ["Kada je unwrap u redu", `<p>Kad se tekst zna unapred, ili je već proveren. Za sve što dolazi spolja, nula je običan pogrešan unos, i zaslužuje ${code("Result")}, a ne paniku.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, all = [...t, NUL, ...".png"], h = (o) => [block("h", "ime od svih bajtova", all, o)], path = (o) => v("path", `ptr, len ${n + 5}, cap ${n + 5}`, { to: "h", ...o }), gone = v("path", "", { moved: true });
      const e = (o) => v("e", `mesto ${n}, bajtovi`, { to: "h", size: 32, ...o }), pic1 = v("picture", "true"), NEW = "match CString::new(path) {";
      return [
        frame([run()], [], [0, 0], START, `Od ulaza ${code(t)} nastaje ime sa nulom usred sebe, kakvo može da pošalje neko ko pokušava da prevari proveru.`),
        frame([run(path(ON))], h({ on: { [n]: "compare" } }), [1, 0], 'let path = [text, "\\0.png"].concat();', `Za Rust je ovo ispravan tekst od ${code(n + 5)} bajtova. Nula je znak kao i svaki drugi.`),
        frame([run(path(), v("picture", "true", FOUND))], h({ on: span(n + 1, 4, "found") }), [1, 0], 'let picture = path.ends_with(".png");', `Provera gleda poslednja četiri bajta, i kaže da je ovo slika.`),
        frame([run(path(), pic1), { name: "CString::new", vars: [v("nula na mestu", n, BAD)] }], h({ on: { ...span(0, n, "active"), [n]: "compare" } }), [1, 0], NEW, `Pre nego što doda svoju nulu, ${code("CString::new")} traži da li je neka već tu. Nalazi je na mestu ${code(n)}. Jezik C bi pročitao samo ono što je ispred nje: ${code(t)}.`),
        frame([run(gone, pic1, e(ON))], h(), [1, 0], "Err(e) => {", `Umesto ${code("CString")}-a stiže greška. U njoj su bajtovi, u istom bloku: vlasnik je sada ${code("e")}.`),
        frame([run(gone, pic1, e(), v("at", n, ON))], h({ on: { [n]: "compare" } }), [1, 0], "let at = e.nul_position();", `Mesto nule može da uđe u poruku korisniku.`),
        frame([], h(FREED), [1, 1], 'format!("slika: {picture}, nula na mestu {at}")', `Provera nastavka je rekla da, a ime ipak nije stiglo do jezika C. ${code("e")} nestaje, i sa njim bajtovi.`, { answer: `slika: true, nula na mestu ${n}` }),
      ];
    },
  };

  // ---------- 4. bez vlasnika ----------
  const noOwner = {
    id: "bez_vlasnika", tab: "4. Bez vlasnika", name: "unwrap().as_ptr()", file: "no_owner", title: "Adresa je preživela red, a tekst nije", ...pic(280),
    lead: "Poznata greška sa <code>CString</code>-om staje u jedan red, i prevodi se. Tekst nema ime, pa nestane na tački i zarezu. U <code>p</code> ostane adresa mesta koje je već vraćeno.",
    pro: "Prevodilac upozori, i to na tačno pravom mestu", con: "Upozorenje nije greška, pa program ipak nastane",
    article: [
      ["Šta prevodilac kaže", `<p><code>warning: a dangling pointer will be produced because the temporary \`CString\` will be dropped</code>. Pod ${code("as_ptr")} piše <code>this pointer will immediately be invalid</code>, a pod tekstom <code>bind it to a variable to extend its lifetime</code>. Lint se zove ${doc("rustc/lints/listing/warn-by-default.html#dangling-pointers-from-temporaries", "dangling_pointers_from_temporaries")}.</p>`],
      ["Neka to bude greška", `<p>Jedan red na početku paketa: ${code("#![deny(dangling_pointers_from_temporaries)]")}. Program se tada ne prevodi; primer je u <code>lib.rs</code>.</p>`],
      ["Popravka je jedno ime", `<pre><code>let owned = CString::new(text).unwrap();
let p = owned.as_ptr();</code></pre><p>I ${code("owned")} mora da traje dok god neko koristi ${code("p")}. Ako se ${code("p")} vrati iz funkcije, ni ime ne pomaže.</p>`],
      ["Zašto je as_c_str greška, a as_ptr nije", `<p>${code("as_c_str()")} vraća pogled, pa isti red daje E0716. ${code("as_ptr()")} vraća broj, i iz tipa se ne vidi čiji je. Isto poređenje sa ${code("String")}-om: ${link("temporaries/index.html#prekratko", "Temporaries")}.</p>`],
      ["Kad je isti izraz ispravan", `<p>${code("strlen(CString::new(text).unwrap().as_ptr())")}, sve u jednoj naredbi. Vrednost bez imena živi do njenog kraja, dakle i tokom poziva (test <code>a_nameless_text_lives_through_the_call</code>). Granica je samo jedan red dalje, pa je sigurnije uvek dati ime.</p>`],
      ["Šta je ovde stvarno izvršeno", `<p>Porede se samo dva broja, i kroz ${code("p")} se ne čita. ${code("true")} je običaj alokatora na ovom računaru, a ne obećanje jezika. Šta sve može da se vidi na takvom mestu: ${link("use_after_free/index.html", "Use after free")}.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, MAKE = "let p = CString::new(text).unwrap().as_ptr();", h = (cells, o) => [block("h", "tekst bez imena", cells, o)], anon = (o) => cstr("bez imena", n, "h", o), gone = v("bez imena", "", { moved: "nestalo" }), lost = (o) => ptr("p", "h", { borrow: false, bad: true, ...o });
      const next = (o) => [block("h", "isto mesto, sada od other", z("drugi"), o)], other = (o) => cstr("other", 5, "h", o);
      return [
        frame([run()], [], [0, 0], START, `Sledeći red izgleda sasvim obično: napravi tekst za jezik C i uzmi adresu.`),
        frame([run(anon(ON))], h(z(t)), [1, 0], MAKE, `Prva polovina reda. Tekst je napravljen, ali mu niko nije dao ime.`),
        frame([run(anon(), ptr("p", "h", ON))], h(z(t)), [1, 0], MAKE, `Druga polovina. U ${code("p")} ide adresa. Do tačke i zareza je još sve u redu.`),
        frame([run(v("bez imena", "nestaje", BAD), ptr("p", "h"))], h([NUL, ...z(t).slice(1)], { on: { 0: "compare" } }), [1, 0], MAKE, `Kraj reda, i vrednost bez imena nestaje. ${code("CString")} pre toga upiše nulu preko prvog slova, namerno: da pogrešno čitanje vidi prazan tekst, umesto da slučajno radi.`),
        frame([run(gone, lost(BAD))], h(z(t), FREED), [1, 1], MAKE, `Zatim se blok vraća. ${code("p")} od ovog trenutka nikuda ne vodi, a prošli smo tek jedan red.`),
        frame([run(gone, lost(), other(ON))], next(), [2, 1], 'let other = CString::new("drugi").unwrap();', `Sledeći tekst dobija isto mesto. Nule više nema na početku, pa ni ta zaštita ne pomaže: ${code("p")} sada vodi u sasvim ispravan, a pogrešan tekst.`),
        frame([run(gone, lost(BAD), other(), v("same", "true", FOUND))], next(), [2, 1], "let same = p.addr() == other.as_ptr().addr();", `Provera bez čitanja: brojevi mesta su isti. Funkcija iz jezika C bi kroz ${code("p")} mogla da dobije ${code("drugi")}.`),
        frame([], [block("h", "tekst", z("drugi"), FREED)], [2, 2], 'format!("p vodi u tekst drugi: {same}")', `Program je ispravan samo zato što kroz ${code("p")} nije čitao niko.`, { answer: "p vodi u tekst drugi: true" }),
      ];
    },
  };

  // ---------- 5. iz jezika C ----------
  const H = 300, SIZE = 12;
  const fromBuffer = {
    id: "nazad", tab: "5. Iz jezika C", name: "CStr nad nizom", file: "from_buffer", title: "Niz ima 12 bajtova, a tekst je kraći", height: H + 34 + 52,
    lead: "Obrnut smer. Funkcije iz jezika C često upisuju u niz koji im pozivalac da. Posle poziva se ne zna koliko je upisano, ali se zna gde treba stati: na prvoj nuli. <code>CStr</code> je pogled do nje.",
    pro: "Tekst se čita pravo iz niza, bez kopije", con: "Nula mora da se nađe, a bajtovi da se provere kao UTF-8",
    article: [
      ["CStr prema CString", `<p>Isti odnos kao ${code("&str")} prema ${code("String")}: ${code("&CStr")} je pogled, a ${code("CString")} vlasnik. U izdanju 1.91.1 pogled nosi adresu i dužinu sa nulom, 16 bajtova (test <code>sizes</code>). U potpis funkcije za C zato ne ide ${code("&CStr")}, nego ${code("*const c_char")}; dokumentacija izričito kaže da raspored tog tipa nije obećan.</p>`],
      ["Dva načina da se napravi", `<ul><li>${code("CStr::from_bytes_until_nul(&buf)")}: poznat je ceo niz, pa traženje nule ne može da pređe njegov kraj. Bez ${code("unsafe")}; ako nule nema, vraća grešku.</li>
        <li>${code("CStr::from_ptr(p)")}: poznata je samo adresa. ${code("unsafe")}, jer niko ne zna gde je kraj. Trajanje pogleda se tada pogodi po upotrebi, pa ga treba vezati za pravog vlasnika, najbolje potpisom sopstvene funkcije.</li></ul>`],
      ["Zašto to_str ume da odbije", `<p>Jezik C ne kaže u kom je zapisu tekst, a ${code("&str")} mora da bude UTF-8. ${code("to_string_lossy")} umesto greške stavi znak ${code("�")} na loša mesta. Oba ponašanja proverava test <code>foreign_text_may_not_be_utf8</code>. O samom zapisu: ${link("utf8_chars/index.html", "UTF-8 and chars")}.</p>`],
      ["strcpy ne zna koliko mesta ima", `<p>Prima dve adrese, i piše dok ne prepiše nulu. Da je tekst duži od 11 bajtova, pisao bi preko drugih promenljivih. Ovde to sprečava samo ulaz, ograničen na 8 slova, i zato je to napisano u komentaru ${code("SAFETY")}. Bolji izbor su funkcije koje primaju i veličinu niza.</p>`],
      ["Ako je C sam tražio memoriju", `<p>Tada pogled, pa kopija u ${code("String")}, a blok se vraća funkcijom te iste biblioteke. ${code("CString::from_raw")} za to <b>nije</b>: prima samo ono što je izašlo iz ${code("into_raw")}.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, h = (o) => [block("h", "slova i nula", z(t), o)], name = (o) => cstr("owned", n, "h", o), buf = (o) => v("buf", "12 bajtova, ispod", { size: SIZE, ...o });
      const row = (cells, on = {}) => [{ name: "buf", fields: cells.map((c, i) => ({ t: c, size: 1, state: on[i] })) }], empty = Array(SIZE).fill("?"), full = [...z(t), ...empty.slice(n + 1)];
      const seen = (o) => v("seen", `ptr, len ${n + 1}`, { to: "run.buf", borrow: true, size: 16, ...o }), word = (o) => v("got", `ptr, len ${n}`, { to: "run.buf", borrow: true, size: 16, ...o });
      const f = (vars, cells, on, hl, say, o = {}) => frame([run(...vars)], h(), [1, 0], hl, say, { bytes: cells ? row(cells, on) : [], ...o });
      return [
        frame([run()], [], [0, 0], START, `Ispod crteža će se videti svih 12 bajtova niza koji puni tuđa funkcija.`, { bytes: [] }),
        f([name(ON)], null, {}, NAME, `Tekst u obliku za jezik C. Odavde će ga tuđa funkcija prepisati.`),
        f([name(), buf(ON)], empty, {}, "let mut buf = [b'?'; 12];", `Niz na stack-u, u okviru ${code("run")}. Popunjen je upitnicima, da se vidi dokle je pisano.`),
        f([name(), buf(ON)], full, span(0, n + 1, "active"), "unsafe { strcpy(buf.as_mut_ptr().cast(), owned.as_ptr()) };", `${code("strcpy")} prepisuje do nule, i nju takođe. Ostatak niza ne dira. Nazad ne javlja koliko je upisala.`),
        f([name(), buf(), seen(ON)], full, { ...span(0, n, "active"), [n]: "found" }, "let seen = CStr::from_bytes_until_nul(&buf)", `Rust traži prvu nulu, ali najviše do kraja niza. Nalazi je na mestu ${code(n)}. ${code("seen")} je pogled u isti niz; ništa nije kopirano.`),
        f([name(), buf(), seen(), word(ON)], full, span(0, n, "found"), "let got = seen.to_str()", `Bajtovi su provereni kao UTF-8, i nula je izostavljena. ${code("got")} je običan ${code("&str")}, i dalje u ${code("buf")}.`),
        frame([], h(FREED), [1, 1], 'format!("{got}, od 12 zauzeto {}", seen.count_bytes() + 1)', `Rezultat je nov ${code("String")}, pa ne zavisi od niza. ${code("buf")} nestaje sa okvirom, a pogledi u njega ne mogu da ga nadžive.`, { bytes: [], answer: `${t}, od 12 zauzeto ${n + 1}` }),
      ];
    },
    draw: (f) => [...LC.memory(f, H), ...LC.byteRows(f.bytes, H)],
  };

  // ---------- 6. c"..." ----------
  const literal = {
    id: "zapis", tab: '6. c"..."', name: "Tekst poznat unapred", file: "literal", title: "Nula upisana još pri prevođenju", ...pic(300),
    lead: "Kad se tekst zna unapred, ni kopija ni provera ne trebaju. Slovo <code>c</code> ispred navodnika kaže prevodiocu da sam doda nulu. Vlasnik ne postoji, pa nema ni šta da nestane prerano.",
    pro: "Bez heap-a, bez greške u radu i bez pitanja ko je vlasnik", con: "Samo za tekst napisan u samom programu",
    article: [
      ["Kog je tipa", `<p>${code("&'static CStr")}. Traje koliko i program, pa njegova adresa sme da se preda i funkciji koja je zapamti. Gde takvi tekstovi stoje: ${link("static_memory/index.html", "Static memory")}. Traži izdanje 2021 ili novije.</p>`],
      ["Nula u sredini se ne prevodi", `<p>${code('c"hva\\0la"')} odbije prevodilac, dakle isto pravilo kao u trećem programu, samo ranije. Zato nema ni ${code("Result")}-a.</p>`],
      ["Raniji zapis", `<p>U starijem kodu se sreće ${code('b"kraj\\0".as_ptr().cast()')}. Radi isto, ali nulu treba dopisati rukom, i njen izostanak ne primeti niko.</p>`],
      ["Poređenje bez jezika C", `<p>${code("strcmp")} je ovde da bi se videla dva teksta u istom pozivu. Samo za poređenje je dovoljno ${code('owned.as_c_str() == c"kraj"')}, bez ${code("unsafe")}.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, same = t === STOP, fixed = (o = {}) => block("k", "tekst u programu", z(STOP), { static: true, ...o }), mine = (o) => block("h", "slova i nula", z(t), o), stop = (o) => v("stop", "ptr, len 5", { to: "k", borrow: true, size: 16, ...o }), name = (o) => cstr("owned", n, "h", o);
      const diff = same ? 0 : [...z(t)].findIndex((c, i) => c !== z(STOP)[i]), order = same ? "0" : t < STOP ? "manje od 0" : "veće od 0", CALL = "let order = unsafe { strcmp(owned.as_ptr(), stop.as_ptr()) };", on = same ? span(0, 5, "found") : { ...span(0, diff, "found"), [diff]: "compare" };
      return [
        frame([run()], [fixed()], [0, 0], START, `Još ništa nije izvršeno, a tekst sa nulom već postoji: učitan je zajedno sa programom.`),
        frame([run(stop(ON))], [fixed()], [0, 0], `let stop: &'static CStr = c"kraj";`, `Pogled u taj tekst. Dužina 5 obuhvata i nulu, a memorija nije tražena.`),
        frame([run(stop(), name(ON))], [fixed(), mine()], [1, 0], NAME, `Ulaz se zna tek u radu, pa mora običnim putem: provera, nov blok, nula na kraju.`),
        frame([run(stop(), name()), { name: "strcmp", vars: [ptr("a", "h", ON), ptr("b", "k", ON)] }], [fixed({ on }), mine({ on })], [1, 0], CALL, same ? `Funkcija dobija dve adrese i poredi bajt po bajt. Svi su isti, pa i nula na kraju.` : `Funkcija dobija dve adrese i poredi bajt po bajt, do prve razlike. Ovde je na mestu ${code(diff)}.`),
        frame([run(stop(), name(), v("order", order, ON))], [fixed(), mine()], [1, 0], CALL, `Rezultat nula znači da su tekstovi isti, a znak broja inače govori koji ide pre. Ovde je ${same ? "nula" : code(order)}. Sama vrednost nije propisana, pa se gleda samo to.`),
        frame([], [fixed(), mine(FREED)], [1, 1], 'format!("{text} je kraj: {}", order == 0)', `Oslobođena je samo kopija ulaza. Tekst iz programa ostaje gde je bio.`, { answer: `${t} je kraj: ${same}` }),
      ];
    },
  };

  LC.start({
    title: "CString and foreign code", group: "Heap", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "Tekst za jezik C: nula na kraju umesto dužine, nula u sredini kao greška, pogled CStr za obrnut smer, i adresa koja nadživi svoj tekst.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst, do 8 slova", size: 10 }],
      presets: [{ label: "Pet slova", values: { text: "hvala" } }, { label: "Isti kao zapis u programu", values: { text: "kraj" } }, { label: "Najduži", values: { text: "mesecina" } }],
      parse({ text }) {
        const t = text.trim();
        if (!/^[a-z]{1,8}$/.test(t)) throw new Error("Od 1 do 8 malih slova, bez kvačica i razmaka.");
        return { text: t };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => "abcdefghijklmnoprstuvz"[Math.floor(rnd() * 22)]).join("") }),
      valid: ({ text: t }, answer, { id }) => answer === { nula: `slova ${t.length}, bajtova ${t.length + 1}`, bez_nule: "ne prevodi se: E0308", u_sredini: `slika: true, nula na mestu ${t.length}`, bez_vlasnika: "p vodi u tekst drugi: true", nazad: `${t}, od 12 zauzeto ${t.length + 1}`, zapis: `${t} je kraj: ${t === "kraj"}` }[id],
    },
    scenes: [zeroEnd, plain, inner, noOwner, fromBuffer, literal],
    compare: {
      tab: "Pravila", verdictTitle: "Vlasnik ostaje u Rustu, a u C ide samo adresa",
      verdict: () => `<table><thead><tr><th>šta treba</th><th>šta uzeti</th></tr></thead><tbody>
        <tr><td>predati tekst koji se zna unapred</td><td>${code('c"..."')}</td></tr>
        <tr><td>predati tekst nastao u radu</td><td>${code("let owned = CString::new(text)?;")}, pa ${code("owned.as_ptr()")}</td></tr>
        <tr><td>pročitati iz niza koji je C popunio</td><td>${code("CStr::from_bytes_until_nul(&buf)")}</td></tr>
        <tr><td>pročitati sa adrese koju je C vratio</td><td>${code("unsafe { CStr::from_ptr(p) }")}, pa kopija ako treba duže</td></tr>
        <tr><td>predati i vlasništvo</td><td>${code("into_raw")}, pa kasnije ${code("from_raw")}</td></tr></tbody></table>
        <ul><li><b>Uvek daj ime</b> ${code("CString")}-u pre ${code("as_ptr()")}. Ime mora da traje dok C koristi adresu.</li>
        <li><b>Ne piši kroz</b> ${code("as_ptr()")}. To je adresa samo za čitanje.</li>
        <li><b>Nulu u sredini</b> obradi kao pogrešan unos, a ne sa ${code("unwrap")}.</li></ul>`,
      article: [
        ["Koliko dugo C pamti adresu", `<p>To piše samo u uputstvu funkcije, i zato ga vredi pročitati pre poziva. ${code("strlen")} je zaboravi čim se vrati. ${code("putenv")} je zadrži: njegovo uputstvo kaže da tekst postaje deo okruženja. Takvoj funkciji ime u ${code("run")} nije dovoljno; treba ${code('c"..."')} ili ${code("into_raw")}.</p>`],
        ["into_raw i from_raw", `<p>${code("into_raw")} skine vlasnika i vrati adresu, a blok ostane (test <code>ownership_leaves_and_returns</code>). Vraćanje ima tri pravila iz ${doc("std/ffi/struct.CString.html#method.from_raw", "dokumentacije")}: samo jednom, samo adresa iz ${code("into_raw")}, i C za to vreme ne sme da promeni dužinu, dakle ni da upiše nulu ranije. ${code("from_raw")} dužinu broji ponovo, a ona mora da bude ista kao pre. Oslobađanje iz jezika C, sa ${code("free")}, takođe nije dozvoljeno. Isti par kod ${code("Box")}-a: ${link("raw_pointers/index.html#predaja", "Raw pointers")}.</p>`],
        ["Koliko nula upisana pri nestajanju štiti", `<p>Kratko. Najkasnije sledeći vlasnik upiše svoje preko nje, a i sam alokator sme da koristi vraćen blok za svoje podatke. ${code("CString")} je upisuje od izdanja 1.13, a test <code>a_dying_cstring_empties_itself</code> je vidi u trenutku kad se blok vraća. ${code("String")} pri nestajanju svoja slova ne dira. To je pomoć da se greška ranije primeti, a ne dozvola da se čita.</p>`],
        ["Dužina nije broj slova", `<p>${code("strlen")} broji bajtove. Za ${code("šta")} je to 4, a slova su tri. Na ovoj stranici su isti samo zato što je ulaz bez kvačica.</p>`],
        ["Šta je izostavljeno", `<p>${code("OsString")} i putanje, jer standardna biblioteka za datoteke radi pretvaranje sama. Alati koji potpise iz jezika C prave automatski. Pozivanje Rusta iz jezika C. Brzina nije merena.</p>`],
        ["Povezane stranice", `<ul><li>${link("use_after_free/index.html", "<b>Use after free</b>")}: šta se vidi na mestu koje je već dato drugom.</li>
          <li>${link("temporaries/index.html", "<b>Temporaries</b>")}: do kada živi vrednost bez imena.</li>
          <li>${link("string_slices/index.html", "<b>String slices</b>")}: pogled koji nosi dužinu.</li>
          <li>${link("raw_pointers/index.html", "<b>Raw pointers</b>")}: šta adresa obećava, a šta ne.</li>
          <li>${link("dynamically_sized/index.html", "<b>Dynamically sized types</b>")}: zašto ${code("CStr")} postoji samo iza pokazivača.</li>
          <li><a href="../../rust_patterns/safe_unsafe/index.html"><b>Safe wrapper around unsafe</b></a>: gde da stoji poziv tuđe funkcije.</li></ul>`],
        ["Dokumentacija", `<p>${doc("std/ffi/struct.CString.html", "CString")}, ${doc("std/ffi/struct.CStr.html", "CStr")}, ${doc("std/ffi/type.c_char.html", "c_char")}, ${doc("reference/tokens.html#c-string-literals", "C string literals")}, ${doc("book/ch20-01-unsafe-rust.html", "Unsafe Rust")} i ${doc("error_codes/E0308.html", "E0308")}.</p>`],
      ],
    },
  });
})();
