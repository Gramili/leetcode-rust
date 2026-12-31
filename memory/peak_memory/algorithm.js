// Peak memory: stanja memorije red po red (LC.memory), i ispod njih ko koliko drži u kom koraku (LC.lifeline, redovi sa `parts`).
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const frame = (name, ...vars) => ({ name, vars }), run = (...vars) => frame("run", ...vars);
  const ON = { state: "active" }, FREED = { freed: true };
  const START = "pub fn run(n: usize)", AMOUNTS = [120, 340, 250, 110, 480, 200];
  const upto = (n) => Array.from({ length: n }, (_, i) => i), add = (xs) => xs.reduce((a, b) => a + b, 0);
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  const vec = (name, len, cap, to, o) => v(name, `ptr, len ${len}, cap ${cap}`, { to, ...o });
  /** „1 bajt“, „24 bajta“, „12 bajtova“. */
  const bytes = (n) => `${code(n)} ${n % 10 === 1 && n % 100 !== 11 ? "bajt" : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? "bajta" : "bajtova"}`;
  const rowsOf = (n) => (n === 1 ? "jedan red" : n < 5 ? `${n} reda` : `${n} redova`);

  /**
   * Traka: `steps` je po jedan { ime bloka: bajtova } za svaki korak, a `names` redovi. Natpis kolone je zbir koraka.
   * Iste brojeve proveravaju testovi `peaks_on_the_picture` i `blocks_on_the_picture`.
   */
  const total = (step) => add(Object.values(step)), peakOf = (steps, at = steps.length - 1) => Math.max(0, ...steps.slice(0, at + 1).map(total));
  const held = (names, steps) => (at) => ({ life: { title: "ko koliko drži", legend: "natpis kolone je zbir za taj korak", cols: steps.map((s) => `${total(s)} B`), at, rows: names.map((name) => ({ name, parts: steps.map((s) => (s[name] ? `${s[name]} B` : null)) })) } });
  const scene = ({ mem, lanes, ...o }) => ({ ...o, height: mem + LC.lifeline.height(lanes), draw: (f) => [...LC.memory(f, mem), ...LC.lifeline(f.life, mem)] });
  const file = (n, o) => ({ id: "file", title: `FILE: ${rowsOf(n)}, ${4 * n} B`, cells: AMOUNTS.slice(0, n), static: true, ...o });
  const text = (n, o) => ({ id: "text", title: `text: ${Math.max(8, 4 * n)} B`, cells: AMOUNTS.slice(0, n), cap: Math.max(n, 2), ...o });
  const top = (count, peak) => [...count, `najviše odjednom ${peak} B`];

  // ---------- 1. sve odjednom ----------
  const wholePeak = (n) => [76, 80, 88, 96, 212, 216][n - 1];
  const whole = scene({
    id: "sve", tab: "1. Sve odjednom", name: "Cela datoteka", file: "whole", title: "Svaki međukorak ostane do kraja", number: true, mem: 388, lanes: 4,
    lead: "Treba sabrati iznose iz datoteke. Program je pročita celu, podeli na redove, pa redove pretvori u brojeve. Svaki korak je kratak i jasan, a svaki ostavi po jedan blok koji čeka kraj funkcije.",
    pro: "Koraci su odvojeni, i svi podaci su stalno pri ruci", con: "Najveće zauzeće raste sa datotekom, i to više puta od njene veličine",
    article: [
      ["Dva broja, a ne jedan", `<p><b>Ukupno traženo</b> je zbir svih zahteva, i kaže koliko je puta alokator imao posla. <b>Najviše odjednom</b> je najveći zbir blokova koji su postojali u istom trenutku, i kaže da li će program stati u memoriju računara. Program može da traži gigabajte, a da nikad ne drži više od kilobajta. Prvi broj je tema stranice <a href="../counting_allocator/index.html">Counting allocator</a>.</p>`],
      ["Kako je izmereno", `<p>Test ima svoj alokator koji pri zahtevu doda bajtove, pri vraćanju ih oduzme, i pamti najveću vrednost do koje je zbir stigao. Brojevi u traci ispod slike su iz njega, za svaki ulaz: <code>peaks_on_the_picture</code>. Broji se samo heap.</p>`],
      ["Niz pogleda ume da bude veći od teksta", `<p>${code("&str")} su adresa i dužina, dakle 16 bajtova, a red ovde ima četiri. Zato ${code("rows")} zauzme više nego sam tekst. Što su redovi kraći, to je gore. Za duge redove je ovaj deo sitan.</p>`],
      ["Zašto najveće zauzeće nije na kraju", `<p>${code("lines")} ne zna unapred koliko redova ima, pa ${code("rows")} raste u hodu. Kod petog reda se seli iz bloka od 64 u blok od 128 bajtova, i dok se prepisuje, postoje oba. Taj trenutak je kratak, ali memorije mora da bude i za njega. Ista pojava, bez ostalih blokova, je u trećem programu.</p>`],
      ["Koliko pada na main", `<p>Kad je uključen prikaz sa ${code("main")}-om, brojač zahteva sadrži i njegove blokove. Najveće zauzeće se i tada odnosi samo na funkciju.</p>`],
    ],
    frames({ n }) {
      const T = Math.max(8, 4 * n), big = n > 4, S = 4 * n, cap = big ? 8 : 4, k = Math.min(n, 4);
      const steps = [{ text: T }, { text: T, rows: 64 }, ...(big ? [{ text: T, rows: 64, "rows, nov": 128 }, { text: T, "rows, nov": 128 }] : []), { text: T, [big ? "rows, nov" : "rows"]: 16 * cap, sums: S }], life = held(["text", "rows", "rows, nov", "sums"], steps);
      const R = (id, len, c, o) => ({ id, title: `${id === "r1" ? "rows" : "rows, nov"}: ${c} · 16 = ${16 * c} B`, cells: upto(len).map((i) => `r${i + 1}`), cap: c, to: "text", weak: ["text"], ...o });
      const t = (o) => vec("text", 4 * n, T, "text", o), last = big ? "r2" : "r1", rowsVar = (o) => vec("rows", n, cap, last, o);
      const old = big ? [R("r1", 4, 4, { ...FREED, cells: null })] : [], now = [...old, R(last, n, cap)], sums = (o) => ({ id: "sums", title: `sums: ${S} B`, cells: AMOUNTS.slice(0, n), ...o });
      const P = (at) => peakOf(steps, at), end = steps.length - 1, f = [
        { stack: [run()], heap: [file(n)], count: [0, 0], ...life(-1), hl: [START], say: `Datoteka ima ${rowsOf(n)}, ukupno ${bytes(4 * n)}. Na slici je njena uloga data stalnom tekstu u programu. Koliko će heap-a trebati da se iznosi saberu?` },
        { stack: [run(t(ON))], heap: [file(n), text(n)], count: top([1, 0], P(0)), ...life(0), hl: ["file.read_to_string(&mut text)"], say: `Cela datoteka je sada i na heap-u. ${n === 1 ? "Najmanji blok za tekst ima osam bajtova." : "Zasad je zauzeto tačno koliko i ona."}` },
        { stack: [run(t(), vec("rows", k, 4, "r1", ON))], heap: [file(n), text(n), R("r1", k, 4)], count: top([2, 0], P(1)), ...life(1), hl: ["let rows: Vec<&str> = text.lines().collect();"], say: `Za svaki red po jedan pogled, od 16 bajtova. Slova se ne prepisuju, ali niz odmah traži mesto za četiri pogleda: 64 bajta${big ? ", i ta četiri su puna" : ""}.` }];
      if (big) f.push(
        { stack: [run(t(), vec("rows", 4, 4, "r1"))], heap: [file(n), text(n), R("r1", 4, 4), R("r2", 4, 8, ON)], count: top([3, 0], P(2)), ...life(2), hl: ["let rows: Vec<&str> = text.lines().collect();"], say: `Peti red ne staje. Traži se dvaput veći blok, a stari ne sme da se vrati dok se iz njega ne prepiše. U ovom trenutku postoje <b>oba</b>, i zauzeto je ${bytes(P(2))}.` },
        { stack: [run(t(), rowsVar(ON))], heap: [file(n), text(n), ...now], count: top([3, 1], P(3)), ...life(3), hl: ["let rows: Vec<&str> = text.lines().collect();"], say: `Stari je vraćen, i sada je zauzeto ${code(total(steps[3]))}. Ali najveća vrednost ostaje zapamćena: računar je morao da ima i onih ${code(P(3))}.` });
      f.push({ stack: [run(t(), rowsVar(), vec("sums", n, n, "sums", ON))], heap: [file(n), text(n), ...now, sums(ON)], count: top([big ? 4 : 3, old.length], P(end)), ...life(end), hl: ["sums.push(row.parse().expect(\"broj\"));"], say: `Iznosi su sada tu i kao brojevi: treći oblik istih podataka. ${code("text")} i ${code("rows")} više nikom ne trebaju, a stoje jer im vlasnik nije nestao.` });
      f.push({ stack: [], heap: [file(n), text(n, FREED), ...old, R(last, n, cap, FREED), sums(FREED)], count: top(big ? [4, 4] : [3, 3], P(end)), ...life(steps.length), answer: String(add(AMOUNTS.slice(0, n))), hl: ["sums.iter().sum()"], say: `Zbir je ${code(add(AMOUNTS.slice(0, n)))}. U datoteci je ${bytes(4 * n)}, a za obradu je bilo potrebno najviše ${bytes(P(end))} odjednom.` });
      return f;
    },
  });

  // ---------- 2. pusti ranije ----------
  const released = scene({
    id: "pusti", tab: "2. Pusti ranije", name: "drop čim ne treba", file: "released", title: "Isti blokovi, ali ne svi u isto vreme", number: true, mem: 330, lanes: 3,
    lead: "Od istih redova sada treba izveštaj. Tri bloka su neizbežna: tekst, brojevi i izveštaj. Nije neizbežno da sva tri postoje u istom trenutku.",
    pro: "Najveće zauzeće padne, a posao ostane isti", con: "Vrednost posle toga više ne postoji; ako zatreba, mora ponovo da se pročita",
    article: [
      ["Šta je promenjeno", `<p>Dve stvari. Pogledi na redove se ne skupljaju u niz: ${code("for row in text.lines()")} drži samo jedan. I tekst se pušta čim je pročitan, jednim redom ${code("drop(text)")}. Bez tog reda bi za pet redova najveće zauzeće bilo 80 bajtova umesto 60; test: <code>without_the_early_drop</code>.</p>`],
      ["Zašto to prevodilac ne uradi sam", `<p>Kraj života vlasnika je kraj bloka, a ne poslednja upotreba. Da je drugačije, čuvar brave ili otvorena datoteka bi se zatvarali na mestu koje se u kodu ne vidi. Redosled nestajanja je na stranici <a href="../drop_order/index.html">Drop order</a>.</p>`],
      ["Lepši oblik od drop", `<p>Funkcija. Ako učitavanje i pretvaranje izdvojiš u ${code("fn read_sums(..) -> Vec<u32>")}, tekst nestane na njenom kraju, i niko ne mora da se seti da ga pusti. Za isto služi i običan blok sa vitičastim zagradama. ${code("drop")} je dobar kad je funkcija kratka i kad je bitno da se vidi mesto.</p>`],
      ["Novo ime ne pušta staro", `<p>${code("let text = text.to_uppercase();")} napravi nov tekst, a stari ostane do kraja bloka, samo mu više ne može da se priđe. Ko tako u nekoliko koraka sređuje veliki tekst, na kraju drži sve verzije: <a href="../shadowing/index.html">Shadowing</a>.</p>`],
      ["Zašto with_capacity", `<p>Broj redova je ovde poznat, pa se i ${code("sums")} i ${code("report")} traže jednom, u pravoj veličini. Zato u traci nema trenutka sa dva bloka za isti niz.</p>`],
    ],
    frames({ n }) {
      const T = Math.max(8, 4 * n), S = 4 * n, W = 8 * n;
      const steps = [{ text: T }, { text: T, sums: S }, { sums: S }, { sums: S, report: W }], life = held(["text", "sums", "report"], steps), P = (at) => peakOf(steps, at);
      const t = (o) => vec("text", 4 * n, T, "text", o), sums = (len, o) => ({ id: "sums", title: `sums: ${S} B`, cells: AMOUNTS.slice(0, len), cap: n, ...o }), s = (len, o) => vec("sums", len, n, "sums", o), gone = v("text", "", { moved: true });
      const rep = (len, o) => ({ id: "report", title: `report: ${W} B`, text: len ? `napisano: ${rowsOf(n)}, svaki po 8 slova` : "prazno", ...o }), r = (len, o) => vec("report", len, W, "report", o);
      return [
        { stack: [run()], heap: [file(n)], count: [0, 0], ...life(-1), hl: [START], say: `Izveštaj ima isto toliko redova, ali duplo dužih: iznos se dopuni razmacima do sedam slova, i na to ide prelom reda. U datoteci je ${bytes(4 * n)}, a u izveštaju će biti ${bytes(W)}.` },
        { stack: [run(t(ON))], heap: [file(n), text(n)], count: top([1, 0], P(0)), ...life(0), hl: ["file.read_to_string(&mut text)"], say: `Prvi blok, ceo tekst.` },
        { stack: [run(t(), s(1, ON))], heap: [file(n), text(n, { on: { 0: "active" } }), sums(1)], count: top([2, 0], P(1)), ...life(1), hl: ["for row in text.lines() {"], say: `Mesto za brojeve je traženo odjednom. Petlja u svakom krugu ima jedan pogled na red, pretvori ga i zaboravi. Niza pogleda nema.` },
        { stack: [run(t(), s(n, ON))], heap: [file(n), text(n), sums(n, { on: Object.fromEntries(upto(n).map((i) => [i, "active"])) })], count: top([2, 0], P(1)), ...life(1), hl: ["sums.push(row.parse().expect(\"broj\"));"], say: n === 1 ? `Broj je pretvoren. Ovo je poslednji red koji gleda u ${code("text")}.` : `I tako za sve redove. Posle petlje u ${code("text")} više niko ne gleda.` },
        { stack: [run({ ...gone, ...ON }, s(n))], heap: [file(n), text(n, FREED), sums(n)], count: top([2, 1], P(2)), ...life(2), hl: ["drop(text);"], say: `Zato se pušta odmah, a ne na kraju funkcije. Zauzeto pada na ${code(S)}, i ima mesta za ono što tek dolazi.` },
        { stack: [run(gone, s(n), r(0, ON))], heap: [file(n), text(n, FREED), sums(n), rep(0)], count: top([3, 1], P(3)), ...life(3), hl: ["String::with_capacity(8 * n);"], say: `Najveći blok u programu stiže tek kad je tekst otišao. Zauzeto je ${code(S + W)}, a sa tekstom bi bilo ${code(S + W + T)}.` },
        { stack: [run(gone, s(n), r(W, ON))], heap: [file(n), text(n, FREED), sums(n), rep(1)], count: top([3, 1], P(3)), ...life(3), hl: ["writeln!(report, \"{sum:>7}\")"], say: `Izveštaj je popunjen. Mesta je bilo tačno koliko treba, pa selidbe nema.` },
        { stack: [], heap: [file(n), text(n, FREED), sums(n, FREED), rep(1, FREED)], count: top([3, 3], P(3)), ...life(4), answer: String(W), hl: ["report.len()"], say: `Tražena su tri bloka, ukupno ${bytes(T + S + W)}, a najviše odjednom ${code(P(3))}. Zbir je isti i bez ${code("drop")}-a; promenilo se samo koliko se blokovi preklapaju.` },
      ];
    },
  });

  // ---------- 3. dvostruko pri rastu ----------
  const doubled = scene({
    id: "rast", tab: "3. Rast niza", name: "Niz koji raste", file: "doubled", title: "Dok se seli, niz postoji dvaput", mem: 192, lanes: 3,
    lead: "Isti brojevi se skupe na dva načina. Prvi niz ne zna koliko će ih biti, a drugom je to rečeno. Na kraju imaju isti sadržaj, ali nisu tražili isto mesta usput.",
    pro: "Broj elemenata ne mora da se zna", con: "U trenutku selidbe treba mesta za stari i nov blok zajedno",
    article: [
      ["Koliko je to najviše", `<p>Nov blok je dvaput veći od starog, pa zajedno zauzimaju tri stara. Pošto se seli tek kad je stari pun, u tom trenutku korisnih podataka ima taman za trećinu zauzetog. Posle selidbe stari ode, ali nov je i dalje do pola prazan.</p>`],
      ["Da li se to uvek desi", `<p>Ne mora. Alokator sme da produži blok na mestu, ako je iza njega slobodno, i tada se ništa ne duplira. Brojač u testu računa gori slučaj, jer se na bolji ne može računati. Zašto brojač to uopšte može da promeni: <a href="../counting_allocator/index.html#prosledjivanje">Counting allocator</a>.</p>`],
      ["Kad se veličina ne zna", `<ul><li><b>Uzmi procenu.</b> Veličina datoteke podeljena uobičajenom dužinom reda je dovoljno dobra. Malo više mesta košta manje od selidbe pred sam kraj.</li>
        <li><b>Obradi u delovima.</b> Ako rezultat ne mora da stoji ceo, ne treba ni niz.</li>
        <li><b>Vrati višak.</b> Niz koji dugo živi posle punjenja sme da se skrati: <a href="../vec_shrink/index.html">Shrinking a Vec</a>. To ne smanjuje ono što je već bilo najveće.</li></ul>`],
      ["Zašto baš udvostručavanje", `<p>Da bi se retko selilo. Koliko se pri tome ukupno prepiše, na stranici je <a href="../vec_growth/index.html">Vec growth and reallocation</a>. Ovde se vidi druga strana iste odluke.</p>`],
      ["Šta nije nacrtano", `<p>Tekst rezultata koji pravi ${code("format!")}. Zato test meri funkcije ${code("grown")} i ${code("exact")} posebno.</p>`],
    ],
    frames({ n }) {
      const big = n > 4, S = 4 * n, k = Math.min(4, n), steps = [{ grown: 16 }, ...(big ? [{ grown: 16, "grown, nov": 32 }, { "grown, nov": 32 }] : []), { exact: S }], life = held(["grown", "grown, nov", "exact"], steps), P = (at) => peakOf(steps, at), end = steps.length - 1;
      const G = (id, len, cap, o) => ({ id, title: `${id === "g1" ? "blok" : "nov blok"}: ${4 * cap} B`, cells: upto(len).map((i) => i + 1), cap, ...o }), V = (len, cap, to, o) => vec("v", len, cap, to, o), E = (o) => ({ id: "e", title: `tačan blok: ${S} B`, cells: upto(n).map((i) => i + 1), ...o });
      const cap = big ? 8 : 4, first = (o) => v("first", cap, { size: 8, ...o }), old = big ? [G("g1", 4, 4, { ...FREED, cells: null })] : [], c = big ? 2 : 1;
      const f = [{ stack: [run()], heap: [], count: [0, 0], ...life(-1), hl: [START], say: `Brojeva će biti ${code(n)}, dakle ${bytes(S)}. Prva funkcija to ne kaže nizu.` },
        { stack: [run(), frame("grown", V(k, 4, "g1", ON))], heap: [G("g1", k, 4)], count: top([1, 0], P(0)), ...life(0), hl: ["v.push(x);"], say: `Prvi ${code("push")} je tražio blok za četiri broja. ${k === 4 ? "Sva četiri su upisana, i blok je pun." : `Upisano ih je ${k}, i više ne dolazi.`}` }];
      if (big) f.push(
        { stack: [run(), frame("grown", V(4, 4, "g1"))], heap: [G("g1", 4, 4), G("g2", 4, 8, ON)], count: top([2, 0], P(1)), ...life(1), hl: ["v.push(x);"], say: `Stiže peti. Traži se blok za osam, i prva četiri broja se prepisuju. Dok to traje, postoje <b>oba bloka</b>: 16 + 32 = 48 bajtova.` },
        { stack: [run(), frame("grown", V(n, 8, "g2", ON))], heap: [G("g1", 4, 4, FREED), G("g2", n, 8)], count: top([2, 1], P(2)), ...life(2), hl: ["v.push(x);"], say: `Stari je vraćen. Zauzeto je 32, od toga korisno ${code(S)}. A 48 ostaje kao najveće.` });
      f.push({ stack: [run(first(ON))], heap: [...old, G(big ? "g2" : "g1", n, cap, FREED)], count: top([c, c], P(end - 1)), ...life(end - 1), hl: ["let first = grown(n).capacity();"], say: `Kapacitet je ${code(cap)}. Niz je bio privremen i nestao je na kraju reda, pa drugi pokušaj kreće od praznog heap-a.` });
      f.push({ stack: [run(first()), frame("exact", V(0, n, "e", ON))], heap: [E({ cells: [], cap: n })], count: top([c + 1, c], P(end)), ...life(end), hl: ["let mut v = Vec::with_capacity(n);"], say: `Drugoj funkciji je broj poznat, pa odmah traži ${bytes(S)}. Više od toga joj neće trebati ni u jednom trenutku.` });
      f.push({ stack: [run(first()), frame("exact", V(n, n, "e", ON))], heap: [E()], count: top([c + 1, c], P(end)), ...life(end), hl: ["v.extend(1..=n as u32);"], say: `Popunjen je do kraja, bez selidbe i bez praznih mesta.` });
      f.push({ stack: [], heap: [E(FREED)], count: top([c + 1, c + 1], P(end)), ...life(end + 1), answer: `${cap}, ${n}`, hl: ['format!("{first}, {second}")'], say: big ? `Isti brojevi: jednom najviše 48 bajtova, drugi put ${code(S)}. U kapacitetu na kraju, ${code("8")}, taj trenutak se više ne vidi.` : `Ovako mali nizovi se ne sele. Razlika je samo u praznim mestima; probaj sa pet.` });
      return f;
    },
  });

  // ---------- 4. red po red ----------
  const byLine = scene({
    id: "red_po_red", tab: "4. Red po red", name: "Red po red", file: "by_line", title: "Zauzeće ne zavisi od veličine datoteke", number: true, mem: 286, lanes: 2,
    lead: "Za zbir nije potrebno da svi redovi budu tu odjednom. Program drži mali bafer i jedan red, i oba koristi ponovo.",
    pro: "Dva mala bloka, za datoteku bilo koje veličine", con: "Red ne može da se zadrži za kasnije, niti da se datoteka pređe dvaput bez novog čitanja",
    article: [
      ["Čemu dva bloka", `<p>Bafer postoji zbog sistema: datoteka se čita u većim komadima, da se sistem ne bi zvao za svaki red. ${code("line")} postoji zbog nas: red može da počne u jednom komadu a da se završi u sledećem, pa mora negde da se sastavi. Zašto je bitno da ${code("line")} bude jedan za celu petlju: <a href="../../rust_patterns/buffer_reuse/index.html">Reuse the read buffer</a>.</p>`],
      ["Koliko je stvarno zauzeto", `<p>${code("BufReader::new")} uzima bafer od 8 KiB, bez obzira na datoteku. Na to ide najduži red. U tabeli u poslednjem tabu je prava datoteka od 800.000 bajtova, a najveće zauzeće 8.200. Jedan ogroman red bi to pokvario, jer ${code("read_line")} raste dok ne nađe kraj reda. Za ulaz kome se ne veruje treba granica: ${doc("std/io/trait.Read.html#method.take", "take")}.</p>`],
      ["A lines()?", `<p>${code("reader.lines()")} je kraći zapis, i ne učitava sve. Ali za svaki red pravi nov ${code("String")}. Najveće zauzeće je i dalje malo, a broj zahteva raste sa brojem redova. Ako se ti redovi zatim skupe sa ${code("collect")}, sve je opet u memoriji, i to u posebnim blokovima.</p>`],
      ["Kad ovo ne može", `<ul><li>Kad treba uređivanje, medijana ili traženje po celom skupu: podaci moraju da budu tu, ili da se posao podeli na delove na disku.</li><li>Kad se kroz podatke prolazi više puta.</li><li>Kad je datoteka mala. Tada je prvi program čitljiviji, a razlika je nebitna.</li></ul>`],
    ],
    frames({ n }) {
      const steps = [{ reader: 8 }, ...upto(n).map(() => ({ reader: 8, line: 8 }))], life = held(["reader", "line"], steps), P = (at) => peakOf(steps, at);
      const chunk = (i) => AMOUNTS.slice(0, n).slice(2 * Math.floor(i / 2), 2 * Math.floor(i / 2) + 2).flatMap((x) => [...String(x), "↵"]);
      const buf = (i, o = {}) => ({ id: "buf", title: "bafer: 8 B", cells: i < 0 ? [] : chunk(i), cap: 8, ...(i < 0 ? {} : { on: Object.fromEntries(upto(4).map((k) => [(i % 2) * 4 + k, "active"])) }), ...o });
      const line = (t, o) => ({ id: "line", title: "line: 8 B", cells: t, cap: 8, ...o }), letters = (i) => [...String(AMOUNTS[i]), "↵"];
      const reader = (o) => v("reader", "BufReader, bafer: ptr", { to: "buf", size: 48, ...o }), L = (len, cap, o) => (cap ? vec("line", len, cap, "line", o) : v("line", "ptr, len 0, cap 0", o)), sumOf = (k) => add(AMOUNTS.slice(0, k)), tot = (k, o) => v("total", sumOf(k), { size: 4, ...o });
      const F = (i) => file(n, i < 0 ? {} : { on: Object.fromEntries(upto(n).map((k) => [k, k === i ? "active" : k < i ? "seen" : "idle"])) });
      const f = [{ stack: [run()], heap: [file(n)], count: [0, 0], ...life(-1), hl: [START], say: `Ista datoteka, ${bytes(4 * n)}, i isti zbir. Ovog puta se ne učitava cela.` },
        { stack: [run(), frame("sum", reader(ON), L(0, 0), tot(0))], heap: [file(n), buf(-1)], count: top([1, 0], P(0)), ...life(0), hl: ["let mut reader = BufReader::with_capacity(room, file);"], say: `Bafer od osam bajtova je tražen odmah, i ostaje isti do kraja. ${code("line")} je prazan tekst, i još nema blok.` },
        { stack: [run(), frame("sum", reader(), L(4, 8, ON), tot(0))], heap: [F(0), buf(0), line(letters(0))], count: top([2, 0], P(1)), ...life(1), hl: ["reader.read_line(&mut line)"], say: `Iz datoteke stiže koliko staje u bafer${n > 1 ? ", ovde dva reda" : ""}. Prvi se prepiše u ${code("line")}, koji sada traži svoj blok, za osam slova. Drugog zahteva posle ovoga <b>nema</b>.` },
        { stack: [run(), frame("sum", reader(), L(0, 8, ON), tot(1, ON))], heap: [F(0), buf(0), line([])], count: top([2, 0], P(1)), ...life(1), hl: ["total += sum;", "line.clear();"], say: `Broj je dodat u zbir, i red više ne treba. ${code("clear")} vrati dužinu na nulu, a blok ostavi.` }];
      for (const i of upto(n).slice(1)) f.push({ stack: [run(), frame("sum", reader(), L(4, 8, ON), tot(i + 1, ON))], heap: [F(i), buf(i), line(letters(i))], count: top([2, 0], P(i + 1)), ...life(i + 1), hl: ["reader.read_line(&mut line)", "total += sum;"], say: i === 1 ? `Drugi red je već u baferu. Upisuje se u isto mesto, preko prvog, pa se doda u zbir.` : i === 2 ? `Bafer je potrošen, pa se puni ponovo, preko starog sadržaja. Prva dva reda više nisu nigde u memoriji, i to ne smeta.` : `Red ${i + 1}, u ista dva bloka. Zbir je ${code(sumOf(i + 1))}.` });
      f.push({ stack: [], heap: [file(n), buf(-1, FREED), line([], FREED)], count: top([2, 2], 16), ...life(steps.length), answer: String(sumOf(n)), hl: ["pub fn run(n: usize)"], say: `Zbir je isti, ${code(sumOf(n))}, a najviše je bilo zauzeto 16 bajtova. Prvom programu je trebalo ${code(wholePeak(n))}. Za deset puta dužu datoteku njegov broj raste, a ovaj ne.` });
      return f;
    },
  });

  LC.start({
    title: "Peak memory", group: "Heap", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "Koliko je najviše zauzeto u jednom trenutku: cela datoteka prema čitanju red po red, rani drop i niz koji pri rastu postoji dvaput.",
    main: { param: "n", arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "broj redova", size: 4 }],
      presets: [{ label: "Pet: niz se seli", values: { n: "5" } }, { label: "Četiri: bez selidbe", values: { n: "4" } }, { label: "Jedan", values: { n: "1" } }],
      parse({ n }) {
        if (!/^\s*[1-6]\s*$/.test(n)) throw new Error("Za prikaz: od 1 do 6 redova.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 6) }),
      valid: ({ n }, answer, { id }) => { const sum = String([120, 460, 710, 820, 1300, 1500][n - 1]); return answer === { sve: sum, pusti: String(8 * n), rast: `${n > 4 ? 8 : 4}, ${n}`, red_po_red: sum }[id]; },
    },
    scenes: [whole, released, doubled, byLine],
    compare: {
      tab: "Pravila", verdictTitle: "Računa se ono što postoji u isto vreme",
      verdict: () => `<p>Prava datoteka od 100.000 redova po 8 bajtova, i njen zbir. Brojevi su bajtovi na heap-u, iz testa <code>a_real_file</code>:</p>
        <table><thead><tr><th>kako se čita</th><th>najviše odjednom</th><th>prema datoteci</th></tr></thead><tbody>
        <tr><td>ceo tekst, pa niz pogleda, pa niz brojeva</td><td>3.945.728</td><td>4,9 ×</td></tr>
        <tr><td>ceo tekst, a redovi se samo prolaze: <code>text.lines().map(..).sum()</code></td><td>800.000</td><td>1 ×</td></tr>
        <tr><td>red po red, bafer od 8 KiB</td><td>8.200</td><td>oko 1 %</td></tr></tbody></table>
        <ul><li><b>Prvo izbaci međuniz.</b> Drugi red tabele je dobijen izostavljanjem dva niza, a ne drugačijim čitanjem.</li>
        <li><b>Pusti ranije</b> ono što je potrošeno: izdvoji funkciju ili pozovi ${code("drop")}.</li>
        <li><b>Reci koliko treba</b>, kad znaš. Niz koji raste u trenutku selidbe drži oba bloka.</li>
        <li><b>Čitaj red po red</b> kad datoteka može da bude veća nego što očekuješ.</li></ul>
        <p>Brzina ovih programa nije merena.</p>`,
      article: [
        ["Kada je cela datoteka u redu", `<p>Podešavanja, prevodi, mali spiskovi: sve čija je veličina poznata i ograničena. ${code("std::fs::read_to_string")} je jedan red, greške su na jednom mestu, i kroz tekst može da se ide napred i nazad. Red po red se isplati kad veličinu bira neko drugi, ili kad više takvih poslova radi uporedo, pa se njihova najveća zauzeća saberu.</p>`],
        ["Šta ovaj broj ne pokazuje", `<ul><li><b>Stack.</b> Broji se samo ono što prođe kroz alokator.</li>
          <li><b>RAM koji vidi sistem.</b> Alokator vraćen blok ne mora odmah da vrati sistemu, a veliki blok u koji se ne piše ne zauzima RAM. Zato <code>top</code> pokazuje drugačiji broj: <a href="../virtual_memory/index.html">Virtual memory and pages</a>.</li>
          <li><b>Blokove koje traže druge niti.</b> Brojač u testu je po niti.</li></ul>`],
        ["Kako da test to čuva", `<p>Alokator iz <code>lib.rs</code> ima dve funkcije i dva broja: sada zauzeto, i najviše do sada. Sa njim je dovoljna jedna tvrdnja, na primer da obrada velike datoteke nikad ne pređe 64 KiB. Ako neko kasnije doda ${code("collect")}, test padne odmah, a ne tek kad stigne prva velika datoteka.</p>`],
        ["Povezane stranice", `<ul><li><a href="../counting_allocator/index.html"><b>Counting allocator</b></a>: kako se pravi brojač, i šta može pogrešno da izbroji.</li>
          <li><a href="../vec_growth/index.html"><b>Vec growth and reallocation</b></a>: kada se niz seli.</li>
          <li><a href="../iterator_chains/index.html"><b>Iterator chains</b></a>: zašto lanac bez ${code("collect")} ne pravi međuniz.</li>
          <li><a href="../collect_in_place/index.html"><b>Collect in place</b></a>: kad ${code("collect")} rezultat upiše u isti blok.</li>
          <li><a href="../drop_order/index.html"><b>Drop order</b></a>: ko nestaje kada, ako se ne kaže drugačije.</li>
          <li><a href="../../rust_patterns/buffer_reuse/index.html"><b>Reuse the read buffer</b></a>: jedan red teksta za celu petlju.</li></ul>`],
        ["Dokumentacija", `<p>${doc("std/io/struct.BufReader.html", "BufReader")}, ${doc("std/io/trait.BufRead.html#method.read_line", "BufRead::read_line")}, ${doc("std/fs/fn.read_to_string.html", "fs::read_to_string")} i ${doc("std/mem/fn.drop.html", "mem::drop")}.</p>`],
      ],
    },
  });
})();
