// impl Trait instead of Box<dyn Iterator>: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 340, PER = 2;

  /** Za svaku policu: artikli koje lanac pogleda, redom, dok ne da dva ili dok ih ne ponestane. */
  const trace = ({ shelves, limit, down }) => shelves.map((shelf) => {
    const order = shelf.map((_, i) => i), looked = [], taken = [];
    if (down) order.reverse();
    for (const i of order) {
      if (taken.length === PER) break;
      const ok = shelf[i].price < limit;
      if (ok) taken.push(i);
      looked.push({ i, ok, n: taken.length });
    }
    return { looked, taken };
  });
  const names = (input) => trace(input).flatMap((t, s) => t.taken.map((i) => input.shelves[s][i].name));
  const show = (list) => list.join(", ") || "nema";
  const SHORT = { up: "Filter<Iter, …>", down: "Rev<Filter<Iter, …>>" };
  const kind = (input) => (input.down ? "down" : "up");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Po dva artikla sa svake police, u traženom smeru", height: H,
    lead: "Na svakoj polici artikli stoje po ceni. Kupac zada najvišu cenu i smer, a ponuda uzima po dva artikla sa svake police. Funkcija koja bira artikle treba da vrati lanac, a ne gotov niz.",
    article: [
      ["Šta se tačno traži", `<p>Sa svake police uzmi artikle jeftinije od granice, u smeru „rastuće“ ili „opadajuće“, i od njih prva dva. Ako ih ima manje, uzmi koliko ih ima. Ponuda ide redom po policama.</p>`],
      ["Zašto smer mora pre uzimanja", `<p>Prva dva pa obrnuta nisu isto što i obrnuta pa prva dva. Kod „opadajuće“ to bi dalo dva <i>najjeftinija</i> artikla, samo obrnutim redom. Zato lanac mora da krene od skupljeg kraja, a ne da se rezultat naknadno okrene. Test: <code>direction_comes_before_take</code>.</p>`],
      ["Zašto lanac, a ne Vec", `<p>Potrebna su dva artikla, a polica može da ima hiljadu. O tome kada se vraća iterator, a kada niz, govori strana <a href="../custom_iterator/index.html">Custom iterator instead of returning a Vec</a>. Ovde je iterator već izabran, i pitanje je samo šta napisati posle <code>-&gt;</code>.</p>`],
    ],
    frames(input) {
      const { shelves, limit, down } = input, t = trace(input), out = names(input), f = [];
      f.push({ step: 0, say: `Polica ima: ${code(shelves.length)}. Na svakoj su artikli uređeni po ceni, od najniže.` });
      f.push({ step: 1, say: `Kupac hoće jeftinije od ${code(limit)}. Skuplji ispadaju, a da se ništa ne prepisuje: dovoljno je da se preskoče.` });
      f.push({ step: 2, say: `Smer je ${code(down ? "opadajuće" : "rastuće")}, pa se na svakoj polici kreće od ${down ? "skupljeg" : "jeftinijeg"} kraja i staje posle dva artikla. Ponuda: ${code(show(out))}.` });
      const other = shelves.flatMap((shelf, s) => { const c = shelf.filter((x) => x.price < limit).slice(0, PER).map((x) => x.name); return c.reverse(); });
      f.push({ step: 3, other: down ? other : names({ ...input, down: true }), say: down ? (show(other) === show(out) ? `Da se prvo uzmu dva pa okrenu, ovde bi ispalo isto, jer nijedna polica nema više od dva takva artikla. Na to se ne može računati.` : `Da se prvo uzmu dva pa tek onda okrenu, ponuda bi bila ${code(show(other))}. To su jeftiniji artikli, a ne skuplji. Smer mora da bude deo lanca.`) : `Za suprotan smer ista polica daje ${code(show(names({ ...input, down: true })))}. Smer bira kupac, dakle zna se tek dok program radi.` });
      f.push({ step: 4, answer: show(out), say: `Lanac od jeftinijeg i lanac od skupljeg kraja su za Rust <b>dva različita tipa</b>. Funkcija ima jedan povratni tip. Kako vratiti lanac koji je čas jedno, čas drugo?` });
      return f;
    },
    draw(f, input) {
      const t = trace(input), out = names(input), m = [];
      const list = (key, y, text, items, state) => { m.push(label(`${key}l`, 16, y + 22, text)); items.forEach((n, i) => m.push(mark.cell(`${key}${i}`, 130 + i * 103, y, 97, 34, n, { size: 13, state }))); if (!items.length) m.push(mark.text(`${key}n`, 130, y + 22, "nema", { size: 14 })); };
      input.shelves.forEach((shelf, s) => {
        const y = 16 + s * 62;
        m.push(label(`p${s}`, 16, y + 25, `polica ${s + 1}`));
        shelf.forEach((x, i) => m.push(mark.cell(`i${s}_${i}`, 96 + i * 131, y, 124, 40, `${x.name} ${x.price}`, { size: 13, state: f.step >= 1 && x.price >= input.limit ? "dim" : f.step >= 2 && t[s].taken.includes(i) ? "found" : f.step === 1 ? "active" : "idle" })));
      });
      if (f.step >= 2) list("o", 212, "ponuda", out, "found");
      if (f.step === 3) list("w", 262, input.down ? "dva pa okreni" : "opadajuće", f.other, "compare");
      if (f.step === 4) m.push(...box("a", { x: 16, y: 264, w: 350, h: 58 }, SHORT.up, { lines: ["od jeftinijeg kraja"], state: "active" }), ...box("b", { x: 394, y: 264, w: 350, h: 58 }, SHORT.down, { lines: ["od skupljeg kraja"], state: "active" }));
      return m;
    },
  };

  // ---------- zajednički crtež i tok za tri rešenja ----------
  const S = { x: 16, y: 126, w: 350, h: 58 }, B = { x: 470, y: 126, w: 220, h: 58 };
  const draw = (side) => (f, input) => {
    const t = trace(input), s = f.s ?? 0, shelf = input.shelves[s], live = f.call || f.k != null, m = [];
    m.push(label("p", 16, 24, `polica ${s + 1} od ${input.shelves.length}`), label("w", 744, 24, `jeftinije od ${input.limit}, ${input.down ? "opadajuće" : "rastuće"}`, { anchor: "end" }));
    const seen = f.k == null ? [] : t[s].looked.slice(0, f.k + 1), last = seen.at(-1);
    shelf.forEach((x, i) => { const l = seen.find((v) => v.i === i); m.push(...box(`i${i}`, { x: 16 + i * 146, y: 36, w: 138, h: 48 }, x.name, { lines: [x.price], state: f.end ? "seen" : l === last && l ? (l.ok ? "active" : "compare") : l ? (l.ok ? "found" : "dim") : "idle" })); });
    m.push(label("sl", 16, 116, "stack: items"), label("hl", 470, 116, "heap"));
    if (live) m.push(...box("s", S, side.type[kind(input)], { lines: [side.size], state: f.call ? "active" : "seen" }));
    else m.push(mark.cell("s", S.x, S.y, S.w, S.h, f.end ? "lanaca više nema" : "još nema lanca", { size: 14, state: "ghost" }));
    if (side.heap && live) m.push(...box("b", B, "lanac", { lines: ["24 bajta"], state: f.call ? "compare" : "seen" }), ...wire("sb", S, B, { state: f.call ? "active" : "idle" }));
    else m.push(mark.cell("b", B.x, B.y, B.w, B.h, side.heap && f.end ? "oslobođeno" : "ništa", { size: 14, state: "ghost" }));
    const made = !side.heap ? 0 : f.end ? input.shelves.length : live ? s + 1 : 0;
    m.push(mark.text("n", 470, 212, `alokacija za lance: ${made}`, { size: 14, cls: made && (f.call || f.end) ? "strong" : "" }));
    if (last) m.push(mark.text("x", 16, 212, `next: ${shelf[last.i].name}, ${last.ok ? "prolazi" : "preskočen"}`, { size: 14 }));
    if (f.error) m.push(...box("e", { x: 16, y: 240, w: 728, h: 66 }, "error[E0308]: `if` and `else` have incompatible types", { lines: ["expected struct `Rev<Filter<Iter<'_, _>, _>>`, found struct `Filter<Iter<'_, _>, _>`"], state: "compare" }));
    else {
      const got = t.flatMap((v, k) => (k < s || f.end ? v.taken : k === s ? seen.filter((l) => l.ok).map((l) => l.i) : []).map((i) => input.shelves[k][i].name));
      m.push(label("ol", 16, 254, "ponuda"));
      got.forEach((n, i) => m.push(mark.cell(`o${i}`, 16 + i * 122, 266, 114, 40, n, { size: 14, state: !f.end && last?.ok && i === got.length - 1 ? "active" : "found" })));
      if (!got.length) m.push(mark.text("on", 16, 290, f.end ? "prazna" : "još prazna", { size: 14 }));
    }
    return m;
  };
  const flow = (input, side) => {
    const t = trace(input), way = kind(input), f = side.intro(input).map((x) => ({ ...x }));
    t.forEach((v, s) => {
      f.push({ s, call: true, hl: side.call(way), say: side.calls(s, input) });
      v.looked.forEach((l, k) => {
        const x = input.shelves[s][l.i], done = l.n === PER && l.ok, dry = k === v.looked.length - 1 && !done;
        f.push({ s, k, hl: [side.pull(way)], say: `${code(x.name)} košta ${code(x.price)}: ${l.ok ? `ide u ponudu, ${l.n}. sa ove police.` : `nije jeftinije od ${code(input.limit)}, pa ga ${code("filter")} preskače.`}${done && k < input.shelves[s].length - 1 ? ` ${code("take(2)")} je zadovoljan, i ostatak police niko ne gleda.` : dry ? " Polica je pregledana, i lanac vraća <code>None</code>." : ""}` });
      });
    });
    f.push({ s: t.length - 1, end: true, answer: show(names(input)), ...side.end(input) });
    return f;
  };
  const PULL = "out.extend(items.take(2).map(|item| item.name.as_str()));";

  // ---------- 1. Box ----------
  const BOXED = {
    heap: true, type: { up: "Box<dyn Iterator>", down: "Box<dyn Iterator>" }, size: "16 bajtova: adresa lanca i tabela metoda",
    call: (w) => [w === "down" ? "Box::new(items.rev())" : "Box::new(items)", "let items = cheap(shelf, limit, down);"], pull: () => PULL,
    intro: () => [
      { hl: ["// Grane prave dva različita tipa. Kutija im daje zajednički."], say: `Funkcija prima smer i u svakoj grani napravi drugi lanac. Da bi ih vratila kao jedan tip, oba stavlja u ${code("Box<dyn Iterator>")}.` },
    ],
    calls: (s, input) => (s ? `Nova polica, nov poziv: stara kutija je oslobođena, a za novu se opet traži mesto na heap-u. Alokacija do sada: ${code(s + 1)}.` : `Lanac od ${code("24")} bajta odlazi na heap, a pozivalac dobija adresu i tabelu metoda. Od sada zna samo da je to „neki iterator“.`),
    end: (input) => ({ hl: [") -> Box<dyn Iterator<Item = &'a Item> + 'a> {"], say: `Ponuda je tačna: ${code(show(names(input)))}. Broj alokacija je jednak broju polica, ${code(input.shelves.length)}, a svaki ${code("next")} ide preko tabele metoda. Da li to vredi, zavisi od toga da li je kutija stvarno potrebna.` }),
  };
  const boxed = {
    id: "kutija", tab: "1. Box<dyn>", name: "Box<dyn Iterator>", file: "boxed", title: "Svaki poziv stavi lanac na heap", height: H,
    lead: "Kutija prima svaki iterator, pa grane smeju da vrate različite lance. Cena je jedna alokacija po pozivu i pozivalac koji o lancu ne zna ništa osim next.",
    pro: "Jedan povratni tip za bilo koji broj oblika; može u polje, u Vec i kroz dyn trait", con: "Alokacija pri svakom pozivu; Rev, dužina i Send se izgube ako ne pišu u kutiji",
    article: [
      ["Zašto se ovako počinje", `<p>Čim se prvi put napiše <code>if</code> sa dva lanca, prevodilac prijavi <code>E0308</code> i sam predloži: <i>you could change the return type to be a boxed trait object</i>. Predlog radi, i zato kutija često ostane i tamo gde bi moglo bez nje.</p>`],
      ["Šta se plaća", `<p>Jedna alokacija po pozivu <code>cheap</code>, i jedno oslobađanje. Prolaz kroz lanac ne alocira ništa više; oboje broji test <code>allocations_per_call</code>. Uz to svaki <code>next</code> ide preko tabele metoda. Kako takav pokazivač izgleda: <a href="../../memory/trait_objects/index.html">Box&lt;dyn Trait&gt;</a>.</p>`],
      ["Šta se izgubi", `<p>Lanac ume i unazad, ali <code>dyn Iterator</code> to ne kaže, pa <code>cheap(…).rev()</code> daje <code>E0277</code>. Zato smer mora da uđe kao parametar. Kutija nije ni <code>Send</code> dok se to ne dopiše: <code>Box&lt;dyn Iterator&lt;…&gt; + Send&gt;</code>. Moglo bi i <code>Box&lt;dyn DoubleEndedIterator&gt;</code>, ako se neko seti.</p>`],
      ["Zašto + 'a", `<p>Kutija bez oznake obećava da u njoj nema pozajmica (<code>'static</code>), osim ako stoji iza reference. Naš lanac gleda policu, pa mora da piše <code>+ 'a</code>. Isto se kraće piše <code>+ '_</code>.</p>`],
    ],
    frames: (input) => flow(input, BOXED), draw: draw(BOXED),
  };

  // ---------- 2. impl ----------
  const OPAQUE = {
    heap: false, type: SHORT, size: "24 bajta: ceo lanac je ovde",
    call: (w) => ["let items = cheap(shelf, limit);", w === "down" ? "add(&mut out, items.rev());" : "add(&mut out, items);"], pull: () => PULL,
    intro: () => [
      { hl: [") -> impl DoubleEndedIterator<Item = &Item> {"], say: `${code("impl")} u povratnom tipu znači: vraćam jedan određen tip, ime mu ne kažem, a obećavam šta ume. Ovde ume da se čita sa oba kraja.` },
      { error: true, hl: ["shelf.iter().filter(move |item| item.price < limit)"], say: `Jedan <b>određen</b> tip: ${code("if")} sa dva lanca unutar ove funkcije se ne prevodi. Zato ${code("cheap")} uvek vraća isti lanac, a smer više nije njen posao.` },
    ],
    calls: (s, input) => (s ? `Nova polica, nov lanac, opet na istom mestu na stack-u. Alokacija nema.` : `Pozivalac dobija sam lanac, ne adresu. ${input.down ? `Dodaje ${code(".rev()")}, što sme zato što u potpisu piše ${code("DoubleEndedIterator")}, i odmah ga predaje funkciji ${code("add")}.` : `Smer je „rastuće“, pa ga predaje funkciji ${code("add")} kakav jeste.`}`),
    end: (input) => ({ hl: ["fn add<'a>(out: &mut Vec<&'a str>, items: impl Iterator<Item = &'a Item>) {"], say: `Ponuda je ista, ${code(show(names(input)))}, a na heap-u za lance nije bilo ničega. Obe grane zovu ${code("add")}, i svaka joj predaje svoj tip: nigde ne mora da postoji promenljiva koja je čas jedno, čas drugo.` }),
  };
  const opaque = {
    id: "impl", tab: "2. impl Trait", name: "impl DoubleEndedIterator", file: "opaque", title: "Jedan lanac, a smer bira onaj ko zove", height: H, best: true,
    lead: "Funkcija vraća uvek isti lanac i u potpisu kaže da ume i unazad. Pozivalac sam doda <code>.rev()</code>. Dva tipa i dalje postoje, ali se nikad ne sreću u jednoj promenljivoj.",
    pro: "Bez alokacije; funkcija ima jedan posao i ne prima smer; pozivi su poznati pri prevođenju", con: "Radi dok se oblici mogu izvesti iz jednog lanca; tip nema ime, pa ne može u polje",
    article: [
      ["Ideja", `<p>Pitanje „kako da vratim dva tipa“ ima bolji odgovor od kutije: <b>ne vraćaj dva</b>. Smer nije osobina izbora „jeftiniji od granice“, nego osobina čitanja. Kad funkcija obeća <code>DoubleEndedIterator</code>, čitalac bira kraj.</p>`],
      ["Zašto se ovde grane prevode", `<p>U <code>cheap</code> bi grane morale da se slože u jedan povratni tip. U <code>offer</code> ne moraju: svaka grana <b>potroši</b> svoj lanac i vrati <code>()</code>. Funkcija <code>add</code> se prevede dvaput, jednom za svaki tip, pa se telo ne piše dvaput.</p>`],
      ["Šta potpis obećava", `<p>Tačno ono što u njemu piše. Sa golim <code>impl Iterator</code> bi <code>.rev()</code> pao sa <code>E0277</code>, iako lanac unutra to ume. Jedini izuzetak su <code>Send</code> i <code>Sync</code>: oni se vide i kad nisu napisani. To je zgodno, a i opasno, jer ih izmena <i>tela</i> funkcije može tiho oduzeti pozivaocu.</p>`],
      ["Šta povratni tip pozajmljuje", `<p>U izdanju 2024 <code>impl Trait</code> podrazumeva da drži <b>sve</b> pozajmice iz parametara. U izdanju 2021 drži samo one koje se pominju, ovde preko <code>&amp;Item</code>. Kad lanac u stvari ne gleda parametar, u izdanju 2024 se to kaže sa <code>+ use&lt;&gt;</code>. Animacija je u tabu „Dublje“, a oba izdanja su u doktestovima.</p>`],
      ["Zamke", `
        <ul><li><b>Dva zatvorenja nisu isti tip,</b> ni kad im je tekst isti. Zato <code>if a { x.filter(|p| …) } else { x.filter(|p| …) }</code> daje <code>E0308</code>: <i>no two closures, even if identical, have the same type</i>. Često je dovoljno da uslov uđe u jedno zatvorenje.</li>
        <li><b>Tip nema ime.</b> Ne može u polje strukture (<code>E0562</code>) ni u <code>type IntoIter</code>. Kad treba ime, piše se <a href="../custom_iterator/index.html">sopstveni iterator</a>.</li>
        <li><b>Previše obećano.</b> <code>DoubleEndedIterator</code> je deo ugovora. Ako polica sutra postane tok sa mreže, potpis mora da se menja.</li></ul>`],
    ],
    frames: (input) => flow(input, OPAQUE), draw: draw(OPAQUE),
  };

  // ---------- 3. Either ----------
  const EITHER = {
    heap: false, type: { up: "Either::Up(Filter<Iter, …>)", down: "Either::Down(Rev<Filter<…>>)" }, size: "32 bajta: lanac i koja je varijanta",
    call: (w) => [w === "down" ? "Either::Down(items.rev())" : "Either::Up(items)", "let items = cheap(shelf, limit, down);"], pull: (w) => (w === "down" ? "Either::Down(chain) => chain.next()," : "Either::Up(chain) => chain.next(),"),
    intro: () => [
      { hl: ["pub enum Either<A, B> {"], say: `Ako funkcija ipak mora da vrati oba oblika, može i bez kutije: ${code("enum")} sa po jednom varijantom za svaki lanac je <b>jedan</b> tip.` },
      { plan: true, hl: ["impl<T, A, B> Iterator for Either<A, B>"], say: `Da bi i on bio iterator, treba mu ${code("next")}, koji pita koja je varijanta i prosledi poziv pravom lancu.` },
    ],
    calls: (s, input) => (s ? `Nova polica, nov ${code("Either")}, opet na stack-u.` : `Smer je ${code(input.down ? "opadajuće" : "rastuće")}, pa se lanac pakuje u varijantu ${code(input.down ? "Down" : "Up")}. Druga varijanta u ovom pozivu ne postoji, ali tip ostavlja mesta za obe.`),
    end: (input) => ({ hl: [") -> impl Iterator<Item = &Item> {"], say: `Ista ponuda, ${code(show(names(input)))}, bez alokacije, i smer je ostao u funkciji. Cena je tip od dvadesetak redova i pitanje „koja varijanta“ pri svakom ${code("next")}.` }),
  };
  const either = {
    id: "either", tab: "3. Enum", name: "Enum sa dva lanca", file: "either", title: "Jedan tip koji je ili jedno ili drugo", height: H,
    lead: "Dva lanca stanu u <code>enum</code> koji je i sam iterator. Funkcija vraća jedan tip, a kutije nema.",
    pro: "Obe grane ostaju u funkciji, bez heap-a; radi i kad se oblici ne mogu izvesti iz jednog lanca", con: "Tip i impl se pišu ručno, a svaka nova grana traži novu varijantu",
    article: [
      ["Kada je ovo pravi izbor", `<p>Kad lanci zaista dolaze iz različitih izvora: jedna grana čita policu, a druga magacin. Tu <code>.rev()</code> ne pomaže, jer nema zajedničkog početka. A grana je malo i poznate su.</p>`],
      ["Zašto se ovo prevodi", `<p><code>Either&lt;A, B&gt;</code> je jedan tip, ma koja varijanta bila unutra. Obe grane u <code>cheap</code> daju isti <code>Either&lt;Filter&lt;…&gt;, Rev&lt;Filter&lt;…&gt;&gt;&gt;</code>, pa je pravilo „jedan određen tip“ ispunjeno.</p>`],
      ["Šta se tiho izgubi", `<p>Napisan je samo <code>next</code>. <code>size_hint</code> je podrazumevan, <code>(0, None)</code>, i <code>rev()</code> ne radi dok se ne napiše i <code>DoubleEndedIterator</code>. Paket <code>either</code> ima isti tip sa svim tim već napisanim; nije korišćen ovde.</p>`],
      ["Veličina", `<p>Mesta ima za veću varijantu i oznaku koja je unutra: ovde 32 bajta, a sam lanac 24. Test <code>sizes</code> to meri. Zašto je tako: <a href="../../memory/enum_size/index.html">Option and enum size</a>.</p>`],
    ],
    frames: (input) => flow(input, EITHER), draw: (f, input) => (f.plan ? [...draw(EITHER)(f, input), ...box("pl", { x: 400, y: 236, w: 344, h: 70 }, "match self", { lines: ["Up(chain) => chain.next()", "Down(chain) => chain.next()"], state: "active" })] : draw(EITHER)(f, input)),
  };

  // ---------- poređenje ----------
  const compare = {
    verdictTitle: "Izabrano: impl DoubleEndedIterator",
    verdict: () => `<p>Sva tri rešenja daju istu ponudu. Kutija za to alocira po jednom za svaku policu, a <code>enum</code> traži nov tip. Kad se dva oblika razlikuju samo po tome <i>kako se isti lanac čita</i>, najbolje je da funkcija vrati taj jedan lanac, a pozivalac ga čita kako mu treba.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad grane počinju iz različitih izvora. Tada jednog lanca nema. Za dve-tri poznate grane uzmi <code>enum</code>, a za više njih, ili kad spisak nije zatvoren, <code>Box&lt;dyn Iterator&gt;</code>.</li>
      <li><b>Kutija ostaje i ovde:</b> polje strukture bez parametra tipa, <code>Vec</code> različitih lanaca, metoda trait-a koji se koristi kroz <code>dyn</code>, i funkcija koja u lanac uključuje samu sebe.</li>
      <li><b>Kutija nije greška.</b> Kad se funkcija zove jednom po zahtevu, jedna alokacija ne menja ništa, a kod je kraći od oba druga.</li>
      <li><b>Brzina nije merena.</b> Izmeren je samo broj alokacija, testom.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>Box&lt;dyn&gt;</th><th>impl</th><th>enum</th></tr></thead><tbody>
        <tr><td>samo najskuplji artikal ispod granice</td><td><code>cheap(…, true).next()</code></td><td><code>cheap(…).next_back()</code></td><td><code>cheap(…, true).next()</code></td></tr>
        <tr><td>treći način: prvo oni na sniženju, iz drugog spiska</td><td>nova grana</td><td>ne može iz istog lanca; <code>chain</code> ako idu zajedno</td><td>nova varijanta i grana u <code>next</code></td></tr>
        <tr><td>i cena mora iznad donje granice</td><td>uslov u <code>filter</code></td><td>uslov u <code>filter</code></td><td>uslov u <code>filter</code></td></tr>
        <tr><td>lanac ide u drugu nit</td><td>dopisati <code>+ Send</code></td><td>ništa</td><td>ništa</td></tr>
        <tr><td>polica iza <code>&amp;dyn Shelf</code></td><td>radi</td><td><code>E0038</code></td><td><code>E0038</code></td></tr></tbody></table>`],
      ["Četiri mesta gde kutija ostaje", `
        <ul><li><b>Trait kroz <code>dyn</code>.</b> <code>fn prices(&amp;self) -&gt; impl Iterator</code> u trait-u je dozvoljen, ali takav trait ne može iza <code>dyn</code>. Tabela metoda ne može da kaže koliki je povratni tip. Više: <a href="../dyn_compatible/index.html">Dyn-compatible trait</a>.</li>
        <li><b>Rekurzija.</b> Lanac koji sadrži lanac iste funkcije bio bi beskonačno velik, <code>E0720</code>. Sa kutijom radi, test <code>recursion_needs_a_box</code>.</li>
        <li><b>Polje strukture.</b> <code>impl</code> u polju ne sme. Može parametar tipa, <code>struct Report&lt;I: Iterator&gt;</code>, ali se on onda širi na sve što <code>Report</code> pominje.</li>
        <li><b>Otvoren spisak.</b> Oblike bira podešavanje ili dodatak programa, pa ih u kodu ne možeš nabrojati.</li></ul>`],
      ["Isto važi i van iteratora", `<p>Funkcija koja vraća zatvorenje: <code>fn below(limit: u32) -&gt; impl Fn(u32) -&gt; bool</code> umesto <code>Box&lt;dyn Fn(u32) -&gt; bool&gt;</code>. Isto pravilo, jedan određen tip, i ista granica kod dve grane. A <code>async fn</code> je već to: vraća neki <code>impl Future</code>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Vratiti <code>Vec</code>.</b> Oba smera su tada isti tip, ali se cela polica prepiše zbog dva artikla.</li>
        <li><b>Kutija na strani pozivaoca,</b> <code>let items: &amp;mut dyn Iterator&lt;Item = _&gt; = if down { &amp;mut a } else { &amp;mut b }</code>. Bez heap-a, uz poziv preko tabele. Korisno kad je potrošač dugačak, a ne želi se kopija za svaki tip.</li>
        <li><b>Dva <code>Option</code>-a spojena sa <code>chain</code>.</b> Jedan je uvek prazan. Radi i bez novog tipa, ali čitalac mora da pogodi zašto.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const SIGN = [["impl Iterator", "E0277", 0], ["Box<dyn Iterator>", "E0277", 0], ["impl DoubleEndedIterator", "radi", 1], ["Box<dyn DoubleEndedIterator>", "radi", 1]];
  const promise = {
    label: "Isti lanac, četiri potpisa: sme li pozivalac .rev()", height: 262,
    frames: () => [
      { on: 0, say: "Unutra je <code>slice::Iter</code>, koji ume unazad. Potpis kaže samo „iterator“, pa <code>.rev()</code> ne prolazi. Pozivalac vidi obećanje, a ne tip." },
      { on: 1, say: "Kod kutije je isto, iz drugog razloga: tabela metoda za <code>dyn Iterator</code> i nema čitanje sa kraja." },
      { on: 2, say: "Kad je u potpisu <code>DoubleEndedIterator</code>, pozivalac sme oba kraja. Lanac je isti, samo je obećano više." },
      { on: 3, say: "I kutija može da obeća više. Razlika između <code>impl</code> i <code>Box</code> nije u tome šta ume, nego gde lanac stoji i da li mora uvek da bude isti." },
    ],
    draw(f) {
      const m = [label("h0", 12, 26, "povratni tip"), label("h1", 470, 26, "poziv .rev()")];
      SIGN.forEach(([t, v, ok], i) => {
        const y = 40 + i * 54, on = i === f.on;
        m.push(mark.cell(`a${i}`, 12, y, 380, 40, t, { size: 14, state: on ? "active" : i < f.on ? "seen" : "idle" }));
        if (i <= f.on) m.push(mark.link(`w${i}`, 395, y + 20, 466, y + 20, { arrow: true, state: on ? "active" : "idle" }), mark.cell(`v${i}`, 470, y, 160, 40, v, { size: 14, state: ok ? "found" : "compare" }));
      });
      return m;
    },
  };
  const CAP = [["izdanje 2021", "impl Iterator<Item = usize>", false], ["izdanje 2024", "impl Iterator<Item = usize>", true], ["izdanje 2024", "... + use<>", false]];
  const capture = {
    label: "Šta vraćeni lanac drži: places(&shelf) -> 1..=shelf.len()", height: 270,
    frames: () => [
      { on: -1, say: "Funkcija iz police pročita samo dužinu i vrati brojeve mesta, <code>1..=2</code>. Lanac u policu više ne gleda. Sme li polica da se menja dok on postoji?" },
      { on: 0, say: "U izdanju 2021 sme. Pozajmica se u potpisu ne pominje, pa je lanac i ne drži." },
      { on: 1, say: "U izdanju 2024 isti red znači „možda drži sve parametre“. <code>shelf.push(130)</code> daje <code>E0502</code>, uz napomenu da je pravilo promenjeno." },
      { on: 2, say: "<code>use&lt;&gt;</code> je prazan spisak onoga što se drži. Polica je opet slobodna, i to sada piše u potpisu umesto da se podrazumeva." },
    ],
    draw(f) {
      const V = { x: 16, y: 44, w: 220, h: 56 }, N = { x: 500, y: 44, w: 244, h: 56 }, [ed, sign, holds] = CAP[f.on] ?? ["", "", null];
      const m = [label("a", 16, 32, "shelf"), label("b", 500, 32, "numbers"), ...box("v", V, "Vec<u32>", { lines: ["60, 90"], state: f.on < 0 ? "active" : holds ? "compare" : "idle" }), ...box("n", N, "1..=2", { lines: ["1, 2"], state: "active" })];
      if (f.on < 0) return [...m, mark.text("q", 380, 160, "gleda li numbers u shelf?", { size: 15, cls: "strong", anchor: "middle" })];
      if (holds) m.push(mark.link("h", 497, 72, 240, 72, { arrow: true, state: "compare" }), mark.text("ht", 368, 62, "drži pozajmicu", { size: 13, anchor: "middle", onWire: true }));
      m.push(mark.cell("e", 16, 130, 160, 40, ed, { size: 14, state: "active" }), mark.cell("s", 190, 130, 554, 40, `-> ${sign}`, { size: 14, state: "active" }));
      m.push(mark.cell("p", 16, 200, 220, 42, "shelf.push(130);", { size: 14, state: "idle" }), mark.link("pw", 239, 221, 296, 221, { arrow: true, state: "active" }), mark.cell("r", 300, 200, 300, 42, holds ? "E0502" : "prevodi se", { size: 15, state: holds ? "compare" : "found" }));
      return m;
    },
  };

  LC.start({
    title: "impl Trait instead of Box<dyn Iterator>", group: "Iterators", home: "rust_patterns/index.html", strict: true,
    summary: "Funkcija vraća lanac kao impl Trait, bez alokacije; kutija ostaje za oblike koji ne mogu da se svedu na jedan tip.",
    input: {
      fields: [{ id: "shelves", label: "police", size: 60 }, { id: "limit", label: "jeftinije od", size: 5 }, { id: "order", label: "smer", size: 10 }],
      presets: [
        { label: "Od najskupljeg", values: { shelves: "hleb 60, sok 90, mleko 130, sir 320 | čaj 150, med 480 | so 30, ulje 190, kafa 350", limit: "300", order: "opadajuće" } },
        { label: "Od najjeftinijeg", values: { shelves: "hleb 60, sok 90, mleko 130, sir 320 | čaj 150, med 480 | so 30, ulje 190, kafa 350", limit: "300", order: "rastuće" } },
        { label: "Jedna polica", values: { shelves: "so 30, hleb 60, sok 90, čaj 150, ulje 190", limit: "160", order: "opadajuće" } },
        { label: "Sve preskupo", values: { shelves: "sir 320 | med 480, kafa 550", limit: "100", order: "rastuće" } },
        { label: "Isto kao dva pa okreni", values: { shelves: "hleb 60, sok 90 | čaj 150", limit: "200", order: "opadajuće" } },
      ],
      parse(v) {
        const shelves = v.shelves.split("|").map((part, s) => {
          const items = part.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
            const hit = /^([a-zčćšđž]{1,7})\s+(\d{1,3})$/i.exec(t);
            if (!hit) throw new Error(`„${t}“: piše se naziv do 7 slova i cena od 0 do 999.`);
            return { name: hit[1], price: +hit[2] };
          });
          if (!items.length || items.length > 5) throw new Error(`Polica ${s + 1}: za prikaz od jednog do pet artikala.`);
          if (items.some((x, i) => i && x.price < items[i - 1].price)) throw new Error(`Polica ${s + 1} mora da bude uređena po ceni, od najniže.`);
          return items;
        });
        if (shelves.length > 3) throw new Error("Za prikaz najviše tri police, odvojene uspravnom crtom.");
        if (!/^\s*\d{1,3}\s*$/.test(v.limit)) throw new Error("Granica je ceo broj od 0 do 999.");
        const order = v.order.trim().toLowerCase();
        if (!["rastuće", "opadajuće"].includes(order)) throw new Error("Smer je „rastuće“ ili „opadajuće“.");
        return { shelves, limit: +v.limit, down: order === "opadajuće" };
      },
      random(rnd) {
        const int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pool = ["so", "hleb", "sok", "čaj", "ulje", "sir", "med", "kafa"];
        return { limit: int(0, 999), down: rnd() < 0.5, shelves: Array.from({ length: int(1, 3) }, () => Array.from({ length: int(1, 5) }, () => int(1, 999)).sort((a, b) => a - b).map((price) => ({ name: pool[int(0, 7)], price }))) };
      },
      valid: ({ shelves, limit, down }, answer) => answer === (shelves.flatMap((shelf) => { const c = shelf.filter((x) => x.price < limit); return (down ? c.reverse() : c).slice(0, 2).map((x) => x.name); }).join(", ") || "nema"),
    },
    scenes: [task, boxed, opaque, either],
    compare,
    deep: {
      title: "impl Trait instead of Box<dyn Iterator>, dublje",
      figures: { "Struktura": promise, "Rešenje": capture },
      article: [
        ["Problem", `<p>Lanac od <code>filter</code> i <code>rev</code> ima tip koji niko ne želi da piše, a zatvorenje u njemu tip koji niko i ne može da napiše. Najbrži izlaz je kutija. Ona sakrije ime, ali sakrije i sve ostalo, i preseli lanac na heap samo zato što mu ne znamo ime.</p>`],
        ["Rešenje", `<p><code>impl Trait</code> sakrije ime, a tip ostavi. Prevodilac i dalje zna tačno šta je unutra, koliko je veliko i koji <code>next</code> se zove. Pozivalac zna samo ono što je obećano.</p><p>Obećanje ima i drugi deo koji se lako previdi: šta vraćena vrednost <i>pozajmljuje</i>. Tu se izdanja 2021 i 2024 razlikuju, i to je na slici.</p>`],
        ["Analogija", `<p>Kovertirana ponuda. Na koverti piše „ponuda za krečenje“, i unutra je uvek ista vrsta papira, samo je ne vidiš. Kutija je poštanski sanduk: u njega staje bilo šta, ali moraš do pošte, i za svaki predmet posebno.</p>`],
        ["Struktura", `
          <ul><li><b>Funkcija</b> bira tip i ne kaže ga: <code>-&gt; impl DoubleEndedIterator&lt;Item = &amp;Item&gt;</code>.</li>
          <li><b>Obećanje</b>: trait iz potpisa, <code>Item</code> i pozajmice.</li>
          <li><b>Pozivalac</b> koristi samo obećano. Tip može da se promeni, a da se kod pozivaoca ne menja.</li></ul>
          <p>Kod parametra je obrnuto: <code>items: impl Iterator</code> znači da tip bira <i>pozivalac</i>, a funkcija prima svaki.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Funkcija uvek pravi isti oblik lanca, a menja se samo podatak u njemu.</li>
          <li>Lanac se odmah troši, u petlji ili sledećem lancu.</li>
          <li>U tipu postoji zatvorenje, pa ime ni ne može da se napiše.</li></ul>
          <p>Ne primenjuje se kad je baš raznolikost svrha: spisak koraka iz podešavanja, dodaci, polja koja se menjaju dok program radi. Koji oblik tada izabrati: <a href="../dispatch/index.html">Enum, dyn or generics for dispatch</a>.</p>`],
        ["Kako se implementira", `
          <ol><li>Napiši telo sa jednim lancem i povratni tip <code>impl Iterator&lt;Item = …&gt;</code>.</li>
          <li>Kad stigne <code>if</code>, prvo pitaj da li uslov može u zatvorenje: <code>filter(move |x| !strict || x.price &lt; limit)</code>.</li>
          <li>Ako je razlika u načinu čitanja, obećaj više (<code>DoubleEndedIterator</code>, <code>ExactSizeIterator</code>, <code>Clone</code>) i pusti pozivaoca da bira.</li>
          <li>Ako su izvori različiti i ima ih dva-tri, <code>enum</code>.</li>
          <li>Tek onda <code>Box&lt;dyn Iterator&gt;</code>, i to sa <code>+ '_</code>, a po potrebi i <code>+ Send</code>.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> tri police, nula alokacija umesto tri; lanac od 24 bajta stoji u okviru funkcije koja ga troši.</li>
          <li><b>Za:</b> <code>cheap</code> više ne prima smer, pa ne mora ni da zna da smer postoji; grana je kod onoga ko o smeru odlučuje.</li>
          <li><b>Protiv:</b> svaka grana kod pozivaoca pravi svoju kopiju koda koji troši lanac.</li>
          <li><b>Protiv:</b> greška u kojoj se pominje <code>Rev&lt;Filter&lt;Iter&lt;'_, Item&gt;, {closure}&gt;&gt;</code> teža je za čitanje od one sa kutijom.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../custom_iterator/index.html"><b>Custom iterator instead of returning a Vec</b></a>: korak pre ovoga, zašto se uopšte vraća iterator.</li>
          <li><a href="../into_iterator/index.html"><b>IntoIterator for your own type</b></a>: mesto gde <code>impl</code> još ne sme, pa tip mora da se imenuje.</li>
          <li><a href="../dispatch/index.html"><b>Enum, dyn or generics for dispatch</b></a>: isti izbor, kad se bira ponašanje a ne lanac.</li>
          <li><a href="../dyn_compatible/index.html"><b>Dyn-compatible trait</b></a>: zašto metoda sa <code>impl</code> ne može kroz <code>dyn</code>.</li>
          <li><a href="../../memory/iterator_chains/index.html"><b>Iterator chains</b></a>: kako lanac izgleda na stack-u.</li>
          <li><a href="../../memory/trait_objects/index.html"><b>Box&lt;dyn Trait&gt;</b></a>: dva dela pokazivača i tabela metoda.</li>
          <li><a href="../../concepts/impl-iterator.html"><b>impl Iterator</b></a> i <a href="../../concepts/impl-fn.html"><b>impl Fn</b></a>: pojmovi, sa zadacima.</li><li><a href="../lazy_side_effects/index.html"><b>No side effects in map</b></a>: zašto vraćen lanac ne sme ništa da menja: o tome koliko će se izvršiti odlučuje pozivalac.</li><li><a href="../display_fragment/index.html"><b>Return impl Display instead of String</b></a>: isti oblik potpisa za tekst: vraća se uputstvo za ispis.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/reference/types/impl-trait.html" target="_blank" rel="noopener">Impl trait</a>, <a href="https://doc.rust-lang.org/reference/types/impl-trait.html#precise-capturing" target="_blank" rel="noopener">Precise capturing</a>, <a href="https://doc.rust-lang.org/edition-guide/rust-2024/rpit-lifetime-capture.html" target="_blank" rel="noopener">RPIT lifetime capture rules</a> iz vodiča za izdanje 2024 i <a href="https://doc.rust-lang.org/std/iter/trait.DoubleEndedIterator.html" target="_blank" rel="noopener">DoubleEndedIterator</a>.</p>`],
      ],
    },
  });
})();
