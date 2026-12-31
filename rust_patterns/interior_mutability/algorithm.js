// Interior mutability: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const WHO = ["izveštaj", "grafikon"];
  const total = (answers, computed) => `${answers.map((a) => `${a.name} ${a.v}`).join(", ")}; računanja: ${computed}`;

  /** Svi pozivi `value` redom. `long`: čuvar živi do kraja funkcije, pa prvi ugnežđen poziv puca. */
  const trace = ({ rows, asked }, long = false) => {
    const cache = {}, answers = [], stack = [], steps = [];
    let computed = 0, q = 0, stop = null;
    const step = (t, o = {}) => steps.push({ t, q, cache: { ...cache }, computed, answers: answers.map((a) => ({ ...a })), stack: stack.map((s) => ({ ...s })), ...o });
    const value = (name) => {
      const me = { name, sum: 0 }, from = stack.at(-1)?.name;
      stack.push(me);
      if (long && from) { stop = { inner: name, outer: from }; step("panic", { name, from }); return null; }
      const hit = name in cache;
      step("look", { name, from, hit, v: cache[name] });
      if (!hit) {
        for (const part of rows.find((r) => r.name === name).parts) {
          const got = typeof part === "number" ? part : value(part);
          if (stop) return null;
          me.sum += got;
        }
        cache[name] = me.sum;
        computed++;
        step("store", { name, from, v: me.sum });
      }
      stack.pop();
      return cache[name];
    };
    for (; q < asked.length && !stop; q++) {
      const v = value(asked[q]);
      if (stop) break;
      answers.push({ name: asked[q], v });
      step("done", { name: asked[q], v });
    }
    return { steps, answers, computed, stop, end: { cache: { ...cache }, computed, answers, stack: [] } };
  };
  /** Koliko puta bi se svako polje računalo kad se ništa ne pamti, posle prvih `n` pitanja. */
  const plain = ({ rows, asked }, n) => {
    const count = Object.fromEntries(rows.map((r) => [r.name, 0]));
    const go = (name) => { count[name]++; rows.find((r) => r.name === name).parts.forEach((p) => typeof p === "string" && go(p)); };
    asked.slice(0, n).forEach(go);
    return count;
  };
  const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);

  // ---------- zajednički crtež ----------
  const READER = [{ x: 8, y: 34, w: 130, h: 50 }, { x: 8, y: 180, w: 130, h: 50 }], rowY = (i) => 34 + i * 46;
  /** Levo čitaoci, u sredini list, desno pozivi u toku, dole odgovori i stanje pozajmice. */
  const frame = (f, input, guard) => {
    const m = [label("lr", 8, 24, "ko pita"), label("lf", 190, 24, "formule"), label("lv", 392, 24, f.head ?? "keš"), label("ls", 510, 24, "pozivi u toku"), label("la", 190, 284, "odgovori")];
    const now = f.q != null && !f.end ? f.q % 2 : -1, both = f.end || f.clash;
    READER.forEach((r, i) => {
      m.push(...box(`r${i}`, r, WHO[i], { lines: [f.holds ?? (both ? "drži &Sheet" : i === now ? "pita" : f.wait ?? "drži &Sheet")], state: f.clash ? "compare" : f.end ? "found" : i === now ? "active" : "idle" }));
      const to = both ? 0 : i === now ? input.rows.findIndex((x) => x.name === input.asked[f.q]) : -1;
      if (to >= 0) m.push(mark.link(`rl${i}`, 140, r.y + 25, 187, rowY(to) + 18, { arrow: true, state: f.clash ? "compare" : "active" }));
    });
    const top = f.stack.at(-1)?.name, open = new Set(f.stack.map((s) => s.name));
    input.rows.forEach((r, i) => {
      const known = r.name in f.cache, here = r.name === top;
      m.push(mark.cell(`f${i}`, 190, rowY(i), 190, 36, `${r.name} = ${r.parts.join(" + ")}`, { size: 13, state: here ? "active" : open.has(r.name) ? "seen" : "idle" }),
        mark.cell(`v${i}`, 392, rowY(i), 80, 36, known ? f.cache[r.name] : f.once && open.has(r.name) ? "računa" : "", { size: 13, state: known ? (here && f.t === "store" ? "found" : here ? "active" : "seen") : f.once && open.has(r.name) ? "active" : "ghost" }));
    });
    f.stack.forEach((s, i) => {
      const last = i === f.stack.length - 1, bad = f.t === "panic" && last;
      m.push(mark.cell(`s${i}`, 510 + i * 4, rowY(i), 226, 36, bad ? `value(${s.name}): panika` : s.sum ? `value(${s.name}), zbir ${s.sum}` : `value(${s.name})`, { size: 13, state: bad ? "compare" : last ? (f.t === "store" ? "found" : "active") : "seen" }));
    });
    f.answers.forEach((a, i) => m.push(mark.cell(`a${i}`, 190 + i * 78, 292, 74, 32, `${a.name} ${a.v}`, { size: 13, state: "found" })));
    m.push(mark.text("n", 8, 314, `računanja: ${f.computed}`, { size: 14, cls: "strong" }), ...box("g", { x: 510, y: 282, w: 242, h: 48 }, guard.title, { lines: [guard.line], state: guard.state }));
    return m;
  };
  const start = { cache: {}, computed: 0, answers: [], stack: [] };
  const asks = (s) => `${WHO[s.q % 2] === "izveštaj" ? "Izveštaj" : "Grafikon"} pita za ${code(s.name)}`;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Pitanje koje usput nešto upiše", height: 340,
    lead: "List sa formulama čitaju izveštaj i grafikon. Da se ista formula ne računa iznova, list treba da zapamti izračunato. A pamćenje je upis, iako pitanje samo čita.",
    article: [
      ["Šta se tačno traži", `
        <p>List ima polja sa formulama, na primer <code>c = a + b</code>. Formula je zbir brojeva i imena ranijih polja. Pitanje <code>value("c")</code> vraća vrednost, a usput mora da sazna i vrednosti svega što formula pominje.</p>
        <p>Svaka formula sme da se izračuna <b>najviše jednom</b>, ma koliko pitanja stiglo. List zato broji računanja, da se to može proveriti.</p>`],
      ["Zašto je to teško baš u Rustu", `
        <p>Izveštaj i grafikon drže isti list, svaki kroz <code>&amp;Sheet</code>. Deljena pozajmica znači: dok je neko drži, niko ne menja. Pamćenje međuvrednosti je izmena. Dva obična reda to pokažu:</p>
        <pre><code>self.computed += 1;             // error[E0594]: cannot assign
self.cache.insert(name, total); // error[E0596]: cannot borrow as mutable</code></pre>
        <p>Prevodilac je u pravu: prema potpisu, <code>value(&amp;self)</code> obećava da ništa ne menja. Pitanje je kako da se kaže „spolja se ništa ne menja, unutra se samo pamti“.</p>`],
      ["Gde se isti oblik sreće", `
        <p>Keš skupih odgovora, brojač poziva, podešavanje koje se učita tek kad zatreba, lažni objekat u testu koji beleži šta je od njega traženo. Svuda je za pozivaoca reč o čitanju, a iznutra ipak o upisu.</p>`],
    ],
    frames(input) {
      const t = trace(input), f = [{ n: 0, say: `Formule su levo. Dok niko ne pita, ništa nije izračunato. Broj pitanja koja stižu: ${code(input.asked.length)}, naizmenično od izveštaja i grafikona.` }];
      input.asked.forEach((name, i) => {
        const was = sum(plain(input, i)), now = sum(plain(input, i + 1));
        f.push({ n: i + 1, say: `${i % 2 ? "Grafikon" : "Izveštaj"} pita za ${code(name)}. Bez pamćenja se računa i sve što formula pominje, iznova. Računanja za ovo pitanje: ${code(now - was)}, ukupno ${code(now)}.` });
      });
      const all = sum(plain(input, input.asked.length));
      f.push({ n: input.asked.length, mem: true, say: `Sa pamćenjem bi svako potrebno polje bilo izračunato jednom: ${code(t.computed)} umesto ${code(all)}. ${all > t.computed ? "U većem listu razlika brzo raste, jer svaka formula ponovo povlači sve ispod sebe." : "Na ovom primeru je isto, jer se ništa ne pominje dvaput."}` });
      f.push({ n: input.asked.length, mem: true, clash: true, say: `Ali desna kolona mora negde da se upiše, u sam list. A oba čitaoca ga drže kroz ${code("&Sheet")}, kroz koji se ne upisuje.` });
      f.push({ n: input.asked.length, mem: true, end: true, answer: total(t.answers, t.computed), say: `Traži se ovo: tačni odgovori, svako polje izračunato najviše jednom, i da oba čitaoca i dalje drže isti list. ${code(total(t.answers, t.computed))}.` });
      return f;
    },
    draw(f, input) {
      const t = trace(input), count = plain(input, f.n), prev = plain(input, Math.max(0, f.n - 1)), both = f.clash || f.end;
      const m = [label("lr", 8, 24, "ko pita"), label("lf", 190, 24, "formule"), label("l1", 400, 24, "bez pamćenja"), label("la", 190, 284, "odgovori")];
      if (f.mem) m.push(label("l2", 530, 24, "sa pamćenjem"));
      READER.forEach((r, i) => {
        const on = f.n && !f.mem && (f.n - 1) % 2 === i;
        m.push(...box(`r${i}`, r, WHO[i], { lines: [both ? "drži &Sheet" : on ? "pita" : "čeka"], state: f.clash ? "compare" : f.end ? "found" : on ? "active" : "idle" }));
        const to = both ? 0 : on ? input.rows.findIndex((x) => x.name === input.asked[f.n - 1]) : -1;
        if (to >= 0) m.push(mark.link(`rl${i}`, 140, r.y + 25, 187, rowY(to) + 18, { arrow: true, state: f.clash ? "compare" : "active" }));
      });
      input.rows.forEach((r, i) => {
        const grew = !f.mem && f.n && count[r.name] > prev[r.name];
        m.push(mark.cell(`f${i}`, 190, rowY(i), 190, 36, `${r.name} = ${r.parts.join(" + ")}`, { size: 13, state: grew ? "active" : "idle" }),
          mark.cell(`c${i}`, 400, rowY(i), 110, 36, `${count[r.name]} puta`, { size: 13, state: count[r.name] > 1 ? "compare" : count[r.name] ? "seen" : "ghost" }));
        if (f.mem) m.push(mark.cell(`d${i}`, 530, rowY(i), 110, 36, r.name in t.end.cache ? (f.clash ? "upis" : "1 put") : "0 puta", { size: 13, state: r.name in t.end.cache ? (f.clash ? "compare" : "found") : "ghost" }));
      });
      t.answers.slice(0, f.n).forEach((a, i) => m.push(mark.cell(`a${i}`, 190 + i * 78, 292, 74, 32, `${a.name} ${a.v}`, { size: 13, state: f.end ? "found" : "seen" })));
      m.push(mark.text("n", 530, 314, `računanja: ${f.mem ? t.computed : sum(count)}`, { size: 14, cls: "strong" }));
      return m;
    },
  };

  // ---------- 1. &mut self ----------
  const CALL = "Err(_) => self.value(part)?,";
  const exclusive = {
    id: "mut-self", tab: "1. Obično &mut self", name: "Obično &mut self", file: "exclusive", title: "Pošten potpis: pitanje menja list", height: 340,
    lead: "Prvo pitanje pre svakog drugog rešenja: može li metoda prosto da uzme <code>&amp;mut self</code>? Ako list ima jednog korisnika, može, i tu se staje.",
    pro: "Sve proverava prevodilac, ništa ne može da pukne u radu, i nema nijednog posebnog tipa", con: "Dok jedan drži list, niko drugi ne može ni da ga gleda, pa dva čitaoca ne mogu da ga dele",
    article: [
      ["Zašto se počinje ovde", `
        <p>Keš i brojač su obična polja. Potpis <code>value(&amp;mut self)</code> otvoreno kaže da metoda menja list, i prevodilac za vreme prevođenja obezbedi da tada niko drugi ne gleda. Nema brojača pozajmica, nema panike.</p>
        <p>Veliki deo koda sa <code>RefCell</code>-om ovo nije ni probao. Ako list živi u jednoj funkciji i prosleđuje se dalje kao <code>&amp;mut</code>, ostalo na ovoj stranici ti ne treba.</p>`],
      ["Cena unutar metode", `
        <p>Formula se pre petlje kopira: <code>self.formulas.get(name)?.clone()</code>. Bez kopije bi petlja držala pozajmicu formule, a poziv <code>self.value(part)</code> traži <b>ceo</b> list, pa se dobije <code>error[E0502]</code>. Kopija se može izbeći podelom na polja, vidi <a href="../split_borrows/index.html">Split borrows</a>.</p>`],
      ["Gde pukne", `
        <p>Ne u rezultatu, nego kad stigne drugi korisnik. Izveštaj i grafikon bi oba morala da čuvaju <code>&amp;mut Sheet</code>:</p>
        <pre><code>let report = Reader { sheet: &amp;mut sheet };
let chart = Reader { sheet: &amp;mut sheet };
// error[E0499]: cannot borrow `+"`sheet`"+` as mutable more than once at a time</code></pre>
        <p>Izlaz bez novog tipa je da niko ne čuva list, nego ga svako dobije pri pozivu: <code>report.draw(&amp;mut sheet)</code>, pa <code>chart.draw(&amp;mut sheet)</code>. To radi, i često je bolje od <code>RefCell</code>-a. Ali se <code>&amp;mut</code> tada proširi na svaku funkciju između, pa i na one koje samo prikazuju broj.</p>`],
      ["Složenost", `<p>Isti posao kao i u ostalim ispravnim rešenjima: svako potrebno polje se računa jednom, uz traženje u mapi O(log n). Jedini višak je kopija teksta formule.</p>`],
    ],
    frames(input) {
      const t = trace(input), f = [{ ...start, wait: "čeka", say: `Keš i brojač su obična polja. Zato ${code("value")} traži ${code("&mut self")}: ceo list, samo za sebe.`, hl: ["pub fn value(&mut self, name: &str) -> Option<i64> {"] }];
      let nested = false, stored = false;
      for (const s of t.steps) {
        const b = { ...s, wait: "ne sme" };
        if (s.t === "look") f.push({ ...b, hl: s.hit ? ["return Some(known);"] : s.from ? [CALL] : ["let formula = self.formulas.get(name)?.clone();"], say: s.hit ? `${s.from ? `Formula za ${code(s.from)} pominje ${code(s.name)}` : asks(s)}. Već je u kešu: ${code(s.v)}.`
          : s.from ? `${code(s.from)} pominje ${code(s.name)}, koga nema u kešu. Metoda zove samu sebe i predaje joj ceo list.${nested ? "" : " To sme jer formula čita svoju <b>kopiju</b>, a ne list."}` : `${asks(s)}. Dok odgovor traje, drugi čitalac ne sme ni da drži list.` });
        if (s.t === "look" && s.from && !s.hit) nested = true;
        if (s.t === "store") { f.push({ ...b, hl: ["self.cache.insert(name.to_string(), total);"], say: stored ? `Zbir za ${code(s.name)} je ${code(s.v)}, i upisuje se u keš.` : `${code(s.name)} iznosi ${code(s.v)}. Upis u keš je običan red, jer je list ovde samo naš.` }); stored = true; }
        if (s.t === "done") f.push({ ...b, hl: [], say: `Odgovor za ${code(s.name)} je ${code(s.v)}. Tek sada list sme da uzme neko drugi.` });
      }
      f.push({ ...t.end, clash: true, holds: "hoće &mut", hl: ["pub fn value(&mut self, name: &str) -> Option<i64> {"], answer: total(t.answers, t.computed), say: `Odgovori su tačni: ${code(total(t.answers, t.computed))}. Ali čim oba čitaoca požele da <b>čuvaju</b> list, kod se ne prevodi: ${code("E0499")}. Svako pitanje mora da dobije list spolja.` });
      return f;
    },
    draw: (f, input) => frame(f, input, f.clash ? { title: "E0499", line: "dva &mut u isto vreme", state: "compare" } : f.stack.length ? { title: "&mut Sheet", line: `drži: ${WHO[f.q % 2]}`, state: "active" } : { title: "&mut Sheet", line: "niko", state: "idle" }),
  };

  // ---------- 2. duga pozajmica ----------
  const LONG = "let mut cache = self.cache.borrow_mut();";
  const longBorrow = {
    id: "duga", tab: "2. RefCell, duga pozajmica", name: "RefCell, duga pozajmica", file: "long_borrow", title: "Prevodi se, pa pukne u radu", height: 340,
    lead: "Keš ide u <code>RefCell</code>, i <code>value</code> sme da bude <code>&amp;self</code>. Pozajmica se uzme jednom, na početku, jer tako deluje urednije.",
    pro: "Oba čitaoca drže <code>&amp;Sheet</code>, a pozajmica je na jednom mestu", con: "Čuvar je živ i tokom ugnežđenog poziva, pa prva formula koja pominje drugo polje obori program",
    article: [
      ["Šta RefCell zapravo radi", `
        <p>Ne ukida pravilo „mnogo čitalaca ili jedan pisac“. Samo ga premešta: umesto prevodioca, proverava ga brojač u samom <code>RefCell</code>-u, u trenutku poziva. Zato se kod prevodi, a greška čeka podatke koji je izazovu. Osnove su na stranici <a href="../../concepts/rc-i-refcell.html">Rc i RefCell</a>.</p>`],
      ["Gde tačno pukne", `
        <p><code>borrow_mut()</code> vrati čuvara koji živi do kraja funkcije. Formula pomene drugo polje, <code>value</code> pozove samu sebe, i prvi njen red opet traži <code>borrow_mut()</code>. Brojač kaže da pisac već postoji, pa sledi panika <code>RefCell already borrowed</code>.</p>
        <p>Važno je da <b>traženo polje može već da bude u kešu</b>. Panika se desi pre nego što se keš uopšte pogleda.</p>`],
      ["Zašto to promakne", `
        <p>Formula od samih brojeva radi. Test nad listom <code>a = 5</code> prolazi. Puca tek kad jedno polje pomene drugo, dakle na prvom stvarnom listu. Pozivi koji se vrate u isti objekat su glavni izvor ovakvih panika: rekurzija, povratni poziv, obaveštavanje slušalaca dok je njihov spisak pozajmljen.</p>`],
      ["try_borrow_mut nije popravka", `
        <p><code>try_borrow_mut()</code> umesto panike vrati <code>Err</code>. To je korisno u biblioteci koja zove tuđi kod, da greška dobije smislenu poruku. Ovde ne pomaže: unutrašnji poziv i dalje ne bi mogao da upiše. Popravka je kraća pozajmica.</p>`],
    ],
    frames(input) {
      const t = trace(input, true), f = [{ ...start, hl: ["pub fn value(&self, name: &str) -> Option<i64> {"], say: `Potpis je sada ${code("&self")}, pa oba čitaoca drže list u isto vreme. Na to ko sme da menja keš pazi ${code("RefCell")}.` }];
      for (const s of t.steps) {
        if (s.t === "look") f.push({ ...s, hl: [LONG], say: `${asks(s)}. Keš se pozajmljuje za upis, i čuvar ${code("cache")} živi <b>do kraja funkcije</b>.${s.hit ? ` Vrednost je već tu: ${code(s.v)}.` : ""}` });
        if (s.t === "store") f.push({ ...s, hl: ["cache.insert(name.to_string(), total);"], say: `Formula ima samo brojeve, pa se ${code("value")} ne zove ponovo. Upisuje se ${code(s.v)}.` });
        if (s.t === "done") f.push({ ...s, hl: [], say: `Odgovor je ${code(s.v)}, a čuvar je nestao. Test nad ovakvim poljem prolazi.` });
        if (s.t === "panic") f.push({ ...s, t: "call", hl: [CALL], say: `Formula za ${code(s.from)} pominje ${code(s.name)}, pa se zove ${code(`value(${s.name})`)}. Prvi poziv <b>još traje</b>, i njegov čuvar je još živ.` },
          { ...s, hl: [LONG], say: `Prvi red unutrašnjeg poziva opet traži upis. Pisac već postoji, i to smo mi sami. Panika: ${code("RefCell already borrowed")}.` });
      }
      const answer = t.stop ? `panika: value(${t.stop.inner}) dok traje value(${t.stop.outer})` : total(t.answers, t.computed);
      f.push({ ...t.end, q: null, clash: !!t.stop, end: !t.stop, holds: t.stop ? "bez odgovora" : undefined, hl: t.stop ? [LONG, CALL] : [], answer, say: t.stop ? `Između ova dva reda je cela greška: pozajmica počinje u prvom, a u drugom se ponovo ulazi u istu funkciju. Odgovora: ${code(t.answers.length)} od ${code(input.asked.length)}.` : `Na ovom ulazu prolazi: ${code(answer)}. Nijedna tražena formula ne pominje drugo polje. Probaj prvi primer.` });
      return f;
    },
    draw: (f, input) => frame(f, input, f.t === "panic" ? { title: "RefCell", line: "traži još jedan upis", state: "compare" } : f.stack.length ? { title: "RefCell", line: `piše: value(${f.stack[0].name})`, state: "active" } : { title: "RefCell", line: f.clash ? "čuvar je već postojao" : "slobodan", state: f.clash ? "compare" : "idle" }),
  };

  // ---------- 3. kratka pozajmica ----------
  const READ = "let known = self.cache.borrow().get(name).copied();", WRITE = "self.cache.borrow_mut().insert(name.to_string(), total);";
  const shortBorrow = {
    id: "kratka", tab: "3. RefCell, kratka pozajmica", name: "RefCell, kratka pozajmica", file: "short_borrow", title: "Pozajmi, iskopiraj, pusti", height: 340,
    lead: "Isti tipovi, samo dve pozajmice umesto jedne. Svaka počne i završi se u istom redu, a između njih sme da se dešava bilo šta.",
    pro: "Radi i kad se vrednost kasnije menja ili izbacuje kroz <code>&amp;self</code>", con: "Pravilo „ne zovi ništa dok držiš čuvara“ ne proverava niko, pa ga sledeća izmena može prekršiti",
    article: [
      ["Ideja", `
        <p><code>self.cache.borrow().get(name).copied()</code> napravi čuvara, nađe broj, iskopira ga, i na kraju reda čuvar nestane. U promenljivoj <code>known</code> je običan <code>Option&lt;i64&gt;</code> koji ništa ne drži. Posle računanja se keš pozajmi drugi put, opet na jedan red.</p>
        <p>Tokom rekurzije keš nije pozajmljen ni za šta, pa unutrašnji poziv može da radi isto to.</p>`],
      ["Zašto je tačno", `
        <p>Između čitanja i upisa neko drugi može da promeni keš. Ovde to ne smeta: vrednost polja zavisi samo od formula, pa bi i drugi upisao isti broj. Kad to ne važi, posle računanja treba ponovo pogledati.</p>
        <p>Test <code>same_answers_on_many_sheets</code> poredi ovo rešenje sa <code>&amp;mut self</code> i sa <code>OnceCell</code> na 84 mala lista; odgovori su isti.</p>`],
      ["Cell za brojač", `
        <p>Broj računanja je <code>Cell&lt;u32&gt;</code>. <code>Cell</code> nikad ne daje referencu na ono što je unutra, nego vrednost samo iznosi i unosi: <code>get</code>, <code>set</code>, <code>replace</code>, <code>take</code>. Pošto reference nema, nema ni šta da se sukobi: nema brojača pozajmica ni panike. Za male <code>Copy</code> vrednosti je uvek bolji od <code>RefCell</code>-a.</p>`],
      ["Zamke", `
        <ul><li><b><code>if let Some(v) = self.cache.borrow().get(name)</code></b>: čuvar iz uslova živi kroz celo telo. Zato je ovde posebno <code>let</code>. Kod <code>match</code> je isto, u svim izdanjima.</li>
        <li><b>Vraćanje reference.</b> Iz ovakvog keša ne može da se vrati <code>&amp;str</code>, jer bi čuvar morao da preživi funkciju. Vraća se kopija, <code>Rc</code>, ili <code>Ref</code> koji drži pozajmicu.</li>
        <li><b>Sve na gomilu.</b> Jedan <code>RefCell</code> oko cele strukture pravi sukobe i tamo gde se diraju različita polja. Neka stoji oko najmanjeg dela koji se menja.</li></ul>`],
    ],
    frames(input) {
      const t = trace(input), f = [{ ...start, hl: ["cache: RefCell<BTreeMap<String, i64>>,", "computed: Cell<u32>,"], say: `Mapa je u ${code("RefCell")}-u, a brojač u ${code("Cell")}-u. Formule ostaju obična polja, jer se kroz ${code("&self")} nikad ne menjaju.` }];
      let seen = false, hits = false, stored = false;
      for (const s of t.steps) {
        if (s.t === "look") {
          f.push({ ...s, hl: [READ], say: s.hit ? `${s.from ? `${code(s.from)} pominje ${code(s.name)}` : asks(s)}. U kešu je: ${code(s.v)}.${hits ? "" : " Broj je iskopiran, a čuvar već nestaje."}`
            : s.from ? `${code(s.from)} pominje ${code(s.name)}. Unutrašnji poziv pozajmljuje keš za čitanje i ne nailazi ni na koga.` : `${asks(s)}. Keš se pozajmljuje za čitanje, na <b>jedan red</b>. Vrednosti nema.` });
          if (s.hit) hits = true;
          if (!s.hit && !seen) { f.push({ ...s, t: "free", hl: s.from ? [] : ["for part in self.formulas.get(name)?.split('+') {"], say: `Red je gotov i keš je opet slobodan. Tek sada počinje računanje, koje sme ponovo da pozove ${code("value")}.` }); seen = true; }
        }
        if (s.t === "store") { f.push({ ...s, hl: stored ? [WRITE] : [WRITE, "self.computed.set(self.computed.get() + 1);"], say: stored ? `${code(s.name)} je ${code(s.v)}. Pozajmica za upis opet traje jedan red.` : `${code(s.name)} je ${code(s.v)}. Brojač se iznese i vrati uvećan, a keš se pozajmi za upis samo dok traje ${code("insert")}.` }); stored = true; }
        if (s.t === "done") f.push({ ...s, hl: [], say: `Odgovor za ${code(s.name)}: ${code(s.v)}. Keš je slobodan, kao i pre pitanja.` });
      }
      f.push({ ...t.end, end: true, hl: ["pub fn value(&self, name: &str) -> Option<i64> {"], answer: total(t.answers, t.computed), say: `${code(total(t.answers, t.computed))}. Oba čitaoca su sve vreme držala isti list. Ali ništa ne sprečava da neko sutra spoji ona dva reda u jednu dugu pozajmicu.` });
      return f;
    },
    draw: (f, input) => frame(f, input, f.t === "look" ? { title: "RefCell", line: "čita: 1", state: "active" } : f.t === "store" ? { title: "RefCell", line: "piše: 1", state: "found" } : { title: "RefCell", line: "slobodan", state: "idle" }),
  };

  // ---------- 4. OnceCell ----------
  const INIT = "*row.value.get_or_init(|| self.compute(&row.formula))";
  const once = {
    id: "jednom", tab: "4. OnceCell po polju", name: "OnceCell po polju", file: "write_once", title: "Mesto koje se puni jednom", height: 340, best: true,
    lead: "Vrednost formule se upiše jednom i više se ne menja. Za to postoji uži tip: <code>OnceCell</code>, prazan dok se prvi put ne zatraži, a posle toga samo za čitanje.",
    pro: "Nema pozajmica koje mogu da se sudare, i upisano se deli kao obična referenca", con: "Kroz <code>&amp;self</code> se vrednost više ne može zameniti ni izbaciti; za novu formulu treba <code>&amp;mut</code>",
    article: [
      ["Ideja", `
        <p>Umesto jedne mape koja raste, svako polje ima svoje mesto za vrednost, odmah uz formulu. <code>get_or_init</code> pita da li je mesto puno. Ako jeste, vrati ono što piše. Ako nije, pozove zatvorenje, upiše rezultat i vrati ga.</p>
        <p>„Pogledaj, izračunaj, upiši“ je sada jedan poziv, pa nema ni dva reda koja neko može pogrešno da spoji.</p>`],
      ["Zašto nema sukoba", `
        <p>Pravilo „niko ne menja dok neko gleda“ ovde važi bez brojanja: jednom upisana vrednost se kroz <code>&amp;</code> više ne menja. Zato <code>get_or_init</code> sme da vrati običnu <code>&amp;T</code>, a ne čuvara. Kod <code>RefCell</code>-a to ne može.</p>
        <p>Ugnežđen poziv puni <b>drugo</b> mesto, svoje. Dok se računa <code>d</code>, mesto za <code>d</code> je prazno, i to nikome ne smeta.</p>`],
      ["Detalji u Rustu", `
        <p><b><code>OnceCell&lt;Option&lt;i64&gt;&gt;</code>.</b> Spoljni sloj kaže da li je računato, a unutrašnji da li formula ima vrednost. Tako se pamti i neuspeh, pa se pokvarena formula ne računa iznova.</p>
        <p><b>Izmena formule.</b> <code>set</code> uzima <code>&amp;mut self</code> i isprazni sva mesta pomoću <code>take()</code>. To je namerno: formula ne sme da se promeni dok je neko čita, i to sada proverava prevodilac.</p>
        <p><b>Panika u računanju</b> ostavi mesto prazno, pa sledeće pitanje pokuša ponovo (test <code>once_stays_empty_after_panic</code>).</p>`],
      ["Zamke", `
        <ul><li><b>Krug.</b> <code>a = b</code> i <code>b = a</code> je beskonačna rekurzija, u svim rešenjima ove stranice. Zato formula sme da pomene samo ranija polja; pravi list bi to proverio pri unosu. Ni mesto ne sme samo sebe da puni: dokumentacija kaže da je to greška i vodi u paniku.</li>
        <li><b>Računanje koje može da ne uspe privremeno.</b> Ako je „nema mreže“ upamćeno kao <code>None</code>, ostaje zauvek. Tada prvo izračunaj, a <code>set</code> zovi samo za uspeh.</li>
        <li><b>Više niti.</b> <code>OnceCell</code> nije <code>Sync</code>. Isti oblik za niti je <code>OnceLock</code>.</li></ul>`],
      ["Složenost", `<p>Svako potrebno polje se računa jednom. Jedno pitanje za poznato polje je traženje u mapi, O(log n), i čitanje mesta. Memorija: po jedno mesto za <b>svako</b> polje, i ono koje niko ne pita.</p>`],
    ],
    frames(input) {
      const t = trace(input), base = { once: true, head: "mesto" }, f = [{ ...start, ...base, hl: ["value: OnceCell<Option<i64>>,"], say: `Svako polje ima svoje prazno mesto. Puni se najviše jednom, a posle toga se samo čita.` }];
      let first = true, nested = false, stored = false;
      for (const s of t.steps) {
        const b = { ...s, ...base };
        if (s.t === "look") {
          f.push({ ...b, hl: [INIT], say: s.hit ? `${s.from ? `${code(s.from)} pominje ${code(s.name)}` : asks(s)}. Mesto je puno, pa se zatvorenje i ne zove: ${code(s.v)}.`
            : s.from ? `${code(s.from)} pominje ${code(s.name)}, čije je mesto prazno.${nested ? "" : " Puni se <b>drugo</b> mesto, pa se dva računanja ne sudaraju."}` : `${asks(s)}. Mesto je prazno, pa ${code("get_or_init")} zove ${code("compute")}.${first ? " Dok se računa, mesto nije zaključano, samo je još prazno." : ""}` });
          if (!s.hit) { first = false; if (s.from) nested = true; }
        }
        if (s.t === "store") { f.push({ ...b, hl: ["self.computed.set(self.computed.get() + 1);", INIT], say: stored ? `${code(s.name)} dobija ${code(s.v)}, zauvek.` : `${code("compute")} vraća ${code(s.v)}, a ${code("get_or_init")} to upiše u mesto za ${code(s.name)}. Ovaj upis je prvi i poslednji.` }); stored = true; }
        if (s.t === "done") f.push({ ...b, hl: [], say: `Odgovor za ${code(s.name)}: ${code(s.v)}.` });
      }
      f.push({ ...t.end, ...base, end: true, hl: ["pub fn value(&self, name: &str) -> Option<i64> {"], answer: total(t.answers, t.computed), say: `${code(total(t.answers, t.computed))}. Isto kao kratka pozajmica, ali bez ijednog reda u kome pozajmica može da potraje predugo.` });
      return f;
    },
    draw: (f, input) => frame(f, input, { title: "OnceCell", line: `puno: ${Object.keys(f.cache).length} od ${input.rows.length}`, state: f.t === "store" ? "found" : f.stack.length ? "active" : "idle" }),
  };

  const compare = {
    verdictTitle: "Izabrano: OnceCell po polju",
    verdict: () => `<p>Dva čitaoca drže isti list, pa <code>&amp;mut self</code> otpada. Između <code>RefCell</code>-a i <code>OnceCell</code>-a odlučuje to što se vrednost formule <b>upiše samo jednom</b>. Uži tip kaže baš to, i time nestaje jedina greška koja na ovom zadatku stvarno obara program.</p>
      <ul><li><b>Ako list ima jednog korisnika,</b> uzmi prvo rešenje. Obično <code>&amp;mut self</code> je najjednostavnije i sve proverava prevodilac.</li>
      <li><b>Gde izabrano gubi:</b> čim vrednost treba zameniti ili izbaciti kroz <code>&amp;self</code>, na primer keš ograničene veličine. Tada je treće rešenje pravo, uz kratke pozajmice.</li>
      <li><b>I gde još:</b> svako polje nosi svoje mesto, i kad ga niko nikad ne pita. U mapi je samo ono što je traženo.</li>
      <li><b>Brzina nije merena.</b> Sva tri ispravna rešenja računaju isti broj formula, a o izboru odlučuje šta može da pukne.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>&amp;mut self</th><th>duga pozajmica</th><th>kratka pozajmica</th><th>OnceCell</th></tr></thead><tbody>
        <tr><td>drugi čitalac čuva list</td><td>ne prevodi se, E0499</td><td>radi</td><td>radi</td><td>radi</td></tr>
        <tr><td>formula pominje drugo polje</td><td>radi, uz kopiju formule</td><td>panika</td><td>radi</td><td>radi</td></tr>
        <tr><td>zadrži samo sto poslednjih vrednosti</td><td><code>remove</code> na mapi</td><td><code>remove</code> na mapi</td><td><code>remove</code> u istoj pozajmici sa upisom</td><td>ne može kroz <code>&amp;self</code></td></tr>
        <tr><td>promena formule</td><td><code>&amp;mut self</code></td><td><code>&amp;mut self</code></td><td><code>&amp;mut self</code></td><td><code>&amp;mut self</code>, mesta se isprazne</td></tr>
        <tr><td>vrednost je dug tekst, vrati referencu</td><td>može, ali drži ceo list</td><td>ne može</td><td>samo kao <code>Ref</code></td><td>obična <code>&amp;str</code></td></tr>
        <tr><td>čitaoci su u različitim nitima</td><td>ne može</td><td><code>Mutex</code>, i tada zastoj umesto panike</td><td><code>Mutex</code> ili <code>RwLock</code></td><td><code>OnceLock</code>, i atomik za brojač</td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <ul><li><b><code>LazyCell</code> i <code>LazyLock</code></b> su <code>OnceCell</code> i <code>OnceLock</code> koji računanje nose sa sobom. Dobri su za globalne vrednosti; ovde ne odgovaraju, jer računanje zavisi od ostatka lista.</li>
        <li><b><code>Rc</code></b> broji vlasnike u <code>Cell</code>-u: <code>clone(&amp;self)</code> menja broj, iako je potpis deljen.</li>
        <li><b><code>Write for &amp;File</code>, <code>Write for &amp;TcpStream</code></b>: upis kroz deljenu referencu, jer stanje čuva operativni sistem.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Izračunaj sve unapred</b> u <code>new</code>. Tada pamćenje nije ni potrebno i list je stvarno nepromenljiv. Odlično kad se koriste sva polja, a računanje je jeftino.</li>
        <li><b>Keš izvan lista,</b> <code>value(&amp;self, cache: &amp;mut Cache, name)</code>. Pošteno i bez posebnih tipova, ali svaki čitalac mora da nosi keš, ili ga svaki ima svoj.</li>
        <li><b><code>UnsafeCell</code>.</b> Od njega su napravljeni svi ovi tipovi. Za program kao ovaj nema razloga da se koristi direktno.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const SHEET = { x: 250, y: 30, w: 260, h: 190 }, CELL = { x: 274, y: 64, w: 212, h: 132 }, GUARD = { x: 580, y: 100, w: 160, h: 60 };
  const roles = {
    label: "Ko šta drži", height: 240,
    frames: () => [
      { on: 0, say: "Oba čitaoca drže <code>&amp;Sheet</code>. Spolja je list nepromenljiv, i prevodilac to i dalje garantuje za obična polja." },
      { on: 1, say: "Jedan poziv traži upis. <code>borrow_mut()</code> prvo pogleda brojač: niko ne čita i niko ne piše, pa sme." },
      { on: 2, say: "Vraća se čuvar <code>RefMut</code>. Samo kroz njega se mapa menja, a brojač pamti da pisac postoji." },
      { on: 3, say: "Čuvar nestaje, i njegov <code>Drop</code> vrati brojač na nulu. Pozajmica je trajala tačno koliko i čuvar." },
    ],
    draw: (f) => [
      ...box("a", { x: 20, y: 40, w: 140, h: 50 }, "izveštaj", { lines: ["&Sheet"], state: f.on ? "active" : "found" }), ...box("b", { x: 20, y: 160, w: 140, h: 50 }, "grafikon", { lines: ["&Sheet"], state: f.on ? "idle" : "found" }),
      mark.cell("s", SHEET.x, SHEET.y, SHEET.w, SHEET.h, "", {}), mark.text("st", 380, 52, "Sheet", { anchor: "middle", size: 14, cls: "strong" }),
      mark.cell("c", CELL.x, CELL.y, CELL.w, CELL.h, "", { state: f.on ? "active" : "idle" }), mark.text("ct", 380, 84, "RefCell", { anchor: "middle", size: 14, cls: "strong" }),
      mark.cell("n", 290, 96, 180, 36, f.on === 2 ? "brojač: piše 1" : "brojač: slobodno", { size: 13, state: f.on === 1 ? "active" : f.on === 2 ? "compare" : f.on === 3 ? "found" : "idle" }),
      mark.cell("m", 290, 146, 180, 36, "BTreeMap", { size: 13, state: f.on === 2 ? "active" : "idle" }),
      mark.link("l1", 162, 65, 247, 65, { arrow: true, state: f.on ? "idle" : "active" }), mark.link("l2", 162, 185, 247, 185, { arrow: true, state: f.on ? "idle" : "active" }),
      ...box("g", GUARD, "RefMut", { lines: [f.on === 2 ? "čuvar je živ" : f.on === 3 ? "nestao" : "još ne postoji"], state: f.on === 2 ? "active" : "ghost" }),
      ...(f.on === 2 ? [mark.link("w", 577, 148, 473, 164, { arrow: true, state: "active" })] : f.on === 3 ? [mark.link("d", 577, 114, 473, 114, { arrow: true, state: "found" })] : []),
    ],
  };
  const LINES = ["pogledaj u keš", "value(part)", "upiši u keš", "kraj funkcije"];
  const spans = {
    label: "Dokle živi čuvar, u dva oblika iste funkcije", height: 250,
    frames: () => [
      { at: 0, say: "Prvi red je isti posao u oba oblika. Levo je čuvar dobio ime i ostaje. Desno je bio bez imena, u jednom redu, i već ga nema." },
      { at: 1, say: "Ugnežđen poziv traži istu pozajmicu. Levo nailazi na nas same: panika. Desno je keš slobodan." },
      { at: 2, say: "Levo se dovde ne stiže. Desno se uzima nova pozajmica, samo za upis." },
      { at: 3, say: "Pravilo koje se pamti: <b>dok je čuvar živ, ne zovi ništa što bi moglo da se vrati u isti objekat</b>. Ni rekurziju, ni tuđe zatvorenje." },
    ],
    draw(f) {
      const m = [label("h0", 20, 24, "red u funkciji"), label("h1", 400, 24, "duga"), label("h2", 580, 24, "kratka")];
      LINES.forEach((t, i) => m.push(mark.cell(`r${i}`, 20, 36 + i * 50, 260, 36, t, { size: 14, state: i === f.at ? "active" : i < f.at ? "seen" : "idle" })));
      m.push(mark.cell("l", 360, 36, 140, f.at ? 86 : 36, f.at ? "panika" : "živ", { size: 14, state: f.at ? "compare" : "active" }), mark.cell("s0", 540, 36, 140, 36, f.at ? "nestao" : "živ", { size: 14, state: f.at ? "seen" : "active" }));
      if (f.at >= 1) m.push(mark.cell("s1", 540, 86, 140, 36, "slobodno", { size: 14, state: "ghost" }));
      if (f.at >= 2) m.push(mark.cell("s2", 540, 136, 140, 36, f.at > 2 ? "nestao" : "živ", { size: 14, state: f.at > 2 ? "seen" : "active" }));
      if (f.at === 3) m.push(mark.cell("s3", 540, 186, 140, 36, "gotovo", { size: 14, state: "found" }));
      return m;
    },
  };
  const OPS = [["let a = cell.borrow();", "čita: 1", "Ref", true], ["let b = cell.borrow();", "čita: 2", "Ref", true], ["cell.try_borrow_mut()", "čita: 2", "Err", false], ["drop(a); drop(b);", "slobodno", "", true], ["let w = cell.borrow_mut();", "piše: 1", "RefMut", true], ["cell.borrow()", "piše: 1", "panika", false]];
  const counter = {
    label: "Brojač u jednom RefCell-u, red po red", height: 310,
    frames: () => [
      { on: 0, say: "Prvi čitalac. Brojač sa slobodno prelazi na jedan." },
      { on: 1, say: "Drugi čitalac sme da se pridruži. Čitalaca sme da bude više." },
      { on: 2, say: "Pisac ne sme dok iko čita. <code>try_borrow_mut</code> to kaže kao <code>Err</code>; <code>borrow_mut</code> bi na istom mestu izazvao paniku." },
      { on: 3, say: "Oba čuvara nestaju, svaki umanji brojač. Tek sada je slobodno." },
      { on: 4, say: "Pisac je sam. Dok <code>w</code> živi, nema ni čitalaca." },
      { on: 5, say: "Čitanje preko pisca: panika <code>RefCell already mutably borrowed</code>. Poruka kaže <b>ko</b> smeta: ako piše „mutably“, traži živ <code>RefMut</code>." },
    ],
    draw(f) {
      const m = [label("h0", 16, 24, "kod"), label("h1", 340, 24, "brojač posle reda"), label("h2", 560, 24, "dobija se")];
      OPS.forEach(([t, n, r, ok], i) => {
        const y = 36 + i * 44, on = i === f.on;
        m.push(mark.cell(`o${i}`, 16, y, 290, 34, t, { size: 13, state: on ? "active" : i < f.on ? "seen" : "idle" }));
        if (i > f.on) return;
        m.push(mark.cell(`n${i}`, 340, y, 170, 34, n, { size: 13, state: on ? "active" : "seen" }));
        if (r) m.push(mark.cell(`r${i}`, 560, y, 140, 34, r, { size: 13, state: !ok ? "compare" : on ? "found" : "seen" }));
      });
      return m;
    },
  };
  const PICK = [["može li &mut self?", "obično polje"], ["upisuje se samo jednom?", "OnceCell"], ["mala vrednost, cela se menja?", "Cell"], ["gleda se i menja na mestu?", "RefCell"], ["deli se među nitima?", "OnceLock, atomik, Mutex"]];
  const pick = {
    label: "Pitanja redom; prvo „da“ je odgovor", height: 290,
    frames: () => [
      { on: 0, say: "Prvo uvek ovo. Ako list ima jednog korisnika ili se može proslediti pri pozivu, posebnog tipa nema." },
      { on: 1, say: "Vrednost koja se izračuna i ostaje: keš formule, učitano podešavanje. <code>OnceCell</code> ne može da se sudari ni sa čim." },
      { on: 2, say: "Brojač, oznaka, izbor. <code>Cell</code> ne daje referencu, pa nema ni panike. Vrednost bez <code>Copy</code> se iznosi sa <code>take</code>." },
      { on: 3, say: "Mapa ili spisak u koji se dodaje. Tek ovde je <code>RefCell</code>, oko najmanjeg dela, sa pozajmicama na jedan red." },
      { on: 4, say: "Niti menjaju odgovor na sva prethodna pitanja: nijedan od tri tipa iznad nije <code>Sync</code>, i svaki ima svog blizanca." },
    ],
    draw(f) {
      const m = [];
      PICK.forEach(([q, a], i) => {
        const y = 16 + i * 54, on = i === f.on;
        m.push(mark.cell(`q${i}`, 16, y, 340, 38, q, { size: 14, state: on ? "active" : i < f.on ? "seen" : "idle" }));
        if (i <= f.on) m.push(mark.cell(`a${i}`, 450, y, 260, 38, a, { size: 14, state: on ? "found" : "seen" }), mark.link(`l${i}`, 358, y + 19, 447, y + 19, { arrow: true, state: on ? "active" : "idle" }));
        if (i < 4) m.push(mark.link(`d${i}`, 186, y + 40, 186, y + 52, { arrow: true, state: i < f.on ? "active" : "idle" }));
      });
      return m;
    },
  };
  const TWINS = [["Cell", "atomik", "niko ne čeka"], ["RefCell", "Mutex, RwLock", "čeka, ne puca"], ["OnceCell", "OnceLock", "čeka prvog"]];
  const twins = {
    label: "Isti oblik u jednoj i u više niti", height: 210,
    frames: () => [
      { on: 0, say: "<code>Cell&lt;u32&gt;</code> postaje <code>AtomicU32</code>. Uvećavanje je <code>fetch_add</code>, jedan potez. Odvojeni <code>load</code> i <code>store</code> bi izgubili tuđe uvećanje između." },
      { on: 1, say: "<code>RefCell</code> postaje <code>Mutex</code>. Umesto panike, druga nit čeka. Ali ako na sopstvenu bravu čeka ista nit, program <b>stoji</b>, što je teže naći od panike." },
      { on: 2, say: "<code>OnceCell</code> postaje <code>OnceLock</code>. Ako dve niti krenu odjednom, jedna računa, a druga je sačeka i dobije isti rezultat." },
    ],
    draw(f) {
      const m = [label("h0", 20, 24, "jedna nit"), label("h1", 270, 24, "više niti"), label("h2", 540, 24, "kad je zauzeto")];
      TWINS.forEach((row, i) => {
        const y = 38 + i * 54, on = i === f.on, st = on ? "active" : i < f.on ? "seen" : "idle";
        m.push(mark.cell(`a${i}`, 20, y, 160, 40, row[0], { size: 14, state: st }));
        if (i <= f.on) m.push(mark.cell(`b${i}`, 270, y, 180, 40, row[1], { size: 14, state: st }), mark.cell(`c${i}`, 540, y, 180, 40, row[2], { size: 14, state: on ? (i === 1 ? "compare" : "found") : "seen" }), mark.link(`l${i}`, 182, y + 20, 267, y + 20, { arrow: true, state: on ? "active" : "idle" }));
      });
      return m;
    },
  };

  LC.start({
    title: "Interior mutability behind a shared reference", group: "Ownership and borrowing", home: "rust_patterns/index.html", strict: true,
    summary: "Upis kroz &self bez sudara: OnceCell za ono što se upiše jednom, Cell za male vrednosti, RefCell samo sa kratkom pozajmicom.",
    input: {
      fields: [{ id: "rows", label: "formule", size: 44 }, { id: "asked", label: "pitanja", size: 14 }],
      presets: [
        { label: "Formula pominje formulu", values: { rows: "a = 5, b = a + 2, c = a + b, d = b + c", asked: "a, d, c" } },
        { label: "Samo brojevi, duga pozajmica prođe", values: { rows: "a = 5, b = 7 + 1", asked: "a, b, a" } },
        { label: "Isto polje dvaput u formuli", values: { rows: "x = 3, y = x + x, z = y + y", asked: "z, z" } },
        { label: "Jedno polje niko ne pita", values: { rows: "cena = 90, pdv = 18, suma = cena + pdv, rok = 30", asked: "suma, cena, suma" } },
        { label: "Lanac od pet", values: { rows: "a = 1, b = a + 1, c = b + 1, d = c + 1, e = d + 1", asked: "e, c" } },
      ],
      parse({ rows, asked }) {
        const names = [], out = rows.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const hit = /^([a-z]{1,4})\s*=\s*(.+)$/.exec(t);
          if (!hit) throw new Error(`„${t}“: piši ime (do 4 mala slova), znak = i zbir, na primer „c = a + 2“.`);
          const parts = hit[2].split("+").map((p) => p.trim());
          if (parts.length > 3) throw new Error(`${hit[1]}: za prikaz, formula ima najviše tri sabirka.`);
          if (names.includes(hit[1])) throw new Error(`Polje ${hit[1]} je navedeno dvaput.`);
          const row = { name: hit[1], parts: parts.map((p) => {
            if (/^\d{1,2}$/.test(p) && Number(p) > 0) return Number(p);
            if (names.includes(p)) return p;
            throw new Error(`${hit[1]}: „${p}“ nije broj od 1 do 99 ni ime ranijeg polja.`);
          }) };
          names.push(hit[1]);
          return row;
        });
        if (!out.length || out.length > 5) throw new Error("Za prikaz: od 1 do 5 polja.");
        const list = asked.split(",").map((t) => t.trim()).filter(Boolean);
        if (!list.length || list.length > 4) throw new Error("Za prikaz: od 1 do 4 pitanja.");
        for (const n of list) if (!names.includes(n)) throw new Error(`Pitanje „${n}“: takvog polja nema.`);
        return { rows: out, asked: list };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), names = ["a", "b", "c", "d", "e"].slice(0, 1 + int(5));
        const rows = names.map((name, i) => ({ name, parts: Array.from({ length: 1 + int(3) }, () => (i && int(3) ? names[int(i)] : 1 + int(99))) }));
        return { rows, asked: Array.from({ length: 1 + int(4) }, () => names[int(names.length)]) };
      },
      // Duga pozajmica zaista puca na prvoj traženoj formuli koja pominje drugo polje, pa se to od nje i traži.
      valid({ rows, asked }, answer, scene) {
        const by = Object.fromEntries(rows.map((r) => [r.name, r.parts])), used = new Set();
        const value = (n) => { used.add(n); return by[n].reduce((s, p) => s + (typeof p === "string" ? value(p) : p), 0); };
        if (scene.id === "duga") {
          const bad = asked.find((n) => by[n].some((p) => typeof p === "string"));
          if (bad) return answer === `panika: value(${by[bad].find((p) => typeof p === "string")}) dok traje value(${bad})`;
        }
        const text = asked.map((n) => `${n} ${value(n)}`).join(", ");
        return answer === `${text}; računanja: ${used.size}`;
      },
    },
    scenes: [task, exclusive, longBorrow, shortBorrow, once],
    compare,
    deep: {
      title: "Interior mutability, dublje",
      figures: { "Struktura": roles, "Rešenje": spans, "Brojač pozajmica": counter, "Kako se bira": pick, "Kad ima više niti": twins },
      article: [
        ["Problem", `
          <p>Pozajmica <code>&amp;T</code> obećava dve stvari odjednom: da ima još onih koji gledaju, i da se zato ništa ne menja. Većini koda to odgovara. Ali ima metoda koje su za pozivaoca čitanje, a iznutra nešto zabeleže. Njima treba prva polovina obećanja, a od druge izuzetak za jedno polje.</p>`],
        ["Rešenje", `
          <p>Polje se stavi u tip koji dozvoljava izmenu kroz <code>&amp;</code>, i sam brine da se pravilo ne prekrši. Svaki to radi drugačije: <code>Cell</code> nikad ne da referencu, <code>OnceCell</code> dozvoli samo prvi upis, <code>RefCell</code> broji pozajmice dok program radi. Ostala polja ostaju obična, i za njih i dalje jemči prevodilac.</p>
          <p>Kod <code>RefCell</code>-a se zato mora misliti na ono što prevodilac inače proverava: dokle pozajmica traje.</p>`],
        ["Analogija", `
          <p>Knjiga u čitaonici je za gledanje, i više ljudi može da je otvori. Na unutrašnjoj korici je kartončić na koji se upisuje ko ju je uzeo. Niko ne kaže da je upisom na kartončić promenjena knjiga. Ali olovka je jedna: dok jedan piše, drugi čeka da je vrati. Ko olovku ponese sa sobom i onda sam pokuša da je uzme, čekaće uzalud.</p>`],
        ["Struktura", `
          <ul><li><b>Spoljni tip</b>, <code>Sheet</code>: metode uzimaju <code>&amp;self</code>.</li>
          <li><b>Omotač</b>, <code>RefCell</code>, <code>Cell</code> ili <code>OnceCell</code>: privatno polje. Ne pojavljuje se ni u jednom javnom potpisu.</li>
          <li><b>Čuvar</b>, <code>Ref</code> ili <code>RefMut</code>: postoji samo kod <code>RefCell</code>-a. Pozajmica traje koliko i on.</li>
          <li><b>Čitaoci</b>: ne znaju da omotač postoji.</li></ul>`],
        ["Prvo pitanje: može li &mut self", `
          <p>Često može. Tri uobičajena razloga za <code>RefCell</code> koji to nisu:</p>
          <ul><li><b>„Metoda čita, pa mora da bude <code>&amp;self</code>.“</b> Ne mora. <code>Iterator::next</code> uzima <code>&amp;mut self</code>, iako samo daje sledeći član.</li>
          <li><b>„Prevodilac se buni zbog dva polja.“</b> To se rešava podelom pozajmice po poljima, vidi <a href="../split_borrows/index.html">Split borrows</a>.</li>
          <li><b>„Dva dela programa čuvaju isti objekat.“</b> Možda ne treba da ga čuvaju, nego da ga dobiju pri pozivu. Ako su u pitanju veze među objektima, pogledaj <a href="../arena_indices/index.html">Arena indices</a>.</li></ul>
          <p>Pravi razlozi su: trait propisuje <code>&amp;self</code>, objekat je u <code>Rc</code> ili <code>Arc</code>, ili više njih zaista istovremeno drži istu stvar.</p>`],
        ["Brojač pozajmica", `
          <p>Pravila su ista kao kod običnih referenci, samo se proveravaju u radu. Test <code>borrow_counter</code> prolazi kroz njih, a <code>panic_messages</code> proverava obe poruke, onako kako ih ispisuje Rust 1.91:</p>
          <ul><li><code>RefCell already borrowed</code>: <code>borrow_mut()</code> je naišao na nekoga ko čita ili piše.</li>
          <li><code>RefCell already mutably borrowed</code>: <code>borrow()</code> je naišao na pisca.</li></ul>
          <p>Panika pokazuje red koji je <i>tražio</i> pozajmicu, a krivac je obično čuvar napravljen ranije. Traži ga uz pozivni lanac naviše: <code>RUST_BACKTRACE=1</code>.</p>
          <p>Ako imaš <code>&amp;mut RefCell&lt;T&gt;</code>, brojač ti ne treba: <code>get_mut()</code> daje običnu <code>&amp;mut T</code>, i ne može da pukne.</p>`],
        ["Kako se bira", `
          <p>Uvek najuži tip koji radi posao. Što tip manje dozvoljava, manje ima šta da pođe po zlu:</p>
          <table><thead><tr><th>tip</th><th>šta dozvoljava kroz <code>&amp;</code></th><th>šta može da pukne</th></tr></thead><tbody>
          <tr><td><code>OnceCell</code></td><td>jedan upis, posle toga <code>&amp;T</code></td><td>samo računanje koje puni sopstveno mesto</td></tr>
          <tr><td><code>Cell</code></td><td>iznesi i unesi celu vrednost</td><td>ništa; ali posle <code>take</code> unutra je privremeno prazno</td></tr>
          <tr><td><code>RefCell</code></td><td><code>&amp;T</code> ili <code>&amp;mut T</code> kroz čuvara</td><td>panika kad se pozajmice preklope</td></tr>
          <tr><td><code>Mutex</code></td><td><code>&amp;mut T</code> kroz čuvara, iz svih niti</td><td>zastoj; i zatrovana brava posle panike</td></tr></tbody></table>`],
        ["Kad ima više niti", `
          <p><code>RefCell</code> podeljen među nitima se ne prevodi: <code>error[E0277]: `+"`RefCell&lt;i32&gt;`"+` cannot be shared between threads safely</code>. Brojač pozajmica je običan broj, pa bi ga dve niti mogle pokvariti. Isto važi za <code>Cell</code> i <code>OnceCell</code>; sva tri slučaja su u <code>lib.rs</code> kao primeri koji ne smeju da se prevedu.</p>
          <p>Zato nema razloga da se „za svaki slučaj“ odmah stavlja <code>Mutex</code>. Ako niti jednom zatreba, prevodilac će pokazati svako mesto.</p>
          <p>Pažnja pri prelasku: duga pozajmica koja je sa <code>RefCell</code>-om pucala, sa <code>Mutex</code>-om staje. Za zaključavanje brave koju nit već drži dokumentacija kaže samo da se poziv neće vratiti: ili zastoj ili panika. Kada je umesto deljenja bolje slanje, vidi <a href="../channels/index.html">Channels</a>.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Keš ili lenjo računanje iza metode koja spolja samo čita.</li>
          <li>Brojač poziva ili merenje, koje ne sme da promeni potpise.</li>
          <li>Lažni objekat u testu: trait propisuje <code>&amp;self</code>, a treba zapamtiti šta je pozvano.</li>
          <li>Objekat u <code>Rc</code>, kome se drugačije ne može prići za izmenu.</li></ul>
          <p>Ne primenjuje se da bi se utišala greška E0502 ili E0499 u kodu koji ima jednog vlasnika. Tada se greška samo premesti iz prevođenja u rad.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Probaj <code>&amp;mut self</code>. Zapiši koje tačno mesto to ne dozvoljava.</li>
          <li>Izdvoj najmanje polje koje se menja. Samo njega omotaj, i neka ostane privatno.</li>
          <li>Pitaj redom: jednom? cela vrednost? na mestu? Uzmi prvi tip koji odgovara.</li>
          <li>Kod <code>RefCell</code>-a piši pozajmicu u jednom redu i iznesi kopiju. Ako mora duže, stavi je u blok i ne zovi ništa tuđe.</li>
          <li>Ne vraćaj <code>Ref</code> iz javne metode, osim ako pozivalac sme da zna za pozajmicu.</li>
          <li>Napiši test koji metodu pozove <i>iz nje same</i>: formula koja pominje formulu, slušalac koji dodaje slušaoca.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> izveštaj i grafikon ostaju na <code>&amp;Sheet</code>, i nijedna funkcija između ne mora da traži <code>&amp;mut</code>.</li>
          <li><b>Za:</b> izuzetak piše u tipu polja. Ko čita strukturu vidi šta se menja iza leđa.</li>
          <li><b>Protiv:</b> potpis <code>value(&amp;self)</code> više ne govori celu istinu. Dva ista poziva mogu da ostave različit trag.</li>
          <li><b>Protiv:</b> <code>RefCell</code> grešku pomera na trenutak kad stignu pravi podaci.</li>
          <li><b>Protiv:</b> ceo <code>Sheet</code> prestaje da bude <code>Sync</code>, zbog jednog brojača.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../../concepts/rc-i-refcell.html"><b>Rc i RefCell</b></a> i <a href="../../concepts/borrow-i-borrow-mut.html"><b>borrow i borrow_mut</b></a>: osnove, i grafovi sa više vlasnika.</li>
          <li><a href="../../concepts/memoizacija.html"><b>Memoizacija</b></a>: kad se pamćenje isplati.</li>
          <li><a href="../raii_guard/index.html"><b>RAII guard</b></a>: <code>RefMut</code> je čuvar, i važe iste zamke sa trajanjem.</li>
          <li><a href="../split_borrows/index.html"><b>Split borrows</b></a> i <a href="../arena_indices/index.html"><b>Arena indices</b></a>: dva načina da <code>RefCell</code> i ne zatreba.</li>
          <li><a href="../../patterns/observer/index.html"><b>Observer</b></a>: slušalac koji se tokom obaveštavanja vrati u isti objekat.</li>
          <li><a href="../../patterns/proxy/index.html"><b>Proxy</b></a>: keš iza istog interfejsa.</li><li><a href="../../memory/cell_types/index.html"><b>Cell and OnceCell</b></a>: kako <code>Cell</code> i <code>OnceCell</code> izgledaju u memoriji.</li><li><a href="../atomic_updates/index.html"><b>Atomic update instead of load and store</b></a>: izmena kroz deljen pogled iz više niti.</li><li><a href="../cheap_clone_handle/index.html"><b>Cheap clone handle</b></a>: klijent koji se menja kroz <code>&amp;self</code>, a deli ga ceo program.</li></ul>`],
        ["Dokumentacija", `
          <p>Modul <a href="https://doc.rust-lang.org/std/cell/index.html" target="_blank" rel="noopener">std::cell</a> (odeljak <a href="https://doc.rust-lang.org/std/cell/index.html#when-to-choose-interior-mutability" target="_blank" rel="noopener">When to choose interior mutability</a>), <a href="https://doc.rust-lang.org/std/cell/struct.OnceCell.html" target="_blank" rel="noopener">OnceCell</a>, <a href="https://doc.rust-lang.org/std/cell/struct.RefCell.html" target="_blank" rel="noopener">RefCell</a>, <a href="https://doc.rust-lang.org/std/sync/struct.OnceLock.html" target="_blank" rel="noopener">OnceLock</a>, <a href="https://doc.rust-lang.org/std/sync/struct.Mutex.html" target="_blank" rel="noopener">Mutex</a> i poglavlje knjige <a href="https://doc.rust-lang.org/book/ch15-05-interior-mutability.html" target="_blank" rel="noopener">RefCell and the Interior Mutability Pattern</a>.</p>`],
      ],
    },
  });
})();
