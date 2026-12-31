// Zeroed allocation: ko upisuje nule u vec![0; n]. Crtež pravi LC.memory iz shared/lc.js, a kod poslednjeg programa i traku LC.lifeline.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, FREED = { freed: true };
  const START = "pub fn run(n: usize)", upto = (n) => Array.from({ length: n }, (_, i) => i);
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const begin = (say, o = {}) => ({ stack: [run()], heap: [], count: [0, 0], hl: [START], say, ...o });
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  const range = (from, to, state) => Object.fromEntries(upto(to - from).map((i) => [from + i, state]));

  // ---------- 1. puni program ----------
  const byHand = {
    id: "rucno", tab: "1. Puni program", name: "Puni program", file: "by_hand", title: "Blok stigne, a nule tek treba upisati", number: true, ...pic(160),
    lead: "Sala ima osam sedišta, i na početku su sva slobodna: nula. Program traži mesto za osam bajtova, pa u svako sam upiše nulu.",
    pro: "Radi za svaku početnu vrednost, a ne samo za nulu", con: "Svaki bajt se upiše pre nego što zatreba, i onaj koji nikad neće zatrebati",
    article: [
      ["Zašto blok ne sme da se čita odmah", `<p>Običan zahtev alokatoru, ${code("alloc")}, vraća adresu i ne obećava ništa o sadržaju. Tu mogu da stoje ostaci nekog ranijeg bloka. Zato je dužina niza posle ${code("with_capacity")} nula: ${code("Vec")} ne dozvoljava čitanje onoga što nije upisano. O tome je stranica <a href="../uninitialized_memory/index.html">Uninitialized memory</a>.</p>`],
      ["Isto radi i resize", `<p>${code("Vec::with_capacity(n)")} pa ${code("resize(n, 0)")} je kraći zapis istog posla: običan blok, pa upis. Prevodilac to ne pretvori sam u bolji oblik. U asembleru za <code>release</code> (rustc 1.91.1, x86-64) ostaju dva poziva, ${code("__rust_alloc")} i ${code("memset")}. Clippy zna za ovaj oblik i predlaže ${code("vec![0; n]")}, pod imenom ${code("slow_vector_initialization")}.</p>`],
      ["Još tri puta do istog niza", `<p>Običan blok traže i ${code("repeat_n(0, n).collect()")}, i ${code("(0..n).map(|_| 0).collect()")}. Rezultat je isti niz nula, a zahtev alokatoru je drugačiji. Test: <code>other_ways_ask_for_a_plain_block</code>.</p>`],
    ],
    frames({ n }) {
      const T = (len, o) => v("taken", `ptr, len ${len}, cap 8`, { to: "h", ...o }), W = (k, o) => v("writes", k, { size: 8, ...o });
      const block = (cells, on, o) => ({ id: "h", title: "8 bajtova", cells, cap: 8, on, ...o });
      const cells = (k) => upto(8).map((i) => (i < k ? "0" : "?")), old = (k) => range(k, 8, "ghost");
      const seats = (k) => upto(8).map((i) => (i < k ? "1" : "0"));
      const f = [begin(`Treba tabela od osam nula, a onda će se u njoj označiti ${n === 1 ? "jedno sedište" : `prva ${n} sedišta`}. Broje se upisi.`),
        { stack: [run(T(0, ON), W(0, ON))], heap: [block(cells(0), old(0))], count: [1, 0], hl: ["Vec::with_capacity(SEATS);"], say: `Blok je dobijen, a dužina je 0. Upitnici su bajtovi koje je ostavio neko pre nas, i njihova vrednost ne znači ništa.` }];
      for (const k of [1, 2]) f.push({ stack: [run(T(k, ON), W(k, ON))], heap: [block(cells(k), { ...old(k), [k - 1]: "active" })], count: [1, 0], hl: ["taken.push(0);"], say: k === 1 ? `Prva nula. Tek sada sme da se čita prvo mesto.` : `Druga, na isti način.` });
      f.push({ stack: [run(T(8, ON), W(8, ON))], heap: [block(cells(8), range(2, 8, "active"))], count: [1, 0], hl: ["while taken.len() < SEATS {"], say: `I tako do kraja. Osam upisa, a nijedno sedište još nije označeno: <b>program je samo namestio početno stanje</b>.` });
      for (const k of upto(n)) f.push({ stack: [run(T(8), W(9 + k, ON))], heap: [block(seats(k + 1), { [k]: "active" })], count: [1, 0], hl: ["*seat = 1;"], say: k === 0 ? `Sada pravi posao. Preko nule koja je upravo upisana ide jedinica.` : `Sedište ${k + 1}, isto tako.` });
      f.push({ stack: [], heap: [block(seats(n), {}, FREED)], count: [1, 1], answer: String(8 + n), hl: [START], say: `Upisa je bilo ${code(8 + n)}, a korisnih ${code(n)}. Ako bi blok već stigao pun nula, prvih osam ne bi trebalo.` });
      return f;
    },
  };

  // ---------- 2. zahtev za nulama ----------
  const ASK = "traženo: alloc_zeroed", PLAIN = "traženo: alloc, pa četiri upisa";
  const byMacro = {
    id: "makro", tab: "2. vec![0; n]", name: "vec![0; n]", file: "by_macro", title: "Četiri niza nula, a dva različita zahteva", ...pic(410),
    lead: "Alokator ume da primi i drugačiji zahtev: daj blok u kome su već nule. Ovaj program broji koliko je puta tako zamoljen. Sva četiri niza izgledaju kao nizovi nula, ali ne prolaze svi.",
    pro: "Program ne upisuje nijednu nulu; to prepušta onome ko možda već zna da su tu", con: "Važi samo kad je cela vrednost od samih nultih bitova, i samo za tipove koje biblioteka poznaje",
    article: [
      ["Šta prolazi kao nula", `<table><thead><tr><th>vrednost u vec![x; n]</th><th>zahtev</th></tr></thead><tbody>
        <tr><td><code>0</code>, <code>0.0</code>, <code>false</code>, <code>'\\0'</code>, <code>Wrapping(0)</code></td><td><code>alloc_zeroed</code></td></tr>
        <tr><td><code>(0, 0)</code>, <code>[0; 16]</code></td><td><code>alloc_zeroed</code></td></tr>
        <tr><td><code>None</code> za <code>Option&lt;Box&lt;u32&gt;&gt;</code>, <code>Option&lt;NonZeroU32&gt;</code>, <code>Option&lt;u32&gt;</code></td><td><code>alloc_zeroed</code></td></tr>
        <tr><td><code>1</code>, <code>-0.0</code>, <code>Some(0)</code></td><td><code>alloc</code></td></tr>
        <tr><td><code>[0; 17]</code>, sopstvena struktura, <code>Vec::new()</code></td><td><code>alloc</code></td></tr></tbody></table>
        <p>Svaki red čuva test <code>which_values_count_as_zero</code>. To je ponašanje biblioteke u izdanju 1.91.1, a ne obećanje. Dokumentacija za ${doc("std/macro.vec.html", "vec!")} o ovome ne govori ništa.</p>`],
      ["Zašto ne prolazi sopstvena struktura", `<p>${code("Points(0)")} u memoriji jeste četiri nulta bajta. Ali prečica postoji samo za tipove koje biblioteka unapred poznaje, a tuđu strukturu ne poznaje. Ko ima veliku tabelu, može da drži ${code("Vec<u32>")}, a da ${code("Points")} pravi pri čitanju.</p>`],
      ["Zašto ne prolazi -0.0", `<p>Poređenje kaže da su ${code("0.0")} i ${code("-0.0")} jednaki, ali im se razlikuje prvi bit, onaj za znak. U memoriji je ${code("-0.0f32")} broj ${code("0x80000000")}. Test: <code>minus_zero_is_not_all_zero_bits</code>.</p>`],
      ["Kako program broji", `<p>${code("Watching")} je alokator celog programa: svaki zahtev prođe kroz njega, a on ga preda sistemskom. Brojač je poseban za svaku nit. Kako se takav alokator pravi, i šta se pokvari ako mu se izostavi ${code("alloc_zeroed")}: <a href="../counting_allocator/index.html">Counting allocator</a>.</p>`],
    ],
    frames({ n }) {
      const over = Math.max(0, n - 3), P = (name, o) => v(name, "ptr, len 4, cap 4", { to: name, ...o });
      const B = (name, cell, zero, o) => ({ id: name, title: `niz ${name}: 16 bajtova`, cells: Array(4).fill(cell), text: zero ? ASK : PLAIN, ...o });
      const lit = (state) => ({ on: range(0, 4, state) });
      const O = (o) => v("over", over, { size: 4, ...o }), Z = (k, o) => ({ count: [k, 0, o] });
      const ok = "found", bad = "active";
      const a = B("a", "0", true), b = B("b", over, over === 0), c = B("c", "-0", false), d = B("d", "P0", false), seen = (k) => `od toga sa nulama ${k}`, two = over ? 1 : 2;
      return [begin(`U ovom programu svaki zahtev za memorijom prolazi kroz ${code("Watching")}. Pitanje je koliko će od četiri niza biti traženo rečima „daj mi nule“.`),
        { stack: [run(P("a", ON))], heap: [{ ...a, ...lit(ok) }], ...Z(1, seen(1)), hl: ["let a = vec![0u32; 4];"], say: `Obična nula. ${code("vec!")} pogleda vrednost, vidi da su svi njeni bitovi nula, i traži blok koji je već takav. Sam ne upisuje ništa.` },
        { stack: [run(P("a"), O(ON))], heap: [a], ...Z(1, seen(1)), hl: ["let over = n.saturating_sub(3) as u32;"], say: `Koliko je preko dozvoljena tri? Prevodilac to ne može da zna, jer ${code("n")} stiže spolja. Ovde je ${code(over)}.` },
        { stack: [run(P("a"), O(), P("b", ON))], heap: [a, { ...b, ...lit(over ? bad : ok) }], ...Z(2, seen(two)), hl: ["let b = vec![over; 4];"], say: over ? `Vrednost je ${code(over)}, pa nule ne pomažu. Traži se običan blok, i broj se upisuje na svako mesto.` : `Opet nule od alokatora. Dakle, provera se radi <b>dok program radi</b>, nad pravom vrednošću, a ne po tome šta piše u kodu. Za ${code("n = 4")} bi ishod bio drugačiji.` },
        { stack: [run(P("a"), O(), P("b"), P("c", ON))], heap: [a, b, { ...c, ...lit(bad) }], ...Z(3, seen(two)), hl: ["let c = vec![-0.0f32; 4];"], say: `Nula sa minusom. Za poređenje je jednaka nuli, ali joj je prvi bit jedinica. Mora da se upiše.` },
        { stack: [run(P("a"), O(), P("b"), P("c"), P("d", ON))], heap: [a, b, c, { ...d, ...lit(bad) }], ...Z(4, seen(two)), hl: ["let d = vec![Points(0); 4];"], say: `${code("Points(0)")}, na slici P0, u memoriji jesu četiri nulta bajta. Ali biblioteka za ovaj tip to ne proverava, pa ga prepisuje mesto po mesto.` },
        { stack: [], heap: [a, b, c, d].map((x) => ({ ...x, ...FREED })), count: [4, 4, seen(two)], answer: `${two} od 4`, hl: ['format!("{} od 4", ZEROED.get())'], say: `Zahteva za nulama: ${code(two)}. Kod malih nizova to nije bitno. Kod velikog odlučuje da li će neko odmah proći kroz ceo blok.` },
      ];
    },
  };

  // ---------- 3. isti blok opet ----------
  const reused = {
    id: "ponovo", tab: "3. Isti blok opet", name: "Isti blok opet", file: "reused", title: "Isti zahtev, a neko ipak mora da briše", ...pic(292),
    lead: "Ko zapravo obezbedi nule? Mali alokator od nule pokazuje oba slučaja. Njegov prostor je stigao prazan, ali deo koji je neko već koristio više nije prazan.",
    pro: "Alokator briše samo ono što je neko stvarno koristio", con: "U petlji koja stalno traži i vraća istu veličinu, briše se svaki put",
    article: [
      ["Šta je ovde model", `<p>${code("Pool")} je pojednostavljen alokator: jednaki delovi, i najviše jedan vraćen. Jedino što pamti jeste dokle je izdavao. Iza te granice niko nije pisao, i tu nule ne treba proveravati.</p>`],
      ["Isto se vidi i kod pravog", `<p>Test <code>a_reused_block_is_already_touched</code> dvaput traži tabelu iz poslednjeg programa, a između ta dva puta napuni i vrati blok iste veličine. Prvi put se na upise čeka, jer je memorija nova. Drugi put čekanja nema: dobijen je korišćen blok, i alokator je kroz njega već prošao da bi ga obrisao.</p>`],
      ["Kad se blok vraća pravo sistemu", `<p>Alokator na ovom računaru (glibc) za veliki zahtev uzme memoriju pravo od sistema, i pri oslobađanju mu je vrati. Tada je svaki sledeći blok nov i prazan. Šta je „veliko“, ne stoji: počinje od 128 KiB, a svaki put kad se oslobodi veći blok, granica se podigne na njegovu veličinu, najviše do 32 MiB. To piše u <a href="https://man7.org/linux/man-pages/man3/mallopt.3.html" target="_blank" rel="noopener">mallopt(3)</a>. Zato se u petlji i niz od 10 MB posle prvog kruga dobija iz već korišćene memorije.</p>`],
      ["Šta sledi za petlju", `<p>Ako program u svakom krugu pravi novu tabelu nula, brisanje se plaća u svakom krugu, ko god da ga radi. Tada je svejedno i da se zadrži isti ${code("Vec")}, pa obriše sa ${code("fill(0)")}. Još bolje je obrisati samo mesta koja su menjana, ako se zna koja su. O zadržavanju: <a href="../vec_reuse/index.html">Reusing a Vec</a>.</p>`],
    ],
    frames({ n }) {
      const bytes = Array(8).fill("0");
      const S = (fresh, free, o = {}) => [v("pool.bytes", "ptr, len 8, cap 8", { to: "h", size: 24 }), v("pool.size", n, { size: 8 }), v("pool.fresh", fresh, { size: 8, ...o.fresh }), v("pool.free", free == null ? "None" : `Some(${free})`, { size: 16, ...o.free })];
      const heap = (cells, on, o) => [{ id: "h", title: "naš prostor: 8 bajtova", cells: [...cells], cap: 8, on, ...o }];
      const first = (o) => v("first", 0, { size: 8, ...o }), a = v("a", 0, { size: 8 }), second = (o) => v("second", n, { size: 8, ...o }), third = (o) => v("third", 0, { size: 8, ...o });
      const F = (say, stack, h, hl, o = {}) => ({ stack: [run(...stack)], heap: h, count: [1, 0], hl: [hl].flat(), say, ...o });
      const f = [begin(`Traže se tri dela puna nula, svaki od ${n === 1 ? "jednog bajta" : `${n} bajta`}. Prvi će u međuvremenu biti korišćen i vraćen.`),
        F(`Prostor je stigao prazan. ${code("fresh")} kaže odakle niko ništa nije dobio: od početka.`, S(0, null, { fresh: ON }), heap(bytes, range(0, 8, "ghost")), "let mut pool = Pool {"),
        F(`Vraćenog dela nema, pa se izdaje sledeći nov, a granica se pomera. Upisano nula: ${code(0)}. <b>Alokator zna</b> da su već tu.`, [...S(n, null, { fresh: ON }), a, first(ON)], heap(bytes, { ...range(n, 8, "ghost"), ...range(0, n, "found") }), ["self.fresh += self.size;", "(at, 0)"])];
      bytes.fill("7", 0, n);
      f.push(F(`Vlasnik koristi svoj deo i upisuje sedmice.`, [...S(n, null), a, first()], heap(bytes, { ...range(n, 8, "ghost"), ...range(0, n, "active") }), "pool.bytes[a..a + n].fill(7);"));
      f.push(F(`Vraća ga. Sedmice ostaju, jer vraćanje samo zapamti mesto. Da se ovde briše, briše se i za one koji nule nisu tražili.`, [...S(n, 0, { free: ON }), a, first()], heap(bytes, { ...range(n, 8, "ghost"), ...range(0, n, "compare") }), "self.free = Some(at);"));
      bytes.fill("0", 0, n);
      f.push(F(`Drugi zahtev dobija vraćen deo. U njemu su tuđe sedmice, pa alokator upisuje nule: ${code(n)}. Pozivalac to ne vidi. Poziv je isti, a <b>posla je ovog puta bilo</b>.`, [...S(n, null, { free: ON }), first(), second(ON)], heap(bytes, { ...range(n, 8, "ghost"), ...range(0, n, "active") }), "self.bytes[at..at + self.size].fill(0);"));
      f.push(F(`Treći zahtev: vraćenog dela više nema, pa se opet izdaje nov. ${2 * n < 8 ? `Netaknuto je sada tek od mesta ${2 * n}.` : "Prostor je sada izdat do kraja."} Upisano nula: ${code(0)}.`, [...S(2 * n, null, { fresh: ON }), second(), third(ON)], heap(bytes, { ...range(0, n, "seen"), ...range(2 * n, 8, "ghost"), ...range(n, 2 * n, "found") }), "let (_c, third) = pool.alloc_zeroed();"));
      f.push({ stack: [], heap: heap(bytes, {}, FREED), count: [1, 1], answer: `0 ${n} 0`, hl: ['format!("{first} {second} {third}")'], say: `Tri ista zahteva, a cena je bila ${code(`0, ${n}, 0`)}. ${code("alloc_zeroed")} ne znači „besplatno“, nego: <b>neka briše onaj ko zna da li treba</b>.` });
      return f;
    },
  };

  // ---------- 4. prvi upis ----------
  const LEN = 65 * 1024, SKIP = 1020, MEM = 324;
  const firstWrite = {
    id: "prvi_upis", tab: "4. Prvi upis", name: "Upis u svaku stranicu", file: "first_write", title: "Niz je stigao odmah, a račun stiže kasnije", height: MEM + LC.lifeline.height(4),
    lead: "Kad ni alokator ni program ne upisuju nule, ko onda? Sistem, i to tek kad neko prvi put upiše nešto na stranicu. Program broji koliko je puta morao da ga sačeka.",
    pro: "Stranica na koju se nikad ne upiše ne košta ništa", con: "Čekanje se preseli iz jednog reda, gde bi se očekivalo, u sve prve upise",
    article: [
      ["Kako program to zna", `<p>Kad procesor naiđe na stranicu koja nema svoje mesto u RAM-u, stane i pozove sistem. To je <i>page fault</i>. Linux ih broji za svaku nit, i broj piše u <code>/proc/thread-self/stat</code>, u polju <code>minflt</code>. Funkcija ${code("faults")} ga pročita pre i posle upisa, a razlika je broj čekanja. Zašto stranice stižu tek na dodir, i šta je tabela stranica: <a href="../virtual_memory/index.html">Virtual memory and pages</a>.</p>`],
      ["Zašto merenje samo jednog reda vara", `<p>Ko izmeri samo ${code("vec![0; n]")}, dobiće gotovo nulu za bilo koju veličinu. Ko izmeri samo obradu, dobiće i dodelu stranica koju obrada nije tražila. Pošteno je meriti oba zajedno, onako kako ih program koristi. Tabela u poslednjem tabu ima obe kolone.</p>`],
      ["Kad je odlaganje loše", `<p>Program koji ne sme da zastane usred posla, na primer obrada zvuka, platiće ove prve upise baš tamo gde smetaju. On će tabelu radije popuniti unapred: posao je isti, ali se obavi pre nego što je hitno.</p>`],
      ["Kad je odlaganje dobitak", `<p>Velika tabela od koje se koristi mali deo: oznake viđenih brojeva, retka mreža, bafer najveće dozvoljene poruke. Tada se nikad ne dodirne većina stranica. Ručno punjenje bi ih dodirnulo sve, samo da upiše nule koje bi i tako stigle.</p>`],
      ["Šta zavisi od računara", `<p>Broj čekanja je tačan za Linux sa stranicom od 4096 bajtova i za blok od 260 KiB. Za mnogo veći blok sistem ume da odjednom dodeli 2 MiB, pa je čekanja manje, a svako duže. I ovo važi samo za blok koji je tek stigao od sistema; zato test program pušta u novom procesu.</p>`],
    ],
    frames({ n }) {
      const cols = [...upto(n), ...upto(n)].map((i) => `str. ${i + 1}`), life = (at) => ({ life: { title: "upisi redom", legend: "čeka: stranicu tek dodeljuje sistem", cols, at, rows: upto(4).map((r) => ({ name: r < n ? `stranica ${r + 1}` : "–", parts: cols.map((_, c) => (r < n && c % n === r ? (c < n ? "čeka" : "odmah") : null)) })) } });
      const T = (o) => v("table", `ptr, len ${LEN}, cap ${LEN}`, { to: "h", ...o }), skip = (o) => v("skip", SKIP, { size: 8, ...o }), first = (o) => v("first", n, { size: 8, ...o }), second = (o) => v("second", 0, { size: 8, ...o });
      const heap = (value, k, old, on = {}, o) => [{ id: "h", title: "table: 8 od 64 stranice", cells: upto(8).map((i) => (i < k ? value : i < n && old ? old : "0")), cap: 8, on: { ...range(old ? n : k, 8, "ghost"), ...on }, ...o }];
      const W = (value, page) => ({ name: "write", vars: [v("pages", `ptr, len ${LEN - SKIP}`, { to: "h", borrow: true }), v("value", value, { size: 4 }), v("page", page, { size: 16, ...ON })] });
      const f = [begin(`Tabela od 65 stranica po 4096 bajtova. Koristiće se ${n === 1 ? "samo jedna stranica" : `samo ${n} stranice`}, i to dvaput.`, life(-1)),
        { stack: [run(T(ON))], heap: heap("0", 0), count: [1, 0], ...life(-1), hl: ["let mut table = vec![0u32; SIZE];"], say: `Traženo je 260 KiB nula, i dobijeno je odmah. Niko ih nije upisao: isprekidane stranice postoje samo kao obećanje.` },
        { stack: [run(T(), skip(ON))], heap: heap("0", 0), count: [1, 0], ...life(-1), hl: ["let skip = table.as_ptr().align_offset(PAGE);"], say: `Blok ne počinje na granici stranice, jer pred njim stoji 16 bajtova alokatora. Do prve cele stranice ima ${code(SKIP)} brojeva, i oni se preskaču.` }];
      for (const i of upto(n)) f.push({ stack: [run(T(), skip()), W(1, `stranica ${i + 1}`)], heap: heap("1", i + 1, null, { [i]: "active" }), count: [1, 0], ...life(i), hl: ["page[0] = value;"], say: i === 0 ? `Upisuje se jedan broj. Za ovu stranicu to je prvi put, pa program <b>staje</b>, a sistem joj nalazi mesto i puni je nulama. Tek onda jedinica legne na svoje mesto.` : `Nova stranica, novo čekanje. Do sada ih je ${code(i + 1)}.` });
      f.push({ stack: [run(T(), skip(), first(ON))], heap: heap("1", n), count: [1, 0], ...life(n - 1), hl: ["let first = write("], say: `Upisano je brojeva: ${code(n)}, a čekanja je isto toliko, ${code(n)}. Red sa ${code("vec!")} je izgledao besplatno, a račun je stigao ovde.` });
      f.push({ stack: [run(T(), skip(), first()), W(2, n === 1 ? "stranica 1" : `stranice 1–${n}`)], heap: heap("2", n, "1", range(0, n, "active")), count: [1, 0], ...life(2 * n - 1), hl: ["page[0] = value;"], say: `Isti upisi još jednom, sa dvojkom. Stranice sada imaju svoje mesto, i ne čeka se nijednom.` });
      f.push({ stack: [run(T(), skip(), first(), second(ON))], heap: heap("2", n, "1"), count: [1, 0], ...life(2 * n - 1), hl: ["let second = write("], say: `Drugi prolaz: ${code(0)} čekanja. Isti kod nad istom tabelom ima dve različite cene, zavisno od toga ko je prvi.` });
      f.push({ stack: [], heap: heap("2", n, "1", {}, FREED), count: [1, 1], ...life(2 * n), answer: `${n} 0`, hl: ['format!("{first} {second}")'], say: `Dodirnuto je stranica: ${code(n)} od 64. Ručno punjenje bi čekalo na sve.` });
      return f;
    },
    draw: (f) => [...LC.memory(f, MEM), ...LC.lifeline(f.life, MEM)],
  };

  LC.start({
    title: "Zeroed allocation", group: "Heap", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "Ko upisuje nule u vec![0; n]: program, alokator ili sistem, za koje vrednosti prečica važi, i kada se odloženi posao ipak plati. Sa merenjem.",
    main: { param: "n", arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "n", size: 4 }],
      presets: [{ label: "Tri", values: { n: "3" } }, { label: "Četiri: over više nije nula", values: { n: "4" } }, { label: "Jedan", values: { n: "1" } }],
      parse({ n }) {
        if (!/^\s*[1-4]\s*$/.test(n)) throw new Error("Broj od 1 do 4: zauzeta sedišta, vrednost u drugom programu, veličina dela, pa broj stranica.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 4) }),
      valid: ({ n }, answer, { id }) => answer === { rucno: String(8 + n), makro: n > 3 ? "1 od 4" : "2 od 4", ponovo: `0 ${n} 0`, prvi_upis: `${n} 0` }[id],
    },
    scenes: [byHand, byMacro, reused, firstWrite],
    compare: {
      tab: "Pravila", nLabel: "bajtova", layouts: [["nule", "niz od n nula"]], race: [1000000, 10000000, 30000000],
      benchNote: "Svaki poziv napravi niz, uradi šta piše i oslobodi ga. Kod programa 1, 2 i 4 blok svaki put stigne od sistema i odmah mu se vrati (promenljiva okruženja <code>MALLOC_MMAP_THRESHOLD_</code>), i zato te kolone počinju od milion bajtova: manji blok staje u prostor koji alokator ionako drži. Program 3 je običan <code>vec![0; n]</code> u petlji, bez podešavanja. Program 4 posle <code>vec![0; n]</code> upiše po jedan bajt na svaku stranicu. Medijana 11 krugova od po najmanje 20 ms, svako merenje u novom procesu, <code>cargo run --release</code>, mereno dvaput. Nanosekunde važe za ovaj računar; bitni su odnosi.",
      verdictTitle: "Traži nule, a ne prazan blok koji ćeš puniti",
      verdict(bench, num) {
        const T = bench.nule, r = (x) => num(Math.round(x * 10) / 10), t = (x) => (x < 1000 ? `${r(x)} ns` : x < 1e6 ? `${r(x / 1e3)} µs` : `${r(x / 1e6)} ms`), at = (n) => T.find((x) => x.n === n), big = at(30000000), small = at(1000), ten = at(10000000);
        return `<p>Blok koji tek stiže od sistema:</p>
          <table><thead><tr><th>bajtova</th><th>ručno</th><th>vec![0; n]</th><th>uz upis u svaku stranicu</th><th>ručno, pa upis svega</th><th>vec![0; n], pa upis svega</th></tr></thead><tbody>
          ${T.filter((x) => x.by_macro != null).map((x) => `<tr><td>${num(x.n)}</td>${["by_hand", "by_macro", "first_write", "hand_full", "macro_full"].map((k) => `<td>${t(x[k])}</td>`).join("")}</tr>`).join("")}</tbody></table>
          <p>Ista dva načina u petlji, gde alokator izdaje blok koji je upravo vraćen:</p>
          <table><thead><tr><th>bajtova</th><th>ručno</th><th>vec![0; n]</th></tr></thead><tbody>${T.map((x) => `<tr><td>${num(x.n)}</td><td>${t(x.hand_reused)}</td><td>${t(x.reused)}</td></tr>`).join("")}</tbody></table>
          <ul><li><b>Nov, veliki blok:</b> ${num(big.n)} bajtova nula stigne za ${t(big.by_macro)}, a ručno za ${t(big.by_hand)}.</li>
          <li><b>Račun stiže kasnije:</b> čim se na svaku stranicu upiše po jedan bajt, isti niz košta ${t(big.first_write)}. Veći deo vremena ode na dodelu stranica, a ne na upis nula: u već korišćen blok od ${num(ten.n)} bajtova nule se upišu za ${t(ten.hand_reused)}, a u nov za ${t(ten.by_hand)}.</li>
          <li><b>U petlji prednosti nema:</b> korišćen blok neko mora da obriše, pa su od deset hiljada bajtova naviše obe kolone iste. Mali blok zna i da izgubi: za ${num(small.n)} bajtova ${code("vec![0; n]")} traje ${t(small.reused)}, a ručno punjenje ${t(small.hand_reused)}.</li>
          <li><b>Pravilo:</b> piši ${code("vec![0; n]")}. Kraće je, i dobija kad god sme. Ne računaj da je besplatno.</li></ul>`;
      },
      article: [
        ["Tri mogućnosti za istu nulu", `<table><thead><tr><th>ko upisuje</th><th>kada</th><th>koliko</th></tr></thead><tbody>
          <tr><td>program</td><td>odmah: ${code("with_capacity")} pa punjenje, ili vrednost koja nije nula</td><td>ceo niz</td></tr>
          <tr><td>alokator</td><td>odmah: ${code("alloc_zeroed")}, a blok je već korišćen</td><td>ceo niz</td></tr>
          <tr><td>sistem</td><td>pri prvom upisu na stranicu: ${code("alloc_zeroed")}, a blok je nov</td><td>samo dodirnute stranice</td></tr></tbody></table>
          <p>Izbor između druge dve nije u rukama programa. U njegovim rukama je samo da ne izabere prvu bez potrebe.</p>`],
        ["Kada ručno punjenje ipak treba", `<ul><li><b>Početna vrednost nije nula.</b> Tabela rastojanja koja kreće od ${code("u32::MAX")} mora da se upiše. Ponekad može da se izabere drugo značenje, tako da nula znači „nema“, ali samo ako kod time ne postane nejasniji.</li><li><b>Podaci odmah stižu.</b> Ako se svaki element ionako računa, ${code("(0..n).map(f).collect()")} upiše svaki bajt jednom, bez nula ispod.</li><li><b>Zastoj usred posla nije dozvoljen.</b> Tada se stranice dodirnu unapred.</li></ul>`],
        ["Kutija bez puta preko stack-a", `<p>${code("vec![0; n].into_boxed_slice()")} daje ${code("Box<[T]>")} u istom bloku, sa istim nulama (test <code>a_boxed_slice_keeps_the_zeros</code>). ${code("Box::new([0; N])")} traži običan blok, a niz ume prvo da nastane na stack-u: <a href="../large_arrays/index.html">Large arrays and the stack</a>.</p>`],
        ["Povezane stranice", `<ul><li><a href="../virtual_memory/index.html"><b>Virtual memory and pages</b></a>: šta je stranica, i koliko ih je u RAM-u posle nula, a koliko posle jedinica.</li>
          <li><a href="../allocator/index.html"><b>What the allocator does</b></a>: zašto u vraćenom bloku ostaju stari bajtovi.</li>
          <li><a href="../counting_allocator/index.html"><b>Counting allocator</b></a>: kako se vidi šta program stvarno traži.</li>
          <li><a href="../vec_growth/index.html"><b>Vec growth and reallocation</b></a>: ${code("with_capacity")} kada se niz puni redom.</li>
          <li><a href="../cache_levels/index.html"><b>Cache levels</b></a>: zašto i brisanje velikog bloka po bajtu traje duže nego brisanje malog.</li></ul>`],
        ["Dokumentacija", `<p>${doc("std/alloc/trait.GlobalAlloc.html#method.alloc_zeroed", "GlobalAlloc::alloc_zeroed")}, ${doc("std/macro.vec.html", "vec!")}, <a href="https://rust-lang.github.io/rust-clippy/stable/index.html#slow_vector_initialization" target="_blank" rel="noopener">slow_vector_initialization</a>, <a href="https://man7.org/linux/man-pages/man5/proc_pid_stat.5.html" target="_blank" rel="noopener">proc_pid_stat(5)</a> i <a href="https://man7.org/linux/man-pages/man3/mallopt.3.html" target="_blank" rel="noopener">mallopt(3)</a>.</p>`],
      ],
    },
  });
})();
