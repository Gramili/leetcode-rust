// Future size: memorija i bajtovi, red po red. Crteže prave LC.memory i LC.byteRows iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, DIM = { state: "ghost" }, OLD = { state: "dim" }, FREED = { freed: true }, GONE = { moved: true };
  const START = "pub fn run(n: u8) -> String {";
  const pic = (top, rows) => ({ height: top + (rows ? 34 + rows * 52 : 0), draw: (f) => [...LC.memory(f, top), ...(rows ? LC.byteRows(f.bytes, top) : [])] });
  const at = (stack, hl, say, o = {}) => ({ stack, heap: [], count: [0, 0], hl: [hl].flat(), say, ...o });
  const S = { t: "s", size: 1 }, one = (t, o = {}) => ({ t: String(t), size: 1, ...o }), pad = (n) => ({ pad: n });

  const dropped = {
    id: "drop", tab: "1. drop", name: "drop ne vraća mesto", file: "dropped", title: "Heap je prazan, a 24 bajta ostaju", ...pic(400),
    lead: "Vrednost koju vrati <code>async fn</code> ima mesto za sve što može da zatreba dok čeka. Zato se veliki podatak oslobodi pre <code>.await</code>. <code>drop</code> to uradi samo na heap-u; sama vrednost se smanji tek kad se završi blok.",
    pro: "Blok vraća i mesto u vrednosti, a <code>drop</code> bar memoriju na heap-u", con: "Iz koda se ne vidi da je mesto ostalo; to pokaže samo merenje",
    article: [
      ["Od čega se sastoji 40, a od čega 16", `<p><code>data</code> uzima 24 bajta, a <code>len</code> 8. Po bajt uzmu <code>n</code>, oznaka dokle se stiglo, <code>ready(())</code> i oznaka da li je <code>data</code> već oslobođen. Još četiri su prazna zbog poravnanja. Kad nema <code>data</code>, nema ni njegove oznake, pa ostane 8 + 8.</p>`],
      ["Zašto drop nije dovoljan", `<p><code>data.len()</code> je napravio pozajmicu od <code>data</code>. Za takvu promenljivu ovaj prevodilac čuva mesto do kraja bloka u kome je napravljena, ma šta joj se u međuvremenu desilo. Test <code>what_gives_the_room_back</code> pokazuje da ne pomaže ni kad se <code>data</code> preda drugoj niti: i dalje je 40.</p>
        <p>Kad je promenljiva samo napravljena i oslobođena, bez ijedne pozajmice, mesto se ne čuva. Na to se teško osloniti, jer pozajmicu pravi i svaki poziv metode sa <code>&amp;self</code>.</p>`],
      ["Obična funkcija radi isto što i blok", `<p>Ako <code>data</code> živi u običnoj funkciji <code>count(n)</code> koja vrati samo dužinu, on je u njenom okviru i u vrednost ne ulazi. Izmereno je isto kao sa blokom, 16. To je često i čitljivije.</p>`],
      ["Isti razlog, druga posledica: Send", `<p>Ni <code>Send</code> se ne vraća sa <code>drop</code>. Ako je iz <code>Rc</code> nešto pročitano sa <code>*word</code>, pa je zatim oslobođen, vrednost sa ovim prevodiocem i dalje nije <code>Send</code>: <code>has type \`Rc&lt;u8&gt;\` which is not \`Send\`</code>. Sa blokom prolazi. Oba slučaja su u <code>src/lib.rs</code>.</p>`],
      ["Šta drop ipak radi", `<p>Oslobodi memoriju na heap-u, zatvori fajl, otključa bravu. Kad je na heap-u megabajt, tih 24 bajta u vrednosti nisu problem i <code>drop</code> je sasvim dobar. Blok je važan kad je veliki podatak u samoj vrednosti, kao niz na stranici <a href="../async_futures/index.html#velicina">Async functions and futures</a>.</p>`],
    ],
    frames({ n }) {
      const p = (data, len, o = {}) => [v("pin!.data", data, { size: 24, ...o.data }), v("pin!.len", len, { size: 8, ...o.len }), v("pin!.ostalo", "8 bajtova", { size: 8, ...o.rest })];
      const b = (o) => v("b", "16 bajtova", { size: 16, ...o }), small = (o) => v("small", 16, o), big = (o) => v("big", 40, o), a = (o) => v("a", "adresa", { to: "run.pin!.data", borrow: true, ...o });
      const poll = { name: "poll", vars: [v("self", "adresa", { to: "run.pin!.data", borrow: true })] };
      const B = (o = {}) => ({ id: "h", title: `${n} B od data`, cells: Array(n).fill(String(n)), ...o }), full = `ptr, len ${n}, cap ${n}`, HOLD = { data: { to: "h" } }, HOLE = "prazno, 24 bajta";
      return [
        at([run()], START, `Prazan okvir. ${code("dropped")} i ${code("closed")} rade isto: naprave ${code("Vec")}, zapamte mu dužinu, oslobode ga, pa čekaju.`),
        at([run(b(ON))], "let b = closed(n);", `Prvo druga funkcija. Poziv ne izvrši telo, nego vrati vrednost. U njoj je mesto za ${code("len")} i nekoliko sitnih bajtova. Za ${code("inner")} mesta nema, jer se njegov blok završi pre čekanja.`),
        at([run(b(), small(ON))], "let small = size_of_val(&b);", `16 bajtova. Veličina se zna pri prevođenju, pa ne zavisi od ${code("n")}.`),
        at([run(b(), small(), ...p("mesto: 24 bajta", "mesto: 8 bajtova", { data: ON, len: ON, rest: ON }), a(ON))], "let a = pin!(dropped(n));", `Sad ona sa ${code("drop")}. U vrednosti je i mesto za ceo ${code("data")}. ${code("pin!")} je vrednosti dao stalno mesto, a promenljiva ${code("a")} je put do nje.`),
        at([run(b(), small(), ...p("mesto: 24 bajta", "mesto: 8 bajtova"), a(), big(ON))], "let big = size_of_val(&*a);", `40 bajtova, dva i po puta više. Zašto, vidi se kad telo krene.`),
        at([run(b(), small(), ...p(full, "mesto: 8 bajtova", { data: { ...HOLD.data, ...ON } }), a(), big()), poll], ["match a.poll(&mut cx) {", "let data = vec![n; usize::from(n)];"], `${code("poll")} izvršava telo. ${code("data")} se upisuje na svoje mesto u vrednosti, a ${n === 1 ? "bajt je" : "bajtovi su"} na heap-u.`, { heap: [B()], count: [1, 0] }),
        at([run(b(), small(), ...p(full, n, { ...HOLD, len: ON }), a(), big()), poll], "let len = data.len();", `Dužina treba i posle čekanja, pa je i ona u vrednosti. ${code("len()")} pri tome na trenutak pozajmi ${code("data")}.`, { heap: [B()], count: [1, 0] }),
        at([run(b(), small(), ...p(HOLE, n, { data: BAD }), a(), big()), poll], "drop(data);", `Blok na heap-u je oslobođen. Ali tri polja od ${code("Vec")}-a, ${code("ptr")}, ${code("len")} i ${code("cap")}, imala su mesto u samoj vrednosti. <b>To mesto se ne može vratiti</b>: veličina tipa je stalna.`, { heap: [B(FREED)], count: [1, 1] }),
        at([run(b(), small(), ...p(HOLE, n, { data: DIM, rest: ON }), a(), big()), poll], "ready(()).await; // mesto za data", `Čekanje. ${code("ready")} je odmah gotov, ali da odgovor kasni, vrednost bi sve vreme nosila 24 prazna bajta.`, { heap: [B(FREED)], count: [1, 1] }),
        at([], 'Poll::Ready(len) => format!("{len}: {big} {small}"),', `Dužina je ista, ${code(n)}, a veličine su 40 i 16. ${code("drop")} je ispraznio heap, a blok bi i vrednost.`, { heap: [B(FREED)], count: [1, 1], answer: `${n}: 40 16` }),
      ];
    },
  };

  const row = (name, ...fields) => ({ name, fields });
  // Dve vrednosti na stalnim mestima, putevi do njih, i okvir pomoćne funkcije ask.
  const pair = (A, sizeA, B, sizeB) => (step, { on, x, y } = {}) => {
    const vars = [v(`pin!(${A})`, `${sizeA} bajtova`, { size: sizeA, ...(on === "A" ? ON : {}) })];
    if (step > 0) vars.push(v(`pin!(${B})`, `${sizeB} bajtova`, { size: sizeB, ...(on === "B" ? ON : {}) }));
    vars.push(v("a", step > 2 ? "" : "adresa", step > 2 ? GONE : { to: `run.pin!(${A})`, borrow: true, ...(on === "A" ? ON : {}) }));
    if (step > 0) vars.push(v("b", step > 4 ? "" : "adresa", step > 4 ? GONE : { to: `run.pin!(${B})`, borrow: true, ...(on === "B" ? ON : {}) }));
    if (step > 1) vars.push(v("sizes", `[${sizeA}, ${sizeB}]`, { size: 16, ...(on === "sizes" ? ON : {}) }));
    if (step > 3) vars.push(v("x", `Ready(${x})`, on === "x" ? ON : {}));
    if (step > 5) vars.push(v("y", `Ready(${y})`, on === "y" ? ON : {}));
    const asked = step === 3 ? A : step === 5 ? B : null;
    return [run(...vars), ...(asked ? [{ name: "ask", vars: [v("fut", "adresa", { to: `run.pin!(${asked})`, borrow: true })] }] : [])];
  };

  const inTurn = {
    id: "redom", tab: "2. Dva čekanja", name: "Isto mesto ili dva mesta", file: "in_turn", title: "Drugi step na mesto prvog", ...pic(384, 2),
    lead: "Ono što se čeka stoji u vrednosti koja čeka. Kad se dva poziva prave jedan po jedan, drugi dobije mesto prvog. Kad se oba naprave unapred, svaki mora da ima svoje.",
    pro: "Bez ikakve cene: isti posao, isti redosled, manja vrednost", con: "Pravilo se lako pokvari kad se poziv samo izvuče u promenljivu",
    article: [
      ["Zašto se mesta preklapaju", `<p>Vrednost je u svakom trenutku u jednom stanju: čeka prvi <code>step</code> ili čeka drugi. Kao kod <a href="../enum_size/index.html">enum-a</a>, stanja dele iste bajtove, a mesta ima koliko traži najveće. Zato ni deset čekanja zaredom ne napravi deset puta veću vrednost.</p>`],
      ["Od čega se sastoji 11", `<p>Sam <code>step</code> je 7: oznaka stanja, <code>n</code>, četiri bajta za <code>buf</code> i jedan za <code>ready(())</code>. <code>in_turn</code> doda četiri: svoju oznaku, <code>n</code>, bajt u kome je kopija od <code>n</code> dok čeka prvi, i bajt za <code>first</code> dok čeka drugi. Ta dva se nikad ne koriste istovremeno, a ovaj prevodilac ih ipak nije preklopio.</p>`],
      ["Od čega se sastoji 19", `<p>Dva puta po 7, zatim oznaka stanja, <code>n</code> i <code>first</code>, i još dva bajta tipa <code>bool</code>. Njima prevodilac prati da li su <code>one</code> i <code>two</code> već potrošeni, da zna šta treba osloboditi ako se od čekanja odustane.</p>`],
      ["Šta se dobije pravljenjem unapred", `<p>Ovde ništa. Poziv ne pokreće telo, pa <code>two</code> ne radi dok se čeka <code>one</code>. Tek kad neko pita oba naizmenično, na primer makro <code>join!</code> iz paketa <code>futures</code> ili <code>tokio</code>, oba stvarno napreduju. Tada oba mesta i trebaju, i to je cena istovremenog čekanja.</p>`],
      ["Kako su mesta proverena", `<p>Raspored nije obećan, pa je pročitan od prevodioca (<code>-Zprint-type-sizes</code>), a mesta potvrđuje test <code>places_inside_the_value</code>: adresa od <code>buf</code> je u <code>in_turn</code> oba puta 6 bajtova od početka vrednosti, a u <code>up_front</code> prvo 14, pa 7.</p>`],
      ["Šta nije nacrtano", `<p>Okvir u kome radi samo telo, ispod okvira <code>ask</code>, i <code>Context</code> koji <code>ask</code> pravi.</p>`],
    ],
    frames({ n }) {
      const st = pair("in_turn", 11, "up_front", 19), out = 4 * n + 2, f = 2 * n, x = { x: out }, xy = { x: out, y: out };
      const stepAt = (k, t, o) => ({ t: `${t}step(${n + k})`, size: 7, ...o }), N = one(n), first = (o) => one(f, o), flag = (o) => one("o", o);
      const A = (...rest) => row("a: in_turn", S, N, ...rest), B = (...rest) => row("b: up_front", S, N, ...rest);
      const a0 = A(pad(9)), b0 = B(pad(17)), aEnd = A(pad(9));
      return [
        at([run()], START, `Prazan okvir. ${code("in_turn")} i ${code("up_front")} vraćaju isti broj. Druga je nastala tako što su pozivi izvučeni u promenljive, „radi preglednosti“.`, { bytes: [] }),
        at(st(0, { on: "A" }), "let a = pin!(in_turn(n));", `Vrednost od 11 bajtova. Telo nije počelo, pa su upisani samo oznaka stanja, ${code("s")}, i argument ${code("n")}. Ostalih devet čeka svoj sadržaj.`, { bytes: [a0] }),
        at(st(1, { on: "B" }), "let b = pin!(up_front(n));", `Druga vrednost ima 19 bajtova, iako joj je na početku upisano isto.`, { bytes: [a0, b0] }),
        at(st(2, { on: "sizes" }), "let sizes = [size_of_val(&*a), size_of_val(&*b)];", `Obe veličine su poznate pre nego što ijedno telo krene. Sada da vidimo šta u ta mesta dođe.`, { bytes: [a0, b0] }),
        at(st(3), ["let x = ask(a);", "let first = step(n).await;"], `Telo je pozvalo prvi ${code("step")} i čeka ga. Vrednost koju je ${code("step")} vratio je <b>u samoj vrednosti</b>, od mesta 4 do kraja. Na mestu 2 je kopija od ${code("n")}, jer će zatrebati još jednom.`, { bytes: [A(N, pad(1), stepAt(0, "", ON)), b0] }),
        at(st(3), "let second = step(n + 1).await;", `Prvi je gotov i od njega je ostao samo broj ${code(f)}, na mestu 3. Drugi ${code("step")} dolazi na <b>iste bajtove</b>, opet od mesta 4.`, { bytes: [A(pad(1), first(), stepAt(1, "", ON)), b0] }),
        at(st(4, { ...x, on: "x" }), "let x = ask(a);", `Zbir je ${code(out)}. Dva poziva su prošla kroz jedno mesto.`, { bytes: [aEnd, b0] }),
        at(st(5, x), ["let y = ask(b);", "let one = step(n);", "let two = step(n + 1);"], `Kod druge su oba poziva napravljena pre prvog čekanja. ${code("two")} mora da sačeka svoj red, pa odmah dobija mesto u vrednosti, od 5 do 11. ${code("one")} je još u okviru tela; na svoje mesto, od 12, dolazi čim počne da se čeka. Dva bajta ${code("o")} pamte da nijedan nije potrošen.`, { bytes: [aEnd, B(pad(1), flag(), flag(), stepAt(1, "two: ", ON), pad(7))] }),
        at(st(5, x), "let first = one.await;", `Čeka se ${code("one")}. Oba postoje u isto vreme, pa ne mogu na isto mesto. A ${code("two")} do svog reda samo zauzima sedam bajtova: posao mu ne napreduje, jer ga niko ne pita.`, { bytes: [aEnd, B(pad(1), flag(OLD), flag(), stepAt(1, "two: ", BAD), stepAt(0, "one: ", ON))] }),
        at(st(5, x), "let second = two.await;", `Tek sada radi ${code("two")}. Mesto od ${code("one")} je ostalo prazno i do kraja ne služi ničemu.`, { bytes: [aEnd, B(first(), flag(OLD), flag(OLD), stepAt(1, "two: ", ON), pad(7))] }),
        at([], 'format!("{x} {y}: {sizes:?}")', `Rezultat je isti, ${code(out)}, i redosled posla je isti. Razlika je samo u mestu: 11 prema 19.`, { bytes: [], answer: `${xy.x} ${xy.y}: [11, 19]` }),
      ];
    },
  };

  const forwarded = {
    id: "prosledjivanje", tab: "3. Kroz nivoe", name: "Argument na svakom nivou", file: "forwarded", title: "Četiri bajta zapamćena četiri puta", ...pic(384, 2),
    lead: "<code>handle</code> preda poruku funkciji <code>check</code>, a ona funkciji <code>send</code>. Svaka je <code>async</code>, pa svaka u svojoj vrednosti ima svoje mesto za istu poruku.",
    pro: "Funkcija koja samo prosleđuje ne mora da bude <code>async</code>, i tada ne dodaje ništa", con: "To ne može čim funkcija posle čekanja radi još nešto",
    article: [
      ["Od čega se sastoji 20", `<p><code>send</code> ima 10 bajtova: oznaku stanja, argument <code>msg</code>, još jednu <code>msg</code>, onu koju telo koristi, i bajt za <code>ready(())</code>. <code>check</code> doda svoju oznaku i svoju <code>msg</code>, to je 15, pa <code>handle</code> isto, i to je 20.</p>`],
      ["Kod velikog argumenta to više nije sitnica", `<p>Isti lanac sa nizom od 4096 bajtova daje vrednost od 16.388: četiri puta niz i četiri bajta. Test <code>passing_through_three_levels</code> to proverava. Clippy ima proveru <code>large_futures</code>, koja nije uključena sama od sebe, i podrazumevano upozorava tek preko 16.384.</p>`],
      ["Pogled umesto vrednosti", `<p>Sa <code>&amp;[u8; 4096]</code> isti lanac ima 56 bajtova. Umnožava se samo adresa. Cena je što vlasnik mora da živi dok se čeka, pa takva vrednost ne može na primer u <code>tokio::spawn</code>, koji traži <code>'static</code>. Za poruku od četiri bajta pogled je veći od same poruke, pa se ne isplati.</p>`],
      ["Vec nije lek za umnožavanje", `<p>I <code>Vec</code> se pamti na svakom nivou, svaki put 24 bajta: isti lanac ima 120. Bajtovi na heap-u se pri tome ne prepisuju, pa je za veliku poruku to i dalje mnogo manje od 16.388.</p>`],
      ["async move umesto async fn", `<p>Kad se <code>send</code> napiše kao obična funkcija koja vrati <code>async move { … }</code>, ovaj prevodilac pamti samo jednu <code>msg</code>: 6 bajtova umesto 10. Clippy predlaže suprotno, <code>manual_async_fn</code>, jer je <code>async fn</code> čitljivije. Vredi samo uz merenje, za stvarno velik argument.</p>`],
      ["Šta se gubi bez async", `<p>U <code>thin</code> ne može da stoji <code>.await</code>, pa ni posao posle njega. Ako telo dobije red pre poziva <code>send</code>, on se izvrši odmah pri pozivu, a ne tek kad neko upita. Kod <code>async fn</code> se pre prvog pitanja ne izvrši ništa.</p>`],
    ],
    frames({ n }) {
      const st = pair("handle", 20, "thin", 10), out = 2 * n, x = { x: out };
      const M = (t, o = {}) => ({ t, size: 4, ...o }), old = M("ranija", OLD), now = (o) => M("msg", o), A = (...rest) => row("a: handle", S, ...rest), B = (...rest) => row("b: thin", S, ...rest);
      const a0 = A(now(), pad(15)), b0 = B(now(), pad(5)), aEnd = A(old, pad(15)), wait = one("r", ON);
      return [
        at([run()], START, `Prazan okvir. Poruka ima četiri bajta, a svaki je ${code(n)}.`, { bytes: [] }),
        at(st(0, { on: "A" }), "let a = pin!(handle([n; 4]));", `Vrednost od ${code("handle")} ima 20 bajtova. Upisana je samo poruka, od mesta 1 do 4. Iza nje je mesto za sve što će ${code("handle")} čekati.`, { bytes: [a0] }),
        at(st(1, { on: "B" }), "let b = pin!(thin([n; 4]));", `${code("thin")} nije ${code("async")}. Pozvala je ${code("send")} i vratila tačno ono što je dobila, pa je to vrednost od ${code("send")}, 10 bajtova.`, { bytes: [a0, b0] }),
        at(st(2, { on: "sizes" }), "let sizes = [size_of_val(&*a), size_of_val(&*b)];", `20 prema 10 za istu poruku i isti posao.`, { bytes: [a0, b0] }),
        at(st(3), ["let x = ask(a);", "check(msg).await"], `${code("handle")} poziva ${code("check")}. Dobijena vrednost dolazi na mesto 5, sa svojom oznakom i <b>svojom</b> porukom. Ona ranija se više ne čita, ali mesto joj ostaje.`, { bytes: [A(old, S, now(ON), pad(10)), b0] }),
        at(st(3), "send(msg).await", `${code("check")} uradi isto sa ${code("send")}. Od mesta 10 počinje treća vrednost, unutar druge, unutar prve.`, { bytes: [A(old, S, old, S, now(ON), pad(5)), b0] }),
        at(st(3), "ready(()).await;", `Telo od ${code("send")} uzme poruku u svoju promenljivu, na mestu 15, i čeka. ${code("r")} je ${code("ready")}. Ista četiri bajta su sada u vrednosti četiri puta, a čita se samo poslednja.`, { bytes: [A(old, S, old, S, old, now(ON), wait), b0] }),
        at(st(4, { ...x, on: "x" }), "msg[0] + msg[3]", `${n} + ${n} = ${code(out)}. Rezultat izlazi kroz sva tri nivoa.`, { bytes: [aEnd, b0] }),
        at(st(5, x), "let y = ask(b);", `Kroz ${code("thin")} ima samo jedan nivo: argument i promenljiva u telu od ${code("send")}. Dve poruke umesto četiri.`, { bytes: [aEnd, B(old, now(ON), wait)] }),
        at([], 'format!("{x} {y}: {sizes:?}")', `Isti rezultat, upola manje mesta. Svaki izostavljeni ${code("async")} nivo je ovde uštedeo pet bajtova: poruku i oznaku.`, { bytes: [], answer: `${out} ${out}: [20, 10]` }),
      ];
    },
  };

  const rare = {
    id: "retka_grana", tab: "4. Box::pin", name: "Retka grana na heap-u", file: "rare_path", title: "Mesto za granu u koju se možda ne uđe", ...pic(390),
    lead: "Popravka <code>repair</code> treba samo kad je <code>n</code> veće od 4. Bez <code>Box</code>-a svaka vrednost ima mesto za nju. Sa <code>Box::pin</code> ima mesto za adresu, a memorija se traži samo kad zatreba.",
    pro: "Česta grana ne plaća retku ni jednim traženjem memorije", con: "Retka grana traži memoriju pri svakom ulasku, a mala vrednost bi se time i povećala",
    article: [
      ["Od čega se sastoji 69, a od čega 16", `<p><code>repair</code> je 67: <code>buf</code> od 64, pa <code>n</code>, oznaka stanja i <code>ready(())</code>. <code>plain</code> doda svoju oznaku i svoj <code>n</code>. U <code>boxed</code> je umesto toga adresa, 8 bajtova, i još <code>n</code>, oznaka i šest praznih zbog poravnanja.</p>`],
      ["Zašto se mesto čuva i kad se ne uđe", `<p>Grana se bira tek dok program radi, a veličina tipa je jedna i zna se ranije. Mora da stane i najgori slučaj. Isto je kod <a href="../enum_size/index.html">enum-a</a> sa jednom velikom varijantom, i lek je isti.</p>`],
      ["Kada se Box::pin ne isplati", `<p>Kad je ono unutra malo. Test <code>a_box_can_also_cost_more</code> uzima <code>step</code> iz drugog programa, od 7 bajtova. Funkcija koja ga čeka direktno ima 9, a sa <code>Box::pin</code> 16, i uz to traženje memorije.</p>
        <p>Ne isplati se ni kad se u granu ulazi skoro uvek: memorija se tada svejedno traži, samo na dva mesta. Koliko traženje traje ovde nije mereno.</p>`],
      ["Zašto baš Box::pin, a ne Box::new", `<p>Vrednost od <code>async fn</code> posle prvog <code>poll</code> ne sme da se pomeri. <code>Box::pin</code> je zato odmah i zaključa na mestu. Ceo razlog je na stranici <a href="../async_futures/index.html#box_pin">Async functions and futures</a>.</p>`],
      ["Gde staviti Box", `<p>Na najvišem mestu gde je velika vrednost samo jedna od grana. Sve funkcije iznad tog mesta postanu manje, jer umesto cele grane nose adresu. Ispod njega se ne menja ništa.</p>`],
    ],
    frames({ n }) {
      const deep = n > 4, out = deep ? 2 * n : n;
      const a = (o = {}) => [v("a.repair", "mesto: 67 bajtova", { size: 67, ...o.repair }), v("a.ostalo", "2 bajta", { size: 2, ...o.rest })], big = (o) => v("big", 69, o), small = (o) => v("small", 16, o);
      const place = (box, o = {}) => [v("pin!.Box", box, { size: 8, ...o }), v("pin!.ostalo", "8 bajtova", { size: 8, ...o.rest })], b = (o) => v("b", "adresa", { to: "run.pin!.ostalo", borrow: true, ...o });
      const poll = { name: "poll", vars: [v("self", "adresa", { to: "run.pin!.ostalo", borrow: true })] }, ROOM = "mesto: 8 bajtova";
      const H = (text, o = {}) => ({ id: "h", title: "vrednost od repair: 67 B", text, ...o }), BRANCH = "if n > 4 { Box::pin(repair(n)).await } else { n }";
      const base = [
        at([run()], START, `Prazan okvir. Ulaz je ${code(n)}, pa će grana sa ${code("repair")} biti ${deep ? "potrebna" : "preskočena"}.`),
        at([run(...a({ repair: ON, rest: ON }))], "let a = plain(n);", `Bez ${code("Box")}-a. Vrednost ima mesto za ceo ${code("repair")}, sa njegovih 64 bajta za ${code("buf")}, ma koliko bilo ${code("n")}.`),
        at([run(...a(), big(ON))], "let big = size_of_val(&a);", `69 bajtova. Ovoliko bi nosio i svaki zahtev koji u tu granu nikad ne uđe.`),
        at([run(...a(), big(), ...place(ROOM, { ...ON, rest: ON }), b(ON))], "let b = pin!(boxed(n));", `Sa ${code("Box::pin")} na mestu grane stoji samo adresa. Heap je i dalje prazan, jer telo nije počelo.`),
        at([run(...a(), big(), ...place(ROOM), b(), small(ON))], "let small = size_of_val(&*b);", `16 bajtova: adresa i osam ostalih.`),
      ];
      if (!deep) return [...base,
        at([run(...a(), big(), ...place("ne koristi se", DIM), b(), small()), poll], ["match b.poll(&mut cx) {", BRANCH], `${code(n)} nije veće od 4, pa se vraća odmah. Memorija na heap-u <b>nije ni tražena</b>.`),
        at([], 'Poll::Ready(out) => format!("{out}: {big} {small}"),', `Isti rezultat uz 16 bajtova umesto 69. Probaj i ${code("n")} veće od 4.`, { answer: `${out}: 69 16` }),
      ];
      return [...base,
        at([run(...a(), big(), ...place("adresa", { to: "h", ...ON }), b(), small()), poll], ["match b.poll(&mut cx) {", BRANCH], `${code(n)} je veće od 4. Tek sada se traži blok, tačno veličine ${code("repair")}, a u vrednost se upiše njegova adresa.`, { heap: [H("nije počelo", ON)], count: [1, 0] }),
        at([run(...a(), big(), ...place("adresa", { to: "h" }), b(), small()), poll], ["let buf = [n; 64];", "ready(()).await;"], `Telo od ${code("repair")} radi, a njegovih 64 bajta su na heap-u. Vrednost koja čeka je i dalje 16.`, { heap: [H(`buf: 64 puta ${n}`, ON)], count: [1, 0] }),
        at([run(...a(), big(), ...place("oslobođeno", DIM), b(), small()), poll], "buf[0] + buf[63]", `${n} + ${n} = ${code(out)}. Čim je grana gotova, ${code("Box")} nestaje i blok se vraća.`, { heap: [H("", FREED)], count: [1, 1] }),
        at([], 'Poll::Ready(out) => format!("{out}: {big} {small}"),', `16 umesto 69, uz jedno traženje memorije. Kad ${code("n")} nije veće od 4, nema ni njega.`, { heap: [H("", FREED)], count: [1, 1], answer: `${out}: 69 16` }),
      ];
    },
  };

  const ERR = "E0733: vrednost bi u sebi sadržala samu sebe";
  const itself = {
    id: "greska", tab: "5. E0733", name: "Funkcija koja čeka samu sebe", file: "itself", fails: "E0733", title: "Vrednost bez poslednjeg bajta", ...pic(230, 1),
    lead: "Ono što se čeka je deo vrednosti koja čeka. Ako <code>down</code> čeka <code>down</code>, u njoj je još jedna <code>down</code>, a u ovoj opet jedna. Takva veličina ne postoji.",
    pro: "Kvar se vidi pri prevođenju, a poruka predlaže <code>Box::pin</code>", con: "Obična rekurzija istog oblika prolazi, pa greška iznenadi",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0733]: recursion in an async fn requires boxing</code>. Pokaže poziv unutar tela, <code>recursive call here</code>, i kaže da treba posredni korak <code>such as \`Box::pin\` to avoid an infinitely sized future</code>.</p>`],
      ["Zašto obična rekurzija prolazi", `<p>Tamo svaki poziv dobije <b>nov okvir</b> na stack-u, tek kad se do njega dođe. Zato broj nivoa ne mora da se zna unapred; to je tema stranice <a href="../recursion/index.html">Recursion and stack overflow</a>. Ovde okvira nema: sve što treba tokom čekanja je u jednoj vrednosti, a njena veličina mora da se zna pri prevođenju.</p>`],
      ["Kako raste kad nivoa ima konačno", `<p>Četiri posebne funkcije iste građe, gde svaka čeka sledeću, imaju redom 4, 6, 8 i 10 bajtova: svaki nivo doda oznaku i <code>n</code>. Test <code>every_level_adds_two_bytes</code>. Rekurzija bi to sabirala bez kraja.</p>`],
      ["Kako se popravlja", `<p><code>1 + Box::pin(down(n - 1)).await</code>. Sada je unutra adresa, pa svaka vrednost ima 16 bajtova, ma kolika bila dubina. Cena je jedno traženje memorije po nivou. Isti lek ima lista čiji čvor sadrži sledeći čvor, na stranici <a href="../box_list/index.html">Box and linked nodes</a>.</p>`],
      ["Bez Box-a", `<p>Kad se rekurzija može napisati kao petlja, ne treba ni <code>Box</code>. Petlja sa <code>.await</code> u telu ima jedno mesto za ono što čeka i koristi ga u svakom krugu, kao dva čekanja zaredom u drugom programu.</p>`],
    ],
    frames() {
      const N = one("n"), level = (k) => Array.from({ length: k }, () => [S, N]).flat(), inner = (size) => ({ t: "cela vrednost od down", size, ...BAD });
      const fut = (t) => v("fut", t, BAD), r = (...f) => [row("fut", ...f)];
      return [
        at([run()], START, `Prazan okvir. ${code("down")} broji unazad do nule, i na svakom koraku čeka samu sebe.`, { bytes: [] }),
        at([run(fut("2 bajta + down"))], ["let fut = down(n);", "1 + down(n - 1).await"], `Šta je u vrednosti? Oznaka stanja, ${code("n")}, i ono što se čeka. A čeka se opet vrednost od ${code("down")}, cela.`, { bytes: r(...level(1), inner(22)), error: ERR }),
        at([run(fut("4 bajta + down"))], "1 + down(n - 1).await", `Otvorimo tu unutrašnju. U njoj su njena oznaka, njen ${code("n")}, i još jedna cela vrednost istog tipa.`, { bytes: r(...level(2), inner(20)), error: ERR }),
        at([run(fut("6 bajtova + down"))], "async fn down(n: u8) -> u8 {", `I tako dalje. Svaki nivo doda dva bajta, a ostatak nikad ne nestane. Uslov ${code("n == 0")} ne pomaže: on važi dok program radi, a veličina treba ranije.`, { bytes: r(...level(3), inner(18)), error: ERR }),
        at([run(fut("bez kraja"), v("size", "ne postoji", BAD))], "let size = size_of_val(&fut);", `Dvanaest nivoa popuni celu traku, a kraja nema. Broj koji bi ovde trebalo da stoji ne postoji, pa prevodilac odbija već samu funkciju. Sa ${code("Box::pin")} bi unutra bila adresa, i veličina bi bila 16.`, { bytes: r(...level(12)), error: ERR, answer: "ne prevodi se: E0733" }),
      ];
    },
  };

  LC.start({
    title: "Future size", group: "Layout", home: "memory/index.html", strict: true,
    summary: "Šta sve uđe u vrednost koju vrati async fn: podatak i posle drop, oba poziva napravljena unapred, argument na svakom nivou i grana u koju se ne uđe.",
    main: { param: "n", arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "n", size: 4 }],
      presets: [{ label: "Šest", values: { n: "6" } }, { label: "Tri, bez retke grane", values: { n: "3" } }, { label: "Osam", values: { n: "8" } }],
      parse({ n }) {
        if (!/^[1-8]$/.test(n.trim())) throw new Error("Broj od 1 do 8.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 8) }),
      valid: ({ n }, answer, { id }) => answer === { drop: `${n}: 40 16`, redom: `${4 * n + 2} ${4 * n + 2}: [11, 19]`, prosledjivanje: `${2 * n} ${2 * n}: [20, 10]`, retka_grana: `${n > 4 ? 2 * n : n}: 69 16`, greska: "ne prevodi se: E0733" }[id],
    },
    scenes: [dropped, inTurn, forwarded, rare, itself],
    compare: {
      tab: "Pravila", verdictTitle: "Vrednost ima mesta za najveće čekanje, i za sve što tada postoji",
      verdict: () => `<table><thead><tr><th>kako je napisano</th><th>bajtova</th><th>popravka</th><th>bajtova</th></tr></thead><tbody>
        <tr><td>pozajmljen <code>Vec</code>, pa <code>drop</code> pre <code>.await</code></td><td>40</td><td>blok koji se završi pre <code>.await</code>, ili obična funkcija</td><td>16</td></tr>
        <tr><td>dva poziva u promenljivama, pa <code>.await</code></td><td>19</td><td><code>.await</code> odmah uz svaki poziv</td><td>11</td></tr>
        <tr><td>poruka kroz tri <code>async fn</code></td><td>20</td><td>funkcije koje samo prosleđuju nisu <code>async</code></td><td>10</td></tr>
        <tr><td>velika a retka grana</td><td>69</td><td><code>Box::pin</code> u toj grani</td><td>16, i 67 na heap-u kad se uđe</td></tr>
        <tr><td>funkcija čeka samu sebe</td><td>E0733</td><td><code>Box::pin</code> oko poziva, ili petlja</td><td>16 po nivou</td></tr></tbody></table>
        <p>Prve tri popravke ne traže memoriju na heap-u, pa kreni od njih. <code>Box::pin</code> je poslednji, jer mesto u vrednosti plaća traženjem memorije.</p>
        <p>Dok vrednost ima desetine ili stotine bajtova, ne diraj ništa: piši kako je čitljivije. Veličina postaje važna kad je u njoj bafer od više kilobajta, ili kad ih istovremeno čeka mnogo. Sto hiljada zahteva po 16.388 bajtova, kao u lancu sa trećeg taba, traži oko 1,6 GB.</p>`,
      article: [
        ["Kako da izmeriš svoju", `<p><code>size_of_val(&amp;moja_funkcija(…))</code>. Poziv ne pokreće telo, pa je bezbedno i u testu: <code>assert!(size_of_val(&amp;fut) &lt; 1024)</code> javi kad vrednost naglo poraste. U <code>const</code> proveru, kao na stranici <a href="../../rust_patterns/const_assert/index.html">Compile-time assertions</a>, ovo ne može, jer <code>async fn</code> ne može da se pozove pri prevođenju.</p>
          <p>Šta je unutra ispisuje <code>-Zprint-type-sizes</code>, ali samo na nightly izdanju. Clippy na zahtev upozorava kroz <code>large_futures</code>.</p>`],
        ["Šta od ovoga nije obećano", `<p>Nijedan broj sa ove stranice. Rust ne propisuje ni veličinu ni raspored ovih vrednosti. Brojevi su izmereni sa <code>rustc</code> 1.91.1 na računaru sa adresama od 8 bajtova, isti su u izdanjima 2021 i 2024, sa optimizacijom i bez nje. Svaki sa slike ima test.</p>
          <p>Male razlike u zapisu ipak menjaju ishod. Kad se u drugom programu na kraj tela napiše <code>one.await + two.await</code>, bez promenljivih, izmereno je 17 u izdanju 2021, a 19 u izdanju 2024. Zato meri, umesto da računaš napamet.</p>
          <p>Obećano je drugo: da vrednost ima jednu veličinu poznatu pri prevođenju. Odatle slede i mesto za granu u koju se ne uđe i E0733.</p>`],
        ["Povezane stranice", `<ul><li><a href="../async_futures/index.html"><b>Async functions and futures</b></a>: šta je ta vrednost, kad telo krene, i zašto se posle prvog pitanja ne pomera.</li><li><a href="../enum_size/index.html"><b>Option and enum size</b></a>: jedno mesto za sve varijante, i <code>Box</code> oko najveće.</li><li><a href="../struct_layout/index.html"><b>Struct layout and padding</b></a>: odakle prazni bajtovi.</li><li><a href="../large_arrays/index.html"><b>Large arrays and the stack</b></a>: isti problem velike vrednosti u običnoj funkciji.</li><li><a href="../thread_stacks/index.html"><b>Thread stacks</b></a>: koliko mesta dobije nit koja čeka.</li><li><a href="../../rust_patterns/lock_scope/index.html"><b>Short lock scope</b></a>: zatvoren blok iz drugog razloga, da brava ne čeka.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/reference/items/functions.html#async-functions" target="_blank" rel="noopener">Async functions</a> u Rust Reference, <a href="https://doc.rust-lang.org/std/boxed/struct.Box.html#method.pin" target="_blank" rel="noopener">Box::pin</a>, <a href="https://doc.rust-lang.org/std/mem/fn.size_of_val.html" target="_blank" rel="noopener">size_of_val</a>, <a href="https://doc.rust-lang.org/error_codes/E0733.html" target="_blank" rel="noopener">E0733</a> i <a href="https://doc.rust-lang.org/clippy/lint_configuration.html#future-size-threshold" target="_blank" rel="noopener">granica za large_futures</a>.</p>`],
      ],
    },
  });
})();
