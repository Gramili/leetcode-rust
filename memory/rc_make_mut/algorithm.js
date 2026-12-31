// Rc::make_mut and copy on write: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FOUND = { state: "found" }, FREED = { freed: true }, FIRST = { on: { 0: "active" } };
  const mem = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const START = "pub fn run(nums: &[i32]) -> String {", NEW = "let mut a = Rc::new(nums.to_vec());", SECOND = "let b = Rc::clone(&a);";
  const list = (a) => `[${a.join(", ")}]`, up = (a) => [a[0] + 1, ...a.slice(1)], every = (a, state) => Object.fromEntries(a.map((_, i) => [i, state]));
  const rc = (name, to, o) => v(name, "adresa", { to, ...o }), look = (name, to, o) => rc(name, to, { borrow: true, ...o }), gone = (name) => v(name, "", { moved: "pušteno" });
  // Rc<Vec<i32>> su dva bloka: brojači zajedno sa Vec-om, i niz brojeva.
  const box = (id, to, strong, weak, n, o = {}) => ({ id, title: "brojači i Vec", text: `jakih ${strong}, slabih ${weak}; ptr, len ${n}`, to, ...o });
  const items = (id, a, o = {}) => ({ id, title: "brojevi", cells: a.map(String), ...o });
  const pair = (strong, a, o, p) => [box("r", "n", strong, 0, a.length, o), items("n", a, p)];
  const begin = (say, o = {}) => ({ stack: [run()], heap: [], count: [0, 0], hl: [START], say, ...o });
  const page = (path, t) => `<a href="../${path}/index.html">${t}</a>`;

  const one = {
    id: "jedan", tab: "1. Jedan vlasnik", name: "Brojač je 1", file: "one_owner", title: "Bez drugog vlasnika menja se na mestu", ...mem(260),
    lead: "<code>Rc</code> daje samo čitanje, jer ne zna ko još gleda istu vrednost. Ali broj vlasnika piše u samom bloku. Ako je 1, izmenu nema ko da primeti.",
    pro: "Nema kopije ni traženja memorije", con: "Vidi se tek dok program radi: isti red koda nekad i kopira",
    article: [
      ["Šta make_mut proveri", `<p>Oba brojača. Ako je jak 1, a slabih veza nema, vraća <code>&amp;mut</code> na vrednost koja već postoji. Test <code>copies_only_when_shared</code> broji traženja memorije: u ovom slučaju nijedno.</p>`],
      ["Zašto je ovo bezbedno", `<p>Do bloka se dolazi samo preko nekog <code>Rc</code>-a. Ako je on jedini, i ako je pozajmljen isključivo, niko drugi ne može da pročita vrednost usred izmene. Zato <code>make_mut</code> traži <code>&amp;mut a</code>, a ne <code>&amp;a</code>.</p>`],
      ["Gde se piše Rc::", `<p><code>Rc::make_mut(&amp;mut a)</code>, a ne <code>a.make_mut()</code>. Funkcije samog <code>Rc</code>-a se zovu preko imena tipa, da se ne bi pomešale sa metodama vrednosti koja je u njemu.</p>`],
    ],
    frames({ nums: a }) {
      const b = up(a), before = (o) => look("before", "r", o), edit = (o) => look("edit", "r", o);
      return [
        begin("Prazan okvir."),
        { stack: [run(rc("a", "r", ON))], heap: pair(1, a), count: [2, 0], hl: [NEW], say: `Dva bloka: u jednom su brojači i sam ${code("Vec")}, a u drugom brojevi. Vlasnik je jedan.` },
        { stack: [run(rc("a", "r"), before(ON))], heap: pair(1, a), count: [2, 0], hl: ["let before = Rc::as_ptr(&a);"], say: `Pamti se adresa, da se na kraju vidi da li se nešto selilo. ${code("before")} nije vlasnik, pa brojač ostaje 1.` },
        { stack: [run(rc("a", "r"), before(), edit(ON))], heap: pair(1, a, ON), count: [2, 0], hl: ["let edit: &mut Vec<i32> = Rc::make_mut(&mut a);"], say: `${code("make_mut")} čita brojače. Jakih je 1, slabih 0, pa samo vrati pristup postojećem ${code("Vec")}-u.` },
        { stack: [run(rc("a", "r"), before(), edit())], heap: pair(1, b, {}, FIRST), count: [2, 0], hl: ["edit[0] += 1;"], say: `Prvi broj postaje ${code(b[0])}, u istom bloku.` },
        { stack: [run(rc("a", "r"), before(), v("same", "true", { size: 1, ...FOUND }))], heap: pair(1, b), count: [2, 0], hl: ["let same = Rc::as_ptr(&a) == before;"], say: `Adresa je ista, a broj traženja je i dalje 2, oba od pravljenja.` },
        { stack: [], heap: [box("r", "n", 0, 0, a.length, FREED), items("n", b, FREED)], count: [2, 2], answer: `${list(b)} true`, hl: ['format!("{a:?} {same}")'], say: `Za jednog vlasnika je ${code("Rc")} pri izmeni skoro isto što i običan ${code("Vec")}: dodaju se provera brojača i jedan skok više.` },
      ];
    },
  };

  const EDIT = "Rc::make_mut(&mut a)[0] += 1;";
  const two = {
    id: "dva", tab: "2. Dva vlasnika", name: "Brojač je 2", file: "two_owners", title: "Prvo kopija, pa izmena", ...mem(320),
    lead: "Isti poziv, ali sada i <code>b</code> gleda iste brojeve. Izmena mora da se vidi u <code>a</code>, a u <code>b</code> ne sme.",
    pro: "b ostaje kakav je bio, a kopija se plaća samo jednom", con: "Kopira se cela vrednost, i kad se menja samo jedan broj",
    article: [
      ["Dva nova bloka, a ne jedan", `<p>Kopira se ono što je u <code>Rc</code>-u, njegovim sopstvenim <code>clone</code>-om. Za <code>Vec</code> to znači nov niz brojeva, i uz njega nov blok sa brojačima. Na tri broja je to 40 + 12 bajtova, što proverava test <code>copies_only_when_shared</code>. Kad je vrednost tekst <code>Rc&lt;str&gt;</code>, dovoljan je jedan blok; taj program je na stranici <a href="../shared_strings/index.html#make_mut">Rc&lt;str&gt;, Box&lt;str&gt; and String</a>.</p>`],
      ["Zašto se tip mora kopirati", `<p>Da li će kopija zatrebati, zna se tek dok program radi, pa mogućnost mora da postoji unapred. Za tip bez <code>Clone</code> poziv se ne prevodi: E0277, <code>the trait \`Clone\` is not implemented for \`Log\`</code>.</p>`],
      ["Zaboravljen vlasnik", `<p>Dovoljno je da se negde čuva još jedan <code>Rc</code>. Ako se u svakom krugu petlje sačuva snimak, svaki krug ponovo kopira: za deset izmena 20 blokova, umesto 2 kad je snimak samo jedan, i nijednog kad ga nema. To broji test <code>a_kept_snapshot_costs_a_copy_every_round</code>. Rezultat je u sva tri slučaja ispravan, pa se greška ne vidi.</p>`],
      ["Kad b treba da vidi izmenu", `<p>Tada ovo nije pravi alat. <code>Rc&lt;RefCell&lt;T&gt;&gt;</code> menja zajedničku vrednost za sve vlasnike; vidi ${page("refcell_runtime", "RefCell at runtime")}.</p>`],
    ],
    frames({ nums: a }) {
      const n = a.length, b = up(a), c = [...b].reverse(), copy = (x, o, p) => [box("q", "m", 1, 0, n, o), items("m", x, p)];
      return [
        begin("Prazan okvir."),
        { stack: [run(rc("a", "r", ON))], heap: pair(1, a), count: [2, 0], hl: [NEW], say: `Isti početak: jedan vlasnik, dva bloka.` },
        { stack: [run(rc("a", "r"), rc("b", "r", ON))], heap: pair(2, a, ON), count: [2, 0], hl: [SECOND], say: `${code("b")} je drugi vlasnik. Prepisana je samo adresa, a brojač je 2.` },
        { stack: [run(rc("a", "q", ON), rc("b", "r"))], heap: [...pair(1, a), ...copy(a, ON, { on: every(a, "active") })], count: [4, 0], hl: [EDIT], say: `Brojač je 2, pa ${code("make_mut")} prvo kopira vrednost. ${code("a")} prelazi na kopiju, a kod starog bloka brojač pada na 1. Izmena još nije upisana.` },
        { stack: [run(rc("a", "q"), rc("b", "r"))], heap: [...pair(1, a), ...copy(b, {}, FIRST)], count: [4, 0], hl: [EDIT], say: `Tek sada se menja prvi broj, i to u kopiji. ${code("b")} i dalje vidi ${code(a[0])}.` },
        { stack: [run(rc("a", "q"), rc("b", "r"))], heap: [...pair(1, a), ...copy(c, ON, { on: every(c, "active") })], count: [4, 0], hl: ["Rc::make_mut(&mut a).reverse();"], say: `Druga izmena zatiče brojač 1, pa se brojevi obrću na mestu. Deljenje je prekinuto prvom izmenom, i zato je kopija bila samo jedna.` },
        { stack: [], heap: [box("r", "n", 0, 0, n, FREED), items("n", a, FREED), box("q", "m", 0, 0, n, FREED), items("m", c, FREED)], count: [4, 4], answer: `${list(c)} ${list(a)}`, hl: ['format!("{a:?} {b:?}")'], say: `Dve nezavisne vrednosti, svaka sa svojim vlasnikom, i četiri oslobađanja.` },
      ];
    },
  };

  const getMut = {
    id: "get_mut", tab: "3. get_mut", name: "Izmena ili odbijanje", file: "get_mut", title: "Isto pitanje, ali bez kopije", ...mem(260),
    lead: "Kopija velike vrednosti nekad nije prihvatljiva. <code>Rc::get_mut</code> gleda iste brojače, a kad ima još nekoga, vrati <code>None</code> i ne uradi ništa.",
    pro: "Nikad ne kopira, i radi i za tip bez Clone", con: "Slučaj None mora da se obradi, inače se izmena tiho preskoči",
    article: [
      ["Kada je bolji od make_mut", `<ul><li>Kopija bi bila skupa, pa se radije sačeka ili odustane.</li><li>Tip nema <code>Clone</code>. Primer je u <code>lib.rs</code>.</li><li>Drugi vlasnik na tom mestu znači grešku u programu. <code>expect</code> je tada jasniji od neprimetne kopije.</li></ul>`],
      ["I slaba veza je dovoljna za None", `<p><code>Weak</code> može svakog časa da postane vlasnik preko <code>upgrade</code>. Zato <code>get_mut</code> odbija i kad je jakih 1, a slabih bar 1. Oba slučaja su u testu <code>get_mut_never_copies</code>.</p>`],
      ["Zamka", `<p><code>if let Some(edit) = Rc::get_mut(&amp;mut a)</code> bez <code>else</code> grane ne prijavljuje ništa kad izmena ne prođe. Ovaj program zato prvi odgovor pamti u <code>refused</code>.</p>`],
    ],
    frames({ nums: a }) {
      const b = up(a), refused = (o) => v("refused", "true", { size: 1, ...o }), SOME = "if let Some(edit) = Rc::get_mut(&mut a) {";
      return [
        begin("Prazan okvir."),
        { stack: [run(rc("a", "r", ON), rc("b", "r", ON))], heap: pair(2, a), count: [2, 0], hl: [NEW, SECOND], say: `Dva vlasnika iste vrednosti, kao u prethodnom programu.` },
        { stack: [run(rc("a", "r"), rc("b", "r"), refused(BAD))], heap: pair(2, a, BAD), count: [2, 0], hl: ["let refused = Rc::get_mut(&mut a).is_none();"], say: `Brojač je 2, pa je odgovor ${code("None")}. Ništa nije kopirano i ništa nije promenjeno; odluka je na onome ko zove.` },
        { stack: [run(rc("a", "r"), gone("b"), refused())], heap: pair(1, a, ON), count: [2, 0], hl: ["drop(b);"], say: `Drugi vlasnik odlazi. Brojač pada na 1, a brojevi ostaju.` },
        { stack: [run(rc("a", "r"), gone("b"), refused(), look("edit", "r", ON))], heap: pair(1, a), count: [2, 0], hl: [SOME], say: `Isti poziv sada vraća ${code("Some")}, sa pristupom za izmenu.` },
        { stack: [run(rc("a", "r"), gone("b"), refused(), look("edit", "r"))], heap: pair(1, b, {}, FIRST), count: [2, 0], hl: ["edit[0] += 1;"], say: `Menja se na mestu, kao kod jednog vlasnika.` },
        { stack: [], heap: [box("r", "n", 0, 0, a.length, FREED), items("n", b, FREED)], count: [2, 2], answer: `${list(b)} true`, hl: ['format!("{a:?} {refused}")'], say: `Ceo program je prošao sa dva bloka. Cena je što je izmena morala da sačeka da ${code("b")} ode.` },
      ];
    },
  };

  const weak = {
    id: "slaba", tab: "4. Samo Weak", name: "Jedan vlasnik i slaba veza", file: "only_weak", title: "Vrednost se preseli, a slaba veza ostane bez nje", ...mem(290),
    lead: "Vlasnik je jedan, ali vrednost poznaje i jedan <code>Weak</code>, na primer iz keša. Kopija nije potrebna. Ipak, na mestu se menjati ne može: <code>w</code> bi kasnije dobio izmenjenu vrednost.",
    pro: "Brojevi se ne kopiraju, seli se samo Vec", con: "Slaba veza posle izmene nalazi None, bez ikakve poruke",
    article: [
      ["Šta se seli", `<p>Traži se jedan nov blok, za brojače i <code>Vec</code>, 40 bajtova. <code>Vec</code> se u njega <b>premešta</b>, pa njegov pokazivač i dalje vodi do istih brojeva. Test <code>weak_links_are_left_behind</code> proverava i veličinu i obe adrese. Dokumentacija to i obećava: vrednost se tada ne klonira, a slabe veze se odvajaju.</p>`],
      ["Šta ostaje na starom mestu", `<p>Samo brojači, dok postoji <code>w</code>. Isto bi bilo i da je <code>a</code> nestao; vidi scenu <a href="../rc_counts/index.html#slaba">Weak</a> na stranici o brojačima.</p>`],
      ["Kad ima i drugog vlasnika", `<p>Tada se pravi prava kopija, kao u drugom programu, a slaba veza ostaje uz stari blok i drugog vlasnika. To je test <code>weak_stays_with_the_other_owner</code>.</p>`],
      ["Gde ovo iznenadi", `<p>Keš sa <code>Weak</code> vezama, ili dete koje slabo pamti roditelja. Posle <code>make_mut</code> nad roditeljem, <code>upgrade</code> u detetu vraća <code>None</code>, iako roditelj postoji. U takvom stablu izmenu drži u <code>RefCell</code>-u.</p>`],
    ],
    frames({ nums: a }) {
      const n = a.length, b = up(a), w = (o) => look("w", "r", o), before = look("before", "n"), left = (o) => ({ id: "r", title: "stari blok, samo brojači", text: "jakih 0, slabih 1", state: "ghost", ...o }), moved = (o) => box("q", "n", 1, 0, n, o), same = v("same_items", "true", { size: 1 });
      return [
        begin("Prazan okvir."),
        { stack: [run(rc("a", "r", ON))], heap: pair(1, a), count: [2, 0], hl: [NEW], say: `Jedan vlasnik.` },
        { stack: [run(rc("a", "r"), w(ON))], heap: [box("r", "n", 1, 1, n, ON), items("n", a)], count: [2, 0], hl: ["let w = Rc::downgrade(&a);"], say: `Slaba veza: raste drugi brojač. ${code("w")} nije vlasnik, ali preko ${code("upgrade")} može da postane.` },
        { stack: [run(rc("a", "r"), w(), { ...before, ...ON })], heap: [box("r", "n", 1, 1, n), items("n", a)], count: [2, 0], hl: ["let before = a.as_ptr();"], say: `Ovog puta se pamti adresa samih brojeva, a ne bloka sa brojačima.` },
        { stack: [run(rc("a", "q", ON), w(), before)], heap: [left(), items("n", a), moved(ON)], count: [3, 0], hl: [EDIT], say: `Traži se jedan nov blok, i ${code("Vec")} se premešta u njega. Brojevi ostaju gde jesu. U starom bloku su samo brojači, zbog ${code("w")}.` },
        { stack: [run(rc("a", "q"), w(), before)], heap: [left(), items("n", b, FIRST), moved()], count: [3, 0], hl: [EDIT], say: `Sada je ${code("a")} sigurno jedini, i prvi broj se menja na svom mestu.` },
        { stack: [run(rc("a", "q"), w(), before, { ...same, ...FOUND })], heap: [left(), items("n", b), moved()], count: [3, 0], hl: ["let same_items = a.as_ptr() == before;"], say: `Adresa brojeva je ista. Preseljena su samo tri broja od kojih se sastoji ${code("Vec")}.` },
        { stack: [run(rc("a", "q"), w(), before, same, v("lost", "true", { size: 1, ...BAD }))], heap: [left(BAD), items("n", b), moved()], count: [3, 0], hl: ["let lost = w.upgrade().is_none();"], say: `${code("w")} i dalje gleda u stari blok, vidi da jakih nema, i vraća ${code("None")}. Vrednost postoji, ali do nje više ne zna put.` },
        { stack: [], heap: [{ ...left(), title: "stari blok", ...FREED, state: undefined }, items("n", b, FREED), moved(FREED)], count: [3, 3], answer: "true true", hl: ['format!("{same_items} {lost}")'], say: `Stari blok se vraća tek kad nestane i ${code("w")}.` },
      ];
    },
  };

  const level = {
    id: "nivo", tab: "5. Samo jedan nivo", name: "Tabela sa deljenim redovima", file: "one_level", title: "Kopira se put do izmene, a ostalo se deli", ...mem(400),
    lead: "Tabela ima dva reda, i svaki je iza svog <code>Rc</code>-a. Čuva se stara verzija, a u novoj se menja jedan broj. Koliko od tabele mora da se kopira?",
    pro: "Red koji se ne menja ostaje jedan, zajednički za obe verzije", con: "Svaki red ima svoje brojače, a do broja su dva skoka",
    article: [
      ["Zašto kopija nije duboka", `<p><code>make_mut</code> zove <code>clone</code> onoga što je u <code>Rc</code>-u. Ovde je to niz od dva <code>Rc</code>-a, a kopija <code>Rc</code>-a je prepisan pokazivač i uvećan brojač. Da su redovi obični <code>Vec</code>-ovi, prva izmena bi kopirala oba. Test <code>only_the_path_is_copied</code> broji: sa <code>Rc</code> redovima 2 nova bloka, a sa <code>Vec</code> redovima 3, i u njima ceo sadržaj.</p>`],
      ["Zašto treba drugi make_mut", `<p>Nova tabela na početku pokazuje na iste redove kao stara. Red je dakle i dalje deljen, pa mora da se pita i njegov brojač. Po jedan poziv ide na svaki nivo do mesta izmene.</p>`],
      ["Čemu ovo služi", `<p>Poništavanje izmena, snimci stanja, više verzija istih podataka. Isto radi i na dubljem stablu, gde se kopira samo put od korena: ${page("../data_structures/hamt", "Hash array mapped trie")} i ${page("../data_structures/persistent_vector", "Persistent vector")}.</p>`],
      ["Kada se ne isplati", `<p>Za malu vrednost. Dva kratka reda staju u jedan blok, i cela kopija je tada prostija od brojača na svakom redu.</p>`],
    ],
    frames({ nums: a }) {
      const b = up(a), row = (id, title, strong, x, o) => items(id, x, { title: `${title}: jakih ${strong}, slabih 0`, ...o }), table = (id, title, to, o) => ({ id, title, text: `jakih ${o?.strong ?? 1}, slabih 0; dva pokazivača`, to, ...o });
      const r0 = (k, o) => row("r0", "red 0", k, a, o), r1 = (k, o) => row("r1", "red 1", k, [7, 8], o), n0 = (o) => row("n0", "nov red 0", 1, b, o), moved = v("row", "", { moved: true }), rows = (o) => look("rows", "t2", o), LEVEL = "Rc::make_mut(&mut rows[0])[0] += 1;";
      const t1 = (o) => table("t1", "tabela", ["r0", "r1"], o), t2 = (to, o) => table("t2", "nova tabela", to, o);
      return [
        begin("Prazan okvir."),
        { stack: [run(v("row", `ptr, len ${a.length}`, { to: "r0", ...ON }))], heap: [r0(1)], count: [1, 0], hl: ["let row: Rc<[i32]> = Rc::from(nums);"], say: `Prvi red. Kod ${code("Rc<[i32]>")} su brojevi u istom bloku sa brojačima, pa je po redu jedan blok.` },
        { stack: [run(moved, rc("a", "t1", ON))], heap: [t1(), r0(1), r1(1)], count: [3, 0], hl: ["let mut a = Rc::new([row, Rc::from([7, 8])]);"], say: `Tabela je niz od dva ${code("Rc")}-a, i sama je iza ${code("Rc")}-a. ${code("row")} je premešten u nju.` },
        { stack: [run(moved, rc("a", "t1"), rc("old", "t1", ON))], heap: [t1({ strong: 2, ...ON }), r0(1), r1(1)], count: [3, 0], hl: ["let old = Rc::clone(&a);"], say: `Snimak stare verzije je jedna adresa. Raste samo brojač tabele; redovi i dalje imaju po jednog vlasnika, tabelu.` },
        { stack: [run(moved, rc("a", "t2", ON), rc("old", "t1"), rows(ON))], heap: [t1(), r0(2, BAD), r1(2, BAD), t2(["r0", "r1"], ON)], count: [4, 0], hl: ["let rows = Rc::make_mut(&mut a);"], say: `Tabela je imala dva vlasnika, pa se kopira. U njoj su samo dva pokazivača, a svaki prepisan pokazivač je nov vlasnik: brojači oba reda su sada 2.` },
        { stack: [run(moved, rc("a", "t2"), rc("old", "t1"), rows())], heap: [t1(), r0(1), r1(2), t2(["n0", "r1"]), n0(FIRST)], count: [5, 0], hl: [LEVEL], say: `Isto pitanje za red 0: brojač je 2, pa se i on kopira, i menja se kopija. Red 1 niko nije dirao.` },
        { stack: [run(moved, rc("a", "t2"), rc("old", "t1"), v("shared", "true", { size: 1, ...FOUND }))], heap: [t1(), r0(1), r1(2, { state: "found" }), t2(["n0", "r1"]), n0()], count: [5, 0], hl: ["let shared = Rc::ptr_eq(&a[1], &old[1]);"], say: `Red 1 je u obe verzije <b>isti blok</b>. ${code("ptr_eq")} poredi adrese, a ne brojeve.` },
        { stack: [], heap: [t1(FREED), r0(0, FREED), r1(0, FREED), t2(["n0", "r1"], FREED), n0({ ...FREED, title: "nov red 0: jakih 0, slabih 0" })], count: [5, 5], answer: `${b[0]} ${a[0]} true`, hl: ['format!("{} {} {shared}", a[0][0], old[0][0])'], say: `Nova verzija i stara se razlikuju u jednom broju. Zajednički red se oslobađa kad nestanu obe.` },
      ];
    },
  };

  const ERR = "E0502: a je pozajmljen za izmenu, pa novi vlasnik ne može";
  const wrong = {
    id: "greska", tab: "6. E0502", name: "Nov vlasnik usred izmene", file: "new_owner", fails: "E0502", title: "Brojač proveren jednom mora da važi do kraja izmene", ...mem(290),
    lead: "<code>make_mut</code> pogleda brojač samo jednom, pre nego što vrati pristup. Šta ako novi vlasnik nastane posle te provere, a pre upisa?",
    pro: "Provera ne može da zastari, a dodatnog brojanja nema", con: "Novi vlasnik mora da sačeka da se izmena završi",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0502]: cannot borrow \`a\` as immutable because it is also borrowed as mutable</code>. Pokazuje i mesto gde je izmena počela, i red u kome se <code>edit</code> koristi kasnije.</p>`],
      ["Kako pomaže &mut a", `<p>Pristup koji <code>make_mut</code> vrati pozajmljuje i sam <code>a</code>. Dok on traje, <code>a</code> ne može ni da se pročita, pa ni klonira. A ko nema ni jaku ni slabu vezu, ne može da dođe do bloka. Zato je dovoljno da se brojač pročita jednom.</p>`],
      ["Kako se popravlja", `<p>Prvo se izmena završi, pa se pravi vlasnik: <code>edit[0] += 1;</code> ide iznad <code>Rc::clone(&amp;a)</code>. Oba tada vide novu vrednost, što je i smisao deljenja. Ako <code>b</code> treba da zadrži staru, <code>clone</code> ide pre <code>make_mut</code>, kao u drugom programu.</p>`],
    ],
    frames({ nums: a }) {
      const b = up(a), NEXT = "let edit = Rc::make_mut(&mut a);", edit = (o) => look("edit", "r", o);
      return [
        begin("Prazan okvir."),
        { stack: [run(rc("a", "r", ON))], heap: pair(1, a), count: [2, 0], hl: [NEW], say: `Jedan vlasnik.` },
        { stack: [run(rc("a", "r"), edit(ON))], heap: pair(1, a, ON), count: [2, 0], hl: [NEXT], say: `Brojač je 1, pa ${code("edit")} pokazuje na sam original. Od sada se računa na to da drugog vlasnika nema.` },
        { stack: [run(rc("a", "r", BAD), edit())], heap: pair(1, a), count: [2, 0], error: ERR, hl: [SECOND], say: `${code("Rc::clone(&a)")} mora da pročita ${code("a")}, a on je pozajmljen dok se ${code("edit")} još koristi. Prevodilac staje.` },
        { stack: [run(rc("a", "r"), edit(), rc("b", "r", BAD))], heap: pair(2, a, BAD), count: [2, 0], error: ERR, hl: [SECOND], say: `Da se prevede, brojač bi postao 2, a ${code("edit")} bi i dalje imao pravo izmene, dobijeno dok je bio 1.` },
        { stack: [run(rc("a", "r"), edit(ON), rc("b", "r", BAD))], heap: pair(2, b, {}, { on: { 0: "compare" } }), count: [2, 0], error: ERR, answer: "ne prevodi se: E0502", hl: ["edit[0] += 1;"], say: `Upis bi promenio i ono što vidi ${code("b")}, a baš to ${code("make_mut")} treba da spreči.` },
      ];
    },
  };

  LC.start({
    title: "Rc::make_mut and copy on write", group: "Smart pointers", home: "memory/index.html", strict: true,
    summary: "Brojač odlučuje: sa jednim vlasnikom se menja na mestu, sa dva se prvo kopira. Uz to get_mut koji odbija, slaba veza koja ostane bez vrednosti i tabela koja deli redove.",
    main: { param: "nums", arg: ({ nums }) => ({ name: "nums", kind: "slice", length: nums.length, lit: list(nums), shown: list(nums), value: list(nums) }) },
    input: {
      fields: [{ id: "nums", label: "brojevi", size: 12 }],
      presets: [{ label: "Tri broja", values: { nums: "3, 1, 4" } }, { label: "Dva broja", values: { nums: "5, 8" } }, { label: "Jedan broj", values: { nums: "0" } }],
      parse({ nums }) {
        const all = nums.split(",").map((x) => x.trim());
        if (all.length > 5 || !all.every((x) => /^[0-9]$/.test(x))) throw new Error("Od 1 do 5 brojeva od 0 do 9, sa zarezom između.");
        return { nums: all.map(Number) };
      },
      random: (rnd) => ({ nums: Array.from({ length: 1 + Math.floor(rnd() * 5) }, () => Math.floor(rnd() * 10)) }),
      valid({ nums: a }, answer, { id }) {
        const b = list([a[0] + 1, ...a.slice(1)]);
        return answer === { jedan: `${b} true`, dva: `${list([...a.slice(1).reverse(), a[0] + 1])} ${list(a)}`, get_mut: `${b} true`, slaba: "true true", nivo: `${a[0] + 1} ${a[0]} true`, greska: "ne prevodi se: E0502" }[id];
      },
    },
    scenes: [one, two, getMut, weak, level, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Kopija nastaje tek kad bi izmenu video još neko",
      verdict: () => `<p>Isti red koda, <code>Rc::make_mut(&amp;mut a)</code>, radi tri različite stvari. Koju, piše u brojačima.</p>
        <table><thead><tr><th>brojači</th><th>make_mut</th><th>novih blokova za Rc&lt;Vec&gt;</th><th>get_mut</th></tr></thead><tbody>
        <tr><td>jakih 1, slabih 0</td><td>menja na mestu</td><td>0</td><td><code>Some</code></td></tr>
        <tr><td>jakih 1, ima slabih</td><td>preseli vrednost, slabe ostaju bez nje</td><td>1</td><td><code>None</code></td></tr>
        <tr><td>jakih 2 ili više</td><td>kopira vrednost</td><td>2</td><td><code>None</code></td></tr></tbody></table>
        <ul><li><b>Svako treba da ima svoju verziju</b>: <code>make_mut</code>.</li>
        <li><b>Kopija nije prihvatljiva</b>: <code>get_mut</code>, i obradi <code>None</code>.</li>
        <li><b>Svi treba da vide izmenu</b>: <code>Rc&lt;RefCell&lt;T&gt;&gt;</code>.</li></ul>`,
      article: [
        ["Kad je prostiji oblik bolji", `<ul><li><b>Vlasnik je uvek jedan.</b> <code>Vec</code> bez <code>Rc</code>-a nema ni brojače ni dodatni skok.</li>
          <li><b>Kopija će sigurno trebati.</b> Običan <code>clone</code> to jasno kaže, a <code>make_mut</code> sakrije.</li>
          <li><b>Stara verzija se čuva posle svake izmene, a vrednost je velika i u jednom komadu.</b> Svaka izmena tada kopira sve. Pomaže podela na delove, kao u petom programu.</li></ul>
          <p>Vreme ovde nije mereno; tvrdnje su o broju blokova i bajtova.</p>`],
        ["Arc", `<p><code>Arc::make_mut</code> i <code>Arc::get_mut</code> rade po istom pravilu, sa brojačima koji se menjaju atomski. Test <code>arc_follows_the_same_rule</code> ponavlja prva dva programa sa <code>Arc</code>-om.</p>`],
        ["Vađenje vrednosti iz Rc-a", `<p>Kad vrednost treba izneti, a ne samo izmeniti, tu je <code>Rc::unwrap_or_clone(a)</code>: jedini vlasnik je dobije bez kopije, a inače se klonira.</p>`],
        ["Povezane stranice", `<ul><li>${page("rc_counts", "<b>Rc, cycles and Weak</b>")}: kako brojači rastu i padaju, i zašto se kroz <code>Rc</code> ne menja direktno.</li>
          <li>${page("cow_memory", "<b>Cow in memory</b>")}: i tu se kopija odlaže do izmene, ali bez brojača.</li>
          <li>${page("shared_strings", "<b>Rc&lt;str&gt;, Box&lt;str&gt; and String</b>")}: <code>make_mut</code> nad tekstom.</li>
          <li>${page("refcell_runtime", "<b>RefCell at runtime</b>")}: izmena koju vide svi vlasnici.</li>
          <li>${page("../data_structures/hamt", "<b>Hash array mapped trie</b>")} i ${page("../data_structures/persistent_vector", "<b>Persistent vector</b>")}: cele strukture napravljene na ovom pravilu.</li><li><a href="../rc_try_unwrap/index.html"><b>Rc::try_unwrap</b></a>: kad vrednost treba izneti, a ne izmeniti na mestu.</li><li><a href="../../rust_patterns/arc_snapshot/index.html"><b>Snapshot behind Arc</b></a>: gde se kopija pri izmeni koristi među nitima: stara verzija živi dok je neko čita.</li><li><a href="../rc_new_cyclic/index.html"><b>Rc::new_cyclic</b></a>: zašto vrednost sa vezom ka sebi posle <code>make_mut</code> više ne nađe svog vlasnika.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/rc/struct.Rc.html#method.make_mut" target="_blank" rel="noopener">Rc::make_mut</a>, <a href="https://doc.rust-lang.org/std/rc/struct.Rc.html#method.get_mut" target="_blank" rel="noopener">Rc::get_mut</a>, <a href="https://doc.rust-lang.org/std/rc/struct.Rc.html#method.unwrap_or_clone" target="_blank" rel="noopener">Rc::unwrap_or_clone</a> i <a href="https://doc.rust-lang.org/error_codes/E0502.html" target="_blank" rel="noopener">E0502</a>.</p>`],
      ],
    },
  });
})();
