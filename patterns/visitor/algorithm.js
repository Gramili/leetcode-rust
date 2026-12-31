// Visitor (GoF): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const OPS = ["reči", "markdown"];
  const K = { naslov: { T: "Heading", m: "heading" }, pasus: { T: "Paragraph", m: "paragraph" }, citat: { T: "Quote", m: "quote" }, slika: { T: "Image", m: "image" } };
  const KINDS = Object.keys(K);
  const count = (t) => t.split(" ").length;
  const words = (b) => (b.kind === "slika" ? 0 : count(b.text));
  const md = (b) => ({ naslov: `# ${b.text}`, pasus: b.text, citat: `> ${b.text}`, slika: `![${b.text}]` })[b.kind];
  /** Dokument redom kojim se obilazi: grupa, pa njena deca. `end` je indeks iza poslednjeg deteta. */
  const flat = (doc, depth = 0, out = []) => { for (const b of doc) { const r = { b, depth, i: out.length }; out.push(r); if (b.items) flat(b.items, depth + 1, out); r.end = out.length; } return out; };
  const result = (op, got) => (op === "reči" ? String(got.reduce((s, g) => s + g, 0)) : got.join(" / "));

  // Dokument levo: svaki deo je red, a grupa je okvir oko svoje dece.
  const ROW = (i) => 18 + i * 42, TW = 236;
  function tree(doc, st = {}) {
    const rows = flat(doc);
    return rows.flatMap(({ b, depth, i, end }) => {
      const x = 16 + depth * 10, w = TW - depth * 20, y = ROW(i), state = st[i] ?? "idle";
      if (b.items) return [mark.cell(`t${i}`, x, y, w, (end - i) * 42 - 6 - (depth ? 2 : 0), "", { state }), mark.text(`tt${i}`, x + 10, y + 22, "grupa", { size: 13 })];
      return [mark.cell(`t${i}`, x, y, w, 32, `${b.kind}: ${b.text}`, { size: 12, state })];
    });
  }
  /** Međurezultat: brojevi koji se sabiraju, ili redovi teksta. */
  function output(b, op, got, { state = "idle", fresh = -1, title = op, note } = {}) {
    const m = [mark.cell("out", b.x, b.y, b.w, b.h, "", { state }), mark.text("outt", b.x + 12, b.y + 24, op === "reči" ? `${title}: ${result(op, got)}` : title, { size: 14, cls: "strong" })];
    if (op === "reči") got.forEach((g, i) => m.push(mark.cell(`g${i}`, b.x + 8 + i * 28, b.y + 38, 24, 28, String(g), { size: 13, state: i === fresh ? "active" : "idle" })));
    else got.forEach((g, i) => m.push(mark.cell(`g${i}`, b.x + 6, b.y + 36 + i * 27, b.w - 12, 23, g, { size: 12, state: i === fresh ? "active" : "idle" })));
    if (note) m.push(mark.text("outn", b.x + 12, b.y + b.h - 14, note, { size: 13, cls: "strong" }));
    return m;
  }
  const seenUpTo = (rows, i) => Object.fromEntries(rows.filter((r) => !r.b.items && r.i < i).map((r) => [r.i, "seen"]));

  // ---------- 0. zadatak ----------
  const G = { x: 466, y: 46, k: 68, c: 68, h: 34 };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Više operacija nad istim dokumentom", height: 330,
    lead: "Dokument se sastoji od naslova, pasusa, citata i slika, a delovi mogu da budu u grupama. Nad njim se rade različite operacije.",
    article: [
      ["Šta se tačno traži", `
        <p>Ulaz su operacija i dokument. Delovi su razdvojeni tačkom sa zarezom, a uglaste zagrade prave grupu. Operacija <code>reči</code> broji reči koje se čitaju: naslov, pasus i citat, ali ne i opis slike. Operacija <code>markdown</code> ispisuje svaki deo u svom obliku; u odgovoru su redovi razdvojeni kosom crtom.</p>`],
      ["Tabela sa dva pravca rasta", `
        <p>Svaki par „vrsta dela, operacija“ traži jedan komad koda. To je tabela, i ona raste na dve strane. Nova operacija je nova kolona, a nova vrsta dela nov red.</p>
        <p>Kod ne može da bude složen i po kolonama i po redovima odjednom. Ako je svaka vrsta tip sa svojim metodama, nov red je jedan fajl, a nova kolona dira sve tipove. Ako je svaka operacija jedna celina, obrnuto je. Bitno pitanje je šta se <b>češće</b> dodaje.</p>`],
      ["Šta sme da se zaboravi", `
        <p>Koji god pravac da izabereš, drugi će nekad zatrebati. Tada je najvažnije da li će prevodilac pokazati sva polja tabele koja su ostala prazna. Početni primer pokazuje šta se desi kad ne pokaže.</p>`],
    ],
    frames({ op, doc }) {
      const leaves = flat(doc).filter((r) => !r.b.items), sum = leaves.reduce((s, r) => s + words(r.b), 0);
      return [
        { n: 0, say: `Dokument ima delova: ${code(leaves.length)}${flat(doc).length > leaves.length ? ". Grupa nije deo koji se ispisuje, ona samo drži druge" : ""}.` },
        { n: 1, say: `Prva operacija broji reči. Zbir je ${code(sum)}. Opis slike se ne čita, pa slika daje ${code(0)}.` },
        { n: 2, say: `Druga operacija iste delove ispisuje kao Markdown. Prolazi <b>istim</b> putem, a sa svakim delom radi nešto drugo.` },
        { n: 2, g: 1, say: "Zapisano kao tabela: redovi su vrste delova, kolone operacije. Svako polje je jedan komad koda." },
        { n: 2, g: 2, say: `Treća operacija, recimo ${code("slike")}, je nova <b>kolona</b>. Traži odgovor za svaku postojeću vrstu.` },
        { n: 2, g: 3, answer: op === "reči" ? String(sum) : leaves.map((r) => md(r.b)).join(" / "), say: `Nova vrsta, recimo ${code("tabela")}, je nov <b>red</b>, kroz sve operacije. Tražimo oblik u kome se kolona dodaje lako, a prazno polje u redu ne može da prođe neprimećeno.` },
      ];
    },
    draw(f, { doc }) {
      const rows = flat(doc), m = tree(doc);
      for (const { b, i } of rows) if (!b.items) {
        if (f.n > 0) m.push(mark.cell(`n${i}`, 262, ROW(i), 28, 32, String(words(b)), { size: 13, state: f.n === 1 ? "active" : "seen" }));
        if (f.n > 1) m.push(mark.cell(`m${i}`, 296, ROW(i), 154, 32, md(b), { size: 12, state: f.g ? "seen" : "active" }));
      }
      if (f.g) {
        const cols = f.g > 1 ? [...OPS, "slike"] : OPS, lines = f.g > 2 ? [...KINDS, "tabela"] : KINDS;
        cols.forEach((c, j) => m.push(mark.text(`c${j}`, G.x + G.k + j * G.c + 32, 36, c, { anchor: "middle", size: 12, cls: "strong" })));
        lines.forEach((k, r) => {
          m.push(mark.text(`r${r}`, G.x, G.y + r * 40 + 22, k, { size: 13, cls: "strong" }));
          cols.forEach((c, j) => { const fresh = (f.g === 2 && j === 2) || (f.g === 3 && r === 4); m.push(mark.cell(`q${r}${j}`, G.x + G.k + j * G.c, G.y + r * 40, 64, G.h, fresh ? "?" : "kod", { size: 13, state: fresh ? "compare" : "idle" })); });
        });
      }
      return m;
    },
  };

  // ---------- 1. provere tipa ----------
  const CHAIN = { "reči": ["naslov", "pasus", "grupa"], markdown: ["naslov", "pasus", "citat", "slika", "grupa"] };
  const TEST = { naslov: "je li Heading?", pasus: "je li Paragraph?", citat: "je li Quote?", slika: "je li Image?", grupa: "je li Group?" };
  const HLD = {
    "reči": { naslov: "block.downcast_ref::<Heading>()", pasus: "block.downcast_ref::<Paragraph>()", grupa: "group.0.iter().map(|item| words(&**item)).sum()", start: "pub fn words(block: &dyn Any) -> usize {", other: "// Zamišljeno za slike, ali ovde završi i svaki nov tip." },
    markdown: { naslov: "if let Some(Heading(text)) = block.downcast_ref()", pasus: "if let Some(Paragraph(text)) = block.downcast_ref()", citat: "if let Some(Quote(text)) = block.downcast_ref()", slika: "if let Some(Image(text)) = block.downcast_ref()", grupa: "items.iter().flat_map(|item| markdown(&**item)).collect()", start: "pub fn markdown(block: &dyn Any) -> Vec<String> {" },
  };
  const downcast = {
    id: "provere", tab: "1. Bez obrasca", name: "Niz provera tipa", file: "downcast", title: "Operacija redom pita: da li si ti naslov?", height: 330,
    time: "O(n)", space: "O(n + d)",
    lead: "Operacija dobija „neki deo“ i pokušava da pogodi koji je. Ko nije prepoznat, pada u poslednju granu.",
    pro: "Nova operacija je jedna funkcija, bez izmene tipova", con: "Vrsta koju operacija ne poznaje tiho se preskače; prevodilac nema spisak svih vrsta",
    article: [
      ["Kako se do ovoga dođe", `
        <p>Delovi su zasebni tipovi, a operacija im se ne upisuje kao metoda jer bi svaki tip morao da zna za Markdown, brojanje i sve što dođe kasnije. Zato se operacija piše spolja i pita za tip. Do tog mesta je razmišljanje ispravno.</p>`],
      ["Gde pukne", `
        <p><code>Quote</code> je dodat kasnije. Ko ga je dodao napravio je i <code>markdown</code>, jer se tamo odmah vidi da citata nema. Brojanje reči niko nije otvorio, a ono je nastavilo da radi: citat nije ni naslov ni pasus ni grupa, i vraća se <code>0</code>.</p>
        <p>Ista grana <code>else</code> je za slike <b>ispravna</b>. Zato pogrešan odgovor ne izgleda kao greška: „nema šta da se broji“ i „ne znam šta je ovo“ daju isti broj.</p>`],
      ["Pola popravke", `
        <p>U <code>else</code> može da stoji <code>panic!</code>, a slika da dobije svoju granu. Tada se greška bar vidi, ali tek kad neko pokrene baš tu operaciju nad dokumentom sa citatom. Druga dva rešenja istu grešku pokažu pri prevođenju.</p>`],
      ["Složenost", `
        <p>Svaki deo se poseti jednom, a provera ima najviše onoliko koliko ima vrsta. Pored rezultata, memorija je i stek do dubine d, najdublje grupe.</p>`],
    ],
    frames({ op, doc }) {
      const rows = flat(doc), chain = CHAIN[op], h = HLD[op], got = [], f = [{ at: -1, got: [], hl: [h.start], say: op === "reči" ? `Brojanje reči zna za tri vrste. Provere za citat nema, a poslednja grana kaže ${code("0")}.` : "Ispis u Markdown je noviji i ima proveru za svaku vrstu." }];
      let lost = 0;
      for (const { b, i } of rows) {
        const kind = b.items ? "grupa" : b.kind, hit = chain.indexOf(kind), miss = hit < 0;
        if (!b.items) got.push(op === "reči" ? (miss ? 0 : words(b)) : md(b));
        const bad = miss && kind === "citat";
        if (bad) lost += words(b);
        const tries = miss ? chain.length : hit;
        f.push({ at: i, hit, miss, bad, got: [...got], fresh: !b.items, hl: [miss ? h.other : h[kind]], say: b.items ? `Grupa: funkcija zove samu sebe za svako dete${tries ? `, posle neuspelih provera: ${code(tries)}` : ""}.` : bad ? `${code(b.text)} je citat. Nijedna provera ne odgovara, pa se <b>${count(b.text) === 1 ? "reč ne broji" : "reči ne broje"}</b> i niko to ne prijavi.` : miss ? `Slika takođe padne u poslednju granu. Za nju je ${code("0")} tačno, i zato grana izgleda ispravno.` : `${code(K[kind].T)} je prepoznat: ${op === "reči" ? `dodaje se ${code(words(b))}` : `nastaje red ${code(md(b))}`}.` });
      }
      f.push({ at: rows.length, end: true, lost, got: [...got], hl: [h.start], answer: result(op, got), say: lost ? `Rezultat je ${code(result(op, got))}, a treba ${code(Number(result(op, got)) + lost)}. Program se prevodi, ne pada i ne upozorava.` : `Rezultat je tačan. ${op === "reči" ? "U ovom dokumentu nema citata, pa se propust ne vidi." : "Ali samo zato što je ovu funkciju neko dopunio kad je citat stigao."}` });
      return f;
    },
    draw(f, { op, doc }) {
      const rows = flat(doc), chain = CHAIN[op], st = seenUpTo(rows, f.at), m = [];
      rows.forEach((r) => { if (r.b.kind === "citat" && op === "reči" && r.i < f.at) st[r.i] = "compare"; });
      if (f.at >= 0 && f.at < rows.length) st[f.at] = f.bad ? "compare" : "active";
      m.push(...tree(doc, st), mark.text("ct", 290, 34, op === "reči" ? "fn words" : "fn markdown", { size: 14, cls: "strong" }));
      const on = f.at >= 0 && !f.end;
      chain.forEach((k, j) => m.push(mark.cell(`c${k}`, 290, 46 + j * 44, 200, 34, TEST[k], { size: 13, state: !on ? "idle" : f.hit === j ? "active" : f.miss || j < f.hit ? "seen" : "idle" })));
      m.push(mark.cell("else", 290, 46 + chain.length * 44, 200, 34, op === "reči" ? "inače: 0" : "inače: ništa", { size: 13, state: on && f.miss ? (f.bad ? "compare" : "active") : "ghost" }));
      m.push(...output({ x: 566, y: 18, w: 178, h: 180 }, op, f.got, { fresh: f.fresh ? f.got.length - 1 : -1, state: f.end ? (f.lost ? "compare" : "found") : "idle", note: f.end && f.lost ? `treba: ${Number(result(op, f.got)) + f.lost}` : "" }));
      return m;
    },
  };

  // ---------- 2. visitor ----------
  const V = { acc: { x: 290, y: 46, w: 170, h: 62 }, out: { x: 290, y: 130, w: 190, h: 182 }, vis: { x: 530, y: 18, w: 214, h: 196 } }, MY = (i) => 54 + i * 39;
  const HLV = { naslov: ["visitor.heading(&self.0);", { "reči": "self.add(text); // naslov", markdown: 'self.lines.push(format!("# {text}"));' }], pasus: ["visitor.paragraph(&self.0);", { "reči": "self.add(text); // pasus", markdown: "self.lines.push(text.to_string());" }], citat: ["visitor.quote(&self.0);", { "reči": "self.add(text); // citat", markdown: 'self.lines.push(format!("> {text}"));' }], slika: ["visitor.image(&self.0);", { "reči": "fn image(&mut self, _: &str) {}", markdown: 'self.lines.push(format!("![{text}]"));' }] };
  const visitor = {
    id: "visitor", tab: "2. Visitor", name: "Visitor", file: "visitor", title: "Deo se predstavi, a posetilac odgovori", height: 330,
    time: "O(n)", space: "O(n + d)",
    lead: "Operacija je tip sa po jednom metodom za svaku vrstu. Deo dokumenta zna samo koju od tih metoda treba da pozove.",
    pro: "Nova operacija je nov tip, a vrsta bez metode se ne prevodi; obilazak je napisan jednom", con: "Dva poziva za svaki deo i mnogo pratećeg koda; rezultat mora da se skuplja u polju posetioca",
    article: [
      ["Ideja", `
        <p>Deo sa strane ne može da se pita „šta si“ a da neko ne vodi spisak odgovora. Zato se smer obrne: deo se sam predstavi. <code>Quote::accept</code> sadrži samo <code>visitor.quote(…)</code>. Za operacije ne zna, ali zna da je citat.</p>`],
      ["Zašto dva poziva", `
        <p>Izbor koda zavisi od <b>dve</b> stvari: od vrste dela i od operacije. Jedan poziv metode kroz <code>dyn</code> bira samo po jednoj. Prvi poziv, <code>accept</code>, bira po vrsti dela, a drugi, <code>quote</code>, po posetiocu. Taj postupak se zove <i>double dispatch</i>, dvostruki izbor.</p>`],
      ["Zašto ništa ne može da se izostavi", `
        <p>Kad u trait dodaš <code>fn table</code>, svaki posetilac koji je nema prestaje da se prevodi. Slika u <code>Words</code> takođe ima svoju metodu, praznu. Razlika u odnosu na niz provera je što sad piše da se slika ne broji, i vidi se da je to neko odlučio.</p>`],
      ["Zamke", `
        <ul><li><b>Podrazumevana prazna metoda u trait-u</b> vraća stari propust: posetilac koji nije čuo za novu vrstu ćuti. Vredi je uvesti samo kad vrsta ima mnogo, a većina posetilaca gleda jednu.</li>
        <li><b>Posetilac mora da se napravi nov za svaki obilazak.</b> Ako se isti upotrebi dvaput, brojevi se saberu.</li>
        <li><b>Nova vrsta dira sve posetioce.</b> To je namera, ali ako se vrste dodaju svake nedelje, ovo je pogrešan obrazac.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Posetilac ide kao <code>&amp;mut dyn Visitor</code>, jer skuplja rezultat u svojim poljima, a <code>accept</code> mora da ostane bez tipskog parametra da bi <code>Box&lt;dyn Block&gt;</code> bio moguć. Zato metode i ne vraćaju vrednost: povratni tip bi morao da bude isti za sve operacije.</p>
        <p>Pozajmice se slažu jer dokument ostaje samo za čitanje (<code>&amp;self</code>), a menja se jedino posetilac.</p>`],
      ["Složenost", `
        <p>Svaki deo se poseti jednom. Pored rezultata, memorija je i stek do dubine d, najdublje grupe.</p>`],
    ],
    frames({ op, doc }) {
      const rows = flat(doc), T = op === "reči" ? "Words" : "Markdown", got = [], f = [{ at: -1, got: [], hl: ["pub trait Visitor {"], say: `Posetilac ${code(T)} ima metodu za svaku vrstu. Kreće prazan i obilazi dokument.` }];
      let first = true;
      for (const { b, i } of rows) {
        if (b.items) { f.push({ at: i, who: "Group", got: [...got], hl: ["item.accept(visitor);"], say: `Grupa nema svoju metodu kod posetioca. Njen ${code("accept")} ga samo prosledi svakom detetu.` }); continue; }
        const { T: B, m } = K[b.kind], [call, body] = HLV[b.kind];
        if (first) f.push({ at: i, who: B, got: [...got], hl: [call], say: `Prvi poziv: ${code(`${B}::accept`)}. Vrsta je time poznata, bez ijedne provere.` });
        got.push(op === "reči" ? words(b) : md(b));
        f.push({ at: i, who: B, m: b.kind, got: [...got], hl: [call, body[op]], say: `${first ? "Drugi poziv" : code(B)}: ${code(`visitor.${m}("${b.text}")`)}. ${op === "reči" ? (b.kind === "slika" ? "Metoda je namerno prazna." : `Zbir je sada ${code(result(op, got))}.`) : `Dodaje se red ${code(md(b))}.`}` });
        first = false;
      }
      const lost = rows.filter((r) => r.b.kind === "citat").reduce((s, r) => s + words(r.b), 0);
      f.push({ at: rows.length, end: true, got: [...got], hl: ["pub trait Block {"], answer: result(op, got), say: op === "reči" && lost ? `Rezultat je ${code(result(op, got))}; niz provera je izgubio reči: ${code(lost)}. Posetilac bez metode ${code("quote")} se ne bi ni preveo.` : `Obilazak je gotov. Druga operacija ide kroz isti ${code("accept")}, i za nju se u delovima ne menja ništa.` });
      return f;
    },
    draw(f, { op, doc }) {
      const rows = flat(doc), st = seenUpTo(rows, f.at), T = op === "reči" ? "Words" : "Markdown", on = f.at >= 0 && !f.end;
      if (on) st[f.at] = "active";
      const m = [...tree(doc, st), ...box("acc", V.acc, on ? `${f.who}::accept` : "accept", { lines: [on ? (f.who === "Group" ? "za svako dete" : `visitor.${f.who.toLowerCase()}(…)`) : "1. vrsta dela"], state: on ? "active" : "ghost" }), mark.cell("V", V.vis.x, V.vis.y, V.vis.w, V.vis.h, "", {}), mark.text("Vt", V.vis.x + 12, V.vis.y + 24, `${T}: Visitor`, { size: 14, cls: "strong" })];
      KINDS.forEach((k, j) => m.push(mark.cell(`v${k}`, V.vis.x + 10, MY(j), V.vis.w - 20, 32, `fn ${K[k].m}`, { size: 13, state: f.m === k ? "active" : "idle" })));
      if (f.m) m.push(mark.link("call", 463, 77, 537, MY(KINDS.indexOf(f.m)) + 16, { arrow: true, state: "active" }));
      m.push(...output(V.out, op, f.got, { fresh: f.m ? f.got.length - 1 : -1, state: f.end ? "found" : "idle", title: op === "reči" ? "count" : "lines" }));
      m.push(...box("other", { x: 530, y: 250, w: 214, h: 62 }, op === "reči" ? "Markdown: Visitor" : "Words: Visitor", { lines: ["druga operacija", "isti accept"], state: f.end ? "seen" : "ghost" }));
      return m;
    },
  };

  // ---------- 3. enum i match ----------
  const ARMS = {
    "reči": [["naslov", "pasus", "citat"], ["slika"], ["grupa"]].map((k, i) => ({ k, t: ["Heading | Paragraph | Quote", "Image", "Group"][i], r: ["broj reči", "0", "zbir za decu"][i], h: ["Heading(t) | Paragraph(t) | Quote(t) => count(t),", "Image(_) => 0,", "Group(items) => items.iter().map(words).sum(),"][i] })),
    markdown: [["naslov", "Heading", '"# {text}"', 'Block::Heading(text) => vec![format!("# {text}")],'], ["pasus", "Paragraph", '"{text}"', "Block::Paragraph(text) => vec![text.clone()],"], ["citat", "Quote", '"> {text}"', 'Block::Quote(text) => vec![format!("> {text}")],'], ["slika", "Image", '"![{text}]"', 'Block::Image(text) => vec![format!("![{text}]")],'], ["grupa", "Group", "redovi dece", "Block::Group(items) => items.iter().flat_map(markdown).collect(),"]].map(([k, t, r, h]) => ({ k: [k], t, r, h })),
  };
  const matching = {
    id: "match", tab: "3. Enum i match", name: "Enum i match", file: "matching", title: "Spisak vrsta zna prevodilac", height: 330,
    time: "O(n)", space: "O(n + d)", best: true,
    lead: "Vrste su varijante jednog <code>enum</code>-a, a operacija je obična funkcija sa <code>match</code>. Predstavljanje nije potrebno, jer vrsta piše u vrednosti.",
    pro: "Najmanje koda; operacija je na jednom mestu i vraća vrednost; izostavljena vrsta je greška pri prevođenju", con: "Samo paket koji drži enum dodaje vrste; obilazak se ponavlja u svakoj operaciji",
    article: [
      ["Zašto visitor ovde nije potreban", `
        <p>Visitor rešava dva problema: kako spolja saznati vrstu dela, i kako naterati svaku operaciju da odgovori za sve vrste. U Rustu oba rešava <code>match</code>. Bira granu po varijanti, a prevodilac odbija <code>match</code> koji nije potpun, greškom <code>E0004</code>.</p>
        <p>Ostaje isti raspored koda: cela operacija je na jednom mestu, odvojena od podataka.</p>`],
      ["Jedno pravilo", `
        <p>Ne piši granu <code>_</code>. Ona kaže „sve što postoji i sve što će postojati“, i vraća tačno onaj propust iz prvog rešenja. Ako dve vrste imaju isti odgovor, spoji ih znakom <code>|</code>, kao u <code>words</code>.</p>`],
      ["Šta je dobijeno usput", `
        <p>Funkcija vraća vrednost. Nema posetioca koji se napravi, pošalje u obilazak i iz koga se zatim čita rezultat. Operacija kojoj treba nešto od roditelja, na primer dubina, dobije još jedan argument.</p>`],
      ["Šta se plaća", `
        <p>Red za <code>Group</code> stoji u obe funkcije. Kod dve operacije i jedne vrste sa decom to nije vredno pomena. Kod jezika sa osamdeset vrsta izraza, gde trideset njih ima decu, svaka funkcija bi bila dugačka uglavnom zbog obilaska. Tada se vraća visitor, sa podrazumevanim metodama koje obilaze.</p>`],
      ["Detalji u Rustu", `
        <p><code>Group(Vec&lt;Block&gt;)</code> sme da sadrži isti tip jer <code>Vec</code> drži elemente na heap-u. <code>items.iter().map(words)</code> prosleđuje samu funkciju, bez zatvorenja, jer <code>words</code> prima baš <code>&amp;Block</code>.</p>`],
    ],
    frames({ op, doc }) {
      const rows = flat(doc), arms = ARMS[op], got = [], f = [{ at: -1, got: [], hl: ["pub enum Block {"], say: `Ceo spisak vrsta je u jednom ${code("enum")}-u. Broj grana: ${code(arms.length)}, i zajedno pokrivaju sve.` }];
      for (const { b, i } of rows) {
        const kind = b.items ? "grupa" : b.kind, j = arms.findIndex((a) => a.k.includes(kind));
        if (!b.items) got.push(op === "reči" ? words(b) : md(b));
        f.push({ at: i, j, got: [...got], fresh: !b.items, hl: [arms[j].h], say: b.items ? "Grupa: ista funkcija za svako dete. Obilazak je ovde deo operacije." : op === "reči" ? (kind === "slika" ? `Slika ima svoju granu sa ${code("0")}. Napisana je, a ne podrazumevana.` : `${code(K[kind].T)} ide u prvu granu i daje ${code(words(b))}.`) : `Grana ${code(K[kind].T)} vraća ${code(md(b))}.` });
      }
      f.push({ at: rows.length, end: true, got: [...got], hl: [op === "reči" ? "pub fn words(block: &Block) -> usize {" : "pub fn markdown(block: &Block) -> Vec<String> {"], answer: result(op, got), say: `Rezultat ${op === "reči" ? `je ${code(result(op, got))}, ` : "je "}isti kao kod visitora, bez ${code("accept")} i bez posetioca. Kad stigne ${code("Table")}, prevodilac pokaže svaki ${code("match")} koji treba dopuniti.` });
      return f;
    },
    draw(f, { op, doc }) {
      const rows = flat(doc), st = seenUpTo(rows, f.at), arms = ARMS[op];
      if (f.at >= 0 && !f.end) st[f.at] = "active";
      const m = [...tree(doc, st), mark.text("mt", 280, 34, "match block", { size: 14, cls: "strong" })];
      arms.forEach((a, j) => m.push(...box(`a${j}`, { x: 280, y: 46 + j * 54, w: 250, h: 46 }, a.t, { size: 13, lines: [`=> ${a.r}`], state: f.j === j ? "active" : "idle" })));
      m.push(...output({ x: 566, y: 18, w: 178, h: 180 }, op, f.got, { fresh: f.fresh ? f.got.length - 1 : -1, state: f.end ? "found" : "idle" }));
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [], verdictTitle: "Izabrano: enum i match",
    verdict: () => `<p>Niz provera otpada jer citat ne broji i o tome ćuti. Visitor i enum su oba tačni i oba pokazuju izostavljenu vrstu pri prevođenju. Enum to postiže sa mnogo manje koda, i operacija je obična funkcija koja vraća rezultat.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad vrsta ima mnogo i skoro sve imaju decu, obilazak se prepisuje u svaku operaciju. Visitor sa gotovim obilaskom tada štedi najviše.</li>
      <li><b>Gde nema izbora:</b> ako podaci ne stoje kao stablo u memoriji, nego stižu redom iz čitača, nema nad čim da se napiše <code>match</code>. Tu se prosleđuje posetilac.</li>
      <li><b>Brzina nije merena.</b> Sva tri posete svaki deo jednom.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>provere tipa</th><th>visitor</th><th>enum i match</th></tr></thead><tbody>
        <tr><td>nova operacija (spisak slika)</td><td>nova funkcija</td><td>nov posetilac, četiri metode</td><td>nova funkcija</td></tr>
        <tr><td>nova vrsta (tabela)</td><td>svaka funkcija, po sećanju</td><td>tip, metoda u trait-u i u svakom posetiocu; prevodilac ih nabroji</td><td>varijanta i grana u svakom <code>match</code>-u; prevodilac ih nabroji</td></tr>
        <tr><td>nova operacija iz drugog paketa</td><td>može</td><td>može</td><td>može, dok enum nije <code>#[non_exhaustive]</code>; tada mora i granu <code>_</code></td></tr>
        <tr><td>nova vrsta iz drugog paketa</td><td>može, ali je operacije preskaču</td><td>samo ako se predstavi kao postojeća</td><td>ne može</td></tr>
        <tr><td>promena redosleda obilaska</td><td>svaka funkcija</td><td><code>Group::accept</code>, jednom</td><td>svaka funkcija</td></tr>
        <tr><td>operacija vraća grešku</td><td>menja se povratni tip</td><td>greška se čuva u polju, a obilazak ide dalje</td><td><code>Result</code> i znak <code>?</code></td></tr></tbody></table>`],
      ["Gde se visitor sreće u Rustu", `
        <p>Paket <code>syn</code> čita Rust kod u stablo sa vrlo mnogo vrsta čvorova. Njegov trait <code>Visit</code> ima metodu za svaku, sa podrazumevanim telom koje obilazi decu. Ko traži samo pozive funkcija napiše jednu metodu. Cena je ona iz zamki: o novoj vrsti čvora ne obavesti niko.</p>
        <p>Paket <code>serde</code> ima trait istog imena za drugi slučaj. Čitač JSON-a nailazi na brojeve, tekstove i nizove redom i javlja ih posetiocu, koji od njih pravi tvoj tip. Stabla u memoriji uopšte nema.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Metoda na svakom tipu</b> (<code>trait Block { fn words(&amp;self) }</code>). Ispravno je i prevodilac traži svaku vrstu, ali nova operacija menja sve tipove. Bolje je od svega ovde kad su operacije ustaljene, a vrste stalno dolaze, i iz drugih paketa.</li>
        <li><b>Izdvojen obilazak za enum</b>: funkcija <code>walk(block, &amp;mut impl FnMut(&amp;Block))</code>. Uklanja ponavljanje reda za grupu i dovoljna je za brojanje i skupljanje.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const S = { el: { x: 60, y: 20, w: 230, h: 66 }, q: { x: 60, y: 170, w: 230, h: 66 }, vi: { x: 470, y: 20, w: 230, h: 66 }, w: { x: 470, y: 170, w: 230, h: 66 } };
  const structure = {
    label: "Uloge u obrascu Visitor i dva poziva", height: 262,
    frames: () => [
      { on: ["el", "q"], say: "<b>Element</b>: <code>trait Block</code> sa jednom metodom <code>accept</code>. Svaka vrsta dela je implementira." },
      { on: ["vi", "w"], say: "<b>Visitor</b>: metoda za svaku vrstu. <b>ConcreteVisitor</b> je jedna operacija, sa svojim međurezultatom." },
      { on: ["q"], c: 1, say: "Prvi poziv bira po <b>delu</b>: dokument zove <code>accept</code>, a izvrši se onaj koji pripada citatu." },
      { on: ["q", "w"], c: 2, say: "Drugi poziv bira po <b>operaciji</b>: citat zove <code>quote</code>, a izvrši se onaj iz <code>Words</code>. Zajedno su izabrali jedno polje tabele." },
    ],
    draw(f) {
      const st = (k) => (f.on.includes(k) ? "active" : "idle");
      return [...box("el", S.el, "trait Block", { lines: ["accept(visitor)"], state: st("el") }), ...box("q", S.q, "Quote", { lines: ["visitor.quote(text)"], state: st("q") }), ...box("vi", S.vi, "trait Visitor", { lines: ["heading, paragraph", "quote, image"], state: st("vi") }), ...box("w", S.w, "Words", { lines: ["count += reči"], state: st("w") }),
        ...wire("i1", S.q, S.el, { state: "ghost" }), ...wire("i2", S.w, S.vi, { state: "ghost" }),
        ...(f.c ? [mark.text("c1", 194, 134, "1. accept", { size: 13, cls: "strong" })] : []),
        ...(f.c === 2 ? wire("c2", S.q, S.w, { state: "active", label: "2. quote(text)", labelDy: -12 }) : [])];
    },
  };
  const ways = {
    label: "Stigla je nova vrsta: ko prijavi praznu granu", height: 232,
    frames: () => [
      { n: 0, say: "U dokument se dodaje <code>Table</code>. Operacija <code>words</code> je napisana ranije i za nju ne zna." },
      { n: 1, say: "Niz provera se prevodi. Tabela padne u <code>else</code> i broji se kao nula." },
      { n: 2, say: "<code>match</code> sa granom <code>_</code> radi isto to. Sam <code>enum</code> nije dovoljan: grana <code>_</code> isključuje proveru." },
      { n: 3, say: "Trait <code>Visitor</code> je dobio metodu <code>table</code>, a <code>Words</code> je nema. Greška <code>E0046</code> navodi koja nedostaje." },
      { n: 4, say: "<code>match</code> bez grane <code>_</code> više nije potpun. Greška <code>E0004</code> navodi varijantu i red u kome nedostaje." },
    ],
    draw(f) {
      return [["niz provera sa else", "prevede se, broji 0", false], ["match sa granom _", "prevede se, broji 0", false], ["visitor bez fn table", "greška E0046", true], ["match bez grane _", "greška E0004", true]].flatMap(([a, b, ok], i) => {
        const L = { x: 24, y: 16 + i * 52, w: 300, h: 40 }, R = { x: 436, y: 16 + i * 52, w: 300, h: 40 }, shown = f.n > i;
        return [mark.cell(`l${i}`, L.x, L.y, L.w, L.h, a, { size: 14, state: f.n === i + 1 ? "active" : "idle" }), ...(shown ? [...wire(`w${i}`, L, R, { state: ok ? "found" : "compare" }), mark.cell(`r${i}`, R.x, R.y, R.w, R.h, b, { size: 14, state: ok ? "found" : "compare" })] : [])];
      });
    },
  };

  /** „naslov A; [pasus B; citat C]“ → spisak delova. */
  function parseDoc(text) {
    const parts = text.replace(/[[\]]/g, (c) => `;${c};`).split(";").map((t) => t.trim()).filter(Boolean), root = [], stack = [root];
    for (const t of parts) {
      const top = stack[stack.length - 1];
      if (t === "[") { const g = { items: [] }; top.push(g); stack.push(g.items); if (stack.length > 3) throw new Error("Grupa sme da bude najviše u još jednoj grupi."); continue; }
      if (t === "]") { if (stack.length === 1) throw new Error("Zagrada ] nema svoj par."); if (!top.length) throw new Error("Grupa ne sme da bude prazna."); stack.pop(); continue; }
      const [kind, ...rest] = t.split(/\s+/), body = rest.join(" ");
      if (!K[kind]) throw new Error(`„${kind}“ nije vrsta dela: ${KINDS.join(", ")}.`);
      if (!/^[\p{L} ]{1,14}$/u.test(body)) throw new Error(`Tekst uz „${kind}“ treba da ima od jednog do 14 slova.`);
      top.push({ kind, text: body });
    }
    if (stack.length > 1) throw new Error("Nedostaje zagrada ].");
    const rows = flat(root), leaves = rows.filter((r) => !r.b.items).length;
    if (!leaves || leaves > 5 || rows.length > 7) throw new Error("Za prikaz treba jedan do pet delova i najviše dve grupe.");
    return root;
  }

  LC.start({
    title: "Visitor", group: "Behavioral", home: "patterns/index.html", strict: true,
    summary: "Nova operacija nad skupom različitih tipova piše se kao jedna celina, bez izmene samih tipova.",
    input: {
      fields: [{ id: "op", label: "operacija", size: 9 }, { id: "doc", label: "dokument", size: 62 }],
      presets: [
        { label: "Brojanje reči", values: { op: "reči", doc: "naslov Pita sa sirom; [pasus umesi testo; citat polako peci]; slika pita" } },
        { label: "Isti dokument, Markdown", values: { op: "markdown", doc: "naslov Pita sa sirom; [pasus umesi testo; citat polako peci]; slika pita" } },
        { label: "Bez citata", values: { op: "reči", doc: "naslov Supa; pasus kuvaj dva sata; slika lonac" } },
        { label: "Grupa u grupi", values: { op: "reči", doc: "[naslov Hleb; [citat strpi se malo; pasus mesi]]" } },
      ],
      parse({ op, doc }) {
        const name = op.trim().toLowerCase();
        if (!OPS.includes(name)) throw new Error(`„${name}“ nije operacija: ${OPS.join(", ")}.`);
        return { op: name, doc: parseDoc(doc) };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)], leaf = () => ({ kind: pick(KINDS), text: pick(["so", "umesi testo", "peci pola sata", "hleb", "dodaj malo vode"].filter((t) => t.length <= 14)) });
        const doc = Array.from({ length: 1 + Math.floor(rnd() * 3) }, leaf);
        if (rnd() < 0.6) doc.splice(Math.floor(rnd() * (doc.length + 1)), 0, { items: rnd() < 0.4 ? [leaf(), { items: [leaf()] }] : [leaf(), leaf()] });
        return { op: pick(OPS), doc };
      },
      // Niz provera po opisu ne broji citate; sve ostalo mora da bude tačno.
      valid({ op, doc }, got, scene) {
        const leaves = [], walk = (list) => list.forEach((b) => (b.items ? walk(b.items) : leaves.push(b)));
        walk(doc);
        if (op === "markdown") return got === leaves.map((b) => ({ naslov: "# ", citat: "> ", slika: "![" })[b.kind] ?? "").map((p, i) => p + leaves[i].text + (leaves[i].kind === "slika" ? "]" : "")).join(" / ");
        const skip = scene.id === "provere" ? ["slika", "citat"] : ["slika"];
        return got === String(leaves.filter((b) => !skip.includes(b.kind)).flatMap((b) => b.text.split(" ")).length);
      },
    },
    scenes: [task, downcast, visitor, matching],
    compare,
    deep: {
      title: "Visitor, dublje",
      figures: { "Struktura": structure, "Rešenje": ways },
      article: [
        ["Problem", `
          <p>Postoji skup različitih tipova koji zajedno čine celinu: delovi dokumenta, čvorovi izraza, oblici na crtežu. Nad celinom se stalno smišljaju nove operacije: ispis, brojanje, provera, izvoz.</p>
          <p>Ako je svaka operacija metoda, tip pasusa vremenom zna za Markdown, štampu i statistiku, a za svaku novu želju se otvaraju svi tipovi. Ako je operacija spolja, mora nekako da sazna sa kojim tipom radi, i da ne izostavi nijedan.</p>`],
        ["Rešenje", `
          <p>Visitor pravi od operacije tip, sa po jednom metodom za svaku vrstu. Deo dokumenta dobija jednu jedinu metodu, <code>accept</code>, u kojoj pozove onu koja mu odgovara. Spisak vrsta time postaje spisak obaveznih metoda.</p>
          <p>U Rustu isti spisak može da bude <code>enum</code>. Slika pokazuje šta je od toga stvarno važno: da li prevodilac prijavi polje koje je ostalo prazno.</p>`],
        ["Analogija", `
          <p>Procenitelj obilazi ulicu. Stanari ne znaju ništa o proceni; na vratima kažu „ovo je pekara“ ili „ovo je stan“, a procenitelj za svaku vrstu ima svoj obrazac. Sutradan dođe vatrogasni inspektor. Vrata mu se otvaraju isto, samo su obrasci drugi. A kad se u ulici prvi put otvori bioskop, obojici treba nov obrazac.</p>`],
        ["Struktura", `
          <ul><li><b>Visitor</b>: trait sa metodom za svaku vrstu.</li>
          <li><b>ConcreteVisitor</b>: <code>Words</code> i <code>Markdown</code>.</li>
          <li><b>Element</b>: <code>trait Block</code> sa metodom <code>accept</code>.</li>
          <li><b>ConcreteElement</b>: <code>Heading</code>, <code>Paragraph</code>, <code>Quote</code>, <code>Image</code>, <code>Group</code>.</li>
          <li><b>ObjectStructure</b>: ceo dokument, koji je ovde spoljna grupa.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Vrste su ustaljene, a operacije se dodaju često.</li>
          <li>Vrsta je mnogo i obilazak je dugačak, pa vredi napisati ga jednom: prevodioci, alati za proveru koda, čitači dokumenata.</li>
          <li>Podaci stižu redom, bez stabla u memoriji, a primalac odlučuje šta će sa njima.</li></ul>
          <p>Ne primenjuje se kad držiš sve vrste u svom paketu i ima ih desetak. Tada je <code>enum</code> sa <code>match</code>-om kraći i jasniji. Ne primenjuje se ni kad se vrste stalno dodaju: tu je bolja metoda na tipu.</p>`],
        ["Kako se implementira", `
          <ol><li>Nacrtaj tabelu vrsta i operacija i proceni koja strana raste. Ako rastu vrste, stani ovde.</li>
          <li>Napiši trait sa metodom za svaku vrstu koja nešto nosi. Za grupu je dovoljan obilazak u njenom <code>accept</code>-u, osim ako operacija mora da zna gde grupa počinje i gde se završava.</li>
          <li>Metodama daj podatke (<code>&amp;str</code>), a ne ceo deo, dok ne zatreba više.</li>
          <li>Svaku operaciju napiši kao tip koji počinje sa <code>Default</code> i skuplja rezultat u poljima.</li>
          <li>Sakrij pravljenje posetioca u funkciju kao <code>words(block)</code>, da niko slučajno ne upotrebi isti dvaput.</li>
          <li>Ako uvodiš podrazumevane metode, upiši pored njih da nova vrsta time prestaje da se prijavljuje.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> cela operacija je na jednom mestu, i može da je napiše neko ko tipove ne sme da menja.</li>
          <li><b>Za:</b> posetilac nosi stanje kroz ceo obilazak, na primer broj poglavlja ili dubinu.</li>
          <li><b>Protiv:</b> nova vrsta menja trait, pa i svakog posetioca u tuđim paketima.</li>
          <li><b>Protiv:</b> metode vide samo ono što im deo preda. Ako operaciji zatreba više, menja se potpis za sve.</li>
          <li><b>Protiv:</b> tok se teško prati: iz posetioca u <code>accept</code>, pa nazad u posetioca.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../composite/index.html"><b>Composite</b></a> pravi stablo, a visitor radi nad njim. <code>Group</code> na ovoj stranici je composite.</li>
          <li><a href="../iterator/index.html"><b>Iterator</b></a> takođe obilazi, ali daje elemente istog tipa i prepušta pozivaocu petlju.</li>
          <li><a href="../interpreter/index.html"><b>Interpreter</b></a> ima stablo izraza; kad se nad njim traži više od računanja, operacije se pišu kao posetioci ili <code>match</code>.</li>
          <li><a href="../strategy/index.html"><b>Strategy</b></a> menja jedan postupak za jednu vrstu podatka. Visitor je postupak sa odgovorom za svaku vrstu.</li><li><a href="../../rust_patterns/enum_not_any/index.html"><b>Enum instead of Any</b></a>: kad se umesto posetioca vrsta pogađa kroz <code>dyn Any</code>, i kada to ipak treba.</li><li><a href="../../rust_patterns/control_flow/index.html"><b>ControlFlow for early exit</b></a>: posetilac koji sme da zaustavi obilazak.</li></ul>`],
        ["Više na refactoring.guru", `
          <p>Isti obrazac sa ilustracijama i primerima u drugim jezicima: <a href="https://refactoring.guru/design-patterns/visitor" target="_blank" rel="noopener">Visitor</a>.</p>`],
      ],
    },
  });
})();
