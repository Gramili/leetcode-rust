// Chars in UTF-8: isti znak na stack-u i u tekstu. Crteže prave LC.memory i LC.byteRows iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  /** Broj i imenica koja se sa njim slaže: 1 bajt, 3 bajta, 12 bajtova. */
  const some = (n, noun = "bajt") => `${code(n)} ${noun}${/(^|[^1])1$/.test(n) ? "" : /(^|[^1])[234]$/.test(n) ? "a" : "ova"}`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const START = "pub fn run(text: &str) -> String {", FROM = "let s = String::from(text);";
  const hex = (n) => n.toString(16).padStart(2, "0"), bin = (n, w) => n.toString(2).padStart(w, "0");
  /** Bajtovi jednog znaka u UTF-8; stranica prima samo znakove do tri bajta. */
  const units = (c) => {
    const p = c.codePointAt(0);
    return p < 128 ? [p] : p < 2048 ? [192 | (p >> 6), 128 | (p & 63)] : [224 | (p >> 12), 128 | ((p >> 6) & 63), 128 | (p & 63)];
  };
  const size = (c) => units(c).length, len = (t) => [...t].reduce((n, c) => n + size(c), 0);
  // Običan znak se crta slovom, a bajtovi ostalih brojem u osnovi 16.
  const bytesOf = (t) => [...t].flatMap((c) => (size(c) === 1 ? [c] : units(c).map(hex)));
  const s = (t, o = {}) => v("s", `ptr, len ${len(t)}, cap ${len(t)}`, { to: "h", ...o });
  const block = (t, o = {}) => ({ id: "h", title: "bajtovi teksta", cells: bytesOf(t), ...o });
  const span = (from, to, state) => Object.fromEntries(Array.from({ length: to - from }, (_, i) => [from + i, state]));
  const pic = (top, rows) => ({ height: top + 34 + rows * 52, draw: (f) => [...LC.memory(f, top), ...LC.byteRows(f.bytes, top)] });
  const plain = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const begin = (say, o = {}) => ({ stack: [run()], heap: [], count: [0, 0], hl: [START], say, ...o });
  const many = (n) => ({ 1: "jedan bajt", 2: "dva bajta", 3: "tri bajta" })[n];

  // ---------- jedan znak ----------
  const single = {
    id: "jedan-znak", tab: "1. Jedan znak", name: "Dva zapisa jednog znaka", file: "one_letter", title: "Isti znak: četiri bajta na stack-u, manje u tekstu", ...pic(230, 2),
    lead: "<code>char</code> je redni broj znaka i uvek zauzima četiri bajta. U tekstu isti znak stoji u UTF-8, gde dobija od jednog do četiri bajta. To nisu isti bajtovi.",
    pro: "Svaki char je iste veličine, pa se lako poredi i čuva u nizu", con: "Između ta dva zapisa uvek stoji pretvaranje",
    article: [
      ["Kako se broj deli na bajtove", `<p>U UTF-8 prvi bajt nosi i podatak o dužini: počinje bitovima <code>110</code> kad su bajta dva, <code>1110</code> kad su tri, <code>11110</code> kad su četiri. Svaki sledeći počinje bitovima <code>10</code>. Na preostala mesta idu bitovi rednog broja, redom.</p><p>Za <code>č</code> je broj 269, binarno <code>00100 001101</code>. Prvi bajt je <code>110</code> + <code>00100</code> = <code>c4</code>, a drugi <code>10</code> + <code>001101</code> = <code>8d</code>.</p>`],
      ["Koji znak koliko zauzima", `<table><thead><tr><th>redni broj</th><th>bajtova</th><th>primer</th></tr></thead><tbody><tr><td>do 127</td><td>1</td><td><code>a</code>, <code>7</code>, razmak</td></tr><tr><td>128–2.047</td><td>2</td><td><code>č</code>, <code>š</code>, ćirilica</td></tr><tr><td>2.048–65.535</td><td>3</td><td><code>€</code></td></tr><tr><td>preko toga</td><td>4</td><td><code>🦀</code></td></tr></tbody></table><p>Granice proverava test <code>one_to_four_bytes</code>.</p>`],
      ["Zašto su nule desno", `<p>Broj 269 je <code>0x10d</code>. Ovaj računar čuva najniži bajt prvi, pa u memoriji stoji <code>0d 01 00 00</code>. Na računaru sa obrnutim redosledom ta četiri bajta bi bila okrenuta, a bajtovi u UTF-8 bi ostali isti.</p>`],
      ["Šta nije nacrtano", `<p>Tekst <code>text</code>, koji pripada pozivaocu. Iz njega je samo pročitan prvi znak. <code>unwrap_or('?')</code> je za prazan tekst, koga na ovoj stranici nema.</p>`],
    ],
    frames({ text: t }) {
      const c = [...t][0], p = c.codePointAt(0), u = units(c), n = u.length;
      const asChar = [p & 255, (p >> 8) & 255, 0, 0], cell = (x, o) => ({ t: hex(x), size: 1, ...o });
      const C = (o) => v("c", `'${c}'`, { size: 4, ...o }), N = (o) => v("code", p, { size: 4, ...o }), P = (xs, o) => v("place", `[${xs.map(hex).join(", ")}]`, { size: 4, ...o });
      const row1 = (o) => ({ name: "c: char", fields: asChar.map((x) => cell(x, o)) }), row2 = (xs, o) => ({ name: "place: [u8; 4]", fields: xs.map((x, i) => cell(x, i < n ? o : {})) });
      const zero = [0, 0, 0, 0], full = [...u, 0, 0].slice(0, 4), F = { heap: [], count: [0, 0] };
      const bits = n === 2 ? `${code(`110 ${bin(p >> 6, 5)}`)} i ${code(`10 ${bin(p & 63, 6)}`)}` : `${code(`1110 ${bin(p >> 12, 4)}`)}, ${code(`10 ${bin((p >> 6) & 63, 6)}`)} i ${code(`10 ${bin(p & 63, 6)}`)}`;
      return [
        begin("Prazan okvir. Ceo program radi na stack-u, pa se pod njim gledaju sami bajtovi.", { bytes: [] }),
        { ...F, stack: [run(C(ON))], bytes: [row1(ON)], hl: ["let c = text.chars().next()"], say: `Prvi znak je ${code(c)}. ${code("char")} ima četiri bajta, a ovde su popunjena samo prva dva.` },
        { ...F, stack: [run(C(), N(ON))], bytes: [row1(ON)], hl: ["let code = c as u32;"], say: `Ti bajtovi su običan broj, ${code(p)}: mesto znaka u Unicode tabeli. Pretvaranje u ${code("u32")} zato ništa ne računa.` },
        { ...F, stack: [run(C(), N(), P(zero, ON))], bytes: [row1(), row2(zero, ON)], hl: ["let mut place = [0u8; 4];"], say: `Mesto za drugi zapis. Četiri bajta su dovoljna za svaki znak.` },
        { ...F, stack: [run(C(), N(), P(full, ON), v("used", n, ON))], bytes: [row1(), row2(full, ON)], hl: ["c.encode_utf8(&mut place).len();"], say: `Isti broj, podeljen po pravilu UTF-8: ${bits}. Zauzeta su ${many(n)}, a ostatak je i dalje nula. Tako znak stoji u ${code("String")}-u.` },
        { ...F, stack: [], bytes: [row1({ state: "seen" }), row2(full, { state: "found" })], answer: `${p} ${n}`, hl: ['format!("{code} {used}")'], say: `Dva zapisa, jedan znak. Gore je broj ${code(p)}, a dole ${many(n)} iz teksta. Ko bi bajtove iz jednog reda čitao po pravilu drugog, dobio bi nešto sasvim drugo.` },
      ];
    },
  };

  // ---------- panika ----------
  const STOP = "panika: byte index 1 is not a char boundary";
  const cutting = {
    id: "panika", tab: "2. Panika", name: "Sečenje usred znaka", file: "cutting", crashes: "byte index 1 is not a char boundary", title: "Prvi bajt nije prvo slovo", ...plain(270),
    lead: "Neko hoće prvo slovo i napiše <code>&amp;s[..1]</code>. Za <code>hvala</code> to radi. Kad tekst počinje slovom sa kvačicom, program padne.",
    pro: "Pola znaka nikad ne postane tekst", con: "Greška čeka prvi tekst koji nije na engleskom",
    article: [
      ["Kako se vidi granica", `<p>Dovoljno je pogledati bajt na mestu reza. Ako počinje bitovima <code>10</code>, on je nastavak znaka, i tu ne sme da se seče. Test <code>a_boundary_is_visible_in_one_byte</code> poredi to pravilo sa <code>is_char_boundary</code>.</p>`],
      ["Zašto ne vrati samo pola znaka", `<p>Svaki <code>&amp;str</code> obećava da je ispravan UTF-8, i na to se sve ostalo oslanja. Isečak sa samo prvim bajtom bi to prekršio već pri nastanku.</p>`],
      ["Gde se ovo stvarno dešava", `<p>Kod skraćivanja na dužinu kolone u bazi, na širinu ispisa ili na dužinu poruke. Granica je tada zadata u bajtovima, pa padne samo za neke tekstove, i to retko. Zato probaj baš tekst sa slovima kao što su č i š.</p>`],
      ["Pitanje umesto zahteva", `<p><code>s.get(..1)</code> na istom mestu vraća <code>None</code>. Ta provera je u <a href="../string_slices/index.html#bajtovi">String, &amp;str and bytes</a>.</p>`],
    ],
    frames({ text: t }) {
      const c = [...t][0], n = size(c), u = units(c), F = { error: STOP, crash: "byte index 1 is not a char boundary", hl: ["let first = &s[..1];"] };
      return [
        begin("Prazan okvir."),
        { stack: [run(s(t, ON))], heap: [block(t)], count: [1, 0], hl: [FROM], say: `Bajtova ima ${code(len(t))}, a znakova ${code([...t].length)}. Prvi znak, ${code(c)}, čine prva ${many(n)}: ${code(u.map(hex).join(" "))}.` },
        { stack: [run(s(t))], heap: [block(t, { on: { 0: "active", 1: "compare" } })], count: [1, 0], hl: ["let first = &s[..1];"], say: `Traži se samo bajt 0. Pre toga se gleda bajt na mestu 1: ${code(hex(u[1]))} je binarno ${code(bin(u[1], 8))}. Počinje sa ${code("10")}, pa je to <b>nastavak</b> znaka, a ne početak novog.` },
        { stack: [run(s(t, BAD))], heap: [block(t, { on: span(0, n, "compare") })], count: [1, 0], ...F, say: `Rez bi prošao kroz ${code(c)}. Zato nastaje panika, a poruka kaže i kroz koji znak i koje bajtove. ${code("first")} nikad nije dobio vrednost.` },
        { stack: [], heap: [block(t, FREED)], count: [1, 1], ...F, answer: "pada: not a char boundary", say: `Panika zatvara okvir, i ${code("s")} uredno oslobodi tekst. Memorija nije oštećena; izgubljen je samo rad programa.` },
      ];
    },
  };

  // ---------- prva dva znaka ----------
  const prefix = {
    id: "prva-dva", tab: "3. Prva dva znaka", name: "Rez na granici znaka", file: "prefix", title: "Prvo saberi bajtove, pa seci", ...plain(230),
    lead: "Mesto reza se ne pogađa. Prođe se kroz prva dva znaka i sabere koliko bajtova zauzimaju, pa je zbir sigurno na granici.",
    pro: "Radi za svaki tekst, i ne prolazi dalje nego što treba", con: "Mora da se čita od početka; skok na znak po rednom broju ne postoji",
    article: [
      ["Zašto je zbir uvek granica", `<p>Rez posle celih znakova je po definiciji na granici: iza njih počinje sledeći znak ili je kraj teksta. Zato ovo sečenje ne može da izazove paniku.</p>`],
      ["Isto preko char_indices", `<p><code>s.char_indices().nth(2)</code> daje treći znak i njegovo mesto u bajtovima. To mesto je tražena granica, a <code>None</code> znači da tekst nema više od dva znaka i da ga ne treba seći.</p>`],
      ["Kad je granica zadata u bajtovima", `<p>Tada kreni od nje unazad: <code>while !s.is_char_boundary(end) { end -= 1; }</code>. Petlja se sigurno zaustavi, jer je 0 uvek granica. Mesto iza kraja teksta nije granica, pa za kratak tekst kreni od <code>end.min(s.len())</code>, inače se unazad prolazi i kroz sve što ne postoji.</p>`],
      ["Šta nije nacrtano", `<p>Nov tekst koji <code>String::from(head)</code> napravi za rezultat. Kad pozivalac ima izvorni tekst, dovoljno je vratiti <code>&amp;str</code>, bez kopije.</p>`],
    ],
    frames({ text: t }) {
      const [a, b] = [...t], x = size(a), y = size(b), H = (on) => [block(t, { on })], E = (n, o) => v("end", n, o), C = (c) => v("c", `'${c}'`, { size: 4, ...ON });
      return [
        begin("Prazan okvir."),
        { stack: [run(s(t, ON))], heap: H(), count: [1, 0], hl: [FROM], say: `Isti tekst, ${some(len(t))}.` },
        { stack: [run(s(t), E(0, ON))], heap: H(), count: [1, 0], hl: ["let mut end = 0;"], say: `Rez kreće od početka teksta.` },
        { stack: [run(s(t), E(x, ON), C(a))], heap: H(span(0, x, "active")), count: [1, 0], hl: ["end += c.len_utf8();"], say: `Prvi znak je ${code(a)}: ${many(x)}. ${code("chars()")} to zna čim vidi prvi bajt, pa ne mora da traži kraj znaka.` },
        { stack: [run(s(t), E(x + y, ON), C(b))], heap: H({ ...span(0, x, "found"), ...span(x, x + y, "active") }), count: [1, 0], hl: ["end += c.len_utf8();"], say: `Drugi je ${code(b)}: ${many(y)}. Zbir je ${code(x + y)}.` },
        { stack: [run(s(t), E(x + y), v("head", `ptr, len ${x + y}`, { to: "h", borrow: true, ...ON }))], heap: H(span(0, x + y, "found")), count: [1, 0], hl: ["let head = &s[..end];"], say: `Isečak od dva cela znaka. ${code("take(2)")} je zaustavio čitanje, pa ostatak teksta nije ni pogledan.` },
        { stack: [], heap: [block(t, FREED)], count: [1, 1], answer: a + b, hl: ["String::from(head)"], say: `Rezultat je ${code(a + b)}: dva znaka, ${some(x + y)}.` },
      ];
    },
  };

  // ---------- Vec<char> ----------
  const letters = {
    id: "vec-char", tab: "4. Vec<char>", name: "Znakovi u nizu", file: "letters", title: "Svaki znak na svom mestu, po četiri bajta", ...pic(230, 2),
    lead: "Kad treba skakati na znak po rednom broju ili menjati redosled, tekst se raspakuje u <code>Vec&lt;char&gt;</code>. Tada je svako mesto iste širine.",
    pro: "letters[i] je i-ti znak, i dva znaka se lako zamene", con: "Četiri bajta po znaku, i prepisivanje u oba smera",
    article: [
      ["Koliko se plaća", `<p>Za tekst od samih engleskih slova niz je četiri puta veći, za slova od dva bajta dvaput. Test <code>four_bytes_for_every_char</code>: <code>čaša</code> je 6 bajtova kao tekst, a 16 kao niz.</p>`],
      ["Zašto se ne okreću bajtovi", `<p>Bajtovi znaka <code>č</code> bi okrenuti bili <code>8d c4</code>. Bajt koji počinje bitovima <code>10</code> ne može da bude prvi, pa rezultat ne bi bio ispravan tekst.</p>`],
      ["Ovde može i bez niza", `<p>Za samo okretanje je dovoljno <code>s.chars().rev().collect::&lt;String&gt;()</code>: znakovi mogu da se čitaju i od kraja. Niz vredi kad se na ista mesta vraća više puta, kao kod poređenja dva teksta tabelom ili izmene slova na zadatom mestu.</p>`],
      ["Zašto with_capacity", `<p>Broj znakova se ne zna bez prolaska kroz tekst, pa <code>collect</code> ne može da traži tačno mesto. Za pet slova je uzeo mesto za osam (test <code>collect_takes_more_room</code>). Ovde su znakovi prvo prebrojani, da bi slika bila bez viška. U običnom kodu je <code>collect</code> sasvim u redu.</p>`],
      ["Znak nije uvek ono što se vidi kao slovo", `<p><code>č</code> može da se zapiše i kao <code>c</code> iza koga ide posebna oznaka za kvačicu. To su dva znaka i tri bajta, a izgleda isto. Posle okretanja kvačica stoji ispred svog slova; test <code>one_letter_two_chars</code>. Ova stranica unos prvo svede na jedan znak po slovu.</p>`],
    ],
    frames({ text: t }) {
      const cs = [...t], n = cs.length, back = [...cs].reverse(), L = (o) => v("letters", `ptr, len ${n}, cap ${n}`, { to: "v", ...o }), N = (o) => v("n", n, o);
      const vec = (cells, o = {}) => ({ id: "v", title: `letters: ${n} × 4 bajta`, cells, cap: n, ...o });
      const text = { name: "tekst od s", fields: bytesOf(t).map((x) => ({ t: x, size: 1 })) }, wide = (list, o) => ({ name: "letters", fields: list.map((c) => ({ t: c, size: 4, ...o })) });
      return [
        begin("Prazan okvir. Tekst treba napisati unazad.", { bytes: [] }),
        { stack: [run(s(t, ON))], heap: [block(t)], count: [1, 0], bytes: [text], hl: [FROM], say: `Tekst je zbijen: ${some(len(t))}, a znakovi ne moraju da budu iste širine.` },
        { stack: [run(s(t), N(ON))], heap: [block(t)], count: [1, 0], bytes: [text], hl: ["let n = s.chars().count();"], say: `Znakova ima ${code(n)}. Za ovo je pročitan ceo tekst.` },
        { stack: [run(s(t), N(), v("letters", `ptr, len 0, cap ${n}`, { to: "v", ...ON }))], heap: [block(t), vec([])], count: [2, 0], bytes: [text], hl: ["Vec::with_capacity(n);"], say: `Drugi blok: mesto za ${some(n, "znak")} po četiri bajta, ukupno ${some(4 * n)}.` },
        { stack: [run(s(t), N(), L(ON))], heap: [block(t), vec(cs)], count: [2, 0], bytes: [text, wide(cs, ON)], hl: ["letters.extend(s.chars());"], say: `Svaki znak je pretvoren u redni broj. Uporedi dva reda bajtova: gore je početak i-tog znaka nepoznat, a dole je uvek na ${code("4 · i")}.` },
        { stack: [run(s(t), N(), L(ON))], heap: [block(t), vec(back, { on: span(0, n, "active") })], count: [2, 0], bytes: [text, wide(back, ON)], hl: ["letters.reverse();"], say: `Okretanje zamenjuje mesta iste širine, pa se nijedan znak ne raspadne. ${code("s")} je ostao kakav je bio.` },
        { stack: [], heap: [block(t, FREED), vec(back, FREED)], count: [2, 2], bytes: [], answer: back.join(""), hl: ["letters.iter().collect()"], say: `Znakovi se opet pakuju u UTF-8, u nov tekst za pozivaoca: ${code(back.join(""))}. Oba bloka iz funkcije su oslobođena.` },
      ];
    },
  };

  // ---------- greška ----------
  const ERR = "E0277: tekst ne može da se čita po rednom broju";
  const wrong = {
    id: "greska", tab: "5. E0277", name: "s[0]", file: "by_number", fails: "E0277", title: "Šta je na mestu 0, bajt ili slovo?", ...plain(270),
    lead: "<code>s[0]</code> bi moralo da znači ili prvi bajt ili prvi znak. Oba odgovora su nekome pogrešna, pa Rust ovaj zapis ne nudi.",
    pro: "Iz koda se uvek vidi da li su u pitanju bajtovi ili znakovi", con: "Duže se piše, i kad je tekst sigurno od običnih slova",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0277]: the type \`str\` cannot be indexed by \`{integer}\`</code>, uz napomenu <code>you can use \`.chars().nth()\` or \`.bytes().nth()\`</code>.</p>`],
      ["Šta napisati umesto toga", `<ul><li>Prvi znak: <code>s.chars().next()</code>. Vraća <code>Option&lt;char&gt;</code>, jer tekst može da bude prazan.</li><li>i-ti znak: <code>s.chars().nth(i)</code>. Svaki poziv čita od početka, pa je u petlji bolje jednom napraviti <code>Vec&lt;char&gt;</code>.</li><li>Bajt: <code>s.as_bytes()[i]</code>, kad je tekst sigurno od običnih slova i cifara.</li></ul>`],
      ["Zašto bar ne vrati bajt", `<p>Zato što bi radilo na svakom probnom tekstu od engleskih slova, a kod prvog <code>č</code> bi tiho dalo besmislicu. Bajt <code>c4</code>, pročitan sam kao znak, je <code>Ä</code>; test <code>a_lone_byte_is_another_letter</code>.</p>`],
    ],
    frames({ text: t }) {
      const c = [...t][0], n = size(c), u = units(c), alone = String.fromCodePoint(u[0]), HL = ["let first = s[0];"];
      return [
        begin("Prazan okvir."),
        { stack: [run(s(t, ON))], heap: [block(t)], count: [1, 0], hl: [FROM], say: `Tekst kao i do sada. Traži se ono na mestu 0.` },
        { stack: [run(s(t, BAD))], heap: [block(t)], count: [1, 0], error: ERR, hl: HL, say: `Prevodilac staje ovde. Sledeće dve slike pokazuju šta bi zapis mogao da znači.` },
        { stack: [run(s(t), v("first", u[0], BAD))], heap: [block(t, { on: { 0: "compare" } })], count: [1, 0], error: ERR, hl: HL, say: `Ako je to prvi bajt: stiže broj ${code(u[0])}. Do njega se dolazi odmah, ali to nije ${code(c)}. Pročitan sam kao znak bio bi ${code(alone)}.` },
        { stack: [run(s(t), v("first", `'${c}'`, { size: 4, ...ON }))], heap: [block(t, { on: span(0, n, "active") })], count: [1, 0], error: ERR, answer: "ne prevodi se: E0277", hl: ['format!("{first}")'], say: `Ako je to prvi znak: stiže ${code(c)}. Za mesto 0 je lako, ali bi ${code("s[1000]")} moralo da pročita hiljadu znakova pre njega, a ${code("[ ]")} svuda drugde znači skok u jednom koraku.` },
      ];
    },
  };

  LC.start({
    title: "Chars in UTF-8", group: "Heap", home: "memory/index.html", strict: true,
    summary: "Isti znak kao char od četiri bajta i kao jedan do četiri bajta u tekstu: sečenje usred slova, rez na granici i Vec<char>.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst", size: 10 }],
      presets: [{ label: "Slova č i š", values: { text: "čaša" } }, { label: "Znak od tri bajta", values: { text: "€50" } }, { label: "Šest slova", values: { text: "žućkas" } }],
      parse({ text }) {
        const t = text.trim().normalize("NFC");
        if (!/^[čćšđžČĆŠĐŽ€][a-zA-Z0-9čćšđžČĆŠĐŽ€]{1,5}$/.test(t)) throw new Error("Od 2 do 6 slova ili cifara, a prvi znak je č, ć, š, đ, ž ili €: inače drugi program ne bi pao.");
        return { text: t };
      },
      random(rnd) {
        const pick = (from) => [...from][Math.floor(rnd() * [...from].length)];
        return { text: pick("čćšđžŠ€") + Array.from({ length: 1 + Math.floor(rnd() * 5) }, () => pick("abk5čšž€")).join("") };
      },
      valid({ text }, answer, { id }) {
        const cs = [...text], euro = cs[0] === "€";
        return answer === { "jedan-znak": `${text.charCodeAt(0)} ${euro ? 3 : 2}`, panika: "pada: not a char boundary", "prva-dva": text.slice(0, 2), "vec-char": cs.reduceRight((out, c) => out + c, ""), greska: "ne prevodi se: E0277" }[id];
      },
    },
    scenes: [single, cutting, prefix, letters, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Bajt, znak i mesto u tekstu",
      verdict: () => `<table><thead><tr><th>treba ti</th><th>uzmi</th><th>šta se čita</th></tr></thead><tbody>
        <tr><td>veličina u memoriji</td><td><code>s.len()</code></td><td>samo broj sa stack-a</td></tr>
        <tr><td>broj znakova</td><td><code>s.chars().count()</code></td><td>ceo tekst</td></tr>
        <tr><td>prvih k znakova</td><td>zbir <code>len_utf8</code>, pa <code>&amp;s[..end]</code></td><td>samo prvih k</td></tr>
        <tr><td>najviše b bajtova</td><td><code>is_char_boundary</code>, unazad</td><td>najviše četiri mesta</td></tr>
        <tr><td>znak po rednom broju, mnogo puta</td><td><code>Vec&lt;char&gt;</code></td><td>jednom sve, posle skok</td></tr></tbody></table>
        <p>Tekst drži u <code>String</code>-u, a <code>Vec&lt;char&gt;</code> napravi samo za posao kome treba skakanje po mestima. Mesto za sečenje uzmi od metode koja ga vraća (<code>find</code>, <code>char_indices</code>), a ne iz glave.</p>`,
      article: [
        ["Kad su bajtovi dovoljni", `<p>Ako se traži običan znak, kao zarez ili nov red, sme da se ide po bajtovima: svi bajtovi dužih znakova su veći od 127, pa zarez nikad ne može da se nađe usred slova. Zato je rez na mestu koje vrati <code>find(',')</code> uvek ispravan.</p>`],
        ["Šta ovde nije rečeno", `<p>Brzina nije merena. Tabela kaže koliko se teksta pročita, a ne koliko to traje.</p>`],
        ["Povezane stranice", `<ul><li><a href="../string_slices/index.html"><b>String, &amp;str and bytes</b></a>: vlasnik i pogled, i zašto <code>len</code> nije broj slova.</li><li><a href="../vec_of_strings/index.html"><b>Vec of Strings</b></a>: više tekstova odjednom.</li><li><a href="../struct_layout/index.html"><b>Struct layout and padding</b></a>: traka bajtova za strukture.</li><li><a href="../../concepts/string.html"><b>String</b></a> i <a href="../../concepts/from-utf8.html"><b>from_utf8</b></a>: kao pojmovi.</li><li><a href="../panic_unwind/index.html"><b>Panic and unwinding</b></a>: šta se desi sa vlasnicima kad rez usred slova izazove paniku.</li><li><a href="../../rust_patterns/panic_or_result/index.html"><b>Panic or Result</b></a>: kad sečenje treba da vrati Option, a ne da pukne.</li><li><a href="../../rust_patterns/char_boundaries/index.html"><b>Char boundaries instead of byte indices</b></a>: koji poziv izabrati kad se tekst skraćuje na zadat broj bajtova.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/primitive.char.html#representation" target="_blank" rel="noopener">char: Representation</a>, <a href="https://doc.rust-lang.org/std/primitive.char.html#method.encode_utf8" target="_blank" rel="noopener">encode_utf8</a>, <a href="https://doc.rust-lang.org/std/primitive.str.html#method.is_char_boundary" target="_blank" rel="noopener">is_char_boundary</a> i <a href="https://doc.rust-lang.org/book/ch08-02-strings.html" target="_blank" rel="noopener">Storing UTF-8 Encoded Text with Strings</a>.</p>`],
      ],
    },
  });
})();
