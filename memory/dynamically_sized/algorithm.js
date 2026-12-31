// Dynamically sized types: pokazivač od dva dela, red po red. Crteže prave LC.memory i LC.byteRows iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const START = "pub fn run(n: usize) -> usize {", TEXT = "prevodilac";
  const wide = (name, n, to, o = {}) => v(name, `ptr, len ${n}`, { to, ...o }), look = (name, n, to, o) => wide(name, n, to, { borrow: true, ...o });
  const text = (n, o = {}) => ({ id: "txt", static: true, title: "tekst u programu", cells: [...TEXT], cap: 10, on: Object.fromEntries([...TEXT].map((_, i) => [i, i < n ? "seen" : "ghost"])), ...o });
  const row = (name, ...fields) => ({ name, fields }), PTR = { t: "ptr", size: 8 }, len = (n) => ({ t: `len ${n}`, size: 8 }), hot = (f) => ({ ...f, ...ON });
  const st = (stack, heap, hl, say, o = {}) => ({ stack, heap, count: [0, 0], hl: [hl].flat(), say, ...o });
  /** Visina se računa iz kadrova: najviši crtež memorije, mesto za grešku i brojač, pa traka bajtova. */
  const scene = (o) => {
    const all = [3, 9].map((n) => o.frames({ n })), low = Math.max(...all.flat().flatMap((f) => LC.memory({ ...f, error: null, count: null }, 0).filter((m) => m.type === "cell").map((m) => m.y + m.h)));
    const top = low + (o.fails ? 76 : 34), rows = Math.max(...all.map((f) => LC.byteRows.height(f)));
    return { ...o, height: top + rows, draw: (f) => [...LC.memory(f, top), ...(f.bytes ? LC.byteRows(f.bytes, top) : [])] };
  };

  const measured = scene({
    id: "velicina", tab: "1. Veličina iz pokazivača", name: "size_of_val na tri tipa", file: "measured", title: "Isti red, a svaki put druga veličina",
    lead: "Tipovi <code>[u32]</code>, <code>str</code> i <code>dyn Display</code> ne kažu koliko su veliki. Program ih ipak sva tri izmeri, jer ono što nedostaje u tipu stoji u pokazivaču.",
    pro: "Jedan tip pokriva podatke svih dužina", con: "Pokazivač ima 16 bajtova umesto 8",
    article: [
      ["Šta znači „bez poznate veličine“", `<p>Za <code>u64</code> prevodilac zna da je 8 bajtova, ma koja vrednost bila unutra. Za <code>[u32]</code> to ne može da zna: isti tip opisuje i tri broja i tri miliona. Takvi tipovi se zovu <i>dynamically sized types</i>, skraćeno DST. Tri se sreću svuda: <code>[T]</code>, <code>str</code> i <code>dyn Trait</code>.</p>`],
      ["Drugi deo pokazivača", `<p>Pokazivač na običnu vrednost je samo adresa. Pokazivač na DST uz adresu nosi i ono što tipu fali:</p><ul><li>za <code>[T]</code> broj elemenata,</li><li>za <code>str</code> broj bajtova,</li><li>za <code>dyn Trait</code> adresu tabele, u kojoj piše i veličina.</li></ul><p>Zato <code>size_of_val</code> dobija pogled, a ne tip: bez pokazivača nema odakle da pročita. <code>size_of::&lt;str&gt;()</code> se zato i ne prevodi (E0277).</p>`],
      ["Dužina i veličina nisu isto", `<p>Kod teksta jesu, jer je <code>len</code> već u bajtovima. Kod niza brojeva se <code>len</code> množi veličinom jednog elementa, ovde sa 4.</p>`],
      ["Šta je na drugim stranicama", `<p>Isečak teksta je na stranici <a href="../string_slices/index.html">String, &amp;str and bytes</a>, isečak niza na <a href="../array_vec_slice/index.html">Array, Vec and boxed slice</a>, a poziv metode kroz tabelu na <a href="../trait_objects/index.html">Box&lt;dyn Trait&gt;</a>. Ovde je važno ono što im je zajedničko.</p>`],
    ],
    frames({ n }) {
      const large = n > 4, size = large ? 8 : 1, id = large ? "big" : "small", type = large ? "u64" : "u8", a = 4 * n, b = a + n, c = b + size;
      const own = [v("nums", "9 brojeva, 36 B", { size: 36 }), v("small", 5, { size: 8 }), v("big", 500)], part = (o) => look("part", n, "run.nums", o), word = (o) => look("word", n, "txt", o), total = (t, o) => v("total", t, o);
      const any = (o) => v("any", "adresa, metode", { to: `run.${id}`, vt: "vt", size: 16, borrow: true, ...o });
      const table = (o) => ({ id: "vt", static: true, title: `tabela metoda za ${type}`, text: `veličina ${size}, ispis`, ...o }), S = (o, p) => [text(n, o), table(p)];
      return [
        st([run()], S(), START, `Prazan okvir. Tekst i tabela metoda su deo programa, pa postoje i pre prvog reda.`),
        st([run(...own.map((x) => ({ ...x, ...ON })))], S(), ["let nums: [u32; 9]", "let (small, big) = (5_u8, 500_u64);"], `Devet brojeva od po 4 bajta, i još dva različita broja. Svi ovi tipovi imaju poznatu veličinu, pa stoje pravo na stack-u.`),
        st([run(...own, part(ON))], S(), "let part: &[u32] = &nums[..n];", `${code("part")} gleda samo deo niza. Koliko, to u tipu ${code("&[u32]")} ne piše: dužina ${code(n)} je drugi deo pokazivača.`),
        st([run(...own, part(), total(a, ON))], S(), "let mut total = size_of_val(part);", `Veličina se računa iz pokazivača: ${n} · 4 = ${code(a)}. Sami brojevi se ne čitaju.`),
        st([run(...own, part(), total(a), word(ON))], S(), `let word: &str = &"prevodilac"[..n];`, `${code("str")} je isti slučaj. Drugi deo pokazivača je opet ${code(n)}, ali sada znači broj <b>bajtova</b>.`),
        st([run(...own, part(), total(b, ON), word())], S(), "total += size_of_val(word);", `Nema množenja: dužina teksta je već u bajtovima. ${a} + ${n} = ${code(b)}.`),
        st([run(...own, part(), total(b), word(), any(ON))], S({}, ON), "let any: &dyn Display = if n > 4 { &big } else { &small };", `${code("n")} je ${n}, pa ${code("any")} gleda u ${code(id)}. Iz tipa ${code("&dyn Display")} se to više ne vidi. Zato je drugi deo pokazivača adresa tabele za ${code(type)}.`),
        st([run(...own, part(), total(c, ON), word(), any())], S({}, ON), "total += size_of_val(any);", `Poziv izgleda isto kao prethodna dva, a veličina sada dolazi iz tabele: ${code(size)}. Zbir je ${b} + ${size} = ${code(c)}.`),
        st([], S(), START, `Vraća se ${code(c)}. Tri tipa bez poznate veličine, i nijednom nije trebalo da se pogledaju sami podaci.`, { answer: String(c) }),
      ];
    },
  });

  const PRICE = v("price", 500), eye = (o) => v("item", "adresa", { to: "run.price", borrow: true, ...o });
  const relaxed = scene({
    id: "uslov", tab: "2. ?Sized", name: "T: ?Sized", file: "relaxed", title: "Jedna funkcija za obe vrste pokazivača",
    lead: "Generička funkcija podrazumeva da <code>T</code> ima poznatu veličinu. Sa <code>?Sized</code> od toga odustaje, pa prima i <code>str</code>.",
    pro: "Ista funkcija prima u64, str, [T] i dyn Trait", con: "Unutar funkcije T sme da se koristi samo iza pokazivača",
    article: [
      ["Šta zapravo piše u potpisu", `<p><code>fn weigh&lt;T&gt;(item: &amp;T)</code> je skraćeno od <code>fn weigh&lt;T: Sized&gt;(item: &amp;T)</code>. Taj uslov se dodaje sam na svaki generički tip. <code>?Sized</code> ne znači „mora da bude bez veličine“, nego „ne mora da je ima“. Zato i <code>u64</code> prolazi.</p>`],
      ["Šta se time gubi", `<p>Promenljiva tipa <code>T</code>, parametar tipa <code>T</code> i vraćanje <code>T</code> po vrednosti. Za sve to bi okvir funkcije morao da zna koliko mesta da ostavi. Ostaju <code>&amp;T</code>, <code>&amp;mut T</code>, <code>Box&lt;T&gt;</code>, <code>Rc&lt;T&gt;</code> i slični.</p>`],
      ["Dva prevoda, dva okvira", `<p>Za svaki <code>T</code> nastaje posebna funkcija, kao na stranici <a href="../generics/index.html">Generics and monomorphization</a>. U jednoj parametar ima 8 bajtova, u drugoj 16. Obe veličine su poznate dok se program prevodi, i zato je <code>size_of::&lt;&amp;T&gt;()</code> uvek dozvoljeno.</p>`],
      ["Gde ga staviti", `<p>U funkciju ili tip koji <code>T</code> samo gleda ili drži iza pokazivača. Tako su napisani <code>Box&lt;T: ?Sized&gt;</code>, <code>Rc&lt;T: ?Sized&gt;</code> i <code>AsRef&lt;T: ?Sized&gt;</code>. Bez toga <code>Box&lt;str&gt;</code> i <code>AsRef&lt;str&gt;</code> ne bi postojali.</p>`],
      ["Kod traita je obrnuto", `<p>U <code>trait Area { ... }</code> tip <code>Self</code> nema uslov <code>Sized</code>, da bi <code>dyn Area</code> uopšte bio moguć. Zato metoda koja ima telo i prima <code>self</code> po vrednosti mora sama da ga zatraži, sa <code>where Self: Sized</code>.</p>`],
    ],
    frames({ n }) {
      const w = (type, x) => ({ name: `weigh::<${type}>`, vars: [x] }), word = (o) => look("word", n, "txt", o), thin = (o) => v("thin", 16, o), T = [text(n)], P8 = row("item: &u64", PTR), P16 = row("item: &str", PTR, len(n));
      return [
        st([run()], T, START, `Prazan okvir. Ispod slike je traka bajtova: na njoj će biti parametar ${code("item")}, onakav kakav ga dobije svaki poziv.`, { bytes: [] }),
        st([run({ ...PRICE, ...ON })], T, "let price: u64 = 500;", `Običan broj, 8 bajtova.`, { bytes: [] }),
        st([run(PRICE), w("u64", eye(ON))], T, "let thin = weigh(&price);", `${code("T")} je ${code("u64")}. Veličina je poznata iz tipa, pa je za pogled dovoljna adresa.`, { bytes: [row("item: &u64", hot(PTR))] }),
        st([run(PRICE, thin(ON))], T, "size_of::<&T>() + size_of_val(item)", `Pokazivač ima 8 bajtova i broj ima 8 bajtova, zajedno ${code(16)}.`, { bytes: [P8] }),
        st([run(PRICE, thin(), word(ON))], T, `let word: &str = &"prevodilac"[..n];`, `Sada tekst od ${code(n)} bajtova. ${code("word")} već ima dva dela.`, { bytes: [P8] }),
        st([run(PRICE, thin(), word()), w("str", look("item", n, "txt", ON))], T, ["let wide = weigh(word);", "pub fn weigh<T: ?Sized>(item: &T) -> usize {"], `${code("T")} je sada ${code("str")}, a ne ${code("&str")}: jedan ${code("&")} je već u potpisu. Zato ${code("item")} ima 16 bajtova. Bez ${code("?Sized")} ovaj poziv ne bi prošao.`, { bytes: [P8, row("item: &str", hot(PTR), hot(len(n)))] }),
        st([run(PRICE, thin(), word(), v("wide", 16 + n, ON))], T, "size_of::<&T>() + size_of_val(item)", `16 za pokazivač, i ${code(n)} pročitano iz njega: ${code(16 + n)}. Telo funkcije je isto kao malopre.`, { bytes: [P8, P16] }),
        st([], T, "thin + wide", `Zbir je 16 + ${16 + n} = ${code(32 + n)}. Jedan zapis, a dva prevoda: jedan za uzak, drugi za širok pokazivač.`, { bytes: [], answer: String(32 + n) }),
      ];
    },
  });

  // Bajtovi paketa: broj od 4 bajta, podaci, pa popuna do broja deljivog sa 4.
  const one = (o) => ({ t: "1", size: 1, ...o }), ID = { t: "id: 7", size: 4 }, ones = (k, o) => Array.from({ length: k }, () => one(o));
  const packet = scene({
    id: "sopstvena", tab: "3. Sopstvena struktura", name: "[T] kao poslednje polje", file: "packet", title: "Zaglavlje i podaci u jednom bloku",
    lead: "Struktura sme da ima jedno polje bez poznate veličine, i to samo na kraju. Tada je i ona sama takva, pa pokazivač na nju nosi dužinu.",
    pro: "Jedna alokacija za zaglavlje i podatke promenljive dužine", con: "Bezbedan kod je može napraviti samo iz niza čija je dužina poznata pri prevođenju",
    article: [
      ["Čemu to služi", `<p>Sa poljem <code>Vec&lt;u8&gt;</code> ili <code>Box&lt;[u8]&gt;</code> bi podaci bili u drugom bloku, i do njih bi se išlo preko još jedne adrese. Ovde je sve u jednom. Paketi različite dužine ipak imaju isti tip, <code>Box&lt;Packet&lt;[u8]&gt;&gt;</code>, pa mogu u isti <code>Vec</code>.</p>`],
      ["Kako nastaje", `<p>Prvo se napravi običan <code>Packet&lt;[u8; 8]&gt;</code>, tip poznate veličine. Kad se od njega traži <code>Packet&lt;[u8]&gt;</code>, prevodilac dužinu 8 iz tipa prebaci u pokazivač. Ovo pretvaranje se zove <i>unsized coercion</i>. Blok se ne seli i ne prepisuje; to proverava test <code>only_the_pointer_changes</code>.</p>`],
      ["Zašto se retko pravi rukom", `<p>Dužina mora da postoji u tipu bar jednom, dakle da bude poznata dok se program prevodi. Za dužinu pročitanu iz datoteke to ne pomaže. <a href="https://doc.rust-lang.org/nomicon/exotic-sizes.html" target="_blank" rel="noopener">Rustonomicon</a> kaže da je ovo za sada jedini uredno podržan način, a sopstvene tipove ove vrste zove uglavnom nedovršenom mogućnošću jezika. Bez toga ostaje <code>unsafe</code>.</p>`],
      ["Biblioteka to već ima", `<p><code>Rc&lt;str&gt;</code> i <code>Arc&lt;[T]&gt;</code> u istom bloku drže brojače i podatke bilo koje dužine, a prave se od teksta ili niza sa <code>Rc::from</code>. Vidi <a href="../shared_strings/index.html">Rc&lt;str&gt;, Box&lt;str&gt; and String</a>.</p>`],
      ["Popuna važi i ovde", `<p><code>id</code> traži mesto deljivo sa 4, pa je i veličina cele strukture deljiva sa 4. Za tri bajta podataka 4 + 3 = 7 postaje 8. <code>size_of_val</code> to računa iz dužine u pokazivaču. Pravila su na stranici <a href="../struct_layout/index.html">Struct layout and padding</a>.</p>`],
    ],
    frames({ n }) {
      const k = n > 4 ? 8 : 3, size = k + 4 + (k === 3 ? 1 : 0), pad = k === 3 ? [{ pad: 1 }] : [];
      const h = (o = {}) => ({ id: "h", title: `Packet, ${size} bajtova`, cells: ["7", ...Array(k).fill("1")], text: "id, pa podaci odmah iza", ...o }), body = Object.fromEntries(Array.from({ length: k }, (_, i) => [i + 1, "active"]));
      const P = (o) => wide("packet", k, "h", o), value = (o = {}) => row("Packet na heap-u", { ...ID, ...o.id }, ...ones(k, o.body), ...pad), ptr = (o = {}) => row("packet na stack-u", PTR, { ...len(k), ...o });
      const C = { count: [1, 0] };
      return [
        st([run()], [], START, `Prazan okvir. Na traci ispod biće dva reda: sam pokazivač i ono na šta pokazuje.`, { bytes: [] }),
        st([run(v("packet", "adresa", { to: "h", ...ON }))], [h({ on: { 0: "active", ...body } })], [`body: [1; ${k}],`], `${code("n")} je ${n}, pa se bira niz od ${k} bajtova. Zasad je tip ${code(`Packet<[u8; ${k}]>`)}: dužina je u tipu, i pokazivač je samo adresa.`, { ...C, bytes: [row("packet na stack-u", hot(PTR)), value()] }),
        st([run(P(ON))], [h()], "let packet: Box<Packet<[u8]>> = if n > 4 {", `Traži se ${code("Packet<[u8]>")}, tip bez dužine. Ona prelazi u pokazivač: sada ima 16 bajtova. U bloku na heap-u se nije promenilo ništa.`, { ...C, bytes: [ptr(ON), value()] }),
        st([run(P(), v("len", k, ON))], [h()], "let len = packet.body.len();", `Dužina je pročitana sa stack-a. U samom bloku ne piše nigde, za razliku od ${code("id")}, koji je pravo polje.`, { ...C, bytes: [ptr(ON), value({ body: ON })] }),
        st([run(P(), v("len", k), v("bytes", size, ON))], [h({ on: { 0: "active", ...body } })], "let bytes = size_of_val(&*packet);", `${k === 3 ? `4 za ${code("id")} i 3 za podatke su 7, pa još jedan prazan bajt do broja deljivog sa 4: ${code(8)}.` : `4 za ${code("id")} i 8 za podatke: ${code(12)}. To je već deljivo sa 4, pa popune nema.`}`, { ...C, bytes: [ptr(), value({ id: ON, body: ON })] }),
        st([], [h(FREED)], "len + bytes", `Vraća se ${k} + ${size} = ${code(k + size)}. I pri oslobađanju je trebala dužina: dodeljivaču memorije se javlja veličina bloka, a ona je izračunata iz pokazivača.`, { count: [1, 1], bytes: [], answer: String(k + size) }),
      ];
    },
  });

  const ERR4 = "E0277: veličina za str nije poznata pri prevođenju";
  const implied = scene({
    id: "podrazumevano", tab: "4. E0277: bez ?Sized", name: "Uslov koji se ne vidi", file: "implied", fails: "E0277", title: "Funkcija traži više nego što joj treba",
    lead: "Ista funkcija, samo bez <code>?Sized</code>. Telo je ispravno za svaki <code>T</code>, ali poziv sa <code>str</code> ne prolazi zbog uslova koji nigde ne piše.",
    pro: "Greška je na mestu poziva i sama predlaže popravku", con: "Uzrok je u potpisu, a u njemu se uslov ne vidi",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0277]: the size for values of type \`str\` cannot be known at compilation time</code>, pa <code>required by an implicit \`Sized\` bound in \`weigh\`</code>, i predlog: <code>consider relaxing the implicit \`Sized\` restriction</code>. Reč <i>implicit</i> je ključna: uslov postoji iako nije napisan.</p>`],
      ["Kako se popravlja", `<ul><li>Ako je funkcija tvoja i <code>T</code> samo gleda: <code>T: ?Sized</code>, kao u drugom programu.</li><li>Ako radi samo sa nizovima ili tekstom: napiši <code>&amp;[T]</code> ili <code>&amp;str</code>, bez generičkog tipa.</li><li>Ako je funkcija tuđa: predaj joj pogled na pogled, <code>weigh(&amp;word)</code>. Tada je <code>T</code> jednako <code>&amp;str</code>, a to je tip poznate veličine.</li></ul>`],
      ["Popravka koja prođe, a meri pogrešno", `<p>Baš ovde treća popravka nije dobra. <code>weigh(&amp;word)</code> se prevede, ali <code>size_of_val</code> tada izmeri <b>pogled</b>, 16 bajtova, ma koliki tekst bio. Za tekst od pet bajtova dobije se 8 + 16 = 24 umesto 16 + 5 = 21 (test <code>one_more_reference_measures_the_wrong_thing</code>).</p>`],
      ["Isto ime greške, drugi uzrok", `<p>E0277 se dobija i kad se <code>dyn Area</code> preda bez <code>&amp;</code>; to je na stranici <a href="../trait_objects/index.html">Box&lt;dyn Trait&gt;</a>. Tamo zaista nedostaje pokazivač. Ovde je pokazivač na mestu, a višak je uslov.</p>`],
    ],
    frames({ n }) {
      const w = (type, x) => ({ name: `weigh::<${type}>`, vars: x }), word = (o) => look("word", n, "txt", o), thin = (o) => v("thin", 16, o), T = [text(n)], E = { error: ERR4 };
      return [
        st([run()], T, START, `Prazan okvir. Razlika od drugog programa je samo u potpisu: ${code("<T>")} umesto ${code("<T: ?Sized>")}.`),
        st([run({ ...PRICE, ...ON }), w("u64", [eye(ON)])], T, ["let price: u64 = 500;", "let thin = weigh(&price);"], `Za ${code("u64")} je sve u redu. Veličina je poznata, pa je skriveni uslov ${code("T: Sized")} ispunjen.`),
        st([run(PRICE, thin(), word(ON))], T, `let word: &str = &"prevodilac"[..n];`, `I ovaj red je ispravan: ${code("word")} je pogled, a pogled uvek ima poznatu veličinu, 16 bajtova.`),
        st([run(PRICE, thin(), { ...word(), ...BAD })], T, ["let wide = weigh(word);", "pub fn weigh<T>(item: &T) -> usize {"], `Prevodilac traži ${code("T")} tako da ${code("&T")} bude ${code("&str")}. To je ${code("str")}, a on ne ispunjava ${code("Sized")}. Tu staje.`, E),
        st([run(PRICE, thin(), word()), w("str", [look("item", n, "txt", BAD)])], T, "size_of::<&T>() + size_of_val(item)", `Ovo bi bio okvir te funkcije. Stao bi bez teškoća: parametar je pokazivač od 16 bajtova, a sam tekst u okvir i ne ulazi.`, E),
        st([run(PRICE, thin(), word()), w("str", [look("item", n, "txt"), v("T: Sized", "nije ispunjeno", BAD)])], T, "pub fn weigh<T>(item: &T) -> usize {", `Ali prevodilac gleda potpis, a ne da li telu uslov zaista treba. Ko napiše ${code("<T>")}, obećao je poznatu veličinu. Obećanje se povlači sa ${code("?Sized")}.`, { ...E, answer: "ne prevodi se: E0277" }),
      ];
    },
  });

  const ERR5 = "E0277: samo poslednje polje sme da bude bez poznate veličine";
  const notLast = scene({
    id: "nije_poslednje", tab: "5. E0277: nije poslednje", name: "Polje iza [T]", file: "not_last", fails: "E0277", title: "Gde počinje polje iza podataka?",
    lead: "Isti paket, a <code>id</code> stoji iza podataka. Na slici se vidi zašto je to teškoća: njegovo mesto bi zavisilo od dužine.",
    pro: "Mesto svakog polja ostaje broj poznat pri prevođenju", con: "Struktura može da ima samo jedno takvo polje",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0277]: the size for values of type \`T\` cannot be known at compilation time</code>, uz napomenu <code>only the last field of a struct may have a dynamically sized type</code>. Greška je u samoj strukturi, i pre nego što je iko upotrebi.</p>`],
      ["Zašto baš poslednje", `<p>Polje se čita sa mesta „početak plus pomeraj“. Dok je <code>[T]</code> na kraju, pomeraji svih ostalih polja su isti za svaku dužinu. Za polje iza njega pomeraj bi morao da se računa iz pokazivača, pri svakom čitanju.</p>`],
      ["Čemu ovde repr(C)", `<p>Da redosled u memoriji sigurno bude kao u zapisu. Bez toga bi prevodilac za poznate dužine smeo da premesti <code>id</code> na početak. Pravilo o poslednjem polju važi i sa <code>repr(C)</code> i bez njega. Mesta 4 i 8 sa trake proverava test <code>a_field_behind_the_tail_would_move</code>.</p>`],
      ["Kako se popravlja", `<ul><li>Premesti polje: <code>id</code> prvo, <code>body</code> poslednje, kao u trećem programu.</li><li>Ako su takva polja dva, bar jedno mora iza pokazivača: <code>Box&lt;[u8]&gt;</code> ili <code>Vec&lt;u8&gt;</code>. Tada je u strukturi samo pokazivač, a on ima poznatu veličinu.</li><li>Ako dužina ne mora da se menja, izbaci <code>?Sized</code> i ostavi <code>T = [u8; N]</code>.</li></ul>`],
    ],
    frames({ n }) {
      const S = v("short", "3 bajta", { size: 8 }), L = v("long", "8 bajtova", { size: 8 }), RS = (o) => row("body od 3", ...ones(3), { pad: 1 }, { ...ID, ...o }), RL = (o) => row("body od 8", ...ones(8), { ...ID, ...o }), E = { error: ERR5 };
      const k = n > 4 ? 8 : 3, F = (x, o) => ({ name: "id_of", vars: [look("packet", k, `run.${n > 4 ? "long" : "short"}`, o), ...x] });
      return [
        st([run()], [], "pub fn run(n: usize) -> u32 {", `Prazan okvir. Na traci ispod će biti dva paketa različite dužine, sa poljima redom kojim su napisana.`, { bytes: [] }),
        st([run({ ...S, ...ON })], [], "let short = [1_u8; 3];", `Podaci za kraći paket, tri bajta. Traka pokazuje kako bi ceo paket izgledao: ${code("body")} je prvo, zatim jedan prazan bajt, jer ${code("id")} traži mesto deljivo sa 4. ${code("id")} je na mestu <b>4</b>.`, { bytes: [RS(ON)] }),
        st([run(S, { ...L, ...ON })], [], "let long = [1_u8; 8];", `U dužem paketu, sa osam bajtova podataka, ${code("id")} je na mestu <b>8</b>. Dok je dužina u tipu, to nije teškoća: dva tipa, dva poznata mesta.`, { bytes: [RS(), RL(ON)] }),
        st([run(S, L)], [], ["pub struct Packet<T: ?Sized> {", "pub body: T,"], `Ali ${code("?Sized")} traži da struktura važi i za ${code("[u8]")}, bez dužine u tipu. Prevodilac to odbija već ovde, u opisu strukture.`, { ...E, bytes: [RS(BAD), RL(BAD)] }),
        st([run(S, L), F([], BAD)], [], "fn id_of<T: ?Sized>(packet: &Packet<T>) -> u32 {", `Ko bi dobio ovakav pogled, znao bi početak i dužinu ${code(k)}. Mesto za ${code("id")} bi tek morao da izračuna.`, { ...E, bytes: [RS(BAD), RL(BAD)] }),
        st([run(S, L), F([v("mesto za id", "4 ili 8?", BAD)])], [], "packet.id", `Čitanje običnog polja bi zavisilo od podatka koji se zna tek dok program radi. Kad je ${code("[T]")} na kraju, sva ostala polja su na stalnim mestima.`, { ...E, bytes: [n > 4 ? RL(BAD) : RS(BAD)], answer: "ne prevodi se: E0277" }),
      ];
    },
  });

  const right = (n) => ({ velicina: 5 * n + (n > 4 ? 8 : 1), uslov: 32 + n, sopstvena: n > 4 ? 20 : 11 });
  LC.start({
    title: "Dynamically sized types", group: "Smart pointers", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "[T], str i dyn Trait nemaju veličinu poznatu unapred, pa pokazivač na njih ima dva dela. Šta radi ?Sized, i kako izgleda sopstvena struktura koja se završava sa [T].",
    main: { param: "n", number: true, arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "broj n", size: 4 }],
      presets: [{ label: "Pet: duži", values: { n: "5" } }, { label: "Tri: kraći", values: { n: "3" } }, { label: "Devet", values: { n: "9" } }],
      parse({ n }) {
        if (!/^[1-9]$/.test(n.trim())) throw new Error("Broj od 1 do 9.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 9) }),
      valid: ({ n }, answer, { id, fails }) => answer === (fails ? "ne prevodi se: E0277" : String(right(n)[id])),
    },
    scenes: [measured, relaxed, packet, implied, notLast],
    compare: {
      tab: "Pravila", verdictTitle: "Čega nema u tipu, mora da bude u pokazivaču",
      verdict: () => `<table><thead><tr><th>tip</th><th>drugi deo pokazivača</th><th>odakle veličina</th><th>pokazivač</th></tr></thead><tbody>
        <tr><td><code>u64</code>, <code>[u8; 100]</code>, <code>String</code></td><td>nema ga</td><td>iz tipa</td><td>8 bajtova</td></tr>
        <tr><td><code>[T]</code></td><td>broj elemenata</td><td>dužina puta veličina elementa</td><td>16 bajtova</td></tr>
        <tr><td><code>str</code></td><td>broj bajtova</td><td>sama dužina</td><td>16 bajtova</td></tr>
        <tr><td><code>dyn Trait</code></td><td>adresa tabele metoda</td><td>piše u tabeli</td><td>16 bajtova</td></tr>
        <tr><td>struktura koja se završava nekim od ova tri</td><td>isti kao za to poslednje polje</td><td>polja ispred, pa rep, pa popuna</td><td>16 bajtova</td></tr></tbody></table>
        <p>Veličine su za 64-bitni računar, i iste su za <code>&amp;</code>, <code>&amp;mut</code>, <code>Box</code>, <code>Rc</code>, <code>Arc</code> i sirov pokazivač. U sopstvenoj generičkoj funkciji dodaj <code>?Sized</code> kad <code>T</code> samo gledaš. Sopstvenu strukturu ove vrste pravi retko: <code>Box&lt;[T]&gt;</code> kao polje, ili <code>Rc&lt;[T]&gt;</code>, skoro uvek završe posao.</p>`,
      article: [
        ["Gde ovakav tip ne može da stoji", `<table><thead><tr><th>mesto</th><th>ne može</th><th>može</th></tr></thead><tbody>
          <tr><td>lokalna promenljiva</td><td><code>let s: str = *t;</code></td><td><code>let s: &amp;str = t;</code></td></tr>
          <tr><td>parametar i povratna vrednost</td><td><code>fn f(s: str)</code></td><td><code>fn f(s: &amp;str)</code>, <code>fn f() -&gt; Box&lt;str&gt;</code></td></tr>
          <tr><td>element niza ili <code>Vec</code>-a</td><td><code>Vec&lt;str&gt;</code></td><td><code>Vec&lt;&amp;str&gt;</code>, <code>Vec&lt;Box&lt;str&gt;&gt;</code></td></tr>
          <tr><td>polje strukture</td><td>bilo gde osim na kraju</td><td>poslednje polje, ili iza pokazivača</td></tr></tbody></table><p>Razlog je svuda isti: na tom mestu bi moralo unapred da se ostavi mesta, a ne zna se koliko.</p>`],
        ["Zašto &str ne postaje &dyn Display", `<p>Pokazivač ima mesta za samo jedan dodatni deo. <code>&amp;str</code> ga je već potrošio na dužinu, pa adresa tabele nema gde da stane, i <code>let any: &amp;dyn Display = word;</code> daje E0277. Prolazi <code>&amp;word</code>: tada se gleda promenljiva <code>word</code>, a ona ima poznatu veličinu.</p>`],
        ["Gde se sreće, a ne vidi se", `<p><code>Path</code> i <code>OsStr</code> su takođe tipovi bez poznate veličine. Zato se u kodu piše <code>&amp;Path</code> ili <code>Box&lt;Path&gt;</code>, nikad sam <code>Path</code>, i zato <code>&amp;Path</code> ima 16 bajtova. Vlasnik je <code>PathBuf</code>, kao što je <code>String</code> vlasnik za <code>str</code>.</p>`],
        ["Gde širok pokazivač gubi", `<p>Kad ih je mnogo. Milion pokazivača <code>Box&lt;[u8]&gt;</code> ili <code>&amp;str</code> zauzima 16 MB, a milion običnih adresa 8 MB. Ako su svi podaci iste dužine, uzmi <code>[u8; N]</code>: dužina se vraća u tip, i pokazivač je opet uzak. Da li se razlika vidi u brzini, ovde nije mereno.</p>`],
        ["Povezane stranice", `<ul><li><a href="../trait_objects/index.html"><b>Box&lt;dyn Trait&gt;</b></a>: šta sve piše u tabeli, i poziv metode kroz nju.</li><li><a href="../string_slices/index.html"><b>String, &amp;str and bytes</b></a>: isečak teksta i njegova dužina.</li><li><a href="../array_vec_slice/index.html"><b>Array, Vec and boxed slice</b></a>: kad je dužina u tipu, a kad u pokazivaču.</li><li><a href="../shared_strings/index.html"><b>Rc&lt;str&gt;, Box&lt;str&gt; and String</b></a>: brojači i tekst u istom bloku.</li><li><a href="../zero_sized/index.html"><b>Zero-sized types</b></a>: suprotan kraj: veličina je poznata, i iznosi nula.</li><li><a href="../generics/index.html"><b>Generics and monomorphization</b></a>: zašto za svaki <code>T</code> nastaje posebna funkcija.</li><li><a href="../../rust_patterns/flexible_params/index.html"><b>Flexible parameters</b></a>: kako napisati parametar koji prima više vrsta teksta.</li><li><a href="../c_strings/index.html"><b>CString and foreign code</b></a>: <code>CStr</code>, još jedan tip koji postoji samo iza pokazivača.</li><li><a href="../trait_upcasting/index.html"><b>Trait upcasting</b></a>: kad se od pokazivača od dva dela promeni samo drugi deo.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/reference/dynamically-sized-types.html" target="_blank" rel="noopener">Dynamically sized types</a> i <a href="https://doc.rust-lang.org/reference/type-coercions.html#unsized-coercions" target="_blank" rel="noopener">Unsized coercions</a> u Rust Reference, <a href="https://doc.rust-lang.org/std/marker/trait.Sized.html" target="_blank" rel="noopener">Sized</a>, <a href="https://doc.rust-lang.org/std/mem/fn.size_of_val.html" target="_blank" rel="noopener">size_of_val</a> i <a href="https://doc.rust-lang.org/error_codes/E0277.html" target="_blank" rel="noopener">E0277</a>.</p>`],
      ],
    },
  });
})();
