// Vec of Strings: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const str = (name, t, cap, to, o) => v(name, `ptr, len ${t.length}, cap ${cap}`, { to, ...o });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const listed = (a) => a.map((w) => `„${w}“`).join(", ");
  const letters = (a, i, o = {}) => ({ id: `s${i}`, title: `slova reči „${a[i]}“`, cells: [...a[i]], ...o });
  /** Niz String-ova na heap-u: `who` su redni brojevi reči koje još poseduje. */
  const buffer = (text, who, n, o = {}) => ({ id: "v", title: `niz v, mesto za ${n} String-a`, text, to: who.map((i) => `s${i}`), ...o });
  const vec = (n, o = {}) => v("v", `ptr, len ${n}, cap ${n}`, { to: "v", ...o });
  const START = "pub fn run(words: &[&str]) -> ", COLLECT = "words.iter().map(|w| w.to_string()).collect();";
  const H = 290, draw = (f) => LC.memory(f, H);
  const start = (t) => ({ stack: [run()], heap: [], count: [0, 0], hl: [START], say: t });
  const all = (a) => a.map((_, i) => i);
  const whole = (a, o = {}) => [buffer(listed(a), all(a), a.length, o.buffer), ...a.map((_, i) => letters(a, i, o.letters))];
  const building = {
    id: "pravljenje", tab: "1. Pravljenje", name: "Pravljenje niza", file: "building", number: true, title: "Na stack-u jedan niz, na heap-u i niz i slova", height: H,
    lead: "<code>Vec&lt;String&gt;</code> ima dva nivoa: mesto za same <code>String</code>-ove, i za svaki od njih još jedno mesto, sa slovima.",
    pro: "Reči mogu da budu različite dužine, i svaka može da raste", con: "Svaka reč je posebno traženje memorije",
    article: [
      ["Šta tačno stoji u nizu", `<p>Elementi niza su <code>String</code>-ovi, dakle po tri broja: adresa, dužina i kapacitet, ukupno 24 bajta. Zato su svi iste veličine, pa se <code>v[i]</code> nađe običnim množenjem, iako su reči različito dugačke.</p>`],
      ["Dva skoka do slova", `<p>Od <code>v</code> do niza, pa od elementa do slova. Kad se reči samo čitaju, a ima ih mnogo, zna se napraviti i jedan dugačak tekst sa spiskom početaka. Tada je skok jedan, a traženja memorije su dva, umesto po jedno za svaku reč.</p>`],
      ["Ko koga oslobađa", `<p>Na stack-u je samo jedan vlasnik, <code>v</code>. Kad on nestane, prvo nestaju elementi, redom, i svaki oslobodi svoja slova, pa tek onda mesto u kome su stajali.</p>`],
    ],
    frames({ words: a }) {
      const n = a.length, f = [start("Prazan okvir. Reči su stigle spolja, kao pogledi na tekst; niz tek treba da se napravi."),
        { stack: [run(v("v", `ptr, len 0, cap ${n}`, { to: "v", ...ON }))], heap: [buffer("još prazno", [], n)], count: [1, 0], hl: ["Vec::with_capacity(words.len());"], say: `Traži se jedno mesto, za ${code(n)} ${n === 1 ? "element" : "elementa"} tipa ${code("String")}. Slova još nema nigde.` }];
      a.forEach((w, i) => f.push({ stack: [run(v("v", `ptr, len ${i + 1}, cap ${n}`, { to: "v", ...ON }))], heap: [buffer(listed(a.slice(0, i + 1)), all(a).slice(0, i + 1), n), ...a.slice(0, i + 1).map((_, k) => letters(a, k, k === i ? ON : {}))], count: [2 + i, 0], hl: ["v.push(w.to_string());"], say: i ? `Za ${code(w)} se opet traži posebno mesto. Niz se ne seli, jer je mesta bilo dovoljno.` : `${code("to_string")} traži mesto za slova reči ${code(w)}, a u niz se upisuje samo njena adresa, dužina i kapacitet. Strelica sada polazi <b>sa heap-a na heap</b>.` }));
      const sum = a.join("").length;
      f.push({ stack: [run(vec(n))], heap: whole(a, { buffer: { state: "found" } }), count: [n + 1, 0], hl: ["v.iter().map(|s| s.len()).sum()"], say: `Za zbir dužina se slova ni ne čitaju: dužina svake reči piše u samom nizu. Zbir je ${code(sum)}.` });
      f.push({ stack: [], heap: whole(a, { buffer: FREED, letters: FREED }), count: [n + 1, n + 1], answer: String(sum), hl: ["v.iter().map(|s| s.len()).sum()"], say: `Nestaje ${code("v")}, pa redom svaka reč, i na kraju mesto za niz. Oslobađanja: ${code(n + 1)}, koliko i traženja.` });
      return f;
    },
    draw,
  };
  const taking = {
    id: "iznosenje", tab: "2. mem::take", name: "mem::take", file: "taking", title: "Reč izlazi iz niza, a niz ostaje ceo", height: H,
    lead: "Vrednost ne može samo da se odnese iz niza. <code>mem::take</code> je odnese i na njeno mesto stavi praznu.",
    pro: "Nema kopije slova, i niz nema rupu", con: "U nizu ostaje prazan String, na koji treba misliti",
    article: [
      ["Zašto prazan String ne košta ništa", `<p><code>String::new()</code> ima dužinu 0 i kapacitet 0, i ne traži memoriju. Zato je zamena samo prepisivanje nekoliko brojeva. Više o tome je na stranici <a href="../../rust_patterns/take_replace/index.html">Take and replace</a>.</p>`],
      ["Druge mogućnosti", `<ul><li><code>v.remove(0)</code>: iznese element i pomeri sve iza njega. Red ostaje isti, a posao raste sa dužinom niza.</li><li><code>v.swap_remove(0)</code>: na njegovo mesto dođe poslednji. Brzo, ali se red promeni.</li><li><code>v.into_iter()</code>: kad ti niz posle više ne treba.</li></ul>`],
    ],
    frames({ words: a }) {
      const n = a.length, rest = ["", ...a.slice(1)], later = all(a).slice(1), first = (o) => str("first", a[0], a[0].length, "s0", o);
      const heap = (b = {}, s = {}) => [buffer(listed(rest), later, n, b), ...a.map((_, i) => letters(a, i, s))];
      return [start("Isti ulaz."),
        { stack: [run(vec(n, ON))], heap: whole(a), count: [n + 1, 0], hl: [COLLECT], say: `Niz i sve reči nastaju u jednom redu. Broj elemenata se zna unapred, pa je mesto traženo tačno po meri.` },
        { stack: [run(vec(n), first(ON))], heap: heap(), count: [n + 1, 0], hl: ["std::mem::take(&mut v[0]);"], say: `${code("first")} je sada vlasnik slova reči ${code(a[0])}, a ona su ostala gde jesu. U nizu na mestu 0 stoji prazan ${code("String")}, iz koga ne polazi nijedna strelica.` },
        { stack: [run(vec(n), first())], heap: heap(ON), count: [n + 1, 0], hl: ['format!("{first} {}", v.len())'], say: `Dužina niza je i dalje ${code(n)}: prazan element se broji kao i svaki drugi.` },
        { stack: [], heap: heap(FREED, FREED), count: [n + 1, n + 1], answer: `${a[0]} ${n}`, hl: ['format!("{first} {}", v.len())'], say: `Prvo nestaje ${code("first")}, pa niz. Prazan element nema šta da oslobodi, pa je svako mesto pušteno tačno jednom.` },
      ];
    },
    draw,
  };
  const word = (a, i, id, o) => ({ id: `${id}${i}`, title: `slova za ${id === "s" ? "v" : "copy"}[${i}]`, text: `„${a[i]}“`, ...o });
  const pair = (a, id, o = {}) => [{ id: id === "s" ? "v" : "c", title: `niz ${id === "s" ? "v" : "copy"}`, text: listed(a), to: a.map((_, i) => `${id}${i}`), ...o }, ...a.map((_, i) => word(a, i, id, o))];
  const cloning = {
    id: "kopija", tab: "3. clone", name: "clone celog niza", file: "cloning", title: "Kopija niza kopira i svaku reč", height: 390,
    lead: "<code>v.clone()</code> ide u dubinu: novi niz, i za svaku reč nova slova. Dva niza ne dele ništa.",
    pro: "Dva potpuno nezavisna niza", con: "Traženja memorije je koliko i reči, plus jedno",
    article: [
      ["Zašto ne može samo niz", `<p>Da su prepisane samo adrese, dva niza bi bila vlasnici istih slova, i oba bi ih na kraju oslobodila. To je ista greška kao sa dva <code>String</code>-a na stranici <a href="../moves/index.html">Move, clone and copy</a>, samo jedan nivo dublje.</p>`],
      ["Jeftinija kopija", `<p>Ako se reči posle više ne menjaju, <code>Vec&lt;Rc&lt;str&gt;&gt;</code> pri kopiranju poveća brojače, a slova ostavi na miru. Ako se kopija samo čita, najčešće ne treba ni ona: dovoljan je <code>&amp;[String]</code>.</p>`],
    ],
    frames({ words: a }) {
      const n = a.length, copy = (o) => v("copy", `ptr, len ${n}, cap ${n}`, { to: "c", ...o }), gone = v("v", "", { moved: "pušteno" });
      return [start("Isti ulaz."),
        { stack: [run(vec(n, ON))], heap: pair(a, "s"), count: [n + 1, 0], hl: [COLLECT], say: `Niz sa rečima, kao i do sada.` },
        { stack: [run(vec(n), copy(ON))], heap: [...pair(a, "s"), ...pair(a, "c")], count: [2 * n + 2, 0], hl: ["let copy = v.clone();"], say: `Jedan kratak red u kodu, a traženja memorije su ${code(n + 1)}: jedno za niz i po jedno za svaku reč.` },
        { stack: [run(gone, copy())], heap: [...pair(a, "s", FREED), ...pair(a, "c")], count: [2 * n + 2, n + 1], hl: ["drop(v);"], say: `Original nestaje sa svim svojim rečima. Kopiju to ne dira, jer ništa ne dele.` },
        { stack: [run(gone, copy())], heap: [...pair(a, "s", FREED), ...pair(a, "c", { state: "active" })], count: [2 * n + 2, n + 1], hl: ['copy.join("+")'], say: `${code("join")} čita reči iz kopije i od njih pravi jedan nov tekst.` },
        { stack: [], heap: [...pair(a, "s", FREED), ...pair(a, "c", FREED)], count: [2 * n + 2, 2 * n + 2], answer: a.join("+"), hl: ['copy.join("+")'], say: `Nestaje i kopija. Da je na početku bila dovoljna pozajmica, pola ovih poteza ne bi ni postojalo.` },
      ];
    },
    draw: (f) => LC.memory(f, 390),
  };
  const ERR = "E0507: element ne može da se iznese iz niza";
  const wrong = {
    id: "greska", tab: "4. E0507", name: "Rupa u nizu", file: "moved_out", fails: "E0507", title: "Niz ne sme da ostane sa rupom", height: 330,
    lead: "<code>let first = v[0];</code> bi premestio reč iz niza. Niz to ne bi znao, i na kraju bi je oslobodio i on.",
    pro: "Greška se vidi pri prevođenju", con: "Za iznošenje mora da se kaže šta ostaje na tom mestu",
    article: [
      ["Zašto kod promenljive može, a kod niza ne", `<p>Za promenljivu prevodilac pamti da je prazna. Za element niza to ne može: indeks se najčešće zna tek dok program radi, pa ne bi znao <i>koji</i> element je odnet.</p>`],
      ["Kako se popravlja", `<ul><li>Ako je dovoljno gledati: <code>let first = &amp;v[0];</code>. To je najčešće ono što ti treba.</li><li>Ako treba odneti: <code>mem::take</code>, <code>remove</code> ili <code>swap_remove</code>.</li><li>Ako trebaju obe: <code>v[0].clone()</code>.</li></ul><p>Za brojeve ove greške nema, jer su <code>Copy</code>: <code>let x = numbers[0];</code> samo prepiše broj.</p>`],
    ],
    frames({ words: a }) {
      const n = a.length, first = (o) => str("first", a[0], a[0].length, "s0", o);
      return [start("Razlika u odnosu na drugi program je jedan red."),
        { stack: [run(vec(n, ON))], heap: whole(a), count: [n + 1, 0], hl: [COLLECT], say: `Niz je vlasnik svih reči.` },
        { stack: [run(vec(n, BAD))], heap: whole(a), count: [n + 1, 0], error: ERR, hl: ["let first = v[0];"], say: `Ovaj red traži da reč <b>pređe</b> iz niza u ${code("first")}. Prevodilac ne zna kako bi zapamtio da je mesto 0 prazno, i tu staje.` },
        { stack: [run(vec(n), first({ bad: true, ...BAD }))], heap: whole(a), count: [n + 1, 0], error: ERR, hl: ["let first = v[0];"], say: `Da se prevede, ista slova bi imala dva vlasnika: ${code("first")} i element u nizu.` },
        { stack: [], heap: [buffer("", [], n, FREED), ...a.map((_, i) => letters(a, i, i ? FREED : { freed: "oslobođeno dvaput", ...BAD }))], count: [n + 1, n + 2], error: ERR, answer: "ne prevodi se: E0507", hl: ['format!("{first} {}", v.len())'], say: `Na kraju bi ${code("first")} oslobodio slova, a niz bi ih oslobodio još jednom.` },
      ];
    },
    draw: (f) => LC.memory(f, 330),
  };

  LC.start({
    title: "Vec of Strings", group: "Heap", home: "memory/index.html", strict: true,
    summary: "Heap u dva nivoa: niz drži String-ove, a svaki od njih svoja slova. Šta se desi kad se jedan iznese.",
    main: { param: "words", arg: ({ words }) => ({ name: "words", kind: "slice", length: words.length, lit: `["${words.join('", "')}"]`, shown: `["${words.join('", "')}"]`, value: words.join(", ") }) },
    input: {
      fields: [{ id: "words", label: "reči", size: 16 }],
      presets: [{ label: "Dve reči", values: { words: "ana, ivo" } }, { label: "Jedna reč", values: { words: "marko" } }, { label: "Duže reči", values: { words: "jabuka, kruska" } }],
      parse({ words }) {
        const a = words.split(",").map((t) => t.trim()).filter(Boolean);
        if (!a.length || a.length > 2 || !a.every((t) => /^[a-zA-Z]{1,6}$/.test(t))) throw new Error("Od 1 do 2 reči, do 6 slova bez kvačica, odvojene zarezom.");
        return { words: a };
      },
      random: (rnd) => ({ words: Array.from({ length: 1 + Math.floor(rnd() * 2) }, () => Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("")) }),
      valid: ({ words: a }, answer, { id }) => answer === { pravljenje: String(a.join("").length), iznosenje: `${a[0]} ${a.length}`, kopija: a.join("+"), greska: "ne prevodi se: E0507" }[id],
    },
    scenes: [building, taking, cloning, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Niz je vlasnik reči, a reč je vlasnik slova",
      verdict: () => `<p>Vlasništvo ide u lancu: promenljiva, niz, element, slova. Zato je dovoljno da nestane jedna promenljiva, pa da se sve oslobodi.</p>
        <ul><li><b>Gledaj</b> sa <code>&amp;v[i]</code> ili <code>&amp;[String]</code>. To je skoro uvek dovoljno.</li>
        <li><b>Odnesi</b> sa <code>mem::take</code>, <code>remove</code> ili <code>swap_remove</code>, i pazi šta ostaje u nizu.</li>
        <li><b>Kopiraj</b> tek kad trebaju dva nezavisna niza; košta koliko i sve reči zajedno.</li></ul>`,
      article: [
        ["Povezane stranice", `<ul><li><a href="../shared_strings/index.html"><b>Rc&lt;str&gt;, Box&lt;str&gt; and String</b></a>: kad se iste reči u nizu ponavljaju, slova mogu da se dele.</li><li><a href="../for_loop/index.html"><b>for loop: v, &amp;v and &amp;mut v</b></a>: isti niz u petlji.</li><li><a href="../vec_growth/index.html"><b>Vec growth and reallocation</b></a>: šta biva kad nema mesta. Tada se sele samo trojke brojeva, a slova ostaju.</li><li><a href="../../concepts/mem-take.html"><b>mem::take</b></a>: kao pojam.</li><li><a href="../utf8_chars/index.html"><b>Chars in UTF-8</b></a>: slova u bajtovima, i zašto se tekst ne seče bilo gde.</li><li><a href="../small_string/index.html"><b>Small string optimization</b></a>: niz u kome su kratke reči u samim elementima.</li><li><a href="../vec_shrink/index.html"><b>Shrinking a Vec</b></a>: <code>truncate</code> vrati slova, a tabela ostane ista.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/vec/struct.Vec.html" target="_blank" rel="noopener">Vec</a>, <a href="https://doc.rust-lang.org/std/mem/fn.take.html" target="_blank" rel="noopener">std::mem::take</a>, <a href="https://doc.rust-lang.org/error_codes/E0507.html" target="_blank" rel="noopener">E0507</a>.</p>`],
      ],
    },
  });
})();
