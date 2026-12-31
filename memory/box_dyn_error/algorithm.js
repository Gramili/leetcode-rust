// Box<dyn Error>: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars }), fn = (name, ...vars) => ({ name, vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FOUND = { state: "found" }, FREED = { freed: true };
  const page = (path, t) => `<a href="../${path}/index.html">${t}</a>`;
  const START = "pub fn run(text: &str) -> String {", DIGIT = "invalid digit found in string";
  const parts = (text) => { const [n, unit] = text.split(" "); return { n: Number(n), unit, len: text.length }; };
  const shownText = (t, o) => v("text", `„${t}“`, { size: 16, ...o }), gone = (name) => v(name, "", { moved: true });
  // Pokazivač od dva dela: do greške, i do tabele metoda njenog tipa. `ok` je omot rezultata u kome stoji.
  const fat = (name, to, vt, o) => v(name, "adresa, metode", { to, vt, size: 16, ...o }), err = (name, to, vt, o) => v(name, "Err: adresa, metode", { to, vt, size: 16, ...o });
  const VT = (o) => ({ id: "vt", static: true, title: "tabela metoda za ParseIntError", text: "veličina 1, Display, Debug", ...o });
  const PIE = (o) => ({ id: "e", title: "ParseIntError, 1 bajt", text: "InvalidDigit", ...o });
  const f = (stack, heap, count, hl, say, o) => ({ stack, heap, count, hl: [hl].flat(), say, ...o });
  // Visina crteža se računa iz kadrova; broj redova ne zavisi od unosa.
  const scene = (o, frames) => {
    const low = Math.max(...frames({ text: "500 kg" }).flatMap((x) => LC.memory({ ...x, count: null, error: null }, 0).filter((m) => m.type === "cell").map((m) => m.y + m.h))), height = Math.max(low, 170) + (o.fails ? 92 : 34);
    return { ...o, frames, height, draw: (x) => LC.memory(x, height) };
  };

  const success = scene({
    id: "uspeh", tab: "1. Uspeh", name: "Put bez greške", file: "success", title: "Dok greške nema, nema ni heap-a",
    lead: "U potpisu piše <code>Box</code>, a <code>Box</code> znači heap. Plaća li se on i kad sve prođe kako treba?",
    pro: "Uspešan put ne traži memoriju", con: "Rezultat zauzima 16 bajtova i kad nosi samo jedan u32",
    article: [
      ["Box nastaje tek sa greškom", `<p><code>Result</code> je <code>enum</code>: u njemu je ili broj ili pokazivač, nikad oba. Dok je u njemu broj, pokazivača nema, pa nema ni bloka na koji bi vodio. Test <code>only_failure_asks_for_memory</code> broji: nijedno traženje za ispravan tekst.</p>`],
      ["Odakle 16 bajtova", `<p><code>Box&lt;dyn Error&gt;</code> je pokazivač od dva dela, dakle 16. Oznaka „uspeh ili greška“ ne traži dodatno mesto: adresa ne može da bude nula, pa ovaj prevodilac nulu koristi da označi uspeh. Isti trik je na stranici ${page("enum_size", "Option and enum size")}. Sa golim <code>ParseIntError</code> rezultat bi imao 8 bajtova.</p>`],
      ["Kad je greška velika", `<p>Mesto za rezultat mora da primi i najveću moguću grešku, i kad je nema. Greška sa mnogo polja zato poveća svaki rezultat, a iza <code>Box</code>-a uvek zauzima 16 bajtova. To je drugi razlog da stoji na heap-u.</p>`],
    ],
  }, ({ text }) => {
    const { n } = parts(text), first = (o) => v("first", `„${n}“`, { size: 16, ...o });
    return [
      f([run()], [VT()], [0, 0], START, `Iz teksta treba izvući broj. Tabela metoda za ${code("ParseIntError")} je deo programa, i stoji tu zatrebala ili ne.`),
      f([run(), fn("read", shownText(text, ON))], [VT()], [0, 0], ["let got = read(text);", "fn read(text: &str) -> Result<u32, Box<dyn Error>> {"], `Funkcija obećava ili broj, ili neku grešku. Kakvu tačno, u potpisu ne piše.`),
      f([run(), fn("read", shownText(text), first(ON))], [VT()], [0, 0], `let first = text.split(' ').next().unwrap_or("");`, `Mera se odvaja, ostaje samo prvi deo.`),
      f([run(), fn("read", shownText(text), first(), v("n", n, ON))], [VT()], [0, 0], "let n = first.parse::<u32>()?;", `Tekst jeste broj. ${code("?")} zatekne ${code("Ok")}, izvadi vrednost i ide dalje. Ništa drugo se ne desi.`),
      f([run(v("got", `Ok(${n})`, { size: 16, ...ON }))], [VT()], [0, 0], "let got = read(text);", `Rezultat je na stack-u. Mesto je dovoljno i za broj i za grešku, ali greške nema.`),
      f([run(v("got", `Ok(${n})`, { size: 16 }), v("size", 16, ON))], [VT()], [0, 0], "let size = size_of_val(&got);", `Toliko zauzima ${code("Box<dyn Error>")}, pa toliko zauzima i ceo ${code("Result")}.`),
      f([], [VT()], [0, 0], 'Ok(n) => format!("{n} {size}"),', `Na heap-u nije traženo ništa.`, { answer: `${n} 16` }),
    ];
  });

  const question = scene({
    id: "upitnik", tab: "2. Upitnik", name: "? i ParseIntError", file: "question_mark", title: "Šta jedan znak uradi kad naiđe na grešku",
    lead: "Isti posao, ali je neko zaboravio da skine meru. <code>parse</code> vrati <code>ParseIntError</code>, a potpis traži <code>Box&lt;dyn Error&gt;</code>. Neko mora da ih spoji, i to radi <code>?</code>.",
    pro: "Svaka greška staje u isti tip, bez ijednog reda za pretvaranje", con: "Posle toga u tipu više ne piše koja je greška",
    article: [
      ["Tri koraka u jednom znaku", `<ol><li>Ako je <code>Ok</code>, izvadi vrednost i nastavi.</li><li>Ako je <code>Err</code>, pozovi <code>From::from</code> nad greškom. Za <code>Box&lt;dyn Error&gt;</code> to znači <code>Box::new</code>, pa zaborav tipa.</li><li>Vrati se iz funkcije sa tim što je dobijeno.</li></ol>`],
      ["Koliko memorije", `<p>Tačno koliko je greška velika. <code>ParseIntError</code> ima jedan bajt, pa se od alokatora traži jedan bajt. Greška bez ijednog polja ne traži ništa (test <code>an_empty_error_asks_for_nothing</code>).</p>`],
      ["Zašto se poruka ipak ispiše", `<p>Tip je zaboravljen, ali adresa njegove tabele metoda je ostala u pokazivaču. <code>to_string</code> iz nje pročita koja funkcija ispisuje baš ovu grešku. Kako takav poziv radi, korak po korak: ${page("trait_objects", "Box&lt;dyn Trait&gt;")}.</p>`],
      ["Šta u poruci nedostaje", `<p><code>${DIGIT}</code> ne kaže ni koji tekst je čitan ni gde. Kako se to doda: ${page("../rust_patterns/error_context", "Error context and source chain")}.</p>`],
    ],
  }, ({ text }) => {
    const PARSE = "let n = text.parse::<u32>()?;", raw = (o) => v("parse", "Err(InvalidDigit)", { size: 1, ...o });
    return [
      f([run()], [VT()], [0, 0], START, `Ista funkcija, ali ovog puta dobija ceo tekst.`),
      f([run(), fn("read", shownText(text, ON))], [VT()], [0, 0], "let got = read(text);", `U tekstu su i razmak i mera.`),
      f([run(), fn("read", shownText(text), raw(BAD))], [VT()], [0, 0], PARSE, `${code("parse")} staje na razmaku i vraća svoju grešku. Ona je mala vrednost na stack-u, i heap joj ne treba.`),
      f([run(), fn("read", shownText(text), err("rezultat", "e", "vt", ON))], [VT(), PIE(ON)], [1, 0], PARSE, `Sada radi ${code("?")}: grešku <b>premesti</b> na heap, i napravi pokazivač od dva dela. Prvi vodi do greške, drugi do metoda njenog tipa.`),
      f([run(err("got", "e", "vt", ON))], [VT(), PIE()], [1, 0], "let got = read(text);", `Funkcija je odmah gotova; red ${code("Ok(n)")} nije ni pokrenut. Ka pozivaocu je prešao samo pokazivač.`),
      f([run(gone("got"), fat("error", "e", "vt", ON))], [VT(), PIE()], [1, 0], "let Err(error) = got else {", `Vadi se ono što je u ${code("Err")}. Tip promenljive ${code("error")} je ${code("Box<dyn Error>")}, a ${code("ParseIntError")} nigde ne piše.`),
      f([run(gone("got"), fat("error", "e", "vt"))], [VT(ON), PIE(FOUND)], [1, 0], "error.to_string()", `Ispis ide preko tabele: iz nje se pročita koja funkcija ispisuje ovu grešku, i njoj se preda adresa bloka.`),
      f([], [VT(), PIE(FREED)], [1, 1], "error.to_string()", `Poruka je sastavljena, a ${code("error")} nestaje i oslobađa svoj blok. Jedna greška, jedno traženje.`, { answer: DIGIT }),
    ];
  });

  const MSG = "ima razmak";
  const fromText = scene({
    id: "recenica", tab: "3. Greška od teksta", name: '"…".into()', file: "from_text", title: "Rečenica košta dva bloka, a tip nema",
    lead: "Najkraći način da se napravi greška je rečenica: <code>Err(\"ima razmak\".into())</code>. Šta tada stoji iza <code>dyn Error</code>, kad tekst sam po sebi nije greška?",
    pro: "Bez ijednog novog tipa, za poruku koju čita čovek", con: "Program po njoj ne može ništa da odluči, jer iza nje nema tipa koji može da se imenuje",
    article: [
      ["Skriven omotač", `<p>Biblioteka tekst stavi u svoju malu strukturu, sa jednim poljem tipa <code>String</code>, i za nju ima <code>Error</code>. Ta struktura je sakrivena unutar biblioteke, pa joj se tip ne može napisati. <code>error.is::&lt;String&gt;()</code> se ne prevodi (E0277), jer <code>String</code> nije <code>Error</code>.</p>`],
      ["Zašto dva bloka", `<p>Iz <code>&amp;str</code> se slova prvo kopiraju u nov <code>String</code>, a zatim on odlazi u <code>Box</code>. Test <code>text_costs_two_blocks</code> broji 10 + 24 bajta. Kad se preda gotov <code>String</code>, na primer iz <code>format!</code>, slova se ne kopiraju, pa se dodaje samo blok od 24.</p>`],
      ["Kada je ovo dovoljno", `<p>U programu koji grešku samo ispiše i stane. Čim neko treba da postupi drugačije zavisno od greške, potreban je tip. Poređenje sva tri puta: ${page("../rust_patterns/error_enum", "Error enum instead of String errors")}.</p>`],
      ["Ne poredi poruke", `<p><code>error.to_string() == "ima razmak"</code> radi dok neko ne ispravi rečenicu. Prevodilac o tome ne javi ništa.</p>`],
    ],
  }, ({ text }) => {
    const LIT = (o) => ({ id: "lit", static: true, title: "tekst u programu", text: `„${MSG}“`, ...o }), VS = (o) => ({ id: "vs", static: true, title: "tabela metoda skrivenog omotača", text: "veličina 24, Display, Debug", ...o });
    const L = (o) => ({ id: "l", title: "slova", cells: [...MSG], ...o }), S = (o) => ({ id: "s", title: "omotač, u njemu String", text: `ptr, len ${MSG.length}, cap ${MSG.length}`, to: "l", ...o }), INTO = `return Err("${MSG}".into());`;
    return [
      f([run()], [LIT(), VS()], [0, 0], START, `Provera koja odbija tekst sa razmakom.`),
      f([run(), fn("check", shownText(text, ON))], [LIT(), VS()], [0, 0], "if text.contains(' ') {", `Razmak postoji. Treba vratiti grešku, a pri ruci je samo rečenica, zapisana u programu.`),
      f([run(), fn("check", shownText(text), v("poruka", `ptr, len ${MSG.length}, cap ${MSG.length}`, { to: "l", ...ON }))], [LIT(ON), VS(), L()], [1, 0], INTO, `${code("into")} prvo napravi ${code("String")}: slova se kopiraju na heap. Greška mora da poseduje svoj tekst.`),
      f([run(), fn("check", shownText(text), err("rezultat", "s", "vs", ON))], [LIT(), VS(), L(), S(ON)], [2, 0], INTO, `Zatim taj ${code("String")} ide u omotač koji jeste ${code("Error")}, i omotač na heap. Dva traženja za jednu rečenicu.`),
      f([run(fat("error", "s", "vs", ON))], [LIT(), VS(), L(), S()], [2, 0], "let Err(error) = check(text) else {", `Kod pozivaoca je isti oblik kao u prethodnom programu, pokazivač od dva dela. Samo tabela pripada drugom tipu.`),
      f([run(fat("error", "s", "vs"), v("known", "false", { size: 1, ...BAD }))], [LIT(), VS(), L(), S()], [2, 0], "let known = error.is::<ParseIntError>();", `Pitanje „da li je unutra baš ovaj tip“ dobija ${code("false")}. Za pravi tip ne može ni da se pita, jer njegovo ime nije dostupno.`),
      f([], [LIT(), VS(), L(FREED), S(FREED)], [2, 2], 'format!("{error} {known}")', `Poruka je čitljiva, i to je sve što se o grešci zna. Oba bloka se oslobađaju.`, { answer: `${MSG} false` }),
    ];
  });

  const down = scene({
    id: "nazad", tab: "4. downcast", name: "downcast", file: "downcast", title: "Od nepoznate greške nazad do tipa",
    lead: "Sopstvena greška nosi podatke: koliko znakova sme, i koliko ih je bilo. Iza <code>dyn Error</code> se do tih polja ne može. <code>downcast</code> proba jedan tip, i ako pogodi, vrati ga.",
    pro: "Podaci iz greške su opet dostupni, bez kopiranja bloka", con: "Tipovi se probaju jedan po jedan, a prevodilac ne kaže koji je zaboravljen",
    article: [
      ["Kako se tip prepozna", `<p>Preko tabele metoda. Svaki <code>Error</code> ume da kaže oznaku svog tipa, i ona se poredi sa oznakom traženog. Zato <code>downcast</code> radi samo za tipove bez pozajmica (<code>'static</code>).</p>`],
      ["Šta se vrati", `<p><code>Result&lt;Box&lt;T&gt;, Box&lt;dyn Error&gt;&gt;</code>. Kad pogodi, blok je isti, a pokazivač izgubi drugi deo: tip je poznat, pa tabela ne treba. Kad ne pogodi, vraća se ista greška, i može da se proba sledeći tip. Isti razlog kao kod ${page("rc_try_unwrap", "Rc::try_unwrap")}: funkcija je preuzela vlasništvo, pa mora da ga vrati. Test <code>downcast_keeps_the_block</code> proverava adresu.</p>`],
      ["Kad je dovoljan pogled", `<p><code>downcast_ref::&lt;T&gt;()</code> vraća <code>Option&lt;&amp;T&gt;</code> i grešku ostavi gde jeste. Obično se piše <code>if let Some(e) = error.downcast_ref::&lt;TooLong&gt;()</code>. <code>is::&lt;T&gt;()</code> odgovara samo sa da ili ne.</p>`],
      ["Kad downcast ne pogodi", `<p>Kad neko između doda kontekst, spoljni tip je omotač, a prava greška je u njegovom <code>source</code>. <code>downcast_ref</code> ne ulazi unutra, pa kroz lanac mora da se prođe.</p>`],
    ],
  }, ({ text }) => {
    const { len } = parts(text), VL = (o) => ({ id: "vl", static: true, title: "tabela metoda za TooLong", text: "veličina 16, Display, Debug", ...o }), T = (o) => ({ id: "t", title: "TooLong, 16 bajtova", text: `limit: 2, got: ${len}`, ...o }), got = v("got", len);
    return [
      f([run()], [VL()], [0, 0], START, `Tekst je predug, i to treba prijaviti greškom koja nosi oba broja.`),
      f([run(v("got", len, ON))], [VL()], [0, 0], "let got = text.len();", `Znakova je ${len}, a sme ih 2.`),
      f([run(got, fat("error", "t", "vl", ON))], [VL(), T(ON)], [1, 0], "let error: Box<dyn Error> = Box::new(TooLong { limit: 2, got });", `Greška je na heap-u, sa svoja dva polja. Kroz ${code("dyn Error")} se vide samo metode, pa ${code("error.limit")} ne postoji.`),
      f([run(got, gone("error"), fat("back", "t", "vl", BAD))], [VL(ON), T()], [1, 0], "let Err(back) = error.downcast::<ParseIntError>() else {", `Prvi pokušaj: da li je ${code("ParseIntError")}? Tabela kaže da nije. Vraća se ista greška, sa istim blokom.`),
      f([run(got, gone("error"), gone("back"), v("own", "adresa", { to: "t", ...ON }))], [VL(ON), T()], [1, 0], "let Ok(own) = back.downcast::<TooLong>() else {", `Drugi pokušaj pogađa. ${code("own")} je ${code("Box<TooLong>")}: ostala je jedna adresa, jer je tip opet poznat.`),
      f([run(got, gone("error"), gone("back"), gone("own"), v("whole", `limit 2, got ${len}`, { size: 16, ...ON }))], [VL(), T(FREED)], [1, 1], "let whole = *own;", `Zvezdica iznosi vrednost iz ${code("Box")}-a na stack, a blok se oslobađa. Vlasnik je bio jedan, pa ovo sme.`),
      f([], [VL(), T(FREED)], [1, 1], 'format!("{} {}", whole.got, whole.limit)', `Oba broja su preživela put kroz ${code("Box<dyn Error>")}.`, { answer: `${len} 2` }),
    ];
  });

  const passed = scene({
    id: "kroz_funkcije", tab: "5. Kroz više funkcija", name: "Prosleđivanje", file: "passed_up", title: "Upitnik na upitnik ne pravi nov blok",
    lead: "Greška nastane duboko, a rešava se na vrhu. Na svakom nivou stoji <code>?</code>. Da li se na svakom nivou i pakuje ponovo?",
    pro: "Jedno traženje memorije, ma koliko funkcija greška prošla", con: "Usput se ne beleži kuda je prošla",
    article: [
      ["Zašto nema novog bloka", `<p>I drugi <code>?</code> pozove <code>From::from</code>, ali tip sa obe strane je isti, <code>Box&lt;dyn Error&gt;</code>. Takvo pretvaranje vrati ono što je dobilo. Test <code>passing_up_does_not_box_again</code> prođe kroz deset funkcija i nabroji jedan blok.</p>`],
      ["Kada ipak nastane nov", `<p>Kad neki nivo grešku stavi u svoju: <code>map_err</code> sa opisom, ili tip sa poljem <code>source</code>. Tada svaki nivo dodaje svoj blok, i to je cena za poruku koja kaže gde se šta desilo.</p>`],
      ["Kad se tipovi razlikuju za Send", `<p>Iz <code>Box&lt;dyn Error + Send + Sync&gt;</code> u <code>Box&lt;dyn Error&gt;</code> obična dodela prolazi, a <code>?</code> ne: E0277. Greška je već u <code>Box</code>-u, a <code>Box&lt;dyn Error&gt;</code> ni sam nije <code>Error</code>, pa ne može da se upakuje. Zato u celom programu drži jedan oblik.</p>`],
    ],
  }, ({ text }) => {
    const PARSE = "let n = text.parse::<u32>()?;", NEXT = "let n = number(text)?;", CALL = "let Err(error) = twice(text) else {";
    return [
      f([run()], [VT()], [0, 0], START, `Tri funkcije, jedna u drugoj. Najdublja čita broj.`),
      f([run(), fn("twice", shownText(text, ON))], [VT()], [0, 0], CALL, `Srednja funkcija bi broj samo udvostručila.`),
      f([run(), fn("twice", shownText(text)), fn("number", shownText(text, ON))], [VT()], [0, 0], NEXT, `Pre toga ga traži od najdublje. Na stack-u su sada tri okvira.`),
      f([run(), fn("twice", shownText(text)), fn("number", shownText(text), err("rezultat", "e", "vt", ON))], [VT(), PIE(ON)], [1, 0], PARSE, `Ovde greška nastaje, i ovde se jedini put pakuje: jedno traženje.`),
      f([run(), fn("twice", shownText(text), err("rezultat", "e", "vt", ON))], [VT(), PIE()], [1, 0], NEXT, `Najdublji okvir je nestao, a greška nije u njemu ni bila. ${code("?")} prepiše 16 bajtova i vrati se dalje. Blok je isti.`),
      f([run(fat("error", "e", "vt", ON))], [VT(), PIE()], [1, 0], CALL, `Na vrhu je pokazivač na isti blok koji je napravila najdublja funkcija.`),
      f([], [VT(), PIE(FREED)], [1, 1], 'format!("{}", error.is::<ParseIntError>())', `I tip je usput ostao isti: ${code("ParseIntError")}, prepoznat na vrhu. Oslobađa ga onaj ko ga je poslednji držao.`, { answer: "true" }),
    ];
  });

  const ERR = "E0277: dyn Error ne sme u drugu nit";
  const across = scene({
    id: "greska", tab: "6. E0277", name: "Greška iz druge niti", file: "across_threads", fails: "E0277", title: "Zaboravljen tip znači i zaboravljeno Send",
    lead: "Isti posao, ali u drugoj niti. <code>u32</code> sme da se vrati, <code>ParseIntError</code> takođe, a <code>Result&lt;u32, Box&lt;dyn Error&gt;&gt;</code> ne.",
    pro: "Greška vezana za jednu nit ne može da ode u drugu", con: "Odbije se i ovakva, bezopasna, jer se iz potpisa ne vidi koja je",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0277]: \`dyn std::error::Error\` cannot be sent between threads safely</code>, i dalje niz tipova u kojima je to nađeno: <code>Box</code>, pa <code>Result</code>, pa rezultat niti.</p>`],
      ["Zašto to nije sitničarenje", `<p>Iza <code>dyn Error</code> sme da stoji <b>bilo koja</b> greška, pa i ona koja u sebi drži <code>Rc</code>. Njegov brojač dve niti ne smeju da menjaju. Prevodilac gleda potpis, a u njemu ne piše da takve greške nema.</p>`],
      ["Kako se popravlja", `<p>Dopiši obećanje u tip: <code>Box&lt;dyn Error + Send + Sync&gt;</code>. Pokazivač i dalje ima 16 bajtova, a <code>?</code> radi isto. Greška sa <code>Rc</code>-om tada ne prolazi tamo gde nastaje. Oblik koji prolazi je u <code>lib.rs</code>.</p>`],
      ["Kada to pisati unapred", `<p>U biblioteci i u kodu koji radi u nitima. Stroži oblik u <code>Box&lt;dyn Error&gt;</code> prelazi običnom dodelom, a obrnuto ne može.</p>`],
    ],
  }, ({ text }) => {
    const n = text.length, S = (o) => ({ id: "s", title: "slova", cells: [...text], ...o }), own = (o) => v("own", `ptr, len ${n}, cap ${n}`, { to: "s", ...o }), other = v("other", "ručka niti"), nit = (...vars) => ({ name: "nit", thread: "other", vars }), SPAWN = "let other = thread::spawn(move || read(&own));";
    return [
      f([run()], [VT()], [0, 0], START, `Čitanje treba da radi druga nit, a prva da sačeka rezultat.`),
      f([run(own(ON))], [VT(), S()], [1, 0], "let own = String::from(text);", `Nit dobija sopstveni tekst, jer može da nadživi funkciju.`),
      f([run(gone("own"), other), nit(own(ON))], [VT(), S()], [1, 0], SPAWN, `${code("own")} prelazi na drugi stack. ${code("String")} sme u drugu nit, i tu primedbe nema.`),
      f([run(gone("own"), other), nit(own(), err("rezultat", "e", "vt", BAD))], [VT(), S(), PIE()], [2, 0], SPAWN, `Da se prevede, greška bi nastala u drugoj niti, i odatle bi morala nazad. ${code("spawn")} zato traži da i <b>rezultat</b> sme između niti. Prevodilac staje ovde.`, { error: ERR }),
      f([run(gone("own"), v("other", "", { moved: "potrošeno" }), err("got", "e", "vt", BAD))], [VT(), S(FREED), PIE(BAD)], [2, 1], "let got = other.join().unwrap();", `Prva nit bi držala grešku koju je napravila druga. Ovaj ${code("ParseIntError")} je običan bajt i ne bi smetao, ali u potpisu ne piše da je baš on.`, { error: ERR, answer: "ne prevodi se: E0277" }),
    ];
  });

  LC.start({
    title: "Box<dyn Error>", group: "Smart pointers", date: "2026-12-31", home: "memory/index.html", strict: true,
    summary: "Šta upitnik napravi na heap-u kad naiđe na grešku, a šta kad je nema. Kako se do prave greške dolazi nazad, zašto prolazak kroz više funkcija ne pravi nov blok, i šta traži druga nit.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: `"${text}"`, shown: text, value: text }) },
    input: {
      fields: [{ id: "text", label: "količina", size: 10 }],
      presets: [{ label: "500 kg", values: { text: "500 kg" } }, { label: "7 t", values: { text: "7 t" } }, { label: "42 g", values: { text: "42 g" } }],
      parse({ text }) {
        const t = text.trim().replace(/\s+/g, " ");
        if (!/^[1-9][0-9]{0,2} (kg|g|t)$/.test(t)) throw new Error("Broj od 1 do 999, razmak, pa mera: kg, g ili t.");
        return { text: t };
      },
      random: (rnd) => ({ text: `${1 + Math.floor(rnd() * 999)} ${["kg", "g", "t"][Math.floor(rnd() * 3)]}` }),
      valid: ({ text }, answer, { id }) => answer === { uspeh: `${text.split(" ")[0]} 16`, upitnik: DIGIT, recenica: `${MSG} false`, nazad: `${text.length} 2`, kroz_funkcije: "true", greska: "ne prevodi se: E0277" }[id],
    },
    scenes: [success, question, fromText, down, passed, across],
    compare: {
      tab: "Pravila", verdictTitle: "Blok nastaje jednom, tamo gde nastane greška",
      verdict: () => `<table><thead><tr><th>šta se desi</th><th>novih blokova</th><th>bajtova</th></tr></thead><tbody>
        <tr><td>uspeh, <code>Ok(n)</code></td><td>0</td><td>0</td></tr>
        <tr><td><code>?</code> nad <code>ParseIntError</code></td><td>1</td><td>1</td></tr>
        <tr><td><code>?</code> nad greškom koja je već <code>Box&lt;dyn Error&gt;</code></td><td>0</td><td>0</td></tr>
        <tr><td><code>"${MSG}".into()</code></td><td>2</td><td>10 + 24</td></tr>
        <tr><td><code>Box::new(TooLong { … })</code></td><td>1</td><td>16</td></tr>
        <tr><td><code>downcast</code>, pogodio ili ne</td><td>0</td><td>0</td></tr></tbody></table>
        <ul><li><b>Program koji grešku ispiše i stane</b>: <code>Box&lt;dyn Error&gt;</code> i <code>?</code>.</li>
        <li><b>Ima niti</b>: <code>Box&lt;dyn Error + Send + Sync&gt;</code>, svuda isto.</li>
        <li><b>Pozivalac odlučuje po vrsti greške</b>: sopstveni <code>enum</code>.</li></ul>
        <p>Veličine su za 64-bitni računar, i sve su iz testova u <code>src/lib.rs</code>.</p>`,
      article: [
        ["Kad je prostiji oblik bolji", `<ul><li><b>Greška je samo jedne vrste.</b> <code>Result&lt;u32, ParseIntError&gt;</code> kaže tačno šta može da pođe naopako, zauzima 8 bajtova umesto 16 i ne traži heap ni kad ne uspe.</li>
          <li><b>Neuspeh je uobičajen.</b> Ako se proba deset oblika zapisa i devet ne odgovara, svaki neuspeh traži blok koji se odmah baci. Tu je bolji <code>Option</code> ili sopstveni tip bez heap-a.</li>
          <li><b>Pišeš biblioteku.</b> Ko je koristi, morao bi da pogađa tipove kroz <code>downcast</code>, a dodata vrsta greške mu ne bi prijavila ništa.</li></ul>
          <p>Vreme ovde nije mereno; tvrdnje su o broju blokova i bajtova.</p>`],
        ["Box<dyn Error> nije Error", `<p>Zvuči čudno, ali funkciji koja prima <code>impl Error</code> ne može da se preda: E0277, sa porukom da veličina za <code>dyn Error</code> nije poznata. Predaj pogled na ono unutra, <code>&amp;*error</code>, a funkcija neka prima <code>&amp;dyn Error</code>. Da <code>Box&lt;dyn Error&gt;</code> jeste <code>Error</code>, za <code>?</code> ne bi bilo jasno da li da ga prosledi ili upakuje još jednom.</p>`],
        ["Povezane stranice", `<ul><li>${page("trait_objects", "<b>Box&lt;dyn Trait&gt;</b>")}: šta piše u tabeli metoda i kako se kroz nju poziva.</li>
          <li>${page("enum_size", "<b>Option and enum size</b>")}: zašto oznaka uspeha ne traži dodatno mesto.</li>
          <li>${page("panic_unwind", "<b>Panic and unwinding</b>")}: šta se sa stack-om desi kad se umesto greške dobije panika.</li>
          <li>${page("../rust_patterns/question_mark", "<b>Question mark instead of unwrap</b>")}: kada <code>?</code>, a kada nešto drugo.</li>
          <li>${page("../rust_patterns/error_enum", "<b>Error enum instead of String errors</b>")}: greška po kojoj program može da odluči.</li>
          <li>${page("../rust_patterns/error_context", "<b>Error context and source chain</b>")}: šta je pokušano, i zbog čega nije uspelo.</li><li><a href="../../rust_patterns/from_errors/index.html"><b>From for errors instead of map_err</b></a>: kad pozivalac treba da razlikuje greške po značenju.</li><li><a href="../trait_upcasting/index.html"><b>Trait upcasting</b></a>: kako jedan <code>dyn</code> postane drugi, i zamka kad se <code>Any</code> napravi od kutije.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/error/trait.Error.html" target="_blank" rel="noopener">std::error::Error</a>, <a href="https://doc.rust-lang.org/std/error/trait.Error.html#method.downcast" target="_blank" rel="noopener">downcast</a>, <a href="https://doc.rust-lang.org/reference/expressions/operator-expr.html#the-try-propagation-expression" target="_blank" rel="noopener">The try propagation expression</a> u Rust Reference i <a href="https://doc.rust-lang.org/error_codes/E0277.html" target="_blank" rel="noopener">E0277</a>.</p>`],
      ],
    },
  });
})();
