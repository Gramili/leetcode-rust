// Mutable sub-slices: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true }, OVER = { moved: "više ne treba" };
  const START = "pub fn run(nums: &[i32]) -> String {", COPY = "let mut v = nums.to_vec();", MID = "let mid = v.len() / 2;", SHOW = 'format!("{v:?}")';
  const list = (a) => `[${a.join(", ")}]`;
  const V = (n, o) => v("v", `ptr, len ${n}, cap ${n}`, { to: "h", ...o });
  const block = (a, o = {}) => ({ id: "h", title: `brojevi, ${a.length} × 4 bajta`, cells: a, ...o });
  /** Deo niza: adresa mesta `at` i dužina. */
  const part = (name, at, len, o = {}) => v(name, `ptr, len ${len}`, { to: "h", off: 4 * at, borrow: true, ...o });
  const span = (from, to, state) => Object.fromEntries(Array.from({ length: to - from }, (_, i) => [from + i, state]));
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const begin = (say) => ({ stack: [run()], heap: [], count: [0, 0], hl: [START], say });
  const made = (a, say) => ({ stack: [run(V(a.length, ON))], heap: [block(a)], count: [1, 0], hl: [COPY], say });
  const end = (a, answer, say, hl = SHOW) => ({ stack: [], heap: [block(a, FREED)], count: [1, 1], answer, hl: [hl], say });
  const numbers = (k) => `${k} ${k === 1 ? "broj" : k < 5 ? "broja" : "brojeva"}`;

  const E499 = "E0499: v je već pozajmljen za pisanje", R1 = "let left = &mut v[..mid];", R2 = "let right = &mut v[mid..];";
  const ranges = {
    id: "greska", tab: "1. E0499", name: "Dva opsega", file: "two_ranges", fails: "E0499", title: "Dva dela, a za prevodioca dvaput isti niz", ...pic(290),
    lead: "Levoj polovini niza treba dodati broj iz desne. Najkraći zapis su dva opsega, <code>..mid</code> i <code>mid..</code>. Mi vidimo da se ne dodiruju, a prevodilac ne.",
    pro: "Dva prava pisanja nad istim mestom ne mogu da nastanu", con: "Odbija se i raspored koji je ispravan",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0499]: cannot borrow \`v\` as mutable more than once at a time</code>. Podvučeno je samo <code>v</code>, bez opsega. Odmah ide i predlog: <code>use \`.split_at_mut(position)\` to obtain two mutable non-overlapping sub-slices</code>.</p>`],
      ["Zašto ne uporedi opsege", `<p><code>&amp;mut v[..mid]</code> je poziv metode, <code>v.index_mut(..mid)</code>, a ona u potpisu traži <code>&amp;mut</code> na <b>ceo</b> <code>v</code>. Šta će sa opsegom uraditi, iz potpisa se ne vidi. Zato <code>v</code> ostaje zauzet dok god se <code>left</code> koristi.</p><p>Ne pomaže ni kad su granice upisane u kod: <code>&amp;mut a[..2]</code> i <code>&amp;mut a[2..]</code> nad običnim nizom daju istu grešku.</p>`],
      ["Kod polja strukture to radi", `<p>Dva različita polja smeju da se pozajme istovremeno, jer imaju imena poznata pri prevođenju. To je <a href="../../rust_patterns/split_borrows/index.html">Split borrows</a>. Mesto u nizu je broj, i zna se tek dok program radi.</p>`],
      ["Kad druga pozajmica ne treba", `<p>Ako je iz desnog dela potreban samo jedan broj, dovoljno je <code>let x = v[mid]; v[0] += x;</code>. Broj se prepiše i pozajmica je gotova pre upisa. Zamenu dva elementa radi <code>v.swap(i, j)</code>; to je nacrtano na stranici <a href="../take_replace_swap/index.html#elementi">Take, replace and swap</a>.</p>`],
    ],
    frames({ nums: a }) {
      const n = a.length, m = n >> 1, M = v("mid", m), L = (o) => part("left", 0, m, o), E = { error: E499 };
      return [
        begin("Prazan okvir."),
        made(a, `${code("v")} je vlasnik jednog bloka u kome su svi brojevi, jedan do drugog.`),
        { stack: [run(V(n), v("mid", m, ON))], heap: [block(a)], count: [1, 0], hl: [MID], say: `Granica je na mestu ${code(m)}. Levo su ${numbers(m)}, a desno ${numbers(n - m)}.` },
        { stack: [run(V(n), M, L(ON))], heap: [block(a, { on: span(0, m, "active") })], count: [1, 0], hl: [R1], say: `Prva pozajmica: adresa početka i dužina ${code(m)}. Pokazuje samo na levi deo, ali prevodilac beleži da je pozajmljen <b>ceo</b> ${code("v")}.` },
        { stack: [run(V(n, BAD), M, L(), part("right", m, n - m, BAD))], heap: [block(a, { on: { ...span(0, m, "active"), ...span(m, n, "found") } })], count: [1, 0], ...E, hl: [R2], say: `Druga pozajmica istog ${code("v")}, dok prva još treba. Na slici se delovi ne dodiruju, ali prevodilac sliku nema: vidi samo dvaput ${code("&mut v")}.` },
        { stack: [run(V(n), M, part("left", 0, m + 1, { bad: true, ...BAD }), part("right", m, n - m, { bad: true, ...BAD }))], heap: [block(a, { on: { ...span(0, m, "active"), [m]: "compare", ...span(m + 1, n, "found") } })], count: [1, 0], ...E, answer: "ne prevodi se: E0499", hl: ["left[0] += right[0];"], say: `Ovo je greška od koje se brani. Da u prvom opsegu piše ${code("..mid + 1")}, mesto ${code(m)} bi bilo u oba dela, i dva prava pisanja bi vodila na isti broj.` },
      ];
    },
  };

  const SPLIT = "let (left, right) = v.split_at_mut(mid);";
  const halves = {
    id: "podela", tab: "2. split_at_mut", name: "Dva dela", file: "halves", title: "Jedna pozajmica, dva pokazivača", ...pic(290),
    lead: "<code>split_at_mut(mid)</code> pozajmi ceo niz jednom, a vrati dva pogleda: prvih <code>mid</code> elemenata i sve ostale. Oba pokazuju u isti blok, i oba smeju da pišu.",
    pro: "Oba dela se menjaju u isto vreme, bez kopije", con: "Mesta u desnom delu se broje od nule, pa se lako pogreši za mid",
    article: [
      ["Šta je na stack-u", `<p>Dva para brojeva, adresa i dužina, ukupno 32 bajta. Desna adresa je tačno kraj levog dela, i između njih nema razmaka. Test <code>two_views_into_one_block</code> poredi te adrese sa adresom celog niza.</p>`],
      ["Ko garantuje da se ne preklapaju", `<p>Sama funkcija. Proveri da <code>mid</code> nije veći od dužine, pa obe adrese izračuna iz istog broja. Iznutra je to <code>unsafe</code>, a spolja se ne može pogrešno upotrebiti. Kako se takva funkcija piše: <a href="../../rust_patterns/safe_unsafe/index.html">Safe wrapper around unsafe</a>.</p>`],
      ["Koje podele smeju", `<p>I <code>0</code> i <code>v.len()</code> su ispravne, i tada je jedan deo prazan. Preko toga je panika sa porukom <code>mid &gt; len</code>. Kad granica stiže iz unosa, <code>split_at_mut_checked</code> umesto panike vraća <code>None</code>. Testovi: <code>where_a_split_may_be</code> i <code>a_split_past_the_end_panics</code>.</p>`],
      ["Mesta u desnom delu", `<p><code>right[0]</code> je <code>v[mid]</code>. Ko u desnom delu napiše mesto iz celog niza, dobije pogrešan broj ili paniku.</p>`],
      ["Deo može ponovo da se deli", `<p><code>right.split_at_mut(1)</code> daje još dva dela, a kad se oni više ne koriste, <code>right</code> je opet ceo. To je kraća pozajmica kroz postojeću: <a href="../reborrowing/index.html">Reborrowing</a>. Test: <code>a_part_can_be_split_again</code>.</p>`],
    ],
    frames({ nums: a }) {
      const n = a.length, m = n >> 1, M = v("mid", m), b = a.map((x, i) => (i ? x : x + a[m])), c = b.map((x, i) => (i === m ? 0 : x));
      const both = { ...span(0, m, "active"), ...span(m, n, "found") };
      return [
        begin("Isti zadatak: levi deo dobija broj iz desnog."),
        made(a, `Jedan blok, jedan vlasnik.`),
        { stack: [run(V(n), v("mid", m, ON))], heap: [block(a)], count: [1, 0], hl: [MID], say: `Granica je ista kao u prvom programu.` },
        { stack: [run(V(n), M, part("left", 0, m, ON), part("right", m, n - m, ON))], heap: [block(a, { on: both })], count: [1, 0], hl: [SPLIT], say: `Jedan poziv vrati oba dela. Levi počinje na mestu 0, a desni ${code(4 * m)} bajtova dalje. Brojač ispod slike se nije pomerio: ništa nije prepisano.` },
        { stack: [run(V(n), M, part("left", 0, m, ON), part("right", m, n - m))], heap: [block(b, { on: { 0: "active", [m]: "compare" } })], count: [1, 0], hl: ["left[0] += right[0];"], say: `U istom redu se čita iz desnog i piše u levi: ${code(`${a[0]} + ${a[m]} = ${b[0]}`)}. U prvom programu je ovaj red bio razlog što se ništa nije prevelo.` },
        { stack: [run(V(n), M, part("left", 0, m), part("right", m, n - m, ON))], heap: [block(c, { on: { [m]: "active" } })], count: [1, 0], hl: ["right[0] = 0;"], say: `Piše se i kroz desni. ${code("right[0]")} je u celom nizu mesto ${code(m)}.` },
        { stack: [run(V(n, ON), M, v("left", "", OVER), v("right", "", OVER))], heap: [block(c)], count: [1, 0], hl: [SHOW], say: `Delovi se više ne koriste, pa je ${code("v")} opet slobodan i čita se ceo. Da se ${code("left")} pominje i posle ovoga, ovaj red se ne bi preveo.` },
        end(c, list(c), `Blok pušta ${code("v")}. Delovi su bili samo pogledi i nemaju šta da oslobode.`),
      ];
    },
  };

  const NEXT = "(parts.next(), parts.next())", REST = "if let Some(rest) = parts.next() {";
  const pieces = {
    id: "komadi", tab: "3. chunks_mut", name: "Komadi iste dužine", file: "pieces", title: "Iterator daje deo po deo i pamti ostatak", ...pic(290),
    lead: "<code>chunks_mut(2)</code> deli niz na komade po dva. Svaki <code>next()</code> odseče jedan i preda ga, a iterator zadrži samo ono što je ostalo. Zato komadi smeju da žive zajedno.",
    pro: "Bilo koliko delova, bez računanja granica", con: "Poslednji komad ume da bude kraći",
    article: [
      ["Zašto dva komada smeju odjednom", `<p>Kad je komad jednom predat, iterator ga više nema i ne može ponovo da ga da. Zato <code>a</code> i <code>b</code> ne zavise jedan od drugog, i mogu čak da se skupe u <code>Vec&lt;&amp;mut [i32]&gt;</code>. Test <code>the_last_piece_may_be_shorter</code> to i radi, dok prvi komad još živi.</p>`],
      ["swap_with_slice", `<p>Zameni sadržaj dva isečka, element po element, i traži da su iste dužine; inače je panika. Ovde su oba dužine 2, jer niz na ovoj stranici ima bar četiri broja.</p>`],
      ["Kraći poslednji komad", `<p>Od pet brojeva nastaju komadi 2, 2 i 1. Ako kod očekuje tačno dva broja, tu će pući. <code>chunks_exact_mut</code> daje samo pune, a ostatak se dobija posebno, preko <code>into_remainder()</code>. Više: <a href="../../concepts/chunks.html">chunks</a> i <a href="../../concepts/chunks-exact.html">chunks_exact</a>.</p>`],
      ["Šta nije nacrtano", `<p>Uz ostatak niza iterator pamti i traženu dužinu komada. Na slici je samo ostatak, jer se on menja.</p>`],
      ["iter_mut je isto to, za jedan element", `<p><code>v.iter_mut()</code> daje <code>&amp;mut i32</code> za svako mesto, tačno jednom. Isto pravilo, komadi dužine jedan.</p>`],
    ],
    frames({ nums: a }) {
      const n = a.length, left = n - 4, b = [a[2], a[3], a[0], a[1], ...a.slice(4)], c = b.map((x, i) => (i === 4 ? 0 : x)), P = (at, o) => part("parts", at, n - at, o), len = Math.min(2, left);
      const two = { ...span(0, 2, "active"), ...span(2, 4, "found") }, over = (name) => v(name, "", OVER);
      const f = [
        begin("Ovog puta su potrebni jednaki delovi."),
        made(a, `Brojeva je ${code(n)}.`),
        { stack: [run(V(n), P(0, ON))], heap: [block(a)], count: [1, 0], hl: ["let mut parts = v.chunks_mut(2);"], say: `Iterator još ništa nije podelio. Pamti da ima da podeli ceo niz, dužine ${code(n)}.` },
        { stack: [run(V(n), P(4, ON), part("a", 0, 2, ON), part("b", 2, 2, ON))], heap: [block(a, { on: two })], count: [1, 0], hl: [NEXT], say: `Dva poziva ${code("next()")}, dva komada. Posle svakog se ostatak u ${code("parts")} skrati sa prednje strane. Sada je njegova dužina ${code(left)}.` },
        { stack: [run(V(n), P(4), part("a", 0, 2, ON), part("b", 2, 2, ON))], heap: [block(b, { on: two })], count: [1, 0], hl: ["a.swap_with_slice(b);"], say: `Oba komada se menjaju u istom pozivu. Ovo je funkcija koja <b>mora</b> da dobije dva ${code("&mut")} odjednom.` },
      ];
      if (left) f.push({ stack: [run(V(n), P(4 + len, {}), over("a"), over("b"), part("rest", 4, len, ON))], heap: [block(c, { on: { 4: "active" } })], count: [1, 0], hl: [REST, "rest[0] = 0;"], say: `Treći komad. Dužina mu je ${code(len)}${len === 1 ? ", jer za ceo nije ostalo" : ""}. U njegovo prvo mesto se upisuje 0, a to je mesto 4 u celom nizu.` });
      else f.push({ stack: [run(V(n), P(4, ON), over("a"), over("b"))], heap: [block(c)], count: [1, 0], hl: [REST], say: `Trećeg komada nema: ostatak je dužine 0, pa ${code("next()")} vraća ${code("None")} i blok se preskače.` });
      f.push(end(c, list(c), `Niz se ispiše, i ${code("v")} pušta jedini blok.`));
      return f;
    },
  };

  const ASK = "match v.get_disjoint_mut([0, to]) {", SAME = "isto mesto";
  const byIndex = {
    id: "indeksi", tab: "4. get_disjoint_mut", name: "Mesta iz podataka", file: "by_index", title: "Provera se seli u rad programa", ...pic(290),
    lead: "Nekad se tek iz podataka sazna koja su to dva mesta. <code>get_disjoint_mut</code> ih uporedi dok program radi: ako su različita, vrati oba pogleda, a ako nisu, vrati grešku.",
    pro: "Dva proizvoljna mesta, bez računanja gde da se podeli", con: "Odgovor može da bude i „ne može“, pa ga treba obraditi",
    article: [
      ["Kada se odbija", `<p>U dva slučaja, i greška kaže koji je: <code>OverlappingIndices</code> kad se mesta poklapaju, i <code>IndexOutOfBounds</code> kad je neko van niza. Test: <code>why_places_are_refused</code>. U ovom programu <code>to</code> je ostatak pri deljenju dužinom, pa je uvek u nizu, i ostaje samo prvi slučaj.</p>`],
      ["Od koje verzije", `<p>Postoji od Rusta 1.86. Pre toga se pisalo <code>split_at_mut</code> na većem od dva mesta, pa <code>&amp;mut left[i]</code> i <code>&amp;mut right[0]</code>. To i dalje radi, samo treba posebno misliti na slučaj kad je prvo mesto veće.</p>`],
      ["Prima i opsege", `<p><code>v.get_disjoint_mut([0..2, 3..5])</code> daje dva dela sa razmakom između njih, uz istu proveru.</p>`],
      ["Kad je prostije bez njega", `<p>Za brojeve je dovoljno <code>let x = v[0]; v[to] += x; v[0] = 0;</code>, i tu nema šta da se odbije. Dva pogleda odjednom trebaju kad elementi nisu <code>Copy</code>, na primer kad iz jednog <code>String</code>-a dopisuješ u drugi. Brojevi su ovde da bi slika ostala mala.</p>`],
    ],
    frames({ nums: a }) {
      const n = a.length, to = a[0] % n, TO = v("to", to), A = (o) => v("a", "adresa", { to: "h", borrow: true, ...o }), B = (o) => v("b", "adresa", { to: "h", off: 4 * to, borrow: true, ...o });
      const f = [
        begin("Prvi broj u nizu kaže kom mestu treba da se doda."),
        made(a, `Prvi broj je ${code(a[0])}.`),
        { stack: [run(V(n), v("to", to, ON))], heap: [block(a, { on: { 0: "active" } })], count: [1, 0], hl: ["let to = v[0] as usize % v.len();"], say: `Ostatak pri deljenju dužinom: ${code(`${a[0]} % ${n} = ${to}`)}. Za druge podatke bio bi drugi broj, pa prevodilac unapred ne može da zna ništa o njemu.` },
      ];
      if (!to) return [...f,
        { stack: [run(V(n), v("to", 0, BAD))], heap: [block(a, { on: { 0: "compare" } })], count: [1, 0], hl: [ASK], say: `Traže se mesta 0 i 0. To je <b>jedno</b> mesto, pa dva prava pisanja ne smeju da nastanu. Odgovor je ${code("Err")}, i niz nije ni dodirnut.` },
        end(a, SAME, `Funkcija se vraća ranije. ${code("v")} pušta blok kao i na svakom drugom izlazu.`, "Err(_) => return")];
      const b = a.map((x, i) => (i === to ? x + a[0] : x)), c = b.map((x, i) => (i ? x : 0));
      return [...f,
        { stack: [run(V(n), TO, A(ON), B(ON))], heap: [block(a, { on: { 0: "active", [to]: "found" } })], count: [1, 0], hl: [ASK, "Ok([a, b]) => {"], say: `Mesta 0 i ${code(to)} su različita, i oba su u nizu. Odgovor je ${code("Ok")} sa dve adrese u isti blok.` },
        { stack: [run(V(n), TO, A(), B(ON))], heap: [block(b, { on: { [to]: "active" } })], count: [1, 0], hl: ["*b += *a;"], say: `Čita se kroz ${code("a")}, a piše kroz ${code("b")}: ${code(`${a[to]} + ${a[0]} = ${b[to]}`)}.` },
        { stack: [run(V(n), TO, A(ON), B())], heap: [block(c, { on: { 0: "active" } })], count: [1, 0], hl: ["*a = 0;"], say: `I kroz ${code("a")} se piše. Da su to ista mesta, ova nula bi obrisala upravo dobijen zbir. Zbog toga postoji provera.` },
        end(c, list(c), `Ispiše se ceo niz, i blok se pušta.`)];
    },
  };

  const SP1 = "scope.spawn(move || left.sort());", SP2 = "scope.spawn(move || right.sort());";
  const threads = {
    id: "niti", tab: "5. Dve niti", name: "Svakoj niti njen deo", file: "two_threads", title: "Dva stack-a pišu u isti blok, bez brave", ...pic(420),
    lead: "Delovi se ne preklapaju, i to je zapisano u tipu. Zato svaki sme da ode u svoju nit. Obe pišu u isti blok na heap-u istovremeno, a nijedna drugoj ne smeta.",
    pro: "Nema brave ni kopije, a prevodilac proverava da je bezbedno", con: "Radi samo kad posao može da se podeli unapred",
    article: [
      ["Zašto ne treba Mutex", `<p>Brava čuva mesto na koje pišu dve niti. Ovde takvog mesta nema: svaki broj pripada tačno jednom delu, a svaki deo tačno jednoj niti. Kad sve niti menjaju isti broj, podela ne pomaže; za to su načini sa stranice <a href="../shared_state/index.html">Shared state between threads</a>.</p>`],
      ["Šta tačno prelazi u nit", `<p>Zbog <code>move</code> u nit prelazi sam pogled, adresa i dužina. <code>&amp;mut [i32]</code> nije <code>Copy</code>, pa u <code>run</code> posle toga ne važi, i niko drugi tim putem ne može da piše.</p>`],
      ["Zašto scope, a ne spawn", `<p>Obična nit može da nadživi funkciju, pa ne sme da dobije pogled na njenu promenljivu. <code>thread::scope</code> obe sačeka pre nego što pusti dalje. Vidi <a href="../thread_functions/index.html#scope">thread::scope</a>.</p>`],
      ["Rezultat nije ceo uređen niz", `<p>Uređena je svaka polovina za sebe. Da bi niz bio ceo uređen, polovine treba još spojiti, kao u <a href="../../algorithms/merge_sort/index.html">Merge sort</a>.</p>`],
      ["Šta nije nacrtano", `<p>Memorija koju za sebe traži pokretanje niti. Brojač ispod slike broji samo brojeve. Brzina nije merena, pa se iz ovog primera ne vidi od koje veličine niza se dve niti isplate.</p>`],
    ],
    frames({ nums: a }) {
      const n = a.length, m = n >> 1, M = v("mid", m), up = (x) => [...x].sort((p, q) => p - q), done = [...up(a.slice(0, m)), ...up(a.slice(m))], both = { ...span(0, m, "active"), ...span(m, n, "found") }, gone = (name) => v(name, "", { moved: true });
      const L = (o) => ({ name: "prva", thread: "u bloku scope", vars: [part("left", 0, m, o)] }), R = (o) => ({ name: "druga", thread: "u bloku scope", vars: [part("right", m, n - m, o)] });
      return [
        begin("Svaku polovinu niza treba urediti posebno."),
        made(a, `Jedan blok na heap-u. Heap dele sve niti programa.`),
        { stack: [run(V(n), v("mid", m, ON), part("left", 0, m, ON), part("right", m, n - m, ON))], heap: [block(a, { on: both })], count: [1, 0], hl: [MID, SPLIT], say: `Dva dela, kao u drugom programu. Za sada su oba u okviru ${code("run")}.` },
        { stack: [run(V(n), M, gone("left"), part("right", m, n - m)), L(ON)], heap: [block(a, { on: both })], count: [1, 0], hl: [SP1], say: `Prva nit dobija svoj stack, i na njega prelazi ${code("left")}. U ${code("run")} ga više nema.` },
        { stack: [run(V(n), M, gone("left"), gone("right")), L(), R(ON)], heap: [block(a, { on: both })], count: [1, 0], hl: [SP2], say: `Druga nit dobija ${code("right")}. Dva stack-a sada pokazuju u isti blok, i oba smeju da pišu, svaki u svoj deo.` },
        { stack: [run(V(n), M, gone("left"), gone("right")), L(ON), R(ON)], heap: [block(done, { on: both })], count: [1, 0], hl: [SP1, SP2], say: `Svaka uređuje svoje brojeve. Koja će pre završiti, ne zna se, ali na rezultat to ne utiče, jer nijedna ne gleda tuđi deo.` },
        { stack: [run(V(n, ON), M, gone("left"), gone("right"))], heap: [block(done)], count: [1, 0], hl: ["thread::scope(|scope| {"], say: `${code("scope")} je sačekao obe. Njihovih stack-ova više nema, pa nema ni pogleda, i ${code("v")} je opet slobodan.` },
        end(done, list(done), `Ispis pokazuje dve uređene polovine. Blok pušta ${code("v")}, u glavnoj niti.`),
      ];
    },
  };

  LC.start({
    title: "Mutable sub-slices", group: "Borrowing", home: "memory/index.html", strict: true,
    summary: "Dva &mut u isti niz ne mogu preko opsega (E0499), a preko split_at_mut, chunks_mut i get_disjoint_mut mogu: više pokazivača sa dužinom u isti blok.",
    main: { param: "nums", arg: ({ nums }) => ({ name: "nums", kind: "slice", length: nums.length, lit: list(nums), shown: list(nums), value: list(nums) }) },
    input: {
      fields: [{ id: "nums", label: "brojevi", size: 16 }],
      presets: [{ label: "Pet brojeva", values: { nums: "4, 7, 9, 2, 5" } }, { label: "Prvi vodi na sebe", values: { nums: "5, 1, 2, 3, 4" } }, { label: "Četiri broja", values: { nums: "6, 3, 8, 1" } }],
      parse({ nums }) {
        const a = nums.split(",").map((x) => x.trim()).filter(Boolean);
        if (a.length < 4 || a.length > 6 || !a.every((x) => /^[1-9]$/.test(x))) throw new Error("Od 4 do 6 brojeva od 1 do 9, odvojenih zarezom.");
        return { nums: a.map(Number) };
      },
      random: (rnd) => ({ nums: Array.from({ length: 4 + Math.floor(rnd() * 3) }, () => 1 + Math.floor(rnd() * 9)) }),
      valid: ({ nums: a }, answer, { id }) => {
        const n = a.length, m = n >> 1, r = [...a], up = (x) => x.sort((p, q) => p - q);
        if (id === "greska") return answer === "ne prevodi se: E0499";
        if (id === "podela") { r[0] += r[m]; r[m] = 0; }
        if (id === "komadi") { r.splice(0, 4, a[2], a[3], a[0], a[1]); if (n > 4) r[4] = 0; }
        if (id === "indeksi") { const to = a[0] % n; if (!to) return answer === "isto mesto"; r[to] += a[0]; r[0] = 0; }
        if (id === "niti") r.splice(0, n, ...up(a.slice(0, m)), ...up(a.slice(m)));
        return answer === `[${r.join(", ")}]`;
      },
    },
    scenes: [ranges, halves, pieces, byIndex, threads],
    compare: {
      tab: "Pravila", verdictTitle: "Jedna pozajmica celine, pa podela",
      verdict: () => `<p>Prevodilac ne poredi mesta u nizu. Zato podelu radi funkcija koja ceo niz pozajmi jednom i sama jamči da se delovi ne preklapaju.</p>
        <table><thead><tr><th>treba ti</th><th>uzmi</th><th>kad ne može</th></tr></thead><tbody>
        <tr><td>dva dela, granica poznata</td><td><code>split_at_mut</code></td><td>panika, ili <code>None</code> uz <code>_checked</code></td></tr>
        <tr><td>prvi element i ostatak</td><td><code>split_first_mut</code></td><td><code>None</code> za prazan niz</td></tr>
        <tr><td>mnogo jednakih komada</td><td><code>chunks_mut</code></td><td>poslednji je kraći</td></tr>
        <tr><td>mesta iz podataka</td><td><code>get_disjoint_mut</code></td><td><code>Err</code></td></tr>
        <tr><td>zamena dva elementa</td><td><code>swap</code></td><td>panika van niza</td></tr></tbody></table>
        <ul><li><b>Svaki deo</b> je adresa i dužina, u istom bloku. Ništa se ne prepisuje.</li>
        <li><b>Dok ijedan deo treba</b>, ceo niz čeka: ni <code>push</code>, ni čitanje preko <code>v</code>.</li></ul>`,
      article: [
        ["Zašto push mora da čeka", `<p><code>push</code> sme da preseli blok. Oba dela bi tada pokazivala na staro, oslobođeno mesto. Zato <code>v.push(5)</code> dok <code>left</code> još treba daje E0499. Selidba je nacrtana na stranici <a href="../vec_growth/index.html#greska">Vec growth</a>.</p>`],
        ["Kad je podela suvišna", `<p>Ako se prolazi jednom petljom i menja jedan po jedan element, dovoljan je <code>iter_mut</code>. Ako se elementi ne gledaju istovremeno, nego redom, dovoljan je i indeks: pozajmica <code>v[i] = …</code> traje samo taj red. Podela vredi kad neka funkcija ili nit mora da drži oba dela odjednom.</p>`],
        ["Povezane stranice", `<ul><li><a href="../../rust_patterns/split_borrows/index.html"><b>Split borrows</b></a>: ista ideja za polja strukture, gde pomaže sam prevodilac.</li>
          <li><a href="../nested_flat_vec/index.html#podela"><b>Nested and flat Vec</b></a>: podela tabele da bi se zamenila dva reda.</li>
          <li><a href="../string_slices/index.html"><b>String, &amp;str and bytes</b></a>: pogledi sa dužinom, samo za čitanje.</li>
          <li><a href="../../concepts/split-at-mut.html"><b>split_at_mut</b></a>: kao pojam, sa zadacima.</li><li><a href="../bump_allocation/index.html"><b>Bump allocation</b></a>: alokator napravljen od deljenja jednog <code>&amp;mut</code> pogleda.</li><li><a href="../../rust_patterns/slice_patterns/index.html"><b>Slice patterns instead of indexing</b></a>: prvi i poslednji član za izmenu odjednom, bez <code>split_at_mut</code>.</li><li><a href="../two_phase_borrows/index.html"><b>Two-phase borrows</b></a>: zašto <code>v.swap(0, v.len() - 1)</code> na <code>Vec</code>-u ne prolazi, a na isečku prolazi.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/primitive.slice.html#method.split_at_mut" target="_blank" rel="noopener">split_at_mut</a>, <a href="https://doc.rust-lang.org/std/primitive.slice.html#method.chunks_mut" target="_blank" rel="noopener">chunks_mut</a>, <a href="https://doc.rust-lang.org/std/primitive.slice.html#method.get_disjoint_mut" target="_blank" rel="noopener">get_disjoint_mut</a>, <a href="https://doc.rust-lang.org/nomicon/borrow-splitting.html" target="_blank" rel="noopener">Splitting Borrows</a> i <a href="https://doc.rust-lang.org/error_codes/E0499.html" target="_blank" rel="noopener">E0499</a>.</p>`],
      ],
    },
  });
})();
