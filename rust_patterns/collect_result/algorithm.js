// Collect into Result: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire, token } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  /** Isto što i parse_row: ime do prvog razmaka, pa ceo broj koji staje u u32. */
  const look = (text) => { const i = text.indexOf(" "), raw = i < 0 ? "" : text.slice(i + 1); return i >= 0 && /^\+?\d+$/.test(raw) && Number(raw) <= 4294967295 ? { ok: true, name: text.slice(0, i), price: Number(raw) } : { ok: false, name: i < 0 ? text : text.slice(0, i), raw, noPrice: i < 0 }; };
  const message = (i, text) => `red ${i + 1}: „${text}“ nije artikal`;
  const why = (r) => (r.noPrice ? "cene uopšte nema" : /^\d*O[\dO]*$/i.test(r.raw) ? `u ${code(r.raw)} je umesto nule otkucano slovo O` : `${code(r.raw)} nije cena`);
  const badRows = (rows) => rows.map((t, i) => (look(t).ok ? -1 : i)).filter((i) => i >= 0);
  const goodRows = (rows) => rows.map((t, i) => (look(t).ok ? i : -1)).filter((i) => i >= 0);
  const sumOf = (rows, list) => list.reduce((s, i) => s + look(rows[i]).price, 0);
  const listed = (bad) => bad.map((i) => i + 1).join(", ");

  const rowY = (i) => 44 + i * 42;
  /**
   * Levo fajl, u sredini ishod svakog reda, desno ono što se od njih sklapa.
   * `seen` je broj pročitanih redova, `items` i `side` su spiskovi rednih brojeva.
   */
  const board = (f, input, sideName) => {
    const m = [label("l1", 16, 28, "fajl"), label("l2", 230, 28, "ishod reda"), label("l3", 480, 28, "Vec<Item>")];
    if (sideName) m.push(label("l4", 624, 28, sideName));
    input.rows.forEach((t, i) => {
      const r = look(t), on = i === f.at, read = i < f.seen;
      m.push(mark.cell(`r${i}`, 16, rowY(i), 160, 34, t, { size: 14, state: on ? (r.ok ? "active" : "compare") : read ? "seen" : f.stop ? "ghost" : "idle" }));
      if (read) m.push(mark.cell(`o${i}`, 230, rowY(i), 200, 34, r.ok ? `Ok(${r.name}, ${r.price})` : `Err(red ${i + 1})`, { size: 13, state: on ? (r.ok ? "active" : "compare") : r.ok ? "seen" : "compare" }), mark.link(`w${i}`, 179, rowY(i) + 17, 226, rowY(i) + 17, { arrow: true, state: on ? "active" : "idle" }));
      else if (f.stop) m.push(mark.cell(`o${i}`, 230, rowY(i), 200, 34, "nije pročitan", { size: 13, state: "ghost" }));
    });
    (f.items ?? []).forEach((i, k) => m.push(mark.cell(`i${i}`, 480, rowY(k), 126, 34, input.rows[i], { size: 12, state: f.dropped ? "ghost" : i === f.at ? "active" : f.out ? "found" : "seen" })));
    (f.side ?? []).forEach((i, k) => m.push(mark.cell(`e${i}`, 624, rowY(k), 120, 34, `red ${i + 1}`, { size: 13, state: f.lost ? "ghost" : "compare" })));
    if (f.out) m.push(...box("out", { x: 16, y: 306, w: 728, h: 58 }, f.out[0], { lines: [f.out[1]], size: 15, state: f.out[2] }));
    return m;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Cenovnik u kome neki redovi ne valjaju", height: 380,
    lead: "Kasa pri pokretanju učitava cenovnik iz fajla, jedan artikal po redu. Fajl su pisali ljudi. Jedan red ume da se pročita ili ne ume; pitanje je šta je tada sa celim fajlom.",
    article: [
      ["Šta se tačno traži", `
        <p>Svaki red je ime i cena, na primer <code>hleb 120</code>. Kasa sme da radi samo sa <b>celim</b> cenovnikom. Ako makar jedan red nije ispravan, cenovnik se ne prihvata, i mora da se kaže koji red je kriv.</p>`],
      ["Od mnogo ishoda jedan", `
        <p>Kako se čita jedan red, rešeno je na strani <a href="../question_mark/index.html">Question mark instead of unwrap</a>: funkcija vrati <code>Result</code>. Kako izgleda tip greške, na strani <a href="../error_enum/index.html">Error enum instead of strings</a>. Ovde je sledeći korak: redova je mnogo, svaki ima svoj <code>Result</code>, a pozivaocu treba <b>jedan</b> odgovor za ceo fajl.</p>
        <p>Od pet ishoda jedan može da se napravi na tri načina: baci loše, stani na prvom lošem, ili skupi sve loše. Sva tri su po nekoliko redova koda, i sva tri se prevode bez upozorenja.</p>`],
      ["Zašto ne smeju samo da se preskoče", `
        <p>Artikal koji fali ne izgleda kao greška u uvozu. Izgleda kao artikal koji prodavnica nema, i to na kasi, pred kupcem, možda danima kasnije.</p>`],
    ],
    frames({ rows }) {
      const bad = badRows(rows), good = goodRows(rows), f = [];
      f.push({ marks: 0, say: `Redova u fajlu: ${code(rows.length)}. U svakom treba da stoji ime, razmak i cena.` });
      if (good.length) f.push({ marks: 1, say: `Ovoliko ih je ispravno: ${code(good.length)}. Zbir njihovih cena je ${code(sumOf(rows, good))}.` });
      bad.forEach((i, k) => f.push({ marks: 1, bad: k + 1, at: i, say: `${i + 1}. red: ${why(look(rows[i]))}.` }));
      if (bad.length) {
        const name = look(rows[bad[0]]).name;
        f.push({ marks: 1, bad: bad.length, shop: ["cenovnik bez loših", `artikala: ${good.length}`, "seen"], say: `Najlakše je loše redove preskočiti. Kasa se pokrene i radi, ${good.length ? `a broj ${code(good.length)} nikome ne izgleda sumnjivo` : "sa praznim cenovnikom, i bez ijedne poruke"}.` });
        f.push({ marks: 1, bad: bad.length, shop: ["cenovnik bez loših", `artikala: ${good.length}`, "seen"], ask: name, say: `Prvi trag je na kasi: ${code(name)} „ne postoji“, iako u fajlu piše. Od uvoza do ovog mesta više nema ničega što bi ih povezalo.` });
      }
      const answer = `loših redova: ${bad.length} od ${rows.length}`;
      f.push({ marks: 1, bad: bad.length, answer, rule: true, shop: bad.length ? ["cenovnik se odbija", "ili ceo, ili ništa", "compare"] : ["ceo cenovnik", `artikala: ${good.length}`, "found"], say: bad.length ? `Zato važi pravilo: <b>ili ceo cenovnik, ili razlog zašto ga nema</b>. Ostaje da se vidi koliko razloga treba navesti: prvi, ili sve.` : `Ovaj fajl je ispravan, pa se prihvata ceo. Funkcija ipak mora da ima način da javi i drugačiji ishod.` });
      return f;
    },
    draw(f, { rows }) {
      const m = [label("l1", 16, 28, "fajl"), label("l2", 210, 28, "da li je ispravan"), label("l3", 480, 28, "kasa")];
      const bad = badRows(rows);
      rows.forEach((t, i) => {
        const ok = look(t).ok, known = ok ? f.marks : bad.indexOf(i) < (f.bad ?? 0);
        m.push(mark.cell(`r${i}`, 16, rowY(i), 160, 34, t, { size: 14, state: !known ? "idle" : ok ? "seen" : "compare" }));
        if (known) m.push(mark.cell(`k${i}`, 210, rowY(i), 130, 34, ok ? "ispravan" : "nije", { size: 13, state: ok ? "seen" : "compare" }));
      });
      m.push(...box("shop", { x: 480, y: 44, w: 250, h: 60 }, f.shop?.[0] ?? "čeka cenovnik", { lines: [f.shop?.[1] ?? "još ništa nije učitano"], size: 15, state: f.shop?.[2] ?? "idle" }));
      if (f.ask) m.push(...box("ask", { x: 480, y: 170, w: 250, h: 60 }, `cena za: ${f.ask}`, { lines: ["nepoznat artikal"], size: 15, state: "compare" }), mark.link("aw", 605, 167, 605, 108, { arrow: true, state: "compare" }));
      if (f.rule) m.push(...box("rule", { x: 16, y: 306, w: 728, h: 58 }, f.answer, { lines: [bad.length ? `redni brojevi: ${listed(bad)}` : "nema šta da se ispravlja"], size: 15, state: bad.length ? "compare" : "found" }));
      return m;
    },
  };

  // ---------- 1. preskoči ----------
  const skip = {
    id: "preskoci", tab: "1. Preskoči", name: "filter_map i ok()", file: "skip_bad", title: "Loš red nestane bez ijedne reči", height: 380,
    lead: "<code>filter_map</code> traži <code>Option</code>, a <code>.ok()</code> ga pravi od <code>Result</code>. Sve se slaže, prevodi se, i vraća spisak. Samo kraći.",
    pro: "Pravo rešenje kad loš red zaista ne znači ništa, na primer prazan red ili komentar", con: "Pozivalac ne može da sazna da nešto fali, jer to ne piše ni u tipu ni u rezultatu",
    article: [
      ["Gde se greška izgubi", `
        <p><code>parse_row</code> vrati <code>Err(BadRow { row: 3, … })</code>, dakle zna i koji je red i šta u njemu piše. <code>.ok()</code> od toga napravi <code>None</code>. To je mesto gubitka; <code>filter_map</code> posle samo uradi svoj posao i preskoči <code>None</code>.</p>`],
      ["Isto radi i flatten", `
        <p><code>Result</code> ume da bude i niz od nula ili jednog elementa: <code>Ok(x)</code> je jedan, a <code>Err</code> nijedan. Zato <code>flatten()</code> nad spiskom ishoda i <code>flat_map(|t| t.parse())</code> rade potpuno isto, a u njima nema ni reči <code>ok</code> koja bi upozorila čitaoca. Test <code>three_ways_to_lose_an_error</code> poredi sva tri zapisa.</p>
        <pre><code>rows.iter().filter_map(|t| t.parse().ok())   // [120]
rows.iter().flat_map(|t| t.parse())          // [120]
results.into_iter().flatten()                // [120], a bila su dva reda</code></pre>`],
      ["Ko će na ovo upozoriti", `
        <p>Prevodilac neće: greška nije zaboravljena, nego je izričito pretvorena u <code>None</code>. Za ovaj kod ćuti i <code>clippy</code> sa podrazumevanim podešavanjem. Javi se samo u jednom srodnom slučaju, kad se ovako čitaju redovi iz <code>BufRead::lines()</code>: tamo greška pri čitanju može da se ponavlja, pa petlja nikad ne završi (<code>lines_filter_map_ok</code>).</p>`],
      ["Kada je ovo ispravno", `
        <p>Kad je „nije broj“ očekivan odgovor, a ne greška: izdvajanje brojeva iz rečenice, preskakanje praznih redova, spisak poslužilaca od kojih neki ne odgovaraju. Provera je jedno pitanje: <b>da li bi iko želeo da sazna da je ovaj element preskočen?</b> Ako bi, vrati i broj preskočenih ili pređi na treće rešenje.</p>`],
    ],
    frames({ rows }) {
      const f = [], items = [], side = [], bad = badRows(rows);
      f.push({ seen: 0, hl: ["pub fn import(text: &str) -> Vec<Item> {"], say: `Potpis obećava spisak artikala. Da u fajlu nešto može da ne valja, ne vidi se.` });
      rows.forEach((t, i) => {
        const r = look(t);
        if (r.ok) { items.push(i); f.push({ seen: i + 1, at: i, items: [...items], side: [...side], lost: true, hl: ["Ok(Item {"], say: i ? `${i + 1}. red je ispravan, i ${code(r.name)} ide u spisak.` : `Prvi red je ispravan: ${code(`Ok(${r.name}, ${r.price})`)}. ${code("ok()")} od toga pravi ${code("Some")}, pa artikal ide u spisak.` }); return; }
        f.push({ seen: i + 1, at: i, items: [...items], side: [...side], lost: true, hl: [r.noPrice ? "line.split_once(' ').ok_or_else(bad)?" : "price.parse().map_err(|_| bad())?"], say: `${i + 1}. red: ${why(r)}. ${code("parse_row")} uredno vraća ${code("Err")}, sa rednim brojem i tekstom.` });
        side.push(i);
        f.push({ seen: i + 1, at: i, items: [...items], side: [...side], lost: true, hl: [".filter_map(|(i, line)| parse_row(i + 1, line).ok())"], say: side.length > 1 ? `Opet isto: ${code("None")}, i red ${code(i + 1)} nestaje kao da ga u fajlu nije ni bilo.` : `${code("ok()")} od ${code("Err")} pravi ${code("None")}, a ${code("filter_map")} ga preskoči. Razlog je postojao i bačen je.` });
      });
      const answer = `artikala: ${items.length}`;
      f.push({ seen: rows.length, items, side, lost: true, answer, hl: [".collect()"], out: [`Vec, ${answer}`, bad.length ? `a redova u fajlu: ${rows.length}` : "koliko i redova u fajlu", bad.length ? "compare" : "found"], say: bad.length ? `Pozivalac dobija artikala: ${code(items.length)}. Isto bi dobio i od ${items.length ? "kraćeg, potpuno ispravnog" : "praznog"} fajla, pa ne može da razlikuje ta dva slučaja.` : `Sve je bilo ispravno, pa se ne vidi nikakva razlika. Baš zato ovakav kod prođe probu.` });
      return f;
    },
    draw: (f, input) => board(f, input, "nigde"),
  };

  // ---------- 2. prva greška ----------
  const first = {
    id: "prva", tab: "2. Prva greška", name: "collect u Result", file: "first_error", title: "Ili ceo spisak, ili prvi razlog", height: 380, best: true,
    lead: "<code>collect</code> ume da od niza ishoda napravi jedan ishod: <code>Result&lt;Vec&lt;Item&gt;, BadRow&gt;</code>. Čim naiđe na <code>Err</code>, staje i vraća baš njega.",
    pro: "Jedna reč u povratnom tipu; nepotpun spisak ne može da izađe iz funkcije", con: "Javi samo prvu grešku, a ono što je iza nje niko nije ni pogledao",
    article: [
      ["Ideja", `
        <p>Od „niza rezultata“ pravi se „rezultat sa nizom“. Spolja je <code>Result</code>, pa pozivalac mora da ga otvori pre nego što dođe do artikala. Unutra je običan <code>Vec</code>, bez ijednog <code>Result</code>-a.</p>
        <p>Izbor pravi povratni tip funkcije, a ne metoda: <code>collect()</code> je isti kao u prvom rešenju. Kad tip nije poznat iz okoline, piše se na mestu: <code>.collect::&lt;Result&lt;Vec&lt;_&gt;, _&gt;&gt;()</code>.</p>`],
      ["Šta se dešava sa započetim spiskom", `
        <p>Artikli pre greške su već bili u <code>Vec</code>-u. On se oslobodi, a izlazi samo <code>Err</code>. Nema načina da neko greškom dobije pola cenovnika, i to je ovde glavna vrednost.</p>`],
      ["Iza greške se ne čita", `
        <p>Iteratori su lenji: sledeći red se traži tek kad zatreba. Posle <code>Err</code> niko više ne traži, pa se ostatak ne pročita. Test <code>stops_at_the_first_error</code> broji: od pet elemenata pročitana su tri. Zato ovo radi i nad beskonačnim nizom.</p>
        <p>To je dobro kad je čitanje skupo. Loše je kad korak usput i <b>nešto uradi</b>, na primer upiše red u bazu: tada je deo upisan, a deo nije. Nacrtano je u tabu „Dublje“.</p>`],
      ["Upitnik nije zamena", `
        <p>Zapis <code>.map(|t| t.parse::&lt;u32&gt;()?)</code> deluje kao prirodan pokušaj, ali upitnik izlazi iz <b>zatvorenja</b>, a ne iz funkcije:</p>
        <pre><code>error[E0277]: the `+"`?`"+` operator can only be used in a closure
              that returns `+"`Result`"+` or `+"`Option`"+`</code></pre>
        <p>Podela posla je zato ovakva: upitnik u <code>parse_row</code> za jednu vrednost, <code>collect</code> za niz, pa opet upitnik kod pozivaoca: <code>let items = import(text)?;</code>.</p>`],
      ["Zamke", `
        <ul><li><b>Zaboravljen <code>Result</code> u tipu.</b> <code>collect::&lt;Vec&lt;u32&gt;&gt;()</code> nad ishodima je E0277: <code>a value of type Vec&lt;u32&gt; cannot be built from an iterator over elements of type Result&lt;u32, ParseIntError&gt;</code>. Lek nije <code>flatten()</code>, iako se sa njim prevede.</li>
        <li><b><code>Vec&lt;Result&lt;…&gt;&gt;</code> se takođe prevodi.</b> Tada je sakupljeno sve, a ništa nije provereno.</li>
        <li><b>Greška bez mesta.</b> Goli <code>ParseIntError</code> ne kaže koji je red kriv. Zato <code>enumerate</code> stoji pre <code>map</code>, a redni broj ulazi u <code>BadRow</code>.</li>
        <li><b>Prazan ulaz je uspeh.</b> Bez ijednog reda nema ni greške, pa je ishod <code>Ok([])</code>. Ako prazan cenovnik nije dozvoljen, to se proverava posebno.</li></ul>`],
    ],
    frames({ rows }) {
      const f = [], items = [], bad = badRows(rows);
      f.push({ seen: 0, hl: ["pub fn import(text: &str) -> Result<Vec<Item>, BadRow> {"], say: `Ceo ugovor je u povratnom tipu: ${code("Ok")} sa svim artiklima, ili ${code("Err")} sa jednim lošim redom.` });
      for (const [i, t] of rows.entries()) {
        const r = look(t);
        if (r.ok) { items.push(i); f.push({ seen: i + 1, at: i, items: [...items], hl: ["Ok(Item {"], say: i ? `${i + 1}. red: ${code("Ok")}, pa ${code(r.name)} staje iza prethodnih.` : `${code("collect")} traži prvi ishod i dobija ${code("Ok")}. Otpakuje ga i artikal stavi u spisak koji tek nastaje.` }); continue; }
        f.push({ seen: i + 1, at: i, items: [...items], hl: [r.noPrice ? "line.split_once(' ').ok_or_else(bad)?" : "price.parse().map_err(|_| bad())?"], say: `${i + 1}. red: ${why(r)}. Stiže ${code("Err")}.` });
        const left = rows.length - i - 1;
        f.push({ seen: i + 1, at: i, items: [...items], side: [i], dropped: true, stop: true, hl: [".collect()"], say: `${code("collect")} više ništa ne traži. ${items.length ? "Započeti spisak se oslobađa, i" : "Spiska nije ni bilo, i"} ostaje samo greška. ${left ? `Nepročitanih redova: ${code(left)}.` : "Ovo je ionako bio poslednji red."}` });
        const answer = message(i, t), more = bad.length - 1;
        f.push({ seen: i + 1, items: [...items], side: [i], dropped: true, stop: true, answer, hl: ['write!(f, "red {}: „{}“ nije artikal", self.row, self.text)'], out: [answer, `odbijanja dok se fajl ne ispravi: ${bad.length}`, "compare"], say: more ? `Pozivalac zna tačno šta da popravi. Ali loših redova ima još ${code(more)}, i za njih će saznati tek posle ispravke, <b>jedan po jedan</b>.` : `Pozivalac zna tačno šta da popravi. Kako je to jedini loš red, sledeće pokretanje prolazi.` });
        return f;
      }
      const answer = `artikala: ${items.length}`;
      f.push({ seen: rows.length, items, answer, hl: [".collect()"], out: [`Ok(Vec), ${answer}`, "nijedan red nije izgubljen, i to piše u tipu", "found"], say: `Redova više nema, a greške nije bilo. Tek sada spisak izlazi, umotan u ${code("Ok")}. Ko ga dobije, zna da je potpun.` });
      return f;
    },
    draw: (f, input) => board(f, input, "greška"),
  };

  // ---------- 3. sve greške ----------
  const every = {
    id: "sve", tab: "3. Sve greške", name: "Dva spiska", file: "all_errors", title: "Pročitaj sve, pa tek onda presudi", height: 380,
    lead: "Petlja ima dva spiska, za ispravne i za loše. Nijedan red ne prekida čitanje. Na kraju se gleda samo jedno: da li je spisak grešaka prazan.",
    pro: "Čovek dobije ceo spisak ispravki odjednom", con: "Čita se do kraja i kad je već prvi red loš, a pozivalac dobija spisak grešaka umesto jedne",
    article: [
      ["Kada je ovo potrebno", `
        <p>Kad grešku ispravlja <b>čovek</b>. Uvoz fajla, obrazac sa više polja, provera podešavanja pre puštanja u rad. Ko je pogrešio na pet mesta, ne želi pet pokušaja. Test <code>first_error_costs_one_run_per_mistake</code> to broji na početnom primeru: drugo rešenje odbije fajl dvaput, ovo jednom.</p>`],
      ["Zašto ovde nema upitnika", `
        <p>Upitnik znači „izađi odmah“, a ovde se baš to ne sme. Greška se zato obrađuje na mestu, kroz <code>match</code>, i odlaže u spisak. <code>parse_row</code> je isti kao u prethodnom rešenju i unutra i dalje koristi upitnik: jedan red staje na prvoj svojoj grešci, a fajl ne.</p>`],
      ["Isto pomoću partition", `
        <p><a href="../../concepts/partition.html"><code>partition</code></a> deli niz na dva spiska u jednom pozivu:</p>
        <pre><code>let (good, bad): (Vec&lt;_&gt;, Vec&lt;_&gt;) = results.partition(Result::is_ok);
let good: Vec&lt;u32&gt; = good.into_iter().flatten().collect();
let bad: Vec&lt;_&gt; = bad.into_iter().filter_map(Result::err).collect();</code></pre>
        <p>Elementi ostaju umotani u <code>Result</code>, pa treba još po jedan prolaz da se otpakuju. <code>flatten()</code> tu ništa ne gubi, jer su u prvom spisku samo uspesi. Petlja sa <code>match</code> uradi oba posla odjednom, pa je izabrana za prikaz.</p>`],
      ["Zamke", `
        <ul><li><b>Vraćanje oba spiska.</b> Tip <code>(Vec&lt;Item&gt;, Vec&lt;BadRow&gt;)</code> dozvoljava pozivaocu da greške ne pogleda. <code>Result</code> ga natera. Par ima smisla kad se sa ispravnim redovima zaista radi dalje.</li>
        <li><b>Greška koja vuče druge.</b> Ako je razdvojnik pogrešan u celom fajlu, neispravan je svaki red. Za prikaz ograniči spisak, na primer na prvih dvadeset.</li>
        <li><b>Zavisne provere.</b> Kad druga provera ima smisla samo ako je prva prošla, skupljanje proizvodi lažne greške. Tada se unutar jednog reda staje na prvoj, a skuplja se samo između redova.</li></ul>`],
    ],
    frames({ rows }) {
      const f = [], items = [], side = [];
      f.push({ seen: 0, hl: ["let (mut items, mut errors) = (Vec::new(), Vec::new());"], say: `Dva prazna spiska. U tipu greške je sada ${code("Vec<BadRow>")}, a ne jedan ${code("BadRow")}.` });
      rows.forEach((t, i) => {
        const r = look(t);
        (r.ok ? items : side).push(i);
        f.push({ seen: i + 1, at: i, items: [...items], side: [...side], hl: [r.ok ? "Ok(item) => items.push(item)," : "Err(error) => errors.push(error),"], say: r.ok ? `${i + 1}. red je ispravan i ide levo${side.length ? ", iako se već zna da fajl neće proći" : ""}.` : `${i + 1}. red: ${why(r)}. Greška ide desno, i <b>čita se dalje</b>.` });
      });
      if (!side.length) { const answer = `artikala: ${items.length}`; f.push({ seen: rows.length, items, side, answer, hl: ["if errors.is_empty() {"], out: [`Ok(Vec), ${answer}`, "spisak grešaka je prazan", "found"], say: `Desni spisak je ostao prazan, pa levi izlazi kao ${code("Ok")}. Ishod je isti kao kod drugog rešenja.` }); return f; }
      f.push({ seen: rows.length, items: [...items], side: [...side], dropped: true, hl: ["if errors.is_empty() {"], say: `Desni spisak nije prazan. ${items.length ? "Ispravni redovi se odbacuju: pola cenovnika se ne predaje nikome." : "Ispravnih redova nije ni bilo."}` });
      const answer = `loši redovi: ${listed(side)}`;
      f.push({ seen: rows.length, items, side, dropped: true, answer, hl: ["Err(errors)"], out: [answer, "odbijanja dok se fajl ne ispravi: 1", "compare"], say: side.length > 1 ? `Izlazi ceo spisak, pa se fajl ispravi odjednom. Drugo rešenje bi ga odbilo ovoliko puta: ${code(side.length)}.` : `Loš red je samo jedan, pa je ishod isti kao kod drugog rešenja, samo sa više koda.` });
      return f;
    },
    draw: (f, input) => board(f, input, "greške"),
  };

  const compare = {
    verdictTitle: "Izabrano: collect u Result",
    verdict: () => `<p>Kasa učitava cenovnik ceo ili nikako, a to je tačno ono što <code>Result&lt;Vec&lt;Item&gt;, BadRow&gt;</code> znači. Preskakanje otpada jer kvar prebaci sa uvoza na kasu, bez traga.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad fajl ispravlja čovek. Fajl sa početnog primera ima dva loša reda, i biva odbijen dvaput. Za uvoz sa ekrana ili obrazac uzmi dva spiska, iako je to više koda.</li>
      <li><b>I gde još:</b> kad se sa ispravnim redovima sme raditi i bez ostalih. Tada nijedno „sve ili ništa“ nije pravo, nego par: ispravni i odbijeni, oba vidljiva.</li>
      <li><b>Ne mešaj čitanje i upis.</b> Prvo <code>collect</code>, pa tek onda upisuj; inače prva greška ostavi pola posla.</li>
      <li><b>Brzina nije merena.</b> Sva tri prolaze kroz fajl najviše jednom.</li></ul>`,
    article: [
      ["Isti fajl, tri ishoda", `
        <table><thead><tr><th>fajl</th><th>preskoči</th><th>prva greška</th><th>sve greške</th></tr></thead><tbody>
        <tr><td>5 redova, svi ispravni</td><td>5 artikala</td><td>5 artikala</td><td>5 artikala</td></tr>
        <tr><td>5 redova, loši 3. i 4.</td><td>3 artikla, ćuti</td><td>red 3</td><td>redovi 3 i 4</td></tr>
        <tr><td>5 redova, svi loši</td><td>prazan spisak, ćuti</td><td>red 1</td><td>svih pet</td></tr>
        <tr><td>prazan fajl</td><td>prazan spisak</td><td>prazan spisak</td><td>prazan spisak</td></tr></tbody></table>
        <p>Pogledaj poslednja dva reda u prvoj koloni: potpuno neispravan fajl i prazan fajl daju isti odgovor. Test <code>all_small_files</code> prolazi sve rasporede loših redova u fajlovima do pet redova.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>preskoči</th><th>prva greška</th><th>sve greške</th></tr></thead><tbody>
        <tr><td>javi koji red ne valja</td><td>ne može bez novog tipa</td><td>već radi</td><td>već radi</td></tr>
        <tr><td>javi sve loše redove</td><td>ne može bez novog tipa</td><td>prelazak na treće</td><td>već radi</td></tr>
        <tr><td>prazni redovi su dozvoljeni</td><td>već radi, slučajno</td><td><code>filter</code> posle <code>enumerate</code></td><td>uslov na početku petlje</td></tr>
        <tr><td>ne čitaj dalje posle greške</td><td>ne može</td><td>već radi</td><td>prelazak na drugo</td></tr>
        <tr><td>treba samo zbir cena</td><td><code>sum()</code>, pogrešan</td><td><code>sum()</code> u <code>Result</code></td><td>zbir posle petlje</td></tr></tbody></table>
        <p>Kod praznih redova je bitan raspored: <code>filter</code> ide <b>posle</b> <code>enumerate</code>, inače se redni brojevi u porukama pomere.</p>`],
      ["Iz standardne biblioteke", `
        <p>Dokumentacija za <code>std::fs::read_dir</code> u primeru radi baš ovo. Svaka stavka u folderu je <code>io::Result&lt;DirEntry&gt;</code>, a traži se jedan ishod:</p>
        <pre><code>let mut entries = fs::read_dir(".")?
    .map(|res| res.map(|e| e.path()))
    .collect::&lt;Result&lt;Vec&lt;_&gt;, io::Error&gt;&gt;()?;</code></pre>
        <p>Dva upitnika čuvaju dva različita mesta: prvi kad folder ne može da se otvori, drugi kad neka stavka ne može da se pročita.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Petlja sa upitnikom.</b> <code>for line in text.lines() { items.push(parse_row(…)?); }</code> daje isti ishod kao drugo rešenje. Bolja je kad telo ima više koraka ili <code>await</code>.</li>
        <li><b><code>try_for_each</code>.</b> Za korak koji ništa ne vraća, samo može da ne uspe. <code>clippy</code> ga predlaže umesto <code>collect::&lt;Result&lt;(), _&gt;&gt;()</code>.</li>
        <li><b><code>try_fold</code>.</b> Isto zaustavljanje na prvoj grešci, uz proizvoljno sabiranje umesto spiska.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const A = { x: 16, y: 40, w: 170, h: 60 }, B = { x: 295, y: 40, w: 170, h: 60 }, C = { x: 574, y: 40, w: 170, h: 60 };
  const pull = {
    label: "Ko od koga traži sledeći element", height: 230,
    frames: () => [
      { ask: true, vec: 0, say: "Posao pokreće <b>Vec</b>, sa desne strane: traži sledeći element. Zahtev ide ulevo, do redova iz fajla." },
      { got: "Ok(hleb)", on: "a", vec: 0, say: "<code>map</code> pročita jedan red i vrati <code>Ok(hleb)</code>. Dalje od posrednika taj <code>Ok</code> ne ide." },
      { give: "hleb", on: "b", vec: 1, say: "Posrednik ga otpakuje i <code>Vec</code>-u preda goli artikal. <code>Vec</code> i ne zna da greške postoje." },
      { got: "Err(red 3)", on: "a", vec: 2, bad: true, say: "Posle mleka stiže <code>Err</code>. Njega <code>Vec</code> ne ume da primi." },
      { give: "kraj", on: "b", vec: 2, kept: true, bad: true, say: "Posrednik grešku zapamti sa strane, a <code>Vec</code>-u kaže da elemenata više nema. Zato se 4. red nikad ne zatraži." },
      { vec: 2, kept: true, done: true, bad: true, say: "Na kraju se pogleda sa strane. Greška postoji, pa se <code>Vec</code> odbaci i vrati <code>Err</code>. Da je mesto prazno, izašao bi <code>Ok(vec)</code>." },
    ],
    draw(f) {
      const m = [...box("a", A, "lines, map", { lines: ["jedan red, jedan Result"], small: 11, state: f.on === "a" ? (f.bad ? "compare" : "active") : "idle" }), ...box("b", B, "collect", { lines: ["posrednik"], state: f.on === "b" ? "active" : "idle" }),
        ...box("c", C, "Vec<Item>", { lines: [f.done ? "odbačen" : `artikala: ${f.vec}`], state: f.done ? "ghost" : f.ask ? "active" : "idle" })];
      if (f.ask) m.push(...wire("q2", C, B, { state: "active", label: "sledeći?" }), ...wire("q1", B, A, { state: "active", label: "sledeći?" }));
      if (f.got) m.push(...wire("g", A, B, { state: f.bad ? "compare" : "active" }), token("t", 240, 122, f.got, { state: f.bad ? "compare" : "active" }));
      if (f.give) m.push(...wire("h", B, C, { state: "active" }), token("t", 520, 122, f.give, { state: f.bad ? "compare" : "found" }));
      m.push(mark.cell("k", 295, 160, 170, 40, f.kept ? "Err(red 3)" : "sa strane: prazno", { size: 13, state: f.kept ? "compare" : "ghost" }));
      if (f.done) m.push(...box("r", { x: 574, y: 150, w: 170, h: 60 }, "Err(red 3)", { lines: ["ishod funkcije"], state: "compare" }), mark.link("rw", 468, 180, 570, 180, { arrow: true, state: "compare" }));
      return m;
    },
  };
  const PRICES = ["120", "95", "4OO", "210"];
  const half = {
    label: "Upis u istom prolazu ostane na pola", height: 270,
    frames: () => [
      { l: 0, r: 0, say: "Levo se svaki red pročita i <b>odmah</b> upiše u bazu. Desno se prvo pročitaju svi, a upisuje se tek posle." },
      { l: 2, r: 2, say: "Prva dva reda su ispravna. Levo su već u bazi. Desno su samo u spisku, u memoriji." },
      { l: 3, r: 3, say: "Treći red nije broj. Oba prolaza staju, i oba vrate istu grešku." },
      { l: 3, r: 3, end: true, say: "Greška je ista, a posledica nije. Levo su u bazi ostala dva reda, pa bi ih ponovljen uvoz upisao još jednom. Desno je baza netaknuta." },
    ],
    draw(f) {
      const m = [];
      [["L", 16, "čita i upisuje", f.l, true], ["R", 400, "prvo čita, pa upisuje", f.r, false]].forEach(([k, x, t, n, mix]) => {
        m.push(label(`${k}t`, x, 24, t), label(`${k}b`, x + 200, 24, "baza"));
        PRICES.forEach((p, i) => m.push(mark.cell(`${k}${i}`, x, 38 + i * 42, 130, 32, p, { size: 14, state: i >= n ? (n === 3 ? "ghost" : "idle") : i === 2 ? "compare" : "seen" })));
        const stored = mix ? Math.min(n, 2) : 0;
        for (let i = 0; i < stored; i++) m.push(mark.cell(`${k}s${i}`, x + 200, 38 + i * 42, 130, 32, PRICES[i], { size: 14, state: f.end ? "compare" : "found" }), mark.link(`${k}w${i}`, x + 133, 54 + i * 42, x + 196, 54 + i * 42, { arrow: true, state: "active" }));
        if (!stored) m.push(mark.cell(`${k}e`, x + 200, 38, 130, 32, "prazna", { size: 13, state: f.end ? "found" : "ghost" }));
        if (f.end) m.push(mark.cell(`${k}o`, x, 216, 330, 36, mix ? "ostalo pola posla" : "kao da uvoza nije bilo", { size: 14, state: mix ? "compare" : "found" }));
      });
      return m;
    },
  };
  const TARGETS = [
    { t: "sum::<Result<u32, _>>()", in: ["Ok(120)", "Ok(95)", "Ok(210)"], read: 3, out: "Ok(425)", say: "<b>Zbir.</b> <code>sum</code> radi isto što i <code>collect</code>: otpakuje svaki <code>Ok</code> i sabere. Spisak u memoriji nije ni potreban." },
    { t: "sum::<Result<u32, _>>()", in: ["Ok(120)", "Err", "Ok(210)"], read: 2, out: "Err", say: "Jedna greška, i zbira nema. <code>filter_map</code> bi ovde vratio <code>330</code>, broj koji izgleda sasvim uverljivo." },
    { t: "collect::<Option<Vec<_>>>()", in: ["Some(4)", "None", "Some(7)"], read: 2, out: "None", say: "<b>Option.</b> Isto pravilo kad razloga nema: jedno <code>None</code> i ceo ishod je <code>None</code>. Tako se proverava šifra <code>4O7</code>, cifru po cifru." },
    { t: "collect::<Option<HashMap<_, _>>>()", in: ["Some(a, 1)", "Some(b, 2)"], read: 2, out: "Some(mapa)", say: "<b>Druga kutija unutra.</b> Umesto <code>Vec</code>-a može da stoji sve što <code>collect</code> ume da napravi: mapa, skup, <code>String</code>." },
  ];
  const targets = {
    label: "Isti postupak, druge kutije", height: 220,
    frames: () => TARGETS,
    draw(f) {
      const m = [mark.cell("t", 16, 20, 728, 40, f.t, { size: 15, state: "active" })];
      f.in.forEach((v, i) => m.push(mark.cell(`i${i}`, 16 + i * 150, 110, 130, 44, v, { size: 14, state: i >= f.read ? "ghost" : /Err|None/.test(v) ? "compare" : "seen" })));
      if (f.read < f.in.length) m.push(mark.text("n", 16 + f.read * 150 + 65, 180, "nije pročitan", { anchor: "middle", size: 13 }));
      const end = 16 + f.in.length * 150 - 20;
      m.push(mark.link("w", end + 4, 132, 556, 132, { arrow: true, state: "active" }), mark.cell("o", 560, 104, 184, 56, f.out, { size: 17, state: /Err|None/.test(f.out) ? "compare" : "found" }));
      return m;
    },
  };

  LC.start({
    title: "Collect into Result", group: "Error handling", home: "rust_patterns/index.html", strict: true,
    summary: "Niz pojedinačnih ishoda postaje jedan: ceo spisak ili prva greška, umesto da se loši elementi tiho preskoče.",
    input: {
      fields: [{ id: "rows", label: "redovi fajla", size: 52 }],
      presets: [
        { label: "Dva loša reda", values: { rows: "hleb 120; mleko 95; sir 4OO; so; ulje 210" } },
        { label: "Sve ispravno", values: { rows: "hleb 120; mleko 95; ulje 210" } },
        { label: "Loš je već prvi", values: { rows: "hleb sto; mleko 95; ulje 210; so 40" } },
        { label: "Samo poslednji", values: { rows: "hleb 120; mleko 95; ulje -5" } },
        { label: "Nijedan ispravan", values: { rows: "hleb; mleko; ulje" } },
      ],
      parse({ rows }) {
        const list = rows.split(";").map((r) => r.trim());
        if (list.some((r) => !r)) throw new Error("Prazan red nije dozvoljen na prikazu; redovi se odvajaju tačkom i zarezom.");
        if (list.length > 6) throw new Error("Za prikaz najviše šest redova.");
        const long = list.find((r) => r.length > 14);
        if (long) throw new Error(`„${long}“ je predugačko za prikaz; najviše 14 znakova.`);
        if (!/^[\x20-\x7ečćžšđČĆŽŠĐ]*$/.test(list.join(""))) throw new Error("Samo slova, cifre i obični znaci.");
        return { rows: list };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)];
        return { rows: Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => pick(["hleb", "so", "ulje", "x"]) + pick([" 1", " 120", " 0", " +7", "", " x", " -4", " 1O", " 9 9"])) };
      },
      // Preskakanje zaista prećuti, a drugo rešenje zaista zna samo prvu grešku: od njih se to i traži.
      valid({ rows }, answer, scene) {
        const good = rows.map((r) => { const [, ...rest] = r.split(" "); return rest.length === 1 && /^\+?[0-9]+$/.test(rest[0]); }), bad = good.flatMap((g, i) => (g ? [] : [i + 1]));
        if (scene.id === "zadatak") return answer === `loših redova: ${bad.length} od ${rows.length}`;
        if (scene.id === "preskoci" || !bad.length) return answer === `artikala: ${rows.length - bad.length}`;
        return answer === (scene.id === "prva" ? `red ${bad[0]}: „${rows[bad[0] - 1]}“ nije artikal` : `loši redovi: ${bad.join(", ")}`);
      },
    },
    scenes: [task, skip, first, every],
    compare,
    deep: {
      title: "Collect into Result, dublje",
      figures: { "Struktura": pull, "Čitanje i upis u istom prolazu": half, "Druge kutije": targets },
      article: [
        ["Problem", `
          <p>Funkcija za jedan element vraća <code>Result</code>, a elemenata je mnogo. Čim se napiše <code>map</code>, u rukama je niz ishoda, i negde mora da se odluči šta jedan neuspeh znači za celinu. Ako se ta odluka ne donese svesno, donese je prvi zapis koji se prevede, a to je obično onaj koji greške izbaci.</p>`],
        ["Rešenje", `
          <p>Odluka se upiše u tip. <code>Result&lt;Vec&lt;T&gt;, E&gt;</code> kaže: potpun spisak ili prvi razlog. <code>Result&lt;Vec&lt;T&gt;, Vec&lt;E&gt;&gt;</code> kaže: potpun spisak ili svi razlozi. Običan <code>Vec&lt;T&gt;</code> kaže da neuspeha nema, pa ako ga ima, tip ne govori istinu.</p>`],
        ["Analogija", `
          <p>Porudžbina od deset delova za jednu mašinu. Magacioner može da pošalje devet i ne kaže ništa, pa se to otkrije pri sklapanju. Može da stane na prvom delu kog nema i odmah javi. Ili da prođe ceo spisak i javi sve što fali. Prvo nikad nije dobro. Između druga dva odlučuje ko će delove da nabavlja i koliko košta svaki poziv.</p>`],
        ["Struktura", `
          <ul><li><b>Funkcija za jedan element</b>: <code>parse_row</code>. Vraća <code>Result</code> i zna samo za svoj red.</li>
          <li><b>Niz ishoda</b>: <code>map</code>. Dok niko ne traži elemente, ništa nije ni pročitano.</li>
          <li><b>Posrednik</b>: deo <code>collect</code>-a koji otpakuje <code>Ok</code> i zaustavi se na <code>Err</code>.</li>
          <li><b>Kutija unutra</b>: <code>Vec</code>, mapa ili zbir. Prima samo gole vrednosti.</li></ul>`],
        ["Čitanje i upis u istom prolazu", `
          <p>Zaustavljanje na prvoj grešci ne poništava ono što je već urađeno. Test <code>side_effects_before_the_error_stay</code> to pokazuje: od četiri reda sa lošim trećim, u „bazi“ ostanu dva.</p>
          <p>Zato dva koraka: <code>let items = import(text)?;</code>, pa tek onda upis. Između njih je jasna granica: iznad nje ništa nije promenjeno. Kad fajl ne staje u memoriju, istu granicu daje transakcija u bazi, koja se pri grešci poništi (<a href="../raii_guard/index.html">RAII guard</a>).</p>`],
        ["Druge kutije", `
          <p>Pravilo nije vezano za <code>Vec</code>. Važi za sve što ume da se sakupi, i za <code>sum</code> i <code>product</code>; opisani su na strani <a href="../../concepts/sum-i-product.html">sum and product</a>. Test <code>other_targets</code> potvrđuje primere sa slike, a uz njih i <code>product</code> i <code>String</code>.</p>
          <p>Zbir praznog niza je <code>Ok(0)</code>, a ne greška.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Delimičan rezultat nema smisla: podešavanja, cenovnik, recept, poruka koja se šalje dalje.</li>
          <li>Grešku čita program ili onaj ko pušta program, pa je prvi razlog dovoljan.</li>
          <li>Element je skup, pa posle greške ne treba nastavljati.</li></ul>
          <p>Ne primenjuje se kad čovek ispravlja više grešaka odjednom, niti kad su elementi nezavisni i neuspeh jednog ne kvari ostale.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Izdvoj funkciju za <b>jedan</b> element. U grešku stavi i mesto: redni broj, ključ ili ime fajla.</li>
          <li>Pitaj šta jedan neuspeh znači za celinu, i odgovor napiši kao povratni tip.</li>
          <li>Napiši <code>map(…).collect()</code> i pusti da tip odradi ostalo.</li>
          <li>Potraži po projektu <code>.ok())</code>, <code>flatten()</code> i <code>flat_map</code> nad <code>Result</code>-om. Za svaki odluči da li je tišina namerna, i ako jeste, napiši komentar.</li>
          <li>U testu stavi loš element u sredinu, a ne samo na kraj, i proveri da se vraća njegov redni broj.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> nepotpun spisak ne može da se dobije, ni greškom.</li>
          <li><b>Za:</b> ista funkcija za jedan red radi i sama i u nizu.</li>
          <li><b>Za:</b> prelazak na drugu kutiju je izmena tipa, a ne petlje.</li>
          <li><b>Protiv:</b> prelazak sa prve greške na sve greške nije izmena tipa, nego drugi kod.</li>
          <li><b>Protiv:</b> poruka prevodioca kad se tip pogodi pogrešno pominje <code>FromIterator</code>, a ne ono što si hteo.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../question_mark/index.html"><b>Question mark instead of unwrap</b></a>: ista odluka za jednu vrednost. Upitnik kod pozivaoca nastavlja tamo gde <code>collect</code> stane.</li>
          <li><a href="../error_enum/index.html"><b>Error enum instead of strings</b></a>: kad <code>BadRow</code> treba da razlikuje više vrsta grešaka.</li>
          <li><a href="../iterators/index.html"><b>Iterators</b></a>: zašto se bez <code>collect</code>-a ništa ne izvrši.</li>
          <li><a href="../parse_dont_validate/index.html"><b>Parse, don't validate</b></a>: zašto izlazi <code>Item</code>, a ne proveren tekst.</li>
          <li><a href="../../concepts/partition.html"><b>Partition</b></a>: podela na dva spiska i van grešaka.</li><li><a href="../collect_errors/index.html"><b>Collect all errors</b></a>: kad umesto redova istog tipa treba pročitati polja različitih tipova i od njih sklopiti jednu strukturu.</li><li><a href="../from_iterator/index.html"><b>FromIterator and Extend for your own type</b></a>: kako da <code>collect</code> u <code>Result</code> napravi i sopstvenu zbirku, a ne samo <code>Vec</code></li><li><a href="../control_flow/index.html"><b>ControlFlow for early exit</b></a>: <code>try_fold</code> i <code>try_for_each</code>, kad staje na odgovoru, a ne na grešci.</li><li><a href="../table_tests/index.html"><b>Table-driven tests</b></a>: gde stajanje na prvoj grešci smeta: test koji treba da nabroji sva neslaganja</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/result/index.html#collecting-into-result" target="_blank" rel="noopener">Collecting into Result</a>, <a href="https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.collect" target="_blank" rel="noopener">Iterator::collect</a>, <a href="https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.partition" target="_blank" rel="noopener">Iterator::partition</a> i poglavlje <a href="https://doc.rust-lang.org/rust-by-example/error/iter_result.html" target="_blank" rel="noopener">Iterating over Results</a> iz Rust by Example.</p>`],
      ],
    },
  });
})();
