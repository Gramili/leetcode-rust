// FromIterator and Extend for your own type: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const DEAL = 3, H = 326;

  // ---------- račun, bez scena ----------
  /** Doda red u korpu po pravilu „isti artikal, isti red“ i vrati koji je red promenjen. */
  const add = (basket, { name, pieces }) => {
    const at = basket.findIndex((l) => l.name === name);
    if (at < 0) return basket.push({ name, pieces }) - 1;
    basket[at] = { name, pieces: basket[at].pieces + pieces };
    return at;
  };
  const merged = (rows) => { const b = []; rows.forEach((r) => add(b, r)); return b; };
  const badOf = (rows) => rows.find((r) => r.bad);
  const line = (l) => `${l.name} ${l.pieces}${l.pieces >= DEAL ? " popust" : ""}`;
  const outcome = (basket, bad) => `${basket.map(line).join(", ")}; ${bad ? `odbijen red: ${bad.text}` : "primljeno sve"}`;
  /** Ispravna korpa: drugi spisak ulazi ceo ili nikako. */
  const right = ({ first, more }) => merged(badOf(more) ? first : [...first, ...more]);
  /** Tačan račun za red ispod crteža; predug spisak se samo prebroji. */
  const expected = (input) => { const all = `treba: ${right(input).map(line).join(", ")}`; return all.length <= 90 ? all : `treba redova na računu: ${right(input).length}, svaki artikal jednom`; };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  // ---------- zajednički crtež ----------
  const SX = (i, second) => (second ? 388 : 16) + i * 91;
  /** Dva spiska gore. `look(i, second)` daje stanje reda; redni broj ide kroz oba. */
  const lists = ({ first, more }, look) => [label("l0", 16, 20, "prvi spisak"), label("l1", 388, 20, "drugi spisak"),
    ...[first, more].flatMap((rows, s) => rows.map((r, i) => mark.cell(`r${s}_${i}`, SX(i, s), 28, 86, 34, r.text, { size: 12, state: look(i, s) })))];
  /** Redovi korpe; `state(i)` je stanje reda. */
  const basketRow = (key, y, lines, state) => lines.flatMap((l, i) => box(`${key}${i}`, { x: 16 + i * 91, y, w: 86, h: 48 }, `${l.name} ${l.pieces}`, { size: 12, lines: [l.pieces >= DEAL ? "popust" : "puna cena"], state: state(i) }));
  /** Kadar rešenja: { at: [spisak, red], path, step, vec, basket, on, note }. */
  const scenery = (path) => (f, input) => {
    const passed = (i, s) => f.end || s < f.at[0] || (s === f.at[0] && i < f.at[1]);
    const m = lists(input, (i, s) => (f.at && s === f.at[0] && i === f.at[1] ? (input[s ? "more" : "first"][i].bad ? "compare" : "active") : passed(i, s) ? "seen" : "idle"));
    const n = path.length, w = (728 - (n - 1) * 28) / n;
    path.forEach((t, k) => {
      const x = 16 + k * (w + 28), on = f.step?.includes(k);
      m.push(mark.cell(`p${k}`, x, 92, w, 34, t, { size: 13, state: on ? "active" : "idle" }));
      if (k) m.push(mark.link(`pw${k}`, x - 26, 109, x - 3, 109, { arrow: true, state: on ? "active" : "idle" }));
    });
    m.push(label("l2", 16, 82, "poziv"));
    if (f.vec) {
      m.push(label("l3", 16, 150, "Vec<Line> sa strane, još nije u korpi"));
      f.vec.forEach((r, i) => m.push(mark.cell(`v${i}`, 16 + i * 91, 158, 86, 32, `${r.name} ${r.pieces}`, { size: 12, state: f.dropped ? "ghost" : i === f.vec.length - 1 && !f.full ? "active" : "seen" })));
      if (!f.vec.length) m.push(mark.cell("v", 16, 158, 86, 32, "prazan", { size: 12, state: "ghost" }));
    }
    m.push(label("l4", 16, 216, f.basket ? "korpa" : "korpe još nema"));
    if (f.basket) m.push(...basketRow("b", 224, f.basket, (i) => (f.end ? (same(f.basket[i], right(input)[i]) ? "found" : "compare") : i === f.on ? "active" : f.twice?.includes(i) ? "compare" : "seen")));
    if (f.basket && !f.basket.length) m.push(mark.cell("b", 16, 224, 86, 48, "prazna", { size: 12, state: "ghost" }));
    m.push(mark.cell("note", 16, 284, 728, 32, f.note[0], { size: 13, state: f.note[1] }));
    return m;
  };
  const repeatedAt = (rows) => rows.map((r, i) => (rows.findIndex((x) => x.name === r.name) !== rows.findLastIndex((x) => x.name === r.name) ? i : -1)).filter((i) => i >= 0);
  const names = (rows) => code([...new Set(rows.map((r) => r.name))].join(", "));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Korpa nije isto što i spisak", height: 300,
    lead: "Kasa dobija očitane artikle u dva spiska: prvi pri dolasku, drugi kad se kupac vrati po još nešto. Od toga nastaje korpa, a iz nje račun.",
    article: [
      ["Šta se tačno traži", `
        <ol><li>Isti artikal u korpi stoji <b>jednom</b>, sa ukupnim brojem komada. Od tri komada ide popust.</li>
        <li>Drugi spisak se prima <b>ceo ili nikako</b>. Ako neki red ne može da se pročita, korpa ostaje kakva je bila, a prijavi se taj red.</li></ol>
        <p>Red je „artikal broj“, na primer „hleb 2“. Izlaz su redovi računa i, ako ga ima, odbijen red.</p>`],
      ["Zašto Vec nije dovoljan", `
        <p>Unutra jeste <code>Vec&lt;Line&gt;</code>, ali nije svaki <code>Vec&lt;Line&gt;</code> ispravna korpa. Onaj sa dva reda „hleb“ nije, i popust po njemu ne radi. Tip <code>Basket</code> postoji baš zato da bi to pravilo negde stajalo.</p>`],
      ["Odakle redovi stižu", `
        <p>Iz iteratora: čitanje teksta daje jedan po jedan red, i svaki može da ne uspe. Biblioteka za to ima <code>collect</code> i <code>extend</code>. Pitanje je kako da oni rade sa <b>našim</b> tipom, a da pravilo o ponavljanju ostane.</p>`],
    ],
    frames(input) {
      const { first, more } = input, bad = badOf(more), one = merged(first), lost = one.filter((l) => l.pieces >= DEAL && !first.some((r) => r.name === l.name && r.pieces >= DEAL));
      return [
        { step: 0, say: `Prvi spisak ima redova: ${code(first.length)}, a drugi: ${code(more.length)}. Isti artikal sme da se očita više puta, i na prvom i na drugom.` },
        { step: 1, say: `Kad se prvi spisak samo prepiše, korpa ima isto toliko redova. Popust se računa po redu, od ${code(DEAL)} komada.` },
        { step: 2, say: one.length < first.length ? `Po pravilu isti artikal ide u jedan red, pa ih je ${code(one.length)}.${lost.length ? ` Tek sada se vidi popust za: ${names(lost)}.` : " Popust ovog puta ne menja, ali broj redova menja."}` : `Po pravilu isti artikal ide u jedan red. U prvom spisku ponavljanja nema, pa korpa ovog puta izgleda isto.` },
        { step: 3, say: bad ? `Drugi spisak ima red ${code(bad.text)}, a to nije „artikal broj“. Ceo spisak se zato vraća na ponovno očitavanje, i ništa iz njega ne sme da ostane u korpi.` : `Drugi spisak je ispravan, i ceo ulazi u istu korpu, po istom pravilu.` },
        { step: 4, answer: outcome(right(input), bad), say: `Ovo je tačan ishod. Oba pravila su o <b>korpi</b>, a spisak o njima ne zna ništa. Pitanje je ko ih sprovodi kad redovi stižu odjednom.` },
      ];
    },
    draw({ step }, input) {
      const { first, more } = input, bad = badOf(more), m = lists(input, (i, s) => (s ? (step < 3 ? "idle" : more[i].bad ? "compare" : bad ? "ghost" : step === 3 ? "active" : "seen") : step === 1 ? "active" : step ? "seen" : "idle"));
      if (step >= 1) m.push(label("a", 16, 94, "prvi spisak, prepisan red po red"), ...basketRow("a", 102, first, (i) => (step > 1 && repeatedAt(first).includes(i) ? "compare" : "seen")));
      if (step >= 2) m.push(label("b", 16, 182, step === 4 ? "korpa posle oba spiska" : "korpa: isti artikal u jednom redu"), ...basketRow("b", 190, step === 4 ? right(input) : merged(first), () => (step === 4 ? "found" : "active")));
      if (step >= 3) m.push(mark.cell("note", 16, 256, 728, 32, bad ? `odbijen red: ${bad.text}, pa drugi spisak ne ulazi` : "drugi spisak je primljen ceo", { size: 13, state: step === 4 ? "found" : bad ? "compare" : "active" }));
      return m;
    },
  };

  /** Provera drugog spiska u Vec: dodaje kadrove i vraća loš red ili undefined. */
  const check = (f, more, basket) => {
    const vec = [], hl = ["let refused = match rows(more).collect::<Result<Vec<_>, _>>() {"];
    for (const [i, r] of more.entries()) {
      if (r.bad) {
        f.push({ at: [1, i], step: [0], vec: [...vec], dropped: true, basket: [...basket], note: [`${r.text}: Err, ceo drugi spisak se odbacuje`, "compare"], hl: [...hl, "Err(bad) => Some(bad),"], say: `${code(r.text)} ne može da se pročita. ${code("collect")} staje i vraća ${code("Err")}, a započeti ${code("Vec")} nestaje. Korpu niko nije ni dotakao.` });
        return r;
      }
      vec.push(r);
      f.push({ at: [1, i], step: [0], vec: [...vec], basket: [...basket], note: [`${r.text}: pročitano, čeka sa strane`, "active"], hl, say: i ? `I ${code(r.text)} je ispravan, pa čeka sa ostalima.` : `Drugi spisak se prvo ceo pročita u običan ${code("Vec")}. ${code(r.text)} je ispravan, ali još ne ulazi u korpu.` });
    }
  };

  // ---------- 1. Vec pa omotač ----------
  const vecFirst = {
    id: "vec", tab: "1. Vec, pa korpa", name: "collect u Vec, pa omotač", file: "vec_first", title: "Gotov spisak proglašen korpom", height: H,
    lead: "<code>collect</code> ne zna za <code>Basket</code>, ali zna za <code>Vec</code>. Zato se prvo skupi <code>Vec</code>, a onda se stavi u polje korpe. Pravilo iz <code>add</code> tako niko ne pozove.",
    pro: "Nijedan red više u tipu; čitanje sa greškama je već ispravno", con: "Korpa može da se napravi i mimo pravila, i ništa na to ne upozori",
    article: [
      ["Kako se do ovoga dođe", `
        <p>Prvo se proba <code>collect</code> u korpu, i prevodilac to odbije:</p>
        <pre><code>error[E0277]: a value of type \`Basket\` cannot be built from an iterator
              over elements of type \`Line\`
help: the trait \`FromIterator&lt;Line&gt;\` is not implemented for \`Basket\`</code></pre>
        <p>Jedino polje korpe je <code>Vec&lt;Line&gt;</code>, a u njega <code>collect</code> ume. Jedan red dalje je <code>Basket { lines }</code>, i sve se prevodi.</p>`],
      ["Gde tačno pukne", `
        <p>U redu <code>let mut basket = Basket { lines };</code>. Pravilo „isti artikal, isti red“ je u metodi <code>add</code>, a ona ovde nije pozvana. Drugi spisak prolazi kroz <code>add</code>, pa radi kako treba. Zato greška zavisi od toga <b>kada</b> je artikal ponovljen.</p>`],
      ["Isti prečac predlaže i poruka", `
        <p>Ko umesto petlje proba <code>basket.extend(checked)</code>, dobije E0599, i uz njega savet:</p>
        <pre><code>help: one of the expressions' fields has a method of the same name
   |
   |     basket.lines.extend(checked);
   |            ++++++</code></pre>
        <p>To se prevodi, a zaobilazi <code>add</code> i u drugom spisku. Prevodilac vidi da polje ima metodu tog imena, a za pravilo ne može da zna.</p>`],
      ["Privatno polje pomaže samo spolja", `
        <p><code>lines</code> je privatno, pa ovo ne može da se napiše iz drugog modula. Unutar istog fajla može. Greška je u kodu samog tipa, i zato je lako promakne; vidi <a href="../private_fields/index.html">Private fields for invariants</a>.</p>`],
    ],
    frames(input) {
      const { first, more } = input, f = [], vec = [];
      first.forEach((r, i) => { vec.push(r); f.push({ at: [0, i], step: [0], vec: [...vec], note: [`${r.text}: pročitano u Vec`, "active"], hl: ["let lines = rows(first).collect::<Result<Vec<_>, _>>()?;"], say: i ? `${code(r.text)} staje iza prethodnih.` : `${code("collect")} skuplja redove u ${code("Vec<Line>")}, jer za korpu ne zna. Prvi je ${code(r.text)}.` }); });
      const basket = first.map(({ name, pieces }) => ({ name, pieces })), twice = repeatedAt(first);
      f.push({ at: [0, first.length], step: [1], basket: [...basket], twice, note: [twice.length ? "Basket { lines }: isti artikal je u više redova" : "Basket { lines }: pravilo nije provereno, ali je slučajno ispunjeno", twice.length ? "compare" : "seen"], hl: ["let mut basket = Basket { lines };"], say: twice.length ? `Ceo ${code("Vec")} postaje korpa u jednom potezu. ${code("add")} nije pozvan, pa se ponavlja: ${names(twice.map((i) => first[i]))}.` : `Ceo ${code("Vec")} postaje korpa u jednom potezu. ${code("add")} nije pozvan, a korpa je ispravna samo zato što se u prvom spisku ništa ne ponavlja.` });
      const bad = check(f, more, basket);
      if (!bad) more.forEach((r, i) => { const on = add(basket, r); f.push({ at: [1, i], step: [2], vec: more, full: true, basket: [...basket], on, note: [`add(${r.text})`, "active"], hl: ["basket.add(line);"], say: `Provereni redovi ulaze kroz ${code("add")}. ${code(r.name)} sada ima ${code(basket[on].pieces)}.` }); });
      const ok = same(basket, right(input));
      f.push({ end: true, basket, note: [ok ? "ovog puta je tačno" : expected(input), ok ? "found" : "compare"], hl: ["Ok((basket.bill(), refused))"], answer: outcome(basket, bad), say: ok ? `Račun je tačan. Da se u prvom spisku ponovio artikal, ne bi bio, a kod bi izgledao isto.` : `Račun nije tačan. ${bad ? "Drugi spisak je ispravno odbijen, ali " : ""}${bad ? "prvi" : "Prvi"} spisak je ušao bez pravila, pa isti artikal stoji na više mesta i popust se računa za svako posebno.` });
      return f;
    },
    draw: scenery(["collect u Vec", "Basket { lines }", "petlja: add"]),
  };

  // ---------- 2. petlja ----------
  const loop = {
    id: "petlja", tab: "2. Petlja sa add", name: "Petlja sa add", file: "add_loop", title: "Pravilo važi, a pola spiska ostane", height: H,
    lead: "Prazna korpa, pa petlja koja svaki red čita i odmah dodaje. Pravilo o ponavljanju je sada uvek poštovano. Nevolja nastaje kad se loš red nađe u sredini.",
    pro: "Kratko i jasno, bez ijednog trait-a; svaki red prolazi kroz add", con: "Čitanje i upis su pomešani, pa odbijen spisak ostavi svoje prve redove u korpi",
    article: [
      ["Šta je popravljeno", `
        <p>U korpu se ulazi samo kroz <code>add</code>. Isti artikal zato ne može da se nađe u dva reda, ma kojim redom stigao.</p>`],
      ["Gde tačno pukne", `
        <p>U redu <code>basket.add(row?);</code>. Upitnik izađe iz funkcije na prvom lošem redu, a korpa je pozajmljena sa <code>&amp;mut</code> i već izmenjena. Pozivalac dobije <code>Err</code>, i sa njim korpu u kojoj je deo odbijenog spiska.</p>
        <p>Kod prvog spiska to ne smeta: greška ide dalje, i korpa nestane. Ista funkcija je dakle ispravna za pravljenje, a pogrešna za dopunu.</p>`],
      ["Može li petlja da se popravi", `
        <p>Može. Prvo skupi sve u <code>Result&lt;Vec&lt;_&gt;, _&gt;</code>, pa onda dodaj. Tada je to treće rešenje bez dva <code>impl</code> bloka. Razlika je što petlja dozvoljava oba redosleda, a <code>extend</code> prima samo gotove redove, pa provera mora da bude pre njega.</p>`],
      ["Šta petlja ne može", `
        <p>Biblioteka ne zna za <code>add</code>. Ne rade <code>collect</code>, <code>partition</code> ni <code>unzip</code> u korpu, ni <code>collect</code> u <code>Result&lt;Basket, _&gt;</code>. Svako mesto koje ima iterator redova piše svoju petlju.</p>`],
    ],
    frames(input) {
      const basket = [], f = [{ at: [0, -1], step: [], basket: [], note: ["korpa postoji, prazna", "active"], hl: ["let mut basket = Basket::default();"], say: `Korpa se napravi prazna, a funkcija ${code("scan")} je puni red po red.` }];
      const scan = (rows, s) => {
        for (const [i, r] of rows.entries()) {
          if (r.bad) {
            f.push({ at: [s, i], step: [1], basket: [...basket], note: [`${r.text}: upitnik izlazi iz funkcije`, "compare"], hl: ["basket.add(row?);", "let refused = scan(&mut basket, more).err();"], say: `${code(r.text)} ne može da se pročita, i ${code("?")} prekida petlju. ${i ? `Redova iz ovog spiska koji su već u korpi: ${code(i)}. Niko ih ne vraća.` : `Pre njega iz ovog spiska nije ušlo ništa, pa ovog puta nema štete.`}` });
            return r;
          }
          const on = add(basket, r);
          f.push({ at: [s, i], step: [0, 1, 2], basket: [...basket], on, note: [`add(${r.text})`, "active"], hl: ["basket.add(row?);", basket[on].pieces === r.pieces ? "None => self.lines.push(new)," : "Some(same) => same.pieces += new.pieces,"], say: basket[on].pieces === r.pieces ? `${code(r.name)} još nije u korpi, pa dobija svoj red.` : `${code(r.name)} je već u korpi, pa se komadi saberu: ${code(basket[on].pieces)}.${s && i === 0 ? " Red je iz drugog spiska, a ostatak tog spiska još nije ni pročitan." : ""}` });
        }
      };
      scan(input.first, 0);
      const bad = scan(input.more, 1), ok = same(basket, right(input));
      f.push({ end: true, basket, note: [ok ? "račun je tačan" : expected(input), ok ? "found" : "compare"], hl: ["Ok((basket.bill(), refused))"], answer: outcome(basket, bad), say: ok ? `Račun je tačan. ${bad ? "Loš red je bio prvi u spisku, i samo zato ništa nije ostalo." : "Loših redova nije bilo, pa se mešanje čitanja i upisa ne vidi."}` : `Spisak je prijavljen kao odbijen, a deo njega je na računu. Kad se ponovo očita, ti artikli će biti naplaćeni dvaput.` });
      return f;
    },
    draw: scenery(["pročitaj red", "row?", "basket.add"]),
  };

  // ---------- 3. FromIterator i Extend ----------
  const fromIter = {
    id: "collect", tab: "3. FromIterator", name: "FromIterator preko Extend", file: "from_iter", title: "collect ume da napravi korpu", height: H, best: true,
    lead: "Dva kratka <code>impl</code> bloka: <code>Extend</code> dopunjava korpu kroz <code>add</code>, a <code>FromIterator</code> napravi praznu i pozove <code>Extend</code>. Posle toga <code>collect</code> i <code>extend</code> rade kao nad zbirkama iz biblioteke.",
    pro: "Pravilo je na jednom mestu za sve ulaze, a collect u Result napravi celu korpu ili nijednu", con: "Dva bloka više, a dodavanje koje sme da ne uspe ne može da se izrazi",
    article: [
      ["Ko šta radi", `
        <ul><li><b><code>add</code></b> zna pravilo.</li>
        <li><b><code>extend</code></b> prima bilo šta što se može obići, i svaki red preda <code>add</code>.</li>
        <li><b><code>from_iter</code></b> napravi praznu korpu i pozove <code>extend</code>. Njega zove <code>collect</code>, kad povratni tip kaže <code>Basket</code>.</li></ul>
        <p>Pravilo je zato i dalje napisano jednom. Da je <code>from_iter</code> radio nešto svoje, nova i dopunjena korpa bi mogle da se razlikuju.</p>`],
      ["Odakle Result&lt;Basket, _&gt;", `
        <p>To nismo napisali. Biblioteka ima <code>FromIterator&lt;Result&lt;A, E&gt;&gt;</code> za <code>Result&lt;V, E&gt;</code>, za svaki <code>V</code> koji ume da nastane od <code>A</code>. Čim to ume <code>Basket</code>, radi i ovo, a isto važi i za <code>Option</code>. Kako <code>collect</code> staje na prvoj grešci, prikazuje <a href="../collect_result/index.html">Collect into Result</a>.</p>`],
      ["Zašto drugi spisak ide preko Vec-a", `
        <p><code>extend</code> vraća <code>()</code>, dakle ne ume da kaže da nešto nije uspelo. Zato i ne prima ishode: <code>basket.extend(rows(more))</code> je E0271, jer je očekivan <code>Line</code>, a stiže <code>Result&lt;Line, BadRow&gt;</code>. Tip nas natera da prvo proverimo, a proveri treba mesto gde će redovi sačekati. To je cena pravila „ceo ili nikako“.</p>`],
      ["Zamke", `
        <ul><li><b>Krug.</b> <code>from_iter</code> koji u telu napiše <code>items.into_iter().collect()</code> zove sam sebe. Prevodi se bez upozorenja, a program padne uz <i>stack overflow</i>.</li>
        <li><b><code>flatten()</code> umesto provere.</b> <code>basket.extend(rows(more).flatten())</code> se prevodi, i loše redove tiho izbaci. Vidi sliku u tabu „Dublje“.</li>
        <li><b>Ime tipa.</b> <code>collect</code> mora da zna šta pravi. <code>Result&lt;Basket, _&gt;</code> je ovde obavezan deo.</li>
        <li><b>Neočekivano pravilo.</b> Ko vidi <code>collect</code>, ne vidi da se redovi spajaju. Napiši to iznad tipa, kao ovde.</li></ul>`],
      ["Složenost", `<p>Svaki red traži svoj artikal kroz celu korpu, pa je to najviše redova puta artikala. Isto važi svuda gde se zove <code>add</code>. Za velike korpe unutra bi išla mapa, a <code>collect</code> kod pozivaoca bi ostao isti.</p>`],
    ],
    frames(input) {
      const { first, more } = input, basket = [], f = [];
      f.push({ at: [0, -1], step: [0, 1], basket: [], note: ["collect vidi tip Basket i zove from_iter, a on kreće od prazne", "active"], hl: ["let mut basket = rows(first).collect::<Result<Basket, _>>()?;", "let mut basket = Basket::default();"], say: `U ${code("collect")} piše ${code("Basket")}, pa se zove naš ${code("from_iter")}. On napravi praznu korpu i preda redove metodi ${code("extend")}.` });
      first.forEach((r, i) => { const on = add(basket, r), fresh = basket[on].pieces === r.pieces; f.push({ at: [0, i], step: [2, 3], basket: [...basket], on, note: [`add(${r.text})`, "active"], hl: ["self.add(line);", fresh ? "None => self.lines.push(new)," : "Some(same) => same.pieces += new.pieces,"], say: fresh ? `${code(r.name)} dobija svoj red.` : `${code(r.name)} je već u korpi, pa se komadi saberu: ${code(basket[on].pieces)}. Pravilo važi i kad korpa tek nastaje.` }); });
      const bad = check(f, more, basket);
      if (!bad) more.forEach((r, i) => { const on = add(basket, r); f.push({ at: [1, i], step: [2, 3], vec: more, full: true, basket: [...basket], on, note: [`extend, pa add(${r.text})`, "active"], hl: ["basket.extend(checked);", "self.add(line);"], say: i ? `${code(r.name)} sada ima ${code(basket[on].pieces)}.` : `Svi redovi su provereni, i tek sada ${code("extend")} menja korpu. ${code(r.name)} ima ${code(basket[on].pieces)}.` }); });
      f.push({ end: true, basket, note: [bad ? `odbijen red: ${bad.text}; korpa je kao posle prvog spiska` : "oba spiska su u korpi, po istom pravilu", "found"], hl: ["Ok((basket.bill(), refused))"], answer: outcome(basket, bad), say: bad ? `Račun je tačan: prvi spisak je ceo unutra, a od drugog nema ničega.` : `Račun je tačan. Nova korpa i dopuna su prošle kroz isti ${code("add")}.` });
      return f;
    },
    draw: scenery(["collect", "from_iter", "extend", "add"]),
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: FromIterator preko Extend",
    verdict: () => `<p>Na početnom primeru tri rešenja daju tri računa. Umotan <code>Vec</code> ima hleb u dva reda i bez popusta. Petlja naplati mleko iz odbijenog spiska. Samo treće poštuje oba pravila, i to zato što pravilo o ponavljanju stoji ispod svakog ulaza u korpu, a <code>extend</code> ne prima neproverene redove.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad se korpa puni na jednom mestu. Petlja od tri reda je tada kraća od dva <code>impl</code> bloka, i svako je razume. Samo prvo proveri redove, pa ih dodaj.</li>
      <li><b>Kad samo dodavanje sme da ne uspe,</b> recimo korpa sa najviše deset artikala. <code>extend</code> nema kako da vrati grešku. Tada je bolja metoda <code>try_add</code> koja vraća <code>Result</code>.</li>
      <li><b>Kad ima više razumnih načina da se skupi.</b> Ako negde treba spajati, a negde ne, metode sa imenom kažu više od golog <code>collect</code>.</li>
      <li><b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>Vec, pa korpa</th><th>petlja</th><th>FromIterator i Extend</th></tr></thead><tbody>
        <tr><td>najviše 20 komada po artiklu</td><td>u <code>add</code>, a prvi spisak ga preskoči</td><td>u <code>add</code></td><td>u <code>add</code></td></tr>
        <tr><td>unutra <code>HashMap</code> umesto <code>Vec</code></td><td>menja se i pravljenje korpe</td><td>menjaju se polje, <code>add</code> i <code>bill</code></td><td>menjaju se polje, <code>add</code> i <code>bill</code></td></tr>
        <tr><td>hrana u jednu korpu, ostalo u drugu</td><td>dva <code>Vec</code>-a, pa dva omotača</td><td>petlja sa grananjem</td><td><code>partition</code>, jedan poziv</td></tr>
        <tr><td>treći izvor redova, naručeno preko mreže</td><td>opet izbor: omotač ili <code>add</code></td><td>još jedan poziv petlje</td><td><code>collect</code> ili <code>extend</code></td></tr>
        <tr><td>dodavanje sme da bude odbijeno</td><td>petlja sa proverom</td><td>upitnik i u petlji</td><td><code>extend</code> ne može; treba posebna metoda</td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <ul><li>Šta je ponavljanje, i tamo odlučuje tip: isti parovi u <code>Vec</code> ostanu oba, a u <code>HashMap</code> ostane poslednja vrednost. <code>extend</code> nad mapom postojeći ključ prepiše.</li>
        <li><code>String</code> nastaje i od <code>char</code> i od <code>&amp;str</code>: jedan tip sme da ima više <code>FromIterator</code> blokova, za različite članove.</li>
        <li><code>Vec&lt;u32&gt;</code> se dopunjava i sa <code>&amp;[2, 3]</code>, jer ima i <code>Extend&lt;&amp;T&gt;</code> za tipove koji su <code>Copy</code>.</li></ul>
        <p>Sve tri tvrdnje su u testu <code>the_target_decides_about_repeats</code>. Da zbirke treba da imaju oba trait-a, savetuju i <a href="https://rust-lang.github.io/api-guidelines/interoperability.html#collections-implement-fromiterator-and-extend-c-collect" target="_blank" rel="noopener">Rust API Guidelines</a>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>From&lt;Vec&lt;Line&gt;&gt;</code>.</b> Ispravan je ako u sebi zove <code>extend</code>, ali traži da <code>Vec</code> već postoji. <code>collect</code> prima svaki iterator.</li>
        <li><b><code>fold</code>.</b> <code>rows.fold(Basket::default(), …)</code> je petlja u jednom izrazu, i piše se na svakom mestu iznova.</li>
        <li><b>Prihvatanje ispravnih redova uz spisak loših.</b> Drugo pravilo, a ne drugi oblik; prikazuje ga <a href="../collect_errors/index.html">Collect all errors</a>.</li>
        <li><b>Rezervisanje mesta po <code>size_hint</code>.</b> Broj redova ovde nije broj artikala, pa bi procena bila gornja granica.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const C = { rule: { x: 594, y: 104, w: 150, h: 54 }, ext: { x: 384, y: 104, w: 170, h: 54 }, from: { x: 194, y: 104, w: 150, h: 54 }, coll: { x: 16, y: 36, w: 138, h: 48 }, res: { x: 16, y: 174, w: 138, h: 48 }, part: { x: 194, y: 196, w: 150, h: 48 } };
  const doors = {
    label: "Koliko ulaza u korpu dobije jedno pravilo", height: 256,
    frames: () => [
      { n: 0, say: "Pravilo je u <code>add</code>. Dok postoji samo ono, svaki izvor redova piše svoju petlju." },
      { n: 1, say: "<code>Extend</code> je jedna petlja, napisana u samom tipu. Prima niz, iterator, mapu, sve što se može obići." },
      { n: 2, say: "<code>FromIterator</code> je prazna korpa i poziv <code>extend</code>. Time radi <code>collect</code> u <code>Basket</code>." },
      { n: 3, say: "Ovo nismo pisali: <code>collect</code> u <code>Result&lt;Basket, _&gt;</code>. Biblioteka ga ima za svaki tip koji ima <code>FromIterator</code>." },
      { n: 4, say: "Ni ovo: <code>partition</code> i <code>unzip</code> traže samo <code>Default</code> i <code>Extend</code>. Svi putevi završavaju u istom <code>add</code>." },
    ],
    draw({ n }) {
      const m = [], st = (k) => (n === k ? "active" : "seen"), node = (key, k, t, l) => n >= k && m.push(...box(key, C[key], t, { size: 13, lines: [l], state: k === 0 ? "found" : st(k) }));
      node("rule", 0, "add", "pravilo"); node("ext", 1, "extend", "impl Extend"); node("from", 2, "from_iter", "FromIterator");
      node("coll", 2, "collect", "u Basket"); node("res", 3, "collect", "u Result"); node("part", 4, "partition", "i unzip");
      const w = (key, k, a, b) => n >= k && m.push(...wire(key, C[a], C[b], { state: st(k) }));
      w("w1", 1, "ext", "rule"); w("w2", 2, "from", "ext"); w("w3", 2, "coll", "from"); w("w4", 3, "res", "from"); w("w5", 4, "part", "ext");
      m.push(label("c", 384, 26, "naše"), label("d", 594, 26, `ulaza bez petlje: ${[0, 1, 2, 3, 5][n]}`));
      return m;
    },
  };
  const WAYS = [["for row in rows { add(row?) }", "petlja"], ["extend(rows.flatten())", "flatten"], ["extend(rows.collect()?)", "provera"]];
  const three = {
    label: "Tri načina da drugi spisak uđe u korpu", height: 270,
    frames({ more }) {
      const at = more.findIndex((r) => r.bad), bad = more[at], good = more.filter((r) => !r.bad).length;
      return [
        { n: 0, say: `Drugi spisak iz unosa ima redova: ${code(more.length)}.${bad ? ` Loš je ${code(bad.text)}.` : " Svi su ispravni."}` },
        { n: 1, say: bad ? `Petlja sa upitnikom stane na lošem redu. Pre njega je u korpu ušlo redova: ${code(at)}. Greška se prijavi${at ? ", ali korpa je već promenjena" : ""}.` : `Petlja sa upitnikom unese sve. Razlika bi se videla tek uz loš red.` },
        { n: 2, say: bad ? `${code("Result")} može da se obiđe kao zbirka od nula ili jednog člana, pa ga ${code("flatten")} otpakuje, a ${code("Err")} preskoči. Ušlo je redova: ${code(good)}, i niko ne sazna da nešto fali.` : `${code("flatten")} otpakuje svaki ${code("Ok")}. Ni on ne pokazuje šta bi uradio sa greškom: preskočio bi je bez reči.` },
        { n: 3, say: bad ? `Prvo ${code("collect")} u ${code("Result<Vec<_>, _>")}. Loš red ga zaustavi pre nego što ${code("extend")} uopšte krene, pa u korpi nema ničega iz ovog spiska, a greška je prijavljena.` : `Prvo ${code("collect")} u ${code("Result<Vec<_>, _>")}, pa ${code("extend")}. Uđe isto što i kod druga dva, ali tek kad je sve provereno.` },
      ];
    },
    draw({ n }, { more }) {
      const at = more.findIndex((r) => r.bad), m = [label("h0", 16, 22, "drugi spisak"), label("h1", 296, 92, "ušlo u korpu"), label("h2", 670, 92, "greška")];
      more.forEach((r, i) => m.push(mark.cell(`r${i}`, 16 + i * 91, 30, 86, 32, r.text, { size: 12, state: r.bad ? "compare" : "seen" })));
      WAYS.forEach(([t], k) => {
        const y = 102 + k * 54, on = n === k + 1, inside = more.filter((r, i) => !r.bad && (at < 0 || k === 1 || (k === 0 && i < at))), wrong = at >= 0 && inside.length > 0;
        m.push(mark.cell(`w${k}`, 16, y, 264, 40, t, { size: 13, state: on ? "active" : n > k ? "seen" : "idle" }));
        if (n <= k) return;
        inside.forEach((r, i) => m.push(mark.cell(`i${k}_${i}`, 296 + i * 91, y, 86, 40, r.text, { size: 12, state: wrong ? "compare" : "found" })));
        if (!inside.length) m.push(mark.cell(`i${k}`, 296, y, 86, 40, "ništa", { size: 12, state: "found" }));
        m.push(mark.cell(`e${k}`, 670, y, 74, 40, at < 0 ? "nema" : k === 1 ? "tiho" : "Err", { size: 13, state: at < 0 ? "idle" : k === 1 ? "compare" : "found" }));
      });
      return m;
    },
  };

  LC.start({
    title: "FromIterator and Extend for your own type", group: "Iterators", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "collect i extend u sopstvenu zbirku, sa pravilom na jednom mestu; collect u Result napravi celu ili nijednu.",
    input: {
      fields: [{ id: "first", label: "prvi spisak", size: 28 }, { id: "more", label: "drugi spisak", size: 28 }],
      presets: [
        { label: "Loš red na kraju", values: { first: "hleb 2, mleko 1, hleb 1", more: "mleko 2, so x" } },
        { label: "Sve ispravno", values: { first: "hleb 2, mleko 1, hleb 1", more: "mleko 2, so 1" } },
        { label: "Bez ponavljanja", values: { first: "hleb 2, ulje 1", more: "so 4" } },
        { label: "Loš red na početku", values: { first: "voda 1, voda 1, voda 1", more: "sir, hleb 1" } },
      ],
      parse({ first, more }) {
        const read = (text, what) => {
          const rows = text.split(",").map((r) => r.trim());
          if (rows.length > 4) throw new Error(`${what}: najviše četiri reda.`);
          return rows.map((text) => {
            if (!/^[\p{L}\d]+( [\p{L}\d]+)*$/u.test(text) || text.length > 9) throw new Error(`${what}: „${text}“ treba da ima od jednog do devet slova, cifara i razmaka.`);
            const m = /^(\S+) (\d+)$/.exec(text);
            if (m && !/^[1-9]\d?$/.test(m[2])) throw new Error(`${what}: „${text}“ treba da ima od 1 do 99 komada.`);
            return m ? { text, name: m[1], pieces: Number(m[2]) } : { text, bad: true };
          });
        };
        const a = read(first, "Prvi spisak"), b = read(more, "Drugi spisak"), bad = badOf(a);
        if (bad) throw new Error(`Prvi spisak: „${bad.text}“ nije „artikal broj“. Loš red ovde može da bude samo u drugom.`);
        return { first: a, more: b };
      },
      random(rnd) {
        const pick = (list) => list[Math.floor(rnd() * list.length)];
        const row = () => { const name = pick(["hleb", "mleko", "so", "ulje"]), pieces = 1 + Math.floor(rnd() * 4); return { text: `${name} ${pieces}`, name, pieces }; };
        const some = (make) => Array.from({ length: 1 + Math.floor(rnd() * 4) }, make);
        return { first: some(row), more: some(() => (rnd() < 0.2 ? { text: pick(["so x", "sir", "hleb 4OO"]), bad: true } : row())) };
      },
      // Napisano bez scena: koji redovi stignu do korpe, pa zbir po artiklu.
      valid({ first, more }, answer, { id }) {
        const at = more.findIndex((r) => r.bad), taken = at < 0 ? more : id === "petlja" ? more.slice(0, at) : [], sums = new Map();
        // Umotan Vec zadrži redove prvog spiska; dopuna ide na prvi red sa istim imenom.
        const keys = first.map((r, i) => (id === "vec" ? `${i}` : r.name)), into = (r) => (id === "vec" ? String(Math.max(first.findIndex((x) => x.name === r.name), -1)) : r.name);
        first.forEach((r, i) => sums.set(keys[i], [r.name, (sums.get(keys[i])?.[1] ?? 0) + r.pieces]));
        taken.forEach((r) => { const k = into(r) === "-1" ? `+${r.name}` : into(r); sums.set(k, [r.name, (sums.get(k)?.[1] ?? 0) + r.pieces]); });
        return answer === `${[...sums.values()].map(([n, p]) => `${n} ${p}${p > 2 ? " popust" : ""}`).join(", ")}; ${at < 0 ? "primljeno sve" : `odbijen red: ${more[at].text}`}`;
      },
    },
    scenes: [task, vecFirst, loop, fromIter],
    compare,
    deep: {
      figures: { Struktura: doors, Rešenje: three },
      article: [
        ["Problem", `
          <p>Zbirka sa sopstvenim pravilom ima metodu <code>add</code>, a podaci stižu kao iterator. Između ta dva mora da stoji petlja. Ako je piše pozivalac, svako je napiše malo drugačije: neko preskoči pravilo, a neko ostavi pola posla.</p>`],
        ["Rešenje", `
          <p>Petlja se napiše jednom, u tipu, kao <code>Extend</code>, a <code>FromIterator</code> se osloni na nju. Slika ispod uzima drugi spisak iz unosa i pokazuje da ni tada nije svejedno <b>šta</b> se preda metodi <code>extend</code>.</p>`],
        ["Analogija", `
          <p>Magacin sa jednim prijemnim mestom. Roba može da stigne kamionom, kolima ili peške, ali svaka kutija prolazi kroz isti sto, gde se ista roba slaže na istu policu. Umotan <code>Vec</code> je kamion koji je ušao na sporedna vrata.</p>`],
        ["Struktura", `
          <p>Tri dela su naša, a ostalo dolazi iz biblioteke. Brojač gore desno kaže koliko poziva ume da napuni korpu bez petlje kod pozivaoca: <code>extend</code>, <code>collect</code>, <code>collect</code> u <code>Result</code>, <code>partition</code> i <code>unzip</code>.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Tip je zbirka, i članovi joj stižu iz iteratora sa više mesta.</li>
          <li>Zbirka ima pravilo koje mora da važi za svaki član: bez ponavljanja, uređeno, sa brojačem.</li>
          <li>Tip je javan, pa korisnik očekuje da radi <code>collect</code>.</li>
          <li><b>Ne:</b> kad tip nije zbirka. <code>collect</code> u podešavanja ili u vezu ka serveru niko ne bi očekivao.</li>
          <li><b>Ne:</b> kad dodavanje člana sme da ne uspe.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>Pravilo stavi u jednu metodu koja dodaje jedan član.</li>
          <li><code>impl Extend&lt;Line&gt;</code>: petlja koja zove tu metodu.</li>
          <li><code>impl FromIterator&lt;Line&gt;</code>: prazna zbirka, <code>extend</code>, vrati je. Ne zovi <code>collect</code> u isti tip.</li>
          <li>Dodaj <code>Default</code>, pa rade i <code>partition</code> i <code>unzip</code>.</li>
          <li>Napiši test sa ponovljenim članom, i kroz <code>collect</code> i kroz <code>extend</code>, i uporedi ishode.</li>
          <li>Suprotan smer, obilazak zbirke, je <a href="../into_iterator/index.html"><code>IntoIterator</code></a>.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> hleb iz istog spiska uvek završi u jednom redu, ma kojim putem stigao.</li>
          <li><b>Za:</b> <code>Result&lt;Basket, BadRow&gt;</code> znači „cela korpa ili razlog“, bez ijednog reda koda za to.</li>
          <li><b>Protiv:</b> <code>collect</code> kod pozivaoca ne otkriva da se redovi spajaju.</li>
          <li><b>Protiv:</b> <code>extend</code> ne vraća ništa, pa proveru mora da uradi pozivalac, pre njega.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../into_iterator/index.html"><b>IntoIterator for your own type</b></a>: od zbirke ka iteratoru. Zajedno zatvaraju krug.</li>
          <li><a href="../collect_result/index.html"><b>Collect into Result</b></a>: kako <code>collect</code> staje na prvoj grešci.</li>
          <li><a href="../collect_errors/index.html"><b>Collect all errors</b></a>: kad treba prijaviti sve loše redove, a ne samo prvi.</li>
          <li><a href="../custom_iterator/index.html"><b>Custom iterator instead of returning a Vec</b></a>: kad treba napraviti izvor, a ne odredište.</li>
          <li><a href="../entry_api/index.html"><b>Entry API</b></a>: „dodaj ili saberi“ kad je unutra mapa.</li>
          <li><a href="../private_fields/index.html"><b>Private fields for invariants</b></a>: zašto <code>lines</code> nije javno.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/iter/trait.FromIterator.html" target="_blank" rel="noopener">FromIterator</a>, <a href="https://doc.rust-lang.org/std/iter/trait.Extend.html" target="_blank" rel="noopener">Extend</a>, <a href="https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.partition" target="_blank" rel="noopener">Iterator::partition</a> i <a href="https://doc.rust-lang.org/error_codes/E0277.html" target="_blank" rel="noopener">E0277</a>.</p>`],
      ],
    },
  });
})();
