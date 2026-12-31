// Zero-sized types: memorija i bajtovi, red po red. Crteže prave LC.memory i LC.byteRows iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  // Vrednost bez bajtova. Veličina je tekst "0", jer motor broj 0 čita kao „nije zadato“.
  const zero = (name, o = {}) => v(name, "0 bajtova", { size: "0", ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FOUND = { state: "found" }, FREED = { freed: true };
  const mem = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  // Crtež memorije i ispod njega traka bajtova; visina zavisi od broja redova u traci.
  const pic = (top, rows) => ({ height: top + 34 + rows * 52, draw: (f) => [...LC.memory(f, top), ...LC.byteRows(f.bytes, top)] });
  const NUMBER = "pub fn run(n: usize) -> usize {", TEXT = "pub fn run(n: usize) -> String {";
  const row = (name, ...fields) => ({ name, fields }), tag = (t, size, o = {}) => ({ t, size, ...o });

  const values = {
    id: "vrednosti", tab: "1. Nula bajtova", name: "Vrednosti od 0 bajtova", file: "values", number: true, title: "Pet vrednosti, a mesta samo za jednu", ...pic(270, 2),
    lead: "Koliko mesta traži vrednost u kojoj nema šta da se pamti? Program napravi četiri takve, stavi ih u petorku zajedno sa jednim brojem, i izmeri petorku.",
    pro: "Vrednost postoji za prevodioca, a u memoriji ne košta ništa", con: "Ne može ni da nosi podatak: sve što se o njoj zna piše u tipu",
    article: [
      ["Zašto baš nula", `<p>Bajtovi služe da se jedna moguća vrednost razlikuje od druge. <code>bool</code> ima dve mogućnosti, pa mu nešto treba. <code>()</code> ima samo jednu: kad znaš tip, znaš i vrednost, pa nema šta da se upiše. Takvi tipovi se zovu <b>zero-sized types</b>, skraćeno ZST.</p>`],
      ["Ko sve spada ovde", `<ul><li><code>()</code>, prazna n-torka. Nju vraća svaka funkcija bez navedenog tipa rezultata.</li>
        <li>Struktura bez polja, <code>struct Marker;</code>, i struktura čija su sva polja takođe od 0 bajtova.</li>
        <li>Niz bez elemenata, <code>[T; 0]</code>, ma koliki bio <code>T</code>, ali i niz od hiljadu praznih vrednosti, <code>[(); 1000]</code>.</li>
        <li><code>PhantomData&lt;T&gt;</code>, oznaka iz petog programa.</li>
        <li>Closure koji ništa ne hvata: to je struktura bez polja. Vidi <a href="../closures/index.html">Closures</a>.</li></ul>
        <p>Sve ih meri test <code>zero_bytes</code>.</p>`],
      ["Zamka: nula bajtova, a struktura ipak veća", `<p><code>[u64; 0]</code> nema nijedan bajt, ali i dalje traži mesto deljivo sa 8. Taj zahtev prelazi na celu strukturu, pa <code>(u8, [u64; 0])</code> ima 8 bajtova umesto jednog. Uz <code>()</code> ili <code>PhantomData&lt;u64&gt;</code> ostaje jedan. Test: <code>an_empty_array_still_aligns</code>. O poravnanju: <a href="../struct_layout/index.html">Struct layout and padding</a>.</p>`],
      ["Adresa ne razlikuje dve ovakve vrednosti", `<p>I vrednost od 0 bajtova ima adresu, jer se na nju može uzeti <code>&amp;</code>. Ali dve različite smeju da imaju <b>istu</b> adresu, pošto nijedna ne zauzima mesto. Zato poređenje adresa ovde ne kaže ništa. U prikazu „Adrese“ prve četiri promenljive iz ovog programa zato dele jednu.</p>`],
    ],
    frames({ n }) {
      const names = ["unit", "mark", "none", "next"], z = (k, o = {}) => names.slice(0, k).map((x, i) => zero(x, i === k - 1 ? o : {})), none = (k) => row(`${names.slice(0, k).join(", ")}: 0 bajtova`);
      const at = (k, hl, say) => ({ stack: [run(...z(k, ON))], heap: [], count: [0, 0], bytes: [none(k)], hl: [hl], say });
      return [
        { stack: [run()], heap: [], count: [0, 0], bytes: [], hl: [NUMBER], say: "Prazan okvir." },
        at(1, "let unit = ();", `${code("()")} je vrednost kao i svaka druga: ima tip, ima ime, može da se preda dalje. Samo nema nijedan bajt, pa je u traci ispod slike nema čime nacrtati.`),
        at(2, "let mark = Marker;", `Struktura bez polja. Ima svoj tip, različit od ${code("()")}, i to je sve što nosi.`),
        at(3, "let none = [n; 0];", `Niz od nula brojeva. Nula puta 8 bajtova je nula, a ${code(n)} iz zapisa se ne čuva nigde.`),
        at(4, "let next = |x: usize| x + 1;", `Closure čuva ono što uhvati. Ovaj ništa ne hvata: ${code("x")} mu stiže pri pozivu, a samo telo je deo programa.`),
        { stack: [run(zero("unit"), v("mark", "", { moved: true, size: "0" }), zero("none"), zero("next"), v("all", `samo n: ${n}`, { size: 8, ...ON }))], heap: [], count: [0, 0], bytes: [none(4), row("all: pet delova", tag(n, 8, ON))], hl: ["let all = (unit, mark, none, next, n);"], say: `Pet delova, a bajtove ima samo ${code("n")}. ${code("Marker")} nije ${code("Copy")}, pa je ${code("mark")} premešten, i prevodilac više ne da da se koristi. A prepisano nije ništa: pravilo važi i kad nema bajtova.` },
        { stack: [], heap: [], count: [0, 0], bytes: [], answer: "8", hl: ["size_of_val(&all)"], say: `Osam bajtova, koliko i sam broj. Toliko bi bilo i bez prva četiri dela.` },
      ];
    },
  };

  const counting = {
    id: "vec", tab: "2. Vec<()>", name: "Vec<()>", file: "counting", title: "Niz koji broji, a ne zauzima", ...mem(210),
    lead: "Dva niza rastu zajedno, u jednom su bajtovi, a u drugom prazne vrednosti. Prvi mora da traži mesto na heap-u. Šta traži drugi, i kada će se napuniti?",
    pro: "Isti kod za Vec<T> radi i za T od 0 bajtova, bez ijednog traženja memorije", con: "Od takvog niza se sazna samo dužina, a za to je dovoljan i običan broj",
    article: [
      ["Zašto je kapacitet najveći mogući broj", `<p>Kapacitet kaže koliko elemenata staje pre nego što treba novo mesto. Elementima od 0 bajtova novo mesto ne treba nikad, pa je odgovor <code>usize::MAX</code>. To <b>obećava dokumentacija</b>, zajedno sa tim da se memorija ne traži. Test <code>a_vec_of_units_never_asks</code> napravi niz od milion elemenata i prebroji traženja: nula.</p>`],
      ["Šta je onda ptr", `<p><code>Vec</code> i dalje ima svoja 24 bajta na stack-u, a adresa u njemu ne sme da bude nula. Zato je u nju upisan izmišljen broj koji poštuje poravnanje, ovde 1. Tamo nema ničega, i niko sa te adrese ne čita. Da je baš 1, izmereno je na ovom računaru, a ne obećano.</p>`],
      ["Ko ovo koristi", `<p>Retko ćeš napisati <code>Vec&lt;()&gt;</code>. Važnije je da opšti kod ne mora da ima izuzetak: funkcija koja vraća <code>Vec&lt;T&gt;</code> radi i kad je <code>T</code> prazan tip, i tada sama od sebe postane brojač.</p>`],
      ["Nestajanje se ipak dešava", `<p>Ako prazan tip ima <code>drop</code>, on se izvrši za svaki element. Niz od tri takve vrednosti pozove ga tri puta, iako u memoriji nije stajala nijedna. Test: <code>units_with_drop_are_still_dropped</code>.</p>`],
    ],
    frames({ n }) {
      const nums = (k) => Array.from({ length: k }, (_, i) => String(i)), block = (k, o = {}) => ({ id: "b", title: "niz bytes, mesto za 8", cells: nums(k), cap: 8, ...o });
      const bytes = (k, o) => v("bytes", `ptr, len ${k}, cap ${k ? 8 : 0}`, { ...(k ? { to: "b" } : {}), ...o }), marks = (k, o) => v("marks", `ptr 0x1, len ${k}, cap MAX`, { size: 24, ...o }), heap = (o) => (n ? [block(n, o)] : []), asked = n ? 1 : 0;
      const f = [
        { stack: [run()], heap: [], count: [0, 0], hl: [TEXT], say: "Prazan okvir." },
        { stack: [run(bytes(0, ON))], heap: [], count: [0, 0], hl: ["let mut bytes = Vec::new();"], say: `Običan prazan niz: kapacitet je 0, i mesto se još ne traži.` },
        { stack: [run(bytes(0), marks(0, ON))], heap: [], count: [0, 0], hl: ["let mut marks = Vec::new();"], say: `Drugi je isto prazan, a kapacitet mu je već <b>najveći mogući broj</b>, ${code("usize::MAX")}; na slici ${code("MAX")}. Za elemente od 0 bajtova mesta uvek ima.` },
      ];
      for (let k = 1; k <= n; k++) f.push({ stack: [run(bytes(k, ON), marks(k, ON))], heap: [block(k, { on: { [k - 1]: "active" } })], count: [1, 0], hl: ["bytes.push(i as u8);", "marks.push(());"], say: k === 1 ? `Prvi krug. ${code("bytes")} traži blok na heap-u i u njega upisuje bajt. ${code("marks")} samo poveća ${code("len")}: nema šta da upiše, ni gde.` : `Krug ${k}: u ${code("bytes")} je upisan još jedan bajt, a u ${code("marks")} je porasla samo dužina.` });
      f.push({ stack: [run(bytes(n), marks(n), v("no_limit", "true", { size: 1, ...FOUND }))], heap: heap(), count: [asked, 0], hl: ["let no_limit = marks.capacity() == usize::MAX;"], say: `Kapacitet je i dalje isti. ${n ? `Traženje memorije je bilo jedno, i to zbog ${code("bytes")}.` : `Pošto je ${code("n")} nula, ni ${code("bytes")} nije ništa tražio.`}` });
      f.push({ stack: [], heap: heap(FREED), count: [asked, asked], answer: `${n} true`, hl: ['format!("{} {no_limit}", marks.len())'], say: n ? `Na kraju ${code("bytes")} vraća svoj blok. ${code("marks")} nema šta da vrati: cela njegova sadržina je bila broj ${code(n)}.` : `Nijedan niz nema šta da vrati.` });
      return f;
    },
  };

  const boxed = {
    id: "box", tab: "3. Box<()> i Rc<()>", name: "Box<()> i Rc<()>", file: "boxed", number: true, title: "Box ne traži mesto, a Rc mora", ...mem(210),
    lead: "<code>Box::new</code> znači „stavi na heap“. Šta uradi kad nema šta da stavi? I zašto <code>Rc</code> sa istom praznom vrednošću ne može da prođe isto?",
    pro: "Box bez podatka ne košta alokaciju", con: "Sam Box i dalje ima 8 bajtova na stack-u",
    article: [
      ["Da li je ovo obećano", `<p>Dokumentacija za <code>Box</code> kaže da memoriju traži za vrednosti koje <i>nisu</i> prazne, a da za prazne sme da sadrži bilo koju ispravno poravnatu adresu osim nule. Zato je na slici izmišljena adresa <code>0x1</code>. Broj traženja proverava test <code>box_of_unit_does_not_ask_but_rc_does</code>.</p>`],
      ["Zašto Rc nema taj izlaz", `<p>Uz vrednost iza <code>Rc</code>-a stoje dva brojača, po 8 bajtova. Svi vlasnici moraju da vide <b>iste</b> brojače, pa oni ne mogu da budu na stack-u jednog od njih. Blok zato ima 16 bajtova i kad je vrednost prazna. Isto važi za <code>Arc</code>. Brojači su nacrtani na stranici <a href="../rc_counts/index.html">Rc, cycles and Weak</a>.</p>`],
      ["Gde se ovo stvarno sreće", `<p>Kod <code>Box&lt;dyn Fn(usize) -&gt; usize&gt;</code>. Closure koji ništa ne hvata, <code>Box::new(|x| x + 1)</code>, ima 0 bajtova, pa se memorija ne traži. Čim uhvati makar jedan broj, traži se blok. Oba slučaja su u istom testu. Slično je sa <code>Result&lt;(), Box&lt;E&gt;&gt;</code>: uspeh nema šta da nosi, pa ceo <code>Result</code> ima 8 bajtova, koliko i sam <code>Box</code> (test <code>result_without_a_value</code>).</p>`],
    ],
    frames({ n }) {
      const empty = (o) => v("empty", "0x1, bez bloka", { size: 8, ...o }), full = (o) => v("full", "adresa", { to: "n", ...o }), shared = (o) => v("shared", "adresa", { to: "r", ...o });
      const num = (o) => ({ id: "n", title: "vrednost iza full, 8 bajtova", cells: [String(n)], ...o }), rc = (o) => ({ id: "r", title: "blok iza shared, 16 bajtova", text: "jakih 1, slabih 0; vrednost: 0 bajtova", ...o });
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [NUMBER], say: "Prazan okvir." },
        { stack: [run(empty(ON))], heap: [], count: [0, 0], hl: ["let empty = Box::new(());"], say: `${code("Box")} je napravljen, a brojač ispod slike stoji na nuli. U njemu je adresa ${code("0x1")}, koja ne vodi nikud. Sme tako, jer za 0 bajtova niko neće ni doći po njih.` },
        { stack: [run(empty(), full(ON))], heap: [num()], count: [1, 0], hl: ["let full = Box::new(n);"], say: `Za broj je sve uobičajeno: blok od 8 bajtova na heap-u, i njegova prava adresa na stack-u.` },
        { stack: [run(empty(), full(), shared(ON))], heap: [num(), rc(ON)], count: [2, 0], hl: ["let shared = Rc::new(());"], say: `I ${code("Rc")} čuva 0 bajtova, ali <b>blok je ipak tražen</b>. U njemu su samo brojači vlasnika.` },
        { stack: [run(empty(FOUND), full(FOUND), shared(FOUND))], heap: [num(), rc()], count: [2, 0], hl: ["size_of_val(&empty) + size_of_val(&full) + size_of_val(&shared)"], say: `Na stack-u se tri pokazivača ne razlikuju: svaki ima 8 bajtova. Prazna vrednost smanjuje ono što je iza pokazivača, a ne sam pokazivač.` },
        { stack: [], heap: [num(FREED), rc(FREED)], count: [2, 2], answer: "24", hl: ["size_of_val(&empty) + size_of_val(&full) + size_of_val(&shared)"], say: `Tri puta po 8 je 24. Oslobođena su dva bloka; ${code("empty")} nije imao šta da vrati.` },
      ];
    },
  };

  const byHand = {
    id: "skup", tab: "4. Skup je mapa", name: "HashMap<K, ()>", file: "set_by_hand", title: "Mapa bez vrednosti je skup", ...pic(210, 2),
    lead: "Skup treba da odgovori samo na pitanje „da li je ovo već viđeno“. Mapa to već ume, a ima i vrednost viška. Ako je ta vrednost <code>()</code>, višak nestaje, i od mape je ostao skup.",
    pro: "Jedan kod za mapu i za skup, bez ijednog bajta viška", con: "U svom kodu piši HashSet: jasnije je, i ima union i intersection",
    article: [
      ["Tako je napravljen HashSet", `<p>Dokumentacija ga opisuje baš ovako: skup izveden kao <code>HashMap</code> u kome je vrednost <code>()</code>. Test <code>a_set_is_a_map_without_values</code> proverava da <code>HashSet&lt;usize&gt;</code> i <code>HashMap&lt;usize, ()&gt;</code> traže isti broj bajtova.</p>`],
      ["Koliko bi koštao bool", `<p>Česta zamena je <code>HashMap&lt;K, bool&gt;</code> u koju se uvek upisuje <code>true</code>. Uz ključ od 8 bajtova, taj jedan bajt povuče još sedam praznih, pa par ima 16 umesto 8. Tabela sa četiri mesta tada traži 84 bajta umesto 52. Uz to, <code>false</code> u mapi postaje treći slučaj, pored „ima“ i „nema“, koji niko nije hteo.</p>`],
      ["insert kao pitanje", `<p><code>insert</code> kod mape vraća staru vrednost: <code>None</code> ako ključa nije bilo, a <code>Some(())</code> ako jeste. U <code>Some(())</code> nema nikakvog podatka, ali se od <code>None</code> razlikuje, i baš to treba. <code>HashSet::insert</code> isti odgovor daje kao <code>bool</code>.</p>`],
      ["Šta je na slici pojednostavljeno", `<p>U tabeli su još i kontrolni bajtovi, a ključ stoji na mestu koje odredi heš, pa ne mora na prvom. Cela tabela je na stranici <a href="../hash_map_layout/index.html">HashMap in memory</a>.</p>`],
    ],
    frames({ n }) {
      const seen = (k, o) => v("seen", `ključeva ${k}`, { size: 48, ...(k ? { to: "t" } : {}), ...o }), table = (o) => ({ id: "t", title: "tabela: 4 mesta po 8", cells: [String(n)], cap: 4, ...o }), first = (o) => v("first", "true", { size: 1, ...o }), again = (o) => v("again", "false", { size: 1, ...o });
      const unit = (o) => row("(usize, ())", tag(n, 8, o)), flag = row("(usize, bool)", tag(n, 8), tag("1", 1, BAD), { pad: 7 });
      return [
        { stack: [run()], heap: [], count: [0, 0], bytes: [], hl: [TEXT], say: "Prazan okvir." },
        { stack: [run(seen(0, ON))], heap: [], count: [0, 0], bytes: [], hl: ["let mut seen = HashMap::new();"], say: `Prazna mapa ne traži memoriju.` },
        { stack: [run(seen(1, ON), first(ON))], heap: [table({ on: { 0: "active" } })], count: [1, 0], bytes: [unit(ON)], hl: ["let first = seen.insert(n, ()).is_none();"], say: `Prvi upis traži tabelu. U nju ide par ${code("(n, ())")}, a to je samo ključ. ${code("insert")} vraća ${code("None")}: ključa ${code(n)} ranije nije bilo.` },
        { stack: [run(seen(1), first(), again(ON))], heap: [table({ on: { 0: "compare" } })], count: [1, 0], bytes: [unit()], hl: ["let again = seen.insert(n, ()).is_none();"], say: `Isti ključ opet. ${code("insert")} vraća ${code("Some(())")}, „već je tu“. Stara vrednost je zamenjena novom, a u memoriji se nije promenilo ništa.` },
        { stack: [run(seen(1), first(), again(), v("pair", 8, FOUND))], heap: [table()], count: [1, 0], bytes: [unit(), flag], hl: ["let pair = size_of::<(usize, ())>();"], say: `Par ima 8 bajtova. Ispod njega je, za poređenje, isti ključ sa vrednošću ${code("true")}: 16 bajtova, a sedam ih je prazno.` },
        { stack: [], heap: [table(FREED)], count: [1, 1], bytes: [], answer: "true false 8", hl: ['format!("{first} {again} {pair}")'], say: `Ovo je skup napravljen od mape: odgovara na „da li je novo“, i plaća samo ključeve.` },
      ];
    },
  };

  const typed = {
    id: "oznaka", tab: "5. PhantomData", name: "PhantomData", file: "typed_id", title: "Isti bajtovi, dva tipa", ...pic(200, 2),
    lead: "Broj korisnika i broj porudžbine su oba <code>usize</code>, pa se lako zamene. <code>Id&lt;T&gt;</code> ih razdvaja: <code>T</code> kaže čiji je broj. Gde je to zapisano u memoriji?",
    pro: "Zamenu dva broja otkrije prevodilac, a u radu ne košta ništa", con: "Dok program radi, iz bajtova se ne može saznati čiji je broj",
    article: [
      ["Zašto ne polje tipa T", `<p>Polje <code>owner: T</code> bi tražilo pravog korisnika uz svaki broj, i zauzimalo mesta koliko i on. Ovde nam treba samo ime tipa. <code>PhantomData&lt;T&gt;</code> prevodiocu kaže: ponašaj se <i>kao da</i> je unutra vrednost tipa <code>T</code>.</p>`],
      ["Šta se time dobija", `<p>Funkcija <code>fn open(id: Id&lt;User&gt;)</code> ne prima <code>Id&lt;Order&gt;</code>: <code>error[E0308]: mismatched types</code>. To je proveren primer u <code>lib.rs</code>. Dva posebna tipa mogu da se napišu i rukom, kao u <a href="../../rust_patterns/newtype/index.html">Newtype</a>. Opšti <code>Id&lt;T&gt;</code> se isplati kad takvih vrsta ima mnogo, a metode su im iste.</p>`],
      ["Kad oznaka nosi trajanje", `<p>Isto može i sa pozajmicom. Mesto u tekstu, zapisano kao običan broj, ne zna da pripada tekstu. Sa oznakom zna:</p>
<pre><code>struct Place&lt;'a&gt; {
    at: usize,
    of: PhantomData&lt;&amp;'a str&gt;,
}</code></pre>
        <p>Dok <code>Place</code> postoji, tekst iz kog je nastao ne sme da se pusti: <code>drop(s)</code> daje E0505, iako u strukturi nema nijednog pokazivača. I to je proveren primer u <code>lib.rs</code>.</p>`],
      ["Kad je u tipu stanje", `<p>Oznaka može da bude i stanje: veza koja je otvorena i veza koja je zatvorena kao dva tipa. O tome je <a href="../../rust_patterns/typestate/index.html">Typestate</a>.</p>`],
    ],
    frames({ n }) {
      const id = (name, o) => v(name, `raw ${n}`, { size: 8, ...o }), user = (o) => row("user: Id<User>", tag(`raw ${n}`, 8, o)), order = (o) => row("order: Id<Order>", tag(`raw ${n}`, 8, o));
      return [
        { stack: [run()], heap: [], count: [0, 0], bytes: [], hl: [TEXT], say: "Prazan okvir." },
        { stack: [run(id("user", ON))], heap: [], count: [0, 0], bytes: [user(ON)], hl: ["let user: Id<User> = Id::new(n);"], say: `Struktura ima dva polja, a u memoriji je samo ${code("raw")}. ${code("kind")} je ${code("PhantomData<User>")}, od 0 bajtova.` },
        { stack: [run(id("user"), id("order", ON))], heap: [], count: [0, 0], bytes: [user(), order(ON)], hl: ["let order: Id<Order> = Id::new(n);"], say: `Druga vrednost ima potpuno iste bajtove. Razlikuje se samo tip, a njega zna prevodilac. U memoriji ne piše nigde.` },
        { stack: [run(id("user"), id("order"), v("same", "true", { size: 1, ...FOUND }))], heap: [], count: [0, 0], bytes: [user(FOUND), order(FOUND)], hl: ["let same = user.raw == order.raw;"], say: `Goli brojevi mogu da se porede, jer su oba ${code("usize")}. Ali ${code("user")} ne može da primi vrednost ${code("order")}: to su dva tipa.` },
        { stack: [], heap: [], count: [0, 0], bytes: [], answer: "true 16", hl: ["size_of_val(&user) + size_of_val(&order)"], say: `Dva puta po 8, koliko i dva obična broja. Provera je obavljena pri prevođenju, i od nje u programu nije ostao trag.` },
      ];
    },
  };

  const ERR = "E0392: T se nigde ne koristi";
  const wrong = {
    id: "greska", tab: "6. E0392", name: "Parametar bez upotrebe", file: "unused_parameter", fails: "E0392", number: true, title: "Prevodilac ne zna šta T znači", ...pic(210, 2),
    lead: "Ako <code>PhantomData</code> ne zauzima ništa, zašto ga ne izostaviti? Zato što prevodilac ne traži bajtove, nego odgovor na pitanje kako se <code>Id&lt;T&gt;</code> odnosi prema <code>T</code>.",
    pro: "Pravila za T moraju da se kažu odmah, a ne da se nagađaju", con: "Jedno polje viška u svakoj ovakvoj strukturi",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0392]: type parameter \`T\` is never used</code>, i odmah nudi izlaze: <code>consider removing \`T\`, referring to it in a field, or using a marker such as \`PhantomData\`</code>.</p>`],
      ["Šta tačno mora da zna", `<p>Za svaku strukturu prevodilac iz polja izvodi dve stvari. Prva: sme li <code>Id&lt;&amp;'static str&gt;</code> da se upotrebi tamo gde se traži <code>Id&lt;&amp;'a str&gt;</code>, dakle duže trajanje umesto kraćeg. Druga: sme li vrednost u drugu nit. Kad <code>T</code> nije ni u jednom polju, nema iz čega da se izvede.</p>`],
      ["Oznaka bira odgovor", `<table><thead><tr><th>polje</th><th>kao da struktura</th><th>u drugu nit</th></tr></thead><tbody>
        <tr><td><code>PhantomData&lt;T&gt;</code></td><td>poseduje <code>T</code></td><td>samo ako sme i <code>T</code></td></tr>
        <tr><td><code>PhantomData&lt;&amp;'a T&gt;</code></td><td>gleda u <code>T</code> i zavisi od <code>'a</code></td><td>samo ako <code>T</code> sme da se deli među nitima</td></tr>
        <tr><td><code>PhantomData&lt;fn() -&gt; T&gt;</code></td><td>ume da napravi <code>T</code>, a nema ga</td><td>uvek</td></tr></tbody></table>
        <p>Zato <code>Id&lt;Rc&lt;u8&gt;&gt;</code> iz petog programa ne sme u drugu nit (E0277), iako je u njemu samo broj. Sa <code>fn() -&gt; T</code> sme. Prvo proverava primer u <code>lib.rs</code>, a drugo test <code>a_function_pointer_marker_is_send</code>. Cela tabela je u knjizi Nomicon, pod vezom u tabu „Pravila“.</p>`],
      ["Kako se popravlja", `<ul><li>Dodaj polje <code>kind: PhantomData&lt;T&gt;</code>, kao u petom programu.</li>
        <li>Ako <code>T</code> ne znači ništa, izbriši ga. Često je ostao od ranije verzije strukture.</li></ul>`],
    ],
    frames({ n }) {
      const user = (o) => row("Id<User>", tag(`raw ${n}`, 8, o)), other = (o) => row("Id<Rc<u8>>", tag(`raw ${n}`, 8, o)), id = (o) => v("user", `raw ${n}`, { size: 8, ...o });
      return [
        { stack: [run()], heap: [], count: [0, 0], bytes: [], hl: [NUMBER], say: "Prazan okvir. Struktura je ista kao u petom programu, samo bez polja sa oznakom." },
        { stack: [run()], heap: [], count: [0, 0], bytes: [user(ON)], hl: ["pub raw: usize,"], say: `Jedno polje, 8 bajtova. Što se veličine tiče, sve je poznato.` },
        { stack: [run()], heap: [], count: [0, 0], bytes: [user()], error: ERR, hl: ["pub struct Id<T> {"], say: `Ipak se staje već kod same strukture, a ne tamo gde se ona koristi. ${code("T")} je najavljen, a ne pominje ga nijedno polje.` },
        { stack: [run(id(BAD))], heap: [], count: [0, 0], bytes: [user()], error: ERR, hl: ["let user = Id::<User> { raw: n };"], say: `Da se prevede, u memoriji bi bilo isto što i sa oznakom. Dakle, nije stvar u bajtovima.` },
        { stack: [run(id())], heap: [], count: [0, 0], bytes: [user(), other(BAD)], error: ERR, answer: "ne prevodi se: E0392", hl: ["size_of_val(&user)"], say: `Evo pitanja bez odgovora: sme li ${code("Id<Rc<u8>>")} u drugu nit? Sam ${code("Rc<u8>")} ne sme, a bajtovi su isti kao kod ${code("Id<User>")}. Odgovor mora da dođe iz polja, i zato bar jedno mora da pomene ${code("T")}.` },
      ];
    },
  };

  LC.start({
    title: "Zero-sized types", group: "Layout", home: "memory/index.html", strict: true,
    summary: "Vrednosti od 0 bajtova: zašto Vec<()> i Box<()> ne traže memoriju, a Rc<()> traži, zašto je skup mapa bez vrednosti, i čemu služi PhantomData.",
    main: { param: "n", arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "broj n", size: 4 }],
      presets: [{ label: "Tri", values: { n: "3" } }, { label: "Nula", values: { n: "0" } }, { label: "Pet", values: { n: "5" } }],
      parse({ n }) {
        if (!/^[0-5]$/.test(n.trim())) throw new Error("Broj od 0 do 5.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: Math.floor(rnd() * 6) }),
      valid: ({ n }, answer, { id }) => answer === { vrednosti: "8", vec: `${n} true`, box: "24", skup: "true false 8", oznaka: "true 16", greska: "ne prevodi se: E0392" }[id],
    },
    scenes: [values, counting, boxed, byHand, typed, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Nema bajtova, ali ima tip",
      verdict: () => `<p>Vrednost od 0 bajtova postoji samo za prevodioca. Važe sva pravila o tipovima, vlasništvu i nestajanju, a kod koji čuva podatke nema šta da čuva.</p>
        <table><thead><tr><th>tip</th><th>na stack-u</th><th>na heap-u</th><th>čemu služi</th></tr></thead><tbody>
        <tr><td><code>()</code></td><td>0</td><td>ništa</td><td>„gotovo je, i nema šta da se kaže“</td></tr>
        <tr><td><code>struct Marker;</code></td><td>0</td><td>ništa</td><td>ime koje nosi samo metode ili oznaku</td></tr>
        <tr><td><code>PhantomData&lt;T&gt;</code></td><td>0</td><td>ništa</td><td>veza sa tipom koji se ne čuva</td></tr>
        <tr><td><code>Box&lt;()&gt;</code></td><td>8</td><td>ništa</td><td>prazan slučaj opšteg koda</td></tr>
        <tr><td><code>Rc&lt;()&gt;</code></td><td>8</td><td>16, brojači</td><td>samo brojanje vlasnika</td></tr>
        <tr><td><code>Vec&lt;()&gt;</code></td><td>24</td><td>ništa</td><td>brojač, kapacitet <code>usize::MAX</code></td></tr>
        <tr><td><code>HashMap&lt;K, ()&gt;</code></td><td>48</td><td>samo ključevi i kontrolni bajtovi</td><td>skup, isto što i <code>HashSet&lt;K&gt;</code></td></tr></tbody></table>`,
      article: [
        ["Gde već koristiš ovakve vrednosti", `<ul><li><code>Result&lt;(), E&gt;</code>: posao koji ili uspe ili ne uspe, bez rezultata.</li>
          <li><code>try_for_each</code>: obilazi elemente dok je sve <code>Ok(())</code>, i stane na prvoj grešci (test <code>result_without_a_value</code>).</li>
          <li>Closure bez hvatanja u <code>map</code>, <code>filter</code> i <code>sort_by</code>: funkciji se tada ne predaje nijedan bajt.</li></ul>`],
        ["Kad nije pravi izbor", `<ul><li><b>Treba samo broj.</b> <code>usize</code> ima 8 bajtova i jasan je; <code>Vec&lt;()&gt;</code> ima 24 i traži objašnjenje.</li>
          <li><b>Vrsta se saznaje dok program radi</b>, na primer iz fajla. Tip bez bajtova tada ne pomaže, jer se odgovor nigde ne čuva. Treba <code>enum</code>, čija oznaka zauzima mesto; vidi <a href="../enum_size/index.html">Option and enum size</a>.</li>
          <li><b>Ima samo dve vrste brojeva.</b> Dva mala tipa, <code>UserId</code> i <code>OrderId</code>, čitaju se lakše nego <code>Id&lt;T&gt;</code> sa oznakom.</li></ul>`],
        ["Šta je obećano, a šta izmereno", `<p>Dokumentacija obećava da <code>()</code> i strukture bez polja imaju 0 bajtova, da <code>Vec</code> praznih tipova ne traži memoriju, i da mu je kapacitet <code>usize::MAX</code>. Raspored closure-a nije obećan, a isto važi za adresu 1, 48 bajtova mape i veličinu njene tabele. To je izmereno za Rust 1.91.1 na x86-64, i čuvaju ga testovi.</p>`],
        ["Povezane stranice", `<ul><li><a href="../fn_traits/index.html"><b>Fn, FnMut and FnOnce</b></a>: šta zatvorenje hvata, i kad zato nije prazno.</li><li><a href="../struct_layout/index.html"><b>Struct layout and padding</b></a>: poravnanje, koje važi i kad bajtova nema.</li>
          <li><a href="../enum_size/index.html"><b>Option and enum size</b></a>: drugi način da nešto ne zauzme mesto.</li>
          <li><a href="../closures/index.html"><b>Closures</b></a>: closure kao struktura od onoga što uhvati.</li>
          <li><a href="../hash_map_layout/index.html"><b>HashMap in memory</b></a>: cela tabela, sa kontrolnim bajtovima.</li>
          <li><a href="../../rust_patterns/typestate/index.html"><b>Typestate</b></a> i <a href="../../rust_patterns/newtype/index.html"><b>Newtype</b></a>: tipovi koji nose značenje.</li><li><a href="../variance/index.html"><b>PhantomData and variance</b></a>: <code>PhantomData</code> uz sirovi pokazivač: bira pravilo za životni vek.</li><li><a href="../packed_transparent/index.html"><b>repr(packed) and repr(transparent)</b></a>: zašto uz <code>transparent</code> sme još samo polje koje ne zauzima ništa.</li><li><a href="../dynamically_sized/index.html"><b>Dynamically sized types</b></a>: tipovi čija veličina uopšte nije poznata pri prevođenju.</li></ul>`],
        ["Dokumentacija", `<p>Nomicon: <a href="https://doc.rust-lang.org/nomicon/exotic-sizes.html#zero-sized-types-zsts" target="_blank" rel="noopener">Zero Sized Types</a> i <a href="https://doc.rust-lang.org/nomicon/phantom-data.html" target="_blank" rel="noopener">PhantomData</a>. Biblioteka: <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#guarantees" target="_blank" rel="noopener">Vec, Guarantees</a>, <a href="https://doc.rust-lang.org/std/boxed/index.html" target="_blank" rel="noopener">std::boxed</a>, <a href="https://doc.rust-lang.org/std/collections/struct.HashSet.html" target="_blank" rel="noopener">HashSet</a> i <a href="https://doc.rust-lang.org/std/marker/struct.PhantomData.html" target="_blank" rel="noopener">PhantomData</a>. Greška <a href="https://doc.rust-lang.org/error_codes/E0392.html" target="_blank" rel="noopener">E0392</a>.</p>`],
      ],
    },
  });
})();
