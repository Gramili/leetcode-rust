// Peeking Iterator: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const times = (n) => `${n} ${plural(n, "put", "puta", "puta")}`;
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const took = (n) => `${plural(n, "Uzet je", "Uzeta su", "Uzeto je")} ${numbers(n)}`;
  const MAX_N = 8, MAX_CALLS = 10;

  // ---------- račun ----------
  /** Rezultati svih poziva, iz niza i mesta u njemu. */
  const answersOf = ({ nums, calls }) => { let at = 0; return calls.map((c) => (c === "has_next" ? at < nums.length : c === "peek" ? nums[at] : nums[at++])); };

  // ---------- crtanje ----------
  const HEIGHT = 300, X0 = 100, CW = 50, SRC = 26, MID = 122, OUT = 224, STEP = 68, SIDE = 590;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  /** Izvor: brojevi redom, i na kraju znak da ih više nema. `reads` je koliko puta je pozvan source.next(). */
  const source = (nums, reads, fresh) => [label("sl", 20, SRC + 22, "izvor"),
    ...[...nums, "kraj"].map((v, i) => mark.cell("s" + i, X0 + i * CW, SRC, CW - 5, 34, v, { size: i === nums.length ? 13 : 15, state: i >= reads ? (i === nums.length ? "dim" : "idle") : fresh && i === reads - 1 ? "active" : "ghost" })),
    label("sr", X0, SRC + 56, `source.next() je pozvan ${times(reads)}`)];
  const call = (f) => (f.call ? [mark.text("call", SIDE, 42, f.call, { size: 15, cls: "strong" }), mark.text("ret", SIDE, 66, f.ret != null ? `→ ${f.ret}` : "…", { size: 15 })] : []);
  /** Svi pozivi redom; ispod svakog je njegovo ime, a u polju rezultat kad stigne. */
  function log(calls, f) {
    const left = (W - calls.length * STEP + 4) / 2;
    return calls.length ? [label("ol", W / 2, OUT - 12, "pozivi redom i šta su vratili", { anchor: "middle" }),
      ...calls.map((c, i) => mark.cell("c" + i, left + i * STEP, OUT, 64, 34, i < f.out.length ? String(f.out[i]) : "", { size: 15, sub: c, state: i >= f.out.length ? "ghost" : f.done ? "found" : i === f.out.length - 1 && f.call !== "new(source)" ? "active" : "seen" }))] : [label("ol", W / 2, OUT - 12, "nijedan poziv nije tražen", { anchor: "middle" })];
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Pogledaj, a ne uzmi", height: HEIGHT,
    lead: "Dat je iterator, a on ume samo da da sledeći broj i da se pri tom pomeri. Napravi omotač koji ume i <code>peek()</code>: vrati sledeći broj, ali on ostaje na redu.",
    frames(input) {
      const { nums, calls } = input, ans = answersOf(input), f = []; let at = 0, told = {};
      f.push({ out: [], at: 0, say: `Izvor ima ${numbers(nums.length)}. Od njega može da se traži samo sledeći, a kad se jednom izvadi, <b>nema vraćanja</b>. Ispod su pozivi na koje omotač treba da odgovori.` });
      calls.forEach((c, i) => {
        if (c === "next") at++;
        const again = calls[i - 1] === "peek" && c !== "next";
        f.push({ out: ans.slice(0, i + 1), at, call: `${c}()`, ret: ans[i], say: c === "peek" ? (told.peek ? (again && calls[i - 1] === "peek" ? `Opet ${ans[i]}. Koliko god puta se gleda, odgovor je isti.` : `Na redu je ${ans[i]}, i tu i ostaje.`) : `${code("peek()")} vrati ${ans[i]}, ali se ne pomera. Taj broj mora da ga dočeka i sledeći poziv.`)
          : c === "next" ? (calls[i - 1] === "peek" ? `${code("next()")} vrati baš onaj broj koji je malopre viđen, ${ans[i]}, i tek sada se pomera.` : `${code("next()")} vrati ${ans[i]} i pomeri se.`)
          : `${code("has_next()")} ${ans[i] ? "kaže da broja ima, a ne kaže kojeg" : "kaže da je kraj"}. Ni ovo pitanje ništa ne troši.` });
        told[c] = true;
      });
      f.push({ out: ans, at, done: true, answer: ans, say: `Teškoća je u tome što izvor na pogled odgovara samo vađenjem. Izvađen broj zato <b>mora negde da sačeka</b>, a rešenja se razlikuju po tome kada se vadi i koliko njih čeka.` });
      return f;
    },
    draw: (f, { nums, calls }) => [label("sl", 20, SRC + 22, "brojevi"), ...nums.map((v, i) => mark.cell("s" + i, X0 + i * CW, SRC, CW - 5, 34, v, { size: 15, state: i < f.at ? (f.call === "next()" && i === f.at - 1 && !f.done ? "active" : "ghost") : i === f.at ? "compare" : "idle" })),
      f.at < nums.length ? mark.pointer("at", X0 + f.at * CW + (CW - 5) / 2, SRC + 38, "na redu") : label("end", X0, SRC + 70, "svi su uzeti"), ...(f.done ? [] : call(f)), ...log(calls, f)],
    article: [
      ["Šta se traži", `
        <p>Struktura ${code("PeekingIterator")} koja dobije iterator, i ima tri funkcije:</p>
        <pre>PeekingIterator([1, 2, 3])
next() -> 1    peek() -> 2    next() -> 2
next() -> 3    has_next() -> false</pre>
        <p>Izvor sme da se čita samo kroz sopstvene funkcije. To što je u primeru niz ne znači ništa: isto bi moglo da stiže iz fajla ili preko mreže.</p>`],
      ["Ključno zapažanje", `
        <p>Pogled mora da izvadi broj iz izvora, jer drugog načina nema. Ako se taj broj odmah sačuva u strukturi, spolja se vađenje ne vidi. Dovoljno je <b>jedno mesto</b>: dok je ono puno, svaki sledeći pogled čita odatle, a ne iz izvora.</p>`],
      ["Rust i has_next", `
        <p>Na LeetCode-u izvor ima i ${code("hasNext()")}, koji pita bez vađenja. ${concept("impl-iterator", "Iterator u Rustu")} to nema: jedini način da se sazna da li je kraj je da se pozove ${code("next()")} i dobije ${code("None")}. Zato je ovde i ${code("has_next()")} jedna vrsta pogleda, i mora da sačuva ono što je izvadio.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Brojeva je od 1 do 1.000, a poziva ukupno najviše 1.000.</li>
        <li>${code("next()")} i ${code("peek()")} se zovu samo kad sledeći broj postoji.</li></ul>
        <p>Dodatno pitanje: kako napraviti omotač za bilo koji tip? Odgovor je na kraju poređenja.</p>`],
      ["Zamke", `
        <ul><li><b>Dva pogleda zaredom.</b> Drugi ne sme ponovo da vadi iz izvora, inače se jedan broj izgubi.</li>
        <li><b>${code("next()")} posle pogleda.</b> Mora da vrati sačuvan broj, a ne sledeći iz izvora.</li>
        <li><b>Broj kao znak za prazno.</b> Nula ili −1 bi radili dok se takav broj ne pojavi u izvoru. ${code("Option")} taj problem nema.</li></ul>`],
    ],
  };

  // ---------- 1. ceo izvor u niz ----------
  const all = {
    id: "unapred", tab: "1. Ceo izvor u niz", name: "Ceo izvor u niz", file: "collect_all", technique: ["Auxiliary array"], title: "Isprazni izvor, pa ga zaboravi", height: HEIGHT,
    time: "O(n)", space: "O(n)",
    lead: "Konstruktor izvadi sve brojeve i složi ih u niz. U nizu je pogled običan: pročitaj mesto, a ne pomeraj brojač.",
    pro: "Pogled i uzimanje se razlikuju u jednom redu; može da se gleda i više mesta unapred", con: "Čita i ono što niko neće tražiti, a sa beskonačnim izvorom se nikad ne završi",
    why: [["Prednost", "Bez ijednog posebnog slučaja."], ["Mana", "Konstruktor čeka ceo izvor i drži ga u memoriji."]],
    frames(input) {
      const { nums, calls } = input, ans = answersOf(input), f = [], n = nums.length, out = []; let at = 0, looked = false;
      f.push({ out: [], reads: 0, held: 0, at: 0, call: "new(source)", hl: ["pub fn new(source: impl Iterator<Item = i32>) -> Self {"], say: "Konstruktor dobije izvor, iz kog još ništa nije izvađeno." });
      f.push({ out: [], reads: n + 1, held: n, at: 0, call: "new(source)", hl: ["let values = source.collect();"], say: `${code("collect")} poziva ${code("next()")} izvora dok ne dobije ${code("None")}. To je ${times(n + 1)}: ${numbers(n)} i jednom kraj. <b>Nijedno pitanje još nije postavljeno, a sve je pročitano.</b>` });
      calls.forEach((c, i) => {
        out.push(ans[i]); if (c === "next") at++;
        f.push({ out: [...out], reads: n + 1, held: n, at, just: c === "next" ? at - 1 : c === "peek" ? at : -1, call: `${c}()`, ret: ans[i], hl: c === "peek" ? ["*self.values.get(self.next).expect(\"peek samo kad ima još\")"] : c === "next" ? ["let value = self.peek();", "self.next += 1;"] : ["self.next < self.values.len()"],
          say: c === "peek" ? `Pročita se mesto ${at}: ${ans[i]}. ${looked ? "Brojač ostaje." : "Brojač se ne pomera, i to je ceo pogled."}` : c === "next" ? `Isto čitanje, ${ans[i]}, a zatim brojač ide na ${at}.` : `Brojač je ${at}, a dužina ${n}, dakle ${code(ans[i])}.` });
        if (c === "peek") looked = true;
      });
      f.push({ out, reads: n + 1, held: n, at, done: true, answer: ans, hl: ["PeekingIterator { values, next: 0 }"], say: `${took(at)}, a iz izvora je pročitano sve${n > 1 ? `, njih ${n}` : ""}. ${at < n ? "Ostatak je pročitan uzalud." : "Ovde uzaludnog čitanja nema, ali je sve moralo da stane u memoriju."}` });
      return f;
    },
    draw: (f, { nums, calls }) => [...source(nums, f.reads, false), ...call(f), label("vl", 20, MID + 22, "values"),
      ...(f.held ? nums.map((v, i) => mark.cell("v" + i, X0 + i * CW, MID, CW - 5, 34, v, { size: 15, state: f.done ? (i < f.at ? "found" : "idle") : i === f.just ? "active" : i < f.at ? "seen" : "idle" })) : [mark.text("ve", X0, MID + 22, "prazno", { size: 14 })]), ...log(calls, f)],
    article: [
      ["Ideja", `<p>Iterator ume samo napred i samo jednom, a niz ume sve. Ko prebaci podatke iz prvog u drugi, dobija pogled besplatno. To je ${concept("pomocni-niz", "pomoćni niz")} upotrebljen da se zaobiđe ograničenje izvora.</p>`],
      ["Zašto je tačno", `<p>${code("collect")} čuva redosled, pa je na mestu ${code("next")} uvek prvi broj koji nije vraćen. ${code("peek")} i ${code("next")} čitaju isto mesto, a pomera ga samo drugi.</p>`],
      ["Složenost", `<p><b>Vreme</b>: O(n) u konstruktoru, a posle toga O(1) po pozivu. <b>Memorija, O(n)</b>: za 1.000 brojeva iz zadatka 4 KB, što nije važno. Za dnevnik od deset gigabajta jeste.</p>`],
      ["Kada ovo ne može", `<p>${code("(1..).map(|x| x * x)")} je sasvim ispravan iterator, a kraja nema. Ovaj konstruktor bi zauzimao memoriju dok je ne potroši. Isto važi za izvor koji čeka: poruke sa mreže ili redove sa tastature. Test zato beskonačan izvor daje samo preostalim rešenjima.</p>`],
      ["Kada je ovo dobar izbor", `<p>Kad treba videti više od jednog elementa unapred, ili se vratiti unazad. Prevodioci često ceo tekst prvo pretvore u niz delova, pa slobodno gledaju dva ili tri unapred.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("impl Iterator<Item = i32>")} u konstruktoru prima bilo koji izvor. Struktura ga posle ne čuva, pa u njenom tipu nema traga od izvora.</li>
        <li>${concept("get", "get")} vraća ${code("Option")}, a ${code("expect")} za prazno prekida program sa jasnom porukom.</li></ul>`],
    ],
  };

  // ---------- 2. jedan unapred ----------
  const eager = {
    id: "jedan_unapred", tab: "2. Uvek jedan unapred", name: "Uvek jedan unapred", file: "eager", technique: [], title: "Sledeći broj već čeka u polju", height: HEIGHT,
    time: "O(1)", space: "O(1)",
    lead: "Struktura drži jedan broj ispred: ono što je sledeće već je izvađeno i stoji u polju <code>upcoming</code>. Pogled samo pročita polje, a <code>next()</code> ga preda i odmah dopuni.",
    pro: "Jedno pravilo koje uvek važi; <code>peek()</code> i <code>has_next()</code> ništa ne menjaju, pa su uz <code>&self</code>", con: "Čita jedan broj ispred potrebe, i to već u konstruktoru",
    why: [["Prednost", "Najlakše za razumevanje: nema stanja „još nije gledano“."], ["Mana", "Svaki next mora da stigne do izvora i kad sledeći nikome ne treba."]],
    frames(input) {
      const { nums, calls } = input, ans = answersOf(input), f = [], out = []; let reads = 1, told = false;
      const up = () => nums[reads - 1];
      const snap = (o) => f.push({ out: [...out], reads, held: up(), ...o });
      f.push({ out: [], reads: 0, blank: true, call: "new(source)", hl: ["pub fn new(mut source: I) -> Self {"], say: "Konstruktor dobije izvor. Pravilo koje treba uspostaviti glasi: <b>sledeći broj je uvek već u polju</b>." });
      snap({ call: "new(source)", fresh: true, hl: ["let upcoming = source.next();"], say: `Zato se prvi broj izvadi odmah, iako ga još niko nije tražio. U polju je ${nums.length ? up() : code("None")}.` });
      calls.forEach((c, i) => {
        out.push(ans[i]);
        if (c === "next") {
          reads++;
          snap({ call: "next()", ret: ans[i], fresh: true, hl: ["let value = self.upcoming.expect(\"next samo kad ima još\");", "self.upcoming = self.source.next();"], say: `Vraća se broj koji je čekao, ${ans[i]}. ${told ? "" : "Pravilo bi sada bilo prekršeno, pa se polje odmah dopuni. "}${up() == null ? `Izvor je prazan, i u polje dolazi ${code("None")}.` : `Na njegovo mesto dolazi ${up()}.`}` }); told = true;
        } else snap({ call: `${c}()`, ret: ans[i], hl: c === "peek" ? ["self.upcoming.expect(\"peek samo kad ima još\")"] : ["self.upcoming.is_some()"], say: c === "peek" ? `Pogled pročita polje: ${ans[i]}. Izvor se ne dira.` : `U polju je ${up() == null ? code("None") : up()}, dakle ${code(ans[i])}. Ni ovde se izvor ne dira.` });
      });
      const used = calls.filter((c) => c === "next").length;
      snap({ done: true, answer: ans, hl: ["PeekingIterator { source, upcoming }"], say: `${took(used)}, a izvor je pitan ${times(reads)}. To je uvek tačno jednom više: ${up() == null ? "poslednje pitanje je otkrilo kraj" : `${up()} čeka u polju, tražio ga neko ili ne`}.` });
      return f;
    },
    draw: (f, { nums, calls }) => [...source(nums, f.reads, f.fresh), ...call(f), label("ul", 20, MID + 22, "upcoming"), mark.cell("up", X0, MID, 130, 34, f.blank ? "" : f.held == null ? "None" : `Some(${f.held})`, { size: 15, state: f.blank ? "ghost" : f.fresh ? "active" : f.call === "peek()" || f.call === "has_next()" ? "compare" : "idle" }),
      label("mean", X0 + 146, MID + 22, f.blank ? "još nije popunjeno" : f.held == null ? "izvor je prazan" : "izvađen, čeka da ga neko uzme"), ...log(calls, f)],
    article: [
      ["Ideja", `<p>Umesto da se pri svakom pitanju razmišlja da li je nešto već izvađeno, neka uvek bude. Tada nema dva slučaja. Isti potez je u zadatku ${problem("0251", "flatten_2d_vector", "flatten", "Flatten 2D Vector")}, gde ${code("has_next()")} mora da odgovori a da ne troši.</p>`],
      ["Pravilo koje se čuva", `<p>Između dva poziva važi: ${code("upcoming")} je sledeći broj ili ${code("None")} ako ga nema, a ${code("source")} daje sve posle njega. Konstruktor ga uspostavi, a kvari ga samo ${code("next()")}, koji ga pre povratka i popravi. Ostale dve funkcije se na njega oslanjaju.</p>`],
      ["Šta se dobija sa &self", `<p>Pogled koji ništa ne menja može da se pozove i preko obične reference, i dok neko drugi gleda istu strukturu. Kod rešenja koje vadi na pitanje to nije moguće bez ${concept("borrow-i-borrow-mut", "RefCell")}-a.</p>`],
      ["Složenost", `<p><b>Vreme, O(1)</b> po pozivu, uz jedno pitanje izvoru po ${code("next()")}. <b>Memorija, O(1)</b>: jedan ${code("Option<i32>")}, 8 bajtova. Izvor se ukupno pita jednom više nego što je brojeva uzeto.</p>`],
      ["Zamka: čitanje unapred", `<p>To jedno pitanje viška je kod niza besplatno. Kad je izvor tastatura, konstruktor stane i čeka unos pre nego što je program išta ispisao. Kad je izvor mreža, čeka se odgovor koji možda nikome ne treba.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Option<i32>")} se kopira, pa ${code("self.upcoming.expect(...)")} ne prazni polje. Za tip koji se ne kopira treba ${concept("mem-replace", "mem::replace")}, koji staru vrednost vrati, a novu upiše.</li>
        <li>Izvor je tip ${code("I")}, a ne ${code("Box<dyn Iterator>")}. Prevodilac za svaki izvor napravi poseban kod i pozive ugradi na mesto.</li></ul>`],
    ],
  };

  // ---------- 3. na pitanje ----------
  const some = (x) => (x === undefined ? "None" : x === null ? "Some(None)" : `Some(Some(${x}))`);
  const lazy = {
    id: "na_pitanje", tab: "3. Tek na pitanje", name: "Tek na pitanje", file: "lazy", best: true, technique: [], title: "Izvadi kad neko pogleda, i zapamti", height: HEIGHT,
    time: "O(1)", space: "O(1)",
    lead: "Izvor se ne dira dok neko ne pita. Prvi pogled izvadi broj i odloži ga u polje <code>peeked</code>, a svi sledeći čitaju odatle. <code>next()</code> prvo gleda da li nešto već čeka.",
    pro: "Izvor se čita tačno onoliko koliko je potrebno; isto radi i gotov <code>peekable()</code>, a u merenju je brže od čitanja unapred", con: "I pogled menja strukturu, pa traži <code>&mut self</code>",
    why: [["Zašto ovo", "Ista složenost, manje vremena, i nijedno čitanje koje niko nije tražio."], ["Ključ", "Option u Option-u: razlikuje „nije gledano“ od „gledano, i kraj je“."]],
    frames(input) {
      const { nums, calls } = input, ans = answersOf(input), f = [], out = []; let reads = 0, peeked, told = {};
      const snap = (o) => f.push({ out: [...out], reads, peeked, ...o });
      const pull = () => nums[reads++] ?? null;
      snap({ call: "new(source)", hl: ["pub fn new(source: I) -> Self {"], say: `Konstruktor samo zapamti izvor. U polju je ${code("None")}, što znači „još nije gledano“. <b>Izvor nije ni dodirnut.</b>` });
      calls.forEach((c, i) => {
        out.push(ans[i]);
        if (c === "next") {
          const had = peeked !== undefined, v = had ? peeked : pull(); peeked = undefined;
          snap({ call: "next()", ret: ans[i], fresh: !had, hl: had ? ["let value = match self.peeked.take() {", "Some(waiting) => waiting,"] : ["None => self.source.next(),"], say: had ? `U polju već čeka ${v}, pa se uzima odatle, a izvor se ne pita. ${told.had ? "Polje je opet prazno." : `${code("take")} pri tom isprazni polje: sledeći pogled mora ponovo do izvora.`}` : `U polju ne čeka ništa, pa ${v} ide pravo iz izvora do pozivaoca. ${told.straight ? "" : "Polje se pri tom ne koristi, i zato je ovaj put kratak."}` });
          told[had ? "had" : "straight"] = true;
        } else {
          const had = peeked !== undefined; if (!had) peeked = pull();
          snap({ call: `${c}()`, ret: ans[i], fresh: !had, look: true, hl: ["*self.peeked.get_or_insert_with(|| self.source.next())", c === "peek" ? "self.look().expect(\"peek samo kad ima još\")" : "self.look().is_some()"], say: `${had ? `Već je gledano: u polju je ${code(some(peeked))}. Izvor se ne pita ponovo.` : `Još nije gledano, pa se izvor pita sada i odgovor ostaje u polju: ${code(some(peeked))}.${peeked === null && !told.end ? " Spoljni Some kaže da je gledano, a unutrašnji None da broja nema." : ""}`} ${c === "peek" ? `Vraća se ${ans[i]}.` : `Dakle ${code(ans[i])}${ans[i] && !had ? ", a broj ostaje sačuvan" : ""}.`}` });
          if (peeked === null) told.end = true;
        }
      });
      const used = calls.filter((c) => c === "next").length;
      snap({ done: true, answer: ans, hl: ["peeked: Option<Option<i32>>,"], say: `${took(used)}, a izvor je pitan ${times(reads)}. ${reads === used ? "Nijedno pitanje nije bilo višak." : peeked === null ? "Pitanje više je ono koje je otkrilo kraj, i neko ga je tražio." : `Pitanje više je zbog pogleda na ${peeked}, i neko ga je tražio.`}` });
      return f;
    },
    draw: (f, { nums, calls }) => [...source(nums, f.reads, f.fresh), ...call(f), label("pl", 20, MID + 22, "peeked"), mark.cell("pk", X0, MID, 170, 34, some(f.peeked), { size: 15, state: f.peeked === undefined ? "ghost" : f.look ? (f.fresh ? "active" : "compare") : "idle" }),
      label("mean", X0 + 186, MID + 22, f.peeked === undefined ? "nije gledano, ne čeka ništa" : f.peeked === null ? "gledano, i to je kraj" : "gledano, čeka da ga neko uzme"), ...log(calls, f)],
    article: [
      ["Ideja", `<p>Vađenje se odlaže do trenutka kad odgovor zaista zatreba. Ko samo uzima brojeve, bez gledanja, za polje i ne zna. Ko gleda, plati jedno pitanje izvoru, a svaki sledeći pogled na isti broj je čitanje polja.</p>`],
      ["Zašto Option u Option-u", `<p>Polje ima tri stanja: nije gledano, čeka broj, i gledano a broja nema. Sa jednim ${code("Option<i32>")} bi prvo i treće izgledali isto, pa bi se izvor posle kraja pitao pri svakom pogledu. Dogovor za iteratore ne obećava da će posle prvog ${code("None")} uvek slediti ${code("None")}, pa bi odgovor čak mogao i da se promeni.</p>`],
      ["Zašto je tačno", `<p>Pravilo je: ako polje nije ${code("None")}, u njemu je ono što bi izvor dao sledeće. ${code("look()")} to uspostavi jednom, ${code("next()")} takvu vrednost uzme i isprazni polje, a kad je polje prazno, ide do izvora. Nijedan broj zato ne može ni da se izgubi ni da se vrati dvaput.</p>`],
      ["Složenost", `<p><b>Vreme, O(1)</b> po pozivu. Izvor se pita najviše jednom po pozivu, a nikad za broj koji niko nije tražio. <b>Memorija, O(1)</b>. Za ${code("i32")} i duplo ugnježden ${code("Option")} staje u 8 bajtova, isto kao jednostruki, jer Rust treće stanje smesti u neiskorišćenu vrednost oznake.</p>`],
      ["Cena: &mut self", `<p>Pogled deluje kao čitanje, a možda upisuje. Zato ${code("peek()")} i ${code("has_next()")} traže ${code("&mut self")}, i ne mogu da se pozovu dok neko drugi drži referencu na strukturu. Isti potpis ima i ${concept("peekable", "peekable")} iz standardne biblioteke.</p>`],
      ["Zamka", `<p>Ako ${code("next()")} zaboravi polje i uvek ide do izvora, sve radi dok niko ne gleda. Posle prvog pogleda jedan broj nestane, a onaj viđen se pojavi kasnije, van reda.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("get-or-insert-with", "get_or_insert_with")} spaja „ako je prazno, popuni“ i „daj šta je unutra“. Funkcija se pozove samo kad je prazno.</li>
        <li>Ta funkcija koristi ${code("self.source")} dok je ${code("self.peeked")} pozajmljen. To su dva različita polja, pa prevodilac dozvoljava.</li>
        <li>${concept("take", "take")} uzme vrednost i ostavi ${code("None")}, baš ono što polje posle uzimanja treba da kaže.</li></ul>`],
    ],
  };

  const CALLS = { n: "next", next: "next", p: "peek", peek: "peek", h: "has_next", has_next: "has_next", hasnext: "has_next" };
  LC.start({
    strict: true,
    number: 284, title: "Peeking Iterator", difficulty: "Srednje", url: "https://leetcode.com/problems/peeking-iterator/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: pogled na sledeći element bez uzimanja je gotov u biblioteci, `peekable()`, zajedno sa `next_if`",
      summary: "Omotač oko iteratora koji uz next i has_next ume i peek: pogledaj sledeći broj, a da ostane na redu.",
      topics: ["Array"],
      techniques: ["Auxiliary array"],
      structures: ["Vec"],
      rust: ["get", "get_or_insert_with", "impl and methods", "impl Iterator", "match", "peekable", "take"],
    },
    input: {
      fields: [{ id: "v", label: "brojevi u izvoru", size: 22 }, { id: "c", label: "pozivi (next, peek, has_next)", size: 44 }],
      presets: [
        { label: "Dva pogleda, i stane se pre kraja", values: { v: "3, 5, 8, 9, 4", c: "next peek peek next has_next next" } },
        { label: "LeetCode primer", values: { v: "1, 2, 3", c: "next peek next next has_next" } },
        { label: "Pitanja posle kraja", values: { v: "7", c: "has_next peek next has_next has_next" } },
        { label: "Samo uzimanje", values: { v: "2, 4, 6", c: "next next next" } },
        { label: "Samo gledanje", values: { v: "2, 4, 6", c: "peek peek has_next peek" } },
      ],
      parse(q) {
        const parts = q.v.split(/[\s,]+/).filter(Boolean), nums = parts.map(Number);
        if (!nums.length || nums.length > MAX_N || nums.some((x) => !Number.isInteger(x) || x < 1 || x > 1000)) throw new Error(`brojevi: za prikaz od 1 do ${MAX_N} celih brojeva, svaki od 1 do 1000.`);
        const calls = q.c.toLowerCase().split(/[\s,]+/).filter(Boolean).map((t) => { const c = CALLS[t.replace("()", "")]; if (!c) throw new Error(`pozivi: „${LC.esc(t)}“ nije next, peek ni has_next.`); return c; });
        if (!calls.length || calls.length > MAX_CALLS) throw new Error(`pozivi: od 1 do ${MAX_CALLS}.`);
        let left = nums.length;
        for (const c of calls) { if (c !== "has_next" && !left) throw new Error(`pozivi: ${c} posle poslednjeg broja nije dozvoljen.`); if (c === "next") left--; }
        return { nums, calls };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), nums = Array.from({ length: 1 + r(MAX_N) }, () => 1 + r(1000)), calls = [], count = 1 + r(MAX_CALLS); let left = nums.length;
        while (calls.length < count) { const c = left ? ["next", "next", "peek", "has_next"][r(4)] : "has_next"; calls.push(c); if (c === "next") left--; }
        return { nums, calls };
      },
      /** Nezavisno od scena: brojevi se skidaju sa početka spiska. */
      valid({ nums, calls }, got) {
        const rest = [...nums], want = [];
        for (const c of calls) want.push(c === "next" ? rest.shift() : c === "peek" ? rest[0] : rest.length > 0);
        return JSON.stringify(got) === JSON.stringify(want);
      },
    },
    scenes: [task, all, eager, lazy],
    compare: {
      nLabel: "brojeva u izvoru",
      layouts: [["ask", "has_next, peek i next za svaki broj"], ["plain", "samo next, do kraja"], ["first", "skup izvor, uzmi prvih pet"]],
      benchNote: "Vreme je za ceo život jednog omotača, bez pravljenja izvora. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, a svaki poziv dobija druge brojeve. Kod skupog izvora svaki element traži računanje od oko 100 ns. Zadatak dozvoljava do 1.000 brojeva; veći izvori su mereni da se vidi rast.",
      verdictTitle: "Izabrano: tek na pitanje",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { collect_all: "ceo izvor u niz", eager: "jedan unapred" }, kinds = { ask: "sa pitanjima", plain: "samo next", first: "prvih pet" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((s) => r[s] < r.lazy * 0.95).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[s])} prema ${t(r.lazy)}`)));
        const a = at("ask", 1000), p = at("plain", 1000), f = at("first", 1000), g = at("first", 10);
        return `<p>Oba oblika sa jednim poljem su O(1) po pozivu. Izabrano je ono koje vadi tek na pitanje: izvor ne čita ispred potrebe, a za 1.000 brojeva bez ijednog pogleda traje ${t(p.lazy)}, prema ${t(p.eager)} kod čitanja unapred.</p>
        <ul><li><b>Zašto ne jedan unapred:</b> kad se samo uzima, svaki broj prvo prođe kroz polje, i to je ${x(p.eager, p.lazy)} puta sporije. Kad se pre svakog broja i pita i gleda, razlika je manja: ${t(a.eager)} prema ${t(a.lazy)}. Kod skupog izvora se plaća i jedan element viška: za prvih pet ${t(g.eager)} prema ${t(g.lazy)}.</li>
        <li><b>Zašto ne ceo izvor u niz:</b> kad se čita sve, vreme mu je blizu (${t(a.collect_all)} sa pitanjima za 1.000 brojeva). Ali za prvih pet od 1.000 skupih elemenata mu treba ${t(f.collect_all)}, a izabranom ${t(f.lazy)}. Uz to troši O(n) memorije.</li>
        <li><b>Gotov ${code("peekable()")}</b> je meren kao dodatak: ${t(a.standard)} i ${t(p.standard)} za ista dva merenja sa 1.000 brojeva. Iznutra je to isto rešenje, pa u svom programu treba uzeti njega.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom ulazu"}.</li></ul>`;
      },
      article: [
        ["Kada se izvor čita", `
          <table><thead><tr><th>rešenje</th><th>u konstruktoru</th><th>peek, has_next</th><th>next</th><th>pogled traži</th></tr></thead><tbody>
          <tr><td>ceo izvor u niz</td><td>sve</td><td>nikad</td><td>nikad</td><td>&amp;self</td></tr>
          <tr><td>jedan unapred</td><td>jednom</td><td>nikad</td><td>uvek jednom</td><td>&amp;self</td></tr>
          <tr><td>na pitanje</td><td>nikad</td><td>samo prvi put</td><td>samo ako ništa ne čeka</td><td>&amp;mut self</td></tr></tbody></table>`],
        ["Dodatno pitanje: bilo koji tip", `
          <p>Zameni se ${code("i32")} tipom ${code("I::Item")}, i pogled vraća referencu umesto kopije. Tada radi i za tekstove i za bilo šta drugo što se ne kopira:</p>
          <pre>struct Peeking&lt;I: Iterator&gt; {
    source: I,
    upcoming: Option&lt;I::Item&gt;,
}

impl&lt;I: Iterator&gt; Peeking&lt;I&gt; {
    fn peek(&amp;self) -&gt; Option&lt;&amp;I::Item&gt; {
        self.upcoming.as_ref()
    }
}

impl&lt;I: Iterator&gt; Iterator for Peeking&lt;I&gt; {
    type Item = I::Item;
    fn next(&amp;mut self) -&gt; Option&lt;I::Item&gt; {
        std::mem::replace(&amp;mut self.upcoming, self.source.next())
    }
}</pre>
          <p>Ovo je oblik sa čitanjem unapred, jer mu je polje prostije. Oblik na pitanje, za bilo koji tip, stoji na stranici ${concept("peekable", "peekable")}. Kad omotač i sam postane ${concept("impl-iterator", "Iterator")}, na njega opet mogu ${code("map")}, ${code("take")} i petlja ${code("for")}.</p>`],
        ["Kada je čitanje unapred ipak bolje", `
          <p>Kad pogled mora da radi preko obične reference, na primer dok više delova programa samo čita isto stanje. I kad je pravljenje sledećeg elementa sporo, a posao između dva uzimanja može da se obavlja uporedo: tada se namerno čita unapred, da sledeći bude spreman. To više nije jedno polje, nego posebna nit i kanal.</p>`],
        ["Gde se pogled koristi", `
          <ul><li><b>Raščlanjivanje teksta:</b> kraj broja se vidi tek na znaku koji mu ne pripada.</li>
          <li><b>${concept("spajanje-sortiranih-nizova", "Spajanje uređenih tokova")}:</b> uporede se oba sledeća, a uzme se samo manji.</li>
          <li><b>${concept("grupisanje-uzastopnih", "Grupisanje uzastopnih")}:</b> grupa se zatvara kad sledeći više nije isti.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Gotov ${code("peekable()")}.</b> To je treće rešenje iz standardne biblioteke. Zadatak traži da se napravi, pa je samo izmeren.</li>
          <li><b>Kopija iteratora</b>, ${code("source.clone().next()")}. Gleda bez ikakvog polja, ali samo ako izvor ume da se kopira, i svaki pogled ponovo radi posao pravljenja elementa.</li>
          <li><b>Zastavica i broj</b>, ${code("has_peeked: bool")} i ${code("value: i32")}. Isto što i ${code("Option")}, samo što prevodilac ne primeti kad se broj pročita a zastavica ne važi.</li></ul>`],
      ],
    },
  });
})();
