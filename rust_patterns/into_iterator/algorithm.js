// IntoIterator for your own type: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const FEE = 200, EXTRA = 50, H = 340;

  const facts = ({ slots }) => {
    const parcels = slots.map((s, i) => s && { ...s, i }).filter(Boolean), total = parcels.reduce((a, p) => a + p.weight, 0);
    return { parcels, total, right: Math.floor(total / parcels.length), wrong: Math.floor(total / slots.length) };
  };
  const fee = (p, average) => (p.weight > average ? FEE + EXTRA : FEE);
  const answer = (parcels, average) => `prosek ${average}: ${parcels.map((p) => `${p.name} ${fee(p, average)}`).join(", ")}`;

  // ---------- zajednički crtež: pregrade u redu ----------
  const W1 = 114, SX = (i) => 16 + i * 123;
  /** `look(i)` daje { state, fee, gone } za pregradu. */
  const row = (input, look) => input.slots.flatMap((s, i) => {
    const b = { x: SX(i), y: 36, w: W1, h: 58 }, l = look(i);
    return s && !l.gone ? box(`s${i}`, b, s.name, { lines: [`${s.weight} kg, ${l.fee ?? FEE}`], state: l.state }) : [mark.cell(`s${i}`, b.x, b.y, b.w, b.h, l.gone ? "preuzeto" : "prazno", { size: 13, state: l.state ?? "ghost" })];
  });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Kombi sa praznim pregradama", height: H,
    lead: "Kombi ima numerisane pregrade. Kad se paket isporuči, njegova pregrada ostane prazna, da ostali ne bi menjali mesto. Na kraju dana kroz preostale pakete treba proći tri puta.",
    article: [
      ["Šta se tačno traži", `
        <ol><li><b>Gledanje:</b> izračunaj prosečnu težinu preostalih paketa, ceo broj, naniže.</li>
        <li><b>Izmena:</b> paketu težem od proseka povećaj cenu sa 200 na 250.</li>
        <li><b>Preuzimanje:</b> isprazni kombi u spisak računa, ime i cena.</li></ol>
        <p>U polju „pregrade“ crtica znači prazno mesto.</p>`],
      ["Zašto prazna mesta uopšte postoje", `<p>Vozač zna da je paket u pregradi 3. Kad bi se posle svake isporuke ostali pomerili, taj broj ne bi više važio. Zato je u kodu <code>Vec&lt;Option&lt;Parcel&gt;&gt;</code>. To je dobra odluka za vozača, a neprijatna za svaku petlju koja traži samo pakete.</p>`],
      ["Tri prolaza, tri vrste pristupa", `<p>Prvi prolaz samo gleda, drugi menja na mestu, a treći odnosi. Za <code>Vec</code> to su <code>&amp;v</code>, <code>&amp;mut v</code> i <code>v</code>, i kako to izgleda u memoriji je na strani <a href="../../memory/for_loop/index.html">for loop: v, &amp;v and &amp;mut v</a>. Ovde je pitanje kako da isto dobije <b>naš</b> tip.</p>`],
    ],
    frames(input) {
      const { parcels, total, right, wrong } = facts(input), n = input.slots.length, empty = n - parcels.length, f = [];
      f.push({ step: 0, say: `Pregrada ima: ${code(n)}, a paketa u njima: ${code(parcels.length)}. ${empty ? "Praznine su ostale posle isporuka." : "Danas nijedna nije prazna."} Svaki paket ima ime, težinu i cenu dostave, ${FEE}.` });
      f.push({ step: 1, say: `Prvi prolaz sabira težine: ${code(parcels.map((p) => p.weight).join(" + "))} = ${code(total)}. Prazne pregrade tu ne smetaju, jer nemaju šta da dodaju.` });
      f.push({ step: 2, say: empty ? `Prosek traži i <b>broj</b>. Pregrada je ${code(n)}, a paketa ${code(parcels.length)}. Prvi delilac daje ${code(wrong)}, a drugi ${code(right)}.` : `Prosek traži i <b>broj</b>. Pregrada i paketa ima isto, ${code(n)}, pa je svejedno čime se deli: ${code(right)}.` });
      const changed = parcels.filter((p) => fee(p, right) !== fee(p, wrong));
      f.push({ step: 3, say: `Drugi prolaz menja cene. Teži od ${code(right)} kg plaćaju ${code(FEE + EXTRA)}.${changed.length ? ` Sa pogrešnim prosekom, ${code(wrong)}, bez razloga bi više platili i: ${code(changed.map((p) => p.name).join(", "))}.` : ""}` });
      f.push({ step: 4, answer: answer(parcels, right), say: `Treći prolaz odnosi pakete iz kombija. Sva tri puta nam trebaju <b>samo paketi</b>, a kombi čuva pregrade. Ko tu razliku treba da pamti: svaka petlja, ili kombi?` });
      return f;
    },
    draw(f, input) {
      const { parcels, total, right, wrong } = facts(input), n = input.slots.length, differ = n !== parcels.length;
      const m = [label("l", 16, 24, "kombi: ime, težina i cena dostave"), ...row(input, (i) => ({ gone: f.step === 4 && !!input.slots[i], fee: f.step > 2 && input.slots[i] ? fee(input.slots[i], right) : FEE, state: !input.slots[i] ? (f.step === 2 ? "compare" : "ghost") : f.step === 4 ? "seen" : f.step === 1 || f.step === 2 ? "active" : f.step === 3 && input.slots[i].weight > right ? "found" : "idle" }))];
      if (f.step >= 1) m.push(label("t0", 16, 136, "zbir težina"), mark.cell("t", 16, 146, 114, 40, total, { size: 18, state: f.step === 1 ? "active" : "idle" }));
      if (f.step >= 2) {
        m.push(label("a0", 180, 136, "kroz broj paketa"), mark.cell("a", 180, 146, 200, 40, `${total} / ${parcels.length} = ${right}`, { size: 16, state: "found" }));
        m.push(label("b0", 430, 136, "kroz broj pregrada"), mark.cell("b", 430, 146, 200, 40, `${total} / ${n} = ${wrong}`, { size: 16, state: differ ? "compare" : "seen" }));
      }
      if (f.step >= 3) parcels.forEach((p, k) => {
        const bad = fee(p, right) !== fee(p, wrong);
        m.push(mark.cell(`r${k}`, SX(k), 232, W1, 36, fee(p, right), { size: 16, state: f.step === 4 ? "found" : "active", sub: p.name }));
        if (f.step === 3) m.push(mark.text(`w${k}`, SX(k) + W1 / 2, 318, bad ? `greškom ${fee(p, wrong)}` : "isto", { size: 13, anchor: "middle" }));
      });
      if (f.step >= 3) m.push(label("r0", 16, 220, "cene posle doplate"));
      return m;
    },
  };

  // ---------- zajednički tok za tri rešenja ----------
  const V = { x: 262, y: 128, w: 236, h: 54 };
  const draw = (side) => (f, input) => {
    const { parcels, total } = facts(input), av = side.average(facts(input)), cur = f.cur == null ? null : parcels[f.cur], m = [label("l", 16, 24, side.owner)];
    m.push(...row(input, (i) => {
      const k = parcels.findIndex((p) => p.i === i), s = input.slots[i], on = cur && cur.i === i;
      if (!s) return { state: f.count && side.bad ? "compare" : "ghost" };
      const gone = side.takes && f.pass === 3 && (f.end || k <= (f.cur ?? -1));
      const done = f.pass > 2 || (f.pass === 2 && k <= (f.cur ?? -1));
      return { gone, fee: done ? fee(s, av) : FEE, state: gone ? "ghost" : on ? "active" : f.count ? (side.bad ? "compare" : "active") : done && fee(s, av) !== FEE ? "found" : "idle" };
    }));
    if (cur) m.push(...box("v", V, side.item[f.pass], { lines: [cur.name], state: "active" }), mark.link("vw", SX(cur.i) + W1 / 2, 97, Math.min(V.x + V.w - 20, Math.max(V.x + 20, SX(cur.i) + W1 / 2)), 125, { arrow: true, state: "active" }));
    if (f.pass) m.push(label("pl", 16, 142, "prolaz"), mark.cell("p", 16, 150, 200, 32, side.loop[f.pass], { size: 13, state: "seen" }));
    if (f.error) m.push(...box("e", { x: 262, y: 128, w: 482, h: 54 }, side.error[0], { lines: [side.error[1]], state: side.error[2] }));
    const sum = f.pass > 1 || f.count ? total : f.pass === 1 ? parcels.slice(0, (f.cur ?? -1) + 1).reduce((a, p) => a + p.weight, 0) : null;
    if (sum != null) m.push(mark.cell("t", 16, 206, 150, 34, `zbir ${sum}`, { size: 14, state: f.pass === 1 && !f.count ? "active" : "seen" }));
    if (f.count || f.pass > 1) m.push(mark.cell("n", 182, 206, 150, 34, `broj ${side.bad ? input.slots.length : parcels.length}`, { size: 14, state: side.bad && input.slots.length !== parcels.length ? "compare" : f.count ? "active" : "seen" }), mark.cell("a", 348, 206, 150, 34, `prosek ${av}`, { size: 14, state: side.bad && av !== facts(input).right ? "compare" : f.count ? "found" : "seen" }));
    if (f.pass === 3) {
      m.push(label("b0", 16, 270, `računi${side.takes ? "" : ", imena prepisana"}`));
      parcels.slice(0, f.end ? parcels.length : (f.cur ?? -1) + 1).forEach((p, k) => m.push(mark.cell(`b${k}`, SX(k), 282, W1, 38, `${p.name} ${fee(p, av)}`, { size: 13, state: side.bad && fee(p, av) !== fee(p, facts(input).right) ? "compare" : k === f.cur ? "active" : "found" })));
    }
    return m;
  };
  const flow = (input, side) => {
    const all = facts(input), { parcels } = all, av = side.average(all), f = side.intro.map((x) => ({ ...x }));
    parcels.forEach((p, cur) => f.push({ pass: 1, cur, hl: [side.head[1], "total += parcel.weight;"], say: cur ? `${code(p.name)}: još ${code(p.weight)} kg.` : `Prvi prolaz samo gleda. ${side.first(p, input)}` }));
    f.push({ pass: 1, count: true, hl: [side.counts], say: side.counted(all, input.slots.length) });
    parcels.forEach((p, cur) => f.push({ pass: 2, cur, hl: [side.head[2], ...(fee(p, av) === FEE ? ["if parcel.weight > average {"] : ["parcel.fee += 50;"])], say: `${cur ? "" : `Drugi prolaz menja pakete na mestu${side.second}. `}${code(p.name)} ima ${code(p.weight)} kg${fee(p, av) === FEE ? `, nije iznad proseka ${code(av)}: ostaje ${code(FEE)}.` : `, više od ${code(av)}: cena je sada ${code(FEE + EXTRA)}.`}` }));
    parcels.forEach((p, cur) => f.push({ pass: 3, cur, hl: [side.head[3], side.push], say: cur ? `${code(p.name)}: ${side.more}` : side.third(p) }));
    side.end(all, input).forEach((x) => f.push({ pass: 3, end: true, ...x }));
    f.at(-1).answer = answer(parcels, av);
    return f;
  };

  // ---------- 1. javno polje ----------
  const OPEN = {
    bad: true, takes: true, owner: "van.slots je javno polje", average: (a) => a.wrong,
    head: { 1: "for parcel in van.slots.iter().flatten() {", 2: "for parcel in van.slots.iter_mut().flatten() {", 3: "for parcel in van.slots.into_iter().flatten() {" },
    loop: { 1: "slots.iter()", 2: "slots.iter_mut()", 3: "slots.into_iter()" }, item: { 1: "&Parcel", 2: "&mut Parcel", 3: "Parcel" },
    counts: "let count = van.slots.len();", push: "bills.push((parcel.name, parcel.fee));",
    intro: [{ hl: ["pub slots: Vec<Option<Parcel>>,"], say: `Kombi pokazuje svoje pregrade onakve kakve jesu. Ko hoće pakete, neka sam preskoči prazna mesta.` }],
    first: (p) => `Prazna mesta preskače ${code("flatten()")}, koji pozivalac nije smeo da zaboravi. ${code(p.name)} dodaje ${code(p.weight)} kg.`,
    counted: (a, n) => (n !== a.parcels.length ? `Za broj je uzet ${code("van.slots.len()")}, što zvuči tačno, a broji <b>pregrade</b>: ${code(n)} umesto ${code(a.parcels.length)}. Prosek ispada ${code(a.wrong)}${a.wrong === a.right ? ", ovog puta slučajno tačan zbog zaokruživanja" : `, a treba ${code(a.right)}`}.` : `Za broj je uzet ${code("van.slots.len()")}. To je broj pregrada, ${code(n)}, i danas je isti kao broj paketa. Greška čeka prvu isporuku.`),
    second: `, i opet mora sam da napiše ${code("flatten()")}`, third: (p) => `Treći prolaz preuzima pakete. ${code(p.name)} izlazi iz kombija i ide u račune.`, more: "i on prelazi u račune.",
    end: (a) => { const bad = a.parcels.filter((p) => fee(p, a.wrong) !== fee(p, a.right)); return [{ hl: ["let count = van.slots.len();", "pub fn finish(mut van: Van) -> (usize, Vec<(String, u32)>) {"], say: bad.length ? `Doplatu bez razloga plaća: ${code(bad.map((p) => p.name).join(", "))}. Sve tri petlje su ispravne; pogrešan je red između njih, koji je zaboravio da su neke pregrade prazne.` : a.wrong !== a.right ? `Prosek je pogrešan, ${code(a.wrong)} umesto ${code(a.right)}, ali doplate su slučajno iste.` : `Računi su tačni. Pravilo o praznim pregradama je ipak napisano tri puta, i nigde ne piše da mora i četvrti.` }]; },
  };
  const open = {
    id: "polje", tab: "1. Javno polje", name: "Petlja preko javnog polja", file: "open_field", title: "Svaka petlja sama preskače prazna mesta", height: H,
    lead: "Kombi je samo struktura sa javnim nizom. Pozivalac piše petlje nad nizom, i na svakom mestu mora da se seti da pregrada može da bude prazna.",
    pro: "Nijedan red koda za sam tip; sve što ume Vec, ume i kombi", con: "Pravilo o praznim pregradama je u svakoj petlji, a jedno zaboravljeno mesto se prevede",
    article: [
      ["Zašto se ovako počinje", `<p><code>Vec</code> već ima sve: <code>iter</code>, <code>iter_mut</code>, <code>into_iter</code>, <code>len</code>. Zašto pisati bilo šta kad postoji? Za strukturu koja je samo skup polja, i jeste tako.</p>`],
      ["Gde tačno pukne", `<p>U redu <code>let count = van.slots.len();</code>. Petlje su ispravne, jer je kod njih tip podsetio: iz <code>Option&lt;Parcel&gt;</code> ne može da se uzme težina. Kod <code>len()</code> tip ne podseća ni na šta. Broj je broj.</p>`],
      ["Zašto to nije nepažnja jednog čoveka", `<p>Kombi ima <b>pravilo</b>, da prazna pregrada nije paket, a tip ga nigde ne iskazuje. Svako novo mesto koje čita <code>slots</code> mora ponovo da ga zna. Ovde su takva mesta četiri, i jedno je pogrešno.</p>`],
      ["Druga cena", `<p>Dok je polje javno, zamena za <code>HashMap</code> po broju pregrade menja svaku od tih petlji. Skup dozvoljenih operacija je sve što ume <code>Vec</code>, pa i <code>van.slots.sort_by(…)</code>, koji bi pakete ispremeštao.</p>`],
    ],
    frames: (input) => flow(input, OPEN), draw: draw(OPEN),
  };

  // ---------- 2. metode ----------
  const METHODS = {
    takes: false, owner: "Van: polje je privatno, postoje iter() i iter_mut()", average: (a) => a.right,
    head: { 1: "total += parcel.weight;", 2: "for parcel in van.iter_mut() {", 3: "// Paket je samo pozajmljen, pa ime mora da se prepiše." },
    loop: { 1: "van.iter()", 2: "van.iter_mut()", 3: "van.iter()" }, item: { 1: "&Parcel", 2: "&mut Parcel", 3: "&Parcel" },
    counts: "let count = van.iter().count();", push: "bills.push((parcel.name.clone(), parcel.fee));",
    error: ["error[E0277]: `&Van` is not an iterator", "for parcel in &van { ... }", "compare"],
    intro: [
      { hl: ["self.slots.iter().flatten()"], say: `Preskakanje praznih mesta je sada u kombiju, u ${code("iter()")} i ${code("iter_mut()")}. Spolja se pregrade više i ne vide.` },
      { error: true, hl: ["pub fn iter(&self) -> impl Iterator<Item = &Parcel> {"], say: `Ime ${code("iter")} je samo dogovor među ljudima. Petlja ${code("for")} ne traži metodu tog imena nego trait ${code("IntoIterator")}, pa ${code("for parcel in &van")} ne prolazi.` },
    ],
    first: (p) => `Mora da se napiše ${code("van.iter()")}, i daje samo pakete. ${code(p.name)} dodaje ${code(p.weight)} kg.`,
    counted: (a) => `Broj daje isti ${code("iter()")}, pa ne može da obuhvati prazna mesta: ${code(a.parcels.length)}. Prosek je ${code(a.right)}.`,
    second: "", third: (p) => `Treći prolaz bi trebalo da preuzme pakete, ali metode za to nema. ${code("iter()")} daje ${code("&Parcel")}, pa se ime ${code(p.name)} prepisuje.`, more: "i to ime se prepisuje, a original ostaje u kombiju.",
    end: (a) => [{ hl: ["bills.push((parcel.name.clone(), parcel.fee));"], say: `Računi su tačni. Prepisanih imena: ${code(a.parcels.length)}, iako kombi posle ovoga nikome ne treba i odmah nestaje sa svojim primercima.` }],
  };
  const methods = {
    id: "metode", tab: "2. iter i iter_mut", name: "Metode iter i iter_mut", file: "methods", title: "Pravilo je u kombiju, ali ga for ne poznaje", height: H,
    lead: "Polje je privatno, a metode <code>iter</code> i <code>iter_mut</code> daju samo pakete. Računi su tačni. Nedostaje ono što petlja <code>for</code> i ostatak biblioteke očekuju.",
    pro: "Dve kratke metode; povratni tip je impl Iterator, pa ne otkriva kako su paketi smešteni", con: "Nema for nad &van, ne može u funkcije koje traže IntoIterator, a za preuzimanje treba treća metoda",
    article: [
      ["Šta je ovim rešeno", `<p>Pravilo „prazna pregrada nije paket“ napisano je na dva mesta, oba u kombiju. Pozivalac ne može da ga zaobiđe ni slučajno: <code>slots</code> je privatno, pa <code>van.slots.len()</code> van ovog fajla ne prolazi.</p>`],
      ["Zašto for ne prihvata iter", `<p>Petlja se prevodi u poziv <code>IntoIterator::into_iter(izraz)</code>. To je trait, a ne ime metode. Za <code>&amp;van</code> niko ga nije napisao, i prevodilac kaže:</p>
        <pre><code>error[E0277]: \`&amp;Van\` is not an iterator
  = help: the trait \`Iterator\` is not implemented for \`&amp;Van\`
  = note: required for \`&amp;Van\` to implement \`IntoIterator\`</code></pre>
        <p>Isto se desi svuda gde biblioteka traži <code>IntoIterator</code>: <code>zip(&amp;van)</code>, <code>depot.extend(van)</code>, <code>Vec::from_iter(van)</code>. Sa <code>van.iter()</code> može <code>zip</code>, ali <code>extend</code> ne: skladište hoće pakete, a ne poglede na njih.</p>`],
      ["Kopija koja se previdi", `<p>Pošto nema načina da se paket <i>uzme</i>, treći prolaz zove <code>clone()</code>. Za imena od tri slova je svejedno. Kad paket nosi sliku ili veliki spisak, kopija nastaje neposredno pre nego što se original baci.</p>`],
      ["Kada je baš ovo dovoljno", `<p>Kad se kroz tip samo gleda. Povratni tip <code>impl Iterator</code> je i <b>bolje</b> čuvan od trećeg rešenja: spolja se ne vidi da je unutra <code>Vec</code>, pa se to sme promeniti.</p>`],
    ],
    frames: (input) => flow(input, METHODS), draw: draw(METHODS),
  };

  // ---------- 3. tri oblika ----------
  const THREE = {
    takes: true, owner: "Van: IntoIterator za &Van, &mut Van i Van", average: (a) => a.right,
    head: { 1: "for parcel in &van {", 2: "for parcel in &mut van {", 3: "for parcel in van {" },
    loop: { 1: "&van", 2: "&mut van", 3: "van" }, item: { 1: "&Parcel", 2: "&mut Parcel", 3: "Parcel" },
    counts: "let count = van.iter().count();", push: "bills.push((parcel.name, parcel.fee));",
    error: ["impl IntoIterator for ...", "&'a Van     &'a mut Van     Van", "active"],
    intro: [
      { hl: ["impl<'a> IntoIterator for &'a Van {", "impl<'a> IntoIterator for &'a mut Van {", "impl IntoIterator for Van {"], say: `Tri ${code("impl")} bloka, jer su ${code("&Van")}, ${code("&mut Van")} i ${code("Van")} za prevodioca tri različita tipa. Svaki kaže šta petlja od njega dobija.` },
      { error: true, hl: ["type IntoIter = Flatten<slice::Iter<'a, Option<Parcel>>>;", "type IntoIter = Flatten<slice::IterMut<'a, Option<Parcel>>>;", "type IntoIter = Flatten<vec::IntoIter<Option<Parcel>>>;"], say: `Nijedan iterator nije pisan od nule: svaki je gotov iterator niza u ${code("Flatten")}, koji preskače prazna mesta. Razlikuju se samo po tome šta daju.` },
    ],
    first: (p) => `${code("for parcel in &van")} zove ${code("into_iter")} za ${code("&Van")} i daje ${code("&Parcel")}. ${code(p.name)} dodaje ${code(p.weight)} kg.`,
    counted: (a) => `Paketa ima ${code(a.parcels.length)}, a prosek je ${code(a.right)}. Kombi je posle petlje ceo, jer je bio samo pozajmljen.`,
    second: `, jer je sada ${code("&mut van")}`, third: (p) => `Bez ${code("&")} petlja preuzima ceo kombi. ${code(p.name)} stiže kao ${code("Parcel")}, i njegovo ime prelazi u račun, bez prepisivanja.`, more: "i on je premešten, a ne prepisan.",
    end: (a) => [{ hl: ["pub fn finish(mut van: Van) -> (usize, Vec<(String, u32)>) {"], say: `Računi su tačni, a prepisanih imena nema. Kombija više nema: ${code("van.iter()")} posle ove petlje se ne prevodi, ${code("E0382")}.` }],
  };
  const three = {
    id: "tri", tab: "3. IntoIterator", name: "Tri impl IntoIterator", file: "three_forms", title: "Petlja for radi kao nad Vec-om", height: H, best: true,
    lead: "Kombi implementira <code>IntoIterator</code> tri puta: za <code>&amp;Van</code>, <code>&amp;mut Van</code> i <code>Van</code>. Znak ispred imena u petlji bira da li se gleda, menja ili preuzima, isto kao kod svake zbirke iz biblioteke.",
    pro: "for, extend, zip i from_iter rade odmah; preuzimanje bez ijedne kopije", con: "Tri slična bloka, i povratni tip mora da se imenuje, pa otkriva kako su paketi smešteni",
    article: [
      ["Zašto tri bloka", `<p>Trait se implementira za tip, a <code>&amp;Van</code> i <code>Van</code> su dva tipa. Svaki ima svoj <code>Item</code>: <code>&amp;'a Parcel</code>, <code>&amp;'a mut Parcel</code> i <code>Parcel</code>. U sva tri <code>into_iter(self)</code> prima <code>self</code> po vrednosti; kod prvog je ta vrednost pogled, pa kombi ostaje.</p>`],
      ["Kako se dobije ime iteratora", `<p><code>type IntoIter</code> traži tip koji ume da se napiše, a <code>impl Iterator</code> tu još ne sme (<code>E0658</code>, prikazano na strani <a href="../custom_iterator/index.html">Custom iterator instead of returning a Vec</a>). <code>flatten()</code> ovde pomaže: ne prima zatvorenje, pa se njegov tip zove prosto <code>Flatten&lt;slice::Iter&lt;…&gt;&gt;</code>. Sa <code>filter(|p| …)</code> to ne bi išlo, jer zatvorenje nema ime.</p>`],
      ["Uz to i iter()", `<p>Zbirke iz biblioteke uz <code>&amp;v</code> imaju i <code>v.iter()</code>. Radi isto, a lepše stoji na početku lanca: <code>van.iter().count()</code> umesto <code>(&amp;van).into_iter().count()</code>. Stroža grupa provera u <code>clippy</code>-ju, <code>pedantic</code>, traži i <code>iter_mut</code> uz blok za <code>&amp;mut Van</code> (<code>into_iter_without_iter</code>). Ovde ga nema jer ga niko ne zove.</p>`],
      ["Zamke", `
        <ul><li><b>Samo impl za <code>&amp;Van</code>.</b> Tada se i <code>van.into_iter()</code> prevodi, jer poziv metode sam pozajmi, i daje <code>&amp;Parcel</code> umesto <code>Parcel</code>. Kad se kasnije doda blok za <code>Van</code>, isti red promeni značenje. Nizovi su na tome imali poseban prelaz u izdanju 2021.</li>
        <li><b>Tip iteratora je deo ugovora.</b> Ko napiše <code>Flatten&lt;slice::Iter&lt;…&gt;&gt;</code> u svom kodu, puca kad promeniš smeštaj. Za javnu biblioteku ga umotaj u svoju strukturu, kao na slici u tabu „Dublje“.</li>
        <li><b><code>&amp;mut</code> daje i ono što ne sme da se menja.</b> Da su paketi uređeni po težini, izmena težine bi pokvarila red. Zato <code>BinaryHeap</code> i <code>HashSet</code> nemaju taj oblik.</li>
        <li><b>Broj nije besplatan.</b> <code>count()</code> prođe sve pregrade. <code>Flatten</code> unapred zna samo granice, ovde „od 0 do broja pregrada“.</li></ul>`],
      ["Složenost", `<p>Svaki prolaz obiđe sve pregrade, i prazne, i ne traži dodatnu memoriju. U tome se tri rešenja ne razlikuju.</p>`],
    ],
    frames: (input) => flow(input, THREE), draw: draw(THREE),
  };

  // ---------- poređenje ----------
  const compare = {
    verdictTitle: "Izabrano: IntoIterator za sva tri oblika",
    verdict: () => `<p>Javno polje otpada jer pravilo o praznim pregradama prepušta svakoj petlji, i jedno mesto ga je zaboravilo. Metode i <code>IntoIterator</code> to pravilo drže u kombiju i daju iste račune. Odlučuje treći prolaz: samo treće rešenje ume da <b>preda</b> pakete, i samo njega <code>for</code> i biblioteka prepoznaju.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad se kroz tip samo gleda. Tada je <code>iter()</code> sa <code>impl Iterator</code> jedna metoda umesto tri bloka, i ne otkriva da je unutra <code>Vec</code>.</li>
      <li><b>Ne moraju sva tri.</b> <code>&amp;mut</code> izostavi kad izmena člana može da pokvari zbirku, a preuzimanje kad pojedinačni članovi nikome ne trebaju.</li>
      <li><b>Kad tip nije zbirka,</b> nego ima više nizova (paketi i gorivo), nijedan prolaz nije „onaj pravi“. Bolje su metode sa imenima: <code>parcels()</code>, <code>stops()</code>.</li>
      <li><b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>javno polje</th><th>metode</th><th>IntoIterator</th></tr></thead><tbody>
        <tr><td>još jedno mesto broji pakete</td><td>opet mora da se seti praznih</td><td><code>van.iter().count()</code></td><td><code>van.iter().count()</code></td></tr>
        <tr><td>prebaci sve u skladište</td><td><code>extend(van.slots.into_iter().flatten())</code></td><td>nova metoda, ili kopije</td><td><code>depot.extend(van)</code></td></tr>
        <tr><td>funkcija za ukupnu težinu, i za kombi i za <code>Vec</code></td><td>prima lanac sa <code>flatten</code></td><td><code>weight(van.iter())</code></td><td><code>weight(&amp;van)</code></td></tr>
        <tr><td>pregrade u <code>HashMap</code> po broju</td><td>sve petlje i <code>len</code></td><td>dve metode</td><td>tri bloka i <code>iter</code>, i svako ko je tip iteratora upisao kod sebe</td></tr>
        <tr><td>uzeti samo prvih nekoliko, ostalo ostaviti</td><td>direktno nad poljem</td><td>nova metoda</td><td>nova metoda: <code>for … in van</code> uzima sve ili baca ostatak</td></tr></tbody></table>`],
      ["Kako to radi standardna biblioteka", `
        <p><code>Vec</code>, <code>VecDeque</code>, <code>Option</code> i <code>HashMap</code> imaju sva tri oblika. <code>HashMap</code> kroz <code>&amp;mut</code> daje <code>(&amp;K, &amp;mut V)</code>: vrednost sme da se menja, ključ ne, jer bi se našao na pogrešnom mestu. <code>HashSet</code>, <code>BTreeSet</code> i <code>BinaryHeap</code> imaju samo dva, iz istog razloga.</p>
        <p>Svaki <code>Iterator</code> je i sam <code>IntoIterator</code>, koji vraća sebe. Zato u petlju sme i <code>&amp;van</code> i <code>van.iter()</code>; ko je to omogućio, piše na strani <a href="../blanket_impl/index.html">Blanket implementation</a>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>impl Deref&lt;Target = [Option&lt;Parcel&gt;]&gt;</code>.</b> Dao bi sve metode niza, i sa njima sve prazne pregrade. Zašto to nije zamena za svoj tip: <a href="../deref_polymorphism/index.html">Composition instead of Deref inheritance</a>.</li>
        <li><b>Sam <code>Van</code> kao <code>Iterator</code>.</b> Kombi bi morao da pamti dokle se stiglo, i druga petlja ne bi krenula od početka.</li>
        <li><b><code>drain()</code>.</b> Isprazni kombi, a kombi ostane za sutra. Odvojena metoda, jer <code>for</code> tu razliku ne ume da izrazi: <a href="../retain_drain/index.html">Retain and drain instead of removing in a loop</a>.</li>
        <li><b><code>FromIterator</code> i <code>Extend</code>.</b> Suprotan smer, od iteratora do kombija; tada radi i <code>collect::&lt;Van&gt;()</code>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const L = { x: 16, y: 100, w: 190, h: 60 }, T = [["&van", "for &'a Van", "&'a Parcel", "kombi ostaje"], ["&mut van", "for &'a mut Van", "&'a mut Parcel", "kombi ostaje, izmenjen"], ["van", "for Van", "Parcel", "kombija više nema"]];
  const choose = {
    label: "Kako petlja izabere pravi impl blok", height: 262,
    frames: () => [
      { on: -1, say: "<code>for parcel in IZRAZ</code> se prevodi u <code>IntoIterator::into_iter(IZRAZ)</code>. Koji blok se zove, zavisi samo od <b>tipa</b> izraza." },
      { on: 0, say: "<code>&amp;van</code> ima tip <code>&amp;Van</code>. Funkcija dobije pogled, troši samo njega, i daje poglede na pakete." },
      { on: 1, say: "<code>&amp;mut van</code> je drugi tip i drugi blok. Dok petlja traje, niko drugi ne može do kombija." },
      { on: 2, say: "<code>van</code> je sam kombi. Isti potpis, <code>into_iter(self)</code>, ali sada <code>self</code> nije pogled, pa je kombi predat." },
    ],
    draw(f) {
      const m = [...box("l", L, "into_iter(self)", { lines: ["poziva petlja for"], state: f.on < 0 ? "active" : "seen" }), label("h1", 290, 26, "impl IntoIterator"), label("h2", 540, 26, "Item, i šta posle")];
      T.forEach(([, who, item, after], i) => {
        const y = 40 + i * 72, on = i === f.on, b = { x: 290, y, w: 190, h: 58 };
        m.push(...box(`b${i}`, b, who, { lines: [`izraz: ${T[i][0]}`], state: on ? "active" : i < f.on ? "seen" : "idle" }), ...wire(`w${i}`, L, b, { state: on ? "active" : "idle" }));
        if (i <= f.on) m.push(...box(`c${i}`, { x: 540, y, w: 204, h: 58 }, item, { lines: [after], state: on ? "found" : "seen" }), ...wire(`v${i}`, b, { x: 540, y, w: 204, h: 58 }, { state: on ? "active" : "idle" }));
      });
      return m;
    },
  };
  const wrap = {
    label: "Kako sakriti šta je unutra: svoja struktura oko gotovog iteratora", height: 250,
    frames: () => [
      { on: 0, say: "Tuđi kod sme da zapiše tip našeg iteratora, na primer kao polje. Tada u njemu piše <code>slice::Iter</code>, dakle da je unutra niz." },
      { on: 1, say: "Pređemo na <code>HashMap</code>. Iterator postaje <code>hash_map::Values</code>, i tuđe polje se više ne prevodi, iako mu je trebao samo sledeći paket." },
      { on: 2, say: "Zato biblioteka vraća svoju strukturu, <code>Parcels&lt;'a&gt;</code>, sa privatnim poljem i metodom <code>next</code> koja samo prosledi poziv." },
      { on: 3, say: "Sada promena ostaje iza zida. Tako su napravljeni i <code>vec::IntoIter</code> i <code>str::Chars</code>: ime je obećano, a sadržaj nije." },
    ],
    draw(f) {
      const A = { x: 16, y: 80, w: 200, h: 62 }, M = { x: 280, y: 80, w: 200, h: 62 }, Z = { x: 544, y: 80, w: 200, h: 62 }, moved = f.on === 1 || f.on === 3, own = f.on > 1;
      return [label("a0", 16, 66, "tuđi kod"), label("m0", 280, 66, "šta je obećano"), label("z0", 544, 66, "šta je unutra"),
        ...box("a", A, "struct Report", { lines: ["polje sa iteratorom"], state: f.on === 1 ? "compare" : "seen" }), ...box("m", M, own ? "Parcels<'a>" : moved ? "Values<'a>" : "Flatten<Iter>", { lines: [own ? "polje je privatno" : "tip iz biblioteke"], state: f.on === 1 ? "compare" : own ? "found" : "active" }),
        ...box("z", Z, moved ? "HashMap" : "Vec<Option<_>>", { lines: ["pregrade"], state: moved ? "active" : "idle" }), ...wire("w1", A, M, { state: f.on === 1 ? "compare" : "active" }), ...wire("w2", M, Z, { state: "idle" }),
        mark.text("r", 380, 200, ["radi, ali zna previše", "tuđi kod se ne prevodi", "zna samo ime Parcels", "tuđi kod se nije promenio"][f.on], { size: 15, cls: "strong", anchor: "middle" })];
    },
  };

  LC.start({
    title: "IntoIterator for your own type", group: "Iterators", home: "rust_patterns/index.html", strict: true,
    summary: "Sopstvena zbirka dobija for x in &z, &mut z i z, pa pravilo o tome šta je član stoji na jednom mestu, a ne u svakoj petlji.",
    input: {
      fields: [{ id: "slots", label: "pregrade", size: 40 }],
      presets: [
        { label: "Dve prazne pregrade", values: { slots: "ana 6, -, ivo 4, -, eva 2" } },
        { label: "Pun kombi", values: { slots: "ana 6, ivo 2, eva 4" } },
        { label: "Ostao jedan", values: { slots: "-, -, iva 9, -" } },
        { label: "Prosek slučajno isti", values: { slots: "ana 1, -, ivo 1, eva 9, mia 1" } },
        { label: "Šest pregrada", values: { slots: "ana 12, -, ivo 7, eva 8, -, mia 3" } },
      ],
      parse({ slots }) {
        const list = slots.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          if (t === "-") return null;
          const hit = /^([a-zčćšđž]{1,7})\s+(\d{1,2})$/i.exec(t);
          if (!hit || +hit[2] < 1) throw new Error(`„${t}“: piše se ime do 7 slova i težina od 1 do 99, ili crtica za prazno.`);
          return { name: hit[1], weight: +hit[2] };
        });
        if (list.length > 6) throw new Error("Za prikaz najviše šest pregrada.");
        if (!list.some(Boolean)) throw new Error("Bar jedan paket mora da ostane u kombiju.");
        return { slots: list };
      },
      random(rnd) {
        const names = ["ana", "ivo", "eva", "mia", "luka", "sara"], n = 1 + Math.floor(rnd() * 6), sure = Math.floor(rnd() * n);
        return { slots: Array.from({ length: n }, (_, i) => (i === sure || rnd() < 0.6 ? { name: names[i], weight: 1 + Math.floor(rnd() * 20) } : null)) };
      },
      // Javno polje zaista deli brojem pregrada: od njega se to i traži.
      valid({ slots }, got, { id }) {
        let sum = 0, n = 0;
        for (const s of slots) if (s) { sum += s.weight; n++; }
        const av = Math.floor(sum / (id === "polje" ? slots.length : n));
        return got === `prosek ${av}: ${slots.flatMap((s) => (s ? [`${s.name} ${s.weight > av ? 250 : 200}`] : [])).join(", ")}`;
      },
    },
    scenes: [task, open, methods, three],
    compare,
    deep: {
      title: "IntoIterator for your own type, dublje",
      figures: { "Struktura": choose, "Rešenje": wrap },
      article: [
        ["Problem", `<p>Zbirka čuva podatke u obliku koji odgovara njoj, a korisnik hoće članove. Između je pravilo prevođenja: preskoči prazno, spoji dva niza, izostavi obrisano. Dok to pravilo nema svoje mesto, prepisuje se u svaku petlju.</p>`],
        ["Rešenje", `<p>Zbirka sama kaže šta su njeni članovi, i to na mestu koje jezik već čita: u <code>IntoIterator</code>. Petlja, <code>extend</code> i <code>zip</code> to koriste bez ijednog dogovora sa nama.</p><p>Uz ime iteratora ide i obaveza. Slika pokazuje kako se ona drži malom.</p>`],
        ["Analogija", `<p>Biblioteka i čitaonica. Možeš knjigu da pogledaš na licu mesta, da u svesku na polici nešto dopišeš, ili da poneseš celu policu kući. Sva tri puta tražiš „knjige“, a ne „police sa razmacima“; o razmacima brine bibliotekar.</p>`],
        ["Struktura", `
          <ul><li><b>Zbirka</b>, <code>Van</code>: privatno polje i pravilo šta je član.</li>
          <li><b><code>IntoIterator</code></b>: <code>Item</code>, <code>IntoIter</code> i <code>into_iter(self)</code>, po jednom za svaki oblik.</li>
          <li><b>Iterator</b>: gotov, umotan ili <a href="../custom_iterator/index.html">sopstven</a>.</li>
          <li><b>Metoda <code>iter</code></b>: isto što i <code>&amp;van</code>, za početak lanca.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Tip je zbirka: ima jednu vrstu članova i jedan prirodan redosled.</li>
          <li>Smeštaj nije isto što i spisak članova: prazna mesta, dva niza, ključevi uz vrednosti.</li>
          <li>Tip treba da uđe u tuđe funkcije koje primaju <code>impl IntoIterator</code>.</li></ul>
          <p>Ne primenjuje se na strukturu koja slučajno ima jedan niz među poljima. <code>for x in &amp;order</code> tada niko ne ume da pročita.</p>`],
        ["Kako se implementira", `
          <ol><li>Polje neka bude privatno. Bez toga ostaje i stari put.</li>
          <li>Napiši <code>iter(&amp;self)</code>. Probaj gotove adaptere bez zatvorenja, da bi tip imao ime.</li>
          <li><code>impl&lt;'a&gt; IntoIterator for &amp;'a Van</code>, koji samo zove <code>iter()</code>.</li>
          <li><code>impl IntoIterator for Van</code>, i kad ga još niko ne traži: bez njega <code>van.into_iter()</code> ćutke daje poglede.</li>
          <li><code>&amp;mut</code> dodaj samo ako izmena člana ne može da pokvari zbirku.</li>
          <li>Test: zbirka sa prazninom na početku, u sredini i na kraju.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> prazna pregrada ne može da uđe u prosek, jer je petlja nikad ne vidi.</li>
          <li><b>Za:</b> čitalac već zna šta znače <code>&amp;van</code> i <code>van</code> u petlji, bez čitanja dokumentacije.</li>
          <li><b>Protiv:</b> tri bloka od po osam redova za jednu reč u petlji.</li>
          <li><b>Protiv:</b> broj pregrade se izgubi. Ko ga traži, mora da dobije posebnu metodu koja daje <code>(broj, paket)</code>; <code>enumerate()</code> nad kombijem broji pakete.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../../memory/for_loop/index.html"><b>for loop: v, &amp;v and &amp;mut v</b></a>: tri oblika petlje nad <code>Vec</code>-om, na stack-u i heap-u.</li>
          <li><a href="../custom_iterator/index.html"><b>Custom iterator instead of returning a Vec</b></a>: kad gotov iterator ne postoji, pa se piše <code>next</code>.</li>
          <li><a href="../return_impl_trait/index.html"><b>impl Trait instead of Box&lt;dyn Iterator&gt;</b></a>: šta napisati kao povratni tip metode <code>iter</code>.</li>
          <li><a href="../flexible_params/index.html"><b>Flexible parameters</b></a>: druga strana, funkcija koja prima sve što ume da se obiđe.</li>
          <li><a href="../blanket_impl/index.html"><b>Blanket implementation</b></a>: zašto je svaki iterator i sam <code>IntoIterator</code>.</li>
          <li><a href="../associated_types/index.html"><b>Associated types vs generic parameters</b></a>: zašto su <code>Item</code> i <code>IntoIter</code> tipovi unutar trait-a.</li>
          <li><a href="../../patterns/iterator/index.html"><b>Iterator</b></a> iz knjige i <a href="../../concepts/into-iter.html"><b>into_iter</b></a> kao pojam.</li><li><a href="../from_iterator/index.html"><b>FromIterator and Extend for your own type</b></a>: suprotan smer, od iteratora do sopstvene zbirke, pa radi i <code>collect</code></li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/iter/trait.IntoIterator.html" target="_blank" rel="noopener">IntoIterator</a>, <a href="https://doc.rust-lang.org/std/iter/index.html#the-three-forms-of-iteration" target="_blank" rel="noopener">The three forms of iteration</a>, <a href="https://doc.rust-lang.org/std/iter/struct.Flatten.html" target="_blank" rel="noopener">Flatten</a> i <a href="https://doc.rust-lang.org/edition-guide/rust-2021/IntoIterator-for-arrays.html" target="_blank" rel="noopener">IntoIterator for arrays</a>, prelaz u izdanju 2021.</p>`],
      ],
    },
  });
})();
