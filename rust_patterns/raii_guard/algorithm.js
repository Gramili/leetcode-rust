// RAII guard instead of manual cleanup: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const ERR = { empty: "PoolEmpty", unknown: "Unknown", few: "TooFew" };
  const SHORT = { empty: "nema veze", unknown: "nepoznat", few: "premalo" };
  const total = (done, free) => `uspelo: ${done}, slobodnih veza: ${free}`;

  /** Svi zahtevi redom, kao u src: skup je stek veza, a `leaks` znači da izlaz sa greškom ne vrati vezu. */
  const trace = ({ size, stock, orders }, leaks) => {
    const idle = Array.from({ length: size }, (_, i) => size - i), now = stock.map((s) => ({ ...s })), lost = [], res = [], steps = [];
    for (const { name, qty } of orders) {
      const item = now.find((s) => s.name === name), had = item?.qty, before = { stock: now.map((s) => ({ ...s })), lost: [...lost], res: [...res] };
      const id = idle.at(-1) ?? null, kind = id == null ? "empty" : had == null ? "unknown" : had < qty ? "few" : "ok";
      if (kind === "ok") item.qty -= qty;
      if (id != null && leaks && kind !== "ok") { idle.pop(); lost.push(id); }
      res.push({ ok: kind === "ok", text: kind === "ok" ? `ostaje ${item.qty}` : SHORT[kind] });
      steps.push({ name, qty, had, id, kind, left: item?.qty, fine: had != null && had >= qty, out: kind === "ok" ? `Ok(${item.qty})` : `Err(${ERR[kind]})`, before, after: { stock: now.map((s) => ({ ...s })), lost: [...lost], res: [...res] } });
    }
    return { steps, free: idle.length, done: res.filter((r) => r.ok).length, lost: lost.length, end: steps.at(-1).after };
  };

  // ---------- zajednički crtež ----------
  /** Gore skup i stanje, dole zahtevi sa ishodom. Sredina je drugačija za svako rešenje. */
  const frame = (f, input) => {
    const m = [label("ls", 8, 22, "skup veza"), label("lt", 420, 22, "stanje u magacinu"), label("lz", 8, 285, "zahtevi")];
    for (let id = 1; id <= input.size; id++) {
      const lost = f.lost.includes(id), used = f.used === id;
      m.push(...box(`v${id}`, { x: 8 + (id - 1) * 96, y: 30, w: 88, h: 46 }, `veza ${id}`, { lines: [lost ? "izgubljena" : used ? "u upotrebi" : "slobodna"], state: lost ? "compare" : used ? "active" : "idle" }));
    }
    f.stock.forEach((s, i) => m.push(mark.cell(`s${i}`, 420 + i * 112, 34, 104, 38, `${s.name} ${s.qty}`, { size: 13, state: f.touch === s.name ? (f.wrote ? "found" : "active") : "idle" })));
    input.orders.forEach((o, i) => {
      const r = f.res[i];
      m.push(mark.cell(`z${i}`, 8 + i * 125, 292, 118, 32, `${o.name} ${o.qty}`, { size: 13, sub: r?.text ?? "", state: r ? (r.ok ? "found" : "compare") : i === f.cur ? "active" : "idle" }));
    });
    return m;
  };
  /** Kutija za povratnu vrednost ispod mesta izlaza; `cx` je sredina strelice. */
  const exit = (cx, from, text, ok) => [
    ...box("exit", { x: Math.min(602, Math.max(8, cx - 75)), y: 236, w: 150, h: 34 }, text, { state: ok ? "found" : "compare" }),
    mark.link("out", cx, from + 2, cx, 233, { arrow: true, state: ok ? "active" : "compare" }),
  ];
  const stepState = (f, i) => (f.step < 0 ? "idle" : i < f.step ? "seen" : i === f.step ? (f.fail ? "compare" : "active") : "idle");
  const HINT = ["iz skupa", "koliko ima", "ima dovoljno?", "novo stanje"];
  /** Red ispod imena koraka: podatak iz tekućeg zahteva, ili opis. */
  const note = (f, i) => {
    const s = f.s;
    if (!s || f.step < i) return HINT[i];
    if (i === 0) return s.id == null ? "prazan" : `veza ${s.id}`;
    if (i === 1) return s.had == null ? "nema artikla" : `ima ${s.had}`;
    if (i === 2) return s.kind === "few" ? `${s.had} < ${s.qty}` : "ima dovoljno";
    return `piše ${s.left}`;
  };

  // ---------- 0. zadatak ----------
  const COLS = ["uzmi vezu", "čitaj stanje", "proveri", "upiši", "vrati vezu"], colX = (i) => 152 + i * 122;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Veza koja mora da se vrati na svakom izlazu", height: 340,
    lead: "Broj veza ka bazi je ograničen, pa se pozajmljuju iz skupa i vraćaju. Zahtev može da se završi na nekoliko mesta, a veza mora da se vrati na svakom od njih.",
    article: [
      ["Šta se tačno traži", `
        <p>Zahtev kao <code>cigla 30</code> traži da se iz magacina izda 30 komada. Za to mu treba veza: uzme je iz skupa, pročita stanje, proveri da li ima dovoljno i upiše novo stanje. Ako artikla nema ili je količina prevelika, zahtev se odbija sa razlogom.</p>
        <p>Posle svakog zahteva, uspešnog ili ne, u skupu mora da bude <b>isto onoliko slobodnih veza</b> koliko i pre njega.</p>`],
      ["Zašto skup uopšte ima granicu", `
        <p>Baza prima ograničen broj istovremenih veza, a otvaranje nove traje. Zato program otvori nekoliko, pa ih zahtevi koriste naizmenično. Isti oblik imaju i dozvole za istovremene pozive, privremeni fajlovi na disku i zaključane brave: nešto se uzme, kratko koristi i <b>mora</b> da se vrati.</p>`],
      ["Šta je ovde zaista teško", `
        <p>Ne uzimanje i ne vraćanje, nego broj puteva između njih. Funkcija ima tri izlaza sa vezom u ruci: nepoznat artikal, premala količina i uspešan kraj. Svaka nova provera dodaje još jedan. A greška u vraćanju se ne vidi tamo gde je napravljena: zahtev koji je izgubio vezu dobije svoj uredan odgovor, a strada neki kasniji, potpuno ispravan zahtev.</p>`],
    ],
    frames(input) {
      const t = trace(input, false), f = [];
      f.push({ rows: 0, say: `Skup ima veza: ${code(input.size)}. Svaki zahtev prolazi kroz istih pet koraka, sleva nadesno, ako ga ništa ne zaustavi.` });
      t.steps.forEach((s, i) => f.push({ rows: i + 1, say: s.kind === "ok" ? `${code(`${s.name} ${s.qty}`)} prolazi sve korake. U magacinu ostaje ${code(s.left)}, i veza se vraća.`
        : s.kind === "unknown" ? `${code(s.name)} ne postoji u magacinu. Zahtev staje kod čitanja, ali <b>vezu već drži</b>, pa do poslednje kolone ipak mora.`
          : `Traži se ${code(s.qty)}, a ima ${code(s.had)}. Zahtev staje kod provere i opet drži vezu. Upis se preskače, vraćanje ne sme.` }));
      const outs = new Set(t.steps.map((s) => s.kind)).size;
      f.push({ rows: t.steps.length, all: true, say: `Pogledaj poslednju kolonu: puna je u svakom redu. Broj različitih mesta na kojima su ovi zahtevi izašli: ${code(outs)}. Vraćanje je obavezno na svakom.` });
      f.push({ bars: 3, say: `Šta ako jedan izlaz zaboravi na vraćanje? Neka skup ima 10 veza i neka na taj izlaz ode <b>svaki stoti</b> zahtev. Posle 400 zahteva veza je 6, i niko ništa ne primećuje.` });
      f.push({ bars: 6, answer: total(t.done, t.free), say: `Posle 1000 zahteva skup je prazan, i od tada se odbija <b>svaki</b> zahtev, i ispravan. Test sa nekoliko zahteva ovo ne vidi. Za ove zahteve ispravan ishod je ${code(total(t.done, t.free))}.` });
      return f;
    },
    draw(f, input) {
      if (f.bars) {
        const m = [label("lb", 24, 30, "slobodnih veza, kad svaki stoti zahtev izgubi jednu")];
        for (let i = 0; i < f.bars; i++) {
          const n = 10 - 2 * i, h = n * 20, x = 40 + i * 118;
          if (n) m.push(mark.cell(`b${i}`, x, 280 - h, 84, h, "", { state: n > 4 ? "seen" : "compare" }));
          m.push(mark.text(`n${i}`, x + 42, 270 - h, n, { anchor: "middle", size: 18, cls: "strong" }), mark.text(`x${i}`, x + 42, 304, `${i * 200}`, { anchor: "middle", size: 14 }));
        }
        m.push(label("lx", 40, 328, "obrađenih zahteva"));
        return m;
      }
      const t = trace(input, false), m = COLS.map((c, i) => label(`h${i}`, colX(i) + 55, 30, c, { anchor: "middle", size: 13 }));
      input.orders.forEach((o, i) => {
        const y = 44 + i * 44, s = t.steps[i], on = i === f.rows - 1 && !f.all, done = i < f.rows;
        m.push(mark.cell(`r${i}`, 16, y, 120, 34, `${o.name} ${o.qty}`, { size: 13, state: on ? "active" : done ? "seen" : "idle" }));
        if (!done) return;
        const stop = s.kind === "unknown" ? 1 : s.kind === "few" ? 2 : 4;
        const cells = [`veza ${s.id}`, s.had == null ? "nema ga" : `ima ${s.had}`, s.had >= o.qty ? "dovoljno" : "premalo", `piše ${s.left}`];
        cells.slice(0, stop + 1).forEach((c, k) => m.push(mark.cell(`c${i}_${k}`, colX(k), y, 110, 34, c, { size: 13, state: k === stop ? "compare" : on ? "active" : "seen" })));
        m.push(mark.cell(`c${i}_4`, colX(4), y, 106, 34, "nazad", { size: 13, state: f.all ? "active" : "found" }));
        if (stop < 4) m.push(mark.link(`j${i}`, colX(stop) + 112, y + 17, colX(4) - 3, y + 17, { arrow: true, state: "compare" }));
      });
      return m;
    },
  };

  // ---------- 1. ručno ----------
  const M = (i) => ({ x: 8 + i * 154, y: 110, w: 128, h: 52 });
  const READ = "let left = conn.read(stock, name)?;", FEW = "return Err(Error::TooFew);", CHECK = "if left < qty {", WRITE = "conn.write(stock, name, left - qty);", TAKE = "let conn = pool.take()?;";
  /** Uspešan zahtev pre poslednjeg koraka: prvi put korak po korak, posle toga skraćeno. */
  const middle = (f, s, base, first) => {
    if (first) {
      f.push({ ...base, step: 1, touch: s.name, hl: [READ], say: `Artikal ${code(s.name)} postoji, na stanju je ${code(s.had)}. Upitnik samo propusti broj dalje.` });
      f.push({ ...base, step: 2, touch: s.name, hl: [CHECK], say: `Traži se ${code(s.qty)}, a ima ${code(s.had)}. Dovoljno je, pa se ${code("return")} preskače.` });
    }
    f.push({ ...base, stock: s.after.stock, step: 3, touch: s.name, wrote: true, hl: [WRITE], say: first ? `U bazu se upisuje novo stanje, ${code(s.left)}.` : `Artikal postoji i ima ga dovoljno. Upisuje se ${code(s.left)}.` });
  };
  const manual = {
    id: "rucno", tab: "1. Ručno vraćanje", name: "Ručno vraćanje", file: "manual", title: "Vraćanje je poslednji red funkcije", height: 350,
    lead: "Uzmi vezu, radi, vrati vezu. Tri reda koja se čitaju kao rečenica, i rade dok god svaki zahtev stigne do trećeg.",
    pro: "Sve se vidi u jednoj funkciji, bez novog tipa; vraćanje sme da javi grešku", con: "Svaki izlaz pre poslednjeg reda ostavi vezu napolju, a prevodilac ne kaže ništa",
    article: [
      ["Zašto se ovako počinje", `
        <p>Uspešan put je ispravan, i to je put koji se prvo napiše i prvo proba. Kod ne izgleda nedovršeno: <code>take</code> na početku, <code>give_back</code> na kraju.</p>
        <p>Upitnik i <code>return</code> se dodaju kasnije, kad stigne zahtev da nepoznat artikal ne obara program. Onaj ko doda <code>?</code> gleda red u kome je, a ne poslednji red funkcije.</p>`],
      ["Šta se desi sa vezom", `
        <p><code>conn</code> je obična vrednost, pa pri izlasku iz funkcije nestane kao i svaka druga. Memorija je uredno oslobođena, i zato prevodilac nema šta da zameri. Ali <b>skup</b> ne zna da je veza nestala: u njegovom spisku je sada jedna manje, zauvek.</p>
        <p>To je važna razlika. Rust sam čisti ono što vrednost <i>poseduje</i>. Obavezu prema nekom drugom, ovde prema skupu, mora da mu kažeš.</p>`],
      ["Popravka koja se prva nametne", `
        <p>Dodati <code>pool.give_back(conn)</code> pre svakog izlaza. U ovoj funkciji su to tri poziva umesto jednog, a upitnik mora da se raspiše, na primer u <code>match</code>, jer se u njega ne može ubaciti još jedan red. Posle toga sve radi, do prve nove provere. Paniku ni to ne pokriva.</p>`],
      ["Kako se greška pokaže", `
        <p>Nikad tamo gde je napravljena. Zahtev koji je izgubio vezu dobije ispravan odgovor. Strada neki kasniji zahtev, sa porukom <code>PoolEmpty</code>, pa se obično prvo povećava skup. To samo odloži isti kraj.</p>`],
    ],
    frames(input) {
      const t = trace(input, true), f = [];
      let shown = false, leaked = false, refused = false;
      f.push({ ...t.steps[0].before, step: -1, hl: ["pub fn give_back(&self, conn: Conn) {"], say: `Skup ima veza: ${code(input.size)}. Pravilo da se uzeta veza mora vratiti postoji samo kao komentar iznad ${code("give_back")}.` });
      t.steps.forEach((s, cur) => {
        const b = { ...s.before, cur, s, used: s.id };
        if (s.kind === "empty") {
          f.push({ ...s.after, cur, s, step: 0, fail: true, exit: 0, hl: [TAKE], say: refused ? `I ${code(`${s.name} ${s.qty}`)} nailazi na prazan skup.${s.fine ? " I on je bio ispravan." : ""}`
            : `Skup je <b>prazan</b>. ${s.fine ? `Zahtev ${code(`${s.name} ${s.qty}`)} je ispravan i robe ima, a ipak je odbijen, zbog grešaka onih pre njega.` : `Zahtev nije stigao ni do čitanja, pa se i ne saznaje šta sa njim nije u redu.`}` });
          refused = true;
          return;
        }
        f.push({ ...b, step: 0, hl: [TAKE], say: `${code(`${s.name} ${s.qty}`)}: iz skupa izlazi veza ${code(s.id)}.` });
        if (s.kind === "ok") {
          middle(f, s, b, !shown);
          f.push({ ...s.after, cur, s, step: 4, exit: 4, hl: ["pool.give_back(conn);"], say: shown ? `Stiglo se do poslednjeg reda: veza ${code(s.id)} je ponovo u skupu.` : `Poslednji red vraća vezu ${code(s.id)} u skup. Ovaj put je ispravan, i ovaj put se obično jedini i proba.` });
          shown = true;
          return;
        }
        const at = s.kind === "unknown" ? 1 : 2;
        f.push({ ...b, step: at, fail: true, touch: at === 2 ? s.name : null, hl: [at === 1 ? READ : CHECK], say: at === 1 ? `Artikla ${code(s.name)} nema, pa ${code("read")} vraća ${code("Err(Unknown)")}. Upitnik izlazi iz funkcije odavde.` : `Ima ${code(s.had)}, traži se ${code(s.qty)}. Ulazi se u ${code("if")} i izlazi ranije.` });
        f.push({ ...s.after, cur, s, step: at, fail: true, exit: at, skipped: true, hl: [at === 1 ? READ : FEW, "pool.give_back(conn);"], say: leaked ? `I ovaj izlaz preskače ${code("give_back")}. Izgubljena je i veza ${code(s.id)}. Slobodnih: ${code(input.size - s.after.lost.length)}.` : `Red ${code("give_back")} se nikad ne izvrši. Veza ${code(s.id)} je <b>izgubljena</b>, a pozivalac dobija uredan odgovor ${code(s.out)} i ne sluti ništa.` });
        leaked = true;
      });
      const good = trace(input, false);
      f.push({ ...t.end, step: -1, answer: total(t.done, t.free), hl: ["pool.give_back(conn);"], say: t.lost ? `Uspelo je ${code(t.done)}, a moglo je ${code(good.done)}. Slobodnih veza: ${code(t.free)} od ${code(input.size)}. ${t.free ? "Skup još radi, pa se curenje ne primećuje." : "Dok se program ne pokrene ponovo, ne prolazi više ništa."}` : `Sve veze su na broju, ali samo zato što nijedan zahtev nije pukao. Probaj prvi primer.` });
      return f;
    },
    draw(f, input) {
      const m = frame(f, input);
      ["pool.take", "conn.read", "left < qty", "conn.write", "give_back"].forEach((t, i) => {
        const skip = i === 4 && f.skipped;
        m.push(...box(`k${i}`, M(i), t, { lines: [skip ? "preskočeno" : i === 4 ? "poslednji red" : note(f, i)], state: skip ? "compare" : stepState(f, i) }));
        if (i) m.push(...wire(`w${i}`, M(i - 1), M(i), { state: i <= f.step ? "active" : f.skipped ? "ghost" : "idle" }));
      });
      if (f.exit != null) m.push(...exit(M(f.exit).x + 64, 162, f.s.out, f.s.kind === "ok"));
      return m;
    },
  };

  // ---------- 2. čuvar ----------
  const G = (i) => ({ x: 9 + i * 194, y: 104, w: 160, h: 50 }), BAND = { x: 203, y: 180, w: 548, h: 34 };
  const GIVE = "self.pool.idle.borrow_mut().push(conn);";
  const guard = {
    id: "cuvar", tab: "2. Čuvar", name: "Čuvar sa Drop", file: "guard", title: "Veza se vraća kad čuvar nestane", height: 350, best: true,
    lead: "<code>take</code> ne daje golu vezu, nego čuvara koji je drži. Kad čuvar nestane, vrati je u skup. A nestaje na svakom izlazu iz funkcije, jer taj poziv ubacuje prevodilac.",
    pro: "Nijedan izlaz ne može da se zaboravi, ni onaj koji će neko dodati sledeće godine", con: "Vraćanje ne može da javi grešku, i ne vidi se u telu funkcije kad se tačno dešava",
    article: [
      ["Ideja", `
        <p>Obaveza se veže za <b>vrednost</b>, a ne za mesto u kodu. Uzimanje resursa je pravljenje čuvara, a vraćanje je njegov <code>Drop</code>. Otud i ime, <i>Resource Acquisition Is Initialization</i>: ko ima čuvara, ima resurs; ko ga nema, nema ni šta da vrati.</p>
        <p>Pravilo „uzeto mora da se vrati“ sada piše na jednom mestu, u <code>impl Drop</code>, a ne u svakoj funkciji koja koristi skup. Telo <code>withdraw</code> je isto kao u prethodnom rešenju, samo bez reda <code>give_back</code>.</p>`],
      ["Zašto nijedan izlaz ne može da promakne", `
        <p>Za svaku promenljivu prevodilac zna gde joj je kraj opsega, i na <i>svaki</i> put koji iz njega izlazi stavi poziv <code>drop</code>: kod <code>?</code>, <code>return</code>, <code>break</code> i na samom kraju. Pri panici isto radi razmotavanje stack-a. Test <code>leak_equals_errors</code> prolazi kroz svih 256 spiskova od četiri zahteva: čuvar uvek vrati sve, a ručnom vraćanju fali tačno jedna veza po grešci, dok ih ima.</p>
        <p>Ako <code>take</code> ne uspe, čuvar nije ni napravljen, pa nema ni šta da se vrati. Zato nije potrebna nikakva provera „da li sam uzeo“.</p>`],
      ["Detalji u Rustu", `
        <p><b><code>Option&lt;Conn&gt;</code>.</b> <code>drop</code> dobija <code>&amp;mut self</code>, pa iz čuvara ne sme da iznese polje. <code>take()</code> iznese vezu i ostavi <code>None</code>.</p>
        <p><b><code>Deref</code>.</b> Zbog njega se piše <code>conn.read(…)</code>, kao da je čuvar sama veza. Isto rade <code>MutexGuard</code> i <code>RefMut</code>.</p>
        <p><b><code>Guard&lt;'a&gt;</code>.</b> Čuvar pozajmljuje skup, pa prevodilac ne dozvoljava da skup nestane dok je neka veza napolju.</p>
        <p><b>Povratna vrednost.</b> Prvo se izračuna <code>Ok(left - qty)</code>, pa se tek onda zove <code>drop</code>. Rezultat zato sme da se računa pomoću veze.</p>
        <p>Ovaj skup radi u jednoj niti. Za više niti umesto <code>RefCell</code> ide <code>Mutex</code>, a čuvar ostaje isti.</p>`],
      ["Šta kaže #[must_use]", `
        <p>Atribut <code>#[must_use = "bez imena se veza odmah vraća"]</code> na čuvaru služi da red <code>pool.take()?;</code>, bez <code>let</code>, ne prođe ćutke. Prevodilac tada javi:</p>
        <pre><code>warning: unused `+"`Guard`"+` that must be used
  = note: bez imena se veza odmah vraća
help: use `+"`let _ = ...`"+` to ignore the resulting value</code></pre>
        <p>Pazi na poslednji red: predlog <code>let _ = …</code> utiša upozorenje, a <b>ne popravi ništa</b>. Veza se i dalje vraća odmah. Treba <code>let _conn = …</code>. Razlika je nacrtana u tabu „Dublje“.</p>`],
      ["Zamke", `
        <ul><li><b><code>let _ = pool.take()</code></b> odmah pusti čuvara. Za brave iz standardne biblioteke je to greška i bez podešavanja (<code>let_underscore_lock</code>), a za tvoj tip nije.</li>
        <li><b>Čuvar koji živi predugo.</b> Veza je zauzeta do kraja bloka i kad ti više ne treba. Pre sporog posla napiši <code>drop(conn)</code> ili zatvori blok ranije.</li>
        <li><b>Greška pri vraćanju se gubi.</b> <code>drop</code> ne vraća ništa. Ako zatvaranje može da ne uspe, dodaj i <code>close(self) -&gt; Result&lt;…&gt;</code>.</li>
        <li><b><code>drop</code> koji puca.</b> Ako se desi dok već traje panika, program se obično prekida. U <code>drop</code> ne stavljaj ništa što može da padne.</li></ul>`],
    ],
    frames(input) {
      const t = trace(input, false), f = [];
      let shown = false, failed = false;
      f.push({ ...t.steps[0].before, step: -1, hl: ["pub struct Guard<'a> {"], say: `Čuvar drži vezu i pamti kom skupu pripada. Pojas na crtežu je njegov kraj: kod koji se izvrši na svakom izlazu odatle.` });
      t.steps.forEach((s, cur) => {
        const b = { ...s.before, cur, s, used: s.id }, ok = s.kind === "ok";
        f.push({ ...b, step: 0, hl: [TAKE, "Ok(Guard { pool: self, conn })"], say: cur ? `${code(`${s.name} ${s.qty}`)}: veza ${code(s.id)} je opet slobodna, pa je uzima nov čuvar.` : `${code(`${s.name} ${s.qty}`)}: skup daje čuvara, a u njemu je veza ${code(s.id)}. Od ovog reda vraćanje je već rešeno.` });
        if (ok) middle(f, s, b, !shown);
        const at = ok ? 3 : s.kind === "unknown" ? 1 : 2;
        if (!ok) f.push({ ...b, step: at, fail: true, touch: at === 2 ? s.name : null, hl: [at === 1 ? READ : CHECK, ...(at === 2 ? [FEW] : [])], say: at === 1 ? `Artikla ${code(s.name)} nema. Upitnik izlazi iz funkcije sa ${code("Err(Unknown)")}, sa istog mesta kao i u ručnom rešenju.` : `Ima ${code(s.had)}, traži se ${code(s.qty)}. ${code("return")} izlazi ranije, i čuvar je još živ.` });
        const keep = { ...s.after, res: s.before.res };
        if (!ok && !failed) f.push({ ...keep, cur, s, step: at, fail: true, dropping: true, hl: ["fn drop(&mut self) {", GIVE], say: `Pre nego što se funkcija zaista napusti, prevodilac je ubacio ${code("drop")}. Veza ${code(s.id)} se vraća, iako taj red u ${code("withdraw")} niko nije napisao.` });
        f.push({ ...s.after, cur, s, step: at, fail: !ok, dropping: true, exit: at, hl: ok ? ["Ok(left - qty)", GIVE] : [GIVE], say: ok ? (shown ? `Kraj funkcije: ${code("drop")} vraća vezu ${code(s.id)}, pozivalac dobija ${code(s.out)}.` : `Kraj funkcije. Rezultat ${code(s.out)} je izračunat, pa ${code("drop")} vraća vezu ${code(s.id)} u skup.`) : failed ? `I odavde se prolazi kroz isti pojas: ${code("drop")} vraća vezu ${code(s.id)}, a napolje ide ${code(s.out)}.` : `Tek tada pozivalac dobija ${code(s.out)}. Zahtev je odbijen, a skup je pun.` });
        if (ok) shown = true; else failed = true;
      });
      const bad = trace(input, true);
      f.push({ ...t.end, step: -1, answer: total(t.done, t.free), hl: ["impl Drop for Guard<'_> {"], say: `Uspelo je ${code(t.done)}, slobodnih veza ima ${code(t.free)} od ${code(input.size)}.${bad.lost ? ` Ručno vraćanje je na istim zahtevima izgubilo ${code(bad.lost)}.` : " Tako bi bilo i da je neki zahtev pukao."}` });
      return f;
    },
    draw(f, input) {
      const m = frame(f, input);
      ["pool.take", "conn.read", "left < qty", "conn.write"].forEach((t, i) => {
        m.push(...box(`k${i}`, G(i), t, { lines: [note(f, i)], state: stepState(f, i) }));
        if (i) m.push(...wire(`w${i}`, G(i - 1), G(i), { state: i <= f.step ? "active" : "idle" }));
      });
      const alive = f.step >= 0 && !f.dropping;
      m.push(...box("band", BAND, f.dropping ? `drop: veza ${f.s.id} nazad u skup` : alive ? "drop čeka, na svakom izlazu" : "drop, na svakom izlazu", { state: f.dropping ? "found" : alive ? "active" : "idle" }));
      for (const i of [1, 2, 3]) m.push(mark.link(`d${i}`, G(i).x + 80, 156, G(i).x + 80, 177, { arrow: true, state: f.dropping && f.step === i ? (f.fail ? "compare" : "active") : "ghost" }));
      if (f.exit != null) m.push(...exit(G(f.exit).x + 80, 214, f.s.out, f.s.kind === "ok"));
      return m;
    },
  };

  // ---------- 3. zatvorenje ----------
  const OUTER = { x: 8, y: 94, w: 744, h: 122 }, LEND = { x: 20, y: 130, w: 124, h: 52 }, INNER = { x: 176, y: 120, w: 404, h: 86 }, BACK = { x: 614, y: 130, w: 126, h: 52 };
  const Z = (i) => ({ x: 188 + i * 134, y: 130, w: 112, h: 46 });
  const CLOSE = "self.0.idle.borrow_mut().extend(self.1.take());", LENT = "work(back.1.insert(conn))";
  const closure = {
    id: "zatvorenje", tab: "3. Zatvorenje", name: "Posao kao zatvorenje", file: "closure", title: "Skup pozove posao, a ne posao skup", height: 350,
    lead: "Pozivalac nikad ne dobije vezu u ruke. Preda skupu posao, a skup uzme vezu, pozajmi je poslu dok traje i vrati je.",
    pro: "Veza ne može da se zadrži, zaboravi ni odnese; vraćanje sme i da javi grešku", con: "Veza važi samo unutar jednog poziva, a upitnik i return izlaze iz zatvorenja, ne iz funkcije",
    article: [
      ["Ideja", `
        <p>Kod čuvara početak i kraj pozajmice bira pozivalac: počinje kad uzme, završava se kad čuvar nestane. Ovde oboje bira skup. <code>with_connection</code> je jedina funkcija koja dira vezu, a posao dobija <code>&amp;Conn</code>, pozajmicu koja važi dok posao traje.</p>`],
      ["Zašto veza ne može da se iznese", `
        <p><code>FnOnce(&amp;Conn) -&gt; Result&lt;R, Error&gt;</code> kaže da <code>R</code> ne sme da zavisi od te pozajmice. Pokušaj <code>pool.with_connection(|conn| Ok(conn))</code> se ne prevodi: <code>lifetime may not live long enough</code>. Primer u <code>lib.rs</code> označen sa <code>compile_fail</code> to pri svakom testiranju potvrđuje.</p>`],
      ["Čuvar je i dalje unutra", `
        <p>Izlaz sa greškom ovde nije problem: <code>?</code> u zatvorenju izlazi samo iz zatvorenja, pa bi i običan red posle poziva <code>work</code> vratio vezu. Ali panika bi ga preskočila. Zato <code>with_connection</code> ima malog čuvara <code>Back</code>. Nije to odbacivanje prethodnog rešenja, nego njegovo sakrivanje.</p>`],
      ["Kada je ovo bolje", `
        <ul><li>Kad zadržana veza pravi štetu, na primer kad <code>mem::forget</code> nad čuvarom ne sme da bude moguć. Zbog toga <code>std::thread::scope</code> ima baš ovaj oblik.</li>
        <li>Kad vraćanje može da ne uspe: <code>with_connection</code> već vraća <code>Result</code>, pa greška ima kuda.</li>
        <li>Kad je posao kratak i na jednom mestu.</li></ul>`],
      ["Gde smeta", `
        <p>Veza ne može da se sačuva u strukturi niti vrati iz funkcije. Dve veze odjednom su zatvorenje u zatvorenju. <code>break</code> i <code>return</code> iz petlje koja je oko poziva ne rade iznutra, nego se odluka mora izneti kroz povratnu vrednost.</p>`],
    ],
    frames(input) {
      const t = trace(input, false), f = [];
      let shown = false, failed = false;
      f.push({ ...t.steps[0].before, step: -1, hl: ["pub fn with_connection<R>("], say: `Spoljni okvir je skup, a unutrašnji posao koji mu je predat. Vezu uzima i vraća spoljni; unutrašnji je samo koristi.` });
      t.steps.forEach((s, cur) => {
        const b = { ...s.before, cur, s, used: s.id }, ok = s.kind === "ok";
        f.push({ ...b, step: 0, hl: [cur ? LENT : "let conn = self.idle.borrow_mut().pop();"], say: cur ? `${code(`${s.name} ${s.qty}`)}: skup uzima vezu ${code(s.id)} i pozajmljuje je novom poslu.` : `${code(`${s.name} ${s.qty}`)}: skup uzima vezu ${code(s.id)} i stavlja je u svog čuvara. Posao će dobiti samo ${code("&Conn")}.` });
        if (ok) middle(f, s, b, !shown);
        const at = ok ? 3 : s.kind === "unknown" ? 1 : 2;
        if (!ok) f.push({ ...b, step: at, fail: true, says: s.out, touch: at === 2 ? s.name : null, hl: [at === 1 ? READ : FEW], say: at === 1 ? `Artikla ${code(s.name)} nema. Upitnik izlazi, ali <b>samo iz zatvorenja</b>: greška je sada u rukama skupa, a ne pozivaoca.` : `Ima ${code(s.had)}, traži se ${code(s.qty)}. I ${code("return")} ovde prekida samo zatvorenje.` });
        f.push({ ...s.after, cur, s, step: at, fail: !ok, says: s.out, back: true, exit: true, hl: [CLOSE], say: ok ? (shown ? `Posao je gotov. Skup vraća vezu ${code(s.id)} i prosleđuje ${code(s.out)}.` : `Posao je vratio ${code(s.out)}. Skup prvo vrati vezu ${code(s.id)}, pa rezultat prosledi dalje.`) : failed ? `Skup vraća vezu ${code(s.id)} i prosleđuje ${code(s.out)}.` : `Skup vraća vezu ${code(s.id)}, pa tek onda prosleđuje ${code(s.out)}. Za njega je greška samo još jedna povratna vrednost.` });
        if (ok) shown = true; else failed = true;
      });
      f.push({ ...t.end, step: -1, answer: total(t.done, t.free), hl: ["pool.with_connection(|conn| {"], say: `Isti ishod kao sa čuvarom: ${code(total(t.done, t.free))}. Razlika je u tome ko drži vezu: ovde pozivalac nije mogao ni da je sačuva ni da je zaboravi.` });
      return f;
    },
    draw(f, input) {
      const m = frame(f, input), on = f.step >= 0;
      m.push(mark.cell("outer", OUTER.x, OUTER.y, OUTER.w, OUTER.h, "", { state: f.back || f.step === 0 ? "active" : "idle" }), mark.text("on", 20, 112, "with_connection", { size: 14, cls: "strong" }),
        mark.cell("inner", INNER.x, INNER.y, INNER.w, INNER.h, "", { state: f.step > 0 && !f.back ? (f.fail ? "compare" : "active") : "idle" }),
        mark.text("in", 378, 197, f.says ? `izlazi ${f.says}` : "|conn| { posao }", { anchor: "middle", size: 13 }),
        ...box("lend", LEND, "uzmi vezu", { lines: [on ? `veza ${f.s.id}` : "iz skupa"], state: f.step === 0 ? "active" : on ? "seen" : "idle" }),
        ...box("back", BACK, "vrati vezu", { lines: [f.back ? `veza ${f.s.id}` : "uvek"], state: f.back ? "found" : "idle" }),
        mark.link("a", 146, 156, 173, 156, { arrow: true, state: on ? "active" : "idle" }), mark.link("b", 582, 156, 611, 156, { arrow: true, state: f.back ? (f.fail ? "compare" : "active") : "idle" }));
      ["conn.read", "left < qty", "conn.write"].forEach((t, i) => {
        m.push(...box(`k${i}`, Z(i), t, { lines: [note(f, i + 1)], state: stepState(f, i + 1) }));
        if (i) m.push(...wire(`w${i}`, Z(i - 1), Z(i), { state: i + 1 <= f.step ? "active" : "idle" }));
      });
      if (f.exit) m.push(...exit(677, 182, f.s.out, f.s.kind === "ok"));
      return m;
    },
  };

  const compare = {
    verdictTitle: "Izabrano: čuvar sa Drop",
    verdict: () => `<p>Čuvar i zatvorenje su oba tačni na svakom izlazu, a ručno vraćanje samo na jednom od tri. Između prva dva odlučuje sloboda: čuvar se može vratiti iz funkcije, pustiti ranije i koristiti zajedno sa drugim, a telo funkcije ostaje isto kao bez njega.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad vraćanje može da ne uspe i to je važno. <code>drop</code> nema kome da javi grešku, pa treba i izričit <code>close()</code> ili <code>commit()</code>, a njega opet neko može da zaboravi.</li>
      <li><b>I gde još:</b> kad resurs <i>ne sme</i> da se zadrži. Čuvar može da se odloži u strukturu ili preda u <code>mem::forget</code>; pozajmica u zatvorenju ne može. Tada uzmi treće rešenje.</li>
      <li><b>Ručno je u redu</b> kad između uzimanja i vraćanja nema nijednog izlaza, na primer dva reda jedan ispod drugog. Ali i tada panika preskače vraćanje.</li>
      <li><b>Brzina nije merena.</b> Sva tri uzmu i vrate vezu po jednom, a o izboru odlučuje ispravnost.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>ručno</th><th>čuvar</th><th>zatvorenje</th></tr></thead><tbody>
        <tr><td>još jedna provera sa <code>?</code></td><td>još jedan <code>give_back</code>, ili curi</td><td>ništa</td><td>ništa</td></tr>
        <tr><td>panika u obradi</td><td>veza izgubljena</td><td>veza vraćena</td><td>veza vraćena</td></tr>
        <tr><td>vrati vezu pre sporog posla</td><td>pomeri red naviše</td><td><code>drop(conn)</code></td><td>skrati zatvorenje</td></tr>
        <tr><td>uzmi vezu u jednoj funkciji, koristi u drugoj</td><td>može, obaveza putuje ćutke</td><td>vrati <code>Guard</code></td><td>ne može</td></tr>
        <tr><td>dve veze odjednom</td><td>dva <code>give_back</code> na svakom izlazu</td><td>još jedan <code>let</code></td><td>zatvorenje u zatvorenju</td></tr>
        <tr><td>vraćanje može da ne uspe</td><td><code>give_back(conn)?</code></td><td>poseban <code>close()</code></td><td>greška kroz povratnu vrednost</td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <ul><li><b><code>MutexGuard</code></b> otključa bravu kad nestane. Funkcije <code>unlock</code> na <code>Mutex</code>-u zato i nema.</li>
        <li><b><code>RefMut</code> i <code>Ref</code></b> vode račun o pozajmicama iz <code>RefCell</code>-a. I ovaj skup ih koristi: <code>self.idle.borrow_mut()</code> je čuvar koji živi do kraja tog reda.</li>
        <li><b><code>File</code></b> se sam zatvori. Grešku pri zatvaranju <code>Drop</code> proguta, pa za podatke koji moraju na disk postoji <code>sync_all</code>.</li>
        <li><b><code>BufWriter</code></b> pri nestajanju pokuša da upiše ostatak, a grešku takođe proguta. Dokumentacija zato kaže da se pre kraja obavezno zove <code>flush</code>.</li>
        <li><b><code>std::thread::scope</code></b> je treće rešenje: niti se sačekaju pre nego što se funkcija vrati.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>give_back</code> na svakom izlazu.</b> Ispravljeno ručno rešenje. Radi danas, a prva nova provera ga kvari. Paniku ne hvata.</li>
        <li><b>Posao u posebnoj funkciji.</b> Spoljna uzme vezu, pozove unutrašnju i vrati vezu. Upitnik tada izlazi samo iz unutrašnje. To je zatvorenje napisano dužim putem, i panika ga takođe preskače.</li>
        <li><b>Paket <code>scopeguard</code>.</b> Čuvar od zatvorenja, bez sopstvenog tipa; zgodan za jedno mesto u kodu. Nije korišćen ovde.</li>
        <li><b><code>catch_unwind</code>.</b> Hvatanje panike samo da bi se počistilo. <code>Drop</code> radi isto bez hvatanja.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const POOL = { x: 20, y: 24, w: 180, h: 60 }, USER = { x: 560, y: 24, w: 180, h: 60 }, GUARD = { x: 280, y: 166, w: 200, h: 72 };
  const roles = {
    label: "Ko koga pravi, i ko kome vraća", height: 256,
    frames: () => [
      { on: 0, say: "<code>withdraw</code> traži vezu od skupa. Skup je jedini koji ih ima." },
      { on: 1, say: "Skup iznese vezu iz svog spiska i zapakuje je u čuvara. Čuvar usput dobija i adresu skupa." },
      { on: 2, say: "<code>withdraw</code> dobija čuvara i koristi ga kao vezu, kroz <code>Deref</code>. Od sada je njegov vlasnik." },
      { on: 3, say: "Kad vlasnik izađe iz opsega, čuvar nestaje i <code>drop</code> vraća vezu skupu. <code>withdraw</code> za to ne mora da zna." },
    ],
    draw: (f) => [
      ...box("p", POOL, "Pool", { lines: [f.on === 0 || f.on === 3 ? "veza je ovde" : "spisak bez nje"], state: f.on === 3 ? "found" : f.on < 2 ? "active" : "idle" }),
      ...box("u", USER, "withdraw", { lines: [f.on === 2 ? "vlasnik čuvara" : "koristi vezu"], state: f.on === 0 || f.on === 2 ? "active" : "idle" }),
      ...box("g", GUARD, "Guard", { lines: ["pool: &Pool", f.on === 1 || f.on === 2 ? "conn: Some(veza)" : "conn: None"], state: f.on === 0 ? "ghost" : f.on === 3 ? "seen" : "active" }),
      ...wire("t", USER, POOL, { label: "take()", state: f.on === 0 ? "active" : "idle" }),
      mark.link("m", 170, 87, 300, 163, { arrow: true, state: f.on === 1 ? "active" : "idle" }), mark.text("mt", 262, 120, "pravi", { size: 13 }),
      mark.link("b", 277, 200, 90, 87, { arrow: true, state: f.on === 3 ? "active" : "ghost" }), mark.text("bt", 60, 190, "drop: vraća vezu", { size: 13 }),
      mark.link("o", 470, 163, 620, 87, { arrow: true, state: f.on === 2 ? "active" : "idle" }), mark.text("ot", 570, 140, "Ok(Guard)", { size: 13 }),
    ],
  };
  /** Redovi „mesto u kodu → drop → šta ostaje“; koriste ih dve figure. */
  const paths = (f, rows, head) => {
    const m = [label("h0", 16, 24, head), label("h1", 400, 24, "čuvar"), label("h2", 570, 24, "posle toga")];
    rows.forEach(([text, drop, after, good], i) => {
      const y = 36 + i * 46, on = i === f.on, st = !on ? (i < f.on ? "seen" : "idle") : good ? "found" : "compare";
      m.push(mark.cell(`a${i}`, 16, y, 330, 34, text, { size: 13, state: on ? "active" : i < f.on ? "seen" : "idle" }));
      if (i > f.on) return;
      m.push(mark.cell(`b${i}`, 400, y, 124, 34, drop, { size: 13, state: drop === "drop(conn)" ? st : "ghost" }), mark.cell(`c${i}`, 570, y, 180, 34, after, { size: 13, state: st }),
        mark.link(`p${i}`, 348, y + 17, 397, y + 17, { arrow: true, state: on ? "active" : "idle" }), mark.link(`q${i}`, 526, y + 17, 567, y + 17, { arrow: true, state: on ? "active" : "idle" }));
    });
    return m;
  };
  const RUNS = [["let conn = pool.take()?;", "nema ga", "skup je bio prazan", true], ["let left = conn.read(stock, name)?;", "drop(conn)", "veza u skupu", true], ["return Err(Error::TooFew);", "drop(conn)", "veza u skupu", true], ["Ok(left - qty)", "drop(conn)", "veza u skupu", true], ["panika bilo gde posle take", "drop(conn)", "veza u skupu", true]];
  const runs = {
    label: "Gde prevodilac ubaci poziv drop", height: 276,
    frames: () => [
      { on: 0, say: "Prvi upitnik je pre čuvara. Ako je skup prazan, nema šta da se vrati, pa nema ni poziva." },
      { on: 1, say: "Drugi upitnik. Od ovog mesta <code>conn</code> postoji, pa je na izlazu sa greškom ubačen <code>drop(conn)</code>." },
      { on: 2, say: "Isto važi za <code>return</code>. Poziv ide posle izračunavanja povratne vrednosti, a pre povratka." },
      { on: 3, say: "Uspešan kraj nije ništa posebno: još jedan izlaz sa istim pozivom." },
      { on: 4, say: "Pri panici se stack razmotava, i svaka funkcija na putu pusti svoje vrednosti. I taj put je napravio prevodilac, a da ga niko nije tražio." },
    ],
    draw: (f) => paths(f, RUNS, "izlaz iz withdraw"),
  };
  const SKIPS = [["mem::forget(conn)", "nema ga", "veza izgubljena"], ["krug od Rc", "nema ga", "veza izgubljena"], ["process::exit(0)", "nema ga", "proces ne postoji"], ['panika uz panic = "abort"', "nema ga", "proces ne postoji"]];
  const skips = {
    label: "Četiri puta kojima se drop zaobiđe", height: 230,
    frames: () => [
      { on: 0, say: "<code>mem::forget</code> uzme čuvara i namerno ne pozove <code>drop</code>. Nije označen kao <code>unsafe</code>: izgubljena veza je šteta, ali ne i neispravna memorija." },
      { on: 1, say: "Čuvar u krugu od <code>Rc</code>: svaki brojač drži onaj drugi, nijedan ne padne na nulu, i čuvar nikad ne nestane. Leči se sa <code>Weak</code>." },
      { on: 2, say: "<code>process::exit</code> prekine program na mestu. Skup je nestao zajedno sa njim, ali bi privremeni fajl ostao na disku." },
      { on: 3, say: "Uz <code>panic = \"abort\"</code> u <code>Cargo.toml</code> nema razmotavanja. Prva panika je kraj procesa, bez ijednog <code>drop</code>." },
    ],
    draw: (f) => paths(f, SKIPS, "šta se desilo"),
  };
  // Dva ista bloka, razlika je samo u imenu.
  const UNDER = [["let _ = pool.take();", "let _conn = pool.take();"], ["posao sa bazom", "posao sa bazom"], ["još posla", "još posla"], ["}", "}"]];
  const underscore = {
    label: "Dokle živi čuvar, u skupu sa jednom vezom", height: 270,
    frames: () => [
      { at: 0, say: "Levo: <code>_</code> nije ime, nego obrazac koji ništa ne preuzima. Čuvar ostaje bez vlasnika i nestaje na kraju <b>istog reda</b>. Desno: <code>_conn</code> jeste ime." },
      { at: 1, say: "Posao traje. Levo se radi <b>bez zaštite</b>: veza je već u skupu i može da je uzme neko drugi. Desno je zauzeta." },
      { at: 2, say: "Ništa ne puca i nema upozorenja. Donja crta na početku imena samo kaže: znam da ga ne čitam, ali neka živi." },
      { at: 3, say: "Kraj bloka. Desni čuvar nestaje tek sada. Razlika je četiri slova, a levi čuvar ništa nije čuvao." },
    ],
    draw(f) {
      const m = [];
      [0, 1].forEach((side) => {
        const x = 16 + side * 384, gone = side === 0 || f.at === 3;
        UNDER.forEach((row, i) => m.push(mark.cell(`r${side}${i}`, x, 34 + i * 48, 220, 36, row[side], { size: 14, state: i === f.at ? "active" : i < f.at ? "seen" : "idle" })));
        m.push(label(`l${side}`, x + 232, 24, "čuvar živi"), mark.cell(`g${side}`, x + 236, 34, 84, side === 0 ? 36 : 36 + f.at * 48, gone ? "drop" : "živ", { size: 14, state: side === 0 ? "compare" : gone ? "found" : "active" }));
        m.push(mark.text(`f${side}`, x, 252, `slobodnih veza: ${side === 0 || f.at === 3 ? 1 : 0}`, { size: 15, cls: "strong" }));
      });
      return m;
    },
  };
  const order = {
    label: "Lokalne promenljive unazad, polja redom", height: 260,
    frames: () => [
      { n: 0, say: "Levo su tri lokalne promenljive, napravljene odozgo nadole. Desno je struktura sa tri polja. Šta nestaje prvo?" },
      { n: 1, say: "Levo prvo nestaje <b>poslednja</b>: <code>tx</code> koristi <code>conn</code>, pa ne sme da ga nadživi. Desno prvo nestaje <b>prvo navedeno</b> polje." },
      { n: 2, say: "Levo unazad, desno unapred. Kod polja odlučuje redosled u deklaraciji strukture, a ne onaj kojim su napravljena." },
      { n: 3, say: "Zato se polje koje mora prvo da se ugasi piše prvo. Ovde <code>writer</code> dopiše ostatak pre nego što nestane dnevnik." },
    ],
    draw(f) {
      const m = [label("a", 60, 24, "funkcija"), label("b", 440, 24, "struct App")];
      const list = (key, x, names, rank) => names.forEach((t, i) => {
        const r = rank(i), gone = r <= f.n;
        m.push(mark.cell(`${key}${i}`, x, 40 + i * 66, 230, 46, t, { size: 14, state: r === f.n ? "active" : gone ? "ghost" : "idle" }));
        if (gone) m.push(mark.text(`${key}n${i}`, x + 246, 69 + i * 66, `${r}.`, { size: 18, cls: "strong" }));
      });
      list("l", 60, ["let pool", "let conn", "let tx"], (i) => 3 - i);
      list("r", 440, ["writer", "cache", "log"], (i) => i + 1);
      return m;
    },
  };
  const LONG = ["if let Some(x) = *cell.read()", "posao sa x", "} else {", "cell.write()", "}"];
  const tooLong = {
    label: "Čitanje zaključano u uslovu: do kada traje", height: 290,
    frames: () => [
      { at: 0, say: "<code>cell.read()</code> pravi čuvara bez imena. Vrednost je <code>None</code>, pa se ide u <code>else</code>. Da li je čitanje tada završeno?" },
      { at: 2, say: "Do izdanja 2021 nije: čuvar iz uslova živi do kraja celog <code>if let</code>. Od izdanja 2024 nestaje <b>pre</b> ulaska u <code>else</code>." },
      { at: 3, say: "Upis traži da niko ne čita. U starom izdanju funkcija čeka čuvara koga sama drži, i tu ostaje. U novom prolazi." },
      { at: 4, say: "Kod <code>match</code> je u <b>svim</b> izdanjima kao u levoj koloni: čuvar iz uslova živi kroz sve grane. Lek je isti svuda: iznesi vrednost u svoj <code>let</code>, pa granaj." },
    ],
    draw(f) {
      const m = [label("h0", 16, 24, "kod"), label("h1", 452, 24, "2021", { anchor: "middle" }), label("h2", 632, 24, "2024", { anchor: "middle" })];
      LONG.forEach((t, i) => m.push(mark.cell(`r${i}`, 16, 34 + i * 48, 300, 36, t, { size: 14, state: i === f.at ? "active" : i === 1 && f.at > 1 ? "dim" : i < f.at ? "seen" : "idle" })));
      const bar = (to) => 36 + to * 48, stuck = f.at >= 3;
      m.push(mark.cell("o", 382, 34, 140, bar(Math.min(f.at, 3)), stuck ? "čeka sebe" : "čita", { size: 14, state: stuck ? "compare" : "active" }));
      m.push(mark.cell("n", 562, 34, 140, f.at ? 84 : 36, f.at ? "drop" : "čita", { size: 14, state: f.at ? "found" : "active" }));
      if (stuck) m.push(mark.cell("w", 562, 178, 140, 36, "upisuje", { size: 14, state: f.at === 3 ? "active" : "seen" }));
      if (f.at === 4) m.push(mark.cell("mt", 382, 226, 140, 36, "isto i match", { size: 14, state: "compare" }), mark.cell("nt", 562, 226, 140, 36, "gotovo", { size: 14, state: "found" }));
      return m;
    },
  };
  const T = { stock: { x: 30, y: 40, w: 180, h: 60 }, tx: { x: 290, y: 40, w: 180, h: 78 }, drop: { x: 550, y: 40, w: 180, h: 78 } };
  const transaction = {
    label: "Poništi, osim ako neko izričito potvrdi", height: 210,
    frames: () => [
      { s: 50, tx: "false", say: "<code>begin</code> zapamti staro stanje, 50, i oznaku <code>done: false</code>. Odustajanje je podrazumevano, a uspeh mora da se kaže." },
      { s: 0, tx: "false", mid: true, say: "Usred posla stanje je privremeno neispravno. Ako se sada izađe, ne sme da ostane ovakvo." },
      { s: 50, tx: "false", d: ["done je false", "vraća 50"], exit: "izlaz kroz ?", say: "Traženo je 90, pa upitnik izađe. <code>drop</code> vidi <code>done: false</code> i vrati 50. Nijedan red nije posvećen poništavanju." },
      { s: 40, tx: "true", commit: true, exit: "tx.commit()", say: "Drugi pokušaj, sa 10. Stanje je 40, i <code>commit(self)</code> upiše <code>done: true</code>. Pošto uzima <code>self</code>, dvaput se ne može potvrditi." },
      { s: 40, tx: "true", d: ["done je true", "ne dira ništa"], exit: "kraj metode commit", good: true, say: "Na kraju <code>commit</code> čuvar ipak nestaje, i <code>drop</code> se zove i ovde. Vidi <code>true</code> i ne radi ništa, pa 40 ostaje." },
    ],
    draw(f) {
      const m = [
        ...box("s", T.stock, `stanje: ${f.s}`, { lines: [f.mid ? "privremeno" : "u bazi"], size: 16, state: f.mid ? "compare" : f.d ? "found" : "idle" }),
        ...box("t", T.tx, "Tx", { lines: ["before: 50", `done: ${f.tx}`], state: f.d ? "seen" : "active" }),
        ...box("d", T.drop, "drop", { lines: f.d ?? ["čeka", "kraj čuvara"], state: f.d ? (f.good ? "found" : "active") : "ghost" }),
        ...wire("w", T.tx, T.drop, { state: f.d ? "active" : "ghost" }),
      ];
      if (f.d && !f.good) m.push(mark.link("b1", 640, 121, 640, 160, { state: "active" }), mark.link("b2", 640, 160, 120, 160, { state: "active" }), mark.link("b3", 120, 160, 120, 103, { arrow: true, state: "active" }));
      if (f.exit) m.push(mark.text("e", 380, 190, f.exit, { anchor: "middle", size: 15, cls: "strong" }));
      return m;
    },
  };

  LC.start({
    title: "RAII guard instead of manual cleanup", group: "Ownership and borrowing", home: "rust_patterns/index.html", strict: true,
    summary: "Čuvar sa Drop vrati pozajmljeno na svakom izlazu iz funkcije, pa rani return ili upitnik ne mogu da ga preskoče.",
    input: {
      fields: [{ id: "size", label: "veza", size: 3 }, { id: "stock", label: "stanje", size: 18 }, { id: "orders", label: "zahtevi", size: 44 }],
      presets: [
        { label: "Dve greške, dve veze", values: { size: "2", stock: "cigla 100, crep 50", orders: "cigla 30, vrata 2, crep 90, cigla 20, crep 10" } },
        { label: "Bez ijedne greške", values: { size: "2", stock: "cigla 100, crep 50", orders: "cigla 30, crep 20, cigla 70" } },
        { label: "Veći skup samo odlaže", values: { size: "4", stock: "cigla 100", orders: "cigla 200, prozor 1, cigla 101, cigla 60, cigla 50, cigla 40" } },
        { label: "Jedna veza, prva greška", values: { size: "1", stock: "pesak 5", orders: "pesak 6, pesak 5" } },
        { label: "Curi, a još radi", values: { size: "3", stock: "cigla 100, crep 50", orders: "crep 60, cigla 10, crep 50" } },
      ],
      parse({ size, stock, orders }) {
        if (!/^\s*[1-4]\s*$/.test(size)) throw new Error("Skup ima od 1 do 4 veze.");
        const list = (text, most, what) => {
          const all = text.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
            const hit = /^([a-zčćšđž]{1,6})\s+(\d{1,3})$/.exec(t);
            if (!hit) throw new Error(`„${t}“: piši artikal (do 6 malih slova) i količinu do 999, na primer „cigla 30“.`);
            return { name: hit[1], qty: Number(hit[2]) };
          });
          if (!all.length || all.length > most) throw new Error(`Za prikaz: ${what} od 1 do ${most}.`);
          return all;
        };
        const items = list(stock, 3, "artikala");
        if (new Set(items.map((s) => s.name)).size < items.length) throw new Error("Isti artikal je u stanju naveden dvaput.");
        return { size: Number(size), stock: items, orders: list(orders, 6, "zahteva") };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), names = ["cigla", "crep", "pesak", "vrata"];
        return { size: 1 + int(4), stock: names.slice(0, 1 + int(3)).map((name) => ({ name, qty: int(120) })), orders: Array.from({ length: 1 + int(6) }, () => ({ name: names[int(4)], qty: int(70) })) };
      },
      // Ručno rešenje zaista gubi vezu pri svakoj grešci, pa se od njega to i traži.
      valid({ size, stock, orders }, answer, scene) {
        const have = Object.fromEntries(stock.map((s) => [s.name, s.qty]));
        let free = size, done = 0;
        for (const { name, qty } of orders) {
          if (!free) continue;
          if (name in have && have[name] >= qty) { have[name] -= qty; done++; } else if (scene.id === "rucno") free--;
        }
        return answer === `uspelo: ${done}, slobodnih veza: ${free}`;
      },
    },
    scenes: [task, manual, guard, closure],
    compare,
    deep: {
      title: "RAII guard instead of manual cleanup, dublje",
      figures: { "Struktura": roles, "Rešenje": runs, "Donja crta nije ime": underscore, "Redosled nestajanja": order, "Čuvar koji živi predugo": tooLong, "Transakcija: poništi ako niko ne potvrdi": transaction, "Kad se drop ne izvrši": skips },
      article: [
        ["Problem", `
          <p>Neke stvari moraju da se vrate: veza, brava, dozvola, privremeni fajl. Uzimanje je jedan red, a vraćanje je onoliko redova koliko funkcija ima izlaza. Broj izlaza raste, a spisak mesta na kojima treba vratiti postoji samo u glavi onoga ko piše.</p>`],
        ["Rešenje", `
          <p>Napravi vrednost čije postojanje <i>znači</i> „pozajmljeno je“. Prevodilac ionako prati gde svaka vrednost nestaje, pa mu prepusti i ovo. Spisak izlaza tada vodi onaj ko ne može da preskoči nijedan.</p>`],
        ["Analogija", `
          <p>Vrata hladnjače moraju da se zatvore za svakim ko prođe. Može na njima da piše „zatvorite vrata“, i većina zatvori, osim onoga ko istrči jer je zazvonio telefon. A može da stoji opruga, pa se zatvore za svakim, ma zašto izašao. Natpis je komentar iznad <code>give_back</code>, a opruga je <code>Drop</code>.</p>`],
        ["Struktura", `
          <ul><li><b>Skup</b>, <code>Pool</code>: izdaje resurs i prima ga nazad.</li>
          <li><b>Čuvar</b>, <code>Guard</code>: drži resurs i zna kome ga vraća.</li>
          <li><b><code>Drop</code></b>: jedino mesto na kome piše kako se vraća.</li>
          <li><b><code>Deref</code></b>: da se čuvar koristi kao sam resurs.</li>
          <li><b>Životni vek</b> <code>'a</code>: čuvar ne može da nadživi skup.</li></ul>`],
        ["Donja crta nije ime", `
          <p>Najčešća greška sa čuvarima. <code>let _ = izraz;</code> ne preuzima vrednost, pa privremeni čuvar nestaje na kraju tog reda. <code>let _conn = izraz;</code> je obična promenljiva; crta na početku samo utiša upozorenje da se ne koristi. Test <code>underscore_is_not_a_name</code> broji slobodne veze posle oba reda.</p>
          <p>Za brave iz standardne biblioteke prevodilac prijavljuje grešku: <code>non-binding let on a synchronization lock</code>. Za sopstveni tip ne kaže ništa.</p>`],
        ["Redosled nestajanja", `
          <p>Lokalne promenljive nestaju obrnutim redom od pravljenja, jer kasnija sme da koristi raniju. Polja strukture nestaju redom kojim su <b>navedena u deklaraciji</b>. Zbog toga zamena mesta dva polja, što izgleda kao ulepšavanje, može da promeni ponašanje. Test <code>drop_order</code> potvrđuje oba pravila.</p>`],
        ["Čuvar koji živi predugo", `
          <p>Čuvar bez imena u uslovu <code>match</code> ili <code>if let</code> živi duže nego što deluje. Prvi oblik drži bravu kroz sve grane, drugi je pusti pre njih:</p>
          <pre><code>match *lock.lock().unwrap() { … }     // zaključano u granama

let value = *lock.lock().unwrap();    // otključano na kraju reda
match value { … }</code></pre>
          <p>Izdanje 2024 je to skratilo za <code>if let</code>, tako što čuvar nestaje pre grane <code>else</code>. <code>match</code> je ostao isti. Primeri u <code>lib.rs</code> se prevode u oba izdanja i potvrđuju razliku. Detalji su u vodiču, <a href="https://doc.rust-lang.org/edition-guide/rust-2024/temporary-if-let-scope.html" target="_blank" rel="noopener">if let temporary scope</a>.</p>
          <p>U <code>async</code> kodu pazi na čuvara koji živi preko <code>.await</code>: drži resurs dok zadatak čeka. I <code>drop</code> ne može da čeka, jer nije <code>async</code>; vraćanje koje traži mrežu mora da ima izričitu metodu.</p>`],
        ["Transakcija: poništi ako niko ne potvrdi", `
          <p>Isti oblik sa obrnutim pitanjem. Čuvar ne vraća resurs, nego <b>staro stanje</b>, osim ako je posao potvrđen:</p>
          <pre><code>fn commit(mut self) {
    self.done = true;
}                          // ovde nestaje, i drop vidi true

impl Drop for Tx&lt;'_&gt; {
    fn drop(&amp;mut self) {
        if !self.done {
            self.stock.set(self.before);
        }
    }
}</code></pre>
          <p>Zaboravljen <code>commit</code> znači poništeno, a ne pola upisano. Zaborav je ovde bezbedna greška. A pošto <code>commit</code> uzima <code>self</code>, drugi poziv se ne prevodi: <code>error[E0382]: use of moved value: `+"`tx`"+`</code>.</p>
          <p>U pravoj bazi <code>commit</code> vraća <code>Result</code>. Baš zato ne sme da bude u <code>drop</code>: neuspela potvrda mora nekome da se javi.</p>`],
        ["Greška pri zatvaranju", `
          <p><code>drop</code> ne vraća ništa, pa greška u njemu nema kuda. Test <code>buf_writer_swallows_the_error</code> piše na disk bez mesta: <code>write_all</code> uspe, jer tekst ode samo u bafer, a kad <code>BufWriter</code> nestane, greška pri pravom upisu se izgubi bez traga. Izričit <code>flush()?</code> je pokaže.</p>
          <p>Pravilo: <code>Drop</code> je mreža za slučaj greške, a na uspešnom putu zovi izričito <code>flush</code>, <code>close</code> ili <code>commit</code> kad god ishod nekoga zanima.</p>`],
        ["Kad se drop ne izvrši", `
          <p>Rust ne obećava da će se <code>drop</code> uvek izvršiti, pa na njemu sme da počiva urednost, ali ne i ispravnost memorije. U staroj verziji biblioteke su niti čekale jedna drugu u <code>drop</code>-u čuvara; pošto čuvar sme da se zaboravi, to nije bilo bezbedno i funkcija je uklonjena. Ceo slučaj je opisan u <a href="https://doc.rust-lang.org/nomicon/leaking.html" target="_blank" rel="noopener">Rustonomicon-u</a>. Zamena, <code>std::thread::scope</code>, prima zatvorenje.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Nešto se uzima iz ograničenog skupa, zaključava, otvara ili privremeno menja.</li>
          <li>Između uzimanja i vraćanja ima makar jedan <code>?</code>, <code>return</code> ili tuđi poziv koji može da padne.</li></ul>
          <p>Ne treba ti sopstveni <code>Drop</code> ako struktura samo sadrži <code>Vec</code>, <code>File</code> ili tuđeg čuvara: oni se sami čiste.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Potraži parove: <code>open</code> i <code>close</code>, <code>take</code> i <code>give_back</code>, <code>begin</code> i <code>end</code>.</li>
          <li>Napravi tip koji drži resurs i vezu ka onome kome se vraća. Neka prva funkcija vraća njega.</li>
          <li>Telo druge funkcije preseli u <code>Drop</code>, a nju sakrij, da niko ne vrati dvaput.</li>
          <li>Dodaj <code>Deref</code> ako se resurs koristi direktno, i <code>#[must_use]</code> sa razlogom.</li>
          <li>Obriši ručna vraćanja. Ako vraćanje može da ne uspe, dodaj metodu koja uzima <code>self</code> i vraća <code>Result</code>.</li>
          <li>Test napiši za izlaz sa greškom, a ne za uspešan: posle greške broj slobodnih mora biti isti.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> nova provera sa <code>?</code> ne traži da se setiš veze.</li>
          <li><b>Za:</b> obaveza putuje sa vrednošću. Funkcija koja vrati <code>Guard</code> predala je i dužnost vraćanja, i to piše u potpisu.</li>
          <li><b>Protiv:</b> trenutak vraćanja se ne vidi. Zauzeta veza tokom sporog poziva ne bode oči.</li>
          <li><b>Protiv:</b> čuvar pozajmljuje skup, pa se teško stavlja u dugovečnu strukturu ili šalje u drugu nit. Tada skup ide u <code>Arc</code>, a čuvar drži njegovu kopiju.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../../concepts/drop.html"><b>Drop</b></a>: kako radi sam mehanizam, kad nije potreban i kako se piše za duboke strukture.</li>
          <li><a href="../question_mark/index.html"><b>Question mark instead of unwrap</b></a>: upitnik je izlaz zbog koga čuvar i treba.</li>
          <li><a href="../typestate/index.html"><b>Typestate instead of runtime flags</b></a>: <code>commit(self)</code> koji potroši vrednost je isti potez.</li>
          <li><a href="../../patterns/proxy/index.html"><b>Proxy</b></a>: i čuvar stoji ispred pravog objekta i prosleđuje mu pozive.</li>
          <li><a href="../../concepts/rc-i-refcell.html"><b>Rc i RefCell</b></a> i <a href="../../concepts/weak.html"><b>Weak</b></a>: čuvari u biblioteci, i krug koji ih zadrži zauvek.</li>
          <li><a href="../../problems/leetcode_0173_bst_iterator/index.html"><b>Zadatak 173</b></a>: iterator koji u <code>drop</code>-u vraća stablo u prvobitno stanje.</li><li><a href="../../memory/memory_leaks/index.html"><b>Memory leaks</b></a>: čuvar koji se zaboravi, pa se njegov <code>drop</code> nikad ne izvrši.</li><li><a href="../scoped_access/index.html"><b>Closure scope instead of returned guard</b></a>: kad kraj posla ne sme da zavisi od toga da li je čuvar pušten.</li><li><a href="../../memory/panic_unwind/index.html"><b>Panic and unwinding</b></a>: zašto se čuvar pusti i kad posao pukne.</li><li><a href="../io_traits/index.html"><b>Read and Write instead of File</b></a>: greška pri upisu koju <code>drop</code> ne može da vrati.</li><li><a href="../../memory/binary_heap_layout/index.html"><b>BinaryHeap in memory</b></a>: <code>PeekMut</code>: kraj bloka vrati broj na pravo mesto.</li><li><a href="../../memory/shadowing/index.html"><b>Shadowing</b></a>: zašto novo ime preko čuvara ne pušta čuvara.</li><li><a href="../graceful_shutdown/index.html"><b>Graceful shutdown</b></a>: kad <code>drop</code> čeka nit, a polje još drži kanal otvorenim.</li><li><a href="../explicit_close/index.html"><b>Explicit close instead of Drop</b></a>: kad poslednja radnja može da ne uspe, pa <code>Drop</code> nije dovoljan.</li><li><a href="../exit_code/index.html"><b>ExitCode instead of process::exit</b></a>: program koji se završi mimo čuvara, i <code>main</code> koji ga sačeka.</li><li><a href="../../memory/closure_captures/index.html"><b>Closures capture fields</b></a>: kako čuvar ostane van zatvorenja i prestane prerano.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/ops/trait.Drop.html" target="_blank" rel="noopener">std::ops::Drop</a>, <a href="https://doc.rust-lang.org/reference/destructors.html" target="_blank" rel="noopener">Destructors</a>, <a href="https://doc.rust-lang.org/std/io/struct.BufWriter.html" target="_blank" rel="noopener">BufWriter</a>, <a href="https://doc.rust-lang.org/std/mem/fn.forget.html" target="_blank" rel="noopener">mem::forget</a> i atribut <a href="https://doc.rust-lang.org/reference/attributes/diagnostics.html#the-must_use-attribute" target="_blank" rel="noopener">must_use</a>.</p>`],
      ],
    },
  });
})();
