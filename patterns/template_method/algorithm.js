// Template Method (GoF): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  // Koraci kao u src/template.rs; `code` su isti ti koraci kao zatvorenja iz src/steps.rs.
  const F = {
    csv: { type: "Csv", konst: "CSV", header: "naziv;iznos", row: (n, a) => `${n};${a}`, footer: (t) => `ukupno;${t}`, text: ['Some("naziv;iznos")', '|name, sum| format!("{name};{sum}")', '|total| format!("ukupno;{total}")'] },
    html: { type: "Html", konst: "HTML", header: "<ul>", row: (n, a) => `<li>${n}: ${a}</li>`, footer: (t) => `<li>ukupno: ${t}</li></ul>`, text: ['Some("<ul>")', '|name, sum| format!("<li>{name}: {sum}</li>")', '|total| format!("<li>ukupno: {total}</li></ul>")'] },
    tekst: { type: "Text", konst: "TEXT", header: null, row: (n, a) => `${n} ${a}`, footer: (t) => `UKUPNO ${t}`, text: ["None", '|name, sum| format!("{name} {sum}")', '|total| format!("UKUPNO {total}")'] },
  };
  const NAMES = Object.keys(F);
  const total = (items, all = false) => items.reduce((s, i) => s + (i.off && !all ? 0 : i.sum), 0);
  const document_ = (format, items, all = false) => [...(F[format].header ? [F[format].header] : []), ...items.filter((i) => all || !i.off).map((i) => F[format].row(i.name, i.sum)), F[format].footer(total(items, all))];
  const answer = (lines) => lines.join(" / ");
  const label = (i) => `${i.off ? "-" : ""}${i.name} ${i.sum}`;
  const chips = (items, at, y = 16) => { let x = 24; return items.map((it, i) => { const t = label(it), w = diagram.width(t, 13) + 20, m = mark.cell(`i${i}`, x, y, w, 28, t, { size: 13, round: true, state: i === at ? "active" : i < at ? "seen" : "idle" }); x += w + 10; return m; }); };
  /** Dokument koji nastaje: red po red, `bad` su redovi kojih ne bi smelo da bude. */
  const paper = (key, b, title, lines, { fresh = -1, bad = [], state } = {}) => [
    mark.cell(key, b.x, b.y, b.w, b.h, "", { state }), mark.text(`${key}t`, b.x + 12, b.y + 24, title, { size: 13, cls: "strong" }),
    ...lines.map((l, i) => mark.cell(`${key}${i}`, b.x + 6, b.y + 36 + i * 28, b.w - 12, 24, l, { size: 12, state: bad.includes(i) ? "compare" : i === fresh ? "active" : "idle" })),
  ];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Isti račun u tri formata", height: 350,
    lead: "Račun se izvozi kao CSV, HTML ili običan tekst. Postupak je svaki put isti, a različit je samo zapis pojedinih redova.",
    article: [
      ["Šta se tačno traži", `
        <p>Ulaz su format i spisak stavki. Stavka sa znakom <code>-</code> je stornirana: ne sme da se pojavi u dokumentu niti da uđe u zbir. Izlaz su redovi dokumenta: zaglavlje, ako ga format ima, zatim po jedan red za svaku preostalu stavku, i red sa zbirom. Na ovoj stranici su redovi u odgovoru razdvojeni kosom crtom.</p>`],
      ["Šta je isto, a šta različito", `
        <p>Pet stvari se događa pri svakom izvozu. Dve zavise samo od <b>posla</b>: stornirano se preskače, a iznosi se sabiraju. Tri zavise od <b>formata</b>: kako izgleda zaglavlje, red i zbir. Uz to je isti i redosled.</p>
        <p>Kad se te dve vrste stvari pišu zajedno, svaki format sadrži i pravila posla. Tri formata tada znače tri prepisa pravila o storniranju.</p>`],
      ["Ko dodaje sledeći zahtev", `
        <p>Pravila posla i formati se menjaju iz različitih razloga. Računovodstvo traži da se storno ne prikazuje; partner traži izvoz u novom formatu. Dobro rešenje prvu želju piše na jednom mestu, a kod druge ne dopušta da se zaboravi na prvu.</p>`],
    ],
    frames({ format, items }) {
      const f = [{ n: 0, say: `Na računu je stavki: ${code(items.length)}. ${items.some((i) => i.off) ? "Ona sa crticom je stornirana i ne sme u dokument." : "Nijedna nije stornirana."}` }];
      f.push({ n: 0, sum: true, say: `Pravila posla su ista za svaki format: izostavi stornirano i saberi ostalo. Zbir je ${code(total(items))}.` });
      const SAY = { csv: "ima zaglavlje i tačku sa zarezom između polja", html: "svaki red stavlja u oznake, a spisak mora i da otvori i da zatvori", tekst: "nema zaglavlje, samo redove i zbir" };
      NAMES.forEach((n, i) => f.push({ n: i + 1, sum: true, say: `${code(n)} ${SAY[n]}.` }));
      f.push({ n: 3, sum: true, split: true, pick: format, answer: answer(document_(format, items)), say: `Dve stvari su iste svuda, a tri se razlikuju. Traženi format je ${code(format)}. Tražimo oblik u kome nov format piše <b>samo</b> donji red, a gornji ne može da izostavi.` });
      return f;
    },
    draw(f, { items }) {
      const m = items.map((it, i) => mark.cell(`i${i}`, 24 + i * 124, 16, 116, 30, label(it), { size: 13, round: true, state: it.off ? (f.sum ? "ghost" : "compare") : "idle" }));
      if (f.sum) m.push(mark.text("s", 736, 36, `zbir ${total(items)}`, { anchor: "end", size: 16, cls: "strong" }));
      NAMES.slice(0, f.n).forEach((n, i) => m.push(...paper(`d${n}`, { x: 24 + i * 242, y: 60, w: 228, h: 208 }, n, document_(n, items), { state: f.pick ? (f.pick === n ? "found" : "idle") : i === f.n - 1 ? "active" : "idle" })));
      if (f.split) {
        m.push(mark.text("a1", 24, 298, "isto svuda", { size: 13 }), mark.text("a2", 24, 332, "različito", { size: 13 }));
        ["izostavi storno", "saberi"].forEach((t, i) => m.push(mark.cell(`e${i}`, 130 + i * 206, 280, 194, 28, t, { size: 13, state: "seen" })));
        ["zaglavlje", "red", "zbirni red"].forEach((t, i) => m.push(mark.cell(`v${i}`, 130 + i * 206, 314, 194, 28, t, { size: 13, state: "active" })));
      }
      return m;
    },
  };

  // ---------- 1. prepisi ----------
  const STEP = ["zaglavlje", "preskoči storno", "saberi", "red", "zbirni red"], SY = (i) => 98 + i * 46, DOC = { x: 526, y: 56, w: 210, h: 262 };
  const HLC = {
    csv: { header: 'vec!["naziv;iznos".to_string()]', row: 'lines.push(format!("{name};{amount}"));', foot: 'lines.push(format!("ukupno;{total}"));' },
    html: { header: 'vec!["<ul>".to_string()]', row: 'lines.push(format!("<li>{name}: {amount}</li>"));', foot: 'lines.push(format!("<li>ukupno: {total}</li></ul>"));' },
    tekst: { header: "let mut lines = Vec::new();", row: 'lines.push(format!("{name} {amount}"));', foot: 'lines.push(format!("UKUPNO {total}"));' },
  };
  const FN = { csv: "fn csv(items: &[Item]) -> Vec<String> {", html: "fn html(items: &[Item]) -> Vec<String> {", tekst: "fn text(items: &[Item]) -> Vec<String> {" };
  const copies = {
    id: "prepisi", tab: "1. Bez obrasca", name: "Tri prepisa", file: "copies", title: "Ceo postupak u svakom formatu", height: 334,
    time: "O(n)", space: "O(n)",
    lead: "Prvi format je napisan za CSV, a ostali su nastali kopiranjem i izmenom tekstova. Svaka funkcija sadrži ceo postupak.",
    pro: "Svaki format se čita odozgo nadole, bez ikakvih skokova", con: "Pravila posla postoje onoliko puta koliko ima formata, a izostavljen korak niko ne prijavi",
    article: [
      ["Zašto se ovako dešava", `
        <p>Kopija je najbrži put do drugog formata, i tog dana je tačna. Storniranje je stiglo kasnije. Ko ga je dodavao, otvorio je fajl, našao petlju u <code>csv</code> i petlju u <code>text</code>, a <code>html</code> u sredini izgleda dovoljno drugačije da se preskoči pogledom.</p>`],
      ["Šta je posledica", `
        <p>U HTML računu se pojavljuje stornirana stavka i ulazi u zbir. Ista porudžbina ima jedan iznos u tabeli, a drugi na ekranu. Program ne pada; greška je u tome što jednog reda <b>nema</b>, a takvu grešku je teško videti čitanjem.</p>`],
      ["Šta bi bila popravka", `
        <p>Dodati proveru i tu. Time je popravljen ovaj slučaj, ali sledeći zahtev, recimo zaokruživanje, opet mora na tri mesta. Može i drugačije: storno izbaciti pre poziva, u <code>run</code>. To je već pola obrasca, jer se zajednički deo seli na jedno mesto.</p>`],
      ["Složenost", `
        <p>Sva tri rešenja prolaze jednom kroz n stavki.</p>`],
    ],
    frames({ format, items }) {
      const buggy = format === "html", lines = [], f = [], h = HLC[format];
      f.push({ at: -1, lines: [], hl: [FN[format]], say: `Tri funkcije, u svakoj ceo postupak. Korak „preskoči storno“ u ${code("html")} nedostaje, a izvozi se ${code(format)}.` });
      if (F[format].header) lines.push(F[format].header);
      f.push({ at: -1, step: 0, lines: [...lines], hl: [h.header], say: F[format].header ? `Zaglavlje je prvi red: ${code(F[format].header)}.` : "Ovaj format nema zaglavlje, pa dokument počinje prazan." });
      let sum = 0;
      const bad = [];
      items.forEach((it, i) => {
        const take = buggy || !it.off;
        if (take) { sum += it.sum; if (it.off) bad.push(lines.length); lines.push(F[format].row(it.name, it.sum)); }
        f.push({ at: i, step: take ? 3 : 1, miss: take && it.off, lines: [...lines], bad: [...bad], sum, fresh: take ? lines.length - 1 : -1, hl: take ? [h.row] : [FN[format]], say: !take ? `${code(it.name)} je stornirana, i provera u ovom prepisu postoji: red se preskače.` : it.off ? `${code(it.name)} je stornirana, ali ovde je niko ne proverava. <b>Ulazi i u dokument i u zbir</b>, sada ${code(sum)}.` : `${code(it.name)}: dodaje se red, a zbir je ${code(sum)}.` });
      });
      lines.push(F[format].footer(sum));
      const wrong = bad.length > 0;
      if (wrong) bad.push(lines.length - 1);
      f.push({ at: items.length, step: 4, end: true, lines: [...lines], bad, sum, hl: [h.foot], answer: answer(lines), say: wrong ? `Zbir je ${code(sum)}, a treba ${code(total(items))}. Isti račun izvezen kao ${code("csv")} je tačan, pa se dva dokumenta ne slažu.` : `Zbir je ${code(sum)}, tačno. ${buggy ? "U ovom računu nema storna, pa se nedostajući korak ne primećuje." : `Ovaj prepis je ispravan. Probaj ${code("html")} sa storniranom stavkom.`}` });
      return f;
    },
    draw(f, { format, items }) {
      const m = chips(items, f.at);
      NAMES.forEach((n, c) => {
        const x = 24 + c * 166, on = n === format;
        m.push(mark.cell(`c${n}`, x, 56, 158, 272, "", { state: "idle" }), mark.text(`ct${n}`, x + 12, 82, n, { size: 14, cls: "strong" }));
        STEP.forEach((s, i) => {
          if (n === "html" && i === 1) m.push(mark.cell(`s${n}${i}`, x + 6, SY(i), 146, 38, "nema", { size: 12, state: on && (f.miss || (f.end && f.bad.length)) ? "compare" : "ghost" }));
          else m.push(mark.cell(`s${n}${i}`, x + 6, SY(i), 146, 38, n === "tekst" && i === 0 ? "bez zaglavlja" : s, { size: 12, state: on && f.step === i ? "active" : on && f.step === 3 && i === 2 ? "active" : "idle" }));
        });
      });
      m.push(...paper("doc", { ...DOC, h: 272 }, `dokument, ${format}`, f.lines, { fresh: f.fresh ?? (f.step === 0 || f.step === 4 ? f.lines.length - 1 : -1), bad: f.bad }));
      if (f.end && f.bad.length) m.push(mark.text("w", 538, 316, `treba: ${total(items)}`, { size: 14, cls: "strong" }));
      return m;
    },
  };

  // ---------- 2. kostur ----------
  const KS = ["self.header()", "preskoči storno", "saberi", "self.row(…)", "self.footer(…)"], HOLE = { 0: 0, 3: 1, 4: 2 }, IMPL = ["header", "row", "footer"];
  const HLT = { csv: ['Some("naziv;iznos".to_string())', 'format!("{name};{amount}")', 'format!("ukupno;{total}")'], html: ['Some("<ul>".to_string())', 'format!("<li>{name}: {amount}</li>")', 'format!("<li>ukupno: {total}</li></ul>")'], tekst: ["lines.extend(self.header());", 'format!("{name} {amount}")', 'format!("UKUPNO {total}")'] };
  const skeleton = {
    id: "kostur", tab: "2. Template Method", name: "Kostur u trait-u", file: "template", title: "Postupak je napisan jednom, sa tri praznine", height: 334,
    time: "O(n)", space: "O(n)", best: true,
    lead: "Podrazumevana metoda <code>export</code> sadrži ceo postupak i na tri mesta zove korake koje popunjava format. Storno i zbir format i ne vidi.",
    pro: "Pravila posla su na jednom mestu; nov format piše dva obavezna koraka i ne može da zaboravi ostale", con: "Format sme da pregazi i sam kostur; za praćenje toka se skače između trait-a i tipa",
    article: [
      ["Ideja", `
        <p><code>trait Export</code> je <i>AbstractClass</i>: u njemu je gotova metoda <code>export</code>, <i>template method</i>, i potpisi koraka. <code>Csv</code>, <code>Html</code> i <code>Text</code> su <i>ConcreteClass</i> i sadrže samo korake.</p>
        <p>Tok je obrnut od uobičajenog. Format ne zove zajednički kod; zajednički kod zove njega, kad i koliko puta treba.</p>`],
      ["Zašto korak ne može da se zaboravi", `
        <p><code>row</code> i <code>footer</code> nemaju telo u trait-u, pa se format bez njih ne prevodi. <code>header</code> ima podrazumevano <code>None</code>: to je korak koji sme da se izostavi. A preskakanje storna nije korak koji format popunjava, nego deo kostura. Ne može ni da ga zaboravi ni da ga pomeri.</p>`],
      ["Tri vrste koraka", `
        <ul><li><b>Obavezan</b>: metoda bez tela, kao <code>row</code>.</li>
        <li><b>Sa podrazumevanim ponašanjem</b>: metoda sa telom, kao <code>header</code>. U knjizi se zove <i>hook</i>.</li>
        <li><b>Nepromenljiv</b>: naredbe u samom kosturu, kao storno i zbir.</li></ul>
        <p>Većina odluka pri pravljenju ovog obrasca je raspored koraka u ove tri grupe.</p>`],
      ["Zamke", `
        <ul><li><b>Kostur može da se pregazi.</b> Rust nema reč koja bi zabranila da <code>Html</code> napiše svoj <code>export</code>. Ako to ne sme da se desi, kostur ide u slobodnu funkciju ili u pomoćni trait sa opštim <code>impl</code>-om. Vidi „Dublje“.</li>
        <li><b>Previše koraka.</b> Sa deset sitnih koraka niko ne zna koji kada dolazi. Ako format pregazi skoro sve, kostur mu ne treba.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Podrazumevana metoda u trait-u dobija <code>&amp;self</code> i zna samo da je to neki <code>Export</code>, pa sme da zove sve ostale njegove metode, i one bez tela. Polja tipa ne vidi: ako kosturu treba podatak, i on mora da bude metoda.</p>
        <p><code>lines.extend(self.header())</code> radi jer je <code>Option</code> niz od najviše jednog elementa. Tako „nema zaglavlja“ ne traži poseban <code>if</code>.</p>`],
      ["Složenost", `
        <p>Jedan prolaz kroz n stavki. Format je poznat pri prevođenju, pa su pozivi koraka obični pozivi, bez <code>dyn</code>.</p>`],
    ],
    frames({ format, items }) {
      const lines = [], f = [], h = HLT[format], T = F[format].type;
      f.push({ at: -1, lines: [], hl: ["fn export(&self, items: &[Item]) -> Vec<String> {"], say: `Levo je kostur, jedini u programu. Isprekidana mesta su praznine koje popunjava ${code(T)}.` });
      if (F[format].header) lines.push(F[format].header);
      f.push({ at: -1, step: 0, lines: [...lines], hl: [h[0]], say: F[format].header ? `Kostur zove ${code("header")}, a ${code(T)} odgovara ${code(F[format].header)}.` : `Kostur zove ${code("header")}. ${code(T)} ga nije napisao, pa važi podrazumevano ${code("None")} i nijedan red se ne dodaje.` });
      let sum = 0;
      items.forEach((it, i) => {
        if (it.off) { f.push({ at: i, step: 1, lines: [...lines], sum, hl: ["if canceled {"], say: `${code(it.name)} je stornirana. Preskače je <b>kostur</b>; ${code(T)} nije ni pozvan, i ne zna da je ta stavka postojala.` }); return; }
        sum += it.sum;
        lines.push(F[format].row(it.name, it.sum));
        f.push({ at: i, step: 3, lines: [...lines], sum, hl: [h[1], "lines.push(self.row(name, amount));"], say: `${code(it.name)}: kostur dodaje ${code(it.sum)} na zbir (${code(sum)}) i od formata traži samo izgled reda.` });
      });
      lines.push(F[format].footer(sum));
      f.push({ at: items.length, step: 4, lines: [...lines], sum, hl: [h[2]], say: `Zbir ${code(sum)} je izračunao kostur. Format ga samo ispisuje.` });
      const bad = format === "html" && items.some((i) => i.off);
      f.push({ at: items.length, end: true, lines: [...lines], sum, hl: ["pub trait Export {"], answer: answer(lines), say: `${bad ? `Prepis je ovde dao ${code(total(items, true))}, a kostur daje ${code(sum)}. ` : "Dokument je gotov. "}Za četvrti format se piše samo srednja kolona, i storno u njemu radi od prvog dana.` });
      return f;
    },
    draw(f, { format, items }) {
      const m = [...chips(items, f.at), mark.cell("K", 24, 56, 200, 272, "", {}), mark.text("Kt", 36, 82, "Export::export", { size: 14, cls: "strong" }), mark.cell("I", 292, 56, 176, 272, "", {}), mark.text("It", 304, 82, `impl ${F[format].type}`, { size: 14, cls: "strong" })];
      KS.forEach((s, i) => {
        const a = { x: 34, y: SY(i), w: 180, h: 38 }, on = f.step === i || (f.step === 3 && i === 2);
        m.push(mark.cell(`k${i}`, a.x, a.y, a.w, a.h, i === 2 && f.sum != null ? `zbir: ${f.sum}` : s, { size: 13, state: on ? "active" : i in HOLE ? "ghost" : "seen" }));
        if (i in HOLE) {
          const b = { x: 302, y: SY(i), w: 156, h: 38 }, none = i === 0 && !F[format].header;
          m.push(mark.cell(`m${i}`, b.x, b.y, b.w, b.h, none ? "nije napisan" : IMPL[HOLE[i]], { size: 13, state: f.step === i ? (none ? "ghost" : "active") : none ? "ghost" : "idle" }), ...wire(`w${i}`, a, b, { state: f.step === i ? "active" : "idle" }));
        }
      });
      m.push(...paper("doc", { ...DOC, h: 272 }, "dokument", f.lines, { fresh: f.end ? -1 : f.step === 1 || (f.step === 0 && !f.lines.length) ? -1 : f.step == null ? -1 : f.lines.length - 1, state: f.end ? "found" : "idle" }));
      return m;
    },
  };

  // ---------- 3. koraci kao podaci ----------
  const HLS = { csv: ['header: Some("naziv;iznos"),', 'row: |name, sum| format!("{name};{sum}"),', 'footer: |total| format!("ukupno;{total}"),'], html: ['header: Some("<ul>"),', 'row: |name, sum| format!("<li>{name}: {sum}</li>"),', 'footer: |total| format!("<li>ukupno: {total}</li></ul>"),'], tekst: ["header: None,", 'row: |name, sum| format!("{name} {sum}"),', 'footer: |total| format!("UKUPNO {total}"),'] };
  const steps = {
    id: "koraci", tab: "3. Koraci kao podaci", name: "Funkcija i zapis koraka", file: "steps", title: "Kostur je funkcija, a format zapis sa tri mesta", height: 334,
    time: "O(n)", space: "O(n)",
    lead: "Kad koraci ne dele nikakvo stanje, format ne mora da bude tip. Dovoljan je zapis sa tri polja, od kojih su dva funkcije.",
    pro: "Kostur niko ne može da zameni; format je vrednost i može da se sastavi tokom rada", con: "Nema podrazumevanih koraka: svaki zapis popunjava sva polja; koraci ne mogu da dele podatke",
    article: [
      ["Po čemu je drugačije", `
        <p>Praznine su prešle iz metoda u polja. <code>export</code> je slobodna funkcija, pa je pitanje „šta ako je format pregazi“ nestalo: nema šta da pregazi. Format može i da nastane tokom rada, na primer kad korisnik bira znak između polja.</p>`],
      ["Veza sa obrascem Strategy", `
        <p>Ovo je isto što i <a href="../strategy/index.html">Strategy</a> sa tri funkcije odjednom. Razlika između dva obrasca u Rustu je mala: pitanje je samo da li se koraci daju kao metode tipa ili kao vrednosti.</p>`],
      ["Šta se gubi", `
        <p>Podrazumevani koraci. <code>TEXT</code> mora da napiše <code>header: None</code>, a kad se u <code>Format</code> doda novo polje, svi zapisi moraju da ga popune, i oni kojima ne treba. Kod tri formata je to prednost, kod trideset nije.</p>
        <p>Drugo: koraci su nezavisni. Ako red treba da zna koji je po redu, trait ga može čuvati u <code>self</code>, a <code>fn</code> nema gde.</p>`],
      ["Detalji u Rustu", `
        <p>Storno se ovde izbacuje filterom, <code>items.iter().filter(|item| !item.2)</code>, pre petlje. Isto može i u rešenju sa trait-om; razlika je samo u zapisu.</p>
        <p>Zapisi su <code>const</code>, a polja <code>fn(&amp;str, u32) -&gt; String</code>. Poziv traži zagrade, <code>(format.row)(name, amount)</code>, jer bi bez njih bio poziv metode.</p>`],
    ],
    frames({ format, items }) {
      const lines = [], f = [], h = HLS[format], K = F[format].konst;
      f.push({ at: -1, lines: [], hl: ["pub struct Format {"], say: `${code(K)} je vrednost sa tri polja. Funkcija ${code("export")} je dobija kao običan argument.` });
      if (F[format].header) lines.push(F[format].header);
      f.push({ at: -1, step: 0, lines: [...lines], hl: [h[0]], say: F[format].header ? `Iz polja ${code("header")} se uzima gotov tekst ${code(F[format].header)}.` : `Polje ${code("header")} je ${code("None")}. Ovde je to moralo da se napiše, jer podrazumevanog nema.` });
      let sum = 0;
      items.forEach((it, i) => {
        if (it.off) { f.push({ at: i, step: 9, lines: [...lines], sum, hl: ["for &(name, amount, _) in items.iter().filter(|item| !item.2) {"], say: `${code(it.name)} ne prolazi filter. Nijedno polje zapisa nije upotrebljeno.` }); return; }
        sum += it.sum;
        lines.push(F[format].row(it.name, it.sum));
        f.push({ at: i, step: 1, args: `${it.name}, ${it.sum}`, lines: [...lines], sum, hl: [h[1], "lines.push((format.row)(name, amount));"], say: `${code(it.name)} i ${code(it.sum)} ulaze u funkciju iz polja ${code("row")}. Zbir je ${code(sum)}.` });
      });
      lines.push(F[format].footer(sum));
      f.push({ at: items.length, step: 2, args: `${sum}`, lines: [...lines], sum, hl: [h[2]], say: `Na kraju zbir ${code(sum)} ide u funkciju iz polja ${code("footer")}.` });
      f.push({ at: items.length, end: true, lines: [...lines], sum, hl: ["pub fn export(format: &Format, items: &[Item]) -> Vec<String> {"], answer: answer(lines), say: "Dokument je isti kao kod kostura u trait-u. Nov format je nova vrednost, a postupak ostaje van njegovog domašaja." });
      return f;
    },
    draw(f, { format, items }) {
      const m = [...chips(items, f.at), mark.cell("R", 24, 56, 470, 190, "", {}), mark.text("Rt", 36, 82, `const ${F[format].konst}: Format`, { size: 14, cls: "strong" })];
      IMPL.forEach((n, i) => m.push(...box(`f${i}`, { x: 34, y: 94 + i * 50, w: 450, h: 44 }, n, { size: 13, lines: [F[format].text[i]], state: f.step === i ? "active" : "idle" })));
      m.push(mark.cell("X", 24, 260, 470, 68, "", { state: f.end ? "found" : f.step != null ? "active" : "idle" }), mark.text("Xt", 36, 284, `export(&${F[format].konst}, items)`, { size: 14, cls: "strong" }), mark.text("Xs", 36, 312, f.sum == null ? "zbir: 0" : `zbir: ${f.sum}`, { size: 13 }));
      if (f.args) m.push(mark.text("Xa", 482, 312, `poziv sa: ${f.args}`, { anchor: "end", size: 13 }));
      m.push(...paper("doc", { ...DOC, h: 272 }, "dokument", f.lines, { fresh: f.step == null || f.step === 9 || (f.step === 0 && !f.lines.length) ? -1 : f.lines.length - 1, state: f.end ? "found" : "idle" }));
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [], verdictTitle: "Izabrano: kostur u trait-u",
    verdict: () => `<p>Prepisi otpadaju jer HTML račun ima pogrešan zbir. Kostur u trait-u i zapis koraka su oba tačni. Izabran je trait: tri koraka pripadaju jedan drugom i čine format, obavezne traži prevodilac, a neobavezan ima podrazumevano ponašanje.</p>
      <ul><li><b>Gde izabrano gubi:</b> format sme da napiše i svoj <code>export</code> i tako zaobiđe storno. Ako formate pišu drugi, kostur izdvoji u slobodnu funkciju koja prima <code>&amp;impl Export</code>.</li>
      <li><b>Kad je zapis bolji:</b> koraci su jedan ili dva reda bez svojih podataka, ili se format sastavlja tokom rada.</li>
      <li><b>Brzina nije merena.</b> Sva tri prolaze jednom kroz stavke.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>prepisi</th><th>kostur u trait-u</th><th>zapis koraka</th></tr></thead><tbody>
        <tr><td>novo pravilo posla, npr. izostavi stavke od 0 din</td><td>sve tri funkcije</td><td>jedan red u <code>export</code></td><td>jedan red u <code>export</code></td></tr>
        <tr><td>nov format</td><td>cela funkcija, sa pravilima</td><td>tip sa <code>row</code> i <code>footer</code></td><td>jedan zapis</td></tr>
        <tr><td>nov neobavezan korak, npr. međuzbir</td><td>tamo gde treba, ručno</td><td>metoda sa podrazumevanim telom; ostali formati se ne diraju</td><td>polje u <code>Format</code> i u sva tri zapisa</td></tr>
        <tr><td>znak između polja bira korisnik</td><td>argument kroz funkciju</td><td>polje u <code>Csv</code></td><td><code>fn</code> postaje <code>Box&lt;dyn Fn&gt;</code></td></tr>
        <tr><td>format sa drugačijim redosledom (zbir na početku)</td><td>lako, funkcija je svoja</td><td>pregaziti <code>export</code>, što je znak da kostur ne odgovara</td><td>nova funkcija</td></tr>
        <tr><td>zabrana da format zaobiđe pravila</td><td>ne može</td><td>tek sa izdvojenim kosturom</td><td>već važi</td></tr></tbody></table>`],
      ["Kako to izgleda u standardnoj biblioteci", `
        <p><code>Iterator</code> je najveći primer. Obavezna je samo metoda <code>next</code>, a <code>map</code>, <code>filter</code>, <code>fold</code> i desetine drugih su podrazumevane metode koje zovu <code>next</code>. Ko napiše jedan korak, dobije sve.</p>
        <p>Isto važi za <code>Read</code>: piše se <code>read</code>, a <code>read_to_end</code> i <code>read_exact</code> su gotovi postupci iznad njega. Tu se vidi i dobra strana toga što kostur sme da se pregazi: tip koji zna brži put napiše svoju verziju, kao što <code>nth</code> kod iteratora nad nizom preskače odmah, bez poziva <code>next</code> za svaki element.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Nasleđivanje.</b> U jezicima sa klasama kostur je metoda osnovne klase, a korake popunjava izvedena. U Rustu nema nasleđivanja, i trait sa podrazumevanom metodom ima baš tu ulogu.</li>
        <li><b>Makro koji piše prepise.</b> Uklanja ručno kopiranje, ali ostavlja tri funkcije koje se teže čitaju, i greške koje pokazuju na makro.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const S = { tr: { x: 250, y: 20, w: 260, h: 78 }, a: { x: 40, y: 184, w: 190, h: 60 }, b: { x: 285, y: 184, w: 190, h: 60 }, c: { x: 530, y: 184, w: 190, h: 60 } };
  const structure = {
    label: "Uloge u obrascu Template Method i smer poziva", height: 268,
    frames: () => [
      { on: ["tr"], say: "<b>AbstractClass</b>, ovde <code>trait Export</code>: gotova metoda <code>export</code> i potpisi koraka." },
      { on: ["a", "b", "c"], w: "i", say: "<b>ConcreteClass</b>: svaki format implementira trait i piše samo korake. <code>Text</code> preskače <code>header</code>." },
      { on: ["tr", "b"], w: "d", say: "Pri radu je smer <b>obrnut</b>: kostur zove korak formata, kad njemu treba. Format ne zove nikoga." },
    ],
    draw(f) {
      const st = (k) => (f.on.includes(k) ? "active" : "idle"), i = f.w === "i" ? "active" : "ghost";
      return [...box("tr", S.tr, "trait Export", { lines: ["export() je gotova", "header, row, footer"], state: st("tr") }), ...box("a", S.a, "Csv", { lines: ["header, row, footer"], state: st("a") }), ...box("b", S.b, "Html", { lines: ["header, row, footer"], state: st("b") }), ...box("c", S.c, "Text", { lines: ["row, footer"], state: st("c") }),
        ...wire("ia", S.a, S.tr, { state: i }), ...(f.w === "d" ? [mark.link("ib", 318, 181, 318, 102, { arrow: true, state: "ghost" }), mark.link("d", 432, 101, 432, 180, { arrow: true, state: "active" }), mark.text("dn", 375, 146, "self.row(…)", { size: 13, cls: "strong", anchor: "middle" })] : wire("ib", S.b, S.tr, { state: i })), ...wire("ic", S.c, S.tr, { state: i })];
    },
  };
  const Z = { rogue: { x: 24, y: 30, w: 210, h: 92 }, sk: { x: 330, y: 30, w: 200, h: 92 }, out: { x: 600, y: 30, w: 136, h: 92 } };
  const sealed = {
    label: "Kako da kostur ostane nepromenljiv", height: 240,
    frames: () => [
      { own: false, ok: true, code: "trait Export { fn export(&self) { … } }", say: "Uobičajen slučaj: format piše korake, a <code>export</code> nasleđuje iz trait-a. Storno se preskače." },
      { own: true, ok: false, code: "impl Export for Rogue { fn export(&self) { … } }", say: "Ništa ne sprečava format da napiše <b>svoj</b> <code>export</code>. Kostur se tada ne izvrši i storno prolazi." },
      { own: false, ok: true, free: true, code: "fn export(format: &impl Steps) { … }", say: "Prvi lek: kostur je slobodna funkcija, a trait ima samo korake. Format više nema šta da pregazi." },
      { own: false, ok: true, free: true, code: "impl<T: Steps> Export for T {}", say: "Drugi lek: kostur ostaje metoda, ali u posebnom trait-u koji već važi za sve tipove. Drugi <code>impl</code> bi bio sukob, greška <code>E0119</code>." },
    ],
    draw(f) {
      return [...box("f", Z.rogue, "format", { lines: f.own ? ["row, footer", "i svoj export"] : ["row, footer"], state: f.own ? "compare" : "active" }), ...box("s", Z.sk, "kostur", { lines: f.free ? ["van domašaja formata", "preskače storno"] : ["preskače storno"], state: f.own ? "ghost" : f.free ? "found" : "active" }), ...box("o", Z.out, "dokument", { lines: [f.ok ? "bez storna" : "sa stornom"], state: f.ok ? "found" : "compare" }),
        ...(f.own ? [mark.link("g1", 129, 125, 129, 146, { state: "compare" }), mark.link("g2", 129, 146, 668, 146, { state: "compare" }), mark.link("g3", 668, 146, 668, 126, { arrow: true, state: "compare" })] : [...wire("a", Z.rogue, Z.sk, { state: "active" }), ...wire("b", Z.sk, Z.out, { state: "active" })]),
        mark.cell("code", 24, 176, 712, 42, f.code, { size: 15, state: f.ok ? "seen" : "compare" })];
    },
  };

  LC.start({
    title: "Template Method", group: "Behavioral", home: "patterns/index.html", strict: true,
    summary: "Postupak je napisan jednom, kao kostur, a pojedine korake popunjava svaki tip na svoj način.",
    input: {
      fields: [{ id: "format", label: "format", size: 7 }, { id: "items", label: "stavke (- je storno)", size: 36 }],
      presets: [
        { label: "HTML sa stornom", values: { format: "html", items: "hleb 120, -kafa 300, mleko 90" } },
        { label: "Isti račun, CSV", values: { format: "csv", items: "hleb 120, -kafa 300, mleko 90" } },
        { label: "Tekst bez zaglavlja", values: { format: "tekst", items: "sir 450, -jaja 210" } },
        { label: "HTML bez storna", values: { format: "html", items: "voda 60, sok 140" } },
        { label: "Sve stornirano", values: { format: "html", items: "-kafa 300, -čaj 150" } },
      ],
      parse({ format, items }) {
        const name = format.trim().toLowerCase();
        if (!F[name]) throw new Error(`„${name}“ nije format: ${NAMES.join(", ")}.`);
        const list = items.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const p = /^(-?)([a-zčćšžđ]{1,6}) (\d{1,4})$/.exec(t);
          if (!p) throw new Error(`„${t}“ nije stavka: naziv do 6 slova, razmak, iznos do 4 cifre.`);
          return { off: p[1] === "-", name: p[2], sum: Number(p[3]) };
        });
        if (!list.length || list.length > 4) throw new Error("Za prikaz treba jedna do četiri stavke.");
        return { format: name, items: list };
      },
      random: (rnd) => ({ format: NAMES[Math.floor(rnd() * 3)], items: Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => ({ off: rnd() < 0.35, name: ["hleb", "kafa", "mleko", "sir", "banane"][Math.floor(rnd() * 5)], sum: Math.floor(rnd() * 10000) })) }),
      // Prepis za HTML po opisu ne preskače storno; ostali ga preskaču.
      valid({ format, items }, got, scene) {
        const kept = scene.id === "prepisi" && format === "html" ? items : items.filter((i) => !i.off), sum = kept.reduce((s, i) => s + i.sum, 0);
        const [head, sep, tail, foot] = { csv: ["naziv;iznos / ", ";", "", `ukupno;${sum}`], html: ["<ul> / ", ": ", "</li>", `<li>ukupno: ${sum}</li></ul>`], tekst: ["", " ", "", `UKUPNO ${sum}`] }[format];
        return got === head + kept.map((i) => `${format === "html" ? "<li>" : ""}${i.name}${sep}${i.sum}${tail} / `).join("") + foot;
      },
    },
    scenes: [task, copies, skeleton, steps],
    compare,
    deep: {
      title: "Template Method, dublje",
      figures: { "Struktura": structure, "Rešenje": sealed },
      article: [
        ["Problem", `
          <p>Nekoliko poslova teče istim redom, a razlikuje se u pojedinostima: otvori, pročitaj, obradi, zatvori; pripremi, izmeri, ispiši. Prvi se napiše, ostali se kopiraju i doteraju.</p>
          <p>Od tog trenutka zajednički deo živi u više primeraka. Izmena u jednom se ne vidi u ostalima, a razlika koja je nastala zaboravom izgleda isto kao razlika koja je namerna.</p>`],
        ["Rešenje", `
          <p>Napiši postupak jednom i na mestima gde se poslovi razlikuju ostavi poziv. Ko pravi novu vrstu, popunjava pozive, a redosled i zajedničke korake dobija gotove.</p>
          <p>Koliko je kostur zaštićen od izmene, u Rustu zavisi od toga gde stoji. Slika pokazuje propust i dva leka.</p>`],
        ["Analogija", `
          <p>Obrazac koji se popunjava na šalteru. Naslov, redosled polja i napomene su odštampani, a prazna mesta popunjava onaj ko podnosi zahtev. Niko ne prepisuje ceo obrazac rukom, pa niko i ne izostavi rečenicu sitnim slovima. Neka polja su obavezna, a neka smeju da ostanu prazna.</p>`],
        ["Struktura", `
          <ul><li><b>AbstractClass</b>: <code>trait Export</code>.</li>
          <li><b>Template method</b>: <code>export</code>, metoda sa telom.</li>
          <li><b>Koraci</b>: <code>row</code> i <code>footer</code> bez tela, <code>header</code> sa podrazumevanim.</li>
          <li><b>ConcreteClass</b>: <code>Csv</code>, <code>Html</code>, <code>Text</code>.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Dve ili više funkcija imaju isti redosled koraka i razlikuju se u delu njih.</li>
          <li>Postoji korak koji <b>niko</b> ne sme da izostavi: provera, zapis u dnevnik, oslobađanje.</li>
          <li>Nudiš trait i hoćeš da korisnik napiše što manje. Jedna obavezna metoda i deset izvedenih je dobar odnos.</li></ul>
          <p>Ne primenjuje se kad postupci samo liče. Ako jedan format hoće zbir na početku, a drugi uopšte nema zbir, kostur se napuni uslovima i postane teži od prepisa.</p>`],
        ["Kako se implementira", `
          <ol><li>Stavi prepise jedan pored drugog i označi redove koji se razlikuju. Za svaku razliku pitaj da li je namerna; tu se obično i nađe greška.</li>
          <li>Svaku namernu razliku pretvori u metodu sa što manje argumenata. <code>row</code> dobija naziv i iznos, a ne celu stavku, pa ne može ni da pogleda storno.</li>
          <li>Ostatak stavi u podrazumevanu metodu trait-a.</li>
          <li>Metodama koje većina ne menja daj telo, a ostalima ne.</li>
          <li>Odluči da li kostur sme da se pregazi. Ako ne sme, izdvoj ga.</li>
          <li>Test napiši za kostur, sa izmišljenim formatom, i po jedan kratak za korake svakog formata.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> pravilo o storniranju postoji u jednom redu, i važi i za formate koji još nisu napisani.</li>
          <li><b>Za:</b> format je kratak i u njemu je samo ono po čemu je poseban.</li>
          <li><b>Protiv:</b> iz <code>Html</code> se ne vidi kada se <code>row</code> zove. Za ceo tok mora da se otvori i trait.</li>
          <li><b>Protiv:</b> kostur je dogovor za sve. Dodatni argument u <code>row</code> menja svaki format, i one u tuđim paketima.</li>
          <li><b>Protiv:</b> tip može da ima samo jedan <code>impl Export</code>. Dva različita HTML izvoza su dva tipa.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../strategy/index.html"><b>Strategy</b></a> zamenjuje ceo korak predatom vrednošću i može da se promeni tokom rada. Ovde je veza tipa i koraka utvrđena pri prevođenju.</li>
          <li><a href="../factory_method/index.html"><b>Factory Method</b></a> je često jedan od koraka kostura: onaj koji pravi objekat.</li>
          <li><a href="../iterator/index.html"><b>Iterator</b></a> u Rustu je i ovaj obrazac: <code>next</code> je korak, a sve ostalo kosturi nad njim.</li>
          <li><a href="../builder/index.html"><b>Builder</b></a> takođe deli posao na korake, ali ih zove pozivalac, svojim redom. Ovde red određuje kostur.</li><li><a href="../../rust_patterns/default_methods/index.html"><b>Small required core, default methods</b></a>: podrazumevane metode kao odgovori izvedeni iz jednog podatka, i krug u koji mogu da upadnu.</li></ul>`],
        ["Više na refactoring.guru", `
          <p>Isti obrazac sa ilustracijama i primerima u drugim jezicima: <a href="https://refactoring.guru/design-patterns/template-method" target="_blank" rel="noopener">Template Method</a>.</p>`],
      ],
    },
  });
})();
