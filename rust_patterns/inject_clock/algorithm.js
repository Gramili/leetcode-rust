// Inject the clock: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire, token } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const LIFE = 300, digitsOf = (draw) => 1000 + (draw % 9000);
  const SHOW = { ok: ["primljeno", "found"], late: ["isteklo", "seen"], crash: ["program pada", "compare"] };
  /** Odgovor na jedan unos: [vrsta, preostalo]. */
  const reply = (digits, { at, typed }) => (at > LIFE ? ["late"] : typed === digits ? ["ok"] : ["wrong", LIFE - at]);
  const text = ([kind, left]) => (kind === "wrong" ? `pogrešno, još ${left} s` : SHOW[kind][0]);
  /** Unosi do prvog koji završava prijavu. Uz `twice` se za poruku sat čita ponovo, sekundu kasnije: u 300. sekundi to obara program. */
  const play = ({ draw, attempts }, twice) => {
    const digits = digitsOf(draw), out = [];
    for (const a of attempts) {
      const r = reply(digits, a), bad = twice && r[0] === "wrong" && a.at + 1 > LIFE;
      out.push({ ...a, r: bad ? ["crash"] : twice && r[0] === "wrong" ? ["wrong", r[1] - 1] : r });
      if (bad || r[0] !== "wrong") break;
    }
    return out;
  };
  const join = (steps) => steps.map((s) => text(s.r)).join("; ");

  // ---------- zajednički crtež ----------
  /** Donji red: odgovori koji su već stigli. */
  const strip = (y, steps, done, title = "odgovori") => [label("al", 16, y - 10, title), ...steps.map((s, i) => mark.cell(`a${i}`, 16 + i * 184, y, 176, 38, i < done ? text(s.r) : "", { size: 13, state: i < done ? SHOW[s.r[0]]?.[1] ?? "seen" : "idle" }))];
  const STEPS = ["da li je isteklo?", "da li je tačan?", "koliko je ostalo?"];
  const steps = (x, w, on, bad) => STEPS.map((t, i) => mark.cell(`s${i}`, x, 62 + i * 52, w, 40, t, { size: 13, state: on === i ? (bad ? "compare" : "active") : on > i ? "seen" : "idle" }));

  // ---------- 0. zadatak ----------
  const X = (at) => 40 + (Math.min(at, 400) / 400) * 680;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Kod važi 300 sekundi. Kako proveriti trista prvu?", height: 300,
    lead: "Prijava šalje korisniku kod od četiri cifre. Uz pogrešan unos kaže koliko je još ostalo, a posle roka odbija i tačan kod. Odgovor zavisi od dve stvari koje nisu u pozivu: koliko je sati, i koji je broj izvučen.",
    article: [
      ["Šta se tačno traži", `
        <p>Kod nastaje od slučajnog broja: <code>1000 + broj % 9000</code>, pa uvek ima četiri cifre. Važi 300 s, računajući i trista tu sekundu. Unos daje jedan od tri odgovora: primljeno, pogrešno uz preostalo vreme, ili isteklo. Prijava se završava kad kod bude primljen ili kad istekne.</p>
        <p>Polje „unosi“ se čita ovako: <code>60 4771</code> znači da je 60 s posle izdavanja uneto 4771. Da se prijavljeni kod posle toga više ne prihvata, posao je baze, i ovde se ne radi.</p>`],
      ["Zašto je granica važna", `
        <p>U sredini roka nema šta da se pogreši. Greške su na ivici: da li 300. sekunda još važi, šta piše kad je ostalo nula, i da li tačan a zakasneo kod prolazi. Baš ta mesta običan test ne vidi, jer se izvršava odmah posle izdavanja.</p>`],
      ["Zašto je i slučajnost ulaz", `
        <p>Broj koji funkcija sama izvuče ima isti problem kao sat: test ne zna šta da očekuje. Može da proveri samo da kod ima četiri cifre, i to za onaj jedan broj koji je tog puta ispao.</p>`],
    ],
    frames(input) {
      const { draw, attempts } = input, digits = digitsOf(draw), all = attempts.map((a) => ({ ...a, r: reply(digits, a) })), end = play(input), f = [];
      f.push({ n: 0, say: `Izvučen je broj ${code(draw)}, pa je kod ${code(digits)}. Važi od nulte do trista te sekunde, uključujući i nju.` });
      all.forEach((a, i) => f.push({ n: i + 1, say: a.r[0] === "ok" ? `U ${code(`${a.at}. s`)} stiže ${code(a.typed)}. Tačno je i na vreme, pa je primljeno.` : a.r[0] === "wrong" ? `U ${code(`${a.at}. s`)} stiže ${code(a.typed)}. Pogrešno je, a ostalo je još ${code(`${LIFE - a.at} s`)}.${a.at === LIFE ? " Ostalo je nula, a kod i dalje važi: ovo je ivica." : ""}` : `U ${code(`${a.at}. s`)} stiže ${code(a.typed)}. ${a.typed === digits ? "To je tačan kod, ali posle roka." : "Rok je prošao."} Odgovor je „isteklo“.` }));
      f.push({ n: all.length, test: true, say: `Test koji pita pravi sat stoji ovde, na samom početku. Sve što je desno od njega može da vidi samo ako <b>čeka</b>.` });
      f.push({ n: all.length, test: true, edge: true, answer: join(end), say: `Ispravni odgovori do kraja prijave: ${code(join(end))}. A mesta na kojima se greši su dva, 300. i 301. sekunda. Do njih je pet minuta čekanja, svaki put kad se test pokrene.` });
      return f;
    },
    draw(f, { draw, attempts }) {
      const digits = digitsOf(draw), m = [label("h", 16, 22, `slučajan broj ${draw}, kod ${digits}`), mark.cell("ok", X(0), 60, X(LIFE) - X(0), 34, "kod važi", { size: 14, state: "found" }), mark.cell("no", X(LIFE), 60, X(400) - X(LIFE), 34, "istekao", { size: 14, state: "seen" })];
      m.push(label("t0", X(0), 48, "0 s", { anchor: "middle" }), label("t1", X(LIFE), 48, `${LIFE} s`, { anchor: "middle" }));
      attempts.slice(0, f.n).forEach((a, i) => {
        const r = reply(digits, a), y = 124 + i * 32;
        m.push(mark.cell(`p${i}`, 16, y, 420, 26, `${a.at}. s: ${a.typed}, ${text(r)}`, { size: 13, state: i === f.n - 1 && !f.test ? "active" : SHOW[r[0]]?.[1] ?? "idle" }), mark.cell(`d${i}`, Math.min(X(a.at), 735) - 4, 97 , 8, 10, "", { over: true, state: i === f.n - 1 && !f.test ? "active" : "seen" }));
      });
      if (f.test) m.push(mark.cell("test", 470, 124, 274, 40, "običan test vidi samo 0. s", { size: 14, state: "compare" }));
      if (f.edge) m.push(mark.cell("edge", 470, 180, 274, 40, "greši se u 300. i 301. s", { size: 14, state: "active" }));
      return m;
    },
  };

  // ---------- 1. sat u funkciji ----------
  const FN = { x: 230, y: 30, w: 250, h: 190 }, CLOCK = { x: 590, y: 48, w: 154, h: 66 }, RAND = { x: 590, y: 152, w: 154, h: 66 }, CALL = { x: 16, y: 88, w: 160, h: 66 };
  const own = {
    id: "sam", tab: "1. Sat u funkciji", name: "Sat i slučajnost u funkciji", file: "own_clock", title: "Funkcija sama pita koliko je sati", height: 320,
    lead: "<code>enter(typed)</code> izgleda kao da zavisi samo od unosa. Unutra čita sat, i to dvaput: jednom da odluči, a drugi put da napiše poruku.",
    pro: "Najkraći poziv: ko zove, ne misli ni o satu ni o slučajnom broju", con: "Istek ne može da se proveri bez čekanja, a dva čitanja sata mogu da se ne slože",
    article: [
      ["Zašto se ovako piše", `
        <p><code>SystemTime::now()</code> je dostupan svuda, ne traži argument i ne vraća grešku. Zato ne deluje kao pristup spoljnom svetu, iako jeste: dva ista poziva <code>enter(4771)</code> daju različite odgovore.</p>`],
      ["Šta test može da kaže", `
        <p>Test <code>own_clock_only_right_after_issue</code> je sve što ostaje bez čekanja. Tačan kod prolazi odmah posle izdavanja, a preostalo vreme je <b>najviše</b> 300 s. Tačan broj ne može da se napiše, jer je između dva reda prošlo ko zna koliko. Grana <code>Expired</code> uopšte nije proverena.</p>`],
      ["Dva čitanja, dva odgovora", `
        <p>Prvo čitanje kaže da kod važi. Onda prođe vreme, i drugo čitanje je već posle roka. <code>duration_since</code> tada vraća <code>Err</code>, a <code>expect</code> obara program uz poruku „rok je proveren na početku“. I jeste proveren, ali po <b>drugom</b> satu.</p>
        <p>Na crtežu između dva čitanja prođe cela sekunda, da bi se videlo; zato i poruke kažu sekundu manje nego u drugom rešenju. U stvarnosti je razmak mnogo manji, pa se greška pojavi retko i ne ume da se ponovi. Test <code>two_reads_can_disagree</code> je ipak izaziva, nad ovim istim fajlom: izdaje kodove koji traju 200 µs i pita bez prestanka dok jedan ne padne.</p>`],
      ["Zašto ne pomaže Instant", `
        <p><code>Instant</code> nikad ne ide unazad, i razlika mu se zaokruži na nulu umesto da vrati grešku. Program ne bi pao, ali bi i dalje jedan sat odlučivao, a drugi pisao poruku. I za test je teži: ne može da se napravi od broja, nego samo pomeranjem od <code>Instant::now()</code>. Uz to ne može ni da se upiše u bazu, jer nema poznat početak.</p>`],
      ["Slučajan broj", `
        <p>Standardna biblioteka nema generator slučajnih brojeva. <code>RandomState</code> je napravljen za <code>HashMap</code>, i ovde služi samo da primer radi bez paketa. Kod koji nešto štiti mora da dođe iz kriptografskog izvora, na primer iz paketa <code>rand</code>.</p>`],
    ],
    frames(input) {
      const digits = digitsOf(input.draw), list = play(input, true), f = [];
      f.push({ i: 0, at: 0, make: true, hl: ["let draw = RandomState::new().hash_one(0u32);", "until: SystemTime::now() + life,"], say: `Izdavanje koda. Funkcija sama izvuče broj i sama pogleda na sat. Ovog puta je ispalo ${code(digits)}; sledećeg puta biće nešto drugo.` });
      list.forEach((a, i) => {
        const [kind] = a.r, wrong = kind === "wrong" || kind === "crash";
        f.push({ i, at: a.at, on: 0, hl: ["if SystemTime::now() > self.until {", ...(kind === "late" ? ["return Answer::Expired;"] : [])], say: `Uneto je ${code(a.typed)}. Prvo čitanje sata: ${code(`${a.at} s`)}, ${a.at > LIFE ? "a to je posle roka. Odgovor je „isteklo“." : "dakle kod još važi."}`, ...(kind === "late" ? { done: i + 1 } : {}) });
        if (kind === "ok") f.push({ i, at: a.at, on: 1, done: i + 1, hl: ["if typed == self.digits {"], say: `Broj je tačan, pa se vraća „primljeno“. Drugo čitanje sata nije ni trebalo.` });
        if (wrong) f.push({ i, at: a.at + 1, on: 2, done: i + 1, bad: kind === "crash", left: true, hl: kind === "crash" ? ['left: left.expect("rok je proveren na početku"),'] : ["let left = self.until.duration_since(SystemTime::now());"], say: kind === "crash" ? `Broj je pogrešan, pa se računa koliko je ostalo. Sat se čita <b>drugi put</b>, i sada je ${code(`${a.at + 1} s`)}. Rok je prošao između dva reda, i ${code("expect")} obara program.` : `Broj je pogrešan. Za poruku se sat čita <b>drugi put</b>: na crtežu je prošla cela sekunda, pa poruka kaže ${code(`${a.r[1]} s`)}. Odluka je doneta po ${code(`${a.at}. s`)}, a poruka po sledećoj.` });
      });
      const crash = list.at(-1).r[0] === "crash";
      f.push({ i: list.length - 1, at: list.at(-1).at, end: true, done: list.length, answer: join(list), hl: ["pub fn enter(&self, typed: u32) -> Answer {"], say: crash ? `Odgovori: ${code(join(list))}. U potpisu nema traga da je sat uopšte umešan, i ovaj pad niko ne ume namerno da ponovi.` : `Odgovori: ${code(join(list))}. Sve je prošlo kako treba. Ali u potpisu nema sata, pa test ne može da zatraži baš ovaj niz trenutaka, a kamoli 300. sekundu.` });
      return f;
    },
    draw(f, input) {
      const list = play(input, true), a = list[f.i], st = f.bad ? "compare" : "active";
      const m = [...box("call", CALL, f.make ? "issue(life)" : "enter(typed)", { lines: [f.make ? "life: 300 s" : `typed: ${a.typed}`], state: f.end ? "compare" : "seen" }), mark.cell("fn", FN.x, FN.y, FN.w, FN.h, "", { state: "idle" }), mark.text("fnt", FN.x + 12, FN.y + 20, f.make ? "issue" : "enter", { size: 14, cls: "strong" }), ...wire("c", CALL, FN, { state: "seen" })];
      if (f.make) m.push(mark.cell("m0", 242, 62, 226, 40, "do kada važi?", { size: 13, state: "active" }), mark.cell("m1", 242, 166, 226, 40, `kod: ${digitsOf(input.draw)}`, { size: 13, state: "active" }));
      else m.push(...steps(242, 226, f.end ? 3 : f.on, f.bad));
      m.push(...box("ck", CLOCK, "sistemski sat", { lines: [`${f.at} s od izdavanja`], state: f.make || f.on === 0 || f.on === 2 ? st : "idle" }), ...box("rn", RAND, "slučajnost", { lines: [f.make ? `izvučeno ${input.draw}` : "bez uticaja"], state: f.make ? "active" : "idle" }));
      if (f.make || f.on === 0) m.push(mark.link("r1", 588, 82, 484, 82, { arrow: true, state: "active" }));
      if (f.make) m.push(mark.link("r2", 588, 186, 484, 186, { arrow: true, state: "active" }));
      if (f.left) m.push(mark.link("r3", 588, 100, 484, 184, { arrow: true, state: st }));
      return [...m, ...strip(258, list, f.done ?? f.i)];
    },
  };

  // ---------- 2. now kao argument ----------
  const EDGE = { x: 16, y: 30, w: 230, h: 190 }, PURE = { x: 440, y: 30, w: 304, h: 190 };
  const passed = {
    id: "argument", tab: "2. now kao argument", name: "now i broj kao argumenti", file: "passed_now", title: "Sat se čita jednom, na ulazu", height: 320, best: true,
    lead: "Dva argumenta više: <code>draw</code> pri izdavanju i <code>now</code> pri unosu. Pravilo dobija trenutak kao običan podatak, pa mu je svejedno da li je stigao sa sata ili iz testa.",
    pro: "Svaki trenutak se može zadati, a odluka i poruka uvek koriste isti", con: "Argument putuje kroz sve pozive između ulaza u program i pravila",
    article: [
      ["Ideja", `
        <p>Sat pročita onaj ko je na ivici programa: <code>main</code>, obrada zahteva, jedan krug petlje. Odatle nadole ide vrednost. Isto važi za slučajan broj: izvuče se napolju, a <code>issue</code> od njega samo napravi četiri cifre.</p>
<pre><code>// na ivici, jedino mesto koje pita sat
let now = SystemTime::now();
let answer = code.enter(typed, now);</code></pre>`],
      ["Zašto je tačno", `
        <p>U funkciji postoji samo jedan <code>now</code>, pa ne može da se desi da kod po jednom redu važi, a po drugom ne. Kad se jednom čita, spoje se i dva koraka: <code>duration_since</code> vraća <code>Err</code> baš kad je rok prošao, i to <b>jeste</b> provera. Zato <code>expect</code> više nema gde da stoji.</p>`],
      ["Kako izgleda test", `
<pre><code>const T0: SystemTime = SystemTime::UNIX_EPOCH;
let code = Code::issue(3711, LIFE, T0);
assert_eq!(code.enter(4171, T0 + LIFE), Wrong { left: secs(0) });
assert_eq!(code.enter(4711, T0 + secs(301)), Expired);</code></pre>
        <p>Nema čekanja i nema lažnog sata. Test <code>page_example</code> uz to proverava i jednu nanosekundu posle roka, što sa pravim satom ne može nikako.</p>`],
      ["Zamke", `
        <ul><li><b>Zastareo <code>now</code>.</b> Ako funkcija čeka, na korisnika ili na mrežu, trenutak sa početka više ne važi. Test <code>one_now_goes_stale_in_a_waiting_loop</code>: kod unet posle 900 s prolazi, jer se meri početkom. Slika je u tabu „Dublje“.</li>
        <li><b>Dva argumenta istog tipa.</b> <code>f(now, until)</code> i <code>f(until, now)</code> se oba prevode. Ovde je <code>until</code> polje, pa zamene nema; inače vidi <a href="../newtype/index.html">Newtype instead of primitive</a>.</li>
        <li><b>Čitanje sakriveno u podrazumevanoj vrednosti.</b> <code>impl Default</code> koji zove <code>SystemTime::now()</code> vraća problem na zadnja vrata.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>SystemTime</code> je <code>Copy</code>, pa se prosleđuje kao broj. <code>UNIX_EPOCH + Duration</code> pravi bilo koji trenutak bez sata. Sabiranje može da izazove paniku ako rezultat ne staje u opseg sistema, pa za rokove koji stižu spolja postoji <code>checked_add</code>.</p>`],
    ],
    frames(input) {
      const digits = digitsOf(input.draw), list = play(input), f = [];
      f.push({ i: 0, at: 0, make: true, hl: ["pub fn issue(draw: u32, life: Duration, now: SystemTime) -> Code {"], say: `Ivica programa izvuče broj ${code(input.draw)} i pročita sat. ${code("issue")} dobije oba kao podatke i od njih napravi kod ${code(digits)}. Isti ulaz uvek daje isti kod.` });
      list.forEach((a, i) => {
        const [kind, left] = a.r;
        f.push({ i, at: a.at, on: -1, hl: ["pub fn enter(&self, typed: u32, now: SystemTime) -> Answer {"], say: i ? `Nov unos, ${code(a.typed)}, i novo čitanje na ivici: ${code(`${a.at} s`)}.` : `Uneto je ${code(a.typed)}. Ivica čita sat jednom i šalje ${code(`now = ${a.at} s`)} zajedno sa unosom.` });
        f.push({ i, at: a.at, on: kind === "wrong" ? 2 : kind === "ok" ? 1 : 0, done: i + 1, hl: [kind === "wrong" ? "Answer::Wrong { left }" : kind === "ok" ? "if typed == self.digits {" : "let Ok(left) = self.until.duration_since(now) else {"], say: kind === "wrong" ? `Od istog ${code("now")} se dobije i odluka i poruka: važi, i ostalo je ${code(`${left} s`)}.${a.at === LIFE ? " Na samoj ivici, a dva reda ne mogu da se ne slože, jer drugog čitanja nema." : ""}` : kind === "ok" ? `Rok nije prošao, a broj je tačan. Primljeno.` : `Razlika ne postoji, ${code("now")} je posle roka. Taj ${code("Err")} je sama provera: isteklo.` });
      });
      f.push({ i: list.length - 1, at: LIFE, test: true, end: true, done: list.length, answer: join(list), hl: ["let Ok(left) = self.until.duration_since(now) else {"], say: `Odgovori: ${code(join(list))}. Levo je sada test umesto ivice programa. On napiše ${code("T0 + 300 s")} i dobije baš taj trenutak, bez čekanja. Funkcija desno razliku ne može ni da primeti.` });
      return f;
    },
    draw(f, input) {
      const list = play(input), a = list[f.i];
      const m = [mark.cell("ed", EDGE.x, EDGE.y, EDGE.w, EDGE.h, "", { state: f.test ? "found" : "idle" }), mark.text("edt", 28, 50, f.test ? "test" : "ivica programa", { size: 14, cls: "strong" }),
        mark.cell("e0", 28, 62, 206, 40, f.test ? "T0 + 300 s" : `sat: ${f.at} s`, { size: 13, state: f.test ? "found" : f.on === -1 || f.make ? "active" : "idle" }), mark.cell("e1", 28, 114, 206, 40, f.make ? `slučajan broj: ${input.draw}` : `unos: ${f.test ? "bilo koji" : a.typed}`, { size: 13, state: f.test ? "found" : f.on === -1 || f.make ? "active" : "idle" }),
        mark.cell("pf", PURE.x, PURE.y, PURE.w, PURE.h, "", { state: "idle" }), mark.text("pft", 452, 50, f.make ? "issue" : "enter", { size: 14, cls: "strong" }), ...wire("w", EDGE, PURE, { state: f.on === -1 || f.make || f.test ? "active" : "seen" })];
      if (f.make) m.push(mark.cell("m0", 452, 62, 280, 40, `važi do ${LIFE}. s`, { size: 13, state: "found" }), mark.cell("m1", 452, 114, 280, 40, `kod: ${digitsOf(input.draw)}`, { size: 13, state: "found" }));
      else m.push(...steps(452, 280, f.end ? 3 : f.on));
      m.push(token("now", 343, 96, f.test ? "now = 300 s" : `now = ${f.at} s`, { state: f.on === -1 || f.make || f.test ? "active" : "seen" }));
      return [...m, ...strip(258, list, f.done ?? f.i)];
    },
  };

  // ---------- 3. trait ----------
  const KEYS = { x: 16, y: 60, w: 160, h: 66 }, LOGIN = { x: 246, y: 48, w: 210, h: 90 }, TR = { x: 560, y: 60, w: 150, h: 66 }, SYS = { x: 516, y: 190, w: 110, h: 48 }, FAKE = { x: 634, y: 190, w: 110, h: 48 };
  const trait = {
    id: "trait", tab: "3. Trait Clock", name: "Trait Clock", file: "clock_trait", title: "Kad funkcija sama čeka, treba joj sat, a ne trenutak", height: 340,
    lead: "<code>run</code> prima sve unose i između njih čeka korisnika. Vreme prolazi <b>dok ona radi</b>, pa jedan <code>now</code> nije dovoljan. Umesto trenutka dobija nešto što ume da kaže koliko je sati.",
    pro: "Radi i kad vreme prolazi tokom same funkcije, a test i dalje bira svaki trenutak", con: "Nov trait, tip parametar i lažni sat, a pravilo „čitaj jednom“ opet mora da se pazi rukom",
    article: [
      ["Kada baš ovo", `
        <p>Pitanje je jedno: da li vreme prolazi <b>dok funkcija radi</b>? Ako ona čeka, ponavlja pokušaje ili živi satima, trenutak sa početka zastari. Tada se predaje izvor, a ne vrednost.</p>`],
      ["Kako test pomera sat", `
        <p><code>FakeClock</code> drži <code>&amp;Cell&lt;SystemTime&gt;</code>. Spisak unosa u testu je iterator koji, pre nego što preda sledeći broj, pomeri taj <code>Cell</code>. Za <code>run</code> to izgleda kao da je neko kucao četiri minuta, a test je gotov odmah.</p>
<pre><code>login.run(attempts.iter().map(|&amp;(at, typed)| {
    time.set(T0 + secs(at));
    typed
}))</code></pre>`],
      ["Trait ne leči dva čitanja", `
        <p>Da je u <code>run</code> za poruku još jednom pozvan <code>self.clock.now()</code>, vratila bi se greška iz prvog rešenja, samo sa lepšim imenom. Zato je u svakom krugu tačno jedan <code>now</code>, i to <b>posle</b> čekanja. Pravilo ispod može i dalje da bude ona ista čista funkcija iz drugog rešenja.</p>`],
      ["Može i bez traita", `
        <p>Trait sa jednom metodom bez argumenata je isto što i zatvorenje: <code>now: impl Fn() -&gt; SystemTime</code>. Pravi program preda <code>SystemTime::now</code>, bez ijednog novog tipa. Trait vredi kad uz sat idu i druge metode, na primer čekanje, ili kad se isti sat drži u više struktura.</p>`],
      ["Detalji u Rustu", `
        <p><code>Login&lt;C&gt;</code> je generički, pa se pravi sat bira pri prevođenju, a <code>SystemClock</code> ne zauzima ni bajt. Cena je što <code>C</code> prelazi na svaku strukturu koja drži <code>Login</code>. O tom izboru je <a href="../dispatch/index.html">Enum, dyn or generics for dispatch</a>.</p>`],
    ],
    frames(input) {
      const digits = digitsOf(input.draw), list = play(input), f = [];
      f.push({ i: 0, at: 0, on: "start", hl: ["let until = clock.now() + life;"], say: `Prijava dobija sat i zadržava ga. Prvo čitanje određuje rok, a kod je ${code(digits)}, od broja predatog spolja.` });
      list.forEach((a, i) => {
        const [kind, left] = a.r;
        f.push({ i, at: a.at, on: "keys", hl: ["for typed in typed {"], say: i ? `Opet čekanje, i sat je sada na ${code(`${a.at} s`)}. Stiže ${code(a.typed)}.` : `${code("run")} čeka unos. Dok ona stoji, sat dođe do ${code(`${a.at} s`)}, pa stiže ${code(a.typed)}. U testu ga je pomerio sam spisak unosa.` });
        f.push({ i, at: a.at, on: "read", done: i + 1, hl: ["let now = self.clock.now();", kind === "wrong" ? "answers.push(Answer::Wrong { left });" : kind === "ok" ? "answers.push(Answer::Accepted);" : "answers.push(Answer::Expired);"], say: `Sat se čita jednom, posle čekanja: ${code(`${a.at} s`)}. ${kind === "wrong" ? `Pogrešno, ostalo je još ${code(`${left} s`)}.` : kind === "ok" ? "Tačno, prijava je gotova." : "Rok je prošao, prijava je gotova."}` });
      });
      f.push({ i: list.length - 1, at: list.at(-1).at, on: "end", done: list.length, answer: join(list), hl: ["impl Clock for SystemClock {"], say: `Odgovori su isti kao u drugom rešenju: ${code(join(list))}. U pravom programu iza istog traita stoji ${code("SystemClock")}, i u ${code("run")} se ne menja nijedan red.` });
      return f;
    },
    draw(f, input) {
      const list = play(input), a = list[f.i], s = (k) => (f.on === k ? "active" : "idle"), real = f.on === "end";
      return [
        ...box("k", KEYS, "unosi", { lines: [f.on === "start" ? "još ništa" : `stiglo: ${a.typed}`], state: s("keys") }),
        ...box("l", LOGIN, "Login.run", { lines: [f.on === "keys" ? "čeka unos" : f.on === "read" ? `now = ${f.at} s` : `važi do ${LIFE}. s`, `kod ${digitsOf(input.draw)}`], state: f.on === "keys" ? "seen" : real ? "found" : "active" }),
        ...box("t", TR, "trait Clock", { lines: ["now()"], state: f.on === "read" || f.on === "start" ? "active" : "idle" }),
        ...box("sy", SYS, "SystemClock", { lines: ["pravo vreme"], state: real ? "found" : "idle" }), ...box("fa", FAKE, "FakeClock", { lines: [`${f.at} s`], state: real ? "idle" : f.on === "keys" ? "active" : "seen" }),
        ...wire("kl", KEYS, LOGIN, { state: s("keys") }), ...wire("lt", LOGIN, TR, { state: f.on === "read" || f.on === "start" ? "active" : "idle" }),
        mark.link("i1", 571, 188, 600, 130, { arrow: true, state: "ghost" }), mark.link("i2", 689, 188, 670, 130, { arrow: true, state: "ghost" }),
        ...strip(286, list, f.done ?? f.i),
      ];
    },
  };

  const compare = {
    verdictTitle: "Izabrano: now i broj kao argumenti",
    verdict: () => `<p>Drugo i treće rešenje daju iste odgovore i oba mogu da se provere u bilo kom trenutku. Argument to postiže bez novog tipa, i jedini je oblik u kome dva reda <b>ne mogu</b> da vide različito vreme: drugog čitanja nema gde da bude.</p>
      <ul><li><b>Gde izabrano gubi:</b> čim funkcija čeka. Jedan <code>now</code> za petlju koja traje minutima je pogrešan, i to bez ijednog upozorenja: kod unet posle 900 s bude primljen. Tu treba treće rešenje, ili da petlju vodi ivica.</li>
      <li><b>I gde još:</b> kad je pravilo duboko, a niko između njega i ivice ne mari za vreme. Argument tada prolazi kroz potpise koji ga samo prenose dalje.</li>
      <li><b>Kada je prvo dovoljno:</b> kad vreme ne utiče ni na jednu odluku, na primer trenutak upisa u dnevnik.</li>
      <li><b>Brzina nije merena.</b> Rešenja se razlikuju po tome ko čita sat, a ne po količini posla.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>sat u funkciji</th><th>now kao argument</th><th>trait Clock</th></tr></thead><tbody>
        <tr><td>proveri 301. sekundu</td><td>čekaj pet minuta</td><td><code>T0 + secs(301)</code></td><td>pomeri <code>FakeClock</code></td></tr>
        <tr><td>ponovi prijavu iz dnevnika</td><td>ne može</td><td>pošalji zapisano vreme</td><td>sat koji čita iz dnevnika</td></tr>
        <tr><td>proveri 1000 kodova odjednom</td><td>svaki po svom vremenu</td><td>svi po istom <code>now</code></td><td>zavisi od toga gde se čita</td></tr>
        <tr><td>čekaj između pokušaja</td><td>test zaista čeka</td><td>petlja ide na ivicu</td><td>u trait ulazi i <code>sleep</code></td></tr>
        <tr><td>čuvaj kod u bazi</td><td>bez izmene</td><td>bez izmene</td><td>bez izmene</td></tr></tbody></table>
        <p>Treći red nije pitanje testa. Izveštaj koji za svaki red posebno pita koliko je sati može oko ponoći da dva reda svrsta u različite dane.</p>`],
      ["U poznatim paketima", `
        <ul><li><b>tokio</b> ima ugrađen sat koji se u testu zaustavlja: <code>tokio::time::pause()</code> i <code>advance()</code>, uz <code>test-util</code>. Deluje samo na <code>tokio::time::Instant</code>; <code>Instant</code> iz standardne biblioteke i dalje teče.</li>
        <li><b>rand</b>: svoju funkciju napiši nad prosleđenim generatorom, a u testu ga napravi iz zadatog semena. Za <code>StdRng</code> dokumentacija upozorava da isto seme ne mora da da iste brojeve u drugoj verziji paketa. Ako u testu pišu tačni brojevi, uzmi generator koji se zove po algoritmu, na primer <code>ChaCha12Rng</code>.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Zatvorenje <code>impl Fn() -&gt; SystemTime</code></b>: ista ideja kao trait, bez imena. Za jedno mesto je i bolje od traita.</li>
        <li><b>Globalni sat koji test zameni.</b> Testovi idu uporedo u istom procesu, pa bi jedan drugom pomerali vreme.</li>
        <li><b>Čekanje u testu.</b> <code>sleep</code> do ivice je spor, a ivicu ipak ne pogađa: posle njega je prošlo <b>bar</b> toliko, a koliko tačno, ne zna se.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const L1 = { x: 280, y: 16, w: 200, h: 46 }, L2 = { x: 280, y: 100, w: 200, h: 46 }, L3 = { x: 280, y: 184, w: 200, h: 46 }, CK = { x: 40, y: 100, w: 150, h: 46 };
  const where = {
    label: "Na kom spratu programa se čita sat", height: 250,
    frames: () => [
      { k: 0, say: "Sat čita pravilo, na dnu. Svaki sprat iznad njega time zavisi od pravog vremena, pa se nijedan ne može proveriti u zadatom trenutku." },
      { k: 1, say: "Sat čita obrada zahteva, u sredini. Pravilo je sada čisto, a sve iznad njega i dalje nije." },
      { k: 2, say: "Sat čita ivica, jednom po zahtevu. Ceo zahtev vidi isti trenutak, i sve ispod ivice se proverava običnim pozivom." },
      { k: 3, say: "Kad se u sredini čeka, trenutak odozgo zastari. Samo tom spratu se umesto vrednosti daje izvor, a pravilo i dalje dobija gotov <code>now</code>." },
    ],
    draw({ k }) {
      const read = k === 0 ? L3 : k === 2 ? L1 : L2, pure = (i) => (k === 3 ? i === 2 : i > 2 - k), st = (i, r) => (read === r ? "active" : pure(i) ? "found" : "idle");
      const m = [...box("a", L1, "ivica", { state: k === 3 ? "idle" : st(0, L1) }), ...box("b", L2, k === 3 ? "petlja koja čeka" : "obrada zahteva", { state: st(1, L2) }), ...box("c", L3, "pravilo", { state: st(2, L3) }), ...wire("ab", L1, L2, { state: "seen" }), ...wire("bc", L2, L3, { state: "seen" }), ...box("ck", CK, k === 3 ? "izvor: Clock" : "sat", { state: "active" })];
      m.push(...wire("r", CK, read, { state: "active" }));
      [L1, L2, L3].forEach((r, i) => m.push(mark.text(`n${i}`, 500, r.y + 28, pure(i) ? "proverava se bilo kad" : read === r ? "čita sat" : "zavisi od pravog sata", { size: 13 })));
      return m;
    },
  };
  const AT = [0, 60, 900], stale = {
    label: "Jedan now u petlji koja čeka", height: 230,
    frames: () => [
      { k: 0, say: "Petlja je dobila <code>now</code> na početku, u nultoj sekundi. Kod važi 300 s." },
      { k: 1, say: "Prvi unos stiže posle 60 s. Računa se od nulte, pa piše da je ostalo još 300 s, umesto 240. Neprijatno, ali bezazleno." },
      { k: 2, say: "Drugi unos stiže posle 900 s, tačan je, i bude <b>primljen</b>. Za ovu petlju je i dalje nulta sekunda. Rok više ne štiti ništa." },
      { k: 3, say: "Isti unosi kad se sat čita u svakom krugu, posle čekanja: 60 s i 900 s. Drugi je sada istekao. Obe tvrdnje proverava test <code>one_now_goes_stale_in_a_waiting_loop</code>." },
    ],
    draw({ k }) {
      const fresh = k === 3, m = [label("h0", 16, 24, "pravo vreme"), label("h1", 230, 24, "now u petlji"), label("h2", 440, 24, "odgovor")];
      AT.slice(0, Math.min(k, 2) + 1).forEach((t, i) => {
        const y = 38 + i * 56, seen = fresh ? t : 0, out = i === 0 ? "početak" : i === 1 ? `pogrešno, još ${300 - seen} s` : fresh ? "isteklo" : "primljeno";
        m.push(mark.cell(`t${i}`, 16, y, 170, 40, `${t} s`, { size: 14, state: i === k ? "active" : "seen" }), mark.cell(`n${i}`, 230, y, 170, 40, `${seen} s`, { size: 14, state: seen === t ? "found" : "compare" }), mark.cell(`o${i}`, 440, y, 304, 40, out, { size: 14, state: i === 0 ? "idle" : seen === t ? "found" : "compare" }));
      });
      return m;
    },
  };

  LC.start({
    title: "Inject the clock", group: "Traits and dispatch", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Vreme i slučajnost su ulaz: sat se pročita jednom, na ivici programa, a pravilo dobije now kao podatak.",
    input: {
      fields: [{ id: "draw", label: "slučajan broj", size: 6 }, { id: "attempts", label: "unosi", size: 40 }],
      presets: [
        { label: "Na samoj ivici roka", values: { draw: "3711", attempts: "60 4771, 300 4171, 301 4711" } },
        { label: "Tačan kod na vreme", values: { draw: "3711", attempts: "20 4117, 45 4711" } },
        { label: "Tačan u poslednjoj sekundi", values: { draw: "8999", attempts: "299 9998, 300 9999" } },
        { label: "Prekasno", values: { draw: "12", attempts: "350 1012" } },
      ],
      parse({ draw, attempts }) {
        if (!/^\s*\d{1,4}\s*$/.test(draw)) throw new Error("Slučajan broj: od 0 do 9999.");
        const list = attempts.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const hit = /^(\d{1,3})\s+(\d{4})$/.exec(t);
          if (!hit) throw new Error(`„${t}“: treba sekunda do 999 i kod od četiri cifre, na primer „60 4771“.`);
          return { at: Number(hit[1]), typed: Number(hit[2]) };
        });
        if (!list.length || list.length > 4) throw new Error("Za prikaz: od jednog do četiri unosa, odvojena zarezom.");
        if (list.some((a, i) => i && a.at <= list[i - 1].at)) throw new Error("Unosi idu redom: svaka sekunda mora da bude veća od prethodne.");
        return { draw: Number(draw), attempts: list };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), draw = int(10000), times = [5, 60, 150, 299, 300, 301, 400].filter(() => rnd() < 0.45).slice(0, 4);
        return { draw, attempts: (times.length ? times : [300]).map((at) => ({ at, typed: rnd() < 0.25 ? digitsOf(draw) : 1000 + int(9000) })) };
      },
      // Prvo rešenje čita sat dvaput, na crtežu u razmaku od 1 s: poruka kasni, a u poslednjoj sekundi program zaista pada.
      valid({ draw, attempts }, answer, scene) {
        const want = [];
        for (const { at, typed } of attempts) {
          if (at > 300) { want.push("isteklo"); break; }
          if (typed - 1000 === draw % 9000) { want.push("primljeno"); break; }
          if (scene.id === "sam" && at === 300) { want.push("program pada"); break; }
          want.push(`pogrešno, još ${300 - at - (scene.id === "sam" ? 1 : 0)} s`);
        }
        return answer === want.join("; ");
      },
    },
    scenes: [task, own, passed, trait],
    compare,
    deep: {
      title: "Inject the clock, dublje",
      figures: { "Struktura": where, "Rešenje": stale },
      article: [
        ["Problem", `
          <p>Poziv <code>SystemTime::now()</code> usred pravila je ulaz koji se ne vidi u potpisu. Zbog njega test zavisi od trenutka u kom je pokrenut: prolazi danju, a pada oko ponoći, prolazi na brzom računaru, a pada na sporom. Isti posao obavlja i skriven slučajan broj.</p>`],
        ["Rešenje", `
          <p>Pročitaj svet na ivici i prosledi vrednost. Ako vreme prolazi dok funkcija radi, jedna vrednost nije dovoljna, i tek tada prosledi izvor. Figura pokazuje zašto se te dve situacije ne smeju pomešati: zastareo <code>now</code> se prevodi i radi, samo daje pogrešan odgovor.</p>`],
        ["Analogija", `
          <p>Na prijemnici piše vreme kad je paket stigao. Ko god posle odlučuje da li je rok ispoštovan, gleda papir, a ne zidni sat, pa svi dođu do istog zaključka, i sledeće nedelje. Portir koji noću zaključava vrata ne može tako. Njemu treba sat na ruci, jer njegov posao traje.</p>`],
        ["Struktura", `
          <ul><li><b>Ivica</b>: jedino mesto sa <code>SystemTime::now()</code> i generatorom slučajnih brojeva.</li>
          <li><b>Pravilo</b>: <code>issue</code> i <code>enter</code>. Zavise samo od argumenata.</li>
          <li><b>Izvor</b>, po potrebi: <code>Clock</code>, za sprat koji čeka.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Rokovi, važenje, zaključavanje posle neuspeha, popust do ponoći.</li>
          <li>Izveštaj u kome svi redovi moraju da se računaju prema istom trenutku.</li>
          <li>Izvlačenje, mešanje, uzorak: sve gde test treba da zna šta je ispalo.</li></ul>
          <p>Ne treba za merenje trajanja radi dnevnika, ni za vreme koje se samo upiše i nikad ne poredi.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Potraži <code>now()</code>, <code>elapsed()</code> i pozive generatora izvan <code>main</code> i obrade zahteva. <code>elapsed()</code> takođe čita sat, samo se to ne vidi.</li>
          <li>Dodaj <code>now</code> kao poslednji argument, i popravi pozive na koje ukaže prevodilac.</li>
          <li>Ako je u funkciji bilo više čitanja, zameni ih istim <code>now</code> i proveri da li je to i htela da kaže.</li>
          <li>Napiši test za poslednji trenutak u kom važi i za prvi u kom ne važi.</li>
          <li>Da se čitanje ne vrati, Clippy može da ga zabrani. U <code>clippy.toml</code>:
<pre><code>disallowed-methods = ["std::time::SystemTime::now"]</code></pre>
          Na ivici se dozvoli sa <code>#[allow(clippy::disallowed_methods)]</code>.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> trista prva sekunda se proverava jednako lako kao prva.</li>
          <li><b>Za:</b> odluka i poruka ne mogu da se raziđu, jer koriste isti trenutak.</li>
          <li><b>Za:</b> stara prijava može da se ponovi iz dnevnika, sa istim ishodom.</li>
          <li><b>Protiv:</b> potpis je duži, i menja se u svim pozivima odjednom.</li>
          <li><b>Protiv:</b> ko prosledi star <code>now</code>, ne dobija nikakvu grešku.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../../architecture/functional_core/index.html"><b>Functional core, imperative shell</b></a>: isto načelo za sve ulaze, ne samo za vreme.</li>
          <li><a href="../../architecture/composition_root/index.html"><b>Composition root</b></a>: gde se bira pravi ili zadat sat kad ga drži struktura.</li>
          <li><a href="../../patterns/strategy/index.html"><b>Strategy</b></a>: trait <code>Clock</code> je strategija sa jednom metodom, i tamo je kraći oblik sa zatvorenjem.</li>
          <li><a href="../io_traits/index.html"><b>Read and Write instead of File</b></a>: isti potez za fajlove. Tamo trait već postoji u standardnoj biblioteci.</li>
          <li><a href="../lock_scope/index.html"><b>Short lock scope</b></a>: i tamo se odluka oslanja na nešto pročitano ranije, samo je to stanje, a ne sat.</li>
          <li><a href="../../architecture/lease_fencing/index.html"><b>Lease with fencing token</b></a>: kad sat dva računara ne pokazuje isto.</li><li><a href="../table_tests/index.html"><b>Table-driven tests</b></a>: vreme koje stiže kao vrednost može da bude kolona u tabeli slučajeva</li><li><a href="../model_tests/index.html"><b>Test against a simple model</b></a>: seme je ulaz testa, kao što je ovde slučajan broj ulaz funkcije, pa svaki pad može da se ponovi.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/time/struct.SystemTime.html" target="_blank" rel="noopener">SystemTime</a>, <a href="https://doc.rust-lang.org/std/time/struct.Instant.html" target="_blank" rel="noopener">Instant</a>, <a href="https://docs.rs/tokio/latest/tokio/time/fn.pause.html" target="_blank" rel="noopener">tokio::time::pause</a>, <a href="https://docs.rs/rand/latest/rand/rngs/struct.StdRng.html" target="_blank" rel="noopener">StdRng</a> i <a href="https://rust-lang.github.io/rust-clippy/master/index.html#disallowed_methods" target="_blank" rel="noopener">disallowed_methods</a>.</p>`],
      ],
    },
  });
})();
