// PhantomData and variance: stanja memorije red po red, uz traku trajanja ili traku bajtova. Crteži su iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const START = "pub fn run(text: &str) -> String {", OLD = "nema";
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  const page = (path, t) => `<a href="../${path}/index.html"><b>${t}</b></a>`;
  // Pogled na slova: adresa i dužina. `lost` je onaj koji ne sme da postoji.
  const view = (name, t, to, o) => v(name, `ptr, len ${t.length}`, { to, borrow: true, ...o });
  const lost = (name, t, to) => view(name, t, to, { borrow: false, bad: true, ...BAD });
  const spot = (name, to, o) => v(name, "adresa", { to, borrow: true, size: 8, ...o });
  const fixed = (o = {}) => ({ id: "old", title: "tekst u programu", cells: [...OLD], static: true, ...o });
  const own = (w, o) => v("s", `ptr, len ${w.length}, cap ${w.length}`, { to: "h", ...o });
  const letters = (w, o = {}) => ({ id: "h", title: "slova od s", cells: [...w], ...o });
  const label = (o) => view("label", OLD, "old", o);
  const longer = (t) => (t.length > OLD.length ? t.toUpperCase() : OLD);
  const span = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i, "active"]));
  /** Scena sa trakom trajanja: red `s` je vlasnik, a red `'a` je koliko pogled mora da važi. */
  const withLife = (o, mem, life, steps) => ({
    ...o, height: mem + LC.lifeline.height(life.rows.length),
    frames: ({ text }) => steps(text, text.toUpperCase()).map(({ at, ...f }) => ({ ...f, life: { ...life, at } })),
    draw: (f) => [...LC.memory(f, mem), ...LC.lifeline(f.life, mem)],
  });
  const lives = (cols, s, a) => ({ cols, rows: [{ name: "s", from: s[0], to: s[1] }, { name: "'a", from: a[0], to: a[1], of: ["s"] }] });
  const NOTE = "Traka trajanja ima red za vlasnika <code>s</code> i red za <code>'a</code>, deo programa koji je prevodilac izabrao za tu oznaku.";

  // ---------- 1. kroz & ----------
  const shared = withLife({
    id: "pogled", tab: "1. Kroz &T", name: "Čitanje kroz pogled", file: "through_shared", title: "Večan pogled na mestu kratkog",
    lead: "Funkcija traži dva pogleda sa istom oznakom <code>'a</code>. Jedan traje koliko i program, drugi samo do kraja funkcije. Tipovi nisu isti, a program se ipak prevodi.",
    pro: "Jedna oznaka je dovoljna i kad ulazi traju različito", con: "Rezultat važi samo koliko i kraći od dva ulaza",
    article: [
      ["Zašto ovo uopšte prolazi", `<p>${code("label")} je tipa ${code("&'static str")}, a ${code("&s")} traje samo dok i ${code("s")}. ${code("longer")} traži da oba budu ${code("&'a str")}. Prevodilac zato izabere kraći vek za ${code("'a")}, a dužem dozvoli da se predstavi kao kraći. Ko obeća da važi do kraja programa, time je obećao i da važi do kraja ove funkcije.</p>`],
      ["Kako se to zove", `<p>Tip ${code("&'static str")} je <b>podtip</b> tipa ${code("&'a str")}: sme da stane svuda gde se traži drugi. Pravilo koje kaže da li se to prenosi i kad je pogled <b>unutar</b> nekog većeg tipa zove se <i>variance</i>. Kroz ${code("&T")} se prenosi, i za takav tip se kaže da je kovarijantan.</p>`],
      ["Zašto je kroz & bezbedno", `<p>${code("kept")} je pogled na promenljivu ${code("label")}. Funkcija kroz njega može samo da čita. Ona misli da ta slova važe kratko, a važe dugo, pa ne može da pogreši. Kad se vrati, ${code("label")} je i dalje ono što je bio.</p>`],
      ["Prolazi i kroz vlasnika", `<p>Isto važi za ${code("Box<T>")} i ${code("Vec<T>")}: ${code("Vec<&'static str>")} sme da se preda tamo gde se traži ${code("Vec<&'a str>")}. Pri predaji stari vlasnik nestane, pa više nema nikoga ko bi se oslonio na duži vek. Primeri su u <code>lib.rs</code>.</p>`],
      ["Dokle važi rezultat", `<p>${code("best")} nosi ${code("'a")}, dakle kraći vek, i kad pokazuje na ${code(OLD)}. Prevodilac gleda potpis, a ne koja je grana izvršena. Zašto je tako, pokazuje <a href="../lifetimes/index.html#oba">Lifetimes</a>.</p>`],
    ],
  }, 290, lives(["let label", "let s", "longer(..)", "format!"], [1, 3], [2, 3]), (t, w) => {
    const best = longer(t), to = best === OLD ? "old" : "h", R = (...x) => run(label(), own(w), ...x), fn = (a, ...x) => ({ name: "longer", vars: [spot("kept", "run.label", a), view("word", w, "h", a), ...x] });
    return [
      { at: -1, stack: [run()], heap: [fixed()], count: [0, 0], hl: [START], say: `Tekst ${code(OLD)} je deo programa i postoji pre prvog reda. ${NOTE}` },
      { at: 0, stack: [run(label(ON))], heap: [fixed()], count: [0, 0], hl: [`let label: &'static str = "nema";`], say: `Pogled koji važi do kraja programa, i to mu piše u tipu.` },
      { at: 1, stack: [run(label(), own(w, ON))], heap: [fixed(), letters(w)], count: [1, 0], hl: ["let s = text.to_uppercase();"], say: `Drugi tekst nastaje sada, na heap-u. Njegova slova traju samo dok i ${code("s")}.` },
      { at: 2, stack: [R(), fn(ON)], heap: [fixed(), letters(w)], count: [1, 0], hl: ["let best = longer(&label, &s);", "fn longer<'a>(kept: &&'a str, word: &'a str) -> &'a str {"], say: `Obe oznake moraju da budu isto ${code("'a")}. Prevodilac bira kraće: od ovog poziva do poslednje upotrebe rezultata. ${code("label")} u to vreme sigurno važi, pa sme na to mesto.` },
      { at: 2, stack: [R(), fn({}, view("rezultat", best, to, ON))], heap: [fixed(to === "old" ? { on: span(4) } : {}), letters(w, to === "h" ? { on: span(w.length) } : {})], count: [1, 0], hl: ["if word.len() > kept.len()"], say: `Kroz ${code("kept")} se samo čita. ${to === "h" ? `Nova reč je duža, pa je rezultat pogled u ${code(w)}.` : `Nova reč nije duža, pa je rezultat stari tekst, ${code(OLD)}.`} Ni u jednom slučaju se u ${code("label")} ništa ne upisuje.` },
      { at: 3, stack: [R(view("best", best, to, ON))], heap: [fixed(), letters(w)], count: [1, 0], hl: [`format!("{best}, {label}")`], say: `${code("best")} se čita dok ${code("s")} još postoji. ${code("label")} je ostao netaknut, i njegov tip je i dalje ${code("&'static str")}: skraćen je bio samo u očima funkcije.` },
      { at: 3, stack: [], heap: [fixed(), letters(w, FREED)], count: [1, 1], answer: `${best}, ${OLD}`, hl: ["} else { kept }"], say: `Slova od ${code("s")} su oslobođena, a stalni tekst ostaje. Da je funkcija nešto upisala kroz ${code("kept")}, ovaj kraj ne bi bio tako miran.` },
    ];
  });

  // ---------- 2. kroz &mut ----------
  const E = "E0597: kroz &mut u label ulazi pogled koji traje prekratko";
  const mutable = withLife({
    id: "izmena", tab: "2. E0597", name: "Upis kroz &mut", file: "through_mut", fails: "E0597", title: "Isti pokušaj, a sada se i upisuje",
    lead: "Jedina razlika u potpisu je <code>&amp;mut</code>. Kad bi i ovde duži vek smeo da se predstavi kao kraći, funkcija bi u večnu promenljivu upisala privremen pogled.",
    pro: "Greška se nalazi pre pokretanja, i kad je upis u tuđoj funkciji", con: "Poruka pokazuje na <code>&amp;s</code>, a uzrok je u tipu od <code>label</code>",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0597]: \`s\` does not live long enough</code>. Uz tip promenljive ${code("label")} dopiše <code>type annotation requires that \`s\` is borrowed for \`'static\`</code>. Taj red je ključ: kaže da je za ${code("'a")} izabrano ${code("'static")}, i odakle to dolazi.</p>`],
      ["Zašto se 'a ne skrati", `<p>Kroz ${code("&mut T")} se tip ${code("T")} ne menja ni za dlaku: ni na kraće, ni na duže. Ono što se upiše ostaje i kad se funkcija završi, a tada promenljivu opet čita neko ko zna njen pravi tip. Za takav tip se kaže da je invarijantan.</p>`],
      ["Ko je kriv", `<p>Funkcija ${code("replace")} je ispravna. Upisuje ${code("&'a str")} tamo gde stoji ${code("&'a str")}. Greška je u pozivu, i zato prevodilac pokazuje na poziv.</p>`],
      ["Isto pravilo, druga poruka", `<p>Kad se dva veka sretnu u jednom potpisu, poruka nema oznaku: <code>lifetime may not live long enough</code>. Uz nju stoji i razlog: <code>mutable references are invariant over their type parameter</code>, i veza ka poglavlju u Rustonomicon-u. Kad to vidiš, traži ${code("&mut")} ili ${code("Cell")} oko pogleda.</p>`],
      ["I bez reči mut", `<p>${code("Cell")}, ${code("RefCell")} i ${code("Mutex")} dozvoljavaju upis kroz običan ${code("&")}, pa se i kroz njih ništa ne skraćuje. Isti program sa ${code("&Cell<&'a str>")} daje isto E0597; proverava ga primer u <code>lib.rs</code>.</p>`],
    ],
  }, 380, lives(["let label", "let s", "replace(..)", "} kraj s", "format!"], [1, 3], [2, 4]), (t, w) => {
    const fn = (a, b) => ({ name: "replace", vars: [spot("kept", "run.label", a), view("word", w, "h", b)] }), gone = v("s", "", { moved: "pušteno" });
    return [
      { at: -1, stack: [run()], heap: [fixed()], count: [0, 0], hl: [START], say: `${NOTE} Crveno se vidi odmah: ${code("'a")} traje duže od ${code("s")}.` },
      { at: 0, stack: [run(label(ON))], heap: [fixed()], count: [0, 0], hl: [`let mut label: &'static str = "nema";`], say: `U ovu promenljivu sme samo pogled koji važi do kraja programa. Tako kaže njen tip.` },
      { at: 1, stack: [run(label(), own(w, ON))], heap: [fixed(), letters(w)], count: [1, 0], hl: ["let s = text.to_uppercase();"], say: `Nov tekst nastaje u unutrašnjem bloku, i nestaje na njegovom kraju.` },
      { at: 2, stack: [run(label(), own(w)), fn(ON, BAD)], heap: [fixed(), letters(w)], count: [1, 0], error: E, hl: ["replace(&mut label, &s);"], say: `${code("kept")} je dozvola za upis u ${code("label")}. Zato ${code("'a")} mora da bude tačno ono što tamo piše, ${code("'static")}. Tada i ${code("&s")} mora da važi do kraja programa, a ne može. Ovde staje.` },
      { at: 2, stack: [run(lost("label", w, "h"), own(w)), fn(ON, {})], heap: [fixed(), letters(w)], count: [1, 0], error: E, hl: ["*kept = word;"], say: `Da se prevede: upis kroz ${code("kept")} menja promenljivu <b>izvan</b> funkcije. Upravo toga u prvom programu nije bilo.` },
      { at: 3, stack: [run(lost("label", w, "h"), gone)], heap: [fixed(), letters(w, { ...FREED, ...BAD })], count: [1, 1], error: E, hl: ["} // s nestaje ovde"], say: `Blok se završava i slova se oslobađaju. ${code("label")} i dalje tvrdi da njegov tekst traje zauvek.` },
      { at: 4, stack: [run(lost("label", w, "x"))], heap: [fixed(), { id: "x", title: "oslobođeno mesto", cells: Array(w.length).fill("?"), ...BAD }], count: [1, 1], error: E, answer: "ne prevodi se: E0597", hl: [`format!("{label}!")`], say: `Program bi čitao memoriju koja više nije njegova. Nijedan red ovog programa nema ${code("unsafe")}, pa je jedina odbrana to što se kroz ${code("&mut")} vek ne skraćuje.` },
    ];
  });

  // ---------- 3. isti vek ----------
  const same = withLife({
    id: "isti", tab: "3. Isti vek", name: "Tip koji nije zadat", file: "same_life", title: "Ista funkcija, a label nije vezan za 'static",
    lead: "Funkcija je prepisana iz programa sa greškom, bez ijedne izmene. Promenjene su dve stvari u pozivaocu, i to je dovoljno.",
    pro: "Nema novog tipa, ni kopiranja", con: "Staro i novo moraju da se koriste dok <code>s</code> postoji",
    article: [
      ["Šta je promenjeno", `<ul><li>${code("label")} više nema napisan tip. Pogled na ${code(OLD)} se pri <b>dodeli</b> skrati na vek koji programu odgovara. To je prvi slučaj sa ove stranice, i dozvoljen je.</li><li>Nema unutrašnjeg bloka, pa ${code("s")} postoji do kraja funkcije.</li></ul>`],
      ["Invarijantno ne znači zabranjeno", `<p>Kroz ${code("&mut")} se traži da vek bude <b>isti</b>, a ne da bude ${code("'static")}. Kad tip nije zadat, prevodilac sme da izabere jedan vek koji odgovara i promenljivoj i novoj vrednosti.</p>`],
      ["Kad s mora da nestane ranije", `<p>Tada nikakva oznaka ne pomaže, i ${code("label")} treba da bude vlasnik: ${code("let mut label = String::from(..)")}, pa ${code("label = s;")}. Slova se ne prepisuju, samo promene vlasnika. Primer je u <code>lib.rs</code>.</p>`],
      ["Ne piši 'static bez razloga", `<p>U drugom programu je baš ta reč izazvala grešku. ${code("&'static str")} ima smisla za povratnu vrednost ili polje koje zaista čuva samo stalne tekstove; za lokalnu promenljivu ga prevodilac zna i sam.</p>`],
    ],
  }, 290, lives(["let label", "let s", "replace(..)", "format!"], [1, 3], [2, 3]), (t, w) => {
    const fn = (a) => ({ name: "replace", vars: [spot("kept", "run.label", a), view("word", w, "h", a)] });
    return [
      { at: -1, stack: [run()], heap: [fixed()], count: [0, 0], hl: [START], say: `Isti posao kao malopre. Na traci nema crvenog.` },
      { at: 0, stack: [run(label(ON))], heap: [fixed()], count: [0, 0], hl: [`let mut label = "nema";`], say: `Slika je ista, ali tip nije napisan. Koliko pogled u ${code("label")} mora da važi, odlučiće ostatak funkcije.` },
      { at: 1, stack: [run(label(), own(w, ON))], heap: [fixed(), letters(w)], count: [1, 0], hl: ["let s = text.to_uppercase();"], say: `Ovog puta ${code("s")} nije u unutrašnjem bloku.` },
      { at: 2, stack: [run(label(), own(w)), fn(ON)], heap: [fixed(), letters(w)], count: [1, 0], hl: ["replace(&mut label, &s);"], say: `Traži se jedan vek za oba. Postoji: do poslednje upotrebe promenljive ${code("label")}. Stalni tekst toliko važi, a važi i ${code("s")}.` },
      { at: 2, stack: [run(view("label", w, "h", ON), own(w)), fn()], heap: [fixed(), letters(w)], count: [1, 0], hl: ["*kept = word;"], say: `Isti upis koji je malopre bio greška. ${code("label")} sada gleda u ${code(w)}.` },
      { at: 3, stack: [run(view("label", w, "h", ON), own(w))], heap: [fixed(), letters(w, { on: span(w.length) })], count: [1, 0], hl: [`format!("{label}!")`], say: `Slova su tu, jer vlasnik još postoji.` },
      { at: 3, stack: [], heap: [fixed(), letters(w, FREED)], count: [1, 1], answer: `${w}!`, hl: [`format!("{label}!")`], say: `${code("s")} i ${code("label")} nestaju zajedno sa okvirom. Niko nije ostao da gleda u prazno.` },
    ];
  });

  // ---------- 4. sopstveni tip koji čita ----------
  const MEM = 330;
  const reader = {
    id: "citac", tab: "4. PhantomData", name: "Sopstveni tip koji čita", file: "reader", title: "Polje od nula bajtova bira pravilo", height: MEM + 34 + 2 * 52,
    draw: (f) => [...LC.memory(f, MEM), ...LC.byteRows(f.bytes, MEM)],
    lead: "Prvi program, ali je umesto <code>&amp;T</code> upotrebljen sopstveni tip sa sirovim pokazivačem. Pokazivač ne zna ni dokle važi ono na šta pokazuje, ni šta se kroz njega radi. To prevodiocu kaže <code>PhantomData</code>.",
    pro: "Provera kao za običan pogled, bez ijednog bajta više", con: "Da li je oznaka tačna, ne proverava niko",
    article: [
      ["Šta je PhantomData", `<p>Polje koje ne zauzima ništa, a prevodiocu kaže: „ponašaj se kao da ovde stoji ovaj tip“. ${code("PhantomData<&'a T>")} znači da se ${code("Look")} za sve provere vodi kao ${code("&'a T")}. O tipovima bez veličine uopšte: <a href="../zero_sized/index.html">Zero-sized types</a>.</p>`],
      ["Šta je njime dobijeno", `<ol><li><b>Vek.</b> Bez tog polja ${code("'a")} nije upotrebljeno nigde, i prevodilac odbija strukturu: E0392.</li>
        <li><b>Pozajmica.</b> ${code("drop(s)")} dok ${code("Look")} još treba daje E0505, iako u strukturi nema nijednog pogleda.</li>
        <li><b>Skraćivanje.</b> ${code("Look<&'static str>")} sme tamo gde se traži ${code("Look<&'a str>")}, pa ${code("longer")} radi isto kao u prvom programu.</li></ol><p>Sve troje proveravaju primeri u <code>lib.rs</code>.</p>`],
      ["Zašto NonNull, a ne *mut", `<p>${code("*mut T")} je invarijantan, kao ${code("&mut T")}, pa bi zabranio skraćivanje i ovde, gde je bezbedno. ${code("NonNull<T>")} i ${code("*const T")} su kovarijantni. Polja se sabiraju po najstrožem: jedno invarijantno polje čini celu strukturu takvom.</p>`],
      ["Kad ovo ne treba", `<p>Kad može da se napiše polje ${code("&'a T")}. Ovaj primer je baš takav, i u stvarnom programu bi trebalo da bude običan pogled. Sirovi pokazivač se isplati tek kad jedan pogled ne može da opiše stanje, kao kod sopstvene zbirke; vidi <a href="../raw_pointers/index.html">Raw pointers</a>.</p>`],
    ],
    frames({ text: t }) {
      const w = t.toUpperCase(), best = longer(t), to = best === OLD ? "old" : "h", R = (...x) => run(label(), own(w), ...x), C = [1, 0], H = (o = {}) => [fixed(), letters(w, o)];
      const bytes = (state) => [{ name: "Look<&str>", fields: [{ t: "at: adresa, 8", size: 8, state }] }, { name: "&&str", fields: [{ t: "adresa, 8", size: 8 }] }];
      const fn = (a, ...x) => ({ name: "longer", vars: [spot("kept.at", "run.label", a), view("word", w, "h"), ...x] });
      return [
        { stack: [run()], heap: [fixed()], count: [0, 0], bytes: [], hl: [START], say: `Isti ulaz i isti posao kao u prvom programu.` },
        { stack: [run(label(), own(w, ON))], heap: H(), count: C, bytes: [], hl: [`let label: &'static str = "nema";`, "let s = text.to_uppercase();"], say: `Večan pogled i kratkotrajan vlasnik, kao i pre.` },
        { stack: [R(), { name: "Look::new", vars: [spot("of", "run.label"), spot("at", "run.label", ON)] }], heap: H(), count: C, bytes: [], hl: ["let at = NonNull::from(of);"], say: `Od pogleda ostaje gola adresa. U njenom tipu nema oznake ${code("'a")}, pa bi se ovde izgubilo dokle važi.` },
        { stack: [R(), { name: "Look::new", vars: [spot("of", "run.label"), spot("at", "run.label"), v("kind", "0 bajtova", ON)] }], heap: H(), count: C, bytes: bytes("active"), hl: ["let kind = PhantomData;"], say: `${code("kind")} vraća ono što je izgubljeno. Dole se vidi cena: ${code("Look")} ima 8 bajtova, koliko i običan pogled. Polja ${code("kind")} u memoriji nema.` },
        { stack: [R(), fn(ON)], heap: H(), count: C, bytes: bytes(), hl: ["let best = longer(Look::new(&label), &s);", "fn longer<'a>(kept: Look<'_, &'a str>, word: &'a str) -> &'a str {"], say: `Funkcija traži ${code("&'a str")} unutar ${code("Look")}, a dobija ${code("&'static str")}. Pošto oznaka kaže „kao &'a T“, vek sme da se skrati.` },
        { stack: [R(), fn({}, view("old", OLD, "old", ON))], heap: H(), count: C, bytes: bytes(), hl: ["unsafe { self.at.as_ref() }"], say: `Jedino mesto sa ${code("unsafe")}: adresa opet postaje pogled. Ispravno je zato što je pozajmica iz ${code("new")} još na snazi, a nju čuva ${code("kind")}.` },
        { stack: [R(view("best", best, to, ON))], heap: H(), count: C, bytes: [], hl: ["if word.len() > old.len() { word } else { old }"], say: `Rezultat je ${code(best)}, isti kao u prvom programu.` },
        { stack: [], heap: H(FREED), count: [1, 1], bytes: [], answer: `${best}, ${OLD}`, hl: [`format!("{best}, {label}")`], say: `Kraj. Sopstveni tip je prošao sve provere kao običan pogled, jer je tako označen. A šta ako je oznaka pogrešna, pokazuje sledeći program.` },
      ];
    },
  };

  // ---------- 5. sopstveni tip koji piše ----------
  const E5 = "E0597: Slot je označen kao &mut T, pa se vek ne skraćuje";
  const writer = withLife({
    id: "pisac", tab: "5. Tip koji piše", name: "Sopstveni tip koji piše", file: "writer", fails: "E0597", title: "Tačna oznaka hvata istu grešku",
    lead: "Tip <code>Slot</code> ima ista dva polja kao <code>Look</code>, ali kroz njega se upisuje. Zato u oznaci stoji <code>&amp;'a mut T</code>. Da je prepisano <code>&amp;'a T</code>, ovaj program bi se preveo.",
    pro: "Jedna reč u oznaci vraća proveru koju je pokazivač izgubio", con: "Ako se ta reč izostavi, prevodilac ćuti",
    article: [
      ["Šta se desi sa pogrešnom oznakom", `<p>Sa ${code("PhantomData<&'a T>")} se isti program prevodi bez greške i bez upozorenja. Posle bloka ${code("label")} gleda u oslobođenu memoriju, a pozivalac nije napisao nijedan ${code("unsafe")}. Primer u <code>lib.rs</code> se zato samo prevodi, a ne pokreće: čitanje takvog pogleda je nedefinisano ponašanje.</p>`],
      ["Zašto prevodilac ne upozori", `<p>${code("NonNull<T>")} je kovarijantan, a iz same adrese se ne vidi da li se kroz nju piše. Dokumentacija za ${code("NonNull")} zato izričito kaže: ako tip dozvoljava izmenu kroz njega, dodaj ${code("PhantomData<&'a mut T>")} ili ${code("PhantomData<Cell<T>>")}.</p>`],
      ["Kako da odlučiš", `<p>Napiši kako bi polje izgledalo kad bi moglo da bude običan Rust, pa to stavi u oznaku. Čita: ${code("&'a T")}. Piše: ${code("&'a mut T")}. Poseduje: ${code("T")}.</p>`],
      ["Još jedan ulov iste oznake", `<p>${code("PhantomData")} utiče i na to da li tip sme u drugu nit. Kod ovih tipova to ne menja ništa, jer ${code("NonNull")} sam već ne sme ni da pređe, ni da se deli.</p>`],
      ["Kad nisi siguran", `<p>Uzmi stroži oblik, ${code("&'a mut T")} ili ${code("*mut T")}. Ako pogrešiš na tu stranu, neki ispravan program se neće prevesti, i to ćeš saznati. Ako pogrešiš na drugu, saznaće neko drugi.</p>`],
    ],
  }, 440, lives(["let label", "let s", "replace(..)", "} kraj s", "format!"], [1, 3], [2, 4]), (t, w) => {
    const fn = (a, b, ...x) => ({ name: "replace", vars: [spot("kept.at", "run.label", a), view("word", w, "h", b), ...x] }), gone = v("s", "", { moved: "pušteno" });
    return [
      { at: -1, stack: [run()], heap: [fixed()], count: [0, 0], hl: [START], say: `Posao iz drugog programa, sa sopstvenim tipom umesto ${code("&mut")}.` },
      { at: 1, stack: [run(label(), own(w, ON))], heap: [fixed(), letters(w)], count: [1, 0], hl: [`let mut label: &'static str = "nema";`, "let s = text.to_uppercase();"], say: `Večan pogled spolja, kratkotrajan vlasnik u unutrašnjem bloku.` },
      { at: 2, stack: [run(label(), own(w)), { name: "Slot::new", vars: [spot("of", "run.label"), spot("at", "run.label", ON)] }], heap: [fixed(), letters(w)], count: [1, 0], hl: ["let at = NonNull::from(of);", "let kind = PhantomData;"], say: `Dozvola za upis postaje gola adresa. Od nje je na slici isti pokazivač kao u prethodnom programu; razlika je samo u oznaci ${code("kind")}.` },
      { at: 2, stack: [run(label(), own(w)), fn(ON, BAD)], heap: [fixed(), letters(w)], count: [1, 0], error: E5, hl: ["replace(Slot::new(&mut label), &s);", "kind: PhantomData<&'a mut T>,"], say: `Pošto oznaka kaže „kao &'a mut T“, ${code("Slot<&'static str>")} ne sme na mesto ${code("Slot<&'a str>")} sa kraćim vekom. Ostaje samo ${code("'a = 'static")}, a ${code("&s")} toliko ne traje.` },
      { at: 2, stack: [run(lost("label", w, "h"), own(w)), fn(ON, {})], heap: [fixed(), letters(w)], count: [1, 0], error: E5, hl: ["kept.set(word);", "unsafe { *self.at.as_ptr() = value };"], say: `Ovo bi se dogodilo sa oznakom ${code("&'a T")}: upis prođe, i u ${code("label")} uđe pogled na ${code("s")}. Prevodilac tada nema na osnovu čega da ga zaustavi.` },
      { at: 3, stack: [run(lost("label", w, "h"), gone)], heap: [fixed(), letters(w, { ...FREED, ...BAD })], count: [1, 1], error: E5, hl: ["} // s nestaje ovde"], say: `Slova se oslobađaju, a adresa ostaje.` },
      { at: 4, stack: [run(lost("label", w, "x"))], heap: [fixed(), { id: "x", title: "oslobođeno mesto", cells: Array(w.length).fill("?"), ...BAD }], count: [1, 1], error: E5, answer: "ne prevodi se: E0597", hl: [`format!("{label}!")`], say: `Greška bi izbila ovde, u bezbednom kodu, daleko od strukture u kojoj je napravljena. Sa tačnom oznakom ostaje na pozivu.` },
    ];
  });

  LC.start({
    title: "PhantomData and variance", group: "Borrowing", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "Kada pogled koji traje duže sme na mesto kraćeg, zašto kroz &mut T ne sme, i kako PhantomData isto pravilo da tipu sa sirovim pokazivačem.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "reč", size: 10 }],
      presets: [{ label: "Četiri slova", values: { text: "riba" } }, { label: "Duža", values: { text: "palenta" } }, { label: "Jedno slovo", values: { text: "a" } }],
      parse({ text }) {
        const t = text.trim();
        if (!/^[a-z]{1,8}$/.test(t)) throw new Error("Jedna reč od 1 do 8 malih slova, bez kvačica.");
        return { text: t };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("") }),
      valid: ({ text: t }, answer, { id, fails }) => answer === (fails ? "ne prevodi se: E0597" : id === "isti" ? `${t.toUpperCase()}!` : `${t.length > 4 ? t.toUpperCase() : "nema"}, nema`),
    },
    scenes: [shared, mutable, same, reader, writer],
    compare: {
      tab: "Pravila", verdictTitle: "Skraćuje se ono što se samo čita",
      verdict: () => `<p>Za svaki tip oko pogleda pitaj: <b>može li se kroz njega upisati nešto što će videti neko drugi?</b> Ako može, vek mora da bude isti.</p>
        <table><thead><tr><th>pogled je unutar</th><th>duži na mesto kraćeg</th><th>naziv</th></tr></thead><tbody>
        <tr><td>${code("&T")}, ${code("*const T")}, ${code("NonNull<T>")}</td><td>sme</td><td>kovarijantno</td></tr>
        <tr><td>${code("Box<T>")}, ${code("Vec<T>")}, ${code("PhantomData<T>")}</td><td>sme</td><td>kovarijantno</td></tr>
        <tr><td>${code("&mut T")}, ${code("*mut T")}</td><td>ne sme</td><td>invarijantno</td></tr>
        <tr><td>${code("Cell<T>")}, ${code("RefCell<T>")}, ${code("Mutex<T>")}</td><td>ne sme</td><td>invarijantno</td></tr>
        <tr><td>argument funkcije, ${code("fn(T)")}</td><td>obrnuto: kraći na mesto dužeg</td><td>kontravarijantno</td></tr></tbody></table>
        <p>Obrnuto, kraći na mesto dužeg, ne sme ni u jednom redu osim poslednjeg.</p>`,
      article: [
        ["Kada o ovome treba misliti", `<p>U bezbednom kodu skoro nikad: prevodilac pravilo za strukturu izvede iz njenih polja. Treba u dva slučaja. Prvi je kad stigne poruka u kojoj piše <code>invariant</code>. Drugi je kad pišeš tip sa sirovim pokazivačem, jer tada pravilo biraš ti.</p>`],
        ["Šta staviti u PhantomData", `<table><thead><tr><th>tip kroz pokazivač</th><th>oznaka</th></tr></thead><tbody>
          <tr><td>samo čita tuđe</td><td>${code("PhantomData<&'a T>")}</td></tr>
          <tr><td>menja tuđe</td><td>${code("PhantomData<&'a mut T>")}</td></tr>
          <tr><td>poseduje vrednost</td><td>${code("PhantomData<T>")}</td></tr>
          <tr><td>samo treba da zabrani skraćivanje</td><td>${code("PhantomData<Cell<T>>")}</td></tr></tbody></table>`],
        ["Zašto je kod funkcija obrnuto", `<p>Traži se funkcija za poglede koji važe bar ${code("'static")}. Ona koja prima i svaki kraći pogled odgovara, jer će dobiti više nego što joj treba. Obrnuto ne važi: funkcija koja traži večan pogled mogla bi da ga sačuva, a dobila bi privremen. Oba smera su u <code>lib.rs</code>. U običnom kodu se retko sreće.</p>`],
        ["Sam &mut se skraćuje", `<p>${code("&'a mut T")} je strog prema ${code("T")}, a ne prema ${code("'a")}. Dozvola za upis sme da se pozajmi na kraće; to je <a href="../reborrowing/index.html">Reborrowing</a>.</p>`],
        ["Šta je izostavljeno", `<p>Uticaj oznake na redosled nestajanja (<i>drop check</i>), jer kod tipa sa svojim ${code("Drop")} dodatna oznaka tu ne menja ništa. Isto tako ${code("dyn Trait")} i oblik ${code("for<'a>")}. O njima govore veze ispod.</p>`],
        ["Povezane stranice", `<ul><li>${page("lifetimes", "Lifetimes")}: šta oznaka u potpisu uopšte znači.</li>
          <li>${page("dangling_references", "Dangling references")}: isti kvar bez sopstvenih tipova, i E0597 u petlji.</li>
          <li>${page("raw_pointers", "Raw pointers")}: šta se sve gubi kad pogled postane adresa.</li>
          <li>${page("zero_sized", "Zero-sized types")}: ${code("PhantomData")} kao oznaka vrste, bez pokazivača.</li>
          <li>${page("cell_types", "Cell and OnceCell")}: upis kroz običan ${code("&")}.</li>
          <li><a href="../../rust_patterns/safe_unsafe/index.html"><b>Safe wrapper around unsafe</b></a>: ko odgovara za ono što prevodilac ne vidi.</li></ul>`],
        ["Dokumentacija", `<p>${doc("nomicon/subtyping.html", "Subtyping and Variance")}, ${doc("nomicon/phantom-data.html", "PhantomData u Rustonomicon-u")}, ${doc("reference/subtyping.html#variance", "tabela u Reference")}, ${doc("std/ptr/struct.NonNull.html", "NonNull")} i ${doc("error_codes/E0597.html", "E0597")}.</p>`],
      ],
    },
  });
})();
