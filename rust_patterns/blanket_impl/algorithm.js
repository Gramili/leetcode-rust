// Blanket implementation: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 366, valX = (i) => 16 + i * 123;
  /** Tip vrednosti iz unosa, kako bi je zapisao Rust. */
  const typed = (raw, id) => {
    const stock = /^(\d{1,3})\/(\d{1,3})$/.exec(raw);
    if (stock) return { id, raw, type: "Stock", text: String(Math.max(0, stock[1] - stock[2])) };
    if (/^\d{1,6}$/.test(raw)) return { id, raw, type: "u32", text: String(Number(raw)) };
    if (/^\d{1,6}\.\d{1,3}$/.test(raw)) return { id, raw, type: "f64", text: String(Number(raw)) };
    return { id, raw, type: raw === "true" || raw === "false" ? "bool" : [...raw].length === 1 ? "char" : "&str", text: raw };
  };
  const quoted = (t) => (/[,"]/.test(t) ? `"${t.replaceAll('"', '""')}"` : t);
  const line = (values) => values.map((v) => quoted(v.text)).join(",");
  /** Koliko kolona pročita program koji poštuje navodnike. */
  const columns = (text) => { let n = 1, inside = false; for (const c of text) { if (c === '"') inside = !inside; else if (c === "," && !inside) n++; } return n; };

  const valueRow = (values, look) => values.flatMap((v, i) => box(`v${i}`, { x: valX(i), y: 38, w: 113, h: 54 }, v.raw, { size: 14, lines: [v.type], state: look(v, i) }));
  const csvRow = (cells, y, look) => cells.map((t, i) => mark.cell(`c${i}`, valX(i), y, 113, 36, t, { size: 12, state: look(i) }));
  const out = (b) => (b ? box("out", { x: 16, y: 296, w: 728, h: 58 }, b[0], { size: 12, lines: [b[1]], state: b[2] }) : []);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Zarez koji pripada tekstu", height: H,
    lead: "Prodavnica izvozi artikle u CSV: jedan red, vrednosti razdvojene zarezom. Vrednosti su različitih tipova, a neke od njih zarez sadrže u sebi.",
    article: [
      ["Šta se tačno traži", `
        <p>Od niza vrednosti treba napraviti jedan red. Vrednost koja sadrži zarez ili navodnik ide pod navodnike, a navodnik unutar nje se piše dvaput. To pravilo je iz <a href="https://www.rfc-editor.org/rfc/rfc4180" target="_blank" rel="noopener">RFC 4180</a>, i po njemu tabele čitaju programi kojima se fajl šalje.</p>
        <p>Vrednost sa kosom crtom, <code>7/2</code>, je tip <code>Stock</code>: na stanju 7, rezervisano 2. U tabelu ide samo koliko je slobodno, <code>5</code>. Taj tip nema prirodan tekst, pa mu treba svoje pravilo.</p>`],
      ["Gde je teškoća", `
        <p>Postupak je za sve ostale tipove isti: ispiši vrednost, pogledaj ima li zarez, po potrebi dodaj navodnike. Broj <i>tipova</i> nije unapred poznat: danas tekst i brojevi, sutra <code>bool</code>, datum, IP adresa, ili tip iz tuđeg paketa. Traži se da pravilo postoji jednom, a da važi za sve njih.</p>`],
      ["Šta je Display", `
        <p>To je trait iz standardne biblioteke za tipove koji umeju da se ispišu sa <code>{}</code>. Imaju ga brojevi, <code>bool</code>, <code>char</code>, tekst, IP adrese i mnogi tuđi tipovi. Ko ima <code>Display</code>, ima i <code>to_string()</code>. Nemaju ga <code>Vec</code> i <code>Option</code>, jer za njih ne postoji jedan očigledan ispis.</p>`],
    ],
    frames({ values }) {
      const f = [], naive = values.map((v) => v.text).join(","), n = values.length, got = columns(naive), special = values.filter((v) => quoted(v.text) !== v.text), own = values.filter((v) => v.type === "Stock"), kinds = [...new Set(values.filter((v) => v.type !== "Stock").map((v) => v.type))];
      f.push({ say: `Vrednosti za jedan red: ${code(n)}. Ispod svake piše njen tip.` });
      f.push({ naive: [naive, `kolona: ${got}, vrednosti: ${n}`, got === n && !special.length ? "seen" : "compare"], say: got !== n ? `Kad se samo spoje zarezom, program koji čita tabelu vidi kolona: ${code(got)}. Zarez iz teksta je postao granica.` : special.length ? `Broj kolona je slučajno dobar, ali navodnik u vrednosti program koji čita tabelu shvata kao početak teksta.` : `Ovde nijedna vrednost nema zarez, pa bi prošlo i obično spajanje. Prva sa zarezom pomeri sve kolone iza sebe.` });
      f.push({ cells: true, on: special.map((v) => v.id), say: special.length ? `Pod navodnike idu: ${special.map((v) => code(quoted(v.text))).join(", ")}. Ostale vrednosti se ne menjaju.` : `Ista provera se uradi za svaku vrednost, i ovog puta nijednoj ne trebaju navodnici.` });
      f.push({ cells: true, split: 1, say: kinds.length ? `Različitih tipova sa istim postupkom ima ${code(kinds.length)}: ${kinds.map(code).join(", ")}. Ispiši, proveri, po potrebi dodaj navodnike. Ni u jednom koraku nije važno koji je tip.` : `Ovde su samo zalihe. Čim se u redu pojave tekst ili broj, njima treba drugi postupak, za sve isti.` });
      f.push({ cells: true, split: 2, say: own.length ? `${code("Stock")} je izuzetak: nema svoj ispis, i u tabelu ide samo slobodna količina.` : `Izuzetak bi bio ${code("Stock")}, koji nema svoj ispis. Ovde ga nema.` });
      f.push({ cells: true, split: 2, out: [line(values), `kolona: ${n}`, "found"], answer: line(values), say: `Ispravan red. Pitanje je gde da stoji ${kinds.length ? "taj zajednički" : "zajednički"} postupak, a da važi i za tipove kojih još nema.` });
      return f;
    },
    draw(f, { values }) {
      const m = [label("l", 16, 26, "vrednosti i njihovi tipovi"), ...valueRow(values, (v) => (f.on?.includes(v.id) || (f.split === 1 && v.type !== "Stock") || (f.split === 2 && !f.out && v.type === "Stock") ? "active" : "idle"))];
      if (f.naive) m.push(label("ln", 16, 126, "samo spojeno zarezom"), ...box("naive", { x: 16, y: 136, w: 728, h: 58 }, f.naive[0], { size: 12, lines: [f.naive[1]], state: f.naive[2] }));
      if (f.split >= 1) m.push(...box("s1", { x: 16, y: 124, w: 420, h: 62 }, "ispiši, proveri zarez, dodaj navodnike", { size: 14, lines: ["isto za svaki tip"], state: f.split === 1 ? "active" : "seen" }));
      if (f.split >= 2) m.push(...box("s2", { x: 460, y: 124, w: 284, h: 62 }, "na stanju - rezervisano", { size: 14, lines: ["samo Stock"], state: f.out ? "seen" : "active" }));
      if (f.cells) m.push(label("lc", 16, 220, "polja u redu"), ...csvRow(values.map((v) => quoted(v.text)), 230, (i) => (f.out ? "found" : f.on?.includes(values[i].id) ? "active" : "seen")));
      return [...m, ...out(f.out)];
    },
  };

  // ---------- tabla za rešenja ----------
  /** Vrednosti gore, impl blokovi u sredini, polja dole. `impls` su [ime, tipovi koje pokriva ili "*", red ispod]. */
  const board = (impls, title) => (f, { values }) => {
    const m = [label("l", 16, 26, "vrednosti i njihovi tipovi"), label("l2", 744, 26, title, { anchor: "end" })];
    m.push(...valueRow(values, (_, i) => (i === f.on ? (f.miss ? "compare" : "active") : i < f.on || f.end ? "seen" : "idle")));
    const gap = 10, all = impls.reduce((s, x) => s + x.w, 0), unit = (728 - gap * (impls.length - 1)) / all;
    let x = 16;
    const at = impls.map((im) => { const b = { x, y: 142, w: im.w * unit, h: 54 }; x += b.w + gap; return b; });
    impls.forEach((im, k) => m.push(...box(`m${k}`, at[k], im.name, { size: 12, lines: [im.sub], state: f.via === k ? (f.wrong ? "compare" : "active") : f.blame === k ? "compare" : f.intro === k ? "active" : "idle" })));
    if (f.on != null && f.via != null) {
      const cx = valX(f.on) + 56, b = at[f.via], to = Math.min(Math.max(cx, b.x + 16), b.x + b.w - 16);
      m.push(mark.link("in", cx, 95, to, 139, { arrow: true, state: "active" }));
      if (f.cells) m.push(mark.link("off", to, 199, cx, 227, { arrow: true, state: f.wrong ? "compare" : "active" }));
    }
    if (f.cells) m.push(...csvRow(f.cells, 230, (i) => (f.bad?.includes(i) ? "compare" : f.end ? "found" : i === f.on ? (f.wrong ? "compare" : "active") : "seen")));
    if (f.miss) m.push(mark.text("miss", valX(f.on) + 56, 122, "nema ga", { anchor: "middle", size: 14, cls: "strong" }));
    return [...m, ...out(f.out)];
  };
  /** Zajednički tok: prevodilac nađe impl za svaki tip, pa program pravi polja. */
  const walk = ({ values }, { pick, write, intro, miss, step, end }) => {
    const f = [intro], gone = values.findIndex((v) => pick(v) < 0);
    if (gone >= 0) {
      values.slice(0, gone).forEach((v, i) => f.push({ on: i, via: pick(v), hl: step(v).hl, say: `Prevodilac za ${code(v.raw)}, tip ${code(v.type)}, traži ko piše polje. ${step(v).found}` }));
      const v = values[gone], e = miss(v);
      f.push({ on: gone, miss: true, hl: e.hl, say: e.first });
      f.push({ on: gone, miss: true, out: ["E0277", e.message, "compare"], answer: "E0277", hl: e.hl, say: e.last });
      return f;
    }
    const cells = [], bad = [];
    values.forEach((v, i) => {
      const t = write(v), wrong = t !== quoted(v.text);
      cells.push(t); if (wrong) bad.push(i);
      f.push({ on: i, via: pick(v), cells: [...cells], bad: [...bad], wrong, hl: step(v).hl, say: step(v, t, wrong).say });
    });
    const got = cells.join(","), n = values.length, cols = columns(got), e = end(bad.length > 0, cols, n);
    f.push({ end: true, cells: [...cells], bad, blame: e.blame, out: [got, bad.length ? (cols !== n ? `kolona: ${cols}, a treba ${n}` : "znak nije pod navodnicima") : `kolona: ${n}`, bad.length ? "compare" : "found"], answer: got, hl: e.hl, say: e.say });
    return f;
  };
  const why = (v, t) => (t === v.text ? "nema zareza, pa ostaje kako jeste" : "sadrži znak koji nešto znači, pa ide pod navodnike");

  // ---------- 1. tip po tip ----------
  const PER = [{ name: "u32", w: 1, sub: "to_string" }, { name: "f64", w: 1, sub: "to_string" }, { name: "&str", w: 1, sub: "quoted" }, { name: "char", w: 1, sub: "String::from" }, { name: "Stock", w: 1, sub: "razlika" }];
  const PER_HL = { u32: "impl Field for u32 {", f64: "impl Field for f64 {", "&str": "quoted(self)", char: "String::from(*self)", Stock: "impl Field for Stock {" };
  const perType = {
    id: "tip", tab: "1. Tip po tip", name: "impl za svaki tip", file: "per_type", title: "Pet blokova, i u jednom drugačije telo", height: H,
    lead: "Trait <code>Field</code> i po jedan <code>impl</code> za svaki tip koji se do sada pojavio. Svaki novi nastaje kopiranjem najsličnijeg.",
    pro: "Svaki tip može da ima drugačije pravilo, i vidi se tačno ko je podržan", con: "Isto pravilo u više kopija; za tip koji niko nije dodao program se ne prevodi",
    article: [
      ["Kako nastane greška", `
        <p>Brojevima navodnici ne trebaju, pa je njihov <code>impl</code> samo <code>to_string()</code>. Kad je stigao <code>char</code>, kopiran je red od broja: jedan znak, šta tu može da se desi. Može da bude zarez. Prevodilac ne zna da bi tela trebalo da se slažu, pa nema šta da prijavi.</p>
        <p>Greška se pojavi tek kad se u koloni „oznaka“ nađe baš taj znak. U tabeli se tada sve iza njega pomeri za jedno mesto.</p>`],
      ["Zaboravljen tip", `
        <p>Za <code>bool</code> niko nije napisao <code>impl</code>, i to je bar glasno: E0277, uz spisak tipova koji ga imaju. Ali ko je korisnik biblioteke, a ne njen autor, ne može sam da ga doda. Ni <code>Field</code> ni <code>bool</code> nisu njegovi, a pravilo siročeta traži da jedno od to dvoje bude.</p>`],
      ["Makro uklanja kucanje, a ne spisak", `
        <p>Uobičajen lek je makro, <code>impl_field!(u32, f64, i64, bool)</code>. Telo je tada zaista jedno, i razlika kod <code>char</code> ne bi nastala. Ali spisak tipova i dalje održava čovek, i tuđi tipovi u njega ne mogu da uđu.</p>`],
      ["Kada je ovo pravi izbor", `
        <p>Kad se tela stvarno razlikuju. Da datum treba pisati drugačije nego što se ispisuje, a <code>bool</code> kao „da“ i „ne“, opšti <code>impl</code> bi smetao. Tada je spisak tipova prednost: ništa ne dobija polje dok neko ne odluči kako ono izgleda.</p>`],
    ],
    frames: (input) => walk(input, {
      pick: (v) => PER.findIndex((p) => p.name === v.type), write: (v) => (v.type === "char" ? v.text : quoted(v.text)),
      intro: { intro: 2, hl: ["pub trait Field {", "impl Field for &str {"], say: `Tipova sa svojim ${code("impl")} blokom ima ${code(5)}. Prvi je bio tekst, sa pravilom o navodnicima; ostali su dodavani kad je koji zatrebao.` },
      step: (v, t, wrong) => ({ hl: [PER_HL[v.type]], found: `Postoji poseban ${code(`impl Field for ${v.type}`)}.`, say: v.type === "Stock" ? `${code(v.raw)}: slobodno je ${code(t)}. Ovaj tip zaista ima svoje pravilo.` : wrong ? `${code(v.raw)} je ${code("char")}, a njegov ${code("impl")} je prepisan od brojeva. <b>Navodnika nema</b>, pa znak ide u tabelu go.` : v.type === "&str" ? `Tekst ${code(v.raw)}: ${why(v, t)}.` : `${code(v.raw)} je ${code(v.type)}, i njegov ${code("impl")} ga samo ispiše.` }),
      miss: (v) => ({ hl: ["pub fn row(values: &[&dyn Field]) -> String {"], first: `${code(v.raw)} je ${code(v.type)}. Za taj tip blok ne postoji, iako bi telo bilo isto kao kod ostalih.`, message: `the trait bound \`${v.type}: Field\` is not satisfied`, last: `Program se ne prevodi. Autor biblioteke mora da doda šesti ${code("impl")}, a korisnik biblioteke to sam ne može.` }),
      end: (bad, cols, n) => bad ? { blame: 3, hl: ["String::from(*self)"], say: cols !== n ? `Vrednosti je ${code(n)}, a kolona ${code(cols)}. Sve iza znaka je pomereno, a jedini trag je razlika između dva tela koja bi trebalo da budu ista.` : `Znak je ostao bez navodnika, pa program koji čita tabelu ne dobija isti sadržaj.` } : { hl: ['fields.join(",")'], say: `Red je ispravan. Iza njega stoji ${code(5)} blokova, i da su četiri saglasna, mora da pazi čovek.` },
    }),
    draw: board(PER, "impl Field for ..."),
  };

  // ---------- 2. opšti impl ----------
  const BLANKET = [{ name: "impl<T: Display> Field for T", w: 2, sub: "svaki tip koji se ispisuje" }, { name: "impl Field for Stock", w: 1, sub: "nema Display" }];
  const blanket = {
    id: "opsti", tab: "2. Opšti impl", name: "Opšti impl", file: "blanket", title: "Jedan blok za svaki tip koji ispunjava uslov", height: H, best: true,
    lead: "<code>impl&lt;T: Display&gt; Field for T</code> se čita: <b>svaki</b> tip koji ume da se ispiše ima i <code>Field</code>. Spiska više nema, postoji uslov.",
    pro: "Pravilo na jednom mestu, i za tipove koji još nisu napisani; Stock i dalje može da ima svoje", con: "Tip koji ima Display ne može da dobije izuzetak, ni u biblioteci ni kod korisnika",
    article: [
      ["Ideja", `
        <p>Obično iza <code>for</code> stoji ime tipa. Ovde stoji parametar <code>T</code>, a uz njega uslov. Prevodilac za svaki tip pita: ima li <code>Display</code>? Ako ima, <code>Field</code> je tu, bez ijednog dodatnog reda. To je <i>blanket implementation</i>, opšta implementacija.</p>
        <p>Važi i za ono što biblioteka ne poznaje. Test <code>covers_types_nobody_listed</code> zove <code>field()</code> na <code>bool</code>, na <code>Ipv4Addr</code> iz standardne biblioteke i na tipu napisanom u samom testu.</p>`],
      ["Zašto Stock sme svoj impl", `
        <p>Dva <code>impl</code> bloka istog trait-a ne smeju da važe za isti tip. <code>Stock</code> nema <code>Display</code>, a pošto je iz istog paketa, prevodilac zna da ga niko drugi ne može dodati. Zato se blokovi ne preklapaju. Čim bi neko tu napisao <code>impl Display for Stock</code>, prevođenje bi stalo sa E0119.</p>`],
      ["Najveća cena: nema izuzetaka", `
        <p><code>impl Field for bool</code>, da bi pisalo „da“ i „ne“, ne prolazi: E0119, <i>conflicting implementations of trait <code>Field</code> for type <code>bool</code></i>. Stabilan Rust nema način da kaže „opšte pravilo, osim za ovaj tip“.</p>
        <p>Izlaz je omotač bez <code>Display</code>-a: <code>struct YesNo(bool)</code> sa svojim <code>impl Field</code>. Test <code>wrapper_as_the_way_out</code> ga koristi, a slika je u tabu „Dublje“.</p>`],
      ["Ni Option ne može", `
        <p><code>Option</code> danas nema <code>Display</code>, pa bi <code>impl&lt;T: Field&gt; Field for Option&lt;T&gt;</code> trebalo da prođe. Ne prolazi, opet E0119, uz objašnjenje: <i>upstream crates may add a new impl of trait <code>Display</code> for type <code>Option&lt;_&gt;</code> in future versions</i>. Prevodilac ne dozvoljava kod koji bi nova verzija tuđeg paketa pokvarila.</p>`],
      ["Kad je biblioteka već objavljena", `
        <p>Opšti <code>impl</code> dodat naknadno lomi tuđ kod. Ko je za svoj tip <code>Price</code> napisao i <code>Display</code> i <code>Field</code>, dobije E0119, a ništa nije menjao. Dva doktesta u <code>lib.rs</code> su isti tip uz jedan i uz drugi trait. Zato odluka treba da padne pre prve verzije.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>T</code> bez dodatka znači i <code>T: Sized</code>. Zato <code>"lan".field()</code> radi preko <code>&amp;str</code>, a <code>dyn Display</code> direktno ne. Ako treba i on, piše se <code>T: Display + ?Sized</code>, kako to radi <code>ToString</code>.</li>
        <li>Svaki <code>T</code> u programu dobija svoju kopiju tela. Ako je telo dugačko, zajednički deo izdvoj u običnu funkciju koja prima <code>&amp;str</code>.</li></ul>`],
    ],
    frames: (input) => walk(input, {
      pick: (v) => (v.type === "Stock" ? 1 : 0), write: (v) => quoted(v.text),
      intro: { intro: 0, hl: ["impl<T: Display> Field for T {"], say: `Umesto imena tipa stoji ${code("T")}, a uz njega jedini uslov: ${code("Display")}. Ovo nije spisak, pa u njemu ništa ne može da se zaboravi.` },
      step: (v, t) => v.type === "Stock" ? { hl: ["impl Field for Stock {"], say: `${code("Stock")} nema ${code("Display")}, pa ga opšti blok ne pokriva i sme da ima svoj. Slobodno je ${code(t)}.` } : { hl: ["let text = self.to_string();", "if text.contains([',', '\"', '\\n']) {"], say: `${code(v.type)} ima ${code("Display")}, dakle i ${code("Field")}. ${code(v.text)} ${why(v, t)}.` },
      end: () => ({ hl: ['fields.join(",")'], say: `Red je ispravan. Da sutra stigne tip koji danas ne postoji, dovoljno je da ume da se ispiše, i ovde se ne menja ništa.` }),
    }),
    draw: board(BLANKET, "dva impl bloka"),
  };

  // ---------- 3. funkcija ----------
  const FN = [{ name: "fn field(value: &dyn Display) -> String", w: 1, sub: "jedna funkcija, bez trait-a" }];
  const fn = {
    id: "funkcija", tab: "3. Obična funkcija", name: "Funkcija sa Display", file: "function", title: "Uslov u potpisu, bez novog trait-a", height: H,
    lead: "Ako je postupak za sve isti, možda trait i ne treba. Funkcija traži <code>Display</code> i radi isto što i telo opšteg <code>impl</code>-a.",
    pro: "Najmanje koda; nema šta da se sudari i ništa se ne uvozi", con: "Prima samo ono što ima Display; tip sa svojim pravilom nema gde da ga upiše",
    article: [
      ["Kada je ovo bolje", `
        <p>Trait postoji da bi različiti tipovi mogli da se ponašaju <i>različito</i>. Ako se svi ponašaju isto, dovoljna je funkcija. Zato pre opšteg <code>impl</code>-a treba pitati: hoće li ijedan tip ikad imati svoje telo? Ako neće, ovo je kraće i ima manje pravila.</p>`],
      ["Gde staje", `
        <p><code>Stock</code> nema <code>Display</code>, pa ne može u red. Može da se natera: <code>impl Display for Stock</code> koji ispiše samo slobodnu količinu. Tada će isti taj broj, bez objašnjenja, pisati i u svakoj poruci i dnevniku gde se <code>Stock</code> pojavi. Ispis za čoveka i polje u tabeli su dve odluke, a ovde imaju jedno mesto.</p>`],
      ["Šta je sa parametrom T", `
        <p><code>fn field&lt;T: Display&gt;(value: &amp;T)</code> i <code>fn field(value: &amp;dyn Display)</code> primaju iste vrednosti. Ovde je drugi oblik jer <code>row</code> ionako drži mešane tipove iza <code>&amp;dyn</code>. Razlika između ta dva je na stranici <a href="../dispatch/index.html">o izboru između enum, dyn i generics</a>.</p>`],
    ],
    frames: (input) => walk(input, {
      pick: (v) => (v.type === "Stock" ? -1 : 0), write: (v) => quoted(v.text),
      intro: { intro: 0, hl: ["pub fn field(value: &dyn Display) -> String {"], say: `Nema trait-a ${code("Field")}. Uslov ${code("Display")} stoji u potpisu, i to je ceo dogovor.` },
      step: (v, t) => ({ hl: ["let text = value.to_string();", "if text.contains([',', '\"', '\\n']) {"], found: `Funkcija ga prima, jer ima ${code("Display")}.`, say: `${code(v.type)} ima ${code("Display")}. ${code(v.text)} ${t === undefined ? "" : why(v, t)}.` }),
      miss: (v) => ({ hl: ["pub fn row(values: &[&dyn Display]) -> String {"], first: `${code(v.raw)} je ${code("Stock")}, a on nema ${code("Display")}. Funkcija nema mesto na kome bi se za njega napisalo drugačije pravilo.`, message: "`Stock` doesn't implement `std::fmt::Display`", last: `Program se ne prevodi. Poruka navodi na to da se napiše ${code("Display")}, ali tada bi slobodna količina bila i ispis za čoveka, svuda u programu.` }),
      end: () => ({ hl: ['fields.join(",")'], say: `Isti rezultat kao sa opštim ${code("impl")}-om, uz najmanje koda. Dok nijedan tip nema svoje pravilo, ovo je dovoljno.` }),
    }),
    draw: board(FN, "jedna funkcija"),
  };

  const compare = {
    verdictTitle: "Izabrano: opšti impl",
    verdict: () => `<p>Zadatak traži dve stvari odjednom: isto pravilo za sve što se ispisuje i posebno pravilo za <code>Stock</code>. Opšti <code>impl</code> je jedini oblik u kome su obe na svom mestu. Tip po tip ponavlja prvo, a funkcija nema gde da primi drugo.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad nekom tipu <i>koji ima</i> <code>Display</code> treba drugačije polje. E0119, i pomaže samo omotač. Ako očekuješ više takvih izuzetaka, piši tip po tip, sa zajedničkom funkcijom za telo.</li>
      <li><b>I gde još:</b> kad izuzetaka nema uopšte. Bez <code>Stock</code>-a je obična funkcija kraća i bolja.</li>
      <li><b>U objavljenoj biblioteci</b> naknadno dodat opšti <code>impl</code> lomi korisnike koji su svoj već napisali.</li>
      <li><b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>tip po tip</th><th>opšti impl</th><th>funkcija</th></tr></thead><tbody>
        <tr><td>vrednost tipa <code>bool</code></td><td>nov <code>impl</code></td><td>ništa</td><td>ništa</td></tr>
        <tr><td>IP adresa iz standardne biblioteke</td><td>nov <code>impl</code></td><td>ništa</td><td>ništa</td></tr>
        <tr><td>navodnici i za tačku-zarez</td><td>izmena u <code>quoted</code>, i provera ko je ne zove</td><td>jedan red</td><td>jedan red</td></tr>
        <tr><td><code>bool</code> kao „da“ i „ne“</td><td>telo tog <code>impl</code>-a</td><td>omotač <code>YesNo</code></td><td>omotač sa svojim <code>Display</code></td></tr>
        <tr><td>prazno polje za <code>None</code></td><td><code>impl</code> za <code>Option&lt;T&gt;</code></td><td>E0119, omotač</td><td>nema <code>Display</code>, omotač</td></tr>
        <tr><td>korisnik ima svoj tip bez <code>Display</code></td><td>piše <code>impl</code></td><td>piše <code>impl</code></td><td>mora da izmisli <code>Display</code></td></tr></tbody></table>
        <p>Četvrti i peti red su cena izabranog rešenja: to su zahtevi koje tip po tip ispuni bez zaobilaženja.</p>`],
      ["Iz standardne biblioteke", `
        <ul><li><b><a href="https://doc.rust-lang.org/std/string/trait.ToString.html" target="_blank" rel="noopener"><code>ToString</code></a></b>: <code>impl&lt;T: Display + ?Sized&gt; ToString for T</code>. Zato se piše <code>Display</code>, a <code>to_string()</code> stigne sam. Pokušaj da se uz <code>Display</code> napiše i <code>ToString</code> je E0119, i to proverava doktest.</li>
        <li><b><a href="https://doc.rust-lang.org/std/convert/trait.Into.html" target="_blank" rel="noopener"><code>Into</code></a></b>: ko napiše <code>From</code>, dobije i <code>into()</code>.</li>
        <li><b><a href="https://doc.rust-lang.org/std/iter/trait.IntoIterator.html" target="_blank" rel="noopener"><code>IntoIterator</code></a></b>: svaki <code>Iterator</code> ga ima, i vraća samog sebe. Zato <code>for</code> prima i iterator i <code>Vec</code>.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Specijalizacija.</b> Opšte pravilo sa dozvoljenim izuzecima postoji samo kao nestabilna mogućnost u razvojnoj verziji Rusta, pa ovde nije razmatrana.</li>
        <li><b>Makro koji pravi <code>impl</code> za spisak tipova.</b> Varijanta prvog rešenja: uklanja kopije, ali ne i spisak.</li>
        <li><b>Podrazumevano telo metode u trait-u.</b> <code>impl Field for u32 {}</code> bi bio prazan, ali bi i dalje morao da postoji za svaki tip.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const roles = {
    label: "Uslov umesto spiska", height: 250,
    frames: () => [
      { on: 0, say: "Tipovi koji imaju <code>Display</code>. Neke je napisala standardna biblioteka, neke ti, neke tuđi paket." },
      { on: 1, say: "Opšti <code>impl</code> stoji između dva trait-a. Čita se: ko ima levi, ima i desni." },
      { on: 2, say: "Nov tip dobije <code>Display</code>. Isti red ga odmah pokriva, bez izmene u biblioteci." },
      { on: 3, say: "<code>Stock</code> ide mimo: nema <code>Display</code>, pa sme da ima svoj blok. Dva puta do <code>Field</code>, ali nijedan tip nema oba." },
    ],
    draw(f) {
      const L = ["u32, f64, bool, char", "&str, String", "Ipv4Addr"], G = { x: 290, y: 60, w: 200, h: 62 }, F = { x: 574, y: 96, w: 170, h: 62 };
      const m = [label("l", 16, 26, "imaju Display")];
      L.forEach((t, i) => m.push(mark.cell(`t${i}`, 16, 38 + i * 38, 190, 32, t, { size: 13, state: f.on === 0 ? "active" : "seen" })));
      if (f.on >= 2) m.push(mark.cell("new", 16, 152, 190, 32, "tip iz sutrašnjeg koda", { size: 13, state: f.on === 2 ? "found" : "seen" }));
      if (f.on >= 1) m.push(...box("g", G, "impl<T: Display>", { lines: ["Field for T"], state: f.on === 3 ? "seen" : "active" }), ...box("f", F, "Field", { size: 16, lines: ["fn field(&self)"], state: "found" }), mark.link("a", 209, 91, 287, 91, { arrow: true, state: f.on === 3 ? "idle" : "active" }), mark.link("b", 493, 96, 571, 116, { arrow: true, state: f.on === 3 ? "idle" : "active" }));
      if (f.on === 3) m.push(...box("s", { x: 290, y: 178, w: 200, h: 58 }, "impl Field for Stock", { size: 13, lines: ["nema Display"], state: "active" }), mark.link("c", 493, 196, 571, 148, { arrow: true, state: "active" }));
      return m;
    },
  };
  const TRY = [
    ["impl Field for Stock", "sme", "naš tip, i nema Display", "Naš trait, naš tip, a opšti blok ga ne pokriva. Jedini izuzetak koji prolazi."],
    ["impl Field for bool", "E0119", "opšti blok ga već pokriva", "<code>bool</code> ima <code>Display</code>, pa <code>Field</code> već postoji. Za isti tip ne smeju da važe dva bloka."],
    ["impl<T: Field> Field for Option<T>", "E0119", "mogao bi da dobije Display", "Danas se ne preklapaju. Ali <code>Option</code> nije naš tip, i nova verzija biblioteke sme da mu doda <code>Display</code>. Zato se brani već sada."],
    ["impl<T: Debug> Field for T", "E0119", "mnogi imaju i Display i Debug", "Dva opšta bloka istog trait-a. <code>u32</code> ispunjava oba uslova, i ne bi se znalo koje telo važi."],
    ["impl Display for Vec<u32>", "E0117", "ni trait ni tip nisu naši", "<b>Pravilo siročeta</b>: bar jedno od to dvoje mora da bude iz tvog paketa. Inače bi dva paketa mogla da napišu isto, i ne bi mogla zajedno u program."],
    ["impl<T: Field> Display for T", "E0210", "tuđ trait za sve tipove", "Isto pravilo, za opšti blok. Svom trait-u smeš da daš opšti <code>impl</code>, a tuđem ne, jer <code>T</code> obuhvata i tuđe tipove."],
  ];
  const attempts = {
    label: "Šta uz opšti impl još sme da se napiše", height: 296,
    frames: () => TRY.map(([, , , say], on) => ({ on, say })),
    draw(f) {
      const m = [label("h0", 16, 24, "pokušaj"), label("h1", 356, 24, "ishod"), label("h2", 468, 24, "zašto")];
      TRY.forEach(([t, r, w], i) => {
        const y = 34 + i * 43, now = i === f.on;
        m.push(mark.cell(`t${i}`, 16, y, 324, 34, t, { size: 14, state: now ? "active" : i < f.on ? "seen" : "idle" }));
        if (i <= f.on) m.push(mark.cell(`r${i}`, 356, y, 96, 34, r, { size: 14, state: now ? (r === "sme" ? "found" : "compare") : "seen" }), mark.text(`w${i}`, 468, y + 22, w, { size: 14, cls: now ? "strong" : "" }));
      });
      return m;
    },
  };
  const wrap = {
    label: "Izuzetak kroz omotač", height: 190,
    frames: () => [
      { on: 0, say: "<code>true</code> ide opštim putem, i u tabeli piše <code>true</code>." },
      { on: 1, say: "Kupac traži „da“ i „ne“. Drugi blok za <code>bool</code> ne prolazi." },
      { on: 2, say: "<code>YesNo(true)</code> je drugi tip. Namerno nema <code>Display</code>, pa opšti blok za njega ne važi, a svoj sme da ima." },
      { on: 3, say: "Izuzetak se sada vidi na mestu poziva: <code>row(&amp;[&amp;YesNo(paid)])</code>. Obično <code>paid</code> i dalje daje <code>true</code>." },
    ],
    draw(f) {
      const V = { x: 16, y: 60, w: 180, h: 62 }, I = { x: 270, y: 60, w: 250, h: 62 }, O = { x: 594, y: 60, w: 150, h: 62 }, mine = f.on >= 2, st = f.on === 1 ? "compare" : "active";
      return [label("l", 16, 34, mine ? "naš omotač" : "vrednost"), ...box("v", V, mine ? "YesNo(true)" : "true", { size: 16, lines: [mine ? "bez Display" : "bool"], state: "active" }),
        ...box("i", I, f.on === 0 ? "impl<T: Display> Field" : `impl Field for ${mine ? "YesNo" : "bool"}`, { lines: [f.on === 0 ? "opšti blok" : mine ? "svoj blok" : "conflicting implementations"], state: st }), mark.link("a", 199, 91, 267, 91, { arrow: true, state: st }),
        ...box("o", O, f.on === 0 ? "true" : f.on === 1 ? "E0119" : f.on === 2 ? "?" : "da", { size: 17, lines: ["polje"], state: f.on === 1 ? "compare" : f.on === 2 ? "idle" : "found" }), mark.link("b", 523, 91, 591, 91, { arrow: true, state: f.on === 2 ? "idle" : st }),
        mark.text("n", 380, 164, f.on < 2 ? "tip je bool" : "tip je YesNo, a bool ostaje netaknut", { anchor: "middle", size: 14 })];
    },
  };

  LC.start({
    title: "Blanket implementation", group: "Traits and dispatch", home: "rust_patterns/index.html", strict: true,
    summary: "Jedan impl za svaki tip koji ispunjava uslov, umesto kopije za svaki tip; i šta se posle toga više ne može napisati.",
    input: {
      fields: [{ id: "values", label: "vrednosti, odvojene sa |", size: 50 }],
      presets: [
        { label: "Zarez kao znak, i zalihe", values: { values: "Vuna, plava | 3 | , | 7/2" } },
        { label: "Tip koji niko nije dodao", values: { values: "Lan | 1250.5 | true" } },
        { label: "Samo tekst i brojevi", values: { values: "Vuna, bela | 12 | 990.5 | Niš" } },
        { label: "Navodnik u tekstu", values: { values: "cev 5\" | 4 | 80/75" } },
        { label: "Šest tipova", values: { values: "Svila | 8 | 2100 | 1.25 | A | false" } },
      ],
      parse({ values }) {
        const all = values.split("|").map((t) => t.trim()).filter(Boolean);
        if (!all.length || all.length > 6) throw new Error("Za prikaz: od 1 do 6 vrednosti, odvojenih uspravnom crtom.");
        for (const t of all) {
          if ([...t].length > 11) throw new Error(`„${t}“ je predugačko za prikaz; najviše 11 znakova.`);
          if (t.split('"').length > 3) throw new Error(`„${t}“: najviše dva navodnika po vrednosti.`);
        }
        return { values: all.map(typed) };
      },
      random(rnd) {
        const some = ["Vuna, plava", "Lan", "3", "0", "1250.5", ",", "A", '"', "7/2", "2/7", "true", "false", 'cev 5"', "a,b"];
        return { values: Array.from({ length: 1 + Math.floor(rnd() * 6) }, (_, i) => typed(some[Math.floor(rnd() * some.length)], i)) };
      },
      // Tip po tip ne poznaje bool i ne štiti char; funkcija ne prima Stock; ostali moraju da budu tačni.
      valid({ values }, answer, scene) {
        const has = (t) => values.some((v) => v.type === t);
        if ((scene.id === "tip" && has("bool")) || (scene.id === "funkcija" && has("Stock"))) return answer === "E0277";
        let want = "";
        values.forEach((v, i) => {
          let t = v.type === "Stock" ? `${Math.max(0, v.raw.split("/")[0] - v.raw.split("/")[1])}` : v.type === "u32" || v.type === "f64" ? `${+v.raw}` : v.raw;
          if ((t.includes(",") || t.includes('"')) && !(scene.id === "tip" && v.type === "char")) t = '"' + t.split('"').join('""') + '"';
          want += (i ? "," : "") + t;
        });
        return answer === want;
      },
    },
    scenes: [task, perType, blanket, fn],
    compare,
    deep: {
      title: "Blanket implementation, dublje",
      figures: { "Struktura": roles, "Rešenje": attempts, "Izuzetak od opšteg pravila": wrap },
      article: [
        ["Problem", `
          <p>Ponašanje zavisi samo od toga šta tip <i>ume</i>, a ne od toga koji je. Kad se ipak piše tip po tip, isto telo postoji u onoliko kopija koliko je neko nabrojao tipova. Kopije se vremenom raziđu, a tip koji nije na spisku ostane bez podrške.</p>`],
        ["Rešenje", `
          <p>Napiši <code>impl</code> za parametar sa uslovom. Time si zauzeo <b>sve</b> tipove koji uslov ispunjavaju, sadašnje i buduće, i to je istovremeno i korist i cena. Slika redom pokušava šest novih blokova i pokazuje koji još prolaze.</p>`],
        ["Analogija", `
          <p>Pravilnik može da nabroji: „Ana, Boris i Mira smeju u arhivu“. A može i da kaže: „sme svako ko ima legitimaciju“. Drugi oblik važi i za nekoga ko se zaposli sutra. Ali ako jednom od njih treba zabraniti ulaz, u pravilu nema mesta za ime: mora da dobije drugačiju legitimaciju.</p>`],
        ["Struktura", `
          <ul><li><b>Uslov</b>, <code>Display</code>: šta tip mora da ume. Što je uži, to je više mesta za druge blokove.</li>
          <li><b>Trait</b>, <code>Field</code>: mora da bude iz tvog paketa.</li>
          <li><b>Opšti blok</b>: jedno telo, napisano samo pomoću onoga što uslov daje.</li>
          <li><b>Posebni blokovi</b>: za sopstvene tipove koji uslov ne ispunjavaju.</li></ul>`],
        ["Izuzetak od opšteg pravila", `
          <p>Pošto <code>bool</code> ne može da dobije drugi blok, dobije ga nov tip. To je isti potez kao na stranici <a href="../newtype/index.html">Newtype</a>, samo iz drugog razloga: omotač tu ne čuva od zamene, nego izlazi iz domašaja uslova. Zato namerno nema <code>Display</code>.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Tvoj trait se u celini može izraziti preko drugog trait-a: <code>Field</code> preko <code>Display</code>, <code>Into</code> preko <code>From</code>.</li>
          <li>Extension trait nad svim iteratorima ili svim čitačima: <code>impl&lt;I: Iterator&gt; MyExt for I</code>.</li>
          <li>Trait kao kraće ime za više uslova: <code>trait Key: Eq + Hash + Clone {}</code> i opšti prazan blok za sve koji ih imaju.</li>
          <li>Prosleđivanje kroz pokazivač: <code>impl&lt;T: Field + ?Sized&gt; Field for &amp;T</code>. Uz opšti blok iz ovog primera to ne prolazi, opet zbog E0119.</li></ul>
          <p>Ne treba kad se za više tipova unapred zna da će imati svoje telo, ni kad je dovoljna funkcija.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Nađi trait čiji <code>impl</code> blokovi imaju isto telo. Pogledaj koje metode to telo zove na <code>self</code>.</li>
          <li>Trait koji te metode daje je uslov. Ako takvog nema, opšti blok nije moguć.</li>
          <li>Ispiši tipove koji treba da se ponašaju drugačije. Ako ijedan od njih ispunjava uslov, stani i razmisli o omotaču ili o drugom uslovu.</li>
          <li>Zameni blokove jednim. Ako je neki od njih radio drugačije, sada će to pokazati test, a ne kupac.</li>
          <li>Ako je trait javan, uradi to pre prve objavljene verzije.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> pravilo o navodnicima postoji jednom, pa se ne može raziću kod <code>char</code>.</li>
          <li><b>Za:</b> tuđi tipovi, kao <code>Ipv4Addr</code>, rade bez omotača.</li>
          <li><b>Protiv:</b> <code>bool</code>, <code>Option</code> i svaki drugi tuđ tip više ne mogu da dobiju svoje telo.</li>
          <li><b>Protiv:</b> metoda <code>field</code> se pojavi na svakom tipu koji se ispisuje, čim se trait uveze. Zato joj daj ime koje ne liči na uobičajene.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../extension_trait/index.html"><b>Extension trait for foreign types</b></a>: metoda za jedan tuđ tip; opšti blok je ista ideja za sve odjednom.</li>
          <li><a href="../sealed_trait/index.html"><b>Sealed trait instead of open trait</b></a>: suprotna želja, da spisak tipova bude zatvoren. Opšti blok na samom pečatu bi ga otvorio.</li>
          <li><a href="../newtype/index.html"><b>Newtype</b></a>: izlaz iz pravila siročeta i iz domašaja opšteg bloka.</li>
          <li><a href="../associated_types/index.html"><b>Associated types vs generic parameters</b></a>: još jedno mesto gde E0119 određuje oblik trait-a.</li>
          <li><a href="../total_order/index.html"><b>Total order for floats</b></a>: omotač jer <code>impl Ord for f64</code> brani pravilo siročeta.</li><li><a href="../io_traits/index.html"><b>Read and Write instead of File</b></a>: std daje <code>Read</code> i <code>Write</code> i za pogled na tip koji ih ima.</li><li><a href="../dyn_compatible/index.html"><b>Dyn-compatible trait</b></a>: opšti <code>impl</code> sa <code>?Sized</code>, koji važi i za <code>dyn</code>.</li><li><a href="../macro_repetition/index.html"><b>macro_rules! only for repetition</b></a>: kad zajedničkog trait-a nema, isti <code>impl</code> za spisak tipova ispiše makro.</li><li><a href="../into_iterator/index.html"><b>IntoIterator for your own type</b></a>: isti trait, napisan ručno za svoju zbirku.</li><li><a href="../manual_clone/index.html"><b>Manual Clone instead of derive</b></a>: suvišan uslov uz <code>T</code>, koji doda <code>derive</code>, i kako se uklanja.</li><li><a href="../bounds_on_impl/index.html"><b>Bounds on impl, not on struct</b></a>: uslov na <code>impl</code> bloku umesto na strukturi, da ga nose samo metode koje ga koriste</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/book/ch10-02-traits.html" target="_blank" rel="noopener">Traits</a> u knjizi (odeljak o uslovnoj implementaciji), <a href="https://doc.rust-lang.org/reference/items/implementations.html#orphan-rules" target="_blank" rel="noopener">Orphan rules</a>, i greške <a href="https://doc.rust-lang.org/error_codes/E0119.html" target="_blank" rel="noopener">E0119</a>, <a href="https://doc.rust-lang.org/error_codes/E0117.html" target="_blank" rel="noopener">E0117</a> i <a href="https://doc.rust-lang.org/error_codes/E0210.html" target="_blank" rel="noopener">E0210</a>.</p>`],
      ],
    },
  });
})();
