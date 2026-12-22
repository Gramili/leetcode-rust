// Memento (GoF): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram, W } = LC;
  const { box, wire, token } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const FIXED = ["levo", "početak", "zum", "briši", "vrati"];
  const word = (ls) => ls.map((l) => l.ch).join("");
  const withCursor = (s) => `${word(s.letters.slice(0, s.cursor))}|${word(s.letters.slice(s.cursor))}`;
  const shown = (s) => `${withCursor(s)} ${s.zoom}%`;

  /**
   * Izvršava radnje kao Rust i beleži svaki korak. Izmena teksta su dva koraka (snimak, pa izmena), a
   * poništavanje dva (snimak izlazi, pa se vraća). `textOnly` vraća samo tekst, kao src/loose.rs.
   */
  const play = (actions, textOnly = false) => {
    let s = { letters: [], cursor: 0, zoom: 100 }, past = [], id = 0, made = 0;
    const out = [{ i: -1, phase: "start", s, past }];
    const add = (i, phase, more = {}) => out.push({ i, phase, act: actions[i], s, past, ...more });
    actions.forEach((a, i) => {
      if (a === "levo") { s = { ...s, cursor: Math.max(0, s.cursor - 1) }; add(i, "move"); }
      else if (a === "početak") { s = { ...s, cursor: 0 }; add(i, "move"); }
      else if (a === "zum") { s = { ...s, zoom: s.zoom + 10 }; add(i, "zoom"); }
      else if (a === "vrati") {
        if (!past.length) return add(i, "empty");
        const old = past.at(-1);
        past = past.slice(0, -1);
        add(i, "pop", { moving: old });
        s = textOnly ? { ...s, letters: old.letters, cursor: Math.min(s.cursor, old.letters.length) } : { ...s, letters: old.letters, cursor: old.cursor };
        add(i, "restore", { moving: old });
      } else {
        const snap = { n: ++made, letters: s.letters, cursor: s.cursor };
        past = [...past, snap];
        add(i, "save", { moving: snap });
        const letters = [...s.letters];
        if (a === "briši") { if (s.cursor) { letters.splice(s.cursor - 1, 1); s = { ...s, letters, cursor: s.cursor - 1 }; } }
        else { const fresh = [...a.slice(1)].map((ch) => ({ ch, id: id++ })); letters.splice(s.cursor, 0, ...fresh); s = { ...s, letters, cursor: s.cursor + fresh.length }; }
        add(i, "change");
      }
    });
    return out;
  };
  const final = (actions, textOnly) => shown(play(actions, textOnly).at(-1).s);

  // ---------- zajednički crtež ----------
  /** Radnje korisnika u jednom redu; `at` je ona koja se upravo izvršava. */
  const chips = (actions, at) => {
    let x = 24;
    return actions.map((a, i) => {
      const w = diagram.width(a, 13) + 18, m = mark.cell(`a${i}`, x, 18, w, 28, a, { size: 13, round: true, state: i === at ? "active" : i < at ? "seen" : "idle" });
      x += w + 10;
      return m;
    });
  };
  /** Red slova sa kursorom. Slovo nosi svoj id, pa se pri umetanju ostala pomere umesto da se prepišu. */
  const line = (key, x, y, s, { pitch = 32, h = 36, cursor = "active", look = () => "idle" } = {}) => [
    ...s.letters.map((l, i) => mark.cell(`${key}${l.id}`, x + i * pitch, y, pitch - 4, h, l.ch, { size: 18, state: look(l, i) })),
    mark.link(`${key}c`, x + s.cursor * pitch - 2, y - 5, x + s.cursor * pitch - 2, y + h + 5, { state: cursor }),
    mark.pointer(`${key}p`, x + s.cursor * pitch - 2, y + h + 8, "", { state: cursor }),
  ];
  const E = { x: 24, y: 64, w: 360, h: 250 }, H = { x: 520, y: 64, w: 216, h: 250 };
  /** Uređivač levo: slova, pa polja `cursor` i `zoom`. */
  const editor = (s, title, o = {}) => [
    mark.cell("E", E.x, E.y, E.w, E.h, "", { state: o.state }),
    mark.text("Et", E.x + 16, E.y + 26, title, { size: 14, cls: "strong" }),
    ...line("L", E.x + 24, E.y + 60, s, { look: o.look, cursor: o.cursorState === "compare" ? "compare" : "active" }),
    ...box("Ec", { x: E.x + 16, y: E.y + 160, w: 150, h: 40 }, `cursor: ${s.cursor}`, { state: o.cursorState ?? "idle" }),
    ...box("Ez", { x: E.x + 192, y: E.y + 160, w: 150, h: 40 }, `zoom: ${s.zoom}`, { state: o.zoomState ?? "idle" }),
  ];
  /** Istorija desno: do osam zapisa u dve kolone, najstariji gore levo. */
  const history = (past, title, label, o = {}) => [
    mark.cell("H", H.x, H.y, H.w, H.h, "", { state: o.state }),
    mark.text("Ht", H.x + 12, H.y + 26, title, { size: 14, cls: "strong" }),
    ...(past.length ? [] : [mark.text("He", H.x + 12, H.y + 64, "prazna", { size: 13 })]),
    ...past.map((p, i) => mark.cell(`h${p.n}`, H.x + 6 + (i % 2) * 104, H.y + 44 + Math.floor(i / 2) * 48, 100, 38, label(p), { size: 12, state: p.n === o.fresh ? "active" : "seen" })),
  ];
  const BETWEEN = { x: 452, y: 130 };
  const carry = (text, back, state = "active") => [token("T", BETWEEN.x, BETWEEN.y, text, { state, size: 12 }),
    back ? mark.link("Tw", H.x - 4, 162, E.x + E.w + 4, 162, { arrow: true, state }) : mark.link("Tw", E.x + E.w + 4, 162, H.x - 4, 162, { arrow: true, state })];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Poništavanje u uređivaču teksta", height: 340,
    lead: "Korisnik kuca, pomera kursor i menja zum. Radnja <code>vrati</code> treba da poništi poslednju izmenu teksta tako da se rad nastavi kao da je nikad nije ni bilo.",
    article: [
      ["Šta se tačno traži", `
        <p>Ulaz je niz radnji: <code>+reč</code> upisuje reč na mesto kursora, <code>briši</code> uklanja slovo levo od njega, <code>levo</code> i <code>početak</code> pomeraju kursor, a <code>zum</code> povećava prikaz za 10 %. Radnja <code>vrati</code> vraća stanje od pre poslednje izmene teksta, i može da se ponovi više puta.</p>
        <p>Izlaz je tekst sa crticom na mestu kursora i zum, na primer <code>s|pas 110%</code>.</p>`],
      ["Stanje je više od teksta", `
        <p>Kad neko kaže „vrati tekst“, misli na ono što vidi. Uređivač pamti i ono što se ne vidi na prvi pogled: gde će stati sledeće slovo. Ako se to ne vrati, ekran odmah posle poništavanja izgleda ispravno, a greška se pokaže tek kod sledećeg slova.</p>`],
      ["Ne sme ni da se vrati previše", `
        <p>Zum je promenjen <i>posle</i> izmene koja se poništava. Korisnik ga nije menjao da bi ga poništavanje teksta vratilo, pa mora da ostane. Zato „prekopiraj sve“ nije odgovor sam po sebi: neko mora da odluči šta spada u stanje koje se vraća.</p>
        <p>Pitanje ove stranice je <b>ko</b> to odlučuje: kod koji vodi istoriju, ili onaj čije je stanje.</p>`],
    ],
    frames({ actions }) {
      const steps = play(actions), f = [{ i: -1, s: steps[0].s, say: "Prazan uređivač: nema slova, kursor je na početku, a zum je 100 %. Gore su radnje koje će korisnik uraditi." }];
      steps.forEach((t) => {
        if (["start", "save", "pop"].includes(t.phase)) return;
        const before = f.at(-1).s;
        f.push({ i: t.i, s: t.s, say: t.phase === "move" ? `${code(t.act)}: kursor je sada na mestu ${code(t.s.cursor)}. Tekst je isti, ali sledeće slovo ide drugde.`
          : t.phase === "zoom" ? `${code("zum")}: prikaz je ${code(t.s.zoom + " %")}. Ovo nije izmena teksta.`
          : t.phase === "empty" ? `${code("vrati")}: nema nijedne izmene koja bi se poništila, pa se ne događa ništa.`
          : t.phase === "restore" ? `${code("vrati")}: opet piše ${code(withCursor(t.s))}. Vraćen je tekst, vraćen je i kursor na ${code(t.s.cursor)}, a zum je ostao ${code(t.s.zoom + " %")}.`
          : t.act === "briši" ? (before.cursor ? `${code("briši")}: nestaje slovo levo od kursora.` : `${code("briši")}: kursor je na početku, pa nema šta da se obriše.`)
          : `${code(t.act)}: slova staju na mesto kursora, a on prelazi iza njih.` });
      });
      const s = steps.at(-1).s, bad = play(actions, true).at(-1).s, same = shown(s) === shown(bad);
      f.push({ i: actions.length, s, bad, say: same
        ? `Kad bi ${code("vrati")} vraćao samo tekst, ishod bi ovde bio isti. To je nezgodno: greška postoji, a ovaj primer je ne otkriva.`
        : `Da je ${code("vrati")} vratio samo tekst, kursor bi ostao na pogrešnom mestu i na kraju bi pisalo ${code(withCursor(bad))}. Sam ekran posle poništavanja to ne bi odao.` });
      f.push({ i: actions.length, s, bad, parts: true, answer: shown(s), say: "Stanje dakle ima tri dela, a poništavanje vraća dva. Istorija mora da ih dobije oba, a da pri tom ne postane mesto koje zna sve o uređivaču." });
      return f;
    },
    draw(f, { actions }) {
      const m = [...chips(actions, f.i), mark.text("n", 24, 94, "uređivač", { cls: "label", size: 14 }), ...line("L", 130, 70, f.s, { pitch: 40 }), mark.text("z", 600, 94, `zum ${f.s.zoom} %`, { size: 15 })];
      if (f.bad) {
        const moved = new Set(f.s.letters.map((l, i) => `${l.id}:${i}`));
        m.push(mark.text("bn", 24, 174, "ako se vrati samo tekst", { cls: "label", size: 14 }), ...line("B", 130, 190, f.bad, { pitch: 40, cursor: shown(f.bad) === shown(f.s) ? "active" : "compare", look: (l, i) => (moved.has(`${l.id}:${i}`) ? "idle" : "compare") }));
      }
      if (f.parts) ["tekst", "kursor", "zum"].forEach((t, i) => m.push(...box(`p${i}`, { x: 130 + i * 190, y: 270, w: 170, h: 54 }, t, { lines: [i < 2 ? "vraća se" : "ostaje kakav je"], state: i < 2 ? "active" : "seen" })));
      return m;
    },
  };

  // ---------- 1. otvorena polja ----------
  const HL1 = { levo: '"levo" => editor.cursor = editor.cursor.saturating_sub(1),', početak: '"početak" => editor.cursor = 0,', zum: '"zum" => editor.zoom += 10,' };
  const loose = {
    id: "polja", tab: "1. Bez obrasca", name: "Otvorena polja", file: "loose", title: "Istorija spolja čita i vraća polja", height: 330,
    time: "O(n) po izmeni", space: "O(n) po izmeni",
    lead: "Polja uređivača su javna, a kod koji vodi istoriju sam bira šta će da prepiše. Izabrao je tekst, jer se to vidi.",
    pro: "Nijedan nov tip; dok je stanje samo tekst, radi tačno", con: "Spisak polja koja čine stanje živi van uređivača, pa se zaboravljeno polje ne primeti",
    article: [
      ["Zašto ovako izgleda razumno", `
        <p>U prvoj verziji uređivača nije bilo kursora, slova su išla na kraj. Tada je <code>Vec&lt;String&gt;</code> bio potpuna istorija. Kursor je dodat kasnije, u strukturu <code>Editor</code>, i ništa u programu nije podsetilo da istorija postoji i da je treba dopuniti.</p>`],
      ["Zakrpa koja sakrije grešku", `
        <p>Prvi znak nevolje je bio pad: poništavanje skrati tekst, kursor ostane iza kraja, i <code>insert_str</code> pukne. Popravka <code>min(end)</code> uklanja pad, ali ne vraća pravo mesto. Posle nje program radi bez prekida i upisuje slova na pogrešno mesto, što je teže primetiti od pada.</p>`],
      ["Gde je pravi uzrok", `
        <p>Jedna činjenica, „stanje uređivača su tekst i kursor“, potrebna je na dva mesta: u uređivaču i u istoriji. Ta dva mesta ne poznaju jedno drugo. Da bi istorija uopšte mogla da radi, polja moraju da budu <code>pub</code>, pa isti problem ima i svaki drugi deo programa koji ih dira.</p>`],
      ["Složenost", `
        <p>Svaka izmena prepiše ceo tekst od n bajtova. To važi i za preostala dva rešenja; na ovoj stranici se razlikuju po tome ko zna šta se prepisuje.</p>`],
    ],
    frames({ actions }) {
      const want = final(actions), steps = play(actions, true), right = play(actions);
      const f = steps.map((t, k) => ({ ...t, ...({
        start: () => ({ hl: ["let mut history: Vec<String> = Vec::new();"], say: "Istorija je spisak starih tekstova. Već u njenom tipu se vidi da za kursor nema mesta." }),
        move: () => ({ hl: [HL1[t.act]], say: `Spoljni kod sam upisuje ${code("cursor")}: sada je ${code(t.s.cursor)}.` }),
        zoom: () => ({ hl: [HL1.zum], say: `${code("zoom")} je sada ${code(t.s.zoom)}. Istorija za njega ne zna, i to je ovde slučajno dobro.` }),
        save: () => ({ hl: [t.act === "briši" ? '"briši" => {' : "word => {"], say: `Pre izmene se pamti tekst ${code(`"${word(t.moving.letters)}"`)}. Kursor je bio na ${code(t.moving.cursor)}, ali to nigde nije zapisano.` }),
        change: () => ({ hl: [t.act === "briši" ? "editor.erase();" : "editor.insert(word.trim_start_matches('+'));"], say: `Izmena je urađena: ${code(withCursor(t.s))}.` }),
        empty: () => ({ hl: ["if let Some(old) = history.pop() {"], say: "Istorija je prazna, pa se ne menja ništa." }),
        pop: () => ({ hl: ["if let Some(old) = history.pop() {"], say: `Iz istorije izlazi ${code(`"${word(t.moving.letters)}"`)}. Samo tekst, jer ništa drugo nije ni ušlo.` }),
        restore: () => { const ok = t.s.cursor === t.moving.cursor; return { wrong: !ok, hl: ["editor.text = old;"], say: ok ? `Tekst je vraćen, a kursor je slučajno već na pravom mestu, ${code(t.s.cursor)}.` : `Tekst je vraćen, ali kursor je na ${code(t.s.cursor)}, a pre izmene je bio na ${code(t.moving.cursor)}. <b>Na ekranu još ništa ne izgleda pogrešno.</b>` }; },
      })[t.phase]() }));
      const last = steps.at(-1), got = shown(last.s);
      const good = new Set(right.at(-1).s.letters.map((l, i) => `${l.id}:${i}`));
      f.push({ ...last, phase: "end", i: actions.length, wrong: got !== want, want, bad: last.s.letters.filter((l, i) => !good.has(`${l.id}:${i}`)).map((l) => l.id), answer: got, hl: ["let (left, right) = editor.text.split_at(editor.cursor);"],
        say: got === want ? `Ishod ${code(got)} je tačan, ali samo zato što ove radnje ne zavise od kursora posle poništavanja. Probaj primer „Ispravka na početku“.` : `Dobijeno je ${code(got)}, a treba ${code(want)}. Nijedna naredba nije pogrešna; pogrešan je spisak onoga što se pamti.` });
      return f;
    },
    draw(f, { actions }) {
      const m = [...chips(actions, f.i), ...editor(f.s, "Editor: sva polja su pub", { cursorState: f.wrong ? "compare" : f.phase === "move" ? "active" : undefined, zoomState: f.phase === "zoom" ? "active" : undefined, look: (l) => (f.bad?.includes(l.id) ? "compare" : "idle") }),
        ...history(f.past, "Vec<String>", (p) => `"${word(p.letters)}"`, { fresh: f.phase === "save" ? f.moving.n : 0 })];
      if (f.phase === "save") m.push(...carry("text", false));
      if (f.phase === "pop") m.push(...carry(`"${word(f.moving.letters)}"`, true));
      if (f.want && f.wrong) m.push(mark.text("w", E.x + 16, E.y + 230, `treba ${f.want}`, { size: 15, cls: "strong" }));
      return m;
    },
  };

  // ---------- 2. snimak ----------
  const sealed = {
    id: "snimak", tab: "2. Memento", name: "Zatvoren snimak", file: "memento", title: "Uređivač sam pravi snimak, istorija ga samo čuva", height: 330,
    time: "O(n) po izmeni", space: "O(n) po izmeni",
    lead: "<code>save</code> i <code>restore</code> pripadaju uređivaču. Istorija drži vrednosti tipa <code>Snapshot</code>, a u njih ne može da zaviri jer su im polja privatna.",
    pro: "Šta čini stanje zna samo uređivač; kod koji čuva snimke se ne menja kad uređivač dobije novo polje", con: "Svako polje stoji na četiri mesta: u uređivaču, u snimku, u save i u restore",
    article: [
      ["Ideja", `
        <p>Tri uloge. <code>Editor</code> je <i>Originator</i>: ima stanje i jedini ume da ga snimi i vrati. <code>Snapshot</code> je <i>Memento</i>: vrednost koja nosi to stanje, ali ga nikome ne pokazuje. <code>History</code> je <i>Caretaker</i>: odlučuje <b>kada</b> se snima i <b>koji</b> snimak se vraća, a ne zna šta je u njemu.</p>`],
      ["Zašto kursor više ne može da se izgubi u istoriji", `
        <p>Istorija ne bira polja, ona dobija celu vrednost. Ako je <code>save</code> ispravan, ispravno je svako mesto koje snimke čuva, ma koliko ih bilo: istorija, automatsko čuvanje, poređenje verzija.</p>
        <p>Odluka da zum ne ulazi je takođe na jednom mestu, u tipu <code>Snapshot</code>, odmah pored polja na koja se odnosi.</p>`],
      ["Kako prevodilac pomaže", `
        <p>Kad se u <code>Snapshot</code> doda polje, <code>save</code> se ne prevodi dok ga ne popuni, jer struktura mora da dobije sva polja. <code>restore</code> snimak rastavlja sa <code>let Snapshot { text, cursor } = snapshot;</code>, bez <code>..</code>, pa se i on ne prevodi dok se novo polje ne navede.</p>
        <p>Jedan propust ostaje moguć: polje dodato u <code>Editor</code>, a ne i u <code>Snapshot</code>. Prevodilac ne zna da li je to zaborav ili odluka, kao kod zuma.</p>`],
      ["Detalji u Rustu", `
        <p>Privatnost u Rustu važi po <b>modulu</b>, a ne po tipu. Zato su <code>Editor</code> i <code>Snapshot</code> zajedno u <code>mod editor</code>, a <code>History</code> je van njega. Da je i ona unutra, videla bi polja i zida ne bi bilo.</p>
        <p><code>restore</code> prima snimak po vrednosti. Tekst se premesti nazad bez kopiranja, a isti snimak ne može slučajno da se vrati dvaput. Ako istorija treba da nudi i „ponovi“, pre vraćanja se od sadašnjeg stanja napravi još jedan snimak.</p>`],
      ["Složenost", `
        <p>Snimak kopira ceo tekst: za dokument od milion bajtova, sto izmena je oko sto miliona bajtova istorije. Za kratke tekstove to nije važno. Kad postane važno, spisak se ograniči, ili se pređe na pamćenje samih izmena, kao u obrascu Command.</p>`],
    ],
    frames({ actions }) {
      const naive = final(actions, true);
      const f = play(actions).map((t) => ({ ...t, ...({
        start: () => ({ hl: ["past: Vec<Snapshot>,"], say: "Uređivač je zatvoren: polja se vide samo u njegovom modulu. Istorija čuva snimke, i za nju je snimak jedna neprozirna vrednost." }),
        move: () => ({ hl: [t.act === "levo" ? "self.cursor = self.cursor.saturating_sub(1);" : "self.cursor = 0;"], say: `Uređivač sam pomera svoj kursor na ${code(t.s.cursor)}. Tekst nije menjan, pa snimak nije potreban.` }),
        zoom: () => ({ hl: ["self.zoom += 10;"], say: `Zum je ${code(t.s.zoom)}. U tipu ${code("Snapshot")} ga nema, i to je odluka uređivača, a ne istorije.` }),
        save: () => ({ hl: ["self.past.push(editor.save());"], say: `${t.moving.n === 1 ? `Pre izmene istorija traži snimak. Uređivač u njega stavlja tekst ${code(`"${word(t.moving.letters)}"`)} i kursor ${code(t.moving.cursor)}, a istorija dobija zatvorenu vrednost.` : `Nov ${code("snimak " + t.moving.n)}: u njemu su i tekst ${code(`"${word(t.moving.letters)}"`)} i kursor ${code(t.moving.cursor)}.`}` }),
        change: () => ({ hl: [t.act === "briši" ? "self.text.remove(self.cursor);" : "self.text.insert_str(self.cursor, word);"], say: `Tek sada se tekst menja: ${code(withCursor(t.s))}.` }),
        empty: () => ({ hl: ["if let Some(snapshot) = self.past.pop() {"], say: "Istorija nema nijedan snimak, pa uređivač nije ni pozvan." }),
        pop: () => ({ hl: ["if let Some(snapshot) = self.past.pop() {"], say: `Istorija predaje poslednji, ${code("snimak " + t.moving.n)}. Ne zna šta vraća, zna samo da je najnoviji.` }),
        restore: () => ({ hl: ["let Snapshot { text, cursor } = snapshot;"], say: `Uređivač otvara svoj snimak: tekst je ${code(`"${word(t.s.letters)}"`)}, kursor ${code(t.s.cursor)}. Zum ostaje ${code(t.s.zoom)}, jer ga u snimku nema.` }),
      })[t.phase]() }));
      const last = f.at(-1), got = shown(last.s);
      f.push({ ...last, phase: "end", i: actions.length, answer: got, hl: ["pub fn show(&self) -> String {"], say: `Na kraju je ${code(got)}.${naive !== got ? ` Istorija koja pamti samo tekst je za iste radnje dala ${code(naive)}.` : ""} Istorija nijednom nije pomenula ni tekst ni kursor, pa novo polje u uređivaču nju ne menja.` });
      return f;
    },
    draw(f, { actions }) {
      const back = f.phase === "restore";
      const m = [...chips(actions, f.i), ...editor(f.s, "Editor: polja su privatna", { state: f.phase === "end" ? "found" : undefined, cursorState: back ? "found" : f.phase === "move" ? "active" : undefined, zoomState: f.phase === "zoom" ? "active" : undefined, look: () => (back ? "found" : "idle") }),
        ...history(f.past, "History", (p) => `snimak ${p.n}`, { fresh: f.phase === "save" ? f.moving.n : 0 })];
      if (f.phase === "save") m.push(...carry("save()", false));
      if (f.phase === "pop") m.push(...carry(`snimak ${f.moving.n}`, true));
      m.push(mark.text("note", E.x + 16, E.y + 230, "snimak = text + cursor", { size: 13 }));
      return m;
    },
  };

  // ---------- 3. Undo<T> ----------
  const N = { x: 24, y: 74, w: 570, h: 108 };
  const whole = {
    id: "kopija", tab: "3. Undo<T>", name: "Undo<T> i Clone", file: "whole", title: "Ono što se vraća je zaseban tip koji je Clone", height: 330,
    time: "O(n) po izmeni", space: "O(n) po izmeni", best: true,
    lead: "Umesto da uređivač pravi snimak nekih svojih polja, ta polja se izdvoje u <code>Doc</code>. Kopija vrednosti je tada već snimak, pa poništavanje može da se napiše jednom, za svaki tip.",
    pro: "Polje u Doc-u se samo snima i vraća; Undo radi za svaki tip koji je Clone", con: "Traži da se stanje razdvoji na „vraća se“ i „ostaje“, i da sve u njemu ima pravu, duboku kopiju",
    article: [
      ["Ideja", `
        <p>U prethodnom rešenju <code>Snapshot</code> ima ista polja kao deo uređivača, prepisana. Ako se ta polja već u uređivaču drže zajedno, kao <code>Doc</code>, poseban tip za snimak nije potreban: <code>#[derive(Clone)]</code> napiše i snimanje i vraćanje.</p>
        <p><code>Undo&lt;T&gt;</code> drži sadašnju vrednost i ranije kopije. Jedino što traži od <code>T</code> je da ume da se kopira.</p>`],
      ["Da li je zatvorenost izgubljena", `
        <p>Nije. Polja u <code>Doc</code> su privatna i u <code>mod doc</code>, a <code>Undo</code> je van njega. Kopija je dakle jednako neprozirna kao <code>Snapshot</code>: može da se čuva, premesti i vrati, a ne može da se pročita mimo metoda. U jezicima u kojima kopiranje objekta nije deo tipa, poseban Memento je potreban baš zbog toga.</p>`],
      ["Zašto novo polje ne može da se zaboravi", `
        <p>Ko doda polje „izabrani deo teksta“ u <code>Doc</code>, dobio je i njegovo poništavanje, jer izvedeni <code>clone</code> kopira sva polja. Pitanje „vraća li se ovo“ rešava se pri izboru mesta: u <code>Doc</code> ili pored njega, kao <code>zoom</code>.</p>`],
      ["Zamke", `
        <ul><li><b>Plitka kopija.</b> <code>Rc&lt;RefCell&lt;T&gt;&gt;</code> i <code>Arc&lt;Mutex&lt;T&gt;&gt;</code> su <code>Clone</code>, ali kopija pokazuje na isti podatak. Takvo polje u <code>Doc</code>-u se ne poništava, a program se uredno prevodi. Vidi sliku u tabu „Dublje“.</li>
        <li><b>Izmena mimo <code>edit</code>.</b> Polje <code>now</code> je javno da bi kursor mogao da se pomera bez istorije. Istim putem neko može da promeni i tekst, i ta izmena se ne poništava zasebno.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>edit</code> prima zatvorenje <code>FnOnce(&amp;mut T)</code>. Time redosled „prvo kopija, pa izmena“ stoji na jednom mestu i pozivalac ne može da ga obrne. Metoda bez dodatnih argumenata može i po imenu: <code>doc.edit(Doc::erase)</code>.</p>`],
      ["Složenost", `
        <p>Ista kao kod snimka: cela kopija po izmeni. Za velike vrednosti polje može da bude <code>Rc&lt;String&gt;</code> uz <code>Rc::make_mut</code>: kopija stanja je tada samo nov pokazivač, a tekst se prepiše tek kad se prvi put menja dok ga snimak još drži.</p>`],
    ],
    frames({ actions }) {
      const f = play(actions).map((t) => ({ ...t, ...({
        start: () => ({ hl: ["let mut doc: Undo<Doc> = Undo::default();"], say: `${code("Undo")} drži sadašnji ${code("Doc")} i spisak ranijih. Zum stoji pored, kao obična promenljiva.` }),
        move: () => ({ hl: [t.act === "levo" ? '"levo" => doc.now.left(),' : '"početak" => doc.now.home(),'], say: `Kursor se menja pravo u ${code("now")}, mimo ${code("edit")}, pa nova kopija ne nastaje.` }),
        zoom: () => ({ hl: ['"zum" => zoom += 10,'], say: `${code("zoom")} je ${code(t.s.zoom)}. Van je ${code("Doc")}-a, pa poništavanje do njega ne može ni da dođe.` }),
        save: () => ({ hl: ["self.past.push(self.now.clone());"], say: `${code("edit")} prvo kopira ceo ${code("Doc")}: ${code(withCursor(t.moving))}. Niko nije nabrajao polja.` }),
        change: () => ({ hl: ["change(&mut self.now);"], say: `Zatim izmena radi nad ${code("now")}: ${code(withCursor(t.s))}.` }),
        empty: () => ({ hl: ["if let Some(old) = self.past.pop() {"], say: "Ranijih kopija nema, pa sadašnja vrednost ostaje." }),
        pop: () => ({ hl: ["if let Some(old) = self.past.pop() {"], say: `Poslednja kopija, ${code(withCursor(t.moving))}, izlazi iz spiska.` }),
        restore: () => ({ hl: ["self.now = old;"], say: `Cela vrednost dolazi na mesto stare, jednom dodelom. Kursor je ${code(t.s.cursor)} jer je deo nje.` }),
      })[t.phase]() }));
      const last = f.at(-1);
      f.push({ ...last, phase: "end", i: actions.length, answer: shown(last.s), hl: ['format!("{} {zoom}%", doc.now.show())'], say: `Ishod je ${code(shown(last.s))}, isti kao kod snimka. Nema ni tipa za snimak ni metoda koje prepisuju polja.` });
      return f;
    },
    draw(f, { actions }) {
      const back = f.phase === "restore" || f.phase === "end", m = [...chips(actions, f.i), mark.cell("N", N.x, N.y, N.w, N.h, "", {}), mark.text("Nt", N.x + 14, N.y + 24, "now: Doc", { size: 14, cls: "strong" }),
        ...line("L", N.x + 130, N.y + 36, f.s, { look: () => (back ? "found" : f.phase === "change" ? "active" : "idle") }), mark.text("Nc", N.x + 14, N.y + 62, `cursor: ${f.s.cursor}`, { size: 13 }),
        ...box("Z", { x: 620, y: N.y + 34, w: 116, h: 40 }, `zoom ${f.s.zoom}`, { state: f.phase === "zoom" ? "active" : "ghost" }),
        mark.text("Pt", 24, 318, "past: Vec<Doc>", { size: 14, cls: "strong" })];
      if (!f.past.length) m.push(mark.text("Pe", 24, 276, "prazan", { size: 13 }));
      f.past.forEach((p, i) => m.push(mark.cell(`h${p.n}`, 24 + i * 89, 254, 84, 42, withCursor(p), { size: p.letters.length > 8 ? 12 : 13, state: f.phase === "save" && p.n === f.moving.n ? "active" : "seen" })));
      // Strelica stoji iznad kopije koja upravo nastaje ili izlazi; sadašnja vrednost je uvek iznad svih.
      const x = Math.min(570, 66 + (f.phase === "save" ? f.past.length - 1 : f.past.length) * 89);
      if (f.phase === "save") m.push(mark.link("Tw", x, N.y + N.h + 3, x, 250, { arrow: true, state: "active" }), mark.text("Tn", x + 12, 220, "clone()", { size: 13 }));
      if (f.phase === "pop") m.push(mark.link("Tw", x, 250, x, N.y + N.h + 3, { arrow: true, state: "active" }), token("T", x + 70, 216, withCursor(f.moving), { state: "active" }));
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [], verdictTitle: "Izabrano: Undo<T> i Clone",
    verdict: () => `<p>Otvorena polja otpadaju jer posle poništavanja slovo ode na pogrešno mesto. Snimak i <code>Undo&lt;T&gt;</code> su oba tačni i jednako zatvoreni. Izabran je kraći: u Rustu kopija vrednosti sa privatnim poljima već jeste memento, pa poseban tip ne donosi ništa dok ono što se vraća može da stoji kao zasebna vrednost.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad stanje ne može da se izdvoji u jedan <code>Clone</code> tip. Uređivač koji uz tekst drži otvoren fajl ili vezu ka prozoru nije <code>Clone</code>; tada on sam mora da napravi <code>Snapshot</code> od onoga što se vraća.</li>
      <li><b>I kad snimak ide na disk.</b> Zaseban tip <code>Snapshot</code> sme da ostane isti dok se unutrašnjost uređivača menja.</li>
      <li><b>Brzina nije merena.</b> Sva tri kopiraju ceo tekst pri svakoj izmeni.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>otvorena polja</th><th>snimak</th><th><code>Undo&lt;T&gt;</code></th></tr></thead><tbody>
        <tr><td>novo polje koje se vraća</td><td>struktura, tip istorije, oba mesta snimanja i vraćanje</td><td>uređivač, snimak, <code>save</code> i <code>restore</code>; poslednja dva traži prevodilac</td><td>jedno polje u <code>Doc</code></td></tr>
        <tr><td>polje koje se <i>ne</i> vraća</td><td>polje u strukturi</td><td>polje u uređivaču</td><td>promenljiva pored <code>Doc</code>-a</td></tr>
        <tr><td>radnja „ponovi“</td><td>još jedan spisak i svuda isti izbor polja</td><td>spisak u <code>History</code></td><td>spisak u <code>Undo</code>, odmah za sve tipove</td></tr>
        <tr><td>najviše sto koraka unazad</td><td>na oba mesta snimanja</td><td>u <code>remember</code></td><td>u <code>edit</code></td></tr>
        <tr><td>poništavanje i za crtež, ne samo tekst</td><td>sve ispočetka</td><td>nov snimak, i istorija postaje opšta</td><td><code>Undo&lt;Drawing&gt;</code></td></tr>
        <tr><td>dokument od sto megabajta</td><td>prevelika istorija</td><td>prevelika istorija</td><td>prevelika, osim ako je tekst u <code>Rc</code>; inače Command</td></tr></tbody></table>`],
      ["Kako to izgleda u standardnoj biblioteci", `
        <p>Iterator <code>Chars</code> je <code>Clone</code>, a polja su mu privatna. Kad ručno pisan čitač mora da proba jednu mogućnost, pa da se vrati, napiše <code>let saved = chars.clone();</code>, čita dalje, i ako ne uspe, <code>chars = saved;</code>. To je memento bez imena: niko spolja ne zna da je unutra položaj u tekstu. Kopija je jeftina jer kopira položaj, a ne tekst.</p>
        <p>Isti posao sa vidljivim snimkom radi <code>std::io::Cursor</code>: <code>position()</code> daje broj, a <code>set_position()</code> ga vraća. Tu je snimak običan <code>u64</code>, pa ništa ne sprečava da se vrati broj iz drugog bafera.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Pamćenje izmena umesto stanja.</b> Umesto kopije, pamti se „upisano je k na mesto 0“ i obrnuta radnja. To je obrazac <a href="../command/index.html">Command</a>, i ima svoju stranicu.</li>
        <li><b>Postojane strukture.</b> Strukture kod kojih stara i nova verzija dele nepromenjene delove daju istoriju bez velikih kopija. Za njih treba spoljni paket, a oblik koda ostaje isti kao kod <code>Undo&lt;T&gt;</code>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const S = { hist: { x: 24, y: 40, w: 190, h: 64 }, snap: { x: 290, y: 40, w: 190, h: 64 }, edit: { x: 546, y: 40, w: 190, h: 64 }, wall: { x: 270, y: 16, w: 480, h: 172 } };
  const structure = {
    label: "Uloge u obrascu Memento i zid modula između njih", height: 250,
    frames: () => [
      { on: ["edit"], say: "<b>Originator</b>, ovde <code>Editor</code>: ima stanje i jedini zna koja polja ga čine." },
      { on: ["edit", "snap"], w: "make", say: "<b>Memento</b>, ovde <code>Snapshot</code>: pravi ga i otvara samo <code>Editor</code>, jer su u istom modulu." },
      { on: ["hist", "snap"], w: "hold", say: "<b>Caretaker</b>, ovde <code>History</code>: drži snimke i bira koji se vraća. Stoji van modula." },
      { on: ["hist", "snap"], w: "peek", say: "Pokušaj da istorija pročita <code>snapshot.cursor</code> se ne prevodi. Zid nije dogovor, nego pravilo jezika." },
    ],
    draw(f) {
      const st = (k) => (f.on.includes(k) ? "active" : "idle");
      return [mark.cell("wall", S.wall.x, S.wall.y, S.wall.w, S.wall.h, "", { state: "ghost" }), mark.text("wn", 290, 172, "mod editor", { size: 13, cls: "strong" }),
        ...box("hist", S.hist, "History", { lines: ["kada i koji"], state: st("hist") }), ...box("snap", S.snap, "Snapshot", { lines: ["text, cursor"], state: st("snap") }), ...box("edit", S.edit, "Editor", { lines: ["save, restore"], state: st("edit") }),
        ...wire("make", S.edit, S.snap, { state: f.w === "make" ? "active" : "idle" }), ...wire("hold", S.hist, S.snap, { state: f.w === "hold" ? "active" : f.w === "peek" ? "compare" : "idle" }),
        ...(f.w === "peek" ? [mark.text("err", 24, 222, "error[E0616]: field `cursor` is private", { size: 14, cls: "strong" })] : [])];
    },
  };
  // Plitka kopija: polje Rc<RefCell<String>> deli tekst između sadašnjeg stanja i snimka.
  const R = { now: { x: 24, y: 30, w: 190, h: 54 }, old: { x: 24, y: 150, w: 190, h: 54 }, a: { x: 470, y: 30, w: 190, h: 54 }, b: { x: 470, y: 150, w: 190, h: 54 } };
  const shallow = {
    label: "Kad kopija nije snimak: polje Rc<RefCell<String>>", height: 250,
    frames: () => [
      { a: "pas", say: "Doc umesto teksta drži <code>Rc&lt;RefCell&lt;String&gt;&gt;</code>, dakle pokazivač na deljen tekst." },
      { a: "pas", old: "a", say: "<code>clone()</code> kopira <b>pokazivač</b>. Snimak postoji, ali pokazuje na isti tekst." },
      { a: "kpas", old: "a", bad: true, say: "Izmena kroz <code>now</code> menja i ono što snimak vidi. Poništavanje bi vratilo <code>kpas</code>, i ništa se ne bi poništilo." },
      { a: "kpas", old: "b", b: "pas", say: "Lek: polje <code>String</code>, ili <code>Rc&lt;String&gt;</code> i <code>Rc::make_mut</code>, koji deljen tekst prvo prepiše, pa tek onda menja." },
    ],
    draw(f) {
      const m = [...box("now", R.now, "now", { state: "active" }), ...box("a", R.a, `"${f.a}"`, { state: f.bad ? "compare" : "seen" }), ...wire("wa", R.now, R.a, { state: "active" })];
      if (f.old) m.push(...box("old", R.old, "snimak", { state: f.bad ? "compare" : "idle" }), ...wire("wo", R.old, f.old === "a" ? R.a : R.b, { state: f.bad ? "compare" : "idle" }));
      if (f.b) m.push(...box("b", R.b, `"${f.b}"`, { state: "found" }));
      m.push(mark.text("n", 24, 236, f.b ? "dva teksta: snimak je sačuvan" : f.old ? "dva pokazivača, jedan tekst" : "jedan pokazivač, jedan tekst", { size: 14 }));
      return m;
    },
  };

  LC.start({
    title: "Memento", group: "Behavioral", home: "patterns/index.html", strict: true,
    summary: "Objekat sam pravi zatvoren snimak svog stanja, a istorija ga čuva i vraća ne znajući šta je unutra.",
    input: {
      fields: [{ id: "actions", label: "radnje", size: 46 }],
      presets: [
        { label: "Ispravka na početku", values: { actions: "+pas početak +k zum vrati +s" } },
        { label: "Dvaput unazad", values: { actions: "+mir +no levo briši vrati vrati +a" } },
        { label: "Samo kucanje", values: { actions: "+dan vrati +noc" } },
        { label: "Zum posle izmene", values: { actions: "+list levo briši zum zum vrati" } },
        { label: "Prazna istorija", values: { actions: "vrati zum +a vrati vrati" } },
      ],
      parse({ actions }) {
        const list = actions.trim().split(/[\s,]+/).filter(Boolean).map((a) => (a === "pocetak" ? "početak" : a === "brisi" ? "briši" : a));
        const bad = list.find((a) => !FIXED.includes(a) && !/^\+[a-z]{1,6}$/.test(a));
        if (bad) throw new Error(`„${bad}“ nije radnja: +reč (a–z, do 6 slova), ${FIXED.join(", ")}.`);
        if (!list.length || list.length > 8) throw new Error("Za prikaz treba jedna do osam radnji.");
        if (list.filter((a) => a[0] === "+").join("").replace(/\+/g, "").length > 10) throw new Error("Za prikaz najviše deset otkucanih slova ukupno.");
        return { actions: list };
      },
      random(rnd) {
        const kinds = ["+a", "+bc", "+d", ...FIXED, "vrati"];
        let letters = 0;
        return { actions: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => { const a = kinds[Math.floor(rnd() * kinds.length)]; if (a[0] !== "+") return a; letters += a.length - 1; return letters > 10 ? "levo" : a; }) };
      },
      // Otvorena polja po opisu ne vraćaju kursor, samo ga drže unutar teksta; ostali vraćaju oba.
      valid({ actions }, answer, scene) {
        let text = "", cur = 0, zoom = 100;
        const past = [];
        for (const a of actions) {
          if (a === "levo") cur = Math.max(0, cur - 1);
          else if (a === "početak") cur = 0;
          else if (a === "zum") zoom += 10;
          else if (a === "vrati") { if (past.length) { const [t, c] = past.pop(); text = t; cur = scene.id === "polja" ? Math.min(cur, t.length) : c; } }
          else { past.push([text, cur]); if (a === "briši") { if (cur) { text = text.slice(0, cur - 1) + text.slice(cur); cur--; } } else { text = text.slice(0, cur) + a.slice(1) + text.slice(cur); cur += a.length - 1; } }
        }
        return answer === `${text.slice(0, cur)}|${text.slice(cur)} ${zoom}%`;
      },
    },
    scenes: [task, loose, sealed, whole],
    compare,
    deep: {
      title: "Memento, dublje",
      figures: { "Struktura": structure, "Rešenje": shallow },
      article: [
        ["Problem", `
          <p>Treba se vratiti na ranije stanje: poništiti izmenu, odustati od započetog, pokušati drugim putem. Da bi se stanje vratilo, neko mora da ga zapamti, a da bi ga zapamtio, mora da ga vidi.</p>
          <p>Ako se objekat zbog toga otvori, svako ko čuva njegovo stanje postaje zavisan od njegovih polja. Ako ostane zatvoren, niko ne može da ga sačuva. Obrazac rešava baš taj sukob.</p>`],
        ["Rešenje", `
          <p>Snimanje preuzima sam objekat, jer on ionako vidi svoja polja. Rezultat je vrednost koju drugi mogu da drže, a ne mogu da čitaju. Onaj ko vodi istoriju i dalje odlučuje kada i koliko, ali ne i šta.</p>
          <p>Uslov koji se lako previdi: snimak mora da bude <b>nezavisan</b> od objekta. Slika pokazuje šta se desi kad nije.</p>`],
        ["Analogija", `
          <p>Garderoba u pozorištu. Predaš kaput i dobiješ broj; garderoba čuva kapute i zna koji broj pripada kojoj kuki, a u džepove ne gleda. Kad se vratiš, dobiješ sve što je bilo u kaputu, i ono što si i sam zaboravio da je tu. Istorija koja prepisuje polja je kao garderoba koja umesto kaputa čuva spisak onoga što je videla spolja.</p>`],
        ["Struktura", `
          <ul><li><b>Originator</b>: <code>Editor</code>. Ima <code>save</code> i <code>restore</code>.</li>
          <li><b>Memento</b>: <code>Snapshot</code>. Bez javnih polja i bez metoda.</li>
          <li><b>Caretaker</b>: <code>History</code>. Drži <code>Vec&lt;Snapshot&gt;</code> i bira trenutak.</li></ul>
          <p>U trećem rešenju su Originator i Memento isti tip, <code>Doc</code>, a Caretaker je <code>Undo&lt;T&gt;</code>.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Poništavanje nad stanjem koje staje u memoriju više puta: obrazac za unos, podešavanja, tabla za igru, kraći dokument.</li>
          <li>Pokušaj koji može da propadne na pola: snimi, menjaj, i vrati ako nešto ne uspe.</li>
          <li>Radnja nema lako obrnutu radnju. Zamena svih slova velikim ne može da se obrne iz rezultata, a snimak je svejedno vraća.</li></ul>
          <p>Ne primenjuje se kad je stanje mnogo veće od izmene (slika od sto megabajta i jedan potez četkicom), niti kad radnja ima posledice napolju: poslata poruka se snimkom ne povlači.</p>`],
        ["Kako se implementira", `
          <ol><li>Podeli polja na ona koja se vraćaju i ona koja ostaju. To je odluka o ponašanju programa, pa je donesi sa onim ko ga koristi.</li>
          <li>Ako prva grupa može da bude zasebna vrednost, izdvoji je u tip sa <code>#[derive(Clone)]</code> i privatnim poljima. Tu se posao obično završava: <code>Undo&lt;T&gt;</code> je dvadesetak redova.</li>
          <li>Ako ne može, napravi <code>Snapshot</code> u <b>istom modulu</b> kao i objekat, sa privatnim poljima, i metode <code>save</code> i <code>restore</code>.</li>
          <li>U <code>restore</code> rastavi snimak po poljima bez <code>..</code>, da novo polje ne prođe nezapaženo.</li>
          <li>Istoriju stavi u drugi modul i odredi joj najveću dužinu.</li>
          <li>Test: izmeni, vrati, pa <b>izmeni ponovo</b>. Greška sa kursorom se bez treće radnje ne vidi.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> polja uređivača ostaju privatna, iako poništavanje radi kod nekog drugog.</li>
          <li><b>Za:</b> vraćanje je tačno i za radnje koje nemaju obrnutu radnju, jer se ništa ne računa unazad.</li>
          <li><b>Protiv:</b> svaka izmena, i jedno slovo, pamti ceo dokument.</li>
          <li><b>Protiv:</b> istorija ne vidi koliko je snimak velik, pa ni ne zna da ga je skupo čuvati.</li>
          <li><b>Protiv:</b> iz snimka se ne može ispisati „poništi: brisanje slova“. Za to treba ime radnje, dakle Command.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../command/index.html"><b>Command</b></a> pamti <i>radnju</i> i ume da je obrne, a Memento pamti <i>stanje</i>. Prvi troši malo memorije, ali svaka radnja traži tačnu obrnutu radnju. Često idu zajedno: komanda čuva snimak samo onog dela koji ne ume da obrne.</li>
          <li><a href="../prototype/index.html"><b>Prototype</b></a> je takođe kopija objekta, ali da bi nastao <i>nov</i> objekat. Ovde kopija čeka da zameni stari.</li>
          <li><a href="../state/index.html"><b>State</b></a> menja ponašanje kad se stanje promeni. Memento se stanjem ne bavi, samo ga čuva.</li>
          <li><a href="../iterator/index.html"><b>Iterator</b></a>: kopija iteratora je snimak mesta u obilasku, kao u primeru sa <code>Chars</code>.</li></ul>`],
        ["Više na refactoring.guru", `
          <p>Isti obrazac sa ilustracijama i primerima u drugim jezicima: <a href="https://refactoring.guru/design-patterns/memento" target="_blank" rel="noopener">Memento</a>.</p>`],
      ],
    },
  });
})();
