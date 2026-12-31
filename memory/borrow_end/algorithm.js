// Where a borrow ends: stanja memorije red po red, i ispod njih ko u kom redu sme šta (LC.lifeline iz shared/lc.js).
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, DIM = { state: "dim" }, FREED = { freed: true };
  const START = "pub fn run(text: &str) -> String {", MADE = "let mut s = String::from(text);", VIEW = "let view = s.as_str();", PUSH = "s.push('!');";
  const own = (t, cap, to, o = {}) => v("s", `ptr, len ${t.length}, cap ${cap}`, { to, ...o });
  const old = (t, o = {}) => ({ id: "h", title: "slova od s", cells: [...t], ...o });
  const was = (t, o = {}) => old(t, { title: "staro mesto", freed: true, ...o });
  const grown = (t) => Math.max(8, 2 * t.length);
  const fresh = (t, o = {}) => ({ id: "n", title: "novo mesto od s", cells: [...t, "!"], cap: grown(t), ...o });
  const look = (name, t, o = {}) => v(name, `ptr, len ${t.length}`, { to: "h", borrow: true, ...o });
  const all = (t) => Object.fromEntries([...t].map((_, i) => [i, "active"]));
  const done = (name) => v(name, "", { moved: "više ne treba" });
  // Tabela ispod slike: šta koje ime sme u kom redu programa.
  const W = "piše", R = "čita", LIVE = "živi", WAIT = "čeka", _ = null;
  const scene = (o, mem, cols, rows, steps) => ({
    ...o, height: mem + LC.lifeline.height(2),
    frames: (input) => {
      const life = { title: "ko šta sme, po redovima programa", legend: o.fails ? "prazno: ne učestvuje, crveno: hoće, a ne sme" : "prazno: ne učestvuje", cols, rows: (typeof rows === "function" ? rows(input) : rows).map(([name, ...parts]) => ({ name, parts })) };
      return steps(input).map(({ at, ...f }) => ({ ...f, life: { ...life, at } }));
    },
    draw: (f) => [...LC.memory(f, mem), ...LC.lifeline(f.life, mem)],
  });
  const begin = (say, hl = START) => ({ at: -1, stack: [run()], heap: [], count: [0, 0], hl: [hl], say });

  const lastUse = scene({
    id: "poslednja", tab: "1. Poslednja upotreba", name: "Poslednja upotreba", file: "last_use", title: "Pogled završi pre kraja bloka",
    lead: "<code>view</code> je napravljen u istom bloku kao <code>s</code>, i vitičasta zagrada mu je tek na kraju funkcije. Ipak <code>s.push('!')</code> prolazi, jer <code>view</code> posle trećeg reda više nikom ne treba.",
    pro: "Ništa ne mora da se zatvara ni da se stavlja u poseban blok", con: "Kraj pogleda se ne vidi kao red u kodu; mora da se potraži poslednja upotreba",
    article: [
      ["Dva različita kraja", `<p>Promenljiva <code>view</code> postoji do kraja bloka: na stack-u i dalje zauzima svojih 16 bajtova. <b>Pogled</b> kao pravo da se čita završava ranije, posle poslednjeg reda u kome se <code>view</code> koristi. Pravila o pozajmljivanju gledaju samo ovo drugo.</p>`],
      ["Šta ostaje u promenljivoj", `<p>Stara adresa. Posle <code>push</code>-a na tom mestu više nema teksta, jer je tekst prešao u veći blok. To ne smeta: adresa koju niko ne pročita ne može da napravi štetu. Dodaj na kraj <code>println!("{view}")</code> i program se više ne prevodi (E0502). Kako tada izgleda slika, vidi se na stranici <a href="../vec_growth/index.html#greska">Vec growth</a>.</p>`],
      ["Kako se to naziva", `<p>U dokumentaciji piše <i>non-lexical lifetimes</i>, skraćeno NLL: trajanje pogleda ne prati vitičaste zagrade, nego put kojim program ide.</p>`],
      ["Zamka: petlja", `<p>„Poslednja upotreba“ se traži putem kojim program zaista ide, a u petlji put vodi i nazad na vrh. Ako se <code>view</code> čita na početku kruga, a <code>s</code> menja na kraju, poslednja upotreba je tek u sledećem krugu, i dobija se E0502. Ako se na kraju kruga u <code>view</code> upiše <b>nov</b> pogled, stari više ne treba i program prolazi. Oba slučaja su u <code>lib.rs</code>.</p>`],
    ],
  }, 250, ["let mut s", "let view", "view.len()", "s.push('!')", "format!"], [["s", W, R, R, W, R], ["view", _, R, R, _, _]], ({ text: t }) => {
    const n = t.length, s = (o) => own(t, n, "h", o), more = (o) => v("s", `ptr, len ${n + 1}, cap ${grown(t)}`, { to: "n", ...o });
    return [begin("Prazan okvir. Ispod slike je tabela: ko u kom redu sme da čita, a ko da piše. Puni se kako program ide."),
      { at: 0, stack: [run(s(ON))], heap: [old(t)], count: [1, 0], hl: [MADE], say: `${code("s")} je vlasnik slova. Mesta ima tačno za njih, ${code(n)}.` },
      { at: 1, stack: [run(s(), look("view", t, ON))], heap: [old(t)], count: [1, 0], hl: [VIEW], say: `${code("view")} gleda pravo u slova. Dok traje, ${code("s")} sme samo da čita.` },
      { at: 2, stack: [run(s(), look("view", t), v("n", n, ON))], heap: [old(t)], count: [1, 0], hl: ["let n = view.len();"], say: `Pročitana je dužina. Broj je prepisan i ne zavisi od pogleda. Prevodilac je video i ostatak funkcije: <b>ovo je poslednji red u kome piše ${code("view")}</b>.` },
      { at: 3, stack: [run(more(ON), done("view"), v("n", n))], heap: [was(t), fresh(t, { on: { [n]: "active" } })], count: [2, 1], hl: [PUSH], say: `Zato ${code("s")} opet sme da piše. Mesta nema, pa slova prelaze u blok od ${code(grown(t))} bajtova. U ${code("view")} je ostala adresa starog, ali je niko neće pročitati.` },
      { at: 4, stack: [run(more(ON), done("view"), v("n", n, ON))], heap: [was(t), fresh(t)], count: [2, 1], hl: ['format!("{s} {n}")'], say: `Čitaju se ${code("s")} i broj. Da ovde piše i ${code("view")}, poslednja upotreba bi se pomerila na ovaj red, i ${code("push")} više ne bi prošao.` },
      { at: 4, stack: [], heap: [was(t), fresh(t, FREED)], count: [2, 2], answer: `${t}! ${n}`, hl: ['format!("{s} {n}")'], say: `Kraj bloka. Promenljiva ${code("view")} nestaje tek sada, zajedno sa okvirom, ali za obična dva broja, adresu i dužinu, tu nema nikakvog posla.` },
    ];
  });

  const LONG = 'format!("{view}: {}", view.len())';
  const branches = scene({
    id: "grane", tab: "2. Dva puta", name: "Svaka grana za sebe", file: "branches", title: "Isti pogled, a dva različita kraja",
    lead: "Kraj pogleda nije jedan red za celu funkciju. U jednoj grani se <code>view</code> još čita, u drugoj se više ne pominje, pa tamo <code>s</code> sme da se menja.",
    pro: "Provera ne kažnjava granu u kojoj pogleda nema", con: "Isti red koda sme ili ne sme zavisno od toga šta je iza njega",
    article: [
      ["Kako prevodilac dolazi do toga", `<p>Za svaki red pita: postoji li odavde put do mesta gde se <code>view</code> koristi? Iz grane <code>else</code> ne postoji, pa je pogled tamo gotov čim se u nju uđe. Iz grane <code>if</code> postoji, i <code>push</code> bi u njoj dao E0502.</p>`],
      ["Odgovor ne zavisi od ulaza", `<p>Prevode se obe grane, ma koji tekst stigao. Izaberi drugi primer iznad slike i vidi drugu granu istog programa.</p>`],
      ["Upotreba posle grananja", `<p>Da iza cele naredbe <code>if</code> stoji još jedno čitanje <code>view</code>, put bi do njega vodio iz obe grane. Pogled bi tada trajao kroz obe, i <code>push</code> ne bi smeo ni u jednoj.</p>`],
      ["Gde ovo pravilo ipak ne pomaže", `<p>Kad se pogled iz jedne grane <b>vraća</b> iz funkcije: <code>if let Some(x) = &amp;self.name { return x; }</code>, a ispod toga <code>self.name = …</code>. Vraćen pogled mora da važi za pozivaoca, i prevodilac ga danas računa kao živ i na putu na kome nije vraćen, pa javlja E0506. Popravka je da se prvo pita, a tek onda pozajmi: <code>if self.name.is_none() { … }</code>, ili gotova metoda <code>get_or_insert_with</code>. Kod mapa to rešava <a href="../../rust_patterns/entry_api/index.html">Entry API</a>.</p>`],
    ],
  }, 250, ["let mut s", "let view", "if", "u grani", "kraj"], ({ text: t }) => (t.length > 4 ? [["s", W, R, R, R, _], ["view", _, R, R, R, _]] : [["s", W, R, R, W, "odlazi"], ["view", _, R, R, _, _]]), ({ text: t }) => {
    const n = t.length, s = (o) => own(t, n, "h", o), more = `ptr, len ${n + 1}, cap ${grown(t)}`, long = n > 4;
    return [begin("Prazan okvir. Tabela ispod slike pokazuje samo put kojim ovaj ulaz ide."),
      { at: 0, stack: [run(s(ON))], heap: [old(t)], count: [1, 0], hl: [MADE], say: `${code("s")} je vlasnik.` },
      { at: 1, stack: [run(s(), look("view", t, ON))], heap: [old(t)], count: [1, 0], hl: [VIEW], say: `Pogled na sva slova.` },
      { at: 2, stack: [run(s(), look("view", t, BAD))], heap: [old(t)], count: [1, 0], hl: ["if view.len() > 4 {"], say: `Dužina je ${code(n)}, pa se ide u granu ${code(long ? "if" : "else")}. Do ovog reda ${code("view")} treba u svakom slučaju.` },
      ...(long ? [
        { at: 3, stack: [run(s(), look("view", t, ON))], heap: [old(t, { on: all(t) })], count: [1, 0], hl: [LONG], say: `Ovde se slova čitaju preko pogleda. ${code("s.push('!')")} iznad ovog reda bi bio greška: pogled još treba.` },
        { at: 4, stack: [], heap: [old(t, FREED)], count: [1, 1], answer: `${t}: ${n}`, hl: [LONG], say: `Rezultat je nov tekst, a ${code("s")} nestaje sa svojim slovima. Druga grana se nije izvršila, ali je i ona proverena. Tamo pogled završava jedan red ranije.` },
      ] : [
        { at: 3, stack: [run(v("s", more, { to: "n", ...ON }), done("view"))], heap: [was(t), fresh(t, { on: { [n]: "active" } })], count: [2, 1], hl: [PUSH], say: `Sa ovog mesta nijedan put ne vodi do reda u kome se čita ${code("view")}. Pogled je gotov, i ${code("s")} sme da piše, iako u drugoj grani u isto vreme to ne bi smelo.` },
        { at: 4, stack: [{ name: "pozivalac", vars: [v("rezultat", more, { to: "n", state: "found" })] }], heap: [was(t), fresh(t)], count: [2, 1], answer: `${t}!`, hl: ["// Na ovom ga više niko ne pominje."], say: `I vlasništvo sme da ode: ${code("s")} se vraća pozivaocu. Dok pogled traje, ni to ne bi bilo dozvoljeno (E0505).` },
      ])];
  });

  const E502 = "E0502: note gleda u s sve do kraja bloka, zbog svog drop", SEEN = "self.seen.set(self.on.chars().count());", NOTE = "let note = Note {";
  const cell = (k, o) => v("seen", k, o), fields = (pre, t, o = {}) => [look(`${pre}.on`, t, o), v(`${pre}.seen`, "adresa", { borrow: true, to: "run.seen", ...o })];
  const withDrop = scene({
    id: "drop", tab: "3. E0502", name: "Tip sa Drop", file: "with_drop", fails: "E0502", title: "Poslednja upotreba koju niko nije napisao",
    lead: "Pogled je sada u strukturi koja ima <code>Drop</code>. U kodu se <code>note</code> posle reda <code>let n</code> ne pominje, ali na kraju bloka radi njegov <code>drop</code>, i on čita slova.",
    pro: "drop uvek zatekne ispravne podatke", con: "Dodavanje Drop na postojeći tip može da pokvari kod koji se do tada prevodio",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0502]: cannot borrow \`s\` as mutable because it is also borrowed as immutable</code>. Ključni deo je ispod, uz završnu zagradu: <code>immutable borrow might be used here, when \`note\` is dropped and runs the \`Drop\` code for type \`Note\`</code>. Kad poruka pokazuje na <code>}</code>, uzrok je skoro uvek <code>drop</code>.</p>`],
      ["Pravilo se nije promenilo", `<p>Pogled i dalje traje do poslednje upotrebe. Poziv <code>drop</code> na kraju bloka <b>jeste</b> upotreba, samo što ga dodaje prevodilac. Izbriši ceo <code>impl Drop</code>, i isti program prolazi; test <code>a_struct_without_drop_ends_early</code>.</p>`],
      ["Šta radi Note", `<p>Pri nestajanju prebroji znakove i upiše broj u <code>seen</code>. Za to mora da pročita slova. I kad ih <code>drop</code> ne bi dirao, greška bi ostala: prevodilac gleda samo da li tip ima <code>Drop</code>, a ne šta u njemu piše.</p>`],
      ["Gde se sreće", `<p>Kod čuvara iz biblioteke: <code>MutexGuard</code>, <code>Ref</code> i <code>RefMut</code>, <code>Drain</code>. Svi rade nešto na kraju, pa vrednost iz koje su uzeti ostaje zauzeta do kraja bloka. Kod brava zbog toga druge niti čekaju duže nego što treba; o tome je <a href="../../rust_patterns/lock_scope/index.html">Short lock scope</a>.</p>`],
    ],
  }, 340, ["let mut s", "let note", "note.on", "s.push('!')", "} kraj"], [["s", W, R, R, WAIT, WAIT], ["note", _, R, R, LIVE, "drop čita"]], ({ text: t }) => {
    const n = t.length, s = (o) => own(t, n, "h", o), more = (o) => v("s", `ptr, len ${n + 1}, cap ${grown(t)}`, { to: "n", ...o });
    const lost = (o = {}) => [look("note.on", t, { bad: true, ...BAD }), v("note.seen", "adresa", { borrow: true, to: "run.seen", ...o })];
    return [begin("Prazan okvir. Isti posao kao u prvom programu, samo je pogled u strukturi."),
      { at: 0, stack: [run(cell(0, ON), s(ON))], heap: [old(t)], count: [1, 0], hl: ["let seen = Cell::new(0);", MADE], say: `Brojač ${code("seen")} i tekst ${code("s")}. Brojač je ${code("Cell")}, da bi u njega moglo da se upiše i preko pogleda.` },
      { at: 1, stack: [run(cell(0), s(), ...fields("note", t, ON))], heap: [old(t)], count: [1, 0], hl: [NOTE], say: `${code("note")} su dva pogleda: jedan u slova, drugi u brojač.` },
      { at: 2, stack: [run(cell(0), s(), ...fields("note", t), v("n", n, ON))], heap: [old(t)], count: [1, 0], hl: ["let n = note.on.len();"], say: `Poslednji red u kome piše ${code("note")}. Kod običnog pogleda bi ovde bio kraj.` },
      { at: 3, stack: [run(cell(0), s(BAD), ...fields("note", t), v("n", n))], heap: [old(t)], count: [1, 0], error: E502, hl: [PUSH], say: `Ali ${code("note")} ima ${code("Drop")}, i treba još jednom, na kraju. ${code("s")} hoće da piše dok pogled živi, i prevodilac ovde staje.` },
      { at: 3, stack: [run(cell(0), more(BAD), ...lost(), v("n", n))], heap: [was(t, BAD), fresh(t)], count: [2, 1], error: E502, hl: [PUSH], say: `Da se prevede: slova bi prešla u novi blok, a ${code("note.on")} bi ostao na starom, oslobođenom mestu. U prvom programu to nije smetalo, jer staru adresu niko više nije čitao.` },
      { at: 4, stack: [run(cell("?", BAD), more(), ...lost(BAD))], heap: [was(t, BAD), fresh(t)], count: [2, 1], error: E502, answer: "ne prevodi se: E0502", hl: [SEEN, "} // a ovde radi njegov drop"], say: `Ovde bi je neko pročitao. ${code("drop")} broji znakove preko ${code("note.on")}, dakle iz memorije koja je možda već tuđa, i u ${code("seen")} bi upisao bilo šta.` },
    ];
  });

  const firstDrop = scene({
    id: "pusti", tab: "4. drop(note)", name: "Izričit kraj", file: "dropped_first", title: "Kad kraj ne odgovara, pomeri ga",
    lead: "Isti <code>Note</code>, isti <code>push</code>. Dodat je jedan red, <code>drop(note)</code>, i njime je poslednja upotreba pomerena iznad izmene.",
    pro: "Tačno se vidi gde pogled prestaje", con: "Red mora da se napiše i održava; ako ga neko pomeri, greška se vraća",
    article: [
      ["Zašto ovo pomaže", `<p>Funkcija <code>drop</code> preuzme vrednost, i ona nestane na njenom kraju. Prevodilac zna da je <code>note</code> odneto, pa na kraju bloka za njega nema šta da pozove. Poslednja upotreba je sada red <code>drop(note);</code>.</p>`],
      ["Unutrašnji blok radi isto", `<p><code>let n = { let note = Note { … }; note.on.len() };</code> Vrednost nestane na kraju unutrašnjeg bloka, a izađe samo broj. Prednost je što se ne može zaboraviti. Test <code>a_block_ends_it_too</code>.</p>`],
      ["_note i _ nisu isto", `<p><code>let _note = Note { … };</code> je promenljiva i živi do kraja bloka, pa greška ostaje. <code>let _ = Note { … };</code> nije: vrednost nestaje na kraju tog reda. Oba slučaja su u <code>lib.rs</code>.</p>`],
      ["Kada je bolje nešto treće", `<p>Ako <code>drop</code> tu stoji samo da bi se program preveo, pogledaj može li se izmena uraditi pre nego što <code>note</code> nastane. Tada nema ni reda koji neko može da pomeri.</p>`],
    ],
  }, 330, ["let mut s", "let note", "drop(note)", "s.push('!')", "format!"], [["s", W, R, R, W, R], ["note", _, R, "drop čita", _, _]], ({ text: t }) => {
    const n = t.length, s = (o) => own(t, n, "h", o), more = (o) => v("s", `ptr, len ${n + 1}, cap ${grown(t)}`, { to: "n", ...o }), gone = v("note", "", { moved: "pušteno" });
    return [begin("Prazan okvir. Tip <code>Note</code> je isti kao u programu koji se ne prevodi."),
      { at: 0, stack: [run(cell(0, ON), s(ON))], heap: [old(t)], count: [1, 0], hl: ["let seen = Cell::new(0);", MADE], say: `Brojač i tekst.` },
      { at: 1, stack: [run(cell(0), s(), ...fields("note", t, ON))], heap: [old(t)], count: [1, 0], hl: [NOTE], say: `${code("note")} gleda u slova. Dok traje, ${code("s")} sme samo da čita.` },
      { at: 2, stack: [run(cell(0), s(), v("note", "", { moved: true })), { name: "drop", vars: fields("_x", t, ON) }], heap: [old(t)], count: [1, 0], hl: ["drop(note);"], say: `${code("note")} odlazi u funkciju ${code("drop")}. Od ovog reda ga u ${code("run")} više nema.` },
      { at: 2, stack: [run(cell(n, ON), s(), v("note", "", { moved: true })), { name: "drop", vars: fields("_x", t) }], heap: [old(t, { on: all(t) })], count: [1, 0], hl: [SEEN], say: `Na kraju te funkcije vrednost nestaje, i radi njen ${code("Drop")}: čita slova <b>dok su još na mestu</b> i upisuje ${code(n)}.` },
      { at: 3, stack: [run(cell(n), more(ON), gone)], heap: [was(t), fresh(t, { on: { [n]: "active" } })], count: [2, 1], hl: [PUSH], say: `Niko više ne gleda, pa slova smeju da se presele.` },
      { at: 4, stack: [run(cell(n, ON), more(ON), gone)], heap: [was(t), fresh(t)], count: [2, 1], hl: ['format!("{s} {}", seen.get())'], say: `U tekstu je znak više, a u brojaču je dužina od pre izmene, jer je ${code("drop")} tada i radio.` },
      { at: 4, stack: [], heap: [was(t), fresh(t, FREED)], count: [2, 2], answer: `${t}! ${n}`, hl: ['format!("{s} {}", seen.get())'], say: `Kraj bloka. Za ${code("note")} se ne radi ništa: jednom je nestao, i to je dovoljno.` },
    ];
  });

  const E505 = "E0505: s ne može da ode, jer ga size gleda do kraja bloka", BOXED = "let size: Box<dyn Fn() -> usize + '_> = Box::new(|| s.len());", PACK = "    pack(s, n)";
  const hidden = scene({
    id: "skriven", tab: "5. E0505", name: "Drop koji se ne vidi", file: "hidden_drop", fails: "E0505", title: "Iza dyn može da bude bilo šta",
    lead: "Zatvorenje samo pamti gde je <code>s</code> i na kraju nema nikakvog posla. Ali je u <code>Box&lt;dyn Fn&gt;</code>, pa se iz tipa to više ne vidi, i pogled opet traje do kraja bloka.",
    pro: "Pravilo važi za svaki tip iza dyn, i za onaj koji će neko tek napisati", con: "Ne prolazi ni program koji bi radio ispravno",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0505]: cannot move out of \`s\` because it is borrowed</code>, i uz završnu zagradu: <code>borrow might be used here, when \`size\` is dropped and runs the destructor for type \`Box&lt;dyn Fn() -&gt; usize&gt;\`</code>. Broj je drugi nego malopre, jer se ovde <code>s</code> predaje, a ne menja. Uzrok je isti.</p>`],
      ["Zašto ne pogleda šta je unutra", `<p>Tip promenljive kaže samo „nešto što se može pozvati“. Tamo je moglo da bude i zatvorenje koje je preuzelo <code>Note</code> iz trećeg programa. Prevodilac se oslanja na tip, isto kao što se kod poziva funkcije oslanja na potpis.</p>`],
      ["Bez dyn prolazi", `<p><code>let size = Box::new(|| s.len());</code> se prevodi, iako <code>Box</code> i tada oslobađa svoj blok. Tada se zna šta je unutra: jedna adresa, bez ikakvog posla na kraju. Isto važi za <code>Vec&lt;&amp;str&gt;</code>, <code>Rc&lt;&amp;str&gt;</code> i <code>HashMap&lt;&amp;str, i32&gt;</code>; svi su u testu <code>std_containers_do_not_extend_the_borrow</code>. Kontejneri iz biblioteke imaju posebnu oznaku kojom obećavaju da pri nestajanju ne čitaju kroz poglede koje čuvaju. U običnom programu ta oznaka nije dostupna, pa sopstveni tip sa <code>Drop</code> uvek produžava.</p>`],
      ["Kako se popravlja", `<ul><li><code>drop(size);</code> ispred <code>pack(s, n)</code>, ili unutrašnji blok.</li><li>Bez <code>dyn</code>, ako je tip samo jedan.</li><li><code>let size: &amp;dyn Fn() -&gt; usize = &amp;|| s.len();</code> Pogled na zatvorenje ne poseduje ništa, pa na kraju nema šta da nestane. Test <code>a_dyn_reference_ends_at_last_use</code>.</li></ul>`],
      ["impl Fn iz potpisa krije isto", `<p>Kad funkcija vrati <code>impl Fn() -&gt; usize + 'a</code>, pozivalac ne vidi pravi tip, pa i tu pogled traje do kraja bloka. Isto je i sa <code>Box&lt;dyn Iterator&gt;</code>.</p>`],
    ],
  }, 340, ["let s", "let size", "size()", "pack(s, n)", "} kraj"], [["s", R, R, R, WAIT, WAIT], ["size", _, R, R, LIVE, "drop: ?"]], ({ text: t }) => {
    const n = t.length, s = (o) => own(t, n, "h", o), size = (o) => v("size", "adresa, metode", { to: "c", vt: "t", size: 16, ...o });
    const table = (o = {}) => ({ id: "t", static: true, title: "tabela za ovo zatvorenje", text: "kako se poziva, kako nestaje", ...o }), box = (o = {}) => ({ id: "c", title: "zatvorenje, 8 bajtova", text: "pamti adresu promenljive s", ...o });
    return [{ ...begin("Prazan okvir. Tabela za zatvorenje je deo programa i postoji i pre prvog reda."), heap: [table()] },
      { at: 0, stack: [run(s(ON))], heap: [table(), old(t)], count: [1, 0], hl: ["let s = String::from(text);"], say: `${code("s")} je vlasnik slova.` },
      { at: 1, stack: [run(s(), size(ON))], heap: [table(), old(t), box(ON)], count: [2, 0], hl: [BOXED], say: `Zatvorenje je na heap-u, i u njemu je samo adresa promenljive ${code("s")}. Promenljiva ${code("size")} ima dva dela: gde je zatvorenje, i gde piše šta se sa njim radi.` },
      { at: 2, stack: [run(s(), size(), v("n", n, ON))], heap: [table(), old(t), box()], count: [2, 0], hl: ["let n = size();"], say: `Poziv vraća ${code(n)}. To je poslednji put da se ${code("size")} pominje.` },
      { at: 3, stack: [run(s(BAD), size(), v("n", n))], heap: [table(), old(t), box()], count: [2, 0], error: E505, hl: [PACK], say: `${code("s")} treba da ode u ${code("pack")}, a ${code("size")} će na kraju bloka još jednom biti upotrebljen: neko mora da ga pusti. Prevodilac ovde staje.` },
      { at: 3, stack: [run(v("s", "", { moved: true, ...BAD }), size()), { name: "pack", vars: [own(t, n, "h", ON), v("n", n)] }], heap: [table(), old(t), box(BAD)], count: [2, 0], error: E505, hl: ["fn pack(s: String, n: usize) -> String {"], say: `Da se prevede, vlasnik slova bi bio ${code("pack")}, a zatvorenje bi i dalje pamtilo adresu promenljive iz koje je sve odneto.` },
      { at: 4, stack: [run(v("s", "", { moved: true }), size(BAD))], heap: [table(BAD), old(t, FREED), box(BAD)], count: [2, 1], error: E505, answer: "ne prevodi se: E0505", hl: ["} // ovde nestaje size"], say: `Na kraju se u tabeli potraži kako ${code("size")} nestaje. Ovo zatvorenje ne bi čitalo ništa i sve bi prošlo dobro. Iz tipa se to ne vidi, a tamo bi mogao da stoji i ${code("drop")} koji čita ${code("s")}.` },
    ];
  });

  LC.start({
    title: "Where a borrow ends", group: "Borrowing", date: "2026-12-31", home: "memory/index.html", strict: true,
    summary: "Pogled traje do poslednje upotrebe, a ne do kraja bloka. Kad ga Drop ipak produži, i kako se kraj pomeri.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst", size: 10 }],
      presets: [{ label: "Pet slova", values: { text: "hvala" } }, { label: "Dva slova, druga grana", values: { text: "ok" } }, { label: "Osam slova", values: { text: "memorija" } }],
      parse({ text }) {
        if (!/^[a-zA-Z]{1,8}$/.test(text.trim())) throw new Error("Od 1 do 8 slova bez kvačica; svako je tada tačno jedan bajt.");
        return { text: text.trim() };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("") }),
      valid: ({ text: t }, answer, { id }) => answer === { poslednja: `${t}! ${t.length}`, grane: t.length > 4 ? `${t}: ${t.length}` : `${t}!`, drop: "ne prevodi se: E0502", pusti: `${t}! ${t.length}`, skriven: "ne prevodi se: E0505" }[id],
    },
    scenes: [lastUse, branches, withDrop, firstDrop, hidden],
    compare: {
      tab: "Pravila", verdictTitle: "Do poslednje upotrebe, a drop na kraju bloka je upotreba",
      verdict: () => `<p>Pitanje je uvek isto: postoji li odavde put do mesta gde se pogled koristi? Ako ne postoji, gotov je, ma gde bila vitičasta zagrada. Vrednost sa sopstvenim <code>drop</code> se koristi i na kraju bloka.</p>
        <table><thead><tr><th>gde je pogled</th><th>dokle traje</th></tr></thead><tbody>
        <tr><td><code>&amp;T</code>, <code>&amp;mut T</code>, <code>&amp;str</code></td><td>poslednja upotreba</td></tr>
        <tr><td>struktura bez <code>Drop</code></td><td>poslednja upotreba</td></tr>
        <tr><td><code>Vec&lt;&amp;str&gt;</code>, <code>Box&lt;&amp;str&gt;</code>, <code>Rc&lt;&amp;str&gt;</code>, <code>HashMap&lt;&amp;str, i32&gt;</code></td><td>poslednja upotreba</td></tr>
        <tr><td><code>&amp;dyn Fn()</code></td><td>poslednja upotreba</td></tr>
        <tr><td>struktura sa <code>Drop</code>, i <code>Vec</code> takvih</td><td>kraj bloka</td></tr>
        <tr><td><code>MutexGuard</code>, <code>Ref</code>, <code>RefMut</code>, <code>Drain</code></td><td>kraj bloka</td></tr>
        <tr><td><code>Box&lt;dyn Fn() + '_&gt;</code>, <code>Box&lt;dyn Iterator + '_&gt;</code></td><td>kraj bloka</td></tr>
        <tr><td><code>impl Fn() + 'a</code> vraćen iz funkcije</td><td>kraj bloka</td></tr></tbody></table>
        <ul><li><b>Kraj bloka ne odgovara?</b> <code>drop(x)</code> ili unutrašnji blok.</li>
        <li><b>Koji broj greške?</b> Menja se: E0502. Predaje se: E0505. Upisuje se nova vrednost: E0506. Uzrok je isti.</li></ul>`,
      article: [
        ["Kako se čita poruka", `<p>Poruka pokazuje tri mesta: gde je pogled nastao, gde se vlasnik dira, i gde se pogled <b>posle toga</b> koristi. Kreni od trećeg. Ako je to običan red, pomeri ga iznad izmene. Ako je završna zagrada, uzrok je <code>drop</code>. Ako je red iznad izmene, u petlji si, i upotreba je u sledećem krugu.</p>`],
        ["Kada obična pravila nisu dovoljna", `<p>Kad se do kraja pogleda ne može doći pomeranjem redova, pogled verovatno i nije ono što treba. Prepiši broj ili kratak tekst koji ti treba, ili prvo skupi šta treba promeniti, pa onda menjaj: <a href="../../rust_patterns/collect_then_apply/index.html">Collect changes, then apply</a>.</p>`],
        ["Povezane stranice", `<ul><li><a href="../borrowing/index.html"><b>Shared and exclusive borrows</b></a>: šta sme dok pogled traje.</li><li><a href="../two_phase_borrows/index.html"><b>Two-phase borrows</b></a>: isto pitanje unutar jednog jedinog reda.</li><li><a href="../reborrowing/index.html"><b>Reborrowing</b></a>: kraći pogled kroz duži, i ko se kada budi.</li><li><a href="../lifetimes/index.html"><b>Lifetimes</b></a>: druga strana pravila: pogled ne sme da nadživi vlasnika.</li><li><a href="../drop_order/index.html"><b>Drop order</b></a>: kojim redom vrednosti nestaju na kraju bloka.</li><li><a href="../temporaries/index.html"><b>Temporaries</b></a>: dokle živi čuvar kome nije dato ime.</li><li><a href="../trait_objects/index.html"><b>Box&lt;dyn Trait&gt;</b></a>: šta je u tabeli metoda.</li><li><a href="../use_after_free/index.html"><b>Use after free</b></a>: šta bi se desilo kad vlasnik ode pre poslednje upotrebe pogleda.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html" target="_blank" rel="noopener">References and Borrowing</a>, <a href="https://rust-lang.github.io/rfcs/2094-nll.html" target="_blank" rel="noopener">RFC 2094, non-lexical lifetimes</a>, <a href="https://doc.rust-lang.org/nomicon/dropck.html" target="_blank" rel="noopener">Drop Check</a>, <a href="https://doc.rust-lang.org/error_codes/E0502.html" target="_blank" rel="noopener">E0502</a>, <a href="https://doc.rust-lang.org/error_codes/E0505.html" target="_blank" rel="noopener">E0505</a> i <a href="https://doc.rust-lang.org/error_codes/E0506.html" target="_blank" rel="noopener">E0506</a>.</p>`],
      ],
    },
  });
})();
