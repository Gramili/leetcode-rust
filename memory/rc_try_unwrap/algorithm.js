// Rc::try_unwrap: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FOUND = { state: "found" }, FREED = { freed: true };
  const page = (path, t) => `<a href="../${path}/index.html">${t}</a>`, list = (a) => `[${a.join(", ")}]`;
  const START = "pub fn run(nums: &[i32]) -> String {", CLONE = "let b = Rc::clone(&a);";
  const rc = (name, o) => v(name, "adresa", { to: "r", ...o }), gone = (name, why = true) => v(name, "", { moved: why });
  const own = (a, o, name = "own") => v(name, `ptr, len ${a.length}, cap ${a.length}`, { to: "n", ...o });
  // Rc<Vec<i32>> su dva bloka: brojači zajedno sa Vec-om, i sami brojevi.
  const box = (strong, weak, a, o) => ({ id: "r", title: "brojači i Vec", text: `jakih ${strong}, slabih ${weak}; ptr, len ${a.length}`, to: "n", ...o });
  const items = (a, o) => ({ id: "n", title: "brojevi", cells: a.map(String), ...o });
  const freedBox = { id: "r", title: "brojači i Vec", ...FREED };
  const f = (stack, heap, count, hl, say, o) => ({ stack, heap, count, hl: [hl].flat(), say, ...o });
  // Visina crteža se računa iz kadrova; broj redova ne zavisi od unosa.
  const scene = (o, frames) => {
    const low = Math.max(...frames({ nums: [3, 1, 4] }).flatMap((x) => LC.memory({ ...x, count: null, error: null }, 0).filter((m) => m.type === "cell").map((m) => m.y + m.h))), height = Math.max(low, 150) + (o.fails ? 92 : 34);
    return { ...o, frames, height, draw: (x) => LC.memory(x, height) };
  };

  const sole = scene({
    id: "jedini", tab: "1. Jedini vlasnik", name: "try_unwrap vraća Ok", file: "sole", title: "Vrednost izađe na stack, a brojači nestanu",
    lead: "Dok su podaci nastajali, delilo ih je više delova programa. Sada je ostao jedan vlasnik, a brojači i dalje stoje uz vrednost. Može li ona da postane običan <code>Vec</code>, bez kopiranja?",
    pro: "Bez kopije i bez traženja memorije, a rezultat je običan Vec", con: "Uspeh zavisi od brojača, pa slučaj Err mora da postoji u kodu",
    article: [
      ["Šta se stvarno prepiše", `<p>Samo ono što je u <code>Rc</code>-u. To je ovde <code>Vec</code>, dakle tri broja: adresa, dužina i kapacitet. Sami brojevi se ne diraju. Test <code>taking_out_frees_only_the_counters</code> potvrđuje: nijedno traženje memorije i jedno oslobađanje.</p>`],
      ["Kad je kopija ipak velika", `<p>Ako je u <code>Rc</code>-u vrednost bez heap-a, na primer <code>[u8; 4096]</code>, na stack prelazi cela. Ništa se ne duplira, ali 4096 bajtova mora da se prepiše.</p>`],
      ["Zašto Rc::try_unwrap(a)", `<p>Kao i ostale funkcije <code>Rc</code>-a, poziva se preko imena tipa. Prima <code>a</code>, a ne <code>&amp;a</code>: ručka se troši. Da ostane, kroz nju bi se i dalje moglo do vrednosti koja je već izašla.</p>`],
      ["Šta se dobija", `<p>Pravo da se menja bez <code>make_mut</code>, da se preda funkciji koja traži <code>Vec</code>, ili da se pošalje u drugu nit, što <code>Rc</code> ne sme.</p>`],
    ],
  }, ({ nums: a }) => {
    const r = [...a].reverse(), TRY = "let Ok(mut own) = Rc::try_unwrap(a) else {", before = (o) => v("before", "adresa", { to: "n", borrow: true, ...o });
    return [
      f([run()], [], [0, 0], START, "Prazan okvir."),
      f([run(rc("a", ON))], [box(1, 0, a), items(a)], [2, 0], "let a = Rc::new(nums.to_vec());", `Dva bloka: u jednom su brojači i sam ${code("Vec")}, a u drugom brojevi. Vlasnik je jedan.`),
      f([run(rc("a"), before(ON))], [box(1, 0, a), items(a)], [2, 0], "let before = a.as_ptr();", `Pamti se gde su brojevi, da se na kraju vidi da li su se selili.`),
      f([run(gone("a"), before(), own(a, ON))], [freedBox, items(a)], [2, 1], TRY, `Brojač jakih je 1, pa je odgovor ${code("Ok")}. ${code("Vec")} iz bloka prelazi u ${code("own")} na stack-u, a blok sa brojačima se oslobađa: više nema šta da broji.`),
      f([run(gone("a"), before(), own(r))], [freedBox, items(r, { on: Object.fromEntries(a.map((_, i) => [i, "active"])) })], [2, 1], "own.reverse();", `${code("own")} je običan ${code("Vec")}. Od brojeva ga sada deli jedan skok, a ne dva, i menja se bez ikakvog pitanja.`),
      f([run(gone("a"), before(), own(r), v("same", "true", { size: 1, ...FOUND }))], [freedBox, items(r)], [2, 1], "let same = own.as_ptr() == before;", `Brojevi su sve vreme na istom mestu.`),
      f([], [freedBox, items(r, FREED)], [2, 2], 'format!("{own:?} {same}")', `Dva traženja, oba od pravljenja. Izlazak iz ${code("Rc")}-a nije tražio nijedno.`, { answer: `${list(r)} true` }),
    ];
  });

  const refused = scene({
    id: "odbijeno", tab: "2. Ima i drugog", name: "try_unwrap vraća Err", file: "refused", title: "Kad ne može, Rc se vraća neoštećen",
    lead: "Isti poziv, ali <code>b</code> i dalje gleda iste brojeve. Vrednost ne sme da mu nestane. A funkcija je već preuzela <code>a</code>: šta biva sa njim?",
    pro: "Neuspeh ništa ne menja, pa može da se pokuša ponovo", con: "Razlog odbijanja je negde drugde u programu, a poruka ne kaže gde",
    article: [
      ["Zašto Err nosi Rc", `<p>Funkcija prima vlasništvo pre nego što zna ishod. Zato i u slučaju neuspeha mora da ga vrati, inače bi neuspeh značio i gubitak ručke. Test <code>refusal_gives_the_same_rc_back</code> proverava da je to isti blok i da je brojač i dalje 2.</p>`],
      ["Zatvorenje kao zaboravljen vlasnik", `<p>Čest oblik je <code>Rc&lt;RefCell&lt;Vec&lt;_&gt;&gt;&gt;</code> u koji zatvorenje upisuje, a na kraju se rezultat vadi sa <code>Rc::try_unwrap(log).unwrap().into_inner()</code>. Dok zatvorenje postoji, i ono je vlasnik, pa poziv ne uspe. Pomaže <code>drop(add)</code> pre vađenja; ceo primer je u <code>lib.rs</code>.</p>`],
      ["Da li pisati unwrap", `<p>Samo ako bi još jedan vlasnik na tom mestu značio grešku u programu. Panika tada kaže gde je pretpostavka pala. <code>unwrap</code> pri tome traži da tip ima <code>Debug</code>, jer ispisuje ono što je u grešci; bez njega se dobija E0277.</p>`],
      ["Kad se ne može čekati", `<p><code>Rc::unwrap_or_clone(a)</code> uvek uspe: jedini vlasnik dobije vrednost, a inače se klonira. Za <code>Vec</code> je to jedno traženje memorije (test <code>unwrap_or_clone_copies_only_when_shared</code>).</p>`],
    ],
  }, ({ nums: a }) => {
    const NO = "let Err(back) = Rc::try_unwrap(a) else {", held = (o) => v("held", 2, o);
    return [
      f([run()], [], [0, 0], START, "Prazan okvir."),
      f([run(rc("a", ON), rc("b", ON))], [box(2, 0, a), items(a)], [2, 0], ["let a = Rc::new(nums.to_vec());", CLONE], `Dva vlasnika iste vrednosti, brojač je 2.`),
      f([run(gone("a"), rc("b"), v("back", "Err, 0: adresa", { to: "r", ...BAD }))], [box(2, 0, a), items(a)], [2, 0], NO, `Brojač nije 1, pa je odgovor ${code("Err")}. U njemu je <b>isti</b> ${code("Rc")} koji je predat, samo pod novim imenom.`),
      f([run(gone("a"), rc("b"), rc("back"), held(ON))], [box(2, 0, a, FOUND), items(a)], [2, 0], "let held = Rc::strong_count(&back);", `Brojač je i dalje 2. Pokušaj na heap-u nije promenio ništa.`),
      f([run(gone("a"), gone("b", "pušteno"), rc("back"), held())], [box(1, 0, a, ON), items(a)], [2, 0], "drop(b);", `Drugi vlasnik odlazi, i brojač pada na 1.`),
      f([run(gone("a"), gone("b", "pušteno"), gone("back"), held(), own(a, ON))], [freedBox, items(a)], [2, 1], "let Ok(own) = Rc::try_unwrap(back) else {", `Drugi pokušaj, sa ručkom iz greške, uspeva. Da ručka nije stigla nazad, ovog pokušaja ne bi bilo.`),
      f([], [freedBox, items(a, FREED)], [2, 2], 'format!("{own:?} {held}")', `Vrednost je izašla čim je ostala sa jednim vlasnikom.`, { answer: `${list(a)} 2` }),
    ];
  });

  const last = scene({
    id: "poslednji", tab: "3. into_inner", name: "into_inner", file: "last_one", title: "Poslednji koji ode iznosi vrednost",
    lead: "Nekad niko neće ponovo da pokušava. Svako završi svoj deo i preda ručku, a vrednost treba da dobije onaj ko je poslednji, ma ko to bio.",
    pro: "Tačno jedan poziv dobije vrednost, i niko ne mora da vodi evidenciju", con: "Ko dobije None, ostao je i bez svoje ručke",
    article: [
      ["Razlika od try_unwrap", `<p>Obe funkcije gledaju isti brojač. <code>try_unwrap</code> u neuspehu <b>vraća</b> ručku, a <code>into_inner</code> je <b>pusti</b> i vrati <code>None</code>. Zato posle nje brojač padne, i sledeći može da bude poslednji.</p>`],
      ["Obećanje iz dokumentacije", `<p>Ako se <code>into_inner</code> pozove nad svakom ručkom, vrednost dobije tačno jedan poziv. To važi i za <code>Arc</code>, sa pozivima iz više niti. Test <code>into_inner_has_exactly_one_winner</code> to ponavlja 300 puta sa dve prave niti.</p>`],
      ["Gde se koristi", `<p>Više poslova upisuje u zajednički rezultat, a onaj koji završi poslednji ga sređuje i šalje dalje. Umesto posebnog brojača „koliko je još ostalo“ služi onaj koji <code>Rc</code> ionako ima.</p>`],
      ["Tip ne mora da ima Debug", `<p>Greška ne nosi ručku, pa ni <code>unwrap</code> nema šta da ispiše. <code>Rc::into_inner(a).unwrap()</code> zato radi i za tip bez <code>Debug</code>.</p>`],
    ],
  }, ({ nums: a }) => {
    const first = (o) => v("first", "None", o);
    return [
      f([run()], [], [0, 0], START, "Prazan okvir."),
      f([run(rc("a", ON))], [box(1, 0, a), items(a)], [2, 0], "let a = Rc::new(nums.to_vec());", `Prvi vlasnik.`),
      f([run(rc("a"), rc("b", ON))], [box(2, 0, a), items(a)], [2, 0], CLONE, `I drugi. Ko će završiti poslednji, u većem programu se unapred ne zna.`),
      f([run(gone("a"), rc("b"), first(BAD))], [box(1, 0, a, ON), items(a)], [2, 0], "let first = Rc::into_inner(a);", `Nije poslednji, pa dobija ${code("None")}. Njegova ručka je pri tome puštena, i brojač je pao na 1.`),
      f([run(gone("a"), gone("b"), first(), v("last", "Some, 0: ptr", { to: "n", size: 24, ...FOUND }))], [freedBox, items(a)], [2, 1], "let last = Rc::into_inner(b);", `Isti poziv, a sada je brojač 1. ${code("Vec")} izlazi iz bloka u ${code("last")}, a brojači se oslobađaju.`),
      f([], [freedBox, items(a, FREED)], [2, 2], 'format!("{first:?} {last:?}")', `Od dva poziva jedan je dobio vrednost. Da su pozivi zamenili mesta, dobio bi je onaj drugi.`, { answer: `None Some(${list(a)})` }),
    ];
  });

  const lose = scene({
    id: "ok_gubi", tab: "4. try_unwrap i ok", name: "try_unwrap(…).ok()", file: "both_lose", title: "Oba su pitala, i niko nije dobio ništa",
    lead: "<code>Arc::try_unwrap(a).ok()</code> izgleda isto kao <code>Arc::into_inner(a)</code>. U dve niti nije: vrednost može da nestane, a da je ne dobije nijedna. Ovde je taj redosled napisan red po red, u jednoj niti, pa se ponavlja svaki put.",
    pro: "Nema neispravnog pristupa: memorija se uredno oslobodi", con: "Rezultat je izgubljen, i to samo pri nekom rasporedu niti",
    article: [
      ["Dva koraka umesto jednog", `<p><code>try_unwrap</code> pogleda brojač i vrati ručku. <code>ok()</code> je zatim pusti. Između ta dva koraka i druga nit stigne da pogleda brojač, i vidi da je još 2. Posle toga obe puste svoju, i brojač ode na nulu dok vrednost niko ne drži.</p>`],
      ["Zašto into_inner to nema", `<p>Kod nje su smanjenje brojača i pitanje „jesam li poslednji“ jedan nedeljiv korak. Od dve niti jedna mora da bude druga po redu, i ona dobija vrednost.</p>`],
      ["Šta kaže dokumentacija", `<p>Uz <code>Arc::try_unwrap</code> piše da se strogo preporučuje <code>into_inner</code> ako se ručka iz <code>Err</code> ne zadržava, i opisan je baš ovaj redosled. Za <code>Rc</code> su dva zapisa ista, jer u jednoj niti između <code>try_unwrap</code> i <code>ok</code> u istom izrazu niko ne može da se umetne.</p>`],
      ["Kako se prepozna", `<p>Program najčešće radi, a s vremena na vreme rezultat nedostaje. Traži <code>try_unwrap(…).ok()</code> i <code>if let Ok(x) = Arc::try_unwrap(…)</code> bez <code>else</code>: i tu se ručka iz greške tiho pusti.</p>`],
    ],
  }, ({ nums: a }) => {
    const err = (name, o) => v(name, "Err, 0: adresa", { to: "r", size: 24, ...o }), none = (name, o) => v(name, "None", { size: 24, ...o }), aA = gone("a"), aB = gone("b");
    return [
      f([run()], [], [0, 0], START, "Prazan okvir."),
      f([run(rc("a", ON), rc("b", ON))], [box(2, 0, a), items(a)], [2, 0], ["let a = Arc::new(nums.to_vec());", "let b = Arc::clone(&a);"], `Dve ručke iste vrednosti. Zamisli da je ${code("a")} u jednoj niti, a ${code("b")} u drugoj.`),
      f([run(aA, rc("b"), err("ask_a", BAD))], [box(2, 0, a), items(a)], [2, 0], "let ask_a = Arc::try_unwrap(a);", `Prva pita. Brojač je 2, pa dobija svoju ručku nazad, u grešci.`),
      f([run(aA, aB, err("ask_a"), err("ask_b", BAD))], [box(2, 0, a), items(a)], [2, 0], "let ask_b = Arc::try_unwrap(b);", `Druga pita pre nego što je prva svoju pustila. Brojač je i dalje 2, pa je i njoj odgovor ${code("Err")}.`),
      f([run(aA, aB, gone("ask_a"), err("ask_b"), none("got_a", BAD))], [box(1, 0, a, ON), items(a)], [2, 0], "let got_a = ask_a.ok();", `${code("ok()")} od greške napravi ${code("None")}, i ručku u njoj pusti. Druga bi sada bila poslednja, ali ona je već dobila odgovor.`),
      f([run(aA, aB, gone("ask_a"), gone("ask_b"), none("got_a"), none("got_b", BAD))], [freedBox, items(a, FREED)], [2, 2], "let got_b = ask_b.ok();", `I druga pušta svoju. Brojač je 0, pa se vrednost uništava, zajedno sa brojevima, a promenljive su obe prazne.`),
      f([], [freedBox, items(a, FREED)], [2, 2], 'format!("{got_a:?} {got_b:?}")', `Memorija je u redu, a rezultat je nestao. Sa ${code("Arc::into_inner")} jedna od njih bi ga dobila, pri svakom rasporedu.`, { answer: "None None" }),
    ];
  });

  const weak = scene({
    id: "slaba", tab: "5. Uz Weak", name: "Jedan vlasnik i slaba veza", file: "weak_link", title: "get_mut odbije, a try_unwrap prođe",
    lead: "Vlasnik je jedan, ali postoji i <code>Weak</code>. Dve funkcije koje pitaju skoro isto daju različite odgovore. Zašto?",
    pro: "Slabe veze ne mogu da spreče vlasnika da uzme vrednost", con: "Iza njih ostaje blok bez vrednosti, dok i poslednja ne nestane",
    article: [
      ["Zašto je get_mut stroži", `<p>On vrednost ostavlja na mestu i daje pravo izmene. Slaba veza bi za to vreme mogla da postane vlasnik i da vidi vrednost usred izmene. Kod <code>try_unwrap</code> te opasnosti nema: vrednost odlazi, brojač jakih pada na 0, i <code>upgrade</code> posle toga vraća <code>None</code>.</p>`],
      ["Šta ostaje na heap-u", `<p>Blok je iste veličine kao pre, ali se u njemu koriste samo brojači. Oslobađa se tek sa poslednjom slabom vezom. Test <code>a_weak_link_keeps_the_counters</code> broji: izlazak vrednosti ne oslobodi ništa, a <code>drop(w)</code> oslobodi jedan blok.</p>`],
      ["Razlika od make_mut", `<p>I <code>make_mut</code> u ovom slučaju ostavi slabu vezu praznu, ali vrednost preseli u <b>nov</b> <code>Rc</code>, pa traži memoriju. To je scena <a href="../rc_make_mut/index.html#slaba">Samo Weak</a>.</p>`],
    ],
  }, ({ nums: a }) => {
    const w = (o) => rc("w", { borrow: true, ...o }), no = (o) => v("refused", "true", { size: 1, ...o }), left = (o) => ({ id: "r", title: "stari blok, samo brojači", text: "jakih 0, slabih 1", state: "ghost", ...o });
    return [
      f([run()], [], [0, 0], START, "Prazan okvir."),
      f([run(rc("a", ON))], [box(1, 0, a), items(a)], [2, 0], "let mut a = Rc::new(nums.to_vec());", `Jedan vlasnik.`),
      f([run(rc("a"), w(ON))], [box(1, 1, a), items(a)], [2, 0], "let w = Rc::downgrade(&a);", `Slaba veza poveća drugi brojač. Vlasnik je i dalje jedan.`),
      f([run(rc("a"), w(), no(BAD))], [box(1, 1, a), items(a)], [2, 0], "let refused = Rc::get_mut(&mut a).is_none();", `${code("get_mut")} traži da nema nikoga, ni slabog. Odgovor je ${code("None")}.`),
      f([run(gone("a"), w(), no(), own(a, ON))], [left(), items(a)], [2, 0], "let Ok(own) = Rc::try_unwrap(a) else {", `${code("try_unwrap")} gleda samo jake, a njih je 1. ${code("Vec")} izlazi na stack. Blok ostaje, jer ${code("w")} mora negde da pročita brojač.`),
      f([run(gone("a"), w(), no(), own(a), v("lost", "true", { size: 1, ...FOUND }))], [left(BAD), items(a)], [2, 0], "let lost = w.upgrade().is_none();", `Slaba veza vidi da jakih nema, i vraća ${code("None")}. Do vrednosti u ${code("own")} više ne može.`),
      f([], [{ ...left(), ...FREED, state: undefined }, items(a, FREED)], [2, 2], 'format!("{own:?} {refused} {lost}")', `Tek kad nestane i ${code("w")}, oslobađa se i blok sa brojačima.`, { answer: `${list(a)} true true` }),
    ];
  });

  const ERR = "E0507: vrednost ne sme da se iznese iz Rc-a zvezdicom";
  const star = scene({
    id: "greska", tab: "6. E0507", name: "Vađenje zvezdicom", file: "by_star", fails: "E0507", title: "Zašto zvezdica radi za Box, a za Rc ne",
    lead: "<code>*a</code> iznese vrednost iz <code>Box</code>-a. Za <code>Rc</code> prevodilac to odbije, i kad je vlasnik u stvari jedan.",
    pro: "Drugi vlasnik ne može da ostane sa praznim blokom", con: "Odbije se i program u kome je vlasnik jedan, jer se to pri prevođenju ne zna",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0507]: cannot move out of an \`Rc\`</code>, uz razlog: <code>value has type \`Vec&lt;i32&gt;\`, which does not implement the \`Copy\` trait</code>. Za tip koji je <code>Copy</code>, recimo <code>i32</code>, isti red prolazi, jer se tada kopira.</p>`],
      ["Zašto Box sme", `<p>Kod <code>Box</code>-a je vlasnik uvek jedan, i to piše u samom tipu. Prevodilac zna da posle <code>*a</code> niko neće pogledati u blok, pa ga samo oslobodi. Broj vlasnika kod <code>Rc</code>-a piše na heap-u, i čita se tek dok program radi.</p>`],
      ["Kako se popravlja", `<ul><li><code>Rc::try_unwrap(a)</code>, kad se očekuje da je vlasnik jedan.</li><li><code>Rc::unwrap_or_clone(a)</code>, kad je vrednost potrebna u svakom slučaju.</li><li><code>a.clone()</code> daje novog vlasnika, a ne vrednost. Kopija samog <code>Vec</code>-a je <code>(*a).clone()</code> ili <code>a.to_vec()</code>.</li></ul>`],
    ],
  }, ({ nums: a }) => {
    const STAR = "let own = *a;";
    return [
      f([run()], [], [0, 0], START, "Prazan okvir."),
      f([run(rc("a", ON))], [box(1, 0, a), items(a)], [2, 0], "let a = Rc::new(nums.to_vec());", `Prvi vlasnik.`),
      f([run(rc("a"), rc("b", ON))], [box(2, 0, a), items(a)], [2, 0], CLONE, `Drugi vlasnik. Oba do brojeva dolaze kroz isti blok.`),
      f([run(rc("a", BAD), rc("b"))], [box(2, 0, a), items(a)], [2, 0], STAR, `Zvezdica traži samu vrednost, a ne ručku. Prevodilac staje ovde.`, { error: ERR }),
      f([run(gone("a"), rc("b"), own(a, BAD))], [box(1, 0, a, BAD), items(a)], [2, 0], STAR, `Da se prevede, ${code("own")} bi postao vlasnik brojeva, a u bloku bi ostala ista adresa. Brojevi bi imali <b>dva</b> vlasnika koji jedan za drugog ne znaju.`, { error: ERR }),
      f([run(gone("a"), rc("b", BAD), gone("own", "pušteno"))], [box(1, 0, a, { ...BAD, to: undefined }), items(a, FREED)], [2, 1], 'format!("{own:?} {b:?}")', `Kad ${code("own")} nestane, brojevi se oslobode, a ${code("b")} i dalje vodi do njih. Odmah zatim nestaje i on, i oslobodio bi istu memoriju još jednom.`, { error: ERR, answer: "ne prevodi se: E0507" }),
    ];
  });

  LC.start({
    title: "Rc::try_unwrap", group: "Smart pointers", date: "2026-12-31", home: "memory/index.html", strict: true,
    summary: "Kako vrednost izađe iz deljenog vlasništva, bez kopije, kad ostane jedan vlasnik. Šta se vrati kad nije jedan, ko je poslednji uz into_inner, i kako ok() može da izgubi vrednost.",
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
      valid: ({ nums: a }, answer, { id }) => answer === { jedini: `${list([...a].reverse())} true`, odbijeno: `${list(a)} 2`, poslednji: `None Some(${list(a)})`, ok_gubi: "None None", slaba: `${list(a)} true true`, greska: "ne prevodi se: E0507" }[id],
    },
    scenes: [sole, refused, last, lose, weak, star],
    compare: {
      tab: "Pravila", verdictTitle: "Vrednost može da izađe samo iz ruku jedinog vlasnika",
      verdict: () => `<p>Sve četiri funkcije gledaju brojač jakih veza i troše ručku. Razlikuju se po tome šta urade kad vlasnik nije jedini.</p>
        <table><thead><tr><th>funkcija</th><th>jedini vlasnik</th><th>ima i drugih</th><th>ručka posle neuspeha</th></tr></thead><tbody>
        <tr><td><code>try_unwrap</code></td><td><code>Ok(vrednost)</code></td><td><code>Err(Rc)</code></td><td>vraćena</td></tr>
        <tr><td><code>into_inner</code></td><td><code>Some(vrednost)</code></td><td><code>None</code></td><td>puštena</td></tr>
        <tr><td><code>unwrap_or_clone</code></td><td>vrednost</td><td>kopija vrednosti</td><td>puštena</td></tr>
        <tr><td><code>try_unwrap(…).ok()</code></td><td><code>Some(vrednost)</code></td><td><code>None</code></td><td>puštena, ali kasnije</td></tr></tbody></table>
        <ul><li><b>Neuspeh se rešava ili prijavljuje</b>: <code>try_unwrap</code>.</li>
        <li><b>Vrednost ide poslednjem, ma ko bio</b>: <code>into_inner</code>, a za <code>Arc</code> nikako <code>ok()</code>.</li>
        <li><b>Vrednost treba uvek</b>: <code>unwrap_or_clone</code>.</li></ul>
        <p>Slabe veze ne smetaju nijednoj; posle uspeha ostanu bez vrednosti.</p>`,
      article: [
        ["Kad je prostiji oblik bolji", `<ul><li><b>Deljenje traje samo tokom jednog poziva.</b> Tada je dovoljna pozajmica, a <code>Rc</code> i vađenje iz njega ne trebaju.</li>
          <li><b>Vrednost se samo menja, a ostaje u Rc-u.</b> Za to su <code>get_mut</code> i <code>make_mut</code>; vidi ${page("rc_make_mut", "Rc::make_mut and copy on write")}.</li>
          <li><b>Niti samo upisuju u zajednički rezultat.</b> Uz <code>thread::scope</code> dele pogled na <code>Mutex</code> sa stack-a, i na kraju nema <code>Arc</code>-a iz kog bi se vadilo. Kako nit pozajmi nešto sa tuđeg stack-a, pokazuje <a href="../threads/index.html#pozajmica">Threads and Arc</a>.</li></ul>
          <p>Vreme ovde nije mereno; tvrdnje su o broju traženja i oslobađanja memorije.</p>`],
        ["Arc i Mutex", `<p>Posle <code>join</code>-a svih niti često stoji <code>Arc::into_inner(data).unwrap().into_inner().unwrap()</code>. Prvi <code>into_inner</code> izvadi <code>Mutex</code> iz <code>Arc</code>-a, a drugi vrednost iz <code>Mutex</code>-a. Drugi <code>unwrap</code> se odnosi na zatrovanu bravu, o čemu je ${page("rwlock_poison", "RwLock and lock poisoning")}.</p>`],
        ["Povezane stranice", `<ul><li>${page("rc_counts", "<b>Rc, cycles and Weak</b>")}: kako brojači rastu i padaju. Čvor koji je u krugu od <code>Rc</code>-ova ovako ne može da izađe: uz tebe ga drži i drugi čvor, pa je brojač bar 2.</li>
          <li>${page("rc_make_mut", "<b>Rc::make_mut and copy on write</b>")}: isto pitanje, ali vrednost ostaje iza <code>Rc</code>-a.</li>
          <li>${page("moves", "<b>Move, clone and copy</b>")}: šta se prepiše kad vrednost promeni vlasnika.</li>
          <li>${page("shared_state", "<b>Shared state between threads</b>")}: vrednost iza <code>Arc&lt;Mutex&lt;T&gt;&gt;</code> dok je niti koriste.</li>
          <li>${page("take_replace_swap", "<b>Take, replace and swap</b>")}: vađenje iz <code>&amp;mut</code>, gde na mestu mora nešto da ostane.</li><li><a href="../../rust_patterns/return_input_on_error/index.html"><b>Return the input on failure</b></a>: zašto <code>Err</code> nosi ručku, i kada tako pisati sopstvene funkcije.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/rc/struct.Rc.html#method.try_unwrap" target="_blank" rel="noopener">Rc::try_unwrap</a>, <a href="https://doc.rust-lang.org/std/rc/struct.Rc.html#method.into_inner" target="_blank" rel="noopener">Rc::into_inner</a>, <a href="https://doc.rust-lang.org/std/rc/struct.Rc.html#method.unwrap_or_clone" target="_blank" rel="noopener">Rc::unwrap_or_clone</a>, <a href="https://doc.rust-lang.org/std/sync/struct.Arc.html#method.try_unwrap" target="_blank" rel="noopener">Arc::try_unwrap</a>, <a href="https://doc.rust-lang.org/std/sync/struct.Arc.html#method.into_inner" target="_blank" rel="noopener">Arc::into_inner</a> i <a href="https://doc.rust-lang.org/error_codes/E0507.html" target="_blank" rel="noopener">E0507</a>.</p>`],
      ],
    },
  });
})();
