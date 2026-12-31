// Small required core, default methods: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 344, NAMES = ["polica", "kutije", "rezervisano"], TYPES = ["Shelf", "Boxes", "Reserved"];
  const total = (all) => all.reduce((a, b) => a + b, 0);
  /** Broj komada na svakom od tri mesta. */
  const counts = ({ shelf, boxes, held }) => [shelf, total(boxes), Math.max(0, held[0] - held[1])];
  const missing = (have, want) => Math.max(0, want - have);
  /** Koliko kutija se pogleda dok se ne skupi `want`: isto pravilo kao u src/small_core.rs. */
  const looked = (boxes, want) => { let left = want; for (let i = 0; i < boxes.length; i++) { left -= boxes[i]; if (left <= 0) return i + 1; } return boxes.length; };
  const phrase = (name, ok, m) => `${name}: ${ok ? (m ? `ima, a fali ${m}` : "ima") : `fali ${m}`}`;
  const answer = (rows) => rows.map(([ok, m], i) => phrase(NAMES[i], ok, m)).join("; ");

  // ---------- zajednički crtež ----------
  // Red je mesto, a kolone su tri metode. Ispod vrednosti piše čije je telo metode.
  const COL = [["count()", 232, 150], ["covers(want)", 394, 190], ["missing(want)", 596, 148]];
  const draw = (f, { shelf, boxes, held, want }) => {
    const m = [label("lw", 16, 26, `want = ${want}`), ...COL.map(([t, x], k) => label(`c${k}`, x, 26, t))];
    const HAS = [`${shelf} na polici`, boxes.length ? boxes.join(", ") : "nema kutija", `${held[0]} ukupno, ${held[1]} obećano`];
    TYPES.forEach((t, r) => {
      const y = 38 + r * 84;
      m.push(...box(`t${r}`, { x: 16, y, w: 204, h: 68 }, t, { lines: [HAS[r]], state: f.on === r ? "active" : "idle" }));
      COL.forEach(([, x, w], k) => {
        const c = f.cells[r]?.[k];
        m.push(...(c ? box(`x${r}_${k}`, { x, y, w, h: 68 }, c[0], { lines: c[1] ? [c[1]] : [], state: c[2] ?? "seen" }) : [mark.cell(`x${r}_${k}`, x, y, w, 68, "", { state: "dim" })]));
      });
    });
    m.push(mark.cell("note", 16, 296, 728, 34, f.note[0], { size: 13, state: f.note[1] }));
    return m;
  };
  const yes = (ok) => (ok ? "da" : "ne");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dva odgovora iz jednog broja", height: H,
    lead: "Roba stoji na tri vrste mesta. Za svako treba dva odgovora: da li ima dovoljno komada, i koliko fali.",
    article: [
      ["Šta se tačno traži", `
        <p>Mesta su polica sa poznatim brojem komada, red zatvorenih kutija od kojih na svakoj piše koliko sadrži, i polica sa koje je deo obećan drugom kupcu. Kupac traži <code>want</code> komada. Za svako mesto se ispisuje „ima“ ili „fali n“.</p>
        <p>Polje „rezervisano“ je oblika <code>9-4</code>: ukupno 9, a 4 su obećana.</p>`],
      ["Koliko tu ima stvarnih pitanja", `
        <p>Izgleda kao tri: koliko ima, da li je dovoljno, koliko fali. Ali druga dva odgovora se dobijaju iz prvog, istim računom za svako mesto. Razlikuje se samo kako se broje komadi.</p>`],
      ["Pravilo koje veže odgovore", `
        <p>Ima dovoljno <b>tačno onda</b> kad ne fali ništa. Mesto koje kaže „ima dovoljno“, a fali mu jedan komad, protivreči samo sebi. Ko pročita samo jedan od ta dva odgovora, to ne primeti.</p>`],
    ],
    frames(input) {
      const { want } = input, n = counts(input), cells = [null, null, null];
      const HOW = [`Na polici piše koliko ima: ${code(n[0])}.`, input.boxes.length ? `Kutije se saberu: ${code(`${input.boxes.join(" + ")} = ${n[1]}`)}.` : `Bez kutija je zbir nula.`, `Od ukupno ${code(input.held[0])} oduzme se ono što je obećano, ${code(input.held[1])}. Ostaje ${code(n[2])}.`];
      const f = [{ cells: [...cells], note: [`kupac traži komada: ${want}`, "idle"], say: `Tri mesta, i svako svoje komade drži na drugi način.` }];
      n.forEach((c, r) => { cells[r] = [[String(c), "", "active"], null, null]; f.push({ on: r, cells: cells.map((x, k) => (x && k < r ? [[x[0][0], "", "seen"], null, null] : x)), note: [`${NAMES[r]}: ${c}`, "active"], say: HOW[r] }); });
      const full = (s) => n.map((c) => [[String(c), "", "seen"], [yes(c >= want), `${c} >= ${want}`, s], [String(missing(c, want)), "", s]]);
      f.push({ cells: full("active"), note: ["obe kolone su izračunate iz prve", "active"], say: `Ostatak tabele se popuni bez novog pogleda na robu: ${code("count >= want")} i ${code("want - count")}, najmanje nula.` });
      const rows = n.map((c) => [c >= want, missing(c, want)]);
      f.push({ cells: full("found"), note: ["ima dovoljno tačno onda kad ne fali ništa", "found"], answer: answer(rows), say: `U svakom redu se dva odgovora slažu. Samo prva kolona zavisi od vrste mesta, a tabela ima tri kolone. Ko će napisati ostale dve?` });
      return f;
    },
    draw,
  };

  // ---------- zajednički tok za rešenja ----------
  const solve = (input, { start, tag, reservedCovers, boxesSeen, hl, say, note, end }) => {
    const { want, boxes } = input, n = counts(input), cells = [null, null, null], f = [{ cells: [...cells], ...start }];
    const rows = n.map((c, r) => [r === 2 ? reservedCovers(input, c) : c >= want, missing(c, want)]);
    rows.forEach(([ok, m], r) => {
      const clash = ok !== (m === 0), s = clash ? "compare" : "active", t = tag(r);
      cells[r] = [[String(n[r]), t[0], "active"], [yes(ok), r === 1 ? `${t[1]}, kutija ${boxesSeen(boxes, want)} od ${boxes.length}` : t[1], s], [String(m), t[2], s]];
      f.push({ on: r, cells: cells.map((x, k) => (x && k < r ? x.map(([a, b, st]) => [a, b, st === "compare" ? st : "seen"]) : x)), hl: hl(r), note: note?.(r, ok, m) ?? [phrase(NAMES[r], ok, m), s], say: say(r, { ok, m, have: n[r], clash }) });
    });
    const clash = rows.some(([ok, m]) => ok !== (m === 0));
    f.push({ cells: cells.map((x) => x.map(([a, b, st]) => [a, b, st === "compare" ? st : "found"])), hl: ["(s.covers(want), s.missing(want))"], answer: answer(rows), ...end(clash, rows) });
    return f;
  };

  // ---------- 1. sve obavezne ----------
  const all = {
    id: "sve", tab: "1. Sve obavezne", name: "Tri obavezne metode", file: "all_required", title: "Devet tela, i jedno koje je ostalo po starom", height: H,
    lead: "Trait nabraja tri metode, a svaki tip piše sve tri. Rezervacije su dodate kasnije: <code>count</code> i <code>missing</code> su tada ispravljeni, a <code>covers</code> nije.",
    pro: "Za svaki tip se sve vidi na jednom mestu, i svako telo može da bude drugačije", con: "Isti račun je prepisan u svaki tip, pa ispravka mora da obiđe sve prepise",
    article: [
      ["Kako je nastala greška", `
        <p>Tip <code>Reserved</code> je u početku imao samo <code>total</code>. Kad je dodat <code>held</code>, trebalo je izmeniti tri metode. Izmenjene su dve. Treća, <code>self.total &gt;= want</code>, i dalje se prevodi i na većini ulaza daje isti odgovor.</p>`],
      ["Zašto prevodilac ne pomaže", `
        <p>On traži da sve tri metode <b>postoje</b>. Da se slažu, ne može da zna, jer to nigde ne piše. Pravilo „ima dovoljno kad ne fali ništa“ postoji samo u glavi onoga ko je smislio trait.</p>`],
      ["Kad se vidi", `
        <p>Samo kad je traženi broj između onoga što je slobodno i onoga što je ukupno na polici. Test <code>answers_agree</code> poredi sve male ulaze i potvrđuje da prvo rešenje greši tačno tada, i samo kod rezervacija.</p>`],
      ["Broj tela raste kao proizvod", `
        <p>Tri tipa puta tri metode je devet tela. Četvrti tip dodaje tri, a četvrta metoda po jedno u svakom tipu. Stvarno različitih je samo onoliko koliko ima načina da se izbroje komadi.</p>`],
    ],
    frames: (input) => solve(input, {
      start: { note: ["3 tipa × 3 metode = 9 tela", "idle"], hl: ["pub trait Stock {"], say: `Trait nema nijedno telo, samo potpise. Svaku od devet praznih kutija popunjava onaj ko piše tip.` },
      tag: () => ["svoje telo", "svoje", "svoje telo"], reservedCovers: ({ held, want }) => held[0] >= want, boxesSeen: (b) => b.length,
      hl: (r) => [["self.0 >= want", "want.saturating_sub(self.0)"], ["self.0.iter().sum()", "self.count() >= want"], ["self.total.saturating_sub(self.held)", "self.total >= want"]][r],
      note: (r, ok, m) => (r === 2 && ok && m ? [`covers gleda ${input.held[0]}, a missing gleda ${counts(input)[2]}`, "compare"] : null),
      say: (r, { ok, m, have, clash }) => (r === 0 ? `Polica upoređuje i oduzima svoj broj, ${code(have)}. Oba tela su ispravna.` : r === 1 ? `Isti račun, prepisan drugi put. ${code("covers")} zove ${code("count")}, pa sabere sve kutije.` : clash ? `${code("covers")} poredi ukupan broj, kao pre uvođenja rezervacija, i kaže <b>da</b>. ${code("missing")} zna za obećane komade i kaže da fali ${code(m)}.` : `${code("covers")} i ovde poredi ukupan broj umesto slobodnog. Za ovaj zahtev odgovor je slučajno isti: ${code(yes(ok))}.`),
      end: (clash, rows) => ({ note: [answer(rows), clash ? "compare" : "found"], say: clash ? `Treće mesto kaže da ima dovoljno, a fali mu komada: ${code(rows[2][1])}. Kupcu je obećano nešto što je već obećano drugom.` : `Izveštaj je ispravan. Zastarelo telo u ${code("Reserved")} čeka zahtev koji je veći od slobodnog, a ne veći od ukupnog broja.` }),
    }),
    draw,
  };

  // ---------- 2. jedna obavezna ----------
  const core = {
    id: "jezgro", tab: "2. Jedna obavezna", name: "count, i dve podrazumevane", file: "small_core", title: "Tip odgovori na jedno pitanje, a trait na ostala", height: H, best: true,
    lead: "Obavezna je samo <code>count</code>. Druge dve imaju telo u trait-u i računaju se iz nje. Tip ih preklapa samo kad za to ima razlog.",
    pro: "Pravilo je zapisano jednom, a nov tip dobija sve tri metode za jednu napisanu", con: "Preklopljena metoda može opet da se razlikuje od podrazumevane, i to čuva samo test",
    article: [
      ["Ideja", `
        <p>Među metodama trait-a potraži onu iz koje se ostale mogu izračunati. Ona je obavezna. Ostale dobijaju telo u samom trait-u i zovu nju preko <code>self</code>. To telo se piše jednom, a radi za svaki tip koji ima <code>count</code>, i za one koji još ne postoje.</p>`],
      ["Zašto je greška iz prvog rešenja nestala", `
        <p><code>Reserved</code> ima samo <code>count</code>. Kad se uvede rezervacija, menja se to jedno telo, a <code>covers</code> i <code>missing</code> čitaju nov broj. Test <code>answers_agree</code> potvrđuje da se odgovori slažu na svim malim ulazima.</p>`],
      ["Preklapanje zbog posla koji se preskače", `
        <p>Podrazumevana <code>covers</code> bi za kutije sabrala sve. A da bi se znalo da ima bar šest komada, dovoljno je stati kod kutije sa kojom se do šest stigne. Zato <code>Boxes</code> piše svoju. Odgovor je isti, a pogledano je manje kutija. Koliko je to brže, ovde nije mereno.</p>`],
      ["Preklapanje zbog značenja", `
        <p>Drugi razlog je kad opšti račun za neki tip nije tačan. Dobavljač koji uvek može da naruči još nema broj komada, a <code>covers</code> mu je uvek „da“. Pre toga proveri da li takav tip uopšte pripada trait-u, jer mu je <code>count</code> onda izmišljen.</p>`],
      ["Šta ako se count zaboravi", `
        <p><code>impl Stock for Truck {}</code> daje <b>E0046</b>, <i>not all trait items implemented, missing: <code>count</code></i>. Poruka nabraja samo obavezne metode. Zato jezgro treba da bude malo, ali <b>nikad prazno</b>; zašto, pokazuje slika u tabu „Dublje“.</p>`],
      ["Radi i preko dyn", `
        <p>Funkcija <code>report</code> prima <code>&amp;dyn Stock</code>. I tada se zove preklopljena metoda ako je ima, a inače podrazumevana. To je u testu <code>override_stops_early</code>.</p>`],
    ],
    frames: (input) => solve(input, {
      start: { note: ["impl Stock for Truck {}   E0046: missing: `count`", "active"], hl: ["fn count(&self) -> u32;", "self.count() >= want", "want.saturating_sub(self.count())"], say: `Samo ${code("count")} je bez tela, pa je samo ona obavezna. Druge dve je trait već napisao, preko nje.` },
      tag: (r) => ["svoje telo", r === 1 ? "svoje" : "iz trait-a", "iz trait-a"], reservedCovers: (_, c) => c >= input.want, boxesSeen: looked,
      hl: (r) => [["pub struct Shelf(pub u32);", "self.count() >= want"], ["left = left.saturating_sub(pieces);", "return true;"], ["self.total.saturating_sub(self.held)", "self.count() >= want"]][r],
      say: (r, { have, m, ok }) => (r === 0 ? `${code("Shelf")} je napisao jedno telo, ${code("count")}. Preostala dva odgovora su došla iz trait-a.` : r === 1 ? (input.boxes.length ? `${code("Boxes")} ima i svoju ${code("covers")}, koja prestaje da gleda čim je dovoljno. Pogledano je kutija: ${code(looked(input.boxes, input.want))} od ${code(input.boxes.length)}.${ok ? "" : " Dovoljno nema, pa su morale sve."}` : `${code("Boxes")} ima i svoju ${code("covers")}. Kutija nema, pa odgovor zavisi samo od toga da li se išta traži.`) : `${code("Reserved")} zna samo da oduzme obećano: ${code(have)}. Oba odgovora čitaju taj broj, pa se slažu: ${m ? `ne, fali ${code(m)}` : "ima, i ne fali ništa"}.`),
      end: (_, rows) => ({ note: [answer(rows), "found"], say: `Umesto devet tela napisano je šest: tri puta ${code("count")}, dve podrazumevane i jedna preklopljena. Četvrti tip dodaje još jedno.` }),
    }),
    draw,
  };

  // ---------- 3. slobodne funkcije ----------
  const free = {
    id: "funkcije", tab: "3. Slobodne funkcije", name: "Trait i funkcije", file: "free_functions", title: "Izuzetak nije moguć, ni kad bi koristio", height: H,
    lead: "Trait ima samo <code>count</code>. Ostalo su obične funkcije koje primaju bilo koji <code>Stock</code>. Niko ih ne može napisati drugačije za svoj tip.",
    pro: "Pravilo važi za svaki tip, bez izuzetka, pa se odgovori ne mogu razići", con: "Tip koji zna kraći put ne može da ga ponudi",
    article: [
      ["Čime se razlikuje", `
        <p>Tela su ista kao podrazumevana. Razlika je u tome ko ima poslednju reč. Podrazumevana metoda je predlog, koji tip sme da odbije. Slobodna funkcija nije u trait-u, pa pokušaj da se napiše u <code>impl</code> bloku daje <b>E0407</b>, <i>method <code>covers</code> is not a member of trait <code>Stock</code></i>.</p>`],
      ["Kada je to prednost", `
        <p>Kad trait implementiraju drugi, a pravilo mora da važi: račun poreza, provera prava, format koji čita drugi program. Tip iz tuđeg paketa tada ne može da ga promeni, ni slučajno.</p>`],
      ["Šta se gubi", `
        <p>Kutije se saberu sve, svaki put. Uz to se poziv čita kao <code>covers(place, 6)</code>, a ne <code>place.covers(6)</code>, i funkcija mora posebno da se uveze.</p>`],
      ["Između ova dva", `
        <p>Tačka u pozivu može da se zadrži uz drugi trait, koji ima <code>impl</code> za svaki <code>T: Stock</code>. Tada tip ne može da napiše svoju verziju, jer bi se dva <code>impl</code> bloka sukobila. Kako se to radi, piše na stranama <a href="../extension_trait/index.html">Extension trait</a> i <a href="../blanket_impl/index.html">Blanket implementation</a>.</p>`],
    ],
    frames: (input) => solve(input, {
      start: { note: ["fn covers u impl bloku   E0407: not a member of trait `Stock`", "active"], hl: ["stock.count() >= want", "want.saturating_sub(stock.count())"], say: `Dva računa su izašla iz trait-a. Tip ih ne vidi, i ne može da ih preklopi.` },
      tag: () => ["svoje telo", "funkcija", "funkcija"], reservedCovers: (_, c) => c >= input.want, boxesSeen: (b) => b.length,
      hl: (r) => [["pub struct Shelf(pub u32);", "stock.count() >= want"], ["self.0.iter().sum()", "stock.count() >= want"], ["self.total.saturating_sub(self.held)", "want.saturating_sub(stock.count())"]][r],
      say: (r, { have }) => { const saved = input.boxes.length - looked(input.boxes, input.want); return r === 0 ? `${code("Shelf")} daje broj, a funkcije iz njega računaju.` : r === 1 ? `Funkcija zna samo za ${code("count")}, pa se saberu sve kutije.${saved ? ` Kutija koje su mogle da se preskoče: ${code(saved)}, ali ${code("Boxes")} nema gde to da kaže.` : " Ovde ionako nijedna nije mogla da se preskoči."}` : `I ovde sve polazi od jednog broja, ${code(have)}, pa se odgovori slažu.`; },
      end: (_, rows) => ({ hl: ["(covers(*s, want), missing(*s, want))"], note: [answer(rows), "found"], say: `Ishod je isti kao sa podrazumevanim metodama, uz pet tela umesto šest. Šesto je bilo kraći put za kutije.` }),
    }),
    draw,
  };

  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: jedna obavezna metoda",
    verdict: () => `<p>Kad su sve metode obavezne, isti račun se prepisuje u svaki tip i jedan prepis ostane star. Druga dva rešenja taj račun imaju jednom. Podrazumevana metoda dobija jer tipu ostavlja pravo na kraći put, a poziv je i dalje <code>place.covers(6)</code>.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad izuzetak ne sme da postoji. Podrazumevanu metodu svaki tip sme da zameni i time opet razdvoji odgovore. Tada uzmi slobodnu funkciju.</li>
      <li><b>Kad opšti račun za neki tip radi mnogo više posla nego što treba.</b> Obavezna metoda bi autora naterala da o tome razmisli. Podrazumevana radi odmah, i niko ga ne podseti da kraći put postoji.</li>
      <li><b>U čitanju.</b> Ko gleda <code>impl Stock for Shelf</code>, vidi jednu metodu. Ostale mora da potraži u trait-u.</li>
      <li><b>Brzina nije merena.</b> Broj pogledanih kutija sledi iz koda, a ne iz merenja.</li></ul>`,
    article: [
      ["Koliko tela se piše", `
        <table><thead><tr><th></th><th>sve obavezne</th><th>jedna obavezna</th><th>slobodne funkcije</th></tr></thead><tbody>
        <tr><td>tri tipa, tri pitanja</td><td>9</td><td>6, od toga jedno zbog kutija</td><td>5</td></tr>
        <tr><td>još jedan tip</td><td>+3</td><td>+1</td><td>+1</td></tr>
        <tr><td>još jedno pitanje</td><td>+1 u svakom tipu</td><td>+1</td><td>+1</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>sve obavezne</th><th>jedna obavezna</th><th>slobodne funkcije</th></tr></thead><tbody>
        <tr><td>pitanje „da li je prazno“</td><td>nova metoda, i svi tipovi, pa i tuđi, prestaju da se prevode</td><td>nova podrazumevana metoda; tipovi se ne diraju</td><td>nova funkcija; tipovi se ne diraju</td></tr>
        <tr><td>uvek ostaviti jedan komad u rezervi</td><td>dve metode u svakom tipu</td><td>dva tela u trait-u, i preklopljena u <code>Boxes</code></td><td>dve funkcije</td></tr>
        <tr><td>roba na kamionu, broj se čita sa servera</td><td>tri metode</td><td><code>count</code>; pitaće se server dva puta za jedan izveštaj</td><td>isto, i bez načina da se to izbegne za taj tip</td></tr>
        <tr><td>porez koji svi moraju da računaju isto</td><td>u svakom tipu iznova</td><td>može da se preklopi, pa ovde ne valja</td><td>baš za ovo</td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <ul><li><b><a href="https://doc.rust-lang.org/std/iter/trait.Iterator.html" target="_blank" rel="noopener"><code>Iterator</code></a></b> traži samo <code>next</code>. Metode kao što su <code>map</code>, <code>sum</code> i <code>count</code> imaju telo u trait-u.</li>
        <li><b><code>Iterator::size_hint</code></b> podrazumevano vraća <code>(0, None)</code>. To je tačno za svaki iterator i ne govori ništa. Tip koji zna svoju dužinu je zato preklapa.</li>
        <li><b><a href="https://doc.rust-lang.org/std/io/trait.Read.html" target="_blank" rel="noopener"><code>Read</code></a></b> traži samo <code>read</code>. <code>read_to_end</code> i <code>read_to_string</code> su iz nje.</li>
        <li><b><a href="https://doc.rust-lang.org/std/cmp/trait.PartialOrd.html" target="_blank" rel="noopener"><code>PartialOrd</code></a></b> traži <code>partial_cmp</code>, a <code>lt</code>, <code>le</code>, <code>gt</code> i <code>ge</code> slede. Dokumentacija traži da se sve slažu i kad ih neko preklopi.</li></ul>`],
      ["Omotač koji izgubi preklapanje", `
        <p>Tip koji drži drugi <code>Stock</code>, na primer da bi beležio pozive, često prosledi samo <code>count</code>. Prevodi se i odgovori su tačni, ali <code>covers</code> je sada ona podrazumevana. Kraći put iz <code>Boxes</code> više niko ne zove. Omotač treba da prosledi <b>i</b> podrazumevane metode. Test <code>wrapper_loses_the_override</code> to broji pozivima.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Više obaveznih metoda.</b> Jezgro ne mora da bude jedna. <code>Write</code> traži <code>write</code> i <code>flush</code>, jer se nijedna ne može izvesti iz druge.</li>
        <li><b>Makro koji ispiše tela u svakom tipu.</b> Račun je tada opet napisan jednom, ali je poruka o grešci teža za čitanje, a poziv nema šta da dobije.</li>
        <li><b><code>enum</code> umesto trait-a.</b> Kad su mesta uvek ova tri, <code>count</code> je jedan <code>match</code>, a ostalo su obične metode. Poređenje je na strani <a href="../dispatch/index.html">Enum, dyn or generics for dispatch</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const P = { call: { x: 16, y: 100, w: 170, h: 60 }, own: { x: 296, y: 24, w: 206, h: 88 }, def: { x: 296, y: 168, w: 206, h: 88 }, res: { x: 600, y: 100, w: 144, h: 60 } };
  const lookup = {
    label: "Čija se metoda zove", height: 280,
    frames: () => [
      { call: "covers(6)", from: "own", res: ["da", "2 kutije"], say: "<code>Boxes</code> ima svoju <code>covers</code>, pa se zove ona. Ona iz trait-a se i ne pogleda." },
      { call: "missing(6)", from: "def", say: "<code>missing</code> u tom <code>impl</code> bloku nema. Uzima se telo iz trait-a." },
      { call: "missing(6)", from: "def", back: true, say: "To telo ne zna ništa o kutijama. Preko <code>self.count()</code> se vraća tipu po broj." },
      { call: "missing(6)", from: "def", back: true, res: ["0", "ne fali ništa"], say: "Trait je dao račun, a tip podatak. Isto telo radi i za policu i za rezervacije, jer svaka ima svoju <code>count</code>." },
    ],
    draw(f) {
      const own = f.from === "own", m = [...box("call", P.call, f.call, { lines: ["poziv nad Boxes"], state: "active" }), ...box("own", P.own, "impl for Boxes", { lines: ["count()", "covers(want)"], state: own ? "active" : f.back ? "compare" : "seen" }), ...box("def", P.def, "trait Stock", { lines: ["covers(want)", "missing(want)"], state: own ? "idle" : "active" })];
      m.push(...wire("w", P.call, P[f.from], { state: "active" }));
      if (f.back) m.push(...wire("b", P.def, P.own, { label: "count()", labelDy: 4, state: "compare" }));
      if (f.res) m.push(...box("res", P.res, f.res[0], { lines: [f.res[1]], state: "found" }), ...wire("r", P[f.from], P.res, { state: "found" }));
      return m;
    },
  };
  const CALLS = ["is_empty", "has_any", "is_empty", "has_any"];
  const circle = {
    label: "Dve podrazumevane koje zovu jedna drugu", height: 300,
    frames: () => [
      { n: 0, say: "Neko je hteo da tipu ostavi izbor: napiši jednu od dve, a druga sledi. Zato obe imaju telo." },
      { n: 0, impl: true, say: "Prazan <code>impl</code> se prevodi, i to bez ijednog upozorenja: nijedna metoda nije obavezna. Upozorenje o beskonačnoj rekurziji postoji, ali za funkciju koja zove <b>samu sebe</b>." },
      { n: 1, impl: true, say: "Prvi poziv. <code>is_empty</code> nema odgovor, pa pita <code>has_any</code>." },
      { n: 2, impl: true, say: "<code>has_any</code> ga takođe nema, i pita <code>is_empty</code>." },
      { n: 4, impl: true, say: "Svaki poziv zauzme novo mesto na stack-u, a nijedan se ne završava." },
      { n: 4, impl: true, dead: true, say: "Razvojna verzija pada: <i>has overflowed its stack</i>. To nije panika, pa <code>catch_unwind</code> ne pomaže. Uz optimizaciju je isti program ovde radio bez kraja i bez poruke, što se teže prepozna." },
      { n: 0, impl: true, fixed: true, say: "Lek je da jedna ostane bez tela. Prazan <code>impl</code> tada daje E0046, dok se kod piše." },
    ],
    draw(f) {
      const m = [...box("a", { x: 16, y: 20, w: 330, h: 52 }, "is_empty", { lines: ["!self.has_any()"], state: f.n && f.n % 2 ? "active" : "seen" }), ...box("b", { x: 16, y: 96, w: 330, h: 52 }, "has_any", { lines: [f.fixed ? "bez tela: obavezna" : "!self.is_empty()"], state: f.fixed ? "found" : f.n && f.n % 2 === 0 ? "active" : "seen" })];
      if (f.impl) m.push(...box("i", { x: 16, y: 188, w: 330, h: 52 }, "impl Circular for Neither {}", { lines: [f.fixed ? "E0046: missing: `has_any`" : "prevodi se"], state: f.fixed ? "found" : "compare" }));
      m.push(label("ls", 430, 28, "stack"));
      for (let k = 0; k < f.n; k++) m.push(mark.cell(`s${k}`, 430, 206 - k * 40, 314, 34, `${CALLS[k]}(&self)`, { size: 13, state: f.dead ? "compare" : k === f.n - 1 ? "active" : "seen" }));
      if (f.dead) m.push(mark.cell("dead", 430, 44, 314, 34, "… stack overflow", { size: 13, state: "compare" }));
      return m;
    },
  };

  const INT = (t, what, max = 99) => { if (!/^\d{1,2}$/.test(t.trim()) || Number(t) > max) throw new Error(`${what}: „${t.trim()}“ treba da bude ceo broj od 0 do ${max}.`); return Number(t); };
  LC.start({
    title: "Small required core, default methods", group: "Traits and dispatch", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Trait traži samo ono što se ne može izračunati, a ostale metode napiše jednom, preko tog jezgra.",
    input: {
      fields: [{ id: "want", label: "traži se", size: 4 }, { id: "shelf", label: "polica", size: 4 }, { id: "boxes", label: "kutije", size: 14 }, { id: "held", label: "rezervisano", size: 7 }],
      presets: [
        { label: "Obećano dvaput", values: { want: "6", shelf: "4", boxes: "3 5 2 6", held: "9-4" } },
        { label: "Prva kutija je dovoljna", values: { want: "5", shelf: "5", boxes: "8 1 1 1 1", held: "12-2" } },
        { label: "Svuda fali", values: { want: "20", shelf: "7", boxes: "4 4 4", held: "9-4" } },
        { label: "Ne traži se ništa", values: { want: "0", shelf: "0", boxes: "", held: "3-3" } },
        { label: "Obećano više nego što ima", values: { want: "2", shelf: "2", boxes: "0 1 1", held: "4-6" } },
      ],
      parse({ want, shelf, boxes, held }) {
        const list = boxes.split(/[\s,]+/).filter(Boolean).map((b) => INT(b, "Kutija")), pair = held.split("-");
        if (list.length > 5) throw new Error("Za prikaz najviše pet kutija, odvojeno razmakom.");
        if (pair.length !== 2) throw new Error("Rezervisano je oblika 9-4: ukupno, pa obećano.");
        return { want: INT(want, "Traži se"), shelf: INT(shelf, "Polica"), boxes: list, held: pair.map((p) => INT(p, "Rezervisano")) };
      },
      random(rnd) {
        const num = (n) => Math.floor(rnd() * n);
        return { want: num(20), shelf: num(20), boxes: Array.from({ length: num(6) }, () => num(9)), held: [num(25), num(12)] };
      },
      // Napisano bez scena: komad po komad, umesto sabiranja i poređenja.
      valid({ want, shelf, boxes, held }, answer, { id }) {
        const lacking = (pieces) => { let left = want; for (let i = 0; i < pieces && left > 0; i++) left--; return left; };
        let inBoxes = 0; for (const b of boxes) inBoxes += b;
        const say = (name, m) => `${name}: ${m ? `fali ${m}` : "ima"}`, short = lacking(held[0] - held[1]);
        const last = id === "sve" && short && !lacking(held[0]) ? `rezervisano: ima, a fali ${short}` : say("rezervisano", short);
        return answer === [say("polica", lacking(shelf)), say("kutije", lacking(inBoxes)), last].join("; ");
      },
    },
    scenes: [task, all, core, free],
    compare,
    deep: {
      figures: { Struktura: lookup, Rešenje: circle },
      article: [
        ["Problem", `
          <p>Trait treba da bude bogat za onoga ko ga koristi, a mali za onoga ko ga piše. Ta dva zahteva vuku na suprotne strane. Kad je svaka metoda obavezna, pobedi treći ishod: ljudi prepisuju tela iz jednog tipa u drugi, i prepisi se vremenom raziđu.</p>`],
        ["Rešenje", `
          <p>Obavezno je samo ono što se ne može izvesti. Ali jezgro mora da postoji. Slika pokazuje šta se desi kad se ode korak predaleko, pa <b>sve</b> metode dobiju telo. Pad potvrđuje test <code>empty_impl_compiles_and_crashes</code>, koji ga pušta kao poseban program, u razvojnoj verziji. Sa <code>-C opt-level=2</code> prevodilac je krug pretvorio u petlju koja ne troši stack, pa se program samo zaglavi. Ni na jedno od ta dva ponašanja se ne treba oslanjati.</p>`],
        ["Analogija", `
          <p>Digitron traži samo cifre i znak. Procenat, kvadrat i zbir niza sam izvede iz osnovnih računskih radnji. Nijedan korisnik ne mora da ga nauči procentu, a ko ima brži način, može da ga unese.</p>`],
        ["Struktura", `
          <p>Pozivalac vidi trait sa tri metode i ne zna koja je čija. Prvo se gleda <code>impl</code> blok tipa, pa tek onda telo iz trait-a.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Bar jedna metoda se može zapisati preko drugih, za svaki tip isto.</li>
          <li>Trait implementira mnogo tipova, ili ga implementiraju drugi.</li>
          <li>Trait je objavljen, a treba mu nova metoda. Sa telom ne lomi postojeće <code>impl</code> blokove. Izuzetak je kad tip već ima metodu istog imena iz drugog trait-a: poziv tada može da postane dvosmislen, <b>E0034</b>.</li>
          <li><b>Ne:</b> kad podrazumevano telo može samo da vrati nulu, <code>None</code> ili <code>unimplemented!()</code>. To nije podrazumevano ponašanje nego zaboravljena metoda koja se više ne prijavljuje.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>Ispiši sve metode koje pozivalac želi.</li>
          <li>Za svaku pitaj može li se izračunati iz ostalih. One koje ne mogu su jezgro.</li>
          <li>Proveri da nijedan krug podrazumevanih metoda ne prolazi mimo jezgra.</li>
          <li>U dokumentaciji podrazumevane metode napiši šta mora da važi ako je neko preklopi. Ovde: <code>covers(w)</code> je isto što i <code>missing(w) == 0</code>.</li>
          <li>Napiši test koji to pravilo proverava za svaki tip, naročito za one sa preklapanjem.</li>
          <li>U omotačima prosledi sve metode, a ne samo obavezne.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> rezervacija je ispravljena na jednom mestu, i sva tri odgovora je vide.</li>
          <li><b>Za:</b> <code>Shelf</code> ima tri metode, a napisao je jednu.</li>
          <li><b>Protiv:</b> podrazumevano telo zna samo za metode trait-a, pa ne može do polja tipa.</li>
          <li><b>Protiv:</b> svaka podrazumevana metoda ponovo zove <code>count</code>. Kad je brojanje skupo, skupo je svaki put.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../../patterns/template_method/index.html"><b>Template method</b></a>: ista mogućnost jezika, sa drugom namerom. Tamo je u trait-u ceo postupak, a tip popunjava korake. Ovde su to nezavisni odgovori iz istog podatka.</li>
          <li><a href="../extension_trait/index.html"><b>Extension trait</b></a>: metode dodate spolja, tuđem tipu.</li>
          <li><a href="../custom_iterator/index.html"><b>Custom iterator</b></a>: najpoznatije malo jezgro, jedna metoda <code>next</code>.</li>
          <li><a href="../sealed_trait/index.html"><b>Sealed trait</b></a>: drugi način da se trait-u kasnije doda metoda, i to obavezna.</li>
          <li><a href="../hash_eq_contract/index.html"><b>Hash and Eq that agree</b></a>: još dva odgovora koji moraju da se slažu, a prevodilac to ne proverava.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/book/ch10-02-traits.html" target="_blank" rel="noopener">Traits: Defining Shared Behavior</a>, <a href="https://doc.rust-lang.org/reference/items/traits.html" target="_blank" rel="noopener">Traits u The Rust Reference</a>, <a href="https://doc.rust-lang.org/error_codes/E0046.html" target="_blank" rel="noopener">E0046</a> i <a href="https://doc.rust-lang.org/error_codes/E0407.html" target="_blank" rel="noopener">E0407</a>.</p>`],
      ],
    },
  });
})();
