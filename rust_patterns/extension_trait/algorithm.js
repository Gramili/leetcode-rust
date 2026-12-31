// Extension trait for foreign types: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 15, ...o });
  /** Razmak se crta kao tačka na sredini, da bi se video. */
  const vis = (t) => t.replaceAll(" ", "·");

  // ---------- isto što rade sva tri rešenja ----------
  const squeeze = (t) => t.split(/\s+/).filter(Boolean).join(" ");
  const shorten = (t, limit) => (t.length <= limit ? t : `${t.slice(0, limit - 1).trimEnd()}…`);
  const quote = (t) => `„${t}“`;
  const steps = ({ text, limit }) => {
    const a = squeeze(text), b = shorten(a, limit);
    return { a, b, c: quote(b), cut: a.length > limit };
  };
  const saySqueeze = (s, text) => (s.a === text ? "Razmaci su već uredni, pa je rezultat isti kao ulaz." : `Uzastopni razmaci postaju jedan, a oni sa krajeva nestaju: ${code(text.length)} znakova svodi se na ${code(s.a.length)}.`);
  const sayShorten = (s, limit) => (s.cut ? `Ima ${code(s.a.length)} znakova, a staje ${code(limit)}. Višak se odseca, a poslednji znak postaje ${code("…")}.` : `Ima ${code(s.a.length)} znakova, a staje ${code(limit)}. Ništa se ne seče.`);

  // ---------- 0. zadatak ----------
  const ROWS = (i) => 36 + i * 78;
  const chars = (key, i, title, text, from) => [
    label(`${key}h`, 24, ROWS(i) - 10, title),
    ...[...text].map((c, k) => mark.cell(`${key}${k}`, 24 + k * 29, ROWS(i), 28, 32, c === " " ? "·" : c, { size: 15, state: from ?? (c === " " ? "compare" : c === "…" ? "found" : "idle") })),
  ];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Tri koraka nad tuđim tipom, u tačnom redosledu", height: 330,
    lead: "Natpis za etiketu nastaje iz teksta u tri koraka. Tekst je tip iz standardne biblioteke, a koraci su naši. Pitanje je kako da se napišu tako da se redosled vidi.",
    article: [
      ["Šta se tačno traži", `
        <p>Naziv proizvoda stiže onako kako ga je neko otkucao, sa suvišnim razmacima, a na etiketu staje ograničen broj znakova. Zato tri koraka: <code>squeeze</code> skupi razmake, <code>shorten</code> skrati na zadati broj znakova, <code>quote</code> stavi navodnike.</p>
        <p>Navodnici se ne računaju u ograničenje. Ako je nešto odsečeno, poslednji znak je <code>…</code>, i on se računa.</p>`],
      ["Zašto redosled nije svejedno", `
        <p>Sva tri koraka primaju tekst i vraćaju tekst, pa se mogu poređati na šest načina i <b>svaki se prevodi</b>. Prevodilac ne može da zna koji je pravi. Ako se prvo skraćuje, suvišni razmaci potroše mesta koja su bila namenjena slovima.</p>
        <p>Zato nije svejedno ni kako kod izgleda: redosled je ono što čitalac mora da proveri očima.</p>`],
      ["Šta je ovde teško u Rustu", `
        <p>U nekim jezicima bi se prosto dodala metoda tekstu. Ovde <code>impl String { … }</code> odbija prevodilac, greškom E0116: metode tipu dodaje samo paket u kome je tip napravljen. Svako rešenje na ovoj stranici je jedan način da se sa tim izađe na kraj.</p>`],
    ],
    frames(input) {
      const s = steps(input), { text, limit } = input, early = shorten(text, limit), wrong = squeeze(early);
      return [
        { n: 1, say: `Ulaz ima ${code(text.length)} znakova; tačka na sredini je razmak. Na etiketu staje ${code(limit)}.` },
        { n: 2, say: `Prvi korak je ${code("squeeze")}. ${saySqueeze(s, text)}` },
        { n: 3, say: `Drugi korak je ${code("shorten")}. ${sayShorten(s, limit)}` },
        { n: 4, say: `Treći korak, ${code("quote")}, dodaje navodnike. Natpis je gotov: ${code(s.c)}.` },
        { swap: 1, say: `A sada isti koraci drugim redom: prvo skraćivanje neuređenog teksta. ${early === text ? "Ovaj tekst staje i takav, pa se ništa ne odseca." : "I razmaci zauzimaju mesta, pa do kraja stigne manje slova."}` },
        { swap: 2, say: `Tek onda se skupljaju razmaci. Ostaje ${code(wrong)}, dakle ${code(wrong.length)} od dozvoljenih ${code(limit)} znakova.` },
        { both: true, answer: s.c, say: wrong === s.b ? `Za ovaj ulaz oba reda daju isto, pa se zamena ne bi ni primetila. Probaj prvi primer. Ispravan natpis je ${code(s.c)}.` : `Dva različita natpisa, a oba programa se prevode bez upozorenja: svaki korak prima i vraća tekst. Ispravan je ${code(s.c)}. Redosled mora da se <b>vidi u kodu</b>.` },
      ];
    },
    draw(f, input) {
      const s = steps(input), { text, limit } = input, early = shorten(text, limit), wrong = squeeze(early);
      if (f.both) {
        const m = [label("h1", 24, 30, "prvo razmaci, pa skraćivanje"), label("h2", 24, 180, "prvo skraćivanje, pa razmaci")];
        [[44, ["squeeze", "shorten", "quote"], s.c, "found"], [194, ["shorten", "squeeze", "quote"], quote(wrong), wrong === s.b ? "found" : "compare"]].forEach(([y, names, out, state], r) => {
          names.forEach((t, i) => {
            m.push(mark.cell(`s${r}${i}`, 24 + i * 134, y, 108, 38, t, { size: 14 }));
            m.push(mark.link(`a${r}${i}`, 134 + i * 134, y + 19, 155 + i * 134, y + 19, { arrow: true }));
          });
          m.push(mark.cell(`o${r}`, 428, y, 300, 38, vis(out), { size: 14, state }));
        });
        m.push(label("e", 24, 290, "oba se prevode, oba vraćaju String"));
        return m;
      }
      const rows = f.swap
        ? [["a", "ulaz", text], ["y", `shorten, najviše ${limit}`, early], ["z", "squeeze", wrong]].slice(0, f.swap + 1)
        : [["a", "ulaz", text], ["b", "squeeze", s.a], ["c", `shorten, najviše ${limit}`, s.b], ["d", "quote", s.c]].slice(0, f.n);
      return rows.flatMap(([key, title, t], i) => chars(key, i, title, t, key === "d" ? "found" : undefined));
    },
  };

  // ---------- 1. slobodne funkcije ----------
  const F = (i) => ({ x: 20 + i * 250, y: 62, w: 220, h: 46 }), R = (i) => ({ x: 20 + i * 250, y: 178, w: 220, h: 40 });
  const free = {
    id: "funkcije", tab: "1. Slobodne funkcije", name: "Slobodne funkcije", file: "free", title: "Čita se sleva, a izvršava zdesna", height: 320,
    lead: "Funkcija koja prima <code>&amp;str</code> i vraća <code>String</code> ne traži ničiju dozvolu. Dok je korak jedan, ovo je najbolje rešenje.",
    pro: "Nema novog tipa ni trait-a; vidi se odakle svaka funkcija dolazi", con: "U nizu koraka prvi izvršeni stoji poslednji, a argumenti se udaljavaju od svoje funkcije",
    article: [
      ["Zašto se ovako počinje", `
        <p>Pravilo o tuđim tipovima važi za metode, ne za funkcije. <code>squeeze(text)</code> radi isto što bi radila metoda, uz potpis koji odmah kaže šta ulazi i šta izlazi. Cela standardna biblioteka ima takvih mesta, na primer <code>std::mem::swap</code>.</p>`],
      ["Gde počinje da smeta", `
        <p>Kod ugnežđenih poziva unutrašnji mora da se završi pre spoljnog. Red <code>quote(&amp;shorten(&amp;squeeze(text), limit))</code> zato počinje <i>poslednjim</i> korakom. Da se proveri redosled, treba naći sredinu, pa čitati ka levo.</p>
        <p>Drugi trošak je razmak između funkcije i njenog argumenta: <code>limit</code> pripada funkciji <code>shorten</code>, a stoji iza poziva <code>squeeze</code>. Sa još jednim korakom koji ima argument, uparuju se zagrade.</p>`],
      ["Popravka bez novog pojma", `
        <p>Privremene promenljive vrate redosled čitanja:</p>
        <pre><code>let text = squeeze(text);
let text = shorten(&amp;text, limit);
quote(&amp;text)</code></pre>
        <p>Za tri koraka na jednom mestu ovo je sasvim dobro, i često bolje od svega što sledi. Ne pomaže unutar izraza, na primer u <code>map(|t| …)</code> ili usred tuđeg lanca metoda.</p>`],
      ["Detalji u Rustu", `
        <p><code>text.chars().count()</code> broji znakove, a <code>text.len()</code> bajtove. Za „ž“ je to 1 naspram 2. Isecanje po bajtovima, <code>&amp;text[..limit]</code>, uz naša slova može i da obori program, kad granica padne usred znaka.</p>`],
    ],
    frames(input) {
      const s = steps(input), CALL = "quote(&shorten(&squeeze(text), limit))";
      return [
        { n: 0, hl: [CALL], say: `Red se čita sleva: prvo ${code("quote")}, pa ${code("shorten")}, pa ${code("squeeze")}. Nijedna od prve dve još ne može da počne, jer čeka svoj argument.` },
        { n: 1, hl: ['words.join(" ")'], say: `Prva se izvrši ona koja je napisana poslednja. ${saySqueeze(s, input.text)}` },
        { n: 2, hl: [s.cut ? "cut.trim_end()" : "return text.to_string();"], say: `Rezultat ide ulevo, u ${code("shorten")}. ${sayShorten(s, input.limit)}` },
        { n: 3, hl: ['format!("„{text}“")'], say: `Na kraju stiže na red ${code("quote")}, prva reč u redu.` },
        { n: 4, hl: [CALL], answer: s.c, say: `Natpis je ${code(s.c)}, i tačan je. Cena je u čitanju: uporedi brojeve iznad i ispod funkcija. Ko ubacuje četvrti korak, mora da pogodi pravu zagradu.` },
      ];
    },
    draw(f, input) {
      const s = steps(input), m = [label("h1", 20, 24, "red čitanja"), label("h2", 20, 282, "red izvršavanja")];
      const values = [s.c, s.b, s.a], names = ["quote( … )", `&shorten( …, ${input.limit})`, "&squeeze(text)"];
      names.forEach((t, i) => {
        const done = f.n >= 3 - i, now = f.n === 3 - i;
        m.push(...box(`f${i}`, F(i), t, { state: now ? "active" : done ? "seen" : "idle" }), strong(`r${i}`, F(i).x + 110, 48, `${i + 1}.`, { anchor: "middle" }));
        if (!done) return;
        m.push(mark.cell(`v${i}`, R(i).x, R(i).y, 220, 40, vis(values[i]), { size: 13, state: i === 0 ? "found" : now ? "active" : "seen" }), ...wire(`d${i}`, F(i), R(i), { state: now ? "active" : "idle" }),
          strong(`e${i}`, R(i).x + 110, 250, `${3 - i}.`, { anchor: "middle", state: f.n === 4 ? "compare" : undefined }));
        if (i && f.n >= 4 - i) m.push(mark.link(`u${i}`, R(i).x - 3, R(i).y, F(i - 1).x + 180, 111, { arrow: true, state: f.n === 4 - i ? "active" : "idle" }));
      });
      m.push(mark.cell("in", 520, 272, 220, 36, vis(input.text), { size: 13, state: f.n === 0 ? "active" : "idle" }), label("inh", 508, 295, "text", { anchor: "end" }));
      return m;
    },
  };

  // ---------- 2. omot ----------
  const IN = { x: 20, y: 34, w: 220, h: 58 }, OUT = { x: 520, y: 34, w: 220, h: 58 }, B = (i) => ({ x: 34 + i * 241, y: 186, w: 210, h: 58 });
  const newtype = {
    id: "omot", tab: "2. Sopstveni omot", name: "Sopstveni omot", file: "newtype", title: "Tekst uđe u naš tip, pa iz njega izađe", height: 340,
    lead: "Tip <code>Label</code> je naš, pa na njemu metode smeju da se pišu. Lanac se čita sleva nadesno, ali tekst mora da se zapakuje na ulazu i raspakuje na izlazu.",
    pro: "Redosled čitanja je redosled izvršavanja; omot ne može da se pomeša sa običnim tekstom", con: "Na granicama stalno <code>new</code> i <code>into_string</code>, a metode teksta se kroz omot ne vide",
    article: [
      ["Ideja", `
        <p>Pravilo kaže da metode tipu dodaje onaj ko ga je napravio. Pa napravi svoj: <code>struct Label(String)</code>. U memoriji je to i dalje samo <code>String</code>, a za prevodilac je drugi tip, na kome <code>impl Label { … }</code> radi bez ograničenja.</p>`],
      ["Šta se dobije osim metoda", `
        <p>Funkcija koja traži <code>Label</code> ne može da dobije neobrađen tekst. Ako se polje sakrije i jedini put do tipa uredi podatke, sam tip postane dokaz. To je tema stranice <a href="../newtype/index.html">Newtype instead of primitive</a>, i zbog toga se omot obično pravi.</p>`],
      ["Šta se izgubi", `
        <p>Omot nije tekst. <code>Label::new("vuna").to_uppercase()</code> je greška E0599, jer <code>Label</code> tu metodu nema. Svaka koja zatreba mora da se prosledi ručno, ili se tekst izvadi, promeni i ponovo zapakuje.</p>
        <p>Često se predloži <code>impl Deref&lt;Target = str&gt; for Label</code>. Tada se metode teksta vide, ali vraćaju <code>String</code>, a ne <code>Label</code>, pa lanac na tom mestu ispadne iz omota.</p>`],
      ["Detalji u Rustu", `
        <p>Metode uzimaju <code>self</code>, a ne <code>&amp;self</code>: svaki korak potroši prethodnu vrednost. Zato <code>shorten</code>, kad nema šta da seče, vrati <code>self</code> bez nove kopije teksta. Slobodna funkcija sa <code>&amp;str</code> to ne može, jer tekst nije njen.</p>`],
    ],
    frames(input) {
      const s = steps(input);
      return [
        { n: 0, hl: ["pub struct Label(String);"], say: `Gore je svet običnog teksta, a dole naš tip. Metode postoje samo dole.` },
        { n: 1, hl: ["Label(text.to_string())"], say: `Ulaz se prvo zapakuje. Ovaj korak ne radi ništa sa samim tekstom, postoji samo zbog tipa.` },
        { n: 2, hl: ['Label(words.join(" "))'], say: `${code(".squeeze()")}: ${saySqueeze(s, input.text)} Rezultat je opet ${code("Label")}, pa lanac može dalje.` },
        { n: 3, hl: [s.cut ? "cut.trim_end()" : "return self;"], say: `${code(".shorten(limit)")}: ${sayShorten(s, input.limit)}` },
        { n: 4, hl: ['Label(format!("„{}“", self.0))'], say: `${code(".quote()")} dodaje navodnike. Koraci su se izvršili baš onim redom kojim su napisani.` },
        { n: 5, hl: [".into_string()"], say: `Ostatak programa ne zna za ${code("Label")}, pa se tekst vadi iz omota.` },
        { n: 6, hl: ["pub fn into_string(self) -> String {"], answer: s.c, say: `Natpis je ${code(s.c)}. Od pet poziva u lancu dva služe samo pakovanju, a ${code("to_uppercase")} i ostale metode teksta u omotu ne postoje.` },
      ];
    },
    draw(f, input) {
      const s = steps(input), on = (i) => (f.n === i ? "active" : f.n > i ? "seen" : "idle"), values = [s.a, s.b, s.c];
      const m = [
        ...box("in", IN, "&str", { lines: [vis(input.text)], state: f.n === 0 ? "active" : "seen" }), ...box("out", OUT, "String", { lines: [f.n >= 5 ? vis(s.c) : "čeka"], state: f.n >= 5 ? "found" : "idle" }),
        mark.cell("frame", 20, 156, 720, 102, "", { state: f.n > 0 && f.n < 5 ? "active" : "idle" }), label("fh", 380, 176, "Label", { anchor: "middle" }),
        ...wire("n", IN, B(0), { label: "Label::new", state: f.n === 1 ? "active" : "idle" }), ...wire("x", B(2), OUT, { label: "into_string", state: f.n === 5 ? "active" : "idle" }),
      ];
      ["squeeze", "shorten", "quote"].forEach((t, i) => {
        m.push(...box(`b${i}`, B(i), t, { lines: [f.n >= i + 2 ? vis(values[i]) : "…"], state: on(i + 2) }));
        if (i) m.push(...wire(`w${i}`, B(i - 1), B(i), { state: on(i + 2) === "active" ? "active" : "idle" }));
      });
      if (f.n === 6) m.push(...box("no", { x: 200, y: 280, w: 360, h: 46 }, "label.to_uppercase()", { lines: ["E0599: Label nema tu metodu"], state: "compare" }));
      return m;
    },
  };

  // ---------- 3. trait ----------
  const P = (i) => ({ x: 1 + i * 196, y: 34, w: 170, h: 58 }), OWN = { x: 20, y: 150, w: 310, h: 60 }, EXT = { x: 430, y: 150, w: 310, h: 60 };
  const DECL = ["fn squeeze(&self) -> String;", "fn shorten(&self, limit: usize) -> String;", "fn quote(&self) -> String;"];
  const extension = {
    id: "trait", tab: "3. Extension trait", name: "Extension trait", file: "extension", title: "Trait je naš, pa sme da se doda tuđem tipu", height: 320, best: true,
    lead: "Metodu tuđem tipu ne možeš da dodaš, ali trait možeš. Napraviš trait sa svojim metodama i implementiraš ga za <code>str</code>. Gde god je trait uvezen, tekst ima nove metode.",
    pro: "Lanac se čita redom kojim se izvršava, bez pakovanja, i meša se sa metodama teksta", con: "Metoda postoji samo uz <code>use</code>, i na mestu poziva se ne vidi odakle je došla",
    article: [
      ["Ideja", `
        <p>Pravilo siročeta traži da bar jedno bude tvoje: trait ili tip. Kod <code>impl LabelExt for str</code> tip je iz standardne biblioteke, a trait iz ovog paketa, i to je dovoljno.</p>
        <p>Trait ovde ne opisuje zajedničku osobinu više tipova, što mu je uobičajen posao. Služi kao <b>nosač metoda</b>: skoro uvek ima jednu implementaciju. Zato se i zove drugačije, sa nastavkom <code>Ext</code>, kao <code>PermissionsExt</code> u standardnoj biblioteci.</p>`],
      ["Kako prevodilac nađe metodu", `
        <p>Za <code>text.squeeze()</code> prvo se gledaju metode samog tipa, one iz <code>impl str</code>. Ako tamo nema ničega sa tim imenom, gledaju se trait-ovi koji su <b>u opsegu</b>. Nađena metoda se pozove kao <code>LabelExt::squeeze(text)</code>; tačka je samo kraći zapis.</p>
        <p>Sve se rešava pri prevođenju. Nema dodavanja metode tipu dok program radi, pa ni mogućnosti da jedan modul drugom promeni ponašanje teksta.</p>`],
      ["Zašto radi i za String", `
        <p>Drugi poziv u lancu dobija <code>String</code>, za koji trait nije implementiran. Prevodilac, kad ne nađe metodu, proba ono na šta se tip dereferencira: <code>String</code> na <code>str</code>. Zato se implementira za <code>str</code>, a ne za <code>String</code>; test <code>one_impl_reaches_every_string</code> to potvrđuje i za <code>Box&lt;str&gt;</code> i <code>Rc&lt;str&gt;</code>.</p>`],
      ["Zamke", `
        <ul><li><b>Zaboravljen <code>use</code>.</b> Greška E0599 kaže da metode nema, iako je implementacija u programu. Prevodilac obično odmah predloži koji trait treba uvesti.</li>
        <li><b>Isto ime kao sopstvena metoda tipa.</b> Pobedi sopstvena, bez upozorenja. Ako biblioteka kasnije doda metodu tvog imena, poziv može da počne da radi nešto drugo.</li>
        <li><b>Dva trait-a sa istom metodom.</b> Greška E0034; rešava se punim imenom, <code>LabelExt::quote(text)</code>.</li>
        <li><b>Tuđa implementacija.</b> Ako je trait javan, neko može da ga implementira za svoj tip, pa nova obavezna metoda njemu pravi grešku. Leči se pečatom, vidi <a href="../sealed_trait/index.html">Sealed trait</a>.</li></ul>`],
    ],
    frames(input) {
      const s = steps(input);
      return [
        { n: 0, hl: ["pub trait LabelExt {", "impl LabelExt for str {"], say: `Trait nabraja tri metode, a ${code("impl")} ih daje tipu ${code("str")}. Gore je lanac kakav piše u kodu.` },
        { n: 1, look: 1, hl: ["text.squeeze().shorten(limit).quote()"], say: `${code("text.squeeze()")}: prvo se gleda da li ${code("str")} sam ima takvu metodu. Nema je.` },
        { n: 1, look: 2, hl: [DECL[0]], say: `Zatim se gledaju trait-ovi u opsegu. ${code("LabelExt")} je ima, i implementiran je za ${code("str")}. Da nije uvezen, potraga bi se ovde završila greškom E0599.` },
        { n: 1, look: 3, hl: ['words.join(" ")'], say: `Poziv postaje običan poziv funkcije. ${saySqueeze(s, input.text)}` },
        { n: 2, look: 3, hl: [DECL[1], s.cut ? "cut.trim_end()" : "return self.to_string();"], say: `Sada je levo od tačke ${code("String")}. Ni on ni ${code("str")} nemaju ${code("shorten")}, pa opet odlučuje trait. ${sayShorten(s, input.limit)}` },
        { n: 3, look: 3, hl: [DECL[2], 'format!("„{self}“")'], say: `Isto i za ${code("quote")}: dodaju se navodnici. Rezultat je običan ${code("String")}, ništa se ne raspakuje.` },
        { n: 4, hl: ["text.squeeze().shorten(limit).quote()"], answer: s.c, say: `Natpis je ${code(s.c)}. Redosled u kodu je redosled izvršavanja, a između naših koraka može da stoji i svaka metoda teksta, na primer ${code(".to_uppercase()")}.` },
      ];
    },
    draw(f, input) {
      const s = steps(input), values = [input.text, s.a, s.b, s.c], calls = ["squeeze", "shorten", "quote"];
      const m = ["text", ".squeeze()", `.shorten(${input.limit})`, ".quote()"].flatMap((t, i) => {
        const done = i === 0 || f.n > i || (f.n === i && f.look === 3), now = f.n === i && f.n > 0;
        return [...box(`p${i}`, P(i), t, { lines: [done ? vis(values[i]) : "…"], state: f.n === 4 && i === 3 ? "found" : now ? "active" : done ? "seen" : "idle" }), ...(i ? wire(`w${i}`, P(i - 1), P(i), { state: now ? "active" : "idle" }) : [])];
      });
      const name = calls[f.n - 1], live = name != null, at = f.look ?? 0, full = live && at === 3;
      m.push(label("h", 20, 136, live ? `gde je ${name}?` : "gde se metoda traži"));
      m.push(...box("own", OWN, "1. sopstvene metode", { lines: [live ? (f.n === 1 ? `str: nema ${name}` : `String, pa str: nema ${name}`) : "impl str u biblioteci"], state: live ? (at === 1 ? "active" : "seen") : "idle" }));
      m.push(...box("ext", EXT, "2. trait-ovi uvezeni sa use", { lines: [live && at > 1 ? `LabelExt: ima ${name}` : "LabelExt for str"], state: live && at > 1 ? (full ? "found" : "active") : "idle" }));
      m.push(...wire("lk", OWN, EXT, { label: "nema", state: live && at > 1 ? "active" : "idle" }));
      m.push(mark.cell("ufcs", 180, 258, 400, 40, full ? `LabelExt::${name}(${f.n === 1 ? "text" : "…"}${f.n === 2 ? `, ${input.limit}` : ""})` : "poziv punim imenom", { size: 14, state: full ? "active" : "ghost" }));
      m.push(mark.link("to", 585, 213, 480, 255, { arrow: true, state: full ? "active" : "idle" }));
      return m;
    },
  };

  const compare = {
    verdictTitle: "Izabrano: extension trait",
    verdict: () => `<p>Sva tri rešenja daju isti natpis za svaki ulaz; test <code>all_agree</code> to proverava na svim tekstovima od šest znakova nad tri slova. Odlučuje čitanje: u lancu od tri koraka trait jedini ima i prirodan redosled i običan tekst na oba kraja.</p>
      <ul><li><b>Gde izabrano gubi:</b> kod jednog koraka. Trait traži potpis u <code>trait</code>, telo u <code>impl</code> i <code>use</code> u svakom modulu, a slobodna funkcija samo sebe. Za jedan ili dva poziva uzmi funkciju.</li>
      <li><b>I gde još:</b> kad obrađen tekst ne sme da se pomeša sa neobrađenim. Ovde svaki korak vraća <code>String</code>, pa tip ne pamti šta je urađeno. Tada je omot pravi izbor, i pakovanje nije trošak nego svrha.</li>
      <li><b>Omot je obavezan</b> kad treba <i>tuđ</i> trait na <i>tuđem</i> tipu, na primer <code>Display</code> za <code>Vec&lt;u8&gt;</code>. Extension trait tu ne pomaže.</li>
      <li><b>Brzina nije merena.</b> Koraci rade isti posao; omot uštedi po jednu kopiju kad nema šta da se skrati.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>funkcije</th><th>omot</th><th>extension trait</th></tr></thead><tbody>
        <tr><td>nov korak između druga dva</td><td>funkcija, i nova zagrada oko sredine</td><td>metoda, i reč u lancu</td><td>potpis, telo, i reč u lancu</td></tr>
        <tr><td>usred lanca velika slova</td><td>još jedno gnežđenje</td><td>proslediti <code>to_uppercase</code></td><td>odmah radi</td></tr>
        <tr><td>isti koraci u drugom modulu</td><td><code>use</code> za svaku funkciju</td><td>jedan <code>use</code></td><td>jedan <code>use</code></td></tr>
        <tr><td>štampač prima samo obrađen natpis</td><td>ne može da se traži</td><td><code>fn print(label: Label)</code></td><td>ne može da se traži</td></tr>
        <tr><td>koraci i za <code>Cow&lt;str&gt;</code></td><td>pozvati sa <code>&amp;text</code></td><td>nov konstruktor</td><td>odmah radi, kroz <code>Deref</code></td></tr>
        <tr><td><code>Display</code> za tuđ tip</td><td>ne može</td><td>može</td><td>ne može, E0117</td></tr></tbody></table>`],
      ["Iz standardne biblioteke i poznatih paketa", `
        <ul><li><b><code>PermissionsExt</code></b> daje tipu <code>std::fs::Permissions</code> metode <code>mode</code> i <code>from_mode</code>, samo na Unix-u. Pošto je trait u modulu <code>std::os::unix</code>, već <code>use</code> kaže da program više nije prenosiv. Test <code>std_uses_the_same_shape</code> ga koristi.</li>
        <li><b><code>OsStrExt</code></b> isto radi za <code>OsStr</code>: pristup bajtovima, gde sistem to dozvoljava.</li>
        <li><b><code>Itertools</code></b> iz paketa <code>itertools</code> dodaje desetine metoda svakom iteratoru jednom opštom implementacijom. Paket ovde nije korišćen; isti oblik je napisan u testu <code>blanket_over_iterator</code>.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Privremene promenljive.</b> Slobodne funkcije u tri reda. Nije drugi pristup, nego uredniji zapis prvog, i često je dovoljan.</li>
        <li><b>Omot sa <code>Deref</code>.</b> Vraća metode teksta, ali one iz omota vode napolje.</li>
        <li><b><code>impl&lt;T: AsRef&lt;str&gt;&gt; LabelExt for T</code>.</b> Opšti oblik. Ovde ne donosi ništa, jer <code>Deref</code> već stiže do svih vrsta teksta, a zatvara vrata posebnim implementacijama (E0119).</li>
        <li><b>Makro.</b> Može da sakrije gnežđenje, ali je nov jezik za tri koraka.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const TR = { x: 20, y: 30, w: 210, h: 66 }, IM = { x: 275, y: 30, w: 210, h: 66 }, TY = { x: 530, y: 30, w: 210, h: 66 }, US = { x: 275, y: 170, w: 210, h: 66 };
  const roles = {
    label: "Četiri dela, i čiji je koji", height: 256,
    frames: () => [
      { on: 0, say: "<code>LabelExt</code> je naš trait: spisak metoda koje tekstu fale. Ime se po običaju završava sa <code>Ext</code>." },
      { on: 1, say: "<code>str</code> je iz standardne biblioteke. Njega ne menjamo, i on za nas ne zna." },
      { on: 2, say: "<code>impl LabelExt for str</code> ih spaja. Dozvoljen je zato što je bar jedna strana, ovde trait, iz našeg paketa." },
      { on: 3, say: "Modul koji hoće metode uveze trait. U modulu bez tog <code>use</code> tekst izgleda kao i uvek." },
    ],
    draw: (f) => [
      ...box("t", TR, "LabelExt", { lines: ["trait, naš"], state: f.on === 0 ? "active" : "seen" }),
      ...box("y", TY, "str", { lines: ["tip, tuđ"], state: f.on === 1 ? "active" : f.on > 1 ? "seen" : "idle" }),
      ...box("i", IM, "impl … for …", { lines: ["tela metoda, naša"], state: f.on === 2 ? "active" : f.on > 2 ? "seen" : "ghost" }),
      ...box("u", US, "use …::LabelExt;", { lines: ["text.squeeze()"], state: f.on === 3 ? "found" : "ghost" }),
      ...wire("a", IM, TR, { state: f.on === 2 ? "active" : "idle" }), ...wire("b", IM, TY, { state: f.on === 2 ? "active" : "idle" }),
      mark.link("c", 330, 167, 130, 99, { arrow: true, state: f.on === 3 ? "active" : "ghost" }),
    ],
  };
  /** Tabela koja se otkriva red po red: opis, pa tri kolone. `good` bira boju poslednje. */
  const table = (f, heads, rows, w0 = 300) => {
    const xs = [16, 16 + w0 + 20, 16 + w0 + 170], ws = [w0, 130, 744 - (16 + w0 + 170)], m = heads.map((h, i) => label(`h${i}`, xs[i], 24, h));
    rows.forEach((r, i) => r.slice(0, 3).forEach((t, k) => {
      if (k && i > f.on) return;
      const now = i === f.on;
      m.push(mark.cell(`c${i}_${k}`, xs[k], 36 + i * 46, ws[k], 34, t, { size: 13, state: !now ? (i < f.on ? "seen" : "idle") : k < 2 ? "active" : r[3] ? "found" : "compare" }));
    }));
    return m;
  };
  const ORPHAN = [["impl LabelExt for str", "trait", "prolazi", true], ["impl Display for Label", "tip", "prolazi", true], ["impl From<Label> for String", "parametar", "prolazi", true], ["impl Display for Vec<u8>", "ništa", "E0117", false], ["impl str { fn quote… }", "bez trait-a", "E0390, samo biblioteka", false]];
  const orphan = {
    label: "Šta je u implementaciji naše", height: 276,
    frames: () => [
      { on: 0, say: "Naš trait na tuđem tipu. Na ovome počiva cela stranica." },
      { on: 1, say: "Obrnuto: tuđ trait na našem tipu. Ovako se piše većina implementacija u svakom programu." },
      { on: 2, say: "I <code>From</code> i <code>String</code> su tuđi, ali je <code>Label</code> parametar trait-a. I to je dovoljna veza sa našim paketom." },
      { on: 3, say: "Ništa nije naše. Prevodilac odbija, jer bi isto mogao da napiše i neki drugi paket. Lek je omot: <code>struct Bytes(Vec&lt;u8&gt;)</code>." },
      { on: 4, say: "Metoda bez trait-a. Za <code>str</code> je greška E0390, a za <code>String</code> E0116. Nijedan omot ni <code>use</code> tu ne pomažu: tip mora da bude iz istog paketa." },
    ],
    draw: (f) => table(f, ["implementacija", "šta je naše", "ishod"], ORPHAN),
  };
  const A = { x: 20, y: 34, w: 220, h: 66 }, C = { x: 520, y: 34, w: 220, h: 66 }, ME = { x: 260, y: 170, w: 240, h: 66 };
  const why = {
    label: "Da pravila nema: dva paketa, isti tip", height: 256,
    frames: () => [
      { on: 0, say: "Zamislimo da je dozvoljeno. Paket <code>heksa</code> napiše <code>Display</code> za <code>Vec&lt;u8&gt;</code>, i bajtove ispisuje heksadekadno." },
      { on: 1, say: "Paket <code>lista</code> napiše svoj, sa zarezima. Autori se ne poznaju, i oba paketa se sama za sebe prevode i rade." },
      { on: 2, say: "Tvoj program doda oba. Za <code>println!(\"{v}\")</code> sada postoje dva tela, i nijedno nije greška nijednog autora." },
      { on: 3, say: "Pravilo siročeta prijavi grešku ranije, kod onoga ko <i>može</i> da je ispravi. Zato dodavanje paketa nikad ne može da sruši tvoj program na ovaj način." },
    ],
    draw: (f) => [
      ...box("a", A, "paket heksa", { lines: ["Display for Vec<u8>", f.on === 3 ? "E0117" : '"0a 1f"'], state: f.on === 3 ? "compare" : f.on === 0 ? "active" : "seen" }),
      ...(f.on > 0 ? box("c", C, "paket lista", { lines: ["Display for Vec<u8>", f.on === 3 ? "E0117" : '"10, 31"'], state: f.on === 3 ? "compare" : f.on === 1 ? "active" : "seen" }) : []),
      ...(f.on > 1 ? [...box("m", ME, "tvoj program", { lines: [f.on === 2 ? "koji Display?" : "sukoba nema"], state: f.on === 2 ? "compare" : "found" }), ...wire("wa", ME, A, { state: f.on === 2 ? "compare" : "ghost" }), ...wire("wc", ME, C, { state: f.on === 2 ? "compare" : "ghost" })] : []),
    ],
  };
  const CLASH = [["sopstvena len, i LenExt::len", "sopstvena", "bez upozorenja", false], ["LabelExt::quote, i MailExt::quote", "niko", "E0034", false], ["LabelExt::quote(text)", "LabelExt", "napisano, pa jasno", true], ["sopstvena (&self), trait (self)", "trait", "bez upozorenja", false]];
  const clash = {
    label: "Isto ime na dva mesta: ko pobedi", height: 230,
    frames: () => [
      { on: 0, say: "Tvoj <code>len</code> broji znakove, a onaj iz <code>str</code> bajtove. <code>\"žuto\".len()</code> daje 5: pobedila je sopstvena metoda tipa, ćutke. Zato ne daj ime koje tip već ima." },
      { on: 1, say: "Dva uvezena trait-a su ravnopravna. Prevodilac neće da pogađa, i to je bolji ishod od prethodnog: greška se vidi odmah." },
      { on: 2, say: "Puno ime uklanja dilemu. Isti zapis radi i za prvi red: <code>LenExt::len(\"žuto\")</code> daje 4." },
      { on: 3, say: "Izuzetak od prvog reda. Za vrednost se prvo traže metode koje uzimaju <code>self</code>, pa tek onda one koje je pozajmljuju. Trait sa <code>self</code> tako stigne pre." },
    ],
    draw: (f) => table(f, ["kandidati", "poziva se", "ishod"], CLASH, 320),
  };
  const SRC = [["1..4", "1, 2, 3"], ['"abc".chars()', "a, b, c"], ["names.iter().rev()", "Iva, Ana"], ["xs.map(f).take(2)", "10, 20"]], HUB = { x: 290, y: 88, w: 190, h: 84 };
  const blanket = {
    label: "Jedan impl, svaki iterator", height: 256,
    frames: () => [
      { on: -1, say: "<code>impl&lt;I: Iterator&gt; IterExt for I {}</code>. Ne nabraja tipove, nego postavlja uslov: ko je iterator, dobija <code>join_with</code>." },
      { on: 0, say: "Opseg brojeva je iterator, pa metodu ima." },
      { on: 1, say: "Znakovi teksta takođe. Niko nije napisao ništa posebno za <code>Chars</code>." },
      { on: 2, say: "Adapteri iz standardne biblioteke prave nove tipove, ovde <code>Rev</code>. I oni su iteratori." },
      { on: 3, say: "Pokriveni su i tipovi kojima ne znaš ime, od zatvorenja i ugnežđenih adaptera. Ovako <code>itertools</code> dodaje svoje metode." },
    ],
    draw: (f) => [
      ...box("h", HUB, "IterExt", { lines: ["join_with(\", \")"], state: f.on < 0 ? "active" : "seen" }),
      ...SRC.flatMap(([src, out], i) => {
        const y = 10 + i * 62, show = i <= f.on, now = i === f.on;
        return [mark.cell(`s${i}`, 16, y, 200, 40, src, { size: 14, state: now ? "active" : show ? "seen" : "idle" }),
          ...(show ? [mark.link(`a${i}`, 218, y + 20, 287, 106 + i * 16, { arrow: true, state: now ? "active" : "idle" }), mark.cell(`o${i}`, 556, y, 180, 40, out, { size: 14, state: "found" }), mark.link(`b${i}`, 482, 106 + i * 16, 553, y + 20, { arrow: true, state: now ? "active" : "idle" })] : [])];
      }),
    ],
  };

  LC.start({
    title: "Extension trait for foreign types", group: "Traits and dispatch", home: "rust_patterns/index.html", strict: true,
    summary: "Sopstveni trait dodaje metode tipu iz tuđeg paketa, pa se koraci pišu redom kojim se izvršavaju.",
    input: {
      fields: [{ id: "text", label: "tekst", size: 26 }, { id: "limit", label: "najviše znakova", size: 3 }],
      presets: [
        { label: "Razmaci pojedu mesto", values: { text: "  crvena   vuna i lan", limit: "12" } },
        { label: "Sve staje", values: { text: "plavi konac", limit: "15" } },
        { label: "Tačno na granici", values: { text: "beli  pamuk", limit: "10" } },
        { label: "Seče se na razmaku", values: { text: "crna vuna", limit: "6" } },
        { label: "Uredan, a predug", values: { text: "sivi džemper za zimu", limit: "9" } },
      ],
      parse({ text, limit }) {
        if (!/^\s*\d{1,2}\s*$/.test(limit) || Number(limit) < 3 || Number(limit) > 20) throw new Error("Dozvoljen broj znakova je od 3 do 20.");
        if (text.length > 22) throw new Error("Za prikaz: tekst do 22 znaka, zajedno sa razmacima.");
        if (!/^[a-zčćšđž0-9 ]+$/i.test(text) || !text.trim()) throw new Error("Piši slova, cifre i razmake, i bar jednu reč.");
        return { text, limit: Number(limit) };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), letters = "abcčdžiuo   ";
        let text = "";
        while (!text.trim()) text = Array.from({ length: 1 + int(22) }, () => letters[int(letters.length)]).join("");
        return { text, limit: 3 + int(18) };
      },
      // Nezavisno od crteža: reči po pravilu, najduži početak koji staje sa tri tačke.
      valid({ text, limit }, answer) {
        const clean = text.trim().replace(/ +/g, " ");
        const want = clean.length <= limit ? clean : clean.substring(0, limit - 1).replace(/ $/, "") + "…";
        return answer === "„" + want + "“" && want.length <= limit;
      },
    },
    scenes: [task, free, newtype, extension],
    compare,
    deep: {
      title: "Extension trait for foreign types, dublje",
      figures: { "Struktura": roles, "Rešenje": orphan, "Zašto pravilo siročeta postoji": why, "Sudar imena": clash, "Opšta implementacija": blanket },
      article: [
        ["Problem", `
          <p>Tip iz tuđeg paketa radi skoro sve što treba, a jedna metoda mu fali. Paket ne možeš da menjaš, a kod bi bio najčitljiviji kad bi se ta metoda zvala kao i sve ostale, sa tačkom, usred lanca.</p>`],
        ["Rešenje", `
          <p>Metodu ne dodaješ tipu, nego je staviš u svoj trait, pa trait implementiraš za taj tip. Prevodilac pita samo jedno: da li je išta u toj implementaciji iz tvog paketa.</p>
          <p>Tačan tekst pravila je u Rust priručniku, <a href="https://doc.rust-lang.org/reference/items/implementations.html#orphan-rules" target="_blank" rel="noopener">Orphan rules</a>. Ukratko: dozvoljeno je ako je trait tvoj, ili ako je tvoj tip za koji se implementira ili neki od parametara trait-a. Za opšte parametre postoje i dodatna ograničenja na redosled.</p>`],
        ["Analogija", `
          <p>Iznajmljen stan: zid ne smeš da rušiš, ali smeš da uneseš svoju policu i zakačiš je na postojeću šinu. Polica je tvoja i odlazi sa tobom. Ko uđe u drugi stan iste zgrade, ne vidi je. Tako i metode iz trait-a vidi samo modul koji ga je uneo.</p>`],
        ["Struktura", `
          <ul><li><b>Trait</b>, <code>LabelExt</code>: potpisi novih metoda.</li>
          <li><b>Tuđ tip</b>, <code>str</code>: ostaje netaknut.</li>
          <li><b>Implementacija</b>: tela metoda. Često je jedina koju će trait ikad imati.</li>
          <li><b>Uvoz</b>: <code>use</code> u svakom modulu koji metode koristi.</li></ul>
          <p>Kad je ime trait-a na putu, a trebaju samo metode, piše se <code>use crate::text::LabelExt as _;</code>. Metode rade, a ime ostaje slobodno. Paketi sa više ovakvih trait-ova ih skupe u modul <code>prelude</code>, pa se uvoze sa <code>use paket::prelude::*</code>.</p>`],
        ["Zašto pravilo siročeta postoji", `
          <p>Za svaki par trait i tip u celom programu sme da postoji samo jedna implementacija. To se zove koherentnost. Bez pravila siročeta bi se sukob otkrio tek kod onoga ko spoji dva paketa, a taj ne može da popravi nijedan.</p>
          <p>Cena je što ponekad odbija i nešto bezopasno, na primer u programu od kog niko ne zavisi. Tada ostaje omot, ili molba autoru paketa da doda implementaciju.</p>`],
        ["Sudar imena", `
          <p>Potraga za metodom ide po koracima. Za svaki oblik vrednosti, prvo nju samu, pa <code>&amp;</code>, pa <code>&amp;mut</code>, pa ono na šta se dereferencira, gledaju se prvo sopstvene metode, a onda one iz trait-ova. Prvi pogodak pobeđuje. Testovi <code>own_method_wins</code> i <code>by_value_trait_method_comes_first</code> potvrđuju oba smera.</p>
          <p>Posledica: ako biblioteka u novoj verziji doda metodu sa tvojim imenom, isti kod može da počne da zove nju. Zato <a href="https://doc.rust-lang.org/cargo/reference/semver.html" target="_blank" rel="noopener">pravila o verzijama</a> dodavanje metode tipu vode kao izmenu koja <i>možda</i> lomi tuđ kod. Ime koje kaže šta radi u tvojoj oblasti, kao <code>label_quote</code>, to praktično isključuje.</p>`],
        ["Opšta implementacija", `
          <p>Kad metoda treba svima koji ispunjavaju uslov, implementira se za parametar:</p>
          <pre><code>trait IterExt: Iterator {
    fn join_with(self, sep: &amp;str) -&gt; String
    where
        Self: Sized,
        Self::Item: Display,
    { … }
}

impl&lt;I: Iterator&gt; IterExt for I {}</code></pre>
          <p>Trait nasleđuje uslov <code>Iterator</code>, pa metoda sme da zove <code>self.map(…)</code>. Telo je podrazumevano, pa je <code>impl</code> prazan. Uslov <code>Item: Display</code> stoji na metodi, a ne na trait-u: iteratori čiji se članovi ne ispisuju i dalje imaju sve ostale metode.</p>
          <p>Ograničenje: posle opšte implementacije nema posebnih. <code>impl Tag for String</code> uz <code>impl&lt;T: Display&gt; Tag for T</code> je greška E0119, jer bi za <code>String</code> važile obe.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Tuđem tipu treba nekoliko metoda koje se zovu na više mesta, najčešće u lancu.</li>
          <li>Isto ponašanje treba svim tipovima koji ispunjavaju uslov, na primer svim iteratorima ili svakom <code>Result</code>.</li>
          <li>Osnovni deo paketa mora da ostane mali, a dodaci da se uključuju po želji.</li></ul>
          <p>Ne treba kad je tip tvoj: tada piši običan <code>impl</code>. Ni kad se metoda zove jednom: tada je slobodna funkcija kraća i vidljivija.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Napiši slobodnu funkciju. Ako se pozivi ne gnezde, stani ovde.</li>
          <li>Napravi trait sa imenom tipa ili oblasti i nastavkom <code>Ext</code>. Metode neka uzimaju <code>&amp;self</code>, osim kad vrednost treba potrošiti.</li>
          <li>Implementiraj za najopštiji tip do kog <code>Deref</code> stiže: <code>str</code> umesto <code>String</code>, <code>[T]</code> umesto <code>Vec&lt;T&gt;</code>.</li>
          <li>Proveri da tip već nema metodu tog imena.</li>
          <li>Ako je trait javan, a ne želiš tuđe implementacije, zapečati ga.</li>
          <li>U dokumentaciji svakog primera napiši i <code>use</code>, jer bez njega primer ne radi.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> <code>text.squeeze().shorten(12).quote()</code> se čita redom kojim se izvršava.</li>
          <li><b>Za:</b> nema pakovanja, pa se naše i tuđe metode mešaju u istom lancu.</li>
          <li><b>Protiv:</b> na mestu poziva se ne vidi da <code>squeeze</code> nije iz standardne biblioteke. Onaj ko traži dokumentaciju tipa <code>str</code>, neće ga naći.</li>
          <li><b>Protiv:</b> svaka metoda se piše dvaput, potpis u trait-u i potpis sa telom u <code>impl</code>.</li>
          <li><b>Protiv:</b> metoda ne vidi privatna polja tuđeg tipa, samo ono što je javno.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../newtype/index.html"><b>Newtype instead of primitive</b></a>: drugo rešenje odavde, kad tip treba i nešto da garantuje.</li>
          <li><a href="../sealed_trait/index.html"><b>Sealed trait instead of open trait</b></a>: kako zabraniti tuđe implementacije, što je za extension trait obično baš ono što treba.</li>
          <li><a href="../iterators/index.html"><b>Iterators instead of index loop</b></a>: lanac čije metode opšta implementacija proširuje.</li>
          <li><a href="../../patterns/decorator/index.html"><b>Decorator</b></a>: menja ponašanje jednog primerka dok program radi; ovde svi dobijaju nove metode, pri prevođenju.</li>
          <li><a href="../../patterns/adapter/index.html"><b>Adapter</b></a>: kad tuđ tip treba da ispuni postojeći trait, a ne da dobije nov.</li><li><a href="../blanket_impl/index.html"><b>Blanket implementation</b></a>: metoda odjednom za sve tipove koji ispunjavaju uslov.</li><li><a href="../dyn_compatible/index.html"><b>Dyn-compatible trait</b></a>: dodatni trait nad sopstvenim, da osnovni ostane mali i radi kroz <code>dyn</code>.</li><li><a href="../macro_repetition/index.html"><b>macro_rules! only for repetition</b></a>: svoj trait nad više brojčanih tipova, bez prepisivanja istog tela.</li><li><a href="../default_methods/index.html"><b>Small required core, default methods</b></a>: metode iz jezgra u samom trait-u, koje tip sme da preklopi.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/reference/items/implementations.html#orphan-rules" target="_blank" rel="noopener">Orphan rules</a>, <a href="https://doc.rust-lang.org/reference/expressions/method-call-expr.html" target="_blank" rel="noopener">Method-call expressions</a>, greške <a href="https://doc.rust-lang.org/error_codes/E0116.html" target="_blank" rel="noopener">E0116</a>, <a href="https://doc.rust-lang.org/error_codes/E0117.html" target="_blank" rel="noopener">E0117</a> i <a href="https://doc.rust-lang.org/error_codes/E0034.html" target="_blank" rel="noopener">E0034</a>, <a href="https://doc.rust-lang.org/std/os/unix/fs/trait.PermissionsExt.html" target="_blank" rel="noopener">PermissionsExt</a> i paket <a href="https://docs.rs/itertools/latest/itertools/trait.Itertools.html" target="_blank" rel="noopener">itertools</a>.</p>`],
      ],
    },
  });
})();
