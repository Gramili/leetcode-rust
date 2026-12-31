// Shrinking a Vec: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const START = "pub fn run(n: usize) -> usize {", MAKE = "(1..=n).collect();", CUT = "v.truncate(n / 2);", FIT = "v.shrink_to_fit();";
  const upto = (n) => Array.from({ length: n }, (_, i) => i + 1), half = (n) => Math.floor(n / 2);
  const vec = (len, cap, o) => v("v", `ptr, len ${len}, cap ${cap}`, { to: "h", ...o });
  const block = (cells, cap, o) => ({ id: "h", title: `blok od v, mesta: ${cap}`, cells, cap, ...o });
  /** Mesta kojih posle smanjivanja više nema u bloku. */
  const back = (k) => ({ id: "back", title: `višak, mesta: ${k}`, freed: "vraćen" });
  const resized = (k) => `promena veličine ${k}`;
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const empty = (say) => ({ stack: [run()], heap: [], count: [0, 0], hl: [START], say });

  const truncated = {
    id: "truncate", tab: "1. truncate", name: "truncate", file: "truncated", title: "Tekstova je upola manje, a tabela je ista", ...pic(404),
    lead: "Stigla je velika serija redova, pa je zadržana samo polovina. Koliko je memorije time vraćeno? Niz tekstova ima dve vrste blokova, i sa njima se ne dešava isto.",
    pro: "Skraćivanje ne traži ništa od alokatora za sam niz, pa je ponovno punjenje besplatno", con: "Mesto za izbačene elemente ostaje zauzeto dok god niz živi",
    article: [
      ["Dva odgovora na isto pitanje", `<p><code>truncate</code> pusti svaki izbačeni element. Kad je element <code>String</code>, on na kraju svog života vrati slova. Mesto <b>u nizu</b> gde je taj <code>String</code> stajao nije njegovo, nego niza, i ono ostaje: 24 bajta po elementu. Oba dela proverava test <code>truncate_frees_the_elements_only</code>.</p>`],
      ["Zašto se niz ne smanji sam", `<p>Zato što ne zna šta sledi. Dokumentacija kaže da se <code>Vec</code> nikad ne smanjuje sam, ni kad je sasvim prazan, i obećava da pražnjenje pa punjenje do iste dužine ne ide alokatoru. Petlja koja stalno puni isti niz živi od tog obećanja: <a href="../vec_reuse/index.html">Reusing a Vec</a>.</p>`],
      ["Ko se još tako ponaša", `<p><code>pop</code>, <code>clear</code>, <code>retain</code> i <code>drain</code> takođe ne diraju kapacitet. Kod <code>split_off(k)</code> odsečeni kraj dobije nov blok, a prvi deo zadrži <b>ceo</b> stari. Test: <code>who_keeps_the_room</code>.</p>`],
      ["Kad je ovo stvaran problem", `<p>Kad niz dugo živi, a velik je bio samo jednom: keš, spisak veza, bafer najveće poruke. Ili kad takvih nizova ima mnogo, pa se mali viškovi saberu. To nije curenje, jer vlasnik postoji, ali memorija ne služi ničemu.</p>`],
    ],
    frames({ n }) {
      const k = half(n), all = upto(n), word = (i) => `r${i}`, size = 24 * n;
      const table = (len, o = {}) => ({ id: "h", title: `tabela od v: ${n} · 24 = ${size} B`, cells: all.slice(0, len).map(word), cap: n, to: all.slice(0, len).map((i) => `s${i}`), ...o });
      const words = (free = () => false) => all.map((i) => ({ id: `s${i}`, title: `slova „${word(i)}“`, ...(free(i) ? FREED : {}) })), cut = (i) => i > k;
      return [
        empty(`Redova u seriji: ${code(n)}.`),
        { stack: [run(vec(n, n, ON))], heap: [table(n), ...words()], count: [n + 1, 0], hl: ['format!("r{i}")'], say: `Jedan blok je tabela, sa mestom za ${code(n)} vrednosti tipa ${code("String")}. Uz nju svaki tekst ima i svoj blok sa slovima. Traženja: ${code(n + 1)}.` },
        { stack: [run(vec(k, n, ON))], heap: [table(k), ...words((i) => i === k + 1)], count: [n + 1, 1], hl: [CUT], say: `Dužina pada na ${code(k)}. Izbačeni se zatim puštaju redom: prvi je ${code(word(k + 1))}, i njegova slova su oslobođena.` },
        { stack: [run(vec(k, n))], heap: [table(k), ...words(cut)], count: [n + 1, n - k], hl: [CUT], say: `Pušteni su svi izbačeni. Oslobađanja je onoliko koliko i izbačenih tekstova, ${code(n - k)}. Za tabelu nije zvan niko.` },
        { stack: [run(vec(k, n, ON))], heap: [table(k, { state: "compare" }), ...words(cut)], count: [n + 1, n - k], hl: ["v.capacity() * size_of::<String>()"], say: `Kapacitet je i dalje ${code(n)}. Bajtova u tabeli: ${code(size)}. Za tekstove koji su ostali dovoljno je ${code(24 * k)}.` },
        { stack: [], heap: [table(k, FREED), ...words(() => true)], count: [n + 1, n + 1], answer: String(size), hl: [START], say: `Tabela se oslobađa tek sada, kad nestane ${code("v")}. U programu koji dugo radi taj trenutak možda nikad ne dođe.` },
      ];
    },
  };

  const exact = {
    id: "do_kraja", tab: "2. shrink_to_fit", name: "shrink_to_fit, pa push", file: "exact", title: "Višak je vraćen, a prvi push ga opet traži", ...pic(180),
    lead: "<code>shrink_to_fit</code> skine kapacitet na dužinu. Time je niz postao pun, a pun niz pri sledećem dodavanju raste duplo.",
    pro: "Niz ne drži nijedno mesto viška", con: "Ako niz posle toga raste, isti posao se plaća još jednom, u drugom smeru",
    article: [
      ["Kada je ovo pravi poziv", `<p>Kad je niz <b>gotov</b>: napravljen, očišćen, i od sada se samo čita. Tada neće biti sledećeg <code>push</code>-a. Još jasnije je <code>into_boxed_slice()</code>, koje odbaci višak i vrati tip koji ni ne ume da raste: <a href="../array_vec_slice/index.html#boxed">Box&lt;[T]&gt;</a>.</p>`],
      ["Šta košta", `<p>Jedan zahtev alokatoru, <code>realloc</code>. Dokumentacija dozvoljava i smanjivanje na mestu i preseljenje, a kod preseljenja se prepisuju svi elementi koji su ostali. Na ovom računaru, sa glibc alokatorom, blok je u probi od 100 i od 100.000 brojeva ostao na istoj adresi. Test: <code>what_the_allocator_really_does</code>. Vreme nije mereno.</p>`],
      ["Kapacitet kaže manje nego što misliš", `<p>Alokator daje blokove u koracima, pa mali višak nema kome da se vrati. Ovde je niz od 5 brojeva po 8 bajtova posle <code>truncate(4)</code> i <code>shrink_to_fit()</code> imao kapacitet 4, a alokator je za njega držao isto koliko i ranije, 40 bajtova. Zahtev je poslat, a dobijeno nije ništa (isti test).</p>`],
      ["Vraćeno kome", `<p>Alokatoru, a ne nužno sistemu. On vraćeno mesto može da zadrži i da ga da nekom drugom u istom programu: <a href="../allocator/index.html">What the allocator does</a>. Zato se u spisku procesa potrošnja ne mora odmah videti kao manja.</p>`],
      ["Šta se ne obećava", `<p>Dokumentacija kaže da i posle poziva može da ostane neki višak. U ovom izdanju, 1.91, kapacitet posle njega je tačno jednak dužini, a rast posle toga dupli, najmanje na četiri. Brojeve sa slike čuva test <code>exact_then_push</code>.</p>`],
    ],
    frames({ n }) {
      const k = half(n), left = upto(k), grown = Math.max(4, 2 * k);
      return [
        empty("Isti početak, sada sa brojevima, da elementi nemaju svoje blokove."),
        { stack: [run(vec(n, n, ON))], heap: [block(upto(n), n)], count: [1, 0], hl: [MAKE], say: `${code("collect")} traži tačno ${code(n)} mesta.` },
        { stack: [run(vec(k, n, ON))], heap: [block(left, n)], count: [1, 0], hl: [CUT], say: `Ostaje brojeva: ${code(k)}. Prazna mesta su i dalje naša.` },
        { stack: [run(vec(k, k, ON))], heap: [block(left, k), back(n - k)], count: [1, 0, resized(1)], hl: [FIT], say: `Zahtev alokatoru: skrati blok na ${code(k)}. Vraćeno je mesta: ${code(n - k)}. Kapacitet je sada jednak dužini, dakle niz je <b>pun</b>.` },
        { stack: [run(vec(k + 1, grown, ON))], heap: [block([...left, 90], grown, { on: { [k]: "active" } })], count: [1, 0, resized(2)], hl: ["v.push(90);"], say: `Stiže jedan broj, a mesta nema. Niz se ne širi za jedan, nego na ${code(grown)}. ${grown === n ? "To je tačno onoliko koliko je imao pre smanjivanja." : `Od vraćenih mesta ostalo je vraćeno samo ${code(n - grown)}.`}` },
        { stack: [], heap: [block([...left, 90], grown, FREED)], count: [1, 1, resized(2)], answer: String(grown), hl: ["v.capacity()"], say: `Dva zahteva više, ${grown === n ? "a ušteda je nula" : "za sitnu uštedu"}. Kako rast radi i zašto je dupli, pokazuje stranica Vec growth and reallocation.` },
      ];
    },
  };

  const spare = {
    id: "sa_rezervom", tab: "3. shrink_to", name: "shrink_to", file: "spare", title: "Vrati višak, ali ostavi mesta za ono što dolazi", ...pic(180),
    lead: "<code>shrink_to(k)</code> prima donju granicu: ispod nje kapacitet neće pasti. Isti niz, ista polovina brojeva, i još dva koja tek stižu.",
    pro: "Velik višak ode, a sledeća dodavanja ne idu alokatoru", con: "Broj mesta u rezervi mora da se proceni",
    article: [
      ["Granica, a ne veličina", `<p>Kapacitet posle poziva nije manji ni od dužine niza ni od zadate granice. Iz toga slede dve stvari koje iznenade, a obe su bezopasne:</p><ul>
        <li><code>shrink_to(0)</code> ne briše ništa. Dužina je i dalje donja granica, pa je to isto što i <code>shrink_to_fit()</code>.</li>
        <li><code>shrink_to(50)</code> na nizu kapaciteta 10 ne radi ništa. Za povećanje služi <code>reserve</code>.</li></ul><p>Test: <code>the_limit_is_only_a_lower_bound</code>.</p>`],
      ["Koliko ostaviti", `<p>Onoliko koliko niz obično ima. Ako je uobičajeno do hiljadu elemenata, a jednom je stiglo milion, <code>shrink_to(1000)</code> vraća skoro sve, i sledeći običan krug se ne primeti.</p>`],
      ["Od kog izdanja", `<p><code>Vec::shrink_to</code> postoji od Rusta 1.56. Istu metodu imaju i <code>String</code>, <code>VecDeque</code>, <code>HashMap</code>, <code>HashSet</code> i <code>BinaryHeap</code>.</p>`],
    ],
    frames({ n }) {
      const k = half(n), left = upto(k), cap = k + 2;
      return [
        empty("Isti niz i isto skraćivanje. Menja se samo jedan red."),
        { stack: [run(vec(n, n, ON))], heap: [block(upto(n), n)], count: [1, 0], hl: [MAKE], say: `Brojeva: ${code(n)}, i isto toliko mesta.` },
        { stack: [run(vec(k, n, ON))], heap: [block(left, n)], count: [1, 0], hl: [CUT], say: `Ostaje ih ${code(k)}, a mesta su sva tu.` },
        { stack: [run(vec(k, cap, ON))], heap: [block(left, cap), back(n - cap)], count: [1, 0, resized(1)], hl: ["v.shrink_to(n / 2 + 2);"], say: `Granica je ${code(cap)}. Vraćeno je mesta: ${code(n - cap)}, manje nego sa ${code("shrink_to_fit")}, ali dva prazna ostaju spremna.` },
        { stack: [run(vec(k + 1, cap, ON))], heap: [block([...left, 90], cap, { on: { [k]: "active" } })], count: [1, 0, resized(1)], hl: ["v.push(90);"], say: `Broj se samo upiše. Alokator nije zvan.` },
        { stack: [run(vec(k + 2, cap, ON))], heap: [block([...left, 90, 91], cap, { on: { [k + 1]: "active" } })], count: [1, 0, resized(1)], hl: ["v.push(91);"], say: `I drugi staje. Tek bi treći broj tražio veći blok.` },
        { stack: [], heap: [block([...left, 90, 91], cap, FREED)], count: [1, 1, resized(1)], answer: String(cap), hl: [START], say: `Primljena su dva broja uz jedan zahtev. U prethodnom programu je za jedan broj trebalo dva.` },
      ];
    },
  };

  const every = {
    id: "svaki_krug", tab: "4. U svakom krugu", name: "shrink_to_fit u petlji", file: "every_round", title: "Kapacitet ide gore-dole, a svaki put zove alokator", ...pic(250),
    lead: "Zvuči uredno: posle svakog kruga vrati višak. Ovde se smenjuju velik i mali krug, pa se blok stalno smanjuje i opet širi.",
    pro: "Između krugova se ne drži ništa viška", con: "Zahtev alokatoru u svakom krugu, a ponovna upotreba bloka je izgubljena",
    article: [
      ["Bez tog reda bio bi jedan zahtev", `<p>Prvi krug bi tražio blok, a svi ostali bi stali u njega. Ovako ih je četiri u četiri kruga: test <code>a_request_every_round</code> broji jedno traženje i tri promene veličine.</p>`],
      ["Ni odnos sam ne pomaže", `<p>Prva popravka na pamet je „smanji samo kad je mesta četiri puta više nego elemenata“. Kad se smenjuju 100 i 1, taj uslov važi u svakom drugom krugu, i niz opet ide gore-dole.</p>`],
      ["Pomaže strpljenje", `<p>Smanji tek kad je niz bio premali za svoj blok nekoliko krugova <b>zaredom</b>, i ostavi rezervu:</p>
        <pre><code>small = if len &lt; v.capacity() / 4 { small + 1 } else { 0 };
if small == 8 {
    v.shrink_to(2 * len);
    small = 0;
}</code></pre><p>Test <code>patience_pays</code>: kad se 100 i 1 smenjuju kroz četrdeset krugova, blok se traži jednom i ne menja nijednom. Kad posle jednog velikog kruga sledi četrdeset krugova po 10, kapacitet padne sa 100 na 20, uz jednu promenu. Brojevi 4, 8 i 2 su primer, a ne preporuka.</p>`],
      ["Šta se ovde broji", `<p><code>trips</code> poredi kapacitete, pa vidi samo zahteve koji su nešto promenili. Kad viška nema, <code>shrink_to_fit</code> ni ne zove alokator. Vreme nije mereno.</p>`],
    ],
    frames({ n }) {
      const f = [empty(`Četiri kruga: ${code(n)}, 1, ${code(n)}, 1.`)];
      f.push({ stack: [run(v("v", "len 0, cap 0", ON), v("trips", 0, ON))], heap: [], count: [0, 0], hl: ["let mut trips = 0;"], say: `Niz je napravljen pre petlje, da bi blok mogao da se koristi iz kruga u krug. ${code("trips")} broji zahteve alokatoru.` });
      const C = (t) => [1, 0, ...(t > 1 ? [resized(t - 1)] : [])];
      [n, 1, n, 1].forEach((len, i) => {
        const big = len > 1, state = (cap, t, o) => [run(vec(len, cap, ON), v("trips", t, o), v("len", len))], E = "v.extend(1..=len);";
        if (big) f.push({ stack: state(n, i + 1, ON), heap: [block(upto(n), n, { on: Array(n).fill("active") })], count: C(i + 1), hl: [E], say: i ? `Treći krug. Blok ima jedno mesto, a treba ih ${code(n)}. Traži se ono što je upravo vraćeno.` : `Prvi krug traži blok. Pun je do kraja, pa ${code("shrink_to_fit")} ovde nema šta da vrati i ne zove nikoga.` });
        else {
          f.push({ stack: state(n, i, {}), heap: [block([1], n, { on: { 0: "active" } })], count: C(i), hl: [E], say: i === 1 ? `Drugi krug ima samo jedan broj. Upisan je u stari blok, bez ijednog zahteva. Ovo je ono što se ponovnom upotrebom dobija.` : `Četvrti krug, opet jedan broj u velikom bloku.` });
          f.push({ stack: state(1, i + 1, ON), heap: [block([1], 1), back(n - 1)], count: C(i + 1), hl: [FIT], say: i === 1 ? `A onda se blok skrati na jedno mesto. Dobitak iz prethodnog reda je poništen.` : `I opet se skrati. Zahteva je sada četiri, po jedan za svaki krug.` });
        }
      });
      f.push({ stack: [], heap: [block([1], 1, FREED)], count: [1, 1, resized(3)], answer: "4", hl: [START], say: `Bez ${code("shrink_to_fit")} bi odgovor bio 1. Smanjuj kad se zna da veliki krug neće uskoro doći, a ne iz navike.` });
      return f;
    },
  };

  const ERR = "E0502: v ne može da se smanji dok first gleda u njega";
  const wrong = {
    id: "greska", tab: "5. E0502", name: "Pogled dok se blok smanjuje", file: "view_while_shrinking", fails: "E0502", title: "Nijedan broj se ne menja, a adresa može", ...pic(290),
    lead: "Prvi broj ostaje u nizu i pre i posle smanjivanja. Zašto onda pogled na njega smeta? Zato što <code>shrink_to_fit</code> ne obećava da će blok ostati na istom mestu.",
    pro: "Program ne zavisi od toga šta će alokator odlučiti", con: "Pogled mora da se napravi posle smanjivanja, a ne pre",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0502]: cannot borrow \`v\` as mutable because it is also borrowed as immutable</code>. Obeležena su tri mesta: <code>&amp;v[0]</code>, <code>shrink_to_fit</code> i <code>*first</code>.</p>`],
      ["A na ovom računaru bi radilo", `<p>Test sa glibc alokatorom pokazuje istu adresu pre i posle. Greška u jeziku bez ove provere bi zato mogla da prođe sva ispitivanja, i da se pojavi tek uz drugi alokator ili drugu veličinu. Prevodilac gleda potpis, <code>&amp;mut self</code>, a ne kako se alokator danas ponaša.</p>`],
      ["Kako se popravlja", `<ul><li>Zameni redove: prvo <code>shrink_to_fit</code>, pa <code>&amp;v[0]</code>.</li><li>Prepiši broj: <code>let first = v[0];</code>. Za <code>usize</code> je to samo kopija.</li><li>Pamti mesto u nizu, a ne adresu: indeks 0 važi i posle preseljenja.</li></ul>`],
      ["Šta sme uz pogled", `<p><code>v.len()</code>, <code>v.capacity()</code> i svako čitanje traže samo <code>&amp;v</code>. Sve što može da pomeri blok ili izbaci element traži <code>&amp;mut v</code>, pa i <code>truncate</code> i <code>clear</code>. Isto pravilo pri rastu: <a href="../vec_growth/index.html">Vec growth and reallocation</a>.</p>`],
    ],
    frames({ n }) {
      const k = half(n), left = upto(k), first = (o) => v("first", "adresa", { to: "h", borrow: true, size: 8, ...o }), old = block(left, n, { ...FREED, title: "stari blok", ...BAD }), now = (o) => ({ id: "h2", title: `novi blok, mesta: ${k}`, cells: left, cap: k, ...o }), moved = (o) => v("v", `ptr, len ${k}, cap ${k}`, { to: "h2", ...o });
      return [
        empty("Niz će se skratiti, pa smanjiti, a prvi broj se čita na kraju."),
        { stack: [run(vec(n, n, ON))], heap: [block(upto(n), n)], count: [1, 0], hl: [MAKE], say: `Brojeva: ${code(n)}.` },
        { stack: [run(vec(k, n, ON))], heap: [block(left, n)], count: [1, 0], hl: [CUT], say: `Ostaje ih ${code(k)}.` },
        { stack: [run(vec(k, n), first(ON))], heap: [block(left, n, { on: { 0: "active" } })], count: [1, 0], hl: ["let first = &v[0];"], say: `${code("first")} je adresa prvog broja, pravo na heap.` },
        { stack: [run(vec(k, n, BAD), first())], heap: [block(left, n)], count: [1, 0], error: ERR, hl: [FIT], say: `${code("shrink_to_fit")} traži ${code("&mut v")}, a ${code("first")} se koristi i posle ovog reda. Prevodilac staje ovde.` },
        { stack: [run(moved(ON), first({ borrow: false, bad: true, ...BAD }))], heap: [old, now()], count: [2, 1], error: ERR, hl: [FIT], say: `Da se prevede, alokator bi smeo da izabere preseljenje: manji blok na drugom mestu, a stari vraćen. ${code("v")} zna novu adresu, a ${code("first")} ne.` },
        { stack: [run(moved(), first({ borrow: false, bad: true, ...BAD }))], heap: [old, now({ on: { 0: "found" } })], count: [2, 1], error: ERR, answer: "ne prevodi se: E0502", hl: ["*first"], say: `Broj 1 postoji i dalje, u novom bloku. Čitao bi se stari, koji više nije naš.` },
      ];
    },
  };

  const grownTo = (n) => Math.max(4, 2 * half(n));
  LC.start({
    title: "Shrinking a Vec", group: "Heap", home: "memory/index.html", strict: true,
    summary: "truncate i clear skraćuju niz, a mesto ostaje; kada shrink_to_fit i shrink_to vrede, i kada ih prvi sledeći push poništi.",
    main: { param: "n", number: true, arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "elemenata na početku", size: 4 }],
      presets: [{ label: "Šest: sve se vrati kao pre", values: { n: "6" } }, { label: "Osam", values: { n: "8" } }, { label: "Pet: neparan broj", values: { n: "5" } }],
      parse({ n }) {
        if (!/^\s*[5-8]\s*$/.test(n)) throw new Error("Za prikaz: od 5 do 8 elemenata.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 5 + Math.floor(rnd() * 4) }),
      valid: ({ n }, answer, { id }) => answer === { truncate: String(24 * n), do_kraja: String(grownTo(n)), sa_rezervom: String(half(n) + 2), svaki_krug: "4", greska: "ne prevodi se: E0502" }[id],
    },
    scenes: [truncated, exact, spare, every, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Mesto se vraća samo na izričit zahtev",
      verdict: () => `<p>Primer: niz sa 8 elemenata i 8 mesta, od kojih ostaju 2.</p>
        <table><thead><tr><th>poziv</th><th>dužina</th><th>kapacitet posle</th><th>zahtev alokatoru za sam niz</th></tr></thead><tbody>
        <tr><td><code>v.truncate(2)</code></td><td>2</td><td>8</td><td>nijedan</td></tr>
        <tr><td><code>v.drain(2..)</code></td><td>2</td><td>8</td><td>nijedan</td></tr>
        <tr><td><code>v.split_off(2)</code></td><td>2</td><td>8</td><td>nov blok, za odsečenih 6</td></tr>
        <tr><td><code>v.truncate(2); v.shrink_to(4)</code></td><td>2</td><td>4</td><td>promena veličine</td></tr>
        <tr><td><code>v.truncate(2); v.shrink_to_fit()</code></td><td>2</td><td>2</td><td>promena veličine</td></tr></tbody></table>
        <ul><li><b>Niz se i dalje puni:</b> ne diraj ga. Prazno mesto je ono što te čuva od novih zahteva.</li>
        <li><b>Niz je gotov i dugo živi:</b> <code>shrink_to_fit</code> ili <code>into_boxed_slice</code>, jednom, na kraju.</li>
        <li><b>Jednom je bio ogroman, a radi dalje:</b> <code>shrink_to</code> na uobičajenu veličinu, i to ne u svakom krugu.</li></ul>
        <p>Kapaciteti važe za Rust 1.91 i imaju testove. Vreme nije mereno; broje se zahtevi.</p>`,
      article: [
        ["Kada smanjivanje nije vredno reda koda", `<p>Kad niz nestaje na kraju funkcije, i kad je višak nekoliko desetina bajtova: takav alokator ume i da ne vrati. Prvo pogledaj koliko takvih nizova ima i koliko dugo žive, pa tek onda dodaj poziv.</p>`],
        ["Kopija umesto smanjivanja", `<p><code>v.clone()</code> i <code>v.to_vec()</code> daju niz bez viška, ali dok kopija nastaje postoje oba bloka. Kad je original ogroman, a ostalo je malo, to je mala cena; kad je ostalo skoro sve, zauzeće se nakratko skoro udvostruči. Kapacitete proverava test <code>a_tight_copy</code>.</p>`],
        ["Višak koji nije došao od tebe", `<p>Prazno mesto ne mora da potiče od <code>truncate</code>. Niz koji je rastao kroz <code>push</code> obično ga ima, a <code>collect</code> ume da ga nasledi od niza iz koga je nastao. To drugo je cela tema stranice <a href="../collect_in_place/index.html">Collect in place</a>.</p>`],
        ["Povezane stranice", `<ul><li><a href="../vec_reuse/index.html"><b>Reusing a Vec</b></a>: suprotan cilj, blok se namerno zadržava.</li>
          <li><a href="../vec_growth/index.html"><b>Vec growth and reallocation</b></a>: odakle višak dolazi.</li>
          <li><a href="../collect_in_place/index.html"><b>Collect in place</b></a>: rezultat koji zadrži ceo stari blok.</li>
          <li><a href="../vec_of_strings/index.html"><b>Vec of Strings</b></a>: tabela i slova kao dva nivoa.</li>
          <li><a href="../allocator/index.html"><b>What the allocator does</b></a>: šta se desi sa vraćenim mestom.</li>
          <li><a href="../../rust_patterns/buffer_reuse/index.html"><b>Reuse the read buffer</b></a>: <code>shrink_to</code> posle jednog predugačkog reda.</li>
          <li><a href="../../rust_patterns/retain_drain/index.html"><b>Retain and drain instead of removing in a loop</b></a>: kako se elementi izbacuju.</li>
          <li><a href="../../concepts/truncate.html"><b>truncate</b></a>: kao pojam.</li><li><a href="../peak_memory/index.html"><b>Peak memory</b></a>: skraćivanje posle punjenja ne smanjuje ono što je već bilo najviše.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#method.truncate" target="_blank" rel="noopener">truncate</a>, <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#method.shrink_to_fit" target="_blank" rel="noopener">shrink_to_fit</a>, <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#method.shrink_to" target="_blank" rel="noopener">shrink_to</a>, <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#guarantees" target="_blank" rel="noopener">Guarantees</a> i <a href="https://doc.rust-lang.org/error_codes/E0502.html" target="_blank" rel="noopener">E0502</a>.</p>`],
      ],
    },
  });
})();
