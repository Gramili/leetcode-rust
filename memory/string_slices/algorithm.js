// String, &str and bytes: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const size = (c) => (c.codePointAt(0) < 128 ? 1 : 2);
  const hex = (n) => n.toString(16);
  /** Bajtovi teksta kako ih vidi memorija: slova naše latinice sa kvačicom su po dva. */
  const bytesOf = (t) => [...t].flatMap((c) => { const p = c.codePointAt(0); return p < 128 ? [c === " " ? "␣" : c] : [hex(192 + (p >> 6)), hex(128 + (p & 63))]; });
  const len = (t) => bytesOf(t).length;
  const s = (t, o = {}) => v("s", `ptr, len ${len(t)}, cap ${len(t)}`, { to: "h", ...o });
  const block = (t, o) => ({ id: "h", title: "bajtovi", cells: bytesOf(t), ...o });
  const span = (from, to, state = "active") => Object.fromEntries(Array.from({ length: Math.max(0, to - from) }, (_, i) => [from + i, state]));
  const H = 270, draw = (f) => LC.memory(f, H), FROM = "let s = String::from(text);";
  const slicing = {
    id: "isecak", tab: "1. &str", name: "Isečak", file: "slicing", title: "Adresa i dužina, ništa više", height: H,
    lead: "<code>&amp;s[..end]</code> ne pravi nov tekst. To je par brojeva: gde počinje i koliko je dug, a pokazuje u tuđe bajtove.",
    pro: "Bilo koji deo teksta bez nove memorije", con: "Važi samo dok tekst stoji nepromenjen",
    article: [
      ["Po čemu se razlikuje od &String", `<p><code>&amp;String</code> pokazuje na promenljivu na stack-u, a <code>&amp;str</code> pravo na bajtove. Zato <code>&amp;str</code> može da pokaže i na sredinu teksta, i na tekst upisan u sam program, kao <code>"hvala"</code>, koji nije ni na heap-u. Funkcija koja prima <code>&amp;str</code> radi sa svima.</p>`],
      ["Dužina ide uz pokazivač", `<p><code>&amp;str</code> na stack-u zauzima dva broja, 16 bajtova. U bajtovima nema nikakve oznake za kraj, pa dva isečka mogu da stoje jedan do drugog, ili da se preklapaju. Proverava ih test <code>a_slice_is_a_view</code>.</p>`],
    ],
    frames({ text: t }) {
      const all = len(t), at = t.indexOf(" "), end = at < 0 ? all : len(t.slice(0, at)), word = v("word", `ptr, len ${end}`, { to: "h", borrow: true }), rest = v("rest", `ptr, len ${all - end}`, { to: "h", borrow: true, off: end });
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: ["pub fn run(text: &str) -> String {"], say: "Prazan okvir." },
        { stack: [run(s(t, { state: "active" }))], heap: [block(t)], count: [1, 0], hl: [FROM], say: `Vlasnik je ${code("s")}. Bajtova ima ${code(all)}.${all > [...t].length ? " Slova sa kvačicom zauzimaju po dva, pa su prikazana brojevima." : ""}` },
        { stack: [run(s(t), v("end", end, { state: "active" }))], heap: [block(t, { on: at < 0 ? {} : { [end]: "compare" } })], count: [1, 0], hl: ["let end = s.find(' ')"], say: at < 0 ? `Razmaka nema, pa je kraj na ${code(end)}, iza poslednjeg bajta.` : `Razmak je na mestu ${code(end)}. Mesta se broje u <b>bajtovima</b>.` },
        { stack: [run(s(t), v("end", end), { ...word, state: "active" })], heap: [block(t, { on: span(0, end) })], count: [1, 0], hl: ["let word = &s[..end];"], say: `${code("word")} je adresa početka i dužina ${code(end)}. Brojač ispod slike se nije promenio: ništa nije prepisano.` },
        { stack: [run(s(t), v("end", end), word, { ...rest, state: "active" })], heap: [block(t, { on: { ...span(0, end, "found"), ...span(end, all) } })], count: [1, 0], hl: ["let rest = &s[end..];"], say: at < 0 ? `${code("rest")} je prazan: pokazuje na kraj teksta, sa dužinom 0. I to je ispravan isečak.` : `${code("rest")} počinje od mesta ${code(end)}. Tri imena gledaju iste bajtove, a vlasnik je jedan.` },
        { stack: [], heap: [block(t, { freed: true })], count: [1, 1], answer: `${end} ${all - end}`, hl: ['format!("{} {}", word.len(), rest.len())'], say: `Oslobađa samo ${code("s")}. Isečci su bili dva para brojeva na stack-u.` },
      ];
    },
    draw,
  };
  const bytes = {
    id: "bajtovi", tab: "2. Bajtovi i znakovi", name: "Bajtovi i znakovi", file: "bytes", title: "Dužina teksta nije broj slova", height: H,
    lead: "Tekst je u UTF-8: slovo <code>a</code> je jedan bajt, a <code>š</code> dva. Zato <code>len()</code> i <code>chars().count()</code> ne daju isti broj.",
    pro: "len() je odmah poznat, bez prolaska kroz tekst", con: "Broj znakova traži ceo prolaz, a sečenje pazi na granice",
    article: [
      ["Zašto nema s[0]", `<p>Šta bi to bilo: prvi bajt ili prvi znak? Bajt može da bude pola slova, a znak nije na unapred poznatom mestu. Rust zato traži da kažeš šta hoćeš: <code>s.as_bytes()[0]</code> ili <code>s.chars().next()</code>.</p>`],
      ["Sečenje usred slova", `<p><code>&amp;s[..1]</code> za tekst koji počinje sa <code>š</code> izaziva paniku sa porukom <code>is not a char boundary</code>; proverava je test <code>half_a_letter</code>. <code>get(..1)</code> na istom mestu vraća <code>None</code>.</p>`],
      ["Ni znak nije uvek slovo", `<p><code>char</code> je jedna Unicode oznaka. Slovo može da bude sastavljeno od osnovnog znaka i posebne kvačice, pa ih je dva. Za takvo brojanje treba paket, na primer <code>unicode-segmentation</code> (nije proban ovde).</p>`],
    ],
    frames({ text: t }) {
      const all = len(t), chars = [...t], whole = size(chars[0]) === 1;
      let at = 0; const pairs = {};
      chars.forEach((c, i) => { Object.assign(pairs, span(at, at + size(c), i % 2 ? "found" : "active")); at += size(c); });
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: ["pub fn run(text: &str) -> String {"], say: "Prazan okvir." },
        { stack: [run(s(t, { state: "active" }))], heap: [block(t)], count: [1, 0], hl: [FROM], say: `U memoriji su bajtovi. Običan znak je prikazan slovom, a slovo sa kvačicom sa dva broja u osnovi 16.` },
        { stack: [run(s(t), v("bytes", all, { state: "active" }))], heap: [block(t)], count: [1, 0], hl: ["let bytes = s.len();"], say: `${code("len")} samo pročita broj sa stack-a: ${code(all)}. U bajtove se ne gleda.` },
        { stack: [run(s(t), v("bytes", all), v("chars", chars.length, { state: "active" }))], heap: [block(t, { on: pairs })], count: [1, 0], hl: ["let chars = s.chars().count();"], say: `Da bi se prebrojali znakovi, mora se proći kroz sve. Svaka boja je jedan znak, i ima ih ${code(chars.length)}.` },
        { stack: [run(s(t), v("bytes", all), v("chars", chars.length), v("whole", whole, { state: whole ? "active" : "compare" }))], heap: [block(t, { on: span(0, 1, whole ? "active" : "compare") })], count: [1, 0], hl: ["let whole = s.get(..1).is_some();"], say: whole ? `Prvi bajt je ceo znak, pa isečak ${code("..1")} postoji.` : `Prvi bajt je samo <b>pola slova</b>. ${code("get")} vraća ${code("None")}, a ${code("&s[..1]")} bi izazvalo paniku.` },
        { stack: [], heap: [block(t, { freed: true })], count: [1, 1], answer: `${all} ${chars.length} ${whole}`, hl: ['format!("{bytes} {chars} {whole}")'], say: `Bajtova ${code(all)}, znakova ${code(chars.length)}.${all === chars.length ? " Ovde su jednaki, jer nema slova sa kvačicom." : ""}` },
      ];
    },
    draw,
  };
  const ERR = "E0502: s se ne može menjati dok word gleda u njega";
  const wrong = {
    id: "greska", tab: "3. E0502", name: "clear uz živ isečak", file: "cleared", fails: "E0502", title: "Isečak teksta koga više nema", height: 290,
    lead: "Isečak pamti svoju dužinu. Ako se tekst isprazni ispod njega, isečak to ne može da sazna.",
    pro: "Isečak ne može da ostane bez teksta", con: "Pražnjenje mora da sačeka poslednju upotrebu",
    article: [
      ["Mesto je tu, a tekst nije", `<p><code>clear</code> postavi dužinu na 0 i ne pušta memoriju. Zato bi ovaj program u jeziku bez provere verovatno i radio: stari bajtovi su još tamo. Sve dok ih sledeći <code>push</code> ne prepiše. Takve greške se najteže nalaze.</p>`],
      ["Kako se popravlja", `<ul><li>Sačuvaj ono što ti treba pre pražnjenja: <code>let n = word.len();</code> ili <code>word.to_string()</code>.</li><li>Pomeri <code>clear</code> ispod poslednje upotrebe isečka.</li></ul>`],
    ],
    frames({ text: t }) {
      const all = len(t), word = (o) => v("word", `ptr, len ${all}`, { to: "h", borrow: true, ...o });
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: ["pub fn run(text: &str) -> usize {"], say: "Prazan okvir." },
        { stack: [run(s(t, { state: "active" }))], heap: [block(t)], count: [1, 0], hl: ["let mut s = String::from(text);"], say: `${code("s")} je vlasnik, i sme da se menja.` },
        { stack: [run(s(t), word({ state: "active" }))], heap: [block(t, { on: span(0, all) })], count: [1, 0], hl: ["let word = &s[..];"], say: `${code("word")} gleda ceo tekst. Dužina ${code(all)} je upisana u samom isečku, odvojeno od one u ${code("s")}.` },
        { stack: [run(s(t, { state: "compare" }), word())], heap: [block(t, { on: span(0, all) })], count: [1, 0], error: ERR, hl: ["s.clear();"], say: `${code("clear")} menja tekst, a ${code("word")} se čita i posle. Prevodilac staje.` },
        { stack: [run(v("s", `ptr, len 0, cap ${all}`, { to: "h" }), word({ borrow: false, bad: true, state: "compare" }))], heap: [block(t, { cells: [], cap: all, on: span(0, all, "compare") })], count: [1, 0], error: ERR, answer: "ne prevodi se: E0502", hl: ["word.len()"], say: `Da se prevede: tekst ima dužinu 0, a ${code("word")} i dalje tvrdi ${code(all)}. Jedan od njih laže, i ne zna se koji.` },
      ];
    },
    draw: (f) => LC.memory(f, 290),
  };

  LC.start({
    title: "String, &str and bytes", group: "Heap", home: "memory/index.html", strict: true,
    summary: "Isečak kao adresa i dužina, zašto š zauzima dva bajta, i šta bi bilo da se tekst isprazni ispod isečka.",
    main: { param: "text", arg: ({ text }) => ({ name: "phrase", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst", size: 12 }],
      presets: [{ label: "Dve reči, i slovo š", values: { text: "šta ima" } }, { label: "Bez razmaka", values: { text: "hvala" } }, { label: "Sve sa kvačicom", values: { text: "čađ ćž" } }],
      parse({ text }) {
        const t = text.trim().normalize("NFC");
        if (!/^[a-zA-ZčćšđžČĆŠĐŽ ]+$/.test(t) || len(t) > 10) throw new Error("Slova i razmaci, najviše 10 bajtova; slovo sa kvačicom je dva.");
        return { text: t };
      },
      random(rnd) {
        let t = "abcčšđž"[Math.floor(rnd() * 7)];
        for (let i = Math.floor(rnd() * 4); i > 0; i--) t += "ab čšž"[Math.floor(rnd() * 6)];
        return { text: t.trim() };
      },
      valid({ text }, answer, { id }) {
        const b = (x) => [...x].reduce((sum, c) => sum + (/[a-zA-Z ]/.test(c) ? 1 : 2), 0), word = text.split(" ")[0];
        return answer === { isecak: `${b(word)} ${b(text) - b(word)}`, bajtovi: `${b(text)} ${[...text].length} ${/^[a-zA-Z]/.test(text)}`, greska: "ne prevodi se: E0502" }[id];
      },
    },
    scenes: [slicing, bytes, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "String poseduje, &str gleda",
      verdict: () => `<p><code>String</code> je vlasnik bajtova i može da raste. <code>&amp;str</code> je pogled na niz bajtova, svojih ili tuđih, i nikad ništa ne oslobađa.</p>
        <ul><li><b>U potpisu</b> traži <code>&amp;str</code> kad samo čitaš, a <code>String</code> kad tekst zadržavaš.</li>
        <li><b>Mesta i dužine su u bajtovima.</b> <code>find</code> vraća mesto koje je uvek granica znaka, pa sečenje po njemu ne puca.</li>
        <li><b>Isečak zaključava tekst</b> za izmene dok se koristi.</li></ul>`,
      article: [
        ["Isto važi za Vec i &[T]", `<p><code>&amp;v[1..3]</code> je isečak niza: adresa i broj elemenata. Razlika je samo u tome što tamo nema pitanja pola elementa.</p>`],
        ["Povezane stranice", `<ul><li><a href="../shared_strings/index.html"><b>Rc&lt;str&gt;, Box&lt;str&gt; and String</b></a>: isti tekst u četiri oblika, i šta košta kopija svakog.</li><li><a href="../../rust_patterns/cow/index.html"><b>Cow</b></a>: kad funkcija nekad vrati isečak, a nekad nov tekst.</li><li><a href="../vec_growth/index.html"><b>Vec growth</b></a>: ista greška E0502, sa preseljenjem.</li><li><a href="../../concepts/string.html"><b>String</b></a> i <a href="../../concepts/isecak.html"><b>Isečak</b></a>: kao pojmovi.</li><li><a href="../utf8_chars/index.html"><b>Chars in UTF-8</b></a>: zašto se slova i bajtovi ne broje isto.</li><li><a href="../cow_memory/index.html"><b>Cow in memory</b></a>: pogled i vlasnik u istom tipu, i kada nastane drugi blok.</li><li><a href="../string_building/index.html"><b>String building</b></a>: zašto se dva pogleda ne mogu sabrati.</li><li><a href="../small_string/index.html"><b>Small string optimization</b></a>: kratak tekst u samoj vrednosti, bez bloka na heap-u.</li><li><a href="../../rust_patterns/borrowed_lookup/index.html"><b>Look up by &amp;str</b></a>: mapa sa ključem <code>String</code> pita se pogledom.</li><li><a href="../../rust_patterns/char_boundaries/index.html"><b>Char boundaries instead of byte indices</b></a>: kako se bezbedno seče po broju koji nije došao iz samog teksta.</li><li><a href="../dynamically_sized/index.html"><b>Dynamically sized types</b></a>: zašto <code>str</code> ne može da stoji bez pokazivača, i kako generička funkcija ipak prima tekst.</li><li><a href="../c_strings/index.html"><b>CString and foreign code</b></a>: tekst bez dužine: kraj je bajt nula, a <code>CStr</code> je pogled do nje.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/book/ch04-03-slices.html" target="_blank" rel="noopener">The Slice Type</a>, <a href="https://doc.rust-lang.org/std/string/struct.String.html#utf-8" target="_blank" rel="noopener">String: UTF-8</a> i <a href="https://doc.rust-lang.org/std/primitive.str.html#method.get" target="_blank" rel="noopener">str::get</a>.</p>`],
      ],
    },
  });
})();
