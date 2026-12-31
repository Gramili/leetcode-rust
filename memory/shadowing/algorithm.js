// Shadowing: stanja memorije red po red, i ispod njih traka trajanja. Crteži su iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true }, DIM = { state: "dim" };
  const START = "pub fn run(text: &str) -> String {", OWN = "let s = String::from(text);";
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  const own = (name, t, to, o = {}) => v(name, `ptr, len ${t.length}, cap ${o.cap ?? t.length}`, { to, ...o });
  // Razmak se na slici vidi kao ␣.
  const cells = (t) => [...t].map((c) => (c === " " ? "␣" : c));
  const block = (id, title, t, o = {}) => ({ id, title, cells: cells(t), ...o });
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const withLife = (o, mem, life, steps) => ({
    ...o, height: mem + LC.lifeline.height(life.rows.length),
    frames: (input) => steps(input).map(({ at, ...f }) => ({ ...f, life: { ...life, at } })),
    draw: (f) => [...LC.memory(f, mem), ...LC.lifeline(f.life, mem)],
  });
  const A = "prvo s", B = "drugo s", LETTERS = "slova";

  // ---------- 1. stara vrednost ostaje ----------
  const hidden = withLife({
    id: "ostaje", tab: "1. Stara ostaje", name: "Stara vrednost ostaje", file: "hidden", title: "Ime je novo, a tekst je i dalje na heap-u",
    lead: "Posle <code>let s = s.len();</code> do teksta se više ne može doći. Izgleda kao da je zamenjen brojem, ali niko ga nije oslobodio.",
    pro: "Jedno ime kroz ceo niz koraka, bez text, text_len, text2", con: "Velika vrednost može da ostane u memoriji duže nego što se vidi",
    article: [
      ["Šta drugi let zaista radi", `<p>Pravi novu promenljivu. To što joj je ime isto kao kod neke ranije menja samo jedno: od tog reda se ${code("s")} čita kao nova. Stara ostaje na svom mestu, sa svojom vrednošću. Na slici su zato dva reda, „prvo s“ i „drugo s“, iako u programu oba imaju isto ime.</p>`],
      ["Desna strana još vidi staro ime", `<p>U ${code("let s = s.len();")} se prvo izračuna desna strana, a novo ime važi tek posle tačke i zareza. Zato isti red sme da pročita staru vrednost i da je sakrije.</p>`],
      ["Kada nestaje", `<p>Na kraju bloka, kao i svaka druga promenljiva, i to unazad: prvo ona koja je sakrila, pa sakrivena. Test <code>hiding_drops_nothing</code> to pokazuje na tipu koji pri nestajanju upiše svoje ime. Pravilo o redu je na stranici <a href="../drop_order/index.html">Drop order</a>.</p>`],
      ["Kada to smeta", `<p>Kad je stara vrednost velika, a posao posle nje dug: ceo pročitan fajl stoji u memoriji dok se obrađuje samo broj redova iz njega. Pomaže unutrašnji blok, ili da se vlasnik potroši u istom redu.</p>
        <pre><code>let lines = {
    let text = read_all();
    text.lines().count()
}; // text je ovde već pušten</code></pre>`],
      ["Da li je drugo mesto na stack-u stvarno", `<p>Po pravilima jezika jeste: test <code>two_places_for_one_name</code> pogleda obe adrese i one su različite. Optimizacija sme da spoji mesta ili da vrednost drži u registru, kad se razlika ne može primetiti. Oslobađanje teksta zbog toga ne pomera.</p>`],
    ],
  }, 200, { cols: ["prvi let", "drugi let", "let twice", "format!", "}"], rows: [{ name: A, from: 0, to: 4 }, { name: B, from: 1, to: 4 }] }, ({ text: t }) => {
    const n = t.length, h = (o) => [block("h", LETTERS, t, o)], a = (o) => own(A, t, "h", o), b = (o) => v(B, n, o), w = (o) => v("twice", 2 * n, o);
    return [
      { at: -1, stack: [run()], heap: [], count: [0, 0], hl: [START], say: `Prazan okvir. Na traci ispod slike su dve vrednosti istog imena, i obe idu do kraja funkcije.` },
      { at: 0, stack: [run(a(ON))], heap: h(), count: [1, 0], hl: [OWN], say: `Tekst je na heap-u, a ${code("s")} je njegov vlasnik.` },
      { at: 1, stack: [run(a(DIM), b(ON))], heap: h(), count: [1, 0], hl: ["let s = s.len();"], say: `Desna strana pročita dužinu, ${code(n)}, i ona ide u <b>novu</b> promenljivu. Od sledećeg reda ${code("s")} znači broj. Prvo ${code("s")} je sakriveno, ali nije ni predato ni pušteno.` },
      { at: 2, stack: [run(a(DIM), b(), w(ON))], heap: h(BAD), count: [1, 0], hl: ["let twice = 2 * s;"], say: `Računa se sa brojem. Tekst u ovom trenutku nikome ne treba i niko ne može da ga pročita, a brojač kaže: traženo 1, oslobođeno 0.` },
      { at: 3, stack: [run(a(DIM), b(ON), w(ON))], heap: h(), count: [1, 0], hl: ['format!("{s} {twice}")'], say: `${code("{s}")} uzima poslednje ${code("s")}, dakle ${code(n)}.` },
      { at: 4, stack: [], heap: h(FREED), count: [1, 1], answer: `${n} ${2 * n}`, hl: ['format!("{s} {twice}")'], say: `Kraj bloka. Prvo nestaje broj, pa sakriveni vlasnik, i tek on oslobađa slova.` },
    ];
  });

  // ---------- 2. pogled u sakriveno ----------
  const spaces = (t) => t.length - t.trimStart().length;
  const view = withLife({
    id: "pogled", tab: "2. Pogled u staro", name: "Pogled u sakriveno", file: "view", title: "Novo ime gleda u staru vrednost",
    lead: "Drugo <code>s</code> je pogled na deo prvog. Radi samo zato što sakrivanje nikoga ne pušta: vlasnik je bez imena, ali je i dalje tu.",
    pro: "Vlasnik i pogled ne traže dva imena", con: "Iz imena se više ne vidi da postoji vlasnik",
    article: [
      ["Zašto je ovo ispravno", `<p>Pogled sme da postoji dok postoji vlasnik. Na traci je zelena linija drugog ${code("s")} cela iznad sive linije prvog. Prevodilac gleda upravo to, a ne kako se promenljive zovu.</p>`],
      ["Sa dodelom ne bi moglo", `<p>Da bi ${code("s = s.trim();")} prošlo, u promenljivu tipa ${code("String")} bi morao da stane pogled. A i kad bi se tipovi slagali, dodela bi pustila tekst u koji pogled gleda. Kod sakrivanja nema nijednog od ta dva problema.</p>`],
      ["Gde se ovo sreće", `<p>U čitanju unosa: ${code("let line = line.trim();")}, pa ${code("let line = line.strip_prefix(…)")}. Svaki korak je pogled u isti, prvi tekst, i nijedan ne traži memoriju.</p>`],
      ["Šta ne može", `<p>Pogled da izađe iz funkcije. Vlasnik i dalje nestaje na njenom kraju, i to što mu je ime sakriveno ne menja ništa. O tome je stranica <a href="../dangling_references/index.html">Dangling references</a>.</p>`],
    ],
  }, 200, { cols: ["prvi let", "drugi let", "format!", "}"], rows: [{ name: A, from: 0, to: 3 }, { name: B, from: 1, to: 2, of: [A] }] }, ({ text: t }) => {
    const n = t.length, w = t.trim(), k = spaces(t), lit = Object.fromEntries([...w].map((_, i) => [k + i, "active"]));
    const h = (o) => [block("h", LETTERS, t, o)], a = (o) => own(A, t, "h", o), b = (o) => v(B, `ptr, len ${w.length}`, { to: "h", borrow: true, off: k, ...o });
    return [
      { at: -1, stack: [run()], heap: [], count: [0, 0], hl: [START], say: `Prazan okvir. Zelena linija je pogled, i traje samo dok se koristi.` },
      { at: 0, stack: [run(a(ON))], heap: h(), count: [1, 0], hl: [OWN], say: `Ceo ulaz, zajedno sa razmacima. Bajtova: ${code(n)}.` },
      { at: 1, stack: [run(a(DIM), b(ON))], heap: h({ on: lit }), count: [1, 0], hl: ["let s = s.trim();"], say: `${code("trim")} vraća adresu i dužinu dela bez razmaka${n === w.length ? ". Ovde razmaka nema, pa je to ceo tekst" : `: ${code(w.length)} od ${code(n)}`}. Drugo ${code("s")} gleda u slova koja drži prvo.` },
      { at: 2, stack: [run(a(DIM), b(ON))], heap: h(), count: [1, 0], hl: ['format!("{s}!")'], say: `Čitanje preko pogleda. Da je sakrivanje pustilo prvi tekst, ova adresa bi vodila u oslobođenu memoriju.` },
      { at: 3, stack: [], heap: h(FREED), count: [1, 1], answer: `${w}!`, hl: ['format!("{s}!")'], say: `Pogled nema šta da oslobodi. Slova pušta prvo ${code("s")}, jednom.` },
    ];
  });

  // ---------- 3. dodela ----------
  const NEXT = "kraj", SET = 's = String::from("kraj");';
  const assigned = withLife({
    id: "dodela", tab: "3. Dodela", name: "Dodela", file: "assigned", title: "Bez let: stara vrednost nestaje odmah",
    lead: "Razlika u izvoru je jedna reč, <code>let</code>. Bez nje se ne pravi nova promenljiva, nego se u postojeću upiše nova vrednost, a stara se pusti.",
    pro: "Memorija stare vrednosti se vrati odmah", con: "Traži mut, i tip mora da ostane isti",
    article: [
      ["Red događaja", `<ol><li>Izračuna se desna strana, u celini.</li><li>Pusti se stara vrednost.</li><li>Nova se upiše na njeno mesto.</li></ol><p>Zato u jednom trenutku postoje obe. Test <code>assignment_drops_the_old_value</code> beleži taj red.</p>`],
      ["Dodela i sakrivanje, jedno pored drugog", `<table><thead><tr><th></th><th>${code("let s = …")}</th><th>${code("s = …")}</th></tr></thead><tbody>
        <tr><td>nova promenljiva</td><td>da</td><td>ne</td></tr>
        <tr><td>stara vrednost nestaje</td><td>na kraju bloka</td><td>odmah</td></tr>
        <tr><td>drugačiji tip</td><td>može</td><td>ne može</td></tr>
        <tr><td>treba ${code("mut")}</td><td>ne</td><td>da</td></tr>
        <tr><td>vidi se izvan unutrašnjeg bloka</td><td>ne</td><td>da</td></tr></tbody></table>`],
      ["Kad u promenljivoj nema ničega", `<p>Prva dodela promenljivoj koja je samo najavljena (${code("let s;")}) ili iz koje je vrednost već predata nema šta da pusti. Prevodilac to zna iz toka programa.</p>`],
      ["Ako ti stara vrednost treba", `<p>${code("std::mem::replace(&mut s, nova)")} upiše novu, a staru vrati umesto da je pusti. Slike su na stranici <a href="../take_replace_swap/index.html">Take, replace and swap</a>.</p>`],
    ],
  }, 230, { cols: ["let mut s", "let n", "s = …", "format!", "}"], rows: [{ name: "prvi tekst", from: 0, to: 2 }, { name: "drugi tekst", from: 2, to: 4 }] }, ({ text: t }) => {
    const n = t.length, one = (o) => block("h1", "prvi tekst", t, o), two = (o) => block("h2", "drugi tekst", NEXT, o), num = (o) => v("n", n, o);
    return [
      { at: -1, stack: [run()], heap: [], count: [0, 0], hl: [START], say: `Prazan okvir. Na traci su sada dva teksta, a promenljiva će biti jedna.` },
      { at: 0, stack: [run(own("s", t, "h1", ON))], heap: [one()], count: [1, 0], hl: ["let mut s = String::from(text);"], say: `Prvi tekst. ${code("mut")} je potreban jer će se ${code("s")} menjati.` },
      { at: 1, stack: [run(own("s", t, "h1"), num(ON))], heap: [one()], count: [1, 0], hl: ["let n = s.len();"], say: `Dužina ide u promenljivu drugog imena.` },
      { at: 2, stack: [run(own("s", t, "h1"), num(), own("nova", NEXT, "h2", ON))], heap: [one(), two()], count: [2, 0], hl: [SET], say: `Prvo desna strana: nov tekst je napravljen, a nema svoje mesto. Stari još postoji.` },
      { at: 2, stack: [run(v("s", "", { moved: "pušteno", ...BAD }), num(), own("nova", NEXT, "h2"))], heap: [one(FREED), two()], count: [2, 1], hl: [SET], say: `Zatim se <b>pušta stara vrednost</b>, usred funkcije. Kod sakrivanja se ovo nije desilo.` },
      { at: 2, stack: [run(own("s", NEXT, "h2", ON), num())], heap: [one(FREED), two()], count: [2, 1], hl: [SET], say: `Nova se premešta u ${code("s")}. Promenljiva je ista, i mesto na stack-u je isto.` },
      { at: 3, stack: [run(own("s", NEXT, "h2", ON), num(ON))], heap: [one(FREED), two()], count: [2, 1], hl: ['format!("{s} {n}")'], say: `Od prvog teksta je ostala samo dužina, ${code(n)}.` },
      { at: 4, stack: [], heap: [one(FREED), two(FREED)], count: [2, 2], answer: `${NEXT} ${n}`, hl: ['format!("{s} {n}")'], say: `Na kraju nestaje samo drugi tekst. Prvi je odavno pušten.` },
    ];
  });

  // ---------- 4. petlja ----------
  const IN = "unutrašnje count", OUT = "spoljno count", INC = "let count = count + 1;", PUSH = "out.push(char::from(b'0' + count));";
  const numbered = (t) => [...t.trim()].map((c) => `1${c}`).join("");
  const loop = {
    id: "petlja", tab: "4. Petlja", name: "Brojač u petlji", file: "in_loop", title: "Svako slovo ima redni broj 1", ...pic(240),
    lead: "Program treba da numeriše slova: 1, 2, 3. Prevodi se bez upozorenja, a svako dobije broj 1. Jedna suvišna reč <code>let</code> je napravila nov brojač u svakom prolazu.",
    pro: "Telo petlje ne može slučajno da pokvari spoljnu promenljivu", con: "Kad je trebalo da je promeni, prevodilac ćuti",
    article: [
      ["Zašto uvek 1", `<p>Desna strana čita spoljni ${code("count")}, u kome je 0. Zbir 1 ide u nov, unutrašnji. On nestaje na kraju prolaza, a spoljni je i dalje 0. Sledeći prolaz počinje od istog mesta.</p>`],
      ["Kako se popravlja", `<p>Izbaci ${code("let")} i dodaj ${code("mut")} spolja: ${code("let mut count = 0;")}, pa ${code("count += 1;")}. Još bolje je bez brojača: ${code("for (i, letter) in text.trim().chars().enumerate()")}.</p>`],
      ["Zašto nema upozorenja", `<p>Obe promenljive su upotrebljene, pa nema ni neiskorišćene promenljive. Da se unutrašnja posle sakrivanja ne čita, ${code("rustc")} bi javio ${code("unused variable")}. To upozorenje uz ime koje „sigurno koristiš“ obično znači suvišan ${code("let")}.</p>`],
      ["Može li da se zabrani", `<p>Clippy ima tri pravila, isključena dok se ne zatraže: ${code("shadow_same")}, ${code("shadow_reuse")} i ${code("shadow_unrelated")}. Drugo bi javilo baš ovaj red. Javilo bi i prvi i drugi program, u kojima je sakrivanje dobro, pa je zabrana za ceo projekat prestroga.</p>`],
    ],
    frames({ text: t }) {
      const w = [...t.trim()], c0 = (o) => v(OUT, 0, o), out = (s, o) => own("out", s, "o", { cap: 16, ...o }), heap = (s, o) => [block("o", "slova od out", s, { cap: 16, ...o })];
      const f = [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: `Slova za numerisanje: ${code(w.length)}.` },
        { stack: [run(c0(ON))], heap: [], count: [0, 0], hl: ["let count = 0;"], say: `Brojač počinje od 0. Nije ${code("mut")}, i to je prvi znak da se neće promeniti.` },
        { stack: [run(c0(), out("", ON))], heap: heap(""), count: [1, 0], hl: ["let mut out = String::with_capacity(16);"], say: `Tekst u koji se piše, sa mestom za 16 bajtova.` },
      ];
      let s = "";
      w.forEach((c, i) => {
        const first = i === 0, inner = (o) => v(IN, 1, o);
        if (i < 2) f.push({ stack: [run(c0(first ? {} : BAD), out(s), v("letter", c), inner(ON))], heap: heap(s), count: [1, 0], hl: [INC], say: first ? `Prvi prolaz. 0 + 1 = 1, ali rezultat ide u <b>novu</b> promenljivu, koja postoji samo u telu petlje.` : `Drugi prolaz. Unutrašnji ${code("count")} iz prvog je nestao, a spoljni je i dalje 0. Opet 0 + 1 = 1.` });
        s += `1${c}`;
        f.push({ stack: [run(c0(), out(s, ON), v("letter", c), inner())], heap: heap(s, { on: { [2 * i]: "active", [2 * i + 1]: "active" } }), count: [1, 0], hl: [PUSH, "out.push(letter);"], say: first ? `Upisuju se 1 i ${code(c)}. Zasad izgleda ispravno.` : i === 1 ? `Upisano je 1 umesto 2. Ko proba program na jednom slovu, ovo ne vidi.` : `Slovo ${code(c)}, opet uz broj 1.` });
      });
      f.push({ stack: [run(c0(BAD), out(s))], heap: heap(s), count: [1, 0], hl: ['format!("{out} {count}")'], say: `Posle petlje se opet vidi spoljno ime, a u njemu 0. Nijedan prolaz ga nije dotakao.` });
      f.push({ stack: [], heap: heap("", FREED), count: [1, 1], answer: `${s} 0`, hl: ['format!("{out} {count}")'], say: `Rezultat je ${code(`${s} 0`)}. Trebalo je ${code(`${w.map((c, i) => `${i + 1}${c}`).join("")} ${w.length}`)}.` });
      return f;
    },
  };

  // ---------- 5. čuvar ----------
  const CRASH = "RefCell already borrowed", PANIC = "panika: RefCell already borrowed", MUT = "cell.borrow_mut().push('!');", NEW = "let cell = RefCell::new(String::from(text));";
  const LOOK1 = "prvo look", LOOK2 = "drugo look";
  const guard = {
    id: "cuvar", tab: "5. Sakriven čuvar", name: "Sakriven čuvar", file: "guard", crashes: CRASH, title: "Pozajmica bez imena, a i dalje važi", ...pic(290),
    lead: "Ista pojava kao u prvom programu, samo što stara vrednost ne drži memoriju nego <b>dozvolu</b>. Program se prevede, a padne kad neko drugi zatraži izmenu.",
    pro: "Panika pokaže tačan red", con: "Uzrok je dva reda iznad, u promenljivoj koja se više ne vidi",
    article: [
      ["Šta je ovde čuvar", `<p>${code("cell.borrow()")} vraća ${code("Ref<String>")}. Dok on postoji, brojač u ${code("RefCell")}-u je veći od 0 i niko ne sme da menja. Brojač se vrati tek kad čuvar nestane. Kako radi brojač: <a href="../refcell_runtime/index.html">RefCell at runtime</a>.</p>`],
      ["Kako se popravlja", `<ul><li>Bez imena za čuvara: ${code("let look = cell.borrow().len();")}. On tada nestaje na kraju tog reda, vidi <a href="../temporaries/index.html">Temporaries</a>.</li>
        <li>Pusti ga pre nego što mu sakriješ ime. ${code("drop(look)")} posle sakrivanja bi pustio broj, a ne čuvara.</li>
        <li>Stavi čitanje u unutrašnji blok.</li></ul><p>Sva tri oblika su u testu <code>the_guard_is_gone</code>.</p>`],
      ["Sa bravom je gore", `<p>${code("Mutex")} radi isto, ali nema ko da prijavi grešku: druga ${code("lock()")} u istoj niti ne mora da panikuje, nego sme i da stane zauvek. Koliko dugo bravu treba držati, tema je stranice <a href="../../rust_patterns/lock_scope/index.html">Short lock scope</a>.</p>`],
      ["Zašto prevodilac ne pomaže", `<p>Sa običnim pogledom bi pomogao, i to tako što ne bi bilo problema: ${code("&")} traje do poslednje upotrebe, pa bi se ugasio čim se dužina pročita. Čuvar je vrednost sa ${code("drop")}-om, i zato traje do kraja bloka.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, h = (o) => [block("h", LETTERS, t, o)], flag = (x, o) => v("cell.brojač", x, { size: 8, ...o }), val = (o) => own("cell.tekst", t, "h", o), g = (o) => v(LOOK1, "adresa", { to: "run.cell.tekst", borrow: true, size: 16, ...o }), num = (o) => v(LOOK2, n, o);
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: `Prazan okvir.` },
        { stack: [run(flag(0, ON), val(ON))], heap: h(), count: [1, 0], hl: [NEW], say: `${code("cell")} je jedna promenljiva, nacrtana u dva reda: brojač pozajmica i tekst.` },
        { stack: [run(flag(1, ON), val(), g(ON))], heap: h(), count: [1, 0], hl: ["let look = cell.borrow();"], say: `Čuvar je napravljen, i brojač je 1.` },
        { stack: [run(flag(1), val(), g(DIM), num(ON))], heap: h(), count: [1, 0], hl: ["let look = look.len();"], say: `${code("look")} je od sada broj ${code(n)}. Čuvar je sakriven, ali brojač je ostao 1.` },
        { stack: [run(flag(1, BAD), val(), g(BAD), num())], heap: h(), count: [1, 0], error: PANIC, crash: CRASH, hl: [MUT], say: `Za izmenu brojač mora da bude 0. Program pada, a na ekranu nema nijedne pozajmice koja se još koristi.` },
        { stack: [run(flag(0, ON), val())], heap: h(), count: [1, 0], error: PANIC, crash: CRASH, hl: [MUT], say: `Panika zatvara okvir unazad. Tek sada nestaje i čuvar, i brojač se vraća na 0.` },
        { stack: [], heap: h(FREED), count: [1, 1], error: PANIC, crash: CRASH, answer: "pada: already borrowed", hl: [MUT], say: `Zatim nestaje ${code("cell")}, sa slovima. Do rezultata nije stiglo.` },
      ];
    },
  };

  // ---------- 6. E0308 ----------
  const ERR = "E0308: s je String, a dodeljuje se broj";
  const type = {
    id: "greska", tab: "6. E0308", name: "Dodela drugog tipa", file: "other_type", fails: "E0308", title: "Bez let tip ne može da se promeni", ...pic(240),
    lead: "Prvi program bez reči <code>let</code>. Promenljiva je i dalje ona stara, a njeno mesto je napravljeno za <code>String</code>.",
    pro: "Tip promenljive je isti od početka do kraja njenog života", con: "Poruka predlaže pretvaranje, a ne let",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0308]: mismatched types</code>, uz <code>expected \`String\`, found \`usize\`</code>, a kod prvog reda <code>expected due to this value</code>.</p>`],
      ["Predlog koji ne treba uzeti", `<p>Ispod piše <code>try using a conversion method</code>, sa <code>s.len().to_string()</code>. Program bi se tada preveo, a dužina bi postala tekst. Ako je namera bila nov korak pod istim imenom, treba ${code("let s = s.len();")}.</p>`],
      ["Zašto ne može", `<p>${code("String")} je 24 bajta, ${code("usize")} osam, i pri nestajanju prvi treba da oslobodi slova, a drugi ništa. Prevodilac za svaku promenljivu zna jedan tip i po njemu bira šta radi na kraju bloka. Nova promenljiva nema taj problem, jer ima i svoj tip i svoje mesto.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, h = (o) => [block("h", LETTERS, t, o)], s = (o) => own("s", t, "h", o);
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: `Prazan okvir.` },
        { stack: [run(s(ON))], heap: h(), count: [1, 0], hl: ["let mut s = String::from(text);"], say: `Mesto od 24 bajta. Tip ${code("String")} je određen ovde, i važi dok promenljiva postoji.` },
        { stack: [run(s(), v("s.len()", n, ON))], heap: h(), count: [1, 0], hl: ["s = s.len();"], say: `Desna strana je izračunata: broj ${code(n)}, 8 bajtova.` },
        { stack: [run(s(BAD), v("s.len()", n, BAD))], heap: h(), count: [1, 0], error: ERR, hl: ["s = s.len();"], say: `Nema ${code("let")}, pa broj treba da ide u postojeće mesto. Prevodilac ovde staje.` },
        { stack: [run(v("s", n, { size: 24, ...BAD }))], heap: h({ freed: "nema vlasnika", ...BAD }), count: [1, 0], error: ERR, answer: "ne prevodi se: E0308", hl: ['format!("{s}")'], say: `Da se broj ipak upiše preko adrese, na kraju bloka bi trebalo osloboditi slova, a niko više ne zna gde su.` },
      ];
    },
  };

  LC.start({
    title: "Shadowing", group: "Stack", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "Drugi let sa istim imenom ne briše prvu vrednost: ona živi do kraja bloka. Kako se to razlikuje od dodele, i dva kvara koji iz toga nastanu.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst, sme i sa razmacima oko reči", size: 14 }],
      presets: [{ label: "Reč sa razmacima", values: { text: "  luk " } }, { label: "Bez razmaka", values: { text: "hvala" } }, { label: "Jedno slovo", values: { text: " a" } }],
      parse({ text }) {
        if (!/^ {0,3}[a-zA-Z]{1,8} {0,3}$/.test(text)) throw new Error("Jedna reč, do 8 slova bez kvačica, sa najviše tri razmaka ispred i iza.");
        return { text };
      },
      random: (rnd) => { const gap = () => " ".repeat(Math.floor(rnd() * 4)); return { text: gap() + Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("") + gap() }; },
      valid: ({ text: t }, answer, { id }) => answer === { ostaje: `${t.length} ${2 * t.length}`, pogled: `${t.trim()}!`, dodela: `${NEXT} ${t.length}`, petlja: `${numbered(t)} 0`, cuvar: "pada: already borrowed", greska: "ne prevodi se: E0308" }[id],
    },
    scenes: [hidden, view, assigned, loop, guard, type],
    compare: {
      tab: "Pravila", verdictTitle: "let pravi novu promenljivu, uvek",
      verdict: () => `<p>Sakrivanje se tiče <b>imena</b>, a ne vrednosti. Šta će biti sa starom vrednošću, zavisi od toga šta je na desnoj strani:</p>
        <table><thead><tr><th>red</th><th>stara vrednost</th></tr></thead><tbody>
        <tr><td>${code("let s = s.len();")}</td><td>samo pročitana, živi do kraja bloka</td></tr>
        <tr><td>${code("let s = s.trim();")}</td><td>pozajmljena, i mora da živi</td></tr>
        <tr><td>${code("let s = s;")}, ${code("let s = s + \"!\";")}</td><td>premeštena u novu, pa stare više nema</td></tr>
        <tr><td>${code("s = nova;")}</td><td>puštena odmah; ovo nije sakrivanje</td></tr></tbody></table>
        <p>Koristi ga kad je ista stvar u sledećem obliku: sirov unos, pa skraćen, pa pročitan broj. Ne koristi ga za dve različite stvari, ni za vrednost koja drži bravu, pozajmicu ili mnogo memorije.</p>`,
      article: [
        ["mut samo dok treba", `<p>${code("let mut list = list;")} i kasnije ${code("let list = list;")} premeste niz iz promenljive u promenljivu. Između ta dva reda sme da se menja, a posle ne: izmena daje E0596. Blok na heap-u je sve vreme isti. Oba primera su u <code>lib.rs</code>.</p>`],
        ["Unutrašnji blok vraća staro ime", `<p>Kad se blok završi, ime opet znači ono što je značilo pre njega. Zato sakrivanje u telu ${code("if")} ili petlje nikad ne menja ono što je spolja; to je ceo četvrti program.</p>`],
        ["Šta je izostavljeno", `<p>Sakrivanje u uzorcima, na primer ${code("if let Some(name) = name")}. Pravilo je isto: unutra je novo ime, a posle bloka opet staro. Šta takav uzorak uzme, a šta samo pogleda: <a href="../binding_modes/index.html">Pattern binding modes</a>.</p>`],
        ["Povezane stranice", `<ul><li><a href="../drop_order/index.html"><b>Drop order</b></a>: kojim redom nestaju obe vrednosti.</li>
          <li><a href="../temporaries/index.html"><b>Temporaries</b></a>: vrednost koja nema nijedno ime živi kraće, a ne duže.</li>
          <li><a href="../moves/index.html"><b>Move, clone and copy</b></a>: kad desna strana potroši staru vrednost.</li>
          <li><a href="../../rust_patterns/raii_guard/index.html"><b>RAII guard</b></a>: vrednosti čije je trajanje cela poenta.</li><li><a href="../peak_memory/index.html"><b>Peak memory</b></a>: novo ime ne pušta staro, pa oba drže memoriju.</li></ul>`],
        ["Dokumentacija", `<p>${doc("book/ch03-01-variables-and-mutability.html#shadowing", "Shadowing")}, ${doc("reference/names/scopes.html#pattern-binding-shadowing", "Pattern binding shadowing")}, ${doc("reference/destructors.html", "Destructors")} (o dodeli i kraju bloka) i ${doc("error_codes/E0308.html", "E0308")}.</p>`],
      ],
    },
  });
})();
