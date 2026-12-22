// Prototype (GoF): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const NAME = "mesečni", MONEY = ["RSD", "EUR", "USD"], MAXC = 4, MAXE = 2;
  const describe = (title, columns, currency) => `${title}: ${columns.join(", ")} [${currency}]`;
  const right = ({ currency, columns, title, extra }) => describe(title, [...columns, ...extra], currency);

  // ---------- kartica izveštaja: naslov, valuta, kolone ----------
  const CARD = { w: 290, h: 250 };
  /** Crta izveštaj; `st` daje stanje delova (title, currency, column(i)), a `at` je gornji levi ugao. */
  const card = (key, at, name, r, st = {}) => [
    mark.text(`${key}n`, at.x, at.y - 12, name, { cls: "label", size: 14 }),
    mark.cell(key, at.x, at.y, CARD.w, CARD.h, "", { state: st.frame ?? "idle" }),
    mark.cell(`${key}t`, at.x + 15, at.y + 14, 260, 36, r.title, { size: 15, state: st.title ?? "idle" }),
    mark.cell(`${key}v`, at.x + 15, at.y + 60, 260, 36, r.currency ? `valuta: ${r.currency}` : "valuta: ?", { size: 14, state: st.currency ?? "idle" }),
    ...r.columns.map((c, i) => mark.cell(`${key}c${i}`, at.x + 15 + (i % 2) * 135, at.y + 108 + Math.floor(i / 2) * 44, 125, 36, c, { size: 14, state: st.column?.(i) ?? "idle" })),
  ];
  const A = { x: 24, y: 44 }, B = { x: 446, y: 44 };
  const across = (key, dy, state = "active") => mark.link(key, A.x + CARD.w - 12, A.y + dy, B.x + 12, B.y + dy, { arrow: true, state });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Nov izveštaj koji je skoro isti kao stari", height: 340,
    lead: "Postoji doteran mesečni izveštaj: valuta i kolone su podešeni. Kvartalni treba da bude isti takav, sa drugim naslovom i kolonom ili dve više.",
    article: [
      ["Šta se tačno traži", `
        <p>Ulaz je šablon (valuta i kolone), naslov novog izveštaja i kolone koje mu se dodaju. Izlaz je nov izveštaj: sve iz šablona, pa dodato. Šablon posle toga mora da bude <b>isti kao pre</b>, jer se po njemu prave i sledeći.</p>`],
      ["Dve stvari koje mogu da krenu naopako", `
        <p><b>Nešto se ne prenese.</b> Ako kopija ne dobije valutu, dobije uobičajenu, dinar. Iznos 1200 tada piše kao 1200 dinara umesto 1200 evra. Tabela izgleda uredno.</p>
        <p><b>Nešto ostane zajedničko.</b> Ako kopija i šablon pokazuju na isti spisak kolona, dodavanje kolone u kopiju menja i šablon. Svaki sledeći izveštaj stiže sa tuđom kolonom. Ta greška se vidi tek na drugom izveštaju, i to ne na onom koji ju je napravio.</p>`],
      ["Zašto ne napraviti izveštaj iz početka", `
        <p>Može, ako se zna šta sve u njemu treba da stoji. Ovde je to podešavao neko drugi, možda i dok program radi. Jedini potpun opis tog izveštaja je <i>sam izveštaj</i>.</p>`],
    ],
    frames(input) {
      const { currency, columns, title, extra } = input, f = [], all = [...columns, ...extra], x = extra[0] ?? "porez";
      f.push({ s: 0, say: `Šablon ${code(NAME)} je gotov: valuta ${code(currency)}, kolona: ${code(columns.length)}. Treba nov izveštaj ${code(title)}.` });
      f.push({ s: 1, say: `Menja se naslov. Valuta i kolone treba da budu <b>iste</b> kao u šablonu, a niko ne bi trebalo da ih nabraja.` });
      f.push({ s: 2, say: extra.length ? `Na kraj dolazi dodato: ${code(extra.join(", "))}. Šablon i dalje ima kolona: ${code(columns.length)}.` : "Ništa se ne dodaje, pa se izveštaji razlikuju samo po naslovu." });
      f.push({ s: 3, say: currency === "RSD" ? `Prva opasnost: valuta se ne prenese, pa važi uobičajena, ${code("RSD")}. Ovde bi to slučajno bilo tačno, i zato se ne bi ni primetilo.` : `Prva opasnost: valuta se ne prenese, pa važi uobičajena. Iznos od 1200 ${code(currency)} sada piše kao 1200 ${code("RSD")}, a tabela izgleda uredno.` });
      f.push({ s: 4, x, say: `Druga opasnost: spisak kolona je zajednički. ${code(x)} je dodat kopiji, a pojavio se i u šablonu, pa će ga dobiti <b>svaki sledeći</b> izveštaj.` });
      f.push({ s: 5, answer: right(input), say: `Traži se kopija koja je potpuna, a nezavisna. Nov izveštaj: ${code(right(input))}.` });
      return f;
    },
    draw(f, input) {
      const { currency, columns, title, extra } = input, m = [], leak = f.s === 4, x = f.x, all = [...columns, ...(f.s >= 2 ? extra : []), ...(leak && !extra.length ? [x] : [])];
      m.push(...card("a", A, `šablon „${NAME}“`, { title: "Mesečni", currency, columns: leak ? [...columns, x] : columns }, { frame: f.s === 5 ? "seen" : "idle", column: (i) => (leak && i === columns.length ? "compare" : f.s === 0 ? "active" : "idle"), currency: f.s === 0 ? "active" : "idle" }));
      if (!f.s) m.push(mark.text("bn", B.x, B.y - 12, "nov izveštaj", { cls: "label", size: 14 }), mark.cell("b", B.x, B.y, CARD.w, CARD.h, "", { state: "ghost" }), mark.cell("bt", B.x + 15, B.y + 14, 260, 36, title, { size: 15, state: "ghost" }), mark.text("q", B.x + CARD.w / 2, B.y + 130, "ostalo kao u šablonu?", { anchor: "middle", size: 14 }));
      if (f.s) {
        const lost = f.s === 3, done = f.s === 5;
        m.push(...card("b", B, "nov izveštaj", { title, currency: lost ? "RSD" : currency, columns: all }, { title: f.s === 1 ? "active" : done ? "found" : "seen", currency: lost ? "compare" : done ? "found" : "idle", column: (i) => (done ? "found" : leak && i === columns.length ? "compare" : f.s === 2 && i >= columns.length ? "active" : "idle") }));
        if (f.s === 1) m.push(across("k1", 78), across("k2", 126), mark.text("eq", 380, 108, "isto", { anchor: "middle", size: 14 }));
        if (lost) m.push(mark.text("x", 380, 127, "nije preneto", { anchor: "middle", size: 14, cls: "strong" }));
        if (leak) m.push(mark.text("x", 380, 250, "isti spisak", { anchor: "middle", size: 14, cls: "strong" }));
      }
      return m;
    },
  };

  // ---------- 1. ručno prepisivanje ----------
  const manual = {
    id: "rucno", tab: "1. Bez obrasca", name: "Ručno prepisivanje", file: "manual", title: "Nov izveštaj, pa polje po polje iz starog", height: 340,
    time: "O(c)", space: "O(c)",
    lead: "Napravi se prazan izveštaj i prenesu se polja. Funkcija je bila tačna kad je napisana, dok izveštaj još nije imao valutu.",
    pro: "Jasno se vidi šta se prenosi; dobro kad kopija namerno ne treba da bude potpuna", con: "Svako novo polje mora da se doda i ovde, a ništa na to ne podseća",
    article: [
      ["Zašto se ovako počinje", `
        <p>Sa dva polja ovo su dve dodele. Uz to postoji <code>new</code> koji svemu daje razumnu vrednost, pa izgleda da posao ne može da ostane nedovršen.</p>`],
      ["Baš <code>new</code> sakrije propust", `
        <p>Da je <code>copy_of</code> pisan kao cela struktura, <code>Report { title, columns }</code>, prevodilac bi prijavio da nedostaje <code>currency</code> (E0063). Ali on zove <code>new</code>, koji to polje popuni dinarom. Uobičajena vrednost je zamenila grešku.</p>`],
      ["Kad je ovo namerno", `
        <p>Nekad kopija ne sme da bude potpuna: broj računa, datum izdavanja, potpis. Tada se prepisivanje po polju piše namerno, ali kao cela struktura, bez <code>..</code> i bez <code>new</code>, da prevodilac traži odluku za svako novo polje.</p>`],
      ["Složenost", `<p>Za c kolona prepisuje se c tekstova. Isto toliko i u drugom rešenju; razlika je samo u tome ko pamti spisak polja.</p>`],
    ],
    frames(input) {
      const { currency, columns, title, extra } = input, ok = currency === "RSD", f = [], out = describe(title, [...columns, ...extra], "RSD");
      f.push({ s: 0, n: 0, hl: ["pub fn copy_of(template: &Report, title: &str) -> Report {"], say: `Klijent ima šablon i zove ${code("copy_of")}. Kopija još ne postoji.` });
      f.push({ s: 1, n: 0, hl: ["let mut copy = Report::new(title);", 'currency: "RSD".to_string(),'], say: `Prvo nastaje prazan izveštaj. ${code("new")} upisuje naslov, a za valutu uobičajeni ${code("RSD")}.` });
      f.push({ s: 2, n: 0, hl: ["copy.columns = template.columns.clone();"], say: `Kolone se prenose iz šablona: ${code(columns.length)}. Ovo je jedini red koji nešto prenosi.` });
      f.push({ s: 3, n: 0, hl: ["pub currency: String,"], say: `Polje ${code("currency")} je dodato kasnije. Red koji ga prenosi niko nije dopisao, a ${ok ? "ovde se to ne vidi, jer je i šablon u dinarima." : "prevodilac ćuti, jer polje <b>ima</b> vrednost."}` });
      extra.forEach((c, i) => f.push({ s: 4, n: i + 1, hl: ["report.columns.push(column.to_string());"], say: `Klijent dodaje ${code(c)} u kopiju. Šablon se ne menja, jer je spisak prepisan.` }));
      f.push({ s: 5, n: extra.length, answer: out, hl: ['format!("{}: {} [{}]", self.title, columns, self.currency)'], say: ok ? `${code(out)}. Tačno, ali samo zato što je šablon u uobičajenoj valuti.` : `${code(out)}, a treba ${code(`[${currency}]`)}. Kolone su tačne, naslov je tačan, a svaki iznos je pogrešan.` });
      return f;
    },
    draw(f, input) {
      const { currency, columns, title, extra } = input, ok = currency === "RSD", end = f.s === 5;
      const m = card("a", A, `šablon „${NAME}“`, { title: "Mesečni", currency, columns }, { currency: f.s === 3 ? (ok ? "active" : "compare") : "idle", column: () => (f.s === 2 ? "active" : "idle") });
      if (f.s) {
        const cols = [...(f.s > 1 ? columns : []), ...extra.slice(0, f.n)];
        m.push(...card("b", B, "kopija", { title, currency: "RSD", columns: cols }, { title: f.s === 1 ? "active" : end ? "found" : "seen", currency: f.s === 1 ? "active" : f.s >= 3 ? (ok ? (end ? "found" : "seen") : "compare") : "seen", column: (i) => (f.s === 2 || (f.s === 4 && i === columns.length + f.n - 1) ? "active" : end ? "found" : "seen") }));
        if (f.s === 2) m.push(across("k2", 126));
        if (f.s === 3) m.push(mark.text("x", 380, 127, "nema reda", { anchor: "middle", size: 14, cls: "strong" }));
        if (end) m.push(mark.text("want", 380, 127, ok ? "slučajno isto" : `treba ${currency}`, { anchor: "middle", size: 14, cls: "strong" }));
      } else m.push(mark.text("none", 590, 170, "kopija još ne postoji", { anchor: "middle", size: 14, cls: "label" }));
      return m;
    },
  };

  // ---------- memorija: struktura na stack-u i spisak na heap-u ----------
  const STR = ["title", "currency", "columns"];
  /** Jedan izveštaj u memoriji: red polja, i ispod njega spisak kolona ako ga ima. */
  const memory = (key, y, r, st = {}) => STR.flatMap((k, i) => [
    mark.cell(`${key}${k}`, 24 + i * 176, y, 164, 40, k === "columns" ? "columns ●" : r[k], { size: 14, state: st[k] ?? "idle" })]);
  const heap = (key, y, list, st = () => "idle", frame = "idle") => [mark.cell(`${key}f`, 24, y, 712, 48, "", { state: frame }), ...list.map((c, i) => mark.cell(`${key}${i}`, 32 + i * 117, y + 7, 110, 34, c, { size: 14, state: st(i) }))];
  const PTR = 24 + 2 * 176 + 82;

  // ---------- 2. Clone i registar ----------
  const clone = {
    id: "clone", tab: "2. Prototype", name: "Clone i registar", file: "prototype", title: "Izveštaj prepisuje samog sebe", height: 350,
    time: "O(c)", space: "O(c)", best: true,
    lead: "Kopiranje je posao samog tipa, a ne onoga ko kopiju traži. Gotovi šabloni stoje u registru pod imenom, i iz njega se dobija samo kopija.",
    pro: "Novo polje ulazi u kopiju bez ijedne izmene; kopija i šablon nemaju ništa zajedničko", con: "Uvek se prepisuje sve, i ono što će ostati isto; ako polje nosi Rc, kopija nije potpuna",
    article: [
      ["Ideja", `
        <p><code>#[derive(Clone)]</code> napravi metodu koja redom zove <code>clone</code> na svakom polju. Spisak polja pravi prevodilac pri svakom prevođenju, pa je uvek tačan. Kad izveštaj dobije peto polje, i kopija ga ima.</p>
        <p>Registar <code>Catalog</code> je drugi deo obrasca: vrste izveštaja su <b>primerci</b>, a ne tipovi. Da bi postojao i „godišnji“, dovoljno je jedan takav napraviti i upisati, i to dok program radi.</p>`],
      ["Zašto je kopija nezavisna", `
        <p><code>String::clone</code> i <code>Vec::clone</code> zauzimaju novu memoriju i u nju prepisuju sadržaj. Posle toga dva izveštaja nemaju zajednički nijedan bajt, pa nijedna izmena kopije ne može da stigne do šablona. To je <b>duboka</b> kopija.</p>
        <p><code>make</code> prima <code>&amp;self</code> i vraća vrednost, a ne referencu. Dakle ni slučajno se iz registra ne može izvući sam šablon.</p>`],
      ["Zamke", `
        <ul><li><b><code>Clone</code> je duboka samo koliko i njegova polja.</b> <code>Rc::clone</code> ne prepisuje sadržaj, nego dodaje vlasnika. Ako je unutra i <code>RefCell</code>, izmena kopije menja šablon. Figura u tabu „Dublje“ to pokazuje.</li>
        <li><b>Prenese se i ono što ne treba.</b> Broj računa i datum ne smeju da budu isti u dva dokumenta. Posle kopiranja ih treba namerno postaviti.</li>
        <li><b>Šablon koji se usput menja.</b> Ako registar da <code>&amp;mut</code>, prestaje da bude registar šablona.</li></ul>`],
      ["Detalji u Rustu", `
        <p>U knjizi prototip ima apstraktnu metodu <code>clone</code>, pa se kopira objekat čiji tip klijent ne zna. U Rustu je <code>Clone</code> zavisan od veličine tipa i ne može u <code>dyn</code> (E0038). Kad su prototipovi različitih tipova, trait dobija svoju metodu <code>fn copy_box(&amp;self) -&gt; Box&lt;dyn Shape&gt;</code>; primer je među testovima.</p>
        <p>Ako se od šablona razlikuje samo naslov, kraće je <code>Report { title, ..template.clone() }</code>.</p>`],
      ["Složenost", `<p>Za c kolona: jedan nov spisak i c + 2 nova teksta. Za izveštaj je to ništa, ali za šablon od sto hiljada stavki koji se uglavnom samo čita, treće rešenje je bolje.</p>`],
    ],
    frames(input) {
      const { currency, columns, title, extra } = input, f = [], out = right(input);
      f.push({ s: 0, n: 0, hl: ["pub struct Catalog {"], say: `U registru je pod imenom ${code(NAME)} jedan gotov izveštaj. Struktura drži dva teksta i pokazivač na spisak kolona.` });
      f.push({ s: 1, n: 0, hl: ["let (_, found) = self.items.iter().find(|(n, _)| n == name)?;"], say: `${code(`make("${NAME}")`)} nalazi šablon po imenu. Klijent ne zna koja polja on ima.` });
      f.push({ s: 2, n: 0, hl: ["Some(found.clone())", "#[derive(Clone)]"], say: `${code("clone")} ide polje po polje i počinje od tekstova. Valuta ${code(currency)} je preneta iako je niko nije pomenuo.` });
      f.push({ s: 3, n: 0, hl: ["Some(found.clone())"], say: `Zatim spisak: zauzme se <b>nov</b>, i u njega se prepišu kolone: ${code(columns.length)}. Pokazivači od sada vode na dva različita mesta.` });
      f.push({ s: 4, n: 0, hl: ["report.title = title.to_string();"], say: `Klijent menja samo ono po čemu se nov izveštaj razlikuje, prvo naslov: ${code(title)}.` });
      extra.forEach((c, i) => f.push({ s: 5, n: i + 1, hl: ["report.columns.push(column.to_string());"], say: `${code(c)} se dodaje u spisak kopije. Gornji spisak o tome ne zna ništa.` }));
      f.push({ s: 6, n: extra.length, answer: out, hl: ["Some(report)"], say: `${code(out)}. ${currency !== "RSD" ? `Ručno prepisivanje je za isto dalo ${code("[RSD]")}. ` : ""}Šablon ima iste kolone kao na početku, pa je spreman za sledeći izveštaj.` });
      return f;
    },
    draw(f, input) {
      const { currency, columns, title, extra } = input, end = f.s === 6, from = f.s === 1 ? "active" : "idle";
      const m = [mark.text("la", 24, 26, `registar, „${NAME}“`, { cls: "label", size: 14 }), ...memory("a", 36, { title: "Mesečni", currency }, { title: from, currency: from, columns: f.s === 3 ? "active" : from }),
        ...heap("ah", 104, columns, () => (f.s === 3 ? "active" : "idle")), mark.link("ap", PTR, 78, PTR, 101, { arrow: true, state: f.s === 3 ? "active" : "idle" })];
      if (f.s < 2) return m;
      m.push(mark.text("lb", 24, 190, "kopija", { cls: "label", size: 14 }), ...memory("b", 200, { title: f.s < 4 ? "Mesečni" : title, currency }, { title: f.s === 2 || f.s === 4 ? "active" : end ? "found" : "seen", currency: f.s === 2 ? "active" : end ? "found" : "seen", columns: f.s === 2 ? "ghost" : f.s === 3 ? "active" : end ? "found" : "seen" }));
      if (f.s >= 3) m.push(...heap("bh", 268, [...columns, ...extra.slice(0, f.n)], (i) => (f.s === 3 || (f.s === 5 && i === columns.length + f.n - 1) ? "active" : end ? "found" : "seen"), end ? "found" : "idle"), mark.link("bp", PTR, 242, PTR, 265, { arrow: true, state: f.s === 3 ? "active" : "idle" }));
      return m;
    },
  };

  // ---------- 3. deljen spisak ----------
  const shared = {
    id: "deljeno", tab: "3. Deljenje do izmene", name: "Deljenje do izmene", file: "shared", title: "Kopija košta tek kad se nešto promeni", height: 350,
    time: "O(1), prva izmena O(c)", space: "O(1), posle izmene O(c)",
    lead: "Spisak kolona je u <code>Rc</code>, pa ga kopija i šablon dele. Pri prvoj izmeni <code>Rc::make_mut</code> vidi da spisak ima još vlasnika i tek tada napravi sopstveni.",
    pro: "Kopija koja se ne menja ne prepisuje spisak; spolja se ponaša isto kao duboka kopija", con: "Svaka izmena mora kroz make_mut; tip više nije za rad iz više niti, osim sa Arc",
    article: [
      ["Ideja", `
        <p>Deljenje je opasno samo kad neko menja zajedničko. Zato se sme deliti sve dok se samo čita, a pre prve izmene se odvojiti. To se zove <i>copy on write</i>, kopija pri upisu.</p>`],
      ["Zašto ovde deljenje nije greška", `
        <p><code>Rc&lt;Vec&lt;String&gt;&gt;</code> ne dozvoljava izmenu kroz običan pristup: <code>report.columns.push(…)</code> se ne prevodi. Jedini put ka izmeni je <code>Rc::make_mut</code>, a on pre nego što da <code>&amp;mut</code> proveri brojač. Ako ima još vlasnika, sadržaj se prepiše, pa se menja nova kopija. Zaboravljeno odvajanje ne može ni da se napiše.</p>
        <p>Uporedi sa <code>Rc&lt;RefCell&lt;…&gt;&gt;</code>, koji izmenu dozvoljava svima i baš zato kvari šablon.</p>`],
      ["Kad je vredno truda", `
        <p>Kad je deljeni deo velik, a većina kopija ga ne menja: stanja za poništavanje u uređivaču, podešavanja koja se prosleđuju kroz program, šabloni sa velikim tabelama. Za spisak od nekoliko kolona ušteda je nevažna, a svako čitanje koda mora da se seti šta <code>make_mut</code> radi.</p>`],
      ["Detalji u Rustu", `
        <p><code>make_mut</code> radi i kad je vlasnik jedan: tada samo vrati pristup, bez prepisivanja. Zato druga kolona košta manje od prve. Sve važi i za <code>Arc</code>, uz atomski brojač, kad izveštaji idu kroz niti.</p>
        <p>Srodan tip je <code>Cow</code>: on drži ili pozajmljenu ili sopstvenu vrednost, pa je dobar unutar jedne funkcije, a ovde bi izveštaju dodao životni vek.</p>`],
      ["Složenost", `<p>Kopija: dva teksta i jedno povećanje brojača, bez obzira na broj kolona. Prva izmena: O(c), kao duboka kopija. Dakle, u najgorem slučaju se ne štedi ništa, samo se trošak odloži.</p>`],
    ],
    frames(input) {
      const { currency, columns, title, extra } = input, f = [], out = right(input);
      f.push({ s: 0, n: 0, hl: ["pub columns: Rc<Vec<String>>,"], say: `Spisak kolona je u ${code("Rc")}, koji pored sadržaja čuva i broj vlasnika. Sada je vlasnik jedan, šablon.` });
      f.push({ s: 1, n: 0, hl: ["let mut report = template.clone();"], say: `${code("clone")} prepiše tekstove, a za spisak samo poveća brojač na ${code(2)}. Nijedna kolona nije prepisana.` });
      f.push({ s: 2, n: 0, hl: ["report.title = title.to_string();"], say: `Naslov postaje ${code(title)}. Tekst nije deljen, pa se menja odmah i ne dira šablon.` });
      extra.forEach((c, i) => {
        if (!i) f.push({ s: 3, n: 0, own: true, hl: ["let columns = Rc::make_mut(&mut self.columns);"], say: `Prva izmena. ${code("make_mut")} vidi da su vlasnika dva, pa prvo prepiše spisak. Oba brojača su sada ${code(1)}.` });
        f.push({ s: 4, n: i + 1, own: true, hl: ["columns.push(name.to_string());"], say: i ? `${code(c)} ide na isto mesto: vlasnik je već jedan, pa se ništa ne prepisuje.` : `Tek sada se dodaje ${code(c)}, u sopstveni spisak. Šablon je ostao netaknut.` });
      });
      f.push({ s: 5, n: extra.length, own: extra.length > 0, answer: out, hl: ["pub fn quarterly(template: &Report, title: &str, extra: &[&str]) -> Report {"], say: extra.length ? `${code(out)}, isto kao kod duboke kopije. Pošto je spisak menjan, na kraju je isto toliko i prepisano.` : `${code(out)}. Kolone nisu menjane, pa je spisak i dalje jedan za oba izveštaja. Ovo je slučaj zbog koga deljenje postoji.` });
      return f;
    },
    draw(f, input) {
      const { currency, columns, title, extra } = input, end = f.s === 5, two = f.s >= 1 && !f.own;
      const m = [mark.text("la", 24, 26, "šablon", { cls: "label", size: 14 }), ...memory("a", 36, { title: "Mesečni", currency }, {}),
        ...heap("ah", 104, columns, () => (two ? "seen" : "idle"), f.s === 1 ? "active" : "idle"), mark.link("ap", PTR, 78, PTR, 101, { arrow: true, state: "idle" }), mark.cell("ac", 640, 36, 96, 40, `Rc: ${two ? 2 : 1}`, { size: 14, state: f.s === 1 || f.s === 3 ? "active" : "seen" })];
      if (!f.s) return m;
      m.push(mark.text("lb", 24, 190, "kopija", { cls: "label", size: 14 }), ...memory("b", 200, { title: f.s < 2 ? "Mesečni" : title, currency }, { title: f.s < 3 ? "active" : end ? "found" : "seen", currency: f.s === 1 ? "active" : end ? "found" : "seen", columns: f.s === 3 || f.s === 1 ? "active" : end ? "found" : "seen" }));
      if (two) m.push(mark.link("bp", PTR, 198, PTR, 155, { arrow: true, state: f.s === 1 ? "active" : "idle" }));
      else m.push(...heap("bh", 268, [...columns, ...extra.slice(0, f.n)], (i) => (f.s === 3 || (f.s === 4 && i === columns.length + f.n - 1) ? "active" : end ? "found" : "seen"), end ? "found" : "idle"), mark.link("bp", PTR, 242, PTR, 265, { arrow: true, state: f.s === 3 ? "active" : "idle" }), mark.cell("bc", 640, 200, 96, 40, "Rc: 1", { size: 14, state: f.s === 3 ? "active" : "seen" }));
      if (two && end) m.push(mark.text("none", 24, 296, "prepisanih kolona: 0", { size: 15, cls: "strong" }));
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: Clone i registar",
    verdict: () => `<p>Ručno prepisivanje otpada jer je zaboravilo valutu, a zaboraviće i sledeće polje. Duboka kopija i deljenje daju isti izveštaj. Kolona je nekoliko, pa ušteda od deljenja ne opravdava pravilo „menjaj samo kroz <code>make_mut</code>“.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad je šablon velik i pravi se mnogo kopija koje ga samo čitaju. Tada svaka duboka kopija prepisuje sve, a deljena ništa.</li>
      <li><b>Kada registar nije potreban:</b> ako je šablon jedan i poznat pri pisanju, dovoljni su funkcija koja ga napravi i <code>..</code> za razlike.</li>
      <li><b>Brzina nije merena.</b> Na stranici se broje samo prepisani spiskovi i tekstovi.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>ručno prepisivanje</th><th>Clone i registar</th><th>deljenje do izmene</th></tr></thead><tbody>
        <tr><td>novo polje u izveštaju</td><td>struktura, <code>new</code> i <code>copy_of</code>, a poslednje se zaboravi</td><td>struktura i mesto gde se šablon pravi</td><td>isto kao <code>Clone</code></td></tr>
        <tr><td>nova vrsta izveštaja dok program radi</td><td>nema gde da se upiše</td><td>jedan <code>register</code></td><td>može, uz isti registar</td></tr>
        <tr><td>broj izveštaja koji se ne sme kopirati</td><td>prirodno: ne prepiše se</td><td>mora da se postavi posle kopiranja</td><td>isto kao <code>Clone</code></td></tr>
        <tr><td>hiljadu kopija velikog šablona, samo za čitanje</td><td>hiljadu prepisivanja</td><td>hiljadu prepisivanja</td><td>jedan spisak i brojač</td></tr>
        <tr><td>izveštaji u više niti</td><td>radi</td><td>radi</td><td><code>Arc</code> umesto <code>Rc</code></td></tr></tbody></table>`],
      ["Kako to izgleda u standardnoj biblioteci", `
        <p>Makro <code>vec![x; n]</code> je prototip: od jednog primerka pravi n, pozivom <code>clone</code>. I zamka je ista. <code>vec![prvi; 3]</code>, gde je <code>prvi</code> tipa <code>Rc&lt;RefCell&lt;i32&gt;&gt;</code>, daje tri pokazivača na <b>isti</b> broj, pa izmena jednog menja sva tri. To je provereno testom u <code>lib.rs</code>, a <code>clippy</code> ima i posebno upozorenje, <code>rc_clone_in_vec_init</code>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Prototip iza <code>dyn</code>.</b> Potreban je kad su u registru različiti tipovi. Zahteva svoju metodu <code>copy_box</code>, i vidi se u testu <code>boxed_prototypes</code>.</li>
        <li><b>Kopiranje preko zapisa.</b> Pretvori u JSON, pa pročitaj nazad. Radi, ali gubi polja koja se ne zapisuju, pa vraća problem iz prvog rešenja.</li>
        <li><b><code>Copy</code>.</b> Za male tipove bez gomile kopiranje je obična dodela i obrazac nije ni vidljiv.</li></ul>`],
    ],
  };

  // ---------- figure za tab „Dublje“ ----------
  const S = { cl: { x: 24, y: 36, w: 150, h: 60 }, reg: { x: 250, y: 36, w: 200, h: 60 }, pr: { x: 540, y: 36, w: 190, h: 60 }, t: { x: 236, y: 150, w: 344, h: 106 }, a: { x: 250, y: 188, w: 150, h: 56 }, b: { x: 416, y: 188, w: 150, h: 56 }, k: { x: 24, y: 188, w: 150, h: 56 } };
  const structure = {
    label: "Uloge u obrascu Prototype i veze među njima", height: 270,
    frames: () => [
      { on: ["pr"], w: "", say: "<b>Prototype</b> je sposobnost „napravi svoju kopiju“. U Rustu je to <code>trait Clone</code>." },
      { on: ["a", "b", "pr"], w: "i", say: "<b>ConcretePrototype</b> su gotovi primerci. Ovde su istog tipa <code>Report</code>, a razlikuju se po sadržaju." },
      { on: ["reg", "a", "b"], w: "r", say: "<b>Registar</b> ih čuva pod imenom. Nova vrsta je nov primerak u registru, a ne nov tip." },
      { on: ["cl", "reg"], w: "c", say: "<b>Klijent</b> traži po imenu i ne zna kako se izveštaj sastavlja." },
      { on: ["cl", "k"], w: "k", say: "Dobija kopiju koja je samo njegova. Strelica od klijenta ka šablonu ne postoji." },
    ],
    draw(f) {
      const on = (k) => (f.on.includes(k) ? "active" : "idle"), w = (k, d = "idle") => (f.w === k ? "active" : d);
      return [
        ...box("cl", S.cl, "quarterly", { lines: ["klijent"], state: on("cl") }), ...box("reg", S.reg, "Catalog", { lines: ["make(naziv)"], state: on("reg") }), ...box("pr", S.pr, "trait Clone", { lines: ["clone()"], state: on("pr") }),
        mark.cell("t", S.t.x, S.t.y, S.t.w, S.t.h, "", { state: f.w === "i" ? "seen" : "idle" }), mark.text("tt", 536, 174, "Report", { anchor: "middle", size: 14, cls: "strong" }),
        ...box("a", S.a, "„mesečni“", { lines: ["primerak"], state: on("a") }), ...box("b", S.b, "„godišnji“", { lines: ["primerak"], state: on("b") }), ...box("k", S.k, "Report", { lines: ["kopija"], state: f.on.includes("k") ? "found" : "ghost" }),
        ...wire("c", S.cl, S.reg, { state: w("c") }), ...wire("k", S.cl, S.k, { state: w("k") }),
        mark.link("r1", 318, 98, 318, 185, { arrow: true, state: w("r") }), mark.link("r2", 400, 98, 474, 185, { arrow: true, state: w("r") }),
        mark.link("i1", 568, 148, 610, 99, { arrow: true, state: w("i", "ghost") }),
      ];
    },
  };
  const T1 = { x: 24, y: 44, w: 210, h: 56 }, T2 = { x: 24, y: 168, w: 210, h: 56 };
  const trap = {
    label: "Kad clone prepiše pokazivač umesto sadržaja", height: 270,
    frames: () => [
      { s: 0, list: ["datum", "iznos"], say: "Zamka: spisak kolona je u <code>Rc&lt;RefCell&lt;Vec&lt;…&gt;&gt;&gt;</code>, da bi mogao da se menja sa više mesta." },
      { s: 1, list: ["datum", "iznos"], say: "<code>clone</code> uredno prepiše polje, ali polje je <b>pokazivač</b>. Kopija i šablon sada vide isti spisak. To je plitka kopija." },
      { s: 2, list: ["datum", "iznos", "porez"], say: "Kolona se dodaje „u kopiju“. Nema drugog spiska u koji bi mogla da ode." },
      { s: 3, list: ["datum", "iznos", "porez"], say: "Sledeći izveštaj po šablonu kreće sa porezom koji niko nije tražio. Greška se vidi daleko od mesta gde je nastala." },
      { s: 4, list: ["datum", "iznos"], say: "Lek je da svako ima svoj <code>Vec</code>, ili <code>Rc</code> bez <code>RefCell</code> i izmena kroz <code>make_mut</code>. Oba odvoje spisak pre upisa." },
    ],
    draw(f) {
      const fix = f.s === 4, m = [...box("a", T1, "šablon", { lines: [fix ? "columns: Vec" : "columns: Rc<RefCell>"], state: f.s === 3 ? "compare" : f.s === 0 ? "active" : "idle" })];
      const row = (key, y, list, st) => [mark.cell(`${key}f`, 340, y, 390, 56, "", { state: "idle" }), ...list.map((c, i) => mark.cell(`${key}${i}`, 352 + i * 124, y + 9, 116, 38, c, { size: 14, state: st(i) }))];
      m.push(...row("l", fix ? 44 : 106, f.list, (i) => (i === 2 ? (f.s === 2 ? "active" : "compare") : "seen")), mark.link("pa", 236, 72, 337, fix ? 72 : 126, { arrow: true, state: f.s === 0 || f.s === 3 ? "active" : "idle" }));
      if (f.s) m.push(...box("b", T2, "kopija", { lines: [fix ? "columns: Vec" : "columns: Rc<RefCell>"], state: f.s === 1 || f.s === 2 ? "active" : "idle" }), mark.link("pb", 236, 196, 337, fix ? 196 : 142, { arrow: true, state: f.s < 3 ? "active" : "idle" }));
      if (fix) m.push(...row("k", 168, ["datum", "iznos", "porez"], (i) => (i === 2 ? "found" : "seen")));
      m.push(mark.text("n", 340, fix ? 254 : 190, fix ? "spiskova: 2" : `spiskova: 1, vlasnika: ${f.s ? 2 : 1}`, { size: 14, cls: "strong" }));
      return m;
    },
  };

  const list = (text) => text.split(/[\s,]+/).filter(Boolean);
  const WORDS = ["datum", "iznos", "kupac", "mesto", "stanje", "broj"];
  LC.start({
    title: "Prototype", group: "Creational", home: "patterns/index.html", strict: true,
    summary: "Nov objekat nastaje kao kopija gotovog primerka, a menja se samo ono po čemu se razlikuje.",
    input: {
      fields: [{ id: "currency", label: "valuta", size: 5 }, { id: "columns", label: "kolone šablona", size: 22 }, { id: "title", label: "nov naslov", size: 10 }, { id: "extra", label: "dodaj", size: 14 }],
      presets: [
        { label: "Evri i porez", values: { currency: "EUR", columns: "datum, iznos", title: "Q2", extra: "porez" } },
        { label: "Dve nove kolone", values: { currency: "USD", columns: "datum, iznos, kupac", title: "Q3", extra: "porez, popust" } },
        { label: "Bez dodatka", values: { currency: "EUR", columns: "datum, iznos", title: "Q4", extra: "" } },
        { label: "Dinarski šablon", values: { currency: "RSD", columns: "datum, iznos", title: "Q2", extra: "porez" } },
      ],
      parse({ currency, columns, title, extra }) {
        const c = currency.trim().toUpperCase(), cols = list(columns), more = list(extra), t = title.trim();
        if (!MONEY.includes(c)) throw new Error(`Valuta je ${MONEY.join(", ")}.`);
        if (!cols.length || cols.length > MAXC) throw new Error(`Šablon ima od 1 do ${MAXC} kolone.`);
        if (more.length > MAXE) throw new Error(`Dodaju se najviše ${MAXE} kolone.`);
        if (!/^.{1,16}$/.test(t)) throw new Error("Naslov ima od 1 do 16 znakova.");
        const long = [...cols, ...more].find((w) => w.length > 11);
        if (long) throw new Error(`„${long}“ je predugačko, najviše 11 slova.`);
        return { currency: c, columns: cols, title: t, extra: more };
      },
      random(rnd) {
        const pick = (n, from) => Array.from({ length: n }, (_, i) => WORDS[(from + i) % WORDS.length]);
        return { currency: MONEY[Math.floor(rnd() * 3)], columns: pick(1 + Math.floor(rnd() * MAXC), Math.floor(rnd() * 6)), title: `Q${1 + Math.floor(rnd() * 4)}`, extra: pick(Math.floor(rnd() * (MAXE + 1)), Math.floor(rnd() * 6)) };
      },
      // Ručna kopija uvek ima dinar; ostale moraju da zadrže valutu šablona.
      valid: ({ currency, columns, title, extra }, answer, scene) => answer === `${title}: ${columns.concat(extra).join(", ")} [${scene.id === "rucno" ? "RSD" : currency}]`,
    },
    scenes: [task, manual, clone, shared],
    compare,
    deep: {
      title: "Prototype, dublje",
      figures: { "Struktura": structure, "Rešenje": trap },
      article: [
        ["Problem", `
          <p>Treba ti objekat skoro isti kao jedan koji već imaš. Da bi ga neko spolja prepisao, mora da zna sva njegova polja, i ona privatna, i da taj spisak drži tačnim zauvek. Kad je tip još i skriven iza interfejsa, spolja se ne zna ni koju strukturu treba napraviti.</p>`],
        ["Rešenje", `
          <p>Neka kopiranje bude sposobnost samog objekta: on zna svoja polja. Klijent kaže samo „daj mi još jedan takav“ i izmeni razliku. Gotovi primerci se čuvaju pod imenom, pa biranje vrste postaje biranje primerka.</p>
          <p>Ostaje jedno pitanje koje tip mora da reši: šta kopija <i>deli</i> sa originalom. Figura pokazuje šta biva kad je odgovor pogrešan.</p>`],
        ["Analogija", `
          <p>Fotokopiranje popunjenog obrasca. Umesto da se svako polje prepisuje rukom, kopira se ceo list, pa se prepravi datum. Plitka kopija je kad se na list samo nalepi „vidi prilog u fioci 3“: dok god svi gledaju isti prilog, ko god u njega nešto dopiše, dopisao je svima.</p>`],
        ["Struktura", `
          <ul><li><b>Prototype</b>: <code>trait Clone</code> iz standardne biblioteke.</li>
          <li><b>ConcretePrototype</b>: <code>Report</code>, sa <code>#[derive(Clone)]</code>.</li>
          <li><b>Registar</b>: <code>Catalog</code>, sa <code>register</code> i <code>make</code>. Nije obavezan.</li>
          <li><b>Klijent</b>: <code>quarterly</code>, pominje samo naslov i dodate kolone.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Objekat je dugo podešavan ili pročitan sa diska, a treba više sličnih.</li>
          <li>Vrste se dodaju dok program radi: korisnik sačuva svoj šablon i on postane nova vrsta.</li>
          <li>Kopira se nešto čiji se tip ne zna, kroz <code>dyn</code>.</li></ul>
          <p>Ne primenjuje se kad objekat drži nešto što se ne može udvojiti: otvoren fajl, vezu, zaključavanje. Takvi tipovi u Rustu nemaju <code>Clone</code>, i to je dobro. Ni kad se dva objekta razlikuju u većini polja: tada je <a href="../builder/index.html">Builder</a> jasniji.</p>`],
        ["Kako se implementira", `
          <ol><li>Dodaj <code>#[derive(Clone)]</code>. Ako ne prolazi, polje koje smeta obično i ne treba kopirati.</li>
          <li>Pregledaj polja sa <code>Rc</code>, <code>Arc</code> i referencama. Za svako odluči da li deljenje sme, i zapiši to u komentaru.</li>
          <li>Ako neka polja ne smeju da se prenesu, napiši svoj <code>clone</code> ili metodu sa jasnim imenom, na primer <code>new_from</code>, kao celu strukturu bez <code>..</code>.</li>
          <li>Ako ima više šablona, napravi registar koji vraća vrednost, a ne <code>&amp;mut</code>.</li>
          <li>Test: izmeni kopiju u svakom polju, pa proveri da je šablon isti.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> polje <code>currency</code> je stiglo u kopiju iako je dodato posle.</li>
          <li><b>Za:</b> nova vrsta izveštaja je red u registru, pa može da je napravi i korisnik.</li>
          <li><b>Protiv:</b> dubina kopije se ne vidi na mestu poziva; <code>clone()</code> izgleda isto i za <code>Vec</code> i za <code>Rc</code>.</li>
          <li><b>Protiv:</b> kopija nasledi i ono što ne treba, na primer broj dokumenta.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../abstract_factory/index.html"><b>Abstract Factory</b></a> može da drži prototipove umesto tipova koje pravi.</li>
          <li><a href="../memento/index.html"><b>Memento</b></a> takođe pravi kopiju, ali da bi se <i>vratio</i> na nju, a ne da bi je dalje menjao.</li>
          <li><a href="../flyweight/index.html"><b>Flyweight</b></a> ide obrnutim putem: umesto mnogo kopija, mnogo pokazivača na jedan nepromenljiv primerak. Treće rešenje je između.</li>
          <li><a href="../command/index.html"><b>Command</b></a>: komande koje se ponavljaju ili čuvaju u istoriji često moraju da budu kopirane.</li></ul>`],
        ["Više na refactoring.guru", `
          <p>Isti obrazac sa ilustracijama i primerima u drugim jezicima: <a href="https://refactoring.guru/design-patterns/prototype" target="_blank" rel="noopener">Prototype</a>.</p>`],
      ],
    },
  });
})();
