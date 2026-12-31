// Counting allocator: brojač ispred sistemskog alokatora. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const frame = (name, ...vars) => ({ name, vars }), run = (...vars) => frame("run", ...vars);
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const START = "pub fn run(n: usize)", upto = (n) => Array.from({ length: n }, (_, i) => i + 1);
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  const vec = (len, cap, to, o) => v("v", `ptr, len ${len}, cap ${cap}`, { ...(to ? { to } : {}), ...o });
  const block = (id, len, cap, o) => ({ id, title: `blok od ${4 * cap} bajtova`, cells: upto(len), cap, ...o });

  // ---------- 1. brojač ----------
  const counted = {
    id: "brojac", tab: "1. Brojač", name: "Brojač", file: "counted", title: "Šta petlja sa push stvarno traži", ...pic(270),
    lead: "U kodu se nigde ne vidi koliko puta program traži memoriju. Zato se ispred sistemskog alokatora stavi svoj, koji svaki zahtev upiše u brojač, pa ga prosledi.",
    pro: "Tridesetak redova, i broji sve: i ono što traže Vec, String i tuđi paketi", con: "Produžavanje bloka vidi kao nov zahtev, pa je zbir bajtova veći nego što bi običan program tražio",
    article: [
      ["Šta je obavezno", `<p>Osobina ${doc("std/alloc/trait.GlobalAlloc.html", "GlobalAlloc")} traži dve funkcije: ${code("alloc")}, koja za veličinu i poravnanje vrati adresu, i ${code("dealloc")}, koja je vrati nazad. Atribut ${code("#[global_allocator]")} kaže da ceo program ide kroz tu vrednost. U programu sme da bude samo jedna; za drugu prevodilac kaže <code>cannot define multiple global allocators</code>.</p>`],
      ["Zašto je unsafe", `<p>Prevodilac ne može da proveri da je vraćena adresa stvarno slobodna i dovoljno velika, a ceo program se na to oslanja. Zato onaj ko piše ${code("unsafe impl")} za to jemči. Ovde je lako: posao radi ${code("System")}, a mi samo prosledimo iste argumente.</p>`],
      ["Brojač ne sme sam da traži memoriju", `<p>Ako bi ${code("alloc")} zahteve upisivao u ${code("Vec")}, i taj ${code("Vec")} bi tražio memoriju, opet kroz ${code("alloc")}. Takav program padne pre prvog reda ${code("main")}-a. Ni ${code("println!")} tu ne može: probni program se zaglavio bez ijednog ispisanog slova. Dva broja u ${code("Cell")} ne traže ništa.</p>`],
      ["Zašto se čita pre format!", `<p>I tekst rezultata je blok na heap-u. Da se brojač pročita unutar ${code("format!")}, ne bi bilo jasno da li je i on ubrojan. Meri se samo ono što je između dva čitanja.</p>`],
      ["Gde se brojač piše", `<p>U testovima, ne u gotovom programu. Atribut stoji u modulu sa ${code("#[cfg(test)]")}, pa se obična izrada ne menja. Tako rade i testovi mnogih stranica u ovoj celini, na primer <a href="../string_building/index.html">String building</a>.</p>`],
    ],
    frames({ n }) {
      const A = (text, o) => ({ id: "asked", title: "ASKED ove niti: (zahteva, bajtova)", text, static: true, ...o }), grows = n > 4, first = Math.min(n, 4), end = grows ? "(2, 48)" : "(1, 16)";
      const f = [{ stack: [run()], heap: [A("ono što je ostalo od ranije")], count: [0, 0], hl: [START], say: `Treba upisati ${n === 1 ? "jedan broj" : `brojeve od 1 do ${n}`}, i saznati koliko je puta za to tražena memorija. U brojaču je već nešto, jer kroz njega prolazi ceo program.` },
        { stack: [run()], heap: [A("(0, 0)", ON)], count: [0, 0], hl: ["ASKED.set((0, 0));"], say: `Brojač se vraća na nulu. Od ovog reda do čitanja broji se samo naš posao.` },
        { stack: [run(vec(0, 0, null, ON))], heap: [A("(0, 0)")], count: [0, 0], hl: ["Vec::new();"], say: `Prazan niz ne traži ništa. Da traži, brojač bi se pomerio.` },
        { stack: [run(vec(0, 0)), frame("alloc", v("layout", "16 bajtova", { size: 16, ...ON }))], heap: [A("(1, 16)", ON), block("b1", 0, 4)], count: [1, 0], hl: ["ASKED.set((times + 1, bytes + layout.size()));", "unsafe { System.alloc(layout) }"], say: `Prvi ${code("push")} nema gde da upiše, pa ${code("Vec")} zove alokator. To je sada <b>naša funkcija</b>. Prvo upiše u brojač jedan zahtev od 16 bajtova, pa ga preda sistemskom.` },
        { stack: [run(vec(first, 4, "b1", ON))], heap: [A("(1, 16)"), block("b1", first, 4)], count: [1, 0], hl: ["v.push(x);"], say: first === 1 ? `Broj je upisan. Mesta ima za još tri.` : `${first === 4 ? "Četiri broja staju" : `Svih ${first} staje`} u isti blok, i alokator se ne zove. Brojač miruje.` }];
      if (grows) f.push(
        { stack: [run(vec(4, 4, "b1")), frame("alloc", v("layout", "32 bajta", { size: 16, ...ON }))], heap: [A("(2, 48)", ON), block("b1", 4, 4), block("b2", 0, 8)], count: [2, 0], hl: ["ASKED.set((times + 1, bytes + layout.size()));"], say: `Peti broj ne staje. ${code("Vec")} traži da se blok produži, preko ${code("realloc")}. Tu funkciju nismo napisali, pa radi podrazumevana: ona traži <b>nov blok</b> kroz naš ${code("alloc")}.` },
        { stack: [run(vec(4, 8, "b2", ON))], heap: [A("(2, 48)"), block("b1", 4, 4, FREED), block("b2", 4, 8)], count: [2, 1], hl: ["unsafe { System.dealloc(ptr, layout) }"], say: `Zatim prepiše stara četiri broja i vrati stari blok. Oslobađanja se ovde ne broje, ali prolaze istim putem.` },
        { stack: [run(vec(n, 8, "b2", ON))], heap: [A("(2, 48)"), block("b1", 4, 4, FREED), block("b2", n, 8)], count: [2, 1], hl: ["v.push(x);"], say: n === 5 ? `Peti broj je upisan. Mesta ima za još tri.` : `Upisani su i peti i šesti.` });
      const last = grows ? [block("b1", 4, 4, FREED), block("b2", n, 8)] : [block("b1", n, 4)], total = grows ? 48 : 16;
      f.push({ stack: [run(vec(n, grows ? 8 : 4, last.at(-1).id), v("asked", grows ? 2 : 1, { size: 8, ...ON }), v("total", total, { size: 8, ...ON }))], heap: [A(end), ...last], count: [grows ? 2 : 1, grows ? 1 : 0], hl: ["let (asked, total) = ASKED.get();"], say: `Zahteva: ${code(grows ? 2 : 1)}, bajtova ukupno: ${code(total)}. Brojevi sami zauzimaju ${code(4 * n)}. ${grows ? "Ostatak su stari blok i prazna mesta u novom." : n === 4 ? "Blok je pun do kraja." : "Ostatak je prazno mesto."}` });
      f.push({ stack: [], heap: [A(end), ...last.map((b) => ({ ...b, ...FREED }))], count: [grows ? 2 : 1, grows ? 2 : 1], answer: end.slice(1, -1), hl: ['format!("{asked}, {total}")'], say: `U kodu piše samo ${code("push")}. ${grows ? "Drugi zahtev bi nestao kad bi se mesto tražilo unapred." : "Od petog broja bi se pojavio i drugi zahtev; probaj sa 5."}` });
      return f;
    },
  };

  // ---------- 2. prosleđivanje ----------
  const forwarded = {
    id: "prosledjivanje", tab: "2. Sve četiri", name: "Sve četiri funkcije", file: "forwarded", title: "Brojač ne sme da promeni ono što broji", ...pic(292),
    lead: "Prvi brojač ima manu: pod njim program radi drugačije nego bez njega. Produžavanje bloka pretvara u nov blok i prepisivanje. Popravka je da se proslede sve četiri funkcije.",
    pro: "Program pod brojačem traži isto što i bez njega", con: "Četiri funkcije i tri brojača, umesto jednog",
    article: [
      ["Dve funkcije imaju podrazumevan oblik", `<table><thead><tr><th>ako se ne napiše</th><th>radi se ovo</th><th>šta se gubi</th></tr></thead><tbody>
        <tr><td>${code("realloc")}</td><td>${code("alloc")}, prepisivanje, ${code("dealloc")}</td><td>alokator više ne može da produži blok na istom mestu</td></tr>
        <tr><td>${code("alloc_zeroed")}</td><td>${code("alloc")}, pa upis nula</td><td>memorija koja je već prazna briše se još jednom</td></tr></tbody></table>
        <p>Oba proverava test <code>the_default_ones_go_through_alloc</code>. Druga razlika je tema stranice <a href="../zeroed_allocation/index.html">Zeroed allocation</a>.</p>`],
      ["Koji je broj tačan", `<p>Zavisi od pitanja. Ako te zanima koliko je puta program išao alokatoru, saberi sva tri brojača. Ako te zanima koliko je najviše zauzeto u jednom trenutku, ni jedan nije dovoljan: mora da se broji i vraćeno. To radi <a href="../peak_memory/index.html">Peak memory</a>.</p>`],
      ["Da li blok stvarno ostane na mestu", `<p>${code("realloc")} to sme, a ne mora. Zavisi od toga šta stoji iza bloka. Brojač kaže samo da je produženje traženo. Zato na slici piše „produženo“, a ne gde je blok završio.</p>`],
      ["Brojači kao povratna vrednost", `<p>Funkcija ${code("asked")} primi posao, vrati njegov rezultat i ono što je izbrojano. Tako nijedan test ne može da zaboravi vraćanje na nulu. Uz nju se jednim redom proveri i nešto veće: test <code>a_reused_buffer_asks_once</code> tvrdi da sto krugova petlje traži memoriju samo jednom.</p>`],
    ],
    frames({ n }) {
      const grows = n > 4, first = Math.min(n, 4), re = grows ? 1 : 0;
      const A = (a, r, o) => ({ id: "asked", title: "ASKED ove niti", text: `new: ${a}, zeroed: 0, resized: ${r}`, static: true, ...o });
      const W = (...vars) => frame("asked", ...vars), empty = vec(0, 0);
      const f = [{ stack: [run()], heap: [A("?", "?", { text: "ono što je ostalo od ranije" })], count: [0, 0], hl: [START], say: `Isti posao, ${n === 1 ? "jedan broj" : `brojevi od 1 do ${n}`}, sa istim ${code("push")}. Promenjen je samo alokator.` },
        { stack: [run(), W()], heap: [A(0, 0, ON)], count: [0, 0], hl: ["ASKED.set(Asked::default());"], say: `${code("asked")} vraća brojače na nulu, pa pušta posao koji je dobila. Brojača je tri, za svaku vrstu zahteva po jedan.` },
        { stack: [run(), W(empty), frame("alloc", v("layout", "16 bajtova", { size: 16, ...ON }))], heap: [A(1, 0, ON), block("b1", 0, 4)], count: [1, 0], hl: ["count(|a| a.new += 1);"], say: `Prvi ${code("push")}, prvi zahtev. Isto kao u prethodnom programu.` },
        { stack: [run(), W(vec(first, 4, "b1", ON))], heap: [A(1, 0), block("b1", first, 4)], count: [1, 0], hl: ["v.push(x);"], say: first === 1 ? `Broj je upisan.` : `Upisana su ${first === 4 ? "prva četiri broja" : `${first === 2 ? "oba" : "sva tri"} broja`}, bez novog zahteva.` }];
      if (grows) f.push(
        { stack: [run(), W(vec(4, 4, "b1")), frame("realloc", v("l", "16 bajtova", { size: 16 }), v("n", 32, { size: 8, ...ON }))], heap: [A(1, 1, ON), block("b1", 4, 4)], count: [1, 0], hl: ["count(|a| a.resized += 1);", "unsafe { System.realloc(p, l, n) }"], say: `Peti broj. Zahtev glasi „ovaj blok od 16 bajtova neka ima 32“, i tako se i prosleđuje. Sistemski alokator zna šta je iza bloka, pa sam bira da li ga <b>produži ili preseli</b>.` },
        { stack: [run(), W(vec(n, 8, "b1", ON))], heap: [A(1, 1), block("b1", n, 8)], count: [1, 0, "produženo 1"], hl: ["v.push(x);"], say: `Za nas je to i dalje jedan blok, samo duži. Prvi program je na ovom mestu brojao drugi blok, i sam ga izazvao.` });
      const c = grows ? [1, 0, "produženo 1"] : [1, 0], done = block("b1", n, grows ? 8 : 4);
      f.push({ stack: [run(v("_v", `ptr, len ${n}, cap ${grows ? 8 : 4}`, { to: "b1", ...ON }), v("asked", `1, 0, ${re}`, { size: 24, ...ON }))], heap: [A(1, re), done], count: c, hl: ["(made, ASKED.get())"], say: `Izlaze i niz i brojači. Niz je sačuvan, pa se njegovo oslobađanje ne meša u merenje.` });
      f.push({ stack: [], heap: [A(1, re), { ...done, ...FREED }], count: [1, 1, ...c.slice(2)], answer: `1 + ${re}`, hl: ['format!("{} + {}", asked.new, asked.resized)'], say: grows ? `Jedan nov blok i jedno produženje. Prethodni program je za isti posao javio dva nova bloka i 48 bajtova.` : `Jedan nov blok, bez produženja. Dok niz ne poraste, oba brojača kažu isto.` });
      return f;
    },
  };

  // ---------- 3. po niti ----------
  const byThread = {
    id: "po_niti", tab: "3. Po niti", name: "Brojač po niti", file: "by_thread", title: "Tuđi zahtev u tvom merenju", ...pic(308),
    lead: "Glavna nit meri jedan svoj blok. Za to vreme druga nit radi nešto svoje. Program vodi dva brojača istovremeno: jedan zajednički, i po jedan za svaku nit.",
    pro: "Merenje jedne niti ne zavisi od toga šta rade druge", con: "Ono što posao uradi u nitima koje sam pokrene ostane neizbrojano",
    article: [
      ["Zašto se ovo desi baš u testovima", `<p>${code("cargo test")} testove pušta uporedo, svaki u svojoj niti istog programa. Alokator je jedan za sve. Sa zajedničkim brojačem isti test nekad prođe, a nekad padne, zavisno od toga šta je bilo pored njega. Brojač po niti to sprečava bez ikakvog dogovora među testovima.</p>`],
      ["Zašto ovde ishod nije slučajan", `<p>${code("Barrier")} zaustavi obe niti dok obe ne stignu, i to tri puta: kad je druga nit krenula, kad je početno stanje pročitano, i kad je ona završila svoje. Zato su svi njeni blokovi uvek usred merenja. Test ovaj program pušta 300 puta zaredom.</p>`],
      ["Kad je zajednički brojač pravi", `<p>Kad posao koji meriš sam pokreće niti. Njihovi zahtevi tada jesu deo posla, a brojač glavne niti ih ne vidi. Takav test mora da bude sam u programu, na primer u posebnom fajlu u folderu <code>tests/</code>, ili da se pokrene sa <code>--test-threads=1</code>.</p>`],
      ["Oslobađanje u drugoj niti", `<p>Blok može da traži jedna nit, a vrati druga. Ko po niti oduzima vraćene bajtove od traženih, u jednoj će dobiti višak, a u drugoj broj ispod nule. Za brojanje samih zahteva to ne smeta.</p>`],
      ["Kako se pravi", `<p>${code("thread_local!")} sme da se koristi u samom alokatoru: dokumentacija za ${code("GlobalAlloc")} izričito kaže da za nju memorija ne ide kroz njega. Za većinu ostalih delova biblioteke to ne obećava. O takvim promenljivama: <a href="../thread_local_storage/index.html">Thread-local storage</a>.</p>`],
    ],
    frames({ n }) {
      const S = (all, mine, other, on = {}) => [{ id: "all", title: "ALL: jedan za ceo program", text: `od početka merenja: ${all}`, static: true, ...on.all }, { id: "mine", title: "MINE glavne niti", text: `od početka merenja: ${mine}`, static: true, ...on.mine }, ...(other == null ? [] : [{ id: "other", title: "MINE druge niti", text: `njenih blokova: ${other}`, static: true, ...on.other }])];
      const B = (value, o) => ({ ...frame("druga", v("x", value, { size: 8, ...o })), thread: "s.spawn" }), wait = { ...frame("druga"), thread: "s.spawn" };
      const mineBlock = (o) => ({ id: "v", title: "blok glavne niti", cells: [1, 2, 3], ...o }), V = (o) => v("v", "ptr, len 3, cap 3", { to: "v", ...o });
      const f = [{ stack: [run()], heap: S("–", "–", null), count: [0, 0], hl: [START], say: `Meri se jedan red: ${code("vec![1u8, 2, 3]")}. Tačan odgovor je jedan zahtev.` },
        { stack: [run(), wait], heap: S("–", "–", "–"), count: [0, 0], hl: ["// Nit je krenula; svi blokovi za njen početak su iza nas."], say: `Druga nit je krenula, i dobila svoj ${code("MINE")}. I njeno pokretanje je tražilo memoriju. Zato merenje čeka da to prođe; ti blokovi nisu nacrtani.` },
        { stack: [run(), wait], heap: S(0, 0, 0, { all: ON, mine: ON }), count: [0, 0], hl: ["let (all, mine) = (ALL.load(Relaxed), MINE.get());"], say: `Pamti se početno stanje oba brojača. Od sada se gleda koliko su odmakli.` }];
      const shown = n > 3 ? [1, 2, n] : upto(n);
      for (const k of shown) f.push({ stack: [run(), B(k === n && n > 3 ? `od 2 do ${n - 1}` : k - 1, ON)], heap: [...S(k, 0, k, { all: BAD, other: ON }), { id: "box", title: k === n && n > 3 ? "njeni blokovi, po 8 bajtova" : `njen blok broj ${k}`, freed: true }], count: [k, k], hl: ["drop(black_box(Box::new(x)));"], say: k === 1 ? `Druga nit traži blok i odmah ga vraća. Alokator je isti, pa raste ${code("ALL")}, iako glavna nit <b>još ništa nije tražila</b>. Njen ${code("MINE")} miruje.` : k === n && n > 3 ? `I ostali blokovi isto tako. Tuđih zahteva u ${code("ALL")}: ${code(n)}.` : `Još jedan njen blok, i ${code("ALL")} je ${code(k)}.` });
      f.push({ stack: [run(V(ON)), wait], heap: [...S(n + 1, 1, n, { all: ON, mine: ON }), mineBlock()], count: [n + 1, n], hl: ["let v = black_box(vec![1u8, 2, 3]);"], say: `Tek ovo je red koji se meri. Porasla su oba brojača, svaki za jedan.` });
      f.push({ stack: [run(V(), v("all", n + 1, { size: 8, ...BAD }), v("mine", 1, { size: 8, state: "found" }))], heap: [...S(n + 1, 1, null), mineBlock()], count: [n + 1, n], hl: ["let all = ALL.load(Relaxed) - all;", "let mine = MINE.get() - mine;"], say: `Zajednički kaže ${code(n + 1)}, brojač niti kaže ${code(1)}. Prvi nije pogrešno brojao; odgovorio je na drugo pitanje: šta je tražio <b>ceo program</b>.` });
      f.push({ stack: [], heap: [...S(n + 1, 1, null), mineBlock(FREED)], count: [n + 1, n + 1], answer: `${n + 1}, 1`, hl: ['format!("{all}, {mine}")'], say: `U testu bi ${code(n + 1)} bio pad koji se ne može ponoviti, jer zavisi od toga ko se zatekao pored.` });
      return f;
    },
  };

  // ---------- 4. greška ----------
  const ERR = "E0277: Cell<usize> ne sme da se deli među nitima";
  const plain = {
    id: "greska", tab: "4. E0277", name: "Brojač u alokatoru", file: "plain_cell", fails: "E0277", title: "Jedno polje, a pišu ga sve niti", ...pic(350),
    lead: "Najprostije bi bilo da brojač stoji u samom alokatoru, kao <code>Cell</code>. To se ne prevodi. Slika pokazuje zašto: dve niti pročitaju isti broj, i jedan zahtev nestane.",
    pro: "Greška se vidi pri prevođenju, umesto kao broj koji ponekad ne štima", con: "Ovaj oblik ne postoji; brojač mora da bude atomski ili poseban za svaku nit",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0277]: \`Cell&lt;usize&gt;\` cannot be shared between threads safely</code>, i ispod toga <code>shared static variables must have a type that implements \`Sync\`</code>. Ne buni se zbog alokatora, nego zbog reči ${code("static")}: do te vrednosti dolazi svaka nit.</p>`],
      ["Kako se popravlja", `<ul><li><b>Jedan broj za ceo program:</b> ${code("AtomicUsize")} umesto ${code("Cell")}, i ${code("fetch_add")} umesto čitanja pa upisa. Čitanje i upis su tada jedan korak. Više na stranici <a href="../../rust_patterns/atomic_updates/index.html">Atomic update instead of load and store</a>.</li>
        <li><b>Broj za svaku nit:</b> ${code("Cell")} izvan strukture, u ${code("thread_local!")}, kao u prva dva programa. Alokator je tada struktura bez polja.</li></ul>`],
      ["Zašto ne Mutex", `<p>Alokator se zove iz svega, pa i iz koda koji već drži neku bravu. Brava u alokatoru mora da bude takva da njeno zaključavanje samo ne traži memoriju, i da se niko dok je drži ne vrati u alokator. Za jedan broj nije potrebna: atomik je dovoljan. Čime se brava i atomik razlikuju po ceni: <a href="../mutex_cost/index.html">What a Mutex costs</a>.</p>`],
      ["Čime bi se to zaobišlo", `<p>${code("unsafe impl Sync for Counting {}")} bi ućutkao prevodilac. Problem bi ostao, i to teži nego jedan izgubljen broj: istovremeni pristup običnom broju, od kojih je jedan upis, nedefinisano je ponašanje.</p>`],
    ],
    frames({ n }) {
      const C = (value, o) => ({ id: "c", title: "COUNTING.asked", text: String(value), static: true, ...o }), T = (name, ...vars) => ({ ...frame(name, ...vars), thread: name === "prva" ? "s.spawn, prvi" : "s.spawn, drugi" });
      const asked = (o) => v("asked", n, { size: 8, ...o }), box = (k, o) => ({ id: `b${k}`, title: `Box::new(${k})`, cells: [k], ...o }), bad = { error: ERR };
      return [{ stack: [run()], heap: [C(0)], count: [0, 0], hl: [START], say: `Do sada je izbrojano ${code(n)}. Dve niti će tražiti po jedan blok, pa na kraju treba da piše ${code(n + 2)}.` },
        { stack: [run()], heap: [C(0, BAD)], count: [0, 0], ...bad, hl: ["static COUNTING: Counting = Counting {"], say: `Prevodilac staje već kod ovog reda. ${code("static")} vide sve niti, a ${code("Cell")} je napravljen za samo jednu. Dalje je prikazano šta bi bilo da se prevede.` },
        { stack: [run()], heap: [C(n, ON)], count: [0, 0], ...bad, hl: ["COUNTING.asked.set(n);"], say: `Početno stanje: ${code(n)}.` },
        { stack: [run(), T("prva", asked(ON))], heap: [C(n)], count: [0, 0], ...bad, hl: ["let asked = self.asked.get();"], say: `Prva nit traži blok. U ${code("alloc")} je pročitala ${code(n)}, i tu je zastala: sistem je pustio drugu.` },
        { stack: [run(), T("prva", asked()), T("druga", asked(ON))], heap: [C(n, BAD)], count: [0, 0], ...bad, hl: ["let asked = self.asked.get();"], say: `Druga pročita isto, ${code(n)}. Obe sada misle da je njihov zahtev broj ${code(n + 1)}.` },
        { stack: [run(), T("prva", asked()), T("druga", asked())], heap: [C(n + 1, ON), box(2)], count: [1, 0], ...bad, hl: ["self.asked.set(asked + 1);"], say: `Druga upiše ${code(n + 1)} i dobije svoj blok.` },
        { stack: [run(), T("prva", asked()), T("druga", asked())], heap: [C(n + 1, BAD), box(2), box(1)], count: [2, 0], ...bad, hl: ["self.asked.set(asked + 1);"], say: `Prva nastavi gde je stala, i upiše opet ${code(n + 1)}. Blokova je dva, a brojač se pomerio za <b>jedan</b>.` },
        { stack: [], heap: [C(n + 1, BAD), box(2, FREED), box(1, FREED)], count: [2, 2], ...bad, answer: "ne prevodi se: E0277", hl: ["COUNTING.asked.get()"], say: `Trebalo je ${code(n + 2)}. Bez ove greške, brojač bi nekad bio tačan, a nekad manji, i to baš kad ima najviše posla.` }];
    },
  };

  LC.start({
    title: "Counting allocator", group: "Heap", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "Svoj alokator ispred sistemskog koji broji svaki zahtev: šta push stvarno traži, zašto treba proslediti i realloc, i zašto brojač ide po niti.",
    main: { param: "n", arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "n", size: 4 }],
      presets: [{ label: "Pet: niz mora da poraste", values: { n: "5" } }, { label: "Četiri: staje u prvi blok", values: { n: "4" } }, { label: "Jedan", values: { n: "1" } }],
      parse({ n }) {
        if (!/^\s*[1-6]\s*$/.test(n)) throw new Error("Broj od 1 do 6: brojevi u nizu, blokovi druge niti, ili početno stanje brojača.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 6) }),
      valid: ({ n }, answer, { id }) => answer === { brojac: n > 4 ? "2, 48" : "1, 16", prosledjivanje: n > 4 ? "1 + 1" : "1 + 0", po_niti: `${n + 1}, 1`, greska: "ne prevodi se: E0277" }[id],
    },
    scenes: [counted, forwarded, byThread, plain],
    compare: {
      tab: "Pravila", verdictTitle: "Broj zahteva se meri, ne pogađa",
      verdict: () => `<p>Uobičajeni redovi, i šta za njih stigne do alokatora. Svaki red proverava test <code>what_common_lines_ask_for</code>.</p>
        <table><thead><tr><th>red</th><th>novih blokova</th><th>produženja</th></tr></thead><tbody>
        <tr><td><code>Vec::new()</code>, <code>Box::new(())</code></td><td>0</td><td>0</td></tr>
        <tr><td><code>String::from("ana")</code></td><td>1</td><td>0</td></tr>
        <tr><td><code>vec![0u8; 100]</code></td><td>1, sa nulama</td><td>0</td></tr>
        <tr><td><code>(1..=9).collect()</code></td><td>1</td><td>0</td></tr>
        <tr><td><code>(1..=9).filter(neparan).collect()</code></td><td>1</td><td>1</td></tr>
        <tr><td><code>["ana", "ivo", "mia"].join("-")</code></td><td>1</td><td>0</td></tr>
        <tr><td>tri reči u <code>Vec&lt;String&gt;</code></td><td>4</td><td>0</td></tr></tbody></table>
        <ul><li><b>Prosledi sve četiri funkcije.</b> Inače brojač menja program koji meri.</li>
        <li><b>Broji po niti</b>, osim kad posao sam pokreće niti.</li>
        <li><b>U alokatoru ne traži memoriju</b>: ni ${code("Vec")}, ni ${code("format!")}, ni ${code("println!")}.</li></ul>
        <p>Brzina nije merena. Broj zahteva sam po sebi ne kaže koliko oni traju.</p>`,
      article: [
        ["Čemu služi u stvarnom projektu", `<p>Kao test koji čuva nešto što si jednom popravio. Kad petlja prestane da traži memoriju, jedan ${code("assert_eq!")} nad brojačem javi čim neko kasnije u nju vrati ${code("clone")} ili ${code("format!")}. Merenje vremena bi to teško uhvatilo, jer zavisi od računara, a broj zahteva je za isto izdanje i isti ulaz uvek isti.</p>`],
        ["Šta taj broj ne obećava", `<p>Dokumentacija za ${doc("std/alloc/trait.GlobalAlloc.html", "GlobalAlloc")} upozorava da prevodilac sme da izbaci nepotreban blok ili da ga premesti na stack, pa na broj zahteva ne sme da se osloni <b>ispravnost</b> programa. I biblioteka u novom izdanju sme da traži drugačije. Test nad brojačem zato ponekad treba popraviti bez ijedne greške u kodu.</p>`],
        ["Kada uzeti gotov alat", `<p>Brojač kaže koliko, ali ne i gde. Kad treba mesto u kodu, pomažu alati koji uz svaki zahtev zapamte i ko ga je tražio, na primer <a href="https://valgrind.org/docs/manual/dh-manual.html" target="_blank" rel="noopener">DHAT</a>, deo Valgrind-a. Za njih program ne mora da se menja.</p>`],
        ["Povezane stranice", `<ul><li><a href="../allocator/index.html"><b>What the allocator does</b></a>: šta je iza ${code("System")}, i zašto mu treba veličina i pri vraćanju.</li>
          <li><a href="../string_building/index.html"><b>String building</b></a>: isti brojač, nad pet načina da se sastavi tekst.</li>
          <li><a href="../vec_growth/index.html"><b>Vec growth and reallocation</b></a>: kada ${code("Vec")} traži veći blok.</li>
          <li><a href="../peak_memory/index.html"><b>Peak memory</b></a>: brojač koji prati i vraćeno, pa zna najveće zauzeće.</li>
          <li><a href="../../rust_patterns/buffer_reuse/index.html"><b>Reuse the read buffer</b></a>: petlja koju ovakav test čuva.</li></ul>`],
        ["Dokumentacija", `<p>${doc("std/alloc/trait.GlobalAlloc.html", "GlobalAlloc")}, ${doc("std/alloc/struct.System.html", "System")}, ${doc("std/alloc/struct.Layout.html", "Layout")}, ${doc("std/macro.thread_local.html", "thread_local!")} i ${doc("error_codes/E0277.html", "E0277")}.</p>`],
      ],
    },
  });
})();
