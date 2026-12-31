// Slice patterns instead of indexing: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const arrow = (stops) => { const via = stops.slice(1, -1); return `${stops[0]} → ${stops.at(-1)}${via.length ? `, preko: ${via.join(", ")}` : ""}`; };
  const EMPTY = "nema vožnje", RANGE = "slice index starts at 1 but ends at 0", INDEX = "index out of bounds: the len is 0 but the index is 0";
  const right = (stops) => (stops.length === 0 ? EMPTY : stops.length === 1 ? `${stops[0]}, rad u mestu` : arrow(stops));

  // ---------- zajednički crtež ----------
  // Gore su mesta naloga koji je na redu, ispod njih imena koja im kod daje, a dole redovi izveštaja.
  const CX = (k) => 16 + k * 186, CW = 170;
  /** `tags` su [mesto, natpis, stanje]; dva imena na istom mestu idu jedno ispod drugog. */
  const stopsRow = (stops, tags = [], on) => {
    const m = [], depth = {};
    if (!stops.length) m.push(mark.cell("none", CX(0), 34, CW, 42, "(prazan nalog)", { size: 13, state: "ghost" }));
    stops.forEach((s, k) => {
      const t = tags.find((x) => x[0] === k);
      m.push(mark.cell(`c${k}`, CX(k), 34, CW, 42, s, { size: 14, state: t ? t[2] : on ?? "idle" }));
    });
    for (const [k, t, state] of tags) { const d = (depth[k] = (depth[k] ?? -1) + 1); m.push(mark.cell(`t_${t}`, CX(k) + 15, 84 + d * 30, CW - 30, 26, t, { size: 13, round: true, state })); }
    return m;
  };
  const lines = (orders, f) => orders.map((_, i) => {
    const row = f.rows[i];
    return mark.cell(`r${i}`, 16, 202 + i * 36, 728, 30, row ? `${i + 1}. ${row[0]}` : f.dead ? `${i + 1}. nije ni došlo na red` : `${i + 1}.`, { size: 13, state: row ? row[1] : f.dead ? "ghost" : f.at === i ? "active" : "idle" });
  });
  const board = (f, { orders }) => {
    const m = [label("lt", 16, 24, f.at == null ? "nalog" : `nalog ${f.at + 1}`), label("lr", 16, 192, "izveštaj")];
    if (f.at != null) m.push(...stopsRow(orders[f.at], f.tags));
    if (f.note) m.push(mark.cell("note", 16, 146, 728, 28, f.note[0], { size: 13, state: f.note[1] }));
    m.push(...lines(orders, f));
    return m;
  };
  /** Imena `from`, `via` i `to` po mestima; za jedno mesto `from` i `to` stoje na istom. */
  const names = (stops, state = "active") => [[0, "from", state], ...(stops.length > 2 ? [[1, stops.length > 3 ? "via, prvo" : "via", "seen"], ...(stops.length > 3 ? [[2, "via, drugo", "seen"]] : [])] : []), [stops.length - 1, "to", state]];
  const H = 352;

  // ---------- 0. zadatak ----------
  const SHAPES = [["0 mesta", "ni prvog ni poslednjeg"], ["1 mesto", "prvo je i poslednje"], ["2 mesta", "nema ničega između"], ["3 ili više", "prvo, između, poslednje"]];
  const shapeOf = (stops) => Math.min(stops.length, 3);
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta je prvo mesto u praznom nalogu", height: 320,
    lead: "Vozač dobija putne naloge, a svaki je spisak mesta redom kojim se obilaze. Za svaki treba napisati jedan red izveštaja: odakle, dokle i preko čega.",
    article: [
      ["Šta se tačno traži", `
        <p>Za nalog <code>Beograd, Čačak, Niš</code> red glasi „Beograd → Niš, preko: Čačak“. Kad usputnih mesta nema, deo „preko“ se ne piše. Nalog sa jednim mestom znači da vozač tog dana radi tamo i nikud ne putuje, pa piše „Zrenjanin, rad u mestu“. Prazan nalog je dan bez posla: „nema vožnje“.</p>
        <p>U polju „nalozi“ mesta se odvajaju zarezom, a nalozi tačkom i zarezom. Dva znaka <code>;</code> jedan do drugog daju prazan nalog.</p>`],
      ["Zašto indeks nije uloga", `
        <p>Rečenica „polazak je <code>stops[0]</code>“ važi samo ako ima bar dva mesta. Kad je mesto jedno, isti <code>stops[0]</code> nije polazak nego mesto rada. Kad nema nijednog, <code>stops[0]</code> ne postoji. Uloga dakle zavisi od <b>dužine</b>, a indeks o dužini ne kaže ništa.</p>`],
      ["Gde se ovo sreće", `
        <p>Svuda gde spisak promenljive dužine ima posebne krajeve: delovi komande sa tastature, delovi putanje, tačke na mapi, redovi izveštaja sa zaglavljem i zbirom na dnu. Kratki spiskovi su retki u probnim podacima, a redovni u radu.</p>`],
    ],
    frames({ orders }) {
      const f = [{ rows: [], seen: [], say: `Naloga: ${code(orders.length)}. Za svaki treba reći odakle, dokle i preko čega. Pitanje je šta su „prvo“ i „poslednje“ mesto.` }], seen = [];
      orders.forEach((stops, i) => {
        seen.push(shapeOf(stops));
        const n = stops.length;
        f.push({ at: i, seen: [...seen], tags: n ? [[0, "prvo", n === 1 ? "compare" : "active"], [n - 1, "poslednje", n === 1 ? "compare" : "active"]] : [],
          say: n === 0 ? `Nalog ${i + 1} je prazan. Nema prvog mesta, pa nema ni poslednjeg. Ovo nije greška u podacima, nego dan bez vožnje.` : n === 1 ? `Nalog ${i + 1}: ${code(stops[0])} je <b>i prvo i poslednje</b> mesto. Putovanja nema, iako oba kraja postoje.` : n === 2 ? `Nalog ${i + 1}: dva kraja, i između njih ničega.` : `Nalog ${i + 1}: krajevi su ${code(stops[0])} i ${code(stops.at(-1))}, a sve između su usputna mesta.` });
      });
      const kinds = new Set(seen).size;
      f.push({ at: orders.length - 1, seen, all: true, tags: [], answer: `oblika ima 4, u ovom spisku: ${kinds}`, say: `Dužina može da bude bilo koja, a oblika je četiri, i svaki traži svoju rečenicu. ${kinds < 4 ? `Ovde ih se pojavljuje ${code(kinds)}, pa kod koji na ostale nije mislio danas izgleda ispravno.` : "Kod koji misli samo na „prvo“ i „poslednje“ pokriva dva."}` });
      return f;
    },
    draw(f, { orders }) {
      const m = [label("lt", 16, 24, f.at == null ? "nalozi" : `nalog ${f.at + 1}`), label("ls", 16, 176, "oblici")];
      if (f.at == null) orders.forEach((s, i) => m.push(mark.cell(`o${i}`, 16, 34 + i * 32, 728, 26, s.length ? s.join(", ") : "(prazan nalog)", { size: 13, state: s.length ? "idle" : "ghost" })));
      else m.push(...stopsRow(orders[f.at], f.tags));
      SHAPES.forEach(([t, line], s) => {
        const n = f.seen.filter((x) => x === s).length, now = f.at != null && !f.all && f.seen.at(-1) === s;
        m.push(...box(`s${s}`, { x: CX(s), y: 188, w: CW, h: 58 }, t, { lines: [line], small: 11, state: now ? (s < 2 ? "compare" : "active") : f.all ? (s < 2 ? "compare" : "found") : "idle" }));
        m.push(mark.cell(`n${s}`, CX(s) + 15, 254, CW - 30, 26, `naloga: ${n}`, { size: 13, state: n ? "seen" : "idle" }));
      });
      if (f.all) m.push(mark.text("sum", 380, 306, "„prvo“ i „poslednje“ su dve različite stvari tek od dva mesta", { size: 13, anchor: "middle" }));
      return m;
    },
  };

  // ---------- 1. indeksi ----------
  const indexing = {
    id: "indeksi", tab: "1. Indeksi", name: "Čitanje po indeksu", file: "indexing", title: "Kratak nalog obori ceo izveštaj", height: H,
    lead: "Prvi je na mestu 0, poslednji na <code>len - 1</code>, a usputna mesta su opseg između. Za dva i više mesta je tačno. Koliko mesta treba da ima, ne piše nigde.",
    pro: "Najkraće, i tačno za svaki nalog u kome zaista ima putovanja", con: "Za nula i jedno mesto program pada, a prevodilac to ne može da najavi",
    article: [
      ["Šta je prećutano", `
        <p>Red <code>&amp;stops[1..stops.len() - 1]</code> ispravan je samo kad je dužina bar 2. Ta pretpostavka nije ni u potpisu, ni u komentaru, ni u proveri. Prevodilac je zato i ne vidi: za njega je <code>stops[0]</code> običan poziv koji vraća mesto ili izaziva paniku.</p>`],
      ["Dva pada na dva reda", `
        <p>Prazan nalog pada već na prvom redu, uz <code>${INDEX}</code>. Jedno mesto prođe prva dva reda, jer i prvo i poslednje postoje, pa padne na trećem: opseg <code>1..0</code> počinje posle svog kraja, i poruka je <code>${RANGE}</code>. Obe poruke proverava test <code>what_the_panic_says</code>.</p>
        <p>Dodavanje <code>if stops.is_empty()</code> na vrh je najčešća prva popravka. Ona ukloni prvi pad, a drugi ostavi.</p>`],
      ["Šta sve propadne", `
        <p>Panika ne preskoči jedan red, nego prekine <code>report</code>. Propadnu i redovi koji su već bili gotovi, jer <code>collect</code> nije stigao da ih vrati. Zato jedan prazan dan obori izveštaj za ceo mesec.</p>`],
      ["Kako ga pronaći u postojećem kodu", `
        <p>Clippy ima proveru <code>indexing_slicing</code>. Podrazumevano je isključena, a kad se uključi, u ovom fajlu prijavi sva tri mesta. Savet uz nju je <code>.get(n)</code>. Kuda taj savet ovde vodi, vidi se u sledećem rešenju.</p>`],
    ],
    frames({ orders }) {
      const rows = [], f = [{ rows: [], hl: ["orders.iter().map(|stops| describe(stops)).collect()"], say: `Nalozi idu redom, i od svakog nastaje jedan red izveštaja.` }];
      let bad = null;
      for (const [i, stops] of orders.entries()) {
        const n = stops.length, snap = (o) => f.push({ at: i, rows: [...rows], ...o });
        if (n < 2) {
          if (n === 1) snap({ tags: [[0, "from", "active"], [0, "to", "active"]], note: ["prvo: stops[0], poslednje: stops[0]", "active"], hl: ["let from = stops[0];", "let to = stops[stops.len() - 1];"], say: `Nalog ${i + 1} ima jedno mesto. Oba čitanja uspeju i daju isto, ${code(stops[0])}. Kod ne primeti ništa neobično.` });
          bad = [i, n ? RANGE : INDEX];
          rows[i] = [`panika: ${bad[1]}`, "compare"];
          snap({ dead: true, tags: n ? [[0, "from", "compare"], [0, "to", "compare"]] : [[0, "stops[0]", "compare"]], note: [n ? "via: stops[1..0]" : "from: stops[0]", "compare"], hl: [n ? "let via = &stops[1..stops.len() - 1];" : "let from = stops[0];"], say: n ? `Usputna mesta su opseg od 1 do ${code("len - 1")}, a to je ${code("1..0")}. Početak je posle kraja, i program pada.` : `Nalog ${i + 1} je prazan, a prvi red funkcije traži mesto 0. Program pada pre bilo kakve odluke.` });
          break;
        }
        if (!f.some((x) => x.at != null)) snap({ tags: [[0, "from", "active"], [n - 1, "to", "active"]], hl: ["let from = stops[0];", "let to = stops[stops.len() - 1];"], say: `Prvo mesto je na indeksu 0, a poslednje na ${code(`${n} - 1`)}. Oba postoje, jer mesta ima dovoljno. To niko nije proverio.` });
        rows[i] = [arrow(stops), "found"];
        snap({ tags: names(stops), note: [`via: stops[1..${n - 1}]`, "seen"], hl: [n > 2 ? 'format!("{from} → {to}, preko: {}", via.join(", "))' : 'return format!("{from} → {to}");'], say: n > 2 ? `U opsegu ${code(`1..${n - 1}`)} su usputna mesta. Red ${i + 1} je gotov.` : `Opseg ${code("1..1")} je prazan, ali ispravan. Zato se piše samo odakle i dokle.` });
      }
      if (bad) f.push({ at: bad[0], rows: rows.map((r, k) => (k < bad[0] ? [r[0], "ghost"] : r)), dead: true, tags: [], note: ["izveštaj nije napravljen", "compare"], hl: ["orders.iter().map(|stops| describe(stops)).collect()"], answer: `panika, nalog ${bad[0] + 1}: ${bad[1]}`, say: `Pao je jedan nalog, a nema <b>nijednog</b> reda: ni onih pre njega, jer ${code("collect")} nije stigao da vrati spisak.` });
      else f.push({ at: orders.length - 1, rows, tags: [], note: ["svi redovi su napisani", "found"], hl: ["orders.iter().map(|stops| describe(stops)).collect()"], answer: rows.map((r) => r[0]).join(" / "), say: `Izveštaj je tačan, jer u ovom spisku svaki nalog ima bar dva mesta. Iz koda se ne vidi da je to uslov.` });
      return f;
    },
    draw: board,
  };

  // ---------- 2. first i last ----------
  const firstLast = {
    id: "firstlast", tab: "2. first i last", name: "first, last i get", file: "first_last", title: "Ne pada, a piše put od mesta do istog mesta", height: H,
    lead: "Svako čitanje je zamenjeno onim koje vraća <code>Option</code>. Panike više nema ni za jednu dužinu. Ali jedno mesto i dalje ima i prvi i poslednji član.",
    pro: "Nijedan nalog ne može da obori izveštaj, a prazan je obrađen kako treba", con: "Nalog sa jednim mestom prođe kao putovanje, i izveštaj ćutke piše besmislicu",
    article: [
      ["Šta je popravljeno", `
        <p><code>first()</code> i <code>last()</code> vraćaju <code>None</code> za prazan spisak, pa <a href="../let_else/index.html">let-else</a> odmah odgovori „nema vožnje“. Red ispod toga sme da oduzme jedinicu od dužine, jer spisak sigurno nije prazan, a <code>get</code> sa opsegom koji ne postoji vrati <code>None</code> umesto da padne.</p>`],
      ["Šta je ostalo", `
        <p>Pitanje „postoji li prvi“ i pitanje „postoji li poslednji“ za jedno mesto imaju isti odgovor, i to potvrdan. Nijedno od njih nije pitanje koje ovde treba: <b>ima li dva različita kraja</b>. A <code>unwrap_or_default()</code> onda sakrije i jedini trag, opseg <code>1..0</code> koji ne postoji.</p>
        <p>Zato je ovo u jednom pogledu gore od prvog rešenja. Pad se vidi istog dana, a red „Zrenjanin → Zrenjanin“ tek kad ga neko pročita.</p>`],
      ["Kako se do ovoga dođe", `
        <p>Pravo: ovo je savet koji uz <code>indexing_slicing</code> daje i sam clippy. Zamena <code>[i]</code> sa <code>.get(i)</code> uklanja paniku, ali ne odgovara na pitanje šta kratak spisak znači. To mora da odluči onaj ko piše.</p>`],
      ["Kada je ovo prava mera", `
        <p>Kad je potreban samo jedan kraj. <code>stops.last()</code> za „gde je vozilo sada“ je kraće i jasnije od obrasca, i tu jedno mesto nije poseban slučaj.</p>`],
    ],
    frames({ orders }) {
      const rows = [], f = [{ rows: [], hl: ["orders.iter().map(|stops| describe(stops)).collect()"], say: `Isti nalozi. Umesto indeksa se zovu ${code("first")}, ${code("last")} i ${code("get")}, koji ne mogu da izazovu paniku.` }];
      orders.forEach((stops, i) => {
        const n = stops.length;
        rows[i] = n ? [arrow(stops), n === 1 ? "compare" : "found"] : [EMPTY, "found"];
        const o = { at: i, rows: [...rows] };
        if (!n) f.push({ ...o, tags: [], note: ["first: None, last: None", "active"], hl: ['return "nema vožnje".to_string();'], say: `Nalog ${i + 1} je prazan: oba odgovora su ${code("None")}, i funkcija izlazi odmah. Ovo je popravljeno.` });
        else if (n === 1) {
          f.push({ at: i, rows: rows.slice(0, i), tags: [[0, "from", "active"], [0, "to", "active"]], note: [`first: Some(${stops[0]}), last: Some(${stops[0]})`, "active"], hl: ["let (Some(from), Some(to)) = (stops.first(), stops.last()) else {"], say: `Nalog ${i + 1}: i prvi i poslednji <b>postoje</b>, pa obrazac prolazi. To što su isto mesto niko nije pitao.` });
          f.push({ ...o, tags: [[0, "from", "compare"], [0, "to", "compare"]], note: ["get(1..0): None, pa prazno", "compare"], hl: ["let via = stops.get(1..stops.len() - 1).unwrap_or_default();"], say: `Opseg ${code("1..0")} ne postoji, i to se pretvori u „nema usputnih“. U izveštaj odlazi ${code(arrow(stops))}.` });
        } else f.push({ ...o, tags: names(stops), note: [`get(1..${n - 1}): ${n > 2 ? "Some, usputna mesta" : "Some, prazan isečak"}`, "seen"], hl: [n > 2 ? 'format!("{from} → {to}, preko: {}", via.join(", "))' : 'return format!("{from} → {to}");'], say: n > 2 ? `Nalog ${i + 1}: oba kraja postoje, i između ima mesta. Isto kao sa indeksima.` : `Nalog ${i + 1}: oba kraja postoje, a između nema ničega.` });
      });
      const wrong = orders.findIndex((s) => s.length === 1);
      f.push({ at: orders.length - 1, rows, tags: [], note: [wrong < 0 ? "svi redovi su tačni" : `pogrešan red: ${wrong + 1}`, wrong < 0 ? "found" : "compare"], hl: ["orders.iter().map(|stops| describe(stops)).collect()"], answer: rows.map((r) => r[0]).join(" / "), say: wrong < 0 ? `Izveštaj je tačan, jer nijedan nalog nema tačno jedno mesto.` : `Izveštaj je ceo, bez ijednog upozorenja, a u redu ${wrong + 1} piše putovanje kojeg nije bilo.` });
      return f;
    },
    draw: board,
  };

  // ---------- 3. obrazac ----------
  const ARMS = ["[]", "[only]", "[from, to]", "[from, via @ .., to]"];
  const ARM_HL = ['[] => "nema vožnje".to_string(),', '[only] => format!("{only}, rad u mestu"),', '[from, to] => format!("{from} → {to}"),', "[from, via @ .., to] => {"];
  const patterns = {
    id: "obrazac", tab: "3. Obrazac", name: "match nad isečkom", file: "patterns", title: "Dužina i imena u istom redu", height: H, best: true,
    lead: "Leva strana svake grane nacrta spisak: koliko mesta ima i kako se koje zove. Ime postoji samo u grani u kojoj to mesto sigurno postoji.",
    pro: "Svaka dužina ima odgovor koji je neko napisao, a izostavljenu prevodilac nabroji", con: "Gleda samo od krajeva; mesto izračunato u toku rada i dalje traži indeks",
    article: [
      ["Ideja", `
        <p>Obrazac spaja dva posla koja su do sada bila razdvojena: proveru dužine i čitanje. Zato ne mogu da se raziđu. U grani <code>[only]</code> nema imena <code>to</code>, pa se put od mesta do istog mesta ne može ni napisati greškom.</p>`],
      ["Zašto ne može da padne", `
        <p>Nijedna grana ne sadrži indeks. Jedini način da neka dužina ostane bez odgovora je da nijedna grana ne odgovara, a to prevodilac ne dopušta. Bez grane <code>[]</code> javlja E0004: <i>non-exhaustive patterns: <code>&amp;[]</code> not covered</i>. Bez grane <code>[only]</code> u istoj poruci piše <code>&amp;[_]</code>. Dakle, imenuje baš onaj slučaj na koji se zaboravilo. Oba proverava doktest, a slika je u tabu Dublje.</p>`],
      ["Šta je via @ ..", `
        <p>Dve tačke znače „koliko god ostane, pa i ništa“, a <code>via @</code> tom ostatku daje ime. Tip je <code>&amp;[&amp;str]</code>: pogled na isti niz, bez kopiranja. Test <code>rest_is_a_view</code> poredi adrese.</p>`],
      ["Zamke", `
        <ul><li><b>Red grana.</b> <code>[from, via @ .., to]</code> odgovara i spisku od dva mesta, sa praznim <code>via</code>. Kad bi stajala ispred <code>[from, to]</code>, uža se ne bi nikad izvršila. Prevodilac to prijavi, ali samo kao upozorenje: <i>unreachable pattern</i>.</li>
        <li><b>Grana <code>_</code></b> na kraju vraća stari problem. Svaka dužina na koju se nije mislilo ide u nju bez reči. Zašto, piše na strani <a href="../match_exhaustive/index.html">Exhaustive match instead of wildcard</a>.</li>
        <li><b><code>Vec</code> nije isečak.</b> <code>match</code> direktno nad <code>Vec</code>-om daje E0529; treba <code>stops.as_slice()</code> ili <code>&amp;stops[..]</code>. Ovde to reši potpis, <code>&amp;[&amp;str]</code>.</li>
        <li><b>Samo jedno <code>..</code>.</b> <code>[.., "Niš", ..]</code> se ne prevodi. Traženje bilo gde u spisku je posao za <code>contains</code> ili <code>position</code>.</li></ul>`],
      ["Od koje verzije", `
        <p>Obrasci tačne dužine postoje od verzije 1.26, a <code>..</code> usred spiska i ime za ostatak od 1.42. Ceo pregled oblika, sa primerima iz zadataka, je na stranici pojma <a href="../../concepts/sabloni-isecaka.html">Slice patterns</a>.</p>`],
    ],
    frames({ orders }) {
      const rows = [], f = [{ rows: [], hl: ["match stops {"], say: `Četiri grane, po jedna za svaki oblik iz zadatka. ${code("match")} ih proba redom odozgo.` }];
      orders.forEach((stops, i) => {
        const n = stops.length, a = shapeOf(stops), tags = n === 0 ? [] : n === 1 ? [[0, "only", "found"]] : names(stops);
        if (!i && a) f.push({ at: i, rows: [], arm: 0, miss: true, tags: [], hl: [ARM_HL[0]], say: `Prva grana traži prazan spisak, a mesta u nalogu ima: ${code(n)}. Ne odgovara, i ne daje nikakvo ime.` });
        rows[i] = [right(stops), "found"];
        f.push({ at: i, rows: [...rows], arm: a, tags, hl: [ARM_HL[a]], say: [`Nalog ${i + 1} je prazan, i za to postoji grana. U njoj nema imena, jer nema ni mesta.`, `Nalog ${i + 1}: tačno jedno mesto, i zove se ${code("only")}. Imena ${code("from")} i ${code("to")} u ovoj grani <b>ne postoje</b>, pa ni put ne može da se napiše.`, `Nalog ${i + 1}: tačno dva mesta. Grana ne pominje usputna, jer ih nema.`, `Nalog ${i + 1}: krajevi su dobili svoja imena, a ${code("via")} je sve između. Mesta u njemu: ${code(n - 2)}.`][a] });
      });
      f.push({ at: orders.length - 1, rows, arm: -1, tags: [], hl: ["orders.iter().map(|stops| describe(stops)).collect()"], answer: rows.map((r) => r[0]).join(" / "), say: `Svaki nalog ima svoj red, i nijedan indeks nije pročitan. ${new Set(orders.map(shapeOf)).size < 4 ? "Grane koje danas nisu trebale su svejedno morale da budu napisane." : "Pojavila su se sva četiri oblika, i svaki je dobio svoju rečenicu."}` });
      return f;
    },
    draw(f, input) {
      const m = board(f, input);
      ARMS.forEach((t, a) => m.push(mark.cell(`a${a}`, CX(a), 142, CW, 32, t, { size: 13, state: f.arm === a ? (f.miss ? "compare" : "active") : "idle" })));
      return m;
    },
  };

  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: match nad isečkom",
    verdict: () => `<p>Prvo rešenje pada na kratkom nalogu. Drugo ne pada, ali o nalogu sa jednim mestom piše neistinu. Treće je jedino u kome je za svaku dužinu neko morao da napiše odgovor.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad se mesto izračunava. Binarna pretraga, polovina spiska ili „član na rastojanju k“ nemaju ime koje bi se moglo napisati unapred. Tu ostaje indeks, ili <code>get</code>.</li>
      <li><b>Gde još:</b> kad treba samo jedan kraj. <code>stops.last()</code> je kraće, i ništa ne krije.</li>
      <li><b>I kad je članova mnogo.</b> <code>[ime, _, _, iznos, _, valuta]</code> se čita teže od indeksa. Takav red treba jednom pretvoriti u <code>struct</code>, pa dalje koristiti imena polja.</li>
      <li><b>Brzina nije merena.</b> Sva tri rešenja prave isti tekst na isti način.</li></ul>`,
    article: [
      ["Šta koje rešenje kaže za koju dužinu", `
        <table><thead><tr><th>mesta</th><th>indeksi</th><th>first i last</th><th>obrazac</th></tr></thead><tbody>
        <tr><td>0</td><td><b>panika</b></td><td>nema vožnje</td><td>nema vožnje</td></tr>
        <tr><td>1</td><td><b>panika</b></td><td><b>Zrenjanin → Zrenjanin</b></td><td>Zrenjanin, rad u mestu</td></tr>
        <tr><td>2</td><td>tačno</td><td>tačno</td><td>tačno</td></tr>
        <tr><td>3 i više</td><td>tačno</td><td>tačno</td><td>tačno</td></tr></tbody></table>
        <p>Testovi <code>page_example</code> i <code>same_answer_when_there_is_a_trip</code>.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>indeksi</th><th>first i last</th><th>obrazac</th></tr></thead><tbody>
        <tr><td>kružna vožnja, isti početak i kraj</td><td>uslov posle čitanja</td><td>uslov hvata i jedno mesto, pa mora i dužina</td><td>grana <code>[from, .., to] if from == to</code></td></tr>
        <tr><td>posebna rečenica kad je usputno mesto tačno jedno</td><td><code>if via.len() == 1</code>, pa <code>via[0]</code></td><td>isto</td><td>grana <code>[from, stop, to]</code></td></tr>
        <tr><td>drugačije ako se kreće iz sedišta</td><td><code>if from == "Beograd"</code></td><td>isto</td><td>grana <code>["Beograd", ..]</code></td></tr>
        <tr><td>razdaljina između susednih mesta</td><td>petlja sa <code>i</code> i <code>i + 1</code></td><td>ne pomaže</td><td>ne pomaže; <code>windows(2)</code></td></tr>
        <tr><td>nalozi stižu kao <code>VecDeque</code></td><td><code>stops[0]</code> radi, a opseg ne; treba <code>range</code></td><td><code>front</code>, <code>back</code> i <code>range</code></td><td>prvo <code>make_contiguous()</code></td></tr></tbody></table>`],
      ["Kratki srodnici u standardnoj biblioteci", `
        <ul><li><a href="../../concepts/split-first.html"><code>split_first()</code></a> i <code>split_last()</code>: isto što i <code>[x, rest @ ..]</code> i <code>[rest @ .., x]</code>, kao <code>Option</code>. Zgodni uz <code>?</code>.</li>
        <li><code>first_chunk::&lt;N&gt;()</code>: prvih N članova kao niz, pa dužina dalje putuje u tipu.</li>
        <li><a href="../../concepts/windows.html"><code>windows(n)</code></a> i <a href="../../concepts/chunks.html"><code>chunks(n)</code></a>: obilazak po komadima, bez računanja indeksa.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Provera dužine, pa indeks.</b> <code>match stops.len() { 0 =&gt; …, 1 =&gt; …, n =&gt; … }</code> sa <code>stops[0]</code> i <code>stops[n - 1]</code> u granama. Tačno je, i test ga koristi kao merilo. Ali da <code>stops[1]</code> sme da stoji u jednoj grani, a ne u drugoj, zna samo onaj ko čita. Prevodilac bi pustio obe.</li>
        <li><b><code>assert!(stops.len() &gt;= 2)</code> na vrhu.</b> Pošten zapis kad kratak spisak zaista znači grešku u programu. Ovde ne znači: prazan nalog je običan dan.</li>
        <li><b>Tip koji ne može da bude kratak.</b> <code>struct Trip { from, via, to }</code> napravljen pri učitavanju. Najbolje kad se nalog koristi na mnogo mesta: obrazac tada stoji samo u toj jednoj funkciji. To je <a href="../parse_dont_validate/index.html">Parse, don't validate</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const LEN = ["0", "1", "2", "3", "4", "5 …"];
  const COVER = [[0], [1], [2], [3, 4, 5]];
  const coverage = {
    label: "Koja grana hvata koju dužinu", height: 292,
    frames: () => [
      { upto: 0, say: "Dužina ima beskonačno mnogo, a tabela se ipak može popuniti. <code>[]</code> odgovara samo dužini 0." },
      { upto: 1, say: "<code>[only]</code> ima jedno ime, pa odgovara samo dužini 1." },
      { upto: 2, say: "<code>[from, to]</code> odgovara samo dužini 2. Bez <code>..</code> obrazac uvek traži tačan broj." },
      { upto: 3, say: "Dva imena i <code>..</code> traže <b>bar</b> dva mesta. Dužina 2 je već uhvaćena granom iznad, pa ovde stižu 3 i sve veće. Tabela je puna." },
      { upto: 3, drop: 1, say: "Bez grane <code>[only]</code> kolona 1 ostaje prazna, jer poslednja grana traži bar dva mesta. Prevodilac javlja E0004 i napiše tačno taj oblik: <code>&amp;[_]</code>." },
      { upto: 3, drop: 2, say: "Bez grane <code>[from, to]</code> greške nema: dužinu 2 preuzme poslednja, sa praznim <code>via</code>. Prevodi se, a rečenica bi se završila praznim „preko:“. Potpuna tabela nije isto što i dobar odgovor." },
    ],
    draw(f) {
      const m = [label("ha", 16, 26, "grana"), label("hl", 250, 26, "dužina")], X = (k) => 330 + k * 70;
      LEN.forEach((t, k) => m.push(mark.text(`h${k}`, X(k) + 32, 26, t, { size: 14, anchor: "middle", cls: "strong" })));
      ARMS.forEach((t, a) => {
        const y = 38 + a * 44, gone = f.drop === a, on = a <= f.upto && !gone;
        m.push(mark.cell(`a${a}`, 16, y, 220, 36, gone ? "(izostavljena)" : t, { size: 14, state: gone ? "ghost" : a === f.upto && f.drop == null ? "active" : on ? "seen" : "idle" }));
        LEN.forEach((_, k) => {
          const hit = on && (COVER[a].includes(k) || (a === 3 && k === 2 && f.drop === 2));
          m.push(mark.cell(`g${a}_${k}`, X(k), y, 64, 36, hit ? "hvata" : "", { size: 13, state: hit ? "found" : "idle" }));
        });
      });
      const covered = (k) => ARMS.some((_, a) => a <= f.upto && f.drop !== a && (COVER[a].includes(k) || (a === 3 && k === 2)));
      m.push(label("hs", 16, 242, "ima li odgovor"));
      LEN.forEach((_, k) => m.push(mark.cell(`s${k}`, X(k), 218, 64, 36, covered(k) ? "da" : "ne", { size: 13, state: covered(k) ? "found" : f.drop != null ? "compare" : "idle" })));
      if (f.drop != null) m.push(mark.text("msg", 380, 280, f.drop === 1 ? "E0004: non-exhaustive patterns: `&[_]` not covered" : "prevodi se: Subotica → Novi Sad, preko:", { size: 14, anchor: "middle" }));
      return m;
    },
  };
  const INPUTS = [
    { from: "&[u32]", pat: "[first, .., last]", got: ["first: &u32", "last: &u32"], ok: true, note: "samo čitanje", say: "Isečak samo za čitanje: imena su pogledi. Zato se vrednost ponekad piše sa zvezdicom, <code>*first</code>." },
    { from: "&mut [u32]", pat: "[first, .., last]", got: ["first: &mut u32", "last: &mut u32"], ok: true, note: "oba za izmenu, odjednom", say: "Isečak za izmenu: <b>dva</b> pogleda za izmenu odjednom. Obrazac garantuje da su to različita mesta, pa prevodilac dozvoljava." },
    { from: "&mut [u32]", pat: "&mut v[0], &mut v[1]", got: ["first: &mut u32", "E0499"], ok: false, note: "za indekse prevodilac ne zna da su različiti", say: "Isto preko indeksa ne prolazi. Prevodilac poruku piše kao <code>v[_]</code>: mesto ne gleda, pa ne može da zna da se dva pogleda ne poklapaju." },
    { from: "[String; 2]", pat: "let [day, hour] = parts;", got: ["day: String", "hour: String"], ok: true, note: "vlasništvo, i bez else", say: "Niz po vrednosti: imena postaju vlasnici. Dužina je u tipu, pa obrazac uvek odgovara, i <code>else</code> ne treba. Pogrešan broj imena je greška E0527." },
    { from: "Vec<u32>", pat: "[first, ..]", got: ["E0529", "treba as_slice()"], ok: false, note: "Vec nije ni niz ni isečak", say: "<code>Vec</code> mora prvo da se pokaže kao isečak. Vlasništvo nad članovima se ovako ne može izvaditi; za to su <code>into_iter</code> ili pretvaranje u niz, <code>&lt;[T; N]&gt;::try_from(vec)</code>." },
  ];
  const holds = {
    label: "Šta dobijaju imena, po tipu ulaza", height: 262,
    frames: () => INPUTS.map((_, i) => ({ i, say: INPUTS[i].say })),
    draw({ i }) {
      const c = INPUTS[i], S = { x: 16, y: 96, w: 160, h: 60 }, P = { x: 236, y: 96, w: 250, h: 60 };
      const m = [label("l1", 16, 60, "ulaz"), label("l2", 236, 60, "zapis"), label("l3", 546, 60, "imena")];
      m.push(mark.cell("in", S.x, S.y, S.w, S.h, c.from, { size: 15, state: "seen" }), mark.cell("pat", P.x, P.y, P.w, P.h, c.pat, { size: 14, state: c.ok ? "active" : "compare" }));
      m.push(...diagram.wire("w", S, P, {}));
      c.got.forEach((t, k) => {
        const G = { x: 546, y: 78 + k * 54, w: 198, h: 42 }, bad = !c.ok && (k === 1 || i === 4);
        m.push(mark.cell(`g${k}`, G.x, G.y, G.w, G.h, t, { size: 14, state: bad ? "compare" : "found" }), ...diagram.wire(`v${k}`, P, G, { state: bad ? "compare" : "active" }));
      });
      m.push(mark.cell("note", 16, 206, 728, 34, c.note, { size: 14, state: c.ok ? "found" : "compare" }));
      return m;
    },
  };

  LC.start({
    title: "Slice patterns instead of indexing", group: "Enums and matching", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Obrazac nad isečkom istovremeno proveri dužinu i imenuje članove, pa prazan i jednočlan spisak ne mogu da se zaborave.",
    input: {
      fields: [{ id: "orders", label: "nalozi", size: 58 }],
      presets: [
        { label: "Četiri oblika", values: { orders: "Beograd, Čačak, Niš; Zrenjanin; ; Subotica, Novi Sad" } },
        { label: "Prazan nalog", values: { orders: "Subotica, Novi Sad; ; Niš, Vranje" } },
        { label: "Samo jedno mesto", values: { orders: "Zrenjanin" } },
        { label: "Sve su putovanja", values: { orders: "Beograd, Niš; Novi Sad, Ruma, Šabac, Užice" } },
        { label: "Prazan unos", values: { orders: "" } },
      ],
      parse({ orders }) {
        const list = orders.split(";").map((o) => (o.trim() ? o.split(",").map((s) => s.trim().replace(/\s+/g, " ")) : []));
        if (list.length > 4) throw new Error("Za prikaz najviše četiri naloga, odvojena sa ;");
        for (const stops of list) {
          if (stops.length > 4) throw new Error("Za prikaz najviše četiri mesta u nalogu.");
          for (const s of stops) if (!/^[A-Za-zČĆŽŠĐčćžšđ ]{1,10}$/.test(s)) throw new Error(`„${s}“: ime mesta ima od 1 do 10 slova.`);
        }
        return { orders: list };
      },
      random(rnd) {
        const all = ["Beograd", "Čačak", "Niš", "Zrenjanin", "Subotica", "Novi Sad", "Kragujevac", "Vranje"];
        const stops = () => { const n = Math.floor(rnd() * 5), from = Math.floor(rnd() * 4); return all.slice(from, from + n); };
        return { orders: Array.from({ length: 1 + Math.floor(rnd() * 4) }, stops) };
      },
      // Napisano bez scena: red po red, sa brojanjem mesta.
      valid({ orders }, answer, { id }) {
        if (id === "zadatak") return answer === `oblika ima 4, u ovom spisku: ${[0, 1, 2, 3].filter((k) => orders.some((o) => (k < 3 ? o.length === k : o.length > 2))).length}`;
        if (id === "indeksi") {
          const i = orders.findIndex((o) => o.length <= 1);
          if (i >= 0) return answer === `panika, nalog ${i + 1}: ${orders[i].length ? "slice index starts at 1 but ends at 0" : "index out of bounds: the len is 0 but the index is 0"}`;
        }
        return answer === orders.map((o) => {
          if (!o.length) return "nema vožnje";
          if (o.length === 1) return id === "firstlast" ? `${o[0]} → ${o[0]}` : `${o[0]}, rad u mestu`;
          const [from, ...rest] = o, to = rest.pop();
          return rest.length ? `${from} → ${to}, preko: ${rest.join(", ")}` : `${from} → ${to}`;
        }).join(" / ");
      },
    },
    scenes: [task, indexing, firstLast, patterns],
    compare,
    deep: {
      figures: { Struktura: coverage, Rešenje: holds },
      article: [
        ["Problem", `
          <p>Indeks je broj, a u glavi je uloga: polazak, odredište, zaglavlje, zbir. Veza između ta dva važi samo uz pretpostavku o dužini, i ta pretpostavka se ne piše. Zato se greška ne vidi pri čitanju koda, nego tek kad stigne spisak na koji niko nije mislio.</p>`],
        ["Rešenje", `
          <p>Umesto da se pita „koliko ih je“ pa da se zatim čita, napiše se kako spisak <b>izgleda</b>. Šta tačno dobijaju imena, zavisi od ulaza: pogled, pogled za izmenu, ili sama vrednost.</p>`],
        ["Analogija", `
          <p>Obrazac na šalteru za jednog putnika, za dvoje i za grupu. Službenik uzme list koji odgovara broju ljudi, i na njemu već piše gde ide čije ime. Na listu za jednog ne postoji red „saputnik“, pa ne može ni da se popuni pogrešno.</p>`],
        ["Struktura", `
          <p>Svaka grana hvata jednu dužinu, ili sve od neke naviše. Prevodilac proverava da zajedno pokrivaju sve.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Krajevi spiska imaju posebno značenje: prvi, poslednji, zaglavlje, zbir.</li>
          <li>Kratak spisak je ispravan ulaz, i traži drugačiji odgovor.</li>
          <li>Red teksta je podeljen na delove, a broj delova bira komandu: <code>["idi", place]</code>.</li>
          <li>Rekurzija skida po jedan član: <code>[x, rest @ ..]</code>.</li>
          <li><b>Ne:</b> kad se mesto računa, kad se prolazi kroz sve članove, ili kad je dovoljan jedan kraj.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>Neka funkcija primi <code>&amp;[T]</code>, a ne <code>&amp;Vec&lt;T&gt;</code>. Tada se <code>match</code> piše bez ikakvog pretvaranja.</li>
          <li>Napiši prvo grane <code>[]</code> i <code>[only]</code>, i odluči šta znače. To je pravi posao, ostalo je zapis.</li>
          <li>Uže grane idu iznad širih.</li>
          <li>Ne završavaj sa <code>_</code> dok se ne pokaže da ostali slučajevi zaista imaju isti odgovor.</li>
          <li>Kad je zanimljiv samo jedan oblik, dovoljno je <code>if let</code> ili <a href="../let_else/index.html"><code>let … else</code></a>: <code>let [name, amount] = parts[..] else { return … };</code></li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> u granama nema indeksa, pa nema ni panike van opsega.</li>
          <li><b>Za:</b> izostavljenu dužinu prevodilac imenuje, uz E0004.</li>
          <li><b>Za:</b> dva pogleda za izmenu na dva kraja, bez <code>split_at_mut</code>.</li>
          <li><b>Protiv:</b> poklapa se samo od krajeva. „Treći otpozadi“ može, <code>[.., x, _, _]</code>, a „k-ti“ ne može.</li>
          <li><b>Protiv:</b> sa više od tri ili četiri imena čitalac mora da broji zareze.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../match_exhaustive/index.html"><b>Exhaustive match instead of wildcard</b></a>: ista provera potpunosti, nad varijantama umesto nad dužinama.</li>
          <li><a href="../let_else/index.html"><b>Let-else and guard clauses</b></a>: kad je ispravan samo jedan oblik, a svi ostali su razlog za izlaz.</li>
          <li><a href="../parse_dont_validate/index.html"><b>Parse, don't validate</b></a>: spisak jednom pretvoren u tip sa imenovanim poljima.</li>
          <li><a href="../split_borrows/index.html"><b>Split borrows</b></a>: još načina da se dva dela iste celine menjaju odjednom.</li>
          <li><a href="../../memory/mutable_slices/index.html"><b>Mutable sub-slices</b></a>: šta je podela isečka u memoriji.</li>
          <li><a href="../../concepts/sabloni-isecaka.html"><b>Slice patterns</b></a>: stranica pojma, sa svim oblicima zapisa.</li><li><a href="../char_boundaries/index.html"><b>Char boundaries instead of byte indices</b></a>: ista prećutana pretpostavka o mestu, kod teksta.</li><li><a href="../peekable_lexer/index.html"><b>Peekable instead of a flag</b></a>: isto pitanje kad elementi stižu jedan po jedan, a ne kao ceo niz.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/reference/patterns.html#slice-patterns" target="_blank" rel="noopener">Slice patterns</a>, <a href="https://doc.rust-lang.org/std/primitive.slice.html" target="_blank" rel="noopener">slice</a>, <a href="https://doc.rust-lang.org/error_codes/E0004.html" target="_blank" rel="noopener">E0004</a>, <a href="https://doc.rust-lang.org/error_codes/E0529.html" target="_blank" rel="noopener">E0529</a> i objava <a href="https://blog.rust-lang.org/2020/03/12/Rust-1.42/" target="_blank" rel="noopener">Rust 1.42</a>, gde je uveden ostatak sa <code>..</code>.</p>`],
      ],
    },
  });
})();
