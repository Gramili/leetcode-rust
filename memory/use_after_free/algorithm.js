// Use after free: stanja memorije red po red, i traka trajanja kod programa sa greškom. Crteži su iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FOUND = { state: "found" }, FREED = { freed: true };
  const START = "pub fn run(text: &str) -> String {", OLD = "sastanak";
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  const span = (at, len, state) => Object.fromEntries(Array.from({ length: len }, (_, i) => [at + i, state]));
  const eight = (t) => t.padEnd(8, "."), q = (t) => `„${t}“`;
  const link = (page, t) => `<a href="../${page}">${t}</a>`;

  // ---------- 1. isto mesto, pravi alokator ----------
  const samePlace = {
    id: "mesto", tab: "1. Isto mesto", name: "Dva Box-a", file: "same_place", title: "Broj je isti, a vlasnik drugi", ...pic(280),
    lead: "Beleška se oslobodi, a odmah posle nje stiže lozinka iste veličine. Gde će je alokator staviti? Program to pita pravi alokator, i pri tome kroz staru adresu ne čita ništa: poredi samo dva broja.",
    pro: "Vraćen blok se odmah koristi ponovo, bez traženja od sistema", con: "Po samoj adresi se ne vidi da je na njoj sada neko drugi",
    article: [
      ["Zašto baš isto mesto", `<p>Alokator pamti šta je vraćeno, i to rado daje prvom sledećem kome odgovara. Kako taj spisak radi, pokazuje ${link("allocator/index.html", "What the allocator does")}. Ovde je odgovor ${code("true")} za ovaj računar i program bez optimizacije, i to proverava test <code>a_new_box_lands_on_the_old_place</code>. Jezik ga <b>ne obećava</b>.</p>`],
      ["Sa optimizacijom isti program kaže false", `<p>Preveden sa ${code("-C opt-level=1")}, 2 ili 3, ovaj isti kod ovde ispiše ${code("isto mesto: false")} (rustc 1.91.1, x86-64 Linux). U asembleru sa ${code("-O")} nema nijednog traženja bloka: prevodilac je oba izbacio, pa nema ni mesta koja bi se poredila. Zato iz jednakih ili različitih adresa posle ${code("drop")} ne treba izvoditi ništa.</p>`],
      ["Šta je ovde dozvoljeno, a šta ne", `<p>Imati staru adresu je dozvoljeno, i uporediti njen broj takođe. Čitanje kroz nju je nedefinisano ponašanje. Dokumentacija modula ${doc("std/ptr/index.html#provenance", "std::ptr")} to kaže baš za ovaj slučaj: greška je i kad ti se „posreći“ da je mesto u međuvremenu dato nekome, i to je zapravo najgora mogućnost.</p>`],
      ["Zašto broj nije dovoljan", `<p>Pokazivač nije samo broj. Uz njega ide i podatak iz kog je zahteva potekao, na engleskom <i>provenance</i>. U mašinskom kodu ga nema, ali prevodilac po njemu zaključuje. ${code("old")} potiče od beleške, pa kroz njega ne sme do lozinke ni kad su brojevi isti.</p>`],
      ["Zašto se dalje koristi model", `<p>Program koji stvarno pročita oslobođeno mesto ne bi dokazao ništa: sme da ispiše bilo šta, i svaki put drugo. Zato programi 2, 3 i 5 imaju <b>svoj</b> mali alokator nad jednim živim nizom. Čitanje je tamo uvek ispravno, a vidi se ista zabuna oko vlasnika.</p>`],
    ],
    frames({ text: t }) {
      const p = eight(t), h = (w, o) => [{ id: "h", title: "8 bajtova", cells: [...w], ...o }], own = (n, o) => v(n, "adresa", { to: "h", ...o }), raw = (n, o) => v(n, "adresa", { to: "h", borrow: true, ...o }), gone = v("note", "", { moved: "pušteno" });
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: `Na redu su dve vrednosti od po 8 bajtova, jedna za drugom.` },
        { stack: [run(own("note", ON))], heap: h(OLD), count: [1, 0], hl: ['let note = Box::new(*b"sastanak");'], say: `Beleška od osam slova na heap-u. Vlasnik je ${code("note")}.` },
        { stack: [run(own("note"), raw("old", ON))], heap: h(OLD), count: [1, 0], hl: ["let old = &raw const *note;"], say: `U ${code("old")} je ista adresa, bez vlasništva. Tako je čuva kod koji bi da kasnije „samo još jednom pogleda“.` },
        { stack: [run(gone, raw("old", { bad: true, ...BAD }))], heap: h(OLD, FREED), count: [1, 1], hl: ["drop(note);"], say: `Vlasnik odlazi i blok je vraćen alokatoru. U ${code("old")} je i dalje isti broj.` },
        { stack: [run(gone, raw("old", { bad: true }), own("pass", ON))], heap: h(p, { title: "isto mesto, sada od pass", on: span(0, 8, "active") }), count: [2, 1], hl: ["let pass = Box::new(eight(text));"], say: `Lozinka ${code(t)}${t.length < 8 ? ", dopunjena tačkama do osam," : ""} traži isto toliko. Alokator joj daje upravo vraćeni blok. ${code("old")} sada vodi do <b>lozinke</b>, a niko ga nije dirao.` },
        { stack: [run(gone, raw("old", { bad: true }), own("pass"), raw("new", ON))], heap: h(p, { title: "isto mesto, sada od pass" }), count: [2, 1], hl: ["let new = &raw const *pass;"], say: `Adresa nove vrednosti, uzeta od pravog vlasnika. Kroz nju se sme čitati, a kroz ${code("old")} ne sme.` },
        { stack: [run(gone, raw("old", { bad: true, ...BAD }), own("pass"), raw("new"), v("same", "true", FOUND))], heap: h(p, { title: "isto mesto, sada od pass" }), count: [2, 1], hl: ["let same = old.addr() == new.addr();"], say: `Brojevi su isti. Dakle, provera „da li je to ona ista adresa“ prolazi, a podatak iza nje je tuđ.` },
        { stack: [], heap: h(p, { ...FREED, title: "8 bajtova" }), count: [2, 2], answer: "isto mesto: true", hl: ['format!("isto mesto: {same}")'], say: `Dva traženja, dva vraćanja, a zauzeto je bilo samo jedno mesto. Šta bi se videlo kroz ${code("old")}, pokazuje sledeći program, u modelu.` },
      ];
    },
  };

  // ---------- model: dva mesta po osam bajtova ----------
  /** Isto što rade programi: uzima se poslednje mesto sa spiska; `queue` znači da vraćeno ide na početak spiska. */
  const pool = (queue) => {
    const bytes = Array(16).fill("-"), free = [8, 0];
    return {
      get bytes() { return [...bytes]; }, get free() { return [...free]; },
      put(w) { const at = free.pop(); [...w].forEach((c, i) => (bytes[at + i] = c)); return at; },
      release(at) { if (queue) { bytes.fill("#", at, at + 8); free.unshift(at); } else free.push(at); },
      set(at, c) { bytes[at] = c; },
      read: (at, n) => bytes.slice(at, at + n).join(""),
    };
  };
  const mem = (p, on = {}, o = {}) => [{ id: "bytes", title: "model: mesto 0 i mesto 8, po 8 bajtova", cells: p.bytes, cap: 16, on: { ...Object.fromEntries(p.bytes.map((_, i) => [i, p.free.includes(i - (i % 8)) ? "ghost" : "seen"])), ...on } },
    { id: "free", title: "slobodna mesta, uzima se poslednje", text: p.free.join(", "), ...o }];
  const P = (p, o = {}, f = {}) => [v("pool.bytes", "ptr, len 16, cap 16", { to: "bytes", size: 24, ...o }), v("pool.free", `ptr, len ${p.free.length}, cap 2`, { to: "free", size: 24, ...f })];
  const step = (vars, heap, hl, say, o = {}) => ({ stack: [run(...vars)], heap, count: [2, 0], hl: [hl].flat(), say, ...o });
  const end = (answer, hl, say) => ({ stack: [], heap: [{ id: "bytes", title: "model", ...FREED }, { id: "free", title: "slobodna mesta", ...FREED }], count: [2, 2], answer, hl: [hl], say });
  const NOTE = 'let note = pool.put(b"sastanak");', PASS = "let pass = pool.put(text.as_bytes());", RELEASE = "pool.release(note);", SEEN = "let seen = pool.read(note, 8);";
  /** Zajednički početak, do upisa beleške. */
  const begin = (p, first) => {
    const f = [step([], [], START, first, { count: [0, 0] }), step(P(p, ON, ON), mem(p), "let mut pool = Pool::empty();", `Naš prostor je jedan ${code("Vec")} od 16 bajtova, podeljen na dva mesta. Drugi niz pamti koja su slobodna. Oba žive do kraja funkcije, pa je svako čitanje iz njih ispravno.`)];
    p.put(OLD);
    f.push(step([...P(p), v("note", "mesto 0", ON)], mem(p, span(0, 8, "active"), ON), NOTE, `Beleška zauzima mesto 0. ${code("note")} je običan broj, i ima ulogu adrese.`));
    return f;
  };

  // ---------- 2. čitanje ----------
  const staleRead = {
    id: "citanje", tab: "2. Tuđe u pogledu", name: "Čitanje posle vraćanja", file: "stale_read", title: "Dve vrednosti u jednoj reči", ...pic(280),
    lead: "Isti događaj u modelu, ovog puta sa čitanjem. Beleška je vraćena, lozinka je upisana, a neko i dalje pokazuje belešku: osam slova od mesta 0.",
    pro: "U modelu se vidi tačno šta je gde ostalo", con: "Nigde nema poruke o grešci, a na ekran izlazi tuđa lozinka",
    article: [
      ["Šta se tačno pročita", `<p>Ne stara vrednost i ne nova, nego ono što je u tom trenutku na tih osam bajtova: početak je lozinka, a rep je ostatak beleške. Kraća lozinka ostavi duži rep. Probaj primere iz menija: posle lozinke od osam slova od beleške ne ostane ništa, i to proverava test <code>the_tail_of_the_old_word_stays</code>.</p>`],
      ["Tri moguća ishoda", `<ol><li><b>Još stoji staro.</b> Mesto nije ponovo dato, pa program izgleda ispravno. Tako greška prođe kroz probe.</li>
        <li><b>Mešavina</b>, kao ovde. Besmisleno, pa se bar primeti.</li>
        <li><b>Cela tuđa vrednost.</b> Potpuno smisleno, i zato najgore: neko dobije podatke drugog korisnika.</li></ol>`],
      ["U čemu je model blaži od stvarnosti", `<p>Ovde je ishod uvek isti, jer je sve čitanje iz živog ${code("Vec")}-a. Kod pravog bloka i sam alokator sme odmah da upiše svoje podatke preko starih. A pre svega, čitanje je tamo nedefinisano ponašanje: prevodilac računa da se ne dešava, pa sme da izbaci proveru, zameni redove ili ispiše nešto treće. Model pokazuje <b>zašto</b> je mesto tuđe, a ne šta bi pravi program ispisao.</p>`],
      ["Ovo ipak može da se desi i u bezbednom Rustu", `<p>Baš kao u ovom programu: kad se umesto pogleda čuva indeks. Nedefinisanog ponašanja nema, ali tuđ podatak ima. Čim se mesta u nizu koriste ponovo, uz indeks treba i broj stanara: <a href="../../data_structures/slab_generations/index.html">Slab with generations</a>.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, p = pool(), f = begin(p, `Prostor će sada biti naš, pa sme da se pogleda i ono što je kod pravog alokatora zabranjeno.`);
      p.release(0);
      f.push(step([...P(p, {}, ON), v("note", "mesto 0")], mem(p, {}, ON), RELEASE, `Mesto 0 je opet na spisku. Promenjen je samo spisak: slova beleške su i dalje tu, i ${code("note")} je i dalje 0.`));
      p.put(t);
      f.push(step([...P(p), v("note", "mesto 0"), v("pass", "mesto 0", ON)], mem(p, span(0, n, "active"), ON), PASS, `Lozinka dobija mesto koje je poslednje vraćeno, dakle 0. ${n < 8 ? `Upisanih slova: ${n}. Ostatak beleške niko nije obrisao.` : "Ima osam slova, pa je beleška prekrivena cela."}`));
      f.push(step([...P(p), v("note", "mesto 0", BAD), v("pass", "mesto 0"), v("seen", q(p.read(0, 8)), BAD)], mem(p, { ...span(0, n, "compare"), ...span(n, 8 - n, "active") }), SEEN, n < 8 ? `Traži se beleška, osam slova od mesta 0. Dobija se ${code(p.read(0, 8))}: crveno je lozinka, a ostalo je rep beleške.` : `Traži se beleška, a dobija se cela lozinka. Ništa u rezultatu ne govori da je pogrešan.`));
      f.push(end(`${p.read(0, 8)}, lozinka na 0`, 'format!("{seen}, lozinka na {pass}")', `Beleška i lozinka su na istom mestu, a obe strane misle da je samo njihovo. Čitanje je otkrilo tuđe. Sledeći program ga i menja.`));
      return f;
    },
  };

  // ---------- 3. upis ----------
  const staleWrite = {
    id: "upis", tab: "3. Upis u tuđe", name: "Upis posle vraćanja", file: "stale_write", title: "Kvar se vidi kod onoga ko nije pogrešio", ...pic(280),
    lead: "Beleška je obavljena, pa je neko precrta: jedna zvezdica preko prvog slova. Beleške tu odavno nema. Strada lozinka, a primeti je tek onaj ko sledeći put pokuša da se prijavi.",
    pro: "Pokazuje zašto je mesto kvara daleko od uzroka", con: "Dovoljan je jedan bajt, i nigde nema poruke",
    article: [
      ["Ko je kriv, a ko se žali", `<table><thead><tr><th>red</th><th>šta radi</th><th>da li tu nešto izgleda pogrešno</th></tr></thead><tbody>
        <tr><td>${code("pool.release(note)")}</td><td>vraća mesto</td><td>ne</td></tr>
        <tr><td>${code("pool.bytes[note] = b'*'")}</td><td>piše kroz staru adresu</td><td>ne, a uzrok je ovde</td></tr>
        <tr><td>${code("found == text")}</td><td>proverava lozinku</td><td>da, a red je ispravan</td></tr></tbody></table>
        <p>Ko traži grešku, krene od trećeg reda. U njemu je neće naći, jer deo koji pripada lozinki nigde nije pogrešio.</p>`],
      ["Zašto je upis gori od čitanja", `<p>Pogrešno čitanje pokvari jedan rezultat. Pogrešan upis pokvari podatke koje će kasnije čitati ispravan kod. Ako je na tom mestu dužina ili adresa, svaki sledeći korak ide sve dalje od istine. Zato su ovakve greške i poznat način da se u program provali.</p>`],
      ["Rust ovo hvata pre pokretanja", `<p>Pogled za izmenu, ${code("&mut")}, drži vlasnika još čvršće nego ${code("&")}. Dok on treba, mesto ne može ni da se vrati ni da se preda. Istu grešku, samo sa čitanjem, prikazuje sledeći program.</p>`],
      ["Dva puta vraćeno mesto", `<p>Isti ishod nastaje i kad se ${code("release")} pozove dvaput: tada dva ispravna vlasnika dobiju isto mesto. To je zasebna scena, ${link("allocator/index.html#greska", "dvaput vraćen blok")}.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, p = pool(), f = begin(p, `Isti početak kao malopre. Razlika je u jednom redu: kroz staro mesto se sada piše.`);
      p.release(0);
      f.push(step([...P(p, {}, ON), v("note", "mesto 0")], mem(p, {}, ON), RELEASE, `Beleška je gotova i njeno mesto je vraćeno.`));
      p.put(t);
      f.push(step([...P(p), v("note", "mesto 0"), v("pass", "mesto 0", ON)], mem(p, span(0, n, "active"), ON), PASS, `Na isto mesto je upisana lozinka ${code(t)}.`));
      p.set(0, "*");
      f.push(step([...P(p), v("note", "mesto 0", BAD), v("pass", "mesto 0")], mem(p, { 0: "compare" }), "pool.bytes[note] = b'*';", `Neko drugi precrtava belešku. Za njega je ovo sasvim običan upis u svoje mesto. Prvo slovo lozinke je upravo nestalo.`));
      const found = p.read(0, n);
      f.push(step([...P(p), v("note", "mesto 0"), v("pass", "mesto 0", ON), v("found", q(found), BAD)], mem(p, span(0, n, "active")), "let found = pool.read(pass, text.len());", `Prijava čita lozinku sa <b>svog</b> mesta, tačnom dužinom, i dobija ${code(found)}.`));
      f.push(end(`${found}, ista: false`, 'format!("{found}, ista: {}", found == text)', `Ispravna lozinka je odbijena. U stvarnom programu bi između zvezdice i ovog reda moglo da prođe i nekoliko sati.`));
      return f;
    },
  };

  // ---------- 4. E0505 ----------
  const ERR = "E0505: note ne sme da ode, jer view treba i kasnije";
  const LIFE = { cols: ["let note", "let view", "drop", "let pass", "format!"], rows: [{ name: "note", from: 0, to: 2 }, { name: "view", from: 1, to: 4, of: ["note"] }] };
  const refused = {
    id: "greska", tab: "4. E0505", name: "Pogled umesto adrese", file: "moved_out", fails: "E0505", title: "Isti redosled, a prevodilac staje na drop", height: 300 + LC.lifeline.height(2),
    lead: "Isti redosled, bez modela i bez sirove adrese: beleška, pogled u nju, oslobađanje, lozinka, čitanje. Kad je <code>view</code> pogled, a ne broj, prevodilac zna čiji je.",
    pro: "Greška je na redu koji je uzrok, a ne tamo gde bi se videla šteta", con: "Važi samo dok se veza nosi u tipu; adresa i indeks je izgube",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0505]: cannot move out of \`note\` because it is borrowed</code>. Pokaže tri mesta: gde je pogled nastao, gde ${code("drop(note)")} uzima vlasnika (<code>move out of \`note\` occurs here</code>), i gde pogled opet treba (<code>borrow later used here</code>). Bez tog trećeg mesta greške ne bi bilo; o tome je ${link("borrow_end/index.html", "Where a borrow ends")}.</p>`],
      ["Predlog iz poruke ovde ne pomaže", `<p>Ispod piše <code>consider cloning the value</code>, uz oblik ${code("note.clone().as_str()")}. Ko ga prepiše, dobije sledeću grešku, E0716: kopija nema ime, pa nestaje na kraju reda. Oba slučaja su primeri u <code>lib.rs</code>. Zašto bezimena vrednost nestaje tako rano: ${link("temporaries/index.html#prekratko", "Temporaries")}.</p>`],
      ["Tri prave popravke", `<ul><li><b>Promeni redosled:</b> prvo iskoristi ${code("view")}, pa pusti ${code("note")}. Najčešće je ${code("drop")} suvišan, i dovoljno ga je obrisati.</li>
        <li><b>Sačuvaj kopiju sa imenom:</b> ${code("let copy = note.clone();")}, kad beleška treba i posle.</li>
        <li><b>Podeli vlasništvo:</b> ${code("Rc")}, kad se ne zna ko će poslednji.</li></ul>`],
      ["Zašto ovo ne košta ništa u radu", `<p>Provera se završi pri prevođenju. U gotovom programu je ${code("&str")} samo adresa i dužina, bez ikakvog dodatnog podatka i bez pitanja „da li još važi“.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, own = (name, k, o) => v(name, `ptr, len ${k}, cap ${k}`, { to: "h", ...o }), view = (o) => v("view", "ptr, len 8", { to: "h", borrow: true, ...o }), lost = (o) => view({ borrow: false, bad: true, ...o }), gone = v("note", "", { moved: "premešteno" });
      const h = (w, o) => [{ id: "h", title: "slova", cells: [...w], ...o }], base = { count: [1, 0] }, at = (k, f) => ({ ...f, life: { ...LIFE, at: k } });
      return [
        at(-1, { stack: [run()], heap: [], count: [0, 0], hl: [START], say: `Na traci ispod je crveno ono što prevodilac zna unapred: ${code("view")} se koristi i u redovima u kojima ${code("note")} više ne postoji.` }),
        at(0, { ...base, stack: [run(own("note", 8, ON))], heap: h(OLD), hl: ['let note = String::from("sastanak");'], say: `Beleška sa vlasnikom.` }),
        at(1, { ...base, stack: [run(own("note", 8), view(ON))], heap: h(OLD, { on: span(0, 8, "active") }), hl: ["let view = note.as_str();"], say: `Pogled je u memoriji adresa i dužina, slično kao ${code("old")} u prvom programu. Razlika je u tipu: u njemu piše da vrednost pripada ${code("note")}.` }),
        at(2, { stack: [run(v("note", "", { moved: "premešteno", ...BAD }), lost())], heap: h(OLD, FREED), count: [1, 1], error: ERR, hl: ["drop(note);"], say: `Ovde prevodilac staje. ${code("drop")} bi preuzeo belešku i oslobodio slova, a pogled na njih još treba.` }),
        at(3, { stack: [run(gone, lost(BAD), own("pass", n, ON))], heap: h(t, { title: "možda isto mesto, sada od pass" }), count: [2, 1], error: ERR, hl: ["let pass = String::from(text);"], say: `Da se prevede, lozinka bi smela da dobije baš to mesto, kao u prvom programu.` }),
        at(4, { stack: [run(gone, lost(BAD), own("pass", n))], heap: h(t, { title: "možda isto mesto, sada od pass", ...BAD }), count: [2, 1], error: ERR, answer: "ne prevodi se: E0505", hl: ['format!("{view} {}", pass.len())'], say: `Ovaj red bi ispisao osam bajtova sa mesta koje je tuđe. Pošto se program ne prevodi, to nikad ne može da se desi.` }),
      ];
    },
    draw: (f) => [...LC.memory(f, 300), ...LC.lifeline(f.life, 300)],
  };

  // ---------- 5. popunjeno i u redu ----------
  const filled = {
    id: "popunjeno", tab: "5. Popunjeno mesto", name: "Znak preko starog", file: "filled", title: "Kad se greška ne može sprečiti, neka bude vidljiva", ...pic(280),
    lead: "Model sa dve izmene u <code>release</code>: preko vraćenih slova se upiše <code>#</code>, a mesto staje na kraj reda umesto na početak. Greška u programu je ostala, ali se sada vidi čim se desi.",
    pro: "Pogrešno čitanje dá upadljiv znak, a ne tuđu lozinku", con: "Samo dok mesto ne dođe ponovo na red, i svako vraćanje mora da piše",
    article: [
      ["Dve izmene, dva posla", `<ul><li><b>Popunjavanje</b> uništi staru vrednost, pa ishod „još stoji staro“ više nije moguć. Greška ne može da prođe neprimećena na probi.</li>
        <li><b>Čekanje u redu</b> odloži trenutak kad mesto dobije neko drugi. Što je red duži, veća je šansa da se pogrešno čitanje desi dok je tu još ${code("#")}.</li></ul>`],
      ["Zašto to nije rešenje", `<p>Kad mesto ponovo dođe na red, sve je kao u drugom programu. Test <code>waiting_in_line_only_delays</code> to pokazuje: posle još jednog zahteva kroz staru adresu se vidi tuđa reč. Ovo je način da se greška <b>nađe</b>, a ne da se sa njom živi.</p>`],
      ["Gde postoji u stvarnosti", `<p>Alokator iz biblioteke glibc ima podešavanje ${code("M_PERTURB")} (promenljiva ${code("MALLOC_PERTURB_")}), koje pri vraćanju popuni blok zadatim bajtom. Njegovo uputstvo, ${code("man mallopt")}, kaže da služi baš za nalaženje programa koji koriste već vraćenu memoriju. Podrazumevano je isključeno. Na pravom bloku čitanje i tada ostaje nedefinisano ponašanje.</p>`],
      ["Alati koji prate svaki pristup", `<p>AddressSanitizer tokom rada prijavljuje, između ostalog, baš upotrebu posle oslobađanja. Opisan je u ${doc("unstable-book/compiler-flags/sanitizer.html#addresssanitizer", "Unstable Book")}, i traži nightly izdanje. Miri radi isto za kod koji ume da izvrši. Nijedan nije korišćen za ovu stranicu.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, p = pool(true), f = begin(p, `Program je isti kao u drugom tabu. Promenjen je samo način na koji se mesto vraća.`);
      p.release(0);
      f.push(step([...P(p, {}, ON), v("note", "mesto 0")], mem(p, span(0, 8, "active"), ON), ["self.bytes[at..at + 8].fill(b'#');", "self.free.insert(0, at);"], `Vraćanje sada radi dve stvari. Preko beleške ide ${code("########")}, a mesto 0 staje na početak spiska. Uzima se sa kraja, pa je 0 sada <b>poslednje</b> na redu.`));
      p.put(t);
      f.push(step([...P(p), v("note", "mesto 0"), v("pass", "mesto 8", ON)], mem(p, span(8, n, "active"), ON), PASS, `Lozinka dobija mesto 8. Mesto 0 još čeka.`));
      f.push(step([...P(p), v("note", "mesto 0", BAD), v("pass", "mesto 8"), v("seen", q("########"), BAD)], mem(p, span(0, 8, "compare")), SEEN, `Ista greška, isti red. Umesto lozinke se vidi osam istih znakova, i to svakome ko pogleda ispis kaže da je mesto prazno.`));
      f.push(end("########, lozinka na 8", 'format!("{seen}, lozinka na {pass}")', `Lozinka nije iscurela, a greška je upadljiva. U modelu postoji samo jedno mesto za čekanje, pa bi već sledeći zahtev dobio mesto 0.`));
      return f;
    },
  };

  // ---------- 6. Weak ----------
  const weak = {
    id: "weak", tab: "6. Weak", name: "Adresa koja ume da odgovori", file: "weak", title: "Dok neko pamti mesto, niko drugi ga ne dobija", ...pic(280),
    lead: "Sirova adresa ne može da kaže da li još važi. <code>Weak</code> može. Isti redosled kao u prvom programu, a odgovori su drugačiji: beleške nema, i lozinka <b>nije</b> na njenom mestu.",
    pro: "Pitanje „da li još postoji“ ima tačan odgovor, u svakom trenutku", con: "Blok ostaje zauzet dok i poslednji Weak ne nestane",
    article: [
      ["Dva brojača, dve odluke", `<p>Kad jakih nema više, nestaje <b>vrednost</b>. Kad nema ni slabih, vraća se <b>blok</b>. Zato ${code("Weak")} ne može da pokaže na tuđe: brojač koji čita je u bloku koji alokator još nije dobio nazad. Test <code>a_weak_keeps_the_block</code> broji vraćanja: posle ${code("drop(note)")} ih je 0, a posle ${code("drop(old)")} jedno.</p>`],
      ["Zašto ovde različita mesta nisu slučajnost", `<p>U prvom programu je ${code("true")} bilo običaj alokatora. Ovde je ${code("false")} posledica pravila: dva zauzeta bloka ne mogu da budu na istom mestu. ${doc("std/rc/struct.Weak.html", "Dokumentacija")} kaže isto, da ${code("Weak")} ne čuva vrednost, ali sprečava vraćanje bloka.</p>`],
      ["Kako se koristi", `<p>${code("if let Some(note) = old.upgrade() { … }")}. Unutar grane je ${code("note")} pun vlasnik, pa beleška ne može da nestane usred čitanja. Kad treba da ostane sigurno, umesto ${code("Weak")} se čuva ${code("Rc::clone")}. Kroz niti isto to radi ${code("Arc")}.</p>`],
      ["Cena", `<p>Blok ima 24 bajta umesto 8, jer uz slova stoje dva brojača (test <code>an_rc_block_is_wider</code>). Velika vrednost u ${code("Rc")}, uz zaboravljen ${code("Weak")}, drži svoje mesto i kad je odavno nema. Ako su podaci iza još jedne adrese, kao kod ${code("Rc<String>")}, slova se vrate odmah, a ostane samo mali blok sa brojačima.</p>`],
      ["Kad ne treba ni jedno ni drugo", `<p>Ako se zna ko je vlasnik i ko pre koga odlazi, običan pogled je bolji: prevodilac to proveri, i u radu se ne broji ništa. O brojačima uopšte: ${link("rc_counts/index.html", "Rc, cycles and Weak")}.</p>`],
    ],
    frames({ text: t }) {
      const p = eight(t), a = (s, w, o) => ({ id: "a", title: `u Rc: jakih ${s}, slabih ${w}`, cells: [...OLD], ...o }), b = (o) => ({ id: "b", title: "u Rc: jakih 1, slabih 0", cells: [...p], ...o });
      const rc = (n, to, o) => v(n, "adresa", { to, ...o }), old = (o) => v("old", "adresa", { to: "a", borrow: true, ...o }), gone = v("note", "", { moved: "pušteno" }), empty = a(0, 1, { on: span(0, 8, "ghost") });
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: `Opet beleška pa lozinka, po osam bajtova. Ovog puta svaka je u ${code("Rc")}.` },
        { stack: [run(rc("note", "a", ON))], heap: [a(1, 0)], count: [1, 0], hl: ['let note = Rc::new(*b"sastanak");'], say: `U istom bloku su dva brojača i slova. Jak vlasnik je jedan.` },
        { stack: [run(rc("note", "a"), old(ON))], heap: [a(1, 1)], count: [1, 0], hl: ["let old = Rc::downgrade(&note);"], say: `${code("old")} je slab pokazivač. Belešku ne poseduje, ali je <b>upisan</b> u bloku, za razliku od sirove adrese, za koju niko ne zna.` },
        { stack: [run(gone, old())], heap: [{ ...empty, ...ON }], count: [1, 0], hl: ["drop(note);"], say: `Jakih više nema, i beleška je nestala. Oslobođeno je i dalje 0: blok ostaje zauzet, jer je u njemu brojač koji ${code("old")} još može da pročita.` },
        { stack: [run(gone, old(), rc("pass", "b", ON))], heap: [empty, b()], count: [2, 0], hl: ["let pass = Rc::new(eight(text));"], say: `Lozinka traži isto toliko mesta, a staro nije slobodno. Dobija <b>drugi</b> blok.` },
        { stack: [run(gone, old(ON), rc("pass", "b"), v("alive", "false", FOUND))], heap: [empty, b()], count: [2, 0], hl: ["let alive = old.upgrade().is_some();"], say: `${code("upgrade")} pogleda brojač jakih. Nula je, pa vraća ${code("None")}. To je odgovor koji sirova adresa ne može da dâ.` },
        { stack: [run(gone, old(ON), rc("pass", "b", ON), v("alive", "false"), v("same", "false", FOUND))], heap: [empty, b()], count: [2, 0], hl: ["let same = old.as_ptr() == Rc::as_ptr(&pass);"], say: `Adrese su različite, i moraju da budu, jer su oba bloka zauzeta.` },
        { stack: [], heap: [a(0, 0, FREED), b(FREED)], count: [2, 2], answer: "postoji: false, isto mesto: false", hl: ['format!("postoji: {alive}, isto mesto: {same}")'], say: `Nestaje ${code("old")}, i tek tada se vraća blok beleške. Vraćen je i blok lozinke, pa je sve oslobođeno.` },
      ];
    },
  };

  LC.start({
    title: "Use after free", group: "Heap", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "Šta se vidi kroz staru adresu kad je mesto već dato nekom drugom, zašto Rust to odbija, i kako Weak odgovara na pitanje da li vrednost još postoji.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "lozinka, do 8 slova", size: 10 }],
      presets: [{ label: "Kraća od beleške", values: { text: "tajna" } }, { label: "Duga koliko i beleška", values: { text: "mesecina" } }, { label: "Dva slova", values: { text: "ok" } }],
      parse({ text }) {
        const t = text.trim();
        if (!/^[a-z]{1,8}$/.test(t)) throw new Error("Od 1 do 8 malih slova, bez kvačica i razmaka.");
        return { text: t };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => "abcdefghijklmnoprstuvz"[Math.floor(rnd() * 22)]).join("") }),
      valid: ({ text: t }, answer, { id }) => answer === { mesto: "isto mesto: true", citanje: `${t}${OLD.slice(t.length)}, lozinka na 0`, upis: `*${t.slice(1)}, ista: false`, greska: "ne prevodi se: E0505", popunjeno: "########, lozinka na 8", weak: "postoji: false, isto mesto: false" }[id],
    },
    scenes: [samePlace, staleRead, staleWrite, refused, filled, weak],
    compare: {
      tab: "Pravila", verdictTitle: "Adresa ne zna čije je mesto, pa to mora da zna neko drugi",
      verdict: () => `<p>Pitanje je uvek isto: vlasnik je otišao, a neko i dalje ima put do njegovog mesta. Šta se tada desi, zavisi od toga <b>šta</b> se čuva:</p>
        <table><thead><tr><th>čuva se</th><th>kad vlasnik ode</th><th>ko to proverava</th></tr></thead><tbody>
        <tr><td>${code("&T")}</td><td>ne može da ode: E0505</td><td>prevodilac</td></tr>
        <tr><td>${code("Rc<T>")}</td><td>vrednost ostaje, jer ima još vlasnika</td><td>brojač</td></tr>
        <tr><td>${code("Weak<T>")}</td><td>${code("upgrade")} vraća ${code("None")}</td><td>brojač</td></tr>
        <tr><td>indeks i broj stanara</td><td>čitanje vraća ${code("None")}</td><td>poređenje broja</td></tr>
        <tr><td>samo indeks</td><td>čita se tuđe, bez upozorenja</td><td>niko</td></tr>
        <tr><td>${code("*const T")}</td><td>čitanje je nedefinisano ponašanje</td><td>niko</td></tr></tbody></table>
        <p>Kreni od prvog reda, i silazi samo kad postoji razlog. Poslednja dva traže da neko rukom pazi na redosled.</p>`,
      article: [
        ["Gde bezbedan Rust prestaje da štiti", `<ul><li><b>Sirovi pokazivač i unsafe.</b> Napravi se od pogleda, i od tada ga ne prati niko: ${link("raw_pointers/index.html#posle_kraja", "Raw pointers")}.</li>
          <li><b>Granica sa jezikom C.</b> Funkcija zapamti adresu koju je dobila, a tekst u međuvremenu nestane: ${link("c_strings/index.html", "CString and foreign code")}.</li>
          <li><b>Indeksi.</b> Nedefinisanog ponašanja nema, ali zabuna oko vlasnika ostaje ista.</li></ul>`],
        ["Isti kvar bez ijednog drop-a", `<p>Mesto može da se vrati i kad vlasnik ostane. ${code("Vec")} pri rastu preseli članove i vrati stari blok, pa svaka adresa u njega zastari. Uz pogled je to E0502: ${link("vec_growth/index.html#greska", "Vec growth and reallocation")}.</p>`],
        ["Zašto greška preživi probe", `<p>U malom programu između vraćanja i čitanja obično nema drugih zahteva, pa staro još stoji. Pod opterećenjem, i sa više niti, mesto brzo dobije neko drugi. Uz to, kako pokazuje prvi program, optimizacija ume da promeni i sam ishod. „Radi kod mene“ ovde ne znači ništa.</p>`],
        ["Šta je izostavljeno", `<p>Pogled na promenljivu sa stack-a čiji je okvir nestao: ${link("dangling_references/index.html", "Dangling references")}. Zašto alokator deli i spaja delove: ${link("allocator/index.html", "What the allocator does")}. Pravi primer sa oslobođenim blokom namerno ne postoji, jer se njegov ishod ne bi mogao ni objasniti ni ponoviti.</p>`],
        ["Povezane stranice", `<ul><li>${link("borrowing/index.html", "<b>Shared and exclusive borrows</b>")}: pravila koja ovo sprečavaju.</li>
          <li>${link("borrow_end/index.html", "<b>Where a borrow ends</b>")}: do kog reda pogled drži vlasnika.</li>
          <li>${link("memory_leaks/index.html", "<b>Memory leaks</b>")}: suprotan slučaj, mesto koje niko ne vrati.</li>
          <li><a href="../../rust_patterns/safe_unsafe/index.html"><b>Safe wrapper around unsafe</b></a>: gde stoji dokaz da vlasnik još postoji.</li>
          <li><a href="../../rust_patterns/weak_back_refs/index.html"><b>Weak back references</b></a>: ${code("Weak")} u strukturi podataka.</li>
          <li><a href="../../rust_patterns/arena_indices/index.html"><b>Arena indices</b></a>: brojevi mesta umesto adresa.</li><li><a href="../aliasing_rules/index.html"><b>Aliasing rules</b></a>: drugi čest oblik nedefinisanog ponašanja, kad vrednost postoji, a obećanje iz tipa nije tačno.</li></ul>`],
        ["Dokumentacija", `<p>${doc("reference/behavior-considered-undefined.html#dangling-pointers", "Dangling pointers")}, ${doc("std/ptr/index.html#provenance", "std::ptr, Provenance")}, ${doc("std/rc/struct.Weak.html", "Weak")}, ${doc("error_codes/E0505.html", "E0505")} i ${doc("error_codes/E0716.html", "E0716")}.</p>`],
      ],
    },
  });
})();
