// Split borrows instead of borrowing all of self: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const report = (s) => `ukupno: ${s.total}, nema: ${s.missing.length ? s.missing.join(", ") : "ništa"}`;

  /** Naplata kao u src: uzima se prva stavka police sa tim imenom i dovoljno komada. */
  const trace = ({ cart, stock }) => {
    let now = stock.map((s) => s.left), total = 0;
    const missing = [], steps = [];
    for (const line of cart) {
      const before = { left: now, total, missing: [...missing] };
      const at = stock.findIndex((s, i) => s.name === line.name && now[i] >= line.qty), ok = at >= 0, price = ok ? stock[at].price * line.qty : 0;
      const known = stock.findIndex((s) => s.name === line.name);
      if (ok) { now = now.map((v, i) => (i === at ? v - line.qty : v)); total += price; } else missing.push(line.name);
      steps.push({ line, at, ok, price, known, have: known < 0 ? null : before.left[known], before, after: { left: now, total, missing: [...missing] } });
    }
    return { steps, start: { left: stock.map((s) => s.left), total: 0, missing: [] }, end: { left: now, total, missing } };
  };

  // ---------- zajednički crtež ----------
  const COL = [{ x: 16, w: 160 }, { x: 192, w: 210 }, { x: 418, w: 130 }, { x: 564, w: 180 }], mid = (i) => COL[i].x + COL[i].w / 2;
  /** Pojas pozajmice ispod polja od `a` do `b`; `row` je red u kome stoji. */
  const band = (key, a, b, row, text, state) => mark.cell(`g_${key}`, COL[a].x, 222 + row * 34, COL[b].x + COL[b].w - COL[a].x, 28, text, { size: 13, state });
  const frame = (f, input, names = ["cart", "stock", "total", "missing"]) => {
    const m = names.map((n, i) => mark.cell(`c${i}`, COL[i].x, 30, COL[i].w, 180, "", { state: f.held?.[i] ?? "idle" }));
    names.forEach((n, i) => m.push(mark.text(`h${i}`, mid(i), 50, n, { anchor: "middle", size: 14, cls: "strong" })));
    m.push(label("shop", 16, 20, "Shop"));
    input.cart.forEach((l, i) => m.push(mark.cell(`l${i}`, 24, 62 + i * 36, 144, 30, `${l.name} ${l.qty}`, { size: 13, state: i === f.cur ? "active" : f.cur > i || f.done ? "seen" : "idle" })));
    input.stock.forEach((s, i) => m.push(mark.cell(`s${i}`, 200, 62 + i * 36, 194, 30, `${s.name} ${f.v.left[i]} po ${s.price}`, { size: 13, state: i === f.touch ? (f.short ? "compare" : "found") : "idle" })));
    m.push(mark.cell("t", 426, 62, 114, 40, f.v.total, { size: 18, state: f.paid ? "found" : "idle" }));
    f.v.missing.forEach((t, i) => m.push(mark.cell(`x${i}`, 572, 62 + i * 36, 164, 30, t, { size: 13, state: f.lack && i === f.v.missing.length - 1 ? "compare" : "seen" })));
    for (const b of f.bands ?? []) m.push(band(...b));
    return m;
  };
  const count = (n) => mark.text("cnt", 744, 316, `kopirano redova: ${n}`, { anchor: "end", size: 15, cls: "strong" });
  const what = (s) => `${s.line.name} ${s.line.qty}`;
  const took = (s) => (s.ok ? `Sa police se skida ${code(s.line.qty)}, ostaje ${code(s.after.left[s.at])}. Cena je ${code(s.price)}.` : s.have == null ? `Artikla ${code(s.line.name)} na polici nema.` : `Na polici je ${code(s.have)}, a traži se ${code(s.line.qty)}. Polica se ne menja.`);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Čitaj korpu, menjaj policu", height: 340,
    lead: "Naplata prolazi kroz korpu i za svaki red skida robu sa police. Korpa i police su polja iste strukture. Jedno se samo čita, a drugo menja.",
    article: [
      ["Šta se tačno traži", `
        <p>Red korpe <code>cigla 30</code> traži 30 komada. Na polici <code>cigla 100 po 5</code> znači da ih ima 100, svaki po ceni 5. Ako ima dovoljno, komadi se skidaju i cena se dodaje u <code>total</code>. Ako nema, ime ide u <code>missing</code>, a polica ostaje ista.</p>
        <p>Korpa mora da ostane cela, jer se posle naplate štampa na računu.</p>`],
      ["Zašto ovo uopšte puca", `
        <p>Prirodno je da skidanje sa police bude metoda prodavnice, <code>fn take(&amp;mut self, …)</code>, i da se zove iz petlje:</p>
        <pre><code>for line in &amp;self.cart {
    self.take(&amp;line.name, line.qty);
}

error[E0502]: cannot borrow `+"`*self`"+` as mutable because it is
              also borrowed as immutable</code></pre>
        <p>Dok petlja traje, korpa je pozajmljena za čitanje. A <code>&amp;mut self</code> znači „dajte mi <b>celu</b> prodavnicu, i neka je niko drugi ne gleda“. U celoj prodavnici je i korpa.</p>`],
      ["Da li prevodilac preteruje?", `
        <p>U ovom telu da: <code>take</code> korpu ne dira. Ali on telo pri pozivu namerno <b>ne gleda</b>, samo potpis. Da je gledao, svaka izmena unutar jedne metode mogla bi da pokvari kod koji je zove, možda u tuđem paketu. Potpis je ugovor, a ovaj ugovor traži previše.</p>
        <p>Sama zabrana nije formalnost. Da <code>take</code> doda red u korpu, spisak bi mogao da se preseli na drugo mesto, a petlja bi nastavila da čita staro.</p>`],
    ],
    frames(input) {
      const t = trace(input), f = [{ v: t.start, cur: -1, say: `Redova u korpi: ${code(input.cart.length)}. Prodavnica ima četiri polja: korpu, policu, zbir i spisak onoga čega nema.` }];
      t.steps.forEach((s, cur) => f.push({ v: s.after, cur, touch: s.ok ? s.at : s.known, short: !s.ok, paid: s.ok, lack: !s.ok, say: `${code(what(s))}: ${took(s)} ${s.ok ? `Zbir je ${code(s.after.total)}.` : `Ime ide u ${code("missing")}.`}` }));
      const b = { v: t.start, cur: 0 };
      f.push({ ...b, bands: [["a", 0, 0, 0, "čita petlja", "active"]], held: ["active"], say: "Sada isto to, ali iz ugla pozajmica. Petlja <code>for line in &self.cart</code> drži korpu od prvog do poslednjeg kruga." });
      f.push({ ...b, bands: [["a", 0, 0, 0, "čita petlja", "compare"], ["b", 0, 3, 1, "self.take(…) traži &mut self: sva četiri polja", "compare"]], held: ["compare", "compare", "compare", "compare"], say: "U petlji se zove metoda, i ona traži celu prodavnicu. Pojasevi se preklapaju na korpi: jedan je čita, drugi hoće isključivo za sebe. <code>E0502</code>." });
      f.push({ ...b, bands: [["a", 0, 0, 0, "čita petlja", "active"], ["b", 1, 1, 1, "menja se samo ovo", "found"]], held: ["active", "found"], answer: report(t.end), say: `A metoda stvarno dira samo policu. Sukoba u podacima <b>nema</b>, postoji samo u potpisu. Na kraju treba da bude: ${code(report(t.end))}.` });
      return f;
    },
    draw: (f, input) => frame(f, input),
  };

  const LOOP = "for line in &self.cart {", PAID = "Some(price) => self.total += price,", LACK = "None => self.missing.push(line.name.clone()),";
  /** Dva kadra po redu korpe, ista za sva rešenja osim pozajmica i teksta. */
  const walk = (f, t, { bands, after, call, lead, extra = {} }) => {
    let okSeen = false, lackSeen = false;
    t.steps.forEach((s, cur) => {
      f.push({ ...extra, cur, v: { ...s.before, left: s.after.left }, touch: s.ok ? s.at : s.known, short: !s.ok, bands, held: bands.held, hl: [call, ...(cur ? [] : ["item.left -= qty;"])], say: `${code(what(s))}: ${cur ? "" : lead}${took(s)}` });
      const first = s.ok ? !okSeen : !lackSeen;
      f.push({ ...extra, cur, v: s.after, paid: s.ok, lack: !s.ok, bands: after(s.ok), hl: [s.ok ? PAID : LACK], say: s.ok ? `Poziv je gotov i polica je opet slobodna. ${first ? `Cena ide u ${code("total")}, sada ${code(s.after.total)}.` : `Zbir je sada ${code(s.after.total)}.`}` : `Vraćeno je ${code("None")}, pa ${code(s.line.name)} ide u ${code("missing")}.${first ? " Kopira se samo to jedno ime, jer korpa mora da ostane cela." : ""}` });
      if (s.ok) okSeen = true; else lackSeen = true;
    });
  };

  // ---------- 1. kopija ----------
  const TAKE_SELF = "match self.take(&line.name, line.qty) {";
  const copy = {
    id: "kopija", tab: "1. Kopija korpe", name: "Kopija korpe", file: "copy", title: "Petlja ide po kopiji, a self je slobodan", height: 340,
    lead: "Ako korpa smeta dok se čita, pročitaj je unapred. Petlja ide preko posebnog spiska koji nije deo prodavnice, pa metoda sme da traži sve.",
    pro: "Jedna reč, a potpisi i struktura ostaju kakvi jesu", con: "Prepisuje se cela korpa, sa svim imenima, samo da bi se čitala",
    article: [
      ["Zašto se ovako počinje", `
        <p>Prevodilac se žali na pozajmicu, <code>clone</code> je uklanja, i program radi. Nije pogrešno: račun je tačan na svakom ulazu, što test <code>same_on_many_inputs</code> poredi sa druga dva rešenja na 500 slučajnih korpi.</p>`],
      ["Šta se plaća", `
        <p><code>self.cart.clone()</code> zauzme mesto za spisak i još po jedno za svako ime. Posle petlje se sve to oslobodi, a da nijedan bajt nije promenjen. Kopija služi samo da prevodiocu pokaže ono što programer već zna: da se korpa u petlji ne menja.</p>`],
      ["Skrivena cena: dve istine", `
        <p>Od kopiranja postoje dve korpe. Ako neko kasnije u <code>take</code> doda izmenu korpe, na primer umanji količinu na ono što je na polici, petlja će i dalje ići po staroj. Prevodilac bi to bez kopije zaustavio. Sa kopijom prolazi, i greška postaje pogrešan račun umesto poruke pri prevođenju.</p>`],
      ["Srodno: petlja po indeksu", `
        <p><code>for i in 0..self.cart.len()</code> takođe prolazi, jer se korpa pozajmljuje samo u redu u kome se čita. Ali pozajmljeno ime ne sme da živi preko poziva, pa se i tu na kraju kopira <code>line.name</code>. Kad su u korpi samo brojevi, ova petlja je pristojan izlaz.</p>`],
    ],
    frames(input) {
      const t = trace(input), f = [{ v: t.start, cur: -1, n: 0, hl: ["pub fn checkout(&mut self) {"], say: "Metoda <code>take</code> traži celu prodavnicu, pa korpa ne sme da bude pozajmljena dok se ona zove." }];
      const n = input.cart.length, all = ["b", 0, 3, 0, "self.take(…): &mut self, sva četiri polja", "compare"];
      f.push({ v: t.start, cur: -1, n, lines: true, hl: ["let lines = self.cart.clone();"], say: `Zato se korpa prepiše u ${code("lines")}. Kopiranih redova: ${code(n)}, i isto toliko imena. Ova kopija nije deo prodavnice.` });
      walk(f, t, { bands: Object.assign([all], { held: ["compare", "compare", "compare", "compare"] }), after: (ok) => [["b", ok ? 2 : 3, ok ? 2 : 3, 0, ok ? "self.total" : "self.missing", "active"]], call: TAKE_SELF, lead: "poziv zauzima sva četiri polja, a to sada nikome ne smeta. ", extra: { n, lines: true } });
      f.push({ v: t.end, cur: -1, done: true, n, gone: true, answer: report(t.end), hl: ["fn take(&mut self, name: &str, qty: u32) -> Option<u32> {"], say: `${code(report(t.end))}. Račun je tačan. Kopija se oslobađa, a korpa je sve vreme bila tu i niko je nije menjao.` });
      return f;
    },
    draw(f, input) {
      const m = [...frame(f, input), count(f.n)];
      if (!f.lines && !f.gone) return m;
      m.push(label("ln", 16, 316, "lines"));
      input.cart.forEach((l, i) => m.push(mark.cell(`k${i}`, 70 + i * 120, 296, 114, 30, `${l.name} ${l.qty}`, { size: 13, state: f.gone ? "ghost" : i === f.cur ? "active" : "compare" })));
      return m;
    },
  };

  // ---------- 2. slobodna funkcija ----------
  const CALL = { x: 16, y: 284, w: 160, h: 40 }, FN = { x: 250, y: 284, w: 250, h: 40 };
  const fnDraw = (f, input, caller, name, names) => [...frame(f, input, names), count(0),
    ...box("caller", CALL, caller, { state: f.cur >= 0 && !f.touching ? "active" : "idle" }), ...box("fn", FN, name, { size: 13, state: f.touching ? "active" : "idle" }),
    ...wire("cf", CALL, FN, { state: f.touching ? "active" : "idle" })];
  const part = (text) => Object.assign([["a", 0, 0, 0, "&self.cart", "active"], ["b", 1, 1, 0, text, "found"]], { held: ["active", "found"] });
  const partAfter = (ok) => [["a", 0, 0, 0, "&self.cart", "active"], ["b", ok ? 2 : 3, ok ? 2 : 3, 0, ok ? "self.total" : "self.missing", "found"]];
  const mapTouch = (f) => f.map((x) => ({ ...x, touching: x.touch != null && x.touch >= 0 || !!x.short }));
  const fields = {
    id: "funkcija", tab: "2. Slobodna funkcija", name: "Slobodna funkcija nad poljem", file: "fields", title: "Potpis traži samo policu", height: 340,
    lead: "<code>take</code> više nije metoda. Prima <code>&amp;mut [Item]</code>, pa u pozivu piše koje polje se pozajmljuje. Za dva različita polja prevodilac vidi da se ne dodiruju.",
    pro: "Nema kopije, struktura se ne menja, i u potpisu piše šta se dira", con: "Svako potrebno polje je još jedan parametar, a pravila police su razbacana po funkcijama",
    article: [
      ["Ideja", `
        <p>Unutar <b>jedne funkcije</b> prevodilac prati pozajmice po poljima. <code>&amp;self.cart</code> i <code>&amp;mut self.stock</code> su za njega dve nezavisne stvari, iako su obe iza istog <code>self</code>. Granica je poziv: preko njega prolazi samo ono što piše u potpisu. Zato potpis treba da kaže koje polje, a ne „sve“.</p>`],
      ["Zašto je to bezbedno", `
        <p>Polja strukture zauzimaju različita mesta u memoriji. Ko drži <code>&amp;mut</code> ka jednom, nema način da kroz njega stigne do drugog. Dve pozajmice se zato ne mogu sresti, ma šta funkcija radila sa svojom.</p>`],
      ["Detalji u Rustu", `
        <p><b><code>&amp;mut [Item]</code>, a ne <code>&amp;mut Vec&lt;Item&gt;</code>.</b> Funkcija menja stavke, ali ih ne dodaje i ne briše. Isečak to kaže, i ista funkcija radi nad nizom i nad delom police.</p>
        <p><b><code>self.total += price</code> u petlji.</b> Treće polje, opet odvojeno od korpe. Ni za njega ne treba ništa posebno.</p>
        <p><b>Funkcija bez <code>self</code> sme da ostane u <code>impl</code> bloku</b> i zove se <code>Self::take(&amp;mut self.stock, …)</code>. Razlika je samo u tome gde se čita.</p>`],
      ["Gde počinje da smeta", `
        <p>Kad funkciji zatreba još i spisak popusta, pa dnevnik, pa valuta, potpis ima šest parametara, i svaki pozivalac ih sve navodi. To je znak da neka od tih polja pripadaju zajedno, i da im treba ime.</p>`],
    ],
    frames(input) {
      const t = trace(input), b = part("&mut self.stock"), f = [{ v: t.start, cur: -1, hl: ["fn take(stock: &mut [Item], name: &str, qty: u32) -> Option<u32> {"], say: "Skidanje sa police je obična funkcija. U potpisu piše tačno šta se menja: stavke police." }];
      f.push({ v: t.start, cur: 0, bands: [b[0]], held: ["active"], hl: [LOOP], say: "Petlja pozajmljuje korpu, i drži je do kraja. Ostala tri polja su slobodna." });
      walk(f, t, { bands: b, after: partAfter, call: "match take(&mut self.stock, &line.name, line.qty) {", lead: "pojasevi stoje jedan pored drugog i ne preklapaju se. " });
      f.push({ v: t.end, cur: -1, done: true, answer: report(t.end), hl: ["pub fn checkout(&mut self) {"], say: `${code(report(t.end))}, bez ijedne kopije korpe. Jedino što se promenilo je potpis pomoćne funkcije.` });
      return mapTouch(f);
    },
    draw: (f, input) => fnDraw(f, input, "checkout", "take(&mut [Item], …)"),
  };

  // ---------- 3. delovi ----------
  const parts = {
    id: "delovi", tab: "3. Polica kao tip", name: "Polica kao zaseban tip", file: "parts", title: "Metoda na delu, a ne na celini", height: 340, best: true,
    lead: "Polica dobija svoj tip i svoju metodu. <code>&amp;mut self</code> i dalje znači „sve“, ali sada sve što ima polica, a ne prodavnica.",
    pro: "Opet metoda, sa kratkim potpisom, a polica se testira i bez prodavnice", con: "Struktura se menja, i svaki <code>shop.stock</code> u ostatku koda postaje <code>shop.stock.items</code>",
    article: [
      ["Ideja", `
        <p>Greška iz zadatka je mali savet o dizajnu: ako metoda dira samo deo strukture, možda je metoda <b>tog dela</b>. Sa tipom <code>Shelf</code>, poziv <code>self.stock.take(…)</code> pozajmljuje samo <code>self.stock</code>. Prevodilac vidi dva različita polja, isto kao kod slobodne funkcije.</p>`],
      ["Šta se dobija preko slobodne funkcije", `
        <p>Pravilo „skini samo ako ima dovoljno“ sada ima vlasnika. U stvarnom kodu bi <code>items</code> bilo privatno, pa policu niko ne bi mogao da smanji mimo <code>take</code>; ovde je otvoreno samo da bi testovi videli stanje. Test <code>shelf_works_alone</code> proverava policu bez korpe i računa.</p>
        <p>Kad polici zatreba još jedan podatak, na primer najmanja zaliha, on ide u <code>Shelf</code>. Potpis metode i svi pozivi ostaju isti. Slobodnoj funkciji bi trebao nov parametar.</p>`],
      ["Kako naći granicu", `
        <p>Za svaku metodu napiši koja polja čita, a koja menja. Polja koja se stalno pojavljuju zajedno su jedan deo. Ako se deli tako da metoda dela mora da zove celinu, granica je na pogrešnom mestu.</p>`],
      ["Zamke", `
        <ul><li><b>Getter vraća problem.</b> <code>fn shelf_mut(&amp;mut self) -&gt; &amp;mut Shelf</code> opet pozajmljuje celu prodavnicu, jer se iz potpisa ne vidi koje polje vraća. Unutar modula piši <code>self.stock</code>.</li>
        <li><b>Kroz čuvara ne radi.</b> Ako je prodavnica u <code>Mutex</code>-u, prvo napiši <code>let shop = &amp;mut *guard;</code>. Zašto, piše u tabu „Dublje“.</li>
        <li><b>Usitnjavanje.</b> Struktura od četiri polja ne treba da postane četiri strukture. Deo treba da ima bar jedno pravilo koje čuva.</li></ul>`],
    ],
    frames(input) {
      const t = trace(input), b = part("&mut self.stock"), f = [{ v: t.start, cur: -1, hl: ["pub struct Shelf {", "pub fn take(&mut self, name: &str, qty: u32) -> Option<u32> {"], say: "<code>take</code> je ponovo metoda sa <code>&mut self</code>, ali <code>self</code> je sada polica. Korpe u njoj nema." }];
      f.push({ v: t.start, cur: 0, bands: [b[0]], held: ["active"], hl: [LOOP], say: "Petlja je ista kao pre i drži korpu. Polica je drugo polje." });
      walk(f, t, { bands: b, after: partAfter, call: "match self.stock.take(&line.name, line.qty) {", lead: "pozajmljuje se samo polica, jer je ona ispred tačke. " });
      f.push({ v: t.end, cur: -1, done: true, answer: report(t.end), hl: ["pub stock: Shelf,"], say: `${code(report(t.end))}. Kopija nema, a pozajmice su iste kao kod slobodne funkcije. Razlika je što polica sada ima ime i svoja pravila.` });
      return mapTouch(f);
    },
    draw: (f, input) => fnDraw(f, input, "Shop::checkout", "Shelf::take(&mut self, …)", ["cart", "stock: Shelf", "total", "missing"]),
  };

  const compare = {
    verdictTitle: "Izabrano: polica kao zaseban tip",
    verdict: () => `<p>Drugo i treće rešenje pozajmljuju isto i ništa ne kopiraju. Treće je izabrano jer polica ovde ima svoje pravilo, „skini samo ako ima dovoljno“, a pravilu treba vlasnik. Kopija korpe daje isti račun, ali za njega prepiše sve redove.</p>
      <ul><li><b>Gde izabrano gubi:</b> traži izmenu strukture. Ako se polju <code>stock</code> pristupa sa mnogo mesta, sva ona se menjaju, a slobodna funkcija menja samo jedan potpis i njegove pozive.</li>
      <li><b>I gde još:</b> kad polja ne čine celinu. Pomoćna funkcija koja jednom sabere dva nevezana polja ne zaslužuje nov tip. Tada uzmi drugo rešenje.</li>
      <li><b>Kopija je u redu</b> kad se original u petlji <i>zaista</i> menja, pa treba stanje od pre izmene, ili kad su u spisku dva-tri broja.</li>
      <li><b>Brzina nije merena.</b> Prebrojani su kopirani redovi, a ne vreme.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>kopija</th><th>slobodna funkcija</th><th>zaseban tip</th></tr></thead><tbody>
        <tr><td>polica ima najmanju zalihu</td><td>polje u <code>Shop</code></td><td>polje i nov parametar u svakom pozivu</td><td>polje u <code>Shelf</code>, pozivi isti</td></tr>
        <tr><td>svako skidanje se beleži u dnevnik prodavnice</td><td>ništa, <code>take</code> već ima ceo <code>self</code></td><td>još jedan parametar, <code>&amp;mut self.log</code></td><td>dnevnik kao parametar, ili zapis u <code>checkout</code></td></tr>
        <tr><td>druga polica, u magacinu</td><td>nova metoda ili oznaka police</td><td>isti poziv sa <code>&amp;mut self.storage</code></td><td>još jedno polje tipa <code>Shelf</code></td></tr>
        <tr><td>test police bez korpe</td><td>mora cela prodavnica</td><td>dovoljan je niz</td><td>dovoljan je <code>Shelf</code></td></tr>
        <tr><td><code>take</code> sme da menja i korpu</td><td>prolazi ćutke, petlja ide po staroj</td><td>ne prevodi se dok petlja traje</td><td>ne prevodi se dok petlja traje</td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <ul><li><b><code>split_at_mut</code></b> deli jedan isečak na dva, koja se menjaju nezavisno.</li>
        <li><b><code>get_disjoint_mut</code></b> daje više elemenata odjednom. Za isti indeks naveden dvaput isečak vrati grešku, a istoimena metoda <code>HashMap</code>-a za isti ključ izazove paniku.</li>
        <li><b><code>RefMut::map_split</code></b> deli jednog čuvara na dva, svaki za svoj deo.</li>
        <li><b><code>iter_mut</code></b> je u suštini podela: daje <code>&amp;mut</code> ka svakom elementu, a nijedan dvaput.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Telo upisano u petlju.</b> Bez pomoćne funkcije nema ni potpisa, pa sve prolazi. Za pet redova je to najbolje rešenje. Smeta čim isto treba i na drugom mestu.</li>
        <li><b><code>mem::take(&amp;mut self.cart)</code>, pa vraćanje posle petlje.</b> Nema kopije, a korpa je dok petlja traje prazna i rani izlaz je tako i ostavi. O tome je <a href="../take_replace/index.html">Take and replace</a>.</li>
        <li><b><code>RefCell</code> oko svakog polja.</b> Provera se seli u vreme izvršavanja, i sukob postaje panika. Ovde sukoba nema, pa nema ni šta da se proverava.</li>
        <li><b>Prvo skupi, pa primeni.</b> Petlja napravi spisak izmena, a druga ih izvrši. Dobro kad izmena zavisi od cele korpe; ovde je suvišan prolaz.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const SIG = { x: 250, y: 34, w: 260, h: 50 }, BODY = { x: 250, y: 150, w: 260, h: 50 }, CALLER = { x: 16, y: 34, w: 170, h: 50 }, FLD = (i) => ({ x: 600, y: 24 + i * 52, w: 144, h: 38 });
  const contract = {
    label: "Šta se vidi sa mesta poziva", height: 250,
    frames: () => [
      { k: 0, say: "Pozivalac i telo metode se proveravaju <b>odvojeno</b>. Između njih je samo potpis." },
      { k: 1, say: "Sa mesta poziva se vidi <code>&mut self</code>. Računa se kao da je dirnuto svako polje, pa i korpa koju petlja čita." },
      { k: 2, say: "Telo dira samo <code>stock</code>. To je tačno danas, ali nije obećano: sutra u njega sme da se doda izmena korpe, a da potpis ostane isti." },
      { k: 3, say: "Promena potpisa je promena obećanja. Uz <code>&mut [Item]</code> telo više <b>ne može</b> da dirne korpu, pa pozivalac sme da je čita." },
    ],
    draw(f) {
      const m = [...box("c", CALLER, "checkout", { lines: ["čita cart"], state: f.k === 1 ? "active" : "idle" }),
        ...box("s", SIG, f.k === 3 ? "take(stock: &mut [Item])" : "take(&mut self)", { lines: ["potpis"], state: f.k === 1 ? "compare" : f.k === 3 ? "found" : "idle" }),
        ...box("b", BODY, "item.left -= qty", { lines: ["telo"], state: f.k === 2 ? "active" : f.k === 1 ? "ghost" : "idle" }),
        ...wire("cs", CALLER, SIG, { state: f.k === 1 || f.k === 3 ? "active" : "idle" }), ...wire("sb", SIG, BODY, { state: f.k === 2 ? "active" : "ghost" })];
      ["cart", "stock", "total", "missing"].forEach((t, i) => m.push(mark.cell(`f${i}`, FLD(i).x, FLD(i).y, 144, 38, t, { size: 14, state: f.k === 1 ? "compare" : (f.k === 2 && i === 1) || (f.k === 3 && i === 1) ? "found" : f.k === 3 && i === 0 ? "active" : "idle" })));
      if (f.k === 1) m.push(mark.link("all", 513, 59, 596, 59, { arrow: true, state: "compare" }));
      if (f.k === 2) m.push(mark.link("one", 513, 168, 597, 98, { arrow: true, state: "active" }));
      if (f.k === 3) m.push(mark.link("one", 513, 66, 597, 92, { arrow: true, state: "active" }));
      return m;
    },
  };
  const LEFT = [5, 8, 2, 9];
  const slices = {
    label: "Dve pozajmice istog niza", height: 230,
    frames: () => [
      { k: 0, v: LEFT, say: "Četiri komada prelaze sa police 0 na policu 2. Trebaju dve pozajmice za izmenu, i obe su iz istog niza." },
      { k: 1, v: LEFT, say: "<code>&mut left[0]</code> i <code>&mut left[2]</code> zajedno ne prolaze: <code>E0499</code>. Indeks je izračunata vrednost, pa prevodilac ne zna da nisu isti, i računa da je pozajmljen ceo niz." },
      { k: 2, v: LEFT, say: "<code>split_at_mut(2)</code> vrati dva isečka. Da se ne preklapaju, garantuje sama funkcija, pa su za prevodioca to dve odvojene vrednosti." },
      { k: 3, v: [1, 8, 6, 9], say: "<code>head[0]</code> i <code>tail[0]</code> se sada menjaju zajedno. Pazi na brojanje: <code>tail[0]</code> je stara polica 2." },
    ],
    draw(f) {
      const cut = f.k > 1, x = (i) => 150 + i * 100 + (cut && i > 1 ? 60 : 0);
      const m = f.v.map((v, i) => mark.cell(`v${i}`, x(i), 70, 88, 50, v, { size: 20, sub: cut ? `${i > 1 ? "tail" : "head"}[${i % 2}]` : `left[${i}]`, state: i % 2 === 0 ? (f.k === 1 ? "compare" : f.k === 3 ? "found" : "active") : "idle" }));
      if (cut) m.push(mark.cell("h", x(0), 170, 188, 30, "&mut head", { size: 14, state: "active" }), mark.cell("t", x(2), 170, 188, 30, "&mut tail", { size: 14, state: "active" }));
      else m.push(mark.cell("h", 150, 170, 388, 30, f.k ? "&mut left[0] drži ceo niz" : "left", { size: 14, state: f.k ? "compare" : "idle" }));
      m.push(mark.text("s", 150, 40, ["left[0] -= 4, left[2] += 4", "(&mut left[0], &mut left[2])", "left.split_at_mut(2)", "head[0] -= 4, tail[0] += 4"][f.k], { size: 15, cls: "strong" }));
      return m;
    },
  };
  const CAP = [["2018", "shop.total += price", [0, 1]], ["2021", "shop.total += price", [1]], ["2021", "shop.add(price)", [0, 1]]];
  const closures = {
    label: "Šta zatvorenje pozajmi dok je korpa zauzeta", height: 230,
    frames: () => [
      { on: 0, say: "Do izdanja 2018 zatvorenje hvata <b>celu promenljivu</b> <code>shop</code>, iako pominje samo <code>total</code>. Korpa je već pozajmljena, pa se ne prevodi." },
      { on: 1, say: "Od izdanja 2021 hvata samo putanju koju koristi, <code>shop.total</code>. Isti kod sada prolazi." },
      { on: 2, say: "Poziv metode je druga priča: <code>shop.add(price)</code> koristi <code>&mut shop</code>, pa se i u novom izdanju hvata sve. Pravilo o potpisu važi i ovde." },
    ],
    draw(f) {
      const m = [label("h0", 16, 24, "izdanje"), label("h1", 120, 24, "telo zatvorenja"), label("h2", 400, 24, "cart"), label("h3", 510, 24, "total"), label("h4", 620, 24, "ishod")];
      CAP.forEach(([ed, body, takes], i) => {
        if (i > f.on) return;
        const y = 38 + i * 60, on = i === f.on, bad = takes.includes(0);
        m.push(mark.cell(`e${i}`, 16, y, 80, 40, ed, { size: 14, state: on ? "active" : "seen" }), mark.cell(`b${i}`, 120, y, 220, 40, body, { size: 14, state: on ? "active" : "seen" }),
          mark.link(`l${i}`, 343, y + 20, 396, y + 20, { arrow: true, state: bad ? "compare" : "ghost" }),
          mark.cell(`c${i}`, 400, y, 90, 40, bad ? "hvata" : "slobodno", { size: 13, state: bad ? "compare" : "idle" }), mark.cell(`t${i}`, 510, y, 90, 40, "hvata", { size: 13, state: "active" }),
          mark.cell(`r${i}`, 620, y, 120, 40, bad ? "E0502" : "prolazi", { size: 14, state: bad ? "compare" : "found" }));
      });
      return m;
    },
  };
  const Q = { g: { x: 20, y: 50, w: 190, h: 60 }, d: { x: 290, y: 50, w: 180, h: 60 }, c: { x: 560, y: 24, w: 180, h: 44 }, t: { x: 560, y: 96, w: 180, h: 44 } };
  const guard = {
    label: "Polja iza čuvara brave", height: 200,
    frames: () => [
      { k: 0, say: "Prodavnica je u <code>Mutex</code>-u, a u ruci je čuvar. <code>shop.cart</code> izgleda kao polje, ali je skraćeno od <code>shop.deref().cart</code>." },
      { k: 1, say: "Petlja drži korpu kroz <code>deref(&self)</code>, pa <code>shop.total += …</code> traži <code>deref_mut(&mut self)</code>. To su <b>pozivi metoda</b>, i oba pozajmljuju celog čuvara." },
      { k: 2, say: "<code>let shop = &mut *guard;</code> pozove <code>deref_mut</code> samo jednom. Od tada je <code>shop</code> obična pozajmica strukture." },
      { k: 3, say: "Kroz nju se polja opet vide odvojeno. Brava je i dalje zaključana dok čuvar živi; promenio se samo put do polja." },
    ],
    draw(f) {
      const bad = f.k === 1, good = f.k > 1;
      return [...box("g", Q.g, "MutexGuard", { lines: [good ? "pozajmljen jednom" : bad ? "tražen dvaput" : "drži bravu"], state: bad ? "compare" : "idle" }),
        ...box("d", Q.d, good ? "&mut Shop" : "deref", { lines: [good ? "obična pozajmica" : "poziv metode"], state: bad ? "compare" : "active" }),
        ...box("c", Q.c, "cart", { state: f.k === 3 ? "active" : "idle" }), ...box("t", Q.t, "total", { state: f.k === 3 ? "found" : bad ? "compare" : "idle" }),
        ...wire("gd", Q.g, Q.d, { state: bad ? "compare" : "active" }), ...wire("dc", Q.d, Q.c, { state: f.k === 0 ? "idle" : "active" }), ...wire("dt", Q.d, Q.t, { state: bad ? "compare" : f.k === 3 ? "active" : "idle" }),
        mark.text("s", 20, 176, good ? "let shop = &mut *guard;" : "for price in &shop.cart { shop.total += price; }", { size: 14, cls: "strong" })];
    },
  };

  LC.start({
    title: "Split borrows instead of borrowing all of self", group: "Ownership and borrowing", home: "rust_patterns/index.html", strict: true,
    summary: "Metoda sa &mut self zauzme celu strukturu; kad potpis traži samo deo koji dira, ostatak može istovremeno da se čita.",
    input: {
      fields: [{ id: "cart", label: "korpa", size: 38 }, { id: "stock", label: "polica", size: 48 }],
      presets: [
        { label: "Nečega nema dovoljno", values: { cart: "cigla 30, crep 60, pesak 2, cigla 80", stock: "cigla 100 po 5, crep 50 po 8, pesak 4 po 20" } },
        { label: "Svega ima", values: { cart: "cigla 10, pesak 3", stock: "cigla 100 po 5, pesak 4 po 20" } },
        { label: "Artikal ne postoji", values: { cart: "vrata 1, crep 5", stock: "crep 50 po 8" } },
        { label: "Isti artikal triput", values: { cart: "crep 20, crep 20, crep 20", stock: "crep 50 po 8" } },
      ],
      parse({ cart, stock }) {
        const list = (text, re, most, what, sample) => {
          const all = text.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
            const hit = re.exec(t);
            if (!hit) throw new Error(`„${t}“: piši na primer „${sample}“ (ime do 6 malih slova, brojevi do 999).`);
            return hit;
          });
          if (!all.length || all.length > most) throw new Error(`Za prikaz: ${what} od 1 do ${most}.`);
          return all;
        };
        const lines = list(cart, /^([a-zčćšđž]{1,6})\s+(\d{1,3})$/, 4, "redova u korpi", "cigla 30").map((h) => ({ name: h[1], qty: Number(h[2]) }));
        const items = list(stock, /^([a-zčćšđž]{1,6})\s+(\d{1,3})\s+po\s+(\d{1,3})$/, 4, "artikala na polici", "cigla 100 po 5").map((h) => ({ name: h[1], left: Number(h[2]), price: Number(h[3]) }));
        if (new Set(items.map((s) => s.name)).size < items.length) throw new Error("Isti artikal je na polici naveden dvaput.");
        return { cart: lines, stock: items };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), names = ["cigla", "crep", "pesak", "vrata"];
        return { cart: Array.from({ length: 1 + int(4) }, () => ({ name: names[int(4)], qty: 1 + int(60) })), stock: names.slice(0, 1 + int(4)).map((name) => ({ name, left: int(100), price: 1 + int(30) })) };
      },
      valid({ cart, stock }, answer) {
        const left = new Map(stock.map((s) => [s.name, s.left])), price = new Map(stock.map((s) => [s.name, s.price]));
        let total = 0;
        const missing = [];
        for (const { name, qty } of cart) if (left.has(name) && left.get(name) >= qty) { left.set(name, left.get(name) - qty); total += qty * price.get(name); } else missing.push(name);
        return answer === `ukupno: ${total}, nema: ${missing.join(", ") || "ništa"}`;
      },
    },
    scenes: [task, copy, fields, parts],
    compare,
    deep: {
      title: "Split borrows instead of borrowing all of self, dublje",
      figures: { "Rešenje": contract, "Dva dela istog niza": slices, "Zatvorenja hvataju polja": closures, "Čuvar briše granicu među poljima": guard },
      article: [
        ["Problem", `
          <p>Struktura raste, a sve njene metode primaju <code>&amp;self</code> ili <code>&amp;mut self</code>. Svaka od njih time traži sva polja. Dok se zovu jedna za drugom, to ne smeta. Čim jedna treba da se pozove <i>dok</i> se drugo polje čita, program se ne prevodi, iako se podaci nigde ne sudaraju.</p>`],
        ["Rešenje", `
          <p>Suzi zahtev na ono što se stvarno koristi. Prevodilac polja razlikuje sve dok ih vidi: u istoj funkciji, ili kao odvojene parametre. Gubi ih iz vida samo kad se sakriju iza <code>self</code>.</p>
          <p>Pozivalac i telo se proveravaju odvojeno, i to nije ograničenje alata, nego izbor: greška mora da bude tamo gde je potpis prekršen, a ne tri paketa dalje.</p>`],
        ["Analogija", `
          <p>Majstor treba da zameni slavinu u kuhinji. Može da traži ključ od cele kuće, pa dok radi niko ne sme ni u sobu. A može da traži samo kuhinju. Posao je isti; razlika je u tome šta je tražio na vratima.</p>`],
        ["Struktura", `
          <ul><li><b>Celina</b>, <code>Shop</code>: zna redosled posla i drži delove.</li>
          <li><b>Deo</b>, <code>Shelf</code>: podaci koji se menjaju zajedno, i metode koje ih čuvaju.</li>
          <li><b>Putanja</b> <code>self.stock</code>: mesto na kome prevodilac vidi da su pozajmice odvojene. Mora da piše u pozivu, a ne u telu metode.</li></ul>`],
        ["Dva dela istog niza", `
          <p>Polja imaju imena, pa se razlikuju pri prevođenju. Elementi niza imaju indekse, koji se znaju tek pri izvršavanju. Zato pravilo o poljima za niz ne važi ni kad su u zagradama dva različita broja.</p>
          <p>Podelu tada mora da izvrši funkcija koja proveri granicu. <code>split_at_mut</code> deli na jednom mestu, <code>chunks_mut</code> na jednake delove, a <code>get_disjoint_mut</code> proveri da se indeksi ne ponavljaju. Iznutra koriste <code>unsafe</code>, a spolja su bezbedne; opis je u <a href="https://doc.rust-lang.org/nomicon/borrow-splitting.html" target="_blank" rel="noopener">Rustonomicon-u</a>. Ako se vrednosti samo menjaju za mesto, dovoljan je <code>left.swap(0, 2)</code>.</p>`],
        ["Zatvorenja hvataju polja", `
          <p>Izdanje 2021 je promenilo šta zatvorenje pozajmi: umesto cele promenljive, samo putanju koju pominje. Primeri u <code>lib.rs</code> se prevode u oba izdanja i potvrđuju razliku. Posledica je i da se polja mogu oslobađati drugim redom nego ranije; detalji su u <a href="https://doc.rust-lang.org/edition-guide/rust-2021/disjoint-capture-in-closures.html" target="_blank" rel="noopener">vodiču za izdanja</a>.</p>
          <p>Kad treba i na starijem izdanju, ili kad je u telu metoda, iznesi pozajmicu ispred: <code>let total = &amp;mut shop.total;</code>, pa u zatvorenju koristi <code>*total</code>.</p>`],
        ["Čuvar briše granicu među poljima", `
          <p>Polja se razlikuju samo kroz običnu pozajmicu, i kroz <code>Box</code>, koji prevodilac posebno poznaje. Kroz <code>MutexGuard</code>, <code>RefMut</code> i svaki drugi tip sa <code>Deref</code> do polja se stiže pozivom metode, a za nju opet važi potpis:</p>
          <pre><code>let mut guard = lock.lock().unwrap();
let shop = &amp;mut *guard;          // jedan deref_mut, pa obična pozajmica
for price in &amp;shop.cart {
    shop.total += price;
}</code></pre>
          <p>Isti kod bez drugog reda ne prolazi, sa greškom <code>E0502</code>. Oba oblika su u <code>lib.rs</code>.</p>`],
        ["Rastavljanje obrascem", `
          <p>Celu strukturu može da razdvoji i jedan <code>let</code>:</p>
          <pre><code>let Shop { cart, stock, total, missing } = self;
for line in cart.iter() {
    match take(stock, &amp;line.name, line.qty) { … }
}</code></pre>
          <p>Svako ime je sada svoja pozajmica. Usput se dobija provera: novo polje koje ovde nije navedeno je greška <code>E0027</code>, pa se metoda koja mora da zna za sva polja, kao <code>reset</code> ili <code>merge</code>, ne može zaboraviti.</p>`],
        ["Kad se primenjuje", `
          <ul><li><code>E0502</code> ili <code>E0499</code> pokazuju na <code>*self</code>, a dve radnje diraju različita polja.</li>
          <li>U petlji nad jednim poljem zove se metoda koja menja drugo.</li>
          <li>Iznad petlje stoji <code>clone()</code> ili <code>collect()</code> čija je jedina svrha da se prevede.</li></ul>
          <p>Ne pomaže kad se <b>zaista</b> menja ono što se čita, na primer dodavanje u spisak kroz koji se prolazi. Tada izmene skupi sa strane i primeni posle petlje.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Iz poruke pročitaj koje dve pozajmice se sudaraju. Ako je jedna <code>*self</code>, kriv je potpis.</li>
          <li>Napiši koja polja metoda stvarno dira.</li>
          <li>Probaj da telo upišeš u petlju. Ako se prevede, sukoba u podacima nema.</li>
          <li>Jedno ili dva polja: slobodna funkcija. Polja sa svojim pravilom: zaseban tip.</li>
          <li>Ako je pristup kroz čuvara, dodaj <code>&amp;mut *guard</code>. Ako je niz, <code>split_at_mut</code>.</li>
          <li>Obriši kopiju koja je stajala tu samo zbog prevodioca.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> korpa se čita na mestu, bez kopije spiska i imena.</li>
          <li><b>Za:</b> iz potpisa <code>take(&amp;mut [Item], …)</code> se vidi da zbir i korpa ostaju isti.</li>
          <li><b>Protiv:</b> granica se bira prema današnjim metodama. Ako sutra <code>take</code> mora da zna kupca, deo opet treba proširiti.</li>
          <li><b>Protiv:</b> javna metoda ne može da iskoristi podelu po poljima. Korisnik paketa polja ne vidi, pa za njega <code>&amp;mut self</code> ostaje „sve“.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../../memory/reborrowing/index.html"><b>Reborrowing</b></a>: pozajmice polja na crtežu memorije, sa trakom ko kada sme da piše.</li>
          <li><a href="../borrow_not_clone/index.html"><b>Borrow instead of clone</b></a>: kopija zbog potpisa koji traži vlasništvo; ovde je zbog potpisa koji traži previše polja.</li>
          <li><a href="../take_replace/index.html"><b>Take and replace</b></a>: kad podatak treba izneti, a ne samo gledati.</li>
          <li><a href="../arena_indices/index.html"><b>Arena indices</b></a>: indeks umesto pozajmice, kad veze među delovima nisu stablo.</li>
          <li><a href="../../concepts/split-at-mut.html"><b>split_at_mut</b></a>: podela niza, sa primerima iz zadataka.</li>
          <li><a href="../../patterns/facade/index.html"><b>Facade</b></a>: i tamo celina samo vodi redosled, a posao rade delovi.</li><li><a href="../../memory/mutable_slices/index.html"><b>Mutable sub-slices</b></a>: isto pitanje kod delova niza, a ne kod polja.</li><li><a href="../../memory/struct_of_arrays/index.html"><b>Array of structs, struct of arrays</b></a>: kolone su odvojena polja, pa se smeju menjati istovremeno.</li><li><a href="../slice_patterns/index.html"><b>Slice patterns instead of indexing</b></a>: dva kraja istog isečka za izmenu, u jednom obrascu.</li><li><a href="../collect_then_apply/index.html"><b>Collect changes, then apply</b></a>: kad se podaci zaista sudaraju: petlja menja zbirku kroz koju prolazi.</li><li><a href="../private_fields/index.html"><b>Private fields for invariants</b></a>: odakle dolazi zaključavanje celog tipa: metode umesto javnih polja, i šta se time dobija.</li><li><a href="../../memory/closure_captures/index.html"><b>Closures capture fields</b></a>: šta je u zatvorenju kad uzme samo polje, i zašto uz <code>Drop</code> uzme sve.</li><li><a href="../../memory/two_phase_borrows/index.html"><b>Two-phase borrows</b></a>: dve pozajmice u istom redu.</li><li><a href="../../memory/aliasing_rules/index.html"><b>Aliasing rules</b></a>: zašto je prevodiocu važno da su dva <code>&mut</code> na različitim mestima.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/nomicon/borrow-splitting.html" target="_blank" rel="noopener">Splitting Borrows</a>, <a href="https://doc.rust-lang.org/edition-guide/rust-2021/disjoint-capture-in-closures.html" target="_blank" rel="noopener">Disjoint capture in closures</a>, <a href="https://doc.rust-lang.org/std/primitive.slice.html#method.split_at_mut" target="_blank" rel="noopener">split_at_mut</a>, <a href="https://doc.rust-lang.org/std/primitive.slice.html#method.get_disjoint_mut" target="_blank" rel="noopener">get_disjoint_mut</a>, <a href="https://doc.rust-lang.org/std/cell/struct.RefMut.html#method.map_split" target="_blank" rel="noopener">RefMut::map_split</a> i greška <a href="https://doc.rust-lang.org/error_codes/E0502.html" target="_blank" rel="noopener">E0502</a>.</p>`],
      ],
    },
  });
})();
