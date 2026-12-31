// Trait upcasting: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const page = (path, t) => `<a href="../${path}/index.html">${t}</a>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars }), fn = (name, ...vars) => ({ name, vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const gone = (name) => v(name, "", { moved: true, size: 16 });
  const fat = (name, to, vt, o) => v(name, "adresa, metode", { to, vt, size: 16, ...o }), thin = (name, to, o) => v(name, "adresa", { to, ...o });
  const f = (stack, heap, count, hl, say, o) => ({ stack, heap, count, hl: [hl].flat(), say, ...o });
  // Tabele su deo programa. U tabeli za Device stoji i adresa tabele za Named.
  const table = (id, title, text, o) => ({ id, static: true, title, text, ...o });
  const device = (id, type, o) => table(`${id}_d`, `tabela: ${type} kao Device`, "watts, name, adresa, hours", { to: `${id}_n`, weak: [`${id}_n`], ...o });
  const named = (id, type, o) => table(`${id}_n`, `tabela: ${type} kao Named`, "name", o);
  const LD = (o) => device("l", "Lamp", o), LN = (o) => named("l", "Lamp", o);
  const lamp = (n, o) => ({ id: "lamp", title: "Lamp", text: `watts: ${n}`, ...o });
  const START = "pub fn run(n: u64) -> String {", MAKE = "let device: Box<dyn Device> = Box::new(Lamp { watts: n });", LOAD = "let load = device.watts() * device.hours();";
  const pic = (height) => ({ height, draw: (x) => LC.memory(x, height) });

  const boxed = {
    id: "kutija", tab: "1. Box", name: "Dodela", file: "boxed", title: "Isti blok, druga tabela", ...pic(300),
    lead: "<code>Device</code> je dopunjen sa još dva traita: svaki uređaj ima snagu (<code>Power</code>) i ime (<code>Named</code>). Spisku imena treba samo <code>Named</code>, a pri ruci je <code>Box&lt;dyn Device&gt;</code>. Od izdanja 1.86 dovoljna je dodela.",
    pro: "Bez kopije, bez novog bloka i bez ijedne dodatne metode", con: "Posle toga se hours više ne može pozvati, a nazad nema običnog puta",
    article: [
      ["Šta se promenilo", `<p>Samo pokazivač na stack-u, tačnije njegov drugi deo. <code>Lamp</code> je na istoj adresi, i memorija nije tražena; oba proverava test <code>the_block_stays</code>. Zašto pokazivač uopšte ima dva dela, objašnjava strana ${page("trait_objects", "Box&lt;dyn Trait&gt;")}.</p>`],
      ["Zašto ne može ista tabela", `<p>Poziv <code>named.name()</code> se prevodi kao „pozovi prvu metodu iz tabele“. U tabeli za <code>Device</code> prva je <code>watts</code>. Ko gleda kroz <code>dyn Named</code> mora da dobije tabelu u kojoj je prva <code>name</code>.</p>`],
      ["Kad se ni tabela ne promeni", `<p>Prvi trait sa spiska, ovde <code>Power</code>, ima metode na samom početku tabele za <code>Device</code>. Zato za njega može da posluži ista tabela, i pretvaranje u <code>Box&lt;dyn Power&gt;</code> ne menja ništa. Tako radi izdanje kojim je strana pravljena, 1.91 (test <code>the_first_parent_shares_the_table</code>). Raspored tabele nije obećan, pa se program na njega ne sme osloniti.</p>`],
      ["Gde se pretvara samo", `<p>Svuda gde se traži tačno određen tip: pri dodeli sa napisanim tipom, pri predaji funkciji i pri povratku iz nje. Gde tipa nema, piše se <code>device as Box&lt;dyn Named&gt;</code>. Isto važi za <code>&amp;dyn</code>, <code>&amp;mut dyn</code>, <code>Rc&lt;dyn&gt;</code> i <code>Arc&lt;dyn&gt;</code>.</p>`],
    ],
    frames({ n }) {
      const load = (o) => v("load", 4 * n, o);
      return [
        f([run()], [LD(), LN()], [0, 0], START, `Obe tabele je napravio prevodilac. Prva ima metode sva tri traita. Isprekidana strelica pokazuje da u njoj piše i gde je druga.`),
        f([run(fat("device", "lamp", "l_d", ON))], [LD(), LN(), lamp(n, ON)], [1, 0], MAKE, `Lampa je na heap-u. Pokazivač na stack-u vodi do nje i do njene tabele za ${code("Device")}.`),
        f([run(fat("device", "lamp", "l_d"), load(ON))], [LD(ON), LN(), lamp(n)], [1, 0], LOAD, `Kroz ${code("dyn Device")} mogu i metode traita ${code("Power")}: ${n} · 4 = ${4 * n}. Obe su u istoj tabeli.`),
        f([run(gone("device"), load(), fat("named", "lamp", "l_n", ON))], [LD(), LN(ON), lamp(n)], [1, 0], "let named: Box<dyn Named> = device;", `Dodela u tip ${code("Box<dyn Named>")}. Prvi deo pokazivača je prepisan, a drugi zamenjen adresom druge tabele. Lampa se nije pomerila, i još ima jednog vlasnika.`),
        f([run(gone("device"), load(), fat("named", "lamp", "l_n")), fn("Lamp::name", thin("self", "lamp", { borrow: true, ...ON }))], [LD(), LN(ON), lamp(n)], [1, 0], ['format!("{} {load}", named.name())', '"lampa"'], `Poziv ide kroz novu tabelu i stiže do iste funkcije do koje bi stigao i ranije.`),
        f([], [LD(), LN(), lamp(n, FREED)], [1, 1], 'format!("{} {load}", named.name())', `${code("named")} nestaje i oslobađa lampu. Kako se to radi i koliko bajtova ima, piše i u tabeli za ${code("Named")}, pa ne smeta što se tip ${code("Device")} više ne zna.`, { answer: `lampa ${4 * n}` }),
      ];
    },
  };

  const unknown = {
    id: "nepoznat", tab: "2. Odakle tabela", name: "Pretvaranje bez poznatog tipa", file: "unknown", title: "Jedna funkcija, a svaki put prava tabela", ...pic(330),
    lead: "Funkcija <code>as_named</code> dobija bilo koji uređaj. Prevodilac u njoj ne zna da li je to lampa ili ventilator, pa ne može da upiše adresu prave tabele. Ona mora da se pročita dok program radi.",
    pro: "Radi i za tipove koji nastanu posle ove funkcije", con: "Svaka tabela za Device nosi i adresu tabele za Named, i kad se ona nikad ne koristi",
    article: [
      ["Gde piše adresa druge tabele", `<p>U samoj tabeli za <code>Device</code>, uz metode. Funkcija dobije pokazivač, iz njegove tabele pročita još jednu adresu i vrati je kao drugi deo rezultata. U izdanju 1.91 to je šesto polje tabele; test <code>what_is_in_the_table</code> ga pročita i uporedi.</p>`],
      ["Šta je u mašinskom kodu", `<p>Za <code>x86-64</code>, sa <code>-O</code>, cela funkcija koja <code>Box&lt;dyn Device&gt;</code> pretvara u drugi trait je jedno čitanje iz tabele i prepisivanje adrese podatka:</p><pre><code>mov  rax, rdi
mov  rdx, qword ptr [rsi + 40]
ret</code></pre><p>Pretvaranje u prvi trait sa spiska nema ni to čitanje, jer tabela ostaje ista. Ovo je provereno sa <code>rustc --emit asm</code>; trajanje nije mereno.</p>`],
      ["Kad je tip poznat", `<p>Iz <code>&amp;Lamp</code> se <code>&amp;dyn Named</code> dobija pravo, bez usputnog <code>Device</code>. Tada adresu tabele upisuje prevodilac, i nema šta da se čita. To nije upcasting, nego obično pretvaranje u <code>dyn</code>.</p>`],
    ],
    frames({ n }) {
      const L = (o) => v("lamp", `watts: ${n}`, o), F = (o) => v("fan", `watts: ${10 * n}`, o), first = (o) => fat("first", "run.lamp", "l_n", { borrow: true, ...o }), second = (o) => fat("second", "run.fan", "f_n", { borrow: true, ...o });
      const all = (hot) => [LD(hot === "l_d" ? ON : {}), LN(hot === "l_n" ? ON : {}), device("f", "Fan", hot === "f_d" ? ON : {}), named("f", "Fan", hot === "f_n" ? ON : {})];
      const param = (to, vt, o) => fat("device", to, vt, { borrow: true, ...o }), out = (to, vt) => fat("rezultat", to, vt, { borrow: true, ...ON }), AS = "fn as_named(device: &dyn Device) -> &dyn Named {";
      return [
        f([run()], all(), [0, 0], START, `Dva tipa i dva traita kroz koje se gledaju, dakle četiri tabele. Svaka tabela za ${code("Device")} zna za ${code("Named")} <b>istog</b> tipa.`),
        f([run(L(ON), F(ON))], all(), [0, 0], ["let lamp = Lamp { watts: n };", "let fan = Fan { watts: 10 * n };"], `Oba uređaja su na stack-u, bez heap-a. O tabelama u sebi nemaju ništa.`),
        f([run(L(), F()), fn("as_named", param("run.lamp", "l_d", ON))], all("l_d"), [0, 0], ["let first = as_named(&lamp);", AS], `Prvi poziv. U funkciji se vidi samo „neki uređaj“. Jedino što se o njemu zna je adresa tabele.`),
        f([run(L(), F()), fn("as_named", param("run.lamp", "l_d"), out("run.lamp", "l_n"))], all("l_n"), [0, 0], AS, `Iz te tabele se pročita adresa sledeće, i ona postane drugi deo rezultata. Prvi deo je prepisan.`),
        f([run(L(), F(), first()), fn("as_named", param("run.fan", "f_d", ON))], all("f_d"), [0, 0], ["let second = as_named(&fan);", AS], `Drugi poziv iste funkcije, sa drugom tabelom.`),
        f([run(L(), F(), first(), second(ON))], all("f_n"), [0, 0], "let second = as_named(&fan);", `Isto čitanje sa istog mesta u tabeli sada je dalo tabelu ventilatora. Funkcija nijednom nije pitala koji je tip.`),
        f([run(L(), F(), first(), second(), v("total", 11 * n, ON))], all(), [0, 0], "let total = lamp.watts + fan.watts;", `Uređaji su samo pozajmljeni, pa se i dalje čitaju pravo: ${n} + ${10 * n} = ${11 * n}.`),
        f([], all(), [0, 0], 'format!("{} {} {total}", first.name(), second.name())', `Svaki pokazivač je stigao do svog imena. Na heap-u ništa nije traženo.`, { answer: `lampa ventilator ${11 * n}` }),
      ];
    },
  };

  const byMethod = {
    id: "metoda", tab: "3. Pre 1.86: metoda", name: "Metoda into_named", file: "by_method", title: "Isti posao, upisan rukom u svaki tip", ...pic(330),
    lead: "Do izdanja 1.86 dodela iz prvog programa se nije prevodila. Zato su traitovi dobijali metodu <code>as_named</code> ili <code>into_named</code>, koja pretvaranje uradi tamo gde je tip poznat. Takav kod se i danas često sreće.",
    pro: "Radi i na izdanjima starijim od 1.86", con: "Svaki tip piše isti red, za svaku vrstu pokazivača posebno",
    article: [
      ["Zašto baš metoda", `<p>Poziv kroz tabelu stigne u <code>impl Device for Lamp</code>. Tu <code>Self</code> više nije nepoznat, nego <code>Lamp</code>, pa je <code>Box&lt;Self&gt;</code> običan pokazivač od 8 bajtova. Od njega se <code>Box&lt;dyn Named&gt;</code> pravi kao i od svakog poznatog tipa.</p>`],
      ["Zašto ne podrazumevano telo", `<p><code>fn as_named(&amp;self) -&gt; &amp;dyn Named { self }</code> u samom traitu se ne prevodi: E0277, jer veličina za <code>Self</code> nije poznata. Telo mora da stoji u svakom <code>impl</code>-u.</p>
        <p>Zaobilazi se pomoćnim traitom i jednim opštim <code>impl</code>-om: <code>impl&lt;T: Named&gt; AsNamed for T</code>. Tako ga autor tipa ne piše, ali trait <code>Named</code> dobija još jednog roditelja koji ne znači ništa. Oba oblika su proverena u <code>src/lib.rs</code>.</p>`],
      ["Koliko takvih metoda treba", `<p>Jedna za <code>&amp;self</code>, jedna za <code>&amp;mut self</code>, jedna za <code>Box&lt;Self&gt;</code>, i to za svaki roditeljski trait. Dodela ih zamenjuje sve.</p>`],
      ["Kada je i dalje zadržati", `<p>Kad biblioteka obećava da radi na starijem izdanju. Kad se najmanje podržano izdanje podigne na 1.86 ili novije, metode mogu da se uklone; ako su javne, to je izmena koja kvari tuđ kod.</p>`],
    ],
    frames({ n }) {
      const T = (o) => table("l_d", "tabela: Lamp kao Device", "watts, name, adresa, hours, into_named", { to: "l_n", weak: ["l_n"], ...o }), load = (o) => v("load", 4 * n, o), IMPL = "fn into_named(self: Box<Self>) -> Box<dyn Named> {", CALL = "let named = device.into_named();";
      return [
        f([run()], [T(), LN()], [0, 0], START, `Isti tip i ista dva traita. Tabela za ${code("Device")} ima jednu metodu više. Adresu druge tabele nosi i ovde, ali je ovaj program ne koristi.`),
        f([run(fat("device", "lamp", "l_d", ON))], [T(), LN(), lamp(n, ON)], [1, 0], MAKE, `Početak je isti kao u prvom programu.`),
        f([run(fat("device", "lamp", "l_d"), load(ON))], [T(), LN(), lamp(n)], [1, 0], LOAD, `Snaga puta sati: ${code(4 * n)}.`),
        f([run(fat("device", "lamp", "l_d"), load())], [T(ON), LN(), lamp(n)], [1, 0], CALL, `Umesto dodele ide poziv metode. Adresa funkcije se čita iz tabele.`),
        f([run(gone("device"), load()), fn("into_named", thin("self", "lamp", ON))], [T(), LN(), lamp(n)], [1, 0], IMPL, `Unutra je ${code("self")} tipa ${code("Box<Lamp>")}: <b>jedna</b> adresa. Tabela više nije potrebna, jer je ova funkcija napisana baš za lampu.`),
        f([run(gone("device"), load()), fn("into_named", v("self", "", { moved: true }), fat("rezultat", "lamp", "l_n", ON))], [T(), LN(ON), lamp(n)], [1, 0], IMPL, `Povratni tip traži ${code("dyn Named")}, pa prevodilac doda drugi deo. Koja je tabela, zna i bez čitanja.`),
        f([run(gone("device"), load(), fat("named", "lamp", "l_n", ON))], [T(), LN(), lamp(n)], [1, 0], CALL, `Stanje je isto kao posle dodele u prvom programu: isti blok, druga tabela, jedno traženje memorije.`),
        f([], [T(), LN(), lamp(n, FREED)], [1, 1], 'format!("{} {load}", named.name())', `Isti rezultat, uz metodu koju mora da napiše svaki novi uređaj.`, { answer: `lampa ${4 * n}` }),
      ];
    },
  };

  const ERR = "E0308: očekivan je dyn Named, a dobijen dyn Device";
  const wholeVec = {
    id: "niz", tab: "4. E0308: ceo Vec", name: "Ceo Vec odjednom", file: "whole_vec", fails: "E0308", title: "Svaki pokazivač mora da se promeni", ...pic(440),
    lead: "Kad <code>Box&lt;dyn Device&gt;</code> može da postane <code>Box&lt;dyn Named&gt;</code>, deluje da isto važi i za <code>Vec</code> takvih kutija. Ne važi: dodela niza prepiše tri broja, a pokazivači u nizu ostanu kakvi su bili.",
    pro: "Pogrešna tabela ne može da se provuče kroz niz", con: "Pretvaranje celog niza mora da se napiše, element po element",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0308]: mismatched types</code>, uz <code>expected trait \`Named\`, found trait \`Device\`</code>.</p>`],
      ["Šta bi pošlo naopako", `<p>Poziv <code>names[0].name()</code> uzima prvu metodu iz tabele. U neizmenjenom nizu to je tabela za <code>Device</code>, i prva metoda u njoj je <code>watts</code>. Program bi broj vata čitao kao tekst. Test <code>what_is_in_the_table</code> pokazuje da na tom mestu dve tabele zaista imaju različite metode.</p>`],
      ["Kako se popravlja", `<pre><code>let names: Vec&lt;Box&lt;dyn Named&gt;&gt; = devices
    .into_iter()
    .map(|device| device as Box&lt;dyn Named&gt;)
    .collect();</code></pre><p>Uređaji se ne kopiraju. Oba pokazivača imaju po 16 bajtova, pa izdanje 1.91 zadrži i isti niz i ne traži memoriju (test <code>one_by_one_works</code>). To nije obećanje, nego osobina ovog izdanja; kada važi, piše na strani ${page("collect_in_place", "Collect in place")}.</p>`],
      ["Isto važi za druge omotače", `<p><code>Option&lt;Box&lt;dyn Device&gt;&gt;</code> takođe daje E0308, a rešenje je <code>map</code>. Kad funkcija samo čita niz, pretvaranje ne treba: neka primi <code>&amp;[Box&lt;dyn Device&gt;]</code> i pozove <code>name()</code>, jer je <code>Device</code> ima.</p>`],
    ],
    frames({ n }) {
      const one = (id, w, o) => ({ id, title: "Lamp", text: `watts: ${w}`, ...o }), two = [one("a", n), one("b", 10 * n)], arr = (o) => ({ id: "arr", title: "elementi: 2 × 16 bajtova", cells: ["●", "●", "●", "●"], text: "adresa i metode, pa opet isto", to: ["a", "b", "l_d"], weak: ["l_d"], ...o });
      const vec = (name, o) => v(name, "ptr, len 2, cap 2", { to: "arr", ...o }), moved = [v("small", "", { moved: true }), v("large", "", { moved: true })], TO = "let names: Vec<Box<dyn Named>> = devices;", CALL = "names[0].name().to_string()";
      return [
        f([run()], [LD(), LN()], [0, 0], START, `Dve lampe i ista dva traita.`),
        f([run(thin("small", "a", ON), thin("large", "b", ON))], [LD(), LN(), ...two], [2, 0], ["let small = Box::new(Lamp { watts: n });", "let large = Box::new(Lamp { watts: 10 * n });"], `Tip je još poznat, pa je svaki pokazivač jedna adresa.`),
        f([run(...moved, vec("devices", ON))], [LD(), LN(), arr(ON), ...two], [3, 0], "let devices: Vec<Box<dyn Device>> = vec![small, large];", `Niz drži dva pokazivača od po dva dela. Drugi deo je kod oba isti: tabela za ${code("Device")}.`),
        f([run(...moved, vec("devices", BAD))], [LD(), LN(), arr(), ...two], [3, 0], TO, `Traži se da isti niz bude niz drugog tipa. Prevodilac staje.`, { error: ERR }),
        f([run(...moved, v("devices", "", { moved: true }), vec("names", BAD))], [LD(BAD), LN(), arr(), ...two], [3, 0], TO, `Da se prevede, dodela bi prepisala samo ${code("ptr")}, ${code("len")} i ${code("cap")}. U nizu se ne bi promenilo ništa, i pokazivači bi i dalje vodili u tabelu za ${code("Device")}.`, { error: ERR }),
        f([run(...moved, v("devices", "", { moved: true }), vec("names"))], [LD(BAD), LN(ON), arr({ on: { 1: "compare" } }), ...two], [3, 0], CALL, `Poziv ${code("name()")} bi uzeo prvu metodu iz tabele, a tu stoji ${code("watts")}. Prava tabela je odmah ispod, ali do nje niko nije otišao.`, { error: ERR, answer: "ne prevodi se: E0308" }),
      ];
    },
  };

  const toAny = {
    id: "any", tab: "5. Do Any i nazad", name: "Upcasting u Any", file: "to_any", title: "Da li gledaš kutiju ili ono u njoj", ...pic(330),
    lead: "Najčešći razlog za upcasting je <code>Any</code>: iz <code>dyn Device</code> u <code>dyn Any</code>, pa pitanje „je li ovo lampa“. Sa <code>&amp;device</code> odgovor je uvek „nije“, jer je i sama kutija neki tip.",
    pro: "Put od apstraktnog do pravog tipa, bez metode as_any", con: "Jedna zaboravljena zvezdica se prevodi, a odgovor je pogrešan",
    article: [
      ["Zašto se i pogrešan red prevodi", `<p><code>Any</code> važi za svaki tip koji ne sadrži kratkotrajnu pozajmicu, pa i za <code>Box&lt;dyn Device&gt;</code>. Prevodilac od <code>&amp;device</code> zato napravi <code>&amp;dyn Any</code> koji pokazuje na promenljivu sa kutijom, a ne na lampu. To i nije upcasting, nego obično pretvaranje poznatog tipa u <code>dyn</code>. Test <code>a_box_is_any_too</code> pokazuje koji tip se tu krije.</p>`],
      ["Kako se piše ispravno", `<ul><li><code>&amp;*device</code>, ili <code>device.as_ref()</code> uz napisan tip <code>&amp;dyn Device</code>: pogled na uređaj, pa upcasting.</li><li><code>let any: Box&lt;dyn Any&gt; = device;</code>, pa <code>any.downcast::&lt;Lamp&gt;()</code>: kad uređaj treba preuzeti. Blok ostaje isti.</li></ul>`],
      ["Kako Any prepoznaje tip", `<p>Trait <code>Any</code> ima jednu metodu, koja vraća oznaku tipa. <code>downcast_ref</code> je pozove kroz tabelu, uporedi sa oznakom za <code>Lamp</code>, i ako je ista, vrati <code>&amp;Lamp</code>.</p>`],
      ["Kad ovo izbegavati", `<p>Spisak pitanja „je li ovo lampa, je li ventilator“ tiho preskoči nov tip. Kad su svi tipovi tvoji, <code>enum</code> i <code>match</code> teraju da se svaki obradi: <a href="../../rust_patterns/enum_not_any/index.html">Enum instead of Any</a>.</p>`],
    ],
    frames({ n }) {
      const T = (o) => table("d", "tabela: Lamp kao Device i kao Any", "oznaka tipa, hours", o), B = (o) => table("b", "tabela: Box<dyn Device> kao Any", "oznaka tipa", o), dev = (o) => fat("device", "lamp", "d", o);
      const outer = (name, o) => fat(name, "run.device", "b", { borrow: true, ...o }), inner = (name, o) => fat(name, "lamp", "d", { borrow: true, ...o }), ASK = "let lamp = any.downcast_ref::<Lamp>()?;";
      return [
        f([run()], [T(), B()], [0, 0], START, `Trait ${code("Device")} ovde traži samo ${code("Any")}. Pošto je to prvi i jedini na spisku, jedna tabela služi za oba. Druga tabela pripada tipu kutije.`),
        f([run(dev(ON))], [T(), B(), lamp(n, ON)], [1, 0], MAKE, `Uređaj je u kutiji, i iz tipa se više ne vidi da je lampa.`),
        f([run(dev(), outer("outer", BAD))], [T(), B(BAD), lamp(n)], [1, 0], "let outer: &dyn Any = &device;", `Pogled na <b>promenljivu</b> ${code("device")}. Njen tip je poznat, ${code("Box<dyn Device>")}, i to je ono što ${code("Any")} ovde krije.`),
        f([run(dev(), outer("outer"), inner("inner", ON))], [T(ON), B(), lamp(n)], [1, 0], "let inner: &dyn Any = &*device;", `Zvezdica prvo uđe u kutiju. Sada je to pogled na ${code("dyn Device")}, i upcasting u ${code("dyn Any")} ostaje kod lampe.`),
        f([run(dev(), outer("outer"), inner("inner")), fn("lamp_watts", outer("any", ON), v("downcast_ref", "None", BAD))], [T(), B(BAD), lamp(n)], [1, 0], ASK, `Prvo pitanje: je li ovo ${code("Lamp")}? Oznaka iz tabele kaže da je kutija, pa je odgovor ${code("None")}.`),
        f([run(dev(), outer("outer"), inner("inner")), fn("lamp_watts", inner("any"), v("lamp", "adresa", { to: "lamp", borrow: true, ...ON }))], [T(ON), B(), lamp(n)], [1, 0], [ASK, "Some(lamp.watts)"], `Drugo pitanje, ista funkcija. Oznaka je sada ona za ${code("Lamp")}, i dobija se običan pogled na lampu, sa poljem ${code("watts")}.`),
        f([], [T(), B(), lamp(n, FREED)], [1, 1], 'format!("{:?} {:?}", lamp_watts(outer), lamp_watts(inner))', `Dva pogleda na isti uređaj, a dva različita odgovora. Prevodilac je prihvatio oba.`, { answer: `None Some(${n})` }),
      ];
    },
  };

  LC.start({
    title: "Trait upcasting", group: "Smart pointers", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "Od Box<dyn Device> do Box<dyn Named>: blok ostaje gde jeste, a menja se samo adresa tabele metoda. Odakle nova tabela, i zašto to ne radi za ceo Vec.",
    main: { param: "n", arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "snaga u vatima", size: 4 }],
      presets: [{ label: "Tri vata", values: { n: "3" } }, { label: "Šezdeset vati", values: { n: "60" } }],
      parse({ n }) {
        if (!/^[1-9]\d?$/.test(n.trim())) throw new Error("Broj od 1 do 99.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 99) }),
      valid: ({ n }, answer, { id }) => answer === { kutija: `lampa ${4 * n}`, nepoznat: `lampa ventilator ${11 * n}`, metoda: `lampa ${4 * n}`, niz: "ne prevodi se: E0308", any: `None Some(${n})` }[id],
    },
    scenes: [boxed, unknown, byMethod, wholeVec, toAny],
    compare: {
      tab: "Pravila", verdictTitle: "Menja se pokazivač, a ne ono na šta pokazuje",
      verdict: () => `<p>Upcasting je pretvaranje jednog pokazivača: podatak ostaje na mestu, a uz njega ide druga tabela. Zato je moguć tamo gde je pokazivač pri ruci, a nije tamo gde je već spakovan u nešto drugo.</p>
        <table><thead><tr><th>od</th><th>do</th><th>kako</th></tr></thead><tbody>
        <tr><td><code>Box&lt;dyn Device&gt;</code></td><td><code>Box&lt;dyn Named&gt;</code></td><td>dodela, od izdanja 1.86</td></tr>
        <tr><td><code>Vec</code> ili <code>Option</code> takvih kutija</td><td>isto, sa <code>dyn Named</code></td><td><code>map</code>, jedan po jedan</td></tr>
        <tr><td><code>&amp;Box&lt;dyn Device&gt;</code></td><td><code>&amp;dyn Any</code></td><td><code>&amp;**r</code>, gde je <code>r</code> taj pogled, a <code>Device</code> traži <code>Any</code>; bez zvezdica se dobija pogled na kutiju</td></tr>
        <tr><td><code>Box&lt;dyn Named&gt;</code></td><td><code>Box&lt;dyn Device&gt;</code></td><td>ne može (E0308)</td></tr></tbody></table>
        <p><b>Gde dodela gubi:</b> na izdanjima pre 1.86 ne postoji, pa tamo ostaje metoda. A kad funkcija samo zove <code>name()</code>, pretvaranje nije ni potrebno: <code>&amp;dyn Device</code> već ima metode svih svojih traitova.</p>`,
      article: [
        ["Kada zaista treba", `<p>Kad drugi deo programa traži baš <code>dyn Named</code>: tuđa funkcija, spisak u kome su i uređaji i prostorije, ili <code>dyn Error</code> i <code>dyn Any</code> iz standardne biblioteke. Tada je <code>Device</code> samo jedna od stvari koje imaju ime.</p>`],
        ["Zašto nema puta nazad", `<p>Iz tabele za <code>Named</code> se ne vidi da li tip ima i <code>Device</code>. Možda ga nema: ime može da ima i prostorija. Nazad se ide samo preko <code>Any</code>, ako ga <code>Named</code> traži, i to do pravog tipa (<code>Lamp</code>), a ne do drugog traita. Ako je <code>Device</code> kasnije potreban, sačuvaj pokazivač na njega, a <code>Named</code> pravi po potrebi.</p>`],
        ["Send i Sync", `<p>Usput sme da otpadne i <code>Send</code>: <code>Box&lt;dyn Device + Send + Sync&gt;</code> može pravo u <code>Box&lt;dyn Named&gt;</code>. Ti traitovi nemaju metode, pa tabeli ništa ne dodaju.</p>`],
        ["Brojači u Rc", `<p><code>Rc&lt;dyn Device&gt;</code> postaje <code>Rc&lt;dyn Named&gt;</code> isto tako, a brojač vlasnika ostaje zajednički, jer je u bloku (test <code>rc_keeps_its_counters</code>).</p>`],
        ["Povezane stranice", `<ul><li><a href="../trait_objects/index.html"><b>Box&lt;dyn Trait&gt;</b></a>: pokazivač od dva dela i poziv kroz tabelu.</li>
          <li><a href="../box_dyn_error/index.html"><b>Box&lt;dyn Error&gt;</b></a>: put nazad do pravog tipa kod grešaka.</li>
          <li><a href="../dynamically_sized/index.html"><b>Dynamically sized types</b></a>: ostali pokazivači od dva dela, i šta je u drugom delu.</li>
          <li><a href="../../rust_patterns/dyn_compatible/index.html"><b>Dyn-compatible trait</b></a>: koje metode uopšte ulaze u tabelu.</li>
          <li><a href="../../rust_patterns/enum_not_any/index.html"><b>Enum instead of Any</b></a>: kad pitanje o tipu bolje rešava <code>match</code>.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/reference/type-coercions.html#unsized-coercions" target="_blank" rel="noopener">Unsized coercions</a> u referenci jezika, <a href="https://doc.rust-lang.org/releases.html#version-1860-2025-04-03" target="_blank" rel="noopener">beleške uz izdanje 1.86.0</a>, <a href="https://doc.rust-lang.org/std/any/index.html" target="_blank" rel="noopener">std::any</a>, sa istom zamkom oko kutije, i <a href="https://doc.rust-lang.org/error_codes/E0308.html" target="_blank" rel="noopener">E0308</a>.</p>`],
      ],
    },
  });
})();
