// Manual Clone instead of derive: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 350, kasa = (r) => `Kasa ${r + 1}`;
  const repeated = (list) => list.filter((x, i) => list.indexOf(x) !== i);

  // ---------- zajednički crtež ----------
  // Gore su ručke, ispod njih brojači na koje pokazuju, a dole izdati računi.
  const RX = (r) => 196 + r * 186, RW = 170;
  /** `f.counters` su [prva kasa, poslednja kasa, sledeći broj, vlasnika, stanje]; `f.shared` crta i promenljivu iz `run`. */
  const board = (f, { registers }) => {
    const m = [label("lr", 196, 26, "kase"), label("li", 16, 246, "računi, redom")];
    for (let r = 0; r < registers; r++) {
      const c = f.counters.find(([a, b]) => r >= a && r <= b);
      m.push(...box(`k${r}`, { x: RX(r), y: 34, w: RW, h: 50 }, kasa(r), { lines: [c ? "ručka" : "još nema ručku"], state: f.on === r ? "active" : c ? "seen" : "ghost" }));
      if (c) m.push(mark.link(`w${r}`, RX(r) + RW / 2, 86, RX(r) + RW / 2, 137, { arrow: true, state: f.on === r ? "active" : "idle" }));
    }
    f.counters.forEach(([a, b, next, owners, state], i) => m.push(...box(`c${i}`, { x: RX(a), y: 140, w: RX(b) - RX(a) + RW, h: 72 }, "Numbers", { lines: [`sledeći: ${next}`, `vlasnika: ${owners}`], state })));
    if (f.shared) m.push(...box("sh", { x: 16, y: 34, w: 150, h: 50 }, "shared", { lines: ["ručka u run"], state: "seen" }), mark.link("s1", 91, 86, 91, 176, { state: "idle" }), mark.link("s2", 91, 176, 193, 176, { arrow: true, state: "idle" }));
    const twice = repeated((f.issued ?? []).map(([n]) => n));
    (f.issued ?? []).forEach(([n, r], i) => m.push(...box(`i${i}`, { x: 16 + i * 91, y: 254, w: 86, h: 44 }, String(n), { lines: [kasa(r)], state: twice.includes(n) ? "compare" : f.end ? "found" : i === f.issued.length - 1 ? "active" : "seen" })));
    if (f.note) m.push(mark.cell("note", 16, 308, 728, 32, f.note[0], { size: 13, state: f.note[1] }));
    return m;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta treba kopirati, a šta nikako", height: H,
    lead: "Prodavnica ima više kasa, a brojevi računa idu redom za celu prodavnicu. Brojač je zato jedan, a svaka kasa mora nekako da dođe do njega.",
    article: [
      ["Šta se tačno traži", `
        <p>Kase kucaju nekim redom, i svaki račun dobija sledeći broj. Brojevi ne smeju da se ponove, koja god kasa kucala. U polju „kucaju“ stoji redni broj kase za svaki račun.</p>`],
      ["Ručka i sadržaj", `
        <p><code>Shared&lt;T&gt;</code> je mali tip sa jednim poljem, <code>Arc&lt;T&gt;</code>. Zove se ručka, jer sama ne nosi podatak, nego vodi do njega. Kopirana ručka je drugi put do <b>istog</b> brojača.</p>
        <p>Brojač <code>Numbers</code> namerno nema <code>Clone</code>. Kopija brojača bi krenula od istog broja, i dva kupca bi dobila isti račun.</p>
        <p>Opšti tip, sa <code>T</code>, ovde ima smisla jer će se ista ručka koristiti i za cenovnik, dnevnik i podešavanja.</p>`],
      ["Zašto je pitanje uopšte teško", `
        <p>Reč <code>clone</code> znači dve različite stvari na dva nivoa. Na ručki znači „još jedan put do istog“, a na sadržaju „još jedan podatak“. Prevodilac ne zna koje je od ta dva potrebno; to mora da kaže onaj ko piše tip.</p>`],
    ],
    frames({ first, registers, sales }) {
      const next = Array(registers).fill(first), own = [], issued = [];
      const f = [{ counters: [], say: `Kasa: ${code(registers)}. Prvi broj računa je ${code(first)}. Pitanje je šta svaka kasa dobija u ruke.` }];
      const each = (state) => next.map((n, r) => [r, r, n, 1, state]);
      f.push({ counters: each("active"), note: ["svaka kasa ima svoj brojač", "active"], say: `Prva zamisao: svakoj kasi po jedan brojač, i svi kreću od ${code(first)}.` });
      sales.forEach((r) => own.push([next[r]++, r]));
      const twice = [...new Set(repeated(own.map(([n]) => n)))];
      f.push({ counters: each(twice.length ? "compare" : "seen"), issued: own, end: true, note: [twice.length ? `ponovljeni brojevi: ${twice.join(", ")}` : "ovog puta bez ponavljanja, jer kuca samo jedna kasa", twice.length ? "compare" : "seen"], say: twice.length ? `Svaka broji za sebe, pa dva različita kupca dobiju isti broj: ${twice.map(code).join(", ")}.` : `Ponavljanja nema samo zato što su svi računi sa iste kase.` });
      sales.forEach((r, i) => issued.push([first + i, r]));
      f.push({ counters: [[0, registers - 1, first, registers, "active"]], note: [`ručki: ${registers}, brojača: 1`, "active"], say: `Druga zamisao: brojač je jedan, a svaka kasa ima <b>ručku</b> koja vodi do njega. Kopira se ručka.` });
      f.push({ counters: [[0, registers - 1, first + sales.length, registers, "found"]], issued, end: true, note: ["brojevi idu redom, bez ponavljanja", "found"], answer: issued.map(([n]) => n).join(", "), say: `Isti redosled kucanja, i svi brojevi su različiti. Ostaje da ${code("clone()")} na ručki znači baš ovo, i ništa drugo.` });
      return f;
    },
    draw: board,
  };

  // ---------- 1. derive ----------
  const derived = {
    id: "derive", tab: "1. derive", name: "#[derive(Clone)]", file: "derived", fails: "E0599", title: "Uslov koji polje nije tražilo", height: H,
    lead: "Jedan red iznad tipa, kao i uvek. Definicija ručke se prevede bez primedbe. Greška se javi tek kod onoga ko pozove <code>clone()</code>, i to samo za neke sadržaje.",
    pro: "Jedan red, i sam obuhvati svako novo polje", con: "Traži T: Clone i kad se T nikad ne kopira, pa ručka radi samo za neke sadržaje",
    article: [
      ["Šta derive zaista napiše", `
        <p>Za <code>struct Shared&lt;T&gt;</code> nastane <code>impl&lt;T: Clone&gt; Clone for Shared&lt;T&gt;</code>, a telo kopira polje po polje. Uslov uz <code>T</code> dolazi iz <b>spiska parametara</b>, a ne iz polja. <code>derive</code> je makro: vidi zapis <code>Arc&lt;T&gt;</code>, ali ne zna da se <code>Arc</code> kopira bez kopiranja sadržaja.</p>
        <p>Dokumentacija za <a href="https://doc.rust-lang.org/std/clone/trait.Clone.html#derivable" target="_blank" rel="noopener"><code>Clone</code></a> to kaže otvoreno: za opšti tip se uslov dodaje svakom parametru.</p>`],
      ["Zašto se kasno vidi", `
        <p>Definicija je ispravna. Za <code>Shared&lt;String&gt;</code> i <code>clone()</code> radi, pa testovi sa jednostavnim sadržajem prođu. Greška izađe tek kad neko u ručku stavi brojač, bravu, otvoren fajl ili bilo šta drugo bez <code>Clone</code>. Ako je ručka deo biblioteke, to će biti njen korisnik, a on ne može da izmeni njen <code>derive</code>.</p>`],
      ["Šta poruka savetuje", `
        <p>Poruka tačno kaže odakle uslov: <i>unsatisfied trait bound introduced in this <code>derive</code> macro</i>. Ali savet ispod nje je <i>consider annotating <code>Numbers</code> with <code>#[derive(Clone)]</code></i>. Popravka se dakle nudi na sadržaju, a uzrok je na ručki. Kuda to vodi, pokazuje sledeće rešenje.</p>`],
      ["Kada je derive tačan", `
        <p>Kad <code>T</code> stvarno stoji unutra: <code>struct Pair&lt;T&gt; { left: T, right: T }</code>. Tada se bez kopije <code>T</code> ne može, i uslov je istina. Tačan je i za svaki tip <b>bez</b> parametara, recimo <code>struct Client { inner: Arc&lt;Inner&gt; }</code>, jer tu nema čemu da se doda uslov.</p>`],
    ],
    frames({ registers }) {
      return [
        { upto: 0, on: 0, hl: ["#[derive(Clone)]", "pub struct Shared<T> {"], say: `${code("derive")} umesto nas napiše ceo ${code("impl")}. Gore je ono što nastane.` },
        { upto: 1, on: 1, hl: ["inner: Arc<T>,"], say: `Telo kopira jedino polje, a to je ${code("Arc<T>")}. Za to nikakav uslov ne treba: ${code("Arc")} se kopira za svaki ${code("T")}.` },
        { upto: 2, on: 2, bad: 2, hl: ["#[derive(Clone)]"], say: `Uslov ${code("T: Clone")} je ipak tu. ${code("derive")} ga dodaje svakom parametru tipa, jer ne gleda šta polje od njega koristi.` },
        { upto: 3, on: 3, bad: 3, hl: ["pub struct Numbers {"], say: `U programu je ${code("T")} brojač, ${code("Numbers")}. On ${code("Clone")} nema, i to namerno. Zato ga nema ni ${code("Shared<Numbers>")}.` },
        { upto: 3, bad: 3, err: ["E0599: the method `clone` exists for struct `Shared<Numbers>`,", "but its trait bounds were not satisfied"], hl: ["let open = |_| shared.clone();"], say: `Greška stoji kod poziva, daleko od uzroka. Kasa: ${code(registers)}, a ručku nije dobila nijedna.` },
        { upto: 3, bad: 3, err: ["help: consider annotating `Numbers` with `#[derive(Clone)]`", "savet menja sadržaj, a uslov je nastao na ručki"], hl: ["pub struct Numbers {"], answer: "E0599", say: `Prevodilac predlaže ${code("Clone")} za brojač. Baš to ne smemo da imamo.` },
      ];
    },
    draw(f, { registers }) {
      const ASK = [["Arc<T>: Clone", "da, za svaki T"], ["T: Clone", "polje ne traži, derive dodaje"], ["Numbers: Clone", "ne"]];
      const m = [label("l1", 16, 26, "napisao je derive"), label("l2", 16, 120, "šta poziv shared.clone() mora da ispuni")];
      m.push(...box("impl", { x: 16, y: 34, w: 728, h: 62 }, "impl<T: Clone> Clone for Shared<T>", { size: 15, lines: ["fn clone(&self) -> Shared<T> { Shared { inner: self.inner.clone() } }"], state: f.on === 0 ? "active" : f.on === 2 ? "compare" : "seen" }));
      ASK.forEach(([q, a], i) => {
        if (f.upto <= i) return;
        const y = 130 + i * 40, state = f.bad === i + 1 ? "compare" : f.on === i + 1 ? "active" : "seen";
        m.push(mark.cell(`q${i}`, 16, y, 240, 34, q, { size: 14, state }), mark.cell(`a${i}`, 296, y, 448, 34, a, { size: 14, state }), mark.link(`t${i}`, 259, y + 17, 293, y + 17, { arrow: true, state }));
      });
      for (let r = 0; r < registers; r++) m.push(mark.cell(`k${r}`, 16 + r * 246, 254, 236, 28, `${kasa(r)}: ${f.err ? "bez ručke" : "čeka ručku"}`, { size: 13, state: f.err ? "ghost" : "idle" }));
      if (f.err) m.push(...box("err", { x: 16, y: 290, w: 728, h: 54 }, f.err[0], { size: 13, lines: [f.err[1]], state: "compare" }));
      return m;
    },
  };

  /** Kucanje računa: `which` kaže koji brojač koristi kasa. Dodaje kadrove u `f` i vraća izdate račune. */
  const sell = (f, { sales }, counters, which, say) => {
    const issued = [];
    for (const r of sales) {
      const c = counters[which(r)], n = c[2]++;
      const again = issued.some(([x]) => x === n);
      issued.push([n, r]);
      f.push({ shared: true, on: r, counters: counters.map((x, i) => [x[0], x[1], x[2], x[3], i === which(r) ? (again ? "compare" : "active") : "seen"]), issued: [...issued], note: [`${kasa(r)} izdaje račun ${n}${again ? ", a taj broj je već izdat" : ""}`, again ? "compare" : "active"], hl: ["self.next.fetch_add(1, Ordering::Relaxed)"], say: say(r, n, again) });
    }
    return issued;
  };

  // ---------- 2. Clone na sadržaju ----------
  const content = {
    id: "sadrzaj", tab: "2. Clone na brojaču", name: "Clone dodat na sadržaj", file: "clone_on_content", title: "Prevodi se, i dva kupca dobiju isti broj", height: H,
    lead: "Uradi se ono što poruka traži: brojač dobije <code>Clone</code>. Izveden <code>Clone</code> na ručki sada radi, i kase rade. A brojač od danas sme da se kopira.",
    pro: "Program se prevodi, a ručka ostaje sa jednim redom iznad sebe", con: "Sadržaj dobija mogućnost koju ne sme da ima, i niko ne upozori kad je neko upotrebi",
    article: [
      ["Kako se do ovoga dođe", `
        <p>Savet iz poruke, <code>#[derive(Clone)]</code> na <code>Numbers</code>, ne prolazi ni sam: <code>AtomicU32</code> nema <code>Clone</code>, pa je to E0277. Onda se napiše ručno, sa <code>load</code>. Tu bi trebalo stati i pitati se zašto <code>AtomicU32</code> nema <code>Clone</code>. Ali greška je na ekranu, a ovo je uklanja.</p>`],
      ["Šta je postalo dozvoljeno", `
        <p>Dok <code>Clone</code> nije postojao, funkcija koja ima samo <code>&amp;Numbers</code> nije mogla da napravi drugi brojač. Isti red, <code>Shared::new(numbers.clone())</code>, tada je bio E0308, i to proverava doktest. Sada se prevodi, a izgleda kao svaki drugi <code>clone()</code>.</p>`],
      ["Zašto se ne vidi odmah", `
        <p>Greška ne postoji dok poslednja kasa ne kuca, a i tada samo ako kuca i neka druga. Test <code>every_short_schedule</code> prođe sve rasporede od šest računa: brojevi se ponove tačno kad su kucale i poslednja kasa i bar još jedna. U probi sa jednom kasom sve je u redu.</p>`],
      ["Uslov se širi i dalje", `
        <p>I kad niko ne pogreši, <code>T: Clone</code> mora da se ponovi u svakoj opštoj funkciji koja kopira ručku: <code>fn open&lt;T: Clone&gt;(shared: &amp;Shared&lt;T&gt;)</code>. Zatim i u onima koje nju zovu. Uslov koji ničemu ne služi stigne do potpisa koje čitaju svi.</p>`],
    ],
    frames(input) {
      const { first, registers, sales } = input, last = registers - 1;
      const f = [
        { shared: true, counters: [[0, last - 1, first, last + 1, "active"]], note: ["impl Clone for Numbers: program se prevodi", "active"], hl: ["impl Clone for Numbers {", "let mut all: Vec<_> = (1..registers).map(open).collect();"], say: `Sadržaj sada ima ${code("Clone")}, pa ga ima i ručka. Sve kase osim poslednje dobijaju kopiju ručke i gledaju u isti brojač.` },
        { shared: true, on: last, counters: [[0, last - 1, first, last + 1, "seen"], [last, last, first, 1, "compare"]], note: ["Shared::new(numbers.clone()): nastao je drugi brojač", "compare"], hl: ["Shared::new(numbers.clone())", "all.push(extra_register(shared.get()));"], say: `${kasa(last)} se otvara u funkciji koja ima samo ${code("&Numbers")}. Isti poziv, ${code("clone()")}, ovde kopira <b>brojač</b>, a ne ručku.` },
      ];
      const counters = [[0, last - 1, first, last + 1], [last, last, first, 1]];
      const issued = sell(f, input, counters, (r) => (r === last ? 1 : 0), (r, n, again) => again ? `${kasa(r)} uzima ${code(n)} iz ${r === last ? "svog" : "zajedničkog"} brojača, a taj broj je već na nekom računu.` : `${kasa(r)} uzima ${code(n)} iz ${r === last ? "svog" : "zajedničkog"} brojača.`);
      const twice = [...new Set(repeated(issued.map(([n]) => n)))];
      f.push({ shared: true, end: true, counters: counters.map((c) => [...c, twice.length ? "compare" : "seen"]), issued, note: [twice.length ? `isti broj na dva računa: ${twice.join(", ")}` : "ovog puta se nijedan broj nije ponovio", twice.length ? "compare" : "seen"], hl: ["sales.iter().map(|&r| all[r].get().take()).collect()"], answer: issued.map(([n]) => n).join(", "),
        say: twice.length ? `Računa: ${code(sales.length)}, a različitih brojeva: ${code(new Set(issued.map(([n]) => n)).size)}. Prevodilac je na početku tražio baš tu mogućnost, i dobio je.` : `Brojevi su dobri samo zato što nisu kucale i ${kasa(last)} i neka druga. Dva brojača i dalje postoje.` });
      return f;
    },
    draw: board,
  };

  // ---------- 3. ručni impl ----------
  const manual = {
    id: "rucni", tab: "3. Ručni impl", name: "impl<T> Clone bez uslova", file: "manual", title: "Šest redova koji kažu šta se kopira", height: H, best: true,
    lead: "Isto telo koje bi napisao i <code>derive</code>, ali bez <code>T: Clone</code>. Ručka se kopira za svaki sadržaj, a sadržaj ostaje bez <code>Clone</code>.",
    pro: "Radi za brojač, bravu, fajl i dyn, a drugi brojač i dalje ne može da nastane kopiranjem", con: "Piše se za svaki trait posebno, a novo polje mora ručno da se doda",
    article: [
      ["Ideja", `
        <p><code>impl&lt;T&gt; Clone for Shared&lt;T&gt;</code> se čita: ručka na <b>bilo šta</b> može da se kopira. To je istina o ovom tipu, jer jedino što <code>clone</code> radi je <code>Arc::clone</code>. Uslov se piše samo ako ga telo zaista koristi.</p>`],
      ["Šta je zaštićeno", `
        <p><code>Numbers</code> i dalje nema <code>Clone</code>. Zato kasa dodata naknadno mora da traži ručku, a ne brojač: funkcija <code>extra_register</code> prima <code>&amp;Shared&lt;Numbers&gt;</code>. Oblik iz drugog rešenja, sa <code>&amp;Numbers</code>, ne prevodi se.</p>`],
      ["Zašto Arc::clone, a ne self.inner.clone()", `
        <p>Rade isto. <code>Arc::clone(&amp;self.inner)</code> čitaocu kaže da se kopira pokazivač, a ne sadržaj. Ovde baš ta razlika odlučuje, pa vredi da se vidi u kodu.</p>`],
      ["Zamke", `
        <ul><li><b>Novo polje.</b> <code>derive</code> ga sam obuhvati, a ovde se dopisuje. Bar se ne zaboravlja: <code>Shared { inner }</code> bez novog polja je E0063.</li>
        <li><b>Oba odjednom.</b> <code>#[derive(Clone)]</code> koji je ostao iznad tipa sudari se sa ručnim: E0119.</li>
        <li><b><code>dyn</code>.</b> Za <code>Shared&lt;dyn Fn()&gt;</code> i tip i <code>impl</code> treba da kažu <code>T: ?Sized</code>. Izvedeni oblik tu ne pomaže ni sa tim, jer i dalje traži <code>dyn Fn(): Clone</code>.</li>
        <li><b>Clone koji radi još nešto.</b> Ručno telo može svašta: da upiše u dnevnik, da vrati praznu vrednost. Ko pozove <code>clone()</code>, to ne očekuje.</li></ul>`],
      ["Isti uslov kod drugih trait-ova", `
        <p><code>derive</code> isto postupa i sa <code>Copy</code>, <code>PartialEq</code>, <code>Debug</code>, <code>Default</code> i <code>Hash</code>. Drugi čest primer je broj sa oznakom vrste: <code>struct Id&lt;T&gt; { raw: u32, of: PhantomData&lt;T&gt; }</code>. Uz izveden <code>Copy</code>, <code>Id&lt;User&gt;</code> se premešta (E0382), a uz izveden <code>PartialEq</code> ne može da se uporedi (E0369), samo zato što <code>User</code> to ne ume. Oba su doktestovi, a ispravan oblik je test <code>typed_id_without_bounds</code>.</p>`],
    ],
    frames(input) {
      const { first, registers, sales } = input, last = registers - 1;
      const f = [
        { shared: true, counters: [[0, last - 1, first, last + 1, "active"]], note: ["impl<T> Clone for Shared<T>: nijedan uslov za T", "active"], hl: ["impl<T> Clone for Shared<T> {", "let inner = Arc::clone(&self.inner);"], say: `Uslova nema, pa niko i ne pita ume li ${code("Numbers")} da se kopira. Kopira se ručka, i raste broj vlasnika.` },
        { shared: true, on: last, counters: [[0, last, first, last + 2, "active"]], note: ["extra_register(&shared): još jedna ručka na isti brojač", "active"], hl: ["fn extra_register(shared: &Shared<Numbers>) -> Shared<Numbers> {", "all.push(extra_register(&shared));"], say: `${kasa(last)} se i ovde otvara posebno. Od ${code("&Numbers")} ne bi mogla da napravi ništa, pa funkcija traži ručku. Vlasnika je ${code(last + 2)}: sve kase i promenljiva ${code("shared")}.` },
      ];
      const counters = [[0, last, first, last + 2]];
      const issued = sell(f, input, counters, () => 0, (r, n) => `${kasa(r)} uzima ${code(n)} iz jedinog brojača.`);
      f.push({ shared: true, end: true, counters: [[...counters[0], "found"]], issued, note: ["brojevi idu redom, bez ponavljanja", "found"], hl: ["sales.iter().map(|&r| all[r].get().take()).collect()"], answer: issued.map(([n]) => n).join(", "), say: `Računa: ${code(sales.length)}, i isto toliko različitih brojeva. Drugi brojač se nije mogao dobiti slučajnim ${code("clone()")}.` });
      return f;
    },
    draw: board,
  };

  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: ručni impl bez uslova",
    verdict: () => `<p>Ručka i njen sadržaj su dva različita pitanja. <code>derive</code> ih spoji u jedno, pa ili odbije brojač, ili natera brojač da dobije <code>Clone</code>. Ručni <code>impl</code> odgovara samo za ručku.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad se <code>T</code> zaista kopira. Za <code>struct Pair&lt;T&gt; { left: T, right: T }</code> je uslov tačan, i <code>derive</code> je bolji: kraći je i sam prati nova polja.</li>
      <li><b>Kad tip nema parametara.</b> <code>struct Client { inner: Arc&lt;Inner&gt; }</code> nema čemu da se doda uslov. Tu je <code>derive</code> i kratak i tačan.</li>
      <li><b>U broju redova.</b> Ovde je jedan trait i šest redova. Za <code>Id&lt;T&gt;</code> ih treba šest: <code>Clone</code>, <code>Copy</code>, <code>PartialEq</code>, <code>Eq</code>, <code>Hash</code> i <code>Debug</code>, i svaki ručni je mesto za grešku.</li>
      <li><b>Brzina nije merena.</b> Telo ručnog i izvedenog <code>clone</code> radi isto, kopira <code>Arc</code>.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>derive</th><th>Clone na sadržaju</th><th>ručni impl</th></tr></thead><tbody>
        <tr><td>ručka na cenovnik iza <code>Mutex</code>-a</td><td>E0599, <code>Mutex</code> nema <code>Clone</code></td><td>omotač oko <code>Mutex</code>-a, pa <code>impl Clone</code> za njega</td><td>ništa</td></tr>
        <tr><td>ručka na <code>dyn Fn()</code></td><td>ne može</td><td>ne može</td><td><code>?Sized</code> na dva mesta</td></tr>
        <tr><td>opšta funkcija koja kopira ručku</td><td><code>T: Clone</code> u potpisu</td><td><code>T: Clone</code> u potpisu</td><td>bez uslova</td></tr>
        <tr><td>novo polje <code>name: String</code> u ručki</td><td>ništa</td><td>ništa</td><td>jedan red; bez njega E0063</td></tr>
        <tr><td>ručka ume i da se ispiše sa <code>{:?}</code></td><td>dodaje se <code>Debug</code>, traži <code>T: Debug</code></td><td>isto</td><td>isto; ovde uslov ima smisla, jer se sadržaj stvarno ispisuje</td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <ul><li><b><a href="https://doc.rust-lang.org/std/sync/struct.Arc.html#impl-Clone-for-Arc%3CT,+A%3E" target="_blank" rel="noopener"><code>Arc&lt;T&gt;</code></a></b> i <code>Rc&lt;T&gt;</code>: <code>Clone</code> postoji za svaki <code>T</code>. Zato i ručka može isto.</li>
        <li><b><a href="https://doc.rust-lang.org/std/sync/mpsc/struct.Sender.html" target="_blank" rel="noopener"><code>mpsc::Sender&lt;T&gt;</code></a></b>: pošiljalac se kopira i kad poruka ne može. Test šalje <code>Ticket</code> bez <code>Clone</code> iz dva pošiljaoca.</li>
        <li>Dokumentacija za <a href="https://doc.rust-lang.org/std/clone/trait.Clone.html#how-can-i-implement-clone" target="_blank" rel="noopener"><code>Clone</code></a> ima baš ovaj slučaj kao primer za ručni <code>impl</code>: <code>struct Generate&lt;T&gt;(fn() -&gt; T)</code>, gde bi <code>derive</code> dodao nepotrebne uslove.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Goli <code>Arc&lt;Numbers&gt;</code>, bez ručke.</b> Kopira se bez ijednog uslova, i pitanje nestaje. Ručka se uvodi kad treba sakriti <code>Arc</code> ili dodati metode.</li>
        <li><b>Ručka bez parametra.</b> Ako će sadržaj uvek biti <code>Numbers</code>, <code>T</code> je suvišan, i <code>derive</code> je opet dobar.</li>
        <li><b>Paketi koji izvode sa zadatim uslovima.</b> Postoje, ali nisu isprobani ovde. Za jedan trait je šest redova jeftinije od zavisnosti.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const CONTENT = [
    ["String", "da", "Sadržaj koji ima <code>Clone</code>. Oba oblika rade, pa se razlika ne vidi. Zato testovi sa tekstom i brojevima ne otkriju ništa."],
    ["Numbers, sa AtomicU32", "ne", "Atomski brojač nema <code>Clone</code>. Izvedeni oblik odbija ručku, a ručnom to nije važno."],
    ["Mutex<Vec<u32>>", "ne", "Brava nema <code>Clone</code>, a brava iza <code>Arc</code>-a je vrlo običan sadržaj ručke."],
    ["dyn Fn()", "ne", "Tip nepoznate veličine ne može da ima <code>Clone</code>. Ručni oblik radi uz <code>T: ?Sized</code>."],
    ["T u opštoj funkciji", "ne zna se", "Funkcija opšta po <code>T</code> ne zna šta je unutra. Uz izvedeni oblik mora i sama da traži <code>T: Clone</code>, i tako dalje kroz sve pozive."],
  ];
  const coverage = {
    label: "Za koji sadržaj ručka ima clone()", height: 266,
    frames: () => CONTENT.map(([, , say], i) => ({ i, say })),
    draw({ i }) {
      const X = [16, 266, 396, 576], W = [240, 120, 170, 168];
      const m = ["sadržaj T", "T: Clone", "derive", "ručni impl"].map((t, k) => label(`h${k}`, X[k] + 4, 28, t));
      CONTENT.forEach(([t, has], r) => {
        const y = 40 + r * 44, shown = r <= i, ok = has === "da", out = [t, has, ok ? "ima" : r === 4 ? "traži T: Clone" : "E0599", "ima"];
        out.forEach((v, k) => m.push(mark.cell(`x${r}_${k}`, X[k], y, W[k], 36, k === 0 || shown ? v : "", { size: 14, state: k === 0 ? (r === i ? "active" : "idle") : !shown ? "idle" : k === 1 ? "seen" : k === 2 && !ok ? "compare" : "found" })));
      });
      return m;
    },
  };
  const silent = {
    label: "clone() koji kopira pozajmicu", height: 306,
    frames: () => [
      { n: 0, say: "Česta varijanta: <code>shared</code> je parametar funkcije, dakle već pozajmica. Izveden <code>Clone</code> i sadržaj bez <code>Clone</code>, kao u prvom rešenju." },
      { n: 1, say: "Prevodilac prvo proba da kopira samu ručku. Uslov <code>T: Clone</code> nije ispunjen, pa ovaj put otpada, ali <b>bez greške</b>." },
      { n: 2, say: "Zatim proba tip <code>&amp;Shared&lt;Numbers&gt;</code>. Pozajmica uvek ima <code>Clone</code>, i to uspe. Dobijena je druga pozajmica, a ne ručka." },
      { n: 3, say: "Šta se vidi, zavisi od toga gde rezultat ide. Poruke govore o tipu ili o trajanju, a uzrok je i dalje uslov iz <code>derive</code>. Ako se rezultat samo pogleda, ostane upozorenje <code>noop_method_call</code>." },
      { n: 4, say: "Uz ručni <code>impl</code> uspe prvi pokušaj, i dobije se prava ručka." },
    ],
    draw({ n }) {
      const fixed = n === 4, m = [mark.cell("call", 16, 16, 728, 36, "fn open(shared: &Shared<Numbers>) { let mine = shared.clone(); … }", { size: 14, state: n === 0 ? "active" : "seen" })];
      const row = (k, y, t, a, state) => m.push(mark.cell(`q${k}`, 16, y, 330, 40, t, { size: 14, state }), mark.link(`l${k}`, 349, y + 20, 393, y + 20, { arrow: true, state }), mark.cell(`a${k}`, 396, y, 348, 40, a, { size: 14, state }));
      if (n >= 1) row(1, 70, "1. Shared<Numbers>: Clone", fixed ? "da, mine je Shared<Numbers>" : "ne, fali Numbers: Clone", fixed ? "found" : n === 1 ? "compare" : "ghost");
      if (n >= 2 && !fixed) row(2, 122, "2. &Shared<Numbers>: Clone", "da, mine je &Shared<Numbers>", "compare");
      if (n === 3) [["vraća se iz funkcije", "E0308: mismatched types"], ["ide u novu nit", "E0521: borrowed data escapes"], ["samo se pogleda", "warning: does nothing"]].forEach(([t, a], k) => row(k + 3, 180 + k * 42, t, a, "active"));
      return m;
    },
  };

  LC.start({
    title: "Manual Clone instead of derive", group: "Traits and dispatch", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "derive(Clone) traži T: Clone i kad je unutra samo Arc<T>; ručni impl kopira ručku bez uslova za sadržaj.",
    input: {
      fields: [{ id: "first", label: "prvi broj", size: 6 }, { id: "registers", label: "kasa ima", size: 3 }, { id: "sales", label: "kucaju", size: 18 }],
      presets: [
        { label: "Tri kase", values: { first: "101", registers: "3", sales: "1 3 2 3 1" } },
        { label: "Poslednja ne kuca", values: { first: "101", registers: "3", sales: "1 2 2 1" } },
        { label: "Dve kase naizmenično", values: { first: "7", registers: "2", sales: "1 2 1 2 1 2" } },
        { label: "Kuca samo poslednja", values: { first: "500", registers: "2", sales: "2 2 2" } },
      ],
      parse({ first, registers, sales }) {
        if (!/^\d{1,4}$/.test(first.trim())) throw new Error("Prvi broj računa je ceo broj od 0 do 9999.");
        if (!/^[23]$/.test(registers.trim())) throw new Error("Kase mogu da budu dve ili tri.");
        const n = Number(registers), list = sales.trim().split(/[\s,]+/);
        if (list.length > 8) throw new Error("Za prikaz najviše osam računa.");
        for (const s of list) if (!/^[1-3]$/.test(s) || Number(s) > n) throw new Error(`„${s}“: kasa je broj od 1 do ${n}.`);
        return { first: Number(first), registers: n, sales: list.map((s) => Number(s) - 1) };
      },
      random(rnd) {
        const registers = 2 + Math.floor(rnd() * 2);
        return { first: Math.floor(rnd() * 1000), registers, sales: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => Math.floor(rnd() * registers)) };
      },
      // Napisano bez scena: broj računa je prvi broj i koliko ih je pre njega izdao isti brojač.
      valid({ first, registers, sales }, answer, { id }) {
        if (id === "derive") return answer === "E0599";
        const lone = (r) => id === "sadrzaj" && r === registers - 1;
        return answer === sales.map((r, i) => first + sales.slice(0, i).filter((x) => lone(x) === lone(r)).length).join(", ");
      },
    },
    scenes: [task, derived, content, manual],
    compare,
    deep: {
      figures: { Struktura: coverage, Rešenje: silent },
      article: [
        ["Problem", `
          <p><code>derive</code> mora da pogodi uslove za opšti tip, a vidi samo tekst definicije. Zato uzima jednostavno pravilo: svaki parametar dobija isti trait. Za većinu tipova je to tačno. Za tip koji <code>T</code> drži iza pokazivača, ili ga samo pominje, pravilo traži previše.</p>`],
        ["Rešenje", `
          <p>Napiši <code>impl</code> sam, sa onim uslovima koje telo koristi. Ispod je i najneugodniji oblik istog problema: poziv koji uspe, a kopira pogrešnu stvar.</p>`],
        ["Analogija", `
          <p>Ključ od magacina. Da bi se napravio još jedan ključ, ne mora da se napravi još jedan magacin. <code>derive</code> je bravar koji pre kopiranja ključa traži potvrdu da i magacin može da se kopira.</p>`],
        ["Struktura", `
          <p>Tabela pokazuje isti tip ručke sa različitim sadržajem. Razlikuju se samo redovi u kojima sadržaj nema <code>Clone</code>, a u praksi su baš oni razlog da ručka postoji.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Opšti tip drži <code>T</code> samo kroz <code>Arc</code>, <code>Rc</code>, <code>&amp;T</code> ili kanal.</li>
          <li><code>T</code> je samo oznaka u <code>PhantomData&lt;T&gt;</code>, ili tip rezultata u <code>fn() -&gt; T</code>.</li>
          <li>Tip je deo biblioteke, pa ne znaš šta će korisnici staviti unutra.</li>
          <li><b>Ne:</b> kad je polje samo <code>T</code>, <code>Vec&lt;T&gt;</code> ili <code>Option&lt;T&gt;</code>, i kad tip nema parametara.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>Pogledaj svako polje i pitaj: treba li mu <code>T: Clone</code> da bi se kopiralo?</li>
          <li>Ako nijednom ne treba, ukloni <code>Clone</code> iz <code>derive</code>, i napiši <code>impl&lt;T&gt; Clone for …</code>. Ostali trait-ovi smeju da ostanu izvedeni.</li>
          <li>U telu nabroj sva polja, bez <code>..</code>, da bi novo polje bilo greška, a ne propust.</li>
          <li>Napiši test sa sadržajem <b>bez</b> <code>Clone</code>. Bez njega bi neko mogao da vrati <code>derive</code>, i sve bi prošlo.</li>
          <li>Ako tip treba da bude i <code>Copy</code>, telo za <code>Clone</code> je samo <code>*self</code>.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> <code>Numbers</code> ostaje bez <code>Clone</code>, pa broj računa ne može da se udvoji kopiranjem.</li>
          <li><b>Za:</b> opšte funkcije oko ručke nemaju uslov koji ne koriste.</li>
          <li><b>Protiv:</b> <code>impl</code> i spisak polja moraju da se menjaju zajedno.</li>
          <li><b>Protiv:</b> čitalac ručni <code>impl</code> čita pažljivije, jer očekuje da radi nešto posebno. Komentar u jednom redu kaže zašto postoji.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../borrow_not_clone/index.html"><b>Borrow instead of clone</b></a>: kad kopija uopšte ne treba. Ovde treba, ali samo kopija ručke.</li>
          <li><a href="../blanket_impl/index.html"><b>Blanket implementation</b></a>: tamo uslov uz <code>T</code> određuje ko dobija trait; ovde je suvišan uslov taj koji ga uskraćuje.</li>
          <li><a href="../private_fields/index.html"><b>Private fields for invariants</b></a>: <code>inner</code> je privatno, pa niko ne može da sastavi ručku mimo <code>new</code>.</li>
          <li><a href="../hash_eq_contract/index.html"><b>Hash and Eq that agree</b></a>: šta paziti kad se i <code>PartialEq</code> piše ručno.</li>
          <li><a href="../arc_snapshot/index.html"><b>Snapshot behind Arc</b></a>: ručka na podešavanja koja se menjaju.</li>
          <li><a href="../../memory/rc_counts/index.html"><b>Rc, cycles and Weak</b></a>: šta se tačno desi kad se kopira pokazivač.</li><li><a href="../cheap_clone_handle/index.html"><b>Cheap clone handle</b></a>: šta u ručki stoji iza <code>Arc</code>-a, a šta svaka kopija ima za sebe.</li><li><a href="../bounds_on_impl/index.html"><b>Bounds on impl, not on struct</b></a>: isti suvišan uslov, ali napisan rukom na strukturi, pa se prepisuje u svaki potpis koji je pominje</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/clone/trait.Clone.html" target="_blank" rel="noopener">Clone</a>, <a href="https://doc.rust-lang.org/reference/attributes/derive.html" target="_blank" rel="noopener">Derive</a>, <a href="https://doc.rust-lang.org/std/marker/struct.PhantomData.html" target="_blank" rel="noopener">PhantomData</a> i <a href="https://doc.rust-lang.org/error_codes/E0599.html" target="_blank" rel="noopener">E0599</a>.</p>`],
      ],
    },
  });
})();
