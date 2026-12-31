// Weak back references: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const reply = (free, input, late) => `fajl ${free ? "slobodan" : "zaključan"}${input.kept ? `; ${input.kept}: ${late}` : ""}`;

  // ---------- zajednički crtež ----------
  const MAIN = { x: 16, y: 126, w: 118, h: 56 }, DOC = { x: 196, y: 106, w: 190, h: 96 }, FILE = { x: 196, y: 252, w: 190, h: 40 };
  const rowY = (i) => 40 + i * 58, PAN = (i) => ({ x: 470, y: rowY(i), w: 130, h: 44 }), SIDE = (i) => ({ x: 646, y: rowY(i), w: 104, h: 44 });
  /** `panels[i]` je { gone, back, own, hot }: `own` je veza dokument ka panelu, a `back` veza nazad ("strong", "weak" ili ništa). */
  const board = (f, input) => {
    const m = [label("h1", 16, 26, "program"), label("h2", 196, 26, "dokument"), label("h3", 470, 26, "paneli"), label("h4", 646, 26, "sa strane")];
    m.push(...box("main", MAIN, "program", { lines: [f.main ? "drži dokument" : "zatvorio je"], state: f.main ? "idle" : "seen" }));
    if (f.main) m.push(...wire("wm", MAIN, DOC, { state: "idle" }));
    m.push(...box("doc", DOC, f.docTitle ?? input.doc, { lines: f.docLines, state: f.docState ?? "idle" }));
    m.push(...wire("wf", DOC, FILE, { state: f.locked ? "idle" : "ghost" }), mark.cell("file", FILE.x, FILE.y, FILE.w, FILE.h, f.locked ? "fajl: zaključan" : "fajl: slobodan", { size: 14, state: f.fileState ?? (f.locked ? "idle" : "found") }));
    f.panels.forEach((p, i) => {
      const b = PAN(i);
      m.push(mark.cell(`p${i}`, b.x, b.y, b.w, b.h, p.gone ? "nema ga" : input.panels[i], { size: 14, state: p.gone ? "ghost" : p.hot ? "active" : p.bad ? "compare" : "idle" }));
      if (p.own) m.push(...wire(`o${i}`, DOC, b, { shift: 7, state: p.hot === "own" ? "active" : p.bad ? "compare" : "idle" }));
      if (p.back) m.push(...wire(`b${i}`, b, DOC, { shift: 7, state: p.hot === "back" ? "active" : p.back === "weak" ? "ghost" : p.bad ? "compare" : "idle" }));
    });
    if (f.side != null) m.push(mark.cell("side", SIDE(f.side).x, SIDE(f.side).y, 104, 44, "prozor", { size: 14, state: f.sideState ?? "idle" }), ...(f.sideFree ? [] : wire("ws", SIDE(f.side), PAN(f.side), { state: f.sideState === "active" ? "active" : "idle" })));
    if (f.out) m.push(mark.cell("out", 16, 312, 734, 36, f.out[0], { size: 15, state: f.out[1] }));
    return m;
  };

  // ---------- 0. zadatak ----------
  const T_DOC = { x: 16, y: 96, w: 150, h: 64 }, T_PAN = (i) => ({ x: 256, y: 44 + i * 46, w: 120, h: 34 }), CLOSE = 634;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dokument i njegovi paneli trebaju jedno drugom", height: 330,
    lead: "Otvoren dokument ima nekoliko panela. Dokument mora da dođe do panela da bi ih osvežio, a panel do dokumenta da bi znao šta crta. Kad se dokument zatvori, njegov fajl mora da se otključa.",
    article: [
      ["Šta se tačno traži", `
        <ul><li><b>Osvežavanje.</b> Promeni se naslov, i dokument javlja svim panelima.</li>
        <li><b>Klik.</b> Sistem prozora zna samo panel na koji je kliknuto. Dokument ne zna, i ne može da ga prosledi.</li>
        <li><b>Zatvaranje.</b> Kad program pusti dokument, fajl mora odmah da bude slobodan za druge.</li>
        <li><b>Zakasneli klik.</b> Panel izdvojen u poseban prozor može da nadživi dokument. Tada klik ne sme ni da obori program ni da nacrta zatvoren dokument.</li></ul>`],
      ["Pravo pitanje: ko je vlasnik", `
        <p>„Treba mi“ i „držim ga u životu“ nisu ista stvar. Panelu <b>treba</b> dokument, ali dokument ne treba da postoji <b>zbog</b> panela. U jeziku sa sakupljačem smeća ta razlika se lako prećuti. U Rustu mora da se napiše, u tipu polja, i zato se o njoj odlučuje na početku.</p>`],
      ["Zašto fajl, a ne samo memorija", `
        <p>Vrednost koja se nikad ne oslobodi obično se predstavlja kao izgubljena memorija, što u kratkom programu niko ne primeti. Ali sa njom se nikad ne izvrši ni njen <code>drop</code>. Ovde <code>drop</code> otključava fajl, pa se greška vidi odmah: dokument je „zatvoren“, a niko ne može da ga otvori.</p>
        <p>Kako se brojači menjaju u memoriji, polje po polje, nacrtano je na strani <a href="../../memory/rc_counts/index.html">Rc, cycles and Weak</a>. Ovde se bira oblik.</p>`],
    ],
    frames(input) {
      const { doc, panels, kept } = input, n = panels.length, k = panels.indexOf(kept), f = [];
      f.push({ say: `Otvoren je ${code(doc)}, sa panelima: ${code(n)}. Dok je otvoren, fajl je zaključan, da ga ne bi menjao još neko.` });
      if (n) f.push({ down: true, say: `Neko promeni naslov. Dokument mora da dođe do svakog svog panela i kaže mu da se osveži.` });
      if (n) f.push({ down: true, up: true, say: `Neko klikne na panel. Sistem prozora zna samo za panel, pa <b>panel</b> mora da dođe do dokumenta. Strelice sada idu u oba smera.` });
      f.push({ down: true, up: true, life: 1, say: `Desno je vreme. ${n ? "Dokument i paneli nastaju zajedno, i po pravilu zajedno i nestaju, kad se dokument zatvori." : "Ovaj dokument nema panela, pa traje sam, dok ga program ne zatvori."}` });
      if (k >= 0) f.push({ down: true, up: true, life: 2, say: `Ali ${code(kept)} je izdvojen u poseban prozor, i još neko ga drži. On sme da <b>nadživi</b> dokument.` });
      f.push({ down: true, up: true, life: 3, answer: reply(true, input, "zatvoreno"), say: `Traži se: posle zatvaranja fajl je <b>slobodan</b>${k >= 0 ? `, a klik na ${code(kept)} kaže „zatvoreno“` : ""}. ${n ? "Veze u oba smera su neophodne. Pitanje je koja od njih drži." : "Bez panela je to lako; izaberi drugi primer da se pojave i veze."}` });
      return f;
    },
    draw(f, input) {
      const { panels, kept } = input, k = panels.indexOf(kept), last = 44 + Math.max(panels.length, 1) * 46;
      const m = [label("l1", 16, 28, "šta kome treba"), ...box("doc", T_DOC, input.doc, { lines: ["fajl zaključan"], state: f.down && !f.life ? "active" : "idle" })];
      panels.forEach((p, i) => {
        m.push(mark.cell(`p${i}`, 256, T_PAN(i).y, 120, 34, p, { size: 14, state: f.up && !f.life ? "active" : "idle" }));
        if (f.down) m.push(...wire(`d${i}`, T_DOC, T_PAN(i), { shift: 6, state: f.up ? "idle" : "active" }));
        if (f.up) m.push(...wire(`u${i}`, T_PAN(i), T_DOC, { shift: 6, state: f.life ? "idle" : "active" }));
      });
      if (f.life) {
        m.push(label("l2", 420, 28, "vreme"), label("l3", CLOSE, 28, "zatvaranje", { anchor: "middle" }), mark.link("cl", CLOSE, 36, CLOSE, last + 44, { state: "compare" }));
        panels.forEach((p, i) => m.push(mark.cell(`t${i}`, 420, T_PAN(i).y + 5, CLOSE - 426, 24, "", { state: "seen" })));
        m.push(label("l4", 256, last + 24, "dokument"), mark.cell("td", 420, last + 8, CLOSE - 426, 24, "", { state: "active" }));
        if (f.life > 1 && k >= 0) m.push(mark.cell("late", CLOSE + 6, T_PAN(k).y + 5, 104, 24, f.life > 2 ? "zatvoreno" : "klik?", { size: 13, state: f.life > 2 ? "found" : "compare" }));
        if (f.life > 2) m.push(mark.cell("free", CLOSE + 6, last + 8, 104, 24, "slobodan", { size: 13, state: "found" }));
      }
      return m;
    },
  };

  // ---------- 1. Rc u oba smera ----------
  const strong = {
    id: "krug", tab: "1. Rc u oba smera", name: "Rc u oba smera", file: "strong_refs", title: "Svako drži svakoga, pa niko ne nestaje", height: 364,
    lead: "Panelu treba dokument, dakle u panel ide <code>Rc&lt;Document&gt;</code>. Dokumentu trebaju paneli, dakle u dokument ide <code>Rc&lt;Panel&gt;</code>. Svaki red za sebe je razuman.",
    pro: "Panel uvek ima dokument; nema slučaja „više ga nema“ koji treba obraditi", con: "Dokument se posle zatvaranja nikad ne oslobodi, pa se ni drop nikad ne izvrši",
    article: [
      ["Kako se dođe do ovoga", `
        <p>Pozajmica <code>&amp;Document</code> u panelu ne prolazi, jer bi dokument tada pozajmljivao samog sebe. Kompajler to odbije, a <code>Rc</code> ukloni grešku. Usput se, neprimećeno, promeni i smisao: panel više ne <i>gleda</i> dokument, nego ga <i>poseduje</i>.</p>`],
      ["Zašto se ne vidi u probi", `
        <ul><li>Program ne pada, a svaki klik radi.</li>
        <li>Kompajler ne upozorava: curenje nije nebezbedno, samo je pogrešno.</li>
        <li>Test sa dokumentom bez panela prolazi, jer tada kruga nema (<code>no_panels_no_cycle</code>).</li></ul>
        <p>Najgore je što zakasneli klik izgleda <b>ispravno</b>: panel uredno nacrta naslov dokumenta koji je korisnik zatvorio.</p>`],
      ["Ručno raskidanje", `
        <p>Krug može da se preseče: <code>doc.panels.take()</code> isprazni spisak, pa dokument nestane kad nestanu i izvađeni paneli. Test <code>clearing_the_list_breaks_the_cycle</code> to potvrđuje. Mana je što svako mesto koje zatvara dokument mora toga da se seti, i kod ranog izlaza zbog greške. A panel sa strane i dalje drži fajl zaključan.</p>`],
      ["Detalji u Rustu", `
        <p>Panel traži gotov <code>Rc&lt;Document&gt;</code>, a dokument gotove panele. Zato se prvo napravi prazan dokument, pa se paneli dodaju naknadno, i spisak mora u <code>RefCell</code>, iako se posle otvaranja više ne menja. To je čest znak da su veze postavljene naopako.</p>`],
    ],
    frames(input) {
      const { doc, panels, kept } = input, n = panels.length, k = panels.indexOf(kept), f = [];
      const ps = [], snap = (o) => f.push({ main: true, locked: true, docLines: [`vlasnika: ${1 + ps.length}`], ...o, panels: panels.map((_, i) => ({ ...(ps[i] ?? { gone: true }), ...(o.each?.(i) ?? {}) })) });
      snap({ docState: "active", hl: ["let doc = Rc::new(Document {"], say: `Dokument nastaje prazan. Drži ga samo program, pa je vlasnik jedan.` });
      panels.forEach((p, i) => { ps[i] = { own: true, back: "strong" }; snap({ docState: "active", each: (j) => (j === i ? { hot: "back" } : {}), hl: ["doc: Rc::clone(&doc),"], say: i ? `Isto i za ${code(p)}: vlasnika je sada ${code(i + 2)}.` : `${code(p)} dobija <code>Rc</code> ka dokumentu, i ulazi u njegov spisak. Dokument sada ima još jednog vlasnika: sopstveni panel.` }); });
      const side = k >= 0 ? { side: k } : {};
      if (k >= 0) snap({ ...side, sideState: "active", hl: ['format!("{}: {}", self.kind, self.doc.title)'], out: [`${kept}: ${doc}`, "found"], say: `Izdvojen prozor drži ${code(kept)}. Klik na njega radi: panel nađe dokument i nacrta naslov.` });
      const free = n === 0;
      if (free) { snap({ main: false, locked: false, docTitle: "nema ga", docLines: ["vlasnika: 0"], docState: "ghost", hl: ["self.locked.set(false);"], answer: reply(true, input), out: [reply(true, input), "found"], say: `Bez panela nema ni kruga. Vlasnika je nula, <code>drop</code> se izvrši i fajl je slobodan. Zato ovakva greška prođe kroz najprostiji test.` }); return [f[0], { ...f[0], docState: "idle", say: `Panela nema, pa nema ni ko da drži dokument osim programa.` }, ...f.slice(1)]; }
      snap({ ...side, main: false, docLines: [`vlasnika: ${n}`], docState: "compare", hl: ["impl Drop for Document {"], say: `Program zatvara dokument i pušta svoju vezu. Vlasnika nije nula, nego ${code(n)}: to su njegovi paneli. <code>drop</code> se <b>ne izvršava</b>.` });
      const every = () => ({ bad: true });
      snap({ ...side, main: false, each: every, docLines: [`vlasnika: ${n}`], docState: "compare", fileState: "compare", hl: ["pub panels: RefCell<Vec<Rc<Panel>>>,"], say: `Panele drži dokument, a dokument drže paneli. Svako čeka da onaj drugi prvi ode, a fajl za to vreme ostaje zaključan.` });
      const answer = reply(false, input, doc);
      snap({ ...side, sideState: k >= 0 ? "active" : undefined, main: false, each: every, docLines: [`vlasnika: ${n}`], docState: "compare", fileState: "compare", out: [answer, "compare"], answer, hl: ["doc: Rc<Document>,"], say: k >= 0 ? `Zakasneli klik na ${code(kept)} i dalje crta ${code(doc)}, kao da je dokument otvoren. A i kad se taj prozor ugasi, krug ostaje, i fajl se ne otključa do kraja programa.` : `Do ovog dokumenta više ne vodi nijedna veza iz programa, a fajl ostaje zaključan dok se program ne ugasi.` });
      return f;
    },
    draw: board,
  };

  // ---------- 2. Weak nazad ----------
  const weak = {
    id: "weak", tab: "2. Weak nazad", name: "Weak nazad", file: "weak_back", title: "Dokument drži panele, a panel samo zna čiji je", height: 364, best: true,
    lead: "Odluka je: dokument je vlasnik. Panel dobija <code>Weak&lt;Document&gt;</code>, vezu koja ne produžava život. Pri svakom crtanju pita da li dokument još postoji.",
    pro: "Zatvaranje odmah oslobodi fajl, a zakasneli klik dobije jasan odgovor", con: "Svako korišćenje veze ima i granu „više ga nema“, i neko mora da odluči šta tada",
    article: [
      ["Ideja", `
        <p>Ista slika, iste dve veze, ali samo jedna drži. Pravilo za izbor: <b>jaka veza ide od onoga koji sme da ostane sam, ka onome koji bez njega nema smisla</b>. Dokument bez panela je i dalje dokument. Panel bez dokumenta nema šta da nacrta.</p>`],
      ["Šta radi upgrade", `
        <p><code>upgrade()</code> vraća <code>Option&lt;Rc&lt;Document&gt;&gt;</code>. Ako dokument postoji, funkcija <code>draw</code> na trenutak postane njegov vlasnik, pa dokument ne može da nestane usred crtanja. Na kraju funkcije taj privremeni vlasnik nestaje.</p>
        <p>Ako dokumenta nema, stiže <code>None</code>. To nije greška u programu, nego podatak: klik je zakasnio. <code>Option</code> mora da se otvori da bi se došlo do naslova, pa odluka o tom slučaju mora negde da piše.</p>`],
      ["Zašto new_cyclic", `
        <p>Panelu treba veza ka dokumentu koji još ne postoji. <code>Rc::new_cyclic</code> prvo zauzme mesto, zatvorenju da <code>&amp;Weak</code> ka njemu, pa tek onda na to mesto upiše dokument. Zato su paneli gotovi odmah, u istom izrazu, i spisak je običan <code>Vec</code>, bez <code>RefCell</code>.</p>
        <p>Za jaku vezu nazad <code>new_cyclic</code> ne može da posluži: daje samo <code>Weak</code>. Pokušaj da se u polje <code>Rc&lt;Document&gt;</code> upiše <code>me.clone()</code> je greška E0308, i nalazi se među testovima.</p>`],
      ["Zamke", `
        <ul><li><b>Sačuvan rezultat.</b> Ko vrednost iz <code>upgrade()</code> odloži u polje, opet je vlasnik, i sve je kao u prvom rešenju. Test <code>stored_upgrade_keeps_it_open</code>.</li>
        <li><b><code>upgrade().unwrap()</code>.</b> Radi dok neko ne zadrži panel duže od dokumenta. Tada zakasneli klik obori program.</li>
        <li><b><code>upgrade</code> unutar <code>new_cyclic</code></b> uvek vraća <code>None</code>, jer dokument još nije upisan.</li>
        <li><b>Niko ne drži.</b> Ako su obe veze <code>Weak</code>, panel nestane čim se napravi. Neko mora da bude vlasnik.</li></ul>`],
      ["Između niti", `
        <p>Isti oblik postoji i za više niti: <code>Arc</code>, <code>std::sync::Weak</code> i <code>Arc::new_cyclic</code>. Tu je privremeni vlasnik još važniji, jer dokument može da zatvori druga nit baš dok ova crta.</p>`],
    ],
    frames(input) {
      const { doc, panels, kept } = input, n = panels.length, k = panels.indexOf(kept), f = [];
      let ps = [];
      const snap = (o) => f.push({ main: true, locked: true, docLines: ["jakih veza: 1", `slabih veza: ${ps.filter((p) => p?.back).length}`], ...o, panels: panels.map((_, i) => ({ ...(ps[i] ?? { gone: true }), ...(o.each?.(i) ?? {}) })) });
      snap({ main: false, docTitle: "mesto", docLines: ["jakih veza: 0", "slabih veza: 0"], docState: "ghost", hl: ["Rc::new_cyclic(|me| {"], say: `<code>new_cyclic</code> prvo samo zauzme mesto. Dokumenta još nema, ali se zna gde će biti, pa <code>me</code> već može da pokazuje na njega.` });
      panels.forEach((p, i) => { ps[i] = { back: "weak" }; snap({ main: false, docTitle: "mesto", docLines: ["jakih veza: 0", `slabih veza: ${i + 1}`], docState: "ghost", each: (j) => (j === i ? { hot: "back" } : {}), hl: ["doc: me.clone(),"], say: i ? `${code(p)} dobija svoju kopiju iste slabe veze.` : `${code(p)} pamti čiji je, slabom vezom. Isprekidana strelica znači: znam gde je, ali ga ne držim.` }); });
      ps = panels.map(() => ({ own: true, back: "weak" }));
      snap({ docState: "active", hl: ["panels: kinds.iter().map(panel).collect(),"], say: `Dokument je upisan na svoje mesto${n ? ", zajedno sa gotovim panelima" : ", sa praznim spiskom"}. Jaka veza je jedna, i drži je program.` });
      const side = k >= 0 ? { side: k } : {};
      if (k >= 0) {
        snap({ ...side, sideState: "active", each: (i) => (i === k ? { hot: "back" } : {}), docLines: ["jakih veza: 2", `slabih veza: ${n}`], hl: ["match self.doc.upgrade() {"], say: `Klik na ${code(kept)}. <code>upgrade</code> nađe dokument, i <code>draw</code> je na trenutak drugi vlasnik.` });
        snap({ ...side, out: [`${kept}: ${doc}`, "found"], hl: ['Some(doc) => format!("{}: {}", self.kind, doc.title),'], say: `Naslov je nacrtan, funkcija je gotova, i jaka veza je opet samo jedna.` });
      }
      ps = panels.map((_, i) => (i === k ? { back: "weak" } : { gone: true }));
      snap({ ...side, main: false, locked: false, docTitle: "nema ga", docLines: ["jakih veza: 0", `slabih veza: ${k >= 0 ? 1 : 0}`], docState: "ghost", hl: ["self.locked.set(false);"], say: `Program pušta dokument. Jakih veza je nula, pa se <code>drop</code> izvrši i <b>fajl je slobodan</b>.${n ? ` ${k >= 0 ? "Paneli koje niko drugi ne drži nestaju sa njim." : "Sa dokumentom nestaju i svi paneli."}` : ""}` });
      const answer = reply(true, input, "zatvoreno");
      snap({ ...side, sideState: k >= 0 ? "active" : undefined, each: (i) => (i === k ? { hot: "back" } : {}), main: false, locked: false, docTitle: "nema ga", docLines: ["jakih veza: 0", `slabih veza: ${k >= 0 ? 1 : 0}`], docState: "ghost", out: [answer, "found"], answer, hl: ['None => format!("{}: zatvoreno", self.kind),'], say: k >= 0 ? `Zakasneli klik: ${code(kept)} postoji, jer ga drži prozor. <code>upgrade</code> vraća <code>None</code>, i panel to i kaže.` : `Nijedan panel nije ostao, pa grana ${code("None")} ovaj put nije ni zatrebala. Ipak je napisana, jer se do naslova dolazi samo kroz <code>Option</code>.` });
      return f;
    },
    draw: board,
  };

  // ---------- 3. bez veze nazad ----------
  const argument = {
    id: "argument", tab: "3. Bez veze nazad", name: "Dokument kao argument", file: "argument", title: "Ko crta panel, taj mu da i dokument", height: 364,
    lead: "Panel ne pamti čiji je. Dokument stiže kao argument u <code>draw</code>. Nema <code>Rc</code>, nema brojača, i nema šta da se zatvori u krug.",
    pro: "Obične vrednosti i pozajmice; zaboravljenu vezu nalazi kompajler, a ne korisnik", con: "Ko god zove panel mora da ima i dokument, a klik ga nema",
    article: [
      ["Kada je ovo najbolje", `
        <p>Kad svaki poziv ionako kreće od dokumenta: „osveži sve“, „sačuvaj“, „izbroj“. Tada je veza nazad suvišna: onaj ko je stigao do panela prošao je kroz dokument i još ga drži u ruci. Većina struktura „roditelj i deca“ u stvarnom kodu je takva, pa ovo probaj prvo.</p>`],
      ["Šta kompajler sada čuva", `
        <p>Paneli su polja dokumenta, a ne deljene vrednosti. Ko sačuva <code>&amp;doc.panels[0]</code> pa pusti dokument, dobija grešku E0505 pri prevođenju. Isti propust je u prvom rešenju bio zaključan fajl, a u drugom grana <code>None</code>.</p>`],
      ["Gde zapinje", `
        <p>Klik stiže sa strane i donosi samo ime panela. Funkcija <code>draw_kept</code> zato traži i <code>Option&lt;&amp;Document&gt;</code>. Neko iznad mora da vodi računa koji je dokument otvoren, i da ga donese do mesta gde klik stiže. Ako je to pet funkcija daleko, svih pet dobija još jedan argument.</p>`],
      ["Korak dalje: indeksi", `
        <p>Kad dokumenata ima više, umesto imena se nosi par brojeva: koji dokument i koji panel. Svi dokumenti su u jednom nizu, i tu je pitanje „postoji li još“ isto što i „ima li nečega na tom mestu“. Taj oblik je obrađen na strani <a href="../arena_indices/index.html">Arena indices instead of Rc&lt;RefCell&gt;</a>.</p>`],
    ],
    frames(input) {
      const { doc, panels, kept } = input, n = panels.length, k = panels.indexOf(kept), f = [];
      const all = (gone) => panels.map(() => (gone ? { gone: true } : { own: true }));
      const snap = (o) => f.push({ main: true, locked: true, docLines: ["jedan vlasnik"], panels: all(false), ...o });
      snap({ docState: "active", hl: ["panels: kinds.iter().map(panel).collect(),"], say: `Dokument i paneli nastaju u jednom potezu. Panela: ${code(n)}. Strelice idu samo od dokumenta ka panelima.` });
      snap({ hl: ["pub fn draw(&self, doc: &Document) -> String {"], panels: panels.map(() => ({ own: true, hot: "own" })), docLines: ["jedan vlasnik", "ide kao argument"], say: `Osvežavanje kreće od dokumenta, pa je dokument već u ruci. Panel ga dobije kao pozajmicu i zaboravi čim nacrta.` });
      const side = k >= 0 ? { side: k, sideFree: true } : {};
      if (k >= 0) snap({ ...side, sideState: "active", panels: panels.map((_, i) => ({ own: true, hot: i === k })), out: [`${kept}: ${doc}`, "found"], hl: ["all.find(|p| p.kind == kind).map(|p| p.draw(doc))"], say: `Prozor sa strane ne drži panel, nego samo ime ${code(kept)}. Uz klik neko mora da donese i dokument, pa se panel traži u njemu.` });
      snap({ ...side, main: false, locked: false, panels: all(true), docTitle: "nema ga", docLines: ["bez vlasnika"], docState: "ghost", hl: ["self.locked.set(false);"], say: `Program pušta dokument. Vlasnik je bio jedan, pa sa njim odmah nestaje sve: paneli, spisak i brava na fajlu.` });
      const answer = reply(true, input, "zatvoreno");
      snap({ ...side, sideState: k >= 0 ? "compare" : undefined, main: false, locked: false, panels: all(true), docTitle: "nema ga", docLines: ["bez vlasnika"], docState: "ghost", out: [answer, "found"], answer, hl: ['panel.unwrap_or_else(|| format!("{kind}: zatvoreno"))'], say: k >= 0 ? `Zakasneli klik donese ime, ali dokumenta nema: stiže ${code("None")}, i odgovor je tačan. Cena je što to „otvoren ili nije“ neko mora da nosi kroz sve pozive do ovde.` : `Kad klikova sa strane nema, ovo je najkraće tačno rešenje. Ni ${code("Weak")} ni ${code("Rc")} tada ne donose ništa.` });
      return f;
    },
    draw: board,
  };

  const compare = {
    verdictTitle: "Izabrano: Weak nazad",
    verdict: () => `<p><code>Rc</code> u oba smera otpada: dokument se nikad ne zatvori. Ostala dva su tačna, a odlučuje <b>odakle poziv kreće</b>. Ovde klik stiže pravo u panel, pa panel mora sam da nađe dokument.</p>
      <ul><li><b>Gde izabrano gubi:</b> ako svaki poziv kreće od dokumenta, veza nazad je suvišna. Treće rešenje tada nema <code>Rc</code>, nema granu <code>None</code>, a pogrešnu upotrebu prijavi kompajler. Probaj prvo njega.</li>
      <li><b>Znak da ti treba <code>Weak</code>:</b> događaj, povratni poziv ili drugi prozor drži dete, a o roditelju ne zna ništa.</li>
      <li><b>Brzina nije merena.</b> <code>upgrade</code> poveća i smanji brojač, a ovde se zove jednom po kliku.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>Rc u oba smera</th><th>Weak nazad</th><th>argument</th></tr></thead><tbody>
        <tr><td>klik stiže samo u panel</td><td>ništa</td><td>ništa</td><td>dokument mora da se donese do tog mesta</td></tr>
        <tr><td>panel sme da nadživi dokument</td><td>dokument ostaje sa njim</td><td>već obrađeno, <code>None</code></td><td>ne može; čuva se samo ime</td></tr>
        <tr><td>naslov sme da se menja</td><td>polje u <code>RefCell</code></td><td>polje u <code>RefCell</code></td><td>običan <code>&amp;mut</code></td></tr>
        <tr><td>panel se dodaje dok je dokument otvoren</td><td>ništa</td><td>spisak u <code>RefCell</code>, veza iz <code>Rc::downgrade</code></td><td><code>push</code> kroz <code>&amp;mut</code></td></tr>
        <tr><td>crtanje iz druge niti</td><td><code>Arc</code>, a krug ostaje</td><td><code>Arc</code> i <code>sync::Weak</code></td><td><code>Arc</code> samo za oznaku na fajlu</td></tr></tbody></table>`],
      ["Tri pitanja pre izbora", `
        <ol><li><b>Da li dete zaista mora samo da nađe roditelja?</b> Ako ne mora, argument.</li>
        <li><b>Ko sme da ostane sam?</b> On je vlasnik, i od njega ide jaka veza.</li>
        <li><b>Šta da uradi dete kad roditelja nema?</b> Ako na to nema smislenog odgovora, možda je smer vlasništva pogrešan.</li></ol>`],
      ["Iz standardne biblioteke", `
        <p>Dokumentacija za <code>Rc::new_cyclic</code> kao primer daje strukturu koja čuva <code>Weak</code> ka samoj sebi, da bi iz <code>&amp;self</code> mogla da napravi nov <code>Rc</code>. To je ista veza nazad, samo do sebe.</p>
        <p>Uvod u <code>std::rc</code> ima primer sa obrnutom odlukom od naše: <code>Gadget</code> drži svog <code>Owner</code>-a kroz <code>Rc</code>, a <code>Owner</code> spisak svojih predmeta čuva kao <code>Weak</code>. Vlasnik u priči ne mora da bude vlasnik u memoriji; važno je samo da neko jeste, i da je jedan smer slab. Još jedan primer iste odluke je spisak slušalaca: na strani <a href="../../patterns/observer/index.html">Observer</a> izvor čuva <code>Weak</code> ka slušaocima, jer izvor nije njihov vlasnik.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Sirov pokazivač nazad.</b> Bez brojača i bez pitanja, ali i bez zaštite: zakasneli klik bi čitao oslobođenu memoriju.</li>
        <li><b>Metoda <code>close</code> koja prazni spisak.</b> Varijanta prvog rešenja; opisana je tamo, sa testom.</li>
        <li><b>Kanal umesto veze.</b> Panel samo pošalje „kliknut sam“, a ko sluša, taj ima dokument. Vidi <a href="../channels/index.html">Channels instead of shared state</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const cyclic = {
    label: "Rc::new_cyclic, korak po korak", height: 250,
    frames: () => [
      { s: 0, w: 0, v: "još prazno", say: "<code>Rc::new_cyclic</code> prvo zauzme mesto za brojače i za dokument. Dokumenta još nema, i jakih veza je nula." },
      { s: 0, w: 0, v: "još prazno", me: "me", say: "Zatvorenje dobija <code>me</code>, slabu vezu ka tom mestu. Adresa je već konačna i neće se menjati." },
      { s: 0, w: 0, v: "još prazno", me: "None", bad: true, say: "Zamka: <code>me.upgrade()</code> ovde vraća <code>None</code>. Da vrati dokument, neko bi čitao vrednost koja nije upisana." },
      { s: 0, w: 2, v: "još prazno", me: "me", kids: true, say: "Ali <code>me.clone()</code> sme da se sačuva. Dva panela su gotova pre dokumenta kome pripadaju." },
      { s: 1, w: 2, v: "Document", kids: true, say: "Zatvorenje vrati dokument, on se upiše na mesto, i jaka veza postaje jedna. Od sada <code>upgrade</code> iz panela uspeva." },
    ],
    draw(f) {
      const B = { x: 280, y: 60, w: 220, h: 130 }, K = (i) => ({ x: 590, y: 62 + i * 76, w: 130, h: 48 }), M = { x: 40, y: 98, w: 140, h: 54 };
      const m = [label("l", 280, 48, "mesto na heap-u"), mark.cell("b", B.x, B.y, B.w, B.h, "", { state: f.s ? "found" : "idle" }),
        mark.cell("s", 292, 74, 92, 34, `jakih: ${f.s}`, { size: 13, state: f.s ? "found" : "idle" }), mark.cell("w", 394, 74, 94, 34, `slabih: ${f.w}`, { size: 13, state: f.w ? "active" : "idle" }),
        mark.cell("v", 292, 124, 196, 50, f.v, { size: 15, state: f.s ? "found" : "ghost" })];
      if (f.me) m.push(...box("me", M, f.bad ? "me.upgrade()" : "me", { lines: [f.bad ? "None" : "zatvorenje"], state: f.bad ? "compare" : "active" }), ...wire("wme", M, B, { state: f.bad ? "compare" : "ghost" }));
      if (f.kids) [0, 1].forEach((i) => m.push(...box(`k${i}`, K(i), `panel ${i + 1}`, { lines: ["slaba veza"], state: f.s ? "idle" : "active" }), ...wire(`wk${i}`, K(i), B, { state: "ghost" })));
      return m;
    },
  };
  const owners = {
    label: "Ista dva predmeta, četiri odluke o vlasništvu", height: 250,
    frames: () => [
      { down: "idle", up: "ghost", ends: "program zatvori dokument", say: "<b>Dokument drži panele.</b> Nestaje kad ga program pusti, ma koliko panela imao. To je izbor sa ove stranice." },
      { up: "idle", down: "ghost", ends: "nestane poslednji panel", say: "<b>Paneli drže dokument.</b> Kao kartice u pregledaču: kad se zatvori poslednja, nestaje i dokument. I ovo je ispravno, ako se baš to želi." },
      { up: "compare", down: "compare", ends: "nikad", bad: true, say: "<b>Drže se međusobno.</b> Niko nije odlučio, pa dokument ne nestaje. Ovo nije treći izbor, nego izostanak izbora." },
      { down: "idle", ends: "program zatvori dokument", say: "<b>Veze nazad nema.</b> Dokument stiže kao argument. Kad god može ovako, prethodna tri pitanja ne moraju ni da se postave." },
    ],
    draw(f) {
      const D = { x: 120, y: 60, w: 170, h: 70 }, P = (i) => ({ x: 470, y: 36 + i * 74, w: 150, h: 48 });
      const m = [...box("d", D, "dokument", { lines: ["drop: otključaj"], state: f.bad ? "compare" : "active" })];
      [0, 1].forEach((i) => {
        m.push(mark.cell(`p${i}`, P(i).x, P(i).y, P(i).w, P(i).h, `panel ${i + 1}`, { size: 14, state: "idle" }));
        if (f.down) m.push(...wire(`dn${i}`, D, P(i), { shift: 8, state: f.down }));
        if (f.up) m.push(...wire(`up${i}`, P(i), D, { shift: 8, state: f.up }));
      });
      m.push(label("e", 120, 196, "fajl se otključava kad"), mark.cell("ev", 120, 206, 500, 34, f.ends, { size: 15, state: f.bad ? "compare" : "found" }));
      return m;
    },
  };

  const NAMES = ["naslov", "sadržaj", "pregled", "beleške", "istorija"];
  LC.start({
    title: "Weak back references", group: "Ownership and borrowing", home: "rust_patterns/index.html", strict: true,
    summary: "Roditelj drži decu, a dete do roditelja ima slabu vezu: krug ne nastaje, i zatvaranje zaista zatvori.",
    input: {
      fields: [{ id: "doc", label: "dokument", size: 12 }, { id: "panels", label: "paneli", size: 32 }, { id: "kept", label: "izdvojen panel", size: 10 }],
      presets: [
        { label: "Izdvojen pregled", values: { doc: "ugovor", panels: "naslov, sadržaj, pregled", kept: "pregled" } },
        { label: "Niko sa strane", values: { doc: "ugovor", panels: "naslov, sadržaj", kept: "" } },
        { label: "Jedan panel", values: { doc: "račun", panels: "pregled", kept: "pregled" } },
        { label: "Četiri panela", values: { doc: "roman", panels: "naslov, sadržaj, beleške, istorija", kept: "naslov" } },
        { label: "Bez panela", values: { doc: "beleška", panels: "", kept: "" } },
      ],
      parse({ doc, panels, kept }) {
        const name = /^[\p{L}\d]{1,10}$/u, list = panels.split(/[\s,]+/).filter(Boolean), d = doc.trim(), k = kept.trim();
        if (!name.test(d)) throw new Error("Ime dokumenta ima 1 do 10 slova ili cifara.");
        const bad = list.find((p) => !name.test(p));
        if (bad) throw new Error(`„${bad}“: ime panela ima najviše 10 slova ili cifara.`);
        if (list.length > 4) throw new Error("Za prikaz najviše četiri panela.");
        if (new Set(list).size < list.length) throw new Error("Svaki panel navedi jednom.");
        if (k && !list.includes(k)) throw new Error(`Izdvojen može da bude samo neki od navedenih panela, a „${k}“ nije među njima.`);
        return { doc: d, panels: list, kept: k };
      },
      random(rnd) {
        const start = Math.floor(rnd() * 5), panels = Array.from({ length: Math.floor(rnd() * 5) }, (_, i) => NAMES[(start + i) % 5]);
        return { doc: rnd() < 0.5 ? "ugovor" : "spisak", panels, kept: panels.length && rnd() < 0.6 ? panels[Math.floor(rnd() * panels.length)] : "" };
      },
      // Krug postoji tek kad ima bar jednog panela; od prvog rešenja se tada i traži da ostavi fajl zaključan.
      valid({ doc, panels, kept }, answer, scene) {
        const stuck = scene.id === "krug" && panels.length > 0, parts = answer.split("; ");
        return parts[0] === (stuck ? "fajl zaključan" : "fajl slobodan") && (kept ? parts.length === 2 && parts[1] === `${kept}: ${stuck ? doc : "zatvoreno"}` : parts.length === 1);
      },
    },
    scenes: [task, strong, weak, argument],
    compare,
    deep: {
      title: "Weak back references, dublje",
      figures: { "Struktura": cyclic, "Rešenje": owners },
      article: [
        ["Problem", `
          <p>Dve vrednosti trebaju jedna drugoj, a nastaju i nestaju u različito vreme. Najkraći put do programa koji se prevodi je da svaka dobije <code>Rc</code> ka drugoj. Time je pitanje „ko je čiji“ preskočeno, a ne rešeno, i vrati se kao vrednost koja se nikad ne oslobodi.</p>`],
        ["Rešenje", `
          <p>Izaberi <b>jednog</b> vlasnika. Od njega idu jake veze, a sve nazad i popreko su <code>Weak</code>, ili ih nema. Slika pokazuje iste predmete sa četiri različite odluke; razlika se vidi samo u odgovoru na pitanje kad se fajl otključava.</p>`],
        ["Analogija", `
          <p>Zakup stana i broj telefona. Ugovor o zakupu te obavezuje: dok ga imaš, stan je tvoj. Broj telefona stanodavca te ne obavezuje ni na šta, ali možeš da pozoveš. Ako se neko javi, dobro je. Ako broj više ne postoji, i to je odgovor. Kad bi svako ko ima nečiji broj time imao i zakup, niko ne bi mogao da se odseli.</p>`],
        ["Struktura", `
          <ul><li><b>Vlasnik</b>: <code>Document</code>, drži <code>Vec&lt;Rc&lt;Panel&gt;&gt;</code>. Ako panele niko sa strane ne drži, dovoljan je <code>Vec&lt;Panel&gt;</code> i <code>Rc</code> samo oko dokumenta.</li>
          <li><b>Dete</b>: <code>Panel</code>, polje <code>doc: Weak&lt;Document&gt;</code>, i privatno je. Spolja se vidi samo <code>draw</code>, pa grana <code>None</code> stoji na jednom mestu.</li>
          <li><b>Posrednik pri pravljenju</b>: <code>Rc::new_cyclic</code>, prikazan na slici.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Dete prima događaje sa strane i mora samo da nađe roditelja: paneli, kontrole, povratni pozivi, sesije u sobi.</li>
          <li>Neko treći sme da zadrži dete duže nego što roditelj živi.</li>
          <li>Spisak slušalaca ili keš koji ne sme da produži život onome što pamti.</li></ul>
          <p>Ne primenjuje se kad roditelj ionako stiže kao argument, ni kad se veze stalno prevezuju kao u grafu. Za graf su bolji <a href="../arena_indices/index.html">indeksi u jednom nizu</a>.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Nacrtaj strelice „treba mu“ i kod svake napiši: da li sme da ga drži u životu?</li>
          <li>Obriši svaku strelicu nazad koja može da postane argument.</li>
          <li>Preostale nazad pretvori u <code>Weak</code>. Ako dete nastaje zajedno sa roditeljem, koristi <code>new_cyclic</code>; ako nastaje kasnije, <code>Rc::downgrade</code>.</li>
          <li>Odluči šta dete radi kad <code>upgrade</code> vrati <code>None</code>: poruka, ništa, ili greška kroz <code>?</code>.</li>
          <li>Napiši test koji pusti roditelja i proveri <code>weak.upgrade().is_none()</code>. Program sa krugom inače radi, pa ga ostali testovi lako propuste.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> <code>drop</code> roditelja se izvrši tačno kad ga vlasnik pusti, pa sme da drži fajl, vezu ili bravu.</li>
          <li><b>Za:</b> iz tipa polja se čita ko je vlasnik, bez komentara.</li>
          <li><b>Protiv:</b> svako čitanje kroz vezu nazad ima dve grane.</li>
          <li><b>Protiv:</b> mesto na heap-u se vraća tek kad nestane i poslednja slaba veza. Vrednost je već uništena, ali njen prostor čeka.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../../memory/rc_counts/index.html"><b>Rc, cycles and Weak</b></a>: isti krug, nacrtan u memoriji, sa brojačima.</li>
          <li><a href="../arena_indices/index.html"><b>Arena indices instead of Rc&lt;RefCell&gt;</b></a>: stablo foldera u kome su sve veze brojevi.</li>
          <li><a href="../raii_guard/index.html"><b>RAII guard instead of manual cleanup</b></a>: zašto je važno da se <code>drop</code> zaista izvrši.</li>
          <li><a href="../interior_mutability/index.html"><b>Interior mutability behind a shared reference</b></a>: kad deljeno polje mora i da se menja.</li>
          <li><a href="../../concepts/weak.html"><b>Weak</b></a> i <a href="../../concepts/rc-i-refcell.html"><b>Rc i RefCell</b></a>: sami tipovi, sa primerima iz zadataka.</li><li><a href="../../memory/rc_new_cyclic/index.html"><b>Rc::new_cyclic</b></a>: isto pravljenje korak po korak u memoriji, i zašto <code>upgrade</code> tada vraća <code>None</code>.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/rc/struct.Rc.html#method.new_cyclic" target="_blank" rel="noopener">Rc::new_cyclic</a>, <a href="https://doc.rust-lang.org/std/rc/struct.Weak.html" target="_blank" rel="noopener">std::rc::Weak</a> i <a href="https://doc.rust-lang.org/book/ch15-06-reference-cycles.html" target="_blank" rel="noopener">Reference Cycles Can Leak Memory</a>.</p>`],
      ],
    },
  });
})();
