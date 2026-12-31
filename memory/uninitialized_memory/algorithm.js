// Uninitialized memory: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const I32 = "pub fn run(n: i32) -> i32 {", USIZE = "pub fn run(n: usize) -> usize {";
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const at = (stack, hl, say, o = {}) => ({ stack, heap: [], count: [0, 0], hl: [hl].flat(), say, ...o });
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  /** Mesto u koje još ništa nije upisano: isprekidana kutija. */
  const empty = (name, o = {}) => v(name, "", { moved: "nije upisano", ...o });

  // ---------- 1. E0381 ----------
  const ERR = "E0381: total možda nije upisan";
  const unset = {
    id: "greska", tab: "1. E0381", name: "Grana koja ne upiše", file: "maybe_unset", fails: "E0381", title: "Mesto postoji, a vrednosti možda nema", ...pic(230),
    lead: "Promenljiva dobije mesto na stack-u i bez vrednosti. Na jednom od dva puta kroz program niko je ne upiše, a poslednji red je čita.",
    pro: "Čitanje pre upisa ne može da promakne ni u jednoj grani", con: "Odbijen je i poziv u kome bi se upis desio",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0381]: used binding \`total\` is possibly-uninitialized</code>, a uz ${code("if")} piše <code>if this \`if\` condition is \`false\`, \`total\` is not initialized</code>. Prati se svaki put kroz funkciju. Dovoljan je jedan bez upisa, pa broj sa kojim se funkcija zove ne menja ništa: i za ${code("n = 8")} je program odbijen.</p>`],
      ["Šta na tom mestu stvarno piše", `<p>${code("let total: i32;")} ne upisuje nulu. Rust to ne radi umesto tebe, jer bi u većini slučajeva bio uzaludan posao: prava vrednost stiže odmah zatim. Bajtovi su oni koje je ostavio neko pre, na primer prethodni poziv; zašto, objašnjava <a href="../stack_frames/index.html#dva-poziva">Function calls and stack frames</a>.</p>`],
      ["Kako se popravlja", `<ul><li>Dodaj ${code("else")} koji upiše. Tada ${code("let total;")} sme da ostane iznad, bez ${code("mut")}, jer svaki put upiše tačno jednom.</li>
        <li>Kraće: <code>let total = if n &gt; 5 { n * 10 } else { 0 };</code>.</li>
        <li>Ako „nema vrednosti“ ima smisla i kasnije: ${code("Option<i32>")}.</li></ul>`],
      ["Kada ovo pravilo nije dovoljno", `<p>Prevodilac prati promenljive, a ne pojedina mesta u nizu. Program koji puni niz redom, od mesta 0, ne može da mu kaže „prva dva su upisana, treće još nije“. Za to postoji ${code("MaybeUninit")}, i ostatak stranice je o njemu.</p>`],
    ],
    frames({ n }) {
      const set = n > 5, total = (o) => (set ? v("total", 10 * n, o) : empty("total", o));
      return [
        at([run()], I32, `Prazan okvir. Funkcija je pozvana sa ${code(n)}.`),
        at([run(empty("total", ON))], "let total: i32;", `Mesto od četiri bajta je dodeljeno. U njemu su nečiji stari bajtovi, i dok se ne upiše broj, ne znače ništa.`),
        at([run(total(set ? ON : BAD))], ["if n > 5 {", ...(set ? ["total = n * 10;"] : [])], set ? `Uslov važi, pa je ovog puta upisano ${code(10 * n)}. Za manje ${code("n")} bi mesto ostalo prazno, a prevodilac gleda oba puta.` : `Uslov ne važi: ${code(n)} nije veće od 5. Red sa upisom je preskočen, i mesto je ostalo kakvo je bilo.`),
        at([run(total(BAD))], "total + 1", `Ovde prevodilac staje. Traži da vrednost postoji na <b>svakom</b> putu do ovog reda, a na putu bez upisa je nema.`, { error: ERR }),
        at([run(total(), v("rezultat", set ? 10 * n + 1 : "nema šta da se sabere", BAD))], "total + 1", set ? `Za ${code(n)} bi rezultat bio ${code(10 * n + 1)}, ali to važi samo za ovaj broj. Sledeći program proverava isto to dok radi.` : `Sabrati se može samo broj, a ovde ga nema. Nije u pitanju „neki slučajan broj“: sledeći program pokazuje zašto ni to ne sme da se pretpostavi.`, { error: ERR, answer: "ne prevodi se: E0381" }),
      ];
    },
  };

  // ---------- 2. jedno mesto ----------
  const H = 230, NAME = "slot: 4 bajta";
  const slotBytes = (n, o) => [{ name: NAME, fields: n == null ? [{ pad: 4 }] : [{ t: String(n), size: 4, ...o }] }];
  const slot = {
    id: "jedno-mesto", tab: "2. MaybeUninit", name: "MaybeUninit i dokaz", file: "one_slot", title: "Isti program, a dokaz nosi onaj ko piše", height: H + 34 + 52,
    lead: "<code>MaybeUninit&lt;i32&gt;</code> je mesto za broj, bez tvrdnje da broja ima. Kad je upisan, to mora da kaže neko drugi: ovde promenljiva <code>written</code>.",
    pro: "Mesto može da čeka vrednost, i ne zauzima ni bajt više", con: "Pogrešna tvrdnja se prevede, i pokvari program bez poruke",
    article: [
      ["Šta je MaybeUninit", `<p>Tip iste veličine i poravnanja kao ${code("T")}. Napraviti ga prazan i upisati u njega je bezbedno. Tek ${code("assume_init()")}, „uzmi da je upisano“, traži ${code("unsafe")}, jer od tog reda vrednost ima običan tip i sve ostalo joj veruje.</p>`],
      ["Zašto to nije samo „slučajan broj“", `<p>Prevodilac računa da ${code("i32")} uvek ima vrednost, i po tome uređuje program. Uzmi ovu funkciju, u kojoj je provera izostavljena:</p>
        <pre><code>let mut slot = MaybeUninit::&lt;i32&gt;::uninit();
if n &gt; 5 {
    slot.write(n * 10);
}
unsafe { slot.assume_init() }  // pogrešno za n ≤ 5</code></pre>
        <p>${code("rustc")} 1.91 sa ${code("-O")} od nje napravi iste instrukcije kao od funkcije koja samo vrati ${code("n * 10")}. Uslov ${code("n > 5")} je <b>nestao</b>: pošto se tvrdi da je upisano, prevodilac zaključi da uslov uvek važi. To je nedefinisano ponašanje na delu. Instrukcije su samo pročitane, a program nije pokretan, jer njegov ispis ne bi dokazao ništa. Drugo izdanje sme da uradi nešto drugo.</p>`],
      ["Zašto ne pomaže ni to što svaki broj sme da bude i32", `<p>Dokumentacija kaže da neupisana memorija nema stalnu vrednost: dva čitanja istog bajta smeju da daju različito. Zato je i neupisan ${code("i32")} greška, iako bi svaki <i>stalan</i> raspored bitova bio ispravan broj. Kod ${code("bool")} je i stalan bajt opasan, jer su dozvoljeni samo 0 i 1.</p>`],
      ["Šta su written i slot zajedno", `<p>Ručno napravljen ${code("Option<i32>")}. On u istoj vrednosti čuva i broj i oznaku da li ga ima, a ${code("match")} ne da da se broj uzme bez pitanja. Za jedan broj je zato uvek bolji ${code("Option")}. Ovaj program postoji samo da pokaže šta ${code("Option")} radi umesto tebe.</p>`],
    ],
    frames({ n }) {
      const set = n > 5, w = 10 * n, s = (o) => (set ? v("slot", w, o) : empty("slot", o)), wr = (o) => v("written", String(set), o), total = set ? w : 0, now = slotBytes(set ? w : null);
      const f = [
        at([run()], I32, `Prazan okvir. Ispod slike se prate bajtovi mesta ${code("slot")}.`, { bytes: [] }),
        at([run(empty("slot", ON))], "let mut slot = MaybeUninit::<i32>::uninit();", `Četiri bajta, i nijedan nije upisan. Razlika od prvog programa je u tipu: piše da vrednosti možda nema, pa prevodilac to više ne prati.`, { bytes: slotBytes(null) }),
        at([run(empty("slot"), wr(ON))], "let written = n > 5;", `Neko mora da pamti da li je upisano. ${code("MaybeUninit")} to ne ume, jer nema gde: sva četiri bajta pripadaju broju.`, { bytes: slotBytes(null) }),
      ];
      if (set) f.push(at([run(s(ON), wr())], "slot.write(n * 10);", `${code("write")} upisuje ${code(w)}. Bezbedno je: pisati u prazno mesto sme svako.`, { bytes: slotBytes(w, ON) }));
      f.push(
        at([run(s(), wr(), v("total", total, ON))], set ? "unsafe { slot.assume_init() }" : "let total = if written {", set ? `Dokaz je tu: ${code("written")} je ${code("true")}, a to se desi samo zajedno sa upisom. Zato je tvrdnja u ${code("// SAFETY:")} tačna, i ${code(w)} postaje običan ${code("i32")}.` : `${code("written")} je ${code("false")}, pa se ${code("slot")} ne čita, nego se uzme 0. Prazno mesto sme da postoji koliko god hoće, dok se iz njega ne uzima vrednost.`, { bytes: now }),
        at([], "total + 1", `Rezultat je ${code(total + 1)}. ${set ? `Da je ${code("n")} bilo 3, ${code("slot")} se ne bi ni čitao.` : `Mesto ${code("slot")} je nestalo a da u njega nikad ništa nije upisano, i to je u redu.`}`, { bytes: [], answer: String(total + 1) }),
      );
      return f;
    },
    draw: (f) => [...LC.memory(f, H), ...LC.byteRows(f.bytes, H)],
  };

  // ---------- niz sa tri mesta, za scene 3 i 5 ----------
  const text = (i) => "ab".repeat(i + 1), lenOf = (n) => Math.min(n, 3), sum = (len) => len * (len + 1);
  const letters = (i, o = {}) => ({ id: `h${i}`, title: `slova, mesto ${i}`, text: `„${text(i)}“`, ...o });

  // ---------- 3. niz redom ----------
  const full = (i, o) => v(`slots[${i}]`, `ptr, len ${2 * i + 2}, cap ${2 * i + 2}`, { to: `h${i}`, ...o });
  const row = (k, lit, o = ON) => [0, 1, 2].map((i) => (i < k ? full(i, i === lit ? o : {}) : empty(`slots[${i}]`, lit === "all" ? o : {})));
  const FILL = 'slot.write("ab".repeat(i + 1));', ARRAY = "let mut slots = [const { MaybeUninit::<String>::uninit() }; 3];";
  const fill = {
    id: "niz", tab: "3. Niz redom", name: "Niz koji se puni redom", file: "fill_array", title: "Granica između upisanog i praznog je jedan broj", ...pic(270),
    lead: "Niz ima tri mesta za tekst, a tekstova stiže <code>n</code>. Prvih <code>len</code> mesta je upisano, ostala nisu, i ceo program se drži te jedne rečenice.",
    pro: "Mesta su na stack-u, i niko ih ne upisuje dvaput", con: "Broj upisanih, čitanje i oslobađanje moraju ručno da se slažu",
    article: [
      ["Zašto ne [String; 3]", `<p>Taj tip kaže da na svakom od tri mesta postoji ispravan ${code("String")}, od prvog trenutka. Mogla bi tri prazna teksta, ali kod tipa koji nema praznu vrednost nema šta da se upiše dok prava ne stigne.</p>`],
      ["Zašto const { } u uglastim zagradama", `<p><code>[x; 3]</code> kopira ${code("x")} tri puta, a ${code("MaybeUninit<String>")} nije ${code("Copy")}, jer nije ni ${code("String")}. Bez ${code("const")} je to E0277, sa savetom <code>create an inline \`const\` block</code>. Uz ${code("const { .. }")} se izraz izračuna pri prevođenju za svako mesto posebno.</p>`],
      ["Ko oslobađa", `<p>Niko sam od sebe. Kad ${code("slots")} nestane, ${code("drop")} se ne zove ni za jedno mesto, jer niz ne zna koja su upisana. Bez poslednje petlje bi tekstovi ostali na heap-u. Petlja preko <b>svih</b> mesta bi bila gora: oslobodila bi adresu koju niko nije upisao, a to je nedefinisano ponašanje. Da se pusti baš upisano, ni manje ni više, proverava test ${code("who_drops")}.</p>`],
      ["Šta ako usred punjenja nastane panika", `<p>Poslednja petlja se tada ne izvrši, i već upisani tekstovi cure. To nije opasno, samo je zauzeto. Ko hoće i to da pokrije, broj upisanih drži u strukturi čiji ${code("drop")} pusti baš toliko mesta. Tako radi ${code("std::array::from_fn")} iznutra: test ${code("from_fn_cleans_up_after_a_panic")} proverava da su prva dva puštena kad treći ne uspe.</p>`],
      ["Gde se ovo zaista sreće", `<p>U strukturama sa stalnim brojem mesta. Čvor u ${code("BTreeMap")} ima jedanaest mesta za ključeve i broj zauzetih; vidi <a href="../btree_map_layout/index.html">BTreeMap in memory</a>. ${code("Vec")} ima isti odnos između ${code("len")} i ${code("cap")}, samo na heap-u.</p>`],
    ],
    frames({ n }) {
      const len = lenOf(n), L = v("len", len), T = (x, o) => v("total", x, o), heap = (k) => Array.from({ length: k }, (_, i) => letters(i)), all = heap(len);
      const f = [at([run()], USIZE, `Prazan okvir. Stiže ${code(n)}, a mesta će biti tri.`),
        at([run(v("len", len, ON))], "let len = n.min(3);", `Broj mesta koja će biti upisana. Svaki ${code("unsafe")} u nastavku se poziva na njega.`),
        at([run(L, ...row(0, "all"))], ARRAY, `Tri puta po 24 bajta na stack-u, i nijedan nije upisan. Heap je prazan, jer teksta još nema.`)];
      for (let i = 0; i < len; i++) f.push(at([run(L, ...row(i + 1, i))], FILL, i === 2 ? `Mesto 2, i niz je pun. Uslov ${code("len ≤ 3")} čuva da se nikad ne piše dalje.` : i ? `Mesto ${i}. Redosled je bitan: upisana mesta su uvek sva na početku, pa ih opisuje jedan broj.` : `Prvo mesto dobija tekst. ${code("write")} ne pita šta je tu bilo ranije.`, { heap: heap(i + 1), count: [i + 1, 0] }));
      f.push(at([run(L, ...row(len, -1), T(sum(len), ON))], "total += unsafe { slot.assume_init_ref() }.len();", `Čita se samo ${code("slots[..len]")}, i ukupna dužina je ${code(sum(len))}. ${len < 3 ? `Mesta iza njih se ne diraju: na njima ne stoji prazan tekst, nego ništa.` : `Ovog puta su upisana sva tri.`}`, { heap: all, count: [len, 0] }));
      f.push(at([run(L, ...[0, 1, 2].map((i) => (i < len ? v(`slots[${i}]`, "", { moved: "pušteno" }) : empty(`slots[${i}]`))), T(sum(len)))], "unsafe { slot.assume_init_drop() };", `Tekstove niko ne bi pustio sam. ${code("assume_init_drop")} to uradi za svako upisano mesto. Posle ovog reda se na njih gleda kao na prazna.`, { heap: all.map((b) => ({ ...b, ...FREED })), count: [len, len] }));
      f.push(at([], USIZE, `Rezultat je ${code(sum(len))}, a traženo i oslobođeno se slažu, ${code(len)} i ${code(len)}. Na sve to je pazio onaj ko je program pisao.`, { heap: all.map((b) => ({ ...b, ...FREED })), count: [len, len], answer: String(sum(len)) }));
      return f;
    },
  };

  // ---------- 4. dvaput ----------
  const twice = {
    id: "dvaput", tab: "4. Upis preko upisa", name: "Upis preko upisa", file: "written_twice", title: "write ne zna da je mesto već puno", ...pic(210),
    lead: "Isto mesto je upisano dva puta. Dodela običnoj promenljivoj bi stari tekst oslobodila, a <code>write</code> ga samo prepiše, i do njega više niko ne može da stigne.",
    pro: "Prvi upis je ispravan, jer nema čega da se oslobodi", con: "Svaki sledeći upis izgubi ono što je tu bilo",
    article: [
      ["Zašto write ne oslobađa", `<p>Zato što ne sme. Da bi pustio staru vrednost, morao bi da je pročita, a mesto je možda prazno. Dokumentacija to kaže izričito: prepisuje prethodnu vrednost bez ${code("drop")}-a, i tako može da nastane curenje.</p>`],
      ["Obična dodela radi obrnuto", `<p>${code("text = novo;")} prvo pusti staru vrednost, pa upiše novu. Zato kroz sirov pokazivač ka praznom mestu ne sme da stoji ${code("*p = novo;")}, nego ${code("p.write(novo)")}. Dodela bi pokušala da oslobodi nešto što nikad nije postojalo.</p>`],
      ["Da li je ovo opasno", `<p>Nije nedefinisano ponašanje, samo zauzeto mesto. Isto je kao sa <a href="../raw_pointers/index.html#curenje">adresom koju niko ne vrati</a>. Test ${code("nothing_is_dropped_on_its_own")} broji vlasnike i potvrđuje da prvi upisan ostane zauvek.</p>`],
      ["Kako se piše preko punog", `<p>Prvo pusti staro, pa upiši novo: ${code("unsafe { slot.assume_init_drop() };")}, zatim ${code("slot.write(novo);")}. Kad mesto može da bude i puno i prazno, to opet zahteva oznaku, i opet je ${code("Option")} jednostavniji: ${code("slot = Some(novo)")} uradi oba posla.</p>`],
    ],
    frames({ n }) {
      const V = (name, id, o) => v(name, `ptr, len ${n}, cap ${n}`, { to: id, ...o }), a = (o) => ({ id: "a", title: "prvi tekst", text: `„${"a".repeat(n)}“`, ...o }), b = (o) => ({ id: "b", title: "drugi tekst", text: `„${"b".repeat(n)}“`, ...o });
      return [
        at([run()], USIZE, "Prazan okvir."),
        at([run(empty("slot", ON))], "let mut slot = MaybeUninit::<String>::uninit();", `Mesto za jedan ${code("String")}: 24 neupisana bajta.`),
        at([run(V("slot", "a", ON))], 'slot.write("a".repeat(n));', `Prvi upis. Vlasnik teksta je ono što stoji u ${code("slot")}.`, { heap: [a()], count: [1, 0] }),
        at([run(V("slot", "b", ON))], 'slot.write("b".repeat(n));', `Drugi upis je prepisao adresu prvog teksta. Prvi blok je i dalje zauzet, a do njega više ne vodi nijedna strelica.`, { heap: [a(BAD), b()], count: [2, 0] }),
        at([run(v("slot", "", { moved: true }), V("text", "b", ON))], "let text = unsafe { slot.assume_init() };", `Tvrdnja je tačna: na mestu <b>jeste</b> ispravan tekst. ${code("SAFETY")} ne govori ništa o onome što je izgubljeno. Od sada je ${code("text")} običan vlasnik, koji će svoje osloboditi sam.`, { heap: [a(BAD), b()], count: [2, 0] }),
        at([], "text.len()", `Rezultat je ${code(n)}. Traženo je 2, a oslobođeno 1: prvi tekst je ostao.`, { heap: [a(BAD), b(FREED)], count: [2, 1, "izgubljeno 1"], answer: String(n) }),
      ];
    },
  };

  // ---------- 5. Option ----------
  const some = (i, o) => v(`slots[${i}]`, `ptr, len ${2 * i + 2}, cap ${2 * i + 2}`, { to: `h${i}`, ...o });
  const rowOpt = (k, lit) => [0, 1, 2].map((i) => (i < k ? some(i, i === lit ? ON : {}) : v(`slots[${i}]`, "None", lit === "all" ? ON : {})));
  const option = {
    id: "option", tab: "5. Bez unsafe", name: "Niz od Option", file: "with_option", title: "Isti niz, i ne zauzima ništa više", ...pic(270),
    lead: "Isti zadatak kao u trećem programu, a <code>unsafe</code> nema nijedan. Svako mesto od početka ima ispravnu vrednost: <code>None</code>.",
    pro: "Čitanje i oslobađanje znaju šta je upisano, bez brojača", con: "None mora da se upiše na svako mesto, i kod brojeva oznaka zauzima prostor",
    article: [
      ["Zašto oznaka ovde ne košta ništa", `<p>${code("Option<String>")} ima 24 bajta, isto kao ${code("String")}: za ${code("None")} se koristi vrednost koja se u ispravnom tekstu ne može pojaviti. Zato oba niza imaju 72 bajta (test ${code("sizes")}). Više o tome: <a href="../enum_size/index.html">Option and enum size</a>.</p>`],
      ["Kada košta", `<p>${code("i32")} nema slobodnu vrednost, pa je ${code("Option<i32>")} 8 bajtova prema 4. Niz od tri je tada 24 bajta umesto 12. Uz jedan brojač ${code("len")} oznaka po mestu nije potrebna, i tu ${code("MaybeUninit")} zaista štedi prostor.</p>`],
      ["Kad su poznata sva mesta", `<p>${code("std::array::from_fn(|i| ..)")} pozove zatvorenje za svako mesto redom i vrati gotov ${code("[T; N]")}. Nema ni ${code("None")} ni ${code("unsafe")}, a posle nema ni provera. To je prvi izbor za niz koji se puni ceo.</p>`],
      ["Kad se broj mesta ne zna", `<p>${code("Vec::with_capacity(n)")} i ${code("push")}. ${code("Vec")} sam pamti dokle je upisano, a cena je jedan blok na heap-u. Slobodan deo njegovog kapaciteta je isto neupisana memorija; kako se vidi spolja, pokazuje <a href="../virtual_memory/index.html">Virtual memory and pages</a>.</p>`],
    ],
    frames({ n }) {
      const len = lenOf(n), L = v("len", len), heap = (k) => Array.from({ length: k }, (_, i) => letters(i)), all = heap(len);
      const f = [at([run()], USIZE, `Isti posao: do tri teksta, a stiže ${code(n)}.`),
        at([run(v("len", len, ON))], "let len = n.min(3);", `Broj je ovde potreban samo da se zna koliko puta se puni.`),
        at([run(L, ...rowOpt(0, "all"))], "let mut slots = [const { None::<String> }; 3];", `Mesta su iste veličine kao u trećem programu, ali su sva upisana: u svakom piše ${code("None")}. „Prazno“ je sada vrednost, a ne odsustvo vrednosti.`)];
      for (let i = 0; i < len; i++) f.push(at([run(L, ...rowOpt(i + 1, i))], '*slot = Some("ab".repeat(i + 1));', i === 2 ? `Treće mesto. ${code("None")} više nema ni na jednom.` : i ? `Mesto ${i}, na isti način.` : `Obična dodela. Ona sme da pogleda šta je tu bilo: ${code("None")}, pa nema šta da oslobodi. Da je bio tekst, pustila bi ga.`, { heap: heap(i + 1), count: [i + 1, 0] }));
      f.push(at([run(L, ...rowOpt(len, -1), v("zbir", sum(len), ON))], "slots.iter().flatten().map(|s| s.len()).sum()", `Prolazi se kroz sva tri mesta, a ${code("flatten")} preskače ${code("None")}. Prevodilac ne dozvoljava da se tekst uzme bez te provere. Zbir je ${code(sum(len))}.`, { heap: all, count: [len, 0] }));
      f.push(at([], USIZE, `Na kraju niz pusti baš one tekstove kojih ima, bez dodatne petlje. Isti rezultat, ${code(sum(len))}, i nijedna tvrdnja koju neko mora da čuva.`, { heap: all.map((b) => ({ ...b, ...FREED })), count: [len, len], answer: String(sum(len)) }));
      return f;
    },
  };

  LC.start({
    title: "Uninitialized memory", group: "Stack", home: "memory/index.html", strict: true,
    summary: "Mesto koje postoji pre vrednosti: zašto čitanje pre upisa nije „slučajan broj“, kako se niz puni redom uz MaybeUninit, i kada je Option dovoljan.",
    main: { param: "n", number: true, arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "broj n", size: 4 }],
      presets: [{ label: "Tri: grana bez upisa", values: { n: "3" } }, { label: "Osam: grana sa upisom", values: { n: "8" } }, { label: "Jedan: dva prazna mesta", values: { n: "1" } }],
      parse({ n }) {
        if (!/^\s*[1-9]\s*$/.test(n)) throw new Error("Broj od 1 do 9.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 9) }),
      valid({ n }, answer, { id }) {
        const lens = String([0, 2, 6, 12][Math.min(n, 3)]);
        return answer === { greska: "ne prevodi se: E0381", "jedno-mesto": n > 5 ? `${n}1` : "1", niz: lens, dvaput: String(n), option: lens }[id];
      },
    },
    scenes: [unset, slot, fill, twice, option],
    compare: {
      tab: "Pravila", verdictTitle: "Prazno mesto sme da postoji, ali ne i da se čita",
      verdict: () => `<table><thead><tr><th></th><th>dokaz da je upisano čuva</th><th>ko oslobađa</th><th>dodatni bajtovi</th></tr></thead><tbody>
        <tr><td>${code("let x;")}</td><td>prevodilac</td><td>prevodilac</td><td>0</td></tr>
        <tr><td>${code("Option<T>")}</td><td>oznaka u samoj vrednosti</td><td>${code("Option")}, samo ako vrednosti ima</td><td>0 za ${code("String")} i ${code("Box")}, 4 za ${code("i32")}</td></tr>
        <tr><td>${code("array::from_fn")}</td><td>niz postoji tek kad je ceo pun</td><td>niz</td><td>0</td></tr>
        <tr><td>${code("Vec<T>")}</td><td>${code("len")}</td><td>${code("Vec")}, prvih ${code("len")}</td><td>vlasnik od 24 bajta i blok na heap-u</td></tr>
        <tr><td>${code("MaybeUninit<T>")}</td><td><b>ti</b></td><td><b>ti</b></td><td>0</td></tr></tbody></table>
        <p>Idi odozgo nadole i stani na prvom koji odgovara. ${code("MaybeUninit")} je za strukturu sa stalnim brojem mesta koju praviš od nule, i za granicu sa jezikom C, gde tuđa funkcija upisuje u mesto koje joj pripremiš. Brzina nije merena.</p>`,
      article: [
        ["Šta traži unsafe", `<table><thead><tr><th>radnja</th><th>${code("unsafe")}</th><th>šta mora da važi</th></tr></thead><tbody>
          <tr><td>${code("uninit()")}</td><td>ne</td><td></td></tr>
          <tr><td>${code("write(x)")}</td><td>ne</td><td>staru vrednost ne oslobađa</td></tr>
          <tr><td>${code("assume_init()")}</td><td>da</td><td>upisano je; vrednost prelazi novom vlasniku</td></tr>
          <tr><td>${code("assume_init_ref()")}</td><td>da</td><td>upisano je; vrednost ostaje gde jeste</td></tr>
          <tr><td>${code("assume_init_drop()")}</td><td>da</td><td>upisano je, i posle toga se više ne čita</td></tr></tbody></table>
          <p>Poziv ${code("assume_init()")} bez ${code("unsafe")} je E0133.</p>`],
        ["Česte greške", `<ul><li><b>Jedan preko.</b> Petlja do ${code("3")} umesto do ${code("len")} čita mesto koje niko nije upisao.</li>
          <li><b>Rupa u sredini.</b> Kad se punjenje preskoči za jedno mesto, broj upisanih više ne opisuje koja su.</li>
          <li><b>Dvaput pušteno.</b> ${code("assume_init_read()")} prepiše vrednost, a mesto ostavi kakvo je bilo. Ako se posle pusti i jedno i drugo, isti blok je oslobođen dva puta.</li></ul>`],
        ["Nule nisu rešenje", `<p>${code("MaybeUninit::zeroed()")} popuni mesto nulama. Za brojeve je to ispravna vrednost, ali za ${code("&T")} ili ${code("Box<T>")} nije, jer adresa nula tu nije dozvoljena. Dokumentacija baš taj primer navodi kao nedefinisano ponašanje.</p>`],
        ["Šta nije provereno", `<p>Miri, alat koji prati svako čitanje neupisanog mesta, ovde nije puštan. Da je svaki ${code("unsafe")} na ovoj stranici ispravan, tvrdi obrazloženje uz njega, a testovi proveravaju samo rezultate i broj oslobađanja.</p>`],
        ["Povezane stranice", `<ul><li><a href="../stack_frames/index.html"><b>Function calls and stack frames</b></a>: odakle stari bajtovi u novom okviru.</li>
          <li><a href="../raw_pointers/index.html"><b>Raw pointers</b></a>: druga vrsta tvrdnje koju prevodilac ne proverava.</li>
          <li><a href="../enum_size/index.html"><b>Option and enum size</b></a>: kada ${code("None")} ne zauzima ništa.</li>
          <li><a href="../btree_map_layout/index.html"><b>BTreeMap in memory</b></a>: čvor čija su mesta upisana samo do ${code("len")}.</li>
          <li><a href="../../rust_patterns/safe_unsafe/index.html"><b>Safe wrapper around unsafe</b></a>: kako da ${code("len")} i mesta drži jedna struktura, pa da se spolja ne mogu razići.</li><li><a href="../union_transmute/index.html"><b>Unions and transmute</b></a>: unija, od koje je napravljen i <code>MaybeUninit</code>.</li><li><a href="../zeroed_allocation/index.html"><b>Zeroed allocation</b></a>: druga mogućnost za prazan blok: da stigne pun nula.</li></ul>`],
        ["Dokumentacija", `<p>${doc("std/mem/union.MaybeUninit.html", "MaybeUninit")}, ${doc("std/array/fn.from_fn.html", "array::from_fn")}, ${doc("nomicon/uninitialized.html", "Working With Uninitialized Memory")}, ${doc("reference/behavior-considered-undefined.html", "Behavior considered undefined")} i ${doc("error_codes/E0381.html", "E0381")}.</p>`],
      ],
    },
  });
})();
