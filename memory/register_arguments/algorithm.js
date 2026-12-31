// Arguments in registers: stanja stack-a red po red, a ispod njih šta je u kom registru (LC.lifeline iz shared/lc.js).
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const ON = { state: "active" }, OK = { state: "found" };
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  // Okvir se ne zove samo „run“: tada bi prikaz sa main u njega dopisao parametar n, a baš on nikad ne stigne na stack.
  const back = (o) => v("povratna adresa", "8 bajtova", o);
  const run = (...vars) => ({ name: "okvir run", vars: [back(), ...vars] });
  const call = (name, o) => ({ name: `okvir ${name}`, vars: [back(o)] });
  const TITLE = "registri, korak po korak", LEGEND = "prazno: šta god da je unutra, ovom programu ne treba";
  /** Scena sa tabelom registara. `regs(input)` daje [ime, vrednosti po koracima], a `at` je korak na kome smo. */
  const scene = (o, mem, cols, regs, steps) => {
    const rows = regs({ n: 1 }).length;
    return {
      ...o, height: mem + LC.lifeline.height(rows),
      frames: (input) => {
        const life = { title: TITLE, legend: LEGEND, cols, rows: regs(input).map(([name, ...parts]) => ({ name, parts: parts.map((x) => (x == null ? null : String(x))) })) };
        return steps(input).map(({ at, stack, hl, say, ...f }) => ({ stack, heap: [], count: [0, 0], hl: [hl].flat(), say, ...f, life: { ...life, at } }));
      },
      draw: (f) => [...LC.memory(f, mem), ...LC.lifeline(f.life, mem)],
    };
  };
  const _ = null;

  // ---------- 1. dva broja ----------
  const START = "pub fn run(n: u32) -> u32 {";
  const numbers = scene({
    id: "dva-broja", tab: "1. Dva broja", name: "Dva broja", file: "numbers", title: "Poziv posle koga na stack-u nema nijednog broja",
    lead: "Kad se nacrta okvir funkcije, argumenti i lokalne promenljive stoje u njemu. U optimizovanom programu ovde ne stoji ništa od toga: brojevi stignu u registrima, tu se i računa, i tako se rezultat vrati.",
    pro: "Nijedan broj se ne upisuje u memoriju, ni pri pozivu ni pri povratku", con: "Važi za mali broj malih vrednosti, i samo dok nikome ne treba njihova adresa",
    article: [
      ["Šta je registar", `<p>Mesto za jedan broj u samom procesoru. Na x86-64 ih za cele brojeve i adrese ima šesnaest, po 8 bajtova. Računa se u njima, a ono što je u memoriji mora prvo da se pročita. Isti registar ima dva imena: ${code("rdi")} je svih 8 bajtova, a ${code("edi")} njegova donja 4, taman za ${code("u32")}.</p>`],
      ["Šta piše u asembleru", `<p>Prevedeno sa <code>rustc -O</code>, izdanje 1.91.1, za x86-64 Linux, cela funkcija ${code("border")} su tri naredbe:</p><pre><code>leal  (%rdi,%rsi), %eax    // w + h
addl  %eax, %eax           // half * 2
retq</code></pre><p>Nijedna ne čita ni ne piše stack, osim što ${code("retq")} uzme povratnu adresu. Test <code>two_numbers_never_touch_the_stack</code> poredi baš ove redove.</p>`],
      ["Zašto se to ne vidi bez -O", `<p>Bez <code>-O</code> argumenti opet stignu kroz ${code("edi")} i ${code("esi")}, ali ${code("border")} odvoji mesto i zbir upiše u okvir: ${code("movl %edi, 4(%rsp)")}. Tako program za pronalaženje grešaka može da pokaže promenljivu po imenu. Slike na drugim stranicama ove celine crtaju to stanje, jer pokazuje <b>šta program znači</b>. Kako izgledaju ovakvi pozivi kad svaka promenljiva ima svoje mesto: <a href="../stack_frames/index.html">Function calls and stack frames</a>.</p>`],
      ["Šta je na slici", `<p>Gore je samo ono što se stvarno upiše na stack. Ispod je tabela registara: red je registar, kolona korak. Prazno polje znači da od tog registra u tom trenutku ništa ne zavisi, a ne da je u njemu nula. U prikazu „Sa main“ su promenljive iz ${code("main")} nacrtane po starom, sa mestom na stack-u.</p>`],
      ["Šta nije nacrtano", `<p>${code("run")} pre poziva pomeri stack za još 8 bajtova (${code("pushq %rax")}), a posle ga vrati. Vrednost koja se tu nađe niko ne čita. Služi samo tome da adresa stack-a pri pozivu bude deljiva sa 16.</p>`],
      ["Zašto pub i #[inline(never)]", `<p>Bez ${code("#[inline(never)]")} se ovako mala funkcija ugradi u ${code("run")}, pa ni poziva nema. Bez ${code("pub")} prevodilac sme i da promeni šta se predaje: ako svi pozivi šalju 3, taj argument može da izbaci. Ovde su obe oznake samo da bi se poziv video.</p>`],
    ],
  }, 210, ["n stiže", "h = 3", "poziv", "w + h", "half * 2", "fence + 1"], ({ n }) => [
    ["edi, 1. broj", n, n, n, n, _, _], ["esi, 2. broj", _, 3, 3, 3, _, _], ["eax, rezultat", _, _, _, n + 3, 2 * n + 6, 2 * n + 7],
  ], ({ n }) => [
    { at: 0, stack: [run()], hl: START, say: `Ograda oko pravougaonika širine ${code(n)}. Broj je stigao u registru ${code("edi")}, i tu će i ostati. Na stack-u je samo adresa na koju će se ${code("run")} vratiti; nju upiše sama naredba za poziv.` },
    { at: 1, stack: [run()], hl: "border(n, 3)", say: `Drugi argument se upisuje u ${code("esi")}. Prvi ne treba ni pomerati: ${code("n")} je već u registru u kome ga ${code("border")} očekuje.` },
    { at: 2, stack: [run(), call("border", ON)], hl: "pub fn border(w: u32, h: u32) -> u32 {", say: `Poziv upiše novu povratnu adresu. To je ceo okvir: mesta za ${code("w")} i ${code("h")} u njemu nema. Od ovog trenutka se isti brojevi samo drugačije zovu.` },
    { at: 3, stack: [run(), call("border")], hl: "let half = w + h;", say: `Zbir ${code(n + 3)} ide u ${code("eax")}. Promenljiva ${code("half")} postoji u izvoru, a u programu je to samo ime za ovaj registar.` },
    { at: 4, stack: [run(), call("border")], hl: "half * 2", say: `Množi se na istom mestu. Pošto se rezultat i vraća kroz ${code("eax")}, posle računa nema šta da se prenese.` },
    { at: 5, stack: [run()], hl: "fence + 1", say: `Povratak je skinuo svoju adresu sa stack-a. Rezultat je već kod pozivaoca, jer je registar zajednički. Dodaje se 1.` },
    { at: 5, stack: [], hl: START, answer: String(2 * n + 7), say: `Vraća se ${code(2 * n + 7)}, opet kroz ${code("eax")}. Na stack su za sve ovo upisane samo povratne adrese.` },
  ]);

  // ---------- 2. preko poziva ----------
  const KEEP = "let price = cost(n);";
  const survivor = scene({
    id: "preko-poziva", tab: "2. Preko poziva", name: "Preko poziva", file: "survivor", title: "n ostaje u registru, a na stack ode tuđ broj",
    lead: "Registri su zajednički za ceo program. Ako <code>n</code> treba i posle poziva, a pozvana funkcija sme da potroši <code>edi</code>, broj mora negde da se skloni.",
    pro: "n i dalje nije na stack-u", con: "Registar u koji se sklonio pripada nekom drugom, pa mora da se vrati kakav je bio",
    article: [
      ["Dve vrste registara", `<p>Dogovor o pozivanju deli registre na dve grupe. Jedne pozvana funkcija sme da potroši bez pitanja: u njima putuju argumenti i rezultat, dakle ${code("edi")}, ${code("esi")} i ${code("eax")}. Druge mora da vrati kakve ih je zatekla; takav je ${code("rbx")}. Ko želi da mu vrednost preživi poziv, stavi je u registar druge grupe, ali tada i sam mora da vrati ono što je u njemu bilo.</p>`],
      ["Šta piše u asembleru", `<pre><code>pushq %rbx           // tuđa vrednost ide na stack
movl  %edi, %ebx     // n se sklanja
callq cost
subl  %ebx, %eax     // price - n
popq  %rbx           // tuđa vrednost se vraća
retq</code></pre><p>Test: <code>a_value_kept_across_a_call</code>. Ime funkcije je ovde skraćeno.</p>`],
      ["Zašto ne odmah n na stack", `<p>Moglo bi, i za jedan poziv je razlika mala: u oba slučaja se na stack upiše jedan broj. Vidi se kad je poziv u petlji. Tuđa vrednost se tada skloni jednom, na početku funkcije, a ${code("n")} je u registru u svakom prolazu.</p>`],
      ["Kad registara nestane", `<p>Registara koji preživljavaju poziv ima malo. Kad je vrednosti koje trebaju posle poziva više nego njih, višak ide na stack, u okvir funkcije (test <code>too_many_values_to_keep</code>). Na engleskom se to zove <i>spill</i>. Zato ista promenljiva u jednoj funkciji nikad ne vidi memoriju, a u drugoj, dužoj, ima svoje mesto.</p>`],
      ["Kada ništa ne mora da se skloni", `<p>Kad posle poziva ne treba ništa od ranije. Prvi program je takav: ${code("n")} je posle poziva nepotreban, pa se nijedna vrednost ne pamti.</p>`],
    ],
  }, 250, ["n stiže", "skloni rbx", "skloni n", "n * 10 + 5", "price - n", "vrati rbx"], ({ n }) => [
    ["edi, 1. broj", n, n, n, n, _, _], ["ebx, čuva se", "tuđe", "tuđe", n, n, n, "tuđe"], ["eax, rezultat", _, _, _, 10 * n + 5, 9 * n + 5, 9 * n + 5],
  ], ({ n }) => [
    { at: 0, stack: [run()], hl: START, say: `Cena za ${code(n)} komada, pa od nje oduzeti isti taj ${code(n)}. Broj ${code("n")} dakle treba dva puta: pre poziva i posle njega.` },
    { at: 1, stack: [run(v("sačuvan rbx", "tuđa vrednost", ON))], hl: START, say: `Pre svega ostalog, vrednost iz registra ${code("rbx")} ide na stack. Ne znamo čija je ni šta znači. Znamo samo da neko iznad računa da će je zateći.` },
    { at: 2, stack: [run(v("sačuvan rbx", "tuđa vrednost"))], hl: KEEP, say: `Sada je ${code("ebx")} slobodan, i ${code("n")} se prepiše u njega. Ostao je i u ${code("edi")}, jer je ${code("n")} istovremeno i argument.` },
    { at: 3, stack: [run(v("sačuvan rbx", "tuđa vrednost")), call("cost", ON)], hl: "count * 10 + 5", say: `${code("cost")} računa ${code(10 * n + 5)} i ostavlja ga u ${code("eax")}. ${code("edi")} sme da pokvari, a ${code("ebx")} ne sme, i zato ga i ne dira.` },
    { at: 4, stack: [run(v("sačuvan rbx", "tuđa vrednost"))], hl: "price - n", say: `Oba broja su u registrima: cena u ${code("eax")}, ${code("n")} u ${code("ebx")}. Razlika je ${code(9 * n + 5)}.` },
    { at: 5, stack: [run()], hl: "price - n", say: `Tuđa vrednost se vraća sa stack-a u ${code("rbx")}. Pozivalac neće primetiti da je bio pozajmljen.` },
    { at: 5, stack: [], hl: START, answer: String(9 * n + 5), say: `Rezultat je ${code(9 * n + 5)}. Na stack-u je bio jedan broj više nego u prvom programu, a to nije bio nijedan od naših.` },
  ]);

  // ---------- 3. sedmi ----------
  const CALL7 = "week(n, n + 1, n + 2, n + 3, n + 4, n + 5, n + 6)";
  const seventh = scene({
    id: "sedmi", tab: "3. Sedmi argument", name: "Sedmi argument", file: "seventh", title: "Šest stane u registre, sedmi ide preko memorije",
    lead: "Funkcija prima po jedan broj za svaki dan u nedelji. Za cele brojeve je predviđeno šest registara. Sedam dana je jedan previše.",
    pro: "Prvih šest i dalje ne vidi memoriju", con: "Sedmi se upiše na stack, pa odmah pročita sa njega",
    article: [
      ["Kojih šest", `<p>Redom: ${code("rdi")}, ${code("rsi")}, ${code("rdx")}, ${code("rcx")}, ${code("r8")} i ${code("r9")}. Za ${code("u32")} se koristi donja polovina, zato u tabeli piše ${code("edi")}, ${code("esi")}, i tako dalje do ${code("r9d")}. Razlomljeni brojevi imaju svoje registre, ${code("xmm0")} i sledeće, i ne troše ovih šest. Test <code>the_table_of_kinds</code> to proverava na funkciji sa mešanim argumentima.</p>`],
      ["Čiji je sedmi broj", `<p>Stoji u okviru pozivaoca, na samom dnu, odmah do povratne adrese. ${code("week")} ga čita iz tuđeg okvira: ${code("addl 8(%rsp), %r9d")}. Broj 8 preskače povratnu adresu. Sme to da uradi, jer je dogovoreno gde će biti.</p>`],
      ["Računa se ono što se vidi, a ne ono što piše", `<p>${code("&str")} i ${code("&[T]")} su dva broja, adresa i dužina, pa troše dva registra. Funkcija sa četiri argumenta tipa ${code("&str")} zato već nema dovoljno: treba joj osam.</p>`],
      ["Vredi li paziti na šest", `<p>Ne zbog brzine, bar dok merenje ne pokaže drugačije; ovde ništa nije mereno. Funkcija koju prevodilac ugradi u pozivaoca nema ni registre za argumente ni sedmi na stack-u. Sedam brojeva istog tipa je loše iz drugog razloga: lako se zamene dva, a prevodilac ne može da primeti.</p>`],
      ["Kako bi se napisalo bolje", `<p>Dani su niz, pa neka tako i putuju: ${code("fn week(days: &[u32; 7])")}. Stiže jedna adresa, a brojevi ostaju gde jesu. Za argumente različitog značenja vidi <a href="../../rust_patterns/options_default/index.html">Options struct with Default</a>.</p>`],
    ],
  }, 210, ["n stiže", "2. do 6.", "sedmi", "week", "zbir"], ({ n }) => [
    ["edi, 1. broj", n, n, n, n, _], ["esi, 2. broj", _, n + 1, n + 1, n + 1, _], ["edx, 3. broj", _, n + 2, n + 2, n + 2, _], ["ecx, 4. broj", _, n + 3, n + 3, n + 3, _],
    ["r8d, 5. broj", _, n + 4, n + 4, n + 4, _], ["r9d, 6. broj", _, n + 5, n + 5, n + 5, _], ["eax, rezultat", _, _, n + 6, _, 9 * n + 32],
  ], ({ n }) => {
    const last = (o) => v("7. argument", n + 6, o);
    return [
      { at: 0, stack: [run()], hl: START, say: `Ponedeljak ima ${code(n)}, a svaki sledeći dan jedan više. Prvi broj je opet već na svom mestu.` },
      { at: 1, stack: [run()], hl: CALL7, say: `Sledećih pet brojeva se izračuna pravo u registre u kojima ih ${code("week")} očekuje. Tu se spisak završava.` },
      { at: 2, stack: [run(last(ON))], hl: CALL7, say: `Sedmi, ${code(n + 6)}, nema svoj registar. Izračuna se u ${code("eax")}, koji je u tom trenutku slobodan, i odatle <b>upiše na stack</b>, u okvir pozivaoca.` },
      { at: 3, stack: [run(last()), call("week", ON)], hl: "pub fn week(", say: `U potpisu je ${code("g")} parametar kao i svi pre njega. Ali šest ih je u registrima, a on je u okviru iznad, odmah preko povratne adrese.` },
      { at: 4, stack: [run(last(OK)), call("week")], hl: ["let work = a + b + c + d + e;", "work + 2 * (f + g)"], say: `Radni dani se saberu iz registara. Za vikend se sedmi broj pročita iz memorije, i dobija se ${code(9 * n + 32)}.` },
      { at: 4, stack: [], hl: START, answer: String(9 * n + 32), say: `Rezultat je opet u ${code("eax")}. Od sedam argumenata je kroz memoriju prošao jedan.` },
    ];
  });

  // ---------- 4. polja ----------
  const BIG = "pub fn run(n: u64) -> u64 {";
  const fields = scene({
    id: "polja", tab: "4. Dva i tri polja", name: "Dva i tri polja", file: "fields", title: "Jedno polje više, i umesto vrednosti putuje adresa",
    lead: "Dve strukture, obe predate po vrednosti. Pod ima dva polja, soba tri. U izvoru se pozivi ne razlikuju, a u programu jedan ne dodirne memoriju, a drugi upiše 24 bajta.",
    pro: "Mala struktura košta isto koliko i njena polja predata odvojeno", con: "Velika mora na stack, i kad je jedino što se sa njom radi poziv",
    article: [
      ["Struktura ne postoji kao predmet", `<p>${code("Floor")} su dva broja. Prevodilac ih predaje kao da u potpisu piše ${code("w: u64, h: u64")}, a ${code("area")} su samo množenje i ${code("retq")}. Zato grupisanje dva broja u strukturu sa imenom ne košta ništa; na istome počiva i <a href="../../rust_patterns/newtype/index.html">Newtype</a>.</p>`],
      ["Šta se dešava sa tri polja", `<p>${code("run")} odvoji 24 bajta (${code("subq $24, %rsp")}), upiše polja redom i preda adresu: ${code("movq %rsp, %rdi")}. ${code("space")} čita sa ${code("(%rdi)")}, ${code("8(%rdi)")} i ${code("16(%rdi)")}. U izvoru nigde ne piše ${code("&")}, a adresa ipak putuje. Test: <code>two_fields_fit_and_three_do_not</code>.</p>`],
      ["Gde je granica", `<p>U ovom izdanju, za ovaj procesor: dva broja ili manje idu kroz registre. Ali ne gleda se samo veličina. ${code("[u32; 4]")} ima 16 bajtova, isto koliko i ${code("Floor")}, a ide preko adrese. Tabela je u „Pravilima“.</p>`],
      ["Da li onda pisati &Room", `<p>Za sobu bi se isto predavala adresa. Razlika je u značenju: uz ${code("&Room")} pozivalac svoju sobu zadrži i sme da je koristi posle poziva. Po vrednosti je predaje. Ako struktura nije ${code("Copy")}, to je presudno, a broj naredbi nije. Vidi <a href="../moves/index.html">Move, clone and copy</a>.</p>`],
      ["Šta ako soba treba i posle poziva", `<p>Funkcija sme da menja ono što je dobila po vrednosti, a dobila je samo adresu. Kad je ${code("Room")} još i ${code("Copy")}, pa pozivalac svoju sobu koristi i dalje, prevodilac ima dva izlaza. Ako vidi da funkcija u sobu ne piše, preda adresu originala. Ako piše, prvo napravi još jednu sobu samo za taj poziv. Oba slučaja proverava test <code>a_copy_only_when_the_callee_writes</code>. Ta kopija se iz izvora ne vidi.</p>`],
      ["Šta nije nacrtano", `<p>${code("run")} na početku skloni tuđe vrednosti iz ${code("rbx")} i ${code("r14")}, kao u drugom programu. Zatim ${code("n")} i ${code("area")} tu sačekaju da im dođe red. Na slici su samo registri. Veliki <b>rezultati</b> idu istim putem u obrnutom smeru; o njima je <a href="../return_values/index.html">Returning large values</a>.</p>`],
    ],
  }, 290, ["n stiže", "dva polja", "area", "tri polja", "adresa", "space", "razlika"], ({ n }) => [
    ["rdi, 1. broj", n, n, n, _, "adresa", "adresa", _], ["rsi, 2. broj", _, 3, 3, _, _, _, _], ["rbx, čuva n", "tuđe", n, n, n, _, _, _],
    ["r14, čuva area", "tuđe", _, _, 3 * n, 3 * n, 3 * n, 3 * n], ["rax, rezultat", _, _, 3 * n, _, _, 6 * n, 3 * n],
  ], ({ n }) => {
    const room = (o) => [v("room.w", n, o), v("room.h", 3, o), v("room.d", 2, o)], TWO = "area(Floor { w: n, h: 3 })", THREE = "space(Room { w: n, h: 3, d: 2 })";
    return [
      { at: 0, stack: [run()], hl: BIG, say: `Pod širine ${code(n)}, pa soba nad njim. Brojevi su sada ${code("u64")}, i zauzimaju cele registre.` },
      { at: 1, stack: [run()], hl: TWO, say: `Struktura ${code("Floor")} ima 16 bajtova, a na stack-u je nema. Njena dva polja su otišla pravo u registre ${code("rdi")} i ${code("rsi")}.` },
      { at: 2, stack: [run(), call("area", ON)], hl: "floor.w * floor.h", say: `${code("area")} množi ta dva registra. Da su joj polja predata kao dva odvojena broja, naredbe bi bile iste. Dobija se ${code(3 * n)}.` },
      { at: 3, stack: [run(...room(ON))], hl: THREE, say: `${code("Room")} ima tri polja, 24 bajta. Ovog puta se odvaja mesto u okviru ${code("run")} i polja se upisuju jedno za drugim. Prvi rezultat čeka u ${code("r14")}.` },
      { at: 4, stack: [run(...room())], hl: THREE, say: `U ${code("rdi")} ne ide širina, nego <b>adresa</b> prvog polja. To je jedini argument koji se zaista predaje.` },
      { at: 5, stack: [run(...room(OK)), call("space", ON)], hl: "room.w * room.h * room.d", say: `${code("space")} sva tri polja čita iz memorije, preko te adrese. Zapremina je ${code(6 * n)}.` },
      { at: 6, stack: [run(...room())], hl: "space - area", say: `Od nje se oduzme površina iz ${code("r14")}: ${code(3 * n)}.` },
      { at: 6, stack: [], hl: BIG, answer: String(3 * n), say: `Okvir nestaje, a sa njim i 24 bajta sobe. Površina nikad nije ni bila na stack-u.` },
    ];
  });

  // ---------- 5. adresa ----------
  const address = scene({
    id: "adresa", tab: "5. Zbog znaka &", name: "Zbog znaka &", file: "address", title: "Registar nema adresu, pa promenljiva mora u memoriju",
    lead: "Dve lokalne promenljive, obe obični brojevi. Jedna dobije mesto na stack-u, a druga ne postoji nigde. Razlika je u jednom znaku.",
    pro: "Funkcija dobije pogled, kakva god da je vrednost", con: "Broj se upiše u memoriju samo da bi se odatle pročitao",
    article: [
      ["Zašto & traži mesto", `<p>Pogled je adresa, a adresu ima samo ono što je u memoriji. Registar je nema. Čim se ${code("&price")} preda funkciji koja nije ugrađena, broj mora da se upiše na stack. Test <code>an_address_needs_a_place</code> prevede i isti program bez ${code("&")}: tada ${code("run")} u svoj okvir ne upiše nijedan broj.</p>`],
      ["Gde je nestao fee", `<p>Ušao je u naredbu: ${code("addl $5, %eax")}. Vrednost je poznata pri prevođenju, a adresa mu nikome ne treba, pa nema ni mesto ni registar. Obična <code>let</code> promenljiva dakle nije obećanje da će negde postojati.</p>`],
      ["Treba li zato izbegavati &u32", `<p>Za male ${code("Copy")} vrednosti da: ${code("fn look(price: u32)")} je i kraće i ne traži mesto. Kad je funkcija ugrađena u pozivaoca, i ova razlika obično nestane, jer prevodilac vidi i upis i čitanje. Za ${code("String")} ili veliku strukturu pogled i dalje ostaje pravi izbor.</p>`],
      ["Kad vrednost i ne dolazi iz promenljive", `<p>U ${code("look(&(n * 10))")} se isto to desi sa vrednošću bez imena: dobije mesto na stack-u dok traje naredba, o čemu je <a href="../temporaries/index.html">Temporaries</a>. Kad je vrednost poznata unapred, kao u ${code("look(&50)")}, mesto je u samom programu: <a href="../constant_promotion/index.html">Constant promotion</a>.</p>`],
      ["Isto važi i za ispis adrese", `<p>Zato je teško „videti“ promenljivu u registru iz samog Rusta. Čim se ispiše ${code('{:p}')}, tražena je adresa, i promenljiva se preseli u memoriju. Proverava se asemblerom.</p>`],
    ],
  }, 250, ["n stiže", "n * 10", "upis", "&price", "look", "+ fee"], ({ n }) => [
    ["rdi, 1. broj", n, _, _, "adresa price", "adresa price", _], ["eax, rezultat", _, 10 * n, 10 * n, _, 5 * n, 5 * n + 5],
  ], ({ n }) => {
    const price = (o) => v("price", 10 * n, o);
    return [
      { at: 0, stack: [run()], hl: START, say: `Broj ${code(n)} stiže kao i do sada, u registru.` },
      { at: 1, stack: [run()], hl: "let price = n * 10;", say: `Cena je ${code(10 * n)}, i računa se u registru. Da je ovo sve, tu bi i ostala.` },
      { at: 2, stack: [run(price(ON))], hl: "let price = n * 10;", say: `Ali red niže stoji ${code("&price")}. Zato se broj <b>upisuje na stack</b>, i ${code("price")} dobija pravo mesto. Za ${code("fee")} se ne radi ništa.` },
      { at: 3, stack: [run(price())], hl: "look(&price) + fee", say: `Umesto broja, u ${code("rdi")} ide adresa tog mesta.` },
      { at: 4, stack: [run(price(OK)), call("look", ON)], hl: "*price / 2", say: `${code("look")} prvo mora da pročita memoriju da bi došao do broja. Zatim ga prepolovi: ${code(5 * n)}.` },
      { at: 5, stack: [run(price())], hl: "look(&price) + fee", say: `Petica je upisana u samu naredbu sabiranja. Dobija se ${code(5 * n + 5)}, a ${code("fee")} nigde nije ni postojao.` },
      { at: 5, stack: [], hl: START, answer: String(5 * n + 5), say: `Vraća se ${code(5 * n + 5)}. Od dve promenljive je mesto dobila ona čiju je adresu neko tražio.` },
    ];
  });

  LC.start({
    title: "Arguments in registers", group: "Stack", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "Šta od argumenata, promenljivih i rezultata uopšte ne stigne do stack-a, i zbog čega ipak mora: poziv u sredini, sedmi argument, treće polje, znak &.",
    main: { param: "n", number: true, arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "broj n", size: 4 }],
      presets: [{ label: "Četiri", values: { n: "4" } }, { label: "Devet", values: { n: "9" } }, { label: "Jedan", values: { n: "1" } }],
      parse({ n }) {
        if (!/^\s*[1-9]\s*$/.test(n)) throw new Error("Broj od 1 do 9.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 9) }),
      valid: ({ n }, answer, { id }) => answer === String({ "dva-broja": 2 * n + 7, "preko-poziva": 9 * n + 5, sedmi: 9 * n + 32, polja: 3 * n, adresa: 5 * n + 5 }[id]),
    },
    scenes: [numbers, survivor, seventh, fields, address],
    compare: {
      tab: "Pravila", verdictTitle: "Mali broj malih vrednosti ne vidi stack",
      verdict: () => `<p>Okvir na stack-u je slika značenja: svaki poziv ima svoje promenljive. Gde će one stvarno biti, bira prevodilac, a registar je prvi izbor. Na stack ih teraju četiri stvari sa ove stranice.</p>
        <table><thead><tr><th>šta se desi</th><th>šta ode na stack</th></tr></thead><tbody>
        <tr><td>ništa posebno, do šest celih brojeva</td><td>samo povratna adresa</td></tr>
        <tr><td>vrednost treba i posle poziva</td><td>tuđ registar, ili sama vrednost kad registara nestane</td></tr>
        <tr><td>sedmi ceo broj ili adresa među argumentima</td><td>taj argument</td></tr>
        <tr><td>struktura sa tri polja od po 8 bajtova</td><td>cela struktura, a putuje njena adresa</td></tr>
        <tr><td>nekome se predaje ${code("&x")}</td><td>${code("x")}</td></tr></tbody></table>
        <p>Pročitano iz asemblera, ${code("rustc -O")} 1.91.1 za x86-64 Linux, za funkcije koje nisu ugrađene. Na drugom procesoru registri su drugi i ima ih drugačije. Brzina nije merena.</p>`,
      article: [
        ["Kako stiže koji tip", `<table><thead><tr><th>argument</th><th>bajtova</th><th>kako stiže</th></tr></thead><tbody>
          <tr><td>${code("u32")}, ${code("&T")}, ${code("Box<T>")}</td><td>4 ili 8</td><td>jedan registar</td></tr>
          <tr><td>${code("&str")}, ${code("&[T]")}</td><td>16</td><td>dva registra: adresa i dužina</td></tr>
          <tr><td>${code("Option<u32>")}</td><td>8</td><td>dva registra: ima li vrednosti, i vrednost</td></tr>
          <tr><td>struktura od dva ${code("u64")}</td><td>16</td><td>dva registra</td></tr>
          <tr><td>${code("[u32; 2]")}</td><td>8</td><td>jedan registar, oba broja spojena</td></tr>
          <tr><td>${code("[u32; 4]")}</td><td>16</td><td>preko adrese</td></tr>
          <tr><td>${code("Vec<T>")}, ${code("String")}</td><td>24</td><td>preko adrese ta tri broja; sadržaj ostaje na heap-u</td></tr>
          <tr><td>${code("f64")}</td><td>8</td><td>jedan od posebnih registara za razlomljene brojeve</td></tr></tbody></table>
          <p>Tabela pokazuje i da veličina nije jedino pravilo: tri reda imaju po 16 bajtova, a jedan od njih ide preko adrese.</p>`],
        ["Šta od ovoga jezik obećava", `<p>Ništa. Za obične Rust funkcije dokumentacija kaže da način pozivanja nema obećanja o postojanosti („offers no stability guarantees“). Zato testovi pri svakoj proveri prevedu programe sa stranice i pogledaju naredbe; ako novo izdanje nešto promeni, padnu. Za ${code('extern "C"')} je drugačije: tamo raspored propisuje sistem, jer se obe strane prevode odvojeno.</p>`],
        ["Šta to znači za svakodnevni kod", `<ul><li>Male ${code("Copy")} vrednosti predaj po vrednosti, a ne kao ${code("&u32")}.</li>
          <li>Ne pakuj brojeve ručno i ne izbegavaj male strukture: dva polja sa imenom koštaju isto što i dva broja.</li>
          <li>Za veće vrednosti biraj po vlasništvu: ${code("&T")} kad je dovoljno pogledati, ${code("T")} kad se predaje.</li>
          <li>Ne broj argumente zbog registara. Kratke funkcije se ionako ugrade u pozivaoca, pa poziva i nema.</li></ul>`],
        ["Kako da sam pogledaš", `<p><code>rustc -O --crate-type lib --emit asm program.rs</code> napravi ${code("program.s")}. Uz funkciju dodaj ${code("#[inline(never)]")} i ${code("pub")}, inače je možda nećeš naći. Zatim traži ${code("%rsp")}: svaki red oblika ${code("mov… 4(%rsp)")} ili ${code("mov… (%rsp)")} je pristup okviru na stack-u. ${code("push")} i ${code("pop")} na početku i kraju su sklonjeni registri, ili samo poravnanje.</p>`],
        ["Šta je izostavljeno", `<p>Veliki rezultati i skrivena adresa kojom se vraćaju, jer imaju svoju stranicu. Funkcije sa ${code('extern "C"')} i promenljivim brojem argumenata. I drugi procesori: na njima je zamisao ista, a brojevi i imena nisu, i ovde nisu provereni.</p>`],
        ["Povezane stranice", `<ul><li><a href="../stack_frames/index.html"><b>Function calls and stack frames</b></a>: isti pozivi kako ih program znači, sa svakom promenljivom u okviru.</li>
          <li><a href="../return_values/index.html"><b>Returning large values</b></a>: skrivena adresa u suprotnom smeru, i kad se velika vrednost kopira.</li>
          <li><a href="../recursion/index.html"><b>Recursion and stack overflow</b></a>: kad se okviri nagomilaju, i najmanji postane važan.</li>
          <li><a href="../struct_layout/index.html"><b>Struct layout</b></a>: raspored polja kad struktura ipak ode u memoriju.</li>
          <li><a href="../string_slices/index.html"><b>String, &amp;str and bytes</b></a>: adresa i dužina, dva broja koja ovde putuju u dva registra.</li>
          <li><a href="../../rust_patterns/flexible_params/index.html"><b>Flexible parameters</b></a>: koji tip parametra izabrati, bez obzira na registre.</li><li><a href="../aliasing_rules/index.html"><b>Aliasing rules</b></a>: isti način čitanja asemblera, na pitanju koliko se puta čita memorija.</li></ul>`],
        ["Dokumentacija", `<p>${doc("reference/items/external-blocks.html#abi", "ABI")} (šta važi za ${code("Rust")}, a šta za ${code('extern "C"')}), ${doc("reference/attributes/codegen.html#the-inline-attribute", "The inline attribute")} i ${doc("rustc/command-line-arguments.html", "rustc: Command-line Arguments")} (${code("--emit")}).</p>`],
      ],
    },
  });
})();
