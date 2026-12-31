// Command (GoF): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const COLS = 8, ROWS = 4;
  const DIR = { desno: [1, 0], levo: [-1, 0], dole: [0, 1], gore: [0, -1] };
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const at = ([x, y]) => `(${x},${y})`;
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const clamp = ([x, y]) => [Math.max(0, Math.min(COLS - 1, x)), Math.max(0, Math.min(ROWS - 1, y))];
  const split = (text) => { const [name, n] = text.split(" "); return [name, Number(n ?? 1)]; };

  /**
   * Izvršava program i vraća stanje posle svakog koraka. Zapis u istoriji nosi i trag (`from`, `fresh`).
   * `loose` poništava kao src/branches.rs: suprotnom radnjom, bez traga.
   */
  const play = (program, loose) => {
    let s = { pos: [0, 0], paint: [], done: [], undone: [] };
    const out = [{ ...s, kind: "start", before: s }];
    const apply = (s, e) => {
      const [name, n] = split(e.text);
      if (name === "oboji") { const fresh = !s.paint.some((p) => same(p, s.pos)); return [{ ...s, paint: fresh ? [...s.paint, s.pos] : s.paint }, { ...e, fresh }]; }
      const pos = clamp([s.pos[0] + DIR[name][0] * n, s.pos[1] + DIR[name][1] * n]);
      return [{ ...s, pos }, { ...e, from: s.pos, to: pos }];
    };
    program.forEach((text, id) => {
      const before = s;
      let kind = "do", e = null;
      if (text === "vrati") {
        kind = "undo"; e = s.done.at(-1);
        if (e) {
          const [name, n] = split(e.text);
          s = { ...s, done: s.done.slice(0, -1), undone: [...s.undone, e] };
          if (name === "oboji") s.paint = loose ? s.paint.filter((p) => !same(p, s.pos)) : e.fresh ? s.paint.slice(0, -1) : s.paint;
          else s.pos = loose ? clamp([s.pos[0] - DIR[name][0] * n, s.pos[1] - DIR[name][1] * n]) : e.from;
        }
      } else if (text === "ponovi") {
        kind = "redo"; const next = s.undone.at(-1);
        if (next) { [s, e] = apply({ ...s, undone: s.undone.slice(0, -1) }, next); s.done = [...s.done, e]; }
      } else { [s, e] = apply(s, { id, text }); s.done = [...s.done, e]; s.undone = []; }
      out.push({ ...s, kind, e, id, text, before });
    });
    return out;
  };
  const result = (s) => `${at(s.pos)} obojeno ${s.paint.length}`;
  /** Šta je korak stvarno promenio, kratko. */
  const effect = (st) => {
    if (!st.e) return "nema ničega";
    const d = Math.abs(st.pos[0] - st.before.pos[0]) + Math.abs(st.pos[1] - st.before.pos[1]), [name, n] = split(st.e.text);
    if (name === "oboji") return st.paint.length > st.before.paint.length ? "nova boja" : st.paint.length < st.before.paint.length ? "boja skinuta" : "ništa novo";
    return st.kind === "undo" ? `nazad za ${d}` : d < n ? `pomak ${d}, zid` : `pomak ${d}`;
  };

  // ---------- tabla i istorija ----------
  const X = 24, Y = 46, C = 40, mid = ([x, y]) => [X + x * C + C / 2, Y + y * C + C / 2];
  const board = (s, { want, trail = true, now = "" } = {}) => {
    const m = [mark.text("bs", X + COLS * C, 32, now, { anchor: "end", size: 13, cls: "strong" }), mark.text("bt", X, 32, `robot ${at(s.pos)}`, { cls: "label", size: 14 })];
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) m.push(mark.cell(`b${x}_${y}`, X + x * C, Y + y * C, C, C, "", { over: true, state: s.paint.some((p) => same(p, [x, y])) ? "found" : "idle" }));
    if (trail && s.before && !same(s.before.pos, s.pos)) {
      const [x1, y1] = mid(s.before.pos), [x2, y2] = mid(s.pos), l = Math.hypot(x2 - x1, y2 - y1);
      m.push(mark.link("trail", x1, y1, x2 - (x2 - x1) / l * 17, y2 - (y2 - y1) / l * 17, { arrow: true, state: "active" }));
    }
    if (want && !same(want, s.pos)) { const [x, y] = mid(want); m.push(mark.cell("want", x - 14, y - 14, 28, 28, "", { round: true, over: true, state: "ghost" })); }
    const [x, y] = mid(s.pos);
    m.push(mark.cell("robot", x - 14, y - 14, 28, 28, "R", { size: 14, round: true, over: true, state: want && !same(want, s.pos) ? "compare" : "active" }));
    return m;
  };
  /** Natpis iznad table: koja radnja je na redu. */
  const step = (f, program) => (f.end ? "kraj" : f.make ? `${f.n + 1}. ${f.make.text}` : f.n ? `${f.n}. ${program[f.n - 1]}` : "početak");
  const DONE = { x: 388, w: 172 }, UNDONE = { x: 576, w: 160 }, rowY = (i) => 46 + i * 34;
  const heads = (a, b) => [mark.text("dh", DONE.x, 32, a, { cls: "label", size: 14 }), mark.text("uh", UNDONE.x, 32, b, { cls: "label", size: 14 })];
  const card = (key, col, i, t, state) => mark.cell(key, col.x, rowY(i), col.w, 28, t, { size: 12, state });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Robot koji ume da vrati radnju", height: 336,
    lead: "Robot se kreće po tabli od 8 × 4 polja i boji polja. Dugme „vrati“ poništava poslednju radnju, a „ponovi“ je izvršava opet. Robot ne izlazi sa table: zid ga zaustavi.",
    article: [
      ["Šta se tačno traži", `
        <p>Program je spisak radnji. <code>desno</code>, <code>levo</code>, <code>dole</code> i <code>gore</code> imaju broj polja (bez broja je 1), a <code>oboji</code> boji polje na kome robot stoji. <code>vrati</code> i <code>ponovi</code> rade nad istorijom, i kad je ona prazna ne rade ništa. Nova radnja posle vraćanja briše ono što je moglo da se ponovi.</p>
        <p>Izlaz je mesto robota i broj obojenih polja na kraju.</p>`],
      ["Ključno zapažanje", `
        <p>Nalog i njegov učinak nisu isto. Radnja <code>desno 5</code> sa polja 0 pomeri robota za 5, a sa polja 5 samo za 2, jer je tu zid. Radnja <code>oboji</code> na već obojenom polju ne uradi ništa.</p>
        <p>„Vrati“ mora da poništi <b>učinak</b>, a u spisku pritisnutih dugmadi piše samo <b>nalog</b>. Iz naloga se učinak ne može naknadno izračunati, jer je mesto polaska već izgubljeno.</p>`],
      ["Šta sve hoćemo od radnje", `
        <p>Da se izvrši, da se poništi, da se ponovi, da se zapiše i možda sutra pusti na drugom robotu. Poziv metode ne ume ništa od toga: kad se završi, od njega ne ostane trag. Treba nam radnja koja <i>postoji</i> i pošto je izvršena.</p>`],
    ],
    frames(program) {
      const st = play(program), f = st.map((s, i) => ({ n: i, say: i ? ({
        do: `${code(s.text)}: ${code(effect(s))}.${/zid/.test(effect(s)) ? " Traženo je više, ali zid je zaustavio robota." : ""}`,
        undo: s.e ? `${code("vrati")} poništava ${code(s.e.text)}: ${code(effect(s))}.` : `${code("vrati")}: istorija je prazna, pa se ništa ne menja.`,
        redo: s.e ? `${code("ponovi")} izvršava ${code(s.e.text)} još jednom.` : `${code("ponovi")}: nema šta da se ponovi.`,
      })[s.kind] : `Robot je u gornjem levom uglu, na ${code("(0,0)")}. Program ima radnji: ${program.length}.` }));
      const pair = twins(st);
      f.push({ n: program.length, pair: pair ?? [], say: pair ? `Pogledaj dva ista naloga, ${code(program[pair[0] - 1])}: jednom ${code(effect(st[pair[0]]))}, drugi put ${code(effect(st[pair[1]]))}. <b>Iz teksta naloga se ne vidi šta treba vratiti.</b>`
        : "Desno je učinak svake radnje. On zavisi i od mesta robota, a ne samo od naloga: uz zid bi ista radnja pomerila robota manje." });
      f.push({ n: program.length, pair: pair ?? [], needs: true, answer: result(st.at(-1)), say: "Od radnje se traže četiri stvari, i tri od njih dolaze <b>posle</b> izvršavanja. Zato radnja mora da ostane zapisana, zajedno sa onim što je stvarno promenila." });
      return f;
    },
    draw(f, program) {
      const st = play(program), m = board(st[f.n], { trail: !f.pair });
      m.push(mark.text("ph", 388, 32, "program", { cls: "label", size: 14 }), mark.text("eh", 552, 32, "učinak", { cls: "label", size: 14 }));
      program.forEach((t, i) => {
        const hot = f.pair?.includes(i + 1);
        m.push(mark.cell(`p${i}`, 388, rowY(i), 148, 28, `${i + 1}. ${t}`, { size: 13, state: hot ? "compare" : f.pair ? "idle" : i + 1 === f.n ? "active" : i + 1 < f.n ? "seen" : "idle" }));
        if (i < f.n) m.push(mark.text(`e${i}`, 552, rowY(i) + 19, effect(st[i + 1]), { size: 13, cls: hot ? "strong" : "" }));
      });
      if (f.needs) ["izvrši", "poništi", "ponovi", "zapiši"].forEach((t, i) => m.push(mark.cell(`need${i}`, 24 + i * 82, 246, 74, 40, t, { size: 13, state: i ? "compare" : "seen" })));
      return m;
    },
  };
  /** Prvi par koraka sa istim nalogom, a različitim učinkom. */
  const twins = (st) => { for (let i = 1; i < st.length; i++) for (let j = i + 1; j < st.length; j++) if (st[i].kind === "do" && st[i].text === st[j].text && effect(st[i]) !== effect(st[j])) return [i, j]; return null; };

  // ---------- 1. dva spiska radnji ----------
  const AP = { desno: '"desno" => self.at.0 = (self.at.0 + n).min(LAST.0),', levo: '"levo" => self.at.0 = (self.at.0 - n).max(0),', dole: '"dole" => self.at.1 = (self.at.1 + n).min(LAST.1),', gore: '"gore" => self.at.1 = (self.at.1 - n).max(0),', oboji: '"oboji" if !self.painted.contains(&self.at) => {' };
  const RE = { desno: '"desno" => self.at.0 = (self.at.0 - n).max(0),', levo: '"levo" => self.at.0 = (self.at.0 + n).min(LAST.0),', dole: '"dole" => self.at.1 = (self.at.1 - n).max(0),', gore: '"gore" => self.at.1 = (self.at.1 + n).min(LAST.1),', oboji: '"oboji" => self.painted.retain(|&p| p != self.at),' };
  const branches = {
    id: "grane", tab: "1. Bez obrasca", name: "Dva spiska grana", file: "branches", title: "Istorija pritisnutih dugmadi i suprotna radnja", height: 336,
    time: "O(1) po radnji", space: "O(n)",
    lead: "Istorija čuva tekst radnje, a „vrati“ izvrši suprotnu: za <code>desno 5</code> ode 5 ulevo. Deluje očigledno, i tačno je svuda osim uz zid i na već obojenom polju.",
    pro: "Istorija je spisak reči, bez ijednog novog tipa", con: "Učinak se nagađa iz naloga; svaka nova radnja traži granu na dva udaljena mesta",
    article: [
      ["Zašto se ovako počinje", `
        <p>Kretanje ima prirodnu suprotnost, pa je <code>reverse</code> napisan za minut, prepisivanjem <code>apply</code> sa obrnutim znakom. Na sredini table radi savršeno, i baš tu se obično i proba.</p>`],
      ["Gde tačno pukne", `
        <p>Suprotna radnja vraća <b>onoliko koliko je traženo</b>, a ne onoliko koliko je urađeno. <code>desno 5</code> sa polja 5 stane na 7, a <code>reverse</code> ode sa 7 na 2. Od tog trenutka je svaka sledeća radnja na pogrešnom mestu, pa jedna greška pokvari ceo ostatak programa.</p>
        <p>Kod bojenja je isto: drugo <code>oboji</code> na istom polju ne promeni ništa, a njegovo poništavanje skine boju koju je stavilo prvo.</p>`],
      ["Zašto popravka nije samo jedan uslov", `
        <p>U trenutku poništavanja mesto polaska više nigde ne piše, pa nema uslova koji bi ga izračunao. Mora da se zapamti ranije, u <code>apply</code>, i da ode u istoriju uz nalog. Čim se to uradi, istorija više nije spisak reči, nego spisak komandi.</p>`],
      ["Druga cena: dva spiska", `
        <p>Pet radnji je pet grana u <code>apply</code> i pet u <code>reverse</code>. Za novu radnju prevodilac ne upozorava na drugi spisak, jer tamo postoji grana <code>_</code>. Nova radnja bi se izvršavala, a „vrati“ bi je samo tiho skinuo iz istorije.</p>`],
      ["Složenost", `<p>Pomeraj je stalan broj koraka, a bojenje gleda spisak obojenih polja, najviše 32. Istorija raste sa brojem radnji.</p>`],
    ],
    frames(program) {
      const st = play(program, true), ok = play(program), f = [];
      st.forEach((s, i) => {
        if (!i) return f.push({ n: 0, hl: ["    done: Vec<&'a str>,"], say: "Istorija je spisak tekstova. U njoj će pisati šta je pritisnuto, i ništa drugo." });
        const [name] = s.e ? split(s.e.text) : [], right = same(s.pos, ok[i].pos) && s.paint.length === ok[i].paint.length, was = same(s.before.pos, ok[i - 1].pos) && s.before.paint.length === ok[i - 1].paint.length;
        f.push({ n: i, hl: [!s.e ? (s.kind === "undo" ? "if let Some(last) = self.done.pop() {" : "if let Some(next) = self.undone.pop() {") : (s.kind === "undo" ? RE : AP)[name]], say:
          !s.e ? `${code(s.text)}: spisak je prazan, pa se ne dešava ništa.`
            : s.kind === "undo" ? (name === "oboji" ? `${code("reverse(oboji)")} skida boju sa polja ${code(at(s.pos))}.` : `${code(`reverse(${s.e.text})`)} ide nazad za ${code(split(s.e.text)[1])}, koliko piše u nalogu.`)
              + (was && !right ? (same(s.pos, ok[i].pos) ? " <b>Ali to polje je obojila ranija radnja</b>, pa je trebalo da ostane." : ` <b>Robot je na ${code(at(s.pos))}, a krenuo je sa ${code(at(ok[i].pos))}.</b>`) : "")
              : `${code(`apply(${s.e.text})`)}: ${code(effect(s))}. U istoriju ide ${code(s.e.text)}${/zid/.test(effect(s)) ? ", a da je zid skratio pomeraj ne piše nigde" : effect(s) === "ništa novo" ? ", kao da je nešto obojeno" : ""}.${!right && was ? "" : !right ? " Polazi se sa pogrešnog stanja, pa je pogrešan i rezultat." : ""}` });
      });
      const a = result(st.at(-1)), b = result(ok.at(-1));
      f.push({ n: program.length, end: true, answer: a, hl: ["fn reverse(&mut self, text: &str) {"], say: a === b ? `Rezultat ${code(a)} je ovog puta tačan: nijedno vraćanje nije naišlo na zid ni na već obojeno polje. Probaj primer „Zid“.`
        : `Na kraju je ${code(a)}, a treba ${code(b)}. Svaka grana u ${code("reverse")} je „suprotna“, ali poništavanje nije suprotna radnja, nego povratak na ono što je bilo.` });
      return f;
    },
    draw(f, program) {
      const s = play(program, true)[f.n], ok = play(program)[f.n], m = board(s, { want: ok.pos, now: step(f, program) });
      m.push(...heads("done: tekst", "undone: tekst"));
      s.done.forEach((e, i) => m.push(card(`h${e.id}`, DONE, i, e.text, s.kind !== "undo" && s.e?.id === e.id && !f.end ? "active" : "idle")));
      s.undone.forEach((e, i) => m.push(card(`h${e.id}`, UNDONE, i, e.text, s.kind === "undo" && s.e?.id === e.id && !f.end ? "active" : "idle")));
      const a = { x: 24, y: 236, w: 150, h: 50 }, r = { x: 194, y: 236, w: 150, h: 50 };
      m.push(...box("fa", a, "apply", { lines: ["5 grana"], state: f.end ? "idle" : s.e && s.kind !== "undo" ? "active" : "idle" }), ...box("fr", r, "reverse", { lines: ["istih 5, obrnuto"], state: f.end ? "compare" : s.e && s.kind === "undo" ? "active" : "idle" }));
      const bad = !same(s.pos, ok.pos) ? `treba ${at(ok.pos)}, isprekidani krug` : s.paint.length !== ok.paint.length ? `treba obojeno ${ok.paint.length}, a ne ${s.paint.length}` : "";
      m.push(mark.text("note", 24, 316, bad, { size: 13, cls: "strong" }));
      return m;
    },
  };

  // ---------- 2. komande kao objekti ----------
  const type = (e) => (split(e.text)[0] === "oboji" ? "Paint" : "Move");
  const trace = (e) => (e.from ? `${e.text} od ${at(e.from)}` : e.fresh == null ? e.text : `${e.text}, ${e.fresh ? "nova boja" : "bez učinka"}`);
  const FLOW = { p: { x: 24, y: 236, w: 84, h: 50 }, c: { x: 144, y: 236, w: 104, h: 50 }, r: { x: 284, y: 236, w: 84, h: 50 } };
  const command = {
    id: "komande", tab: "2. Command", name: "Komande kao objekti", file: "command", title: "Radnja je objekat koji ume da se poništi", height: 336,
    time: "O(1) po radnji", space: "O(n)",
    lead: "Svaki pritisak napravi objekat sa dve metode, <code>execute</code> i <code>undo</code>. Pri izvršavanju on sam zapamti ono što će mu trebati za povratak. Tabla sa dugmadima drži samo spisak takvih objekata.",
    pro: "Panel ne zna nijednu radnju po imenu; novu komandu može da doda i tuđ paket, pa i komandu od više komandi", con: "Alokacija po radnji; komanda iza trait-a ne može da se ispiše, uporedi ni sačuva bez novih metoda",
    article: [
      ["Ideja", `
        <p>Četiri uloge. <b>Receiver</b> je <code>Robot</code>, koji se samo pomera i boji. <b>Command</b> je trait sa <code>execute</code> i <code>undo</code>. <b>Invoker</b> je <code>Panel</code>, koji drži istoriju i zove te dve metode. <b>Client</b> je <code>parse</code>, jedino mesto koje zna koje radnje postoje.</p>
        <p>Izvršavanje i poništavanje iste radnje sada stoje jedno pored drugog, u istom <code>impl</code> bloku. Ko doda radnju bez <code>undo</code>, ne može da prevede program.</p>`],
      ["Zašto je poništavanje tačno", `
        <p><code>execute</code> pre izmene zapiše stanje koje menja. <code>undo</code> ga vrati, pa je par „izvrši, poništi“ uvek bez učinka. Pošto se istorija skida od poslednje ka prvoj, komanda se poništava tačno u stanju koje je sama ostavila. Test u <code>lib.rs</code> to proverava na svim programima od pet radnji: posle pet vraćanja robot je uvek na početku i ništa nije obojeno.</p>
        <p>Isto svojstvo opravdava i <code>painted.pop()</code> u <code>Paint::undo</code>: sve što je obojeno kasnije već je poništeno, pa je svoja boja poslednja.</p>`],
      ["Zamke", `
        <ul><li><b>Trag pri ponavljanju.</b> <code>redo</code> zove <code>execute</code> ponovo, i trag se upisuje iznova. Ko bi ga prvi put upisao u <code>parse</code>, dobio bi mesto robota pri <i>pravljenju</i> komande, a ne pri izvršavanju.</li>
        <li><b>Zaboravljena budućnost.</b> Posle nove radnje <code>undone</code> mora da se isprazni. Inače „ponovi“ izvrši radnju iz istorije koja se nije dogodila.</li>
        <li><b>Izmena mimo komandi.</b> Ako neko pomeri robota direktno, traženi povratak više ne odgovara stvarnom stanju. Sve izmene moraju da idu kroz <code>run</code>.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Komanda iz knjige u polju drži referencu na primaoca. U Rustu bi tada svaka komanda u istoriji držala <code>&amp;mut Robot</code>, a takva referenca sme da postoji samo jedna. Zato primalac dolazi kao argument: <code>execute(&amp;mut self, robot: &amp;mut Robot)</code>.</p>
        <p><code>Box&lt;dyn Command&gt;</code> je potreban jer <code>Move</code> i <code>Paint</code> nisu iste veličine, a stoje u istom <code>Vec</code>-u. Premeštanje između <code>done</code> i <code>undone</code> seli samo kutiju.</p>`],
      ["Složenost", `<p>Svaka radnja je jedan poziv i jedna alokacija. Istorija raste sa brojem radnji; pravi uređivači joj zato daju granicu.</p>`],
    ],
    frames(program) {
      const st = play(program), told = new Set(), f = [{ n: 0, hl: ["pub struct Panel {"], say: `Panel drži robota i dva spiska komandi. Nijednu radnju ne zna po imenu, samo da ume ${code("execute")} i ${code("undo")}.` }];
      st.slice(1).forEach((s, k) => {
        const n = k + 1, first = !told.has(s.kind + (s.e ? type(s.e) : ""));
        told.add(s.kind + (s.e ? type(s.e) : ""));
        if (!s.e) return f.push({ n, hl: [s.kind === "undo" ? "if let Some(mut last) = self.done.pop() {" : "if let Some(mut next) = self.undone.pop() {"], say: `${code(s.text)}: spisak je prazan, pa nema komande koju bi panel pozvao.` });
        const t = type(s.e);
        if (s.kind === "do") {
          if (first) f.push({ n: k, make: s.e, hl: [t === "Move" ? "Some(Box::new(Move { by, from: (0, 0) }))" : '"oboji" => return Some(Box::new(Paint { fresh: false })),'], say: `${code(s.text)} postaje objekat ${code(t)}. Ništa još nije izvršeno; ${t === "Move" ? `polje ${code("from")}` : `polje ${code("fresh")}`} dobija pravu vrednost tek pri izvršavanju.` });
          f.push({ n, hl: [t === "Move" ? "self.from = robot.at;" : "self.fresh = !robot.painted.contains(&robot.at);"], say: t === "Move" ? `${first ? "Komanda prvo zapiše odakle polazi" : "Zapisuje se polazak"}, ${code(at(s.e.from))}, pa pomeri robota na ${code(at(s.pos))}.${/zid/.test(effect(s)) ? " Zid je skratio put, ali to sada nije važno: polazak je zapisan." : ""}`
            : s.e.fresh ? `Polje ${code(at(s.pos))} nije bilo obojeno, pa komanda pamti da je boja njena.` : `Polje ${code(at(s.pos))} je već obojeno. Komanda pamti da nije promenila ništa.` });
        } else if (s.kind === "undo") f.push({ n, hl: [t === "Move" ? "robot.at = self.from;" : s.e.fresh ? "robot.painted.pop();" : "if !self.fresh {"], say: `Panel skine poslednju komandu i pozove ${code("undo")}. ${t === "Move" ? `Robot se vraća na zapisano mesto, ${code(at(s.e.from))}.` : s.e.fresh ? "Boja je bila njena, pa je skida." : "Ona nije ništa obojila, pa ništa i ne skida."}` });
        else f.push({ n, hl: ["next.execute(&mut self.robot);"], say: `Ista komanda se izvršava ponovo: ${code(s.e.text)}, ${code(effect(s))}. Trag se upisuje iznova.` });
      });
      const loose = result(play(program, true).at(-1)), a = result(st.at(-1));
      f.push({ n: program.length, end: true, answer: a, hl: ["pub trait Command {"], say: `Rezultat je ${code(a)}.${loose === a ? "" : ` Prvo rešenje je za isti program dalo ${code(loose)}.`} Nova radnja bi bila nov tip sa dve metode i grana u ${code("parse")}; panel i robot se ne bi menjali.` });
      return f;
    },
    draw(f, program) {
      const s = play(program)[f.n], live = !f.end && !f.make && s.e, m = board(f.make ? { ...s, before: s } : s, { now: step(f, program) });
      m.push(...heads("done: komande", "undone: komande"));
      const put = (col, kinds) => (e, i) => m.push(card(`h${e.id}`, col, i, trace(e), live && kinds.includes(s.kind) && s.e.id === e.id ? "active" : "idle"));
      s.done.forEach(put(DONE, ["do", "redo"])); s.undone.forEach(put(UNDONE, ["undo"]));
      const now = f.make ?? (live ? s.e : null), what = f.make ? "nova" : live ? (s.kind === "undo" ? "undo()" : "execute()") : "spisak";
      m.push(...box("fp", FLOW.p, "Panel", { state: now ? "active" : "idle" }), ...box("fc", FLOW.c, now ? type(now) : "Command", { lines: [now ? what : "trait"], state: f.make ? "found" : live ? "active" : "idle" }), ...box("fr", FLOW.r, "Robot", { state: live ? "active" : "idle" }),
        ...wire("w1", FLOW.p, FLOW.c, { state: live ? "active" : "idle" }), ...wire("w2", FLOW.c, FLOW.r, { state: live ? "active" : "idle" }));
      m.push(mark.text("note", 24, 316, `obojeno ${s.paint.length}`, { size: 13 }));
      return m;
    },
  };

  // ---------- 3. nalog i trag ----------
  const order = (e) => { const [name, n] = split(e.text); return name === "oboji" ? "Paint" : `Move(${DIR[name][0] * n},${DIR[name][1] * n})`; };
  const change = (e) => (e.from ? `od ${at(e.from)}` : e.fresh ? "Painted" : "Nothing");
  const data = {
    id: "podaci", tab: "3. Nalog i trag", name: "Nalog i trag kao podaci", file: "data", title: "Enum za nalog, enum za ono što se dogodilo", height: 336,
    time: "O(1) po radnji", space: "O(n)", best: true,
    lead: "Kad su sve radnje poznate, komanda ne mora da bude objekat sa ponašanjem. Nalog je mala vrednost, a izvršavanje vrati drugu malu vrednost: trag o tome šta je stvarno promenjeno.",
    pro: "Istorija je podatak: može da se ispiše, sačuva, uporedi i pusti na drugom robotu; nema alokacije po komandi", con: "Spisak radnji je zatvoren; nova se ne može dodati iz drugog paketa",
    article: [
      ["Šta je razdvojeno", `
        <p>U prethodnom rešenju jedan objekat nosi i nalog i trag, pa polje <code>from</code> postoji i pre nego što ima smisla; <code>parse</code> tamo upisuje lažno <code>(0, 0)</code>. Ovde su to dva tipa. <code>Command</code> postoji pre izvršavanja, <code>Change</code> nastaje njime, i ne postoji trenutak u kome je neka vrednost „još ne važi“.</p>`],
      ["Zašto je poništavanje tačno", `
        <p>Isti razlog kao ranije: <code>apply</code> vraća ono što je bilo, a istorija se skida unazad. Razlika je što <code>revert</code> prima <b>samo trag</b>. Ne može ni slučajno da računa iz naloga, jer ga nema među argumentima. Greška iz prvog rešenja se ovde ne može napisati.</p>`],
      ["Šta se dobija time što je nalog podatak", `
        <p>Spisak <code>Vec&lt;Command&gt;</code> može da ode u fajl, preko mreže ili u test, i da se pusti na drugom robotu sa drugog mesta. Test <code>commands_can_be_stored</code> radi baš to. Komandu kao <code>Box&lt;dyn Command&gt;</code> možeš samo da pozoveš.</p>`],
      ["Gde prestaje da važi", `
        <p>Nova radnja je nova varijanta, grana u <code>parse</code> i grana u <code>apply</code>, a nekad i nova vrsta traga. Prevodilac pokaže <code>match</code> blokove u kojima grana nedostaje. Ali sve te izmene su u ovom fajlu, pa dodatak iz drugog paketa ne može da ih napravi. Tada se ide na drugo rešenje.</p>`],
      ["Detalji u Rustu", `
        <p>Oba tipa su <code>Copy</code>, pa istorija ne traži posebnu alokaciju po komandi, samo prostor u <code>Vec</code>-u. Robot nigde nije pozajmljen duže od jednog poziva.</p>
        <p>U <code>undone</code> ide samo nalog. Trag bi tamo bio zastareo podatak: pri ponavljanju <code>apply</code> ionako pravi nov.</p>`],
      ["Složenost", `<p>Isto kao kod objekata: stalan posao po radnji, a istorija raste sa brojem radnji.</p>`],
    ],
    frames(program) {
      const st = play(program), told = new Set(), f = [{ n: 0, hl: ["let mut done: Vec<(Command, Change)> = Vec::new();"], say: `Istorija je niz parova: ${code("Command")} kaže šta je traženo, a ${code("Change")} šta se dogodilo.` }];
      st.slice(1).forEach((s, k) => {
        const n = k + 1;
        if (!s.e) return f.push({ n, hl: [s.kind === "undo" ? "if let Some((command, change)) = done.pop() {" : "if let Some(next) = undone.pop() {"], say: `${code(s.text)}: spisak je prazan, ništa se ne menja.` });
        const key = s.kind === "undo" ? "u" : "d", t = type(s.e), first = !told.has(key); told.add(key);
        if (s.kind === "undo") f.push({ n, hl: [t === "Move" ? "Change::MovedFrom(from) => self.at = from," : s.e.fresh ? "self.painted.pop();" : "Change::Nothing => {}"], say: `${code("revert")} dobija samo trag ${code(change(s.e))}. ${t === "Move" ? `Robot je opet na ${code(at(s.pos))}.` : s.e.fresh ? "Skida se poslednja boja." : "Nema šta da se vrati."}${first ? " Trag se tu troši, a nalog prelazi desno, za slučaj da zatreba ponavljanje." : ""}` });
        else f.push({ n, hl: [s.kind === "redo" ? "let change = robot.apply(next);" : t === "Move" ? "let from = self.at;" : s.e.fresh ? "self.painted.push(self.at);" : "// Već obojeno: nema šta ni da se poništi."], say: `${s.kind === "redo" ? `${code("ponovi")} izvršava nalog iz početka: ` : ""}${code(`apply(${order(s.e)})`)} vraća trag ${code(change(s.e))}.${first ? " Nalog i trag zajedno idu u istoriju." : /zid/.test(effect(s)) ? " Zid je skratio pomeraj, ali trag čuva polazak, a ne broj polja." : !s.e.from && !s.e.fresh ? " Polje je već obojeno, pa je i trag prazan." : ""}` });
      });
      f.push({ n: program.length, end: true, answer: result(st.at(-1)), hl: ["pub fn revert(&mut self, change: Change) {"], say: `Rezultat je ${code(result(st.at(-1)))}, isti kao kod objekata. Istorija je ovde spisak vrednosti, pa može da se ispiše, sačuva i pusti ponovo.` });
      return f;
    },
    draw(f, program) {
      const s = play(program)[f.n], live = !f.end && s.e, m = board(s, { now: step(f, program) }), undo = live && s.kind === "undo";
      m.push(...heads("done: nalog i trag", "undone: samo nalog"));
      s.done.forEach((e, i) => { const on = live && !undo && s.e.id === e.id; m.push(mark.cell(`h${e.id}`, 388, rowY(i), 92, 28, order(e), { size: 12, state: on ? "active" : "idle" }), mark.cell(`c${e.id}`, 484, rowY(i), 76, 28, change(e), { size: 12, state: on ? "found" : "seen" })); });
      s.undone.forEach((e, i) => m.push(mark.cell(`h${e.id}`, UNDONE.x, rowY(i), 92, 28, order(e), { size: 12, state: undo && s.e.id === e.id ? "active" : "idle" })));
      const A = { x: 24, y: 236, w: 98, h: 50 }, F = { x: 150, y: 236, w: 92, h: 50 }, B = { x: 270, y: 236, w: 98, h: 50 };
      m.push(...box("fa", A, undo ? "Robot" : "nalog", { lines: [undo ? at(s.pos) : live ? order(s.e) : "Command"], state: live ? (undo ? "found" : "active") : "idle" }),
        ...box("ff", F, undo ? "revert" : "apply", { state: live ? "active" : "idle" }),
        ...box("fb", B, "trag", { lines: [live ? change(s.e) : "Change"], state: live ? (undo ? "active" : "found") : "idle" }),
        ...(undo ? [...wire("w1", F, A, { state: "active" }), ...wire("w2", B, F, { state: "active" })] : [...wire("w1", A, F, { state: live ? "active" : "idle" }), ...wire("w2", F, B, { state: live ? "active" : "idle" })]));
      m.push(mark.text("note", 24, 316, `obojeno ${s.paint.length}`, { size: 13 }));
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: nalog i trag kao podaci",
    verdict: () => `<p>Dva spiska grana otpadaju jer daju pogrešno mesto čim zid skrati pomeraj: učinak se iz naloga ne može pogoditi. Objekti i podaci su oba tačni i rade isto. Robot ima konačan skup radnji, pa je <code>enum</code> dovoljan, a istorija postaje podatak koji se može sačuvati i ponovo pustiti.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad radnje dodaju i drugi (dodaci za uređivač, dugmad koja pravi korisnik), zatvoren <code>enum</code> ih ne prima. Tada uzmi <code>trait Command</code>.</li>
      <li><b>Najvažnije nije oblik</b> nego trag. I objekat koji u <code>undo</code> računa iz naloga ima istu grešku kao prvo rešenje.</li>
      <li><b>Brzina nije merena.</b> Radnju pokreće čovek ili program od nekoliko koraka.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>dva spiska grana</th><th>objekti</th><th>nalog i trag</th></tr></thead><tbody>
        <tr><td>nova radnja „skoči na početak“</td><td>grana u <code>apply</code>; u <code>reverse</code> nema suprotne radnje</td><td>nov tip i grana u <code>parse</code></td><td>varijanta i grane u <code>parse</code> i <code>apply</code>; trag već postoji</td></tr>
        <tr><td>radnja iz drugog paketa</td><td>ne može</td><td>može</td><td>ne može</td></tr>
        <tr><td>više radnji kao jedna</td><td>ne može</td><td>komanda koja drži spisak komandi</td><td>varijanta sa spiskom, i trag sa spiskom</td></tr>
        <tr><td>sačuvaj program u fajl</td><td>lako, to je već tekst</td><td>nova metoda u svakoj komandi</td><td>jedno pretvaranje za ceo <code>enum</code></td></tr>
        <tr><td>istorija od najviše 100 koraka</td><td>skidanje sa početka spiska</td><td>isto</td><td>isto</td></tr>
        <tr><td>isti program na drugom robotu</td><td>može</td><td>može, dok komande nisu u istoriji prvog</td><td>može, naloge samo prekopiraš</td></tr></tbody></table>`],
      ["Gde se ovo sreće", `
        <p><code>std::process::Command</code> nosi i ime ovog obrasca: program, argumenti i okolina se prvo slažu u vrednost, a tek <code>spawn</code>, <code>status</code> ili <code>output</code> je izvrše. Ista vrednost može da se pokrene i više puta. Poništavanja tu nema; ono je čest dodatak obrascu, a ne njegov uslov.</p>
        <p>Oblik „nalog je <code>enum</code>“ je uobičajen kad jedna nit šalje posao drugoj: kroz <code>std::sync::mpsc::channel</code> putuju vrednosti kao <code>Command::Move(5, 0)</code>, a druga nit ih redom izvršava. Za zatvorenja isto radi <code>Box&lt;dyn FnOnce() + Send&gt;</code>; to je komanda koja ume samo da se izvrši.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Par zatvorenja,</b> jedno za izvršavanje i jedno za poništavanje. Kraće od trait-a, ali trag tada mora da se deli između njih, najčešće kroz <code>Rc&lt;Cell&lt;…&gt;&gt;</code>.</li>
        <li><b>Snimak celog stanja</b> pre svake radnje. To je <a href="../memento/index.html">Memento</a>: prostije, i bolje kad je stanje malo ili kad se povratak teško računa.</li></ul>`],
    ],
  };

  // ---------- figure za tab „Dublje“ ----------
  const S = { client: { x: 20, y: 28, w: 130, h: 54 }, inv: { x: 20, y: 172, w: 130, h: 64 }, trait: { x: 290, y: 28, w: 190, h: 64 }, cmd: { x: 290, y: 172, w: 190, h: 64 }, rec: { x: 600, y: 172, w: 136, h: 64 } };
  const structure = {
    label: "Uloge u obrascu Command", height: 262,
    frames: () => [
      { on: ["client", "cmd"], w: "a", say: "<b>Client</b> pravi komandu i daje joj podatke. Ovde je to <code>parse</code>, jedino mesto sa imenima radnji." },
      { on: ["inv", "trait"], w: "b", say: "<b>Invoker</b>, ovde <code>Panel</code>, drži spisak komandi i zna samo za trait. Zato ista istorija radi za svaku radnju." },
      { on: ["cmd", "trait"], w: "c", say: "<b>ConcreteCommand</b> implementira trait i nosi dve stvari: šta je traženo i šta treba za povratak." },
      { on: ["cmd", "rec"], w: "d", say: "Tek komanda dira <b>Receiver</b>, robota. U Rustu ga ne drži u polju, nego ga dobije kao argument svakog poziva." },
    ],
    draw(f) {
      const st = (k) => (f.on.includes(k) ? "active" : "idle"), w = (k, d = "idle") => ({ state: f.w === k ? "active" : d });
      return [
        ...box("client", S.client, "parse", { lines: ["Client"], state: st("client") }), ...box("inv", S.inv, "Panel", { lines: ["Invoker", "done, undone"], state: st("inv") }),
        ...box("trait", S.trait, "trait Command", { lines: ["execute(&mut Robot)", "undo(&mut Robot)"], state: st("trait") }), ...box("cmd", S.cmd, "Move", { lines: ["by, from", "Paint isto"], state: st("cmd") }),
        ...box("rec", S.rec, "Robot", { lines: ["Receiver"], state: st("rec") }),
        mark.link("a", 152, 70, 287, 180, { arrow: true, ...w("a") }), mark.link("b", 152, 185, 287, 75, { arrow: true, ...w("b") }),
        ...wire("c", S.cmd, S.trait, w("c", "ghost")), ...wire("d", S.cmd, S.rec, w("d")),
      ];
    },
  };
  // Ista vrednost na pet mesta: jednom sačuvana radnja može više od poziva metode.
  const USES = [
    { k: "sad", t: "izvrši odmah", l: "apply", say: "Komanda može odmah da se izvrši. Za samo to obrazac nije potreban, dovoljan je poziv metode." },
    { k: "red", t: "stavi u red", l: "kasnije", say: "Može da <b>sačeka</b>: u redu, do isteka vremena, ili u drugoj niti. Onaj ko je pravi i onaj ko je izvršava ne moraju da rade u istom trenutku." },
    { k: "ist", t: "istorija", l: "sa tragom", say: "Posle izvršavanja ide u <b>istoriju</b>, zajedno sa tragom, i tu čeka „vrati“." },
    { k: "mak", t: "makro", l: "više njih", say: "Više komandi se slaže u <b>jednu</b>. Poništava se od poslednje ka prvoj, i korisnik je vidi kao jedan korak." },
    { k: "dne", t: "dnevnik", l: "na disk", say: "Zapisana u <b>dnevnik</b>, može da se pusti ponovo posle prekida i da vrati stanje od početka. Za ovo mora da bude podatak, a ne zatvorenje." },
  ];
  const uses = {
    label: "Šta sve može radnja koja je vrednost", height: 250,
    frames: () => USES.map((u, i) => ({ i, say: u.say })),
    draw(f) {
      const c = { x: 305, y: 24, w: 150, h: 54 }, m = [...box("c", c, "Move(5,0)", { lines: ["jedna vrednost"], state: "active" })];
      USES.forEach((u, i) => {
        const b = { x: 20 + i * 146, y: 170, w: 136, h: 54 };
        m.push(...box(u.k, b, u.t, { size: 13, lines: [u.l], state: i === f.i ? "active" : i < f.i ? "seen" : "idle" }));
        if (i <= f.i) m.push(mark.link(`w${i}`, c.x + 25 + i * 25, 81, b.x + 68, 167, { arrow: true, state: i === f.i ? "active" : "idle" }));
      });
      return m;
    },
  };

  const NAMES = ["desno", "levo", "dole", "gore", "oboji", "vrati", "ponovi"];
  LC.start({
    title: "Command", group: "Behavioral", home: "patterns/index.html", strict: true,
    summary: "Radnja postaje vrednost, pa može da se zapamti, poništi, ponovi i sačuva.",
    input: {
      fields: [{ id: "program", label: "program", size: 62 }],
      presets: [
        { label: "Zid", values: { program: "desno 5, oboji, desno 5, oboji, vrati, vrati, dole 2" } },
        { label: "Dvaput obojeno", values: { program: "oboji, oboji, vrati" } },
        { label: "Vrati i ponovi", values: { program: "dole 2, desno 3, vrati, vrati, ponovi, oboji, ponovi" } },
        { label: "Sve tačno i bez traga", values: { program: "desno 3, dole, vrati" } },
        { label: "Prazna istorija", values: { program: "vrati, desno 9, vrati, vrati" } },
      ],
      parse({ program }) {
        const list = program.split(",").map((s) => s.trim().replace(/\s+/g, " ")).filter(Boolean);
        for (const t of list) if (!/^(?:(desno|levo|dole|gore)( [1-9])?|oboji|vrati|ponovi)$/.test(t)) throw new Error(`„${t}“ nije radnja: ${NAMES.join(", ")}; uz smer ide broj od 1 do 9.`);
        if (!list.length || list.length > 8) throw new Error("Za prikaz od jedne do osam radnji.");
        return list;
      },
      random: (rnd) => Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => { const n = NAMES[Math.floor(rnd() * 7)]; return DIR[n] ? `${n} ${1 + Math.floor(rnd() * 9)}` : n; }),
      // Nezavisan račun: cela stanja umesto traga. Grane se proveravaju po svom pravilu, suprotnom radnjom.
      valid(program, answer, scene) {
        let x = 0, y = 0, paint = new Set(), past = [], next = [];
        const go = (t, s) => { const [n, k = 1] = t.split(" "); if (n === "oboji") { if (s > 0) paint.add(`${x},${y}`); else paint.delete(`${x},${y}`); return; }
          const d = s * k * (n === "desno" || n === "dole" ? 1 : -1); if (n === "desno" || n === "levo") x = Math.min(7, Math.max(0, x + d)); else y = Math.min(3, Math.max(0, y + d)); };
        for (const t of program) {
          if (t === "vrati") { const p = past.pop(); if (!p) continue; next.push(p.t); if (scene.id === "grane") go(p.t, -1); else { [x, y] = p.at; paint = p.paint; } continue; }
          const what = t === "ponovi" ? next.pop() : t;
          if (!what) continue;
          if (t !== "ponovi") next = [];
          past.push({ t: what, at: [x, y], paint: new Set(paint) });
          go(what, 1);
        }
        return answer === `(${x},${y}) obojeno ${paint.size}`;
      },
    },
    scenes: [task, branches, command, data],
    compare,
    deep: {
      title: "Command, dublje",
      figures: { "Struktura": structure, "Rešenje": uses },
      article: [
        ["Problem", `
          <p>Poziv metode se dogodi i nestane. Posle njega u programu ne postoji ništa što bi reklo da je robot pomeren, odakle, i na čiji zahtev. Dok je dovoljno da se radnja izvrši, to nije mana.</p>
          <p>Nevolja počinje sa „vrati“, „ponovi“, „uradi kasnije“, „snimi šta sam radio“. Sve su to pitanja o radnji koja je prošla ili tek treba da se desi, a takva radnja u kodu nema gde da stoji.</p>`],
        ["Rešenje", `
          <p>Napravi od radnje vrednost. Jedan deo programa je pravi, drugi je izvršava, a između ta dva trenutka ona može da čeka, da se premešta i da se broji. Za poništavanje vrednosti treba još i trag: šta je zatekla pre izmene.</p>
          <p>Na slici je ista komanda na pet mesta. Prvo je običan poziv, a ostala četiri traže da radnja postoji kao vrednost.</p>`],
        ["Analogija", `
          <p>Porudžbina na papiriću u restoranu. Konobar je napiše i okači, kuvar je skine kad stigne na red, a na kraju dana ista gomila papirića kaže šta je prodato. Konobar ne ume da kuva, kuvar ne zna za koji je sto jelo. Usmeni nalog bi bio brži, ali ne bi mogao ni da čeka, ni da se prebroji, ni da se stornira.</p>`],
        ["Struktura", `
          <ul><li><b>Command</b>: <code>trait Command</code> sa <code>execute</code> i <code>undo</code>.</li>
          <li><b>ConcreteCommand</b>: <code>Move</code> i <code>Paint</code>. Nose nalog i ono što im treba za povratak.</li>
          <li><b>Invoker</b>: <code>Panel</code>. Zna kada, a ne zna šta.</li>
          <li><b>Receiver</b>: <code>Robot</code>. Zna kako, a ne zna kada.</li>
          <li><b>Client</b>: <code>parse</code>. Povezuje reč iz unosa sa tipom komande.</li></ul>
          <p>U trećem rešenju <code>Command</code> je <code>enum</code>, a trag iz polja <code>from</code> i <code>fresh</code> je izdvojen u tip <code>Change</code>.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Treba poništavanje ili ponavljanje, i stanje je preveliko da se svaki put celo snimi.</li>
          <li>Radnja se pravi na jednom mestu, a izvršava na drugom: red poslova, druga nit, raspored za noć.</li>
          <li>Istu radnju pokreću dugme, prečica sa tastature i skripta.</li>
          <li>Stanje treba ponovo izgraditi iz dnevnika radnji.</li></ul>
          <p>Ne primenjuje se kad se radnja odmah izvrši i niko se na nju ne vraća. Tada je ovo samo metoda u dva koraka.</p>`],
        ["Kako se implementira", `
          <ol><li>Popiši radnje i za svaku odgovori: šta mora da zna da bi se vratila? Ne „koja je suprotna“, nego „šta je bilo pre“.</li>
          <li>Ako je spisak radnji konačan i tvoj, napravi <code>enum</code> za nalog i <code>enum</code> za trag. Ako nije, trait sa <code>execute</code> i <code>undo</code>.</li>
          <li>Primaoca prosleđuj kao argument, ne čuvaj ga u komandi.</li>
          <li>Drži dva spiska, izvršeno i poništeno. Nova radnja prazni drugi.</li>
          <li>Zabrani izmene mimo komandi: polja primaoca neka budu privatna za njegov modul.</li>
          <li>Test: izvrši niz slučajnih radnji, poništi sve, i uporedi sa početkom. Obavezno uključi radnje koje ne urade ništa ili urade samo deo.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> istorija, red i makro rade za svaku radnju, i onu koja će tek nastati.</li>
          <li><b>Za:</b> izvršavanje i povratak iste radnje stoje jedno do drugog, pa se lakše usaglase.</li>
          <li><b>Protiv:</b> svaka sitna radnja postaje tip ili varijanta. Za robota sa pet dugmadi bez „vrati“ to je višak.</li>
          <li><b>Protiv:</b> jedna komanda sa lošim tragom pokvari i sve posle nje, kao u prvom rešenju.</li>
          <li><b>Protiv:</b> neke radnje nemaju povratak. Poslat mejl ne može da se poništi, samo da se pošalje ispravka.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../memento/index.html"><b>Memento</b></a> takođe služi vraćanju. On pamti celo stanje pre radnje, a komanda samo ono što je promenila. Često idu zajedno: komanda u polju drži snimak.</li>
          <li><a href="../strategy/index.html"><b>Strategy</b></a> je takođe ponašanje u objektu. Strategija kaže <i>kako</i> se radi posao koji sledi odmah, a komanda <i>šta</i> da se uradi, možda kasnije.</li>
          <li><a href="../composite/index.html"><b>Composite</b></a> daje makro: komanda koja drži više komandi.</li>
          <li><a href="../chain_of_responsibility/index.html"><b>Chain of Responsibility</b></a> može da prosleđuje komandu dok se ne nađe ko će je izvršiti.</li>
          <li><a href="../prototype/index.html"><b>Prototype</b></a> treba kad se ista komanda stavlja u istoriju više puta; ovde to radi <code>Copy</code>.</li><li><a href="../../rust_patterns/collect_then_apply/index.html"><b>Collect changes, then apply</b></a>: izmena kao podatak, ovde da bi sve odluke videle isto stanje.</li></ul>`],
        ["Više na refactoring.guru", `
          <p>Isti obrazac sa ilustracijama i primerima u drugim jezicima: <a href="https://refactoring.guru/design-patterns/command" target="_blank" rel="noopener">Command</a>.</p>`],
      ],
    },
  });
})();
